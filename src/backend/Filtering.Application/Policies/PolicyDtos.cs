using Filtering.Domain.Enums;

namespace Filtering.Application.Policies;

public sealed record PolicySnapshotResponse(
    Guid PolicyId,
    string Name,
    bool StrictMode,
    IReadOnlyCollection<RuleDto> Whitelist,
    IReadOnlyCollection<RuleDto> Blacklist,
    string Signature,
    DateTime IssuedAtUtc);

public sealed record RuleDto(Guid Id, RuleType RuleType, string Value, bool IncludeSubdomains, DateTime? ExpiresAtUtc);
public sealed record CreatePolicyRequest(string Name, bool StrictMode, bool IsLocked);
