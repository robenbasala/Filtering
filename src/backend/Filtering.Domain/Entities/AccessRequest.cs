using Filtering.Domain.Common;
using Filtering.Domain.Enums;

namespace Filtering.Domain.Entities;

public sealed class AccessRequest : AuditableEntity
{
    public Guid DeviceId { get; set; }
    public Device? Device { get; set; }
    public string Url { get; set; } = string.Empty;
    public string Reason { get; set; } = string.Empty;
    public AccessRequestStatus Status { get; set; } = AccessRequestStatus.Pending;
    public DateTime? ApprovedUntilUtc { get; set; }
}
