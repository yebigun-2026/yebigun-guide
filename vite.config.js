import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import os from 'node:os'
import http from 'node:http'
import { aiControlPlugin } from './scripts/ai-control-plugin.js'

// 이 PC의 내부망(와이파이) 주소 — QR 공유 시 같은 와이파이의 휴대폰이 접속할 주소로 사용
// 가상 어댑터(WSL·VirtualBox·VPN 등)는 피하고 Wi-Fi > 이더넷 순으로 고름
function lanHost() {
  const cands = []
  for (const [name, list] of Object.entries(os.networkInterfaces()))
    for (const n of list || []) {
      if (n.family !== 'IPv4' || n.internal || n.address.startsWith('169.254.')) continue
      let score = 0
      if (/wi-?fi|wlan|wireless|무선/i.test(name)) score += 3
      if (/ethernet|이더넷|^en|^eth/i.test(name)) score += 2
      if (/vethernet|virtual|vmware|vbox|wsl|hyper-v|docker|tailscale|zerotier|vpn|loopback/i.test(name)) score -= 10
      if (n.address.startsWith('192.168.')) score += 1
      cands.push({ address: n.address, score })
    }
  cands.sort((a, b) => b.score - a.score)
  return cands[0]?.address || ''
}

// 프로젝트 안의 로컬 AI(Ollama) 주소 — ai/config.ps1 의 $OllamaPort 와 같아야 합니다.
const OLLAMA = 'http://127.0.0.1:11435'

// 웹페이지는 /ollama/... 로 요청 → Vite가 로컬 AI로 전달 (CORS 문제 없음, 같은 와이파이의 휴대폰에서도 동작)
// keepAlive: false → 요청마다 새 연결 (윈도우에서 오래된 연결을 재사용하다 'ECONNRESET' 으로 끊기는 문제 방지)
const proxy = {
  '/ollama': {
    target: OLLAMA,
    changeOrigin: true,
    rewrite: (p) => p.replace(/^\/ollama/, ''),
    agent: new http.Agent({ keepAlive: false }),
    timeout: 300000,
    proxyTimeout: 300000,
  },
}

// base: './' → 빌드 결과물(dist)을 어떤 경로에 두어도 동작하도록 상대경로 사용
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), aiControlPlugin()],
  define: { __LAN_HOST__: JSON.stringify(lanHost()) },
  server: { host: true, port: 5173, proxy },
  preview: { host: true, port: 4173, proxy },
})
