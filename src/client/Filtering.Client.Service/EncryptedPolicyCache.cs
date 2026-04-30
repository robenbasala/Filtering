using System.Security.Cryptography;
using System.Text.Json;
using Filtering.Client.Core;
using System.Runtime.Versioning;

namespace Filtering.Client.Service;

[SupportedOSPlatform("windows")]
public sealed class EncryptedPolicyCache
{
    private readonly ClientOptions _options;

    public EncryptedPolicyCache(Microsoft.Extensions.Options.IOptions<ClientOptions> options)
    {
        _options = options.Value;
    }

    public async Task SaveAsync(SignedPolicyResponse policy, CancellationToken ct)
    {
        var dir = Path.GetDirectoryName(_options.PolicyCachePath);
        if (!string.IsNullOrWhiteSpace(dir))
        {
            Directory.CreateDirectory(dir);
        }

        var json = JsonSerializer.Serialize(policy);
        var raw = System.Text.Encoding.UTF8.GetBytes(json);
        var encrypted = ProtectedData.Protect(raw, null, DataProtectionScope.LocalMachine);
        await File.WriteAllBytesAsync(_options.PolicyCachePath, encrypted, ct);
    }

    public async Task<SignedPolicyResponse?> ReadAsync(CancellationToken ct)
    {
        if (!File.Exists(_options.PolicyCachePath))
        {
            return null;
        }

        var encrypted = await File.ReadAllBytesAsync(_options.PolicyCachePath, ct);
        var raw = ProtectedData.Unprotect(encrypted, null, DataProtectionScope.LocalMachine);
        var json = System.Text.Encoding.UTF8.GetString(raw);
        return JsonSerializer.Deserialize<SignedPolicyResponse>(json);
    }
}
