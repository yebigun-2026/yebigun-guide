import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from './Icon.jsx'
import { navigate } from '../lib/router.js'
import { GROUPS, SEARCH_SUGGESTIONS, siteSearch } from '../lib/siteSearch.js'

// 사이트 검색 창 (헤더 돋보기 버튼 · PC 단축키 Ctrl+K)
export default function SiteSearch({ open, onClose }) {
  const [q, setQ] = useState('')
  const inputRef = useRef(null)
  const groups = useMemo(() => siteSearch(q), [q])
  const flat = groups.flatMap((g) => g.items)

  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    if (!open) return
    setQ('')
    const t = setTimeout(() => inputRef.current?.focus(), 30)
    const onKey = (e) => e.key === 'Escape' && closeRef.current()
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!open) return null
  const go = (it) => {
    onClose()
    navigate(it.to)
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-navy-950/50 px-3 pt-[max(12px,env(safe-area-inset-top))] md:pt-20" onClick={onClose}>
      <div
        className="animate-fade-up flex max-h-[85dvh] w-full max-w-[640px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="사이트 검색"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (flat[0]) go(flat[0])
          }}
          className="flex items-center gap-2 border-b border-navy-900/10 px-4"
        >
          <Icon name="Search" size={19} className="shrink-0 text-navy-300" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="준비물, 연기, 훈련비, 상비예비군…"
            className="min-w-0 flex-1 bg-transparent py-4 text-[16px] outline-none placeholder:text-navy-300"
            aria-label="검색어"
            maxLength={60}
          />
          <button type="button" onClick={onClose} className="rounded-lg px-2 py-1 text-[12.5px] font-semibold text-navy-500 hover:bg-navy-900/5">
            닫기
          </button>
        </form>

        <div className="overflow-y-auto p-2">
          {!q.trim() ? (
            <div className="p-3">
              <p className="text-[12px] font-bold text-navy-500">이런 걸 찾아보세요</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SEARCH_SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => setQ(s)} className="rounded-full bg-surface px-3 py-1.5 text-[13px] font-semibold text-navy-700 ring-1 ring-navy-900/10 hover:bg-brand-50">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : groups.length === 0 ? (
            <div className="p-5 text-center">
              <p className="text-[14px] text-navy-700">‘{q}’에 맞는 결과가 없어요</p>
              <button onClick={() => go({ to: `/qa?q=${encodeURIComponent(q)}` })} className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-4 py-2 text-[13px] font-bold text-white">
                <Icon name="MessageCircle" size={15} /> 훈령 AI에게 물어보기
              </button>
            </div>
          ) : (
            groups.map((g) => (
              <section key={g.type} className="mb-1">
                <p className="flex items-center gap-1.5 px-3 pb-1 pt-2.5 text-[11.5px] font-bold text-sand-700">
                  <Icon name={GROUPS[g.type].icon} size={13} /> {GROUPS[g.type].label}
                </p>
                <ul>
                  {g.items.map((it, i) => (
                    <li key={`${it.title}-${i}`}>
                      <button
                        onClick={() => go(it)}
                        className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-brand-50 ${it.ask ? 'bg-brand-50/60' : ''}`}
                      >
                        <span className="min-w-0 flex-1">
                          <span className={`block truncate text-[14px] font-bold ${it.ask ? 'text-brand-600' : 'text-navy-900'}`}>{it.title}</span>
                          {it.desc && <span className="line-clamp-2 block text-[12.5px] text-navy-500">{it.desc}</span>}
                        </span>
                        <Icon name="ArrowRight" size={15} className="mt-1 shrink-0 text-navy-300" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </div>
        <p className="hidden border-t border-navy-900/10 px-4 py-2 text-[11px] text-navy-300 md:block">
          Enter: 첫 결과로 이동 · Esc: 닫기 · Ctrl+K: 어디서나 검색 열기
        </p>
      </div>
    </div>,
    document.body,
  )
}
