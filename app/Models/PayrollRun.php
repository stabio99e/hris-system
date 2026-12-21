<?php

namespace App\Models;

use App\Traits\BelongsToCompany;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PayrollRun extends Model
{
    use BelongsToCompany;

    protected $fillable = [
        'company_id', 'branch_id', 'period_month', 'period_year',
        'cutoff_start', 'cutoff_end', 'is_december_recalc',
        'total_gross', 'total_deductions', 'total_net', 'status',
        'created_by', 'verified_by', 'verified_at',
    ];

    protected $casts = [
        'cutoff_start' => 'date',
        'cutoff_end' => 'date',
        'is_december_recalc' => 'boolean',
        'verified_at' => 'datetime',
    ];

    public function payslips(): HasMany
    {
        return $this->hasMany(Payslip::class);
    }
}
