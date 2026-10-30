// 화면에 표시되는 제도·혜택 설명 데이터 (시연용)
// 실제 제도 내용은 예비군 홈페이지의 공식 공고를 확인한 뒤 수정하세요.

export const OFFICIAL_URL = 'https://www.yebigun1.mil.kr'
export const SERVICE_NAME = '예비군 길잡이'

// ── 상비예비군 자가진단 (3문항, 모든 문항이 결과에 반영) ──
// 기준: 「예비군 교육훈련 훈령」 상비예비군 정의(예비역 장교·준사관·부사관·병 중 선발),
//       2026년 육군 상비예비군 모집 공고 요약(병 만 40세 이하, 단기 연 15일·장기 70~180일).
// 자격을 판정하지 않으며, 최종 기준은 공식 모집 공고입니다.
export const QUIZ_LENGTH = 3
export const QUIZ_STEP_LABELS = ['전역 신분', '나이', '참여 시간']
// App·Quiz 진행 표시용
export const questions = [{ id: 'status' }, { id: 'age' }, { id: 'time' }]

const QUIZ = [
  {
    id: 'status',
    title: '전역할 때 신분은\n무엇이었나요?',
    subtitle: '상비예비군은 현역 복무를 마친 예비역 중에서 선발해요',
    options: [
      { value: 'enlisted', label: '병', desc: '병장 등으로 만기 전역', icon: 'User' },
      { value: 'nco', label: '부사관', desc: '하사 ~ 원사', icon: 'ShieldCheck' },
      { value: 'officer', label: '장교·준사관', desc: '중위·대위·준위 등', icon: 'BadgeCheck' },
      { value: 'other', label: '사회복무요원이거나 아직 복무 중', desc: '보충역 · 현역 복무 중', icon: 'CircleHelp' },
    ],
  },
  {
    id: 'age',
    title: '나이가\n어떻게 되나요?',
    subtitle: '정확한 나이는 묻지 않아요. 구간만 골라 주세요',
    options: [
      { value: 'u40', label: '만 40세 이하', desc: '병 지원 가능 연령', icon: 'Zap' },
      { value: '41_50', label: '만 41 ~ 50세', desc: '간부는 계급별 기준 확인', icon: 'Timer' },
      { value: 'o51', label: '만 51세 이상', desc: '간부는 계급별 기준 확인', icon: 'Clock' },
    ],
  },
  {
    id: 'time',
    title: '1년에 시간을\n얼마나 낼 수 있나요?',
    subtitle: '마지막 질문이에요! 고른 일수로 예상 보상을 보여드려요',
    options: [
      { value: 'm1', label: '한 달에 1~2일', desc: '직장·학교 다니면서 · 단기 연 15일', icon: 'CalendarDays', program: 'short', days: 15 },
      { value: 'm30', label: '한 달 정도', desc: '휴가·방학 활용 · 단기 최대 30일', icon: 'CalendarCheck', program: 'short', days: 30 },
      { value: 'q100', label: '3달 정도', desc: '시간 여유가 있어요 · 장기 100일', icon: 'Timer', program: 'long', days: 100 },
      { value: 'h180', label: '반년 정도', desc: '집중해서 참여 · 장기 최대 180일', icon: 'TrendingUp', program: 'long', days: 180 },
    ],
  },
]

/** step: 1~3 */
export function getQuizQuestion(step) {
  return QUIZ[Math.min(QUIZ.length, Math.max(1, step)) - 1]
}

export const timeOption = (value) => QUIZ[2].options.find((o) => o.value === value)

// ── 상비예비군 활동 형태 ─────────────────────
// 일수·금액은 rewards.json 에서 가져옵니다.
export const programInfo = {
  short: {
    tagline: '연 15일 · 최대 30일',
    icon: 'Zap',
    summary: '기본 연 15일(월 1~2일, 동원훈련 포함) 소집되고, 부대 여건에 따라 30일 이내로 추가 소집될 수 있어요.',
    points: ['평일 하루 10만원 · 휴일 하루 15만원', '직장·학교와 함께하기 좋아요', '연 30일 이내 (예비군법 시행령)'],
    fitFor: '일을 하면서 짧게 참여하고 싶은 분',
  },
  long: {
    tagline: '70·100·140·180일',
    icon: 'Timer',
    summary: '선발된 직위에 따라 연 70·100·140·180일 중 하나로 소집돼요.',
    points: ['하루 15만원', '최대 180일 · 2,700만원', '연 30일 초과 180일 이내 (예비군법 시행령)'],
    fitFor: '몇 달 집중해서 참여할 수 있는 분',
  },
}

// ── 상비예비군 혜택 (2026년 모집 공고 요약 기준, 공고마다 다를 수 있음) ──
export const benefits = [
  { id: 'reward', icon: 'Wallet', title: '훈련보상비', desc: '단기 평일 10만원·휴일 15만원, 장기 하루 15만원', tag: '공고' },
  { id: 'px', icon: 'ShoppingBag', title: '군 마트(PX)·복지몰', desc: '복무 기간 본인 PX 이용, 국군복지단 쇼핑몰 이용', tag: '공고' },
  { id: 'care', icon: 'Stethoscope', title: '급식·군병원', desc: '소집 중 급식 제공, 훈련 중 다치면 군병원 진료', tag: '공고' },
  { id: 'career', icon: 'BadgeCheck', title: '다음 해 재선발 우대', desc: '성실히 복무하면 재복무 선발 때 우대, 모범예비군 추천', tag: '공고' },
]

// ── 지원 전 확인할 것 ─────────────────────────
export const conditions = [
  { icon: 'MapPin', title: '부대까지 거리', desc: '숙소가 없어요. 집·직장에서 다닐 수 있는 부대인지 확인하세요.' },
  { icon: 'Briefcase', title: '내 특기와 맞는 자리', desc: '현역 때 비슷한 직책을 맡았으면 우선 선발돼요.' },
  { icon: 'CalendarDays', title: '연말까지 복무', desc: '선발된 해 12월까지 소집에 참여할 수 있어야 해요.' },
  { icon: 'ShieldCheck', title: '결격 사유', desc: '국적·일부 형사 이력 등 제한이 있어요. 공고에서 확인하세요.' },
]

// ── 랜딩 FAQ (오해 풀기) ─────────────────────
export const faqs = [
  {
    q: '개인정보를 입력해야 하나요?',
    a: '전혀요. 이름·연락처·주민번호 등 어떤 정보도 수집하지 않아요. 선택한 답변은 결과를 보여주는 데만 쓰여요.',
  },
  {
    q: '일반 예비군 훈련이랑 뭐가 달라요?',
    a: '상비예비군은 지원자 중 선발되어, 정해진 기간 동안 부대에서 활동하고 그만큼 훈련보상비를 받는 제도예요.',
  },
  {
    q: '여기서 바로 지원되나요?',
    a: '아니요. 이 서비스는 관심사에 맞는 정보를 찾아주는 시연용 프로토타입이에요. 지원은 공식 예비군 홈페이지에서 진행해요.',
  },
]

// 하단 '관련 사이트' (공식 사이트로 새 창 연결)
export const relatedSites = [
  {
    group: '국방·병무',
    links: [
      { name: '국방부', url: 'https://www.mnd.go.kr' },
      { name: '병무청', url: 'https://www.mma.go.kr' },
      { name: '국가보훈부', url: 'https://www.mpva.go.kr' },
    ],
  },
  {
    group: '예비군·전역',
    links: [
      { name: '예비군 홈페이지', url: 'https://www.yebigun1.mil.kr' },
      { name: '제대군인지원센터', url: 'https://www.vnet.go.kr' },
    ],
  },
  {
    group: '법령·민원',
    links: [
      { name: '국가법령정보센터', url: 'https://www.law.go.kr' },
      { name: '국민신문고', url: 'https://www.epeople.go.kr' },
    ],
  },
]

// 개선 건의 분류
export const suggestCategories = ['훈련장 시설', '훈련 내용', '일정·신청', '보상·혜택', '훈령 AI 답변', '이 서비스 개선', '기타']
