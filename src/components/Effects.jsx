import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from './Icon.jsx'

const COLORS = ['#344536', '#b39a68', '#4d6247', '#e1d1ac', '#1f2922', '#967f50']

export function Confetti({ count = 28 }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        color: COLORS[i % COLORS.length],
        rotate: Math.random() * 360,
      })),
    [count],
  )
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 h-80 overflow-hidden" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti"
          style={{ left: `${p.left}%`, background: p.color, animationDelay: `${p.delay}s`, rotate: `${p.rotate}deg` }}
        />
      ))}
    </div>
  )
}

export function Toast({ message, onDone }) {
  useEffect(() => {
    if (!message) return
    const t = setTimeout(onDone, 2000)
    return () => clearTimeout(t)
  }, [message, onDone])
  if (!message) return null
  // 화면(뷰포트) 기준으로 띄우기 위해 body에 렌더링
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-28 z-50 flex justify-center px-6">
      <div className="animate-pop flex items-center gap-2 rounded-full bg-navy-900/90 px-4 py-2.5 text-sm font-medium text-white shadow-xl">
        <Icon name="Check" size={16} /> {message}
      </div>
    </div>,
    document.body,
  )
}

// 탭하면 뒤집히는 혜택 카드 (가변 보상 / 호기심 유발)
export function FlipCard({ front, back, onFlip, className = '' }) {
  const [flipped, setFlipped] = useState(false)
  return (
    <button
      onClick={() => {
        if (!flipped) {
          setFlipped(true)
          onFlip?.()
        }
      }}
      className={`flip block w-full text-left ${flipped ? 'is-flipped' : ''} ${className}`}
      aria-label={flipped ? undefined : '혜택 카드 열기'}
    >
      <div className="flip-inner">
        <div className="flip-face">{front}</div>
        <div className="flip-face flip-back">{back}</div>
      </div>
    </button>
  )
}
