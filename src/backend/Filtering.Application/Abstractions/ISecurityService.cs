namespace Filtering.Application.Abstractions;

public interface ISecurityService
{
    string HashSecret(string value);
    bool VerifySecret(string value, string hash);
    string GenerateJwt(Guid userId, string email, string role, Guid organizationId);
}
