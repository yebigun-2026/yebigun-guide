// 직접 그린 SVG 일러스트 (외부 이미지·인터넷 없이 동작, 국방 팔레트)
// 준비물 체크리스트(ItemArt)와 보상 계산기(ProgramArt·DaysGrid·CoinsArt)에서 사용
const C = {
  olive: '#344536',
  green: '#4D6247',
  camo1: '#6b7a4f',
  camo2: '#8a8f5c',
  sand: '#B39A68',
  sandL: '#e1d1ac',
  sandXL: '#f3ead6',
  off: '#F6F7F3',
  dark: '#1F2922',
  white: '#ffffff',
}

function Frame({ children, size = 56, className = '' }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" fill={C.sandXL} />
      {children}
    </svg>
  )
}

// ── 준비물 일러스트 ──
const ITEMS = {
  // 신분증
  id: (
    <>
      <rect x="10" y="17" width="44" height="30" rx="4" fill={C.white} stroke={C.olive} strokeWidth="2" />
      <rect x="10" y="17" width="44" height="7" rx="3" fill={C.olive} />
      <rect x="15" y="28" width="12" height="14" rx="2" fill={C.sandL} />
      <circle cx="21" cy="33" r="3" fill={C.green} />
      <path d="M16 41c1.5-3.5 8.5-3.5 10 0" fill={C.green} />
      <rect x="31" y="29" width="18" height="2.6" rx="1.3" fill={C.green} opacity=".7" />
      <rect x="31" y="34" width="14" height="2.6" rx="1.3" fill={C.green} opacity=".45" />
      <rect x="31" y="39" width="10" height="2.6" rx="1.3" fill={C.sand} />
    </>
  ),
  // 전투복
  uniform: (
    <>
      <path d="M22 13 13 18l-4 14 7 3 3-8v24h26V27l3 8 7-3-4-14-9-5-5 4h-6z" fill={C.camo1} stroke={C.olive} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M22 22c3 1 5 4 4 7s-5 2-6 0M38 30c3-1 6 1 5 4s-4 3-6 1M24 40c2-2 6-1 6 2s-4 4-6 2M40 44c2 0 3 2 2 3" fill={C.camo2} />
      <path d="M26 13l6 6 6-6" fill="none" stroke={C.dark} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M32 19v32" stroke={C.dark} strokeWidth="1.3" opacity=".6" />
      <rect x="22" y="25" width="7" height="6" rx="1" fill="none" stroke={C.dark} strokeWidth="1.2" opacity=".7" />
      <rect x="35" y="25" width="7" height="6" rx="1" fill="none" stroke={C.dark} strokeWidth="1.2" opacity=".7" />
      <rect x="35" y="22" width="8" height="2.2" rx=".8" fill={C.sandL} />
    </>
  ),
  // 전투화 · 고무링
  boots: (
    <>
      <path d="M14 12h14l1 22c5 1 12 3 15 7 2 3 1 6-2 6H13c-2 0-3-1-3-3z" fill={C.dark} />
      <path d="M10 44h35v4H11c-1 0-1-1-1-2z" fill={C.olive} />
      <path d="M19 18h7M19 23h7M19 28h7" stroke={C.sandL} strokeWidth="1.6" strokeLinecap="round" />
      <rect x="14" y="11" width="14" height="3" rx="1" fill={C.olive} />
      <circle cx="50" cy="20" r="7" fill="none" stroke={C.sand} strokeWidth="3.2" />
      <circle cx="50" cy="20" r="7" fill="none" stroke={C.dark} strokeWidth=".8" strokeDasharray="2 2" opacity=".5" />
    </>
  ),
  // 전투모 · 요대
  cap: (
    <>
      <path d="M16 30c0-9 7-15 16-15s16 6 16 15z" fill={C.camo1} stroke={C.olive} strokeWidth="1.8" />
      <path d="M22 22c3-2 6-1 6 2s-4 3-6 1M36 19c2 0 4 2 3 4M40 26c2 0 3 2 1 3" fill={C.camo2} />
      <path d="M12 30h40c0 3-3 4-6 4H12z" fill={C.olive} />
      <rect x="8" y="42" width="48" height="7" rx="2" fill={C.green} />
      <rect x="27" y="40" width="11" height="11" rx="2" fill="none" stroke={C.sand} strokeWidth="2.4" />
      <path d="M32 42v7" stroke={C.sand} strokeWidth="2" />
    </>
  ),
  // 보조배터리
  battery: (
    <>
      <rect x="18" y="12" width="26" height="40" rx="6" fill={C.olive} />
      <rect x="22" y="16" width="18" height="6" rx="2" fill={C.green} />
      <circle cx="25" cy="19" r="1.2" fill={C.sandL} />
      <circle cx="29" cy="19" r="1.2" fill={C.sandL} />
      <circle cx="33" cy="19" r="1.2" fill={C.sandL} opacity=".4" />
      <path d="M33 27l-7 11h6l-2 9 8-12h-6l3-8z" fill={C.sand} />
      <path d="M44 44c6 0 8 3 8 8" fill="none" stroke={C.dark} strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  // 상비약
  medicine: (
    <>
      <rect x="14" y="20" width="22" height="30" rx="4" fill={C.white} stroke={C.olive} strokeWidth="2" />
      <rect x="12" y="13" width="26" height="8" rx="2.5" fill={C.olive} />
      <rect x="18" y="29" width="14" height="12" rx="2" fill={C.sandL} />
      <path d="M25 31v8M21 35h8" stroke={C.green} strokeWidth="2.4" strokeLinecap="round" />
      <g transform="rotate(-35 46 40)">
        <rect x="38" y="35" width="18" height="9" rx="4.5" fill={C.white} stroke={C.olive} strokeWidth="1.6" />
        <path d="M47 35h4.5a4.5 4.5 0 0 1 0 9H47z" fill={C.sand} />
      </g>
    </>
  ),
  // 세면도구 · 수건
  wash: (
    <>
      <rect x="10" y="30" width="30" height="20" rx="3" fill={C.green} />
      <path d="M10 37h30" stroke={C.sandL} strokeWidth="2" />
      <path d="M10 43h30" stroke={C.sandL} strokeWidth="1.2" opacity=".6" />
      <g transform="rotate(30 46 26)">
        <rect x="43" y="10" width="5" height="32" rx="2.5" fill={C.sand} />
        <rect x="42" y="8" width="7" height="9" rx="1.5" fill={C.white} stroke={C.olive} strokeWidth="1.2" />
        <path d="M44 10v5M46 10v5M48 10v5" stroke={C.green} strokeWidth="1" />
      </g>
      <circle cx="22" cy="20" r="5" fill={C.white} stroke={C.olive} strokeWidth="1.4" />
      <circle cx="31" cy="15" r="3" fill={C.white} stroke={C.olive} strokeWidth="1.2" />
    </>
  ),
  // 속옷 · 양말
  clothes: (
    <>
      <path d="M14 12h10v24c0 3 2 5 5 5h3c3 0 4 3 3 5s-3 3-5 3H21c-5 0-7-3-7-7z" fill={C.olive} />
      <path d="M14 12h10v5H14z" fill={C.sand} />
      <path d="M32 18h10v22c0 3 2 4 5 4h2c3 0 4 3 3 5s-3 3-5 3h-8c-5 0-7-3-7-7z" fill={C.green} />
      <path d="M32 18h10v5H32z" fill={C.sandL} />
    </>
  ),
}

export function ItemArt({ id, size = 56, className = '' }) {
  const art = ITEMS[id]
  if (!art) return null
  return (
    <Frame size={size} className={className}>
      {art}
    </Frame>
  )
}

// ── 보상 계산기: 활동 형태 일러스트 (단기 = 달력에 며칠, 장기 = 몇 달 연속) ──
export function ProgramArt({ id, active = false, size = 64 }) {
  const accent = active ? C.sand : C.green
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <rect width="64" height="64" rx="14" fill={active ? 'rgba(255,255,255,.12)' : C.sandXL} />
      <rect x="10" y="14" width="44" height="38" rx="4" fill={C.white} stroke={active ? C.sandL : C.olive} strokeWidth="2" />
      <rect x="10" y="14" width="44" height="9" rx="3" fill={active ? C.sand : C.olive} />
      <path d="M20 10v8M44 10v8" stroke={active ? C.sandL : C.dark} strokeWidth="3" strokeLinecap="round" />
      {Array.from({ length: 20 }, (_, i) => {
        const x = 14 + (i % 5) * 8
        const y = 27 + Math.floor(i / 5) * 6
        const on = id === 'long' ? i < 17 : [6, 7, 13].includes(i)
        return <rect key={i} x={x} y={y} width="6" height="4" rx="1" fill={on ? accent : '#e6e8e0'} />
      })}
    </svg>
  )
}

// ── 보상 계산기: 참여 일수 시각화 (한 칸 = 1일) ──
export function DaysGrid({ days, max }) {
  const cols = 30
  return (
    <div className="mt-4" aria-label={`${max}일 중 ${days}일 참여`}>
      <div className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {Array.from({ length: max }, (_, i) => (
          <span
            key={i}
            className={`aspect-square rounded-[2px] transition-colors duration-200 ${i < days ? 'bg-brand-500' : 'bg-brand-100'}`}
            style={i < days && (i + 1) % 30 === 0 ? { background: '#B39A68' } : undefined}
          />
        ))}
      </div>
      <div className="mt-1.5 flex items-center justify-between text-[11.5px] font-semibold text-navy-500">
        <span className="flex items-center gap-1">
          <span className="inline-block size-2.5 rounded-[2px] bg-brand-500" /> 한 칸 = 1일
          {max > 60 && (
            <>
              <span className="ml-2 inline-block size-2.5 rounded-[2px]" style={{ background: '#B39A68' }} /> 30일마다
            </>
          )}
        </span>
        <span>
          {days} / {max}일
        </span>
      </div>
    </div>
  )
}

// ── 보상 계산기: 금액 옆 동전·지갑 그림 ──
export function CoinsArt({ size = 56 }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <rect x="6" y="22" width="40" height="28" rx="5" fill={C.olive} />
      <rect x="6" y="22" width="40" height="8" rx="3" fill={C.green} />
      <rect x="32" y="32" width="14" height="10" rx="3" fill={C.sand} />
      <circle cx="38" cy="37" r="2" fill={C.olive} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <ellipse cx="50" cy={50 - i * 6} rx="9" ry="3.6" fill={C.sand} stroke={C.olive} strokeWidth="1.2" />
        </g>
      ))}
      <ellipse cx="50" cy="38" rx="9" ry="3.6" fill={C.sandL} stroke={C.olive} strokeWidth="1.2" />
      <text x="50" y="40" textAnchor="middle" fontSize="5" fontWeight="800" fill={C.olive}>₩</text>
    </svg>
  )
}
