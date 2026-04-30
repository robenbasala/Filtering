using Filtering.Application.Abstractions;
using Filtering.Application.Services;
using Filtering.Infrastructure.Persistence;
using Filtering.Infrastructure.Security;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Filtering.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddDbContext<ApplicationDbContext>(options =>
            options.UseSqlServer(configuration.GetConnectionString("SqlServer")));
        services.AddScoped<IApplicationDbContext>(provider => provider.GetRequiredService<ApplicationDbContext>());
        services.AddScoped<ISecurityService, SecurityService>();
        services.AddScoped<PhaseOneService>();
        services.AddScoped<DataSeeder>();

        return services;
    }
}
