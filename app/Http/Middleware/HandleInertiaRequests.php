<?php

namespace App\Http\Middleware;

use App\Models\CompanyUser;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function share(Request $request): array
    {
        $user = $request->user();

        $workspaces = $user
            ? CompanyUser::with(['company.branches'])
                ->where('user_id', $user->id)
                ->where('status', 'active')
                ->get()
                ->map(fn ($cu) => [
                    'id' => $cu->company->id,
                    'name' => $cu->company->name,
                    'branches' => $cu->company->branches->map(fn ($b) => [
                        'id' => $b->id,
                        'name' => $b->name,
                    ]),
                ])
            : [];

        return array_merge(parent::share($request), [
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                ] : null,
            ],
            'workspaces' => $workspaces,
            'currentCompanyId' => app()->bound('currentCompanyId') ? app('currentCompanyId') : (collect($workspaces)->first()['id'] ?? null),
            'currentBranchId' => app()->bound('currentBranchId') ? app('currentBranchId') : null,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'import_errors' => fn () => $request->session()->get('import_errors', []),
            ],
        ]);
    }
}
