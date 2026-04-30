# Enforcement Test Checklist (Controlled Environment)

Use this checklist only on a dedicated test machine with admin access and out-of-band recovery access.

## 1) Pre-flight

- Confirm service runs elevated (Windows Service).
- Confirm `DryRunFirewall=false` in `src/client/Filtering.Client.Service/appsettings.Development.json`.
- Confirm `PolicySigningKey`, `ActivationCode`, and API endpoint are correct.
- Ensure there is at least one known allow-list domain in policy.
- Create rollback note: `netsh advfirewall reset` (run only if emergency recovery is needed).

## 2) Service Startup Behavior

- Start/restart `Filtering Client Service`.
- Verify logs show fail-closed baseline applied.
- Verify internet is blocked if no valid allow policy is available.

## 3) Policy Sync + Signature

- Verify device enrollment succeeds and encrypted credentials are created.
- Verify policy is fetched, signature validated, and encrypted cache is written.
- Stop backend temporarily; verify cached policy is used.

## 4) Allow/Block Rules

- Add one allow domain (example: `example.com`) and sync.
- Verify outbound traffic works only for resolved allow IPs.
- Add one blacklist override for same target or a subset.
- Verify block takes precedence over allow.

## 5) DNS / DoH / Anti-bypass

- Change NIC DNS manually and wait one anti-bypass cycle.
- Verify DNS reverts to `LocalDnsIp`.
- Attempt known DoH endpoint access.
- Verify traffic is blocked by `Filtering-DoH-Block`.
- Start a known VPN/proxy test process.
- Verify detection logs are emitted (and termination if enabled).

## 6) Device Commands

- Trigger `force-sync` from admin API and verify command pull + ack.
- Trigger `lock` and verify client returns to fail-closed state.

## 7) Recovery Validation

- Stop service (admin only) and verify expected behavior.
- Document exact recovery commands and rerun startup.
- Ensure final policy and anti-bypass state are restored.
