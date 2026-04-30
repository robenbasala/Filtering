using Filtering.Application.Abstractions;
using Filtering.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Filtering.Infrastructure.Persistence;

public sealed class ApplicationDbContext : DbContext, IApplicationDbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<Device> Devices => Set<Device>();
    public DbSet<Organization> Organizations => Set<Organization>();
    public DbSet<Policy> Policies => Set<Policy>();
    public DbSet<WhitelistRule> WhitelistRules => Set<WhitelistRule>();
    public DbSet<BlacklistRule> BlacklistRules => Set<BlacklistRule>();
    public DbSet<AccessRequest> AccessRequests => Set<AccessRequest>();
    public DbSet<ActivityLog> ActivityLogs => Set<ActivityLog>();
    public DbSet<DeviceCommand> DeviceCommands => Set<DeviceCommand>();
    public DbSet<Schedule> Schedules => Set<Schedule>();
    public DbSet<Subscription> Subscriptions => Set<Subscription>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Organization>()
            .HasIndex(x => x.Name);

        modelBuilder.Entity<User>()
            .HasIndex(x => x.Email)
            .IsUnique();
        modelBuilder.Entity<User>()
            .Property(x => x.Email)
            .HasMaxLength(255);

        modelBuilder.Entity<Device>()
            .HasIndex(x => x.DeviceIdentifier)
            .IsUnique();

        modelBuilder.Entity<WhitelistRule>()
            .HasIndex(x => new { x.PolicyId, x.Value });
        modelBuilder.Entity<BlacklistRule>()
            .HasIndex(x => new { x.PolicyId, x.Value });

        modelBuilder.Entity<ActivityLog>()
            .HasIndex(x => x.OccurredAtUtc);
        modelBuilder.Entity<DeviceCommand>()
            .HasIndex(x => new { x.DeviceId, x.Status, x.CreatedAtUtc });

        modelBuilder.Entity<Policy>()
            .HasMany(x => x.WhitelistRules)
            .WithOne(x => x.Policy)
            .HasForeignKey(x => x.PolicyId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Policy>()
            .HasMany(x => x.BlacklistRules)
            .WithOne(x => x.Policy)
            .HasForeignKey(x => x.PolicyId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
