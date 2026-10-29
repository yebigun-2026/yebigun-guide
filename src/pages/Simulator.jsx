import { useEffect, useState } from 'react'
import Icon from '../components/Icon.jsx'
import { PrimaryButton, SecondaryButton, TopBar } from '../components/Layout.jsx'
import useCountUp from '../components/useCountUp.js'
import { CoinsArt, ProgramArt, TrainingSquad } from '../components/Illustrations.jsx'
import rewards from '../data/rewards.json'
import { OFFICIAL_URL } from '../data/content.js'
import { getProgram, programs } from '../lib/recommend.js'
import { manwon, won } from '../lib/format.js'

export default function Simulator({ initialProgram, onBack, onHome, hasResult }) {
  const [pid, setPid] = useState(getProgram(initialProgram).id)
  const program = getProgram(pid)
  const [days, setDays] = useState(program.defaultDays)
  const [input, setInput] = useState(String(program.defaultDays))

  // 활동 형태를 바꾸면 기본 일수로 초기화
  useEffect(() => {
    setDays(program.defaultDays)
    setInput(String(program.defaultDays))
  }, [pid]) // eslint-disable-line react-hooks/exhaustive-deps

  const clamp = (n) => Math.min(program.maxDays, Math.max(program.minDays, n))
  const applyDays = (n) => {
    const v = clamp(Math.round(n))
    setDays(v)
    setInput(String(v))
  }

  const total = days * program.dailyRate
  const animated = useCountUp(total, 600)
  const fill = ((days - program.minDays) / (program.maxDays - program.minDays)) * 100
  const { hoursPerDay, minimumWageHourly } = rewards.meta
  const monthly = days >= 30 ? total / (days / 30) : null

  return (
    <div className="flex flex-1 flex-col">
      <TopBar onBack={onBack} title="보상 시뮬레이터" />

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

            <section className="rounded-3xl bg-white p-5 text-center shadow-sm ring-1 ring-navy-900/5">
              <p className="text-[13px] font-semibold text-navy-500">
                {program.name} · {days}일 참여 시 예상 훈련보상비
              </p>
              <div className="mt-2 flex items-center justify-center gap-2 lg:gap-3">
                <CoinsArt size={44} />
                <p className="text-[38px] font-extrabold tracking-tight text-brand-500 tabular-nums lg:text-[52px]">
                  {won(Math.round(animated / 1000) * 1000)}
                </p>
              </div>
              <p className="text-[13px] text-navy-500">
                1일 {won(program.dailyRate)} × {days}일
              </p>

              <div className="mt-6">
                <input
                  type="range"
                  className="slider"
                  min={program.minDays}
                  max={program.maxDays}
                  value={days}
                  onChange={(e) => applyDays(Number(e.target.value))}
                  style={{ '--fill': `${fill}%` }}
                  aria-label="참여 일수"
                />
                <div className="mt-2 flex justify-between text-[11px] font-semibold text-navy-300">
                  <span>{program.minDays}일</span>
                  <span>{program.maxDays}일</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-center gap-2">
                <button
                  onClick={() => applyDays(days - 1)}
                  className="grid size-11 place-items-center rounded-xl bg-surface text-xl font-bold text-navy-700 active:scale-90"
                  aria-label="하루 줄이기"
                >
                  −
                </button>
                <label className="flex items-center gap-1 rounded-xl bg-surface px-3 py-2">
                  <input
                    type="number"
                    inputMode="numeric"
                    value={input}
                    min={program.minDays}
                    max={program.maxDays}
                    onChange={(e) => {
                      setInput(e.target.value)
                      const n = Number(e.target.value)
                      if (e.target.value !== '' && !Number.isNaN(n)) setDays(clamp(n))
                    }}
                    onBlur={() => applyDays(Number(input) || program.minDays)}
                    className="w-14 bg-transparent text-center text-[18px] font-extrabold outline-none"
                    aria-label="참여 일수 입력"
                  />
                  <span className="text-[14px] font-semibold text-navy-500">일</span>
                </label>
                <button
                  onClick={() => applyDays(days + 1)}
                  className="grid size-11 place-items-center rounded-xl bg-surface text-xl font-bold text-navy-700 active:scale-90"
                  aria-label="하루 늘리기"
                >
                  +
                </button>
              </div>
              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                {program.quickDays.map((d) => (
                  <button
                    key={d}
                    onClick={() => applyDays(d)}
                    className={`rounded-full px-3 py-1.5 text-[12.5px] font-bold transition ${
                      days === d ? 'bg-brand-500 text-white' : 'bg-brand-50 text-brand-600'
                    }`}
                  >
                    {d}일
                  </button>
                ))}
              </div>
            </section>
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
              <SecondaryButton onClick={onHome}>{hasResult ? '내 결과로 돌아가기' : '30초 만에 내 혜택 알아보기'}</SecondaryButton>
            </div>
          </div>
        </div>
      </main>

      <div className="sticky bottom-0 z-30 space-y-2 lg:hidden bg-gradient-to-t from-surface via-surface to-transparent px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-6">
        <PrimaryButton shine onClick={() => window.open(OFFICIAL_URL, '_blank', 'noopener')}>
          공식 홈페이지에서 모집 공고 보기 <Icon name="ExternalLink" size={18} />
        </PrimaryButton>
        <SecondaryButton onClick={onHome}>{hasResult ? '내 결과로 돌아가기' : '30초 만에 내 혜택 알아보기'}</SecondaryButton>
      </div>
    </div>
  )
}
