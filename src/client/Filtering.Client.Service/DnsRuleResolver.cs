using System.Net;

namespace Filtering.Client.Service;

public sealed class DnsRuleResolver
{
    private readonly ClientOptions _options;
    private readonly Dictionary<string, (DateTime ExpiresAtUtc, IReadOnlyCollection<string> Ips)> _cache = new(StringComparer.OrdinalIgnoreCase);

    public DnsRuleResolver(Microsoft.Extensions.Options.IOptions<ClientOptions> options)
    {
        _options = options.Value;
    }

    public async Task<IReadOnlyCollection<string>> ResolveAsync(string rawRule, CancellationToken ct)
    {
        var ips = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var domain in ExpandDomainRule(rawRule))
        {
            var resolved = await ResolveDomainWithCacheAsync(domain, ct);
            foreach (var ip in resolved)
            {
                ips.Add(ip);
            }
        }

        return ips.ToArray();
    }

    private async Task<IReadOnlyCollection<string>> ResolveDomainWithCacheAsync(string domain, CancellationToken ct)
    {
        if (_cache.TryGetValue(domain, out var hit) && hit.ExpiresAtUtc > DateTime.UtcNow)
        {
            return hit.Ips;
        }

        var addresses = await Dns.GetHostAddressesAsync(domain, ct);
        var ips = addresses
            .Where(x => x.AddressFamily is System.Net.Sockets.AddressFamily.InterNetwork or System.Net.Sockets.AddressFamily.InterNetworkV6)
            .Select(x => x.ToString())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToArray();

        _cache[domain] = (DateTime.UtcNow.AddMinutes(Math.Max(1, _options.DnsRefreshMinutes)), ips);
        return ips;
    }

    private static IEnumerable<string> ExpandDomainRule(string value)
    {
        var normalized = value.Trim().ToLowerInvariant();
        if (string.IsNullOrWhiteSpace(normalized))
        {
            yield break;
        }

        if (Uri.TryCreate(normalized, UriKind.Absolute, out var uri) && !string.IsNullOrWhiteSpace(uri.Host))
        {
            normalized = uri.Host.ToLowerInvariant();
        }

        if (normalized.StartsWith("*."))
        {
            var baseDomain = normalized[2..];
            yield return baseDomain;
            yield return $"www.{baseDomain}";
            yield break;
        }

        yield return normalized;
    }
}
