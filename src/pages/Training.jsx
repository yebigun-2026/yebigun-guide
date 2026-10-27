import { useCallback, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from '../components/Icon.jsx'
import { PrimaryButton, TopBar } from '../components/Layout.jsx'
import { Toast } from '../components/Effects.jsx'
import { checklist, loginServices, tips, trainingGroups, trainingMeta } from '../data/training.js'

export default function Training({ onBack, onStart, onQA }) {
  const [groupId, setGroupId] = useState(trainingGroups[0].id)
  const [checked, setChecked] = useState({})
  const [modal, setModal] = useState(null)
  const [toast, setToast] = useState('')
  const clearToast = useCallback(() => setToast(''), [])

  const group = trainingGroups.find((g) => g.id === groupId)
  const items = checklist.filter((c) => !c.only || c.only === groupId)
  const done = items.filter((c) => checked[c.id]).length
  const groups = [...new Set(items.map((c) => c.group))]

  const toggle = (id) =>
    setChecked((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      const count = items.filter((c) => next[c.id]).length
      if (count === items.length) setToast('준비 완료! 훈련 잘 다녀오세요')
      return next
    })

  return (
    <div className="flex flex-1 flex-col">
      <TopBar onBack={onBack} title="예비군 훈련 가이드" />

      <main className="animate-page-in mx-auto w-full max-w-6xl flex-1 px-4 pb-6 lg:columns-2 lg:gap-8 lg:px-8 lg:pb-14 lg:pt-8 cols-avoid">
        <p className="eyebrow pt-4 lg:pt-0">Training guide</p>
        <h1 className="mt-1 text-[24px] font-extrabold leading-snug tracking-tight lg:text-[32px]">
          훈련 전에
          <br />
          이것만 챙기면 돼요
        </h1>
        <p className="mt-1.5 flex items-center gap-1 text-[13px] text-navy-500">
          <Icon name="ShieldCheck" size={14} className="text-brand-500" /> 로그인 없이 보는 일반 안내
        </p>

        {/* ── 훈령 AI 상담 진입 ── */}
        <button
          onClick={onQA}
          className="mt-4 flex w-full items-center gap-3 rounded-2xl bg-navy-900 px-4 py-3.5 text-left text-white shadow-lg shadow-navy-900/20 transition active:scale-[0.99]"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-500">
            <Icon name="MessageCircle" size={20} />
          </span>
          <span className="flex-1">
            <span className="block text-[15px] font-bold">훈령 AI에게 물어보기</span>
            <span className="block text-[12px] text-white/65">"늦으면 어떻게 돼요?" 훈령 근거로 답해드려요</span>
          </span>
          <Icon name="ArrowRight" size={18} className="text-white/60" />
        </button>

        {/* ── 연차 선택 ── */}
        <div className="mt-5 grid grid-cols-3 gap-1 rounded-2xl bg-navy-900/5 p-1">
          {trainingGroups.map((g) => (
            <button
              key={g.id}
              onClick={() => setGroupId(g.id)}
              className={`rounded-xl py-2.5 text-[13.5px] font-bold transition ${
                groupId === g.id ? 'bg-brand-500 text-sand-100 shadow-sm' : 'text-navy-500 hover:text-navy-900'
              }`}
              aria-pressed={groupId === g.id}
            >
              {g.label}
            </button>
          ))}
        </div>

        {/* ── 훈련 종류 ── */}
        <section key={groupId} className="animate-fade-up mt-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy-900/5">
          <h2 className="text-[16px] font-bold">{group.label} 훈련은 이렇게</h2>
          <p className="text-[12.5px] text-navy-500">{group.desc}</p>
          <div className="mt-3 space-y-2">
            {group.items.map((t) => (
              <div key={t.name} className="rounded-2xl bg-surface p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[15px] font-extrabold">{t.name}</p>
                  <span className="shrink-0 rounded-md bg-brand-50 px-1.5 py-0.5 text-[11px] font-bold text-brand-600">{t.who}</span>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-[13px] text-navy-700">
                  <Icon name="CalendarDays" size={14} className="text-navy-300" /> {t.form}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-navy-700">
                  <Icon name="Wallet" size={14} className="text-navy-300" /> {t.pay}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── 준비물 체크리스트 ── */}
        <section className="mt-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy-900/5">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold">준비물 체크리스트</h2>
            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-600">
              {done}/{items.length}
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-brand-100">
            <div className="h-full rounded-full bg-brand-500 transition-[width] duration-300" style={{ width: `${(done / items.length) * 100}%` }} />
          </div>
          {groups.map((g) => (
            <div key={g} className="mt-4">
              <p className="text-[12px] font-bold text-navy-500">{g}</p>
              <ul className="mt-1.5 space-y-1.5">
                {items
                  .filter((c) => c.group === g)
                  .map((c) => {
                    const on = !!checked[c.id]
                    return (
                      <li key={c.id}>
                        <button
                          onClick={() => toggle(c.id)}
                          className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition active:scale-[0.99] ${
                            on ? 'bg-brand-50' : 'bg-surface'
                          }`}
                          aria-pressed={on}
                        >
                          <span
                            className={`grid size-6 shrink-0 place-items-center rounded-lg border-2 transition ${
                              on ? 'border-brand-500 bg-brand-500 text-white' : 'border-navy-300/60 bg-white'
                            }`}
                          >
                            {on && <Icon name="Check" size={14} strokeWidth={3} />}
                          </span>
                          <span className="flex-1">
                            <span className={`block text-[14px] font-bold ${on ? 'text-navy-500 line-through' : ''}`}>{c.label}</span>
                            <span className="block text-[12px] text-navy-500">{c.desc}</span>
                          </span>
                          <Icon name={c.icon} size={18} className="text-navy-300" />
                        </button>
                      </li>
                    )
                  })}
              </ul>
            </div>
          ))}
        </section>

        {/* ── 당일 팁 ── */}
        <section className="mt-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy-900/5">
          <h2 className="text-[16px] font-bold">훈련 당일 꿀팁</h2>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {tips.map((t) => (
              <div key={t.title} className="rounded-2xl bg-surface p-3.5">
                <Icon name={t.icon} size={18} className="text-brand-500" />
                <p className="mt-2 text-[13.5px] font-bold leading-snug">{t.title}</p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-navy-500">{t.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── 로그인 필요 서비스 (버튼만, 향후 연동) ── */}
        <section className="mt-4 rounded-3xl bg-navy-900 p-5 text-white">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold">내 훈련 정보</h2>
            <span className="flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-bold text-white/80">
              <Icon name="Lock" size={11} /> 로그인 필요
            </span>
          </div>
          <p className="mt-0.5 text-[12px] text-white/60">예비군 앱 연동 시 제공 예정 서비스</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {loginServices.map((s) => (
              <button
                key={s.id}
                onClick={() => setModal(s)}
                className="rounded-2xl bg-white/[0.07] p-3.5 text-left ring-1 ring-white/10 transition hover:bg-white/10 active:scale-[0.98]"
              >
                <div className="flex items-center justify-between">
                  <Icon name={s.icon} size={18} className="text-brand-200" />
                  <Icon name="Lock" size={12} className="text-white/40" />
                </div>
                <p className="mt-2 text-[13.5px] font-bold">{s.title}</p>
                <p className="mt-0.5 text-[11.5px] text-white/55">{s.desc}</p>
              </button>
            ))}
          </div>
        </section>

        {/* ── 혜택 연결 (교차 홍보) ── */}
        <button
          onClick={onStart}
          className="mt-4 flex w-full items-center gap-3 rounded-3xl bg-gradient-to-br from-brand-500 to-brand-400 p-5 text-left text-white shadow-lg shadow-brand-500/25 active:scale-[0.99]"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/15">
            <Icon name="Gift" size={22} />
          </span>
          <span className="flex-1">
            <span className="block text-[15px] font-bold">훈련 가는 김에, 받을 혜택도 확인해요</span>
            <span className="mt-0.5 block text-[12.5px] text-white/80">3문항 30초 · 로그인 없이</span>
          </span>
          <Icon name="ArrowRight" size={18} />
        </button>

        <p className="mt-5 px-1 text-[11px] leading-relaxed text-navy-300">
          {trainingMeta.basedOn}. 실제 훈련 유형·시간·지급액은 개인별 소집 통지서와 예비군 홈페이지·앱 공지를 우선합니다.
        </p>
      </main>

      {/* ── 연동 예정 안내 모달 ── */}
      {modal &&
        createPortal(
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy-950/40 md:items-center" onClick={() => setModal(null)}>
          <div
            className="animate-fade-up w-full max-w-[440px] rounded-t-3xl bg-white p-6 pb-[max(24px,env(safe-area-inset-bottom))] md:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-500">
              <Icon name={modal.icon} size={24} />
            </span>
            <h3 className="mt-4 text-[19px] font-extrabold">{modal.title}</h3>
            <p className="mt-1 text-[13px] font-semibold text-brand-600">{modal.desc}</p>
            <p className="mt-2 text-[14px] leading-relaxed text-navy-500">
              본인 확인(로그인)이 필요한 서비스예요. 향후 <b className="text-navy-900">예비군 앱·홈페이지와 연동</b>하면 이 화면에서
              바로 확인할 수 있어요.
            </p>
            <div className="mt-4 flex items-center gap-2 rounded-2xl bg-amber-50 p-3 text-[12px] text-amber-800">
              <Icon name="Info" size={14} className="shrink-0" /> 공모전 시연용 버전에서는 로그인 기능을 제공하지 않아요.
            </div>
            <PrimaryButton className="mt-5" onClick={() => setModal(null)}>
              확인
            </PrimaryButton>
          </div>
        </div>,
          document.body,
        )}

      <Toast message={toast} onDone={clearToast} />
    </div>
  )
}
