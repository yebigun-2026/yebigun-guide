import { useEffect, useState } from 'react'
import Icon from '../components/Icon.jsx'

const STEPS = ['전역 신분·나이 기준 확인 중', '참여 시간에 맞는 활동 찾는 중', '예상 보상 계산 중']

// 결과 직전 "분석 중" 화면 — 기대감을 높이는 연출 (실제 분석 시간은 필요 없음)
export default function Analyzing({ onDone }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t1 = setTimeout(() => setI(1), 500)
    const t2 = setTimeout(() => setI(2), 1000)
    const t3 = setTimeout(onDone, 1600)
    return () => [t1, t2, t3].forEach(clearTimeout)
  }, [onDone])

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-8 pb-20">
      <div className="relative grid size-24 place-items-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-brand-200/60" />
        <span className="relative grid size-20 place-items-center rounded-full bg-brand-500 text-white shadow-xl shadow-brand-500/30">
          <Icon name="Gift" size={36} />
        </span>
      </div>
      <h1 className="mt-8 text-center text-[22px] font-extrabold">숨겨진 혜택을 찾고 있어요</h1>
      <ul className="mt-6 w-full max-w-[260px] space-y-3">
        {STEPS.map((s, idx) => (
          <li
            key={s}
            className={`flex items-center gap-2.5 text-[14px] transition duration-300 ${
              idx <= i ? 'text-navy-900 opacity-100' : 'text-navy-300 opacity-60'
            }`}
          >
            <span
              className={`grid size-5 place-items-center rounded-full transition ${
                idx < i ? 'bg-brand-500 text-white' : idx === i ? 'bg-brand-100 text-brand-500' : 'bg-navy-900/5'
              }`}
            >
              {idx < i ? <Icon name="Check" size={12} strokeWidth={3} /> : <span className="size-1.5 rounded-full bg-current" />}
            </span>
            {s}
          </li>
        ))}
      </ul>
    </div>
  )
}
