// 훈령 조항 검색 (BM25 + 한글 2글자 단위 토큰) — 네트워크·서버 없이 브라우저에서 동작
import data from '../data/regulations.json'

// 일상 표현 → 훈령 용어 (검색어 확장). 자주 묻는 표현을 추가할수록 정확해져요.
const SYNONYMS = [
  [/지각|늦게|늦으면|늦었|늦을/, '지연 도착 지연도착 입소'],
  [/폰|핸드폰|휴대폰|스마트폰/, '휴대폰 개인소유정보통신 장비'],
  [/술|마시|음주|숙취/, '음주자 음주'],
  [/담배|흡연|전자담배/, '흡연 금연구역 흡연 장소'],
  [/미루|미룰|연기|바꾸|변경/, '연기 예비군훈련 연기 연기대상 연기 사유'],
  [/몇 ?시간|며칠|몇 ?일|기간|얼마나 ?(받|해)/, '훈련기간 시간 2박 3일 4일 동원훈련 기본훈련 작계훈련'],
  [/서류|증빙|진단서|증명서/, '구비서류 진단서 증명'],
  [/직종|직업|공무원|면제|보류|빠질 ?수|안 ?받아도/, '보류 법규보류 방침보류 직종'],
  [/시험|자격증|응시|수험/, '시험응시 응시원서 연기'],
  [/결혼|출산|회갑|육아/, '결혼 출산 회갑 육아휴직 연기'],
  [/출국|해외|여행|외국/, '출국 국외체제 연기'],
  [/장례|돌아가|사망|위독/, '사망 위독 직계가족 연기'],
  [/준비물|챙겨|지참|가져/, '개인피복 지참 전투복 전투화 복장'],
  [/양식|서식|신청서|사유서/, '서식 신청서 사유서'],
  [/돈|훈련비|일당|지급|입금|보상비/, '훈련비 참가비 급식비 교통비 지급'],
  [/밥|점심|식사|급식/, '급식 급식비 식사'],
  [/옷|복장|군복|전투복|전투화|모자/, '복장 복장불량자 착용 전투복 전투화 개인피복'],
  [/운동화|슬리퍼|사복|청바지|반바지/, '복장 복장불량자 착용 전투화 개인피복'],
  [/아프|아파|질병|환자|병원|다쳐/, '환자 질병 연기'],
  [/안 ?가면|불참|빠지|안가/, '무단불참 불참 보충훈련 고발'],
  [/몇 ?시|시간|입소|퇴소|끝나/, '입소시간 퇴소시간 훈련시간'],
  [/몇 ?년차|연차|언제까지/, '년차 훈련대상 8년차'],
  [/주말|휴일|토요일|일요일/, '휴일예비군훈련 휴일'],
  [/아무 ?데서나|다른 ?지역|타 ?지역|지역|전국/, '전국단위훈련 원하는 예비군훈련장'],
  [/신청|선택|날짜/, '훈련일정 자율선택 인터넷 신청'],
  [/상비|투잡|비상근/, '상비예비군 소집기간'],
  [/학생|대학/, '학생예비군 대학'],
  [/통지|문자|알림|고지/, '소집통지서 전자고지 소집통지'],
  [/과태료|벌금|처벌|고발/, '과태료 고발'],
  [/이사|전입|주소/, '전입 거주지 이동 소속변경'],
  [/원격|온라인|인터넷 ?교육/, '원격교육'],
  [/아이|자녀|어린이집|유치원|맞벌이/, '맞벌이 한 부모 자녀 등원 지연 입소'],
]

const STOP = new Set(['예비군', '훈련', '하면', '되나요', '어떻게', '있나요', '뭐예요', '인가요', '해야', '하나요', '돼요', '알려줘', '궁금'])

function tokenize(text) {
  const words = (text.toLowerCase().match(/[가-힣]+|[a-z]+|\d+/g) || []).filter((w) => !STOP.has(w))
  const out = []
  for (const w of words) {
    out.push(w)
    if (/[가-힣]/.test(w) && w.length > 2) for (let i = 0; i < w.length - 1; i++) out.push(w.slice(i, i + 2))
  }
  return out
}

// ── 색인 (최초 1회) ──
const docs = data.chunks.map((c) => {
  const body = tokenize(c.text)
  const head = tokenize(`${c.title} ${c.section} ${c.chapter}`)
  const tf = new Map()
  body.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1))
  head.forEach((t) => tf.set(t, (tf.get(t) || 0) + 3)) // 조문 제목 가중치
  return { c, tf, len: body.length + head.length * 3 }
})
const N = docs.length
const avgLen = docs.reduce((s, d) => s + d.len, 0) / N
const df = new Map()
docs.forEach((d) => d.tf.forEach((_, t) => df.set(t, (df.get(t) || 0) + 1)))

export function expandQuery(q) {
  return SYNONYMS.reduce((acc, [re, add]) => (re.test(q) ? `${acc} ${add}` : acc), q)
}

export function search(query, k = 4) {
  const terms = [...new Set(tokenize(expandQuery(query)))]
  const wantsForm = /양식|서식|신청서|사유서|확인서|지원서/.test(query)
  const k1 = 1.4
  const b = 0.75
  const scored = docs.map((d) => {
    let s = 0
    for (const t of terms) {
      const f = d.tf.get(t)
      if (!f) continue
      const idf = Math.log(1 + (N - df.get(t) + 0.5) / (df.get(t) + 0.5))
      s += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.len) / avgLen)))
    }
    // 서식(별지)을 찾는 질문이면 서식 조각을 우선
    if (wantsForm && d.c.type === 'form') s *= 1.8
    return { ...d.c, score: s }
  })
  return scored.sort((a, b) => b.score - a.score).slice(0, k).filter((r) => r.score > 0)
}

// 관련성 검사: 질문의 핵심 단어 중 절반 이상이 조항에 실제로 등장해야 '관련 있음'
const JOSA = /(할때|할 때|하면|해서|할|한가요|인가요|하나요|되나요|있나요|없나요|이에요|예요|해요|돼요|나요|으면|에서|에게|으로|까지|부터|이랑|하고|이나|면|로|랑|나|은|는|이|가|을|를|에|의|도|만|요)$/
const VAGUE = new Set(['필요', '가능', '방법', '경우', '무엇', '어디', '언제', '누가', '얼마나', '정도', '관련', '대해', '같아', '같은', '어떻게', '어떡해', '써도', '해도', '가도', '가면', '받아', '받을', '받아도', '싶어', '싶어요', '중에', '때문', '때문에', '그냥', '혹시', '다른', '진짜', '정말', '알려', '알려줘', '알려주세요', '얼마', '줘요', '대신', '신어도', '입어도', '되요'])

export function relevance(query, chunk) {
  const words = (query.match(/[가-힣]{2,}|[a-z]{2,}|\d+/gi) || [])
    .filter((w) => !STOP.has(w) && !VAGUE.has(w))
    .map((w) => {
      let x = w
      for (let i = 0; i < 2 && x.length > 2; i++) x = x.replace(JOSA, '')
      return { raw: w, stem: x.length >= 2 ? x : w }
    })
    .filter(({ stem }) => !STOP.has(stem) && !VAGUE.has(stem))
  const text = `${chunk.title} ${chunk.text}`
  if (!words.length) {
    // "안 가면?"처럼 핵심어가 없을 땐 일상 표현 사전으로만 판단
    const syn = SYNONYMS.find(([re]) => re.test(query))
    return syn && syn[1].split(' ').some((t) => text.includes(t)) ? 1 : 0
  }
  const hit = words.filter(({ raw, stem }) => {
    if (text.includes(stem)) return true
    const syn = SYNONYMS.find(([re]) => re.test(raw))
    return syn ? syn[1].split(' ').some((t) => text.includes(t)) : false
  })
  return hit.length / words.length
}

// LLM 없이도 보여줄 수 있는 '핵심 문장' 추출 (질문 단어가 많이 들어간 줄)
export function keyLines(chunk, query, n = 3) {
  const terms = new Set(tokenize(expandQuery(query)))
  return chunk.text
    .split('\n')
    .map((line, i) => ({ line, i, s: line.endsWith('(계속)') ? 0 : tokenize(line).filter((t) => terms.has(t)).length }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, n)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.line)
}

export const regulationDocs = data.docs
export const cite = (c) => `「${c.doc}」 ${c.no}${c.hang ? c.hang : ''}(${c.title})`
