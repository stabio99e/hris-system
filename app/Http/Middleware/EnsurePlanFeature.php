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

        $plan = $company->subscription_plan ?: 'starter';
        if ($this->pricingService->hasFeature($plan, $feature)) {
            return $next($request);
        }

        $required = $this->pricingService->requiredPlanFor($feature);
        $label = $this->pricingService->featureLabel($feature);
        $currentLabel = ucfirst($plan);
        $message = "Fitur {$label} hanya tersedia mulai paket {$required}. Paket perusahaan Anda saat ini adalah {$currentLabel}. Silakan upgrade paket di menu Company Settings.";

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
                'required_plan' => strtolower($required),
            ], 403);
        }

        // Untuk halaman web GET, tampilkan halaman upgrade rapi di dalam PortalLayout (bukan 403)
        if ($request->isMethod('GET')) {
            $portal = $request->is('portal/manager*')
                ? 'manager'
                : ($request->is('portal/finance*') ? 'finance' : 'hr');

            $highlights = strtolower($required) === 'enterprise'
                ? [
                    'Multi-Company Workspace Switcher Unlimited',
                    'KPI Cycles, Performance Review & Self-Assessment',
                    'Training Management, Sertifikasi & Klaim Hadir Susulan',
                    'Recruitment Pipeline (Job Posting & Applicant Tracking)',
                ]
                : [
                    'Maks. 3 Workspace Perusahaan & Multi-Cabang Unlimited',
                    'Payroll Otomatis (BPJS Kesehatan, JHT, JKK, JKM, JP) & PPh 21 TER PP 58/2023',
                    'Slip Gaji PDF & Ekspor CSV Bulk Transfer Bank Mandiri Kopra',
                    'Reimbursement, Expense Management, Portal Manager & Portal Finance',
                ];

            return Inertia::render('Portal/FeatureLocked', [
                'portal' => $portal,
                'feature' => $feature,
                'featureLabel' => $label,
                'currentPlan' => $plan,
                'requiredPlan' => $required,
                'highlights' => $highlights,
            ])->toResponse($request);
        }

        abort(403, $message);
    }
}
