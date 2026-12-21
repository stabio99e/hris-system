<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Pph21TerRate extends Model
{
    protected $fillable = ['category', 'min_income', 'max_income', 'rate_percentage'];
}
