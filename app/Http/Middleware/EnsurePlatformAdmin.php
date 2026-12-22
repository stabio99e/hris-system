<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Melindungi halaman internal operator SaaS (approval order pendaftaran).
 *
 * - Environment local  : terbuka agar alur dev tetap mudah dicoba.
 * - Environment lain   : wajib login dan email harus terdaftar di PLATFORM_ADMIN_EMAILS (.env, pisahkan koma).
 */
class EnsurePlatformAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        if (app()->environment('local')) {
            return $next($request);
        }

        $user = $request->user();
        $admins = array_filter(array_map('trim', explode(',', (string) env('PLATFORM_ADMIN_EMAILS', ''))));

        if (! $user || ! in_array($user->email, $admins, true)) {
            abort(403, 'Halaman ini hanya untuk operator platform.');
        }

        return $next($request);
    }
}
