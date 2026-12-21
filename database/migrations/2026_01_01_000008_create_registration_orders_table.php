<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('registration_orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number')->unique();
            $table->string('company_name');
            $table->string('name');
            $table->string('email');
            $table->string('phone', 30)->nullable();
            $table->string('password_hash');
            $table->string('subscription_plan')->default('business');
            $table->decimal('amount', 15, 2)->default(0);
            $table->string('payment_status')->default('pending'); // pending, approved, rejected
            $table->timestamp('approved_at')->nullable();
            $table->timestamps();

            $table->index(['payment_status', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('registration_orders');
    }
};
