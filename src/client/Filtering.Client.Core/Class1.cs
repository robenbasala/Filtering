namespace Filtering.Client.Core;

public sealed record PolicySnapshot(
    Guid PolicyId,
    bool StrictMode,
    IReadOnlyCollection<string> AllowedDomains,
    IReadOnlyCollection<string> BlockedDomains,
    string Signature,
    DateTime RetrievedAtUtc);

public sealed record SignedPolicyResponse(
    Guid PolicyId,
    string Name,
    bool StrictMode,
    IReadOnlyCollection<PolicyRule> Whitelist,
    IReadOnlyCollection<PolicyRule> Blacklist,
    string Signature,
    DateTime IssuedAtUtc);

public sealed record PolicyRule(string Value);
public sealed record DeviceCommand(Guid Id, string CommandType, string PayloadJson, DateTime CreatedAtUtc);

public interface IEnforcementEngine
{
    Task ApplyFailClosedAsync(CancellationToken ct);
    Task ApplyPolicyAsync(PolicySnapshot policy, CancellationToken ct);
    Task HandleCommandAsync(DeviceCommand command, CancellationToken ct);
}
