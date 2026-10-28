import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Taegukgi from './Taegukgi.jsx'

// 드론 2대가 현수막 양 끝을 잡고 오른쪽 → 왼쪽으로 날아와 가운데에서 대칭으로 멈춘 뒤 서서히 사라지는 첫 화면 연출
// - 접속(탭)당 한 번만, '동작 줄이기' 설정 사용자에겐 표시 안 함
// - 클릭을 막지 않음(pointer-events: none), 화면 읽기 프로그램에는 문구만 전달
// - 화면 아무 곳이나 누르거나, 키를 누르거나, 스크롤하면 바로 사라짐(건너뛰기, 안내 문구 없음)
// - 배경은 살짝만 어둡게: 현수막 글씨는 또렷하게, 뒤 화면도 무엇인지 알아볼 수 있게
const KEY = 'hb-drone-banner-v1'
const TOTAL_MS = 6100 // 날아오기 2.6초 → 머무르기 2.5초 → 사라지기 0.9초
const SKIP_MS = 300 // 건너뛸 때 사라지는 시간

const W = 860 // 전체 그림 폭 (가운데 = 430 → 대칭 기준)
// 현수막 (가운데 정렬: 170 + 520/2 = 430). 모바일은 글씨를 키워 두 줄로
const CLOTH_PC = { x: 170, y: 132, w: 520, h: 96 }
const CLOTH_M = { x: 170, y: 132, w: 520, h: 118 }
const HOOK_Y = 104 // 드론 줄 고리 높이
const HOOKS = [118, W - 118] // 왼쪽·오른쪽 드론 고리 위치 (좌우 대칭)
const STRIPS = 40 // 현수막을 세로 띠로 나눠 물결치게

export default function DroneBanner({ always = false, onDone }) {
  const [show, setShow] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [compact] = useState(() => window.matchMedia?.('(max-width: 640px)').matches ?? false)
  const CLOTH = compact ? CLOTH_M : CLOTH_PC
  const H = compact ? 270 : 250
  // 부드러운 움직임(60fps)을 위해 현수막 천을 한 번만 그림(이미지)으로 만들어 두고 물결 띠들이 같이 씀
  const clothRef = useRef(null)
  const [clothUrl, setClothUrl] = useState(null)
  useLayoutEffect(() => {
    if (!show || !clothRef.current) return
    const node = clothRef.current.cloneNode(true)
    node.removeAttribute('style')
    const blob = new Blob([new XMLSerializer().serializeToString(node)], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    setClothUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [show])

  useEffect(() => {
    let seen = false
    try {
      seen = sessionStorage.getItem(KEY) === '1'
    } catch {}
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if ((seen && !always) || reduce) return
    setShow(true)
    try {
      sessionStorage.setItem(KEY, '1')
    } catch {}
    let skipT
    const finish = () => {
      setShow(false)
      onDone?.()
    }
    const t = setTimeout(finish, TOTAL_MS)
    // 건너뛰기: 누르기·키·스크롤 중 하나라도 하면 빠르게 사라짐
    const EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchstart']
    const skip = () => {
      EVENTS.forEach((e) => window.removeEventListener(e, skip, true))
      clearTimeout(t)
      setLeaving(true)
      skipT = setTimeout(finish, SKIP_MS)
    }
    EVENTS.forEach((e) => window.addEventListener(e, skip, { capture: true, passive: true }))
    return () => {
      clearTimeout(t)
      clearTimeout(skipT)
      EVENTS.forEach((e) => window.removeEventListener(e, skip, true))
    }
  }, [always]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!show) return null
  const sw = CLOTH.w / STRIPS
  const L = CLOTH.x
  const R = CLOTH.x + CLOTH.w
  const top = CLOTH.y - 6
  const bottom = CLOTH.y + CLOTH.h + 6

  // 화면 전체 기준으로 띄우기 위해 body 에 붙임 (애니메이션 중인 부모의 영향 차단)
  return createPortal(
    <div className={`drone-stage${leaving ? ' db-leave' : ''}`}>
      <div className="drone-dim" />
      <span className="sr-only">국가방위의 핵심이자 최후의 보루, 여러분이 대한민국 예비군입니다</span>
      {/* 현수막 천 원본 (화면에는 안 보임, 이미지로 바꿔 씀) */}
      <svg
        ref={clothRef}
        xmlns="http://www.w3.org/2000/svg"
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden', visibility: 'hidden' }}
      >
        <style>{CLOTH_CSS}</style>
        <rect x={L} y={CLOTH.y} width={CLOTH.w} height={CLOTH.h} fill="#F6F7F3" />
        <rect x={L} y={CLOTH.y} width={CLOTH.w} height="6" fill="#B39A68" />
        <rect x={L} y={CLOTH.y + CLOTH.h - 6} width={CLOTH.w} height="6" fill="#B39A68" />
        <rect x={L + 10} y={CLOTH.y + 12} width={CLOTH.w - 20} height={CLOTH.h - 24} fill="none" stroke="#B39A68" strokeOpacity=".55" strokeWidth="1" />
        {compact ? (
          <>
            <Taegukgi x={L + 24} y={CLOTH.y + 24} height={70} />
            <rect x={L + 24} y={CLOTH.y + 24} width={105} height={70} fill="none" stroke="#1F2922" strokeOpacity=".15" />
            <text x={L + 150} y={CLOTH.y + 54} className="db-t1 db-big">국가방위의 핵심이자</text>
            <text x={L + 150} y={CLOTH.y + 92} className="db-t1 db-big" style={{ fill: '#4D6247' }}>최후의 보루</text>
          </>
        ) : (
          <>
            <Taegukgi x={L + 22} y={CLOTH.y + 22} height={52} />
            <rect x={L + 22} y={CLOTH.y + 22} width={78} height={52} fill="none" stroke="#1F2922" strokeOpacity=".15" />
            <text x={L + 118} y={CLOTH.y + 52} className="db-t1" textLength="380" lengthAdjust="spacingAndGlyphs">
              국가방위의 핵심이자 <tspan fill="#344536">최후의 보루</tspan>
            </text>
            <text x={L + 119} y={CLOTH.y + 76} className="db-t2">
              여러분이 대한민국 예비군입니다
            </text>
          </>
        )}
      </svg>
      <div className="drone-fleet" aria-hidden="true">
        <svg viewBox={`0 0 ${W} ${H}`} className="drone-svg">
          <defs>
            {Array.from({ length: STRIPS }, (_, i) => (
              <clipPath id={`db-strip-${i}`} key={i}>
                <rect x={L + i * sw - 0.5} y={0} width={sw + 1} height={300} />
              </clipPath>
            ))}
          </defs>

          <g className="db-hover">
            {/* ── 현수막: 양 끝이 잡혀 있어 가운데가 가장 크게 물결침 ── */}
            {Array.from({ length: STRIPS }, (_, i) => (
              <g key={i} clipPath={`url(#db-strip-${i})`}>
                <g
                  className="db-wave"
                  style={{ '--a': `${Math.sin((Math.PI * i) / (STRIPS - 1)) * 3.2}px`, animationDelay: `${-i * 0.022}s` }}
                >
                  {clothUrl && <image href={clothUrl} x={0} y={0} width={W} height={H} />}
                </g>
              </g>
            ))}
            {/* 양쪽 지지대 + 줄 고정 고리 */}
            {[L, R].map((x) => (
              <g key={x}>
                <rect x={x - 2.5} y={top} width={5} height={bottom - top} rx={2} fill="#967f50" />
                <circle cx={x} cy={top} r={3} fill="#72603b" />
                <circle cx={x} cy={bottom} r={3} fill="#72603b" />
              </g>
            ))}

            {/* ── 줄: 각 드론 몸체 아래 고리 → 같은 쪽 지지대 위·아래 끝 (프로펠러보다 아래에서 출발) ── */}
            {[
              [HOOKS[0], L, 1],
              [HOOKS[1], R, -1],
            ].map(([hx, px, d]) => (
              <g key={hx} fill="none" stroke="#d8d1bd" strokeWidth="1.8">
                <path d={`M${hx} ${HOOK_Y} Q ${px - d * 26} ${HOOK_Y + 6} ${px} ${top}`} />
                <path d={`M${hx} ${HOOK_Y} Q ${px - d * 40} ${HOOK_Y + 70} ${px} ${bottom}`} />
              </g>
            ))}

            {/* ── 드론 2대 (좌우 대칭) ── */}
            <Drone x={HOOKS[0]} y={HOOK_Y} />
            <Drone x={HOOKS[1]} y={HOOK_Y} mirror />
          </g>
        </svg>
      </div>
      <style>{CSS}</style>
    </div>,
    document.body,
  )
}

// 드론 한 대: 줄 고리 위치가 (0,0) 이 되도록 그림 → 기울어져도 줄이 고리에서 떨어지지 않음
function Drone({ x, y, mirror = false }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="db-tilt">
        <g className="db-sway">
          <g transform={`scale(${mirror ? -1.3 : 1.3} 1.3) translate(-96 -92)`}>
            {/* 뒤쪽 팔·프로펠러 (원근감: 작고 흐리게) */}
            <g opacity=".72">
              <path d="M80 66 L60 54 M112 66 L132 54" stroke="#a9a28c" strokeWidth="4" strokeLinecap="round" />
              <Rotor cx={60} cy={48} r={21} back />
              <Rotor cx={132} cy={48} r={21} back />
            </g>
            {/* 다리 */}
            <path d="M83 76 L78 89 M109 76 L114 89 M71 89 H85 M107 89 H121" stroke="#8f8873" strokeWidth="2.4" strokeLinecap="round" />
            {/* 몸체 */}
            <path d="M70 63 Q96 50 122 63 L117 76 Q96 84 75 76 Z" fill="#cfc7ae" />
            <path d="M70 63 Q96 50 122 63" stroke="#efe9d8" strokeWidth="1.5" fill="none" />
            <path d="M77 70 H115" stroke="#344536" strokeWidth="3" strokeLinecap="round" />
            <circle cx={96} cy={80} r={3.4} fill="#1F2922" stroke="#8f8873" strokeWidth="1" />
            {/* 줄 고리 */}
            <path d="M96 83 V91" stroke="#8f8873" strokeWidth="1.6" />
            <circle cx={96} cy={92} r={2.2} fill="#B39A68" />
            {/* 앞쪽 팔·프로펠러 */}
            <path d="M74 67 L36 59 M118 67 L156 59" stroke="#bdb59b" strokeWidth="5" strokeLinecap="round" />
            <Rotor cx={36} cy={51} r={26} />
            <Rotor cx={156} cy={51} r={26} />
            {/* 표시등 */}
            <circle cx={36} cy={60} r={1.8} fill="#e05a4f" className="db-led" />
            <circle cx={156} cy={60} r={1.8} fill="#6fcf8a" className="db-led" />
          </g>
        </g>
      </g>
    </g>
  )
}

function Rotor({ cx, cy, r, back = false }) {
  return (
    <g>
      <rect x={cx - 3} y={cy + 1} width={6} height={8} rx={1.5} fill={back ? '#8f8873' : '#a9a28c'} />
      <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.16} fill="#efe9d8" opacity={back ? 0.16 : 0.24} />
      <g className="db-blade" style={{ transformOrigin: `${cx}px ${cy}px`, animationDuration: back ? '0.13s' : '0.11s' }}>
        <rect x={cx - r} y={cy - 1.2} width={r * 2} height={2.4} rx={1.2} fill="#efe9d8" opacity=".9" />
      </g>
      <circle cx={cx} cy={cy} r={2.4} fill="#B39A68" />
    </g>
  )
}

const CLOTH_CSS = `
.db-t1{font:800 25px 'Pretendard Variable',Pretendard,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;fill:#1F2922;letter-spacing:-.02em}
.db-big{font-size:34px}
.db-t2{font:600 15px 'Pretendard Variable',Pretendard,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;fill:#4D6247;letter-spacing:.01em}
`

const CSS = `
.drone-stage{position:fixed;inset:0;z-index:60;pointer-events:none;overflow:hidden}
.drone-dim{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 42%,rgba(22,30,24,.6),rgba(22,30,24,.35) 75%);animation:db-dim-in .5s ease-out both, db-fade-o .9s ease-in 5.1s forwards}
.drone-fleet{position:absolute;top:42%;left:50%;width:min(860px,100vw);
  transform:translate(-50%,-50%);will-change:transform,opacity;
  animation:db-fly 2.6s cubic-bezier(.16,.72,.28,1) both, db-fade .9s ease-in 5.1s forwards}
.drone-svg{display:block;width:100%;height:auto;overflow:visible}
.db-hover{animation:db-bob 2.2s ease-in-out infinite}
.db-tilt{transform-origin:0 0;animation:db-tilt 2.6s cubic-bezier(.16,.72,.28,1) both}
.db-sway{transform-origin:0 0;animation:db-sway 3s ease-in-out infinite}
.db-blade{animation:db-spin .11s linear infinite}
.db-wave{animation:db-wave 1.5s ease-in-out infinite}
.db-led{animation:db-blink 1.1s steps(1) infinite}
.drone-stage.db-leave{animation:db-fade-o .3s ease-out forwards}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@keyframes db-fly{from{transform:translate(calc(50vw + 10%),-50%)}to{transform:translate(-50%,-50%)}}
@keyframes db-dim-in{from{opacity:0}}
@keyframes db-fade-o{to{opacity:0}}
@keyframes db-fade{to{opacity:0;transform:translate(-50%,calc(-50% - 10px))}}
@keyframes db-bob{0%,100%{transform:translateY(-3px)}50%{transform:translateY(3px)}}
@keyframes db-tilt{0%,62%{transform:rotate(-9deg)}84%{transform:rotate(2.5deg)}100%{transform:rotate(0)}}
@keyframes db-sway{0%,100%{transform:rotate(-1.2deg)}50%{transform:rotate(1.2deg)}}
@keyframes db-spin{0%{transform:scaleX(1)}50%{transform:scaleX(-.15)}100%{transform:scaleX(1)}}
@keyframes db-wave{0%,100%{transform:translateY(calc(var(--a) * -1))}50%{transform:translateY(var(--a))}}
@keyframes db-blink{0%,70%{opacity:1}71%,100%{opacity:.2}}
@media (prefers-reduced-motion: reduce){.drone-stage{display:none}}
`
