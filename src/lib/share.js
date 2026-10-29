// 공유(QR 주소·링크 복사) (네트워크 없이 동작)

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
