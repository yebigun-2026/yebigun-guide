import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import { TopBar } from '../components/Layout.jsx'
import { navigate } from '../lib/router.js'
import { cite, keyLines, regulationDocs } from '../lib/search.js'
import { buildFactMessages, buildMessages, checkLLM, llmConfig, loadAnswerCache, rewriteQuery, saveAnswerCache, streamAnswer } from '../lib/llm.js'
import { checkAnswer, checkScope, MAX_QUESTION_LEN, verifyAnswer, verifyStrict } from '../lib/guard.js'
import { answerFromFacts, FAQ_QUESTIONS } from '../lib/facts.js'
import { chunksByIds, findSources } from '../lib/qaCore.js'
import { getAiControl, setupAi, startAi, stopAi, waitForAiJob } from '../lib/aiControl.js'

// 추천 질문 = 자주 묻는 질문 (모두 확정 답변으로 나와 시연 중 오답 걱정이 없음)
const SUGGESTIONS = FAQ_QUESTIONS

const fmtDate = (d) => (d?.length === 8 ? `${d.slice(0, 4)}.${d.slice(4, 6)}.${d.slice(6)}` : d)

export default function RegulationQA({ onBack, initialQuestion = '' }) {
  const [status, setStatus] = useState({ state: 'checking' })
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [pillBusy, setPillBusy] = useState(false)
  const endRef = useRef(null)
  const abortRef = useRef(null)

  const applyCheck = (r) => {
    setStatus({ state: r.ok ? (r.hasModel ? 'ai' : 'nomodel') : 'offline', models: r.models })
  }

  const recheck = async () => {
    setStatus({ state: 'checking' })
    applyCheck(await checkLLM())
  }

  const offerDownload = async (reason) => {
    const msg =
      (reason ? `${reason}\n\n` : '') +
      'Kanana를 키지 못했습니다. Kanana를 다운로드 하시겠습니까?\n\n' +
      '· 모델 약 4.9GB + 실행 엔진\n· 예상 시간: 회선에 따라 약 10~40분\n· 이 PC(로컬)에서만 설치됩니다'
    if (!window.confirm(msg)) return
    setPillBusy(true)
    setStatus({ state: 'installing' })
    const kicked = await setupAi()
    if (!kicked) {
      window.alert('AI 설치 API를 쓸 수 없어요. 2_시연_시작.bat 또는 npm run dev 로 이 PC에서 실행 중인지 확인해 주세요.')
      setPillBusy(false)
      await recheck()
      return
    }
    if (kicked.ok === false && kicked.status === 409) {
      window.alert(kicked.error || '다른 작업이 진행 중입니다.')
    }
    const done = await waitForAiJob((s) => {
      if (s.job?.state === 'installing') setStatus({ state: 'installing' })
    })
    setPillBusy(false)
    if (!done.ok) {
      window.alert(`설치에 실패했어요. ${done.error || ''}`.trim())
      await recheck()
      return
    }
    // 설치 후 바로 기동
    setStatus({ state: 'starting' })
    setPillBusy(true)
    await startAi()
    await waitForAiJob((s) => {
      if (s.job?.state === 'starting') setStatus({ state: 'starting' })
    })
    setPillBusy(false)
    await recheck()
  }

  const onStatusClick = async () => {
    if (pillBusy || status.state === 'checking' || status.state === 'starting' || status.state === 'stopping' || status.state === 'installing') return

    if (status.state === 'ai') {
      if (!window.confirm('Kanana를 해제하시겠습니까?\n(검색 모드로 전환됩니다)')) return
      setPillBusy(true)
      setStatus({ state: 'stopping' })
      const kicked = await stopAi()
      if (!kicked) {
        window.alert('AI 제어 API를 쓸 수 없어요. 시연 창을 종료하면 AI도 함께 꺼집니다.')
        setPillBusy(false)
        await recheck()
        return
      }
      await waitForAiJob((s) => {
        if (s.job?.state === 'stopping') setStatus({ state: 'stopping' })
      })
      setPillBusy(false)
      await recheck()
      return
    }

    if (status.state === 'nomodel') {
      await offerDownload('모델이 설치되어 있지 않아요.')
      return
    }

    // offline / 검색 모드 → 켜기 시도
    if (!window.confirm('Kanana를 작동시키겠습니까?')) return
    setPillBusy(true)
    setStatus({ state: 'starting' })
    const ctrl = await getAiControl()
    if (!ctrl) {
      window.alert('AI 제어는 이 PC에서 2_시연_시작.bat(또는 npm run dev)로 실행 중일 때만 가능해요.')
      setPillBusy(false)
      await recheck()
      return
    }
    const kicked = await startAi()
    if (!kicked || kicked.ok === false) {
      setPillBusy(false)
      if (kicked?.status === 409) window.alert(kicked.error)
      else await offerDownload()
      return
    }
    const done = await waitForAiJob((s) => {
      if (s.job?.state === 'starting') setStatus({ state: 'starting' })
    })
    setPillBusy(false)
    const r = await checkLLM()
    if (!r.ok || !r.hasModel) {
      await offerDownload(done.error || 'Kanana를 시작하지 못했어요.')
      return
    }
    applyCheck(r)
  }

  useEffect(() => {
    recheck()
    return () => abortRef.current?.abort()
  }, [])

  // AI가 꺼져 있으면 8초마다 다시 확인 → 켜지는 즉시 'AI 연결됨'으로 전환
  useEffect(() => {
    if (status.state === 'ai' || status.state === 'checking' || status.state === 'starting' || status.state === 'stopping' || status.state === 'installing' || pillBusy) return
    const t = setInterval(async () => {
      const r = await checkLLM()
      if (r.ok) setStatus({ state: r.hasModel ? 'ai' : 'nomodel', models: r.models })
    }, 8000)
    return () => clearInterval(t)
  }, [status.state, pillBusy])

  // 사이트 검색에서 '훈령 AI에게 묻기'로 들어오면 그 질문을 바로 물어봄 (1회)
  const askedInitial = useRef(false)
  useEffect(() => {
    if (!initialQuestion || askedInitial.current || status.state === 'checking') return
    askedInitial.current = true
    ask(initialQuestion)
  }, [initialQuestion, status.state]) // eslint-disable-line react-hooks/exhaustive-deps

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

    // ⓪ 질문 범위 검사 (예비군과 무관·역할 변경 시도·개인정보·보안 정보는 AI·검색 전에 차단)
    const scope = checkScope(q)
    if (!scope.ok) {
      setMessages((ms) => [
        ...ms,
        { id: id - 1, role: 'user', blocked: true, text: scope.kind === 'privacy' ? '(개인정보가 포함되어 표시하지 않아요)' : q },
        { id, role: 'assistant', q, text: scope.message, sources: [], mode: 'blocked', blockKind: scope.kind, pending: false },
      ])
      setBusy(false)
      return
    }

    // ⓪-2 확정 답변: 연차별 훈련처럼 표로 정해진 내용은 AI 추론 없이 훈령 표 그대로 답함 (오답 방지)
    //      AI가 켜져 있으면 확정 답변 '안에서만' 질문에 맞게 짧게 정리 → 숫자 대조 → 어긋나면 원문 그대로
    const fact = answerFromFacts(q)
    if (fact) {
      const sources = chunksByIds(fact.sourceIds)
      setMessages((ms) => [
        ...ms,
        { id: id - 1, role: 'user', text: q },
        { id, role: 'assistant', q, text: aiOn ? '' : fact.text, factText: fact.text, sources, mode: aiOn ? 'fact-ai' : 'fact', pending: aiOn, stage: 'answer' },
      ])
      if (!aiOn) {
        setBusy(false)
        return
      }
      try {
        const ctrl = new AbortController()
        abortRef.current = ctrl
        const { text } = await streamAnswer(
          buildFactMessages(q, fact.text),
          (full) => update(id, { text: full, pending: !full }),
          ctrl.signal,
          () => update(id, { stage: 'retry', pending: true, text: '' }),
        )
        const v = verifyStrict(text, fact.text)
        if (!text.trim() || !v.ok || !checkAnswer(text).ok) update(id, { mode: 'fact', text: fact.text, pending: false })
        else update(id, { pending: false })
      } catch {
        update(id, { mode: 'fact', text: fact.text, pending: false })
      } finally {
        setBusy(false)
      }
      return
    }

    setMessages((ms) => [
      ...ms,
      { id: id - 1, role: 'user', text: q },
      { id, role: 'assistant', q, text: '', sources: [], mode: aiOn ? 'llm' : 'search', stage: aiOn ? 'rewrite' : 'search', pending: true },
    ])

    // ① (AI 켜짐) 질문 다듬기 → ② 훈령 검색 → ③ 관련성 검사
    const rw = aiOn && llmConfig.rewriteQuery ? await rewriteQuery(q) : { text: '', offTopic: false }
    // AI가 '예비군과 무관'으로 판단했고 질문에 예비군 관련 단어도 없으면 답하지 않음
    if (rw.offTopic && !scope.domain) {
      update(id - 1, { blocked: true })
      update(id, { mode: 'blocked', blockKind: 'offtopic', text: '예비군 훈련·제도에 관한 질문에만 답할 수 있어요.', pending: false, stage: 'answer' })
      setBusy(false)
      return
    }
    const rewritten = rw.text
    const { found, sources } = findSources(q, rewritten)
    const useAI = found && aiOn
    update(id, { sources, rewritten, mode: found ? (useAI ? 'llm' : 'search') : 'none', stage: 'answer' })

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
        .filter((m) => m.text && ((m.role === 'user' && !m.blocked) || m.mode === 'llm' || m.mode === 'fact' || m.mode === 'fact-ai'))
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
      // 답변 사후 점검: 내부 지시문이 새어 나오면 답변 대신 조항 원문(검색 모드)으로 대체
      if (!checkAnswer(text).ok) {
        update(id, { mode: 'search', text: '', pending: false })
        return
      }
      // 숫자·조항 대조: 근거에 없는 숫자나 조항이 있으면 경고 표시 (그런 답변은 시연용 저장도 하지 않음)
      const check = verifyAnswer(text, sources)
      update(id, { pending: false, check, perf: { ...perf, wallSec: (performance.now() - t0) / 1000 } })
      if (text && check.ok) saveAnswerCache(q, text, sources.map((x) => x.id))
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
      <TopBar onBack={onBack} title="훈령 AI 상담" right={<StatusPill status={status} busy={pillBusy} onClick={onStatusClick} />} />

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col lg:grid lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-8 lg:px-8 lg:py-8">
      {/* ── PC 왼쪽 사이드바: 소개 + 추천 질문 ── */}
      <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
        {intro}
        <p className="eyebrow mt-6">FAQ · 자주 묻는 질문</p>
        <p className="mt-0.5 flex items-center gap-1 text-[11.5px] text-navy-500">
          <Icon name="BadgeCheck" size={12} className="text-brand-500" /> 훈령 원문 그대로 답하는 확정 답변이에요
        </p>
        <div className="mt-2 max-h-[46vh] overflow-y-auto border-t border-navy-900/10 pr-1">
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
            <p className="px-1 text-[13px] font-bold text-navy-500">자주 묻는 질문 (훈령 원문 기준 확정 답변)</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SUGGESTIONS.slice(0, 12).map((s, i) => (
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
            maxLength={MAX_QUESTION_LEN}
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

function StatusPill({ status, busy, onClick }) {
  const map = {
    checking: ['확인 중', 'bg-navy-900/5 text-navy-500', '상태 확인 중'],
    starting: ['시작 중…', 'bg-amber-50 text-amber-700', 'Kanana 시작 중'],
    stopping: ['종료 중…', 'bg-amber-50 text-amber-700', 'Kanana 종료 중'],
    installing: ['설치 중…', 'bg-amber-50 text-amber-700', 'Kanana 다운로드·설치 중 (수 분~수십 분)'],
    ai: ['AI 연결됨', 'bg-emerald-50 text-emerald-700', '클릭하면 Kanana를 끌 수 있어요'],
    nomodel: ['모델 없음', 'bg-amber-50 text-amber-700', '클릭하면 Kanana를 다운로드할 수 있어요'],
    offline: ['검색 모드', 'bg-navy-900/5 text-navy-500', '클릭하면 Kanana를 켤 수 있어요'],
  }
  const [label, cls, title] = map[status.state] || map.offline
  return (
    <button
      type="button"
      disabled={busy || status.state === 'checking' || status.state === 'starting' || status.state === 'stopping' || status.state === 'installing'}
      onClick={onClick}
      className={`mr-1 flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold disabled:opacity-70 ${cls}`}
      title={title}
    >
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
          {m.mode === 'llm' ? `AI 답변 · ${llmConfig.modelLabel || llmConfig.model}` : m.mode === 'fact' ? '확정 답변 · 훈령 원문 기준 (AI 추론 없음)' : m.mode === 'fact-ai' ? '확정 답변 기반 AI 정리 · 숫자 대조 완료' : m.mode === 'search' ? '관련 조항 찾기 (검색 모드)' : m.mode === 'blocked' ? '안내' : '훈령 안내'}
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
      ) : m.mode === 'blocked' ? (
        <div className="mt-2">
          <p className="flex items-start gap-1.5 text-[14.5px] leading-relaxed text-navy-900">
            <Icon name="ShieldAlert" size={16} className="mt-0.5 shrink-0 text-sand-600" />
            {m.text}
          </p>
          {m.blockKind !== 'crisis' && (
            <p className="mt-1.5 text-[12.5px] text-navy-500">예: 훈련에 늦으면 어떻게 돼요? · 연기 신청은 어떻게 해요? · 준비물이 뭐예요?</p>
          )}
        </div>
      ) : m.mode === 'none' ? (
        <div className="mt-2">
          <p className="text-[14.5px] leading-relaxed text-navy-900">
            훈령에서 관련 내용을 찾지 못했어요. 질문을 조금 다르게 해보시거나, 예비군 홈페이지(예비군앱) 또는 소속 예비군부대에 문의해 주세요.
          </p>
          <button
            onClick={() => navigate(`/suggest?c=${encodeURIComponent('훈령 AI 답변')}&q=${encodeURIComponent(m.q)}`)}
            className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-[12.5px] font-semibold text-brand-600 ring-1 ring-navy-900/10 hover:bg-brand-50"
          >
            <Icon name="PenLine" size={13} /> 이 질문 건의하기
          </button>
        </div>
      ) : m.mode === 'fact' ? (
        <p className="mt-2 whitespace-pre-wrap text-[14.5px] leading-relaxed text-navy-900">{m.text}</p>
      ) : m.mode === 'fact-ai' ? (
        <div className="mt-2">
          <p className="whitespace-pre-wrap text-[14.5px] leading-relaxed text-navy-900">
            {m.text}
            {m.pending && <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse rounded-sm bg-brand-500 align-middle" />}
          </p>
          {!m.pending && <FactOriginal text={m.factText} />}
        </div>
      ) : m.mode === 'llm' ? (
        <p className="mt-2 whitespace-pre-wrap text-[14.5px] leading-relaxed text-navy-900">
          {m.text}
          {m.pending && <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse rounded-sm bg-brand-500 align-middle" />}
        </p>
      ) : null}
      {m.mode === 'llm' && !m.pending && m.check && !m.check.ok && (
        <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-amber-50 p-2.5 text-[12px] leading-relaxed text-amber-800">
          <Icon name="ShieldAlert" size={14} className="mt-0.5 shrink-0" />
          <span>
            답변 중 <b>{m.check.issues.slice(0, 4).join(', ')}</b> 부분은 근거 조항에서 그대로 확인되지 않았어요. AI가 잘못 옮겼을 수 있으니 아래 근거 조항 원문을 꼭 확인하세요.
          </span>
        </div>
      )}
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
            {m.error ? 'AI 응답 중 연결이 끊겼어요. ' : 'AI가 꺼져 있어 '}조항 원문 발췌만 보여드려요. 상단 「검색 모드」를 눌러 Kanana를 켤 수 있어요.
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

// 확정 답변 원문 펼쳐 보기 (AI가 정리한 답과 대조용)
function FactOriginal({ text }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="mt-2">
      <button onClick={() => setOpen((v) => !v)} className="flex items-center gap-1 text-[12px] font-semibold text-brand-600" aria-expanded={open}>
        <Icon name="BadgeCheck" size={13} /> 확정 답변 원문 {open ? '접기' : '보기'}
        <Icon name="ChevronDown" size={13} className={`transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <p className="mt-1.5 whitespace-pre-wrap rounded-xl bg-surface p-3 text-[13px] leading-relaxed text-navy-700">{text}</p>}
    </div>
  )
}
