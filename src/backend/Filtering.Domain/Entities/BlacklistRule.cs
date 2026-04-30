using Filtering.Domain.Common;
using Filtering.Domain.Enums;

namespace Filtering.Domain.Entities;

public sealed class BlacklistRule : AuditableEntity
{
    public Guid PolicyId { get; set; }
    public Policy? Policy { get; set; }
    public RuleType RuleType { get; set; }
    public string Value { get; set; } = string.Empty;
}
