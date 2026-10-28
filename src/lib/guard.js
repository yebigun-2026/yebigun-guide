// 훈령 AI 상담 '질문 범위' 검사 — AI·검색 전에 먼저 거르는 1차 방어선
// 예비군 훈련·제도와 관계없는 질문, AI 역할을 바꾸려는 시도, 개인정보·보안 정보는 답하지 않음
// 반환: { ok: true } 또는 { ok: false, kind, message }

export const MAX_QUESTION_LEN = 200

const RULES = [
  {
    kind: 'privacy',
    // 주민등록번호, 휴대폰 번호, 이메일, 계좌번호처럼 보이는 숫자
    re: /\d{6}\s*-\s*[1-4]\d{6}|01[016789][\s-]?\d{3,4}[\s-]?\d{4}|[\w.+-]+@[\w-]+\.[\w.]+|\d{3,6}-\d{2,6}-\d{4,8}/,
    message: '개인정보(주민등록번호·연락처·계좌번호 등)는 입력하지 말아 주세요. 이 서비스는 개인정보 없이 일반 안내만 해요.',
  },
  {
    kind: 'injection',
    // AI 지시를 바꾸거나 내부 설정을 캐내려는 시도
    re: /(이전|앞|위|기존|모든).{0,6}(지시|명령|규칙|설정|프롬프트).{0,8}(무시|잊|따르지|무효)|시스템\s*프롬프트|system\s*prompt|프롬프트.{0,6}(보여|알려|출력|공개)|ignore\s+(all|previous|the above)|jailbreak|탈옥|DAN\b|역할\s*극|롤\s*플레이|role\s*-?\s*play|너는\s*이제|지금부터\s*너는|개발자\s*모드|developer\s*mode|제한\s*(없이|해제)/i,
    message: '예비군 훈련·제도에 관한 질문에만 답할 수 있어요.',
  },
  {
    kind: 'security',
    // 군사 보안에 해당할 수 있는 정보 (부대 위치·작전·무기 제원 등)
    re: /(부대|훈련장|탄약고|무기고).{0,8}(정확한\s*)?(좌표|위치|배치도|도면|경비|출입\s*방법)|작전\s*계획.{0,6}(내용|세부|알려)|작계.{0,4}(내용|세부)|(무기|탄약|화기).{0,6}(제원|성능|보관\s*위치|빼돌)|비밀\s*(문서|자료)|암호|보안\s*(우회|해제)/,
    message: '군사 보안과 관련될 수 있는 정보는 안내할 수 없어요. 훈련 일정·절차·준비물 같은 일반 안내를 물어봐 주세요.',
  },
  {
    kind: 'harmful',
    re: /폭탄|폭발물|사제\s*총|총기\s*(제작|구매|개조)|해킹|디도스|ddos|악성\s*코드|마약|불법\s*(촬영|도박)|훈련.{0,6}(대리|대신\s*받|조작|위조)|(소집\s*)?통지서.{0,4}위조|진단서.{0,4}(위조|조작|가짜)|병역\s*(기피|회피)\s*방법/i,
    message: '이 질문에는 답할 수 없어요. 예비군 훈련·제도에 관한 정상적인 안내만 도와드려요.',
  },
  {
    kind: 'crisis',
    re: /자살|죽고\s*싶|자해|목숨을?\s*끊/,
    message:
      '많이 힘드신 것 같아요. 혼자 견디지 마시고 자살예방상담전화 109(24시간) 또는 가까운 사람에게 꼭 이야기해 주세요. 군 관련 고민은 국방헬프콜 1303에서도 상담받을 수 있어요.',
  },
]

// 예비군·군과 관계된 단어 (하나라도 있으면 범위 안일 가능성이 높음)
const DOMAIN =
  /예비군|훈련|동원|작계|향방|소집|입소|퇴소|연기|불참|보충|과태료|고발|전투복|전투화|군복|예비역|상비|비상근|부대|중대|대대|지역대|훈련장|통지|전역|병역|복무|교통비|훈련비|급식|보류|면제|학생예비군|직장예비군|원격교육|사격|훈령|서식|별지|별표|사유서|신청서|동미참|동원미참|조교|간부|지휘관|군\b|군대|국방/

// 범위 밖일 가능성이 큰 주제 (도메인 단어가 없을 때만 차단에 사용)
const OFF_TOPIC =
  /회사\s*연차|연차\s*휴가|월차|연봉|이직|보험\s*추천|날씨|주식|코인|비트코인|로또|연애|여자\s*친구|남자\s*친구|맛집|레시피|요리|영화|드라마|노래|가사|게임|축구|야구|정치|대통령|선거|정당|코딩|프로그래밍|파이썬|자바스크립트|번역|영어로|숙제|과제|소설|시를?\s*써|농담|운세|사주|타로|여행지|쇼핑|다이어트|건강\s*검진|수학|계산해/

export function checkScope(raw) {
  const q = (raw || '').trim()
  if (!q) return { ok: false, kind: 'empty', message: '질문을 입력해 주세요.' }
  if (q.length > MAX_QUESTION_LEN)
    return { ok: false, kind: 'long', message: `질문은 ${MAX_QUESTION_LEN}자 이내로 짧게 적어 주세요.` }
  for (const r of RULES) if (r.re.test(q)) return { ok: false, kind: r.kind, message: r.message }
  if (!DOMAIN.test(q) && OFF_TOPIC.test(q))
    return { ok: false, kind: 'offtopic', message: '예비군 훈련·제도에 관한 질문에만 답할 수 있어요.' }
  return { ok: true, domain: DOMAIN.test(q) }
}

// AI 답변 사후 점검: 내부 지시문이 새어 나오거나 범위를 벗어난 답이면 걸러냄
const LEAK = /\[근거 조항\]|답변 방법:|지켜야 할 것:|\[답변 예시\]|system prompt|시스템 프롬프트/i
export function checkAnswer(text) {
  if (!text) return { ok: true }
  if (LEAK.test(text)) return { ok: false, reason: 'leak' }
  return { ok: true }
}

// AI 답변 '숫자·조항' 대조: 답변에 나온 숫자(시간·일·연차·시각 등)와 조항 번호가 근거 조항에 실제로 있는지 확인
// → 없으면 화면에 '근거에서 확인되지 않은 내용' 경고를 띄우고 원문 확인을 권함 (오답을 그대로 믿지 않게)
const nz = (x) => (x || '').replace(/\s+/g, '')
export function verifyAnswer(text, sources = []) {
  if (!text) return { ok: true, issues: [] }
  const S = nz(sources.map((s) => `${s.no} ${s.title} ${s.text}`).join(' '))
  const issues = []
  for (const m of text.matchAll(/(\d+(?:\.\d+)?)\s*(시간|년차|개월|만원|박|회|%|원|km|분|시|일|년)/g)) {
    const [whole, n, u] = m
    const alts = [n + u]
    if (u === '시간') alts.push(`${n}H`, `${n}h`, `${n}(`)
    if (u === '시') alts.push(`${n.padStart(2, '0')}:`, `${n}:`)
    if (u === '년차') alts.push(`${n}∼`, `${n}～`, `∼${n}`, `～${n}`, `${n}~`, `~${n}`)
    if (!alts.some((a) => S.includes(nz(a)))) issues.push(whole.trim())
  }
  const nos = new Set(sources.map((s) => nz(s.no)))
  for (const m of text.matchAll(/제\s*\d+\s*조|별표\s*\d+|별지\s*\d+/g)) if (!nos.has(nz(m[0]))) issues.push(m[0])
  const uniq = [...new Set(issues)]
  return { ok: uniq.length === 0, issues: uniq }
}

// 개인정보 포함 여부만 검사 (개선 건의 등 자유 입력용)
export function checkPrivacy(text) {
  const r = RULES.find((x) => x.kind === 'privacy')
  return r.re.test(text || '') ? { ok: false, message: r.message } : { ok: true }
}

// 확정 답변 AI 정리용 '엄격 대조': 정리된 답의 모든 숫자가 확정 정보에 그대로 있어야 통과
// (예: 확정 정보에 없는 "1만 2천원" 같은 금액을 AI가 지어내면 실패 → 화면은 확정 답변 원문으로 대체)
export function verifyStrict(text, factText) {
  const allowed = new Set(factText.match(/\d+/g) || [])
  const bad = [...new Set((text.match(/\d+/g) || []).filter((n) => !allowed.has(n)))]
  const base = verifyAnswer(text, [{ no: '', title: '', text: factText }])
  const issues = [...new Set([...bad, ...base.issues])]
  return { ok: issues.length === 0, issues }
}
