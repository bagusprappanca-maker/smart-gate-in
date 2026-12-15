<?php

use App\Http\Controllers\Api\AuthController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/login', [
    AuthController::class,
    'login',
])->middleware('throttle:5,1')
    ->name('auth.login');

// Protected routes
Route::middleware('auth:sanctum')->group(function () {

    Route::get('/user', [
        AuthController::class,
        'me',
    ])->name('auth.me');

    Route::post('/logout', [
        AuthController::class,
        'logout',
    ])->name('auth.logout');

});
