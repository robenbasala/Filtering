using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Filtering.Client.Core;

namespace Filtering.Client.Service;

public sealed class PolicySignatureValidator
{
    private readonly ClientOptions _options;

    public PolicySignatureValidator(Microsoft.Extensions.Options.IOptions<ClientOptions> options)
    {
        _options = options.Value;
    }

    public bool IsValid(SignedPolicyResponse policy)
    {
        var canonicalPayload = JsonSerializer.Serialize(new
        {
            policy.PolicyId,
            policy.Name,
            policy.StrictMode,
            policy.Whitelist,
            policy.Blacklist,
            policy.IssuedAtUtc
        });

        using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(_options.PolicySigningKey));
        var expected = Convert.ToHexString(hmac.ComputeHash(Encoding.UTF8.GetBytes(canonicalPayload)));
        return string.Equals(expected, policy.Signature, StringComparison.OrdinalIgnoreCase);
    }
}
