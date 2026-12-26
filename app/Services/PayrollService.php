<?php

namespace App\Services;

use App\Models\Attendance;
use App\Models\Company;
use App\Models\Employee;
use App\Models\PayrollConfig;
use App\Models\PayrollRun;
use App\Models\Payslip;
use App\Models\Pph21TerRate;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;

class PayrollService
{
    private static bool $schemaChecked = false;

    public function ensureSchema(): void
    {
        if (self::$schemaChecked) {
            return;
        }
        self::$schemaChecked = true;

        if (Schema::hasTable('payslips')) {
            Schema::table('payslips', function (Blueprint $table) {
                if (! Schema::hasColumn('payslips', 'overtime_minutes')) {
                    $table->unsignedInteger('overtime_minutes')->default(0)->after('meal_allowance_amount');
                }
                if (! Schema::hasColumn('payslips', 'overtime_amount')) {
                    $table->decimal('overtime_amount', 15, 2)->default(0)->after('overtime_minutes');
                }
                if (! Schema::hasColumn('payslips', 'bonus_amount')) {
                    $table->decimal('bonus_amount', 15, 2)->default(0)->after('overtime_amount');
                }
                if (! Schema::hasColumn('payslips', 'bonus_label')) {
                    $table->string('bonus_label', 100)->nullable()->after('bonus_amount');
                }
            });
        }

        if (! Schema::hasTable('severance_payouts')) {
            Schema::create('severance_payouts', function (Blueprint $table) {
                $table->id();
                $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
                $table->unsignedBigInteger('branch_id')->nullable();
                $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();
                $table->date('termination_date');
                $table->string('reason', 40)->default('efficiency');
                $table->decimal('years_of_service', 5, 2)->default(0);
                $table->decimal('base_salary', 15, 2)->default(0);
                $table->decimal('uang_pesangon', 15, 2)->default(0);
                $table->decimal('uang_penghargaan', 15, 2)->default(0);
                $table->decimal('uang_penggantian_hak', 15, 2)->default(0);
                $table->decimal('gross_severance', 15, 2)->default(0);
                $table->decimal('pph21_final_amount', 15, 2)->default(0);
                $table->decimal('net_severance', 15, 2)->default(0);
                $table->string('status', 20)->default('approved');
                $table->text('notes')->nullable();
                $table->unsignedBigInteger('created_by')->nullable();
                $table->timestamps();

                $table->index(['company_id', 'termination_date']);
            });
        }
    }

    public function resolveConfig(int $companyId, ?int $branchId): ?PayrollConfig
    {
        return PayrollConfig::where('company_id', $companyId)
            ->where(function ($q) use ($branchId) {
                $q->where('branch_id', $branchId)->orWhereNull('branch_id');
            })
            ->orderByRaw('branch_id IS NULL')
            ->first();
    }

    public function runPayroll(int $companyId, ?int $branchId, array $data, int $createdBy): PayrollRun
    {
        $this->ensureSchema();

        return DB::transaction(function () use ($companyId, $branchId, $data, $createdBy) {
            $config = $this->resolveConfig($companyId, $branchId);

            $employees = Employee::where('company_id', $companyId)
                ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
                ->where('employment_status', '!=', 'resigned')
                ->get();

            // Jika dijalankan dari "Semua Cabang" namun seluruh karyawan berada di 1 cabang yang sama, catat branch_id cabang tersebut
            $uniqueBranches = $employees->pluck('branch_id')->filter()->unique()->values();
            $effectiveBranchId = $branchId ?: ($uniqueBranches->count() === 1 ? (int) $uniqueBranches->first() : null);

            $payrollRun = PayrollRun::create([
                'company_id' => $companyId,
                'branch_id' => $effectiveBranchId,
                'period_month' => $data['period_month'],
                'period_year' => $data['period_year'],
                'cutoff_start' => $data['cutoff_start'],
                'cutoff_end' => $data['cutoff_end'],
                'is_december_recalc' => (int) $data['period_month'] === 12,
                'status' => 'draft',
                'created_by' => $createdBy,
            ]);

            $this->populateRunPayslips($payrollRun, $employees, $config);

            return $payrollRun->load('payslips');
        });
    }

    /**
     * Hitung ulang (Re-run) batch payroll berstatus Draft tanpa membuat baris periode duplikat.
     */
    public function recalculatePayrollRun(PayrollRun $payrollRun, ?array $cutoffOverride = null): PayrollRun
    {
        $this->ensureSchema();

        if ($payrollRun->status !== 'draft') {
            throw ValidationException::withMessages([
                'payroll' => ['Hanya batch payroll berstatus Draft yang dapat dihitung ulang (re-run).'],
            ]);
        }

        return DB::transaction(function () use ($payrollRun, $cutoffOverride) {
            if (! empty($cutoffOverride['cutoff_start']) && ! empty($cutoffOverride['cutoff_end'])) {
                $payrollRun->update([
                    'cutoff_start' => $cutoffOverride['cutoff_start'],
                    'cutoff_end' => $cutoffOverride['cutoff_end'],
                ]);
            }

            // Ambil cakupan cabang asli (atau semua cabang jika branch_id null)
            $employees = Employee::where('company_id', $payrollRun->company_id)
                ->when($payrollRun->branch_id, fn ($q) => $q->where('branch_id', $payrollRun->branch_id))
                ->where('employment_status', '!=', 'resigned')
                ->get();

            $config = $this->resolveConfig((int) $payrollRun->company_id, $payrollRun->branch_id ? (int) $payrollRun->branch_id : null);

            Payslip::where('payroll_run_id', $payrollRun->id)->delete();

            $this->populateRunPayslips($payrollRun, $employees, $config);

            return $payrollRun->fresh(['payslips']);
        });
    }

    /**
     * Revisi manual 1 slip gaji karyawan pada batch Draft + hitung ulang otomatis BPJS, PPh 21 TER & total batch.
     */
    public function reviseEmployeePayslip(PayrollRun $run, Payslip $payslip, array $overrides): Payslip
    {
        $this->ensureSchema();

        if ($run->status !== 'draft') {
            throw ValidationException::withMessages([
                'payroll' => ['Slip gaji hanya dapat direvisi ketika status payroll masih Draft.'],
            ]);
        }

        return DB::transaction(function () use ($run, $payslip, $overrides) {
            $employee = Employee::where('company_id', $run->company_id)->findOrFail($payslip->employee_id);
            $config = $this->resolveConfig((int) $run->company_id, $run->branch_id ? (int) $run->branch_id : null);

            $attendanceDays = isset($overrides['attendance_days'])
                ? (int) $overrides['attendance_days']
                : (int) $payslip->attendance_days;

            $basicSalary = isset($overrides['basic_salary'])
                ? (float) $overrides['basic_salary']
                : (float) $payslip->basic_salary;

            $mealAllowance = isset($overrides['meal_allowance_amount'])
                ? (float) $overrides['meal_allowance_amount']
                : (float) $payslip->meal_allowance_amount;

            $overtimeAmount = isset($overrides['overtime_amount'])
                ? (float) $overrides['overtime_amount']
                : (float) ($payslip->overtime_amount ?? 0);

            $bonusAmount = isset($overrides['bonus_amount'])
                ? (float) $overrides['bonus_amount']
                : (float) ($payslip->bonus_amount ?? 0);

            $bonusLabel = array_key_exists('bonus_label', $overrides)
                ? ($overrides['bonus_label'] !== null && trim((string) $overrides['bonus_label']) !== '' ? trim((string) $overrides['bonus_label']) : null)
                : $payslip->bonus_label;

            $computed = $this->computeStatutoryBreakdown(
                $employee,
                $config,
                $basicSalary,
                $mealAllowance,
                $overtimeAmount,
                $bonusAmount,
                (int) $run->period_month,
                (int) $run->period_year
            );

            $payslip->update(array_merge([
                'attendance_days' => $attendanceDays,
                'basic_salary' => $basicSalary,
                'meal_allowance_amount' => $mealAllowance,
                'overtime_amount' => $overtimeAmount,
                'bonus_amount' => $bonusAmount,
                'bonus_label' => $bonusLabel,
            ], $computed));

            $this->refreshRunTotals($run);

            return $payslip->fresh();
        });
    }

    private function populateRunPayslips(PayrollRun $payrollRun, $employees, ?PayrollConfig $config): void
    {
        $totalGross = 0;
        $totalDeductions = 0;
        $totalNet = 0;

        foreach ($employees as $employee) {
            $payslip = $this->calculateEmployeePayslip($payrollRun, $employee, $config);
            $totalGross += $payslip->total_earnings;
            $totalDeductions += $payslip->total_deductions;
            $totalNet += $payslip->net_salary;
        }

        $payrollRun->update([
            'total_gross' => $totalGross,
            'total_deductions' => $totalDeductions,
            'total_net' => $totalNet,
        ]);
    }

    public function refreshRunTotals(PayrollRun $payrollRun): void
    {
        $totals = DB::table('payslips')
            ->where('payroll_run_id', $payrollRun->id)
            ->selectRaw('COALESCE(SUM(total_earnings), 0) as gross, COALESCE(SUM(total_deductions), 0) as deductions, COALESCE(SUM(net_salary), 0) as net')
            ->first();

        $payrollRun->update([
            'total_gross' => (float) ($totals->gross ?? 0),
            'total_deductions' => (float) ($totals->deductions ?? 0),
            'total_net' => (float) ($totals->net ?? 0),
        ]);
    }

    public function getRevisionNotesMap(int $companyId): array
    {
        $company = Company::withoutGlobalScopes()->find($companyId);
        $settings = is_array($company?->settings) ? $company->settings : [];

        return is_array($settings['payroll_revisions'] ?? null) ? $settings['payroll_revisions'] : [];
    }

    public function recordFinanceRejection(PayrollRun $run, ?string $note, string $rejectedByName): void
    {
        $company = Company::withoutGlobalScopes()->find($run->company_id);
        if (! $company) {
            return;
        }

        $settings = is_array($company->settings) ? $company->settings : [];
        $revisions = is_array($settings['payroll_revisions'] ?? null) ? $settings['payroll_revisions'] : [];
        $prevCount = (int) ($revisions[(string) $run->id]['revision_count'] ?? 0);

        $revisions[(string) $run->id] = [
            'status' => 'returned_by_finance',
            'note' => trim((string) $note) !== '' ? trim((string) $note) : 'Dikembalikan oleh Finance untuk pengecekan / revisi data komponen gaji.',
            'rejected_by_name' => $rejectedByName,
            'rejected_at' => now()->format('Y-m-d H:i'),
            'revision_count' => $prevCount + 1,
        ];

        $settings['payroll_revisions'] = $revisions;
        $company->update(['settings' => $settings]);
    }

    public function markResubmittedToFinance(PayrollRun $run): void
    {
        $company = Company::withoutGlobalScopes()->find($run->company_id);
        if (! $company) {
            return;
        }

        $settings = is_array($company->settings) ? $company->settings : [];
        $revisions = is_array($settings['payroll_revisions'] ?? null) ? $settings['payroll_revisions'] : [];

        if (isset($revisions[(string) $run->id])) {
            $revisions[(string) $run->id]['status'] = 'resubmitted';
            $revisions[(string) $run->id]['resubmitted_at'] = now()->format('Y-m-d H:i');
            $settings['payroll_revisions'] = $revisions;
            $company->update(['settings' => $settings]);
        }
    }

    public function calculateEmployeePayslip(PayrollRun $run, Employee $employee, ?PayrollConfig $config): Payslip
    {
        $attendanceDays = Attendance::where('employee_id', $employee->id)
            ->whereBetween('date', [$run->cutoff_start, $run->cutoff_end])
            ->whereIn('status', ['present', 'late', 'wfh'])
            ->count();

        $basicSalary = (float) DB::table('employee_salaries')
            ->join('salary_components', 'salary_components.id', '=', 'employee_salaries.salary_component_id')
            ->where('employee_salaries.employee_id', $employee->id)
            ->where('salary_components.code', 'BASIC')
            ->value('employee_salaries.amount') ?? 0;

        $mealRate = (float) ($config->default_meal_allowance ?? 0);
        $mealAllowance = ($config?->meal_based_on_attendance ?? true)
            ? $mealRate * $attendanceDays
            : $mealRate;

        $overtime = $this->calculateApprovedOvertime(
            (int) $run->company_id,
            (int) $employee->id,
            (string) $run->cutoff_start,
            (string) $run->cutoff_end,
            $basicSalary
        );

        $computed = $this->computeStatutoryBreakdown(
            $employee,
            $config,
            $basicSalary,
            $mealAllowance,
            $overtime['amount'],
            0.0,
            (int) $run->period_month,
            (int) $run->period_year
        );

        return Payslip::create(array_merge([
            'company_id' => $run->company_id,
            'payroll_run_id' => $run->id,
            'employee_id' => $employee->id,
            'attendance_days' => $attendanceDays,
            'meal_allowance_amount' => $mealAllowance,
            'overtime_minutes' => $overtime['minutes'],
            'overtime_amount' => $overtime['amount'],
            'bonus_amount' => 0,
            'bonus_label' => null,
            'basic_salary' => $basicSalary,
            'payment_status' => 'unpaid',
        ], $computed));
    }

    /**
     * Hitung upah lembur otomatis dari overtime_requests yang disetujui (Kepmenakertrans 102/2004 & PP 35/2021).
     * Tarif per jam = Gaji Pokok / 173. Jam ke-1 = 1.5x, jam ke-2 dst = 2.0x.
     */
    public function calculateApprovedOvertime(int $companyId, int $employeeId, string $startDate, string $endDate, float $basicSalary): array
    {
        if ($basicSalary <= 0) {
            return ['minutes' => 0, 'amount' => 0.0];
        }

        $requests = DB::table('overtime_requests')
            ->where('company_id', $companyId)
            ->where('employee_id', $employeeId)
            ->where('status', 'approved')
            ->whereBetween('date', [$startDate, $endDate])
            ->get(['duration_minutes']);

        $hourlyRate = $basicSalary / 173.0;
        $totalMinutes = 0;
        $totalAmount = 0.0;

        foreach ($requests as $req) {
            $mins = max(0, (int) $req->duration_minutes);
            if ($mins === 0) {
                continue;
            }
            $totalMinutes += $mins;
            $firstHourMins = min($mins, 60);
            $nextMins = max(0, $mins - 60);
            $totalAmount += (($firstHourMins / 60.0) * 1.5 * $hourlyRate)
                + (($nextMins / 60.0) * 2.0 * $hourlyRate);
        }

        return [
            'minutes' => $totalMinutes,
            'amount' => round($totalAmount, 2),
        ];
    }

    public function applyBonusToRun(PayrollRun $run, float $bonusAmount, string $bonusLabel, ?int $employeeId = null, string $mode = 'fixed', float $multiplier = 1.0): int
    {
        $this->ensureSchema();

        if ($run->status !== 'draft') {
            throw ValidationException::withMessages([
                'payroll' => ['Bonus / THR hanya dapat diterapkan pada batch payroll berstatus Draft.'],
            ]);
        }

        return DB::transaction(function () use ($run, $bonusAmount, $bonusLabel, $employeeId, $mode, $multiplier) {
            $config = $this->resolveConfig((int) $run->company_id, $run->branch_id ? (int) $run->branch_id : null);
            $payslips = Payslip::where('payroll_run_id', $run->id)
                ->when($employeeId, fn ($q) => $q->where('employee_id', $employeeId))
                ->get();

            $cutoffEnd = \Carbon\Carbon::parse((string) $run->cutoff_end);
            $updated = 0;

            foreach ($payslips as $payslip) {
                $employee = Employee::where('company_id', $run->company_id)->find($payslip->employee_id);
                if (! $employee) {
                    continue;
                }

                $basicSalary = (float) $payslip->basic_salary;
                $resolvedBonus = match ($mode) {
                    'thr_auto' => $this->calculateProratedThr($employee->join_date, $cutoffEnd, $basicSalary),
                    'salary_multiplier' => round($basicSalary * max(0.0, $multiplier), 2),
                    default => $bonusAmount,
                };

                $computed = $this->computeStatutoryBreakdown(
                    $employee,
                    $config,
                    $basicSalary,
                    (float) $payslip->meal_allowance_amount,
                    (float) ($payslip->overtime_amount ?? 0),
                    $resolvedBonus,
                    (int) $run->period_month,
                    (int) $run->period_year
                );
                $payslip->update(array_merge([
                    'bonus_amount' => $resolvedBonus,
                    'bonus_label' => trim($bonusLabel) !== '' ? trim($bonusLabel) : ($mode === 'thr_auto' ? 'THR Keagamaan' : 'Bonus / THR'),
                ], $computed));
                $updated++;
            }

            $this->refreshRunTotals($run);

            return $updated;
        });
    }

    /**
     * Rumus THR Otomatis (Permenaker No. 6/2016):
     * - Masa kerja >= 12 bulan: 1x Gaji Pokok
     * - Masa kerja 1 s/d < 12 bulan: (masa kerja bulan / 12) x Gaji Pokok
     * - Masa kerja < 1 bulan: 0
     */
    private function calculateProratedThr($joinDate, \Carbon\Carbon $referenceDate, float $basicSalary): float
    {
        if ($basicSalary <= 0) {
            return 0.0;
        }
        if (! $joinDate) {
            return round($basicSalary, 2);
        }

        $join = \Carbon\Carbon::parse($joinDate);
        if ($join->greaterThan($referenceDate)) {
            return 0.0;
        }

        $months = (int) floor($join->diffInDays($referenceDate) / 30);
        if ($months < 1) {
            return 0.0;
        }
        if ($months >= 12) {
            return round($basicSalary, 2);
        }

        return round(($months / 12.0) * $basicSalary, 2);
    }

    public function calculateAndStoreSeverance(int $companyId, array $data, int $createdBy): object
    {
        $this->ensureSchema();

        $employee = Employee::where('company_id', $companyId)->findOrFail((int) $data['employee_id']);

        $monthlyWage = isset($data['monthly_wage']) && (float) $data['monthly_wage'] > 0
            ? (float) $data['monthly_wage']
            : ((float) DB::table('employee_salaries')
                ->join('salary_components', 'salary_components.id', '=', 'employee_salaries.salary_component_id')
                ->where('employee_salaries.employee_id', $employee->id)
                ->where('salary_components.code', 'BASIC')
                ->value('employee_salaries.amount') ?? 0);

        $years = max(0.0, (float) ($data['years_of_service'] ?? 0));
        $type = (string) ($data['termination_type'] ?? 'efficiency');

        $upMonths = $this->resolveUpMonths($years);
        $upmkMonths = $this->resolveUpmkMonths($years);
        $typeFactor = match ($type) {
            'retirement' => 1.75,
            'death' => 2.0,
            'redundancy', 'efficiency' => 1.0,
            'resignation', 'misconduct' => 0.0,
            default => 1.0,
        };

        $upAmount = isset($data['up_amount']) && $data['up_amount'] !== '' && $data['up_amount'] !== null
            ? round((float) $data['up_amount'], 2)
            : round($monthlyWage * $upMonths * $typeFactor, 2);

        $upmkAmount = isset($data['upmk_amount']) && $data['upmk_amount'] !== '' && $data['upmk_amount'] !== null
            ? round((float) $data['upmk_amount'], 2)
            : round($monthlyWage * $upmkMonths * ($type === 'resignation' || $type === 'misconduct' ? 0.0 : 1.0), 2);

        $uphAmount = round((float) ($data['uph_amount'] ?? 0), 2);
        $gross = round($upAmount + $upmkAmount + $uphAmount, 2);
        $pph21Final = $this->computePph21FinalPesangon($gross);
        $net = max(0.0, round($gross - $pph21Final, 2));

        $id = DB::table('severance_payouts')->insertGetId([
            'company_id' => $companyId,
            'branch_id' => $employee->branch_id,
            'employee_id' => $employee->id,
            'termination_date' => $data['termination_date'],
            'reason' => $type,
            'years_of_service' => $years,
            'base_salary' => $monthlyWage,
            'uang_pesangon' => $upAmount,
            'uang_penghargaan' => $upmkAmount,
            'uang_penggantian_hak' => $uphAmount,
            'gross_severance' => $gross,
            'pph21_final_amount' => $pph21Final,
            'net_severance' => $net,
            'notes' => $data['notes'] ?? null,
            'status' => 'approved',
            'created_by' => $createdBy,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return DB::table('severance_payouts')->where('id', $id)->first();
    }

    public function listSeverances(int $companyId): array
    {
        $this->ensureSchema();

        return DB::table('severance_payouts')
            ->join('employees', 'employees.id', '=', 'severance_payouts.employee_id')
            ->where('severance_payouts.company_id', $companyId)
            ->orderByDesc('severance_payouts.id')
            ->get([
                'severance_payouts.*',
                'employees.full_name as employee_name',
                'employees.employee_code',
            ])
            ->map(fn ($row) => (array) $row)
            ->all();
    }

    public function findSeverance(int $companyId, int $id): ?object
    {
        $this->ensureSchema();

        return DB::table('severance_payouts')
            ->where('company_id', $companyId)
            ->where('id', $id)
            ->first();
    }

    private function resolveUpMonths(float $years): int
    {
        if ($years < 1) return 1;
        if ($years < 2) return 2;
        if ($years < 3) return 3;
        if ($years < 4) return 4;
        if ($years < 5) return 5;
        if ($years < 6) return 6;
        if ($years < 7) return 7;
        if ($years < 8) return 8;
        return 9;
    }

    private function resolveUpmkMonths(float $years): int
    {
        if ($years < 3) return 0;
        if ($years < 6) return 2;
        if ($years < 9) return 3;
        if ($years < 12) return 4;
        if ($years < 15) return 5;
        if ($years < 18) return 6;
        if ($years < 21) return 7;
        if ($years < 24) return 8;
        return 10;
    }

    /**
     * Tarif PPh 21 Final Uang Pesangon sesuai PP 68/2009:
     * 0 - 50 jt: 0% | >50 - 100 jt: 5% | >100 - 500 jt: 15% | >500 jt: 25%
     */
    public function computePph21FinalPesangon(float $gross): float
    {
        $tax = 0.0;
        if ($gross > 50000000) {
            $layer2 = min($gross, 100000000) - 50000000;
            $tax += $layer2 * 0.05;
        }
        if ($gross > 100000000) {
            $layer3 = min($gross, 500000000) - 100000000;
            $tax += $layer3 * 0.15;
        }
        if ($gross > 500000000) {
            $layer4 = $gross - 500000000;
            $tax += $layer4 * 0.25;
        }

        return round($tax, 2);
    }

    private function computeStatutoryBreakdown(
        Employee $employee,
        ?PayrollConfig $config,
        float $basicSalary,
        float $mealAllowance,
        float $overtimeAmount = 0.0,
        float $bonusAmount = 0.0,
        int $periodMonth = 1,
        int $periodYear = 2026
    ): array {
        // BPJS Kesehatan (4% company, 1% employee, capped)
        $kesBase = min($basicSalary, (float) ($config->bpjs_kes_max_wage ?? 12000000));
        $bpjsKesCompany = $employee->is_bpjs_kes_active ? round($kesBase * 0.04, 2) : 0;
        $bpjsKesEmployee = $employee->is_bpjs_kes_active ? round($kesBase * 0.01, 2) : 0;

        // BPJS Ketenagakerjaan (JHT, JKK, JKM, JP)
        $jkkRate = (float) ($config->jkk_risk_rate ?? 0.0024);
        $jpBase = min($basicSalary, (float) ($config->bpjs_jp_max_wage ?? 10042300));

        $bpjsJhtCompany = $employee->is_bpjs_tk_active ? round($basicSalary * 0.037, 2) : 0;
        $bpjsJhtEmployee = $employee->is_bpjs_tk_active ? round($basicSalary * 0.02, 2) : 0;
        $bpjsJkkCompany = $employee->is_bpjs_tk_active ? round($basicSalary * $jkkRate, 2) : 0;
        $bpjsJkmCompany = $employee->is_bpjs_tk_active ? round($basicSalary * 0.003, 2) : 0;
        $bpjsJpCompany = $employee->is_bpjs_tk_active ? round($jpBase * 0.02, 2) : 0;
        $bpjsJpEmployee = $employee->is_bpjs_tk_active ? round($jpBase * 0.01, 2) : 0;

        $grossTaxable = $basicSalary + $mealAllowance + $overtimeAmount + $bonusAmount + $bpjsKesCompany + $bpjsJkkCompany + $bpjsJkmCompany;
        $terCategory = $this->resolveTerCategory($employee->ptkp_status ?? 'TK/0');

        if ($periodMonth === 12) {
            // PMK 168/2023: Bulan Desember wajib memakai rekonsiliasi tahunan Pasal 17 UU HPP (bukan tarif TER)
            $pph21 = $this->computeDecemberPasal17Tax(
                $employee,
                $periodYear,
                $grossTaxable,
                $bpjsJhtEmployee + $bpjsJpEmployee
            );
            $terRate = $grossTaxable > 0 ? round(max(0.0, $pph21) / $grossTaxable, 4) : 0.0;
        } else {
            // Masa Jan - Nov: PPh 21 TER (PP 58/2023)
            $terRate = $this->lookupTerRate($terCategory, $grossTaxable);
            $pph21 = round($grossTaxable * $terRate, 2);
        }

        $totalEarnings = $basicSalary + $mealAllowance + $overtimeAmount + $bonusAmount;
        $totalDeductions = max(0.0, $bpjsKesEmployee + $bpjsJhtEmployee + $bpjsJpEmployee + $pph21);
        $netSalary = max(0, $totalEarnings - $totalDeductions);

        return [
            'total_earnings' => $totalEarnings,
            'total_deductions' => $totalDeductions,
            'ptkp_status' => $employee->ptkp_status ?? 'TK/0',
            'ter_category' => $terCategory,
            'ter_rate' => $terRate,
            'gross_taxable_income' => $grossTaxable,
            'pph21_amount' => $pph21,
            'bpjs_kes_company' => $bpjsKesCompany,
            'bpjs_kes_employee' => $bpjsKesEmployee,
            'bpjs_jht_company' => $bpjsJhtCompany,
            'bpjs_jht_employee' => $bpjsJhtEmployee,
            'bpjs_jkk_company' => $bpjsJkkCompany,
            'bpjs_jkm_company' => $bpjsJkmCompany,
            'bpjs_jp_company' => $bpjsJpCompany,
            'bpjs_jp_employee' => $bpjsJpEmployee,
            'net_salary' => $netSalary,
        ];
    }

    /**
     * Rekonsiliasi PPh 21 Masa Desember (PMK 168/2023 & Pasal 17 UU HPP):
     * (PPh 21 Setahun Pasal 17) - (Total PPh 21 TER Masa Jan - Nov).
     */
    private function computeDecemberPasal17Tax(Employee $employee, int $periodYear, float $decGrossTaxable, float $decJhtJpEmployee): float
    {
        $history = DB::table('payslips')
            ->join('payroll_runs', 'payroll_runs.id', '=', 'payslips.payroll_run_id')
            ->where('payslips.company_id', $employee->company_id)
            ->where('payslips.employee_id', $employee->id)
            ->where('payroll_runs.period_year', $periodYear)
            ->where('payroll_runs.period_month', '<', 12)
            ->get([
                'payroll_runs.period_month',
                'payslips.gross_taxable_income',
                'payslips.total_earnings',
                'payslips.bpjs_jht_employee',
                'payslips.bpjs_jp_employee',
                'payslips.pph21_amount',
            ]);

        $janNovGross = 0.0;
        $janNovJhtJp = 0.0;
        $janNovPph21 = 0.0;
        $monthsSet = [];

        foreach ($history as $row) {
            $gross = (float) $row->gross_taxable_income > 0
                ? (float) $row->gross_taxable_income
                : (float) $row->total_earnings;
            $janNovGross += $gross;
            $janNovJhtJp += (float) $row->bpjs_jht_employee + (float) $row->bpjs_jp_employee;
            $janNovPph21 += (float) $row->pph21_amount;
            $monthsSet[(int) $row->period_month] = true;
        }

        $monthsWorked = max(1, min(12, count($monthsSet) + 1));
        $annualGross = $janNovGross + $decGrossTaxable;
        $annualJhtJp = $janNovJhtJp + $decJhtJpEmployee;

        $biayaJabatan = round(min($annualGross * 0.05, min(6000000.0, $monthsWorked * 500000.0)), 2);
        $netAnnual = max(0.0, round($annualGross - $biayaJabatan - $annualJhtJp, 2));

        $ptkpAmount = match (strtoupper(trim((string) ($employee->ptkp_status ?? 'TK/0')))) {
            'TK/1', 'K/0' => 58500000.0,
            'TK/2', 'K/1' => 63000000.0,
            'TK/3', 'K/2' => 67500000.0,
            'K/3' => 72000000.0,
            default => 54000000.0,
        };

        $pkp = max(0.0, floor(max(0.0, $netAnnual - $ptkpAmount) / 1000.0) * 1000.0);

        $annualTax = 0.0;
        if ($pkp > 0) {
            $brackets = [
                [60000000.0, 0.05],
                [250000000.0, 0.15],
                [500000000.0, 0.25],
                [5000000000.0, 0.30],
                [INF, 0.35],
            ];
            $prev = 0.0;
            foreach ($brackets as [$limit, $rate]) {
                if ($pkp <= $prev) {
                    break;
                }
                $annualTax += (min($pkp, $limit) - $prev) * $rate;
                $prev = $limit;
            }
        }

        return round(round($annualTax, 2) - $janNovPph21, 2);
    }

    public function resolveTerCategory(string $ptkpStatus): string
    {
        return match ($ptkpStatus) {
            'TK/0', 'TK/1', 'K/0' => 'A',
            'TK/2', 'TK/3', 'K/1', 'K/2' => 'B',
            'K/3' => 'C',
            default => 'A',
        };
    }

    private function lookupTerRate(string $category, float $grossIncome): float
    {
        $rate = Pph21TerRate::where('category', $category)
            ->where('min_income', '<=', $grossIncome)
            ->where(function ($q) use ($grossIncome) {
                $q->where('max_income', '>=', $grossIncome)->orWhereNull('max_income');
            })
            ->value('rate_percentage');

        if ($rate !== null) {
            return (float) $rate;
        }

        // Official PP 58/2023 TER fallback brackets if pph21_ter_rates table is not seeded
        $brackets = match ($category) {
            'A' => [
                [5400000, 0.0], [5650000, 0.0025], [5950000, 0.005], [6300000, 0.0075],
                [6750000, 0.01], [7500000, 0.0125], [8550000, 0.015], [9650000, 0.0175],
                [10050000, 0.02], [10350000, 0.0225], [10700000, 0.025], [11050000, 0.03],
                [11600000, 0.035], [12500000, 0.04], [13750000, 0.05], [15100000, 0.06],
                [16950000, 0.07], [19750000, 0.08], [24150000, 0.09], [26450000, 0.10],
                [28000000, 0.11], [30050000, 0.12], [32400000, 0.13], [35400000, 0.14],
                [39100000, 0.15], [43850000, 0.16], [47800000, 0.17], [51400000, 0.18],
                [56300000, 0.19], [62200000, 0.20], [68600000, 0.21], [77500000, 0.22],
                [89000000, 0.23], [103000000, 0.24], [125000000, 0.25], [157000000, 0.26],
                [206000000, 0.27], [337000000, 0.28], [454000000, 0.29], [550000000, 0.30],
            ],
            'B' => [
                [6200000, 0.0], [6500000, 0.0025], [6850000, 0.005], [7300000, 0.0075],
                [9200000, 0.01], [10750000, 0.015], [11250000, 0.02], [11600000, 0.025],
                [12600000, 0.03], [13600000, 0.04], [14950000, 0.05], [16400000, 0.06],
                [18450000, 0.07], [21850000, 0.08], [26000000, 0.09], [27700000, 0.10],
                [29350000, 0.11], [31450000, 0.12], [33950000, 0.13], [37100000, 0.14],
                [41100000, 0.15], [45800000, 0.16], [49500000, 0.17], [53800000, 0.18],
                [58500000, 0.19], [64000000, 0.20], [71000000, 0.21], [80000000, 0.22],
                [93000000, 0.23], [109000000, 0.24], [129000000, 0.25], [163000000, 0.26],
                [211000000, 0.27], [374000000, 0.28], [459000000, 0.29], [555000000, 0.30],
            ],
            'C' => [
                [6600000, 0.0], [6950000, 0.0025], [7350000, 0.005], [7800000, 0.0075],
                [8850000, 0.01], [9800000, 0.0125], [10950000, 0.015], [11200000, 0.0175],
                [12050000, 0.02], [12950000, 0.03], [14150000, 0.04], [15550000, 0.05],
                [17050000, 0.06], [19500000, 0.07], [22700000, 0.08], [26600000, 0.09],
                [28100000, 0.10], [30100000, 0.11], [32600000, 0.12], [35400000, 0.13],
                [38900000, 0.14], [43000000, 0.15], [47400000, 0.16], [51200000, 0.17],
                [55800000, 0.18], [60400000, 0.19], [66700000, 0.20], [74500000, 0.21],
                [83200000, 0.22], [95600000, 0.23], [110000000, 0.24], [134000000, 0.25],
                [169000000, 0.26], [221000000, 0.27], [390000000, 0.28], [463000000, 0.29],
                [561000000, 0.30],
            ],
            default => [],
        };

        foreach ($brackets as [$max, $pct]) {
            if ($grossIncome <= $max) {
                return $pct;
            }
        }

        return 0.34;
    }
}
