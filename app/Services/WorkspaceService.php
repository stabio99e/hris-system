<?php

namespace App\Services;

use App\Models\Branch;
use App\Models\Company;
use App\Models\CompanyUser;
use App\Models\Employee;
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

    /**
     * Returns null if the user has full all-branch access (Owner or hr_admin) on this workspace,
     * or an array of strictly allowed branch IDs for restricted roles (manager, finance, employee, etc.).
     *
     * @return array<int>|null
     */
    public function resolveAllowedBranchIds(User $user, CompanyUser $membership): ?array
    {
        if ($membership->is_owner) {
            return null;
        }

        $role = DB::table('model_has_roles')
            ->join('roles', 'roles.id', '=', 'model_has_roles.role_id')
            ->where('model_has_roles.company_id', $membership->company_id)
            ->where('model_has_roles.model_type', User::class)
            ->where('model_has_roles.model_id', $user->id)
            ->value('roles.name');

        if ($role === 'hr_admin') {
            return null;
        }

        $activeCompanyBranchIds = Branch::withoutGlobalScopes()
            ->where('company_id', $membership->company_id)
            ->whereNull('deleted_at')
            ->pluck('id')
            ->map(fn ($id) => (int) $id)
            ->all();

        $pivotBranchIds = DB::table('branch_user')
            ->where('company_user_id', $membership->id)
            ->pluck('branch_id')
            ->map(fn ($id) => (int) $id)
            ->all();

        $validPivotIds = array_values(array_intersect($pivotBranchIds, $activeCompanyBranchIds));
        if (! empty($validPivotIds)) {
            return $validPivotIds;
        }

        $empBranchId = Employee::withoutGlobalScopes()
            ->where('company_id', $membership->company_id)
            ->where('user_id', $user->id)
            ->whereNull('deleted_at')
            ->value('branch_id');

        $fallbackId = $empBranchId ? (int) $empBranchId : ($membership->default_branch_id ? (int) $membership->default_branch_id : null);
        if ($fallbackId && in_array($fallbackId, $activeCompanyBranchIds, true)) {
            return [$fallbackId];
        }

        return ! empty($activeCompanyBranchIds) ? [$activeCompanyBranchIds[0]] : [];
    }

    public function switchWorkspace(User $user, int $companyId, ?int $branchId = null, bool $branchExplicit = true): CompanyUser
    {
        $membership = CompanyUser::with(['company', 'branches'])
            ->where('user_id', $user->id)
            ->where('company_id', $companyId)
            ->where('status', 'active')
            ->first();

        if (! $membership) {
            throw ValidationException::withMessages([
                'company_id' => ['Anda tidak memiliki akses ke workspace perusahaan ini.'],
            ]);
        }

        $allowedBranchIds = $this->resolveAllowedBranchIds($user, $membership);

        if ($allowedBranchIds === null) {
            // Owner / HR Admin: boleh akses semua cabang (null) maupun cabang spesifik
            if (! $branchExplicit) {
                $nextBranchId = $membership->default_branch_id;
                if ($nextBranchId && ! Branch::withoutGlobalScopes()->where('id', $nextBranchId)->where('company_id', $companyId)->whereNull('deleted_at')->exists()) {
                    $nextBranchId = null;
                }
            } else {
                if ($branchId !== null) {
                    $belongsToCompany = Branch::withoutGlobalScopes()
                        ->where('id', $branchId)
                        ->where('company_id', $companyId)
                        ->whereNull('deleted_at')
                        ->exists();

                    if (! $belongsToCompany) {
                        throw ValidationException::withMessages([
                            'branch_id' => ['Cabang tidak ditemukan pada workspace ini.'],
                        ]);
                    }
                }
                $nextBranchId = $branchId;
            }
        } else {
            // Manager / Finance / Role terbatas: hanya boleh mengakses cabang yang ditetapkan
            if (! $branchExplicit || $branchId === null) {
                $nextBranchId = ($membership->default_branch_id && in_array((int) $membership->default_branch_id, $allowedBranchIds, true))
                    ? (int) $membership->default_branch_id
                    : ($allowedBranchIds[0] ?? null);
            } else {
                if (! in_array((int) $branchId, $allowedBranchIds, true)) {
                    throw ValidationException::withMessages([
                        'branch_id' => ['Anda tidak memiliki akses ke cabang tersebut.'],
                    ]);
                }
                $nextBranchId = (int) $branchId;
            }
        }

        $membership->update([
            'default_branch_id' => $nextBranchId,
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
            // Inherit billing format & rates from the current workspace, or fallback to the owner's earliest workspace if unconfigured
            $billingSource = $currentCompany;
            $sourceSettings = is_array($billingSource->settings) ? $billingSource->settings : [];
            $hasBillingConfig = !empty($sourceSettings['billing_mode'])
                || !empty($sourceSettings['billing_amount'])
                || !empty($sourceSettings['billing_per_employee']);

            if (!$hasBillingConfig) {
                $primaryCompany = Company::query()
                    ->whereHas('companyUsers', fn ($q) => $q->where('user_id', $user->id)->where('is_owner', true))
                    ->orderBy('id')
                    ->first();
                if ($primaryCompany) {
                    $billingSource = $primaryCompany;
                    $sourceSettings = is_array($primaryCompany->settings) ? $primaryCompany->settings : [];
                    $hasBillingConfig = !empty($sourceSettings['billing_mode'])
                        || !empty($sourceSettings['billing_amount'])
                        || !empty($sourceSettings['billing_per_employee']);
                }
            }

            $billingCycle = $sourceSettings['billing_cycle'] ?? 'monthly';
            $newSettings = [];
            if ($hasBillingConfig || !empty($sourceSettings['billing_cycle']) || !empty($sourceSettings['billing_notes'])) {
                $newSettings = array_filter([
                    'billing_mode' => $sourceSettings['billing_mode'] ?? 'flat',
                    'billing_per_employee' => (float) ($sourceSettings['billing_per_employee'] ?? 0),
                    'billing_amount' => (float) ($sourceSettings['billing_amount'] ?? 0),
                    'billing_cycle' => $billingCycle,
                    'billing_notes' => $sourceSettings['billing_notes'] ?? null,
                ], fn ($v) => $v !== null);
            }

            $isTrial = ($billingSource->subscription_status ?? 'active') === 'trial';
            $startsAt = now();
            $endsAt = $isTrial
                ? ($billingSource->subscription_ends_at ?? $billingSource->trial_ends_at ?? now()->addDays(14))
                : ($billingCycle === 'yearly' ? now()->addYear() : now()->addMonth());

            $company = Company::create([
                'name' => $data['name'],
                'slug' => Str::slug($data['name']) . '-' . Str::lower(Str::random(4)),
                'industry' => $data['industry'] ?? null,
                'subscription_plan' => $billingSource->subscription_plan ?? $currentCompany->subscription_plan ?? 'business',
                'billing_type' => $billingSource->billing_type ?? $currentCompany->billing_type ?? 'full_service',
                'max_employees' => $billingSource->max_employees ?? $currentCompany->max_employees,
                'subscription_status' => $isTrial ? 'trial' : 'active',
                'subscription_starts_at' => $startsAt,
                'subscription_ends_at' => $endsAt,
                'trial_ends_at' => $isTrial ? $endsAt : null,
                'settings' => $newSettings ?: null,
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
