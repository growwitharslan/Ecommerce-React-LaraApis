<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class RoleMiddleware
{
    public function handle(Request $request, Closure $next, ...$roles)
    {
        $user = auth('api')->user();

        if (! $user) {
            return response()->json([
                'success' => false,
                'code'    => 401,
                'message' => 'Unauthenticated.',
            ], 401);
        }

        // Convert role arguments to integers
        $allowedRoles = array_map('intval', $roles);
        $userRole = (int) ($user->role ?? 0);

        if (! in_array($userRole, $allowedRoles, true)) {
            return response()->json([
                'success' => false,
                'code'    => 403,
                'message' => 'Forbidden – You are not allowed to access this resource.',
            ], 403);
        }

        return $next($request);
    }
}
