<?php

namespace App\Http\Controllers\Api\Mobile;

use App\Http\Controllers\Controller;
use App\Models\LeaveRequest;
use App\Services\LeaveService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class LeaveController extends Controller
{
    public function __construct(private LeaveService $leaveService) {}

    private function activeLeaveTypes(int $companyId)
    {
        return DB::table('leave_types')
            ->where('company_id', $companyId)
            ->where('is_active', true)
            ->whereNull('deleted_at')
            ->orderBy('id')
            ->select('id', 'code', 'name', 'max_days_per_year', 'is_paid', 'requires_attachment')
            ->get()
            ->map(function ($row) {
                $row->id = (int) $row->id;
                $row->max_days_per_year = (int) $row->max_days_per_year;
                $row->is_paid = (bool) $row->is_paid;
                $row->requires_attachment = (bool) $row->requires_attachment;

                return $row;
            });
    }

    public function index(): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json(['data' => []]);
        }

        $employee = app('currentEmployee');
        $requests = DB::table('leave_requests')
            ->leftJoin('leave_types', 'leave_types.id', '=', 'leave_requests.leave_type_id')
            ->where('leave_requests.employee_id', $employee->id)
            ->orderByDesc('leave_requests.created_at')
            ->limit(30)
            ->select(
                'leave_requests.*',
                'leave_types.name as leave_type_name',
                'leave_types.code as leave_type_code'
            )
            ->get();

        return response()->json(['data' => $requests]);
    }

    public function balances(): JsonResponse
    {
        $companyId = (int) app('currentCompanyId');
        $employee = app()->bound('currentEmployee') ? app('currentEmployee') : null;
        $leaveTypes = $this->activeLeaveTypes($companyId);
        $year = now()->year;

        $balances = $employee
            ? DB::table('leave_balances')
                ->join('leave_types', 'leave_types.id', '=', 'leave_balances.leave_type_id')
                ->where('leave_balances.employee_id', $employee->id)
                ->where('leave_balances.year', $year)
                ->where('leave_types.is_active', true)
                ->whereNull('leave_types.deleted_at')
                ->select(
                    'leave_types.id',
                    'leave_types.code',
                    'leave_types.name',
                    'leave_types.max_days_per_year',
                    'leave_types.is_paid',
                    'leave_types.requires_attachment',
                    'leave_balances.entitled_days',
                    'leave_balances.used_days',
                    'leave_balances.remaining_days'
                )
                ->get()
                ->map(function ($row) {
                    $row->id = (int) $row->id;
                    $row->max_days_per_year = (int) $row->max_days_per_year;
                    $row->is_paid = (bool) $row->is_paid;
                    $row->requires_attachment = (bool) $row->requires_attachment;
                    $row->entitled_days = (float) $row->entitled_days;
                    $row->used_days = (float) $row->used_days;
                    $row->remaining_days = (float) $row->remaining_days;

                    return $row;
                })
            : collect();

        return response()->json([
            'year' => $year,
            'balances_generated' => $balances->isNotEmpty(),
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
        $employee = app('currentEmployee');

        $hasActiveLeaveType = DB::table('leave_types')
            ->where('company_id', $companyId)
            ->where('is_active', true)
            ->whereNull('deleted_at')
            ->exists();

        if (! $hasActiveLeaveType) {
            return response()->json([
                'message' => 'Type of Leave belum tersedia. Hubungi Admin HR untuk menambahkan jenis cuti.',
            ], 422);
        }

        $data = $request->validate([
            'leave_type_id' => [
                'required',
                'integer',
                Rule::exists('leave_types', 'id')
                    ->where('company_id', $companyId)
                    ->where('is_active', true)
                    ->whereNull('deleted_at'),
            ],
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'reason' => 'required|string|max:500',
            'attachment_url' => 'nullable|string|max:500',
        ]);

        $leaveType = DB::table('leave_types')
            ->where('id', (int) $data['leave_type_id'])
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->first();

        if (! $leaveType) {
            return response()->json(['message' => 'Jenis cuti tidak ditemukan atau sudah tidak aktif.'], 422);
        }

        // Enforce Leave Policy: wajib lampiran
        if ($leaveType->requires_attachment && trim((string) ($data['attachment_url'] ?? '')) === '') {
            return response()->json([
                'message' => "Jenis cuti {$leaveType->name} wajib menyertakan lampiran (contoh: surat keterangan dokter atau link dokumen).",
                'errors' => [
                    'attachment_url' => ["Lampiran wajib diisi untuk {$leaveType->name}."],
                ],
            ], 422);
        }

        $start = Carbon::parse($data['start_date'])->startOfDay();
        $end = Carbon::parse($data['end_date'])->startOfDay();
        $totalDays = (int) $start->diffInDays($end) + 1;

        // Enforce Leave Policy: validasi saldo cuti (atau kuota maksimum bila belum di-generate HR)
        $balance = DB::table('leave_balances')
            ->where('company_id', $companyId)
            ->where('employee_id', $employee->id)
            ->where('leave_type_id', $leaveType->id)
            ->where('year', $start->year)
            ->first();

        if ($balance) {
            if ($totalDays > (float) $balance->remaining_days) {
                $sisa = rtrim(rtrim(number_format((float) $balance->remaining_days, 2, '.', ''), '0'), '.');

                return response()->json([
                    'message' => "Sisa saldo {$leaveType->name} tidak mencukupi (tersisa {$sisa} hari, pengajuan {$totalDays} hari).",
                    'errors' => [
                        'end_date' => ["Durasi melebihi sisa saldo ({$sisa} hari)."],
                    ],
                ], 422);
            }
        } elseif ($totalDays > (int) $leaveType->max_days_per_year) {
            return response()->json([
                'message' => "Durasi {$leaveType->name} ({$totalDays} hari) melebihi kuota tahunan ({$leaveType->max_days_per_year} hari).",
                'errors' => [
                    'end_date' => ["Maksimal {$leaveType->max_days_per_year} hari/tahun."],
                ],
            ], 422);
        }

        // Cegah pengajuan cuti pada rentang tanggal yang bertumpuk
        $hasOverlap = LeaveRequest::where('employee_id', $employee->id)
            ->whereNotIn('status', ['rejected', 'cancelled'])
            ->where(function ($q) use ($start, $end) {
                $q->whereBetween('start_date', [$start->toDateString(), $end->toDateString()])
                    ->orWhereBetween('end_date', [$start->toDateString(), $end->toDateString()])
                    ->orWhere(function ($sub) use ($start, $end) {
                        $sub->where('start_date', '<=', $start->toDateString())
                            ->where('end_date', '>=', $end->toDateString());
                    });
            })
            ->exists();

        if ($hasOverlap) {
            return response()->json([
                'message' => 'Anda sudah memiliki pengajuan cuti lain yang aktif pada rentang tanggal tersebut.',
            ], 422);
        }

        $leaveRequest = $this->leaveService->submitRequest($employee, $data);

        return response()->json([
            'message' => 'Pengajuan cuti berhasil dikirim ke Manager.',
            'data' => $leaveRequest,
        ], 201);
    }
}
