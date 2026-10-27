# '2_시연_시작.bat' 이 실행하는 스크립트: 로컬 AI 켜기 → 웹 빌드 → 브라우저 열기 (인터넷 불필요)
$ErrorActionPreference = 'Stop'
$Project = Split-Path -Parent $PSScriptRoot
. (Join-Path $Project 'ai\config.ps1')
Set-Location $Project

Write-Host '======================================' -ForegroundColor Cyan
Write-Host '  예비군 길잡이 - 시연 시작' -ForegroundColor Cyan
Write-Host '======================================' -ForegroundColor Cyan

# 1) 로컬 AI (없거나 실패해도 사이트는 '검색 모드'로 동작)
if (Test-Path $OllamaExe) {
    try { & (Join-Path $Project 'ai\start-ai.ps1') }
    catch { Write-Warn2 "AI를 켜지 못했어요. 사이트는 검색 모드로 동작합니다. ($($_.Exception.Message))" }
} else {
    Write-Warn2 'AI가 설치되지 않았어요. 사이트는 검색 모드로 동작합니다. (설치: 1_처음_설치.bat)'
}

# 2) 웹
if (-not (Test-Path (Join-Path $Project 'node_modules'))) {
    Write-Warn2 "웹 패키지가 없어요. '1_처음_설치.bat' 을 먼저 실행하세요."
    exit 1
}
Write-Step '웹 빌드 (최신 코드 반영)'
& npm.cmd run build
if ($LASTEXITCODE -ne 0) { throw '빌드 실패' }

Write-Step '브라우저 열기 → http://localhost:4173'
Write-Host '  같은 와이파이의 휴대폰은 아래 Network 주소로 접속하세요.'
Write-Host '  끝내려면 이 창을 닫고 3_AI_끄기.bat 을 실행하세요.' -ForegroundColor Yellow
& npm.cmd run preview -- --open
