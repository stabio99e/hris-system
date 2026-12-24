<?php

namespace App\Http\Controllers\Api\Mobile;

use App\Http\Controllers\Controller;
use App\Models\CompanyUser;
use App\Models\User;
use App\Services\MobileTokenService;
use App\Services\WorkspaceService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function __construct(
        private WorkspaceService $workspaceService,
        private MobileTokenService $tokenService,
    ) {}

    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => 'required|string|email|max:255',
            'password' => 'required|string',
            'device_name' => 'nullable|string|max:120',
            'fcm_token' => 'nullable|string|max:255',
        ], [
            'email.required' => 'Alamat email wajib diisi.',
            'email.email' => 'Format alamat email tidak valid.',
            'password.required' => 'Kata sandi wajib diisi.',
        ]);

        $email = strtolower(trim($credentials['email']));
        $user = User::where('email', $email)->first();

        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Email atau kata sandi tidak sesuai.'],
            ]);
        }

        $hasActiveMembership = CompanyUser::where('user_id', $user->id)
            ->where('status', 'active')
            ->exists();

        if (! $hasActiveMembership) {
            return response()->json([
                'message' => 'Akun Anda belum memiliki workspace aktif atau telah dinonaktifkan oleh HR.',
            ], 403);
        }

        if (! empty($credentials['fcm_token']) && Schema::hasColumn('users', 'fcm_token')) {
            $user->forceFill(['fcm_token' => $credentials['fcm_token']])->save();
        }

        $issued = $this->tokenService->issueToken(
            $user,
            $credentials['device_name'] ?? 'tepathr-mobile'
        );

        $workspaces = $this->workspaceService->getUserWorkspaces($user);

        return response()->json([
            'token' => $issued['plain_text_token'],
            'token_type' => 'Bearer',
            'expires_at' => $issued['expires_at'],
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
            ],
            'workspaces' => $workspaces,
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        if (app()->bound('currentMobileTokenId')) {
            $this->tokenService->revokeTokenById((int) app('currentMobileTokenId'));
        } elseif ($request->user()) {
            $this->tokenService->revokeAllUserTokens((int) $request->user()->id);
        }

        return response()->json(['message' => 'Berhasil keluar dari sesi aplikasi.']);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
            ],
            'workspaces' => $this->workspaceService->getUserWorkspaces($user),
        ]);
    }

    public function switchWorkspace(Request $request): JsonResponse
    {
        $data = $request->validate([
            'company_id' => 'required|integer|exists:companies,id',
            'branch_id' => 'nullable|integer|exists:branches,id',
        ]);

        $membership = $this->workspaceService->switchWorkspace(
            $request->user(),
            (int) $data['company_id'],
            isset($data['branch_id']) ? (int) $data['branch_id'] : null
        );

        return response()->json([
            'message' => 'Workspace berhasil diganti.',
            'workspace' => $membership->load(['company', 'defaultBranch']),
        ]);
    }
}
