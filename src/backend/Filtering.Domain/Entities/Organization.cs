using Filtering.Domain.Common;

namespace Filtering.Domain.Entities;

public sealed class Organization : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public ICollection<User> Users { get; set; } = new List<User>();
    public ICollection<Device> Devices { get; set; } = new List<Device>();
    public ICollection<Policy> Policies { get; set; } = new List<Policy>();
}
