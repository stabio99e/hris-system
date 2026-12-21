<?php

namespace App\Models;

use App\Traits\BelongsToCompany;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Reimbursement extends Model
{
    use BelongsToCompany;

    protected $fillable = [
        'company_id', 'branch_id', 'employee_id', 'category_id',
        'claim_number', 'title', 'claim_date', 'total_amount',
        'status', 'manager_approved_by', 'finance_verified_by', 'paid_at',
    ];

    protected $casts = [
        'claim_date' => 'date',
        'paid_at' => 'datetime',
    ];

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }
}
