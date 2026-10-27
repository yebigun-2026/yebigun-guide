import { useCallback, useMemo, useState } from 'react'
import Icon from '../components/Icon.jsx'
import { PrimaryButton, SecondaryButton, TopBar } from '../components/Layout.jsx'
import { Confetti, FlipCard, Toast } from '../components/Effects.jsx'
import { benefits, conditions, OFFICIAL_URL } from '../data/content.js'
import rewards from '../data/rewards.json'
import { getRecommendation } from '../lib/recommend.js'
import { manwon, number, won } from '../lib/format.js'
import { downloadReminder, shareText } from '../lib/share.js'

export default function Result({ answers, onBack, onRestart, onSimulator }) {
  const rec = useMemo(() => getRecommendation(answers), [answers])
  const { persona, primary } = rec
  const [opened, setOpened] = useState(0)
  const [toast, setToast] = useState('')
  const clearToast = useCallback(() => setToast(''), [])

  const share = async () => {
    const text = [
      `[예비군 길잡이] ${persona.headline.replace('\n', ' ')}`,
      `나에게 맞는 활동: ${primary.name}`,
      `예상 보상(시연 기준): 최대 ${manwon(primary.maxReward)}`,
      '※ 공모전 시연용 프로토타입',
    ].join('\n')
    const r = await shareText({ title: '예비군 길잡이', text })
    if (r === 'copied') setToast('결과 문구를 복사했어요. 친구에게 보내보세요!')
  }

  const sections = {
    programs: <ProgramsSection key="programs" rec={rec} onSimulator={onSimulator} />,
    reward: <RewardSection key="reward" rec={rec} onSimulator={onSimulator} />,
    benefits: <BenefitsSection key="benefits" />,
    conditions: <ConditionsSection key="conditions" persona={persona} />,
  }

  return (
    <div className="flex flex-1 flex-col">
      <TopBar
        onBack={onBack}
        title="나의 혜택 결과"
        right={
          <button onClick={share} className="grid size-10 place-items-center rounded-full text-navy-700 active:bg-navy-900/5" aria-label="결과 공유">
            <Icon name="Share2" size={20} />
          </button>
        }
      />

      <main className="relative mx-auto w-full max-w-6xl flex-1 px-4 pb-6 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10 lg:px-8 lg:pb-14 lg:pt-8">
        <Confetti />
        {/* ── 왼쪽(PC): 결과 요약 · 카드 · 행동 버튼 ── */}
        <div className="lg:sticky lg:top-24 lg:self-start">

        {/* ── 개인화 헤드라인 ── */}
        <section className="animate-fade-up pt-3">
          <div className="flex flex-wrap gap-1.5">
            <Chip>{persona.label}</Chip>
            <Chip>{rec.interest.label} 관심</Chip>
          </div>
          <p className="eyebrow mt-4">Your result</p>
          <h1 className="mt-1 whitespace-pre-line text-[26px] font-extrabold leading-snug tracking-tight lg:text-[32px]">
            {persona.headline}
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-navy-500">{persona.hook}</p>
        </section>

        {/* ── 혜택 카드 뒤집기 (게이미피케이션) ── */}
        <section className="mt-6 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-navy-900/5">
          <div className="flex items-center justify-between">
            <p className="text-[15px] font-bold">
              {opened < 3 ? '혜택 카드 3장이 도착했어요' : '모든 혜택 카드를 열었어요!'}
            </p>
            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-600">{opened}/3</span>
          </div>
          <p className="mt-0.5 text-xs text-navy-500">카드를 탭해서 열어보세요</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              { label: '추천 활동', value: primary.name.replace(' 상비예비군', ''), sub: '상비예비군', icon: primary.icon },
              { label: '예상 최대 보상', value: manwon(primary.maxReward), sub: '시연 기준', icon: 'Wallet' },
              { label: '부가 혜택', value: 'PX 이용', sub: '+ 군 복지시설', icon: 'ShoppingBag' },
            ].map((c, i) => (
              <FlipCard
                key={c.label}
                className="h-36"
                onFlip={() => setOpened((n) => n + 1)}
                front={
                  <div className="flex h-full flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-navy-900 text-sand-200 shadow-[inset_0_-4px_0_#b39a68]">
                    <span className="animate-float" style={{ animationDelay: `${i * 0.3}s` }}>
                      <Icon name="Gift" size={30} />
                    </span>
                    <span className="mt-2 text-[11px] font-bold tracking-[0.2em] text-sand-300">OPEN</span>
                  </div>
                }
                back={
                  <div className="flex h-full flex-col items-center justify-center rounded-2xl bg-brand-50 px-1 text-center ring-2 ring-brand-200">
                    <Icon name={c.icon} size={20} className="text-brand-500" />
                    <span className="mt-1.5 text-[11px] font-semibold text-navy-500">{c.label}</span>
                    <span className="mt-0.5 text-[15px] font-extrabold leading-tight text-navy-950">{c.value}</span>
                    <span className="mt-0.5 text-[10px] text-navy-500">{c.sub}</span>
                  </div>
                }
              />
            ))}
          </div>
        </section>

          {/* ── 보조 행동 ── */}
          <div className="mt-4 grid grid-cols-3 gap-2">
          <MiniAction icon="RotateCcw" label="다시 하기" onClick={onRestart} />
          <MiniAction
            icon="CalendarPlus"
            label="공고 알림 저장"
            onClick={() => {
              downloadReminder(7)
              setToast('캘린더 알림 파일을 저장했어요')
            }}
          />
          <MiniAction icon="Share2" label="친구에게 공유" onClick={share} />
        </div>
          <div className="mt-4 hidden space-y-2 lg:block">
            <PrimaryButton onClick={() => onSimulator(primary.id)}>
              <Icon name="Calculator" size={20} /> 내 예상 보상 계산해보기
            </PrimaryButton>
            <SecondaryButton onClick={() => window.open(OFFICIAL_URL, '_blank', 'noopener')}>
              공식 예비군 홈페이지에서 확인 <Icon name="ExternalLink" size={18} />
            </SecondaryButton>
          </div>
        </div>

        {/* ── 오른쪽(PC): 관심사 순서대로 상세 안내 ── */}
        <div>
        <p className="mt-6 lg:mt-0 flex items-center gap-1.5 px-1 text-[13px] font-semibold text-brand-600">
          <Icon name="Sparkles" size={14} /> {rec.interest.line}
        </p>

        {/* ── 관심사 기준으로 순서가 바뀌는 섹션들 ── */}
        <div className="mt-3 space-y-4">{rec.sectionOrder.map((id) => sections[id])}</div>

        <div className="mt-5 flex gap-2.5 rounded-2xl bg-amber-50 p-4 text-[12.5px] leading-relaxed text-amber-800">
          <Icon name="Info" size={16} className="mt-0.5 shrink-0" />
          <p>
            이 결과는 선택한 <b>관심사</b>를 기준으로 정보의 순서를 정한 것으로, 실제 지원 자격을 판정하거나 선발을 보장하지 않아요.
            금액·조건은 시연용 예시이며 공식 공고에서 꼭 확인하세요.
          </p>
        </div>

      </div>
      </main>

      <div className="sticky bottom-0 z-30 space-y-2 lg:hidden bg-gradient-to-t from-surface via-surface to-transparent px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-6">
        <PrimaryButton shine onClick={() => onSimulator(primary.id)}>
          <Icon name="Calculator" size={20} /> 내 예상 보상 계산해보기
        </PrimaryButton>
        <SecondaryButton onClick={() => window.open(OFFICIAL_URL, '_blank', 'noopener')}>
          공식 예비군 홈페이지에서 확인 <Icon name="ExternalLink" size={18} />
        </SecondaryButton>
      </div>

      <Toast message={toast} onDone={clearToast} />
    </div>
  )
}

function Chip({ children }) {
  return <span className="rounded-full bg-brand-100 px-2.5 py-1 text-[12px] font-bold text-brand-700">{children}</span>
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
                <p className="text-[12.5px] text-navy-500">{p.tagline} · 연 최대 {p.maxDays}일 (시연 기준)</p>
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
    <Card title="훈련보상비" icon="Wallet">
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

function BenefitsSection() {
  return (
    <Card title="함께 받을 수 있는 혜택" icon="Gift">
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

function ConditionsSection({ persona }) {
  return (
    <Card title="참여 전 꼭 확인하세요" icon="ShieldCheck">
      <div className="grid grid-cols-2 gap-2">
        {conditions.map((c) => (
          <div key={c.title} className="rounded-2xl bg-surface p-3.5">
            <Icon name={c.icon} size={18} className="text-navy-700" />
            <p className="mt-2 text-[14px] font-bold">{c.title}</p>
            <p className="mt-0.5 text-[12px] leading-relaxed text-navy-500">{c.desc}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-2xl bg-brand-50 p-4">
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

function MiniAction({ icon, label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-1.5 rounded-2xl bg-white py-3.5 text-[12px] font-semibold text-navy-700 ring-1 ring-navy-900/5 transition active:scale-95"
    >
      <Icon name={icon} size={19} className="text-brand-500" />
      {label}
    </button>
  )
}
