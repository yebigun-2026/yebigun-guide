# 이 프로젝트의 로컬 AI 끄기 (PC에 따로 설치된 Ollama 는 건드리지 않음)
. (Join-Path $PSScriptRoot 'config.ps1')
Stop-Watchdog   # 감시 프로그램을 먼저 꺼야 AI가 다시 켜지지 않음
$procs = Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.Path -and $_.Path.StartsWith($RuntimeDir, [StringComparison]::OrdinalIgnoreCase) }
if ($procs) { $procs | Stop-Process -Force; Write-Ok 'AI를 껐어요.' } else { Write-Ok '켜져 있는 AI가 없어요.' }
