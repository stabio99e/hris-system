<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Foundation\Http\Middleware\PreventRequestsDuringMaintenance as BasePreventRequestsDuringMaintenance;
use Illuminate\Http\Request;

class PreventRequestsDuringMaintenance extends BasePreventRequestsDuringMaintenance
{
    /**
     * Keep API (api.tepathr.id, /api/*, /v1/*) and Platform Ops (ops.tepathr.id, /platform-ops*)
     * online while the web frontend is in maintenance mode (`php artisan down`).
     */
    public function handle($request, Closure $next)
    {
        if ($this->shouldBypassForHostOrPath($request)) {
            return $next($request);
        }

        return parent::handle($request, $next);
    }

    private function shouldBypassForHostOrPath(Request $request): bool
    {
        $host = strtolower(trim((string) $request->getHost()));
        $apiDomain = strtolower(trim((string) env('API_DOMAIN', 'api.tepathr.id')));
        $opsDomain = strtolower(trim((string) env('OPS_DOMAIN', 'ops.tepathr.id')));

        if ($apiDomain !== '' && $host === $apiDomain) {
            return true;
        }

        if ($opsDomain !== '' && $host === $opsDomain) {
            return true;
        }

        if (
            $request->is('api/*') ||
            $request->is('v1/*') ||
            $request->is('callbacks/tripay') ||
            $request->is('platform-ops') ||
            $request->is('platform-ops/*') ||
            $request->is('up')
        ) {
            return true;
        }

        return false;
    }
}
