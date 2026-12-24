<?php

namespace App\Http\Controllers\Api\Mobile;

use App\Http\Controllers\Controller;
use App\Models\Company;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class MobilePortalController extends Controller
{
    public function trainings(): JsonResponse
    {
        $companyId = (int) app('currentCompanyId');
        $employee = app()->bound('currentEmployee') ? app('currentEmployee') : null;

        $allTrainings = DB::table('trainings')
            ->where('company_id', $companyId)
            ->orderBy('start_date')
            ->get();

        $enrolledByTrainingId = $employee
            ? DB::table('training_enrollments')
                ->where('employee_id', $employee->id)
                ->get()
                ->keyBy('training_id')
            : collect();

        $items = $allTrainings->map(function ($tr) use ($enrolledByTrainingId) {
            $enr = $enrolledByTrainingId[$tr->id] ?? null;

            return [
                'id' => (int) $tr->id,
                'title' => $tr->title,
                'description' => $tr->description ?? '',
                'trainer_name' => $tr->provider ?? null,
                'location' => $tr->location ?? 'Online',
                'start_date' => $tr->start_date,
                'end_date' => $tr->end_date,
                'is_registered' => $enr !== null,
                'enrollment_status' => $enr->status ?? null,
                'certificate_url' => $enr->certificate_url ?? null,
            ];
        })->values();

        $certifications = $employee
            ? DB::table('employee_certifications')->where('employee_id', $employee->id)->get()
            : collect();

        return response()->json([
            'data' => $items,
            'certifications' => $certifications,
        ]);
    }

    public function enrollTraining(int $id): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json(['message' => 'Profil karyawan tidak ditemukan.'], 422);
        }

        $companyId = (int) app('currentCompanyId');
        $employee = app('currentEmployee');

        $training = DB::table('trainings')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->first();

        if (! $training) {
            return response()->json(['message' => 'Program training tidak ditemukan.'], 404);
        }

        $existing = DB::table('training_enrollments')
            ->where('training_id', $id)
            ->where('employee_id', $employee->id)
            ->first();

        if ($existing) {
            DB::table('training_enrollments')
                ->where('id', $existing->id)
                ->delete();

            return response()->json([
                'message' => 'Pendaftaran training dibatalkan.',
                'is_registered' => false,
            ]);
        }

        DB::table('training_enrollments')->insert([
            'training_id' => $id,
            'employee_id' => $employee->id,
            'status' => 'enrolled',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json([
            'message' => "Berhasil mendaftar program {$training->title}.",
            'is_registered' => true,
        ], 201);
    }

    public function performance(): JsonResponse
    {
        $companyId = (int) app('currentCompanyId');

        if (! app()->bound('currentEmployee')) {
            return response()->json([
                'cycles' => [],
                'selected_cycle' => null,
                'weighted_kpi_score' => 0,
                'overall_score' => 0,
                'grade' => '-',
                'kpis' => [],
                'review' => null,
                'reviews' => [],
            ]);
        }

        $employee = app('currentEmployee');
        $requestedCycleId = request()->integer('kpi_cycle_id');

        $cycles = DB::table('kpi_cycles')
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->orderByRaw("CASE WHEN status = 'active' THEN 0 WHEN status = 'closed' THEN 1 ELSE 2 END")
            ->orderByDesc('start_date')
            ->select('id', 'name', 'start_date', 'end_date', 'status')
            ->get()
            ->map(function ($c) {
                $c->id = (int) $c->id;

                return $c;
            })
            ->values();

        $selectedCycle = $requestedCycleId
            ? $cycles->firstWhere('id', $requestedCycleId)
            : $cycles->first();

        $selectedCycleId = $selectedCycle?->id;

        $kpisQuery = DB::table('employee_kpis')
            ->where('company_id', $companyId)
            ->where('employee_id', $employee->id);

        if ($selectedCycleId) {
            $kpisQuery->where('kpi_cycle_id', $selectedCycleId);
        }

        $kpis = $kpisQuery->orderBy('id')->get();

        $reviewsQuery = DB::table('performance_reviews')
            ->leftJoin('employees as reviewer', 'reviewer.id', '=', 'performance_reviews.reviewer_id')
            ->where('performance_reviews.company_id', $companyId)
            ->where('performance_reviews.employee_id', $employee->id);

        if ($selectedCycleId) {
            $reviewsQuery->where('performance_reviews.kpi_cycle_id', $selectedCycleId);
        }

        $reviews = $reviewsQuery
            ->orderByDesc('performance_reviews.id')
            ->select(
                'performance_reviews.*',
                'reviewer.full_name as reviewer_name'
            )
            ->get();

        $totalWeight = 0.0;
        $weightedScore = 0.0;
        $mappedKpis = $kpis->map(function ($k) use (&$totalWeight, &$weightedScore) {
            $target = (float) ($k->target_value ?: 100);
            $actual = (float) ($k->actual_value ?: 0);
            $pct = (float) $k->score > 0
                ? min(100.0, round((float) $k->score, 1))
                : ($target > 0 ? min(100.0, round(($actual / $target) * 100, 1)) : 0.0);
            $weight = (float) ($k->weight_percentage ?: 0);
            $totalWeight += $weight;
            $weightedScore += ($pct * $weight);

            return [
                'id' => (int) $k->id,
                'kpi_cycle_id' => (int) $k->kpi_cycle_id,
                'title' => $k->title,
                'description' => $k->description ?? '',
                'target_value' => $target,
                'actual_value' => $actual,
                'weight' => $weight,
                'weight_percentage' => $weight,
                'unit' => '%',
                'score_percentage' => $pct,
            ];
        })->values();

        $weightedKpiScore = $totalWeight > 0 ? round($weightedScore / $totalWeight, 1) : 0.0;
        $latestReview = $reviews->first();
        $overall = $latestReview && $latestReview->final_score !== null
            ? round((float) $latestReview->final_score, 1)
            : $weightedKpiScore;

        $grade = match (true) {
            $overall >= 85 => 'Excellent',
            $overall >= 70 => 'Good',
            $overall > 0 => 'Fair',
            default => 'No Review Yet',
        };

        $reviewPayload = $latestReview ? [
            'id' => (int) $latestReview->id,
            'kpi_cycle_id' => (int) $latestReview->kpi_cycle_id,
            'reviewer_name' => $latestReview->reviewer_name,
            'self_rating' => $latestReview->self_rating !== null ? round((float) $latestReview->self_rating, 1) : null,
            'manager_rating' => $latestReview->manager_rating !== null ? round((float) $latestReview->manager_rating, 1) : null,
            'final_score' => $latestReview->final_score !== null ? round((float) $latestReview->final_score, 1) : null,
            'feedback' => $latestReview->feedback ?? '',
            'status' => $latestReview->status ?? 'pending',
            'updated_at' => $latestReview->updated_at,
        ] : null;

        return response()->json([
            'cycles' => $cycles,
            'selected_cycle' => $selectedCycle,
            'weighted_kpi_score' => $weightedKpiScore,
            'overall_score' => $overall,
            'grade' => $grade,
            'kpis' => $mappedKpis,
            'review' => $reviewPayload,
            'reviews' => $reviews,
        ]);
    }

    public function submitSelfAssessment(\Illuminate\Http\Request $request): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json([
                'message' => 'Akun ini belum terhubung ke profil karyawan aktif.',
            ], 422);
        }

        $companyId = (int) app('currentCompanyId');
        $employee = app('currentEmployee');

        $data = $request->validate([
            'kpi_cycle_id' => [
                'required',
                'integer',
                \Illuminate\Validation\Rule::exists('kpi_cycles', 'id')
                    ->where('company_id', $companyId)
                    ->whereNull('deleted_at'),
            ],
            'self_rating' => 'required|numeric|min:1|max:5',
            'kpi_actuals' => 'nullable|array',
            'kpi_actuals.*.id' => 'required|integer',
            'kpi_actuals.*.actual_value' => 'required|numeric|min:0',
        ], [
            'self_rating.required' => 'Self rating wajib dipilih (skala 1–5).',
            'self_rating.min' => 'Self rating minimal 1.',
            'self_rating.max' => 'Self rating maksimal 5.',
        ]);

        $cycle = DB::table('kpi_cycles')
            ->where('id', (int) $data['kpi_cycle_id'])
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->first();

        if (! $cycle) {
            return response()->json(['message' => 'Periode KPI tidak ditemukan.'], 404);
        }

        if ($cycle->status === 'closed') {
            return response()->json([
                'message' => 'Periode KPI ini sudah ditutup dan tidak dapat diubah.',
            ], 422);
        }

        $existingReview = DB::table('performance_reviews')
            ->where('company_id', $companyId)
            ->where('kpi_cycle_id', $cycle->id)
            ->where('employee_id', $employee->id)
            ->first();

        if ($existingReview && $existingReview->status === 'completed') {
            return response()->json([
                'message' => 'Assessment periode ini sudah difinalisasi oleh Manager.',
            ], 422);
        }

        DB::transaction(function () use ($companyId, $employee, $cycle, $data, $existingReview) {
            if (! empty($data['kpi_actuals'])) {
                foreach ($data['kpi_actuals'] as $item) {
                    $kpiRow = DB::table('employee_kpis')
                        ->where('id', (int) $item['id'])
                        ->where('company_id', $companyId)
                        ->where('kpi_cycle_id', $cycle->id)
                        ->where('employee_id', $employee->id)
                        ->first();

                    if ($kpiRow) {
                        $target = (float) $kpiRow->target_value;
                        $actual = (float) $item['actual_value'];
                        $score = $target > 0 ? min(100.0, round(($actual / $target) * 100, 2)) : 0.0;

                        DB::table('employee_kpis')
                            ->where('id', $kpiRow->id)
                            ->update([
                                'actual_value' => $actual,
                                'score' => $score,
                                'updated_at' => now(),
                            ]);
                    }
                }
            }

            if ($existingReview) {
                DB::table('performance_reviews')
                    ->where('id', $existingReview->id)
                    ->update([
                        'self_rating' => (float) $data['self_rating'],
                        'status' => $existingReview->manager_rating !== null ? $existingReview->status : 'self_reviewed',
                        'updated_at' => now(),
                    ]);
            } else {
                DB::table('performance_reviews')->insert([
                    'company_id' => $companyId,
                    'kpi_cycle_id' => $cycle->id,
                    'employee_id' => $employee->id,
                    'self_rating' => (float) $data['self_rating'],
                    'status' => 'self_reviewed',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        });

        return response()->json([
            'message' => 'Self-assessment dan realisasi KPI berhasil disimpan.',
        ]);
    }

    public function announcements(): JsonResponse
    {
        $companyId = (int) app('currentCompanyId');

        $announcements = DB::table('announcements')
            ->where('company_id', $companyId)
            ->whereNotNull('published_at')
            ->orderByDesc('is_pinned')
            ->orderByDesc('published_at')
            ->limit(20)
            ->get();

        return response()->json(['data' => $announcements]);
    }

    public function documents(): JsonResponse
    {
        $companyId = (int) app('currentCompanyId');
        $employee = app()->bound('currentEmployee') ? app('currentEmployee') : null;

        $contracts = $employee
            ? DB::table('employee_contracts')->where('employee_id', $employee->id)->get()
            : collect();

        $documents = DB::table('documents')
            ->where('company_id', $companyId)
            ->when($employee, function ($q) use ($employee) {
                $q->where(function ($sub) use ($employee) {
                    $sub->where('employee_id', $employee->id)->orWhere('is_company_wide', true);
                });
            }, fn ($q) => $q->where('is_company_wide', true))
            ->get();

        return response()->json([
            'contracts' => $contracts,
            'documents' => $documents,
        ]);
    }

    /**
     * Susun feed notifikasi real-time dari aktivitas pengajuan cuti, reimbursement, slip gaji, pengumuman & training.
     */
    public function notifications(): JsonResponse
    {
        $companyId = (int) app('currentCompanyId');
        $user = request()->user();
        $employee = app()->bound('currentEmployee') ? app('currentEmployee') : null;

        $company = Company::withoutGlobalScopes()->find($companyId);
        $settings = is_array($company?->settings) ? $company->settings : [];
        $readMap = is_array($settings['mobile_read_notifications'][$user->id] ?? null)
            ? $settings['mobile_read_notifications'][$user->id]
            : [];

        $feed = collect();

        if ($employee) {
            $leaves = DB::table('leave_requests')
                ->join('leave_types', 'leave_types.id', '=', 'leave_requests.leave_type_id')
                ->where('leave_requests.employee_id', $employee->id)
                ->orderByDesc('leave_requests.updated_at')
                ->limit(8)
                ->select('leave_requests.*', 'leave_types.name as leave_name')
                ->get();

            foreach ($leaves as $lv) {
                $id = 'leave-' . $lv->id . '-' . $lv->status;
                $title = match ($lv->status) {
                    'approved_manager', 'approved_hr', 'approved' => 'Cuti Anda telah disetujui',
                    'rejected' => 'Pengajuan cuti ditolak',
                    default => 'Pengajuan cuti sedang diproses',
                };
                $feed->push([
                    'id' => $id,
                    'category' => 'Approval',
                    'status_type' => str_contains((string) $lv->status, 'approved') ? 'success' : ($lv->status === 'rejected' ? 'danger' : 'warning'),
                    'title' => $title,
                    'subtitle' => "{$lv->leave_name} ({$lv->start_date} s/d {$lv->end_date})",
                    'created_at' => $lv->updated_at ?? $lv->created_at,
                    'is_read' => ! empty($readMap[$id]),
                ]);
            }

            $claims = DB::table('reimbursements')
                ->where('employee_id', $employee->id)
                ->orderByDesc('updated_at')
                ->limit(8)
                ->get();

            foreach ($claims as $cl) {
                $id = 'claim-' . $cl->id . '-' . $cl->status;
                $title = match ($cl->status) {
                    'paid' => 'Klaim Reimbursement telah dicairkan',
                    'verified_finance', 'approved_manager' => 'Klaim Reimbursement disetujui',
                    'rejected' => 'Klaim Reimbursement ditolak',
                    default => 'Klaim Reimbursement diajukan',
                };
                $feed->push([
                    'id' => $id,
                    'category' => 'Approval',
                    'status_type' => in_array($cl->status, ['paid', 'verified_finance', 'approved_manager'], true) ? 'success' : ($cl->status === 'rejected' ? 'danger' : 'warning'),
                    'title' => $title,
                    'subtitle' => "{$cl->title} • Rp " . number_format((float) $cl->total_amount, 0, ',', '.'),
                    'created_at' => $cl->updated_at ?? $cl->created_at,
                    'is_read' => ! empty($readMap[$id]),
                ]);
            }

            $slips = DB::table('payslips')
                ->join('payroll_runs', 'payroll_runs.id', '=', 'payslips.payroll_run_id')
                ->where('payslips.employee_id', $employee->id)
                ->whereIn('payroll_runs.status', ['verified', 'paid'])
                ->orderByDesc('payroll_runs.period_year')
                ->orderByDesc('payroll_runs.period_month')
                ->limit(4)
                ->select('payslips.id', 'payslips.payment_status', 'payslips.updated_at', 'payroll_runs.period_month', 'payroll_runs.period_year')
                ->get();

            foreach ($slips as $sl) {
                $id = 'payslip-' . $sl->id . '-' . $sl->payment_status;
                $feed->push([
                    'id' => $id,
                    'category' => 'Info',
                    'status_type' => 'info',
                    'title' => 'Slip Gaji Tersedia',
                    'subtitle' => "Slip gaji periode {$sl->period_month}/{$sl->period_year} telah terbit.",
                    'created_at' => $sl->updated_at,
                    'is_read' => ! empty($readMap[$id]),
                ]);
            }
        }

        $announcements = DB::table('announcements')
            ->where('company_id', $companyId)
            ->whereNotNull('published_at')
            ->orderByDesc('published_at')
            ->limit(5)
            ->get();

        foreach ($announcements as $ann) {
            $id = 'ann-' . $ann->id;
            $feed->push([
                'id' => $id,
                'category' => 'Info',
                'status_type' => 'info',
                'title' => $ann->title,
                'subtitle' => substr(strip_tags((string) $ann->content), 0, 120),
                'created_at' => $ann->published_at,
                'is_read' => ! empty($readMap[$id]),
            ]);
        }

        $trainings = DB::table('trainings')
            ->where('company_id', $companyId)
            ->orderByDesc('created_at')
            ->limit(4)
            ->get();

        foreach ($trainings as $tr) {
            $id = 'training-' . $tr->id;
            $feed->push([
                'id' => $id,
                'category' => 'Event',
                'status_type' => 'event',
                'title' => 'Program Training Perusahaan',
                'subtitle' => "{$tr->title} ({$tr->start_date})",
                'created_at' => $tr->created_at,
                'is_read' => ! empty($readMap[$id]),
            ]);
        }

        $sorted = $feed
            ->sortByDesc(fn ($item) => $item['created_at'] ? Carbon::parse($item['created_at'])->timestamp : 0)
            ->values()
            ->map(function (array $item) {
                $item['time_ago'] = $item['created_at']
                    ? Carbon::parse($item['created_at'])->diffForHumans(short: true)
                    : '';

                return $item;
            });

        return response()->json(['data' => $sorted]);
    }

    public function markNotificationRead(string $id): JsonResponse
    {
        $companyId = (int) app('currentCompanyId');
        $user = request()->user();
        $company = Company::withoutGlobalScopes()->find($companyId);

        if ($company) {
            $settings = is_array($company->settings) ? $company->settings : [];
            $settings['mobile_read_notifications'][$user->id][$id] = true;
            $company->update(['settings' => $settings]);
        }

        return response()->json(['message' => 'Notifikasi ditandai sudah dibaca.']);
    }

    public function markAllNotificationsRead(): JsonResponse
    {
        $companyId = (int) app('currentCompanyId');
        $user = request()->user();
        $company = Company::withoutGlobalScopes()->find($companyId);

        if ($company) {
            $list = (array) ($this->notifications()->getData(true)['data'] ?? []);
            $settings = is_array($company->settings) ? $company->settings : [];
            foreach ($list as $item) {
                if (! empty($item['id'])) {
                    $settings['mobile_read_notifications'][$user->id][$item['id']] = true;
                }
            }
            $company->update(['settings' => $settings]);
        }

        return response()->json(['message' => 'Seluruh notifikasi ditandai sudah dibaca.']);
    }
}
