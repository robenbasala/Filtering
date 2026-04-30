using Filtering.Domain.Enums;

namespace Filtering.Application.ImageFiltering;

public sealed record UpsertImageFilterSettingRequest(
    bool Enabled,
    ImageFilterMode Mode,
    double NsfwThreshold,
    double SkinSensitivity,
    double PersonConfidence,
    int BlurStrength);

public sealed record ImageFilterSettingResponse(
    Guid Id,
    Guid OrganizationId,
    Guid? PolicyId,
    Guid? DeviceId,
    bool Enabled,
    ImageFilterMode Mode,
    double NsfwThreshold,
    double SkinSensitivity,
    double PersonConfidence,
    int BlurStrength);
