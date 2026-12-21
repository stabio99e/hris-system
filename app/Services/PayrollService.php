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

        return (float) ($rate ?? 0);
    }
}
