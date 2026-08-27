param(
    [ValidateSet("LaptopTest", "LaptopTest.Full")]
    [string]$ClientEnvironment = "LaptopTest",
    [switch]$SkipUi,
    [switch]$SkipInitialize,
    [string]$ApiBaseUrl = "http://localhost:5083/api"
)

$ErrorActionPreference = "Stop"
$repoRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..")

Write-Host "=== Filtering laptop test launcher ===" -ForegroundColor Cyan
Write-Host "Repo: $repoRoot"
Write-Host ""

& (Join-Path $PSScriptRoot "Start-FilteringApi.ps1") -RepoRoot $repoRoot
if (-not $SkipUi) {
    & (Join-Path $PSScriptRoot "Start-FilteringAdminUi.ps1") -RepoRoot $repoRoot
}

if (-not $SkipInitialize) {
    Write-Host ""
    Write-Host "Preparing whitelist + device + policy assignment..." -ForegroundColor Yellow
    & (Join-Path $PSScriptRoot "Initialize-LaptopTestData.ps1") -ApiBaseUrl $ApiBaseUrl
}

Write-Host ""
Write-Host "Next step (REQUIRED — elevated PowerShell):" -ForegroundColor Green
Write-Host "  .\scripts\laptop-test\Start-FilteringClient.ps1 -EnvironmentName $ClientEnvironment"
Write-Host ""
Write-Host "Emergency rollback (elevated):" -ForegroundColor Yellow
Write-Host "  .\scripts\laptop-test\Reset-FilteringNetwork.ps1"
Write-Host ""
Write-Host "Full guide: docs\laptop-full-test-fa.md"
