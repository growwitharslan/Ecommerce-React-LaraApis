<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\ChangePasswordRequest;
use App\Http\Requests\LoginUserRequest;
use App\Http\Requests\RegisterUserRequest;
use App\Http\Requests\UpdateProfileRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /**
     * Registration
     */
    public function register(RegisterUserRequest $request)
    {
        $data = $request->validated();

        if (User::where('email', $data['email'])->exists()) {
            return response()->json([
                'status'  => 'error',
                'message' => 'This User already exists',
            ], 409);
        }

        if (!$request->hasFile('image')) {
            return response()->json(['message' => 'Profile image required'], 422);
        }

        $imagePath = $request->file('image')->store('profiles', 'public_direct');

        
        $user = User::create([
            'name'     => $data['name'],
            'email'    => $data['email'],
            'password' => Hash::make($data['password']),
            'profile'  => $imagePath,
        ]);

        $ttl   = (int) config('jwt.ttl', 1440);
        $token = auth('api')->setTTL($ttl)->login($user);

        return $this->respondWithToken($token, $user, 'Registration successful', 201);
    }



    /**
     * Login
     */
    public function login(LoginUserRequest $request)
    {
        $credentials = $request->validated();

        $user = User::where('email', $credentials['email'])->first();
        if (! $user) {
            return response()->json([
                'status'  => 'error',
                'message' => 'User Account not found',
            ], 404);
        }

        if (! Hash::check($credentials['password'], $user->password)) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Incorrect password',
            ], 401);
        }

        $ttl   = (int) config('jwt.ttl', 1440); // minutes
        $token = auth('api')->setTTL($ttl)->login($user);

        return $this->respondWithToken($token, $user, 'Login successful', 200);
    }

    /**
     * Current user (protected)
     */
    public function me()
    {
        return response()->json([
            'status' => 'success',
            'data'   => new UserResource(auth('api')->user()),
        ]);
    }

    /**
     * Logout (protected)
     */
    public function logout()
    {
        auth('api')->logout();

        return response()->json([
            'status'  => 'success',
            'message' => 'Successfully logged out',
        ]);
    }

    /**
     * Refresh token (protected)
     */
    public function refresh()
    {
        $token = auth('api')->refresh();
        $user  = auth('api')->user();

        return $this->respondWithToken($token, $user, 'Token refreshed', 200);
    }

    /**
     * Change password (protected)
     */
    public function changePassword(ChangePasswordRequest $request)
    {
        $user = auth('api')->user();

        if (! Hash::check($request->current_password, $user->password)) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Current password is incorrect',
            ], 400);
        }

        $user->update(['password' => Hash::make($request->new_password)]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Password changed successfully',
        ]);
    }

    /**
     * Update profile (protected)
     */
    public function updateProfile(UpdateProfileRequest $request)
    {
        $data = $request->validated();
        $user = auth('api')->user();

        $user->name  = $data['name']  ?? $user->name;
        $user->email = $data['email'] ?? $user->email;
        $user->save();

        return response()->json([
            'status'  => 'success',
            'message' => 'Profile updated successfully.',
            'user'    => new UserResource($user),
        ]);
    }

    /**
     * Unified token response with per-method message
     */
    protected function respondWithToken($token, $user, string $message = 'OK', int $statusCode = 200)
    {
        $ttlMinutes = auth('api')->factory()->getTTL();

        return response()->json([
            'status'       => 'success',
            'message'      => $message,
            'token'        => $token,
            'token_type'   => 'bearer',
            'expires_in'   => $ttlMinutes * 60,                          // seconds
            'expires_at'   => now()->addMinutes($ttlMinutes)->toIso8601String(),
            'user'         => new UserResource($user),
        ], $statusCode);
    }
}
