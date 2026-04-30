using Filtering.Domain.Common;

namespace Filtering.Domain.Entities;

public sealed class ActivityLog : AuditableEntity
{
    public Guid? DeviceId { get; set; }
    public Device? Device { get; set; }
    public string EventType { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string MetadataJson { get; set; } = "{}";
    public DateTime OccurredAtUtc { get; set; } = DateTime.UtcNow;
}
