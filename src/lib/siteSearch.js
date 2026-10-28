// 사이트 통합 검색 — 메뉴·안내·FAQ·준비물·혜택·훈령을 한 번에 찾기 (인터넷·서버 없이 브라우저에서 동작)
//
// ★ 기능을 새로 추가하면 아래 SOURCES 에 항목만 더하면 검색에 자동으로 나와요.
//   { type, title, desc, to, keywords }  → type 은 GROUPS 의 키 중 하나
import { benefits, faqs, programInfo } from '../data/content.js'
import { checklist, eHealth, loginServices, tips, trainingGroups } from '../data/training.js'
import { relevance, search as searchRegulations } from './search.js'
import { FACTS } from './facts.js'

export const GROUPS = {
  page: { label: '바로가기', icon: 'ArrowRight' },
  training: { label: '훈련 준비', icon: 'Backpack' },
  benefit: { label: '혜택·상비예비군', icon: 'Gift' },
  faq: { label: '자주 묻는 질문', icon: 'CircleHelp' },
  regulation: { label: '훈령에서 찾기', icon: 'BookOpen' },
}

const PAGES = [
  { title: '첫 화면', desc: '예비군 길잡이 홈', to: '/', keywords: '홈 메인 처음' },
  { title: '내 혜택 찾기', desc: '질문 3개로 나에게 맞는 혜택 확인', to: '/quiz/1', keywords: '혜택 퀴즈 테스트 맞춤 추천 상비예비군 지원' },
  { title: '보상 계산기', desc: '활동 일수별 예상 보상 계산', to: '/simulator?p=long', keywords: '보상 계산 돈 금액 훈련보상비 일당 수입 얼마' },
  { title: '훈련 가이드', desc: '연차별 훈련·준비물 체크리스트·당일 팁', to: '/training', keywords: '훈련 준비물 체크리스트 연차 동원 기본 작계 학생' },
  { title: '개선 건의', desc: '로그인 없이 익명으로 제도·서비스 개선 의견 보내기', to: '/suggest', keywords: '건의 의견 제안 불편 개선 민원 신고' },
  { title: '훈령 AI 상담', desc: '훈령을 근거로 쉬운 말로 답변', to: '/qa', keywords: '챗봇 질문 상담 AI 훈령 규정 물어보기' },
]

// 검색 대상 목록 (데이터 파일에서 자동으로 만들어짐)
export const SOURCES = [
  ...PAGES.map((p) => ({ type: 'page', ...p })),
  ...checklist.map((c) => ({
    type: 'training',
    title: `준비물 · ${c.label}`,
    desc: `${c.required ? '필수' : '선택'} — ${c.desc}`,
    to: '/training',
    keywords: `준비물 챙길 것 지참 ${c.group}`,
  })),
  ...tips.map((t) => ({ type: 'training', title: t.title, desc: t.desc, to: '/training', keywords: '팁 당일 훈련' })),
  ...trainingGroups.flatMap((g) =>
    g.items.map((t) => ({
      type: 'training',
      title: `${t.name} (${g.label})`,
      desc: `${t.who} · ${t.form} · ${t.pay}`,
      to: '/training',
      keywords: `훈련 종류 연차 ${g.label} 훈련비 교통비 기간`,
    })),
  ),
  { type: 'training', title: eHealth.title, desc: eHealth.desc, to: '/training', keywords: '문진 문진표 건강 전자문진 로그인 없이' },
  ...loginServices.map((s) => ({ type: 'training', title: s.title, desc: `${s.desc} · 로그인 필요(연동 예정)`, to: '/training', keywords: '로그인 연동 예비군앱' })),
  ...benefits.map((b) => ({ type: 'benefit', title: b.title, desc: b.desc, to: '/quiz/1', keywords: `혜택 상비예비군 ${b.tag}` })),
  ...Object.entries(programInfo).map(([id, p]) => ({
    type: 'benefit',
    title: `${id === 'long' ? '장기' : '단기'} 상비예비군 · ${p.tagline}`,
    desc: p.summary,
    to: `/simulator?p=${id}`,
    keywords: `상비예비군 비상근 소집 보상 ${p.points.join(' ')} ${p.fitFor}`,
  })),
  ...faqs.map((f) => ({ type: 'faq', title: f.q, desc: f.a, to: '/', keywords: 'FAQ 질문' })),
  // 훈령 확정 답변 FAQ → 누르면 훈령 AI 상담에서 바로 답이 나옴
  ...FACTS.filter((f) => f.faq).map((f) => ({ type: 'faq', title: f.faq, desc: '훈령 원문 기준 확정 답변', to: `/qa?q=${encodeURIComponent(f.faq)}`, keywords: `${f.id} 예비군 훈련` })),
]

const norm = (s) => (s || '').toLowerCase().replace(/\s+/g, '')
// 거의 모든 항목에 들어 있어 순위를 흐리는 말은 점수에서 뺌 (이것만 입력하면 그대로 사용)
const COMMON = new Set(['예비군', '훈련', '때문에', '때문', '어떻게', '하면', '해요', '돼요', '되나요', '있나요', '뭐예요', '알려줘', '방법', '관련'])
const JOSA = /(은|는|이|가|을|를|에|의|도|만|로|으로|에서|이랑|하고)$/
const words = (q) => {
  const all = (q.toLowerCase().match(/[가-힣a-z0-9]+/g) || []).map((w) => (w.length > 2 ? w.replace(JOSA, '') : w))
  const core = all.filter((w) => !COMMON.has(w))
  return core.length ? core : all
}

export function siteSearch(query, limitPerGroup = 4) {
  const q = query.trim()
  if (!q) return []
  const ws = words(q)
  const nq = norm(q)
  const scored = SOURCES.map((it) => {
    const t = norm(it.title)
    const k = norm(it.keywords)
    const d = norm(it.desc)
    let s = 0
    if (t.includes(nq)) s += 6
    for (const w of ws) {
      if (t.includes(w)) s += 3
      else if (k.includes(w)) s += 2
      else if (d.includes(w)) s += 1
    }
    return { ...it, score: s }
  }).filter((x) => x.score > 0)

  // 가장 잘 맞는 결과의 절반 점수도 안 되는 항목은 빼서 목록을 깔끔하게
  const best = Math.max(0, ...scored.map((x) => x.score))
  const good = scored.filter((x) => x.score >= Math.max(2, best * 0.5))
  const out = []
  for (const type of Object.keys(GROUPS)) {
    if (type === 'regulation') continue
    const list = good.filter((x) => x.type === type).sort((a, b) => b.score - a.score).slice(0, limitPerGroup)
    if (list.length) out.push({ type, items: list })
  }

  // 훈령: 관련 조항이 확실할 때만 보여주고, 누르면 훈령 AI가 그 질문에 바로 답함
  if (q.length >= 2) {
    const seen = new Set()
    const regs = searchRegulations(q, 8)
      .filter((r) => r.score >= 6 && relevance(q, r) >= 0.4)
      .filter((r) => !seen.has(`${r.doc}${r.no}`) && seen.add(`${r.doc}${r.no}`)) // 같은 조문·별표가 여러 조각이면 한 번만
      .slice(0, 3)
    // 문장형 질문(단어 2개 이상·물음표)이면 훈령 결과를 맨 위로
    const isQuestion = ws.length >= 2 || /[?？]|나요|까요|돼요|되나|가능/.test(q)
    if (regs.length)
      out[isQuestion ? 'unshift' : 'push']({
        type: 'regulation',
        items: [
          { type: 'regulation', title: `훈령 AI에게 물어보기: “${q}”`, desc: '관련 조항을 근거로 쉬운 말로 답해드려요', to: `/qa?q=${encodeURIComponent(q)}`, ask: true },
          ...regs.map((r) => ({
            type: 'regulation',
            title: `${r.no} ${r.title}`,
            desc: `「${r.doc}」`,
            to: `/qa?q=${encodeURIComponent(q)}`,
          })),
        ],
      })
  }
  return out
}

export const SEARCH_SUGGESTIONS = ['준비물', '훈련 연기', '훈련비', '상비예비군', '전자 문진', '늦으면']
