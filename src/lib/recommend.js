// 규칙 기반 추천 로직
// ※ 실제 지원 자격을 판정하지 않습니다. "관심사 기반 정보 우선순위"만 정합니다.
import rewards from '../data/rewards.json'
import { personas, programInfo } from '../data/content.js'

export const programs = rewards.programs.map((p) => ({
  ...p,
  ...programInfo[p.id],
  maxReward: p.dailyRate * p.maxDays,
}))

export const getProgram = (id) => programs.find((p) => p.id === id) ?? programs[0]

export const isComplete = (a) => Boolean(a?.life && a?.interest && a?.style)

// 관심사 매칭 점수표 (가중치는 자유롭게 조정 가능)
const WEIGHTS = {
  style: { short: { short: 35, long: 0 }, long: { short: 0, long: 35 }, unsure: { short: 15, long: 15 } },
  life: {
    student: { short: 10, long: 8 },
    jobseeker: { short: 4, long: 15 },
    worker: { short: 15, long: 0 },
    other: { short: 8, long: 8 },
  },
  interest: {
    income: { short: 0, long: 12 },
    welfare: { short: 8, long: 8 },
    schedule: { short: 10, long: 2 },
  },
}

// 관심사에 따라 결과 화면 섹션 순서 변경
const SECTION_ORDER = {
  income: ['reward', 'programs', 'benefits', 'conditions'],
  welfare: ['benefits', 'programs', 'reward', 'conditions'],
  schedule: ['programs', 'conditions', 'reward', 'benefits'],
}

const INTEREST_COPY = {
  income: { label: '추가 수입', line: '관심 있는 “훈련보상비”부터 보여드릴게요.' },
  welfare: { label: '복지 혜택', line: '관심 있는 “PX 등 복지 혜택”부터 보여드릴게요.' },
  schedule: { label: '일정·조건', line: '관심 있는 “활동 일정과 조건”부터 보여드릴게요.' },
}

export function getRecommendation(answers) {
  const { life, interest, style } = answers
  const persona = personas[life] ?? personas.other

  const scored = programs
    .map((p) => {
      const raw =
        50 +
        (WEIGHTS.style[style]?.[p.id] ?? 0) +
        (WEIGHTS.life[life]?.[p.id] ?? 0) +
        (WEIGHTS.interest[interest]?.[p.id] ?? 0)
      return { ...p, fit: Math.min(98, raw) }
    })
    .sort((a, b) => b.fit - a.fit)

  return {
    persona,
    primary: scored[0],
    programs: scored,
    sectionOrder: SECTION_ORDER[interest] ?? SECTION_ORDER.income,
    interest: INTEREST_COPY[interest] ?? INTEREST_COPY.income,
    compareBoth: style === 'unsure',
  }
}
