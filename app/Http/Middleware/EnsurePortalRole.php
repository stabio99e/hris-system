<?php

namespace App\Http\Middleware;

use App\Models\CompanyUser;
use App\Services\RbacService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsurePortalRole
{
    public function __construct(private RbacService $rbacService) {}

    public function handle(Request $request, Closure $next, string ...$allowedRoles): Response
    {
        $user = $request->user();
        $companyId = app()->bound('currentCompanyId') ? (int) app('currentCompanyId') : null;

        if (! $user || ! $companyId) {
            abort(403, 'Workspace tidak ditemukan.');
        }

        $portal = match (true) {
            in_array('hr_admin', $allowedRoles, true) => 'hr',
            in_array('manager', $allowedRoles, true) => 'manager',
            in_array('finance', $allowedRoles, true) => 'finance',
            default => 'hr',
        };

        $isOwner = CompanyUser::where('company_id', $companyId)
            ->where('user_id', $user->id)
            ->where('is_owner', true)
            ->exists();

        if ($isOwner && in_array($portal, ['hr', 'manager', 'finance'], true)) {
            return $next($request);
        }

        $accessiblePortals = $this->rbacService->getAccessiblePortals($user, $companyId, $isOwner);
        if (! in_array($portal, $accessiblePortals, true)) {
            abort(403, 'Akses ditolak. Portal ini tidak sesuai dengan role akun Anda.');
        }

        $ctx = $this->rbacService->getUserAccessContext($user, $companyId, $isOwner);
        if ($ctx['enforce_granular'] && ! in_array('*', $ctx['permissions'], true)) {
            $requiredPerm = $this->rbacService->requiredPermissionForRequest($request, $portal);
            if ($requiredPerm !== null && ! in_array($requiredPerm, $ctx['permissions'], true)) {
                abort(403, "Role '{$ctx['role']}' tidak memiliki izin modul ({$requiredPerm}) untuk membuka halaman ini.");
            }
        }

        return $next($request);
    }
}
