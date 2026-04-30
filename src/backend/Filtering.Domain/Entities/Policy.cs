using Filtering.Domain.Common;

namespace Filtering.Domain.Entities;

public sealed class Policy : AuditableEntity
{
    public Guid OrganizationId { get; set; }
    public Organization? Organization { get; set; }
    public string Name { get; set; } = string.Empty;
    public bool StrictMode { get; set; } = true;
    public bool IsLocked { get; set; }
    public ICollection<WhitelistRule> WhitelistRules { get; set; } = new List<WhitelistRule>();
    public ICollection<BlacklistRule> BlacklistRules { get; set; } = new List<BlacklistRule>();
}
