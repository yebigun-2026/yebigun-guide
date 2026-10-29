import { useId, useMemo, useState } from 'react'
import Icon from '../components/Icon.jsx'
import { PrimaryButton, SecondaryButton, TopBar } from '../components/Layout.jsx'
import { Confetti, FlipCard } from '../components/Effects.jsx'
import { benefits, conditions, OFFICIAL_URL } from '../data/content.js'
import rewards from '../data/rewards.json'
import { getRecommendation } from '../lib/recommend.js'
import { manwon, number, won } from '../lib/format.js'
import ShareQR from '../components/ShareQR.jsx'

export default function Result({ answers, onBack, onRestart, onSimulator, onTraining }) {
  const rec = useMemo(() => getRecommendation(answers), [answers])
  const { persona, primary, mode } = rec
  const isStanding = mode === 'standing'
  const [opened, setOpened] = useState(0)

  const [qrOpen, setQrOpen] = useState(false)
  const share = () => setQrOpen(true)

  const benefitCards = useMemo(() => {
    if (!isStanding) return []
    return [
      { label: '추천 활동', value: primary.name.replace(' 상비예비군', ''), sub: '상비예비군', icon: primary.icon },
      {
        label: '예상 최대 보상',
        value: manwon(primary.maxReward),
        sub: rec.preferredDays ? `시연 · 약 ${rec.preferredDays}일 관심` : '시연 기준',
        icon: 'Wallet',
      },
      { label: '부가 안내', value: '공고 확인', sub: '복지 범위는 공고 기준', icon: 'ShoppingBag' },
    ]
  }, [isStanding, rec.preferredDays, primary])

  const sections = {
    table: <BenefitTableSection key="table" label={persona.label} rows={rec.benefitTable} />,
    programs: isStanding ? <ProgramsSection key="programs" rec={rec} onSimulator={onSimulator} /> : null,
    reward: isStanding ? <RewardSection key="reward" rec={rec} onSimulator={onSimulator} /> : null,
    benefits: isStanding ? <BenefitsSection key="benefits" standing /> : null,
    conditions: isStanding ? <ConditionsSection key="conditions" persona={persona} standing /> : null,
    tips: !isStanding ? <TipsSection key="tips" persona={persona} /> : null,
  }

  return (
    <div className="flex flex-1 flex-col">
      <TopBar
        onBack={onBack}
        title={rec.resultTitle ?? '나의 혜택 결과'}
        right={
          <button onClick={share} className="grid size-10 place-items-center rounded-full text-navy-700 active:bg-navy-900/5" aria-label="친구에게 QR로 공유">
            <Icon name="QrCode" size={20} />
          </button>
        }
      />

      <main className="relative mx-auto grid w-full max-w-6xl flex-1 grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-3 px-3 pb-[max(16px,env(safe-area-inset-bottom))] pt-3 sm:gap-6 sm:px-4 sm:pb-8 sm:pt-4 lg:gap-10 lg:px-8 lg:pb-14 lg:pt-8">
        <Confetti />
        <div className="min-w-0 sticky top-20 self-start lg:top-24">
          <section className="animate-fade-up pt-1 sm:pt-3">
            <div className="flex flex-wrap gap-1 sm:gap-1.5">
              <Chip>{persona.label}</Chip>
              <Chip>{rec.interest.label} 관심</Chip>
            </div>
            <p className="eyebrow mt-2 sm:mt-4">Your result</p>
            <h1 className="mt-1 whitespace-pre-line text-[18px] font-extrabold leading-snug tracking-tight sm:text-[26px] lg:text-[32px]">
              {persona.headline}
            </h1>
            <p className="mt-1.5 text-[12px] leading-relaxed text-navy-500 sm:mt-2 sm:text-[15px]">{persona.hook}</p>
          </section>

          {isStanding && (
            <section className="mt-3 rounded-2xl bg-white p-2.5 shadow-sm ring-1 ring-navy-900/5 sm:mt-6 sm:rounded-3xl sm:p-4">
              <div className="flex items-center justify-between gap-1">
                <p className="text-[12px] font-bold sm:text-[15px]">
                  {opened < 3 ? '혜택 카드 3장' : '모두 열었어요!'}
                </p>
                <span className="rounded-full bg-brand-50 px-1.5 py-0.5 text-[10px] font-bold text-brand-600 sm:px-2 sm:text-xs">
                  {opened}/3
                </span>
              </div>
              <p className="mt-0.5 text-[10px] text-navy-500 sm:text-xs">탭해서 열어보세요</p>
              <div className="mt-2 grid grid-cols-3 gap-1 sm:mt-3 sm:gap-2">
                {benefitCards.map((c, i) => (
                  <FlipCard
                    key={`${c.label}-${c.value}`}
                    className="h-24 sm:h-36"
                    onFlip={() => setOpened((n) => n + 1)}
                    front={
                      <div className="flex h-full flex-col items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-navy-900 text-sand-200 shadow-[inset_0_-3px_0_#b39a68] sm:rounded-2xl sm:shadow-[inset_0_-4px_0_#b39a68]">
                        <span className="animate-float" style={{ animationDelay: `${i * 0.3}s` }}>
                          <Icon name="Gift" size={18} className="sm:hidden" />
                          <Icon name="Gift" size={30} className="hidden sm:block" />
                        </span>
                        <span className="mt-1 text-[8px] font-bold tracking-[0.15em] text-sand-300 sm:mt-2 sm:text-[11px] sm:tracking-[0.2em]">
                          OPEN
                        </span>
                      </div>
                    }
                    back={
                      <div className="flex h-full flex-col items-center justify-center rounded-xl bg-brand-50 px-0.5 text-center ring-2 ring-brand-200 sm:rounded-2xl sm:px-1">
                        <Icon name={c.icon} size={14} className="text-brand-500 sm:hidden" />
                        <Icon name={c.icon} size={20} className="hidden text-brand-500 sm:block" />
                        <span className="mt-1 text-[8px] font-semibold text-navy-500 sm:mt-1.5 sm:text-[11px]">{c.label}</span>
                        <span className="mt-0.5 text-[11px] font-extrabold leading-tight text-navy-950 sm:text-[15px]">{c.value}</span>
                        <span className="mt-0.5 hidden text-[10px] text-navy-500 sm:block">{c.sub}</span>
                      </div>
                    }
                  />
                ))}
              </div>
            </section>
          )}

          <div className="mt-3 grid grid-cols-2 gap-1.5 sm:mt-4 sm:gap-2">
            <MiniAction icon="RotateCcw" label="다시 하기" onClick={onRestart} />
            <MiniAction icon="QrCode" label="QR 공유" onClick={share} />
          </div>
          <div className="mt-3 space-y-2 sm:mt-4">
            {isStanding ? (
              <PrimaryButton onClick={() => onSimulator(primary.id)}>
                <Icon name="Calculator" size={18} className="sm:hidden" />
                <Icon name="Calculator" size={20} className="hidden sm:block" />
                <span className="text-[13px] sm:text-base">예상 보상 계산</span>
              </PrimaryButton>
            ) : (
              <PrimaryButton onClick={() => onSimulator('short')}>
                <Icon name="Gift" size={18} className="sm:hidden" />
                <Icon name="Gift" size={20} className="hidden sm:block" />
                <span className="text-[13px] sm:text-base">상비 보상 예시</span>
              </PrimaryButton>
            )}
            <StandingPromoBlurb />
            <SecondaryButton onClick={() => window.open(OFFICIAL_URL, '_blank', 'noopener')}>
              <span className="text-[12px] sm:text-base">공식 예비군 홈페이지에서 확인</span>
              <Icon name="ExternalLink" size={16} className="sm:hidden" />
              <Icon name="ExternalLink" size={18} className="hidden sm:block" />
            </SecondaryButton>
          </div>
        </div>

        <div className="min-w-0">
          <p className="flex items-center gap-1.5 px-0.5 text-[11px] font-semibold text-brand-600 sm:text-[13px]">
            <Icon name="Sparkles" size={12} className="sm:hidden" />
            <Icon name="Sparkles" size={14} className="hidden sm:block" />
            {rec.interest.line}
          </p>

          <div className="mt-2 space-y-3 sm:mt-3 sm:space-y-4">
            {rec.sectionOrder.map((id) => sections[id]).filter(Boolean)}
          </div>

          {rec.showTrainingLink && onTraining && (
            <button
              type="button"
              onClick={onTraining}
              className="mt-3 flex w-full items-center justify-between rounded-2xl bg-white px-3 py-3 text-left shadow-sm ring-1 ring-navy-900/5 transition active:scale-[0.99] sm:mt-4 sm:px-4 sm:py-3.5"
            >
              <span className="flex min-w-0 items-center gap-2 sm:gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-500 sm:size-9">
                  <Icon name="Backpack" size={16} className="sm:hidden" />
                  <Icon name="Backpack" size={18} className="hidden sm:block" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[12px] font-bold text-navy-900 sm:text-[14px]">훈련 가이드로 이동</span>
                  <span className="block text-[10px] text-navy-500 sm:text-[12px]">준비물·복장·당일 팁</span>
                </span>
              </span>
              <Icon name="ArrowRight" size={16} className="shrink-0 text-brand-500 sm:hidden" />
              <Icon name="ArrowRight" size={18} className="hidden shrink-0 text-brand-500 sm:block" />
            </button>
          )}

          <div className="mt-3 flex gap-2 rounded-2xl bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-800 sm:mt-5 sm:gap-2.5 sm:p-4 sm:text-[12.5px]">
            <Icon name="Info" size={14} className="mt-0.5 shrink-0 sm:hidden" />
            <Icon name="Info" size={16} className="mt-0.5 hidden shrink-0 sm:block" />
            <p>
              이 결과는 선택한 <b>예비군 유형·관심사</b>와 교육훈련 훈령 요약을 기준으로 정리한 것으로, 자격을 판정하거나 선발을 보장하지 않아요.
              원 금액은 훈령에 없고 시연·공고 기준이니 공식 안내에서 꼭 확인하세요.
            </p>
          </div>
        </div>
      </main>

      <ShareQR open={qrOpen} onClose={() => setQrOpen(false)} />
    </div>
  )
}

function Chip({ children }) {
  return <span className="rounded-full bg-brand-100 px-2.5 py-1 text-[12px] font-bold text-brand-700">{children}</span>
}

/** 상비예비군 알바형 홍보 — 공식 홈페이지 버튼 바로 위 */
const PROMO_DAYS_PER_WEEK = 5

function StandingPromoBlurb() {
  const hoursPerDay = rewards.meta.hoursPerDay ?? 8
  const weekHours = PROMO_DAYS_PER_WEEK * hoursPerDay
  const short = rewards.programs.find((p) => p.id === 'short') ?? rewards.programs[0]
  const long = rewards.programs.find((p) => p.id === 'long') ?? rewards.programs[1]
  const shortWeek = short.dailyRate * PROMO_DAYS_PER_WEEK
  const longWeek = long.dailyRate * PROMO_DAYS_PER_WEEK

  return (
    <aside className="rounded-2xl bg-white p-2.5 ring-1 ring-navy-900/10 sm:p-4" aria-label="상비예비군 안내">
      <div className="flex gap-2 sm:gap-3.5">
        <span className="mt-0.5 shrink-0 sm:hidden">
          <Taegeukgi size={36} />
        </span>
        <span className="mt-0.5 hidden shrink-0 sm:block">
          <Taegeukgi size={56} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[9px] font-bold tracking-wide text-brand-600 sm:text-[10px]">상비예비군 · 모집 안내</p>
          <p className="mt-0.5 text-[13px] font-extrabold leading-snug text-navy-950 sm:mt-1 sm:text-[16px]">
            나라를 지키며, 지킨 만큼 보상받아요
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-navy-500 sm:text-[13px]">
            선발 후 단기·장기 소집. 애국과 훈련비가 함께하는 활동이에요.
          </p>
          <div className="mt-2 grid grid-cols-1 gap-1.5 sm:mt-2.5 sm:grid-cols-2 sm:gap-2">
            <PromoStat
              label="단기 · 주 5일"
              value={manwon(shortWeek)}
              sub={`복무 ${weekHours}시간/주 · 1일 ${hoursPerDay}시간`}
            />
            <PromoStat
              label="장기 · 주 5일"
              value={manwon(longWeek)}
              sub={`복무 ${weekHours}시간/주 · 1일 ${hoursPerDay}시간`}
            />
          </div>
          <p className="mt-1.5 text-[9px] leading-snug text-navy-300 sm:mt-2 sm:text-[10px]">
            금액은 시연용 가정값이에요. 일수·지급은 공식 공고를 확인하세요.
          </p>
        </div>
      </div>
    </aside>
  )
}

function PromoStat({ label, value, sub }) {
  return (
    <div className="rounded-xl bg-surface px-2 py-2 sm:px-3 sm:py-2.5">
      <p className="text-[9px] font-semibold text-navy-500 sm:text-[10px]">{label}</p>
      <p className="mt-0.5 text-[13px] font-extrabold text-brand-700 sm:text-[15px]">{value}</p>
      <p className="mt-0.5 text-[9px] text-navy-400 sm:text-[10px]">{sub}</p>
    </div>
  )
}

/**
 * 태극기 — 사진 파일 미사용. SVG 문양 + CSS·필터 펄럭임.
 * 깃대(왼쪽) 고정, 천이 바람에 흔들리는 느낌.
 */
function Taegeukgi({ size = 44, className = '' }) {
  const h = Math.round(size * (2 / 3))
  const fid = useId().replace(/:/g, '')
  const waveId = `flag-wave-${fid}`

  return (
    <span className={`flag-flutter relative ${className}`} style={{ width: size + 4, height: h }}>
      <span
        className="absolute left-0 top-0 z-10 block w-[2px] rounded-full bg-navy-300"
        style={{ height: h }}
        aria-hidden
      />
      <svg
        width={size}
        height={h}
        viewBox="0 0 72 48"
        className="ml-[3px] overflow-visible rounded-[2px] ring-1 ring-navy-900/10"
        aria-hidden="true"
        style={{ filter: `url(#${waveId})` }}
      >
        <defs>
          <filter id={waveId} x="-10%" y="-15%" width="125%" height="135%">
            <feTurbulence type="fractalNoise" baseFrequency="0.018 0.045" numOctaves="2" seed="3" result="n">
              <animate
                attributeName="baseFrequency"
                dur="3.6s"
                values="0.018 0.045;0.03 0.075;0.014 0.038;0.018 0.045"
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <rect width="72" height="48" fill="#fff" />
        {/* 태극 (홍·청) — 표준 기울기 ≈ −56.31° */}
        <g transform="translate(36 24) rotate(-56.31)">
          <circle r="12" fill="#CD2E3A" />
          <path d="M0-12A12 12 0 0 0 0 12A6 6 0 0 0 0 0A6 6 0 0 1 0-12Z" fill="#0047A0" />
          <circle cy="6" r="6" fill="#0047A0" />
          <circle cy="-6" r="6" fill="#CD2E3A" />
        </g>
        {/* 건·곤·감·리 */}
        <g stroke="#111" strokeWidth="2.1" strokeLinecap="butt">
          <g transform="translate(14.4 9.6) rotate(-56.31)">
            <line x1="-6.5" y1="-4.4" x2="6.5" y2="-4.4" />
            <line x1="-6.5" y1="0" x2="6.5" y2="0" />
            <line x1="-6.5" y1="4.4" x2="6.5" y2="4.4" />
          </g>
          <g transform="translate(57.6 38.4) rotate(-56.31)">
            <line x1="-6.5" y1="-4.4" x2="-1.1" y2="-4.4" />
            <line x1="1.1" y1="-4.4" x2="6.5" y2="-4.4" />
            <line x1="-6.5" y1="0" x2="-1.1" y2="0" />
            <line x1="1.1" y1="0" x2="6.5" y2="0" />
            <line x1="-6.5" y1="4.4" x2="-1.1" y2="4.4" />
            <line x1="1.1" y1="4.4" x2="6.5" y2="4.4" />
          </g>
          <g transform="translate(57.6 9.6) rotate(56.31)">
            <line x1="-6.5" y1="-4.4" x2="-1.1" y2="-4.4" />
            <line x1="1.1" y1="-4.4" x2="6.5" y2="-4.4" />
            <line x1="-6.5" y1="0" x2="6.5" y2="0" />
            <line x1="-6.5" y1="4.4" x2="-1.1" y2="4.4" />
            <line x1="1.1" y1="4.4" x2="6.5" y2="4.4" />
          </g>
          <g transform="translate(14.4 38.4) rotate(56.31)">
            <line x1="-6.5" y1="-4.4" x2="6.5" y2="-4.4" />
            <line x1="-6.5" y1="0" x2="-1.1" y2="0" />
            <line x1="1.1" y1="0" x2="6.5" y2="0" />
            <line x1="-6.5" y1="4.4" x2="6.5" y2="4.4" />
          </g>
        </g>
      </svg>
    </span>
  )
}

function Card({ title, icon, children }) {
  return (
    <section className="animate-fade-up rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy-900/5">
      <h2 className="flex items-center gap-2 text-[17px] font-bold">
        <span className="grid size-8 place-items-center rounded-xl bg-brand-50 text-brand-500">
          <Icon name={icon} size={17} />
        </span>
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  )
}

function BenefitTableSection({ label, rows }) {
  if (!rows?.length) return null
  return (
    <Card title={`${label} 받을 수 있는 혜택`} icon="ClipboardList">
      <div className="overflow-hidden rounded-2xl ring-1 ring-navy-900/10">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead>
            <tr className="bg-brand-50 text-brand-700">
              <th className="w-[32%] px-3 py-2.5 font-bold">구분</th>
              <th className="px-3 py-2.5 font-bold">내용 (훈령 요약)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={row.item}
                className={
                  row.highlight
                    ? 'bg-brand-50 ring-inset ring-1 ring-brand-200'
                    : i % 2 === 0
                      ? 'bg-white'
                      : 'bg-surface'
                }
              >
                <td className={`px-3 py-2.5 align-top font-semibold ${row.highlight ? 'text-brand-700' : 'text-navy-900'}`}>
                  {row.item}
                  {row.highlight && (
                    <span className="ml-1.5 rounded bg-brand-500 px-1 py-0.5 text-[9px] font-bold text-white">관심</span>
                  )}
                </td>
                <td className={`px-3 py-2.5 leading-relaxed ${row.highlight ? 'text-navy-900' : 'text-navy-700'}`}>
                  {row.detail}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[11px] text-navy-300">
        원 금액은 교육훈련 훈령에 규정되어 있지 않습니다. 실제 지급은 소집통지·공고를 기준으로 하세요.
      </p>
    </Card>
  )
}

function ProgramsSection({ rec, onSimulator }) {
  return (
    <Card title="나에게 맞는 활동 형태" icon="Zap">
      <div className="space-y-3">
        {rec.programs.map((p, i) => (
          <div
            key={p.id}
            className={`rounded-2xl p-4 ${i === 0 ? 'bg-brand-50 ring-2 ring-brand-200' : 'bg-surface'}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="text-[16px] font-extrabold">{p.name}</p>
                  {i === 0 && (
                    <span className="rounded-md bg-brand-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {rec.compareBoth ? '먼저 보기' : '추천'}
                    </span>
                  )}
                </div>
                <p className="text-[12.5px] text-navy-500">
                  {p.tagline} · 연 최대 {p.maxDays}일
                  {i === 0 && rec.preferredDays ? ` · 관심 약 ${rec.preferredDays}일` : ''} (시연 기준)
                </p>
              </div>
            </div>
            <div className="mt-3">
              <div className="flex justify-between text-[11px] font-semibold text-navy-500">
                <span>관심사 매칭</span>
                <span className="text-brand-600">{p.fit}%</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white">
                <div className="h-full rounded-full bg-brand-500 transition-[width] duration-700" style={{ width: `${p.fit}%` }} />
              </div>
            </div>
            <p className="mt-3 text-[13.5px] leading-relaxed text-navy-700">{p.summary}</p>
            <ul className="mt-2 space-y-1">
              {p.points.map((pt) => (
                <li key={pt} className="flex items-center gap-1.5 text-[13px] text-navy-700">
                  <Icon name="Check" size={14} className="text-brand-500" strokeWidth={3} /> {pt}
                </li>
              ))}
            </ul>
            <button
              onClick={() => onSimulator(p.id)}
              className="mt-3 flex items-center gap-1 text-[13px] font-bold text-brand-600"
            >
              이 활동으로 보상 계산하기 <Icon name="ArrowRight" size={14} />
            </button>
          </div>
        ))}
      </div>
    </Card>
  )
}

function RewardSection({ rec, onSimulator }) {
  const { hoursPerDay, minimumWageHourly, minimumWageLabel } = rewards.meta
  const p = rec.primary
  const hourly = p.dailyRate / hoursPerDay
  return (
    <Card title="훈련비 시연 예시" icon="Wallet">
      <div className="grid grid-cols-2 gap-2">
        {rec.programs.map((x) => (
          <div key={x.id} className={`rounded-2xl p-3.5 ${x.id === p.id ? 'bg-brand-500 text-white' : 'bg-surface'}`}>
            <p className={`text-[12px] font-semibold ${x.id === p.id ? 'text-white/80' : 'text-navy-500'}`}>{x.name}</p>
            <p className="mt-1 text-[18px] font-extrabold">1일 {manwon(x.dailyRate)}</p>
            <p className={`text-[11.5px] ${x.id === p.id ? 'text-white/80' : 'text-navy-500'}`}>최대 {manwon(x.maxReward)}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-3 rounded-2xl bg-emerald-50 p-3.5">
        <Icon name="TrendingUp" size={20} className="shrink-0 text-emerald-600" />
        <p className="text-[13px] leading-snug text-emerald-800">
          하루 {hoursPerDay}시간으로 가정하면 시급 약 <b>{won(hourly)}</b>
          <br />
          {minimumWageLabel}({number(minimumWageHourly)}원)의 <b>{(hourly / minimumWageHourly).toFixed(1)}배</b> 수준이에요
        </p>
      </div>
      <button onClick={() => onSimulator(p.id)} className="mt-3 flex items-center gap-1 text-[13px] font-bold text-brand-600">
        내 일수로 직접 계산해보기 <Icon name="ArrowRight" size={14} />
      </button>
    </Card>
  )
}

function BenefitsSection({ standing }) {
  return (
    <Card title={standing ? '함께 받을 수 있는 혜택' : '알아두면 좋은 참고'} icon="Gift">
      <ul className="space-y-3">
        {benefits.map((b) => (
          <li key={b.id} className="flex gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-violet-50 text-violet-600">
              <Icon name={b.icon} size={19} />
            </span>
            <div>
              <p className="flex items-center gap-1.5 text-[15px] font-bold">
                {b.title}
                <span className="rounded bg-surface px-1.5 py-0.5 text-[10px] font-bold text-navy-500">{b.tag}</span>
              </p>
              <p className="mt-0.5 text-[13px] leading-relaxed text-navy-500">{b.desc}</p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  )
}

function ConditionsSection({ persona, standing }) {
  return (
    <Card title="참여 전 꼭 확인하세요" icon="ShieldCheck">
      {standing && (
        <div className="grid grid-cols-2 gap-2">
          {conditions.map((c) => (
            <div key={c.title} className="rounded-2xl bg-surface p-3.5">
              <Icon name={c.icon} size={18} className="text-navy-700" />
              <p className="mt-2 text-[14px] font-bold">{c.title}</p>
              <p className="mt-0.5 text-[12px] leading-relaxed text-navy-500">{c.desc}</p>
            </div>
          ))}
        </div>
      )}
      <div className={standing ? 'mt-4 rounded-2xl bg-brand-50 p-4' : 'rounded-2xl bg-brand-50 p-4'}>
        <p className="text-[14px] font-bold text-brand-700">{persona.label}이라면 이렇게 준비해요</p>
        <ul className="mt-2 space-y-1.5">
          {persona.tips.map((t) => (
            <li key={t} className="flex gap-1.5 text-[13px] leading-relaxed text-navy-700">
              <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-brand-500" /> {t}
            </li>
          ))}
        </ul>
      </div>
    </Card>
  )
}

function TipsSection({ persona }) {
  return (
    <Card title={`${persona.label} 혜택 참고`} icon="Sparkles">
      <ul className="space-y-1.5">
        {persona.tips.map((t) => (
          <li key={t} className="flex gap-1.5 text-[13px] leading-relaxed text-navy-700">
            <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-brand-500" /> {t}
          </li>
        ))}
      </ul>
    </Card>
  )
}

function MiniAction({ icon, label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-1 rounded-2xl bg-white py-2.5 text-[10px] font-semibold text-navy-700 ring-1 ring-navy-900/5 transition active:scale-95 sm:gap-1.5 sm:py-3.5 sm:text-[12px]"
    >
      <Icon name={icon} size={16} className="text-brand-500 sm:hidden" />
      <Icon name={icon} size={19} className="hidden text-brand-500 sm:block" />
      {label}
    </button>
  )
}
