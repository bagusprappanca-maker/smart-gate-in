<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\GateCaptureController;
use App\Http\Controllers\Api\GateController;
use App\Http\Controllers\Api\GatePassController;
use App\Http\Controllers\Api\IntegrationLogController;
use App\Http\Controllers\Api\MockIntegrationController;
use App\Http\Controllers\Api\TicketController;
use Illuminate\Support\Facades\Route;

// Public authentication
Route::post('/login', [AuthController::class, 'login'])
    ->middleware('throttle:5,1')
    ->name('auth.login');

// Internal mock integrations.
// Authentication is checked using X-Integration-Key.
Route::prefix('mock')->group(function () {

    Route::post('/coarri', [
        MockIntegrationController::class,
        'coarri',
    ])->name('mock.coarri');

    Route::post('/barrier', [
        MockIntegrationController::class,
        'barrier',
    ])->name('mock.barrier');

});

// Protected operational API
Route::middleware('auth:sanctum')->group(function () {

    Route::get('/user', [
        AuthController::class,
        'me',
    ])->name('auth.me');

    Route::post('/logout', [
        AuthController::class,
        'logout',
    ])->name('auth.logout');

    Route::prefix('tickets')->group(function () {

        Route::get('/', [
            TicketController::class,
            'index',
        ])->name('tickets.index');

        Route::post('/', [
            TicketController::class,
            'store',
        ])->name('tickets.store');

        Route::get('/{id}', [
            TicketController::class,
            'show',
        ])->whereNumber('id')
            ->name('tickets.show');

        Route::get('/{id}/pdf', [
            GatePassController::class,
            'download',
        ])->whereNumber('id')
            ->name('tickets.pdf');

    });
    Route::post('/gate/scan', [
        GateController::class,
        'scan',
    ])->name('gate.scan');

    Route::get('/integration-logs', [
        IntegrationLogController::class,
        'index',
    ])->name('integration-logs.index');

    Route::get('/gate-captures', [
        GateCaptureController::class,
        'index',
    ])->name('gate-captures.index');

    Route::get('/gate-captures/{id}/image', [
        GateCaptureController::class,
        'image',
    ])->whereNumber('id')
        ->name('gate-captures.image');

});
