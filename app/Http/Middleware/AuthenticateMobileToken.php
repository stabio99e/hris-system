<?php

namespace App\Http\Middleware;

use App\Models\CompanyUser;
use App\Services\MobileTokenService;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class AuthenticateMobileToken
{
    public function __construct(private MobileTokenService $tokenService) {}

    public function handle(Request $request, Closure $next): Response
    {
        $resolved = $this->tokenService->authenticateBearer($request->bearerToken());

        if (! $resolved) {
            return response()->json([
                'message' => 'Sesi tidak valid atau telah berakhir. Silakan login kembali.',
            ], 401);
        }

        $user = $resolved['user'];

        $hasActiveWorkspace = CompanyUser::where('user_id', $user->id)
            ->where('status', 'active')
            ->exists();

        if (! $hasActiveWorkspace) {
            $this->tokenService->revokeAllUserTokens($user->id);

            return response()->json([
                'message' => 'Akun Anda tidak aktif atau telah dinonaktifkan oleh HR.',
            ], 403);
        }

        Auth::setUser($user);
        $request->setUserResolver(fn () => $user);
        app()->instance('currentMobileTokenId', $resolved['token_id']);

        return $next($request);
    }
}
