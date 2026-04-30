namespace Filtering.Domain.Enums;

public enum DeviceStatus
{
    Offline = 0,
    Online = 1,
    Syncing = 2,
    Locked = 3
}

public enum RuleType
{
    ExactDomain = 0,
    WildcardDomain = 1,
    FullUrl = 2
}

public enum AccessRequestStatus
{
    Pending = 0,
    Approved = 1,
    Denied = 2
}

public enum AdminRole
{
    SuperAdmin = 0,
    Admin = 1,
    Viewer = 2
}

public enum DeviceCommandType
{
    ForceSync = 0,
    LockDevice = 1,
    DisableInternet = 2
}

public enum DeviceCommandStatus
{
    Pending = 0,
    Delivered = 1,
    Acknowledged = 2,
    Failed = 3
}

public enum ImageFilterMode
{
    Off = 0,
    SkinBlur = 1,
    OffensiveBlur = 2,
    HumanRemoval = 3
}
