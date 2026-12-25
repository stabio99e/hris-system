<?php

namespace App\Http\Controllers\Api\Mobile;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Services\DocumentService;
use App\Services\TrainingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\URL;
use Symfony\Component\HttpFoundation\Response;

class MobilePortalController extends Controller
{
    public function __construct(
        private DocumentService $documentService,
        private TrainingService $trainingService,
    ) {}

    public function trainings(): JsonResponse
    {
        $companyId = (int) app('currentCompanyId');
        $employee = app()->bound('currentEmployee') ? app('currentEmployee') : null;

        $items = $this->trainingService->listForMobile($companyId, $employee);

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

        $this->trainingService->ensureSchema();

        $training = DB::table('trainings')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->first();

        if (! $training) {
            return response()->json(['message' => 'Program training tidak ditemukan.'], 404);
        }

        $existing = DB::table('training_enrollments')
            ->where('training_id', $id)
            ->where('employee_id', $employee->id)
            ->first();

        if ($existing) {
            if (in_array($existing->attendance_status ?? 'none', ['approved', 'checked_in'], true)) {
                return response()->json([
                    'message' => 'Kehadiran Anda sudah tercatat, pendaftaran tidak dapat dibatalkan.',
                    'is_registered' => true,
                ], 422);
            }

            DB::table('training_enrollments')
                ->where('id', $existing->id)
                ->delete();

            return response()->json([
                'message' => 'Pendaftaran training dibatalkan.',
                'is_registered' => false,
            ]);
        }

        if ($training->max_participants !== null) {
            $count = DB::table('training_enrollments')->where('training_id', $id)->count();
            if ($count >= (int) $training->max_participants) {
                return response()->json(['message' => 'Kuota peserta training sudah penuh.'], 422);
            }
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

    public function checkInTraining(Request $request, int $id): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json(['message' => 'Profil karyawan tidak ditemukan.'], 422);
        }

        $data = $request->validate([
            'lat' => 'nullable|numeric|between:-90,90',
            'lng' => 'nullable|numeric|between:-180,180',
            'photo_url' => 'nullable|string|max:500',
            'note' => 'nullable|string|max:1000',
        ]);

        $res = $this->trainingService->checkInFromMobile(
            (int) app('currentCompanyId'),
            app('currentEmployee'),
            $id,
            $data,
        );

        return response()->json($res, 200);
    }

    public function submitTrainingLateClaim(Request $request, int $id): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json(['message' => 'Profil karyawan tidak ditemukan.'], 422);
        }

        $data = $request->validate([
            'claim_date' => 'required|date',
            'photo_url' => 'nullable|string|max:500',
            'note' => 'nullable|string|max:1000',
        ]);

        $res = $this->trainingService->submitLateClaimFromMobile(
            (int) app('currentCompanyId'),
            app('currentEmployee'),
            $id,
            $data,
        );

        return response()->json($res, 201);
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
        $this->documentService->ensureSchema();
        $companyId = (int) app('currentCompanyId');
        $employee = app()->bound('currentEmployee') ? app('currentEmployee') : null;

        $contracts = $employee
            ? DB::table('employee_contracts')->where('employee_id', $employee->id)->get()
            : collect();

        $documents = DB::table('documents')
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->when($employee, function ($q) use ($employee) {
                $q->where(function ($sub) use ($employee) {
                    $sub->where('employee_id', $employee->id)->orWhere('is_company_wide', true);
                });
            }, fn ($q) => $q->where('is_company_wide', true))
            ->orderByDesc('created_at')
            ->get()
            ->map(function ($d) {
                $d->id = (int) $d->id;
                $d->file_size = (int) ($d->file_size ?? 0);
                $d->is_company_wide = (bool) $d->is_company_wide;

                return $d;
            })
            ->values();

        $categories = $this->documentService->listCategories($companyId, true, true);

        $requests = $employee
            ? DB::table('document_requests')
                ->leftJoin('document_categories', 'document_categories.id', '=', 'document_requests.category_id')
                ->leftJoin('documents', 'documents.id', '=', 'document_requests.document_id')
                ->where('document_requests.company_id', $companyId)
                ->where('document_requests.employee_id', $employee->id)
                ->orderByDesc('document_requests.created_at')
                ->limit(30)
                ->select(
                    'document_requests.*',
                    'document_categories.name as category_name',
                    'document_categories.code as category_code',
                    'documents.title as issued_document_title',
                    'documents.file_url as issued_document_url'
                )
                ->get()
            : collect();

        return response()->json([
            'contracts' => $contracts,
            'documents' => $documents,
            'categories' => $categories,
            'requests' => $requests,
        ]);
    }

    public function storeDocumentRequest(Request $request): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json([
                'message' => 'Akun ini belum terhubung ke profil karyawan aktif untuk mengajukan surat.',
            ], 422);
        }

        $data = $request->validate([
            'category_id' => 'required|integer',
            'title' => 'nullable|string|max:255',
            'purpose' => 'nullable|string|max:1000',
        ], [
            'category_id.required' => 'Pilih jenis surat yang ingin diajukan.',
        ]);

        $created = $this->documentService->createEmployeeRequest(
            app('currentEmployee'),
            (int) $data['category_id'],
            (string) ($data['purpose'] ?? ''),
            $data['title'] ?? null
        );

        return response()->json([
            'message' => "Pengajuan surat ({$created->request_number}) berhasil dikirim ke HR.",
            'data' => $created,
        ], 201);
    }

    public function documentDownloadUrl(Request $request, int $id): JsonResponse
    {
        $this->documentService->ensureSchema();
        $companyId = (int) app('currentCompanyId');
        $employee = app()->bound('currentEmployee') ? app('currentEmployee') : null;

        $doc = DB::table('documents')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->where(function ($q) use ($employee) {
                $q->where('is_company_wide', true);
                if ($employee) {
                    $q->orWhere('employee_id', $employee->id);
                }
            })
            ->first();

        if (! $doc) {
            return response()->json(['message' => 'Dokumen tidak ditemukan atau Anda tidak memiliki akses.'], 404);
        }

        $resolved = $this->documentService->resolveDownloadFile($doc);
        if (! $resolved) {
            return response()->json(['message' => 'File dokumen tidak tersedia di server.'], 404);
        }

        if (isset($resolved['external_url'])) {
            return response()->json([
                'url' => $resolved['external_url'],
                'file_name' => $doc->title,
            ]);
        }

        $expiresAt = now()->addMinutes(15);
        $url = URL::temporarySignedRoute(
            'mobile.documents.download',
            $expiresAt,
            [
                'id' => $doc->id,
                'uid' => $request->user()->id,
                'cid' => $companyId,
            ]
        );

        return response()->json([
            'url' => $url,
            'file_name' => $resolved['filename'],
            'expires_at' => $expiresAt->toIso8601String(),
        ]);
    }

    public function downloadDocument(Request $request, int $id): Response
    {
        $this->documentService->ensureSchema();

        if (! $request->hasValidSignature()) {
            return response()->json([
                'message' => 'Tautan unduh dokumen tidak valid atau sudah kedaluwarsa.',
            ], 403);
        }

        $uid = $request->integer('uid');
        $cid = $request->integer('cid');

        $doc = DB::table('documents')
            ->where('id', $id)
            ->where('company_id', $cid)
            ->whereNull('deleted_at')
            ->first();

        if (! $doc) {
            return response()->json(['message' => 'Dokumen tidak ditemukan.'], 404);
        }

        if (! $doc->is_company_wide) {
            $ownsDoc = DB::table('employees')
                ->where('id', $doc->employee_id)
                ->where('user_id', $uid)
                ->exists();
            if (! $ownsDoc) {
                return response()->json(['message' => 'Akses ditolak.'], 403);
            }
        }

        $resolved = $this->documentService->resolveDownloadFile($doc);
        if (! $resolved || ! isset($resolved['path'])) {
            return response()->json(['message' => 'File tidak ditemukan di server.'], 404);
        }

        return response()->file($resolved['path'], [
            'Content-Type' => mime_content_type($resolved['path']) ?: 'application/octet-stream',
            'Content-Disposition' => 'attachment; filename="' . $resolved['filename'] . '"',
            'Access-Control-Allow-Origin' => '*',
            'Cache-Control' => 'private, no-store, max-age=0',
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

            $leaveIds = $leaves->pluck('id')->all();
            $rejectionNotes = empty($leaveIds)
                ? collect()
                : DB::table('leave_approvals')
                    ->whereIn('leave_request_id', $leaveIds)
                    ->where('status', 'rejected')
                    ->whereNotNull('notes')
                    ->orderByDesc('id')
                    ->get()
                    ->groupBy('leave_request_id')
                    ->map(fn ($rows) => trim((string) ($rows->first()->notes ?? '')));

            foreach ($leaves as $lv) {
                $id = 'leave-' . $lv->id . '-' . $lv->status;
                $title = match ($lv->status) {
                    'approved_manager', 'approved_hr', 'approved' => 'Cuti Anda telah disetujui',
                    'rejected' => 'Pengajuan cuti ditolak',
                    default => 'Pengajuan cuti sedang diproses',
                };
                $subtitle = "{$lv->leave_name} ({$lv->start_date} s/d {$lv->end_date})";
                if ($lv->status === 'rejected' && ! empty($rejectionNotes[$lv->id])) {
                    $subtitle .= " • Alasan: {$rejectionNotes[$lv->id]}";
                }
                $feed->push([
                    'id' => $id,
                    'category' => 'Approval',
                    'status_type' => str_contains((string) $lv->status, 'approved') ? 'success' : ($lv->status === 'rejected' ? 'danger' : 'warning'),
                    'title' => $title,
                    'subtitle' => $subtitle,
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

            $this->documentService->ensureSchema();
            $docReqs = DB::table('document_requests')
                ->where('company_id', $companyId)
                ->where('employee_id', $employee->id)
                ->orderByDesc('updated_at')
                ->limit(6)
                ->get();

            foreach ($docReqs as $dr) {
                $id = 'docreq-' . $dr->id . '-' . $dr->status;
                $title = match ($dr->status) {
                    'completed' => 'Surat Anda telah terbit',
                    'processing' => 'Pengajuan surat sedang diproses HR',
                    'rejected' => 'Pengajuan surat ditolak',
                    default => 'Pengajuan surat terkirim',
                };
                $subtitle = "{$dr->request_number} • {$dr->title}";
                if ($dr->status === 'rejected' && ! empty($dr->hr_notes)) {
                    $subtitle .= " • Alasan: {$dr->hr_notes}";
                }
                $feed->push([
                    'id' => $id,
                    'category' => 'Approval',
                    'status_type' => $dr->status === 'completed' ? 'success' : ($dr->status === 'rejected' ? 'danger' : 'warning'),
                    'title' => $title,
                    'subtitle' => $subtitle,
                    'created_at' => $dr->updated_at ?? $dr->created_at,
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

    public function notificationDetail(string $id): JsonResponse
    {
        $companyId = (int) app('currentCompanyId');
        $employee = app()->bound('currentEmployee') ? app('currentEmployee') : null;
        $fmtTs = fn ($ts) => $ts ? Carbon::parse($ts)->timezone('Asia/Jakarta')->format('d M Y, H:i') . ' WIB' : '-';

        if (str_starts_with($id, 'claim-')) {
            if (! $employee) {
                return response()->json(['message' => 'Data klaim tidak ditemukan.'], 404);
            }
            $parts = explode('-', $id);
            $claimId = (int) ($parts[1] ?? 0);

            $claim = DB::table('reimbursements')
                ->leftJoin('reimbursement_categories', 'reimbursement_categories.id', '=', 'reimbursements.category_id')
                ->leftJoin('employees as mgr', 'mgr.id', '=', 'reimbursements.manager_approved_by')
                ->leftJoin('users as fin', 'fin.id', '=', 'reimbursements.finance_verified_by')
                ->where('reimbursements.id', $claimId)
                ->where('reimbursements.company_id', $companyId)
                ->where('reimbursements.employee_id', $employee->id)
                ->select(
                    'reimbursements.*',
                    'reimbursement_categories.name as category_name',
                    'mgr.full_name as manager_name',
                    'fin.name as finance_name'
                )
                ->first();

            if (! $claim) {
                return response()->json(['message' => 'Detail klaim reimbursement tidak ditemukan.'], 404);
            }

            $items = DB::table('reimbursement_items')
                ->where('reimbursement_id', $claim->id)
                ->orderBy('id')
                ->get()
                ->map(fn ($it) => [
                    'description' => (string) $it->description,
                    'amount' => (float) $it->amount,
                    'expense_date' => (string) $it->expense_date,
                    'receipt_url' => $it->receipt_url,
                ])
                ->values();

            $statusLabel = match ($claim->status) {
                'paid' => 'Sudah Dicairkan',
                'verified_finance' => 'Terverifikasi Finance',
                'approved_manager' => 'Disetujui Manager',
                'rejected' => 'Ditolak',
                default => 'Menunggu Verifikasi',
            };
            $statusType = match ($claim->status) {
                'paid', 'verified_finance', 'approved_manager' => 'success',
                'rejected' => 'danger',
                default => 'warning',
            };

            $logs = [
                [
                    'title' => 'Klaim diajukan',
                    'actor' => $employee->full_name,
                    'note' => "Pengajuan {$claim->title} sebesar Rp " . number_format((float) $claim->total_amount, 0, ',', '.'),
                    'status_type' => 'info',
                    'timestamp' => $fmtTs($claim->created_at),
                ],
            ];

            if ($claim->manager_approved_by) {
                $mgrRejected = $claim->status === 'rejected' && ! $claim->finance_verified_by;
                $logs[] = [
                    'title' => $mgrRejected ? 'Ditolak oleh Manager' : 'Disetujui oleh Manager',
                    'actor' => $claim->manager_name ?: 'Manager',
                    'note' => $mgrRejected
                        ? 'Pengajuan klaim tidak disetujui pada tahap Manager.'
                        : 'Klaim diteruskan ke tim Finance untuk verifikasi.',
                    'status_type' => $mgrRejected ? 'danger' : 'success',
                    'timestamp' => $fmtTs($claim->updated_at),
                ];
            }

            if ($claim->finance_verified_by) {
                $finRejected = $claim->status === 'rejected';
                $logs[] = [
                    'title' => $finRejected ? 'Ditolak oleh Finance' : 'Diverifikasi oleh Finance',
                    'actor' => $claim->finance_name ?: 'Finance',
                    'note' => $finRejected
                        ? 'Bukti atau nominal klaim belum sesuai ketentuan perusahaan.'
                        : 'Bukti transaksi dan plafon telah diverifikasi Finance.',
                    'status_type' => $finRejected ? 'danger' : 'success',
                    'timestamp' => $fmtTs($claim->updated_at),
                ];
            } elseif ($claim->status === 'rejected' && ! $claim->manager_approved_by) {
                $logs[] = [
                    'title' => 'Klaim ditolak',
                    'actor' => 'Approver',
                    'note' => 'Pengajuan klaim ditolak.',
                    'status_type' => 'danger',
                    'timestamp' => $fmtTs($claim->updated_at),
                ];
            }

            if ($claim->paid_at || $claim->status === 'paid') {
                $logs[] = [
                    'title' => 'Dana dicairkan (Paid)',
                    'actor' => $claim->finance_name ?: 'Finance',
                    'note' => 'Pembayaran klaim sebesar Rp ' . number_format((float) $claim->total_amount, 0, ',', '.') . ' telah selesai.',
                    'status_type' => 'success',
                    'timestamp' => $fmtTs($claim->paid_at ?? $claim->updated_at),
                ];
            }

            return response()->json([
                'id' => $id,
                'category' => 'Approval',
                'status_type' => $statusType,
                'status_label' => $statusLabel,
                'title' => match ($claim->status) {
                    'paid' => 'Klaim Reimbursement telah dicairkan',
                    'verified_finance', 'approved_manager' => 'Klaim Reimbursement disetujui',
                    'rejected' => 'Klaim Reimbursement ditolak',
                    default => 'Klaim Reimbursement diajukan',
                },
                'subtitle' => "{$claim->title} • Rp " . number_format((float) $claim->total_amount, 0, ',', '.'),
                'details' => [
                    ['label' => 'No. Klaim', 'value' => (string) $claim->claim_number],
                    ['label' => 'Kategori', 'value' => (string) ($claim->category_name ?? '-')],
                    ['label' => 'Tanggal Klaim', 'value' => (string) $claim->claim_date],
                    ['label' => 'Total Nominal', 'value' => 'Rp ' . number_format((float) $claim->total_amount, 0, ',', '.')],
                    ['label' => 'Status', 'value' => $statusLabel],
                ],
                'items' => $items,
                'logs' => $logs,
            ]);
        }

        if (str_starts_with($id, 'leave-')) {
            if (! $employee) {
                return response()->json(['message' => 'Data cuti tidak ditemukan.'], 404);
            }
            $parts = explode('-', $id);
            $leaveId = (int) ($parts[1] ?? 0);

            $leave = DB::table('leave_requests')
                ->join('leave_types', 'leave_types.id', '=', 'leave_requests.leave_type_id')
                ->where('leave_requests.id', $leaveId)
                ->where('leave_requests.company_id', $companyId)
                ->where('leave_requests.employee_id', $employee->id)
                ->select('leave_requests.*', 'leave_types.name as leave_name', 'leave_types.code as leave_code')
                ->first();

            if (! $leave) {
                return response()->json(['message' => 'Detail pengajuan cuti tidak ditemukan.'], 404);
            }

            $approvals = DB::table('leave_approvals')
                ->leftJoin('employees as approver', 'approver.id', '=', 'leave_approvals.approver_id')
                ->where('leave_approvals.leave_request_id', $leave->id)
                ->orderBy('leave_approvals.id')
                ->select('leave_approvals.*', 'approver.full_name as approver_name')
                ->get();

            $statusLabel = match ($leave->status) {
                'approved_hr', 'approved' => 'Disetujui',
                'approved_manager' => 'Disetujui Manager',
                'rejected' => 'Ditolak',
                'cancelled' => 'Dibatalkan',
                default => 'Menunggu Persetujuan',
            };
            $statusType = str_contains((string) $leave->status, 'approved')
                ? 'success'
                : ($leave->status === 'rejected' ? 'danger' : 'warning');

            $logs = [
                [
                    'title' => 'Pengajuan cuti dikirim',
                    'actor' => $employee->full_name,
                    'note' => "{$leave->leave_name} ({$leave->start_date} s/d {$leave->end_date})",
                    'status_type' => 'info',
                    'timestamp' => $fmtTs($leave->created_at),
                ],
            ];

            foreach ($approvals as $ap) {
                $isAp = $ap->status === 'approved';
                $levelLabel = (int) $ap->level === 2 ? 'HR' : 'Manager';
                $logs[] = [
                    'title' => $isAp ? "Disetujui oleh {$levelLabel}" : "Ditolak oleh {$levelLabel}",
                    'actor' => $ap->approver_name ?: $levelLabel,
                    'note' => trim((string) ($ap->notes ?? '')) ?: ($isAp ? 'Pengajuan telah disetujui.' : 'Pengajuan ditolak.'),
                    'status_type' => $isAp ? 'success' : 'danger',
                    'timestamp' => $fmtTs($ap->acted_at ?? $ap->updated_at),
                ];
            }

            if ($approvals->isEmpty() && $leave->status !== 'pending') {
                $logs[] = [
                    'title' => "Status diperbarui: {$statusLabel}",
                    'actor' => 'Sistem',
                    'note' => $leave->status === 'rejected' ? 'Pengajuan cuti ditolak.' : 'Pengajuan cuti disetujui.',
                    'status_type' => $statusType,
                    'timestamp' => $fmtTs($leave->updated_at),
                ];
            }

            $totalDays = rtrim(rtrim(number_format((float) $leave->total_days, 2, '.', ''), '0'), '.');

            return response()->json([
                'id' => $id,
                'category' => 'Approval',
                'status_type' => $statusType,
                'status_label' => $statusLabel,
                'title' => match ($leave->status) {
                    'approved_manager', 'approved_hr', 'approved' => 'Cuti Anda telah disetujui',
                    'rejected' => 'Pengajuan cuti ditolak',
                    default => 'Pengajuan cuti sedang diproses',
                },
                'subtitle' => "{$leave->leave_name} ({$leave->start_date} s/d {$leave->end_date})",
                'details' => [
                    ['label' => 'Jenis Cuti', 'value' => "{$leave->leave_name} ({$leave->leave_code})"],
                    ['label' => 'Periode', 'value' => "{$leave->start_date} s/d {$leave->end_date}"],
                    ['label' => 'Durasi', 'value' => "{$totalDays} hari"],
                    ['label' => 'Alasan', 'value' => (string) ($leave->reason ?: '-')],
                    ['label' => 'Status', 'value' => $statusLabel],
                ],
                'items' => $leave->attachment_url ? [[
                    'description' => 'Lampiran Dokumen Cuti',
                    'amount' => null,
                    'expense_date' => null,
                    'receipt_url' => $leave->attachment_url,
                ]] : [],
                'logs' => $logs,
            ]);
        }

        if (str_starts_with($id, 'payslip-')) {
            if (! $employee) {
                return response()->json(['message' => 'Data slip gaji tidak ditemukan.'], 404);
            }
            $parts = explode('-', $id);
            $slipId = (int) ($parts[1] ?? 0);

            $sl = DB::table('payslips')
                ->join('payroll_runs', 'payroll_runs.id', '=', 'payslips.payroll_run_id')
                ->where('payslips.id', $slipId)
                ->where('payslips.company_id', $companyId)
                ->where('payslips.employee_id', $employee->id)
                ->select(
                    'payslips.*',
                    'payroll_runs.period_month',
                    'payroll_runs.period_year',
                    'payroll_runs.status as run_status'
                )
                ->first();

            if (! $sl) {
                return response()->json(['message' => 'Detail slip gaji tidak ditemukan.'], 404);
            }

            $effectiveStatus = $sl->run_status === 'paid' ? 'paid' : (string) $sl->payment_status;

            return response()->json([
                'id' => $id,
                'category' => 'Info',
                'status_type' => $effectiveStatus === 'paid' ? 'success' : 'info',
                'status_label' => ucfirst($effectiveStatus),
                'title' => 'Slip Gaji Tersedia',
                'subtitle' => "Periode {$sl->period_month}/{$sl->period_year}",
                'details' => [
                    ['label' => 'Periode', 'value' => "{$sl->period_month}/{$sl->period_year}"],
                    ['label' => 'Gaji Pokok', 'value' => 'Rp ' . number_format((float) $sl->basic_salary, 0, ',', '.')],
                    ['label' => 'Total Potongan', 'value' => 'Rp ' . number_format((float) $sl->total_deductions, 0, ',', '.')],
                    ['label' => 'Take Home Pay', 'value' => 'Rp ' . number_format((float) $sl->net_salary, 0, ',', '.')],
                ],
                'items' => [],
                'logs' => [
                    [
                        'title' => 'Slip gaji diterbitkan',
                        'actor' => 'HR & Finance',
                        'note' => "Status batch payroll: {$sl->run_status}.",
                        'status_type' => 'info',
                        'timestamp' => $fmtTs($sl->updated_at ?? $sl->created_at),
                    ],
                ],
            ]);
        }

        if (str_starts_with($id, 'docreq-')) {
            $this->documentService->ensureSchema();
            if (! $employee) {
                return response()->json(['message' => 'Data pengajuan surat tidak ditemukan.'], 404);
            }
            $parts = explode('-', $id);
            $reqId = (int) ($parts[1] ?? 0);

            $dr = DB::table('document_requests')
                ->leftJoin('document_categories', 'document_categories.id', '=', 'document_requests.category_id')
                ->leftJoin('users as proc', 'proc.id', '=', 'document_requests.processed_by')
                ->where('document_requests.id', $reqId)
                ->where('document_requests.company_id', $companyId)
                ->where('document_requests.employee_id', $employee->id)
                ->select(
                    'document_requests.*',
                    'document_categories.name as category_name',
                    'proc.name as processor_name'
                )
                ->first();

            if (! $dr) {
                return response()->json(['message' => 'Detail pengajuan surat tidak ditemukan.'], 404);
            }

            $statusLabel = match ($dr->status) {
                'completed' => 'Selesai / Terbit',
                'processing' => 'Diproses HR',
                'rejected' => 'Ditolak',
                default => 'Menunggu',
            };
            $statusType = $dr->status === 'completed' ? 'success' : ($dr->status === 'rejected' ? 'danger' : 'warning');

            $logs = [
                [
                    'title' => 'Pengajuan surat dikirim',
                    'actor' => $employee->full_name,
                    'note' => $dr->purpose ?: $dr->title,
                    'status_type' => 'info',
                    'timestamp' => $fmtTs($dr->created_at),
                ],
            ];
            if ($dr->status !== 'pending') {
                $logs[] = [
                    'title' => match ($dr->status) {
                        'completed' => 'Surat diterbitkan oleh HR',
                        'processing' => 'Sedang diproses oleh HR',
                        'rejected' => 'Pengajuan ditolak oleh HR',
                        default => 'Status diperbarui',
                    },
                    'actor' => $dr->processor_name ?: 'Admin HR',
                    'note' => trim((string) ($dr->hr_notes ?? '')) ?: $statusLabel,
                    'status_type' => $statusType,
                    'timestamp' => $fmtTs($dr->processed_at ?? $dr->updated_at),
                ];
            }

            return response()->json([
                'id' => $id,
                'category' => 'Approval',
                'status_type' => $statusType,
                'status_label' => $statusLabel,
                'title' => (string) $dr->title,
                'subtitle' => "{$dr->request_number} • {$statusLabel}",
                'details' => [
                    ['label' => 'No. Pengajuan', 'value' => (string) $dr->request_number],
                    ['label' => 'Kategori', 'value' => (string) ($dr->category_name ?? '-')],
                    ['label' => 'Keperluan', 'value' => (string) ($dr->purpose ?: '-')],
                    ['label' => 'Catatan HR', 'value' => (string) ($dr->hr_notes ?: '-')],
                    ['label' => 'Status', 'value' => $statusLabel],
                ],
                'items' => [],
                'logs' => $logs,
            ]);
        }

        if (str_starts_with($id, 'ann-')) {
            $annId = (int) substr($id, 4);
            $ann = DB::table('announcements')
                ->where('id', $annId)
                ->where('company_id', $companyId)
                ->first();

            if (! $ann) {
                return response()->json(['message' => 'Pengumuman tidak ditemukan.'], 404);
            }

            return response()->json([
                'id' => $id,
                'category' => 'Info',
                'status_type' => 'info',
                'status_label' => 'Pengumuman',
                'title' => (string) $ann->title,
                'subtitle' => 'Diterbitkan ' . $fmtTs($ann->published_at),
                'details' => [
                    ['label' => 'Judul', 'value' => (string) $ann->title],
                    ['label' => 'Isi Pengumuman', 'value' => strip_tags((string) $ann->content)],
                    ['label' => 'Tanggal Terbit', 'value' => $fmtTs($ann->published_at)],
                ],
                'items' => [],
                'logs' => [
                    [
                        'title' => 'Pengumuman dipublikasikan',
                        'actor' => 'Admin HR',
                        'note' => (string) $ann->title,
                        'status_type' => 'info',
                        'timestamp' => $fmtTs($ann->published_at ?? $ann->created_at),
                    ],
                ],
            ]);
        }

        if (str_starts_with($id, 'training-')) {
            $trId = (int) substr($id, 9);
            $tr = DB::table('trainings')
                ->where('id', $trId)
                ->where('company_id', $companyId)
                ->first();

            if (! $tr) {
                return response()->json(['message' => 'Program training tidak ditemukan.'], 404);
            }

            return response()->json([
                'id' => $id,
                'category' => 'Event',
                'status_type' => 'event',
                'status_label' => 'Event',
                'title' => (string) $tr->title,
                'subtitle' => "{$tr->start_date} s/d {$tr->end_date}",
                'details' => [
                    ['label' => 'Program', 'value' => (string) $tr->title],
                    ['label' => 'Tanggal', 'value' => "{$tr->start_date} s/d {$tr->end_date}"],
                    ['label' => 'Lokasi', 'value' => (string) ($tr->location ?? 'Online')],
                    ['label' => 'Penyelenggara', 'value' => (string) ($tr->provider ?? '-')],
                    ['label' => 'Deskripsi', 'value' => (string) ($tr->description ?? '-')],
                ],
                'items' => [],
                'logs' => [
                    [
                        'title' => 'Jadwal training dibuat',
                        'actor' => 'Admin HR',
                        'note' => (string) $tr->title,
                        'status_type' => 'info',
                        'timestamp' => $fmtTs($tr->created_at),
                    ],
                ],
            ]);
        }

        return response()->json(['message' => 'Detail notifikasi tidak ditemukan.'], 404);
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
