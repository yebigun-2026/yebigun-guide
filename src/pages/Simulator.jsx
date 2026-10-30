import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import { PrimaryButton, SecondaryButton, TopBar } from '../components/Layout.jsx'
import RewardCalculator from '../components/RewardCalculator.jsx'
import { ProgramArt, TrainingSquad } from '../components/Illustrations.jsx'
import rewards from '../data/rewards.json'
import { OFFICIAL_URL } from '../data/content.js'
import { getProgram, programs } from '../lib/recommend.js'
import { manwon, won } from '../lib/format.js'

export default function Simulator({ initialProgram, initialDays, onBack, onHome, hasResult }) {
  const [pid, setPid] = useState(getProgram(initialProgram).id)
  const program = getProgram(pid)
  // 자가진단에서 넘어오면 고른 일수로 시작 (조절은 그대로)
  const startDays = (p) => {
    const d = Number(initialDays)
    return p.id === getProgram(initialProgram).id && d >= p.minDays && d <= p.maxDays ? d : p.defaultDays
  }
  const [days, setDays] = useState(() => startDays(program))

  // 활동 형태를 바꾸면 그 형태의 시작 일수로
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    setDays(startDays(program))
  }, [pid]) // eslint-disable-line react-hooks/exhaustive-deps

  const total = days * program.dailyRate
  const { hoursPerDay, minimumWageHourly } = rewards.meta
  const monthly = days >= 30 ? total / (days / 30) : null

  return (
    <div className="flex flex-1 flex-col">
      <TopBar onBack={onBack} title="보상 계산기" />

      <main className="animate-page-in mx-auto w-full max-w-6xl flex-1 px-4 pb-6 lg:px-8 lg:pb-14 lg:pt-8">
        <p className="eyebrow pt-4 lg:pt-0">Reward simulator</p>
        <h1 className="mt-1 text-[24px] font-extrabold leading-snug tracking-tight lg:text-[32px]">
          나라를 지킨 보답
        </h1>

        {/* 좌·우 동일 fr (PC) · 모바일은 1열 */}
        <div className="mt-5 grid grid-cols-1 gap-4 lg:mt-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8">
          {/* ── 왼쪽: 탭 · 결과 금액 ── */}
          <div className="flex min-w-0 flex-col gap-4">
            {/* 장기 / 단기 — 동일 1fr */}
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-stretch gap-4">
              {programs.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPid(p.id)}
                  className={`grid h-full w-full min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,3fr)] items-center gap-2 rounded-2xl p-2 text-left transition sm:gap-3 sm:p-2.5 ${
                    pid === p.id ? 'bg-brand-500 text-sand-100 shadow-md shadow-brand-500/25' : 'bg-white text-navy-700 ring-1 ring-navy-900/10 hover:bg-brand-50'
                  }`}
                  aria-pressed={pid === p.id}
                >
                  <span className="aspect-square w-full min-w-0">
                    <ProgramArt id={p.id} active={pid === p.id} className="block size-full" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-bold lg:text-[15px]">{p.name}</span>
                    <span className={`block truncate text-[11.5px] font-semibold ${pid === p.id ? 'text-sand-200' : 'text-navy-500'}`}>
                      <span className="hidden sm:inline">{p.id === 'long' ? '몇 달 꾸준히 · ' : '필요할 때 며칠씩 · '}</span>
                      최대 {p.maxDays}일
                    </span>
                  </span>
                </button>
              ))}
            </div>

            <RewardCalculator program={program} days={days} onDays={setDays} />
          </div>

          {/* ── 오른쪽: 체감 환산 · 안내 · CTA ── */}
          <div className="flex min-w-0 flex-col gap-4">
            <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy-900/5">
              <TrainingSquad days={days} />
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
                <div className="min-w-0 rounded-2xl bg-surface p-3 text-center">
                  <p className="text-[11px] font-semibold leading-tight text-navy-500">시급 환산 ({hoursPerDay}시간/일 가정)</p>
                  <p className="mt-1.5 text-[18px] font-extrabold text-navy-950 tabular-nums">{won(program.dailyRate / hoursPerDay)}</p>
                </div>
                <div className="min-w-0 rounded-2xl bg-surface p-3 text-center">
                  <p className="text-[11px] font-semibold leading-tight text-navy-500">{rewards.meta.minimumWageLabel} 대비</p>
                  <p className="mt-1.5 text-[18px] font-extrabold text-emerald-600 tabular-nums">
                    {(program.dailyRate / hoursPerDay / minimumWageHourly).toFixed(1)}배
                  </p>
                </div>
                <div className="min-w-0 rounded-2xl bg-surface p-3 text-center">
                  <p className="text-[11px] font-semibold leading-tight text-navy-500">30일 기준 월 환산</p>
                  {monthly ? (
                    <p className="mt-1.5 text-[18px] font-extrabold text-navy-950 tabular-nums">{manwon(monthly)}</p>
                  ) : (
                    <p className="mt-1.5 text-[13px] font-bold leading-snug text-navy-400">30일 이상 시 표시</p>
                  )}
                </div>
              </div>
            </section>

            <div className="flex gap-2.5 rounded-2xl bg-amber-50 p-4 text-[12.5px] leading-relaxed text-amber-800">
              <Icon name="Info" size={16} className="mt-0.5 shrink-0" />
              <p>
                시연용 계산입니다. 1일 보상 기준은 <b>{rewards.meta.label}</b>({rewards.meta.updatedAt} 기준)이며, 실제 지급 금액은 제도·선발 여부·훈련일수·계급 등에
                따라 다를 수 있어요.
              </p>
            </div>
            <div className="hidden space-y-2 lg:block">
              <PrimaryButton onClick={() => window.open(OFFICIAL_URL, '_blank', 'noopener')}>
                공식 홈페이지에서 모집 공고 보기 <Icon name="ExternalLink" size={18} />
              </PrimaryButton>
              <SecondaryButton onClick={onHome}>{hasResult ? '내 결과로 돌아가기' : '30초 만에 나도 해당될까 확인'}</SecondaryButton>
            </div>
          </div>
        </div>
      </main>

      <div className="sticky bottom-0 z-30 space-y-2 lg:hidden bg-gradient-to-t from-surface via-surface to-transparent px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-6">
        <PrimaryButton shine onClick={() => window.open(OFFICIAL_URL, '_blank', 'noopener')}>
          공식 홈페이지에서 모집 공고 보기 <Icon name="ExternalLink" size={18} />
        </PrimaryButton>
        <SecondaryButton onClick={onHome}>{hasResult ? '내 결과로 돌아가기' : '30초 만에 나도 해당될까 확인'}</SecondaryButton>
      </div>
    </div>
  )
}
