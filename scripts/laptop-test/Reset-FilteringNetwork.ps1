#Requires -RunAsAdministrator
<#
.SYNOPSIS
Emergency rollback for Filtering client firewall/DNS experiments on Windows.
#>
$ErrorActionPreference = "Stop"

Write-Host "Removing Filtering firewall rules..."
$ruleNames = @("Filtering-Allow", "Filtering-Block", "Filtering-DoH-Block")
foreach ($name in $ruleNames) {
    netsh advfirewall firewall delete rule name="$name" | Out-Null
}

Write-Host "Restoring default outbound policy (allow outbound)..."
netsh advfirewall set allprofiles firewallpolicy blockinbound,allowoutbound | Out-Null

Write-Host "Resetting adapter DNS to DHCP..."
Get-NetAdapter -Physical | ForEach-Object {
    try {
        Set-DnsClientServerAddress -InterfaceAlias $_.Name -ResetServerAddresses -ErrorAction Stop
        Write-Host "  DNS reset: $($_.Name)"
    } catch {
        Write-Warning "  Could not reset DNS on $($_.Name): $($_.Exception.Message)"
    }
}

Write-Host "Done. Re-test connectivity (browser ping, etc.)."
