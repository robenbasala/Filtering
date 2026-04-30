using System.Net.Http.Json;
using Filtering.Client.Core;

namespace Filtering.Client.Service;

public sealed class PolicyApiClient
{
    private readonly HttpClient _httpClient;
    private readonly ClientOptions _options;
    private readonly EncryptedCredentialStore _credentialStore;

    public PolicyApiClient(
        HttpClient httpClient,
        Microsoft.Extensions.Options.IOptions<ClientOptions> options,
        EncryptedCredentialStore credentialStore)
    {
        _httpClient = httpClient;
        _options = options.Value;
        _credentialStore = credentialStore;
        _httpClient.BaseAddress = new Uri(_options.ApiBaseUrl.TrimEnd('/') + "/");
    }

    public async Task<SignedPolicyResponse?> FetchPolicyAsync(CancellationToken ct)
    {
        var credentials = await _credentialStore.GetAsync(ct);
        if (credentials is null)
        {
            return null;
        }

        using var request = new HttpRequestMessage(HttpMethod.Get, $"devices/{credentials.DeviceId}/policy");
        request.Headers.Add("X-Device-Token", credentials.DeviceToken);
        using var response = await _httpClient.SendAsync(request, ct);
        if (!response.IsSuccessStatusCode)
        {
            return null;
        }

        return await response.Content.ReadFromJsonAsync<SignedPolicyResponse>(cancellationToken: ct);
    }

    public async Task<IReadOnlyCollection<DeviceCommand>> FetchCommandsAsync(CancellationToken ct)
    {
        var credentials = await _credentialStore.GetAsync(ct);
        if (credentials is null)
        {
            return Array.Empty<DeviceCommand>();
        }

        using var request = new HttpRequestMessage(HttpMethod.Get, $"devices/{credentials.DeviceId}/commands");
        request.Headers.Add("X-Device-Token", credentials.DeviceToken);
        using var response = await _httpClient.SendAsync(request, ct);
        if (!response.IsSuccessStatusCode)
        {
            return Array.Empty<DeviceCommand>();
        }

        return await response.Content.ReadFromJsonAsync<DeviceCommand[]>(cancellationToken: ct) ?? Array.Empty<DeviceCommand>();
    }

    public async Task AckCommandAsync(Guid commandId, bool success, string? error, CancellationToken ct)
    {
        var credentials = await _credentialStore.GetAsync(ct);
        if (credentials is null)
        {
            return;
        }

        using var request = new HttpRequestMessage(HttpMethod.Post, $"devices/{credentials.DeviceId}/commands/{commandId}/ack");
        request.Headers.Add("X-Device-Token", credentials.DeviceToken);
        request.Content = JsonContent.Create(new { success, error });
        await _httpClient.SendAsync(request, ct);
    }
}
