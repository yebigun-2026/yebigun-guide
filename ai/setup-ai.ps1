# ============================================================
#  로컬 AI 설치 (최초 1회, 인터넷 필요 / 약 6.5GB 다운로드)
#   1) Ollama 압축판 → ai\runtime
#   2) Kanana 1.5 8B 모델 파일 → ai\gguf
#   3) 모델 등록 → ai\store   (등록 후 원본 gguf 는 삭제해 용량 절약)
#   4) 동작 테스트
# ============================================================
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'config.ps1')

Write-Host '======================================' -ForegroundColor Cyan
Write-Host '  예비군 길잡이 - 로컬 AI 설치' -ForegroundColor Cyan
Write-Host '======================================' -ForegroundColor Cyan

# 0) 디스크 여유 공간 확인 (설치 중 최대 약 13GB 필요)
$drive = (Get-Item $AiDir).PSDrive
$freeGB = [math]::Round($drive.Free / 1GB, 1)
Write-Host "  저장 위치: $AiDir  (여유 공간 ${freeGB}GB)"
if ($freeGB -lt 13 -and -not (Test-Path $OllamaExe)) {
    Write-Warn2 '여유 공간이 13GB 보다 적어요. 설치 중 공간이 부족할 수 있어요.'
}

# 1) Ollama 엔진
Write-Step "1/4 AI 실행 엔진(Ollama $OllamaVersion) 준비"
if (Test-Path $OllamaExe) {
    Write-Ok '이미 설치되어 있어요'
} else {
    $zip = Join-Path $DownloadDir 'ollama-windows-amd64.zip'
    Get-BigFile $OllamaZipUrl $zip
    Write-Host '  압축 푸는 중... (1~3분)'
    New-Item -ItemType Directory -Force -Path $RuntimeDir | Out-Null
    & tar.exe -xf $zip -C $RuntimeDir
    if ($LASTEXITCODE -ne 0 -or -not (Test-Path $OllamaExe)) {
        Expand-Archive -Force -Path $zip -DestinationPath $RuntimeDir
    }
    if (-not (Test-Path $OllamaExe)) { throw '압축을 풀었지만 ollama.exe 를 찾지 못했어요.' }
    Remove-Item -Force $zip
    Write-Ok 'Ollama 준비 완료'
}

# 2) 서버 시작
Write-Step '2/4 AI 서버 시작'
Start-OllamaServer

# 3) 모델 받기 + 등록
Write-Step '3/4 국산 모델 (카카오 Kanana 1.5 8B) 준비'
if (Test-ModelReady) {
    Write-Ok "이미 등록되어 있어요 ($ModelName)"
} else {
    $gguf = Join-Path $GgufDir $GgufName
    Get-BigFile $GgufUrl $gguf
    Write-Host '  모델 등록 중... (1~2분)'
    Set-OllamaEnv
    Push-Location $AiDir
    try { & $OllamaExe create $ModelName -f (Join-Path $AiDir 'Modelfile') }
    finally { Pop-Location }
    if ($LASTEXITCODE -ne 0 -or -not (Test-ModelReady)) { throw '모델 등록에 실패했어요.' }
    Remove-Item -Force $gguf   # ai\store 에 복사되었으므로 원본 삭제 (약 4.9GB 절약)
    Write-Ok "모델 등록 완료 ($ModelName)"
}

# 4) 동작 테스트
Write-Step '4/4 동작 테스트 (첫 실행은 모델을 그래픽카드에 올리느라 20~60초 걸려요)'
$body = @{
    model    = $ModelName
    stream   = $false
    messages = @(@{ role = 'user'; content = '예비군에게 한 문장으로 인사해 주세요.' })
    options  = @{ num_ctx = $NumCtx }
} | ConvertTo-Json -Depth 5
$sw = [Diagnostics.Stopwatch]::StartNew()
$res = Invoke-RestMethod -Uri "http://$OllamaHost/api/chat" -Method Post -Body ([Text.Encoding]::UTF8.GetBytes($body)) -ContentType 'application/json; charset=utf-8' -TimeoutSec 300
$sw.Stop()
Write-Host "  AI 응답: $($res.message.content)" -ForegroundColor White
Write-Ok ("응답 시간 {0:N1}초" -f $sw.Elapsed.TotalSeconds)
Show-AiStatus

Write-Host ''
Write-Host '설치가 끝났어요! 이제 인터넷 없이도 AI가 동작합니다.' -ForegroundColor Green
Write-Host "시연할 때는 '2_시연_시작.bat' 을 실행하세요." -ForegroundColor Green
