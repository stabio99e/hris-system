<?php

namespace App\Http\Controllers\Api\Mobile;

use App\Http\Controllers\Controller;
use App\Models\Reimbursement;
use App\Services\ReimbursementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\Response;

class ReimbursementController extends Controller
{
    public function __construct(private ReimbursementService $reimbursementService) {}

    public function index(): JsonResponse
    {
        $companyId = (int) app('currentCompanyId');
        $employee = app()->bound('currentEmployee') ? app('currentEmployee') : null;

        $categories = DB::table('reimbursement_categories')
            ->where('company_id', $companyId)
            ->orderBy('id')
            ->select('id', 'name', 'max_limit_per_claim', 'requires_receipt')
            ->get();

        $claims = $employee
            ? Reimbursement::where('employee_id', $employee->id)->orderByDesc('created_at')->limit(20)->get()
            : collect();

        return response()->json([
            'data' => $claims,
            'categories' => $categories,
        ]);
    }

    public function uploadAttachment(Request $request): JsonResponse
    {
        $companyId = (int) app('currentCompanyId');
        $folder = in_array($request->input('folder'), ['reimbursements', 'leaves', 'attendance', 'trainings'], true)
            ? (string) $request->input('folder')
            : 'reimbursements';

        $allowedExt = ['jpg', 'jpeg', 'png', 'pdf'];
        $allowedMimes = [
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'application/pdf' => 'pdf',
        ];
        $maxBytes = 5 * 1024 * 1024; // 5 MB

        if ($request->hasFile('file')) {
            $request->validate([
                'file' => 'required|file|mimes:jpg,jpeg,png,pdf|max:5120',
            ], [
                'file.mimes' => 'Format file harus JPG, PNG, atau PDF.',
                'file.max' => 'Ukuran file maksimal 5 MB.',
            ]);

            $file = $request->file('file');
            $stored = app(\App\Services\StorageZoneService::class)->storePrivateFile($file, [
                'company_id' => $companyId,
                'branch_id' => app()->bound('currentBranchId') ? app('currentBranchId') : null,
                'uploaded_by' => $request->user()?->id,
                'module' => $folder,
            ]);

            return response()->json([
                'message' => 'File bukti berhasil diunggah.',
                'url' => $stored['signed_url'],
                'private_ref' => $stored['private_ref'],
                'file_name' => $file->getClientOriginalName(),
                'mime_type' => $file->getMimeType(),
                'size_bytes' => $stored['size_bytes'],
            ], 201);
        }

        $data = $request->validate([
            'file_name' => 'required|string|max:255',
            'content_base64' => 'required|string',
        ], [
            'file_name.required' => 'Nama file wajib diisi.',
            'content_base64.required' => 'Isi file wajib dikirim.',
        ]);

        $rawBase64 = trim((string) $data['content_base64']);
        if (str_contains($rawBase64, ',')) {
            $rawBase64 = substr($rawBase64, strpos($rawBase64, ',') + 1);
        }

        $decoded = base64_decode($rawBase64, true);
        if ($decoded === false || $decoded === '') {
            return response()->json([
                'message' => 'File yang diunggah tidak valid atau rusak.',
            ], 422);
        }

        $sizeBytes = strlen($decoded);
        if ($sizeBytes > $maxBytes) {
            return response()->json([
                'message' => 'Ukuran file maksimal 5 MB.',
            ], 422);
        }

        $finfo = new \finfo(FILEINFO_MIME_TYPE);
        $detectedMime = (string) $finfo->buffer($decoded);

        $origExt = strtolower(pathinfo((string) $data['file_name'], PATHINFO_EXTENSION));
        if (! isset($allowedMimes[$detectedMime])) {
            return response()->json([
                'message' => 'Format file harus JPG, PNG, atau PDF.',
            ], 422);
        }

        $safeExt = in_array($origExt, $allowedExt, true) ? $origExt : $allowedMimes[$detectedMime];
        if ($safeExt === 'jpeg') {
            $safeExt = 'jpg';
        }

        $stored = app(\App\Services\StorageZoneService::class)->storePrivateBytes(
            $decoded,
            basename((string) $data['file_name']) ?: ('upload.' . $safeExt),
            $detectedMime,
            [
                'company_id' => $companyId,
                'branch_id' => app()->bound('currentBranchId') ? app('currentBranchId') : null,
                'uploaded_by' => $request->user()?->id,
                'module' => $folder,
            ]
        );

        return response()->json([
            'message' => 'File bukti berhasil diunggah.',
            'url' => $stored['signed_url'],
            'private_ref' => $stored['private_ref'],
            'file_name' => basename((string) $data['file_name']),
            'mime_type' => $detectedMime,
            'size_bytes' => $stored['size_bytes'],
        ], 201);
    }

    public function store(Request $request): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json([
                'message' => 'Akun ini belum terhubung ke profil karyawan aktif untuk pengajuan klaim.',
            ], 422);
        }

        $companyId = (int) app('currentCompanyId');

        $data = $request->validate([
            'category_id' => [
                'required',
                'integer',
                Rule::exists('reimbursement_categories', 'id')->where('company_id', $companyId),
            ],
            'title' => 'required|string|max:255',
            'claim_date' => 'nullable|date',
            'items' => 'required|array|min:1',
            'items.*.description' => 'required|string|max:500',
            'items.*.amount' => 'required|numeric|min:1',
            'items.*.expense_date' => 'required|date',
            'items.*.receipt_url' => 'nullable|string|max:500',
        ]);

        $category = DB::table('reimbursement_categories')
            ->where('id', (int) $data['category_id'])
            ->where('company_id', $companyId)
            ->first();

        $totalAmount = (float) collect($data['items'])->sum('amount');
        if ($category && $category->max_limit_per_claim !== null && $totalAmount > (float) $category->max_limit_per_claim) {
            $limitFormatted = number_format((float) $category->max_limit_per_claim, 0, ',', '.');

            return response()->json([
                'message' => "Nominal klaim melebihi plafon kategori {$category->name} (maksimal Rp {$limitFormatted}).",
            ], 422);
        }

        if ($category && $category->requires_receipt) {
            $hasReceipt = collect($data['items'])->every(fn ($item) => trim((string) ($item['receipt_url'] ?? '')) !== '');
            if (! $hasReceipt) {
                return response()->json([
                    'message' => "Kategori {$category->name} wajib melampirkan file bukti transaksi (JPG, PNG, atau PDF).",
                ], 422);
            }
        }

        $claim = $this->reimbursementService->submitClaim(app('currentEmployee'), $data);

        return response()->json([
            'message' => 'Klaim reimbursement berhasil diajukan.',
            'data' => $claim,
        ], 201);
    }

    public function serveAttachment(Request $request): Response
    {
        $rawPath = trim((string) $request->query('path', ''));
        $relative = ltrim(preg_replace('#^/?storage/#', '', $rawPath), '/');

        if (
            $relative === ''
            || str_contains($relative, '..')
            || (! str_starts_with($relative, 'reimbursements/') && ! str_starts_with($relative, 'leaves/') && ! str_starts_with($relative, 'attendance/') && ! str_starts_with($relative, 'trainings/') && ! str_starts_with($relative, 'training_certificates/') && ! str_starts_with($relative, 'training_thumbnails/'))
            || ! Storage::disk('public')->exists($relative)
        ) {
            return response()->noContent(404);
        }

        return response()->file(Storage::disk('public')->path($relative), [
            'Cache-Control' => 'public, max-age=86400',
        ]);
    }
}
