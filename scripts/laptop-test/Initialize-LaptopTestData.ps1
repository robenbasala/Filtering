param(
    [string]$ApiBaseUrl = "http://localhost:5083/api",
    [string]$AdminEmail = "admin@local",
    [string]$AdminPassword = "ChangeMe123!",
    [string]$ActivationCode = "DEV-PAIR-12345",
    [string]$DeviceName = "",
    [string]$DeviceIdentifier = "",
    [string[]]$AllowDomains = @("wikipedia.org", "www.wikipedia.org", "learn.microsoft.com")
)

$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($DeviceName)) {
    $DeviceName = $env:COMPUTERNAME
}
if ([string]::IsNullOrWhiteSpace($DeviceIdentifier)) {
    $DeviceIdentifier = $env:COMPUTERNAME
}

function Wait-ApiReady {
    param([string]$Base, [int]$MaxSeconds = 90)
    $deadline = (Get-Date).AddSeconds($MaxSeconds)
    while ((Get-Date) -lt $deadline) {
        try {
            $root = ($Base -replace "/api$", "")
            Invoke-WebRequest -Uri "$root/swagger/index.html" -UseBasicParsing -TimeoutSec 5 | Out-Null
            return
        } catch {
            Start-Sleep -Seconds 2
        }
    }
    throw "API not reachable at $Base within ${MaxSeconds}s. Start Filtering.Api first."
}

Wait-ApiReady -Base $ApiBaseUrl

$loginBody = @{ email = $AdminEmail; password = $AdminPassword } | ConvertTo-Json
$login = Invoke-RestMethod -Uri "$ApiBaseUrl/auth/login" -Method POST -ContentType "application/json" -Body $loginBody
$headers = @{ Authorization = "Bearer $($login.accessToken)" }

$policies = Invoke-RestMethod -Uri "$ApiBaseUrl/policies" -Headers $headers
if (-not $policies -or $policies.Count -eq 0) {
    throw "No policies found. Ensure API seeded the database."
}
$policyId = $policies[0].id
Write-Host "Using policy: $($policies[0].name) ($policyId)"

$existingRules = Invoke-RestMethod -Uri "$ApiBaseUrl/whitelist" -Headers $headers
$existingValues = @($existingRules | ForEach-Object { $_.value.ToLowerInvariant() })

foreach ($domain in $AllowDomains) {
    if ($existingValues -contains $domain.ToLowerInvariant()) {
        Write-Host "Whitelist already has: $domain"
        continue
    }

    $body = @{
        policyId = $policyId
        ruleType = 0
        value = $domain
        includeSubdomains = $true
        expiresAtUtc = $null
    } | ConvertTo-Json

    Invoke-RestMethod -Uri "$ApiBaseUrl/whitelist" -Method POST -Headers $headers -ContentType "application/json" -Body $body | Out-Null
    Write-Host "Added whitelist: $domain"
}

$registerBody = @{
    activationCode = $ActivationCode
    deviceName = $DeviceName
    deviceIdentifier = $DeviceIdentifier
} | ConvertTo-Json

$registration = Invoke-RestMethod -Uri "$ApiBaseUrl/devices/register" -Method POST -ContentType "application/json" -Body $registerBody
$deviceId = $registration.id
Write-Host "Device registered: $deviceId ($($registration.deviceName))"

$assignBody = @{ policyId = $policyId } | ConvertTo-Json
Invoke-RestMethod -Uri "$ApiBaseUrl/devices/$deviceId/assign-policy" -Method POST -Headers $headers -ContentType "application/json" -Body $assignBody | Out-Null
Write-Host "Policy assigned to device."

@{
    ApiBaseUrl = $ApiBaseUrl
    PolicyId = $policyId
    DeviceId = $deviceId
    DeviceIdentifier = $DeviceIdentifier
    AllowDomains = $AllowDomains
} | ConvertTo-Json -Depth 4
