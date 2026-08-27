# تست کامل روی لپ‌تاپ ویندوز (اجرای واقعی، نه Dry-Run)

این راهنما برای زمانی است که می‌خواهید **فایروال ویندوز واقعاً اعمال شود** (`netsh advfirewall`)، نه فقط پیام `DRY RUN` در لاگ.

## هشدار مهم

- با شروع کلاینت، حالت **fail-closed** فعال می‌شود: خروجی اینترنت بسته است تا policy با allow-list همگام شود.
- حتماً **قبل از اجرای کلاینت** دادهٔ تست (whitelist + assign policy) را آماده کنید.
- یک پنجره PowerShell **Administrator** برای rollback باز نگه دارید:
  `scripts\laptop-test\Reset-FilteringNetwork.ps1`
- روی لپ‌تاپ اصلی کاری/تحصیلی تست نکنید؛ ترجیحاً ماشین آزمایشی یا زمان اختصاصی.

## پیش‌نیاز

- Windows 10/11، .NET 8 SDK، Node.js
- SQL LocalDB (با اجرای API و connection string توسعه)
- API و Admin UI روی همان لپ‌تاپ یا شبکهٔ محلی (در صورت API روی PC دیگر، `ApiBaseUrl` را در اسکریپت‌ها عوض کنید)

## پروفایل‌های کلاینت

| محیط (`DOTNET_ENVIRONMENT`) | فایروال واقعی | Anti-bypass |
|----------------------------|---------------|-------------|
| `LaptopTest` | بله | خیر (مرحله ۱) |
| `LaptopTest.Full` | بله | بله — DNS lock، DoH block، kill VPN (مرحله ۲) |

فایل‌ها:

- `src/client/Filtering.Client.Service/appsettings.LaptopTest.json`
- `src/client/Filtering.Client.Service/appsettings.LaptopTest.Full.json`

در حالت Full برای resolve شدن allow-list، `LocalDnsIp` روی `1.1.1.1` گذاشته شده (بدون DNS محلی روی `127.0.0.1` معمولاً resolve شکست می‌خورد).

## مراحل اجرا (همان لپ‌تاپ)

### ۱) API

PowerShell عادی:

```powershell
cd c:\Projects\Filtering
.\scripts\laptop-test\Start-FilteringApi.ps1
```

صبر کنید Swagger باز شود: http://localhost:5083/swagger

### ۲) پنل ادمین (اختیاری ولی توصیه‌شده)

```powershell
.\scripts\laptop-test\Start-FilteringAdminUi.ps1
```

http://localhost:5174 — `admin@local` / `ChangeMe123!`

### ۳) آماده‌سازی داده (حیاتی — قبل از کلاینت)

```powershell
cd c:\Projects\Filtering
.\scripts\laptop-test\Initialize-LaptopTestData.ps1
```

این کار:

- دامنه‌های نمونه (`wikipedia.org`, `learn.microsoft.com`, …) را به whitelist اضافه می‌کند
- دستگاه لپ‌تاپ را register می‌کند
- policy پیش‌فرض را به دستگاه assign می‌کند

دامنه‌های دیگر:

```powershell
.\scripts\laptop-test\Initialize-LaptopTestData.ps1 -AllowDomains @("google.com","github.com")
```

### ۴) اجرای کلاینت با enforcement واقعی

PowerShell **Run as Administrator**:

```powershell
cd c:\Projects\Filtering
.\scripts\laptop-test\Start-FilteringClient.ps1 -EnvironmentName LaptopTest
```

### ۵) سناریوهای تست

| # | کار | انتظار |
|---|-----|--------|
| 1 | بلافاصله بعد از start | اینترنت عمومی قطع (fail-closed) |
| 2 | بعد از ~۱ دقیقه sync | فقط IPهای دامنه‌های whitelist |
| 3 | باز کردن `https://www.wikipedia.org` | باز شود |
| 4 | باز کردن سایت تصادفی (مثلاً `https://example.com`) | قطع / timeout |
| 5 | پنل → Devices → Force sync | policy دوباره اعمال شود |
| 6 | پنل → Lock device | دوباره fail-closed |
| 7 | API را stop کنید، کلاینت را نگه دارید | از cache policy (اگر قبلاً sync شده) |

بررسی قوانین فایروال:

```powershell
netsh advfirewall firewall show rule name="Filtering-Allow"
netsh advfirewall firewall show rule name="Filtering-Block"
```

### ۶) مرحله ۲ — anti-bypass کامل

بعد از موفق بودن مرحله ۱:

```powershell
.\scripts\laptop-test\Start-FilteringClient.ps1 -EnvironmentName LaptopTest.Full
```

تست‌های اضافی (طبق `docs/enforcement-test-checklist.md`):

- تغییر دستی DNS روی آداپتر → باید برگردد
- دسترسی به DoH شناخته‌شده → block
- اجرای پروسه VPN تست → log / kill (اگر `KillBypassProcesses=true`)

### ۷) نصب به‌صورت Windows Service (اختیاری)

Administrator:

```powershell
.\scripts\laptop-test\Install-FilteringClientService.ps1 -EnvironmentName LaptopTest
```

حذف سرویس:

```powershell
Stop-Service "Filtering Client Service"
sc.exe delete "Filtering Client Service"
.\scripts\laptop-test\Reset-FilteringNetwork.ps1
```

## بازیابی اضطراری

Administrator:

```powershell
cd c:\Projects\Filtering
.\scripts\laptop-test\Reset-FilteringNetwork.ps1
```

سپس سرویس/پروسه کلاینت را متوقف کنید.

## API روی ماشین دیگر

```powershell
.\scripts\laptop-test\Initialize-LaptopTestData.ps1 -ApiBaseUrl "http://192.168.1.10:5083/api"
.\scripts\laptop-test\Start-FilteringClient.ps1 -ApiBaseUrl "http://192.168.1.10:5083/api"
```

و در `appsettings.LaptopTest.json` مقدار `ApiBaseUrl` را هماهنگ کنید، یا از متغیر محیطی `Client__ApiBaseUrl` استفاده کنید.

## عیب‌یابی

| علامت | علت | کار |
|--------|-----|-----|
| همه سایت‌ها بسته | whitelist خالی یا DNS resolve نشده | Initialize را دوباره بزنید؛ دامنهٔ معتبر اضافه کنید |
| `netsh failed` | PowerShell بدون Admin | Start-FilteringClient را elevated اجرا کنید |
| `No policy assigned` | assign نشده | Initialize-LaptopTestData.ps1 |
| `Invalid signature` | کلید HMAC فرق دارد | `PolicySigningKey` در API و کلاینت یکی باشد |
| فقط DRY RUN در لاگ | محیط اشتباه | `DOTNET_ENVIRONMENT=LaptopTest` نه `Development` |

## چک‌لیست «تست کامل»

- [ ] API + DB
- [ ] Initialize (whitelist + device + policy)
- [ ] کلاینت Admin + `LaptopTest`
- [ ] fail-closed و allow فقط دامنهٔ مجاز
- [ ] force-sync و lock از پنل
- [ ] (اختیاری) `LaptopTest.Full` + anti-bypass
- [ ] `Reset-FilteringNetwork.ps1` تست شده
