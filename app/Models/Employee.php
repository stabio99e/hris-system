<?php

namespace App\Models;

use App\Traits\BelongsToCompany;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Employee extends Model
{
    use BelongsToCompany, SoftDeletes;

    protected $fillable = [
        'company_id', 'branch_id', 'user_id', 'department_id', 'position_id', 'manager_id',
        'employee_code', 'full_name', 'photo_url', 'email', 'phone', 'nik_ktp', 'npwp', 'ptkp_status',
        'bpjs_kes_number', 'bpjs_tk_number', 'is_bpjs_kes_active', 'is_bpjs_tk_active',
        'gender', 'birth_date', 'marital_status', 'address', 'employment_status',
        'join_date', 'resign_date', 'bank_name', 'bank_account_number', 'bank_account_holder',
    ];

    protected $casts = [
        'is_bpjs_kes_active' => 'boolean',
        'is_bpjs_tk_active' => 'boolean',
        'birth_date' => 'date',
        'join_date' => 'date',
        'resign_date' => 'date',
        'nik_ktp' => 'encrypted',
        'npwp' => 'encrypted',
        'bpjs_kes_number' => 'encrypted',
        'bpjs_tk_number' => 'encrypted',
        'bank_account_number' => 'encrypted',
        'bank_account_holder' => 'encrypted',
    ];

    public function getPhotoUrlAttribute(?string $value): ?string
    {
        if ($value === null || trim($value) === '') {
            return $value;
        }

        return app(\App\Services\StorageZoneService::class)->resolveMediaUrl($value, 180);
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function manager(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'manager_id');
    }

    public function subordinates(): HasMany
    {
        return $this->hasMany(Employee::class, 'manager_id');
    }

    public function attendances(): HasMany
    {
        return $this->hasMany(Attendance::class);
    }
}
