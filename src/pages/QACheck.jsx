import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import { TopBar } from '../components/Layout.jsx'
import { GOLDEN } from '../data/qaGolden.js'
import { checkScope, verifyAnswer, verifyStrict } from '../lib/guard.js'
import { answerFromFacts } from '../lib/facts.js'
import { findSources } from '../lib/qaCore.js'
import { buildFactMessages, buildMessages, checkLLM, llmConfig, rewriteQuery, streamAnswer } from '../lib/llm.js'
import { keyLines } from '../lib/search.js'

// 개발·리허설용 '정답 점검' 페이지 (메뉴에는 없음, 주소창에 #/qa-check 입력)
// 실제 상담과 같은 단계(차단 → 확정 답변 → 검색 → AI)로 정답 문항을 돌려 통과/실패를 보여줌
export default function QACheck({ onBack }) {
  const [rows, setRows] = useState([])
  const [running, setRunning] = useState(false)
  const [ai, setAi] = useState(null)
  const stop = useRef(false)

  useEffect(() => {
    checkLLM().then((r) => setAi(r.ok && r.hasModel))
  }, [])

  const run = async () => {
    stop.current = false
    setRunning(true)
    setRows([])
    for (const t of GOLDEN) {
      if (stop.current) break
      const r = await evaluate(t, ai)
      setRows((x) => [...x, r])
    }
    setRunning(false)
  }

  const pass = rows.filter((r) => r.ok).length
  return (
    <div className="flex flex-1 flex-col">
      <TopBar onBack={onBack} title="훈령 AI 정답 점검" />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-10 pt-4 lg:px-8 lg:pt-8">
        <p className="eyebrow">QA check</p>
        <h1 className="mt-1 text-[22px] font-extrabold lg:text-[28px]">정답 문항 {GOLDEN.length}개 점검</h1>
        <p className="mt-1 text-[13px] text-navy-500">
          시연 전·훈령 개정 후·AI 설정 변경 후에 돌려 보세요. 문항은 <code>src/data/qaGolden.js</code> 에서 추가해요.
          {' '}AI 상태: <b>{ai === null ? '확인 중' : ai ? 'AI 연결됨 (실제 답변으로 점검)' : 'AI 꺼짐 (검색 모드로 점검)'}</b>
        </p>
        <div className="mt-4 flex items-center gap-3">
          <button
            onClick={running ? () => (stop.current = true) : run}
            disabled={ai === null}
            className="flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-[15px] font-bold text-white disabled:opacity-40"
          >
            <Icon name={running ? 'X' : 'Zap'} size={17} /> {running ? '멈추기' : '점검 시작'}
          </button>
          {rows.length > 0 && (
            <span className={`text-[15px] font-extrabold ${pass === rows.length ? 'text-brand-500' : 'text-red-700'}`}>
              {pass} / {rows.length} 통과
            </span>
          )}
        </div>

        <ul className="mt-5 space-y-2">
          {rows.map((r, i) => (
            <li key={i} className={`rounded-2xl bg-white p-4 ring-1 ${r.ok ? 'ring-navy-900/10' : 'ring-2 ring-red-600/60'}`}>
              <div className="flex items-start justify-between gap-3">
                <p className="text-[14.5px] font-bold">
                  <span className={r.ok ? 'text-brand-500' : 'text-red-700'}>{r.ok ? '통과' : '실패'}</span> · {r.q}
                </p>
                <span className="shrink-0 rounded bg-surface px-2 py-0.5 text-[11px] font-bold text-navy-500">
                  기대 {r.expect} → 실제 {r.mode}
                </span>
              </div>
              {!r.ok && <p className="mt-1 text-[12.5px] font-semibold text-red-700">{r.reason}</p>}
              {r.ok && r.warn && <p className="mt-1 text-[12.5px] font-semibold text-amber-700">통과했지만 AI 답변에 근거에서 확인되지 않은 숫자·조항이 있어요 (화면에 경고 표시됨)</p>}
              <p className="mt-1.5 line-clamp-4 whitespace-pre-wrap text-[12.5px] text-navy-500">{r.text}</p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}

async function evaluate(t, aiOn) {
  const res = await answer(t.q, aiOn)
  const base = { q: t.q, expect: t.expect, mode: res.mode, text: res.text, warn: res.warn }
  const modeOk = t.expect === res.mode || (t.expect === 'answer' && (res.mode === 'llm' || res.mode === 'search'))
  if (!modeOk) return { ...base, ok: false, reason: `답변 방식이 달라요 (기대 ${t.expect}, 실제 ${res.mode})` }
  if (t.fact && res.factId !== t.fact) return { ...base, ok: false, reason: `다른 규칙이 답했어요 (기대 ${t.fact}, 실제 ${res.factId})` }
  const missing = (t.must || []).filter((group) => !group.some((w) => res.text.includes(w)))
  if (missing.length) return { ...base, ok: false, reason: `꼭 있어야 할 내용 없음: ${missing.map((g) => g.join('/')).join(', ')}` }
  const bad = (t.forbid || []).filter((w) => res.text.includes(w))
  if (bad.length) return { ...base, ok: false, reason: `있으면 안 되는 내용 포함: ${bad.join(', ')}` }
  return { ...base, ok: true }
}

// 상담 화면과 같은 순서: 차단 → 확정 답변 → (AI) 질문 다듬기 → 검색 → AI 답변 / 검색 모드
async function answer(q, aiOn) {
  const scope = checkScope(q)
  if (!scope.ok) return { mode: 'blocked', text: scope.message }
  const fact = answerFromFacts(q)
  if (fact) {
    // 규칙 정답은 원문으로 채점하고, AI가 켜져 있으면 'AI 정리'가 숫자 대조를 통과하는지도 확인 (실패해도 화면은 원문으로 대체되므로 경고만)
    if (!aiOn) return { mode: 'fact', text: fact.text, factId: fact.id }
    try {
      const { text } = await streamAnswer(buildFactMessages(q, fact.text), () => {})
      const v = verifyStrict(text, fact.text)
      return { mode: 'fact', text: v.ok ? `${fact.text}\n\n[AI 정리] ${text}` : fact.text, factId: fact.id, warn: !v.ok }
    } catch {
      return { mode: 'fact', text: fact.text, factId: fact.id, warn: true }
    }
  }
  const rw = aiOn && llmConfig.rewriteQuery ? await rewriteQuery(q) : { text: '', offTopic: false }
  if (rw.offTopic && !scope.domain) return { mode: 'blocked', text: '범위 밖 질문' }
  const { found, sources } = findSources(q, rw.text)
  if (!found) return { mode: 'none', text: '관련 조항 없음' }
  if (!aiOn) return { mode: 'search', text: sources.map((s) => `${s.title}\n${keyLines(s, q, 3).join('\n')}`).join('\n') }
  try {
    const { text } = await streamAnswer(buildMessages(q, sources, []), () => {})
    const v = verifyAnswer(text, sources)
    return { mode: 'llm', text: v.ok ? text : `${text}\n[숫자·조항 대조 경고: ${v.issues.join(', ')}]`, warn: !v.ok }
  } catch (e) {
    return { mode: 'error', text: `AI 오류: ${e.message}` }
  }
}
