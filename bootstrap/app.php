<?php

use App\Http\Middleware\ForceNoIndexHeader;
use App\Models\CompanyUser;
use App\Services\RbacService;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        then: function (): void {
            $apiDomain = trim((string) env('API_DOMAIN', 'api.tepathr.id'));
            if ($apiDomain !== '') {
                $registerV1Routes = require __DIR__.'/../routes/api_v1.php';

                Route::domain($apiDomain)
                    ->middleware(['api', ForceNoIndexHeader::class])
                    ->group(function () use ($registerV1Routes) {
                        Route::get('/', fn () => response()->json([
                            'service' => 'TepatHR.ID API',
                            'version' => 'v1',
                            'status' => 'ok',
                        ]));

                        Route::prefix('v1')->group(function () use ($registerV1Routes) {
                            $registerV1Routes(false);
                        });
                    });
            }

            // Fallback web selalu didaftarkan paling akhir agar tidak menelan route api.tepathr.id/v1/*
            Route::fallback(function () {
                abort(404);
            })->middleware('web');
        },
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->validateCsrfTokens(except: [
            'callbacks/tripay',
            'api/callbacks/tripay',
        ]);
        $middleware->replace(
            \Illuminate\Foundation\Http\Middleware\PreventRequestsDuringMaintenance::class,
            \App\Http\Middleware\PreventRequestsDuringMaintenance::class
        );
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $isApiRequest = static function (Request $request): bool {
            $apiDomain = strtolower(trim((string) env('API_DOMAIN', 'api.tepathr.id')));
            $isApiHost = $apiDomain !== '' && strtolower($request->getHost()) === $apiDomain;

            return $isApiHost
                || $request->is('api/*')
                || $request->is('v1/*')
                || ($request->expectsJson() && ! $request->header('X-Inertia'));
        };

        $exceptions->shouldRenderJsonWhen($isApiRequest);

        $exceptions->respond(function (Response $response, \Throwable $exception, Request $request) use ($isApiRequest): Response {
            if ($isApiRequest($request)) {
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
                        $resolved = app(RbacService::class)->resolveHomePortal($user, $membership, (bool) $membership->is_owner);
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

            if ($status === 503 && $customMessage === null) {
                $cachedMsg = \Illuminate\Support\Facades\Cache::get('platform:maintenance_message');
                if (is_string($cachedMsg) && trim($cachedMsg) !== '') {
                    $customMessage = trim($cachedMsg);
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
