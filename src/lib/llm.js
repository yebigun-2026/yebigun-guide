// 로컬 LLM(Ollama) 연동 — 인터넷 없이 노트북 안에서 동작
import cfg from '../data/llm.json'
import { cite } from './search.js'

export const llmConfig = cfg

// 연결 상태 확인: { ok, models, hasModel }
export async function checkLLM() {
  try {
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), 1500)
    const res = await fetch(`${cfg.baseUrl}/api/tags`, { signal: ctrl.signal })
    clearTimeout(t)
    if (!res.ok) return { ok: false }
    const json = await res.json()
    const models = (json.models || []).map((m) => m.name)
    return { ok: true, models, hasModel: models.some((m) => m === cfg.model || m.startsWith(`${cfg.model}:`)) }
  } catch {
    return { ok: false }
  }
}

const SYSTEM = `너는 '예비군 길잡이'의 예비군 상담 도우미야. 예비군의 질문에, 아래 [근거 조항]을 읽고 이해한 뒤 **네 말로 풀어서** 답한다.

답변 방법:
1. 첫 문장에서 질문에 대한 결론부터 말한다. (예: "1시간 이내면 입소할 수 있어요.", "연기 신청이 가능해요.")
2. 이어서 꼭 알아야 할 조건·예외·해야 할 일을 2~4문장으로 설명한다. 질문과 관련 없는 조항 내용은 빼고, 여러 조항에 걸친 내용은 하나로 합쳐 정리한다.
3. 조항 문장을 그대로 베끼지 않는다. "~한다/~처리한다" 같은 법령 말투 대신 "~해요/~돼요" 존댓말로, 어려운 용어는 쉬운 말로 바꾼다. (예: 무단불참 처리 → 훈련에 안 온 것으로 처리)
4. 마지막 줄에 "근거: 「훈령 이름」 제○조" 형식으로 실제 사용한 조항만 적는다.

지켜야 할 것:
- [근거 조항]에 없는 내용은 지어내지 말고 "훈령에서 확인되지 않아요. 예비군 홈페이지(예비군앱)나 소속 예비군부대에 문의해 주세요."라고 답한다.
- 개인의 면제·처벌 여부를 단정하지 말고, 최종 판단은 소속 예비군부대에 확인하라고 덧붙인다.
- 개인정보(이름, 주민번호, 연락처 등)를 묻지 않는다.

[답변 예시]
질문: 동원훈련 늦으면 어떻게 돼요?
답변: 동원훈련Ⅰ형(2박 3일)은 1시간 이내로 늦으면 입소할 수 있지만, 늦은 시간만큼 보충훈련을 받아요. 동원훈련Ⅱ형이나 기본훈련처럼 예비군훈련장으로 가는 훈련은 늦으면 훈련에 안 온 것으로 처리되니 꼭 시간을 지켜야 해요. 다만 교통사고처럼 어쩔 수 없는 사유를 증명하면 10시까지는 부대장 판단으로 입소할 수 있어요. 정확한 처리는 소속 예비군부대에 확인해 주세요.
근거: 「예비군 교육훈련 훈령」 제30조①`

export function buildMessages(question, chunks, history = []) {
  let used = 0
  const ctx = []
  for (const c of chunks) {
    const block = `${cite(c)}\n${c.text}`
    if (used + block.length > cfg.maxContextChars) break
    ctx.push(block)
    used += block.length
  }
  return [
    { role: 'system', content: SYSTEM },
    ...history.slice(-4),
    { role: 'user', content: `[근거 조항]\n${ctx.join('\n\n---\n\n')}\n\n[질문]\n${question}` },
  ]
}

// 스트리밍 답변: onToken(text) 이 글자 단위로 호출됨
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const RETRIES = 2 // Ollama 내부 연결이 순간적으로 끊기거나 모델을 다시 올리는 경우 자동 재시도

// 스트리밍 답변: onToken(전체텍스트) 이 글자 단위로 호출됨, onRetry(n) 은 재시도할 때 호출
export async function streamAnswer(messages, onToken, signal, onRetry) {
  let lastErr
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    if (attempt > 0) {
      onRetry?.(attempt)
      await sleep(1500 * attempt)
    }
    let full = ''
    try {
      return await streamOnce(messages, (t) => {
        full = t
        onToken(t)
      }, signal)
    } catch (e) {
      if (signal?.aborted) throw e
      lastErr = e
      // 이미 글자가 나온 뒤 끊겼으면 같은 답을 처음부터 다시 받음 (화면은 새 답으로 교체)
      if (full) onToken('')
    }
  }
  throw lastErr
}

async function streamOnce(messages, onToken, signal) {
  const res = await fetch(`${cfg.baseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: cfg.model, messages, stream: true, keep_alive: -1, options: { temperature: cfg.temperature, num_ctx: cfg.numCtx } }),
    signal,
  })
  if (!res.ok || !res.body) throw new Error(`LLM 응답 오류 (${res.status})`)
  const reader = res.body.getReader()
  const dec = new TextDecoder()
  let buf = ''
  let full = ''
  let stats = null
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    buf += dec.decode(value, { stream: true })
    const lines = buf.split('\n')
    buf = lines.pop()
    for (const line of lines) {
      if (!line.trim()) continue
      const j = JSON.parse(line)
      if (j.error) throw new Error(j.error) // 스트림 도중 Ollama 오류
      if (j.done) stats = j
      const piece = j.message?.content || ''
      if (piece) {
        full += piece
        onToken(full)
      }
    }
  }
  if (!stats) throw new Error('응답이 중간에 끊겼어요')
  // 속도 정보 (Ollama 마지막 응답): 생성 토큰 수 / 시간, 모델 로드 시간
  const perf = {
    tokensPerSec: stats.eval_count && stats.eval_duration ? stats.eval_count / (stats.eval_duration / 1e9) : null,
    totalSec: stats.total_duration ? stats.total_duration / 1e9 : null,
    loadSec: stats.load_duration ? stats.load_duration / 1e9 : null,
  }
  return { text: full, perf }
}

// 질문 다듬기: 은어·오타·구어체 질문을 훈령 검색어로 바꿈 (검색 정확도 향상용, 화면에도 표시)
const REWRITE = `너는 예비군 훈령 검색 도우미야. 사용자의 질문을 예비군 훈령에서 찾기 좋은 검색어로 바꿔라.
- 오타를 고치고, 은어·줄임말·구어체를 훈령 용어로 바꾼다. (예: 동미참→동원훈련Ⅱ형, 늦다→지연 도착, 폰→휴대폰, 빠지다→불참, 미루다→연기)
- 설명 없이 핵심 검색어 3~8개만 공백으로 구분해 한 줄로 출력한다.
- 예비군·군 훈련과 무관한 질문이면 "무관" 한 단어만 출력한다.`

export async function rewriteQuery(question, timeoutMs = 20000) {
  for (let attempt = 0; attempt <= 1; attempt++) {
    const r = await rewriteOnce(question, timeoutMs)
    if (r !== null) return r
    await sleep(1200)
  }
  return '' // 실패해도 원래 질문으로 검색은 계속
}

async function rewriteOnce(question, timeoutMs) {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), timeoutMs)
  try {
    const res = await fetch(`${cfg.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: cfg.model,
        stream: false,
        keep_alive: -1,
        messages: [
          { role: 'system', content: REWRITE },
          { role: 'user', content: question },
        ],
        options: { temperature: 0, num_predict: 48, num_ctx: cfg.numCtx }, // num_ctx 를 답변과 같게 해야 모델이 다시 로드되지 않음
      }),
      signal: ctrl.signal,
    })
    if (!res.ok) return null
    const json = await res.json()
    const line = (json.message?.content || '').split('\n')[0].replace(/["'`*#:]/g, ' ').trim()
    return line === '무관' ? '' : line.slice(0, 80)
  } catch {
    return null
  } finally {
    clearTimeout(t)
  }
}

// ── 시연 보험: 성공한 AI 답변을 이 브라우저에 저장 → AI가 끝내 응답하지 못하면 저장된 답변을 보여줌 ──
const CACHE_KEY = 'hb-ai-answers-v1'
const norm = (q) => q.replace(/[\s?.!~]/g, '')

export function saveAnswerCache(question, text, sourceIds) {
  try {
    const all = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
    all[norm(question)] = { text, sourceIds, at: Date.now() }
    localStorage.setItem(CACHE_KEY, JSON.stringify(all))
  } catch {
    /* 저장 불가 환경이면 무시 */
  }
}

export function loadAnswerCache(question) {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')[norm(question)] || null
  } catch {
    return null
  }
}

export function countAnswerCache() {
  try {
    return Object.keys(JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')).length
  } catch {
    return 0
  }
}
