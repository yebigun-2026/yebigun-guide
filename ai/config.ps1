# ============================================================
#  로컬 AI 공통 설정 (setup-ai / start-ai / stop-ai 가 함께 사용)
#  - 모든 파일은 이 ai 폴더 안에만 저장됩니다. (PC 전역 설치 없음)
# ============================================================

$AiDir      = $PSScriptRoot
$ProjectDir = Split-Path -Parent $AiDir

# --- Ollama (AI 실행 엔진, 설치 없이 쓰는 압축판) ---
$OllamaVersion = 'v0.40.11'
$OllamaZipUrl  = "https://github.com/ollama/ollama/releases/download/$OllamaVersion/ollama-windows-amd64.zip"

# --- 국산 모델: 카카오 Kanana 1.5 8B Instruct (Apache 2.0, 상업 이용 가능) ---
#     4비트 양자화(Q4_K_M, 약 4.9GB) → RTX 4050 (6GB) 에 맞는 크기
$GgufName  = 'kanana-1.5-8b-instruct-2505.Q4_K_M.gguf'
$GgufUrl   = "https://huggingface.co/mradermacher/kanana-1.5-8b-instruct-2505-GGUF/resolve/main/$GgufName"
$ModelName = 'kanana-yebigun'

# --- 포트: PC에 따로 설치된 Ollama(11434)와 겹치지 않게 11435 사용 ---
#     바꾸면 vite.config.js 의 OLLAMA 주소도 같이 바꾸세요.
$OllamaPort = 11435
$OllamaHost = "127.0.0.1:$OllamaPort"

# --- 문맥 길이: src/data/llm.json 의 numCtx 와 반드시 같게 (다르면 질문마다 모델을 다시 올림) ---
#     6GB 그래픽카드에 모델(4.9GB) + 대화 메모리가 함께 들어가도록 3072 로 설정
$NumCtx = 3072

$RuntimeDir  = Join-Path $AiDir 'runtime'
$OllamaExe   = Join-Path $RuntimeDir 'ollama.exe'
$StoreDir    = Join-Path $AiDir 'store'
$GgufDir     = Join-Path $AiDir 'gguf'
$DownloadDir = Join-Path $AiDir 'downloads'

function Write-Step($msg) { Write-Host ''; Write-Host "▶ $msg" -ForegroundColor Cyan }
function Write-Ok($msg)   { Write-Host "  √ $msg" -ForegroundColor Green }
function Write-Warn2($msg){ Write-Host "  ! $msg" -ForegroundColor Yellow }

function Set-OllamaEnv {
    $env:OLLAMA_MODELS     = $StoreDir      # 모델 저장 위치를 프로젝트 안으로
    $env:OLLAMA_HOST       = $OllamaHost
    $env:OLLAMA_KEEP_ALIVE = '-1'           # 모델을 절대 내리지 않음 (시연 중 유지)
    $env:OLLAMA_ORIGINS    = '*'
    # 그래픽카드 메모리 절약 (6GB에 모델 전체를 올리기 위함)
    $env:OLLAMA_NUM_PARALLEL       = '1'     # 동시 질문 1개만 → 대화 메모리 1인분만 확보
    $env:OLLAMA_MAX_LOADED_MODELS  = '1'
    $env:OLLAMA_FLASH_ATTENTION    = '1'     # 메모리 효율 계산 방식
    $env:OLLAMA_KV_CACHE_TYPE      = 'q8_0'  # 대화 메모리 절반 크기로 압축
    # 내부 엔진(llama-server)의 '이전 대화 저장(prompt cache, 최대 8GB RAM)' 끄기
    # → 남은 RAM이 적은 노트북에서 두 번째 질문부터 엔진이 꺼지던 문제 완화
    $env:LLAMA_ARG_CACHE_RAM       = '0'
}

# 모델이 그래픽카드(GPU)에 얼마나 올라가 있는지 표시 (ollama ps)
function Show-AiStatus {
    try {
        $ps = Invoke-RestMethod -Uri "http://$OllamaHost/api/ps" -TimeoutSec 3
    } catch { Write-Warn2 'AI 서버가 꺼져 있어요.'; return }
    $m = $ps.models | Where-Object { $_.name -like "$ModelName*" } | Select-Object -First 1
    if (-not $m) { Write-Warn2 '모델이 아직 메모리에 올라가 있지 않아요. (첫 질문 때 올라갑니다)'; return }
    $total = [double]$m.size; $vram = [double]$m.size_vram
    $pct = if ($total -gt 0) { [math]::Round($vram / $total * 100) } else { 0 }
    Write-Host ("  모델 크기 {0:N1}GB 중 그래픽카드에 {1:N1}GB ({2}%) / 문맥 {3}" -f ($total/1GB), ($vram/1GB), $pct, $m.context_length)
    if ($pct -ge 99) { Write-Ok '100% 그래픽카드(GPU)에서 실행 중 — 정상' }
    elseif ($pct -gt 0) { Write-Warn2 "일부($([int](100-$pct))%)가 CPU에서 실행 중이라 느릴 수 있어요. 다른 프로그램(게임, PyCharm 학습, 크롬 탭 등)을 닫고 3_AI_끄기 → 2_시연_시작 을 다시 실행하세요." }
    else { Write-Warn2 '그래픽카드를 쓰지 못하고 CPU로만 실행 중이에요. NVIDIA 드라이버를 확인하세요.' }
}

function Test-Ollama {
    try { Invoke-RestMethod -Uri "http://$OllamaHost/api/tags" -TimeoutSec 2 | Out-Null; return $true }
    catch { return $false }
}

function Test-ModelReady {
    try {
        $tags = Invoke-RestMethod -Uri "http://$OllamaHost/api/tags" -TimeoutSec 3
        return [bool]($tags.models | Where-Object { $_.name -like "$ModelName*" })
    } catch { return $false }
}

function Start-OllamaServer {
    if (Test-Ollama) { Write-Ok "AI 서버가 이미 켜져 있어요 ($OllamaHost)"; return }
    if (-not (Test-Path $OllamaExe)) { throw "AI 엔진이 설치되지 않았어요. 먼저 '1_처음_설치.bat' 을 실행하세요." }
    Set-OllamaEnv
    # 숨김 창으로 실행 (실수로 창을 닫아 AI가 꺼지는 일 방지), 기록은 ai\ollama.log 에 저장
    $log = Join-Path $AiDir 'ollama.log'
    $cmdArgs = '/c ""' + $OllamaExe + '" serve > "' + $log + '" 2>&1"'
    Start-Process -FilePath 'cmd.exe' -ArgumentList $cmdArgs -WorkingDirectory $RuntimeDir -WindowStyle Hidden | Out-Null
    for ($i = 0; $i -lt 60; $i++) {
        Start-Sleep -Milliseconds 500
        if (Test-Ollama) { Write-Ok "AI 서버 시작 ($OllamaHost)"; return }
    }
    throw "AI 서버가 30초 안에 시작되지 않았어요. 기록 파일을 확인하세요: $(Join-Path $AiDir 'ollama.log')"
}

# 중간에 끊겨도 이어받기 가능한 다운로드 (.part → 완료 시 이름 변경)
function Get-BigFile($Url, $OutFile) {
    if (Test-Path $OutFile) { Write-Ok "이미 받아둔 파일: $(Split-Path $OutFile -Leaf)"; return }
    New-Item -ItemType Directory -Force -Path (Split-Path $OutFile) | Out-Null
    $part = "$OutFile.part"
    & curl.exe -L --fail --retry 5 --retry-delay 3 -C - -o $part $Url
    if ($LASTEXITCODE -ne 0) { throw "다운로드 실패 (인터넷 연결을 확인하고 다시 실행하면 이어서 받아요): $Url" }
    Move-Item -Force $part $OutFile
    Write-Ok "다운로드 완료: $(Split-Path $OutFile -Leaf)"
}

# ── 시연 안정화: 우선순위·감시 ─────────────────────────
$WatchdogScript = Join-Path $AiDir 'watchdog.ps1'
$WatchdogPidFile = Join-Path $AiDir 'watchdog.pid'

# 이 프로젝트의 AI 프로세스(ollama, llama-server)를 '높음' 우선순위로
function Set-AiPriority {
    Get-Process -ErrorAction SilentlyContinue |
        Where-Object { $_.Path -and $_.Path.StartsWith($RuntimeDir, [StringComparison]::OrdinalIgnoreCase) } |
        ForEach-Object { try { if ($_.PriorityClass -ne 'High') { $_.PriorityClass = 'High' } } catch {} }
}

function Test-WatchdogRunning {
    if (-not (Test-Path $WatchdogPidFile)) { return $false }
    $wpid = Get-Content $WatchdogPidFile -ErrorAction SilentlyContinue
    return [bool]($wpid -and (Get-Process -Id $wpid -ErrorAction SilentlyContinue))
}

function Start-Watchdog {
    if (Test-WatchdogRunning) { Write-Ok '감시 프로그램이 이미 실행 중이에요'; return }
    $p = Start-Process -FilePath 'powershell.exe' -ArgumentList @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-File', "`"$WatchdogScript`"") -WindowStyle Hidden -PassThru
    Set-Content -Path $WatchdogPidFile -Value $p.Id
    Write-Ok 'AI 감시 시작 (15초마다 점검 → 꺼지면 자동 재시작, 모델 상시 유지, 우선순위 높음)'
}

function Stop-Watchdog {
    if (Test-Path $WatchdogPidFile) {
        $wpid = Get-Content $WatchdogPidFile -ErrorAction SilentlyContinue
        if ($wpid) { Stop-Process -Id $wpid -Force -ErrorAction SilentlyContinue }
        Remove-Item $WatchdogPidFile -Force -ErrorAction SilentlyContinue
    }
}

# 모델을 그래픽카드에 올려두기 (이미 올라가 있으면 즉시 끝남)
function Invoke-Warmup {
    $body = @{ model = $ModelName; prompt = ''; keep_alive = -1; options = @{ num_ctx = $NumCtx } } | ConvertTo-Json -Depth 4
    Invoke-RestMethod -Uri "http://$OllamaHost/api/generate" -Method Post -Body $body -ContentType 'application/json' -TimeoutSec 300 | Out-Null
}
