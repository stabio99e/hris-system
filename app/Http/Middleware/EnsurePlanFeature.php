<?php

namespace App\Http\Middleware;

use App\Models\Company;
use App\Services\PricingService;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

/**
 * Memastikan perusahaan aktif memiliki paket langganan yang mengizinkan akses ke modul/fitur tertentu.
 * Dijalankan setelah ResolveWorkspaceContext agar `currentCompanyId` sudah tersedia.
 */
class EnsurePlanFeature
{
    public function __construct(private readonly PricingService $pricingService)
    {
    }

    public function handle(Request $request, Closure $next, string $feature): Response
    {
        $companyId = app()->bound('currentCompanyId') ? (int) app('currentCompanyId') : null;
        if (! $companyId) {
            return $next($request);
        }

        $company = Company::find($companyId);
        if (! $company) {
            return $next($request);
        }

        $plan = $this->pricingService->normalizePlan($company->subscription_plan);
        if ($this->pricingService->hasFeature($plan, $feature)) {
            return $next($request);
        }

        $required = $this->pricingService->requiredPlanFor($feature);
        $label = $this->pricingService->featureLabel($feature);
        $currentLabel = $this->pricingService->planDisplayName($plan);
        $message = "Fitur {$label} termasuk dalam {$required} atau Full Service. Layanan aktif perusahaan Anda saat ini adalah {$currentLabel}. Hubungi tim sales TepatHR.ID untuk mengaktifkan modul ini.";

        $apiDomain = strtolower(trim((string) env('API_DOMAIN', 'api.tepathr.id')));
        $isApiRequest = ($apiDomain !== '' && strtolower($request->getHost()) === $apiDomain)
            || $request->is('api/*')
            || $request->is('v1/*')
            || ($request->expectsJson() && ! $request->header('X-Inertia'));

        if ($isApiRequest) {
            return response()->json([
                'message' => $message,
                'error_code' => 'PLAN_FEATURE_LOCKED',
                'feature' => $feature,
                'current_plan' => $plan,
                'required_plan' => $required,
            ], 403);
        }

        // Untuk halaman web GET, tampilkan halaman info modul rapi di dalam PortalLayout (bukan 403)
        if ($request->isMethod('GET')) {
            $portal = $request->is('portal/manager*')
                ? 'manager'
                : ($request->is('portal/finance*') ? 'finance' : 'hr');

            $highlights = $required === 'Payroll Service'
                ? [
                    'Payroll Otomatis (BPJS Kesehatan, JHT, JKK, JKM, JP) & PPh 21 TER PP 58/2023',
                    'Slip Gaji PDF di Aplikasi Mobile Karyawan',
                    'Reimbursement, Expense Management & Verifikasi Berlapis HR → Finance',
                    'Ekspor CSV Bulk Transfer Payroll Perbankan',
                ]
                : [
                    'Absensi GPS Geofencing & Kamera Selfie Langsung di Mobile',
                    'Shift & Auto-Generate Jadwal Kerja Multi-Cabang',
                    'Pengajuan Cuti, Izin, Leave Policy & Portal Manager',
                    'KPI Cycles, Training Management & Recruitment Pipeline',
                ];

            return Inertia::render('Portal/FeatureLocked', [
                'portal' => $portal,
                'feature' => $feature,
                'featureLabel' => $label,
                'currentPlan' => $currentLabel,
                'requiredPlan' => $required,
                'highlights' => $highlights,
            ])->toResponse($request);
        }

        abort(403, $message);
    }
}
