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
        // Semua prop di bawah memakai closure (lazy) karena share() dijalankan SEBELUM
        // middleware route (ResolveWorkspaceContext). Closure baru dievaluasi saat render,
        // sehingga currentCompanyId/currentBranchId sudah terisi dengan benar.
        $workspaces = function () use ($request) {
            $user = $request->user();
            if (! $user) {
                return [];
            }

            return CompanyUser::with(['company.branches'])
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
                ->values();
        };

        return array_merge(parent::share($request), [
            'auth' => [
                'user' => fn () => $request->user() ? [
                    'id' => $request->user()->id,
                    'name' => $request->user()->name,
                    'email' => $request->user()->email,
                ] : null,
            ],
            'workspaces' => $workspaces,
            'currentCompanyId' => fn () => app()->bound('currentCompanyId') ? app('currentCompanyId') : null,
            'currentBranchId' => fn () => app()->bound('currentBranchId') ? app('currentBranchId') : null,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'import_errors' => fn () => $request->session()->get('import_errors', []),
            ],
        ]);
    }
}
