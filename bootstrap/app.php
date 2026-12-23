<?php

use App\Models\CompanyUser;
use App\Services\RbacService;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || ($request->expectsJson() && ! $request->header('X-Inertia')),
        );

        $exceptions->respond(function (Response $response, \Throwable $exception, Request $request): Response {
            if ($request->is('api/*') || ($request->expectsJson() && ! $request->header('X-Inertia'))) {
                return $response;
            }

            $status = $response->getStatusCode();
            $alwaysCustomStatuses = [401, 403, 404, 405, 419, 429, 503];
            $renderCustom500 = $status === 500 && ! app()->hasDebugModeEnabled();

            if (! in_array($status, $alwaysCustomStatuses, true) && ! $renderCustom500) {
                return $response;
            }

            $homeUrl = '/';
            $homeLabel = 'Kembali ke Beranda';
            $isAuthenticated = false;

            try {
                $user = $request->user();
                if ($user) {
                    $isAuthenticated = true;
                    $activeMemberships = CompanyUser::where('user_id', $user->id)
                        ->where('status', 'active')
                        ->get();

                    if ($activeMemberships->isNotEmpty()) {
                        $membership = $activeMemberships->sortByDesc('last_switched_at')->first();
                        $isOwner = $activeMemberships->contains('is_owner', true);
                        $resolved = app(RbacService::class)->resolveHomePortal($user, $membership, $isOwner);
                        if ($resolved) {
                            $homeUrl = $resolved['url'];
                            $homeLabel = $resolved['label'];
                        }
                    }
                }
            } catch (\Throwable) {
                // Tetap render halaman error meski sesi/DB belum tersedia
            }

            $customMessage = null;
            if ($exception instanceof HttpExceptionInterface && trim($exception->getMessage()) !== '') {
                $msg = trim($exception->getMessage());
                // Abaikan pesan generik bahasa Inggris bawaan Symfony untuk 404 route agar tetap Bahasa Indonesia
                if (! str_starts_with($msg, 'The route ') && ! str_starts_with($msg, 'No query results for model')) {
                    $customMessage = $msg;
                }
            }

            return Inertia::render('ErrorPage', [
                'status' => $status,
                'customMessage' => $customMessage,
                'requestPath' => $request->path(),
                'homeUrl' => $homeUrl,
                'homeLabel' => $homeLabel,
                'isAuthenticated' => $isAuthenticated,
            ])
                ->toResponse($request)
                ->setStatusCode($status);
        });
    })->create();
