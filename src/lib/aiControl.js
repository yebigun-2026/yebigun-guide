/** 로컬 Vite 시연 서버의 AI 제어 API 래퍼 (서버 배포에서는 404 → null) */

async function req(method, path) {
  try {
    const res = await fetch(path, { method, headers: { Accept: 'application/json' } })
    if (res.status === 404) return null
    const body = await res.json().catch(() => ({}))
    if (!res.ok && res.status !== 202) {
      return { ok: false, error: body.error || `HTTP ${res.status}`, status: res.status, ...body }
    }
    return { ok: true, status: res.status, ...body }
  } catch {
    return null
  }
}

export async function getAiControl() {
  return req('GET', '/api/ai/control')
}

export async function startAi() {
  return req('POST', '/api/ai/start')
}

export async function stopAi() {
  return req('POST', '/api/ai/stop')
}

export async function setupAi() {
  return req('POST', '/api/ai/setup')
}

/** job 이 idle/error 가 될 때까지 폴링. onTick({ job, ollamaUp, hasModel }) */
export async function waitForAiJob(onTick, { intervalMs = 2000, timeoutMs = 45 * 60 * 1000 } = {}) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    const s = await getAiControl()
    if (!s) return { ok: false, error: '제어 API 없음' }
    onTick?.(s)
    const st = s.job?.state
    if (st === 'idle' || st === 'error') {
      return {
        ok: st === 'idle' && !s.job?.error,
        error: s.job?.error || s.error,
        ...s,
      }
    }
    await new Promise((r) => setTimeout(r, intervalMs))
  }
  return { ok: false, error: '시간 초과' }
}
