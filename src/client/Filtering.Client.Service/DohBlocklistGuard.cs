using System.Diagnostics;

namespace Filtering.Client.Service;

public sealed class DohBlocklistGuard
{
    private static readonly string[] KnownDohDomains =
    {
        "dns.google",
        "cloudflare-dns.com",
        "mozilla.cloudflare-dns.com",
        "dns.quad9.net",
        "doh.opendns.com",
        "dns.nextdns.io"
    };

    private readonly DnsRuleResolver _resolver;
    private readonly ClientOptions _options;
    private readonly ILogger<DohBlocklistGuard> _logger;

    public DohBlocklistGuard(
        DnsRuleResolver resolver,
        Microsoft.Extensions.Options.IOptions<ClientOptions> options,
        ILogger<DohBlocklistGuard> logger)
    {
        _resolver = resolver;
        _options = options.Value;
        _logger = logger;
    }

    public async Task EnforceAsync(CancellationToken ct)
    {
        if (!_options.EnableAntiBypass)
        {
            return;
        }

        var blockedIps = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var domain in KnownDohDomains)
        {
            try
            {
                var ips = await _resolver.ResolveAsync(domain, ct);
                foreach (var ip in ips)
                {
                    blockedIps.Add(ip);
                }
            }
            catch (Exception ex)
            {
                _logger.LogDebug(ex, "Unable to resolve DoH domain {domain}", domain);
            }
        }

        await RunNetshAsync("advfirewall firewall delete rule name=\"Filtering-DoH-Block\"", ct);
        if (blockedIps.Count == 0)
        {
            return;
        }

        var ipList = string.Join(",", blockedIps.Take(500));
        await RunNetshAsync($"advfirewall firewall add rule name=\"Filtering-DoH-Block\" dir=out action=block remoteip={ipList} enable=yes", ct);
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
    }
}
