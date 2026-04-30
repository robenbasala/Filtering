using System.Diagnostics;
using System.Net.NetworkInformation;

namespace Filtering.Client.Service;

public sealed class DnsLockdownGuard
{
    private readonly ILogger<DnsLockdownGuard> _logger;
    private readonly ClientOptions _options;

    public DnsLockdownGuard(
        ILogger<DnsLockdownGuard> logger,
        Microsoft.Extensions.Options.IOptions<ClientOptions> options)
    {
        _logger = logger;
        _options = options.Value;
    }

    public async Task EnforceAsync(CancellationToken ct)
    {
        if (!_options.EnableAntiBypass)
        {
            return;
        }

        var adapters = NetworkInterface.GetAllNetworkInterfaces()
            .Where(x => x.OperationalStatus == OperationalStatus.Up)
            .Where(x => x.NetworkInterfaceType is not NetworkInterfaceType.Loopback and not NetworkInterfaceType.Tunnel)
            .Select(x => x.Name)
            .Distinct(StringComparer.OrdinalIgnoreCase);

        foreach (var adapter in adapters)
        {
            var args = $"interface ipv4 set dnsservers name=\"{adapter}\" static {_options.LocalDnsIp} primary";
            await RunNetshAsync(args, ct);
        }
    }

    private async Task RunNetshAsync(string arguments, CancellationToken ct)
    {
        if (_options.DryRunFirewall)
        {
            _logger.LogWarning("DRY RUN netsh {arguments}", arguments);
            return;
        }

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
            _logger.LogWarning("DNS lockdown command failed: {arguments} exit={exitCode}", arguments, process.ExitCode);
        }
    }
}
