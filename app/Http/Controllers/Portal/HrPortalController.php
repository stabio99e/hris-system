<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Models\PayrollRun;
use App\Services\PayrollService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HrPortalController extends Controller
{
    public function __construct(private PayrollService $payrollService) {}

    public function employees(): Response
    {
        return Inertia::render('Hr/EmployeeDatabase', [
            'employees' => Employee::with('branch:id,name')->latest()->get(),
        ]);
    }

    public function payroll(): Response
    {
        return Inertia::render('Hr/PayrollProcessing', [
            'runs' => PayrollRun::latest()->get(),
        ]);
    }

    public function runPayroll(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'period_month' => 'required|integer|min:1|max:12',
            'period_year' => 'required|integer|min:2020',
            'cutoff_start' => 'required|date',
            'cutoff_end' => 'required|date|after_or_equal:cutoff_start',
        ]);

        $companyId = app()->bound('currentCompanyId') ? app('currentCompanyId') : 1;
        $branchId = app()->bound('currentBranchId') ? app('currentBranchId') : null;

        $this->payrollService->runPayroll($companyId, $branchId, $data, $request->user()?->id ?? 1);

        return back();
    }
}
