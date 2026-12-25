<?php

namespace App\Http\Controllers\Api\Mobile;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\Employee;
use App\Models\Payslip;
use App\Services\PayrollComplianceService;
use App\Services\PayrollService;
use App\Services\PayslipPdfService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\URL;
use Symfony\Component\HttpFoundation\Response;

class PayrollController extends Controller
{
    public function __construct(
        private PayslipPdfService $pdfService,
        private PayrollService $payrollService,
        private PayrollComplianceService $complianceService,
    ) {}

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

    public function taxDocuments(Request $request): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json(['data' => ['severances' => [], 'has_1721_a1' => false, 'year' => now()->year]]);
        }

        $this->payrollService->ensureSchema();
        $employee = app('currentEmployee');
        $year = $request->integer('year') ?: now()->year;

        $severances = DB::table('severance_payouts')
            ->where('company_id', $employee->company_id)
            ->where('employee_id', $employee->id)
            ->orderByDesc('id')
            ->get(['id', 'termination_date', 'reason', 'gross_severance', 'pph21_final_amount', 'net_severance', 'status']);

        $has1721 = DB::table('payslips')
            ->join('payroll_runs', 'payroll_runs.id', '=', 'payslips.payroll_run_id')
            ->where('payslips.employee_id', $employee->id)
            ->where('payroll_runs.period_year', $year)
            ->exists();

        return response()->json([
            'data' => [
                'year' => $year,
                'has_1721_a1' => $has1721,
                'severances' => $severances,
            ],
        ]);
    }

    public function severanceDownloadUrl(Request $request, int $id): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json(['message' => 'Profil karyawan tidak ditemukan.'], 404);
        }

        $this->payrollService->ensureSchema();
        $employee = app('currentEmployee');
        $severance = DB::table('severance_payouts')
            ->where('company_id', $employee->company_id)
            ->where('employee_id', $employee->id)
            ->where('id', $id)
            ->first();

        abort_unless($severance !== null, 404, 'Slip pesangon tidak ditemukan.');

        $expiresAt = now()->addMinutes(15);
        $url = URL::temporarySignedRoute('mobile.severance.download', $expiresAt, [
            'id' => $severance->id,
            'uid' => $request->user()->id,
        ]);

        return response()->json([
            'url' => $url,
            'file_name' => 'slip-pesangon-' . $severance->id . '.pdf',
            'expires_at' => $expiresAt->toIso8601String(),
        ]);
    }

    public function downloadSeverance(Request $request, int $id): Response
    {
        if (! $request->hasValidSignature()) {
            return response()->json(['message' => 'Tautan unduh slip pesangon kedaluwarsa.'], 403);
        }

        $this->payrollService->ensureSchema();
        $uid = $request->integer('uid');
        $severance = DB::table('severance_payouts')->where('id', $id)->first();
        $employee = $severance ? Employee::withoutGlobalScopes()->find($severance->employee_id) : null;

        if (! $severance || ! $employee || (int) $employee->user_id !== $uid) {
            return response()->json(['message' => 'Slip pesangon tidak ditemukan atau akses ditolak.'], 403);
        }

        $company = Company::withoutGlobalScopes()->find($employee->company_id);
        $pdfBytes = $this->pdfService->renderSeverancePdf($severance, $employee, $company);

        return response($pdfBytes, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="slip-pesangon-' . $severance->id . '.pdf"',
            'Content-Length' => (string) strlen($pdfBytes),
            'Cache-Control' => 'private, no-store, max-age=0',
            'Access-Control-Allow-Origin' => '*',
        ]);
    }

    public function tax1721DownloadUrl(Request $request, int $year): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json(['message' => 'Profil karyawan tidak ditemukan.'], 404);
        }

        $employee = app('currentEmployee');
        $exists = DB::table('payslips')
            ->join('payroll_runs', 'payroll_runs.id', '=', 'payslips.payroll_run_id')
            ->where('payslips.employee_id', $employee->id)
            ->where('payroll_runs.period_year', $year)
            ->exists();

        abort_unless($exists, 404, "Belum ada data slip gaji untuk tahun {$year}.");

        $expiresAt = now()->addMinutes(15);
        $url = URL::temporarySignedRoute('mobile.1721a1.download', $expiresAt, [
            'year' => $year,
            'uid' => $request->user()->id,
            'cid' => $employee->company_id,
            'eid' => $employee->id,
        ]);

        return response()->json([
            'url' => $url,
            'file_name' => "formulir-1721-a1-{$year}.pdf",
            'expires_at' => $expiresAt->toIso8601String(),
        ]);
    }

    public function download1721A1(Request $request, int $year): Response
    {
        if (! $request->hasValidSignature()) {
            return response()->json(['message' => 'Tautan unduh Formulir 1721-A1 kedaluwarsa.'], 403);
        }

        $uid = $request->integer('uid');
        $cid = $request->integer('cid');
        $eid = $request->integer('eid');

        $employee = Employee::withoutGlobalScopes()->where('company_id', $cid)->find($eid);
        if (! $employee || (int) $employee->user_id !== $uid) {
            return response()->json(['message' => 'Akses Formulir 1721-A1 ditolak.'], 403);
        }

        $pdfBytes = $this->complianceService->render1721A1Pdf($cid, $eid, $year);

        return response($pdfBytes, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => "attachment; filename=\"formulir-1721-a1-{$year}.pdf\"",
            'Content-Length' => (string) strlen($pdfBytes),
            'Cache-Control' => 'private, no-store, max-age=0',
            'Access-Control-Allow-Origin' => '*',
        ]);
    }
}
