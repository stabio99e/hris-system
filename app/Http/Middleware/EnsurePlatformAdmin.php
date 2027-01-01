<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Melindungi Central Operator Portal TepatHR.ID (ops.tepathr.id / /platform-ops).
 *
 * Lapisan keamanan:
 * 1. (Opsional di produksi) Cloudflare Zero Trust Access header (`Cf-Access-Authenticated-User-Email`)
 *    saat `OPS_REQUIRE_CF_ACCESS=true`.
 * 2. Login email + password khusus akun operator (`users.is_platform_admin = true` atau
 *    terdaftar pada `PLATFORM_ADMIN_EMAILS` di .env).
 * 3. Header `X-Robots-Tag: noindex, nofollow, noarchive` pada setiap response.
 */
class EnsurePlatformAdmin
{
    public static function allows(?object $user): bool
    {
        if (! $user) {
            return false;
        }

        if (! empty($user->is_platform_admin)) {
            return true;
        }

        $admins = config('platform.admin_emails', []);

        if (! empty($admins)) {
            return in_array(strtolower((string) ($user->email ?? '')), $admins, true);
        }

        // Di environment local tanpa konfigurasi PLATFORM_ADMIN_EMAILS, izinkan akun yang login untuk testing.
        return app()->environment('local');
    }

    public static function role(?object $user): string
    {
        if (! $user) {
            return 'staff';
        }

        $admins = config('platform.admin_emails', []);
        if (! empty($admins) && in_array(strtolower((string) ($user->email ?? '')), $admins, true)) {
            return 'super_admin';
        }

        if (! empty($user->is_platform_admin)) {
            return ($user->platform_role ?? 'super_admin') === 'staff' ? 'staff' : 'super_admin';
        }

        return app()->environment('local') ? 'super_admin' : 'staff';
    }

    public static function isSuperAdmin(?object $user): bool
    {
        return self::allows($user) && self::role($user) === 'super_admin';
    }

    public static function passesCloudflareZeroTrust(Request $request): bool
    {
        if (! config('platform.ops_require_cf_access', false)) {
            return true;
        }

        $cfEmail = strtolower(trim((string) $request->header('Cf-Access-Authenticated-User-Email', '')));
        if ($cfEmail === '') {
            return false;
        }

        $admins = config('platform.admin_emails', []);

        return empty($admins) || in_array($cfEmail, $admins, true);
    }

    public static function isOpsHost(Request $request): bool
    {
        $opsDomain = strtolower(trim((string) config('platform.ops_domain', 'ops.tepathr.id')));

        return $opsDomain !== '' && strtolower($request->getHost()) === $opsDomain;
    }

    public static function opsBasePath(Request $request): string
    {
        return self::isOpsHost($request) ? '' : '/platform-ops';
    }

    public function handle(Request $request, Closure $next): Response
    {
        if (! self::passesCloudflareZeroTrust($request)) {
            abort(403, 'Akses ditolak: Wajib melalui Cloudflare Zero Trust Access.');
        }

        $loginUrl = self::opsBasePath($request) . '/login';

        if (! $request->user()) {
            return redirect($loginUrl);
        }

        if (! self::allows($request->user())) {
            if ($request->isMethod('GET') && (self::isOpsHost($request) || $request->is('platform-ops*'))) {
                return redirect($loginUrl);
            }
            abort(403, 'Akun Anda tidak memiliki izin Operator Platform TepatHR.ID.');
        }

        /** @var Response $response */
        $response = $next($request);
        $response->headers->set('X-Robots-Tag', 'noindex, nofollow, noarchive');
        $response->headers->set('Cache-Control', 'no-store, private');

        return $response;
    }
}
