# PowerShell 스크립트: run_demo.ps1
# 3D & 2D 인터랙티브 데이터 분석 시스템 라이브 발표 런처
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

$Port = 8000
$ProjectDir = $PSScriptRoot
$PythonPath = "C:\Users\ii768\AppData\Local\Python\bin\python.exe"
if (-not (Test-Path $PythonPath)) {
    $PythonPath = "python"
}

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "🚀 3D & 2D 데이터 분석 시스템 [라이브 발표 모드]" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "• 프로젝트 경로: $ProjectDir" -ForegroundColor Gray
Write-Host "• 로컬 서버 포트: http://localhost:$Port" -ForegroundColor Gray
Write-Host "• 서비스 URL: http://localhost:$Port/desktop/desktop.html" -ForegroundColor Yellow
Write-Host "  (상단 바의 '🎬 발표 시연' 버튼을 누르면 시연이 시작됩니다)" -ForegroundColor DarkCyan
Write-Host "----------------------------------------------------------" -ForegroundColor DarkGray
Write-Host "브라우저를 자동으로 실행합니다... (종료하려면 Ctrl+C를 누르세요)" -ForegroundColor White

$script = {
    param($url)
    Start-Sleep -Milliseconds 1200
    Start-Process $url
}
Start-Job -ScriptBlock $script -ArgumentList "http://localhost:$Port/desktop/desktop.html" | Out-Null

Set-Location $ProjectDir
& $PythonPath -m http.server $Port
