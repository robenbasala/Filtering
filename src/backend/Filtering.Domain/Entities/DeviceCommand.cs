using Filtering.Domain.Common;
using Filtering.Domain.Enums;

namespace Filtering.Domain.Entities;

public sealed class DeviceCommand : AuditableEntity
{
    public Guid DeviceId { get; set; }
    public Device? Device { get; set; }
    public DeviceCommandType CommandType { get; set; }
    public string PayloadJson { get; set; } = "{}";
    public DeviceCommandStatus Status { get; set; } = DeviceCommandStatus.Pending;
    public DateTime? DeliveredAtUtc { get; set; }
    public DateTime? AcknowledgedAtUtc { get; set; }
    public string? Error { get; set; }
}
