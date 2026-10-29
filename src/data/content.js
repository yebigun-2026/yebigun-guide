// 화면에 표시되는 제도·혜택 설명 데이터 (시연용)
// 실제 제도 내용은 예비군 홈페이지의 공식 공고를 확인한 뒤 수정하세요.

export const OFFICIAL_URL = 'https://www.yebigun1.mil.kr'
export const SERVICE_NAME = '예비군 길잡이'

// ── 내 혜택 찾기 퀴즈 (3단계, Q2·Q3는 Q1 분기) ──
export const QUIZ_LENGTH = 3
export const QUIZ_STEP_LABELS = ['예비군 종류', '관심 사항', '세부 선택']
// App·Quiz 진행 표시용 (실제 문항은 getQuizQuestion)
export const questions = [
  { id: 'life' },
  { id: 'interest' },
  { id: 'style' },
]

const quizStep1 = {
  id: 'life',
  title: '지금 예비군,\n어디에 속하세요?',
  subtitle: '유형에 맞는 안내부터 보여드릴게요 (시연용)',
  options: [
    { value: 'student', label: '학생예비군', desc: '방침일부 · 기본훈련 구간', icon: 'GraduationCap' },
    { value: 'y1_4', label: '1~4년차 예비군', desc: '동원훈련 구간 (병 기준)', icon: 'ShieldCheck' },
    { value: 'y5_6', label: '5~6년차 예비군', desc: '기본·작계 지역훈련 구간', icon: 'MapPin' },
    { value: 'standing', label: '상비예비군', desc: '선발·소집 활동에 관심 있어요', icon: 'Zap' },
  ],
}

const quizStep2 = {
  student: {
    id: 'interest',
    title: '학생예비군으로\n어떤 혜택이 궁금한가요?',
    subtitle: '참가비·일정 편의 기준으로 맞춰 드릴게요',
    options: [
      { value: 'pay_support', label: '참가비·지원', desc: '훈련비·급식·교통비', icon: 'Wallet' },
      { value: 'convenience', label: '일정 선택 편의', desc: '자율·전국·휴일 신청', icon: 'CalendarDays' },
      { value: 'curious_standing', label: '상비예비군 혜택', desc: '소집·훈련비도 볼래요', icon: 'Gift' },
    ],
  },
  y1_4: {
    id: 'interest',
    title: '1~4년차에서\n어떤 혜택이 궁금한가요?',
    subtitle: '참가비·지급 방식·일정 편의 기준으로 맞춰요',
    options: [
      { value: 'pay', label: '참가비', desc: '훈련비·급식·교통비', icon: 'Wallet' },
      { value: 'pay_by_type', label: 'Ⅰ·Ⅱ형 지급 방식', desc: '유형별 참가비 구성 차이', icon: 'Timer' },
      { value: 'convenience', label: '일정 선택 편의', desc: '자율·전국·휴일 신청', icon: 'CalendarDays' },
      { value: 'curious_standing', label: '상비예비군 혜택', desc: '선발·소집 혜택도 볼래요', icon: 'Gift' },
    ],
  },
  y5_6: {
    id: 'interest',
    title: '5~6년차에서\n어떤 혜택이 궁금한가요?',
    subtitle: '참가비·일정 편의 기준으로 맞춰요',
    options: [
      { value: 'pay_support', label: '참가비·지원', desc: '기본·작계 참가비', icon: 'Wallet' },
      { value: 'convenience', label: '일정 선택 편의', desc: '자율·전국·휴일 신청', icon: 'CalendarDays' },
      { value: 'curious_standing', label: '상비예비군 혜택', desc: '선발·소집 혜택도 볼래요', icon: 'Gift' },
    ],
  },
  standing: {
    id: 'interest',
    title: '상비예비군에서\n무엇이 궁금한가요?',
    subtitle: '단기·장기 등 관심사에 맞춰 안내해요',
    options: [
      { value: 'short', label: '단기 소집', desc: '연 30일 이내', icon: 'Zap' },
      { value: 'long', label: '장기 소집', desc: '연 30일 초과 ~ 180일 이내', icon: 'Timer' },
      { value: 'weekend', label: '주말·휴일 소집', desc: '휴일 소집 리듬', icon: 'CalendarDays' },
      { value: 'welfare', label: '복지·보상 전반', desc: '훈련비·공고 복지·선발', icon: 'ShoppingBag' },
      { value: 'unsure', label: '잘 모르겠음', desc: '단기·장기를 비교해 볼래요', icon: 'CircleHelp' },
    ],
  },
}

const curiousStandingQ3 = {
  id: 'style',
  title: '상비예비군은\n어떤 쪽이 궁금한가요?',
  subtitle: '마지막 질문이에요!',
  options: [
    { value: 'short', label: '단기 소집', desc: '연 30일 이내', icon: 'Zap' },
    { value: 'long', label: '장기 소집', desc: '더 긴 기간 집중 참여', icon: 'Timer' },
    { value: 'unsure', label: '잘 모르겠음', desc: '둘 다 비교해 볼래요', icon: 'CircleHelp' },
  ],
}

const paySupportQ3 = {
  id: 'style',
  title: '참가비·지원에서\n무엇이 궁금한가요?',
  subtitle: '마지막 질문이에요!',
  options: [
    { value: 'train_fee', label: '훈련비', desc: '참가비 중 훈련비', icon: 'Wallet' },
    { value: 'meal_trans', label: '급식·교통비', desc: '급식·이동 지원', icon: 'Utensils' },
    { value: 'when_paid', label: '지급 단위·조건', desc: '1일 단위·2·3차 여부', icon: 'Clock' },
  ],
}

const convenienceQ3 = {
  id: 'style',
  title: '어떤 일정 편의가\n궁금한가요?',
  subtitle: '마지막 질문이에요!',
  options: [
    { value: 'self_pick', label: '자율선택', desc: '소속 부대 공시 일정', icon: 'CalendarDays' },
    { value: 'national', label: '전국단위', desc: '원하는 훈련장 신청', icon: 'MapPin' },
    { value: 'holiday', label: '휴일훈련', desc: '주말·공휴일 신청', icon: 'Zap' },
  ],
}

const quizStep3 = {
  student: {
    pay_support: paySupportQ3,
    convenience: convenienceQ3,
    curious_standing: curiousStandingQ3,
  },
  y1_4: {
    pay: paySupportQ3,
    pay_by_type: {
      id: 'style',
      title: '어떤 유형의\n지급 방식이 궁금한가요?',
      subtitle: '마지막 질문이에요!',
      options: [
        { value: 'type1', label: '동원훈련 Ⅰ형', desc: '숙영 · 지급 주체 분리', icon: 'Timer' },
        { value: 'type2', label: '동원훈련 Ⅱ형', desc: '훈련비·교통·급식', icon: 'CalendarDays' },
        { value: 'unsure_m', label: '잘 모르겠음', desc: '둘 다 비교해 볼래요', icon: 'CircleHelp' },
      ],
    },
    convenience: convenienceQ3,
    curious_standing: curiousStandingQ3,
  },
  y5_6: {
    pay_support: paySupportQ3,
    convenience: convenienceQ3,
    curious_standing: curiousStandingQ3,
  },
  standing: {
    short: {
      id: 'style',
      title: '단기 소집 일정을\n어떻게 볼까요?',
      subtitle: '마지막 질문이에요! (시연용)',
      options: [
        { value: 'weekday', label: '평일 위주', desc: '평일 소집·보상 기준', icon: 'Briefcase' },
        { value: 'weekend_pref', label: '휴일·주말 위주', desc: '휴일 소집 쪽이 좋아요', icon: 'CalendarDays' },
        { value: 'days_15', label: '대략 15일', desc: '월 1~2회 수준 가정', icon: 'Zap' },
        { value: 'days_30', label: '최대 30일', desc: '단기 상한에 가깝게', icon: 'Timer' },
      ],
    },
    long: {
      id: 'style',
      title: '장기 소집은\n며칠 정도가 궁금한가요?',
      subtitle: '마지막 질문이에요! (시연용 선택)',
      options: [
        { value: 'days_40', label: '약 40일', desc: '비교적 짧은 장기', icon: 'Zap' },
        { value: 'days_60', label: '약 60일', desc: '두 달 전후', icon: 'Timer' },
        { value: 'days_90', label: '약 90일', desc: '세 달 전후', icon: 'CalendarDays' },
        { value: 'days_180', label: '최대 180일', desc: '장기 상한 기준', icon: 'TrendingUp' },
      ],
    },
    weekend: {
      id: 'style',
      title: '휴일 소집에서\n무엇이 궁금한가요?',
      subtitle: '마지막 질문이에요!',
      options: [
        { value: 'weekend_pay', label: '휴일 보상', desc: '평일·휴일 단가 차이', icon: 'Wallet' },
        { value: 'weekend_rhythm', label: '월 1~2회 리듬', desc: '단기 휴일 소집 가정', icon: 'CalendarDays' },
        { value: 'days_15', label: '대략 15일', desc: '단기 예시 일수', icon: 'Zap' },
      ],
    },
    welfare: {
      id: 'style',
      title: '어떤 혜택을\n먼저 볼까요?',
      subtitle: '마지막 질문이에요!',
      options: [
        { value: 'pay_focus', label: '훈련보상비', desc: '일당·최대 보상', icon: 'Wallet' },
        { value: 'px_focus', label: 'PX·복지시설', desc: '군 마트·복지회관', icon: 'ShoppingBag' },
        { value: 'apply_focus', label: '선발 절차', desc: '공고·지원 흐름', icon: 'BadgeCheck' },
        { value: 'compare', label: '단기·장기 비교', desc: '둘 다 한눈에', icon: 'CircleHelp' },
      ],
    },
    unsure: {
      id: 'style',
      title: '비교할 때\n어디에 무게를 둘까요?',
      subtitle: '마지막 질문이에요!',
      options: [
        { value: 'compare', label: '단기·장기 비교', desc: '일수·보상부터', icon: 'CircleHelp' },
        { value: 'days_15', label: '짧은 쪽 예시', desc: '단기 15일 가정', icon: 'Zap' },
        { value: 'days_60', label: '긴 쪽 예시', desc: '장기 60일 가정', icon: 'Timer' },
      ],
    },
  },
}

/** step: 1~3, answers: { life, interest, style } */
export function getQuizQuestion(step, answers = {}) {
  if (step <= 1) return quizStep1
  if (step === 2) return quizStep2[answers.life] ?? quizStep2.standing
  const byLife = quizStep3[answers.life] ?? quizStep3.standing
  return byLife[answers.interest] ?? Object.values(byLife)[0]
}

// ── 유형별 결과 문구·혜택 표 (교육훈련 훈령 근거) ──
export const personas = {
  student: {
    label: '학생예비군',
    headline: '학생예비군이라면\n받을 수 있는 혜택',
    hook: '각급학교 학생은 방침일부보류로 기본훈련이 해당되고, 동원·작계·동원Ⅰ·Ⅱ형은 제외됩니다. (교육훈련 별표6)',
    tips: [
      '참가비는 훈련비·급식비·교통비를 통칭합니다. (교육훈련 제2조)',
      '기본훈련 참가비는 1일 단위로 지급되며, 2·3차 훈련에는 지급하지 않습니다. (제27조)',
      '금액은 훈령에 원 단위로 정해져 있지 않아 통지서·공고를 확인하세요.',
    ],
    benefitTable: [
      {
        item: '훈련비',
        detail: '기본훈련 참가비에 포함. 지역예비군훈련은 훈련비·교통비·급식을 지급. (교육훈련 제27조)',
      },
      {
        item: '급식·교통',
        detail: '비숙영은 도시락 등 급식지원 가능. 급식지원을 받으면 급식비는 지급하지 않음. (제27·28조)',
      },
      {
        item: '일정 선택 편의',
        detail: '자율선택·전국단위·휴일훈련 — 예비군 홈페이지·앱 신청. (제19~21조)',
      },
      {
        item: '상비예비군 연계',
        detail: '선발 시 단기(연 30일 이내)·장기(30일 초과~180일), 훈련비 지급. (제2·8·14·27조)',
      },
    ],
  },
  y1_4: {
    label: '1~4년차',
    headline: '1~4년차라면\n받을 수 있는 혜택',
    hook: '동원 지정 여부에 따라 Ⅰ형·Ⅱ형 참가비 지급 구성이 달라집니다. (교육훈련 제2·27조)',
    tips: [
      '참가비는 훈련비·급식비·교통비의 통칭입니다. (제2조)',
      '동원훈련Ⅱ형 참가비는 1일 단위이며 2·3차 훈련에는 지급하지 않습니다. (제27조)',
      '원 금액은 훈령에 없어 통지서·공고 기준을 확인하세요.',
    ],
    benefitTable: [
      {
        item: '훈련비',
        detail: 'Ⅰ형: 소집부대에서 훈련비 지급. Ⅱ형: 훈련비·교통·급식 지급. (제27조)',
      },
      {
        item: '급식·교통',
        detail: 'Ⅰ형: 병무청이 교통(입소)·급식, 소집부대가 교통(퇴소). Ⅱ형: 교통·급식 포함. 급식지원 시 급식비 미지급. (제27·28조)',
      },
      {
        item: '일정 선택 편의',
        detail: '자율선택·휴일·전국단위는 Ⅱ형 등에 적용. 전국단위는 동원Ⅰ형·작계 제외. (제19~21조)',
      },
      {
        item: '상비예비군 연계',
        detail: '선발 시 단기·장기 소집과 훈련비(여건에 따라 교통·여비 가능). (제2·14·27조)',
      },
    ],
  },
  y5_6: {
    label: '5~6년차',
    headline: '5~6년차라면\n받을 수 있는 혜택',
    hook: '기본훈련·작계훈련 모두 훈련비·교통비·급식비가 참가비로 지급됩니다. (교육훈련 제27조)',
    tips: [
      '지역예비군훈련 참가비는 1일 단위, 2·3차 훈련에는 지급하지 않습니다. (제27조)',
      '전국단위는 작계훈련을 제외합니다. (제20조)',
      '원 금액은 훈령에 없어 통지서·공고를 확인하세요.',
    ],
    benefitTable: [
      {
        item: '훈련비',
        detail: '기본훈련·작계훈련에 훈련비 지급. (교육훈련 제27조)',
      },
      {
        item: '급식·교통',
        detail: '기본·작계에 교통비·급식비 지급. 급식지원을 받으면 급식비 미지급. (제27·28조)',
      },
      {
        item: '일정 선택 편의',
        detail: '자율선택·전국단위·휴일 — 홈페이지·앱. 전국단위는 작계 제외, 휴일은 기본·지역장 작계 등. (제19~21조)',
      },
      {
        item: '상비예비군 연계',
        detail: '선발 시 단기·장기 소집, 훈련비 지급(교통·여비는 각 군 지침). (제2·14·27조)',
      },
    ],
  },
  standing: {
    label: '상비예비군',
    headline: '상비예비군이라면\n받을 수 있는 혜택',
    hook: '예비군법상 선발 후 단기(연 30일 이내) 또는 장기(30일 초과~180일)로 소집합니다. (교육훈련 제2·8·14조)',
    tips: [
      '상비예비군 훈련은 훈련비를 지급하고, 교통비·여비는 각 군 지침·예산에 따라 추가할 수 있습니다. (제27조)',
      '참가비는 1일 단위로 계산하며, 장기는 주·월 단위 지급이 가능합니다. (제27조)',
      '화면의 원 금액은 시연용이며, 최종은 모집 공고를 확인하세요.',
    ],
    benefitTable: [
      { item: '단기 소집', detail: '연간 30일 이내 소집. (교육훈련 제2·8·14조)' },
      { item: '장기 소집', detail: '연간 30일 초과 180일 이내 소집. (제2·8·14조)' },
      {
        item: '훈련비·참가비',
        detail: '훈련비 지급. 교통·여비는 소집여건·예산에 따라 각 군 지침으로 추가 가능. 1일 단위(장기는 주·월 가능). (제27조)',
      },
      {
        item: '부대·공고 복지',
        detail: '교육훈련 훈령에 PX 등 복지 범위는 규정되어 있지 않습니다. 모집 공고·부대 안내를 확인하세요.',
      },
    ],
  },
}

/** Q2(interest)·Q3(style)에 따라 표 행 강조·detail 보강 (guide 모드) */
const TABLE_FOCUS = {
  student: {
    pay_support: {
      highlight: ['훈련비', '급식·교통'],
      highlightByStyle: {
        train_fee: ['훈련비'],
        meal_trans: ['급식·교통'],
        when_paid: ['훈련비', '급식·교통'],
      },
      details: {
        훈련비: {
          train_fee: '기본훈련 참가비에 훈련비 포함. 원 금액은 훈령 미규정 → 통지서·공고 확인. (제27조)',
          when_paid: '지역예비군훈련 참가비는 1일 단위 지급. 2·3차 훈련에는 지급하지 않음. (제27조)',
        },
        '급식·교통': {
          meal_trans: '급식지원(도시락 등) 가능. 급식지원을 받으면 급식비는 지급하지 않음. (제27·28조)',
          when_paid: '참가비(훈련비·급식·교통)는 1일 단위. 2·3차 미지급. (제27조)',
        },
      },
      hooks: {
        train_fee: '훈령상 기본훈련 훈련비 행을 강조했어요.',
        meal_trans: '급식·교통 지원 기준을 강조했어요.',
        when_paid: '1일 단위·2·3차 미지급 조건을 강조했어요.',
      },
    },
    convenience: {
      highlight: ['일정 선택 편의'],
      details: {
        '일정 선택 편의': {
          self_pick: '훈련일정 자율선택 — 홈페이지·앱에 공시된 소속 부대 일정 중 신청. (제2·19조)',
          national: '전국단위훈련 — 원하는 훈련장 신청. 동원Ⅰ형·작계는 제외. (제20조)',
          holiday: '휴일예비군훈련 — Ⅱ형·기본·지역장 작계 등. 3일 전까지 신청. (제21조)',
        },
      },
      hooks: {
        self_pick: '자율선택 편의를 강조했어요.',
        national: '전국단위 신청 편의를 강조했어요.',
        holiday: '휴일훈련 신청 편의를 강조했어요.',
      },
    },
  },
  y1_4: {
    pay: {
      highlight: ['훈련비', '급식·교통'],
      highlightByStyle: {
        train_fee: ['훈련비'],
        meal_trans: ['급식·교통'],
        when_paid: ['훈련비', '급식·교통'],
      },
      details: {
        훈련비: {
          train_fee: 'Ⅰ형은 소집부대 훈련비, Ⅱ형은 훈련비·교통·급식. 원 금액은 훈령 미규정. (제27조)',
          when_paid: 'Ⅱ형 참가비는 1일 단위. 2·3차 훈련에는 지급하지 않음. (제27조)',
        },
        '급식·교통': {
          meal_trans: 'Ⅰ형: 입소 교통·급식(병무청), 퇴소 교통(소집부대). Ⅱ형: 교통·급식 포함. (제27조)',
          when_paid: '참가비 1일 단위·2·3차 미지급(지역·Ⅱ형). (제27조)',
        },
      },
      hooks: {
        train_fee: '훈련비 지급 구성을 강조했어요.',
        meal_trans: '급식·교통 지급 구성을 강조했어요.',
        when_paid: '1일 단위·2·3차 미지급 조건을 강조했어요.',
      },
    },
    pay_by_type: {
      highlight: ['훈련비', '급식·교통'],
      highlightByStyle: {
        type1: ['훈련비', '급식·교통'],
        type2: ['훈련비', '급식·교통'],
        unsure_m: ['훈련비', '급식·교통'],
      },
      details: {
        훈련비: {
          type1: 'Ⅰ형: 소집부대에서 훈련비 지급. (제27조)',
          type2: 'Ⅱ형: 훈련비·교통비·급식비 지급. (제27조)',
          unsure_m: 'Ⅰ형과 Ⅱ형의 지급 주체·구성이 다릅니다. (제27조)',
        },
        '급식·교통': {
          type1: 'Ⅰ형: 병무청 교통(입소)·급식, 소집부대 교통(퇴소). 숙영 시 부대급식. (제27·28조)',
          type2: 'Ⅱ형: 교통·급식 포함. 숙영 Ⅱ형은 Ⅰ형에 준해 지급. (제27조)',
          unsure_m: '유형에 따라 급식·교통 지급 주체가 달라요. (제27조)',
        },
      },
      hooks: {
        type1: '동원 Ⅰ형 참가비 지급 구성을 강조했어요.',
        type2: '동원 Ⅱ형 참가비 지급 구성을 강조했어요.',
        unsure_m: 'Ⅰ·Ⅱ형 지급 차이를 함께 볼 수 있게 강조했어요.',
      },
    },
    convenience: {
      highlight: ['일정 선택 편의'],
      details: {
        '일정 선택 편의': {
          self_pick: '자율선택 — 소속 부대 공시 일정 신청. (제19조)',
          national: '전국단위 — 원하는 훈련장. 동원Ⅰ형·작계는 제외. (제20조)',
          holiday: '휴일훈련 — 동원Ⅱ형·기본·지역장 작계 등. (제21조)',
        },
      },
      hooks: {
        self_pick: '자율선택 편의를 강조했어요.',
        national: '전국단위 편의를 강조했어요. (Ⅰ형·작계 제외)',
        holiday: '휴일훈련 편의를 강조했어요.',
      },
    },
  },
  y5_6: {
    pay_support: {
      highlight: ['훈련비', '급식·교통'],
      highlightByStyle: {
        train_fee: ['훈련비'],
        meal_trans: ['급식·교통'],
        when_paid: ['훈련비', '급식·교통'],
      },
      details: {
        훈련비: {
          train_fee: '기본·작계 모두 훈련비 지급. 원 금액은 훈령 미규정. (제27조)',
          when_paid: '지역예비군훈련 참가비 1일 단위. 2·3차 미지급. (제27조)',
        },
        '급식·교통': {
          meal_trans: '기본·작계에 교통·급식 지급. 급식지원 시 급식비 미지급. (제27·28조)',
          when_paid: '참가비 1일 단위·2·3차 미지급. (제27조)',
        },
      },
      hooks: {
        train_fee: '기본·작계 훈련비 행을 강조했어요.',
        meal_trans: '급식·교통 지원을 강조했어요.',
        when_paid: '1일 단위·2·3차 미지급 조건을 강조했어요.',
      },
    },
    convenience: {
      highlight: ['일정 선택 편의'],
      details: {
        '일정 선택 편의': {
          self_pick: '자율선택 — 소속 부대 공시 일정. (제19조)',
          national: '전국단위 — 원하는 훈련장. 작계훈련은 제외. (제20조)',
          holiday: '휴일훈련 — 기본·지역장 작계 등. (제21조)',
        },
      },
      hooks: {
        self_pick: '자율선택 편의를 강조했어요.',
        national: '전국단위 편의를 강조했어요. (작계 제외)',
        holiday: '휴일훈련 편의를 강조했어요.',
      },
    },
  },
}

/** @returns {{ rows: { item: string, detail: string, highlight?: boolean }[], focusLine?: string }} */
export function buildGuideBenefitTable(life, interest, style) {
  const persona = personas[life] ?? personas.student
  const focus = TABLE_FOCUS[life]?.[interest]
  const highlightItems = (style && focus?.highlightByStyle?.[style]) || focus?.highlight || []
  const rows = (persona.benefitTable ?? []).map((row) => {
    let detail = row.detail
    const byStyle = focus?.details?.[row.item]
    if (byStyle && style && byStyle[style]) detail = byStyle[style]
    const highlight = highlightItems.includes(row.item)
    return { item: row.item, detail, highlight }
  })
  const focusLine = focus?.hooks?.[style] ?? null
  return { rows, focusLine }
}

// ── 상비예비군 활동 형태 ─────────────────────
// 일수·금액은 rewards.json 에서 가져옵니다.
export const programInfo = {
  short: {
    tagline: '연 30일 이내',
    icon: 'Zap',
    summary: '상비예비군(단기)은 연간 30일 이내로 소집됩니다. (교육훈련 제2·8·14조)',
    points: ['연간 30일 이내 소집', '훈련비 지급 (제27조)', '교통·여비는 각 군 지침·예산에 따라 가능'],
    fitFor: '짧은 소집 기간을 보는 분',
  },
  long: {
    tagline: '30일 초과~180일',
    icon: 'Timer',
    summary: '상비예비군(장기)은 연간 30일 초과 180일 이내로 소집됩니다. (교육훈련 제2·8·14조)',
    points: ['연간 30일 초과~180일', '훈련비 1일 단위(주·월 지급 가능)', '세부 직위·공고는 각 군·부대 확인'],
    fitFor: '긴 소집 기간을 보는 분',
  },
}

// ── 상비 결과용 부가 안내 (훈령에 PX 미규정) ──
export const benefits = [
  {
    id: 'reward',
    icon: 'Wallet',
    title: '훈련비(참가비)',
    desc: '상비예비군 훈련은 훈련비를 지급합니다. 화면 금액은 시연용이며 공고를 확인하세요. (제27조)',
    tag: '훈령',
  },
  {
    id: 'px',
    icon: 'ShoppingBag',
    title: '부대·공고 복지',
    desc: '교육훈련 훈령에 PX 등 복지 범위는 규정되어 있지 않습니다. 모집 공고·부대 안내를 확인하세요.',
    tag: '공고 확인',
  },
  {
    id: 'career',
    icon: 'BadgeCheck',
    title: '선발·공고',
    desc: '선발·소집 조건은 각 군·부대 모집 공고를 따릅니다. 이 서비스는 자격을 판정하지 않아요.',
    tag: '공고',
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
