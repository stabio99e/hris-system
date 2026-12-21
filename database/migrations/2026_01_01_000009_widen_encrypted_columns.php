<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Encrypted casts produce ~200+ char payloads, so the sensitive
 * columns must be TEXT instead of short VARCHARs.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('employees', function (Blueprint $table) {
            $table->text('nik_ktp')->nullable()->change();
            $table->text('npwp')->nullable()->change();
            $table->text('bpjs_kes_number')->nullable()->change();
            $table->text('bpjs_tk_number')->nullable()->change();
            $table->text('bank_account_number')->nullable()->change();
            $table->text('bank_account_holder')->nullable()->change();
        });

        Schema::table('companies', function (Blueprint $table) {
            $table->text('tax_id')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('employees', function (Blueprint $table) {
            $table->string('nik_ktp', 30)->nullable()->change();
            $table->string('npwp', 30)->nullable()->change();
            $table->string('bpjs_kes_number', 30)->nullable()->change();
            $table->string('bpjs_tk_number', 30)->nullable()->change();
            $table->string('bank_account_number', 50)->nullable()->change();
            $table->string('bank_account_holder')->nullable()->change();
        });

        Schema::table('companies', function (Blueprint $table) {
            $table->string('tax_id')->nullable()->change();
        });
    }
};
