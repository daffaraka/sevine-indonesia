<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Memastikan user yang mengakses panel admin berstatus aktif dan memiliki
 * minimal satu role admin atau permission modul dari Spatie Permission.
 */
class EnsureActiveAdminUser
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user) {
            return redirect()->route('login');
        }

        if (! $user->is_active) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()
                ->route('login')
                ->with('status', 'Akun Anda telah dinonaktifkan. Hubungi administrator.');
        }

        if (! $user->hasRole('admin') && $user->getAllPermissions()->isEmpty()) {
            abort(403, 'Akun Anda belum memiliki hak akses modul panel admin.');
        }

        return $next($request);
    }
}
