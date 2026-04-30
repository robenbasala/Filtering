using Filtering.Domain.Common;
using Filtering.Domain.Enums;

namespace Filtering.Domain.Entities;

public sealed class ImageFilterSetting : AuditableEntity
{
    public Guid OrganizationId { get; set; }
    public Organization? Organization { get; set; }
    public Guid? PolicyId { get; set; }
    public Policy? Policy { get; set; }
    public Guid? DeviceId { get; set; }
    public Device? Device { get; set; }
    public ImageFilterMode Mode { get; set; } = ImageFilterMode.OffensiveBlur;
    public bool Enabled { get; set; } = true;
    public double NsfwThreshold { get; set; } = 0.65;
    public double SkinSensitivity { get; set; } = 0.5;
    public double PersonConfidence { get; set; } = 0.55;
    public int BlurStrength { get; set; } = 24;
}
