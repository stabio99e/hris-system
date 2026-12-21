<?php

namespace App\Models;

use App\Traits\BelongsToCompany;
use Illuminate\Database\Eloquent\Model;

class PayrollConfig extends Model
{
    use BelongsToCompany;

    protected $fillable = [
        'company_id', 'branch_id', 'jkk_risk_rate', 'bpjs_kes_max_wage',
        'bpjs_jp_max_wage', 'pph21_method', 'default_meal_allowance', 'meal_based_on_attendance',
    ];

    protected $casts = [
        'meal_based_on_attendance' => 'boolean',
    ];
}
