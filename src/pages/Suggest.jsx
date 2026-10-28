import { useState } from 'react'
import Icon from '../components/Icon.jsx'
import { PrimaryButton, SecondaryButton, TopBar } from '../components/Layout.jsx'
import { suggestCategories } from '../data/content.js'
import { checkPrivacy } from '../lib/guard.js'

// 개선 건의 (시연용 형식 화면: 로그인·개인정보 없이 작성, 실제로 전송·저장하지 않음)
// 실제 서비스에서는 국방부·예비군 시스템과 연동해 접수·집계 예정
const MAX = 500

export default function Suggest({ onBack, onHome, initialCategory = '', initialText = '' }) {
  const [cat, setCat] = useState(suggestCategories.includes(initialCategory) ? initialCategory : '')
  const [text, setText] = useState(initialText)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    if (!cat) return setError('분류를 선택해 주세요.')
    if (text.trim().length < 5) return setError('내용을 5자 이상 적어 주세요.')
    const p = checkPrivacy(text)
    if (!p.ok) return setError(p.message)
    setError('')
    setDone(true)
  }

  return (
    <div className="flex flex-1 flex-col">
      <TopBar onBack={onBack} title="개선 건의" />
      <main className="animate-page-in mx-auto w-full max-w-3xl flex-1 px-4 pb-10 pt-4 lg:px-8 lg:pt-10">
        <p className="eyebrow">Suggestion</p>
        <h1 className="mt-1 text-[24px] font-extrabold leading-snug tracking-tight lg:text-[32px]">예비군 제도, 이렇게 바뀌면 좋겠어요</h1>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-navy-500">
          <span className="flex items-center gap-1">
            <Icon name="Lock" size={13} className="text-brand-500" /> 로그인 ✕
          </span>
          <span className="flex items-center gap-1">
            <Icon name="ShieldCheck" size={13} className="text-brand-500" /> 개인정보 ✕ · 익명으로 의견만 받아요
          </span>
        </p>

        {done ? (
          <section className="animate-fade-up mt-6 rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-navy-900/5">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-brand-50 text-brand-500">
              <Icon name="BadgeCheck" size={28} />
            </span>
            <h2 className="mt-3 text-[20px] font-extrabold">건의가 접수됐어요</h2>
            <p className="mt-1 text-[14px] text-navy-500">
              [{cat}] 소중한 의견 고맙습니다. 모인 의견은 제도 개선에 참고됩니다.
            </p>
            <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-amber-50 p-3 text-[12px] text-amber-800">
              <Icon name="Info" size={14} className="shrink-0" /> 시연 버전이라 실제로 전송·저장되지는 않아요.
            </div>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <SecondaryButton
                onClick={() => {
                  setDone(false)
                  setText('')
                  setCat('')
                }}
              >
                다른 건의 쓰기
              </SecondaryButton>
              <PrimaryButton onClick={onHome}>처음으로</PrimaryButton>
            </div>
          </section>
        ) : (
          <form onSubmit={submit} className="mt-6 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy-900/5 lg:p-7">
            <p className="text-[14px] font-bold">분류</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {suggestCategories.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setCat(c)}
                  aria-pressed={cat === c}
                  className={`rounded-full px-3.5 py-2 text-[13px] font-semibold transition ${
                    cat === c ? 'bg-brand-500 text-sand-100' : 'bg-surface text-navy-700 ring-1 ring-navy-900/10 hover:bg-brand-50'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <label htmlFor="suggest-text" className="mt-5 block text-[14px] font-bold">
              내용
            </label>
            <textarea
              id="suggest-text"
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, MAX))}
              rows={6}
              placeholder="예) 훈련장까지 가는 셔틀버스가 있으면 좋겠어요."
              className="mt-2 w-full resize-none rounded-2xl bg-surface p-4 text-[15px] leading-relaxed outline-none ring-1 ring-navy-900/10 placeholder:text-navy-300 focus:ring-brand-400"
            />
            <div className="mt-1 flex justify-between text-[11.5px] text-navy-300">
              <span>이름·연락처·주민번호 등 개인정보는 적지 마세요.</span>
              <span>
                {text.length}/{MAX}
              </span>
            </div>

            {error && (
              <p className="mt-3 flex items-start gap-1.5 rounded-xl bg-amber-50 p-3 text-[13px] text-amber-800">
                <Icon name="ShieldAlert" size={15} className="mt-0.5 shrink-0" /> {error}
              </p>
            )}

            <PrimaryButton type="submit" className="mt-5">
              <Icon name="PenLine" size={18} /> 건의하기
            </PrimaryButton>
          </form>
        )}
      </main>
    </div>
  )
}
