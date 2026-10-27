# ============================================================
#  AI 감시 프로그램 (start-ai 가 숨김으로 실행, stop-ai 가 종료)
#  15초마다: 서버 꺼짐 → 재시작 / 모델 내려감 → 다시 올림 / 우선순위 '높음' 유지
#  기록: ai\watchdog.log
# ============================================================
. (Join-Path $PSScriptRoot 'config.ps1')
$wlog = Join-Path $AiDir 'watchdog.log'
function Log($m) { Add-Content -Path $wlog -Value ("{0:yyyy-MM-dd HH:mm:ss} {1}" -f (Get-Date), $m) -Encoding UTF8 }
Log '감시 시작'
while ($true) {
    try {
        if (-not (Test-Ollama)) {
            Log 'AI 서버 응답 없음 → 재시작'
            Start-OllamaServer
            Invoke-Warmup
            Log '재시작 완료'
        } else {
            $ps = Invoke-RestMethod -Uri "http://$OllamaHost/api/ps" -TimeoutSec 5
            if (-not ($ps.models | Where-Object { $_.name -like "$ModelName*" })) {
                Log '모델이 내려가 있음 → 다시 올림'
                Invoke-Warmup
                Log '모델 다시 올림 완료'
            }
        }
        Set-AiPriority
    } catch { Log "점검 중 오류: $($_.Exception.Message)" }
    Start-Sleep -Seconds 15
}
