import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import { TopBar } from '../components/Layout.jsx'
import { QUIZ_LENGTH, QUIZ_STEP_LABELS, getQuizQuestion, questions } from '../data/content.js'

export default function Quiz({ step, answers, direction, onAnswer, onBack, onNext }) {
  const q = getQuizQuestion(step, answers)
  const [picked, setPicked] = useState(answers[q.id] ?? null)
  const timer = useRef()

  // step/문항이 바뀔 때만 선택 표시 동기화 (answers 변경 시 타이머를 지우면 다음 단계로 못 넘어감)
  useEffect(() => {
    setPicked(answers[q.id] ?? null)
  }, [step, q.id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => clearTimeout(timer.current), [])

  const select = (value) => {
    if (picked === value && timer.current) return
    setPicked(value)
    onAnswer(q.id, value)
    clearTimeout(timer.current)
    // 선택 피드백을 잠깐 보여준 뒤 자동으로 다음 질문
    timer.current = setTimeout(() => {
      timer.current = null // 다시 진단할 때 같은 답을 골라도 넘어가도록
      onNext()
    }, 320)
  }

  const progress = (step / QUIZ_LENGTH) * 100

  return (
    <div className="flex flex-1 flex-col">
      <TopBar
        onBack={onBack}
        title="상비예비군 자가진단"
        right={
          <span className="flex items-center gap-2 pr-2 text-[12px] font-semibold text-navy-500" aria-label={`질문 ${QUIZ_LENGTH}개 중 ${step}번째`}>
            <span className="flex gap-1" aria-hidden="true">
              {questions.map((x, i) => (
                <span key={x.id} className={`h-1.5 rounded-full transition-all ${i < step ? 'w-4 bg-brand-500' : 'w-1.5 bg-navy-300/50'}`} />
              ))}
            </span>
            약 {Math.max(10, 30 - (step - 1) * 10)}초
          </span>
        }
      />
      <div className="mx-auto w-full max-w-4xl px-4 pt-4 lg:px-8 lg:pt-10">
        <div className="h-1.5 overflow-hidden bg-brand-100">
          <div
            className="h-full bg-brand-500 transition-[width] duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between">
          {QUIZ_STEP_LABELS.map((label, i) => (
            <span
              key={label}
              className={`text-[11px] font-semibold lg:text-[13px] ${i < step ? 'text-brand-500' : 'text-navy-300'}`}
            >
              <span className="mr-1 tabular-nums text-sand-600">0{i + 1}</span>
              {label}
            </span>
          ))}
        </div>
      </div>

      <main
        key={`${step}-${q.id}`}
        className={`${direction === 'back' ? 'animate-slide-right' : 'animate-slide-left'} mx-auto w-full max-w-4xl flex-1 px-4 pb-10 pt-8 lg:px-8 lg:pt-12`}
      >
        <p className="eyebrow">Question 0{step}</p>
        <h1 className="mt-1 whitespace-pre-line text-[26px] font-extrabold leading-snug tracking-tight lg:whitespace-normal lg:text-[36px]">{q.title}</h1>
        <p className="mt-2 text-[15px] text-navy-500">{q.subtitle}</p>

        <div className={`mt-7 grid gap-3 lg:mt-10 lg:gap-4 ${q.options.length >= 4 ? 'grid-cols-2 lg:grid-cols-4' : 'grid-cols-1 lg:grid-cols-3'}`}>
          {q.options.map((o, i) => {
            const active = picked === o.value
            const grid = q.options.length >= 4
            return (
              <button
                key={o.value}
                onClick={() => select(o.value)}
                style={{ animationDelay: `${80 + i * 60}ms` }}
                className={`animate-fade-up relative rounded-3xl p-4 text-left transition duration-200 active:scale-[0.97] ${
                  active
                    ? 'bg-brand-500 text-white shadow-[0_5px_0_-1px_#b39a68]'
                    : 'bg-white text-navy-900 shadow-sm ring-1 ring-navy-900/5 hover:ring-brand-200'
                } ${grid ? 'min-h-[132px] lg:min-h-[180px] lg:p-6' : 'flex items-center gap-4 lg:min-h-[180px] lg:flex-col lg:items-start lg:p-6'}`}
                aria-pressed={active}
              >
                <span
                  className={`grid size-11 shrink-0 place-items-center rounded-2xl transition ${
                    active ? 'bg-white/20 text-white' : 'bg-brand-50 text-brand-500'
                  }`}
                >
                  <Icon name={o.icon} size={22} />
                </span>
                <span className={grid ? 'mt-3 block' : 'block flex-1'}>
                  <span className="block text-[16px] font-bold leading-snug">{o.label}</span>
                  <span className={`mt-0.5 block text-[12.5px] ${active ? 'text-white/80' : 'text-navy-500'}`}>
                    {o.desc}
                  </span>
                </span>
                <span
                  className={`absolute right-3 top-3 grid size-6 place-items-center rounded-full transition ${
                    active ? 'scale-100 bg-white text-brand-500' : 'scale-0'
                  }`}
                >
                  <Icon name="Check" size={14} strokeWidth={3} />
                </span>
              </button>
            )
          })}
        </div>

        <p className="mt-8 flex items-center justify-center gap-1.5 text-[12px] text-navy-300">
          <Icon name="ShieldCheck" size={14} /> 선택한 답변은 서버로 전송되지 않아요
        </p>
      </main>
    </div>
  )
}
