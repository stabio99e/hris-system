<?php

namespace App\Models;

use App\Traits\BelongsToCompany;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Attendance extends Model
{
    use BelongsToCompany;

    protected $fillable = [
        'company_id', 'branch_id', 'employee_id', 'shift_id', 'date',
        'clock_in_at', 'clock_out_at', 'clock_in_lat', 'clock_in_lng',
        'clock_out_lat', 'clock_out_lng', 'clock_in_photo_url', 'clock_out_photo_url',
        'work_duration_minutes', 'late_minutes', 'overtime_minutes', 'status',
    ];

    protected $casts = [
        'date' => 'date',
        'clock_in_at' => 'datetime',
        'clock_out_at' => 'datetime',
    ];

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }
}
