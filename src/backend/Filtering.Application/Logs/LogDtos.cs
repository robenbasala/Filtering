namespace Filtering.Application.Logs;

public sealed record DeviceLogItem(Guid? DeviceId, string EventType, string Message, string MetadataJson, DateTime OccurredAtUtc);
public sealed record BatchLogRequest(IReadOnlyCollection<DeviceLogItem> Entries);
