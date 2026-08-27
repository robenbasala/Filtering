# Start Fundraising Portal (run from project root)
# If backend fails to connect, run Enable-SqlExpressTcp.ps1 as Administrator first.

$root = Split-Path -Parent $PSScriptRoot

Write-Host "Starting Fundraising Portal..." -ForegroundColor Cyan

# Check TCP port
$tcpOk = Get-NetTCPConnection -LocalPort 1433 -State Listen -ErrorAction SilentlyContinue
if (-not $tcpOk) {
    Write-Host ""
    Write-Host "WARNING: SQL Express TCP (port 1433) is not enabled." -ForegroundColor Yellow
    Write-Host "Prisma requires TCP. Run as Administrator:" -ForegroundColor Yellow
    Write-Host "  $root\scripts\Enable-SqlExpressTcp.ps1" -ForegroundColor White
    Write-Host ""
}

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; npm run dev" -WindowStyle Normal
Start-Sleep -Seconds 2
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; npm run dev" -WindowStyle Normal

Write-Host "Backend:  http://localhost:5000" -ForegroundColor Green
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Green
Write-Host "Login:    fundraiser@example.com / Fundraiser123!" -ForegroundColor Green
