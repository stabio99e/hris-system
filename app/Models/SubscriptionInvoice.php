<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SubscriptionInvoice extends Model
{
    protected $fillable = [
        'company_id',
        'user_id',
        'merchant_ref',
        'tripay_reference',
        'payment_method',
        'payment_name',
        'amount',
        'fee_merchant',
        'fee_customer',
        'total_fee',
        'amount_received',
        'billing_cycle',
        'months',
        'status',
        'pay_code',
        'pay_url',
        'checkout_url',
        'qr_url',
        'qr_string',
        'instructions',
        'raw_payload',
        'expired_at',
        'paid_at',
    ];

    protected $casts = [
        'instructions' => 'array',
        'raw_payload' => 'array',
        'expired_at' => 'datetime',
        'paid_at' => 'datetime',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
