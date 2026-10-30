import { useEffect, useState } from 'react'
import useCountUp from './useCountUp.js'
import { CoinsArt } from './Illustrations.jsx'
import { won } from '../lib/format.js'

// 보상 계산 카드 (보상 계산기·자가진단 결과에서 공통 사용)
// days 는 부모가 관리 — 초기값만 다르게 주면 같은 조절 기능을 그대로 씀
export default function RewardCalculator({ program, days, onDays, className = '' }) {
  const [input, setInput] = useState(String(days))
  useEffect(() => setInput(String(days)), [days])

  const clamp = (n) => Math.min(program.maxDays, Math.max(program.minDays, n))
  const applyDays = (n) => {
    const v = clamp(Math.round(n))
    onDays(v)
    setInput(String(v))
  }

  const total = days * program.dailyRate
  const animated = useCountUp(total, 600)
  const fill = ((days - program.minDays) / (program.maxDays - program.minDays)) * 100

  return (
    <section className={`rounded-3xl bg-white p-5 text-center shadow-sm ring-1 ring-navy-900/5 ${className}`}>
      <p className="text-[13px] font-semibold text-navy-500">
        {program.name} · {days}일 참여 시 예상 훈련보상비
      </p>
      <div className="mt-2 flex items-center justify-center gap-2 lg:gap-3">
        <CoinsArt size={44} />
        <p className="text-[38px] font-extrabold tracking-tight text-brand-500 tabular-nums lg:text-[52px]">
          {won(Math.round(animated / 1000) * 1000)}
        </p>
      </div>
      <p className="text-[13px] text-navy-500">
        1일 {won(program.dailyRate)} × {days}일
      </p>

      <div className="mt-6">
        <input
          type="range"
          className="slider"
          min={program.minDays}
          max={program.maxDays}
          value={days}
          onChange={(e) => applyDays(Number(e.target.value))}
          style={{ '--fill': `${fill}%` }}
          aria-label="참여 일수"
        />
        <div className="mt-2 flex justify-between text-[11px] font-semibold text-navy-300">
          <span>{program.minDays}일</span>
          <span>{program.maxDays}일</span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-center gap-2">
        <button
          onClick={() => applyDays(days - 1)}
          className="grid size-11 place-items-center rounded-xl bg-surface text-xl font-bold text-navy-700 active:scale-90"
          aria-label="하루 줄이기"
        >
          −
        </button>
        <label className="flex items-center gap-1 rounded-xl bg-surface px-3 py-2">
          <input
            type="number"
            inputMode="numeric"
            value={input}
            min={program.minDays}
            max={program.maxDays}
            onChange={(e) => {
              setInput(e.target.value)
              const n = Number(e.target.value)
              if (e.target.value !== '' && !Number.isNaN(n)) onDays(clamp(Math.round(n))) // 활동 일수는 정수만
            }}
            onBlur={() => applyDays(Number(input) || program.minDays)}
            className="w-14 bg-transparent text-center text-[18px] font-extrabold outline-none"
            aria-label="참여 일수 입력"
          />
          <span className="text-[14px] font-semibold text-navy-500">일</span>
        </label>
        <button
          onClick={() => applyDays(days + 1)}
          className="grid size-11 place-items-center rounded-xl bg-surface text-xl font-bold text-navy-700 active:scale-90"
          aria-label="하루 늘리기"
        >
          +
        </button>
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-1.5">
        {program.quickDays.map((d) => (
          <button
            key={d}
            onClick={() => applyDays(d)}
            className={`rounded-full px-3 py-1.5 text-[12.5px] font-bold transition ${
              days === d ? 'bg-brand-500 text-white' : 'bg-brand-50 text-brand-600'
            }`}
          >
            {d}일
          </button>
        ))}
      </div>
      {program.daysNote && <p className="mt-2.5 text-center text-[12px] font-semibold text-navy-500">{program.daysNote}</p>}
    </section>
  )
}
