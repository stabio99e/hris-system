<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RegistrationOrder extends Model
{
    protected $fillable = [
        'order_number', 'company_name', 'name', 'email', 'phone',
        'password_hash', 'subscription_plan', 'billing_type', 'employee_count', 'amount',
        'payment_status', 'approved_at',
    ];

    protected $hidden = ['password_hash'];

    protected $casts = [
        'approved_at' => 'datetime',
    ];
}
