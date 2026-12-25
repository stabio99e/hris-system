<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Services\RegistrationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    public function __construct(private RegistrationService $registrationService) {}

    public function create(Request $request): Response
    {
        return Inertia::render('Auth/Register', [
            'selectedPlan' => $request->query('plan', 'business'),
            'selectedBilling' => $request->query('billing', 'per_employee'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'company_name' => 'required|string|max:255',
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email',
            'phone' => 'nullable|string|max:30',
            'password' => 'required|string|min:8|confirmed',
            'subscription_plan' => 'nullable|in:starter,business,enterprise',
            'billing_type' => 'nullable|in:per_employee,flat',
            'employee_count' => 'nullable|integer|min:1',
        ]);

        $order = $this->registrationService->createOrder($data);

        return redirect('/register/success')->with('registration_order', [
            'order_number' => $order->order_number,
            'company_name' => $order->company_name,
            'name' => $order->name,
            'email' => $order->email,
            'subscription_plan' => $order->subscription_plan,
            'billing_type' => $order->billing_type,
            'employee_count' => $order->employee_count,
            'amount' => $order->amount,
        ]);
    }

    public function success(Request $request): Response|RedirectResponse
    {
        $order = $request->session()->get('registration_order');
        if (! $order) {
            return redirect('/register');
        }

        return Inertia::render('Auth/RegisterSuccess', [
            'order' => $order,
        ]);
    }
}
