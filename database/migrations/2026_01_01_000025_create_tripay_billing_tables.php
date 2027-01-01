<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('platform_settings')) {
            Schema::create('platform_settings', function (Blueprint $table) {
                $table->id();
                $table->string('key', 120)->unique();
                $table->longText('value')->nullable();
                $table->boolean('is_encrypted')->default(false);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('subscription_invoices')) {
            Schema::create('subscription_invoices', function (Blueprint $table) {
                $table->id();
                $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
                $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->string('merchant_ref', 80)->unique();
                $table->string('tripay_reference', 80)->nullable()->index();
                $table->string('payment_method', 40);
                $table->string('payment_name', 120)->nullable();
                $table->unsignedBigInteger('amount');
                $table->unsignedBigInteger('fee_merchant')->default(0);
                $table->unsignedBigInteger('fee_customer')->default(0);
                $table->unsignedBigInteger('total_fee')->default(0);
                $table->unsignedBigInteger('amount_received')->default(0);
                $table->string('billing_cycle', 20)->default('monthly');
                $table->unsignedInteger('months')->default(1);
                $table->string('status', 30)->default('UNPAID')->index();
                $table->string('pay_code', 120)->nullable();
                $table->string('pay_url', 500)->nullable();
                $table->string('checkout_url', 500)->nullable();
                $table->string('qr_url', 500)->nullable();
                $table->text('qr_string')->nullable();
                $table->json('instructions')->nullable();
                $table->json('raw_payload')->nullable();
                $table->timestamp('expired_at')->nullable();
                $table->timestamp('paid_at')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('subscription_invoices');
        Schema::dropIfExists('platform_settings');
    }
};
