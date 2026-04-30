using Filtering.Client.Core;

namespace Filtering.Client.Service;

public sealed class PolicySyncOrchestrator
{
    private readonly ILogger<PolicySyncOrchestrator> _logger;
    private readonly IEnforcementEngine _engine;
    private readonly PolicyApiClient _apiClient;
    private readonly EncryptedPolicyCache _policyCache;
    private readonly PolicySignatureValidator _validator;
    private readonly DeviceEnrollmentService _enrollmentService;

    public PolicySyncOrchestrator(
        ILogger<PolicySyncOrchestrator> logger,
        IEnforcementEngine engine,
        PolicyApiClient apiClient,
        EncryptedPolicyCache policyCache,
        PolicySignatureValidator validator,
        DeviceEnrollmentService enrollmentService)
    {
        _logger = logger;
        _engine = engine;
        _apiClient = apiClient;
        _policyCache = policyCache;
        _validator = validator;
        _enrollmentService = enrollmentService;
    }

    public async Task ApplyFailClosedAtStartupAsync(CancellationToken ct)
    {
        _logger.LogWarning("Applying fail-closed baseline network policy.");
        await _engine.ApplyFailClosedAsync(ct);
    }

    public async Task SyncPolicyAsync(CancellationToken ct)
    {
        var enrollment = await _enrollmentService.EnsureEnrolledAsync(ct);
        if (enrollment is null)
        {
            _logger.LogError("Device enrollment unavailable; remaining fail-closed.");
            return;
        }

        var fetchedPolicy = await _apiClient.FetchPolicyAsync(ct);
        if (fetchedPolicy is null)
        {
            _logger.LogWarning("Policy API unavailable; using cached policy if present.");
            fetchedPolicy = await _policyCache.ReadAsync(ct);
            if (fetchedPolicy is null)
            {
                _logger.LogError("No remote or cached policy available. Remaining fail-closed.");
                return;
            }
        }

        if (!_validator.IsValid(fetchedPolicy))
        {
            _logger.LogError("Rejected policy due to invalid signature.");
            return;
        }

        await _policyCache.SaveAsync(fetchedPolicy, ct);
        var policy = new PolicySnapshot(
            fetchedPolicy.PolicyId,
            fetchedPolicy.StrictMode,
            fetchedPolicy.Whitelist.Select(x => x.Value).ToArray(),
            fetchedPolicy.Blacklist.Select(x => x.Value).ToArray(),
            fetchedPolicy.Signature,
            fetchedPolicy.IssuedAtUtc);

        await _engine.ApplyPolicyAsync(policy, ct);

        var commands = await _apiClient.FetchCommandsAsync(ct);
        foreach (var command in commands)
        {
            try
            {
                await _engine.HandleCommandAsync(command, ct);
                await _apiClient.AckCommandAsync(command.Id, true, null, ct);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to handle command {commandId}", command.Id);
                await _apiClient.AckCommandAsync(command.Id, false, ex.Message, ct);
            }
        }

        _logger.LogInformation("Policy sync tick completed at {timeUtc}.", DateTime.UtcNow);
    }
}
