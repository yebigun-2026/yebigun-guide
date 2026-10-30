# '1_처음_설치.bat' 이 실행하는 스크립트: 웹 패키지 설치 + (선택) 로컬 AI 설치
$ErrorActionPreference = 'Stop'
$Project = Split-Path -Parent $PSScriptRoot
. (Join-Path $Project 'ai\config.ps1')
Set-Location $Project

function Add-NodeToPath {
    $candidates = @(
        (Join-Path $env:ProgramFiles 'nodejs'),
        (Join-Path ${env:ProgramFiles(x86)} 'nodejs'),
        (Join-Path $env:LOCALAPPDATA 'Programs\nodejs')
    ) | Where-Object { $_ -and (Test-Path (Join-Path $_ 'node.exe')) }
    foreach ($dir in $candidates) {
        if ($env:Path -notlike "*$dir*") { $env:Path = "$dir;$env:Path" }
    }
}

function Install-NodeLts {
    Write-Step 'Node.js 가 없어 자동 설치를 시도합니다 (관리자 권한이 필요할 수 있어요)'

    # 1) winget
    if (Get-Command winget -ErrorAction SilentlyContinue) {
        Write-Host '  winget 으로 Node.js LTS 설치 중...'
        try {
            & winget install --id OpenJS.NodeJS.LTS -e --accept-package-agreements --accept-source-agreements --disable-interactivity
            Add-NodeToPath
            if (Get-Command node -ErrorAction SilentlyContinue) {
                Write-Ok "Node.js $(node -v) 설치 완료 (winget)"
                return $true
            }
        } catch {
            Write-Warn2 "winget 설치 실패: $($_.Exception.Message)"
        }
        Write-Warn2 'winget 직후 node 를 못 찾았어요. MSI 로 다시 시도합니다.'
    } else {
        Write-Warn2 'winget 이 없어요. MSI 로 설치합니다.'
    }

    # 2) 공식 LTS MSI
    $msiUrl = 'https://nodejs.org/dist/v22.14.0/node-v22.14.0-x64.msi'
    $msi = Join-Path $env:TEMP 'nodejs-lts-setup.msi'
    Write-Host "  MSI 다운로드 중... ($msiUrl)"
    try {
        & curl.exe -L --fail --retry 3 -o $msi $msiUrl
        if ($LASTEXITCODE -ne 0) { throw 'curl 다운로드 실패' }
    } catch {
        Write-Warn2 "MSI 다운로드 실패: $($_.Exception.Message)"
        return $false
    }

    Write-Host '  MSI 설치 중... (잠시 기다려 주세요)'
    $p = Start-Process -FilePath 'msiexec.exe' -ArgumentList @('/i', "`"$msi`"", '/qn', '/norestart') -Wait -PassThru
    Remove-Item -Force $msi -ErrorAction SilentlyContinue
    if ($p.ExitCode -ne 0 -and $p.ExitCode -ne 3010) {
        Write-Warn2 "msiexec 종료 코드: $($p.ExitCode) (관리자 권한으로 다시 실행해 보세요)"
    }
    Add-NodeToPath
    if (Get-Command node -ErrorAction SilentlyContinue) {
        Write-Ok "Node.js $(node -v) 설치 완료 (MSI)"
        return $true
    }
    return $false
}

function Read-YesNo($prompt) {
    while ($true) {
        $ans = Read-Host $prompt
        if ($ans -match '^[Yy]') { return $true }
        if ($ans -match '^[Nn]') { return $false }
        Write-Host '  Y 또는 N 을 입력하세요.' -ForegroundColor Yellow
    }
}

Write-Step '웹 실행 도구(Node.js) 확인'
Add-NodeToPath
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    if (-not (Install-NodeLts)) {
        Write-Warn2 'Node.js 자동 설치에 실패했어요. https://nodejs.org 에서 LTS 를 설치한 뒤 이 창을 닫고 다시 실행하세요.'
        exit 1
    }
}
Write-Ok "Node.js $(node -v)"

# package-lock.json 이 있으면 'npm ci' 로 팀원 모두 같은 버전을 설치 (실패하면 npm install 로 재시도)
if (Test-Path (Join-Path $Project 'package-lock.json')) {
    Write-Step '웹 패키지 설치 (npm ci, 잠금 파일 기준)'
    & npm.cmd ci
    if ($LASTEXITCODE -ne 0) {
        Write-Warn2 'npm ci 실패 → npm install 로 다시 시도합니다.'
        & npm.cmd install
    }
} else {
    Write-Step '웹 패키지 설치 (npm install)'
    & npm.cmd install
}
if ($LASTEXITCODE -ne 0) { throw '웹 패키지 설치 실패' }
Write-Ok '웹 패키지 설치 완료'

Write-Step '시연용 웹 빌드 (npm run build)'
& npm.cmd run build
if ($LASTEXITCODE -ne 0) { throw '빌드 실패' }
Write-Ok '빌드 완료 (dist 폴더)'

Write-Host ''
Write-Host '======================================' -ForegroundColor Cyan
Write-Host '  로컬 AI (카카오 Kanana) 설치 여부' -ForegroundColor Cyan
Write-Host '======================================' -ForegroundColor Cyan
Write-Host '  · 모델 약 4.9GB + 실행 엔진 (설치 중 디스크 여유 권장 13GB)'
Write-Host '  · 예상 시간: 회선에 따라 약 10~40분 (이미 있으면 건너뜀)'
Write-Host '  · 설치하지 않아도 웹·검색 모드는 동작합니다.'
Write-Host '  · 나중에 훈령 AI 상담 화면의 「검색 모드」에서 받을 수도 있어요.'
Write-Host ''
if (Read-YesNo 'Kanana(로컬 AI)를 지금 설치할까요? [Y/N]') {
    & (Join-Path $Project 'ai\setup-ai.ps1')
} else {
    Write-Ok 'AI 설치를 건너뛰었어요. 웹만 준비되었습니다.'
    Write-Host "시연할 때는 '2_시연_시작.bat' 을 실행하세요." -ForegroundColor Green
}
