// 공유·캘린더 저장 (네트워크 없이 동작)

export async function shareText({ title, text }) {
  try {
    if (navigator.share) {
      await navigator.share({ title, text })
      return 'shared'
    }
  } catch (e) {
    if (e?.name === 'AbortError') return 'cancelled'
  }
  try {
    await navigator.clipboard.writeText(text)
    return 'copied'
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    ta.remove()
    return 'copied'
  }
}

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
