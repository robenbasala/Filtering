# Run as Administrator
$ErrorActionPreference = 'Stop'

$instance = 'MSSQL17.SQLEXPRESS'
$tcpPath = "HKLM:\SOFTWARE\Microsoft\Microsoft SQL Server\$instance\MSSQLServer\SuperSocketNetLib\Tcp"

Write-Host "Enabling TCP/IP on port 1433 for SQL Express..." -ForegroundColor Cyan

# Enable the TCP protocol itself (parent key must be Enabled=1)
Set-ItemProperty -Path $tcpPath -Name Enabled -Value 1
Write-Host "  Enabled TCP protocol"

Get-ChildItem $tcpPath | Where-Object { $_.PSChildName -match '^IP\d+$' } | ForEach-Object {
    Set-ItemProperty -Path $_.PSPath -Name Enabled -Value 1
    Set-ItemProperty -Path $_.PSPath -Name TcpPort -Value '1433'
    Set-ItemProperty -Path $_.PSPath -Name TcpDynamicPorts -Value ''
    Write-Host "  Configured $($_.PSChildName)"
}

Set-ItemProperty -Path "$tcpPath\IPAll" -Name TcpPort -Value '1433'
Set-ItemProperty -Path "$tcpPath\IPAll" -Name TcpDynamicPorts -Value ''

Write-Host "Restarting SQL Express service..."
Restart-Service 'MSSQL$SQLEXPRESS' -Force
Start-Service SQLBrowser -ErrorAction SilentlyContinue

Start-Sleep -Seconds 5

$listening = netstat -ano | Select-String ':1433.*LISTENING'
if ($listening) {
    Write-Host "SUCCESS: SQL Express is listening on port 1433" -ForegroundColor Green
    $listening | ForEach-Object { Write-Host "  $_" }
} else {
    Write-Host "WARNING: Port 1433 not detected. Open SQL Server Configuration Manager manually." -ForegroundColor Yellow
}
