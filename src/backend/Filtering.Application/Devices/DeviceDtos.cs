using Filtering.Domain.Enums;

namespace Filtering.Application.Devices;

public sealed record DeviceRegisterRequest(string ActivationCode, string DeviceName, string DeviceIdentifier);
public sealed record DeviceRegistrationResponse(Guid Id, string DeviceName, string DeviceIdentifier, DeviceStatus Status, DateTime LastSyncAtUtc, string DeviceToken);
public sealed record DeviceResponse(Guid Id, string DeviceName, string DeviceIdentifier, DeviceStatus Status, DateTime LastSyncAtUtc);
public sealed record ForceSyncResponse(Guid DeviceId, bool Enqueued, DateTime RequestedAtUtc);
