// 훈령 상담 공통 단계 (상담 화면과 '#/qa-check' 점검 페이지가 함께 사용)
import { relevance, search } from './search.js'
import { llmConfig } from './llm.js'
import data from '../data/regulations.json'

export const MIN_SCORE = 6 // 이보다 낮으면 '관련 조항 없음'

// ② 훈령 검색 + ③ 관련성 검사 → { found, sources }
// 상위 결과 중 '점수·관련도 기준을 넘는 조항'이 하나라도 있으면 그 조항을 맨 앞으로 올려 사용
// (1위만 보면, 정답 조항이 2~4위에 있을 때 '관련 조항 없음'으로 잘못 판정되는 문제 방지)
function pickRelevant(sources, query) {
  const hit = sources.find((s) => s.score >= MIN_SCORE && relevance(query, s) >= 0.4)
  return hit ? [hit, ...sources.filter((s) => s !== hit)] : null
}

export function findSources(q, rewritten = '') {
  const query = rewritten ? `${q} ${rewritten}` : q
  let picked = pickRelevant(search(query, llmConfig.topK), query)
  if (!picked && rewritten) {
    // 다듬은 검색어만으로 한 번 더 시도 (오타가 심한 원문이 점수를 깎는 경우)
    picked = pickRelevant(search(rewritten, llmConfig.topK), rewritten)
  }
  if (!picked && rewritten) {
    // AI가 다듬은 검색어가 엉뚱할 때를 대비해 원문만으로도 한 번 더 시도
    picked = pickRelevant(search(q, llmConfig.topK), q)
  }
  return { found: Boolean(picked), sources: picked ?? [] }
}

const byId = new Map(data.chunks.map((c) => [c.id, c]))
export const chunksByIds = (ids) => ids.map((id) => byId.get(id)).filter(Boolean)
