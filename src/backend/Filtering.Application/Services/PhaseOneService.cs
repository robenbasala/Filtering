using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Filtering.Application.Abstractions;
using Filtering.Application.AccessRequests;
using Filtering.Application.Auth;
using Filtering.Application.Common;
using Filtering.Application.Devices;
using Filtering.Application.ImageFiltering;
using Filtering.Application.Logs;
using Filtering.Application.Policies;
using Filtering.Application.Whitelist;
using Filtering.Domain.Entities;
using Filtering.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace Filtering.Application.Services;

public sealed class PhaseOneService
{
    private readonly IApplicationDbContext _db;
    private readonly ISecurityService _security;
    private readonly string _policySigningKey;
    private readonly string _deviceActivationCode;

    public PhaseOneService(IApplicationDbContext db, ISecurityService security, Microsoft.Extensions.Configuration.IConfiguration configuration)
    {
        _db = db;
        _security = security;
        _policySigningKey = configuration["Security:PolicySigningKey"] ?? "CHANGE_ME_POLICY_SIGNING_KEY";
        _deviceActivationCode = configuration["Security:DeviceActivationCode"] ?? "CHANGE_ME_DEVICE_ACTIVATION_CODE";
    }

    public async Task<Result<LoginResponse>> LoginAsync(LoginRequest request, CancellationToken ct)
    {
        var user = await _db.Users.FirstOrDefaultAsync(x => x.Email == request.Email, ct);
        if (user is null || !_security.VerifySecret(request.Password, user.PasswordHash))
        {
            return Result<LoginResponse>.Fail("Invalid credentials.");
        }

        var token = _security.GenerateJwt(user.Id, user.Email, user.Role.ToString(), user.OrganizationId);
        return Result<LoginResponse>.Ok(new LoginResponse(token, DateTime.UtcNow.AddHours(8)));
    }

    public async Task<Result<DeviceRegistrationResponse>> RegisterDeviceAsync(DeviceRegisterRequest request, CancellationToken ct)
    {
        if (!string.Equals(request.ActivationCode, _deviceActivationCode, StringComparison.Ordinal))
        {
            return Result<DeviceRegistrationResponse>.Fail("Invalid activation code.");
        }

        var org = await _db.Organizations.FirstOrDefaultAsync(ct);
        if (org is null)
        {
            org = new Organization { Name = "Default Organization", CreatedBy = "bootstrap" };
            _db.Organizations.Add(org);
        }

        var existing = await _db.Devices.FirstOrDefaultAsync(x => x.DeviceIdentifier == request.DeviceIdentifier, ct);
        var deviceToken = Convert.ToBase64String(RandomNumberGenerator.GetBytes(48));
        if (existing is not null)
        {
            existing.DeviceTokenHash = _security.HashSecret(deviceToken);
            existing.LastSyncAtUtc = DateTime.UtcNow;
            existing.Status = DeviceStatus.Online;
            await _db.SaveChangesAsync(ct);
            return Result<DeviceRegistrationResponse>.Ok(new DeviceRegistrationResponse(existing.Id, existing.DeviceName, existing.DeviceIdentifier, existing.Status, existing.LastSyncAtUtc, deviceToken));
        }

        var entity = new Device
        {
            Organization = org,
            DeviceName = request.DeviceName,
            DeviceIdentifier = request.DeviceIdentifier,
            ActivationCode = request.ActivationCode,
            DeviceTokenHash = _security.HashSecret(deviceToken),
            Status = DeviceStatus.Online,
            LastSyncAtUtc = DateTime.UtcNow
        };
        _db.Devices.Add(entity);
        await _db.SaveChangesAsync(ct);

        return Result<DeviceRegistrationResponse>.Ok(new DeviceRegistrationResponse(entity.Id, entity.DeviceName, entity.DeviceIdentifier, entity.Status, entity.LastSyncAtUtc, deviceToken));
    }

    public async Task<IReadOnlyCollection<DeviceResponse>> GetDevicesAsync(CancellationToken ct)
    {
        return await _db.Devices
            .OrderByDescending(x => x.LastSyncAtUtc)
            .Select(x => new DeviceResponse(x.Id, x.DeviceName, x.DeviceIdentifier, x.Status, x.LastSyncAtUtc))
            .ToListAsync(ct);
    }

    public async Task<IReadOnlyCollection<PolicySummaryResponse>> GetPoliciesAsync(CancellationToken ct)
    {
        return await _db.Policies
            .OrderBy(x => x.Name)
            .Select(x => new PolicySummaryResponse(x.Id, x.Name, x.StrictMode))
            .ToListAsync(ct);
    }

    public async Task<PolicySummaryResponse> CreatePolicyAsync(CreatePolicyRequest request, CancellationToken ct)
    {
        var organizationId = await ResolveDefaultOrganizationIdAsync(ct);
        var policy = new Policy
        {
            OrganizationId = organizationId,
            Name = string.IsNullOrWhiteSpace(request.Name) ? "Unnamed Policy" : request.Name.Trim(),
            StrictMode = request.StrictMode,
            IsLocked = request.IsLocked,
            CreatedBy = "admin"
        };
        _db.Policies.Add(policy);
        await _db.SaveChangesAsync(ct);
        return new PolicySummaryResponse(policy.Id, policy.Name, policy.StrictMode);
    }

    public async Task<Result<DeviceResponse>> AssignPolicyAsync(Guid deviceId, AssignPolicyRequest request, CancellationToken ct)
    {
        var device = await _db.Devices.FirstOrDefaultAsync(x => x.Id == deviceId, ct);
        if (device is null)
        {
            return Result<DeviceResponse>.Fail("Device not found.");
        }

        var policy = await _db.Policies.FirstOrDefaultAsync(x => x.Id == request.PolicyId, ct);
        if (policy is null)
        {
            return Result<DeviceResponse>.Fail("Policy not found.");
        }

        device.AssignedPolicyId = request.PolicyId;
        device.UpdatedAtUtc = DateTime.UtcNow;
        _db.DeviceCommands.Add(new DeviceCommand
        {
            DeviceId = deviceId,
            CommandType = DeviceCommandType.ForceSync,
            PayloadJson = "{\"reason\":\"policy-assigned\"}"
        });
        await _db.SaveChangesAsync(ct);

        return Result<DeviceResponse>.Ok(new DeviceResponse(device.Id, device.DeviceName, device.DeviceIdentifier, device.Status, device.LastSyncAtUtc));
    }

    public async Task<Result<ForceSyncResponse>> ForceSyncAsync(Guid deviceId, CancellationToken ct)
    {
        var device = await _db.Devices.FirstOrDefaultAsync(x => x.Id == deviceId, ct);
        if (device is null)
        {
            return Result<ForceSyncResponse>.Fail("Device not found.");
        }

        device.Status = DeviceStatus.Syncing;
        device.UpdatedAtUtc = DateTime.UtcNow;
        _db.DeviceCommands.Add(new DeviceCommand
        {
            DeviceId = deviceId,
            CommandType = DeviceCommandType.ForceSync
        });
        await _db.SaveChangesAsync(ct);
        return Result<ForceSyncResponse>.Ok(new ForceSyncResponse(device.Id, true, DateTime.UtcNow));
    }

    public async Task<Result<PolicySnapshotResponse>> GetDevicePolicyAsync(Guid deviceId, string deviceToken, CancellationToken ct)
    {
        var device = await _db.Devices
            .Include(x => x.AssignedPolicy)
            .ThenInclude(p => p!.WhitelistRules)
            .Include(x => x.AssignedPolicy)
            .ThenInclude(p => p!.BlacklistRules)
            .FirstOrDefaultAsync(x => x.Id == deviceId, ct);

        if (device is null || !_security.VerifySecret(deviceToken, device.DeviceTokenHash))
        {
            return Result<PolicySnapshotResponse>.Fail("Invalid device token.");
        }

        if (device.AssignedPolicy is null)
        {
            return Result<PolicySnapshotResponse>.Fail("No policy assigned.");
        }

        var policy = device.AssignedPolicy;
        var whitelist = policy.WhitelistRules
            .Select(x => new RuleDto(x.Id, x.RuleType, x.Value, x.IncludeSubdomains, x.ExpiresAtUtc))
            .ToArray();
        var blacklist = policy.BlacklistRules
            .Select(x => new RuleDto(x.Id, x.RuleType, x.Value, false, null))
            .ToArray();
        var issuedAtUtc = DateTime.UtcNow;
        var canonicalPayload = JsonSerializer.Serialize(new
        {
            policy.Id,
            policy.Name,
            policy.StrictMode,
            Whitelist = whitelist,
            Blacklist = blacklist,
            IssuedAtUtc = issuedAtUtc
        });

        using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(_policySigningKey));
        var signature = Convert.ToHexString(hmac.ComputeHash(Encoding.UTF8.GetBytes(canonicalPayload)));

        return Result<PolicySnapshotResponse>.Ok(new PolicySnapshotResponse(policy.Id, policy.Name, policy.StrictMode, whitelist, blacklist, signature, issuedAtUtc));
    }

    public async Task<Result<ForceSyncResponse>> LockDeviceAsync(Guid deviceId, CancellationToken ct)
    {
        var device = await _db.Devices.FirstOrDefaultAsync(x => x.Id == deviceId, ct);
        if (device is null)
        {
            return Result<ForceSyncResponse>.Fail("Device not found.");
        }

        device.Status = DeviceStatus.Locked;
        _db.DeviceCommands.Add(new DeviceCommand
        {
            DeviceId = deviceId,
            CommandType = DeviceCommandType.LockDevice
        });
        await _db.SaveChangesAsync(ct);
        return Result<ForceSyncResponse>.Ok(new ForceSyncResponse(deviceId, true, DateTime.UtcNow));
    }

    public async Task<Result<IReadOnlyCollection<DeviceCommandResponse>>> GetPendingCommandsAsync(Guid deviceId, string deviceToken, CancellationToken ct)
    {
        var device = await _db.Devices.FirstOrDefaultAsync(x => x.Id == deviceId, ct);
        if (device is null || !_security.VerifySecret(deviceToken, device.DeviceTokenHash))
        {
            return Result<IReadOnlyCollection<DeviceCommandResponse>>.Fail("Invalid device token.");
        }

        var commands = await _db.DeviceCommands
            .Where(x => x.DeviceId == deviceId && x.Status == DeviceCommandStatus.Pending)
            .OrderBy(x => x.CreatedAtUtc)
            .Take(50)
            .ToListAsync(ct);

        foreach (var command in commands)
        {
            command.Status = DeviceCommandStatus.Delivered;
            command.DeliveredAtUtc = DateTime.UtcNow;
            command.UpdatedAtUtc = DateTime.UtcNow;
        }

        await _db.SaveChangesAsync(ct);
        return Result<IReadOnlyCollection<DeviceCommandResponse>>.Ok(
            commands.Select(x => new DeviceCommandResponse(x.Id, x.CommandType, x.PayloadJson, x.CreatedAtUtc)).ToArray());
    }

    public async Task<Result<bool>> AcknowledgeCommandAsync(Guid deviceId, Guid commandId, string deviceToken, AckDeviceCommandRequest request, CancellationToken ct)
    {
        var device = await _db.Devices.FirstOrDefaultAsync(x => x.Id == deviceId, ct);
        if (device is null || !_security.VerifySecret(deviceToken, device.DeviceTokenHash))
        {
            return Result<bool>.Fail("Invalid device token.");
        }

        var command = await _db.DeviceCommands.FirstOrDefaultAsync(x => x.Id == commandId && x.DeviceId == deviceId, ct);
        if (command is null)
        {
            return Result<bool>.Fail("Command not found.");
        }

        command.Status = request.Success ? DeviceCommandStatus.Acknowledged : DeviceCommandStatus.Failed;
        command.Error = request.Error;
        command.AcknowledgedAtUtc = DateTime.UtcNow;
        command.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return Result<bool>.Ok(true);
    }

    public async Task<WhitelistRuleResponse> CreateWhitelistRuleAsync(CreateWhitelistRuleRequest request, CancellationToken ct)
    {
        var entity = new WhitelistRule
        {
            PolicyId = request.PolicyId,
            RuleType = request.RuleType,
            Value = request.Value.Trim(),
            IncludeSubdomains = request.IncludeSubdomains,
            ExpiresAtUtc = request.ExpiresAtUtc
        };
        _db.WhitelistRules.Add(entity);
        await _db.SaveChangesAsync(ct);
        return new WhitelistRuleResponse(entity.Id, entity.PolicyId, entity.RuleType, entity.Value, entity.IncludeSubdomains, entity.ExpiresAtUtc);
    }

    public async Task<IReadOnlyCollection<WhitelistRuleResponse>> GetWhitelistRulesAsync(CancellationToken ct)
    {
        return await _db.WhitelistRules
            .OrderBy(x => x.Value)
            .Select(x => new WhitelistRuleResponse(x.Id, x.PolicyId, x.RuleType, x.Value, x.IncludeSubdomains, x.ExpiresAtUtc))
            .ToListAsync(ct);
    }

    public async Task<Result<WhitelistRuleResponse>> UpdateWhitelistRuleAsync(Guid id, UpdateWhitelistRuleRequest request, CancellationToken ct)
    {
        var entity = await _db.WhitelistRules.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null)
        {
            return Result<WhitelistRuleResponse>.Fail("Whitelist rule not found.");
        }

        entity.RuleType = request.RuleType;
        entity.Value = request.Value.Trim();
        entity.IncludeSubdomains = request.IncludeSubdomains;
        entity.ExpiresAtUtc = request.ExpiresAtUtc;
        entity.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);

        return Result<WhitelistRuleResponse>.Ok(new WhitelistRuleResponse(entity.Id, entity.PolicyId, entity.RuleType, entity.Value, entity.IncludeSubdomains, entity.ExpiresAtUtc));
    }

    public async Task<bool> DeleteWhitelistRuleAsync(Guid id, CancellationToken ct)
    {
        var entity = await _db.WhitelistRules.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null)
        {
            return false;
        }

        _db.WhitelistRules.Remove(entity);
        await _db.SaveChangesAsync(ct);
        return true;
    }

    public async Task<AccessRequestResponse> CreateAccessRequestAsync(CreateAccessRequest request, CancellationToken ct)
    {
        var entity = new AccessRequest
        {
            DeviceId = request.DeviceId,
            Url = request.Url,
            Reason = request.Reason,
            Status = AccessRequestStatus.Pending
        };
        _db.AccessRequests.Add(entity);
        await _db.SaveChangesAsync(ct);

        return new AccessRequestResponse(entity.Id, entity.DeviceId, entity.Url, entity.Reason, entity.Status, entity.ApprovedUntilUtc);
    }

    public async Task<Result<AccessRequestResponse>> ApproveAccessRequestAsync(Guid id, ApproveAccessRequest request, CancellationToken ct)
    {
        var entity = await _db.AccessRequests.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null)
        {
            return Result<AccessRequestResponse>.Fail("Access request not found.");
        }

        entity.Status = AccessRequestStatus.Approved;
        entity.ApprovedUntilUtc = request.ApprovedUntilUtc;
        entity.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);

        return Result<AccessRequestResponse>.Ok(new AccessRequestResponse(entity.Id, entity.DeviceId, entity.Url, entity.Reason, entity.Status, entity.ApprovedUntilUtc));
    }

    public async Task IngestLogsAsync(BatchLogRequest request, CancellationToken ct)
    {
        foreach (var entry in request.Entries)
        {
            _db.ActivityLogs.Add(new ActivityLog
            {
                DeviceId = entry.DeviceId,
                EventType = entry.EventType,
                Message = entry.Message,
                MetadataJson = string.IsNullOrWhiteSpace(entry.MetadataJson) ? "{}" : entry.MetadataJson,
                OccurredAtUtc = entry.OccurredAtUtc
            });
        }

        await _db.SaveChangesAsync(ct);
    }

    public async Task<ImageFilterSettingResponse> UpsertOrganizationImageFilterSettingAsync(UpsertImageFilterSettingRequest request, CancellationToken ct)
    {
        var organizationId = await ResolveDefaultOrganizationIdAsync(ct);
        var setting = await _db.ImageFilterSettings.FirstOrDefaultAsync(x => x.OrganizationId == organizationId && x.PolicyId == null && x.DeviceId == null, ct);
        setting ??= new ImageFilterSetting
        {
            OrganizationId = organizationId,
            CreatedBy = "admin"
        };

        ApplyImageSetting(setting, request);
        if (setting.Id == Guid.Empty)
        {
            _db.ImageFilterSettings.Add(setting);
        }
        await _db.SaveChangesAsync(ct);
        return ToImageSettingResponse(setting);
    }

    public async Task<Result<ImageFilterSettingResponse>> UpsertPolicyImageFilterSettingAsync(Guid policyId, UpsertImageFilterSettingRequest request, CancellationToken ct)
    {
        var policy = await _db.Policies.FirstOrDefaultAsync(x => x.Id == policyId, ct);
        if (policy is null)
        {
            return Result<ImageFilterSettingResponse>.Fail("Policy not found.");
        }

        var setting = await _db.ImageFilterSettings.FirstOrDefaultAsync(x => x.PolicyId == policyId && x.DeviceId == null, ct);
        setting ??= new ImageFilterSetting
        {
            OrganizationId = policy.OrganizationId,
            PolicyId = policyId,
            CreatedBy = "admin"
        };

        ApplyImageSetting(setting, request);
        if (setting.Id == Guid.Empty)
        {
            _db.ImageFilterSettings.Add(setting);
        }
        await _db.SaveChangesAsync(ct);
        return Result<ImageFilterSettingResponse>.Ok(ToImageSettingResponse(setting));
    }

    public async Task<Result<ImageFilterSettingResponse>> UpsertDeviceImageFilterSettingAsync(Guid deviceId, UpsertImageFilterSettingRequest request, CancellationToken ct)
    {
        var device = await _db.Devices.FirstOrDefaultAsync(x => x.Id == deviceId, ct);
        if (device is null)
        {
            return Result<ImageFilterSettingResponse>.Fail("Device not found.");
        }

        var setting = await _db.ImageFilterSettings.FirstOrDefaultAsync(x => x.DeviceId == deviceId, ct);
        setting ??= new ImageFilterSetting
        {
            OrganizationId = device.OrganizationId,
            DeviceId = deviceId,
            PolicyId = device.AssignedPolicyId,
            CreatedBy = "admin"
        };

        ApplyImageSetting(setting, request);
        if (setting.Id == Guid.Empty)
        {
            _db.ImageFilterSettings.Add(setting);
        }
        await _db.SaveChangesAsync(ct);
        return Result<ImageFilterSettingResponse>.Ok(ToImageSettingResponse(setting));
    }

    public async Task<Result<ImageFilterSettingResponse>> GetEffectiveImageFilterSettingAsync(Guid deviceId, CancellationToken ct)
    {
        var device = await _db.Devices.FirstOrDefaultAsync(x => x.Id == deviceId, ct);
        if (device is null)
        {
            return Result<ImageFilterSettingResponse>.Fail("Device not found.");
        }

        var deviceSetting = await _db.ImageFilterSettings.FirstOrDefaultAsync(x => x.DeviceId == deviceId, ct);
        if (deviceSetting is not null)
        {
            return Result<ImageFilterSettingResponse>.Ok(ToImageSettingResponse(deviceSetting));
        }

        if (device.AssignedPolicyId.HasValue)
        {
            var policySetting = await _db.ImageFilterSettings.FirstOrDefaultAsync(x => x.PolicyId == device.AssignedPolicyId && x.DeviceId == null, ct);
            if (policySetting is not null)
            {
                return Result<ImageFilterSettingResponse>.Ok(ToImageSettingResponse(policySetting));
            }
        }

        var orgSetting = await _db.ImageFilterSettings.FirstOrDefaultAsync(x => x.OrganizationId == device.OrganizationId && x.PolicyId == null && x.DeviceId == null, ct);
        if (orgSetting is not null)
        {
            return Result<ImageFilterSettingResponse>.Ok(ToImageSettingResponse(orgSetting));
        }

        var fallback = new ImageFilterSetting
        {
            OrganizationId = device.OrganizationId
        };
        return Result<ImageFilterSettingResponse>.Ok(ToImageSettingResponse(fallback));
    }

    private static void ApplyImageSetting(ImageFilterSetting target, UpsertImageFilterSettingRequest request)
    {
        target.Enabled = request.Enabled;
        target.Mode = request.Mode;
        target.NsfwThreshold = Math.Clamp(request.NsfwThreshold, 0.0, 1.0);
        target.SkinSensitivity = Math.Clamp(request.SkinSensitivity, 0.0, 1.0);
        target.PersonConfidence = Math.Clamp(request.PersonConfidence, 0.0, 1.0);
        target.BlurStrength = Math.Clamp(request.BlurStrength, 1, 64);
        target.UpdatedAtUtc = DateTime.UtcNow;
    }

    private static ImageFilterSettingResponse ToImageSettingResponse(ImageFilterSetting setting)
    {
        return new ImageFilterSettingResponse(
            setting.Id == Guid.Empty ? Guid.NewGuid() : setting.Id,
            setting.OrganizationId,
            setting.PolicyId,
            setting.DeviceId,
            setting.Enabled,
            setting.Mode,
            setting.NsfwThreshold,
            setting.SkinSensitivity,
            setting.PersonConfidence,
            setting.BlurStrength);
    }

    private async Task<Guid> ResolveDefaultOrganizationIdAsync(CancellationToken ct)
    {
        var org = await _db.Organizations.OrderBy(x => x.CreatedAtUtc).FirstOrDefaultAsync(ct);
        if (org is null)
        {
            org = new Organization
            {
                Name = "Default Organization",
                CreatedBy = "system"
            };
            _db.Organizations.Add(org);
            await _db.SaveChangesAsync(ct);
        }

        return org.Id;
    }
}
