# '2_시연_시작.bat' 이 실행하는 스크립트: (선택) 로컬 AI → 웹 빌드 → 브라우저
# 창을 닫거나 Ctrl+C 하면 AI·감시 프로그램도 함께 종료됩니다.
$ErrorActionPreference = 'Stop'
$Project = Split-Path -Parent $PSScriptRoot
. (Join-Path $Project 'ai\config.ps1')
Set-Location $Project

function Read-YesNo($prompt) {
    while ($true) {
        $ans = Read-Host $prompt
        if ($ans -match '^[Yy]') { return $true }
        if ($ans -match '^[Nn]') { return $false }
        Write-Host '  Y 또는 N 을 입력하세요.' -ForegroundColor Yellow
    }
}

Write-Host '======================================' -ForegroundColor Cyan
Write-Host '  예비군 길잡이 - 시연 시작' -ForegroundColor Cyan
Write-Host '======================================' -ForegroundColor Cyan

# 1) 로컬 AI (선택) — 없거나 거절해도 사이트는 '검색 모드'로 동작
if (Test-Path $OllamaExe) {
    Write-Host ''
    Write-Host '  GPU가 없으면 자동으로 CPU 모드로 동작합니다 (느릴 수 있음).'
    Write-Host '  나중에 훈령 AI 상담 화면의 「검색 모드」에서도 켤 수 있어요.'
    Write-Host ''
    if (Read-YesNo '로컬 LLM(Kanana)을 지금 실행할까요? [Y/N]') {
        try {
            & (Join-Path $Project 'ai\start-ai.ps1')
        } catch {
            Write-Warn2 "AI를 켜지 못했어요. 사이트는 검색 모드로 동작합니다. ($($_.Exception.Message))"
        }
    } else {
        Write-Ok 'AI를 끄고 검색 모드로 시작합니다. (웹에서 나중에 켤 수 있어요)'
    }
} else {
    Write-Warn2 'AI가 설치되지 않았어요. 사이트는 검색 모드로 동작합니다.'
    Write-Host '  설치: 1_처음_설치.bat 또는 훈령 AI 상담 화면에서 다운로드' -ForegroundColor Yellow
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
Write-Host '  끝내려면 이 창을 닫거나 Ctrl+C 하세요. (AI·웹이 함께 종료됩니다)' -ForegroundColor Yellow

try {
    & npm.cmd run preview -- --open
} finally {
    Write-Host ''
    Write-Step '시연 종료 — 로컬 AI 정리 중'
    try {
        & (Join-Path $Project 'ai\stop-ai.ps1')
    } catch {
        Write-Warn2 "AI 종료 중 오류: $($_.Exception.Message)"
    }
}
