using Filtering.Domain.Common;
using Filtering.Domain.Enums;

namespace Filtering.Domain.Entities;

public sealed class User : AuditableEntity
{
    public Guid OrganizationId { get; set; }
    public Organization? Organization { get; set; }
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public AdminRole Role { get; set; } = AdminRole.Viewer;
}
