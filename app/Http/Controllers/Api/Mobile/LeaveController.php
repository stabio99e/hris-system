<?php

namespace App\Http\Controllers\Api\Mobile;

use App\Http\Controllers\Controller;
use App\Models\LeaveRequest;
use App\Services\LeaveService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class LeaveController extends Controller
{
    public function __construct(private LeaveService $leaveService) {}

    private function ensureLeaveTypes(int $companyId)
    {
        $types = DB::table('leave_types')
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->select('id', 'code', 'name', 'max_days_per_year')
            ->get();

        if ($types->isEmpty()) {
            $defaults = [
                ['code' => 'ANNUAL', 'name' => 'Annual Leave', 'max_days_per_year' => 12],
                ['code' => 'SICK', 'name' => 'Sick Leave', 'max_days_per_year' => 14],
                ['code' => 'PERMIT', 'name' => 'Permission', 'max_days_per_year' => 3],
                ['code' => 'OTHER', 'name' => 'Other Leave', 'max_days_per_year' => 2],
            ];
            foreach ($defaults as $item) {
                DB::table('leave_types')->insert([
                    'company_id' => $companyId,
                    'code' => $item['code'],
                    'name' => $item['name'],
                    'max_days_per_year' => $item['max_days_per_year'],
                    'is_paid' => true,
                    'requires_attachment' => $item['code'] === 'SICK',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
            $types = DB::table('leave_types')
                ->where('company_id', $companyId)
                ->whereNull('deleted_at')
                ->select('id', 'code', 'name', 'max_days_per_year')
                ->get();
        }

        return $types;
    }

    public function index(): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json(['data' => []]);
        }

        $employee = app('currentEmployee');
        $requests = LeaveRequest::where('employee_id', $employee->id)
            ->orderByDesc('created_at')
            ->limit(30)
            ->get();

        return response()->json(['data' => $requests]);
    }

    public function balances(): JsonResponse
    {
        $companyId = (int) app('currentCompanyId');
        $employee = app()->bound('currentEmployee') ? app('currentEmployee') : null;
        $leaveTypes = $this->ensureLeaveTypes($companyId);

        $balances = $employee
            ? DB::table('leave_balances')
                ->join('leave_types', 'leave_types.id', '=', 'leave_balances.leave_type_id')
                ->where('leave_balances.employee_id', $employee->id)
                ->where('leave_balances.year', now()->year)
                ->select(
                    'leave_types.id',
                    'leave_types.code',
                    'leave_types.name',
                    'leave_balances.entitled_days',
                    'leave_balances.used_days',
                    'leave_balances.remaining_days'
                )
                ->get()
            : collect();

        return response()->json([
            'data' => $balances,
            'leave_types' => $leaveTypes,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json([
                'message' => 'Akun ini belum terhubung ke profil karyawan aktif untuk pengajuan cuti.',
            ], 422);
        }

        $companyId = (int) app('currentCompanyId');
        $this->ensureLeaveTypes($companyId);

        $data = $request->validate([
            'leave_type_id' => [
                'required',
                'integer',
                Rule::exists('leave_types', 'id')->where('company_id', $companyId),
            ],
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'reason' => 'required|string|max:500',
            'attachment_url' => 'nullable|string|max:255',
        ]);

        $leaveRequest = $this->leaveService->submitRequest(app('currentEmployee'), $data);

        return response()->json([
            'message' => 'Pengajuan cuti berhasil dikirim ke Manager.',
            'data' => $leaveRequest,
        ], 201);
    }
}
