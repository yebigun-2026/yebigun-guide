import { useEffect, useState } from 'react'
import Icon from './Icon.jsx'
import { OFFICIAL_URL, relatedSites, SERVICE_NAME } from '../data/content.js'
import { navigate } from '../lib/router.js'
import SiteSearch from './SiteSearch.jsx'

// 상단 메뉴 (PC: 가로 메뉴 / 모바일: 펼침 메뉴)
const NAV = [
  { to: '/quiz/1', match: ['/quiz', '/analyzing', '/result'], label: '상비예비군 진단', icon: 'Gift' },
  { to: '/simulator?p=long', match: ['/simulator'], label: '보상 계산기', icon: 'Calculator' },
  { to: '/training', match: ['/training'], label: '훈련 가이드', icon: 'Backpack' },
  { to: '/qa', match: ['/qa'], label: '훈령 AI 상담', icon: 'MessageCircle' },
]

// 사이트 전체 틀: 시연 안내 띠 → 헤더(국방 다크그린 + 샌드 골드 띠) → 본문 → 푸터
export function AppFrame({ children, path = '/' }) {
  const [open, setOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  // Ctrl+K (Mac: ⌘K) 로 어디서나 검색 열기
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  const go = (to) => {
    setOpen(false)
    navigate(to)
  }
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <DemoStrip />
      <header className="bg-topo rule-sand sticky top-0 z-40 text-white">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 lg:h-16 lg:px-8">
          <Logo onClick={() => go('/')} />
          <nav className="hidden items-center gap-1 lg:flex" aria-label="주 메뉴">
            {NAV.map((n) => {
              const active = n.match.some((m) => path.startsWith(m))
              return (
                <button
                  key={n.to}
                  onClick={() => go(n.to)}
                  className={`relative px-3.5 py-2 text-[14px] font-semibold transition ${
                    active ? 'text-sand-200' : 'text-white/75 hover:text-white'
                  }`}
                >
                  {n.label}
                  {active && <span className="absolute inset-x-3 -bottom-[13px] h-[3px] bg-sand-300" />}
                </button>
              )
            })}
            <button
              onClick={() => setSearchOpen(true)}
              className="ml-2 grid size-9 place-items-center text-white/75 transition hover:text-white"
              aria-label="검색 (Ctrl+K)"
              title="검색 (Ctrl+K)"
            >
              <Icon name="Search" size={19} />
            </button>
            <a
              href={OFFICIAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-2 flex items-center gap-1.5 border border-sand-500/60 px-3 py-1.5 text-[13px] font-semibold text-sand-200 transition hover:bg-sand-500/15"
            >
              공식 예비군 홈페이지 <Icon name="ExternalLink" size={13} />
            </a>
          </nav>
          <div className="flex items-center lg:hidden">
            <button onClick={() => setSearchOpen(true)} className="grid size-10 place-items-center text-white/85" aria-label="검색">
              <Icon name="Search" size={21} />
            </button>
            <button
              onClick={() => setOpen((v) => !v)}
              className="grid size-10 place-items-center text-white/85"
              aria-label="메뉴"
              aria-expanded={open}
            >
              <Icon name={open ? 'X' : 'Menu'} size={22} />
            </button>
          </div>
        </div>
        {open && (
          <nav className="animate-fade-up border-t border-white/10 bg-navy-900 px-4 pb-4 pt-2 lg:hidden" aria-label="모바일 메뉴">
            {NAV.map((n) => (
              <button
                key={n.to}
                onClick={() => go(n.to)}
                className="flex w-full items-center gap-3 border-b border-white/10 py-3 text-left text-[15px] font-semibold text-white/90"
              >
                <Icon name={n.icon} size={18} className="text-sand-300" /> {n.label}
              </button>
            ))}
            <button
              onClick={() => go('/suggest')}
              className="flex w-full items-center gap-3 border-b border-white/10 py-3 text-left text-[15px] font-semibold text-white/90"
            >
              <Icon name="PenLine" size={18} className="text-sand-300" /> 개선 건의
            </button>
            <a href={OFFICIAL_URL} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center gap-1.5 text-[13px] font-semibold text-sand-200">
              공식 예비군 홈페이지 <Icon name="ExternalLink" size={13} />
            </a>
          </nav>
        )}
      </header>

      <SiteSearch open={searchOpen} onClose={() => setSearchOpen(false)} />

      <div id="scroller" className="flex flex-1 flex-col">
        {children}
      </div>

      <footer className="bg-navy-900 text-white/60">
        {/* ── 관련 사이트 ── */}
        <div className="border-b border-white/10 bg-navy-950/60">
          <div className="mx-auto grid w-full max-w-6xl gap-5 px-4 py-7 lg:grid-cols-[200px_1fr] lg:gap-10 lg:px-8 lg:py-9">
            <div>
              <p className="text-[10.5px] font-bold tracking-[0.2em] text-sand-300">RELATED SITES</p>
              <p className="mt-1 text-[18px] font-extrabold text-white lg:text-[20px]">관련 사이트</p>
              <button
                onClick={() => go('/suggest')}
                className="mt-3 inline-flex items-center gap-1.5 border border-sand-500/50 px-3 py-1.5 text-[12.5px] font-semibold text-sand-200 transition hover:bg-sand-500/15"
              >
                <Icon name="PenLine" size={13} /> 개선 건의하기
              </button>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
              {relatedSites.map((g) => (
                <div key={g.group} className="border-l border-white/10 pl-4">
                  <p className="text-[12px] font-bold text-white/85">{g.group}</p>
                  <ul className="mt-2 space-y-1.5">
                    {g.links.map((l) => (
                      <li key={l.url}>
                        <a
                          href={l.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[13px] text-white/65 transition hover:text-sand-200"
                        >
                          - {l.name} <Icon name="ExternalLink" size={11} className="opacity-70" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-7 text-[12px] leading-relaxed lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-center gap-2.5">
            <Emblem className="size-8" />
            <div>
              <p className="font-bold text-white/85">{SERVICE_NAME}</p>
              <p>2026 예비전력분야 혁신 아이디어 공모전 · 혁신 서비스 개발 분야 출품작</p>
            </div>
          </div>
          <p className="lg:max-w-md lg:text-right">
            시연용 프로토타입이며 국방부 공식 서비스가 아닙니다. 금액·조건은 시연용 예시로 실제와 다를 수 있고, 개인정보를 수집하지 않습니다.
          </p>
        </div>
      </footer>
    </div>
  )
}

// 페이지 본문 폭 (PC에서 가운데 정렬)
export function Container({ children, className = '', size = 'xl' }) {
  const w = { md: 'max-w-3xl', lg: 'max-w-5xl', xl: 'max-w-6xl' }[size]
  return <div className={`mx-auto w-full ${w} px-4 lg:px-8 ${className}`}>{children}</div>
}

export function DemoStrip() {
  return (
    <div className="flex items-center justify-center gap-1.5 bg-sand-500 px-4 py-1 text-[11px] font-semibold text-navy-950">
      <Icon name="Info" size={12} />
      공모전 시연용 프로토타입 · 국방부 공식 서비스가 아닙니다
    </div>
  )
}

// 로고: 지형도(등고선) 위의 나침반 = '길잡이'
export function Emblem({ className = '' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#344536" stroke="#B39A68" strokeWidth="1.6" />
      <g fill="none" stroke="#B39A68" strokeOpacity=".35" strokeWidth="1">
        <path d="M5 25c5-4 9-4 14-1s10 3 16-2" />
        <path d="M6 30c5-3 10-3 14 0s9 2 13-1" />
        <path d="M7 13c4 2 8 2 11-1s8-4 14-1" />
      </g>
      <g transform="rotate(32 20 20)">
        <path d="M20 5.5 24 20h-8z" fill="#E1D1AC" />
        <path d="M20 5.5 20 20h-4z" fill="#B39A68" />
        <path d="M20 34.5 16 20h8z" fill="#F6F7F3" fillOpacity=".55" />
      </g>
      <circle cx="20" cy="20" r="2.2" fill="#1F2922" stroke="#E1D1AC" strokeWidth="1.2" />
    </svg>
  )
}

export function Logo({ onClick }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2.5" aria-label="처음으로">
      <Emblem className="size-9" />
      <span className="text-left leading-tight">
        <span className="block text-[16px] font-extrabold tracking-tight text-white">{SERVICE_NAME}</span>
        <span className="block text-[9.5px] font-semibold tracking-[0.2em] text-sand-300/90">RESERVE FORCES GUIDE</span>
      </span>
    </button>
  )
}

// 페이지 상단: 모바일은 '뒤로 + 제목' 막대, PC는 경로 표시 줄
export function TopBar({ onBack, title, right }) {
  return (
    <>
      <div className="sticky top-14 z-30 flex h-12 items-center justify-between border-b border-navy-900/10 bg-surface/95 px-2 backdrop-blur lg:hidden">
        <button onClick={onBack} className="grid size-10 place-items-center text-navy-700" aria-label="뒤로 가기">
          <Icon name="ChevronLeft" size={24} />
        </button>
        <span className="text-[15px] font-bold text-navy-900">{title}</span>
        <div className="flex min-w-10 justify-end">{right}</div>
      </div>
      <div className="hidden border-b border-navy-900/10 lg:block">
        <div className="mx-auto flex h-12 w-full max-w-6xl items-center justify-between px-8">
          <div className="flex items-center gap-2 text-[13px] text-navy-500">
            <button onClick={onBack} className="flex items-center gap-1 font-semibold text-navy-700 hover:text-brand-500">
              <Icon name="ChevronLeft" size={16} /> 뒤로
            </button>
            <span className="text-navy-300">/</span>
            <button onClick={() => navigate('/')} className="hover:text-navy-900">홈</button>
            <span className="text-navy-300">/</span>
            <span className="font-semibold text-navy-900">{title}</span>
          </div>
          <div>{right}</div>
        </div>
      </div>
    </>
  )
}

export function PrimaryButton({ children, onClick, shine = false, className = '', ...rest }) {
  return (
    <button
      onClick={onClick}
      className={`${shine ? 'btn-shine ' : ''}flex w-full items-center justify-center gap-2 rounded-lg bg-brand-500 px-5 py-4 text-[16px] font-bold text-white shadow-[0_6px_0_-2px_#b39a68] transition hover:bg-brand-600 active:translate-y-px ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

export function SecondaryButton({ children, onClick, className = '', ...rest }) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center justify-center gap-2 rounded-lg border border-brand-500/25 bg-white px-5 py-3.5 text-[15px] font-bold text-brand-500 transition hover:bg-brand-50 ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}
