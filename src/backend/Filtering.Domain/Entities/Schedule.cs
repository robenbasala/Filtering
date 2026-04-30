using Filtering.Domain.Common;

namespace Filtering.Domain.Entities;

public sealed class Schedule : AuditableEntity
{
    public Guid PolicyId { get; set; }
    public Policy? Policy { get; set; }
    public string Name { get; set; } = string.Empty;
    public string CronExpression { get; set; } = "0 0 * * *";
    public bool Enabled { get; set; } = true;
}
