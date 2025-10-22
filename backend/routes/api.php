<?php

use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\OrderController;
use App\Http\Controllers\API\ProductController;
use Illuminate\Support\Facades\Route;

/**
 * Public
 */
Route::post('login',    [AuthController::class, 'login']);
Route::post('register', [AuthController::class, 'register']);

// Public product catalog (optional but common)
Route::get('products',      [ProductController::class, 'index']);
Route::get('products/{id}', [ProductController::class, 'show']);

/**
 * Authenticated (any logged-in user: role 1 or 2)
 */
Route::middleware('auth:api')->group(function () {
    Route::get('me',               [AuthController::class, 'me']);
    Route::post('logout',          [AuthController::class, 'logout']);
    Route::post('refresh',         [AuthController::class, 'refresh']);
    Route::match(['put', 'patch'], 'update-profile', [AuthController::class, 'updateProfile']);
    Route::post('change-password', [AuthController::class, 'changePassword']);

    /**
     * User-only (role 1)
     */
    Route::middleware('role:1')->group(function () {
        Route::post('store-order',            [OrderController::class, 'store']);
        Route::post('create-payment-intent',  [OrderController::class, 'create_intent']);
    });

    /**
     * Admin-only (role 2)
     */
    Route::middleware('role:2')->group(function () {
        // Manage products
        Route::post('products',        [ProductController::class, 'store']);
        Route::put('products/{id}',    [ProductController::class, 'update']);
        Route::delete('products/{id}', [ProductController::class, 'destroy']);

        // Admin: view all orders
        Route::get('orders', [OrderController::class, 'index']);
    });
});
