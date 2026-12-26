<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Company extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name', 'slug', 'logo_url', 'industry', 'tax_id',
        'timezone', 'currency', 'subscription_plan', 'billing_type',
        'max_employees', 'subscription_status',
        'trial_ends_at', 'subscription_starts_at', 'subscription_ends_at', 'settings',
    ];

    protected $casts = [
        'settings' => 'array',
        'trial_ends_at' => 'datetime',
        'subscription_starts_at' => 'datetime',
        'subscription_ends_at' => 'datetime',
        'tax_id' => 'encrypted',
    ];

    public function getLogoUrlAttribute(?string $value): ?string
    {
        return app(\App\Services\StorageZoneService::class)->resolveMediaUrl($value, 180);
    }

    public function branches(): HasMany
    {
        return $this->hasMany(Branch::class)->withoutGlobalScope('company');
    }

    public function companyUsers(): HasMany
    {
        return $this->hasMany(CompanyUser::class);
    }
}
