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
        $plan = $data['subscription_plan'] ?? 'business';
        $billingType = $data['billing_type'] ?? 'per_employee';
        $employeeCount = (int) ($data['employee_count'] ?? 10);

        $amount = app(PricingService::class)->calculateOrderAmount($plan, $billingType, $employeeCount);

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

    public function approveOrder(RegistrationOrder $order): User
    {
        return DB::transaction(function () use ($order) {
            $user = User::create([
                'name' => $order->name,
                'email' => $order->email,
                'password' => $order->password_hash,
            ]);

            $slug = Str::slug($order->company_name) . '-' . Str::lower(Str::random(4));

            $limits = app(PricingService::class)->getLimits(
                $order->subscription_plan,
                $order->billing_type ?? 'per_employee'
            );

            $company = Company::create([
                'name' => $order->company_name,
                'slug' => $slug,
                'subscription_plan' => $order->subscription_plan,
                'billing_type' => $order->billing_type ?? 'per_employee',
                'max_employees' => $limits['max_employees'],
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
