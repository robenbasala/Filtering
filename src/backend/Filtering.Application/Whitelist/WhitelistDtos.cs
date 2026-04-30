using Filtering.Domain.Enums;

namespace Filtering.Application.Whitelist;

public sealed record CreateWhitelistRuleRequest(Guid PolicyId, RuleType RuleType, string Value, bool IncludeSubdomains, DateTime? ExpiresAtUtc);
public sealed record UpdateWhitelistRuleRequest(RuleType RuleType, string Value, bool IncludeSubdomains, DateTime? ExpiresAtUtc);
public sealed record WhitelistRuleResponse(Guid Id, Guid PolicyId, RuleType RuleType, string Value, bool IncludeSubdomains, DateTime? ExpiresAtUtc);
