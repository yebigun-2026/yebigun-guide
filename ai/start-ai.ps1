# 로컬 AI 서버 켜기 + 모델 미리 올려두기 (인터넷 불필요)
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'config.ps1')

Write-Step '로컬 AI 켜기'
Start-OllamaServer
if (-not (Test-ModelReady)) {
    Write-Warn2 "모델($ModelName)이 없어요. '1_처음_설치.bat' 을 먼저 실행하세요. (그동안 사이트는 검색 모드로 동작)"
    return
}
Write-Host '  모델을 그래픽카드에 올리는 중... (처음 한 번 20~60초)'
try {
    Invoke-Warmup
    Write-Ok "AI 준비 완료 ($ModelName)"
} catch {
    Write-Warn2 "모델을 미리 올리지 못했어요. 첫 질문이 조금 느릴 수 있어요. ($($_.Exception.Message))"
}
Set-AiPriority
Start-Watchdog
Show-AiStatus
