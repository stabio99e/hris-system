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
    /**
     * Apakah user boleh melakukan aksi operator platform (approve order, perpanjang langganan).
     */
    public static function allows(?object $user): bool
    {
        if (app()->environment('local')) {
            return true;
        }

        $admins = array_filter(array_map('trim', explode(',', (string) env('PLATFORM_ADMIN_EMAILS', ''))));

        return $user !== null && in_array($user->email, $admins, true);
    }

    public function handle(Request $request, Closure $next): Response
    {
        if (! self::allows($request->user())) {
            abort(403, 'Halaman ini hanya untuk operator platform.');
        }

        return $next($request);
    }
}
