using System.Runtime.Versioning;
using System.Security.Cryptography;
using System.Text.Json;

namespace Filtering.Client.Service;

[SupportedOSPlatform("windows")]
public sealed class EncryptedCredentialStore
{
    private readonly ClientOptions _options;
    private readonly SemaphoreSlim _lock = new(1, 1);
    private DeviceCredentials? _cached;

    public EncryptedCredentialStore(Microsoft.Extensions.Options.IOptions<ClientOptions> options)
    {
        _options = options.Value;
    }

    public async Task<DeviceCredentials?> GetAsync(CancellationToken ct)
    {
        if (_cached is not null)
        {
            return _cached;
        }

        await _lock.WaitAsync(ct);
        try
        {
            if (_cached is not null)
            {
                return _cached;
            }

            if (!File.Exists(_options.CredentialCachePath))
            {
                return null;
            }

            var encrypted = await File.ReadAllBytesAsync(_options.CredentialCachePath, ct);
            var raw = ProtectedData.Unprotect(encrypted, null, DataProtectionScope.LocalMachine);
            var json = System.Text.Encoding.UTF8.GetString(raw);
            _cached = JsonSerializer.Deserialize<DeviceCredentials>(json);
            return _cached;
        }
        finally
        {
            _lock.Release();
        }
    }

    public async Task SaveAsync(DeviceCredentials credentials, CancellationToken ct)
    {
        await _lock.WaitAsync(ct);
        try
        {
            var dir = Path.GetDirectoryName(_options.CredentialCachePath);
            if (!string.IsNullOrWhiteSpace(dir))
            {
                Directory.CreateDirectory(dir);
            }

            var json = JsonSerializer.Serialize(credentials);
            var encrypted = ProtectedData.Protect(System.Text.Encoding.UTF8.GetBytes(json), null, DataProtectionScope.LocalMachine);
            await File.WriteAllBytesAsync(_options.CredentialCachePath, encrypted, ct);
            _cached = credentials;
        }
        finally
        {
            _lock.Release();
        }
    }
}
