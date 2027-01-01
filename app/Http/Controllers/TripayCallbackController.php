<?php

namespace App\Http\Controllers;

use App\Services\TripayService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TripayCallbackController extends Controller
{
    public function __construct(
        private readonly TripayService $tripayService,
    ) {}

    public function handle(Request $request): JsonResponse
    {
        $rawJson = $request->getContent();
        $signature = $request->header('X-Callback-Signature');
        $event = (string) $request->header('X-Callback-Event', '');

        if ($event !== '' && $event !== 'payment_status') {
            return response()->json(['success' => true]);
        }

        try {
            $result = $this->tripayService->handleCallback($rawJson, $signature);

            return response()->json($result);
        } catch (\RuntimeException $e) {
            $code = $e->getCode();
            $httpStatus = in_array($code, [400, 403, 404, 500], true) ? $code : 400;

            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], $httpStatus);
        }
    }
}
