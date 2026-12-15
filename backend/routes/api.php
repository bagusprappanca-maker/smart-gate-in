<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\GateController;
use App\Http\Controllers\Api\TicketController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
*/

Route::post('/login', [
    AuthController::class,
    'login',
])->middleware('throttle:5,1')
    ->name('auth.login');

/*
|--------------------------------------------------------------------------
| Protected Routes
|--------------------------------------------------------------------------
*/

Route::middleware('auth:sanctum')->group(function () {

    // Authentication
    Route::get('/user', [
        AuthController::class,
        'me',
    ])->name('auth.me');

    Route::post('/logout', [
        AuthController::class,
        'logout',
    ])->name('auth.logout');

    // Ticket Management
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

    });

    // Gate Operations
    Route::prefix('gate')->group(function () {

        Route::post('/scan', [
            GateController::class,
            'scan',
        ])->name('gate.scan');

    });
});
