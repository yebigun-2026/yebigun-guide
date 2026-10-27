import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// 프로젝트 안의 로컬 AI(Ollama) 주소 — ai/config.ps1 의 $OllamaPort 와 같아야 합니다.
const OLLAMA = 'http://127.0.0.1:11435'

// 웹페이지는 /ollama/... 로 요청 → Vite가 로컬 AI로 전달 (CORS 문제 없음, 같은 와이파이의 휴대폰에서도 동작)
const proxy = {
  '/ollama': { target: OLLAMA, changeOrigin: true, rewrite: (p) => p.replace(/^\/ollama/, '') },
}

// base: './' → 빌드 결과물(dist)을 어떤 경로에 두어도 동작하도록 상대경로 사용
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: { host: true, port: 5173, proxy },
  preview: { host: true, port: 4173, proxy },
})
