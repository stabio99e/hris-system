<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Models\PayrollRun;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FinancePortalController extends Controller
{
    public function dashboard(): Response
    {
        return Inertia::render('Finance/FinanceDashboard', [
            'stats' => [
                'pending_reimbursements' => 0,
                'pending_payrolls' => PayrollRun::where('status', 'pending_finance')->count(),
                'total_expenses' => 0,
                'completed_payments' => 0,
            ],
        ]);
    }

    public function payrollVerification(): Response
    {
        return Inertia::render('Finance/PayrollVerification', [
            'runs' => PayrollRun::latest()->get(),
        ]);
    }

    public function verifyPayroll(Request $request, PayrollRun $payrollRun): RedirectResponse
    {
        $payrollRun->update([
            'status' => 'verified',
            'verified_by' => $request->user()?->id,
            'verified_at' => now(),
        ]);

        return back();
    }
}
