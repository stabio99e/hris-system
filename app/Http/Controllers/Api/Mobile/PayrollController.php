<?php

namespace App\Http\Controllers\Api\Mobile;

use App\Http\Controllers\Controller;
use App\Models\Payslip;
use Illuminate\Http\JsonResponse;

class PayrollController extends Controller
{
    public function index(): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json(['data' => []]);
        }
        $payslips = Payslip::with('payrollRun:id,period_month,period_year,status')
            ->where('employee_id', app('currentEmployee')->id)
            ->orderByDesc('id')
            ->paginate(12);

        return response()->json($payslips);
    }

    public function show(int $id): JsonResponse
    {
        $payslip = Payslip::with('payrollRun')
            ->where('employee_id', app('currentEmployee')->id)
            ->findOrFail($id);

        return response()->json(['data' => $payslip]);
    }
}
