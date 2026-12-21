<?php

namespace App\Http\Controllers\Api\Mobile;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class MobilePortalController extends Controller
{
    public function trainings(): JsonResponse
    {
        $employee = app('currentEmployee');

        $enrollments = DB::table('training_enrollments')
            ->join('trainings', 'trainings.id', '=', 'training_enrollments.training_id')
            ->where('training_enrollments.employee_id', $employee->id)
            ->select('trainings.title', 'trainings.start_date', 'trainings.end_date', 'training_enrollments.status', 'training_enrollments.certificate_url')
            ->get();

        $certifications = DB::table('employee_certifications')
            ->where('employee_id', $employee->id)
            ->get();

        return response()->json([
            'trainings' => $enrollments,
            'certifications' => $certifications,
        ]);
    }

    public function performance(): JsonResponse
    {
        $employee = app('currentEmployee');

        $kpis = DB::table('employee_kpis')
            ->where('employee_id', $employee->id)
            ->get();

        $reviews = DB::table('performance_reviews')
            ->where('employee_id', $employee->id)
            ->get();

        return response()->json([
            'kpis' => $kpis,
            'reviews' => $reviews,
        ]);
    }

    public function announcements(): JsonResponse
    {
        $employee = app('currentEmployee');

        $announcements = DB::table('announcements')
            ->where('company_id', $employee->company_id)
            ->whereNotNull('published_at')
            ->orderByDesc('is_pinned')
            ->orderByDesc('published_at')
            ->paginate(15);

        return response()->json($announcements);
    }

    public function documents(): JsonResponse
    {
        $employee = app('currentEmployee');

        $contracts = DB::table('employee_contracts')
            ->where('employee_id', $employee->id)
            ->get();

        $documents = DB::table('documents')
            ->where('company_id', $employee->company_id)
            ->where(function ($q) use ($employee) {
                $q->where('employee_id', $employee->id)->orWhere('is_company_wide', true);
            })
            ->get();

        return response()->json([
            'contracts' => $contracts,
            'documents' => $documents,
        ]);
    }

    public function notifications(): JsonResponse
    {
        $user = request()->user();

        return response()->json([
            'data' => $user->notifications()->limit(30)->get(),
        ]);
    }

    public function markNotificationRead(string $id): JsonResponse
    {
        request()->user()->notifications()->where('id', $id)->update(['read_at' => now()]);

        return response()->json(['message' => 'Notification marked as read.']);
    }
}
