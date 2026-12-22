<?php

namespace App\Services;

use App\Models\Branch;
use App\Models\Company;
use App\Models\CompanyUser;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class WorkspaceService
{
    public function __construct(private PricingService $pricingService) {}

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

        if ($branchId !== null) {
            $belongsToCompany = Branch::withoutGlobalScopes()
                ->where('id', $branchId)
                ->where('company_id', $companyId)
                ->whereNull('deleted_at')
                ->exists();

            if (! $belongsToCompany || ($membership->branches->isNotEmpty() && ! $membership->branches->contains('id', $branchId))) {
                throw ValidationException::withMessages([
                    'branch_id' => ['You do not have access to this branch.'],
                ]);
            }
        }

        $membership->update([
            'default_branch_id' => $branchId,
            'last_switched_at' => now(),
        ]);

        return $membership;
    }

    public function createCompany(User $user, Company $currentCompany, array $data): Company
    {
        $limits = $this->pricingService->getLimits($currentCompany->subscription_plan ?? 'starter');
        $ownedCount = CompanyUser::where('user_id', $user->id)->where('is_owner', true)->count();

        if ($limits['max_companies'] !== null && $ownedCount >= $limits['max_companies']) {
            throw ValidationException::withMessages([
                'name' => ["Paket {$currentCompany->subscription_plan} maksimal {$limits['max_companies']} workspace perusahaan. Upgrade paket untuk menambah workspace."],
            ]);
        }

        return DB::transaction(function () use ($user, $currentCompany, $data) {
            $company = Company::create([
                'name' => $data['name'],
                'slug' => Str::slug($data['name']) . '-' . Str::lower(Str::random(4)),
                'industry' => $data['industry'] ?? null,
                'subscription_plan' => $currentCompany->subscription_plan ?? 'business',
                'subscription_status' => 'active',
            ]);

            $branch = Branch::create([
                'company_id' => $company->id,
                'name' => 'Kantor Pusat (HQ)',
                'code' => 'HQ',
                'is_headquarters' => true,
                'is_active' => true,
            ]);

            CompanyUser::create([
                'company_id' => $company->id,
                'user_id' => $user->id,
                'default_branch_id' => $branch->id,
                'is_owner' => true,
                'status' => 'active',
                'last_switched_at' => now(),
            ]);

            $roleId = null;
            foreach (['hr_admin', 'manager', 'finance', 'employee'] as $rName) {
                $id = DB::table('roles')->insertGetId([
                    'company_id' => $company->id,
                    'name' => $rName,
                    'guard_name' => 'web',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
                if ($rName === 'hr_admin') {
                    $roleId = $id;
                }
            }

            DB::table('model_has_roles')->insert([
                'role_id' => $roleId,
                'company_id' => $company->id,
                'model_type' => User::class,
                'model_id' => $user->id,
            ]);

            return $company;
        });
    }

    public function createBranch(Company $company, array $data): Branch
    {
        $limits = $this->pricingService->getLimits($company->subscription_plan ?? 'starter');
        $branchCount = Branch::where('company_id', $company->id)->count();

        if ($limits['max_branches'] !== null && $branchCount >= $limits['max_branches']) {
            throw ValidationException::withMessages([
                'name' => ["Paket {$company->subscription_plan} maksimal {$limits['max_branches']} cabang. Upgrade ke Business/Enterprise untuk multi-cabang."],
            ]);
        }

        return Branch::create(array_merge($data, [
            'company_id' => $company->id,
            'is_active' => true,
        ]));
    }
}
