// 규칙 기반 추천·유형 안내 (자격 판정 아님)
import rewards from '../data/rewards.json'
import { buildGuideBenefitTable, personas, programInfo } from '../data/content.js'

export const programs = rewards.programs.map((p) => ({
  ...p,
  ...programInfo[p.id],
  maxReward: p.dailyRate * p.maxDays,
}))

export const getProgram = (id) => programs.find((p) => p.id === id) ?? programs[0]

export const isComplete = (a) => Boolean(a?.life && a?.interest && a?.style)

const DAYS_BY_STYLE = {
  days_15: 15,
  days_30: 30,
  days_40: 40,
  days_60: 60,
  days_90: 90,
  days_180: 180,
  weekend_pref: 15,
  weekend_pay: 15,
  weekend_rhythm: 15,
  weekday: 15,
}

const INTEREST_COPY = {
  pay_support: { label: '참가비·지원', line: '참가비(훈련비·급식·교통) 기준으로 정리했어요.' },
  convenience: { label: '일정 선택 편의', line: '자율·전국·휴일 신청 편의를 강조했어요.' },
  pay: { label: '참가비', line: '참가비 기준으로 표를 맞춰 드렸어요.' },
  pay_by_type: { label: 'Ⅰ·Ⅱ형 지급', line: 'Ⅰ·Ⅱ형 참가비 지급 구성을 강조했어요.' },
  curious_standing: { label: '상비예비군', line: '상비예비군 소집·훈련비 안내를 먼저 볼게요.' },
  short: { label: '단기 소집', line: '단기 상비예비군(연 30일 이내) 기준으로 보여드릴게요.' },
  long: { label: '장기 소집', line: '장기 상비예비군(30일 초과~180일) 기준으로 보여드릴게요.' },
  weekend: { label: '주말·휴일', line: '휴일 소집 리듬을 먼저 볼게요.' },
  welfare: { label: '복지·보상', line: '훈련비·공고 복지·선발을 먼저 볼게요.' },
  unsure: { label: '비교', line: '단기·장기를 나란히 비교해 볼게요.' },
}

const GUIDE_SECTION = {
  pay_support: ['table', 'tips'],
  convenience: ['table', 'tips'],
  pay: ['table', 'tips'],
  pay_by_type: ['table', 'tips'],
}

function scoreStanding(interest, style) {
  let shortScore = 50
  let longScore = 50
  if (interest === 'short' || interest === 'weekend') shortScore += 35
  if (interest === 'long') longScore += 35
  if (interest === 'unsure' || interest === 'welfare' || interest === 'curious_standing') {
    shortScore += 15
    longScore += 15
  }
  if (['days_40', 'days_60', 'days_90', 'days_180', 'long'].includes(style)) longScore += 20
  if (['days_15', 'days_30', 'weekday', 'weekend_pref', 'weekend_pay', 'weekend_rhythm', 'short'].includes(style)) {
    shortScore += 20
  }
  if (style === 'compare' || style === 'unsure') {
    shortScore += 10
    longScore += 10
  }
  if (style === 'pay_focus') longScore += 8
  if (style === 'px_focus' || style === 'apply_focus') {
    shortScore += 5
    longScore += 5
  }

  return programs
    .map((p) => ({
      ...p,
      fit: Math.min(98, p.id === 'short' ? shortScore : longScore),
    }))
    .sort((a, b) => b.fit - a.fit)
}

function preferredDays(style, primaryId) {
  if (DAYS_BY_STYLE[style] != null) return DAYS_BY_STYLE[style]
  return primaryId === 'long' ? 60 : 15
}

function standingSectionOrder(mappedInterest, style) {
  if (mappedInterest === 'welfare' || style === 'px_focus') return ['table', 'benefits', 'programs', 'reward', 'conditions']
  if (mappedInterest === 'long') return ['table', 'reward', 'programs', 'benefits', 'conditions']
  const days = DAYS_BY_STYLE[style]
  if (days != null && days > 30) return ['table', 'reward', 'programs', 'benefits', 'conditions']
  return ['table', 'programs', 'reward', 'benefits', 'conditions']
}

export function getRecommendation(answers) {
  const { life, interest, style } = answers
  const persona = personas[life] ?? personas.standing
  const interestMeta = INTEREST_COPY[interest] ?? { label: '관심사', line: '선택하신 내용을 기준으로 정리했어요.' }

  // 상비 경로: Q1 상비이거나 Q2에서 상비 관심
  if (life === 'standing' || interest === 'curious_standing') {
    const mappedInterest =
      interest === 'curious_standing'
        ? style === 'long'
          ? 'long'
          : style === 'short'
            ? 'short'
            : 'unsure'
        : interest
    const scored = scoreStanding(mappedInterest, style)
    const primary = scored[0]
    return {
      mode: 'standing',
      resultTitle: '나의 혜택 결과',
      persona:
        life === 'standing'
          ? persona
          : {
              ...persona,
              headline: '상비예비군도\n함께 알아보면 좋아요',
              hook: '선택하신 유형 혜택과 함께, 상비예비군 단기·장기 소집·훈련비도 참고해 보세요.',
            },
      primary,
      programs: scored,
      preferredDays: preferredDays(style, primary.id),
      sectionOrder: standingSectionOrder(mappedInterest, style),
      interest: INTEREST_COPY[mappedInterest] ?? interestMeta,
      compareBoth: mappedInterest === 'unsure' || style === 'compare' || style === 'unsure',
      benefitTable: ((life === 'standing' ? persona : personas.standing).benefitTable ?? []).map((row) => ({
        ...row,
        highlight: false,
      })),
      focusLine: null,
      showTrainingLink: life !== 'standing',
    }
  }

  const { rows, focusLine } = buildGuideBenefitTable(life, interest, style)
  return {
    mode: 'guide',
    resultTitle: '나의 혜택 결과',
    persona,
    primary: programs[0],
    programs: [],
    preferredDays: null,
    sectionOrder: GUIDE_SECTION[interest] ?? ['table', 'tips'],
    interest: {
      ...interestMeta,
      line: focusLine || interestMeta.line,
    },
    compareBoth: false,
    benefitTable: rows,
    focusLine,
    showTrainingLink: true,
  }
}
