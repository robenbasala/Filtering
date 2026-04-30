using Filtering.Domain.Common;
using Filtering.Domain.Enums;

namespace Filtering.Domain.Entities;

public sealed class Device : AuditableEntity
{
    public Guid OrganizationId { get; set; }
    public Organization? Organization { get; set; }
    public string DeviceName { get; set; } = string.Empty;
    public string DeviceIdentifier { get; set; } = string.Empty;
    public string ActivationCode { get; set; } = string.Empty;
    public string DeviceTokenHash { get; set; } = string.Empty;
    public DateTime LastSyncAtUtc { get; set; }
    public DeviceStatus Status { get; set; } = DeviceStatus.Offline;
    public Guid? AssignedPolicyId { get; set; }
    public Policy? AssignedPolicy { get; set; }
}
