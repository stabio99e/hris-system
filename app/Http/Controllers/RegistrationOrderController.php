<?php

namespace App\Http\Controllers;

use App\Models\RegistrationOrder;
use App\Services\RegistrationService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class RegistrationOrderController extends Controller
{
    public function __construct(private RegistrationService $registrationService) {}

    public function index(): Response
    {
        return Inertia::render('RegistrationOrders', [
            'orders' => RegistrationOrder::latest()->get(),
        ]);
    }

    public function approve(RegistrationOrder $order): RedirectResponse
    {
        if ($order->payment_status === 'pending') {
            $this->registrationService->approveOrder($order);
        }

        return back();
    }

    public function reject(RegistrationOrder $order): RedirectResponse
    {
        if ($order->payment_status === 'pending') {
            $order->update(['payment_status' => 'rejected']);
        }

        return back();
    }
}
