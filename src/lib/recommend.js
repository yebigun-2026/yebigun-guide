// 상비예비군 자가진단 규칙 (자격 판정 아님 — 공고 기준 안내)
import rewards from '../data/rewards.json'
import { programInfo, timeOption } from '../data/content.js'

export const programs = rewards.programs.map((p) => ({
  ...p,
  ...programInfo[p.id],
  maxReward: p.dailyRate * p.maxDays,
}))

export const getProgram = (id) => programs.find((p) => p.id === id) ?? programs[0]

export const isComplete = (a) => Boolean(a?.status && a?.age && a?.time)

const STATUS_LABEL = { enlisted: '병', nco: '부사관', officer: '장교·준사관', other: '보충역·복무 중' }
const AGE_LABEL = { u40: '만 40세 이하', '41_50': '만 41~50세', o51: '만 51세 이상' }

/**
 * Q1(신분)+Q2(나이) → 지원 가능성 3단계
 *  ok    : 기본 조건에 해당
 *  check : 공고에서 확인 필요 (간부 연령 상한은 계급별로 다름)
 *  no    : 지금은 대상이 아님 (안내만)
 */
function eligibility(status, age) {
  if (status === 'other') {
    return {
      level: 'no',
      title: '현역 복무를 마친\n예비역 중에서 선발해요',
      desc: '사회복무요원 등 보충역은 대상이 아닌 것으로 보여요. 아직 복무 중이라면 전역 후 지원할 수 있어요. 정확한 대상은 모집 공고에서 확인하세요.',
    }
  }
  if (status === 'enlisted' && age !== 'u40') {
    return {
      level: 'no',
      title: '병은 만 40세까지\n지원할 수 있어요',
      desc: '아쉽지만 병 출신은 지원 연령을 넘었어요. 주변 예비군 친구에게 알려 주세요.',
    }
  }
  if (status !== 'enlisted' && age !== 'u40') {
    return {
      level: 'check',
      title: '지원할 수 있을지도 몰라요\n계급별 나이 기준을 확인하세요',
      desc: '간부는 계급마다 지원 연령 상한이 달라요. 모집 공고에서 내 계급 기준을 확인하세요.',
    }
  }
  return {
    level: 'ok',
    title: '상비예비군\n기본 조건에 해당해요',
    desc: '예비역이고 나이 기준에 맞아요. 이제 가까운 부대에 내 특기와 맞는 자리가 있는지 공고에서 확인해 보세요.',
  }
}

function reasonText(level, t, primary) {
  if (level === 'no') return `${t.label} 참여하는 ${primary.name}은 이런 활동이에요. 해당되는 친구에게 알려 주세요.`
  if (primary.id === 'short') return `${t.label}이면 단기 상비예비군이 맞아요. 월 1~2일 수준이라 일과 함께하기 좋아요.`
  return `${t.label}이면 장기 상비예비군이 맞아요. 몇 달 집중해서 참여하는 방식이에요.`
}

export function getRecommendation(answers) {
  const { status, age, time } = answers
  const t = timeOption(time) ?? timeOption('m1')
  const primary = getProgram(t.program)
  const elig = eligibility(status, age)
  return {
    eligibility: elig,
    statusLabel: STATUS_LABEL[status] ?? '',
    ageLabel: AGE_LABEL[age] ?? '',
    timeLabel: t.label,
    primary,
    days: t.days,
    reason: reasonText(elig.level, t, primary),
  }
}
