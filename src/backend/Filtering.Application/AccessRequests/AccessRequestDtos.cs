using Filtering.Domain.Enums;

namespace Filtering.Application.AccessRequests;

public sealed record CreateAccessRequest(Guid DeviceId, string Url, string Reason);
public sealed record ApproveAccessRequest(DateTime? ApprovedUntilUtc);
public sealed record AccessRequestResponse(Guid Id, Guid DeviceId, string Url, string Reason, AccessRequestStatus Status, DateTime? ApprovedUntilUtc);
