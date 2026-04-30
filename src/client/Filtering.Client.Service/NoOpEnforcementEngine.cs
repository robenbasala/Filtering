using Filtering.Client.Core;

namespace Filtering.Client.Service;

public sealed class NoOpEnforcementEngine : IEnforcementEngine
{
    private readonly ILogger<NoOpEnforcementEngine> _logger;

    public NoOpEnforcementEngine(ILogger<NoOpEnforcementEngine> logger)
    {
        _logger = logger;
    }

    public Task ApplyFailClosedAsync(CancellationToken ct)
    {
        _logger.LogWarning("Fail-closed placeholder applied. Replace with WFP/firewall lock-down implementation in Phase 2.");
        return Task.CompletedTask;
    }

    public Task ApplyPolicyAsync(PolicySnapshot policy, CancellationToken ct)
    {
        _logger.LogInformation("Applying policy {policyId}. Allowed domains: {count}.", policy.PolicyId, policy.AllowedDomains.Count);
        return Task.CompletedTask;
    }

    public Task HandleCommandAsync(DeviceCommand command, CancellationToken ct)
    {
        _logger.LogInformation("Received command {commandType} ({commandId}) in no-op engine.", command.CommandType, command.Id);
        return Task.CompletedTask;
    }
}
