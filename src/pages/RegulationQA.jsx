import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import { TopBar } from '../components/Layout.jsx'
import { cite, keyLines, regulationDocs, relevance, search } from '../lib/search.js'
import { buildMessages, checkLLM, llmConfig, loadAnswerCache, rewriteQuery, saveAnswerCache, streamAnswer } from '../lib/llm.js'

const SUGGESTIONS = [
  '훈련에 늦으면 어떻게 돼요?',
  '동원훈련 몇 시간 받아요?',
  '시험 때문에 훈련 연기할 수 있나요?',
  '연기하려면 무슨 서류 필요해요?',
  '훈련 중에 휴대폰 써도 되나요?',
  '주말에도 훈련 받을 수 있나요?',
  '아이 등원 때문에 늦을 것 같아요',
]
const MIN_SCORE = 6 // 이보다 낮으면 '관련 조항 없음'

const fmtDate = (d) => (d?.length === 8 ? `${d.slice(0, 4)}.${d.slice(4, 6)}.${d.slice(6)}` : d)

export default function RegulationQA({ onBack }) {
  const [status, setStatus] = useState({ state: 'checking' })
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const endRef = useRef(null)
  const abortRef = useRef(null)

  const recheck = async () => {
    setStatus({ state: 'checking' })
    const r = await checkLLM()
    setStatus({ state: r.ok ? (r.hasModel ? 'ai' : 'nomodel') : 'offline', models: r.models })
  }
  useEffect(() => {
    recheck()
    return () => abortRef.current?.abort()
  }, [])

  // AI가 꺼져 있으면 8초마다 다시 확인 → 켜지는 즉시 'AI 연결됨'으로 전환
  useEffect(() => {
    if (status.state === 'ai' || status.state === 'checking') return
    const t = setInterval(async () => {
      const r = await checkLLM()
      if (r.ok) setStatus({ state: r.hasModel ? 'ai' : 'nomodel', models: r.models })
    }, 8000)
    return () => clearInterval(t)
  }, [status.state])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages])

  const update = (id, patch) => setMessages((ms) => ms.map((m) => (m.id === id ? { ...m, ...patch } : m)))

  const ask = async (raw) => {
    const q = raw.trim()
    if (!q || busy) return
    setInput('')
    setBusy(true)
    const id = Date.now()
    const aiOn = status.state === 'ai'
    setMessages((ms) => [
      ...ms,
      { id: id - 1, role: 'user', text: q },
      { id, role: 'assistant', q, text: '', sources: [], mode: aiOn ? 'llm' : 'search', stage: aiOn ? 'rewrite' : 'search', pending: true },
    ])

    // ① (AI 켜짐) 질문 다듬기 → ② 훈령 검색 → ③ 관련성 검사
    const rewritten = aiOn && llmConfig.rewriteQuery ? await rewriteQuery(q) : ''
    const query = rewritten ? `${q} ${rewritten}` : q
    let sources = search(query, llmConfig.topK)
    let found = sources.length > 0 && sources[0].score >= MIN_SCORE && relevance(query, sources[0]) >= 0.4
    if (!found && rewritten) {
      // 다듬은 검색어만으로 한 번 더 시도 (오타가 심한 원문이 점수를 깎는 경우)
      sources = search(rewritten, llmConfig.topK)
      found = sources.length > 0 && sources[0].score >= MIN_SCORE && relevance(rewritten, sources[0]) >= 0.4
    }
    const useAI = found && aiOn
    update(id, { sources: found ? sources : [], rewritten, mode: found ? (useAI ? 'llm' : 'search') : 'none', stage: 'answer' })

    if (!found) {
      update(id, { pending: false })
      setBusy(false)
      return
    }
    if (!useAI) {
      // 검색 모드: LLM 없이 관련 조항 핵심 문장 제시
      setTimeout(() => {
        update(id, { pending: false })
        setBusy(false)
      }, 500)
      return
    }
    try {
      const history = messages
        .filter((m) => m.text && (m.role === 'user' || m.mode === 'llm'))
        .map((m) => ({ role: m.role, content: m.text }))
      const ctrl = new AbortController()
      abortRef.current = ctrl
      const t0 = performance.now()
      const { perf, text } = await streamAnswer(
        buildMessages(q, sources, history),
        (full) => update(id, { text: full, pending: !full, stage: 'answer' }),
        ctrl.signal,
        () => update(id, { stage: 'retry', pending: true, text: '' }),
      )
      update(id, { pending: false, perf: { ...perf, wallSec: (performance.now() - t0) / 1000 } })
      if (text) saveAnswerCache(q, text, sources.map((x) => x.id))
    } catch {
      // 재시도까지 실패 → 리허설 때 저장해 둔 같은 질문의 AI 답변이 있으면 그것으로 대체
      const cached = loadAnswerCache(q)
      if (cached) update(id, { mode: 'llm', text: cached.text, pending: false, stage: 'answer', cached: true })
      else update(id, { mode: 'search', pending: false, error: true })
    } finally {
      setBusy(false)
    }
  }

  // 소개 카드 (모바일: 대화 위 / PC: 왼쪽 사이드바)
  const intro = (
    <section className="animate-fade-up border-t-4 border-sand-500 bg-white p-5 shadow-sm ring-1 ring-navy-900/10">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center bg-brand-500 text-sand-200">
                <Icon name="BookOpen" size={22} />
              </span>
              <div>
                <h1 className="text-[18px] font-extrabold leading-snug">훈령을 근거로 답해드려요</h1>
                <p className="text-[12.5px] text-navy-500">로그인 없이 · 인터넷 없이 노트북 안에서 동작</p>
              </div>
            </div>
            <ul className="mt-3 space-y-1">
              {regulationDocs.map((d) => (
                <li key={d.title} className="flex items-start gap-1.5 text-[12px] text-navy-700">
                  <Icon name="FileText" size={13} className="mt-0.5 shrink-0 text-navy-300" />
                  <span>
                    「{d.title}」 <span className="text-navy-500">{d.number} · {fmtDate(d.date)}{d.annexes ? ` · 별표·별지 ${d.annexes}건` : ''}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
  )

  return (
    <div className="flex flex-1 flex-col">
      <TopBar onBack={onBack} title="훈령 AI 상담" right={<StatusPill status={status} onRetry={recheck} />} />

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col lg:grid lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-8 lg:px-8 lg:py-8">
      {/* ── PC 왼쪽 사이드바: 소개 + 추천 질문 ── */}
      <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
        {intro}
        <p className="eyebrow mt-6">Suggested questions</p>
        <div className="mt-2 border-t border-navy-900/10">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              disabled={busy}
              onClick={() => ask(s)}
              className="flex w-full items-center justify-between gap-2 border-b border-navy-900/10 py-2.5 text-left text-[13.5px] font-semibold text-navy-700 transition hover:text-brand-500 disabled:opacity-40"
            >
              {s} <Icon name="ArrowRight" size={14} className="shrink-0 text-sand-600" />
            </button>
          ))}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
      <main className="flex-1 px-4 pb-4 lg:px-0">
        <div className="lg:hidden">{intro}</div>

        {messages.length === 0 && (
          <div className="hidden min-h-[360px] flex-col items-center justify-center border border-dashed border-navy-900/15 bg-white/60 text-center lg:flex">
            <Icon name="MessageCircle" size={30} className="text-sand-500" />
            <p className="mt-3 text-[18px] font-bold">예비군 훈련, 무엇이든 물어보세요</p>
            <p className="mt-1 text-[14px] text-navy-500">왼쪽 추천 질문을 누르거나 아래 입력창에 질문을 적어 주세요.</p>
          </div>
        )}
        {messages.length === 0 && (
          <section className="mt-4 lg:hidden">
            <p className="px-1 text-[13px] font-bold text-navy-500">이런 걸 물어보세요</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={s}
                  onClick={() => ask(s)}
                  style={{ animationDelay: `${i * 50}ms` }}
                  className="animate-fade-up rounded-full bg-white px-3.5 py-2 text-[13px] font-semibold text-navy-700 shadow-sm ring-1 ring-navy-900/5 transition active:scale-95"
                >
                  {s}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* ── 대화 ── */}
        <div className="mt-4 space-y-3 lg:mt-0">
          {messages.map((m) =>
            m.role === 'user' ? (
              <div key={m.id} className="flex justify-end">
                <p className="animate-pop max-w-[80%] rounded-xl rounded-br-sm bg-brand-500 px-4 py-2.5 text-[14.5px] text-white">{m.text}</p>
              </div>
            ) : (
              <Answer key={m.id} m={m} />
            ),
          )}
        </div>
        <div ref={endRef} />
      </main>

      {/* ── 입력창 ── */}
      <div className="sticky bottom-0 z-30 bg-gradient-to-t from-surface via-surface to-transparent px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-4 lg:px-0">
        {messages.length > 0 && (
          <div className="-mx-4 mb-2 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] lg:hidden">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                disabled={busy}
                onClick={() => ask(s)}
                className="shrink-0 rounded-full bg-white px-3 py-1.5 text-[12px] font-semibold text-navy-500 ring-1 ring-navy-900/5 disabled:opacity-40"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            ask(input)
          }}
          className="flex items-center gap-2 rounded-2xl bg-white p-1.5 pl-4 shadow-lg shadow-navy-900/5 ring-1 ring-navy-900/10"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="예비군 훈련, 무엇이든 물어보세요"
            className="min-w-0 flex-1 bg-transparent py-2 text-[15px] outline-none placeholder:text-navy-300"
            aria-label="질문 입력"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-500 text-white transition active:scale-90 disabled:bg-navy-300/40"
            aria-label="질문 보내기"
          >
            <Icon name="ArrowUp" size={20} strokeWidth={2.5} />
          </button>
        </form>
        <p className="mt-1.5 text-center text-[10.5px] text-navy-300">
          AI 답변은 틀릴 수 있어요. 근거 조항 원문과 소속 예비군부대 안내를 우선하세요.
        </p>
      </div>
      </div>
      </div>
    </div>
  )
}

// 검색 모드: 1순위 조항 + (점수가 비슷하면) 다른 조문/별표 1개의 핵심 줄
function searchHighlights(m) {
  const [a, ...rest] = m.sources
  const pick = (src) => {
    const lines = keyLines(src, m.q, 3)
    return { src, lines: lines.length ? lines : src.text.split('\n').slice(0, 2) }
  }
  const out = [pick(a)]
  const b = rest.find((x) => x.no !== a.no && x.score >= a.score * 0.6)
  if (b) out.push(pick(b))
  return out
}

function StatusPill({ status, onRetry }) {
  const map = {
    checking: ['확인 중', 'bg-navy-900/5 text-navy-500'],
    ai: ['AI 연결됨', 'bg-emerald-50 text-emerald-700'],
    nomodel: ['모델 없음', 'bg-amber-50 text-amber-700'],
    offline: ['검색 모드', 'bg-navy-900/5 text-navy-500'],
  }
  const [label, cls] = map[status.state]
  return (
    <button onClick={onRetry} className={`mr-1 flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold ${cls}`} title="AI 연결 다시 확인">
      <span className={`size-1.5 rounded-full ${status.state === 'ai' ? 'bg-emerald-500' : 'bg-current opacity-60'}`} />
      {label}
    </button>
  )
}

function Answer({ m }) {
  const [open, setOpen] = useState(null)
  return (
    <div className="animate-fade-up rounded-3xl rounded-bl-lg bg-white p-4 shadow-sm ring-1 ring-navy-900/5">
      <div className="flex items-center gap-1.5 text-[11px] font-bold">
        <Icon name="BookOpen" size={13} className="text-brand-500" />
        <span className="text-brand-600">
          {m.mode === 'llm' ? `AI 답변 · ${llmConfig.modelLabel || llmConfig.model}` : m.mode === 'search' ? '관련 조항 찾기 (검색 모드)' : '훈령 안내'}
        </span>
      </div>
      {m.rewritten && (
        <p className="mt-1.5 inline-flex flex-wrap items-center gap-1 rounded-lg bg-surface px-2 py-1 text-[11px] text-navy-500">
          <Icon name="Sparkles" size={11} className="text-brand-500" /> AI가 이해한 질문: <b className="font-semibold text-navy-700">{m.rewritten}</b>
        </p>
      )}

      {m.pending && !m.text ? (
        <p className="mt-2 flex items-center gap-2 text-[14px] text-navy-500">
          <span className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-1.5 animate-bounce rounded-full bg-brand-500" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </span>
          {m.stage === 'rewrite'
            ? '질문을 이해하는 중이에요'
            : m.stage === 'retry'
              ? 'AI 연결이 잠깐 끊겨 다시 시도하는 중이에요'
              : m.mode === 'llm'
                ? '훈령을 읽고 답변을 쓰는 중이에요'
                : '훈령에서 찾는 중이에요'}
        </p>
      ) : m.mode === 'none' ? (
        <p className="mt-2 text-[14.5px] leading-relaxed text-navy-900">
          훈령에서 관련 내용을 찾지 못했어요. 질문을 조금 다르게 해보시거나, 예비군 홈페이지(예비군앱) 또는 소속 예비군부대에 문의해 주세요.
        </p>
      ) : m.mode === 'llm' ? (
        <p className="mt-2 whitespace-pre-wrap text-[14.5px] leading-relaxed text-navy-900">
          {m.text}
          {m.pending && <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse rounded-sm bg-brand-500 align-middle" />}
        </p>
      ) : null}
      {m.cached && <p className="mt-2 text-[10.5px] text-navy-300">⚡ 저장된 AI 답변 (실시간 연결이 불안정해 이전 답변을 표시)</p>}
      {m.mode === 'llm' && m.perf && (
        <p className="mt-2 text-[10.5px] text-navy-300">
          ⏱ {m.perf.wallSec.toFixed(1)}초
          {m.perf.tokensPerSec ? ` · ${m.perf.tokensPerSec.toFixed(1)} 토큰/초` : ''}
          {m.perf.loadSec > 1 ? ` · 모델 로드 ${m.perf.loadSec.toFixed(1)}초` : ''}
        </p>
      )}
      {m.mode === 'search' && !m.pending && (
        <div className="mt-2">
          <p className="mb-2 flex gap-1.5 rounded-xl bg-amber-50 px-3 py-2 text-[12px] leading-relaxed text-amber-800">
            <Icon name="Info" size={14} className="mt-0.5 shrink-0" />
            {m.error ? 'AI 응답 중 연결이 끊겼어요. ' : 'AI가 꺼져 있어 '}조항 원문 발췌만 보여드려요. AI를 켜면 질문에 맞춰 풀어서 답해요. (2_시연_시작.bat)
          </p>
          <p className="text-[14px] leading-relaxed text-navy-900">관련 조항에서 핵심 내용을 찾았어요.</p>
          {searchHighlights(m).map(({ src, lines }) => (
            <div key={src.id} className="mt-2">
              <p className="text-[12px] font-bold text-brand-700">{cite(src)}</p>
              <ul className="mt-1 space-y-1.5">
                {lines.map((l) => (
                  <li key={l} className="rounded-xl bg-brand-50/60 px-3 py-2 text-[13px] leading-relaxed text-navy-700">
                    {l}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {m.sources.length > 0 && !m.pending && (
        <div className="mt-3 border-t border-navy-900/5 pt-3">
          <p className="text-[11px] font-bold text-navy-500">근거 조항 (눌러서 원문 보기)</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {m.sources.map((s, i) => i > 0 && m.sources.slice(0, i).some((x) => x.no === s.no && x.hang === s.hang) ? null : (
              <button
                key={s.id}
                onClick={() => setOpen(open === i ? null : i)}
                className={`rounded-lg px-2 py-1 text-[11.5px] font-semibold transition ${
                  open === i ? 'bg-navy-900 text-white' : 'bg-surface text-navy-700'
                }`}
              >
                {s.docShort} {s.no}
                {s.hang} {s.title}
              </button>
            ))}
          </div>
          {open !== null && (
            <div className="animate-fade-up mt-2 max-h-64 overflow-y-auto rounded-2xl bg-surface p-3">
              <p className="text-[11.5px] font-bold text-navy-700">{cite(m.sources[open])}</p>
              <p className="mt-1 whitespace-pre-wrap text-[12px] leading-relaxed text-navy-700">{m.sources[open].text}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
