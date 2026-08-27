# Filtering Platform

Enterprise internet filtering platform scaffold with fail-closed architecture.

## Implemented in Phase 1

- Backend API (`.NET 8`, EF Core, SQL Server, JWT, SignalR hub endpoint)
- Multi-tenant core data model and initial migration
- Device registration and policy fetch endpoints
- Whitelist CRUD, access requests, and log batch ingestion
- Admin panel shell (`React + TypeScript + Tailwind + Axios + Zustand`)
- Future-phase scaffolds for Windows client service/tray and browser extension

## Implemented in Phase 2 (initial)

- Signed policy payloads with HMAC signature (`Security:PolicySigningKey`)
- Device-token validation for policy retrieval (`X-Device-Token`)
- Device registration now returns a renewable device token
- Remote device actions: `POST /api/devices/{id}/lock` and SignalR command fan-out
- Client service:
  - Pulls policy from API
  - Validates signature locally
  - Caches encrypted policy via DPAPI
  - Applies fail-closed firewall baseline (with `DryRunFirewall` safety mode)

## Repository Structure

- `src/backend/Filtering.Api` - API host and controllers
- `src/backend/Filtering.Application` - DTOs, service orchestration, use-case logic
- `src/backend/Filtering.Domain` - entities and enums
- `src/backend/Filtering.Infrastructure` - EF Core persistence, security services
- `src/admin-ui` - admin web panel
- `src/client/Filtering.Client.Service` - Windows service scaffold
- `src/client/Filtering.Client.Core` - client abstractions/models
- `src/client/Filtering.Client.Tray` - tray app scaffold
- `src/browser-extension` - MV3 extension scaffold for image filtering workflow

## API Endpoints (Phase 1 Baseline)

- `POST /api/auth/login`
- `POST /api/auth/refresh` (placeholder)
- `POST /api/devices/register`
- `GET /api/devices`
- `POST /api/devices/{id}/force-sync`
- `GET /api/devices/{id}/policy`
- `GET|POST|PUT|DELETE /api/whitelist`
- `POST /api/access-requests`
- `POST /api/access-requests/{id}/approve`
- `POST /api/logs/batch`

## Local Development

1. Update SQL Server connection strings in `src/backend/Filtering.Api/appsettings*.json`.
2. Update JWT signing keys in both appsettings files.
3. Run backend:
   - `dotnet run --project src/backend/Filtering.Api/Filtering.Api.csproj`
4. Run admin panel:
   - `cd src/admin-ui`
   - `npm install`
   - `npm run dev`

Default seeded admin account:

- Email: `admin@local`
- Password: `ChangeMe123!`

Change this immediately in non-local environments.

## Full laptop test (real firewall enforcement)

For end-to-end testing on a Windows laptop with **live** `netsh` rules (not dry-run), see:

- [docs/laptop-full-test-fa.md](docs/laptop-full-test-fa.md) (Persian walkthrough)
- Scripts under `scripts/laptop-test/` (`Initialize-LaptopTestData.ps1`, `Start-FilteringClient.ps1`, `Reset-FilteringNetwork.ps1`)
- Client profiles: `DOTNET_ENVIRONMENT=LaptopTest` or `LaptopTest.Full`
