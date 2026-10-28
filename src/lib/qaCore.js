// 훈령 상담 공통 단계 (상담 화면과 '#/qa-check' 점검 페이지가 함께 사용)
import { relevance, search } from './search.js'
import { llmConfig } from './llm.js'
import data from '../data/regulations.json'

export const MIN_SCORE = 6 // 이보다 낮으면 '관련 조항 없음'

// ② 훈령 검색 + ③ 관련성 검사 → { found, sources }
export function findSources(q, rewritten = '') {
  const query = rewritten ? `${q} ${rewritten}` : q
  let sources = search(query, llmConfig.topK)
  let found = sources.length > 0 && sources[0].score >= MIN_SCORE && relevance(query, sources[0]) >= 0.4
  if (!found && rewritten) {
    // 다듬은 검색어만으로 한 번 더 시도 (오타가 심한 원문이 점수를 깎는 경우)
    sources = search(rewritten, llmConfig.topK)
    found = sources.length > 0 && sources[0].score >= MIN_SCORE && relevance(rewritten, sources[0]) >= 0.4
  }
  return { found, sources: found ? sources : [] }
}

const byId = new Map(data.chunks.map((c) => [c.id, c]))
export const chunksByIds = (ids) => ids.map((id) => byId.get(id)).filter(Boolean)
