<?php

namespace App\Http\Middleware;

use App\Models\CompanyUser;
use App\Models\Employee;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ResolveWorkspaceContext
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        if (! $user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        $companyId = $request->header('X-Company-ID');
        $branchId = $request->header('X-Branch-ID');

        $membership = CompanyUser::where('user_id', $user->id)
            ->where('status', 'active')
            ->when($companyId, fn ($q) => $q->where('company_id', (int) $companyId))
            ->orderByDesc('last_switched_at')
            ->first();

        if (! $membership) {
            return response()->json(['message' => 'No active company workspace found.'], 403);
        }

        $resolvedBranchId = $branchId ? (int) $branchId : $membership->default_branch_id;
        if ($resolvedBranchId) {
            $validBranch = \App\Models\Branch::withoutGlobalScopes()
                ->where('id', $resolvedBranchId)
                ->where('company_id', $membership->company_id)
                ->whereNull('deleted_at')
                ->exists();

            if (! $validBranch) {
                $resolvedBranchId = null;
            }
        }

        app()->instance('currentCompanyId', $membership->company_id);
        app()->instance('currentBranchId', $resolvedBranchId);

        $employee = Employee::where('company_id', $membership->company_id)
            ->where('user_id', $user->id)
            ->first();

        if ($employee) {
            app()->instance('currentEmployee', $employee);
        }

        return $next($request);
    }
}
