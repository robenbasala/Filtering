param(
    [string]$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
)

$ErrorActionPreference = "Stop"
$env:ASPNETCORE_ENVIRONMENT = "Development"

$apiProject = Join-Path $RepoRoot "src\backend\Filtering.Api\Filtering.Api.csproj"
if (-not (Test-Path $apiProject)) {
    throw "API project not found: $apiProject"
}

Write-Host "Starting API at http://localhost:5083 ..."
Start-Process -FilePath "dotnet" -ArgumentList @("run", "--project", $apiProject, "--launch-profile", "http") -WorkingDirectory $RepoRoot
