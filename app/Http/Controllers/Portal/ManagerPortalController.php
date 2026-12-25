<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Models\LeaveRequest;
use App\Models\Reimbursement;
use App\Services\ManagerService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ManagerPortalController extends Controller
{
    public function __construct(
        private ManagerService $managerService,
    ) {}

    private function currentBranchId(): ?int
    {
        return app()->bound('currentBranchId') ? (int) app('currentBranchId') : null;
    }

    private function assertTeamMember(int $companyId, ?int $branchId, ?Employee $managerEmp, int $targetEmployeeId): void
    {
        if ($managerEmp && (int) $managerEmp->id === $targetEmployeeId) {
            abort(403, 'Anda tidak dapat memproses data milik Anda sendiri.');
        }

        $teamIds = $this->managerService->teamEmployeeIds($companyId, $branchId, $managerEmp);
        if (! in_array($targetEmployeeId, array_map('intval', $teamIds), true)) {
            abort(403, 'Karyawan ini tidak berada dalam cakupan tim Anda.');
        }
    }

    // =========================================================================
    // 1. TEAM DASHBOARD
    // =========================================================================

    public function dashboard(Request $request): Response
    {
        $companyId = (int) app('currentCompanyId');
        $branchId = $this->currentBranchId();
        $managerEmp = $this->managerService->resolveManagerEmployee($companyId, $request->user());

        $data = $this->managerService->getDashboardData($companyId, $branchId, $managerEmp);

        return Inertia::render('Manager/TeamDashboard', $data);
    }

    // =========================================================================
    // 2. TEAM DIRECTORY
    // =========================================================================

    public function directory(Request $request): Response
    {
        $companyId = (int) app('currentCompanyId');
        $branchId = $this->currentBranchId();
        $managerEmp = $this->managerService->resolveManagerEmployee($companyId, $request->user());

        $filters = [
            'scope' => $request->string('scope')->toString() ?: 'all',
            'department_id' => $request->string('department_id')->toString(),
            'employment_status' => $request->string('employment_status')->toString(),
            'search' => $request->string('search')->toString(),
        ];

        $data = $this->managerService->listTeamDirectory($companyId, $branchId, $managerEmp, $filters);

        return Inertia::render('Manager/TeamDirectory', array_merge($data, [
            'filters' => $filters,
        ]));
    }

    public function assignTeamMember(Request $request): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $managerEmp = $this->managerService->resolveManagerEmployee($companyId, $request->user());

        if (! $managerEmp) {
            return back()->withErrors(['employee_id' => 'Profil karyawan untuk akun Manager ini belum terhubung.']);
        }

        $data = $request->validate([
            'employee_id' => [
                'required',
                'integer',
                Rule::exists('employees', 'id')->where('company_id', $companyId)->whereNull('deleted_at'),
            ],
        ]);

        if ((int) $data['employee_id'] === (int) $managerEmp->id) {
            return back()->withErrors(['employee_id' => 'Tidak dapat menetapkan diri sendiri sebagai bawahan.']);
        }

        $emp = Employee::where('company_id', $companyId)->findOrFail($data['employee_id']);
        $emp->update(['manager_id' => $managerEmp->id]);

        return back()->with('success', "{$emp->full_name} berhasil ditambahkan sebagai bawahan langsung Anda.");
    }

    public function unassignTeamMember(Request $request, int $id): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $managerEmp = $this->managerService->resolveManagerEmployee($companyId, $request->user());

        if (! $managerEmp) {
            abort(403);
        }

        $emp = Employee::where('company_id', $companyId)
            ->where('manager_id', $managerEmp->id)
            ->findOrFail($id);

        $emp->update(['manager_id' => null]);

        return back()->with('success', "{$emp->full_name} dilepas dari daftar bawahan langsung.");
    }

    // =========================================================================
    // 3. TEAM ATTENDANCE & OVERTIME
    // =========================================================================

    public function attendance(Request $request): Response
    {
        $companyId = (int) app('currentCompanyId');
        $branchId = $this->currentBranchId();
        $managerEmp = $this->managerService->resolveManagerEmployee($companyId, $request->user());

        $filters = [
            'date' => $request->string('date')->toString() ?: today()->toDateString(),
            'status' => $request->string('status')->toString(),
            'search' => $request->string('search')->toString(),
            'tab' => $request->string('tab')->toString() ?: 'attendance',
        ];

        $data = $this->managerService->getTeamAttendanceData($companyId, $branchId, $managerEmp, $filters);

        return Inertia::render('Manager/TeamAttendance', array_merge($data, [
            'filters' => $filters,
        ]));
    }

    public function storeOvertime(Request $request): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $branchId = $this->currentBranchId();
        $managerEmp = $this->managerService->resolveManagerEmployee($companyId, $request->user());

        $data = $request->validate([
            'employee_id' => [
                'required',
                'integer',
                Rule::exists('employees', 'id')->where('company_id', $companyId)->whereNull('deleted_at'),
            ],
            'date' => 'required|date',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i',
            'reason' => 'required|string|max:500',
        ]);

        $this->assertTeamMember($companyId, $branchId, $managerEmp, (int) $data['employee_id']);

        $start = Carbon::createFromFormat('H:i', $data['start_time']);
        $end = Carbon::createFromFormat('H:i', $data['end_time']);
        if ($end->lessThanOrEqualTo($start)) {
            $end->addDay();
        }
        $durationMinutes = (int) $start->diffInMinutes($end);

        DB::table('overtime_requests')->insert([
            'company_id' => $companyId,
            'employee_id' => $data['employee_id'],
            'date' => $data['date'],
            'start_time' => $data['start_time'],
            'end_time' => $data['end_time'],
            'duration_minutes' => $durationMinutes,
            'reason' => $data['reason'],
            'status' => 'approved',
            'approved_by' => $managerEmp?->id,
            'approved_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Penugasan lembur anggota tim berhasil dicatat dan disetujui.');
    }

    public function decideOvertime(Request $request, int $id): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $branchId = $this->currentBranchId();
        $managerEmp = $this->managerService->resolveManagerEmployee($companyId, $request->user());

        $data = $request->validate([
            'decision' => 'required|in:approved,rejected',
        ]);

        $ot = DB::table('overtime_requests')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->first();

        if (! $ot) {
            abort(404);
        }

        $this->assertTeamMember($companyId, $branchId, $managerEmp, (int) $ot->employee_id);

        if ($ot->status !== 'pending') {
            return back()->withErrors(['overtime' => 'Pengajuan lembur ini sudah diproses sebelumnya.']);
        }

        DB::table('overtime_requests')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->update([
                'status' => $data['decision'],
                'approved_by' => $managerEmp?->id,
                'approved_at' => now(),
                'updated_at' => now(),
            ]);

        $label = $data['decision'] === 'approved' ? 'disetujui' : 'ditolak';
        return back()->with('success', "Pengajuan lembur anggota tim berhasil {$label}.");
    }

    // =========================================================================
    // 4. LEAVE APPROVAL
    // =========================================================================

    public function leaveApprovals(Request $request): Response
    {
        $companyId = (int) app('currentCompanyId');
        $branchId = $this->currentBranchId();
        $managerEmp = $this->managerService->resolveManagerEmployee($companyId, $request->user());

        $filters = [
            'status' => $request->string('status')->toString(),
            'leave_type_id' => $request->string('leave_type_id')->toString(),
            'search' => $request->string('search')->toString(),
        ];

        $data = $this->managerService->listLeaveRequests($companyId, $branchId, $managerEmp, $filters);

        return Inertia::render('Manager/LeaveApproval', array_merge($data, [
            'filters' => $filters,
        ]));
    }

    public function updateLeaveApproval(Request $request, int $id): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $branchId = $this->currentBranchId();
        $managerEmp = $this->managerService->resolveManagerEmployee($companyId, $request->user());

        $data = $request->validate([
            'decision' => 'required|in:approve,reject',
            'notes' => 'nullable|string|max:500',
        ]);

        $leaveRequest = LeaveRequest::where('company_id', $companyId)->findOrFail($id);
        $this->assertTeamMember($companyId, $branchId, $managerEmp, (int) $leaveRequest->employee_id);

        $this->managerService->decideLeaveRequest(
            $companyId,
            $leaveRequest,
            $managerEmp,
            $data['decision'],
            $data['notes'] ?? null
        );

        $msg = $data['decision'] === 'approve'
            ? 'Pengajuan cuti anggota tim disetujui & saldo cuti otomatis diperbarui.'
            : 'Pengajuan cuti anggota tim telah ditolak.';

        return back()->with('success', $msg);
    }

    // =========================================================================
    // 5. REIMBURSEMENT APPROVAL
    // =========================================================================

    public function reimbursements(Request $request): Response
    {
        $companyId = (int) app('currentCompanyId');
        $branchId = $this->currentBranchId();
        $managerEmp = $this->managerService->resolveManagerEmployee($companyId, $request->user());

        $filters = [
            'status' => $request->string('status')->toString(),
            'category_id' => $request->string('category_id')->toString(),
            'search' => $request->string('search')->toString(),
        ];

        $data = $this->managerService->listTeamReimbursements($companyId, $branchId, $managerEmp, $filters);

        return Inertia::render('Manager/ReimbursementApproval', array_merge($data, [
            'filters' => $filters,
        ]));
    }

    public function decideReimbursement(Request $request, int $id): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $branchId = $this->currentBranchId();
        $managerEmp = $this->managerService->resolveManagerEmployee($companyId, $request->user());

        $data = $request->validate([
            'decision' => 'required|in:approve,reject',
        ]);

        $claim = Reimbursement::where('company_id', $companyId)->findOrFail($id);
        $this->assertTeamMember($companyId, $branchId, $managerEmp, (int) $claim->employee_id);

        if ($claim->status !== 'pending') {
            return back()->withErrors(['reimbursement' => 'Klaim ini sudah diproses sebelumnya.']);
        }

        $approved = $data['decision'] === 'approve';
        $claim->update([
            'status' => $approved ? 'approved_manager' : 'rejected',
            'manager_approved_by' => $managerEmp?->id,
        ]);

        $msg = $approved
            ? "Klaim {$claim->claim_number} disetujui Manager dan diteruskan ke Finance Portal."
            : "Klaim {$claim->claim_number} telah ditolak.";

        return back()->with('success', $msg);
    }

    // =========================================================================
    // 6. PERFORMANCE REVIEW & TEAM KPI
    // =========================================================================

    public function performance(Request $request): Response
    {
        $companyId = (int) app('currentCompanyId');
        $branchId = $this->currentBranchId();
        $managerEmp = $this->managerService->resolveManagerEmployee($companyId, $request->user());

        $filters = [
            'cycle_id' => $request->string('cycle_id')->toString(),
            'search' => $request->string('search')->toString(),
        ];

        $data = $this->managerService->getPerformanceData($companyId, $branchId, $managerEmp, $filters);

        return Inertia::render('Manager/PerformanceReview', array_merge($data, [
            'filters' => $filters,
        ]));
    }

    public function storeTeamKpi(Request $request): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $branchId = $this->currentBranchId();
        $managerEmp = $this->managerService->resolveManagerEmployee($companyId, $request->user());

        $data = $request->validate([
            'kpi_cycle_id' => [
                'required',
                'integer',
                Rule::exists('kpi_cycles', 'id')->where('company_id', $companyId)->whereNull('deleted_at'),
            ],
            'employee_id' => [
                'required',
                'integer',
                Rule::exists('employees', 'id')->where('company_id', $companyId)->whereNull('deleted_at'),
            ],
            'title' => 'required|string|max:255',
            'description' => 'nullable|string|max:500',
            'weight_percentage' => 'required|numeric|min:1|max:100',
            'target_value' => 'required|numeric|min:0.01',
            'actual_value' => 'nullable|numeric|min:0',
        ]);

        $this->assertTeamMember($companyId, $branchId, $managerEmp, (int) $data['employee_id']);

        $usedWeight = (float) DB::table('employee_kpis')
            ->where('company_id', $companyId)
            ->where('kpi_cycle_id', $data['kpi_cycle_id'])
            ->where('employee_id', $data['employee_id'])
            ->sum('weight_percentage');

        if ($usedWeight + (float) $data['weight_percentage'] > 100) {
            $rem = max(0, 100 - $usedWeight);
            return back()->withErrors([
                'weight_percentage' => "Total bobot item KPI melebihi 100%. Sisa bobot tersedia: {$rem}%.",
            ]);
        }

        $actual = (float) ($data['actual_value'] ?? 0);
        $target = (float) $data['target_value'];
        $score = $target > 0 ? min(100, round(($actual / $target) * 100, 2)) : 0;

        DB::table('employee_kpis')->insert([
            'company_id' => $companyId,
            'kpi_cycle_id' => $data['kpi_cycle_id'],
            'employee_id' => $data['employee_id'],
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'weight_percentage' => $data['weight_percentage'],
            'target_value' => $target,
            'actual_value' => $actual,
            'score' => $score,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', "Item KPI '{$data['title']}' berhasil ditambahkan.");
    }

    public function updateTeamKpi(Request $request, int $id): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $branchId = $this->currentBranchId();
        $managerEmp = $this->managerService->resolveManagerEmployee($companyId, $request->user());

        $kpi = DB::table('employee_kpis')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->first();

        if (! $kpi) {
            abort(404);
        }

        $this->assertTeamMember($companyId, $branchId, $managerEmp, (int) $kpi->employee_id);

        $data = $request->validate([
            'title' => 'required|string|max:255',
            'weight_percentage' => 'required|numeric|min:1|max:100',
            'target_value' => 'required|numeric|min:0.01',
            'actual_value' => 'required|numeric|min:0',
        ]);

        $otherWeight = (float) DB::table('employee_kpis')
            ->where('company_id', $companyId)
            ->where('kpi_cycle_id', $kpi->kpi_cycle_id)
            ->where('employee_id', $kpi->employee_id)
            ->where('id', '!=', $id)
            ->sum('weight_percentage');

        if ($otherWeight + (float) $data['weight_percentage'] > 100) {
            $rem = max(0, 100 - $otherWeight);
            return back()->withErrors([
                'weight_percentage' => "Total bobot item KPI melebihi 100%. Maksimal untuk item ini: {$rem}%.",
            ]);
        }

        $target = (float) $data['target_value'];
        $actual = (float) $data['actual_value'];
        $score = $target > 0 ? min(100, round(($actual / $target) * 100, 2)) : 0;

        DB::table('employee_kpis')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->update([
                'title' => $data['title'],
                'weight_percentage' => $data['weight_percentage'],
                'target_value' => $target,
                'actual_value' => $actual,
                'score' => $score,
                'updated_at' => now(),
            ]);

        return back()->with('success', "Realisasi KPI '{$data['title']}' berhasil diperbarui (Skor: {$score}).");
    }

    public function destroyTeamKpi(Request $request, int $id): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $branchId = $this->currentBranchId();
        $managerEmp = $this->managerService->resolveManagerEmployee($companyId, $request->user());

        $kpi = DB::table('employee_kpis')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->first();

        if (! $kpi) {
            abort(404);
        }

        $this->assertTeamMember($companyId, $branchId, $managerEmp, (int) $kpi->employee_id);

        DB::table('employee_kpis')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->delete();

        return back()->with('success', 'Item KPI berhasil dihapus.');
    }

    public function savePerformanceReview(Request $request): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $branchId = $this->currentBranchId();
        $managerEmp = $this->managerService->resolveManagerEmployee($companyId, $request->user());

        $data = $request->validate([
            'kpi_cycle_id' => [
                'required',
                'integer',
                Rule::exists('kpi_cycles', 'id')->where('company_id', $companyId)->whereNull('deleted_at'),
            ],
            'employee_id' => [
                'required',
                'integer',
                Rule::exists('employees', 'id')->where('company_id', $companyId)->whereNull('deleted_at'),
            ],
            'manager_rating' => 'required|numeric|min:1|max:5',
            'feedback' => 'nullable|string|max:1500',
            'status' => 'required|in:pending,completed',
        ]);

        $this->assertTeamMember($companyId, $branchId, $managerEmp, (int) $data['employee_id']);

        $kpiItems = DB::table('employee_kpis')
            ->where('company_id', $companyId)
            ->where('kpi_cycle_id', $data['kpi_cycle_id'])
            ->where('employee_id', $data['employee_id'])
            ->get();

        $totalWeight = (float) $kpiItems->sum('weight_percentage');
        $weightedKpi = $totalWeight > 0
            ? (float) $kpiItems->sum(fn ($i) => (float) $i->score * (float) $i->weight_percentage) / $totalWeight
            : ((float) $data['manager_rating'] * 20.0);

        // Final score blends 70% objective weighted KPI score + 30% Manager qualitative rating (scaled 0-100)
        $ratingScaled = ((float) $data['manager_rating'] / 5.0) * 100.0;
        $finalScore = $totalWeight > 0
            ? round(($weightedKpi * 0.7) + ($ratingScaled * 0.3), 2)
            : round($ratingScaled, 2);

        $existing = DB::table('performance_reviews')
            ->where('company_id', $companyId)
            ->where('kpi_cycle_id', $data['kpi_cycle_id'])
            ->where('employee_id', $data['employee_id'])
            ->first();

        $payload = [
            'reviewer_id' => $managerEmp?->id,
            'manager_rating' => $data['manager_rating'],
            'final_score' => $finalScore,
            'feedback' => $data['feedback'] ?? null,
            'status' => $data['status'],
            'updated_at' => now(),
        ];

        if ($existing) {
            DB::table('performance_reviews')
                ->where('id', $existing->id)
                ->update($payload);
        } else {
            DB::table('performance_reviews')->insert(array_merge($payload, [
                'company_id' => $companyId,
                'kpi_cycle_id' => $data['kpi_cycle_id'],
                'employee_id' => $data['employee_id'],
                'created_at' => now(),
            ]));
        }

        return back()->with('success', "Evaluasi performa disimpan (Skor Akhir: {$finalScore}).");
    }
}
