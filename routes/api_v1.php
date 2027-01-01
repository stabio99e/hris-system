<?php

use App\Http\Controllers\Api\Mobile\AttendanceController;
use App\Http\Controllers\Api\Mobile\AuthController;
use App\Http\Controllers\Api\Mobile\DashboardController;
use App\Http\Controllers\Api\Mobile\LeaveController;
use App\Http\Controllers\Api\Mobile\MobilePortalController;
use App\Http\Controllers\Api\Mobile\PayrollController;
use App\Http\Controllers\Api\Mobile\ProfileController;
use App\Http\Controllers\Api\Mobile\ReimbursementController;
use App\Http\Controllers\TripayCallbackController;
use App\Http\Middleware\AuthenticateMobileToken;
use App\Http\Middleware\EnsureActiveSubscription;
use App\Http\Middleware\EnsurePlanFeature;
use App\Http\Middleware\ResolveWorkspaceContext;
use Illuminate\Support\Facades\Route;

return function (bool $withRouteNames = false): void {
    // Health check
    Route::get('health', fn () => response()->json([
        'service' => 'TepatHR.ID Mobile API',
        'version' => 'v1',
        'status' => 'ok',
    ]));

    // 1. Authentication (Public, Rate-limited against brute-force)
    Route::post('auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::post('callbacks/tripay', [TripayCallbackController::class, 'handle']);

    // CORS-safe Media Proxies (supports Flutter Web CanvasKit + Mobile)
    Route::get('media/employees/{id}/photo', [ProfileController::class, 'photo'])->whereNumber('id');
    Route::get('media/attachments', [ReimbursementController::class, 'serveAttachment']);

    // Signed short-lived Payslip PDF download (15-min HMAC signature via APP_KEY)
    $payslipDl = Route::get('payslips/{id}/download', [PayrollController::class, 'download'])->whereNumber('id');
    $sevDl = Route::get('severance/{id}/download', [PayrollController::class, 'downloadSeverance'])->whereNumber('id');
    $tax1721Dl = Route::get('1721-a1/{year}/download', [PayrollController::class, 'download1721A1'])->whereNumber('year');
    if ($withRouteNames) {
        $payslipDl->name('mobile.payslips.download');
        $sevDl->name('mobile.severance.download');
        $tax1721Dl->name('mobile.1721a1.download');
    }

    // Signed short-lived Document download (15-min HMAC signature via APP_KEY)
    $docDl = Route::get('documents/{id}/download', [MobilePortalController::class, 'downloadDocument'])->whereNumber('id');
    if ($withRouteNames) {
        $docDl->name('mobile.documents.download');
    }

    // Protected Mobile Routes (Requires valid SHA-256 Bearer Token & Active Account)
    Route::middleware(AuthenticateMobileToken::class)->group(function () {
        Route::post('auth/logout', [AuthController::class, 'logout']);
        Route::get('auth/me', [AuthController::class, 'me']);
        Route::post('auth/switch-workspace', [AuthController::class, 'switchWorkspace']);

        // Workspace-scoped Routes (X-Company-ID & optional X-Branch-ID)
        Route::middleware([ResolveWorkspaceContext::class, EnsureActiveSubscription::class])->group(function () {
            // 2. Home Dashboard
            Route::get('dashboard', [DashboardController::class, 'index']);

            // 3. Personal Profile & Employment Data
            Route::get('profile', [ProfileController::class, 'show']);
            Route::put('profile', [ProfileController::class, 'update']);

            // 4. Attendance & Timesheet (Modul Absensi / Full Service)
            Route::middleware(EnsurePlanFeature::class . ':attendance')->group(function () {
                Route::get('attendances', [AttendanceController::class, 'index']);
                Route::post('attendances/clock-in', [AttendanceController::class, 'clockIn']);
                Route::post('attendances/clock-out', [AttendanceController::class, 'clockOut']);
            });

            // 5. Leave & Permission (Modul Absensi / Full Service)
            Route::middleware(EnsurePlanFeature::class . ':leave')->group(function () {
                Route::get('leaves', [LeaveController::class, 'index']);
                Route::get('leaves/balances', [LeaveController::class, 'balances']);
                Route::post('leaves', [LeaveController::class, 'store']);
            });

            // 6. Reimbursement (Business & Enterprise)
            Route::middleware(EnsurePlanFeature::class . ':reimbursement')->group(function () {
                Route::get('reimbursements', [ReimbursementController::class, 'index']);
                Route::post('reimbursements', [ReimbursementController::class, 'store']);
                Route::post('attachments', [ReimbursementController::class, 'uploadAttachment']);
            });

            // 7. Payroll & Payslip (Business & Enterprise)
            Route::middleware(EnsurePlanFeature::class . ':payroll')->group(function () {
                Route::get('payslips', [PayrollController::class, 'index']);
                Route::get('payslips/{id}', [PayrollController::class, 'show'])->whereNumber('id');
                Route::get('payslips/{id}/download-url', [PayrollController::class, 'downloadUrl'])->whereNumber('id');
                Route::get('tax-documents', [PayrollController::class, 'taxDocuments']);
                Route::get('severance/{id}/download-url', [PayrollController::class, 'severanceDownloadUrl'])->whereNumber('id');
                Route::get('1721-a1/{year}/download-url', [PayrollController::class, 'tax1721DownloadUrl'])->whereNumber('year');
            });

            // 8. Training & Certification (Enterprise)
            Route::middleware(EnsurePlanFeature::class . ':training')->group(function () {
                Route::get('trainings', [MobilePortalController::class, 'trainings']);
                Route::post('trainings/{id}/enroll', [MobilePortalController::class, 'enrollTraining'])->whereNumber('id');
                Route::post('trainings/{id}/check-in', [MobilePortalController::class, 'checkInTraining'])->whereNumber('id');
                Route::post('trainings/{id}/late-claim', [MobilePortalController::class, 'submitTrainingLateClaim'])->whereNumber('id');
            });

            // 9. Performance & KPI (Enterprise)
            Route::middleware(EnsurePlanFeature::class . ':performance')->group(function () {
                Route::get('performance', [MobilePortalController::class, 'performance']);
                Route::post('performance/self-assessment', [MobilePortalController::class, 'submitSelfAssessment']);
            });

            // 10. Company Announcement
            Route::get('announcements', [MobilePortalController::class, 'announcements']);

            // 11. Documents & Employment Contract
            Route::get('documents', [MobilePortalController::class, 'documents']);
            Route::post('documents/requests', [MobilePortalController::class, 'storeDocumentRequest']);
            Route::get('documents/{id}/download-url', [MobilePortalController::class, 'documentDownloadUrl'])->whereNumber('id');

            // 12. Notifications
            Route::get('notifications', [MobilePortalController::class, 'notifications']);
            Route::post('notifications/read-all', [MobilePortalController::class, 'markAllNotificationsRead']);
            Route::get('notifications/{id}', [MobilePortalController::class, 'notificationDetail']);
            Route::post('notifications/{id}/read', [MobilePortalController::class, 'markNotificationRead']);
        });
    });
};
