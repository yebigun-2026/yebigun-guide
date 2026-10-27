# '1_처음_설치.bat' 이 실행하는 스크립트: 웹 패키지 설치 + 로컬 AI 설치 (인터넷 필요, 최초 1회)
$ErrorActionPreference = 'Stop'
$Project = Split-Path -Parent $PSScriptRoot
. (Join-Path $Project 'ai\config.ps1')
Set-Location $Project

Write-Step '웹 실행 도구(Node.js) 확인'
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Warn2 'Node.js 가 없어요. https://nodejs.org 에서 LTS 버전을 설치한 뒤 다시 실행하세요.'
    exit 1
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

& (Join-Path $Project 'ai\setup-ai.ps1')
