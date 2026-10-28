// 화면에 표시되는 제도·혜택 설명 데이터 (시연용)
// 실제 제도 내용은 예비군 홈페이지의 공식 공고를 확인한 뒤 수정하세요.

export const OFFICIAL_URL = 'https://www.yebigun1.mil.kr'
export const SERVICE_NAME = '예비군 길잡이'

// ── 질문 (3개) ──────────────────────────────
export const questions = [
  {
    id: 'life',
    title: '현재 어떤 생활을\n하고 있나요?',
    subtitle: '생활에 맞는 정보부터 보여드릴게요',
    options: [
      { value: 'student', label: '대학생', desc: '학기·방학 일정이 있어요', icon: 'GraduationCap' },
      { value: 'jobseeker', label: '취업준비생', desc: '준비 기간 수입이 고민이에요', icon: 'Search' },
      { value: 'worker', label: '직장인', desc: '회사 다니면서 알아보는 중', icon: 'Briefcase' },
      { value: 'other', label: '기타', desc: '프리랜서·자영업 등', icon: 'User' },
    ],
  },
  {
    id: 'interest',
    title: '가장 관심 있는 혜택은\n무엇인가요?',
    subtitle: '관심 있는 혜택을 가장 먼저 보여드려요',
    options: [
      { value: 'income', label: '추가적인 수입', desc: '훈련보상비가 궁금해요', icon: 'Wallet' },
      { value: 'welfare', label: '군 마트(PX) 등 복지 혜택', desc: '생활에 도움 되는 혜택', icon: 'ShoppingBag' },
      { value: 'schedule', label: '참여 일정 및 활동 조건', desc: '얼마나, 언제 하는지', icon: 'CalendarDays' },
    ],
  },
  {
    id: 'style',
    title: '어떤 활동 방식이\n궁금한가요?',
    subtitle: '마지막 질문이에요!',
    options: [
      { value: 'short', label: '비교적 적은 일수의 활동', desc: '짧게, 부담 없이', icon: 'Zap' },
      { value: 'long', label: '일정 기간 집중적으로 참여하는 활동', desc: '기간을 정해 확실하게', icon: 'Timer' },
      { value: 'unsure', label: '잘 모르겠음', desc: '둘 다 비교해 볼래요', icon: 'CircleHelp' },
    ],
  },
]

// ── 사용자 유형별 문구 ───────────────────────
export const personas = {
  student: {
    label: '대학생',
    headline: '대학생인 당신이\n알아두면 좋은 예비군 혜택!',
    hook: '방학을 활용하면 학기 중 부담 없이 등록금·생활비에 보탤 수 있어요.',
    tips: [
      '방학 기간에 맞춰 모집 공고가 있는지 먼저 확인해 보세요.',
      '학기 중에는 일수가 적은 단기 활동이 병행하기 쉬워요.',
      '수업·시험 일정과 소집 일정이 겹치지 않는지 확인하세요.',
    ],
  },
  jobseeker: {
    label: '취업준비생',
    headline: '취업 준비 중인 당신을 위한\n숨은 예비군 혜택!',
    hook: '준비 기간 동안 일정한 수입원과 경력 관리를 함께 고려해 볼 수 있어요.',
    tips: [
      '일정 기간 집중 참여하는 장기 활동은 수입 계획을 세우기 좋아요.',
      '면접·시험 일정과 겹치지 않도록 소집 기간을 미리 확인하세요.',
      '군 경력을 살린 활동은 자기소개서 경험 소재가 될 수도 있어요.',
    ],
  },
  worker: {
    label: '직장인',
    headline: '직장인인 당신도\n챙길 수 있는 예비군 혜택!',
    hook: '본업을 유지하면서 참여할 수 있는 방식부터 살펴보세요.',
    tips: [
      '연간 참여 일수가 적은 단기 활동이 본업과 병행하기 쉬워요.',
      '회사와 일정을 미리 협의해야 할 수 있어요.',
      '휴가·연차 계획과 소집 일정을 함께 계획해 보세요.',
    ],
  },
  other: {
    label: '예비군',
    headline: '당신이 놓치고 있던\n예비군 혜택!',
    hook: '내 일정에 맞는 활동 방식을 고르는 것부터 시작해 보세요.',
    tips: [
      '프리랜서·자영업자라면 비수기에 맞춘 참여를 고려해 보세요.',
      '거주지와 가까운 부대의 모집 여부를 확인하세요.',
      '세부 조건은 공식 공고에서 꼭 확인하세요.',
    ],
  },
}

// ── 상비예비군 활동 형태 ─────────────────────
// 일수·금액은 rewards.json 에서 가져옵니다.
export const programInfo = {
  short: {
    tagline: '짧게, 부담 없이',
    icon: 'Zap',
    summary: '연간 정해진 비교적 적은 일수만큼 소집되어 부대 훈련에 참여하는 형태예요.',
    points: ['연간 참여 일수가 비교적 적음', '학업·직장과 병행을 고려하기 쉬움', '훈련한 일수만큼 훈련보상비'],
    fitFor: '시간을 많이 내기 어려운 분',
  },
  long: {
    tagline: '기간 집중, 확실한 수입',
    icon: 'Timer',
    summary: '일정 기간 동안 집중적으로 소집되어 현역 장병과 함께 임무·훈련에 참여하는 형태예요.',
    points: ['수개월 단위의 집중 참여', '상대적으로 큰 규모의 훈련보상비', '경력·특기에 따라 다양한 직위 (공고 확인)'],
    fitFor: '일정 기간을 온전히 낼 수 있는 분',
  },
}

// ── 혜택 ────────────────────────────────────
export const benefits = [
  {
    id: 'reward',
    icon: 'Wallet',
    title: '훈련보상비',
    desc: '부대에서 활동한 일수만큼 훈련보상비가 지급돼요. (참여한 만큼 돌아오는 혜택)',
    tag: '활동 보상',
  },
  {
    id: 'px',
    icon: 'ShoppingBag',
    title: '군 마트(PX) 이용',
    desc: '활동 기간 중 군 복지시설을 이용할 수 있어요. 세부 범위는 공고를 확인하세요.',
    tag: '복지',
  },
  {
    id: 'career',
    icon: 'BadgeCheck',
    title: '군 경력 활용',
    desc: '복무 중 쌓은 특기·경험을 살려 활동할 수 있어요.',
    tag: '경력',
  },
]

// ── 참여 시 고려사항 ─────────────────────────
export const conditions = [
  { icon: 'CalendarDays', title: '소집 일정', desc: '정해진 기간 동안 지정 부대로 출근해 활동해요.' },
  { icon: 'ShieldCheck', title: '선발 절차', desc: '부대별 모집 공고와 선발 절차를 거쳐요. 이 서비스는 자격을 판정하지 않아요.' },
  { icon: 'MapPin', title: '지역·부대', desc: '거주지와 가까운 부대에 모집이 있는지 확인하세요.' },
  { icon: 'Briefcase', title: '학업·직장 병행', desc: '학교·회사와 일정 조율이 필요할 수 있어요.' },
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
