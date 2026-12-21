<?php

namespace App\Http\Controllers\Api\Mobile;

use App\Http\Controllers\Controller;
use App\Models\LeaveRequest;
use App\Services\LeaveService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class LeaveController extends Controller
{
    public function __construct(private LeaveService $leaveService) {}

    public function index(): JsonResponse
    {
        $employee = app('currentEmployee');

        $requests = LeaveRequest::where('employee_id', $employee->id)
            ->orderByDesc('created_at')
            ->paginate(15);

        return response()->json($requests);
    }

    public function balances(): JsonResponse
    {
        $employee = app('currentEmployee');

        $balances = DB::table('leave_balances')
            ->join('leave_types', 'leave_types.id', '=', 'leave_balances.leave_type_id')
            ->where('leave_balances.employee_id', $employee->id)
            ->where('leave_balances.year', now()->year)
            ->select('leave_types.id', 'leave_types.name', 'leave_balances.entitled_days', 'leave_balances.used_days', 'leave_balances.remaining_days')
            ->get();

        return response()->json(['data' => $balances]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'leave_type_id' => 'required|integer|exists:leave_types,id',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'reason' => 'required|string',
            'attachment_url' => 'nullable|string',
        ]);

        $leaveRequest = $this->leaveService->submitRequest(app('currentEmployee'), $data);

        return response()->json(['message' => 'Leave request submitted.', 'data' => $leaveRequest], 201);
    }
}
