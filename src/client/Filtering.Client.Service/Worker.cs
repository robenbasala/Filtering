namespace Filtering.Client.Service;

public class Worker : BackgroundService
{
    private readonly ILogger<Worker> _logger;
    private readonly PolicySyncOrchestrator _syncOrchestrator;

    public Worker(ILogger<Worker> logger, PolicySyncOrchestrator syncOrchestrator)
    {
        _logger = logger;
        _syncOrchestrator = syncOrchestrator;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        await _syncOrchestrator.ApplyFailClosedAtStartupAsync(stoppingToken);

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await _syncOrchestrator.SyncPolicyAsync(stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Policy sync failed; fail-closed enforcement remains active.");
            }

            await Task.Delay(TimeSpan.FromSeconds(60), stoppingToken);
        }
    }
}
