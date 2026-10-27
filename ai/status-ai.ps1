# 로컬 AI 상태 확인: 서버 켜짐 여부, 모델이 그래픽카드에 올라간 비율, 간단한 속도 측정
. (Join-Path $PSScriptRoot 'config.ps1')
Write-Step 'AI 서버'
$log = Join-Path $AiDir 'ollama.log'
if (-not (Test-Ollama)) {
    Write-Warn2 "꺼져 있어요. '2_시연_시작.bat' 으로 켜세요."
    if (Test-Path $log) { Write-Host '  --- 마지막 AI 기록 (ollama.log) ---'; Get-Content $log -Tail 15 -Encoding UTF8 | ForEach-Object { Write-Host "  $_" } }
    return
}
Write-Ok "켜져 있어요 ($OllamaHost)"
Write-Step '그래픽카드 사용 상태'
Show-AiStatus
if (Test-Path $log) {
    $gpu = Select-String -Path $log -Pattern 'offloaded .* layers to GPU|CUDA|no compatible GPUs' -Encoding UTF8 | Select-Object -Last 3
    foreach ($g in $gpu) { Write-Host "  [기록] $($g.Line.Trim())" }
}
Write-Step '속도 측정 (짧은 답변 생성)'
$body = @{ model = $ModelName; stream = $false; prompt = '예비군 훈련 준비물 세 가지를 한 줄로 말해줘.'; options = @{ num_ctx = $NumCtx; num_predict = 60 } } | ConvertTo-Json -Depth 4
try {
    $r = Invoke-RestMethod -Uri "http://$OllamaHost/api/generate" -Method Post -Body ([Text.Encoding]::UTF8.GetBytes($body)) -ContentType 'application/json; charset=utf-8' -TimeoutSec 300
    $tps = if ($r.eval_duration) { $r.eval_count / ($r.eval_duration / 1e9) } else { 0 }
    Write-Host "  답변: $($r.response)"
    Write-Ok ("생성 속도 {0:N1} 토큰/초 (GPU 정상이면 보통 20 이상, CPU면 5 이하)" -f $tps)
    Show-AiStatus
} catch { Write-Warn2 "측정 실패: $($_.Exception.Message)" }
