<?php

namespace App\Services;

use App\Models\Branch;
use App\Models\Company;
use App\Models\CompanyUser;
use App\Models\Employee;
use App\Models\RegistrationOrder;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class RegistrationService
{
    public function createOrder(array $data): RegistrationOrder
    {
        $amounts = [
            'starter' => 150000,
            'business' => 290000,
            'enterprise' => 990000,
        ];

        $plan = $data['subscription_plan'] ?? 'business';

        return RegistrationOrder::create([
            'order_number' => 'ORD-' . strtoupper(Str::random(8)),
            'company_name' => $data['company_name'],
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'password_hash' => Hash::make($data['password']),
            'subscription_plan' => $plan,
            'amount' => $amounts[$plan] ?? 290000,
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

            $company = Company::create([
                'name' => $order->company_name,
                'slug' => $slug,
                'subscription_plan' => $order->subscription_plan,
                'subscription_status' => 'active',
                'trial_ends_at' => now()->addDays(14),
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

            Employee::create([
                'company_id' => $company->id,
                'branch_id' => $branch->id,
                'user_id' => $user->id,
                'employee_code' => 'EMP-001',
                'full_name' => $order->name,
                'email' => $order->email,
                'phone' => $order->phone,
                'employment_status' => 'permanent',
                'join_date' => now()->toDateString(),
            ]);

            $order->update([
                'payment_status' => 'approved',
                'approved_at' => now(),
            ]);

            return $user;
        });
    }
}
