<?php

namespace App\Services;

use App\Models\Employee;
use App\Models\PayrollRun;
use App\Models\Payslip;
use App\Models\Reimbursement;
use Carbon\Carbon;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class FinanceService
{
    private ?bool $expensesSoftDeleteCached = null;

    public function hasExpenseSoftDeletes(): bool
    {
        return $this->expensesSoftDeleteCached ??= Schema::hasColumn('expenses', 'deleted_at');
    }

    /**
     * Match payroll_runs explicitly created for $branchId OR company-wide runs (branch_id IS NULL)
     * that include employees from $branchId.
     */
    private function scopePayrollRunBranch($query, ?int $branchId, string $table = 'payroll_runs'): void
    {
        if (! $branchId) {
            return;
        }

        $query->where(function ($sub) use ($branchId, $table) {
            $sub->where("{$table}.branch_id", $branchId)
                ->orWhere(function ($nb) use ($branchId, $table) {
                    $nb->whereNull("{$table}.branch_id")
                        ->where(function ($hasEmp) use ($branchId, $table) {
                            $hasEmp->whereExists(function ($ex) use ($branchId, $table) {
                                $ex->select(DB::raw(1))
                                    ->from('payslips')
                                    ->join('employees', 'employees.id', '=', 'payslips.employee_id')
                                    ->whereColumn('payslips.payroll_run_id', "{$table}.id")
                                    ->where('employees.branch_id', $branchId);
                            })->orWhereNotExists(function ($empty) use ($table) {
                                $empty->select(DB::raw(1))
                                    ->from('payslips')
                                    ->whereColumn('payslips.payroll_run_id', "{$table}.id");
                            });
                        });
                });
        });
    }

    public function ensureDefaultCategories(int $companyId): Collection
    {
        $existing = DB::table('reimbursement_categories')
            ->where('company_id', $companyId)
            ->orderBy('name')
            ->get();

        if ($existing->isNotEmpty()) {
            return $existing;
        }

        $defaults = [
            ['name' => 'Transport & BBM', 'max_limit_per_claim' => 1500000, 'requires_receipt' => true],
            ['name' => 'Medical & Kesehatan', 'max_limit_per_claim' => 2500000, 'requires_receipt' => true],
            ['name' => 'Makan & Jamuan Klien', 'max_limit_per_claim' => 1000000, 'requires_receipt' => true],
            ['name' => 'Perjalanan Dinas', 'max_limit_per_claim' => 5000000, 'requires_receipt' => true],
            ['name' => 'Operasional Kantor', 'max_limit_per_claim' => null, 'requires_receipt' => true],
        ];

        $now = now();
        foreach ($defaults as $cat) {
            DB::table('reimbursement_categories')->insert([
                'company_id' => $companyId,
                'name' => $cat['name'],
                'max_limit_per_claim' => $cat['max_limit_per_claim'],
                'requires_receipt' => $cat['requires_receipt'],
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }

        return DB::table('reimbursement_categories')
            ->where('company_id', $companyId)
            ->orderBy('name')
            ->get();
    }

    public function getDashboardData(int $companyId, ?int $branchId): array
    {
        $now = now();
        $curMonth = (int) $now->month;
        $curYear = (int) $now->year;

        $pendingReimbursements = DB::table('reimbursements')
            ->where('company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
            ->whereIn('status', ['pending', 'approved_manager'])
            ->count();

        $pendingPayrolls = DB::table('payroll_runs')
            ->where('company_id', $companyId)
            ->tap(fn ($q) => $this->scopePayrollRunBranch($q, $branchId, 'payroll_runs'))
            ->where('status', 'pending_finance')
            ->count();

        $totalExpensesMonth = (float) DB::table('expenses')
            ->where('company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where(fn ($sub) => $sub->where('branch_id', $branchId)->orWhereNull('branch_id')))
            ->when($this->hasExpenseSoftDeletes(), fn ($q) => $q->whereNull('deleted_at'))
            ->whereYear('expense_date', $curYear)
            ->whereMonth('expense_date', $curMonth)
            ->sum('amount');

        $completedPayments = DB::table('payment_batches')
            ->leftJoin('payroll_runs', 'payroll_runs.id', '=', 'payment_batches.payroll_run_id')
            ->where('payment_batches.company_id', $companyId)
            ->tap(fn ($q) => $this->scopePayrollRunBranch($q, $branchId, 'payroll_runs'))
            ->where('payment_batches.status', 'completed')
            ->count();

        // 6-month Cash Outflow Trend (3 single grouped queries -> zero N+1)
        $startMonth = $now->copy()->startOfMonth()->subMonths(5);
        $endMonth = $now->copy()->endOfMonth();

        $payrollByYm = DB::table('payroll_runs')
            ->where('company_id', $companyId)
            ->tap(fn ($q) => $this->scopePayrollRunBranch($q, $branchId, 'payroll_runs'))
            ->whereIn('status', ['verified', 'paid'])
            ->where('period_year', '>=', (int) $startMonth->year)
            ->selectRaw('period_year as yr, period_month as mo, SUM(total_net) as total')
            ->groupBy('period_year', 'period_month')
            ->get()
            ->keyBy(fn ($r) => sprintf('%04d-%02d', $r->yr, $r->mo));

        $reimbByYm = DB::table('reimbursements')
            ->where('company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
            ->whereIn('status', ['verified_finance', 'paid'])
            ->whereBetween('claim_date', [$startMonth->toDateString(), $endMonth->toDateString()])
            ->selectRaw('YEAR(claim_date) as yr, MONTH(claim_date) as mo, SUM(total_amount) as total')
            ->groupByRaw('YEAR(claim_date), MONTH(claim_date)')
            ->get()
            ->keyBy(fn ($r) => sprintf('%04d-%02d', $r->yr, $r->mo));

        $expByYm = DB::table('expenses')
            ->where('company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where(fn ($sub) => $sub->where('branch_id', $branchId)->orWhereNull('branch_id')))
            ->when($this->hasExpenseSoftDeletes(), fn ($q) => $q->whereNull('deleted_at'))
            ->whereBetween('expense_date', [$startMonth->toDateString(), $endMonth->toDateString()])
            ->selectRaw('YEAR(expense_date) as yr, MONTH(expense_date) as mo, SUM(amount) as total')
            ->groupByRaw('YEAR(expense_date), MONTH(expense_date)')
            ->get()
            ->keyBy(fn ($r) => sprintf('%04d-%02d', $r->yr, $r->mo));

        $cashflowTrend = [];
        for ($i = 5; $i >= 0; $i--) {
            $m = $now->copy()->startOfMonth()->subMonths($i);
            $key = $m->format('Y-m');
            $cashflowTrend[] = [
                'label' => $m->translatedFormat('M y'),
                'payroll' => (float) ($payrollByYm[$key]->total ?? 0),
                'reimbursement' => (float) ($reimbByYm[$key]->total ?? 0),
                'expense' => (float) ($expByYm[$key]->total ?? 0),
            ];
        }

        // Current Month Cost Composition (filter by employee branch so company-wide payrolls still calculate accurately per branch)
        $curPayrollRow = DB::table('payslips')
            ->join('payroll_runs', 'payroll_runs.id', '=', 'payslips.payroll_run_id')
            ->join('employees', 'employees.id', '=', 'payslips.employee_id')
            ->where('payroll_runs.company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('employees.branch_id', $branchId))
            ->where('payroll_runs.period_year', $curYear)
            ->where('payroll_runs.period_month', $curMonth)
            ->whereIn('payroll_runs.status', ['pending_finance', 'verified', 'paid'])
            ->selectRaw('
                COALESCE(SUM(payslips.net_salary), 0) as net_total,
                COALESCE(SUM(payslips.bpjs_kes_company + payslips.bpjs_jht_company + payslips.bpjs_jkk_company + payslips.bpjs_jkm_company + payslips.bpjs_jp_company), 0) as bpjs_company_total
            ')
            ->first();

        $curReimbTotal = (float) DB::table('reimbursements')
            ->where('company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
            ->where('status', '!=', 'rejected')
            ->whereYear('claim_date', $curYear)
            ->whereMonth('claim_date', $curMonth)
            ->sum('total_amount');

        $recentReimbursements = DB::table('reimbursements')
            ->join('employees', 'employees.id', '=', 'reimbursements.employee_id')
            ->leftJoin('reimbursement_categories', 'reimbursement_categories.id', '=', 'reimbursements.category_id')
            ->where('reimbursements.company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('reimbursements.branch_id', $branchId))
            ->whereIn('reimbursements.status', ['pending', 'approved_manager'])
            ->orderByDesc('reimbursements.created_at')
            ->limit(5)
            ->select(
                'reimbursements.id',
                'reimbursements.claim_number',
                'reimbursements.title',
                'reimbursements.claim_date',
                'reimbursements.total_amount',
                'reimbursements.status',
                'employees.full_name',
                'employees.employee_code',
                'reimbursement_categories.name as category_name'
            )
            ->get();

        $recentPayrolls = DB::table('payroll_runs')
            ->where('company_id', $companyId)
            ->tap(fn ($q) => $this->scopePayrollRunBranch($q, $branchId, 'payroll_runs'))
            ->whereIn('status', ['pending_finance', 'verified'])
            ->orderByDesc('period_year')
            ->orderByDesc('period_month')
            ->limit(5)
            ->select('id', 'period_month', 'period_year', 'total_gross', 'total_net', 'status')
            ->get();

        return [
            'stats' => [
                'pending_reimbursements' => $pendingReimbursements,
                'pending_payrolls' => $pendingPayrolls,
                'total_expenses' => $totalExpensesMonth,
                'completed_payments' => $completedPayments,
            ],
            'cashflowTrend' => $cashflowTrend,
            'costComposition' => [
                'payroll_net' => (float) ($curPayrollRow->net_total ?? 0),
                'bpjs_company' => (float) ($curPayrollRow->bpjs_company_total ?? 0),
                'reimbursements' => $curReimbTotal,
                'expenses' => $totalExpensesMonth,
            ],
            'recentReimbursements' => $recentReimbursements,
            'recentPayrolls' => $recentPayrolls,
        ];
    }

    public function listReimbursements(int $companyId, ?int $branchId, array $filters): array
    {
        $categories = $this->ensureDefaultCategories($companyId);
        $categoryMap = $categories->keyBy('id');

        $status = (string) ($filters['status'] ?? '');
        $categoryId = ! empty($filters['category_id']) ? (int) $filters['category_id'] : null;
        $search = trim((string) ($filters['search'] ?? ''));

        $query = Reimbursement::query()
            ->with(['employee:id,company_id,branch_id,employee_code,full_name,bank_name,bank_account_number,bank_account_holder'])
            ->where('company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
            ->when($status !== '', function ($q) use ($status) {
                if ($status === 'awaiting') {
                    $q->whereIn('status', ['pending', 'approved_manager']);
                } else {
                    $q->where('status', $status);
                }
            })
            ->when($categoryId, fn ($q) => $q->where('category_id', $categoryId))
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('claim_number', 'like', "%{$search}%")
                        ->orWhere('title', 'like', "%{$search}%")
                        ->orWhereHas('employee', function ($eq) use ($search) {
                            $eq->where('full_name', 'like', "%{$search}%")
                                ->orWhere('employee_code', 'like', "%{$search}%");
                        });
                });
            })
            ->orderByDesc('claim_date')
            ->orderByDesc('id');

        $paginator = $query->paginate(15)->withQueryString();
        $ids = collect($paginator->items())->pluck('id')->all();

        $itemsByClaim = empty($ids)
            ? collect()
            : DB::table('reimbursement_items')
                ->whereIn('reimbursement_id', $ids)
                ->orderBy('expense_date')
                ->get()
                ->groupBy('reimbursement_id');

        $branchesMap = DB::table('branches')
            ->where('company_id', $companyId)
            ->pluck('name', 'id');

        $paginator->through(function (Reimbursement $r) use ($categoryMap, $itemsByClaim, $branchesMap) {
            $cat = $categoryMap[$r->category_id] ?? null;

            return [
                'id' => $r->id,
                'claim_number' => $r->claim_number,
                'title' => $r->title,
                'claim_date' => $r->claim_date?->format('Y-m-d'),
                'total_amount' => (float) $r->total_amount,
                'status' => $r->status,
                'paid_at' => $r->paid_at?->format('Y-m-d H:i'),
                'category_id' => $r->category_id,
                'category_name' => $cat->name ?? '-',
                'category_limit' => $cat?->max_limit_per_claim ? (float) $cat->max_limit_per_claim : null,
                'branch_name' => $branchesMap[$r->branch_id] ?? '-',
                'employee' => $r->employee ? [
                    'id' => $r->employee->id,
                    'employee_code' => $r->employee->employee_code,
                    'full_name' => $r->employee->full_name,
                    'bank_name' => $r->employee->bank_name,
                    'bank_account_number' => $r->employee->bank_account_number,
                    'bank_account_holder' => $r->employee->bank_account_holder,
                ] : null,
                'items' => ($itemsByClaim[$r->id] ?? collect())->values()->all(),
            ];
        });

        // Summary counts in 1 grouped query
        $counts = DB::table('reimbursements')
            ->where('company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
            ->selectRaw('status, COUNT(*) as cnt, COALESCE(SUM(total_amount), 0) as amt')
            ->groupBy('status')
            ->get()
            ->keyBy('status');

        $summary = [
            'awaiting_count' => (int) (($counts['pending']->cnt ?? 0) + ($counts['approved_manager']->cnt ?? 0)),
            'awaiting_amount' => (float) (($counts['pending']->amt ?? 0) + ($counts['approved_manager']->amt ?? 0)),
            'verified_count' => (int) ($counts['verified_finance']->cnt ?? 0),
            'verified_amount' => (float) ($counts['verified_finance']->amt ?? 0),
            'paid_count' => (int) ($counts['paid']->cnt ?? 0),
            'paid_amount' => (float) ($counts['paid']->amt ?? 0),
            'rejected_count' => (int) ($counts['rejected']->cnt ?? 0),
        ];

        return [
            'reimbursements' => $paginator,
            'categories' => $categories,
            'summary' => $summary,
        ];
    }

    public function listExpenses(int $companyId, ?int $branchId, array $filters): array
    {
        $hasSoftDelete = $this->hasExpenseSoftDeletes();
        $status = (string) ($filters['status'] ?? '');
        $category = (string) ($filters['category'] ?? '');
        $month = ! empty($filters['month']) ? (int) $filters['month'] : null;
        $year = ! empty($filters['year']) ? (int) $filters['year'] : null;
        $search = trim((string) ($filters['search'] ?? ''));

        $baseActive = DB::table('expenses')
            ->where('expenses.company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where(fn ($sub) => $sub->where('expenses.branch_id', $branchId)->orWhereNull('expenses.branch_id')))
            ->when($hasSoftDelete, fn ($q) => $q->whereNull('expenses.deleted_at'));

        $summaryRow = (clone $baseActive)
            ->when($year, fn ($q) => $q->whereYear('expenses.expense_date', $year))
            ->when($month, fn ($q) => $q->whereMonth('expenses.expense_date', $month))
            ->selectRaw("
                COALESCE(SUM(amount), 0) as total_amount,
                COALESCE(SUM(CASE WHEN status = 'reconciled' THEN amount ELSE 0 END), 0) as reconciled_amount,
                COALESCE(SUM(CASE WHEN status = 'recorded' THEN amount ELSE 0 END), 0) as recorded_amount,
                COUNT(*) as total_count
            ")
            ->first();

        $trashedCount = $hasSoftDelete
            ? DB::table('expenses')
                ->where('company_id', $companyId)
                ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
                ->whereNotNull('deleted_at')
                ->count()
            : 0;

        $query = DB::table('expenses')
            ->leftJoin('branches', 'branches.id', '=', 'expenses.branch_id')
            ->leftJoin('users', 'users.id', '=', 'expenses.recorded_by')
            ->where('expenses.company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where(fn ($sub) => $sub->where('expenses.branch_id', $branchId)->orWhereNull('expenses.branch_id')));

        if ($status === 'trashed' && $hasSoftDelete) {
            $query->whereNotNull('expenses.deleted_at');
        } else {
            if ($hasSoftDelete) {
                $query->whereNull('expenses.deleted_at');
            }
            if ($status !== '' && $status !== 'trashed') {
                $query->where('expenses.status', $status);
            }
        }

        $paginator = $query
            ->when($category !== '', fn ($q) => $q->where('expenses.category', $category))
            ->when($year, fn ($q) => $q->whereYear('expenses.expense_date', $year))
            ->when($month, fn ($q) => $q->whereMonth('expenses.expense_date', $month))
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('expenses.title', 'like', "%{$search}%")
                        ->orWhere('expenses.vendor_name', 'like', "%{$search}%")
                        ->orWhere('expenses.category', 'like', "%{$search}%");
                });
            })
            ->orderByDesc('expenses.expense_date')
            ->orderByDesc('expenses.id')
            ->select(
                'expenses.id',
                'expenses.branch_id',
                'expenses.category',
                'expenses.title',
                'expenses.amount',
                'expenses.expense_date',
                'expenses.vendor_name',
                'expenses.receipt_url',
                'expenses.status',
                'branches.name as branch_name',
                'users.name as recorded_by_name'
            )
            ->paginate(15)
            ->withQueryString();

        return [
            'expenses' => $paginator,
            'summary' => [
                'total_amount' => (float) ($summaryRow->total_amount ?? 0),
                'reconciled_amount' => (float) ($summaryRow->reconciled_amount ?? 0),
                'recorded_amount' => (float) ($summaryRow->recorded_amount ?? 0),
                'total_count' => (int) ($summaryRow->total_count ?? 0),
                'trashed_count' => $trashedCount,
            ],
        ];
    }

    public function storeExpense(int $companyId, array $data, int $userId, ?UploadedFile $receipt = null): int
    {
        $receiptUrl = $data['receipt_url'] ?? null;
        if ($receipt) {
            $stored = app(StorageZoneService::class)->storePrivateFile($receipt, [
                'company_id' => $companyId,
                'branch_id' => $data['branch_id'] ?? null,
                'uploaded_by' => $userId,
                'module' => 'expenses',
            ]);
            $receiptUrl = $stored['signed_url'];
        }

        return DB::table('expenses')->insertGetId([
            'company_id' => $companyId,
            'branch_id' => $data['branch_id'] ?? null,
            'category' => $data['category'],
            'title' => $data['title'],
            'amount' => $data['amount'],
            'expense_date' => $data['expense_date'],
            'vendor_name' => $data['vendor_name'] ?? null,
            'receipt_url' => $receiptUrl,
            'recorded_by' => $userId,
            'status' => $data['status'] ?? 'recorded',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function updateExpense(int $companyId, int $id, array $data, ?UploadedFile $receipt = null): void
    {
        $existing = DB::table('expenses')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->first();

        if (! $existing) {
            abort(404);
        }

        $receiptUrl = $existing->receipt_url;
        if ($receipt) {
            $stored = app(StorageZoneService::class)->storePrivateFile($receipt, [
                'company_id' => $companyId,
                'branch_id' => $data['branch_id'] ?? null,
                'uploaded_by' => auth()->id(),
                'module' => 'expenses',
            ]);
            $receiptUrl = $stored['signed_url'];
        }

        DB::table('expenses')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->update([
                'branch_id' => $data['branch_id'] ?? null,
                'category' => $data['category'],
                'title' => $data['title'],
                'amount' => $data['amount'],
                'expense_date' => $data['expense_date'],
                'vendor_name' => $data['vendor_name'] ?? null,
                'receipt_url' => $receiptUrl,
                'status' => $data['status'] ?? $existing->status,
                'updated_at' => now(),
            ]);
    }

    public function importExpensesCsv(int $companyId, ?int $defaultBranchId, UploadedFile $file, int $userId): int
    {
        $handle = fopen($file->getRealPath(), 'r');
        $firstLine = (string) fgets($handle);
        $delimiter = substr_count($firstLine, ';') > substr_count($firstLine, ',') ? ';' : ',';
        rewind($handle);
        fgetcsv($handle, 0, $delimiter);

        $branchesByCode = DB::table('branches')
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->pluck('id', 'code')
            ->mapWithKeys(fn ($id, $code) => [strtoupper((string) $code) => $id]);

        $count = 0;
        $now = now();
        while (($row = fgetcsv($handle, 0, $delimiter)) !== false) {
            $date = trim((string) ($row[0] ?? ''));
            $category = trim((string) ($row[1] ?? ''));
            $title = trim((string) ($row[2] ?? ''));
            $amount = (float) preg_replace('/[^0-9.]/', '', (string) ($row[3] ?? '0'));
            $vendor = trim((string) ($row[4] ?? '')) ?: null;
            $branchCode = strtoupper(trim((string) ($row[5] ?? '')));

            if ($title === '' || $amount <= 0) {
                continue;
            }

            try {
                $parsedDate = $date !== '' ? Carbon::parse($date)->toDateString() : today()->toDateString();
            } catch (\Throwable) {
                $parsedDate = today()->toDateString();
            }

            $resolvedBranchId = ($branchCode !== '' && isset($branchesByCode[$branchCode]))
                ? $branchesByCode[$branchCode]
                : $defaultBranchId;

            DB::table('expenses')->insert([
                'company_id' => $companyId,
                'branch_id' => $resolvedBranchId,
                'category' => $category !== '' ? $category : 'Operasional Kantor',
                'title' => $title,
                'amount' => $amount,
                'expense_date' => $parsedDate,
                'vendor_name' => $vendor,
                'recorded_by' => $userId,
                'status' => 'recorded',
                'created_at' => $now,
                'updated_at' => $now,
            ]);
            $count++;
        }
        fclose($handle);

        return $count;
    }

    public function listPayrollRunsForFinance(int $companyId, ?int $branchId, string $status = ''): LengthAwarePaginator
    {
        $paginator = PayrollRun::query()
            ->with(['payslips.employee:id,company_id,user_id,branch_id,department_id,employee_code,full_name,employment_status,bank_name,bank_account_number,bank_account_holder'])
            ->where('company_id', $companyId)
            ->tap(fn ($q) => $this->scopePayrollRunBranch($q, $branchId, 'payroll_runs'))
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->orderByDesc('period_year')
            ->orderByDesc('period_month')
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString();

        $allEmployees = collect($paginator->items())
            ->flatMap(fn (PayrollRun $r) => $r->payslips->pluck('employee'))
            ->filter()
            ->unique('id')
            ->values();
        $placementMap = app(EmployeeService::class)->buildPlacementDetailsMap($allEmployees, $companyId);

        $runIds = collect($paginator->items())->pluck('id')->all();
        $verifierIds = collect($paginator->items())->pluck('verified_by')->filter()->unique()->all();

        $batchesByRun = empty($runIds)
            ? collect()
            : DB::table('payment_batches')
                ->where('company_id', $companyId)
                ->whereIn('payroll_run_id', $runIds)
                ->get()
                ->keyBy('payroll_run_id');

        $verifiers = empty($verifierIds)
            ? collect()
            : DB::table('users')->whereIn('id', $verifierIds)->pluck('name', 'id');

        $branches = DB::table('branches')->where('company_id', $companyId)->pluck('name', 'id');
        $revisionNotesMap = app(PayrollService::class)->getRevisionNotesMap($companyId);

        $paginator->through(function (PayrollRun $run) use ($batchesByRun, $verifiers, $branches, $placementMap, $revisionNotesMap) {
            $batch = $batchesByRun[$run->id] ?? null;

            return [
                'id' => $run->id,
                'period_month' => $run->period_month,
                'period_year' => $run->period_year,
                'cutoff_start' => $run->cutoff_start?->format('Y-m-d'),
                'cutoff_end' => $run->cutoff_end?->format('Y-m-d'),
                'total_gross' => (float) $run->total_gross,
                'total_deductions' => (float) $run->total_deductions,
                'total_net' => (float) $run->total_net,
                'status' => $run->status,
                'revision_info' => $revisionNotesMap[(string) $run->id] ?? null,
                'branch_name' => $run->branch_id ? ($branches[$run->branch_id] ?? '-') : 'Semua Cabang',
                'verified_by_name' => $run->verified_by ? ($verifiers[$run->verified_by] ?? '-') : null,
                'verified_at' => $run->verified_at?->format('Y-m-d H:i'),
                'payment_batch' => $batch ? [
                    'id' => $batch->id,
                    'reference_number' => $batch->reference_number,
                    'status' => $batch->status,
                ] : null,
                'payslips_count' => $run->payslips->count(),
                'payslips' => $run->payslips->map(fn (Payslip $ps) => [
                    'id' => $ps->id,
                    'attendance_days' => $ps->attendance_days,
                    'basic_salary' => (float) $ps->basic_salary,
                    'meal_allowance_amount' => (float) $ps->meal_allowance_amount,
                    'total_earnings' => (float) $ps->total_earnings,
                    'total_deductions' => (float) $ps->total_deductions,
                    'ptkp_status' => $ps->ptkp_status,
                    'ter_category' => $ps->ter_category,
                    'ter_rate' => (float) $ps->ter_rate,
                    'pph21_amount' => (float) $ps->pph21_amount,
                    'bpjs_kes_company' => (float) $ps->bpjs_kes_company,
                    'bpjs_kes_employee' => (float) $ps->bpjs_kes_employee,
                    'bpjs_jht_company' => (float) $ps->bpjs_jht_company,
                    'bpjs_jht_employee' => (float) $ps->bpjs_jht_employee,
                    'bpjs_jkk_company' => (float) $ps->bpjs_jkk_company,
                    'bpjs_jkm_company' => (float) $ps->bpjs_jkm_company,
                    'bpjs_jp_company' => (float) $ps->bpjs_jp_company,
                    'bpjs_jp_employee' => (float) $ps->bpjs_jp_employee,
                    'net_salary' => (float) $ps->net_salary,
                    'payment_status' => $ps->payment_status,
                    'employee' => $ps->employee ? [
                        'id' => $ps->employee->id,
                        'employee_code' => $ps->employee->employee_code,
                        'full_name' => $ps->employee->full_name,
                        'bank_name' => $ps->employee->bank_name,
                        'bank_account_number' => $ps->employee->bank_account_number,
                        'bank_account_holder' => $ps->employee->bank_account_holder,
                        'placement_info' => $placementMap[$ps->employee->id] ?? null,
                    ] : null,
                ])->values()->all(),
            ];
        });

        return $paginator;
    }

    public function verifyPayrollRun(PayrollRun $run, int $userId): void
    {
        if ($run->status !== 'pending_finance') {
            throw ValidationException::withMessages([
                'payroll' => ['Hanya batch payroll berstatus menunggu verifikasi (pending_finance) yang dapat disetujui.'],
            ]);
        }

        DB::transaction(function () use ($run, $userId) {
            $run->update([
                'status' => 'verified',
                'verified_by' => $userId,
                'verified_at' => now(),
            ]);

            $exists = DB::table('payment_batches')
                ->where('company_id', $run->company_id)
                ->where('payroll_run_id', $run->id)
                ->exists();

            if (! $exists) {
                DB::table('payment_batches')->insert([
                    'company_id' => $run->company_id,
                    'payroll_run_id' => $run->id,
                    'reference_number' => sprintf('PAY-%04d%02d-%s', $run->period_year, $run->period_month, strtoupper(Str::random(5))),
                    'payment_method' => 'bank_transfer',
                    'total_amount' => $run->total_net,
                    'status' => 'pending',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        });
    }

    public function rejectPayrollRun(PayrollRun $run, ?string $note = null, string $rejectedByName = 'Finance'): void
    {
        if ($run->status !== 'pending_finance') {
            throw ValidationException::withMessages([
                'payroll' => ['Hanya batch payroll berstatus pending_finance yang dapat dikembalikan ke HR.'],
            ]);
        }

        DB::transaction(function () use ($run, $note, $rejectedByName) {
            $run->update([
                'status' => 'draft',
                'verified_by' => null,
                'verified_at' => null,
            ]);

            app(PayrollService::class)->recordFinanceRejection($run, $note, $rejectedByName);
        });
    }

    public function listPaymentBatches(int $companyId, ?int $branchId, string $status = ''): array
    {
        $paginator = DB::table('payment_batches')
            ->leftJoin('payroll_runs', 'payroll_runs.id', '=', 'payment_batches.payroll_run_id')
            ->leftJoin('branches', 'branches.id', '=', 'payroll_runs.branch_id')
            ->leftJoin('users', 'users.id', '=', 'payment_batches.processed_by')
            ->where('payment_batches.company_id', $companyId)
            ->tap(fn ($q) => $this->scopePayrollRunBranch($q, $branchId, 'payroll_runs'))
            ->when($status !== '', fn ($q) => $q->where('payment_batches.status', $status))
            ->orderByDesc('payment_batches.created_at')
            ->orderByDesc('payment_batches.id')
            ->select(
                'payment_batches.id',
                'payment_batches.payroll_run_id',
                'payment_batches.reference_number',
                'payment_batches.payment_method',
                'payment_batches.total_amount',
                'payment_batches.status',
                'payment_batches.processed_at',
                'payment_batches.created_at',
                'payroll_runs.period_month',
                'payroll_runs.period_year',
                'branches.name as branch_name',
                'users.name as processed_by_name'
            )
            ->paginate(15)
            ->withQueryString();

        $runIds = collect($paginator->items())->pluck('payroll_run_id')->filter()->unique()->all();
        $employeeCounts = empty($runIds)
            ? collect()
            : DB::table('payslips')
                ->whereIn('payroll_run_id', $runIds)
                ->selectRaw('payroll_run_id, COUNT(*) as cnt')
                ->groupBy('payroll_run_id')
                ->pluck('cnt', 'payroll_run_id');

        $paginator->through(function ($b) use ($employeeCounts) {
            $b->recipient_count = (int) ($employeeCounts[$b->payroll_run_id] ?? 0);
            $b->total_amount = (float) $b->total_amount;

            return $b;
        });

        $batchedRunIds = DB::table('payment_batches')
            ->where('company_id', $companyId)
            ->whereNotNull('payroll_run_id')
            ->pluck('payroll_run_id')
            ->all();

        $unbatchedRuns = DB::table('payroll_runs')
            ->where('company_id', $companyId)
            ->tap(fn ($q) => $this->scopePayrollRunBranch($q, $branchId, 'payroll_runs'))
            ->where('status', 'verified')
            ->when(! empty($batchedRunIds), fn ($q) => $q->whereNotIn('id', $batchedRunIds))
            ->orderByDesc('period_year')
            ->orderByDesc('period_month')
            ->select('id', 'period_month', 'period_year', 'total_net')
            ->get();

        $statsRow = DB::table('payment_batches')
            ->leftJoin('payroll_runs', 'payroll_runs.id', '=', 'payment_batches.payroll_run_id')
            ->where('payment_batches.company_id', $companyId)
            ->tap(fn ($q) => $this->scopePayrollRunBranch($q, $branchId, 'payroll_runs'))
            ->selectRaw("
                COUNT(*) as total_batches,
                COALESCE(SUM(CASE WHEN payment_batches.status IN ('pending', 'processing') THEN payment_batches.total_amount ELSE 0 END), 0) as pending_amount,
                COALESCE(SUM(CASE WHEN payment_batches.status = 'completed' THEN payment_batches.total_amount ELSE 0 END), 0) as completed_amount
            ")
            ->first();

        return [
            'batches' => $paginator,
            'unbatchedRuns' => $unbatchedRuns,
            'summary' => [
                'total_batches' => (int) ($statsRow->total_batches ?? 0),
                'pending_amount' => (float) ($statsRow->pending_amount ?? 0),
                'completed_amount' => (float) ($statsRow->completed_amount ?? 0),
            ],
        ];
    }

    public function markPaymentBatchStatus(int $companyId, int $batchId, string $status, string $paymentMethod, int $userId): void
    {
        $batch = DB::table('payment_batches')
            ->where('id', $batchId)
            ->where('company_id', $companyId)
            ->first();

        if (! $batch) {
            abort(404);
        }

        if ($batch->status === 'completed') {
            throw ValidationException::withMessages([
                'batch' => ['Payment batch yang sudah selesai (completed) tidak dapat diubah lagi.'],
            ]);
        }

        DB::transaction(function () use ($batch, $companyId, $status, $paymentMethod, $userId) {
            $now = now();
            DB::table('payment_batches')
                ->where('id', $batch->id)
                ->where('company_id', $companyId)
                ->update([
                    'status' => $status,
                    'payment_method' => $paymentMethod,
                    'processed_by' => $userId,
                    'processed_at' => $status === 'completed' ? $now : $batch->processed_at,
                    'updated_at' => $now,
                ]);

            if ($batch->payroll_run_id) {
                if ($status === 'processing') {
                    DB::table('payslips')
                        ->where('company_id', $companyId)
                        ->where('payroll_run_id', $batch->payroll_run_id)
                        ->update(['payment_status' => 'processing', 'updated_at' => $now]);
                } elseif ($status === 'completed') {
                    DB::table('payroll_runs')
                        ->where('id', $batch->payroll_run_id)
                        ->where('company_id', $companyId)
                        ->update(['status' => 'paid', 'updated_at' => $now]);

                    DB::table('payslips')
                        ->where('company_id', $companyId)
                        ->where('payroll_run_id', $batch->payroll_run_id)
                        ->update([
                            'payment_status' => 'paid',
                            'paid_at' => $now,
                            'updated_at' => $now,
                        ]);
                }
            }
        });
    }

    public function buildBankDisbursementCsv(int $companyId, int $batchId): array
    {
        $batch = DB::table('payment_batches')
            ->leftJoin('payroll_runs', 'payroll_runs.id', '=', 'payment_batches.payroll_run_id')
            ->where('payment_batches.id', $batchId)
            ->where('payment_batches.company_id', $companyId)
            ->select('payment_batches.*', 'payroll_runs.period_month', 'payroll_runs.period_year')
            ->first();

        if (! $batch) {
            abort(404);
        }

        // Load Payslips with Eloquent Employee so AES-256 encrypted bank fields decrypt properly
        $payslips = Payslip::query()
            ->with(['employee:id,company_id,employee_code,full_name,bank_name,bank_account_number,bank_account_holder'])
            ->where('company_id', $companyId)
            ->where('payroll_run_id', $batch->payroll_run_id)
            ->orderBy('employee_id')
            ->get();

        $lines = [];
        $lines[] = 'reference_number,period,employee_code,full_name,bank_name,bank_account_number,bank_account_holder,net_salary,payment_status';

        $period = sprintf('%02d/%04d', (int) $batch->period_month, (int) $batch->period_year);
        foreach ($payslips as $ps) {
            $emp = $ps->employee;
            $cols = [
                $batch->reference_number,
                $period,
                $emp?->employee_code ?? '',
                '"' . str_replace('"', '""', (string) ($emp?->full_name ?? '')) . '"',
                '"' . str_replace('"', '""', (string) ($emp?->bank_name ?? '-')) . '"',
                '"' . str_replace('"', '""', (string) ($emp?->bank_account_number ?? '-')) . '"',
                '"' . str_replace('"', '""', (string) ($emp?->bank_account_holder ?? $emp?->full_name ?? '-')) . '"',
                number_format((float) $ps->net_salary, 0, '.', ''),
                $ps->payment_status,
            ];
            $lines[] = implode(',', $cols);
        }

        return [
            'filename' => 'disbursement_' . strtolower($batch->reference_number) . '.csv',
            'content' => "\xEF\xBB\xBF" . implode("\n", $lines) . "\n",
        ];
    }

    public function getFinancialReport(int $companyId, ?int $branchId, int $year): array
    {
        $payrollByMonth = DB::table('payslips')
            ->join('payroll_runs', 'payroll_runs.id', '=', 'payslips.payroll_run_id')
            ->join('employees', 'employees.id', '=', 'payslips.employee_id')
            ->where('payroll_runs.company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('employees.branch_id', $branchId))
            ->where('payroll_runs.period_year', $year)
            ->whereIn('payroll_runs.status', ['verified', 'paid'])
            ->selectRaw('
                payroll_runs.period_month as mo,
                COALESCE(SUM(payslips.total_earnings), 0) as gross_salary,
                COALESCE(SUM(payslips.net_salary), 0) as net_salary,
                COALESCE(SUM(payslips.pph21_amount), 0) as pph21_total,
                COALESCE(SUM(payslips.bpjs_kes_company + payslips.bpjs_jht_company + payslips.bpjs_jkk_company + payslips.bpjs_jkm_company + payslips.bpjs_jp_company), 0) as bpjs_company,
                COALESCE(SUM(payslips.bpjs_kes_employee + payslips.bpjs_jht_employee + payslips.bpjs_jp_employee), 0) as bpjs_employee
            ')
            ->groupBy('payroll_runs.period_month')
            ->get()
            ->keyBy('mo');

        $reimbByMonth = DB::table('reimbursements')
            ->where('company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
            ->whereIn('status', ['verified_finance', 'paid'])
            ->whereYear('claim_date', $year)
            ->selectRaw('MONTH(claim_date) as mo, COALESCE(SUM(total_amount), 0) as total')
            ->groupByRaw('MONTH(claim_date)')
            ->pluck('total', 'mo');

        $expByMonth = DB::table('expenses')
            ->where('company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where(fn ($sub) => $sub->where('branch_id', $branchId)->orWhereNull('branch_id')))
            ->when($this->hasExpenseSoftDeletes(), fn ($q) => $q->whereNull('deleted_at'))
            ->whereYear('expense_date', $year)
            ->selectRaw('MONTH(expense_date) as mo, COALESCE(SUM(amount), 0) as total')
            ->groupByRaw('MONTH(expense_date)')
            ->pluck('total', 'mo');

        $expenseByCategory = DB::table('expenses')
            ->where('company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where(fn ($sub) => $sub->where('branch_id', $branchId)->orWhereNull('branch_id')))
            ->when($this->hasExpenseSoftDeletes(), fn ($q) => $q->whereNull('deleted_at'))
            ->whereYear('expense_date', $year)
            ->selectRaw('category, COUNT(*) as count, COALESCE(SUM(amount), 0) as total')
            ->groupBy('category')
            ->orderByDesc('total')
            ->get();

        $monthNames = [
            1 => 'Januari', 2 => 'Februari', 3 => 'Maret', 4 => 'April',
            5 => 'Mei', 6 => 'Juni', 7 => 'Juli', 8 => 'Agustus',
            9 => 'September', 10 => 'Oktober', 11 => 'November', 12 => 'Desember',
        ];

        $monthlyRows = [];
        $totals = [
            'gross_salary' => 0.0,
            'net_salary' => 0.0,
            'bpjs_company' => 0.0,
            'pph21_total' => 0.0,
            'reimbursements' => 0.0,
            'expenses' => 0.0,
            'total_outflow' => 0.0,
        ];

        for ($m = 1; $m <= 12; $m++) {
            $pr = $payrollByMonth[$m] ?? null;
            $gross = (float) ($pr->gross_salary ?? 0);
            $net = (float) ($pr->net_salary ?? 0);
            $bpjsComp = (float) ($pr->bpjs_company ?? 0);
            $pph21 = (float) ($pr->pph21_total ?? 0);
            $reimb = (float) ($reimbByMonth[$m] ?? 0);
            $exp = (float) ($expByMonth[$m] ?? 0);

            // Real company cash outflow = THP + BPJS Company + PPh21 & BPJS Emp remitted (equals Gross + BPJS Company) + Reimbursements + Expenses
            $companyPayrollCost = $gross + $bpjsComp;
            $outflow = $companyPayrollCost + $reimb + $exp;

            $monthlyRows[] = [
                'month' => $m,
                'month_name' => $monthNames[$m],
                'gross_salary' => $gross,
                'net_salary' => $net,
                'bpjs_company' => $bpjsComp,
                'pph21_total' => $pph21,
                'reimbursements' => $reimb,
                'expenses' => $exp,
                'total_outflow' => $outflow,
            ];

            $totals['gross_salary'] += $gross;
            $totals['net_salary'] += $net;
            $totals['bpjs_company'] += $bpjsComp;
            $totals['pph21_total'] += $pph21;
            $totals['reimbursements'] += $reimb;
            $totals['expenses'] += $exp;
            $totals['total_outflow'] += $outflow;
        }

        return [
            'year' => $year,
            'monthlyRows' => $monthlyRows,
            'totals' => $totals,
            'expenseByCategory' => $expenseByCategory,
        ];
    }
}
