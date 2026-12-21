<?php

namespace App\Services;

use App\Models\Employee;
use App\Models\Reimbursement;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ReimbursementService
{
    public function submitClaim(Employee $employee, array $data): Reimbursement
    {
        return DB::transaction(function () use ($employee, $data) {
            $items = $data['items'] ?? [];
            $totalAmount = collect($items)->sum('amount');

            $reimbursement = Reimbursement::create([
                'company_id' => $employee->company_id,
                'branch_id' => $employee->branch_id,
                'employee_id' => $employee->id,
                'category_id' => $data['category_id'],
                'claim_number' => 'RMB-' . strtoupper(Str::random(8)),
                'title' => $data['title'],
                'claim_date' => $data['claim_date'] ?? now()->toDateString(),
                'total_amount' => $totalAmount,
                'status' => 'pending',
            ]);

            foreach ($items as $item) {
                DB::table('reimbursement_items')->insert([
                    'reimbursement_id' => $reimbursement->id,
                    'description' => $item['description'],
                    'amount' => $item['amount'],
                    'receipt_url' => $item['receipt_url'] ?? null,
                    'expense_date' => $item['expense_date'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            return $reimbursement;
        });
    }

    public function verifyByFinance(Reimbursement $reimbursement, int $financeUserId, bool $approved): Reimbursement
    {
        $reimbursement->update([
            'status' => $approved ? 'verified_finance' : 'rejected',
            'finance_verified_by' => $financeUserId,
        ]);

        return $reimbursement->fresh();
    }
}
