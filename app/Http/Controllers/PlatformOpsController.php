<?php

namespace App\Http\Controllers;

use App\Http\Middleware\EnsurePlatformAdmin;
use App\Models\Company;
use App\Services\AnnouncementService;
use App\Services\AuditLogService;
use App\Services\BlogService;
use App\Services\StorageZoneService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PlatformOpsController extends Controller
{
    public function __construct(
        private readonly StorageZoneService $storageZoneService,
        private readonly BlogService $blogService,
        private readonly AuditLogService $auditLogService,
        private readonly AnnouncementService $announcementService,
    ) {}

    public function showLogin(Request $request): Response|RedirectResponse
    {
        if (! EnsurePlatformAdmin::passesCloudflareZeroTrust($request)) {
            abort(403, 'Akses ditolak: Wajib melalui Cloudflare Zero Trust Access.');
        }

        $this->storageZoneService->ensureSchema();

        $basePath = EnsurePlatformAdmin::opsBasePath($request);

        if ($request->user() && EnsurePlatformAdmin::allows($request->user())) {
            return redirect($basePath !== '' ? $basePath : '/');
        }

        return Inertia::render('Ops/Login', [
            'cfZeroTrust' => [
                'required' => (bool) config('platform.ops_require_cf_access', false),
                'cfEmail' => (string) $request->header('Cf-Access-Authenticated-User-Email', ''),
            ],
            'opsDomain' => (string) config('platform.ops_domain', 'ops.tepathr.id'),
            'opsBasePath' => $basePath,
            'currentNonOpsEmail' => $request->user() ? (string) $request->user()->email : null,
        ]);
    }

    public function login(Request $request): RedirectResponse
    {
        if (! EnsurePlatformAdmin::passesCloudflareZeroTrust($request)) {
            abort(403, 'Akses ditolak: Wajib melalui Cloudflare Zero Trust Access.');
        }

        $this->storageZoneService->ensureSchema();

        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $throttleKey = 'ops-login|' . Str::lower($credentials['email']) . '|' . $request->ip();
        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);
            return back()->withErrors([
                'email' => "Terlalu banyak percobaan login operator. Coba lagi dalam {$seconds} detik.",
            ]);
        }

        if (! Auth::attempt($credentials, $request->boolean('remember'))) {
            RateLimiter::hit($throttleKey, 60);
            return back()->withErrors(['email' => 'Email atau kata sandi operator salah.']);
        }

        $user = $request->user();
        if (! EnsurePlatformAdmin::allows($user)) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
            RateLimiter::hit($throttleKey, 60);

            return back()->withErrors([
                'email' => 'Akun ini tidak terdaftar sebagai Operator Platform TepatHR.ID.',
            ]);
        }

        RateLimiter::clear($throttleKey);
        $request->session()->regenerate();
        $request->session()->forget('url.intended');

        $basePath = EnsurePlatformAdmin::opsBasePath($request);

        return redirect($basePath !== '' ? $basePath : '/');
    }

    public function logout(Request $request): RedirectResponse
    {
        $basePath = EnsurePlatformAdmin::opsBasePath($request);

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect($basePath . '/login');
    }

    public function dashboard(Request $request): Response
    {
        $data = $this->storageZoneService->getOpsDashboardData();

        return Inertia::render('Ops/Dashboard', [
            'opsBasePath' => EnsurePlatformAdmin::opsBasePath($request),
            'operator' => [
                'name' => $request->user()->name,
                'email' => $request->user()->email,
                'uuid' => $request->user()->uuid ?? null,
            ],
            'stats' => $data['stats'],
            'localDisk' => $data['localDisk'],
            'serverTelemetry' => $data['serverTelemetry'],
            'maintenanceMode' => (bool) ($data['maintenanceMode'] ?? false),
            'maintenanceMessage' => (string) ($data['maintenanceMessage'] ?? ''),
            'tripay' => $data['tripay'] ?? [],
            'charts' => $data['charts'],
            'laravelLog' => $data['laravelLog'],
            'zones' => $data['zones'],
            'tenants' => $data['tenants'],
            'backupLogs' => $data['backupLogs'],
            'auditLogs' => $this->auditLogService->recentForOps(150),
            'announcements' => $this->announcementService->listForOps(),
            's3DriverInstalled' => $data['s3DriverInstalled'],
            'blog' => [
                'articles' => $this->blogService->listAdminArticles(),
                'categories' => $this->blogService->listCategories(),
                'tags' => $this->blogService->listTags(),
                'geminiConfigured' => trim((string) config('services.gemini.api_key')) !== '',
            ],
            'security' => [
                'opsDomain' => (string) config('platform.ops_domain', 'ops.tepathr.id'),
                'cdnBaseUrl' => (string) (config('platform.cdn_base_url') ?: 'https://cdn.tepathr.id'),
                'cfZeroTrustRequired' => (bool) config('platform.ops_require_cf_access', false),
                'cfHeaderPresent' => trim((string) $request->header('Cf-Access-Authenticated-User-Email', '')) !== '',
                'cfEmail' => (string) $request->header('Cf-Access-Authenticated-User-Email', ''),
                'appEnv' => app()->environment(),
            ],
        ]);
    }

    public function storeZone(Request $request): RedirectResponse
    {
        $this->storageZoneService->ensureSchema();

        $data = $request->validate([
            'code' => 'required|string|max:60|alpha_dash',
            'name' => 'required|string|max:150',
            'driver' => 'required|in:local_private,s3',
            'role' => 'required|in:primary,failover,backup',
            'priority' => 'nullable|integer|min:1|max:999',
            'auto_offload_threshold_percent' => 'nullable|integer|min:20|max:98',
            'max_quota_gb' => 'nullable|integer|min:1|max:1000000',
            'endpoint' => 'nullable|url|max:255',
            'region' => 'nullable|string|max:80',
            'bucket' => 'nullable|string|max:150',
            'cdn_base_url' => 'nullable|url|max:255',
            'access_key' => 'nullable|string|max:255',
            'secret_key' => 'nullable|string|max:255',
            'notes' => 'nullable|string|max:1000',
            'is_active' => 'nullable|boolean',
        ]);

        if (DB::table('storage_zones')->where('code', strtolower($data['code']))->exists()) {
            return back()->withErrors(['code' => 'Kode zona sudah digunakan.']);
        }

        if ($data['driver'] === 's3' && (empty($data['bucket']) || empty($data['access_key']) || empty($data['secret_key']))) {
            return back()->withErrors(['bucket' => 'Untuk Object Storage (S3/R2/MinIO), Bucket, Access Key, dan Secret Key wajib diisi.']);
        }

        DB::table('storage_zones')->insert([
            'code' => strtolower($data['code']),
            'name' => $data['name'],
            'driver' => $data['driver'],
            'role' => $data['role'],
            'is_active' => $request->boolean('is_active', true),
            'priority' => (int) ($data['priority'] ?? 20),
            'auto_offload_threshold_percent' => (int) ($data['auto_offload_threshold_percent'] ?? 80),
            'max_quota_gb' => $data['max_quota_gb'] ?? null,
            'used_bytes' => 0,
            'endpoint' => $data['endpoint'] ?? null,
            'region' => $data['region'] ?? 'auto',
            'bucket' => $data['bucket'] ?? null,
            'cdn_base_url' => isset($data['cdn_base_url']) ? rtrim($data['cdn_base_url'], '/') : null,
            'access_key_encrypted' => ! empty($data['access_key']) ? Crypt::encryptString($data['access_key']) : null,
            'secret_key_encrypted' => ! empty($data['secret_key']) ? Crypt::encryptString($data['secret_key']) : null,
            'health_status' => $data['driver'] === 'local_private' ? 'healthy' : 'degraded',
            'notes' => $data['notes'] ?? null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', "Storage zone \"{$data['name']}\" berhasil ditambahkan. Klik Tes Koneksi untuk memverifikasi.");
    }

    public function updateZone(Request $request, int $id): RedirectResponse
    {
        $this->storageZoneService->ensureSchema();

        $zone = DB::table('storage_zones')->where('id', $id)->first();
        if (! $zone) {
            return back()->withErrors(['zone' => 'Storage zone tidak ditemukan.']);
        }

        $data = $request->validate([
            'name' => 'required|string|max:150',
            'role' => 'required|in:primary,failover,backup',
            'priority' => 'nullable|integer|min:1|max:999',
            'auto_offload_threshold_percent' => 'nullable|integer|min:20|max:98',
            'max_quota_gb' => 'nullable|integer|min:1|max:1000000',
            'endpoint' => 'nullable|url|max:255',
            'region' => 'nullable|string|max:80',
            'bucket' => 'nullable|string|max:150',
            'cdn_base_url' => 'nullable|url|max:255',
            'access_key' => 'nullable|string|max:255',
            'secret_key' => 'nullable|string|max:255',
            'notes' => 'nullable|string|max:1000',
            'is_active' => 'nullable|boolean',
        ]);

        $payload = [
            'name' => $data['name'],
            'role' => $data['role'],
            'is_active' => $request->boolean('is_active', true),
            'priority' => (int) ($data['priority'] ?? $zone->priority),
            'auto_offload_threshold_percent' => (int) ($data['auto_offload_threshold_percent'] ?? $zone->auto_offload_threshold_percent),
            'max_quota_gb' => $data['max_quota_gb'] ?? null,
            'endpoint' => $data['endpoint'] ?? $zone->endpoint,
            'region' => $data['region'] ?? $zone->region,
            'bucket' => $data['bucket'] ?? $zone->bucket,
            'cdn_base_url' => isset($data['cdn_base_url']) && $data['cdn_base_url'] !== '' ? rtrim($data['cdn_base_url'], '/') : null,
            'notes' => $data['notes'] ?? null,
            'updated_at' => now(),
        ];

        if (! empty($data['access_key'])) {
            $payload['access_key_encrypted'] = Crypt::encryptString($data['access_key']);
        }
        if (! empty($data['secret_key'])) {
            $payload['secret_key_encrypted'] = Crypt::encryptString($data['secret_key']);
        }

        DB::table('storage_zones')->where('id', $id)->update($payload);

        return back()->with('success', "Konfigurasi zona \"{$data['name']}\" berhasil diperbarui.");
    }

    public function testZone(int $id): RedirectResponse
    {
        $result = $this->storageZoneService->testZoneConnection($id);

        if (! $result['ok']) {
            return back()->withErrors(['zone' => $result['message']]);
        }

        return back()->with('success', $result['message']);
    }

    public function setPrimaryZone(int $id): RedirectResponse
    {
        $this->storageZoneService->ensureSchema();

        $zone = DB::table('storage_zones')->where('id', $id)->first();
        if (! $zone) {
            return back()->withErrors(['zone' => 'Storage zone tidak ditemukan.']);
        }

        // Turunkan priority zona primary lain agar zona terpilih menjadi prioritas #1
        DB::table('storage_zones')
            ->where('id', '!=', $id)
            ->where('role', 'primary')
            ->where('priority', '<=', 10)
            ->increment('priority', 10);

        DB::table('storage_zones')->where('id', $id)->update([
            'role' => 'primary',
            'is_active' => true,
            'priority' => 1,
            'updated_at' => now(),
        ]);

        return back()->with('success', "Zona \"{$zone->name}\" ditetapkan sebagai Primary utama untuk semua upload baru.");
    }

    public function migrateZone(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'source_zone_id' => 'required|integer',
            'target_zone_id' => 'required|integer|different:source_zone_id',
            'limit' => 'nullable|integer|min:1|max:500',
        ]);

        $result = $this->storageZoneService->migrateZoneFiles(
            (int) $data['source_zone_id'],
            (int) $data['target_zone_id'],
            $request->user()?->id,
            (int) ($data['limit'] ?? 100)
        );

        if (! $result['ok']) {
            return back()->withErrors(['migration' => $result['message']]);
        }

        return back()->with('success', $result['message']);
    }

    public function runBackup(Request $request): RedirectResponse
    {
        $result = $this->storageZoneService->syncPendingBackups($request->user()?->id, 100);

        if (! $result['ok']) {
            return back()->withErrors(['backup' => $result['message']]);
        }

        return back()->with('success', $result['message']);
    }

    public function pinTenantZone(Request $request, int $companyId): RedirectResponse
    {
        $this->storageZoneService->ensureSchema();

        $data = $request->validate([
            'pinned_storage_zone_id' => 'nullable|integer',
        ]);

        $zoneId = ! empty($data['pinned_storage_zone_id']) ? (int) $data['pinned_storage_zone_id'] : null;

        DB::table('companies')->where('id', $companyId)->update([
            'pinned_storage_zone_id' => $zoneId,
            'updated_at' => now(),
        ]);

        $this->auditLogService->record('tenant.zone_pinned', 'Company', $companyId, null, [
            'pinned_storage_zone_id' => $zoneId,
        ], $companyId);

        return back()->with('success', $zoneId
            ? 'Zona penyimpanan khusus untuk perusahaan ini berhasil diperbarui.'
            : 'Perusahaan dikembalikan ke routing zona otomatis.');
    }

    public function updateTenantPlan(Request $request, int $companyId): RedirectResponse
    {
        $data = $request->validate([
            'subscription_plan' => 'required|in:attendance,payroll,full_service',
            'max_employees' => 'nullable|integer|min:1|max:100000',
        ]);

        DB::table('companies')->where('id', $companyId)->update([
            'subscription_plan' => $data['subscription_plan'],
            'max_employees' => $data['max_employees'] ?: null,
            'updated_at' => now(),
        ]);

        $this->auditLogService->record('tenant.plan_updated', 'Company', $companyId, null, [
            'subscription_plan' => $data['subscription_plan'],
            'max_employees' => $data['max_employees'] ?: null,
        ], $companyId);

        $label = app(\App\Services\PricingService::class)->planDisplayName($data['subscription_plan']);

        return back()->with('success', "Modul aktif perusahaan berhasil diubah ke {$label}.");
    }

    public function updateTenantBilling(Request $request, int $companyId): RedirectResponse
    {
        $company = \App\Models\Company::withoutGlobalScopes()->findOrFail($companyId);

        $data = $request->validate([
            'subscription_plan' => 'required|in:attendance,payroll,full_service',
            'billing_mode' => 'required|in:flat,per_employee',
            'billing_per_employee' => 'nullable|numeric|min:0|max:99999999',
            'billing_amount' => 'required|numeric|min:0|max:9999999999',
            'billing_cycle' => 'required|in:monthly,yearly',
            'subscription_status' => 'required|in:trial,active,past_due,suspended,cancelled',
            'subscription_ends_at' => 'nullable|date',
            'extend_months' => 'nullable|integer|min:0|max:36',
            'billing_notes' => 'nullable|string|max:500',
        ]);

        $settings = is_array($company->settings) ? $company->settings : [];
        $settings['billing_mode'] = $data['billing_mode'];
        $settings['billing_per_employee'] = $data['billing_mode'] === 'per_employee'
            ? (float) ($data['billing_per_employee'] ?? 0)
            : 0.0;
        $settings['billing_amount'] = $data['billing_mode'] === 'flat'
            ? (float) $data['billing_amount']
            : 0.0;
        $settings['billing_cycle'] = $data['billing_cycle'];
        $settings['billing_notes'] = ! empty($data['billing_notes']) ? trim((string) $data['billing_notes']) : null;

        $endsAt = ! empty($data['subscription_ends_at'])
            ? \Illuminate\Support\Carbon::parse($data['subscription_ends_at'])
            : $company->subscription_ends_at;

        $extendMonths = (int) ($data['extend_months'] ?? 0);
        if ($extendMonths > 0) {
            $base = $endsAt && $endsAt->isFuture() ? $endsAt->copy() : now();
            $endsAt = $base->addMonths($extendMonths);
            $data['subscription_status'] = 'active';
        }

        $company->update([
            'subscription_plan' => $data['subscription_plan'],
            'billing_type' => $data['billing_mode'],
            'subscription_status' => $data['subscription_status'],
            'subscription_starts_at' => $company->subscription_starts_at ?? now(),
            'subscription_ends_at' => $endsAt,
            'settings' => $settings,
        ]);

        $this->auditLogService->record('tenant.billing_updated', 'Company', $companyId, null, [
            'subscription_plan' => $data['subscription_plan'],
            'billing_mode' => $settings['billing_mode'],
            'billing_per_employee' => $settings['billing_per_employee'],
            'billing_amount' => $settings['billing_amount'],
            'billing_cycle' => $settings['billing_cycle'],
            'subscription_status' => $data['subscription_status'],
            'subscription_ends_at' => $endsAt ? $endsAt->toDateString() : null,
            'extend_months' => $extendMonths,
        ], $companyId);

        return back()->with('success', "Billing & masa aktif {$company->name} berhasil diperbarui.");
    }

    public function updateTenantCareerPortal(Request $request, int $companyId): RedirectResponse
    {
        $company = Company::withoutGlobalScopes()->findOrFail($companyId);

        $data = $request->validate([
            'career_suspended_by_ops' => 'required|boolean',
            'career_enabled' => 'nullable|boolean',
            'career_suspended_reason' => 'nullable|string|max:300',
        ]);

        $settings = is_array($company->settings) ? $company->settings : [];
        $suspend = (bool) $data['career_suspended_by_ops'];

        $settings['career_suspended_by_ops'] = $suspend;
        if ($suspend) {
            $settings['career_enabled'] = false;
            $settings['career_suspended_reason'] = ! empty($data['career_suspended_reason'])
                ? trim((string) $data['career_suspended_reason'])
                : 'Ditangguhkan oleh operator platform karena pelanggaran kebijakan.';
            $settings['career_suspended_at'] = now()->toIso8601String();
        } else {
            $settings['career_suspended_reason'] = null;
            $settings['career_suspended_at'] = null;
            $settings['career_enabled'] = array_key_exists('career_enabled', $data) && $data['career_enabled'] !== null
                ? (bool) $data['career_enabled']
                : true;
        }

        $company->update(['settings' => $settings]);

        $this->auditLogService->record('tenant.career_portal_moderated', 'Company', $companyId, null, [
            'career_suspended_by_ops' => $suspend,
            'career_enabled' => $settings['career_enabled'],
            'career_suspended_reason' => $settings['career_suspended_reason'],
        ], $companyId);

        $msg = $suspend
            ? "Portal Karir {$company->name} telah di-suspend (HTTP 410 & noindex Google)."
            : "Portal Karir {$company->name} berhasil dipulihkan.";

        return back()->with('success', $msg);
    }

    public function toggleMaintenance(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'enabled' => 'required|boolean',
            'message' => 'nullable|string|max:300',
        ]);

        $enable = (bool) $data['enabled'];
        $msgText = ! empty($data['message']) ? trim((string) $data['message']) : null;

        if ($enable) {
            if ($msgText !== null) {
                \Illuminate\Support\Facades\Cache::forever('platform:maintenance_message', $msgText);
            } else {
                \Illuminate\Support\Facades\Cache::forget('platform:maintenance_message');
            }
            \Illuminate\Support\Facades\Artisan::call('down');
        } else {
            \Illuminate\Support\Facades\Cache::forget('platform:maintenance_message');
            \Illuminate\Support\Facades\Artisan::call('up');
        }

        $this->auditLogService->record('platform.maintenance_toggled', 'Platform', 0, null, [
            'maintenance_mode' => $enable,
            'message' => $msgText,
        ]);

        return back()->with('success', $enable
            ? 'Mode Maintenance Frontend diaktifkan (php artisan down). API (api.tepathr.id) & Panel Ops (ops.tepathr.id) tetap online.'
            : 'Mode Maintenance Frontend dinonaktifkan (php artisan up). Website & Portal kembali online.');
    }

    public function saveTripayConfig(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'enabled' => 'required|boolean',
            'mode' => 'required|in:sandbox,production',
            'merchant_code' => 'required|string|max:80',
            'api_key' => 'nullable|string|max:255',
            'private_key' => 'nullable|string|max:255',
        ]);

        app(\App\Services\TripayService::class)->saveConfig($data);

        $this->auditLogService->record('platform.tripay_config_updated', 'Platform', 0, null, [
            'enabled' => (bool) $data['enabled'],
            'mode' => $data['mode'],
            'merchant_code' => $data['merchant_code'],
        ]);

        return back()->with('success', 'Konfigurasi Payment Gateway TriPay berhasil disimpan.');
    }

    public function syncTripayChannels(): RedirectResponse
    {
        try {
            $result = app(\App\Services\TripayService::class)->syncPaymentChannels();
            $count = count($result['channels'] ?? []);

            return back()->with('success', "Berhasil menarik {$count} channel pembayaran dari TriPay ({$result['mode']}).");
        } catch (\Throwable $e) {
            return back()->withErrors(['tripay' => $e->getMessage()]);
        }
    }

    public function clearLaravelLog(): RedirectResponse
    {
        $this->storageZoneService->clearLaravelLog();

        return back()->with('success', 'File storage/logs/laravel.log berhasil dikosongkan.');
    }

    public function streamPrivateMedia(Request $request, string $uuid): StreamedResponse
    {
        if (! $request->hasValidRelativeSignature() && ! $request->hasValidSignature()) {
            abort(403, 'Tautan berkas privat tidak valid atau sudah kedaluwarsa.');
        }

        return $this->storageZoneService->streamPrivateFile($uuid);
    }

    public function storeAnnouncement(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'badge' => 'nullable|string|max:40',
            'summary' => 'nullable|string|max:320',
            'content' => 'required|string|max:50000',
            'bg_color' => ['nullable', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'is_active' => 'boolean',
        ]);

        $this->announcementService->store($data, $request->user()?->id);

        return back()->with('success', 'Pengumuman berhasil ditambahkan.');
    }

    public function updateAnnouncement(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'badge' => 'nullable|string|max:40',
            'summary' => 'nullable|string|max:320',
            'content' => 'required|string|max:50000',
            'bg_color' => ['nullable', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'is_active' => 'boolean',
        ]);

        $this->announcementService->update($id, $data);

        return back()->with('success', 'Pengumuman berhasil diperbarui.');
    }

    public function toggleAnnouncement(int $id): RedirectResponse
    {
        $this->announcementService->toggleActive($id);

        return back()->with('success', 'Status pengumuman berhasil diperbarui.');
    }

    public function deleteAnnouncement(int $id): RedirectResponse
    {
        $this->announcementService->delete($id);

        return back()->with('success', 'Pengumuman berhasil dihapus.');
    }
}
