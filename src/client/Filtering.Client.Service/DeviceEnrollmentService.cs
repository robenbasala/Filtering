using System.Net.Http.Json;

namespace Filtering.Client.Service;

public sealed class DeviceEnrollmentService
{
    private readonly HttpClient _httpClient;
    private readonly ClientOptions _options;
    private readonly EncryptedCredentialStore _credentialStore;
    private readonly ILogger<DeviceEnrollmentService> _logger;

    public DeviceEnrollmentService(
        HttpClient httpClient,
        Microsoft.Extensions.Options.IOptions<ClientOptions> options,
        EncryptedCredentialStore credentialStore,
        ILogger<DeviceEnrollmentService> logger)
    {
        _httpClient = httpClient;
        _options = options.Value;
        _credentialStore = credentialStore;
        _logger = logger;
        _httpClient.BaseAddress = new Uri(_options.ApiBaseUrl.TrimEnd('/') + "/");
    }

    public async Task<DeviceCredentials?> EnsureEnrolledAsync(CancellationToken ct)
    {
        var existing = await _credentialStore.GetAsync(ct);
        if (existing is not null)
        {
            return existing;
        }

        if (string.IsNullOrWhiteSpace(_options.ActivationCode))
        {
            _logger.LogWarning("No activation code configured; cannot auto-enroll device.");
            return null;
        }

        var request = new RegisterDeviceRequest(
            _options.ActivationCode,
            string.IsNullOrWhiteSpace(_options.DeviceName) ? Environment.MachineName : _options.DeviceName,
            string.IsNullOrWhiteSpace(_options.DeviceIdentifier) ? Environment.MachineName : _options.DeviceIdentifier);

        var response = await _httpClient.PostAsJsonAsync("devices/register", request, ct);
        if (!response.IsSuccessStatusCode)
        {
            _logger.LogError("Device enrollment failed with status code {status}", response.StatusCode);
            return null;
        }

        var payload = await response.Content.ReadFromJsonAsync<RegisterDeviceResponse>(cancellationToken: ct);
        if (payload is null || string.IsNullOrWhiteSpace(payload.DeviceToken))
        {
            _logger.LogError("Device enrollment response was invalid.");
            return null;
        }

        var credentials = new DeviceCredentials(payload.Id, payload.DeviceToken);
        await _credentialStore.SaveAsync(credentials, ct);
        _logger.LogInformation("Device enrolled successfully with id {deviceId}.", payload.Id);
        return credentials;
    }

    private sealed record RegisterDeviceRequest(string ActivationCode, string DeviceName, string DeviceIdentifier);
    private sealed record RegisterDeviceResponse(Guid Id, string DeviceToken);
}
