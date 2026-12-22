<?php

namespace App\Services;

use App\Models\Attendance;
use App\Models\Employee;
use App\Models\PayrollConfig;
use App\Models\PayrollRun;
use App\Models\Payslip;
use App\Models\Pph21TerRate;
use Illuminate\Support\Facades\DB;

class PayrollService
{
    public function runPayroll(int $companyId, ?int $branchId, array $data, int $createdBy): PayrollRun
    {
        return DB::transaction(function () use ($companyId, $branchId, $data, $createdBy) {
            $config = PayrollConfig::where('company_id', $companyId)
                ->where(function ($q) use ($branchId) {
                    $q->where('branch_id', $branchId)->orWhereNull('branch_id');
                })
                ->orderByRaw('branch_id IS NULL')
                ->first();

            $payrollRun = PayrollRun::create([
                'company_id' => $companyId,
                'branch_id' => $branchId,
                'period_month' => $data['period_month'],
                'period_year' => $data['period_year'],
                'cutoff_start' => $data['cutoff_start'],
                'cutoff_end' => $data['cutoff_end'],
                'is_december_recalc' => (int) $data['period_month'] === 12,
                'status' => 'draft',
                'created_by' => $createdBy,
            ]);

            $employees = Employee::where('company_id', $companyId)
                ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
                ->where('employment_status', '!=', 'resigned')
                ->get();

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

            return $payrollRun->load('payslips');
        });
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

        // PPh 21 TER (PP 58/2023)
        $grossTaxable = $basicSalary + $mealAllowance + $bpjsKesCompany + $bpjsJkkCompany + $bpjsJkmCompany;
        $terCategory = $this->resolveTerCategory($employee->ptkp_status ?? 'TK/0');
        $terRate = $this->lookupTerRate($terCategory, $grossTaxable);
        $pph21 = round($grossTaxable * $terRate, 2);

        $totalEarnings = $basicSalary + $mealAllowance;
        $totalDeductions = $bpjsKesEmployee + $bpjsJhtEmployee + $bpjsJpEmployee + $pph21;
        $netSalary = max(0, $totalEarnings - $totalDeductions);

        return Payslip::create([
            'company_id' => $run->company_id,
            'payroll_run_id' => $run->id,
            'employee_id' => $employee->id,
            'attendance_days' => $attendanceDays,
            'meal_allowance_amount' => $mealAllowance,
            'basic_salary' => $basicSalary,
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
            'payment_status' => 'unpaid',
        ]);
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
