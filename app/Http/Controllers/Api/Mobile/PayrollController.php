<?php

namespace App\Http\Controllers\Api\Mobile;

use App\Http\Controllers\Controller;
use App\Models\Payslip;
use App\Services\PayslipPdfService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\URL;
use Symfony\Component\HttpFoundation\Response;

class PayrollController extends Controller
{
    public function __construct(private PayslipPdfService $pdfService) {}

    public function index(Request $request): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json(['data' => []]);
        }

        $month = $request->integer('month');
        $year = $request->integer('year');

        $payslips = Payslip::with('payrollRun:id,period_month,period_year,status')
            ->join('payroll_runs', 'payroll_runs.id', '=', 'payslips.payroll_run_id')
            ->where('payslips.employee_id', app('currentEmployee')->id)
            ->when($year > 0, fn ($q) => $q->where('payroll_runs.period_year', $year))
            ->when($month >= 1 && $month <= 12, fn ($q) => $q->where('payroll_runs.period_month', $month))
            ->orderByDesc('payroll_runs.period_year')
            ->orderByDesc('payroll_runs.period_month')
            ->orderByDesc('payslips.id')
            ->select('payslips.*', 'payroll_runs.status as run_status')
            ->paginate(24);

        $payslips->getCollection()->transform(function ($ps) {
            if (($ps->run_status ?? null) === 'paid' && $ps->payment_status !== 'paid') {
                $ps->payment_status = 'paid';
            }

            return $ps;
        });

        return response()->json($payslips);
    }

    public function show(int $id): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json(['message' => 'Profil karyawan tidak ditemukan.'], 404);
        }

        $payslip = Payslip::with('payrollRun')
            ->where('employee_id', app('currentEmployee')->id)
            ->findOrFail($id);

        if ($payslip->payrollRun?->status === 'paid' && $payslip->payment_status !== 'paid') {
            $payslip->payment_status = 'paid';
        }

        return response()->json(['data' => $payslip]);
    }

    public function downloadUrl(Request $request, int $id): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json(['message' => 'Profil karyawan tidak ditemukan.'], 404);
        }

        $payslip = Payslip::with(['employee', 'payrollRun'])
            ->where('employee_id', app('currentEmployee')->id)
            ->findOrFail($id);

        $expiresAt = now()->addMinutes(15);
        $url = URL::temporarySignedRoute(
            'mobile.payslips.download',
            $expiresAt,
            [
                'id' => $payslip->id,
                'uid' => $request->user()->id,
            ]
        );

        return response()->json([
            'url' => $url,
            'file_name' => $this->pdfService->generateFilename($payslip),
            'expires_at' => $expiresAt->toIso8601String(),
        ]);
    }

    public function download(Request $request, int $id): Response
    {
        if (! $request->hasValidSignature()) {
            return response()->json([
                'message' => 'Tautan unduh slip gaji tidak valid atau sudah kedaluwarsa. Silakan tekan tombol download ulang.',
            ], 403);
        }

        $uid = $request->integer('uid');
        $payslip = Payslip::withoutGlobalScopes()
            ->with(['employee.branch', 'payrollRun'])
            ->find($id);

        if (! $payslip || ! $payslip->employee || (int) $payslip->employee->user_id !== $uid) {
            return response()->json([
                'message' => 'Slip gaji tidak ditemukan atau Anda tidak memiliki akses.',
            ], 403);
        }

        $pdfBytes = $this->pdfService->render($payslip);
        $fileName = $this->pdfService->generateFilename($payslip);

        return response($pdfBytes, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="' . $fileName . '"',
            'Content-Length' => (string) strlen($pdfBytes),
            'Cache-Control' => 'private, no-store, max-age=0',
            'Access-Control-Allow-Origin' => '*',
        ]);
    }
}
