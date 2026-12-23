<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class CompanyUser extends Model
{
    protected $fillable = [
        'company_id', 'user_id', 'default_branch_id',
        'is_owner', 'status', 'last_switched_at',
    ];

    protected $casts = [
        'is_owner' => 'boolean',
        'last_switched_at' => 'datetime',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function defaultBranch(): BelongsTo
    {
        return $this->belongsTo(Branch::class, 'default_branch_id')->withoutGlobalScope('company');
    }

    public function branches(): BelongsToMany
    {
        return $this->belongsToMany(Branch::class, 'branch_user')->withoutGlobalScope('company');
    }
}
