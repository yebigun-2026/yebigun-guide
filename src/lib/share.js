// 공유(QR 주소·링크 복사)·캘린더 저장 (네트워크 없이 동작)

// "모집 공고 확인하기" 리마인더 .ics 파일 다운로드 (개인정보 수집 없음)
export function downloadReminder(daysLater = 7) {
  const d = new Date()
  d.setDate(d.getDate() + daysLater)
  const pad = (n) => String(n).padStart(2, '0')
  const ymd = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//hidden-benefits-demo//KO',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@hidden-benefits-demo`,
    `DTSTART:${ymd}T100000`,
    `DTEND:${ymd}T101000`,
    'SUMMARY:상비예비군 모집 공고 확인하기',
    'DESCRIPTION:예비군 홈페이지(https://www.yebigun1.mil.kr)에서 상비예비군 모집 공고를 확인해 보세요.',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = '상비예비군_공고확인_알림.ics'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// QR·링크 공유용 주소
// - 실제 배포(도메인)에서는 지금 주소 그대로
// - 시연 PC에서 localhost 로 열었으면, 같은 와이파이의 휴대폰이 열 수 있도록 PC의 내부망 주소(빌드 때 자동 기록)로 바꿈
export function shareUrl(path = '/') {
  const { hostname, port, protocol, pathname, origin } = window.location
  const isLocal = /^(localhost|127\.|\[?::1\]?$)/.test(hostname) || protocol === 'file:'
  // eslint-disable-next-line no-undef
  const lan = typeof __LAN_HOST__ !== 'undefined' ? __LAN_HOST__ : ''
  let base = `${origin}${pathname}`
  let reachable = !isLocal
  if (isLocal && lan && protocol.startsWith('http')) {
    base = `${protocol}//${lan}${port ? `:${port}` : ''}${pathname}`
    reachable = true
  }
  return { url: `${base}#${path}`, reachable }
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    ta.remove()
  }
}
