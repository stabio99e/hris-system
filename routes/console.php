<?php

use App\Services\StorageZoneService;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('ops:create-admin {email} {--password=} {--name=Operator TepatHR.ID}', function (string $email) {
    app(StorageZoneService::class)->ensureSchema();

    $email = strtolower(trim($email));
    $password = (string) ($this->option('password') ?: $this->secret('Masukkan password untuk akun Operator'));
    if (strlen($password) < 6) {
        $this->error('Password minimal 6 karakter.');
        return 1;
    }

    $name = (string) ($this->option('name') ?: 'Operator TepatHR.ID');
    $existing = DB::table('users')->where('email', $email)->first();

    if ($existing) {
        DB::table('users')->where('id', $existing->id)->update([
            'name' => $existing->name ?: $name,
            'password' => Hash::make($password),
            'is_platform_admin' => true,
            'uuid' => $existing->uuid ?: (string) Str::uuid(),
            'updated_at' => now(),
        ]);
        $this->info("Akun Operator diperbarui: {$email} (is_platform_admin = true).");
    } else {
        DB::table('users')->insert([
            'uuid' => (string) Str::uuid(),
            'name' => $name,
            'email' => $email,
            'password' => Hash::make($password),
            'is_platform_admin' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        $this->info("Akun Operator baru dibuat: {$email} (is_platform_admin = true).");
    }

    return 0;
})->purpose('Buat atau promosikan akun Operator Platform TepatHR.ID (ops.tepathr.id)');
