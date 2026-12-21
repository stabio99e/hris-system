<?php

namespace App\Models;

use App\Traits\BelongsToCompany;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Department extends Model
{
    use BelongsToCompany, SoftDeletes;

    protected $fillable = ['company_id', 'branch_id', 'parent_id', 'name', 'code', 'head_employee_id'];
}
