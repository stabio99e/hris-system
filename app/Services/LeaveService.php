<?php

namespace App\Services;

use App\Models\Employee;
use App\Models\LeaveRequest;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class LeaveService
{
    public function submitRequest(Employee $employee, array $data): LeaveRequest
    {
        $start = Carbon::parse($data['start_date'])->startOfDay();
        $end = Carbon::parse($data['end_date'])->startOfDay();
        $totalDays = (int) $start->diffInDays($end) + 1;

        return LeaveRequest::create([
            'company_id' => $employee->company_id,
            'branch_id' => $employee->branch_id,
            'employee_id' => $employee->id,
            'leave_type_id' => $data['leave_type_id'],
            'start_date' => $start,
            'end_date' => $end,
            'total_days' => $totalDays,
            'reason' => $data['reason'],
            'attachment_url' => $data['attachment_url'] ?? null,
            'status' => 'pending',
        ]);
    }

    public function approve(LeaveRequest $leaveRequest, Employee $approver, string $status, ?string $notes = null): LeaveRequest
    {
        return DB::transaction(function () use ($leaveRequest, $approver, $status, $notes) {
            $leaveRequest->update(['status' => $status]);

            DB::table('leave_approvals')->insert([
                'leave_request_id' => $leaveRequest->id,
                'approver_id' => $approver->id,
                'level' => $status === 'approved_manager' ? 1 : 2,
                'status' => str_contains($status, 'approved') ? 'approved' : 'rejected',
                'notes' => $notes,
                'acted_at' => now(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return $leaveRequest->fresh();
        });
    }
}
