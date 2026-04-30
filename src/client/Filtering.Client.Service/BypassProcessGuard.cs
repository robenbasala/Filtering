using System.Diagnostics;

namespace Filtering.Client.Service;

public sealed class BypassProcessGuard
{
    private static readonly string[] BlockedProcessNames =
    {
        "openvpn",
        "wireguard",
        "protonvpn",
        "nordvpn",
        "expressvpn",
        "surfshark",
        "psiphon",
        "ultrasurf",
        "tor",
        "torbrowser",
        "v2ray",
        "clash",
        "fiddler",
        "mitmproxy"
    };

    private readonly ILogger<BypassProcessGuard> _logger;
    private readonly ClientOptions _options;

    public BypassProcessGuard(
        ILogger<BypassProcessGuard> logger,
        Microsoft.Extensions.Options.IOptions<ClientOptions> options)
    {
        _logger = logger;
        _options = options.Value;
    }

    public Task ScanAndBlockAsync(CancellationToken ct)
    {
        if (!_options.EnableAntiBypass)
        {
            return Task.CompletedTask;
        }

        foreach (var process in Process.GetProcesses())
        {
            if (ct.IsCancellationRequested)
            {
                break;
            }

            try
            {
                var name = process.ProcessName.ToLowerInvariant();
                if (!BlockedProcessNames.Any(x => name.Contains(x, StringComparison.OrdinalIgnoreCase)))
                {
                    continue;
                }

                _logger.LogWarning("Detected suspected bypass process: {name} (pid: {pid})", process.ProcessName, process.Id);
                if (_options.KillBypassProcesses && !_options.DryRunFirewall)
                {
                    process.Kill(entireProcessTree: true);
                    _logger.LogWarning("Terminated bypass process: {name} (pid: {pid})", process.ProcessName, process.Id);
                }
            }
            catch (Exception ex)
            {
                _logger.LogDebug(ex, "Skipping process scan entry due to access restrictions.");
            }
        }

        return Task.CompletedTask;
    }
}
