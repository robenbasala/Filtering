namespace Filtering.Client.Service;

public sealed class AntiBypassWorker : BackgroundService
{
    private readonly ILogger<AntiBypassWorker> _logger;
    private readonly BypassProcessGuard _processGuard;
    private readonly DnsLockdownGuard _dnsLockdownGuard;
    private readonly DohBlocklistGuard _dohBlocklistGuard;
    private readonly ClientOptions _options;

    public AntiBypassWorker(
        ILogger<AntiBypassWorker> logger,
        BypassProcessGuard processGuard,
        DnsLockdownGuard dnsLockdownGuard,
        DohBlocklistGuard dohBlocklistGuard,
        Microsoft.Extensions.Options.IOptions<ClientOptions> options)
    {
        _logger = logger;
        _processGuard = processGuard;
        _dnsLockdownGuard = dnsLockdownGuard;
        _dohBlocklistGuard = dohBlocklistGuard;
        _options = options.Value;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        if (!_options.EnableAntiBypass)
        {
            _logger.LogInformation("Anti-bypass worker is disabled.");
            return;
        }

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await _dnsLockdownGuard.EnforceAsync(stoppingToken);
                await _dohBlocklistGuard.EnforceAsync(stoppingToken);
                await _processGuard.ScanAndBlockAsync(stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Anti-bypass enforcement cycle failed.");
            }

            await Task.Delay(TimeSpan.FromSeconds(30), stoppingToken);
        }
    }
}
