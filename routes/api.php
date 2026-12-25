<?php

use Illuminate\Support\Facades\Route;

$registerV1Routes = require __DIR__.'/api_v1.php';

// Legacy/local path: /api/v1/mobile/*
Route::prefix('v1/mobile')->group(function () use ($registerV1Routes) {
    $registerV1Routes(true);
});

// Clean path di domain utama/lokal: /api/v1/*
Route::prefix('v1')->group(function () use ($registerV1Routes) {
    $registerV1Routes(false);
});
