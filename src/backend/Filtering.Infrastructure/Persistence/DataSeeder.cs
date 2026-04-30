using Filtering.Application.Abstractions;
using Filtering.Domain.Entities;
using Filtering.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace Filtering.Infrastructure.Persistence;

public sealed class DataSeeder
{
    private readonly ApplicationDbContext _db;
    private readonly ISecurityService _security;

    public DataSeeder(ApplicationDbContext db, ISecurityService security)
    {
        _db = db;
        _security = security;
    }

    public async Task SeedAsync(CancellationToken ct = default)
    {
        if (await _db.Users.AnyAsync(ct))
        {
            return;
        }

        var org = new Organization
        {
            Name = "Default Organization",
            CreatedBy = "seed"
        };
        _db.Organizations.Add(org);

        var policy = new Policy
        {
            Name = "Default Strict Policy",
            Organization = org,
            StrictMode = true,
            IsLocked = false,
            CreatedBy = "seed"
        };
        _db.Policies.Add(policy);

        _db.Users.Add(new User
        {
            Organization = org,
            Email = "admin@local",
            DisplayName = "Platform Admin",
            PasswordHash = _security.HashSecret("ChangeMe123!"),
            Role = AdminRole.SuperAdmin,
            CreatedBy = "seed"
        });

        await _db.SaveChangesAsync(ct);
    }
}
