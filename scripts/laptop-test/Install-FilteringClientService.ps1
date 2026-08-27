#Requires -RunAsAdministrator
param(
    [ValidateSet("LaptopTest", "LaptopTest.Full")]
    [string]$EnvironmentName = "LaptopTest",
    [string]$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path,
    [string]$InstallDir = "C:\Program Files\Filtering\Client"
)

$ErrorActionPreference = "Stop"
$serviceName = "Filtering Client Service"

$clientProject = Join-Path $RepoRoot "src\client\Filtering.Client.Service\Filtering.Client.Service.csproj"
New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null

Write-Host "Publishing client to $InstallDir ..."
dotnet publish $clientProject -c Release -o $InstallDir

$envFile = Join-Path $InstallDir "service.env"
@(
    "DOTNET_ENVIRONMENT=$EnvironmentName"
) | Set-Content -Path $envFile -Encoding UTF8

$exePath = Join-Path $InstallDir "Filtering.Client.Service.exe"
if (-not (Test-Path $exePath)) {
    throw "Published executable not found: $exePath"
}

$launcher = Join-Path $InstallDir "Run-FilteringClient.cmd"
@(
    "@echo off",
    "set DOTNET_ENVIRONMENT=$EnvironmentName",
    "`"$exePath`""
) | Set-Content -Path $launcher -Encoding ASCII

$binPath = "cmd.exe /c `"$launcher`""
$existing = Get-Service -Name $serviceName -ErrorAction SilentlyContinue
if ($existing) {
    if ($existing.Status -eq "Running") {
        Stop-Service -Name $serviceName -Force
    }
    sc.exe delete $serviceName | Out-Null
    Start-Sleep -Seconds 2
}

Write-Host "Creating Windows service $serviceName ..."
sc.exe create $serviceName binPath= $binPath start= auto DisplayName= "Filtering Client Service" | Out-Null

Write-Host "Starting service..."
Start-Service -Name $serviceName
Get-Service -Name $serviceName
