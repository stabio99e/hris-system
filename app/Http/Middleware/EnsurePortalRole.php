<?php

namespace App\Http\Middleware;

use App\Models\CompanyUser;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class EnsurePortalRole
{
    public function handle(Request $request, Closure $next, string ...$allowedRoles): Response
    {
        $user = $request->user();
        $companyId = app()->bound('currentCompanyId') ? app('currentCompanyId') : null;

        if (! $user || ! $companyId) {
            abort(403, 'Workspace tidak ditemukan.');
        }

        $isOwner = CompanyUser::where('company_id', $companyId)
            ->where('user_id', $user->id)
            ->where('is_owner', true)
            ->exists();

        if ($isOwner && in_array('hr_admin', $allowedRoles, true)) {
            return $next($request);
        }

        $roleName = DB::table('model_has_roles')
            ->join('roles', 'roles.id', '=', 'model_has_roles.role_id')
            ->where('model_has_roles.company_id', $companyId)
            ->where('model_has_roles.model_type', get_class($user))
            ->where('model_has_roles.model_id', $user->id)
            ->value('roles.name');

        if (! $roleName || ! in_array($roleName, $allowedRoles, true)) {
            abort(403, 'Akses ditolak. Portal ini tidak sesuai dengan role akun Anda.');
        }

        return $next($request);
    }
}
