import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from './Icon.jsx'
import { PrimaryButton, SecondaryButton } from './Layout.jsx'
import { makeQR, toSvgPath } from '../lib/qr.js'
import { copyText, shareUrl } from '../lib/share.js'

// 친구에게 공유: 휴대폰 카메라로 찍으면 바로 열리는 QR 코드 (인터넷·외부 서비스 없이 생성)
export default function ShareQR({ open, onClose, path = '/', title = '친구에게 공유하기' }) {
  const [copied, setCopied] = useState(false)
  const { url, reachable } = useMemo(() => shareUrl(path), [path])
  const qr = useMemo(() => {
    try {
      return makeQR(url)
    } catch {
      return null
    }
  }, [url])

  if (!open) return null
  const quiet = 3
  const dim = qr ? qr.size + quiet * 2 : 0

  const copy = async () => {
    await copyText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy-950/50 md:items-center" onClick={onClose}>
      <div
        className="animate-fade-up w-full max-w-[400px] rounded-t-3xl bg-white p-6 pb-[max(24px,env(safe-area-inset-bottom))] md:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="eyebrow">Share</p>
            <h3 className="mt-0.5 text-[19px] font-extrabold">{title}</h3>
            <p className="mt-1 text-[13px] text-navy-500">휴대폰 카메라로 찍으면 바로 열려요</p>
          </div>
          <button onClick={onClose} className="grid size-9 place-items-center rounded-full text-navy-500 hover:bg-navy-900/5" aria-label="닫기">
            <Icon name="X" size={20} />
          </button>
        </div>

        <div className="mx-auto mt-5 w-[220px] rounded-2xl border-4 border-sand-500 bg-white p-2">
          {qr ? (
            <svg viewBox={`0 0 ${dim} ${dim}`} className="block h-auto w-full" shapeRendering="crispEdges" role="img" aria-label="공유용 QR 코드">
              <rect width={dim} height={dim} fill="#fff" />
              <path d={toSvgPath(qr, quiet)} fill="#1F2922" />
            </svg>
          ) : (
            <p className="py-16 text-center text-[13px] text-navy-500">QR을 만들 수 없어요</p>
          )}
        </div>
        <p className="mt-3 break-all text-center text-[11.5px] text-navy-300">{url}</p>

        {!reachable && (
          <div className="mt-3 flex items-start gap-2 rounded-2xl bg-amber-50 p-3 text-[12px] leading-relaxed text-amber-800">
            <Icon name="Info" size={14} className="mt-0.5 shrink-0" />
            <span>
              지금은 이 PC에서만 열리는 주소예요. 시연 창에 표시된 <b>Network 주소</b>로 접속하면 같은 와이파이의 휴대폰에서도 열려요.
            </span>
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-2">
          <SecondaryButton onClick={copy}>
            <Icon name={copied ? 'Check' : 'Link'} size={17} /> {copied ? '복사했어요' : '링크 복사'}
          </SecondaryButton>
          <PrimaryButton onClick={onClose} className="!py-3.5 !text-[15px]">
            닫기
          </PrimaryButton>
        </div>
        <p className="mt-3 text-center text-[11px] text-navy-300">개인정보나 내 답변은 QR에 담기지 않아요</p>
      </div>
    </div>,
    document.body,
  )
}
