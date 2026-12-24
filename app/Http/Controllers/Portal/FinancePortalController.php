<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Models\PayrollRun;
use App\Models\Reimbursement;
use App\Services\FinanceService;
use App\Services\KopraMandiriExportService;
use App\Services\ReimbursementService;
use App\Services\WorkspaceService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class FinancePortalController extends Controller
{
    public function __construct(
        private FinanceService $financeService,
        private ReimbursementService $reimbursementService,
        private KopraMandiriExportService $kopraExportService,
    ) {}

    private function currentBranchId(): ?int
    {
        return app()->bound('currentBranchId') ? (int) app('currentBranchId') : null;
    }

    private function assertPassword(Request $request): void
    {
        $request->validate([
            'password' => 'required|string',
        ]);

        if (! Hash::check($request->input('password'), $request->user()->password)) {
            throw ValidationException::withMessages([
                'password' => 'Kata sandi konfirmasi tidak sesuai.',
            ]);
        }
    }

    public function dashboard(): Response
    {
        $companyId = (int) app('currentCompanyId');
        $data = $this->financeService->getDashboardData($companyId, $this->currentBranchId());

        return Inertia::render('Finance/FinanceDashboard', $data);
    }

    // =========================================================================
    // 1. REIMBURSEMENT VERIFICATION
    // =========================================================================

    public function reimbursements(Request $request): Response
    {
        $companyId = (int) app('currentCompanyId');
        $branchId = $this->currentBranchId();
        $filters = [
            'status' => $request->string('status')->toString(),
            'category_id' => $request->string('category_id')->toString(),
            'search' => $request->string('search')->toString(),
        ];

        $data = $this->financeService->listReimbursements($companyId, $branchId, $filters);

        $employees = Employee::query()
            ->where('company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
            ->where('employment_status', '!=', 'resigned')
            ->orderBy('full_name')
            ->get(['id', 'employee_code', 'full_name', 'branch_id']);

        return Inertia::render('Finance/ReimbursementVerification', array_merge($data, [
            'filters' => $filters,
            'employees' => $employees,
        ]));
    }

    public function storeReimbursement(Request $request): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $data = $request->validate([
            'employee_id' => [
                'required',
                'integer',
                Rule::exists('employees', 'id')->where('company_id', $companyId)->whereNull('deleted_at'),
            ],
            'category_id' => [
                'required',
                'integer',
                Rule::exists('reimbursement_categories', 'id')->where('company_id', $companyId),
            ],
            'title' => 'required|string|max:255',
            'claim_date' => 'required|date',
            'items' => 'required|array|min:1',
            'items.*.description' => 'required|string|max:255',
            'items.*.amount' => 'required|numeric|min:1',
            'items.*.expense_date' => 'required|date',
        ]);

        $category = DB::table('reimbursement_categories')
            ->where('id', $data['category_id'])
            ->where('company_id', $companyId)
            ->first();

        $totalAmount = collect($data['items'])->sum('amount');
        if ($category && $category->max_limit_per_claim !== null && $totalAmount > (float) $category->max_limit_per_claim) {
            $formatted = number_format((float) $category->max_limit_per_claim, 0, ',', '.');
            return back()->withErrors([
                'items' => "Total klaim melebihi batas kategori {$category->name} (Maks Rp {$formatted}).",
            ]);
        }

        $employee = Employee::where('company_id', $companyId)->findOrFail($data['employee_id']);
        $claim = $this->reimbursementService->submitClaim($employee, $data);

        return back()->with('success', "Klaim {$claim->claim_number} untuk {$employee->full_name} berhasil dicatat.");
    }

    public function verifyReimbursement(Request $request, int $id): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $data = $request->validate([
            'decision' => 'required|in:approve,reject',
        ]);

        $claim = Reimbursement::where('company_id', $companyId)->findOrFail($id);
        if (! in_array($claim->status, ['pending', 'approved_manager'], true)) {
            return back()->withErrors(['reimbursement' => 'Klaim ini sudah diverifikasi sebelumnya.']);
        }

        $approved = $data['decision'] === 'approve';
        $this->reimbursementService->verifyByFinance($claim, $request->user()->id, $approved);

        $msg = $approved
            ? "Klaim {$claim->claim_number} disetujui Finance dan siap dicairkan."
            : "Klaim {$claim->claim_number} telah ditolak.";

        return back()->with('success', $msg);
    }

    public function payReimbursement(Request $request, int $id): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $claim = Reimbursement::where('company_id', $companyId)->findOrFail($id);

        if ($claim->status !== 'verified_finance') {
            return back()->withErrors(['reimbursement' => 'Hanya klaim yang sudah diverifikasi Finance yang dapat ditandai lunas.']);
        }

        $claim->update([
            'status' => 'paid',
            'paid_at' => now(),
        ]);

        return back()->with('success', "Pembayaran klaim {$claim->claim_number} telah ditandai selesai (Paid).");
    }

    public function storeReimbursementCategory(Request $request): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'max_limit_per_claim' => 'nullable|numeric|min:0',
            'requires_receipt' => 'boolean',
        ]);

        DB::table('reimbursement_categories')->insert([
            'company_id' => $companyId,
            'name' => $data['name'],
            'max_limit_per_claim' => $data['max_limit_per_claim'] ?? null,
            'requires_receipt' => $data['requires_receipt'] ?? true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', "Kategori reimbursement {$data['name']} berhasil ditambahkan.");
    }

    public function destroyReimbursementCategory(int $id): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $used = DB::table('reimbursements')
            ->where('company_id', $companyId)
            ->where('category_id', $id)
            ->exists();

        if ($used) {
            return back()->withErrors(['category' => 'Kategori ini tidak dapat dihapus karena sudah digunakan pada data klaim.']);
        }

        DB::table('reimbursement_categories')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->delete();

        return back()->with('success', 'Kategori reimbursement berhasil dihapus.');
    }

    // =========================================================================
    // 2. EXPENSE MANAGEMENT
    // =========================================================================

    public function expenses(Request $request): Response
    {
        $companyId = (int) app('currentCompanyId');
        $branchId = $this->currentBranchId();
        $filters = [
            'status' => $request->string('status')->toString(),
            'category' => $request->string('category')->toString(),
            'month' => $request->string('month')->toString(),
            'year' => $request->string('year')->toString(),
            'search' => $request->string('search')->toString(),
        ];

        $data = $this->financeService->listExpenses($companyId, $branchId, $filters);

        $membership = \App\Models\CompanyUser::where('company_id', $companyId)
            ->where('user_id', $request->user()->id)
            ->where('status', 'active')
            ->first();

        $allowedIds = $membership
            ? app(WorkspaceService::class)->resolveAllowedBranchIds($request->user(), $membership)
            : ($branchId ? [$branchId] : []);

        $branches = DB::table('branches')
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->when($allowedIds !== null, fn ($q) => $q->whereIn('id', $allowedIds))
            ->orderBy('name')
            ->get(['id', 'name', 'code']);

        return Inertia::render('Finance/ExpenseManagement', array_merge($data, [
            'filters' => $filters,
            'branches' => $branches,
            'supportsTrash' => $this->financeService->hasExpenseSoftDeletes(),
        ]));
    }

    public function storeExpense(Request $request): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $data = $request->validate([
            'branch_id' => [
                'nullable',
                'integer',
                Rule::exists('branches', 'id')->where('company_id', $companyId)->whereNull('deleted_at'),
            ],
            'category' => 'required|string|max:100',
            'title' => 'required|string|max:255',
            'amount' => 'required|numeric|min:1',
            'expense_date' => 'required|date',
            'vendor_name' => 'nullable|string|max:150',
            'status' => 'nullable|in:recorded,reconciled',
            'receipt' => 'nullable|file|mimes:jpg,jpeg,png,webp,pdf|max:4096',
        ]);

        if (empty($data['branch_id']) && $this->currentBranchId()) {
            $data['branch_id'] = $this->currentBranchId();
        }

        $this->financeService->storeExpense($companyId, $data, $request->user()->id, $request->file('receipt'));

        return back()->with('success', "Pengeluaran '{$data['title']}' berhasil dicatat.");
    }

    public function updateExpense(Request $request, int $id): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $data = $request->validate([
            'branch_id' => [
                'nullable',
                'integer',
                Rule::exists('branches', 'id')->where('company_id', $companyId)->whereNull('deleted_at'),
            ],
            'category' => 'required|string|max:100',
            'title' => 'required|string|max:255',
            'amount' => 'required|numeric|min:1',
            'expense_date' => 'required|date',
            'vendor_name' => 'nullable|string|max:150',
            'status' => 'nullable|in:recorded,reconciled',
            'receipt' => 'nullable|file|mimes:jpg,jpeg,png,webp,pdf|max:4096',
        ]);

        $this->financeService->updateExpense($companyId, $id, $data, $request->file('receipt'));

        return back()->with('success', "Pengeluaran '{$data['title']}' berhasil diperbarui.");
    }

    public function toggleReconcileExpense(int $id): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $expense = DB::table('expenses')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->first();

        if (! $expense) {
            abort(404);
        }

        $nextStatus = $expense->status === 'reconciled' ? 'recorded' : 'reconciled';
        DB::table('expenses')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->update(['status' => $nextStatus, 'updated_at' => now()]);

        $label = $nextStatus === 'reconciled' ? 'direkonsiliasi' : 'dikembalikan ke status tercatat';

        return back()->with('success', "Pengeluaran '{$expense->title}' berhasil {$label}.");
    }

    public function destroyExpense(Request $request, int $id): RedirectResponse
    {
        $this->assertPassword($request);
        $companyId = (int) app('currentCompanyId');

        $query = DB::table('expenses')->where('id', $id)->where('company_id', $companyId);
        if ($this->financeService->hasExpenseSoftDeletes()) {
            $query->update(['deleted_at' => now(), 'updated_at' => now()]);
            return back()->with('success', 'Data pengeluaran dipindahkan ke tab Sampah.');
        }

        $query->delete();
        return back()->with('success', 'Data pengeluaran berhasil dihapus.');
    }

    public function restoreExpense(int $id): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        if ($this->financeService->hasExpenseSoftDeletes()) {
            DB::table('expenses')
                ->where('id', $id)
                ->where('company_id', $companyId)
                ->update(['deleted_at' => null, 'updated_at' => now()]);
        }

        return back()->with('success', 'Data pengeluaran berhasil dipulihkan.');
    }

    public function forceDeleteExpense(Request $request, int $id): RedirectResponse
    {
        $this->assertPassword($request);
        $companyId = (int) app('currentCompanyId');

        DB::table('expenses')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->delete();

        return back()->with('success', 'Data pengeluaran dihapus permanen dari database.');
    }

    public function downloadExpenseTemplate()
    {
        $csv = "\xEF\xBB\xBFexpense_date,category,title,amount,vendor_name,branch_code\n"
            . today()->toDateString() . ",Utilitas & Internet,Tagihan Internet Fiber Kantor,1850000,PT Telkom Indonesia,HQ\n"
            . today()->toDateString() . ",Operasional Kantor,Pembelian ATK & Kertas A4,450000,Gramedia Corporate,HQ\n";

        return response($csv, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="template_pengeluaran.csv"',
        ]);
    }

    public function importExpenses(Request $request): RedirectResponse
    {
        $request->validate([
            'file' => 'required|file|mimes:csv,txt|max:5120',
        ]);

        $companyId = (int) app('currentCompanyId');
        $count = $this->financeService->importExpensesCsv(
            $companyId,
            $this->currentBranchId(),
            $request->file('file'),
            $request->user()->id
        );

        return back()->with('success', "{$count} baris pengeluaran berhasil diimpor.");
    }

    // =========================================================================
    // 3. PAYROLL VERIFICATION
    // =========================================================================

    public function payrollVerification(Request $request): Response
    {
        $companyId = (int) app('currentCompanyId');
        $status = $request->string('status')->toString();

        $runs = $this->financeService->listPayrollRunsForFinance(
            $companyId,
            $this->currentBranchId(),
            $status
        );

        return Inertia::render('Finance/PayrollVerification', [
            'runs' => $runs,
            'filters' => ['status' => $status],
            'kopraSettings' => $this->kopraExportService->getSavedKopraSettings($companyId),
        ]);
    }

    public function verifyPayroll(Request $request, int $id): RedirectResponse
    {
        $this->assertPassword($request);
        $companyId = (int) app('currentCompanyId');
        $payrollRun = PayrollRun::where('company_id', $companyId)->findOrFail($id);

        $this->financeService->verifyPayrollRun($payrollRun, $request->user()->id);

        return back()->with('success', "Payroll periode {$payrollRun->period_month}/{$payrollRun->period_year} berhasil diverifikasi.");
    }

    public function rejectPayroll(Request $request, int $id): RedirectResponse
    {
        $this->assertPassword($request);
        $data = $request->validate([
            'revision_note' => 'nullable|string|max:500',
        ]);

        $companyId = (int) app('currentCompanyId');
        $payrollRun = PayrollRun::where('company_id', $companyId)->findOrFail($id);

        $this->financeService->rejectPayrollRun(
            $payrollRun,
            $data['revision_note'] ?? null,
            $request->user()->name ?? 'Finance'
        );

        return back()->with('success', "Payroll periode {$payrollRun->period_month}/{$payrollRun->period_year} dikembalikan ke status Draft beserta catatan revisi untuk HR.");
    }

    // =========================================================================
    // 4. PAYMENT STATUS & DISBURSEMENT
    // =========================================================================

    public function payments(Request $request): Response
    {
        $companyId = (int) app('currentCompanyId');
        $status = $request->string('status')->toString();

        $data = $this->financeService->listPaymentBatches($companyId, $this->currentBranchId(), $status);

        return Inertia::render('Finance/PaymentStatus', array_merge($data, [
            'filters' => ['status' => $status],
            'kopraSettings' => $this->kopraExportService->getSavedKopraSettings($companyId),
        ]));
    }

    public function storePaymentBatch(Request $request): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $data = $request->validate([
            'payroll_run_id' => [
                'required',
                'integer',
                Rule::exists('payroll_runs', 'id')->where('company_id', $companyId),
            ],
            'payment_method' => 'required|in:bank_transfer,virtual_account,disbursement_api',
        ]);

        $run = PayrollRun::where('company_id', $companyId)->findOrFail($data['payroll_run_id']);
        if ($run->status !== 'verified') {
            return back()->withErrors(['payroll_run_id' => 'Hanya payroll yang sudah diverifikasi Finance yang dapat dibuatkan batch pembayaran.']);
        }

        $exists = DB::table('payment_batches')
            ->where('company_id', $companyId)
            ->where('payroll_run_id', $run->id)
            ->exists();

        if ($exists) {
            return back()->withErrors(['payroll_run_id' => 'Batch pembayaran untuk periode payroll ini sudah tersedia.']);
        }

        $ref = sprintf('PAY-%04d%02d-%s', $run->period_year, $run->period_month, strtoupper(Str::random(5)));
        DB::table('payment_batches')->insert([
            'company_id' => $companyId,
            'payroll_run_id' => $run->id,
            'reference_number' => $ref,
            'payment_method' => $data['payment_method'],
            'total_amount' => $run->total_net,
            'status' => 'pending',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', "Payment batch {$ref} berhasil dibuat.");
    }

    public function updatePaymentStatus(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'status' => 'required|in:processing,completed',
            'payment_method' => 'required|in:bank_transfer,virtual_account,disbursement_api',
        ]);

        if ($data['status'] === 'completed') {
            $this->assertPassword($request);
        }

        $companyId = (int) app('currentCompanyId');
        $this->financeService->markPaymentBatchStatus(
            $companyId,
            $id,
            $data['status'],
            $data['payment_method'],
            $request->user()->id
        );

        $msg = $data['status'] === 'completed'
            ? 'Pencairan gaji selesai! Seluruh slip gaji karyawan pada periode ini otomatis ditandai Paid.'
            : 'Status payment batch diperbarui menjadi sedang diproses (Processing).';

        return back()->with('success', $msg);
    }

    public function exportPaymentBatchCsv(int $id)
    {
        $companyId = (int) app('currentCompanyId');
        $csv = $this->financeService->buildBankDisbursementCsv($companyId, $id);

        return response($csv['content'], 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="' . $csv['filename'] . '"',
        ]);
    }

    public function exportKopraMandiri(Request $request, int $id)
    {
        $data = $request->validate([
            'format' => 'nullable|in:csv,xlsx',
            'transfer_date' => 'nullable|date',
            'debit_account_no' => 'nullable|string|max:40',
            'interbank_method' => 'nullable|in:BI FAST,Online,SKN,RTGS,In-House',
            'charge_instruction' => 'nullable|in:OUR,BEN',
        ]);

        $companyId = (int) app('currentCompanyId');
        $format = $data['format'] ?? 'xlsx';

        if ($format === 'xlsx') {
            $xlsx = $this->kopraExportService->exportXlsx($companyId, $id, $data);

            return response($xlsx['content'], 200, [
                'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Content-Disposition' => 'attachment; filename="' . $xlsx['filename'] . '"',
            ]);
        }

        $csv = $this->kopraExportService->exportCsv($companyId, $id, $data);

        return response($csv['content'], 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="' . $csv['filename'] . '"',
        ]);
    }

    // =========================================================================
    // 5. FINANCIAL REPORTS
    // =========================================================================

    public function reports(Request $request): Response
    {
        $companyId = (int) app('currentCompanyId');
        $year = (int) ($request->integer('year') ?: now()->year);

        $report = $this->financeService->getFinancialReport($companyId, $this->currentBranchId(), $year);

        return Inertia::render('Finance/FinancialReports', $report);
    }

    public function exportFinancialReportCsv(Request $request)
    {
        $companyId = (int) app('currentCompanyId');
        $year = (int) ($request->integer('year') ?: now()->year);
        $report = $this->financeService->getFinancialReport($companyId, $this->currentBranchId(), $year);

        $lines = [];
        $lines[] = 'bulan,gaji_gross,beban_bpjs_perusahaan,pph21_terpotong,take_home_pay_net,reimbursement,pengeluaran_operasional,total_arus_kas_keluar';

        foreach ($report['monthlyRows'] as $r) {
            $lines[] = implode(',', [
                $r['month_name'] . ' ' . $year,
                number_format($r['gross_salary'], 0, '.', ''),
                number_format($r['bpjs_company'], 0, '.', ''),
                number_format($r['pph21_total'], 0, '.', ''),
                number_format($r['net_salary'], 0, '.', ''),
                number_format($r['reimbursements'], 0, '.', ''),
                number_format($r['expenses'], 0, '.', ''),
                number_format($r['total_outflow'], 0, '.', ''),
            ]);
        }

        $t = $report['totals'];
        $lines[] = implode(',', [
            'TOTAL ' . $year,
            number_format($t['gross_salary'], 0, '.', ''),
            number_format($t['bpjs_company'], 0, '.', ''),
            number_format($t['pph21_total'], 0, '.', ''),
            number_format($t['net_salary'], 0, '.', ''),
            number_format($t['reimbursements'], 0, '.', ''),
            number_format($t['expenses'], 0, '.', ''),
            number_format($t['total_outflow'], 0, '.', ''),
        ]);

        return response("\xEF\xBB\xBF" . implode("\n", $lines) . "\n", 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"laporan_keuangan_{$year}.csv\"",
        ]);
    }
}
