<?php

namespace App\Models;

use App\Traits\BelongsToCompany;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payslip extends Model
{
    use BelongsToCompany;

    protected $fillable = [
        'company_id', 'payroll_run_id', 'employee_id', 'attendance_days',
        'overtime_minutes', 'overtime_amount', 'bonus_amount', 'bonus_label',
        'meal_allowance_amount', 'basic_salary', 'total_earnings', 'total_deductions',
        'ptkp_status', 'ter_category', 'ter_rate', 'gross_taxable_income', 'pph21_amount',
        'bpjs_kes_company', 'bpjs_kes_employee', 'bpjs_jht_company', 'bpjs_jht_employee',
        'bpjs_jkk_company', 'bpjs_jkm_company', 'bpjs_jp_company', 'bpjs_jp_employee',
        'net_salary', 'payment_status', 'paid_at', 'pdf_url',
    ];

    protected $casts = [
        'paid_at' => 'datetime',
    ];

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function payrollRun(): BelongsTo
    {
        return $this->belongsTo(PayrollRun::class);
    }
}
