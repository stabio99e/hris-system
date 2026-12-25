<?php

namespace App\Http\Controllers;

use App\Http\Middleware\EnsurePlatformAdmin;
use App\Models\RegistrationOrder;
use App\Services\RegistrationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RegistrationOrderController extends Controller
{
    public function __construct(private RegistrationService $registrationService) {}

    public function index(Request $request): Response
    {
        return Inertia::render('RegistrationOrders', [
            'orders' => RegistrationOrder::latest()->get(),
            'opsBasePath' => EnsurePlatformAdmin::opsBasePath($request),
            'opsDomain' => (string) env('OPS_DOMAIN', 'ops.tepathr.id'),
            'appEnv' => app()->environment(),
            'operator' => [
                'name' => $request->user()?->name ?? 'Operator',
                'email' => $request->user()?->email ?? '',
            ],
        ]);
    }

    public function approve(RegistrationOrder $order): RedirectResponse
    {
        if ($order->payment_status === 'pending') {
            $this->registrationService->approveOrder($order);
        }

        return back()->with('success', "Order {$order->order_number} ({$order->company_name}) berhasil disetujui dan workspace telah aktif.");
    }

    public function reject(RegistrationOrder $order): RedirectResponse
    {
        if ($order->payment_status === 'pending') {
            $order->update(['payment_status' => 'rejected']);
        }

        return back()->with('success', "Order {$order->order_number} ditolak.");
    }
}
