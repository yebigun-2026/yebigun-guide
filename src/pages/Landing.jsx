import Icon from '../components/Icon.jsx'
import DroneBanner from '../components/DroneBanner.jsx'
import { Container, PrimaryButton } from '../components/Layout.jsx'
import useCountUp from '../components/useCountUp.js'
import { ItemArt } from '../components/Illustrations.jsx'
import { checklist } from '../data/training.js'
import { programs } from '../lib/recommend.js'
import { manwon, number } from '../lib/format.js'
import rewards from '../data/rewards.json'

// 메인 장점: 로그인·개인정보 부담 없음 (제목 옆 작은 배지)
const PROMISES = [
  { t: '로그인', icon: 'Lock' },
  { t: '개인정보', icon: 'ShieldCheck' },
]

export default function Landing({ onStart, onSimulator, onTraining, onQA }) {
  const long = programs.find((p) => p.id === 'long') ?? programs[0]
  const maxReward = useCountUp(long.maxReward, 1600)

  return (
    <div className="flex flex-1 flex-col">
      {/* ══ 히어로: 다크 그린 + 지형도 패턴 ══ */}
      {/* 첫 접속 연출: 드론 2대가 현수막을 들고 지나감 (탭당 1회, 누르면 건너뜀) */}
      <DroneBanner />

      <section className="bg-topo text-white">
        <Container className="pb-8 pt-6 lg:pb-12 lg:pt-10">
          {/* 헤드라인(2줄) + 핵심 약속 배지 — 모바일: 배지 위 / PC: 제목 오른쪽 아래 */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
            <h1 className="animate-fade-up order-2 text-[30px] font-extrabold leading-[1.25] tracking-tight text-white [animation-delay:80ms] lg:order-1 lg:text-[42px] lg:leading-tight">
              예비군 궁금증 해결부터
              <br />
              <span className="text-sand-300">받을 수 있는 혜택까지</span>
            </h1>
            <div className="animate-fade-up order-1 flex flex-wrap gap-2 [animation-delay:40ms] lg:order-2 lg:mb-1 lg:shrink-0">
              {PROMISES.map((x) => (
                <span
                  key={x.t}
                  className="flex items-center gap-1.5 rounded-xl bg-sand-500 px-3 py-1.5 text-[14px] font-black tracking-tight text-navy-950 shadow-[0_6px_18px_rgba(0,0,0,.2)] lg:px-4 lg:py-2.5 lg:text-[16px]"
                >
                  <Icon name={x.icon} size={16} />
                  {x.t} <span className="text-navy-900">✕</span>
                </span>
              ))}
            </div>
          </div>

          {/* ── 준비물(먼저) → 상비예비군(옆) ── */}
          {/* ── 준비물(먼저) → 상비예비군(옆) ── */}
          <div className="mt-6 grid gap-3 lg:mt-8 lg:grid-cols-2 lg:gap-5">
            <PrepCard onTraining={onTraining} />
            <BenefitCard long={long} maxReward={maxReward} onStart={onStart} onSimulator={onSimulator} />
          </div>

          {/* ── 챗봇 바로가기 ── */}
          <button
            onClick={onQA}
            className="animate-fade-up group mt-3 flex w-full items-center gap-3 rounded-2xl bg-sand-500 px-4 py-4 text-left text-navy-950 transition [animation-delay:260ms] hover:bg-sand-300 lg:mt-3 lg:gap-4 lg:px-6 lg:py-3.5"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-navy-900 text-sand-300 lg:size-12">
              <Icon name="MessageCircle" size={22} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[16px] font-extrabold lg:text-[18px]">훈령 AI에게 바로 물어보기</span>
              <span className="block truncate text-[12.5px] font-medium text-navy-900/70 lg:text-[14px]">
                “훈련 연기 되나요?” “교통비 얼마예요?” 편하게 물어보세요
              </span>
            </span>
            <Icon name="ArrowRight" size={20} className="shrink-0 transition group-hover:translate-x-1" />
          </button>
        </Container>
      </section>

      {/* ══ 3단계 ══ */}
      <section className="py-10 lg:py-16">
        <Container>
          <p className="eyebrow">How it works</p>
          <h2 className="mt-1 text-[20px] font-extrabold tracking-tight lg:text-[28px]">나라를 지킨 경력, 이렇게 보답받아요</h2>
          <p className="mt-1 text-[13.5px] text-navy-500 lg:text-[15px]">정해진 기간 부대와 함께하면, 그 시간을 보상과 혜택으로 돌려드려요.</p>
          <ol className="mt-5 grid gap-2 lg:mt-8 lg:grid-cols-3 lg:gap-0 lg:border lg:border-navy-900/10 lg:bg-white">
            {[
              { icon: 'BadgeCheck', t: '모집 공고 보고 지원', d: '부대별 공고와 선발 절차를 거쳐요' },
              { icon: 'CalendarDays', t: '정해진 기간 부대에서 활동', d: '현역과 함께 훈련·임무를 수행해요' },
              { icon: 'Wallet', t: '보상과 혜택으로 보답', d: '훈련보상비와 PX 이용 등 부가 혜택' },
            ].map((s, i) => (
              <li
                key={s.t}
                className="flex items-center gap-4 border border-navy-900/10 bg-white p-4 lg:flex-col lg:items-start lg:border-0 lg:border-r lg:p-7 lg:last:border-r-0"
              >
                <span className="text-[28px] font-extrabold leading-none text-sand-500 tabular-nums lg:text-[40px]">0{i + 1}</span>
                <div className="flex-1">
                  <p className="flex items-center gap-1.5 text-[15px] font-bold lg:text-[17px]">
                    <Icon name={s.icon} size={17} className="text-brand-400" /> {s.t}
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-navy-500 lg:text-[14px]">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <Container className="pb-8">
        <p className="text-[11px] leading-relaxed text-navy-300">
          표시되는 금액·조건은 {rewards.meta.label}(1일 {number(long.dailyRate)}원 가정)이며 실제 제도와 다를 수 있습니다. 실제 지원 자격을
          판정하거나 선발을 보장하지 않습니다.
        </p>
      </Container>

      {/* ── 모바일 하단 고정 CTA ── */}
      <div className="sticky bottom-0 z-30 bg-gradient-to-t from-surface via-surface to-transparent px-4 pb-[max(14px,env(safe-area-inset-bottom))] pt-5 lg:hidden">
        <PrimaryButton shine onClick={onStart}>
          30초 만에 나도 해당될까 확인 <Icon name="ArrowRight" size={20} />
        </PrimaryButton>
      </div>
    </div>
  )
}

// 히어로 카드 공통: 다크 배경에 녹아드는 반투명 올리브 톤 (흰 박스 대신)
const CARD = 'animate-fade-up flex flex-col rounded-2xl bg-white/[0.06] p-5 ring-1 ring-sand-500/25 backdrop-blur-sm lg:px-6 lg:py-5'

function PrepCard({ onTraining }) {
  const must = checklist.filter((c) => c.group === '필수')
  const rest = checklist.length - must.length
  return (
    <div className={`${CARD} [animation-delay:160ms]`}>
      <div className="flex items-center gap-2">
        <span className="grid size-8 place-items-center rounded-lg bg-brand-400 text-sand-200">
          <Icon name="Backpack" size={17} />
        </span>
        <span className="text-[12px] font-bold tracking-wider text-sand-300">STEP 1 · 훈련 준비</span>
      </div>
      <p className="mt-3 text-[19px] font-extrabold leading-snug lg:mt-2.5 lg:text-[22px]">훈련 전날, 이것만은 꼭 챙기세요</p>
      <ul className="mt-4 space-y-2 lg:mt-4 lg:space-y-2.5">
        {must.map((c) => (
          <li key={c.id} className="flex items-center gap-3 rounded-xl bg-white/[0.07] px-2.5 py-2 lg:px-3.5 lg:py-3">
            <ItemArt id={c.id} size={40} className="shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block text-[14.5px] font-bold leading-snug">{c.label}</span>
              <span className="mt-0.5 block text-[12px] leading-snug text-sand-100/80">{c.desc}</span>
            </span>
          </li>
        ))}
      </ul>
      <button
        onClick={onTraining}
        className="group mt-auto flex items-center justify-between gap-2 pt-4 text-[13.5px] font-semibold text-sand-200 lg:flex-col lg:items-start lg:gap-1 lg:pt-4"
      >
        <span>그 외 {rest}가지 · 연차별 훈련 안내까지</span>
        <span className="flex items-center gap-1">
          전체 보기 <Icon name="ArrowRight" size={15} className="transition group-hover:translate-x-1" />
        </span>
      </button>
    </div>
  )
}

function BenefitCard({ long, maxReward, onStart, onSimulator }) {
  return (
    <div className={`${CARD} relative overflow-hidden bg-gradient-to-br from-brand-400/45 to-brand-500/20 [animation-delay:210ms]`}>
      <div className="flex items-center gap-2">
        <span className="grid size-8 place-items-center rounded-lg bg-sand-500 text-navy-950">
          <Icon name="Wallet" size={17} />
        </span>
        <span className="text-[12px] font-bold tracking-wider text-sand-300">STEP 2 · 상비예비군</span>
      </div>
      <p className="mt-3 text-[19px] font-extrabold leading-snug lg:mt-2.5 lg:text-[22px]">
        내 군 경력이 <span className="text-sand-300">전역 후에도 혜택으로</span>
      </p>
      <p className="mt-4 text-[12px] text-white/60 lg:mt-2.5">장기 상비예비군 · 연간 최대 (시연 기준)</p>
      <p className="text-[36px] font-extrabold leading-tight tracking-tight text-sand-200 tabular-nums lg:text-[42px] lg:leading-tight">
        {manwon(Math.round(maxReward / 10000) * 10000)}
      </p>
      <div className="mt-3 grid grid-cols-2 border-t border-white/10 pt-3 text-[13px] lg:mt-3 lg:grid-cols-1 lg:gap-2.5 lg:pt-3">
        <p className="text-white/80">
          <span className="block text-[11px] text-white/50">활동 보상</span>하루 {manwon(long.dailyRate)} × 최대 {long.maxDays}일
        </p>
        <p className="border-l border-white/10 pl-3 text-white/80 lg:border-l-0 lg:pl-0">
          <span className="block text-[11px] text-white/50">부가 혜택</span>활동 기간 군 마트(PX) 이용
        </p>
      </div>
      <div className="mt-auto grid grid-cols-2 gap-2 pt-5 lg:grid-cols-1 lg:pt-5">
        <button
          onClick={onStart}
          className="btn-shine rounded-xl bg-white px-3 py-3 text-[14px] font-extrabold text-brand-500 transition hover:bg-sand-50"
        >
          <span className="lg:hidden">30초 확인</span>
          <span className="hidden lg:inline">나도 해당될까? 30초 확인</span>
        </button>
        <button
          onClick={onSimulator}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-white/25 px-3 py-3 text-[14px] font-bold text-white transition hover:bg-white/10"
        >
          <Icon name="Calculator" size={15} /> 보상 계산
        </button>
      </div>
    </div>
  )
}

