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
