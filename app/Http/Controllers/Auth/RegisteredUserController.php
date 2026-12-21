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
        ]);

        $this->registrationService->createOrder($data);

        return redirect('/registration-orders');
    }
}
