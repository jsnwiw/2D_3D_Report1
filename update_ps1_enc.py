# -*- coding: utf-8 -*-

run_demo_content = '''# PowerShell 스크립트: run_demo.ps1
# 3D & 2D 인터랙티브 데이터 분석 시스템 원클릭 시연 런처
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

$Port = 8000
$ProjectDir = $PSScriptRoot
$PythonPath = "C:\\Users\\ii768\\AppData\\Local\\Python\\bin\\python.exe"
if (-not (Test-Path $PythonPath)) {
    $PythonPath = "python"
}

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "🚀 3D & 2D 데이터 분석 시스템 [라이브 발표 시연 모드]" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "• 프로젝트 경로: $ProjectDir" -ForegroundColor Gray
Write-Host "• 로컬 서버 포트: http://localhost:$Port" -ForegroundColor Gray
Write-Host "• 시연 URL: http://localhost:$Port/desktop/desktop.html?demo=true" -ForegroundColor Yellow
Write-Host "----------------------------------------------------------" -ForegroundColor DarkGray
Write-Host "브라우저를 자동으로 실행합니다... (종료하려면 Ctrl+C를 누르세요)" -ForegroundColor White

$script = {
    param($url)
    Start-Sleep -Milliseconds 1200
    Start-Process $url
}
Start-Job -ScriptBlock $script -ArgumentList "http://localhost:$Port/desktop/desktop.html?demo=true" | Out-Null

Set-Location $ProjectDir
& $PythonPath -m http.server $Port
'''

create_ppt_content = '''# PowerShell 스크립트: create_ppt.ps1
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

$PythonPath = "C:\\Users\\ii768\\AppData\\Local\\Python\\bin\\python.exe"
if (-not (Test-Path $PythonPath)) {
    $PythonPath = "python"
}

Write-Host "📊 2D_3D_Report1 PPTX 자동 생성을 시작합니다..." -ForegroundColor Cyan
& $PythonPath (Join-Path $PSScriptRoot "create_ppt.py")
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ PPT 생성이 완료되었습니다!" -ForegroundColor Green
    $outputFile = Join-Path $PSScriptRoot "2D_3D_Report_발표자료.pptx"
    Write-Host "📂 파일 경로: $outputFile" -ForegroundColor Yellow
} else {
    Write-Host "❌ PPT 생성 중 오류가 발생했습니다." -ForegroundColor Red
}
'''

with open(r"C:\Users\ii768\.gemini\antigravity\scratch\2D_3D_Report1\run_demo.ps1", "w", encoding="utf-8-sig") as f:
    f.write(run_demo_content)

with open(r"C:\Users\ii768\.gemini\antigravity\scratch\2D_3D_Report1\create_ppt.ps1", "w", encoding="utf-8-sig") as f:
    f.write(create_ppt_content)

print("ps1 scripts written in UTF-8-SIG.")
