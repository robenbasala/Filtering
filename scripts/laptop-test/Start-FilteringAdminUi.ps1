param(
    [string]$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
)

$ErrorActionPreference = "Stop"
$adminUi = Join-Path $RepoRoot "src\admin-ui"

if (-not (Test-Path (Join-Path $adminUi "node_modules"))) {
    Push-Location $adminUi
    npm install
    Pop-Location
}

Write-Host "Starting admin UI at http://localhost:5174 ..."
Start-Process -FilePath "npm" -ArgumentList @("run", "dev") -WorkingDirectory $adminUi
