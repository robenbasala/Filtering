using System.Diagnostics;
using Filtering.Client.Core;

namespace Filtering.Client.Service;

public sealed class WindowsFirewallEnforcementEngine : IEnforcementEngine
{
    private readonly ILogger<WindowsFirewallEnforcementEngine> _logger;
    private readonly ClientOptions _options;
    private readonly DnsRuleResolver _resolver;

    public WindowsFirewallEnforcementEngine(
        ILogger<WindowsFirewallEnforcementEngine> logger,
        Microsoft.Extensions.Options.IOptions<ClientOptions> options,
        DnsRuleResolver resolver)
    {
        _logger = logger;
        _options = options.Value;
        _resolver = resolver;
    }

    public async Task ApplyFailClosedAsync(CancellationToken ct)
    {
        // Baseline fail-closed posture at OS level.
        await RunNetshAsync("advfirewall set allprofiles firewallpolicy blockinbound,blockoutbound", ct);
    }

    public async Task ApplyPolicyAsync(PolicySnapshot policy, CancellationToken ct)
    {
        await RunNetshAsync("advfirewall firewall delete rule name=\"Filtering-Allow\"", ct);
        await RunNetshAsync("advfirewall firewall delete rule name=\"Filtering-Block\"", ct);

        var allowedIps = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var blockedIps = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var rule in policy.AllowedDomains.Take(300))
        {
            try
            {
                var resolved = await _resolver.ResolveAsync(rule, ct);
                foreach (var ip in resolved) allowedIps.Add(ip);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "DNS resolution failed for allow-rule {rule}", rule);
            }
        }

        foreach (var rule in policy.BlockedDomains.Take(300))
        {
            try
            {
                var resolved = await _resolver.ResolveAsync(rule, ct);
                foreach (var ip in resolved) blockedIps.Add(ip);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "DNS resolution failed for block-rule {rule}", rule);
            }
        }

        foreach (var blockedIp in blockedIps)
        {
            allowedIps.Remove(blockedIp);
        }

        if (blockedIps.Count > 0)
        {
            var blockIps = string.Join(",", blockedIps.Take(1000));
            await RunNetshAsync($"advfirewall firewall add rule name=\"Filtering-Block\" dir=out action=block remoteip={blockIps} enable=yes", ct);
        }

        if (policy.StrictMode && allowedIps.Count == 0)
        {
            _logger.LogWarning("No allow-list IPs resolved; remaining fail-closed.");
            return;
        }

        var remoteIpArgument = string.Join(",", allowedIps.Take(1000));
        if (!string.IsNullOrWhiteSpace(remoteIpArgument))
        {
            await RunNetshAsync($"advfirewall firewall add rule name=\"Filtering-Allow\" dir=out action=allow remoteip={remoteIpArgument} enable=yes", ct);
        }
        _logger.LogInformation("Applied {count} allow-list IPs to firewall.", allowedIps.Count);
    }

    public async Task HandleCommandAsync(DeviceCommand command, CancellationToken ct)
    {
        switch (command.CommandType)
        {
            case "ForceSync":
                _logger.LogInformation("Received force-sync command {commandId}", command.Id);
                return;
            case "LockDevice":
                _logger.LogWarning("Received lock-device command {commandId}; enforcing fail-closed.", command.Id);
                await ApplyFailClosedAsync(ct);
                return;
            default:
                _logger.LogWarning("Unknown command {commandType}", command.CommandType);
                return;
        }
    }

    private async Task RunNetshAsync(string arguments, CancellationToken ct)
    {
        if (_options.DryRunFirewall)
        {
            _logger.LogWarning("DRY RUN netsh {arguments}", arguments);
            return;
        }

        _logger.LogInformation("Applying LIVE firewall: netsh {arguments}", arguments);

        var process = new Process
        {
            StartInfo = new ProcessStartInfo
            {
                FileName = "netsh",
                Arguments = arguments,
                CreateNoWindow = true,
                UseShellExecute = false
            }
        };
        process.Start();
        await process.WaitForExitAsync(ct);
        if (process.ExitCode != 0)
        {
            throw new InvalidOperationException($"netsh failed with exit code {process.ExitCode}");
        }
    }
}
