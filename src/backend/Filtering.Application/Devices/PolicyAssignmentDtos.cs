namespace Filtering.Application.Devices;

public sealed record AssignPolicyRequest(Guid PolicyId);
public sealed record PolicySummaryResponse(Guid Id, string Name, bool StrictMode);
