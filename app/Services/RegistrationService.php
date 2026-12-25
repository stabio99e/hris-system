<?php

namespace App\Services;

use App\Models\Branch;
use App\Models\Company;
use App\Models\CompanyUser;
use App\Models\RegistrationOrder;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class RegistrationService
{
    public function createOrder(array $data): RegistrationOrder
    {
        $pricing = app(PricingService::class);
        $plan = $pricing->normalizePlan($data['subscription_plan'] ?? 'full_service');
        $billingType = $data['billing_type'] ?? 'custom';
        $employeeCount = (int) ($data['employee_count'] ?? 10);

        $amount = $pricing->calculateOrderAmount($plan, $billingType, $employeeCount);

        return RegistrationOrder::create([
            'order_number' => 'ORD-' . strtoupper(Str::random(8)),
            'company_name' => $data['company_name'],
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'password_hash' => Hash::make($data['password']),
            'subscription_plan' => $plan,
            'billing_type' => $billingType,
            'employee_count' => $employeeCount,
            'amount' => $amount,
            'payment_status' => 'pending',
        ]);
    }

    /**
     * Permintaan Konsultasi Kebutuhan (masuk ke antrean follow-up sales & Portal OPS).
     */
    public function createDemoBooking(array $data): RegistrationOrder
    {
        $pricing = app(PricingService::class);
        $plan = $pricing->normalizePlan($data['subscription_plan'] ?? 'full_service');
        $employeeCount = (int) ($data['employee_count'] ?? 25);

        return RegistrationOrder::create([
            'order_number' => 'KONSUL-' . strtoupper(Str::random(7)),
            'company_name' => $data['company_name'],
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'password_hash' => Hash::make(Str::random(24)),
            'subscription_plan' => $plan,
            'billing_type' => 'consultation',
            'employee_count' => $employeeCount,
            'amount' => 0,
            'payment_status' => 'pending',
        ]);
    }

    /**
     * Registrasi Coba Gratis 14 Hari: langsung buat User, Company, Branch HQ, dan Role HR Admin.
     */
    public function registerInstantTrial(array $data): User
    {
        return DB::transaction(function () use ($data) {
            $pricing = app(PricingService::class);
            $normalizedPlan = $pricing->normalizePlan($data['subscription_plan'] ?? 'full_service');
            $employeeCount = (int) ($data['employee_count'] ?? 25);
            $passwordHash = Hash::make($data['password']);

            RegistrationOrder::create([
                'order_number' => 'TRIAL-' . strtoupper(Str::random(7)),
                'company_name' => $data['company_name'],
                'name' => $data['name'],
                'email' => $data['email'],
                'phone' => $data['phone'] ?? null,
                'password_hash' => $passwordHash,
                'subscription_plan' => $normalizedPlan,
                'billing_type' => 'trial_14d',
                'employee_count' => $employeeCount,
                'amount' => 0,
                'payment_status' => 'approved',
                'approved_at' => now(),
            ]);

            $user = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => $passwordHash,
            ]);

            $slug = Str::slug($data['company_name']) . '-' . Str::lower(Str::random(4));

            $company = Company::create([
                'name' => $data['company_name'],
                'slug' => $slug,
                'subscription_plan' => $normalizedPlan,
                'billing_type' => 'trial_14d',
                'max_employees' => $employeeCount ?: null,
                'subscription_status' => 'trial',
                'trial_ends_at' => now()->addDays(14),
                'subscription_starts_at' => now(),
                'subscription_ends_at' => now()->addDays(14),
            ]);

            $branch = Branch::create([
                'company_id' => $company->id,
                'name' => 'Kantor Pusat (HQ)',
                'code' => 'HQ',
                'is_headquarters' => true,
                'is_active' => true,
            ]);

            CompanyUser::create([
                'company_id' => $company->id,
                'user_id' => $user->id,
                'default_branch_id' => $branch->id,
                'is_owner' => true,
                'status' => 'active',
                'last_switched_at' => now(),
            ]);

            $roleId = null;
            foreach (['hr_admin', 'manager', 'finance', 'employee'] as $rName) {
                $id = DB::table('roles')->insertGetId([
                    'company_id' => $company->id,
                    'name' => $rName,
                    'guard_name' => 'web',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
                if ($rName === 'hr_admin') {
                    $roleId = $id;
                }
            }

            DB::table('model_has_roles')->insert([
                'role_id' => $roleId,
                'company_id' => $company->id,
                'model_type' => User::class,
                'model_id' => $user->id,
            ]);

            return $user;
        });
    }

    public function approveOrder(RegistrationOrder $order): User
    {
        return DB::transaction(function () use ($order) {
            $user = User::create([
                'name' => $order->name,
                'email' => $order->email,
                'password' => $order->password_hash,
            ]);

            $slug = Str::slug($order->company_name) . '-' . Str::lower(Str::random(4));

            $pricing = app(PricingService::class);
            $normalizedPlan = $pricing->normalizePlan($order->subscription_plan);

            $company = Company::create([
                'name' => $order->company_name,
                'slug' => $slug,
                'subscription_plan' => $normalizedPlan,
                'billing_type' => $order->billing_type ?? 'custom',
                'max_employees' => $order->employee_count ?: null,
                'subscription_status' => 'active',
                'trial_ends_at' => now()->addDays(14),
                'subscription_starts_at' => now(),
                'subscription_ends_at' => now()->addMonth(),
            ]);

            $branch = Branch::create([
                'company_id' => $company->id,
                'name' => 'Kantor Pusat (HQ)',
                'code' => 'HQ',
                'is_headquarters' => true,
                'is_active' => true,
            ]);

            CompanyUser::create([
                'company_id' => $company->id,
                'user_id' => $user->id,
                'default_branch_id' => $branch->id,
                'is_owner' => true,
                'status' => 'active',
                'last_switched_at' => now(),
            ]);

            $roleId = null;
            foreach (['hr_admin', 'manager', 'finance', 'employee'] as $rName) {
                $id = DB::table('roles')->insertGetId([
                    'company_id' => $company->id,
                    'name' => $rName,
                    'guard_name' => 'web',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
                if ($rName === 'hr_admin') {
                    $roleId = $id;
                }
            }

            DB::table('model_has_roles')->insert([
                'role_id' => $roleId,
                'company_id' => $company->id,
                'model_type' => User::class,
                'model_id' => $user->id,
            ]);

            $order->update([
                'payment_status' => 'approved',
                'approved_at' => now(),
            ]);

            return $user;
        });
    }
}
