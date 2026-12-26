<?php

namespace App\Http\Controllers;

use App\Services\AnnouncementService;
use Inertia\Inertia;
use Inertia\Response;

class AnnouncementController extends Controller
{
    public function __construct(
        private readonly AnnouncementService $announcementService,
    ) {}

    public function show(string $slug): Response
    {
        $announcement = $this->announcementService->findActiveBySlug($slug);
        abort_unless($announcement !== null, 404);

        return Inertia::render('Public/AnnouncementDetail', [
            'item' => $announcement,
        ]);
    }
}
