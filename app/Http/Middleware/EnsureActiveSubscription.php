<?php

namespace App\Http\Middleware;

use App\Models\Company;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class EnsureActiveSubscription
{
    public static function isCompanyExpired(?Company $company): bool
    {
        if (! $company) {
            return false;
        }

        $status = strtolower((string) ($company->subscription_status ?? 'trial'));
        if (in_array($status, ['suspended', 'cancelled', 'expired', 'past_due'], true)) {
            return true;
        }

        $endsAt = $company->subscription_ends_at ?: $company->trial_ends_at;
        if ($endsAt !== null && $endsAt->copy()->endOfDay()->isPast()) {
            return true;
        }

        return false;
    }

    public function handle(Request $request, Closure $next): Response
    {
        if (! app()->bound('currentCompanyId')) {
            return $next($request);
        }

        $company = Company::withoutGlobalScopes()->find((int) app('currentCompanyId'));
        if (! self::isCompanyExpired($company)) {
            return $next($request);
        }

        // Always allow workspace switching even when the current workspace is expired/suspended
        if (
            $request->is('portal/switch-workspace') ||
            $request->is('portal/hr/switch-workspace') ||
            $request->is('portal/switch-company') ||
            $request->is('v1/auth/switch-workspace') ||
            $request->is('api/v1/auth/switch-workspace')
        ) {
            return $next($request);
        }

        // Mobile / JSON API: block all employee endpoints when subscription is expired
        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json([
                'message' => 'Masa aktif langganan perusahaan telah berakhir. Silakan hubungi HR Admin untuk perpanjangan tagihan.',
                'code' => 'SUBSCRIPTION_EXPIRED',
            ], 403);
        }

        // Web Portal: allow only HR Billing page, TriPay self-checkout/check, and platform admin renew
        if (
            $request->is('portal/hr/billing') ||
            $request->is('portal/hr/billing/*') ||
            $request->is('portal/hr/subscription/renew')
        ) {
            return $next($request);
        }

        $isHrAdmin = (string) ($request->attributes->get('portalRole') ?? '') === 'hr_admin'
            || $request->is('portal/hr/*')
            || $request->is('portal/hr');

        if ($isHrAdmin) {
            return redirect('/portal/hr/billing')->withErrors([
                'billing' => 'Masa aktif langganan telah berakhir. Silakan selesaikan perpanjangan tagihan untuk membuka kembali semua menu.',
            ]);
        }

        return Inertia::render('Portal/SubscriptionExpired', [
            'companyName' => $company?->name ?? 'Perusahaan',
            'expiredAt' => ($company?->subscription_ends_at ?: $company?->trial_ends_at)?->format('Y-m-d'),
        ])->toResponse($request)->setStatusCode(403);
    }
}
