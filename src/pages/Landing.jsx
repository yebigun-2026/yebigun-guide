import { useState } from 'react'
import Icon from '../components/Icon.jsx'
import DroneBanner from '../components/DroneBanner.jsx'
import { Container, PrimaryButton } from '../components/Layout.jsx'
import useCountUp from '../components/useCountUp.js'
import { ItemArt } from '../components/Illustrations.jsx'
import { faqs } from '../data/content.js'
import { checklist } from '../data/training.js'
import { programs } from '../lib/recommend.js'
import { manwon, number } from '../lib/format.js'
import rewards from '../data/rewards.json'

// 메인 장점: 로그인·개인정보 부담 없음 (고대비 샌드 카드로 시인성 확보)
const PROMISES = [
  { t: '로그인', d: '회원가입·본인인증 없이 바로 써요', icon: 'Lock' },
  { t: '개인정보', d: '이름·연락처·주민번호를 묻지 않아요', icon: 'ShieldCheck' },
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
        <Container className="pb-8 pt-5 lg:pb-14 lg:pt-12">
          {/* 헤드라인 + 핵심 약속(로그인 없음 · 개인정보 0) */}
          <div className="lg:grid lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-12">
            <div>
              <p className="eyebrow !text-sand-300 lg:mt-2">Reserve Forces Guide</p>
              <h1 className="animate-fade-up mt-2 text-[28px] font-extrabold leading-[1.28] tracking-tight text-white [animation-delay:80ms] lg:text-[44px]">
                예비군, 챙길 건 챙기고
                <br />
                <span className="text-sand-300">받을 건 받자</span>
              </h1>
              <p className="animate-fade-up mt-3 text-[15px] leading-relaxed text-white/90 [animation-delay:120ms] lg:text-[17px]">
                훈련 준비물부터 상비예비군 혜택, 훈령 궁금증까지 한곳에서 알려드려요.
              </p>
            </div>

            <div className="animate-fade-up mt-6 [animation-delay:140ms] lg:mt-0">
              <div className="grid grid-cols-2 gap-2.5 lg:gap-3">
                {PROMISES.map((x) => (
                  <div
                    key={x.t}
                    className="relative overflow-hidden rounded-2xl border border-sand-500/45 bg-white/[0.08] p-3.5 text-white shadow-[0_8px_24px_rgba(0,0,0,.22)] ring-1 ring-sand-300/30 backdrop-blur-sm lg:p-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="grid size-9 place-items-center rounded-xl bg-sand-500 text-navy-950 lg:size-10">
                        <Icon name={x.icon} size={18} />
                      </span>
                      <span className="rounded-md bg-sand-500 px-2 py-1 text-[13px] font-black tracking-tight text-navy-950 lg:text-[15px]">
                        {x.t} <span className="text-navy-900">✕</span>
                      </span>
                    </div>
                    <p className="mt-3 text-[13.5px] font-extrabold leading-snug text-sand-100 lg:text-[15px]">{x.d}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-[13px] font-bold text-sand-100 ring-1 ring-sand-500/40 lg:justify-start">
                <Icon name="Zap" size={14} className="text-sand-300" />
                열자마자 바로 · 질문은 단 3개, 30초
              </p>
            </div>
          </div>

          {/* ── 준비물(먼저) → 상비예비군(옆) ── */}
          <div className="mt-7 grid gap-3 lg:mt-10 lg:grid-cols-2 lg:gap-5">
            <PrepCard onTraining={onTraining} />
            <BenefitCard long={long} maxReward={maxReward} onStart={onStart} onSimulator={onSimulator} />
          </div>

          {/* ── 챗봇 바로가기 ── */}
          <button
            onClick={onQA}
            className="animate-fade-up group mt-3 flex w-full items-center gap-3 rounded-2xl bg-sand-500 px-4 py-4 text-left text-navy-950 transition [animation-delay:260ms] hover:bg-sand-300 lg:mt-5 lg:gap-4 lg:px-6 lg:py-5"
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
          <h2 className="mt-1 text-[20px] font-extrabold tracking-tight lg:text-[28px]">내 군 경력이 수입이 되는 3단계</h2>
          <p className="mt-1 text-[13.5px] text-navy-500 lg:text-[15px]">정해진 기간 부대에서 활동하고, 활동한 만큼 보상받아요.</p>
          <ol className="mt-5 grid gap-2 lg:mt-8 lg:grid-cols-3 lg:gap-0 lg:border lg:border-navy-900/10 lg:bg-white">
            {[
              { icon: 'BadgeCheck', t: '모집 공고 보고 지원', d: '부대별 공고와 선발 절차를 거쳐요' },
              { icon: 'CalendarDays', t: '정해진 기간 부대로 출근', d: '현역과 함께 훈련·임무를 수행해요' },
              { icon: 'Wallet', t: '활동한 일수만큼 보상', d: '훈련보상비와 PX 등 부가 혜택' },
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

      {/* ══ 서비스 바로가기 ══ */}
      <section className="border-y border-navy-900/10 bg-white py-10 lg:py-14">
        <Container>
          <p className="eyebrow">Services</p>
          <h2 className="mt-1 text-[20px] font-extrabold tracking-tight lg:text-[28px]">필요한 것부터 바로 확인하세요</h2>
          <div className="mt-5 grid grid-cols-2 gap-2 lg:mt-8 lg:grid-cols-4 lg:gap-4">
            {[
              { icon: 'Gift', t: '내 혜택 찾기', d: '3문항으로 맞춤 혜택', on: onStart },
              { icon: 'Calculator', t: '보상 계산기', d: '일수별 예상 보상', on: onSimulator },
              { icon: 'Backpack', t: '훈련 가이드', d: '연차별 훈련 · 준비물', on: onTraining },
              { icon: 'MessageCircle', t: '훈령 AI 상담', d: '훈령 근거로 답변', on: onQA },
            ].map((x) => (
              <button
                key={x.t}
                onClick={x.on}
                className="group flex flex-col border border-navy-900/10 bg-surface p-4 text-left transition hover:border-brand-500 hover:bg-brand-50 lg:p-6"
              >
                <span className="grid size-10 place-items-center bg-brand-500 text-sand-200 lg:size-12">
                  <Icon name={x.icon} size={20} />
                </span>
                <span className="mt-3 text-[15px] font-bold lg:text-[17px]">{x.t}</span>
                <span className="text-[12px] text-navy-500 lg:text-[13.5px]">{x.d}</span>
                <Icon name="ArrowRight" size={16} className="mt-3 text-sand-600 transition group-hover:translate-x-1" />
              </button>
            ))}
          </div>
        </Container>
      </section>

      {/* ══ FAQ ══ */}
      <section className="py-10 lg:py-16">
        <Container className="lg:grid lg:grid-cols-[1fr_1.6fr] lg:gap-14">
          <div>
            <p className="eyebrow">FAQ</p>
            <h2 className="mt-1 text-[20px] font-extrabold tracking-tight lg:text-[28px]">자주 묻는 질문</h2>
            <p className="mt-1 hidden text-[15px] text-navy-500 lg:block">더 궁금한 내용은 훈령 AI에게 물어보세요.</p>
          </div>
          <div className="mt-4 lg:mt-0">
            <div className="border-t border-navy-900/15">
              {faqs.map((f) => (
                <Faq key={f.q} {...f} />
              ))}
            </div>
            <button
              onClick={onQA}
              className="mt-4 flex w-full items-center gap-3 bg-navy-900 px-4 py-3.5 text-left text-white transition hover:bg-brand-500"
            >
              <Icon name="MessageCircle" size={18} className="text-sand-300" />
              <span className="flex-1 text-[14px] font-semibold">더 궁금한 건 훈령 AI에게 물어보세요</span>
              <Icon name="ArrowRight" size={16} className="text-white/60" />
            </button>
          </div>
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
          30초 만에 내 혜택 알아보기 <Icon name="ArrowRight" size={20} />
        </PrimaryButton>
      </div>
    </div>
  )
}

function Faq({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border-b border-navy-900/15">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 py-4 text-left text-[14.5px] font-semibold lg:text-[16px]"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2">
          <span className="text-sand-600">Q.</span> {q}
        </span>
        <Icon name="ChevronDown" size={18} className={`shrink-0 text-navy-300 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      <div className={`grid transition-all duration-300 ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <p className="overflow-hidden pl-6 text-[13.5px] leading-relaxed text-navy-500 lg:text-[14.5px]">
          <span className="block pb-4">{a}</span>
        </p>
      </div>
    </div>
  )
}

// 히어로 카드 공통: 다크 배경에 녹아드는 반투명 올리브 톤 (흰 박스 대신)
const CARD = 'animate-fade-up flex flex-col rounded-2xl bg-white/[0.06] p-5 ring-1 ring-sand-500/25 backdrop-blur-sm lg:p-7'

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
      <p className="mt-3 text-[19px] font-extrabold leading-snug lg:text-[22px]">훈련 전날, 이것만은 꼭 챙기세요</p>
      <ul className="mt-4 space-y-2">
        {must.map((c) => (
          <li key={c.id} className="flex items-center gap-3 rounded-xl bg-white/[0.07] px-2.5 py-2">
            <ItemArt id={c.id} size={44} className="shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block text-[14.5px] font-bold leading-snug">{c.label}</span>
              <span className="mt-0.5 block text-[12px] leading-snug text-sand-100/80">{c.desc}</span>
            </span>
          </li>
        ))}
      </ul>
      <button
        onClick={onTraining}
        className="group mt-auto flex items-center justify-between gap-2 pt-4 text-[13.5px] font-semibold text-sand-200"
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
      <p className="mt-3 text-[19px] font-extrabold leading-snug lg:text-[22px]">
        내 군 경력이 <span className="text-sand-300">전역 후에도 혜택으로</span>
      </p>
      <p className="mt-4 text-[12px] text-white/60">장기 상비예비군 · 연간 최대 (시연 기준)</p>
      <p className="text-[36px] font-extrabold leading-tight tracking-tight text-sand-200 tabular-nums lg:text-[46px]">
        {manwon(Math.round(maxReward / 10000) * 10000)}
      </p>
      <div className="mt-3 grid grid-cols-2 border-t border-white/10 pt-3 text-[13px]">
        <p className="text-white/80">
          <span className="block text-[11px] text-white/50">활동 보상</span>하루 {manwon(long.dailyRate)} × 최대 {long.maxDays}일
        </p>
        <p className="border-l border-white/10 pl-3 text-white/80">
          <span className="block text-[11px] text-white/50">부가 혜택</span>활동 기간 군 마트(PX) 이용
        </p>
      </div>
      <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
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
