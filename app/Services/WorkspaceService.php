<?php

namespace App\Services;

use App\Models\CompanyUser;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;

class WorkspaceService
{
    public function getUserWorkspaces(User $user): Collection
    {
        return CompanyUser::with(['company', 'defaultBranch', 'branches'])
            ->where('user_id', $user->id)
            ->where('status', 'active')
            ->get();
    }

    public function switchWorkspace(User $user, int $companyId, ?int $branchId = null): CompanyUser
    {
        $membership = CompanyUser::with(['company', 'branches'])
            ->where('user_id', $user->id)
            ->where('company_id', $companyId)
            ->where('status', 'active')
            ->first();

        if (! $membership) {
            throw ValidationException::withMessages([
                'company_id' => ['You do not have access to this company workspace.'],
            ]);
        }

        if ($branchId !== null && $membership->branches->isNotEmpty()) {
            if (! $membership->branches->contains('id', $branchId)) {
                throw ValidationException::withMessages([
                    'branch_id' => ['You do not have access to this branch.'],
                ]);
            }
        }

        $membership->update([
            'default_branch_id' => $branchId ?? $membership->default_branch_id,
            'last_switched_at' => now(),
        ]);

        return $membership;
    }
}
