using Filtering.Client.Service;
using Filtering.Client.Core;

var builder = Host.CreateApplicationBuilder(args);
builder.Services.AddWindowsService(options => options.ServiceName = "Filtering Client Service");
builder.Services.Configure<ClientOptions>(builder.Configuration.GetSection("Client"));
builder.Services.AddSingleton<EncryptedCredentialStore>();
builder.Services.AddSingleton<DnsRuleResolver>();
builder.Services.AddSingleton<BypassProcessGuard>();
builder.Services.AddSingleton<DnsLockdownGuard>();
builder.Services.AddSingleton<DohBlocklistGuard>();
builder.Services.AddHttpClient<DeviceEnrollmentService>();
builder.Services.AddHttpClient<PolicyApiClient>();
builder.Services.AddSingleton<EncryptedPolicyCache>();
builder.Services.AddSingleton<PolicySignatureValidator>();
builder.Services.AddSingleton<IEnforcementEngine, WindowsFirewallEnforcementEngine>();
builder.Services.AddSingleton<PolicySyncOrchestrator>();
builder.Services.AddHostedService<Worker>();
builder.Services.AddHostedService<AntiBypassWorker>();

var host = builder.Build();
host.Run();
