import { useMemo, useState } from 'react'
import Icon from '../components/Icon.jsx'
import { PrimaryButton, SecondaryButton, TopBar } from '../components/Layout.jsx'
import { Confetti, FlipCard } from '../components/Effects.jsx'
import RewardCalculator from '../components/RewardCalculator.jsx'
import ShareQR from '../components/ShareQR.jsx'
import { benefits, conditions, OFFICIAL_URL } from '../data/content.js'
import { getRecommendation, programs } from '../lib/recommend.js'
import { manwon } from '../lib/format.js'

// 상비예비군 자가진단 결과 — 판정이 아닌 안내 (공고 기준)
const LEVEL = {
  ok: { badge: '기본 조건 해당', icon: 'BadgeCheck', tone: 'bg-brand-500 text-sand-100' },
  check: { badge: '공고 확인 필요', icon: 'Info', tone: 'bg-sand-500 text-navy-950' },
  no: { badge: '지금은 대상 아님', icon: 'CircleHelp', tone: 'bg-navy-900/10 text-navy-700' },
}

export default function Result({ answers, onBack, onRestart, onSimulator }) {
  const rec = useMemo(() => getRecommendation(answers), [answers])
  const { eligibility: elig } = rec
  const level = LEVEL[elig.level]
  const eligible = elig.level !== 'no'

  // 계산 카드: 자가진단에서 고른 형태·일수로 시작, 조절은 보상 계산기와 같음
  const [pid, setPid] = useState(rec.primary.id)
  const program = programs.find((p) => p.id === pid) ?? rec.primary
  const startDays = (p) => (p.id === rec.primary.id ? rec.days : p.defaultDays)
  const [days, setDays] = useState(rec.days)
  const switchProgram = (id) => {
    setPid(id)
    setDays(startDays(programs.find((p) => p.id === id)))
  }

  const [opened, setOpened] = useState(0)
  const [qrOpen, setQrOpen] = useState(false)
  const openNotice = () => window.open(OFFICIAL_URL, '_blank', 'noopener')

  const cards = [
    { label: '추천 형태', value: rec.primary.name.replace(' 상비예비군', ''), sub: rec.primary.tagline, icon: rec.primary.icon },
    { label: `${rec.days}일 참여 시`, value: manwon(rec.days * rec.primary.dailyRate), sub: `하루 ${manwon(rec.primary.dailyRate)}`, icon: 'Wallet' },
    { label: '함께 받는 혜택', value: 'PX 이용', sub: '급식 · 군병원', icon: 'ShoppingBag' },
  ]

  return (
    <div className="flex flex-1 flex-col">
      <TopBar
        onBack={onBack}
        title="자가진단 결과"
        right={
          <button onClick={() => setQrOpen(true)} className="grid size-10 place-items-center rounded-full text-navy-700 active:bg-navy-900/5" aria-label="친구에게 QR로 공유">
            <Icon name="QrCode" size={20} />
          </button>
        }
      />

      <main className="relative mx-auto grid w-full max-w-6xl flex-1 gap-5 px-4 pb-10 pt-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10 lg:px-8 lg:pb-14 lg:pt-8">
        {eligible && <Confetti />}

        {/* ── 왼쪽: 결론 · 혜택 카드 · 다음 행동 ── */}
        <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <section className="animate-fade-up">
            <div className="flex flex-wrap gap-1.5">
              {[rec.statusLabel, rec.ageLabel, rec.timeLabel].map((t) => (
                <span key={t} className="rounded-full bg-brand-100 px-2.5 py-1 text-[12px] font-bold text-brand-700">
                  {t}
                </span>
              ))}
            </div>
            <span className={`mt-4 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[12.5px] font-extrabold ${level.tone}`}>
              <Icon name={level.icon} size={14} /> {level.badge}
            </span>
            <h1 className="mt-2 whitespace-pre-line text-[24px] font-extrabold leading-snug tracking-tight lg:text-[32px]">{elig.title}</h1>
            <p className="mt-2 text-[14px] leading-relaxed text-navy-500 lg:text-[15px]">{elig.desc}</p>
          </section>

          {eligible && (
            <section className="mt-5 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-navy-900/5">
              <div className="flex items-center justify-between">
                <p className="text-[15px] font-bold">{opened < 3 ? '혜택 카드 3장' : '모두 열었어요!'}</p>
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-600">{Math.min(opened, 3)}/3</span>
              </div>
              <p className="mt-0.5 text-xs text-navy-500">눌러서 열어보세요</p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {cards.map((c, i) => (
                  <FlipCard
                    key={c.label}
                    className="h-32 sm:h-36"
                    onFlip={() => setOpened((n) => n + 1)}
                    front={
                      <div className="flex h-full flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-navy-900 text-sand-200 shadow-[inset_0_-4px_0_#b39a68]">
                        <span className="animate-float" style={{ animationDelay: `${i * 0.3}s` }}>
                          <Icon name="Gift" size={28} />
                        </span>
                        <span className="mt-2 text-[10px] font-bold tracking-[0.2em] text-sand-300">OPEN</span>
                      </div>
                    }
                    back={
                      <div className="flex h-full flex-col items-center justify-center rounded-2xl bg-brand-50 px-1 text-center ring-2 ring-brand-200">
                        <Icon name={c.icon} size={20} className="text-brand-500" />
                        <span className="mt-1.5 text-[11px] font-semibold text-navy-500">{c.label}</span>
                        <span className="mt-0.5 text-[15px] font-extrabold leading-tight text-navy-950">{c.value}</span>
                        <span className="mt-0.5 text-[10.5px] text-navy-500">{c.sub}</span>
                      </div>
                    }
                  />
                ))}
              </div>
            </section>
          )}

          <div className="mt-4 space-y-2">
            {eligible ? (
              <>
                <PrimaryButton shine onClick={openNotice}>
                  모집 공고 확인하기 <Icon name="ExternalLink" size={18} />
                </PrimaryButton>
                <SecondaryButton onClick={() => setQrOpen(true)}>
                  <Icon name="QrCode" size={18} /> 친구에게도 알려주기
                </SecondaryButton>
              </>
            ) : (
              <>
                <PrimaryButton shine onClick={() => setQrOpen(true)}>
                  <Icon name="QrCode" size={18} /> 해당될 친구에게 알려주기
                </PrimaryButton>
                <SecondaryButton onClick={openNotice}>
                  모집 공고 보기 <Icon name="ExternalLink" size={18} />
                </SecondaryButton>
              </>
            )}
            <button onClick={onRestart} className="flex w-full items-center justify-center gap-1.5 py-2 text-[13px] font-semibold text-navy-500">
              <Icon name="RotateCcw" size={14} /> 다시 진단하기
            </button>
          </div>
        </div>

        {/* ── 오른쪽: 추천 · 예상 보상(일수 조절) · 혜택 · 확인할 것 ── */}
        <div className="min-w-0 space-y-4">
          <section className="animate-fade-up rounded-3xl bg-navy-900 p-5 text-white">
            <p className="text-[12px] font-bold tracking-wider text-sand-300">{eligible ? '추천 활동 형태' : '참고 · 이런 활동이에요'}</p>
            <p className="mt-1 text-[20px] font-extrabold">{rec.primary.name}</p>
            <p className="mt-1 text-[13.5px] leading-relaxed text-white/75">{rec.reason}</p>
            <ul className="mt-3 grid gap-1.5 sm:grid-cols-3">
              {rec.primary.points.map((pt) => (
                <li key={pt} className="flex items-start gap-1.5 rounded-xl bg-white/[0.07] px-2.5 py-2 text-[12.5px] text-white/85">
                  <Icon name="Check" size={14} strokeWidth={3} className="mt-0.5 shrink-0 text-sand-300" /> {pt}
                </li>
              ))}
            </ul>
          </section>

          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-[15px] font-bold">{eligible ? '내가 고른 일수로 예상 보상' : '참고로 이 정도 받아요'}</p>
              <div className="flex gap-1 rounded-lg bg-navy-900/5 p-1" role="group" aria-label="활동 형태">
                {programs.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => switchProgram(p.id)}
                    aria-pressed={pid === p.id}
                    className={`rounded-md px-2.5 py-1 text-[12.5px] font-bold transition ${pid === p.id ? 'bg-brand-500 text-sand-100' : 'text-navy-500'}`}
                  >
                    {p.name.replace(' 상비예비군', '')}
                  </button>
                ))}
              </div>
            </div>
            <RewardCalculator key={pid} program={program} days={days} onDays={setDays} />
            <button
              onClick={() => onSimulator(pid, days)}
              className="mt-2 flex items-center gap-1 px-1 text-[13px] font-bold text-brand-600"
            >
              보상 계산기에서 자세히 보기 (시급·월 환산) <Icon name="ArrowRight" size={14} />
            </button>
          </div>

          <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy-900/5">
            <h2 className="flex items-center gap-2 text-[16px] font-bold">
              <Icon name="Gift" size={18} className="text-brand-500" /> 상비예비군이 받는 혜택
            </h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {benefits.map((b) => (
                <li key={b.id} className="flex gap-3 rounded-2xl bg-surface p-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-500">
                    <Icon name={b.icon} size={18} />
                  </span>
                  <span>
                    <span className="block text-[14px] font-bold">{b.title}</span>
                    <span className="mt-0.5 block text-[12.5px] leading-relaxed text-navy-500">{b.desc}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy-900/5">
            <h2 className="flex items-center gap-2 text-[16px] font-bold">
              <Icon name="ClipboardList" size={18} className="text-brand-500" /> 지원 전 확인할 것
            </h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {conditions.map((c) => (
                <li key={c.title} className="rounded-2xl bg-surface p-3">
                  <span className="flex items-center gap-1.5 text-[14px] font-bold">
                    <Icon name={c.icon} size={16} className="text-navy-700" /> {c.title}
                  </span>
                  <span className="mt-1 block text-[12.5px] leading-relaxed text-navy-500">{c.desc}</span>
                </li>
              ))}
            </ul>
          </section>

          <div className="flex gap-2.5 rounded-2xl bg-amber-50 p-4 text-[12.5px] leading-relaxed text-amber-800">
            <Icon name="Info" size={16} className="mt-0.5 shrink-0" />
            <p>
              판정이 아닌 안내예요. 2026년 모집 공고 요약과 「예비군 교육훈련 훈령」을 기준으로 정리했고, 선발 여부·금액·혜택은 공고마다 다를 수 있어요.
              답변은 서버로 보내지 않고, 이 브라우저에만 잠시 보관돼요.
            </p>
          </div>
        </div>
      </main>

      <ShareQR open={qrOpen} onClose={() => setQrOpen(false)} />
    </div>
  )
}
