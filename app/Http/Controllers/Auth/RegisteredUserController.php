<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Services\RegistrationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    public function __construct(private RegistrationService $registrationService) {}

    public function create(Request $request): Response
    {
        return Inertia::render('Auth/Register', [
            'selectedPlan' => $request->query('plan', 'full_service'),
            'prefillEmail' => (string) $request->query('email', ''),
        ]);
    }

    public function createConsultation(Request $request): Response
    {
        return Inertia::render('Public/Consultation', [
            'selectedPlan' => $request->query('plan', 'full_service'),
        ]);
    }

    /**
     * Coba 14 Hari (Self-Service): langsung buat workspace, login otomatis, dan arahkan ke HR Dashboard.
     */
    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'company_name' => 'required|string|max:255',
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email',
            'phone' => 'nullable|string|max:30',
            'password' => 'required|string|min:8|confirmed',
            'subscription_plan' => 'nullable|in:attendance,payroll,full_service,starter,business,enterprise',
            'employee_count' => 'nullable|integer|min:1|max:100000',
        ]);

        $user = $this->registrationService->registerInstantTrial($data);

        Auth::login($user);
        $request->session()->regenerate();
        $request->session()->forget('url.intended');

        return redirect('/portal/hr/dashboard')->with(
            'success',
            'Selamat datang di TepatHR.ID! Workspace trial 14 hari Anda sudah aktif dan siap dieksplorasi.'
        );
    }

    /**
     * Konsultasikan Kebutuhan Anda Sekarang (halaman terpisah, masuk ke Portal OPS).
     */
    public function storeConsultation(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'company_name' => 'required|string|max:255',
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255',
            'phone' => 'required|string|max:30',
            'subscription_plan' => 'nullable|in:attendance,payroll,full_service,starter,business,enterprise',
            'employee_count' => 'nullable|integer|min:1|max:100000',
        ]);

        $order = $this->registrationService->createDemoBooking($data);

        return back()->with(
            'success',
            "Permintaan konsultasi ({$order->order_number}) untuk {$order->company_name} berhasil dikirim. Tim TepatHR.ID akan segera menghubungi Anda via WhatsApp atau Email."
        );
    }
}
