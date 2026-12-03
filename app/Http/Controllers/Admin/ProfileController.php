<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
    public function update(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'name'             => ['required', 'string', 'min:2', 'max:120'],
            'current_password' => ['nullable', 'required_with:password', 'string', 'current_password'],
            'password'         => ['nullable', 'string', 'min:8', 'confirmed'],
        ], [
            'name.required'                    => 'Nama lengkap wajib diisi.',
            'name.min'                         => 'Nama lengkap minimal 2 karakter.',
            'current_password.required_with'   => 'Masukkan kata sandi saat ini untuk mengganti kata sandi.',
            'current_password.current_password' => 'Kata sandi saat ini tidak sesuai.',
            'password.min'                     => 'Kata sandi baru minimal 8 karakter.',
            'password.confirmed'               => 'Konfirmasi kata sandi baru tidak cocok.',
        ]);

        $attributes = [
            'name' => trim($validated['name']),
        ];

        $passwordChanged = ! empty($validated['password']);
        if ($passwordChanged) {
            $attributes['password'] = $validated['password'];
        }

        $user->update($attributes);

        ActivityLog::record(
            'Profil Akun',
            'update',
            $passwordChanged
                ? "{$user->name} (nama & kata sandi diperbarui)"
                : "{$user->name} (nama diperbarui)",
        );

        return back()->with(
            'success',
            $passwordChanged
                ? 'Nama dan kata sandi profil berhasil diperbarui.'
                : 'Nama profil berhasil diperbarui.',
        );
    }
}
