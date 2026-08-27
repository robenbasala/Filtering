#Requires -RunAsAdministrator
param(
    [ValidateSet("LaptopTest", "LaptopTest.Full")]
    [string]$EnvironmentName = "LaptopTest",
    [string]$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path,
    [string]$ApiBaseUrl = ""
)

$ErrorActionPreference = "Stop"

$clientProject = Join-Path $RepoRoot "src\client\Filtering.Client.Service\Filtering.Client.Service.csproj"
if (-not (Test-Path $clientProject)) {
    throw "Client project not found: $clientProject"
}

$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
    [Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    throw "Run this script in an elevated PowerShell window (Administrator)."
}

if ($EnvironmentName -eq "LaptopTest.Full") {
    Write-Warning "Full mode enables anti-bypass (DNS lock, DoH block, VPN process kill). Test on a spare laptop."
}

$env:DOTNET_ENVIRONMENT = $EnvironmentName
if ($ApiBaseUrl) {
    $env:Client__ApiBaseUrl = $ApiBaseUrl
}

Write-Host "Starting Filtering Client Service with DOTNET_ENVIRONMENT=$EnvironmentName"
Write-Host "Dry-run is OFF — Windows Firewall rules will be applied."
Write-Host "Press Ctrl+C to stop. Then run Reset-FilteringNetwork.ps1 if needed."
Write-Host ""

Push-Location $RepoRoot
try {
    dotnet run --project $clientProject
} finally {
    Pop-Location
}
