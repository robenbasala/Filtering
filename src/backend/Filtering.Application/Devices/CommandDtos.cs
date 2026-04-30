using Filtering.Domain.Enums;

namespace Filtering.Application.Devices;

public sealed record DeviceCommandResponse(Guid Id, DeviceCommandType CommandType, string PayloadJson, DateTime CreatedAtUtc);
public sealed record AckDeviceCommandRequest(bool Success, string? Error);
