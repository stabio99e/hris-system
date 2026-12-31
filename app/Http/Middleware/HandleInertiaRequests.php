<?php

namespace App\Http\Middleware;

use App\Models\Company;
use App\Models\CompanyUser;
use App\Services\PricingService;
use App\Services\RbacService;
use App\Services\WorkspaceService;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function share(Request $request): array
    {
        $workspaces = function () use ($request) {
            $user = $request->user();
            if (! $user) {
                return [];
            }

            /** @var WorkspaceService $workspaceService */
            $workspaceService = app(WorkspaceService::class);
            /** @var RbacService $rbacService */
            $rbacService = app(RbacService::class);

            return CompanyUser::with(['company.branches'])
                ->where('user_id', $user->id)
                ->where('status', 'active')
                ->get()
                ->filter(fn (CompanyUser $cu) => $cu->company !== null && ! empty($rbacService->getAccessiblePortals($user, (int) $cu->company_id, (bool) $cu->is_owner)))
                ->map(function (CompanyUser $cu) use ($user, $workspaceService) {
                    $allowedBranchIds = $workspaceService->resolveAllowedBranchIds($user, $cu);
                    $canAllBranches = $allowedBranchIds === null;

                    $visibleBranches = $cu->company->branches
                        ->when(! $canAllBranches, fn ($col) => $col->whereIn('id', $allowedBranchIds))
                        ->map(fn ($b) => [
                            'id' => $b->id,
                            'name' => $b->name,
                        ])
                        ->values();

                    return [
                        'id' => $cu->company->id,
                        'name' => $cu->company->name,
                        'can_all_branches' => $canAllBranches,
                        'branches' => $visibleBranches,
                    ];
                })
                ->values();
        };

        $authContext = function () use ($request) {
            $user = $request->user();
            if (! $user) {
                return ['user' => null, 'role' => null, 'permissions' => [], 'accessible_portals' => []];
            }

            $companyId = app()->bound('currentCompanyId') ? (int) app('currentCompanyId') : null;
            if (! $companyId) {
                $firstCu = CompanyUser::where('user_id', $user->id)->where('status', 'active')->orderByDesc('last_switched_at')->first();
                $companyId = $firstCu?->company_id;
            }

            $role = null;
            $permissions = ['*'];
            $accessiblePortals = [];
            $currentPlan = null;

            if ($companyId) {
                $isOwner = CompanyUser::where('company_id', $companyId)
                    ->where('user_id', $user->id)
                    ->where('is_owner', true)
                    ->exists();

                /** @var RbacService $rbac */
                $rbac = app(RbacService::class);
                /** @var PricingService $pricing */
                $pricing = app(PricingService::class);
                $company = Company::find($companyId);
                $planName = $pricing->normalizePlan($company?->subscription_plan);
                $billingType = $company?->billing_type ?: 'custom';
                $planFeatures = $pricing->getFeatures($planName);

                $ctx = $rbac->getUserAccessContext($user, (int) $companyId, $isOwner);
                $role = $ctx['role'];
                $permissions = $ctx['enforce_granular']
                    ? $ctx['permissions']
                    : ['*'];
                $rawPortals = $rbac->getAccessiblePortals($user, (int) $companyId, $isOwner);
                $accessiblePortals = array_values(array_filter($rawPortals, function (string $p) use ($planFeatures) {
                    if ($p === 'manager') {
                        return (bool) ($planFeatures['manager_portal'] ?? false);
                    }
                    if ($p === 'finance') {
                        return (bool) ($planFeatures['finance_portal'] ?? false);
                    }
                    return true;
                }));

                $currentPlan = [
                    'name' => $planName,
                    'label' => $pricing->planDisplayName($planName),
                    'billing_type' => $billingType,
                    'max_employees' => $company?->max_employees,
                    'features' => $planFeatures,
                    'limits' => $pricing->getLimits($planName, $billingType),
                ];
            }

            return [
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                ],
                'role' => $role,
                'permissions' => $permissions,
                'accessible_portals' => $accessiblePortals,
                'plan' => $currentPlan,
            ];
        };

        return array_merge(parent::share($request), [
            'auth' => $authContext,
            'workspaces' => $workspaces,
            'announcement' => fn () => app(\App\Services\AnnouncementService::class)->getActiveAnnouncement(),
            'subscriptionExpired' => fn () => app()->bound('currentCompanyId')
                ? \App\Http\Middleware\EnsureActiveSubscription::isCompanyExpired(
                    Company::withoutGlobalScopes()->find((int) app('currentCompanyId'))
                )
                : false,
            'currentCompanyId' => fn () => app()->bound('currentCompanyId') ? app('currentCompanyId') : null,
            'currentBranchId' => fn () => app()->bound('currentBranchId') ? app('currentBranchId') : null,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'import_errors' => fn () => $request->session()->get('import_errors', []),
            ],
        ]);
    }
}
