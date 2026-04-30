using Filtering.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Filtering.Application.Abstractions;

public interface IApplicationDbContext
{
    DbSet<User> Users { get; }
    DbSet<Device> Devices { get; }
    DbSet<Organization> Organizations { get; }
    DbSet<Policy> Policies { get; }
    DbSet<WhitelistRule> WhitelistRules { get; }
    DbSet<BlacklistRule> BlacklistRules { get; }
    DbSet<AccessRequest> AccessRequests { get; }
    DbSet<ActivityLog> ActivityLogs { get; }
    DbSet<DeviceCommand> DeviceCommands { get; }
    DbSet<ImageFilterSetting> ImageFilterSettings { get; }
    DbSet<Schedule> Schedules { get; }
    DbSet<Subscription> Subscriptions { get; }
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
