/**
 * 로컬 시연 전용: Vite(dev/preview)에서 Kanana start/stop/setup 을 실행.
 * POST 는 localhost 에서만 허용.
 */
import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ProjectRoot = path.resolve(__dirname, '..')
const AiDir = path.join(ProjectRoot, 'ai')
const OLLAMA = 'http://127.0.0.1:11435'
const MODEL = 'kanana-yebigun'

const job = {
  state: 'idle', // idle | starting | stopping | installing | error
  message: '',
  error: '',
  startedAt: 0,
}

function isLoopback(addr) {
  if (!addr) return false
  const a = String(addr).replace(/^::ffff:/, '')
  return a === '127.0.0.1' || a === '::1' || a === 'localhost'
}

function json(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

async function probeOllama() {
  try {
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), 1500)
    const res = await fetch(`${OLLAMA}/api/tags`, { signal: ctrl.signal })
    clearTimeout(t)
    if (!res.ok) return { ollamaUp: false, hasModel: false, models: [] }
    const j = await res.json()
    const models = (j.models || []).map((m) => m.name)
    const hasModel = models.some((m) => m === MODEL || m.startsWith(`${MODEL}:`))
    return { ollamaUp: true, hasModel, models }
  } catch {
    return { ollamaUp: false, hasModel: false, models: [] }
  }
}

function runPs1(scriptName, onDone) {
  const file = path.join(AiDir, scriptName)
  const ps = spawn(
    'powershell.exe',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', file],
    { cwd: ProjectRoot, windowsHide: true },
  )
  let stderr = ''
  ps.stderr.on('data', (d) => {
    stderr += d.toString()
  })
  ps.on('error', (err) => onDone(err))
  ps.on('close', (code) => {
    if (code === 0) onDone(null)
    else onDone(new Error(stderr.trim() || `${scriptName} 종료 코드 ${code}`))
  })
}

function startJob(state, message, scriptName) {
  if (job.state !== 'idle' && job.state !== 'error') {
    return { ok: false, status: 409, body: { ok: false, error: '다른 작업이 진행 중입니다.', job: { ...job } } }
  }
  job.state = state
  job.message = message
  job.error = ''
  job.startedAt = Date.now()

  runPs1(scriptName, (err) => {
    if (err) {
      job.state = 'error'
      job.error = err.message
      job.message = '실패'
    } else {
      job.state = 'idle'
      job.message = '완료'
      job.error = ''
    }
  })
  return { ok: true, status: 202, body: { ok: true, job: { ...job } } }
}

async function handle(req, res) {
  const url = new URL(req.url || '/', 'http://127.0.0.1')
  if (!url.pathname.startsWith('/api/ai')) return false

  const remote = req.socket?.remoteAddress
  const method = req.method || 'GET'

  if (method === 'GET' && (url.pathname === '/api/ai/control' || url.pathname === '/api/ai/status')) {
    const probe = await probeOllama()
    json(res, 200, { ...probe, job: { ...job }, local: true })
    return true
  }

  if (method === 'POST') {
    if (!isLoopback(remote)) {
      json(res, 403, { ok: false, error: 'AI 제어는 이 PC(localhost)에서만 가능합니다.' })
      return true
    }
    if (url.pathname === '/api/ai/start') {
      const r = startJob('starting', 'Kanana 시작 중…', 'start-ai.ps1')
      json(res, r.status, r.body)
      return true
    }
    if (url.pathname === '/api/ai/stop') {
      const r = startJob('stopping', 'Kanana 종료 중…', 'stop-ai.ps1')
      json(res, r.status, r.body)
      return true
    }
    if (url.pathname === '/api/ai/setup') {
      const r = startJob('installing', 'Kanana 다운로드·설치 중… (수 분~수십 분)', 'setup-ai.ps1')
      json(res, r.status, r.body)
      return true
    }
  }

  json(res, 404, { ok: false, error: 'unknown ai control route' })
  return true
}

function middleware(req, res, next) {
  if (!req.url?.startsWith('/api/ai')) return next()
  Promise.resolve(handle(req, res))
    .then((handled) => {
      if (!handled) next()
    })
    .catch((err) => {
      json(res, 500, { ok: false, error: err.message || String(err) })
    })
}

export function aiControlPlugin() {
  return {
    name: 'yebigun-ai-control',
    configureServer(server) {
      server.middlewares.use(middleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware)
    },
  }
}
