namespace Filtering.Client.Service;

public sealed class ClientOptions
{
    public string ApiBaseUrl { get; set; } = "https://localhost:5001/api";
    public string PolicySigningKey { get; set; } = "DEV_ONLY_CHANGE_POLICY_HMAC_KEY";
    public string ActivationCode { get; set; } = string.Empty;
    public string DeviceIdentifier { get; set; } = string.Empty;
    public string DeviceName { get; set; } = string.Empty;
    public string CredentialCachePath { get; set; } = "device.credentials";
    public string PolicyCachePath { get; set; } = "policy.cache";
    public bool DryRunFirewall { get; set; } = true;
    public int DnsRefreshMinutes { get; set; } = 5;
    public bool EnableAntiBypass { get; set; } = true;
    public bool KillBypassProcesses { get; set; } = true;
    public string LocalDnsIp { get; set; } = "127.0.0.1";
}
