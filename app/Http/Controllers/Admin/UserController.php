<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateUser($request, isCreate: true);

        $user = User::create([
            'name'              => trim($validated['name']),
            'email'             => strtolower(trim($validated['email'])),
            'password'          => $validated['password'],
            'email_verified_at' => now(),
            'is_active'         => $validated['isActive'] ?? true,
        ]);

        ActivityLog::record('Manajemen User', 'create', "{$user->name} ({$user->email})");

        return back()->with('success', "User \"{$user->name}\" berhasil ditambahkan.");
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $validated = $this->validateUser($request, isCreate: false, ignoreId: $user->id);
        $nextActive = (bool) ($validated['isActive'] ?? $user->is_active);

        if ($guardError = $this->guardActiveUserSafety($request, $user, $nextActive)) {
            return back()->with('warning', $guardError);
        }

        $attributes = [
            'name'      => trim($validated['name']),
            'email'     => strtolower(trim($validated['email'])),
            'is_active' => $nextActive,
        ];

        if (! empty($validated['password'])) {
            $attributes['password'] = $validated['password'];
        }

        $user->update($attributes);
        ActivityLog::record('Manajemen User', 'update', "{$user->name} ({$user->email})");

        return back()->with('success', "Data user \"{$user->name}\" berhasil diperbarui.");
    }

    public function toggleStatus(Request $request, User $user): RedirectResponse
    {
        $nextActive = ! $user->is_active;

        if ($guardError = $this->guardActiveUserSafety($request, $user, $nextActive)) {
            return back()->with('warning', $guardError);
        }

        $user->update(['is_active' => $nextActive]);
        $statusLabel = $nextActive ? 'Aktif' : 'Nonaktif';
        ActivityLog::record('Manajemen User', 'update', "{$user->name} ({$statusLabel})");

        return back()->with('info', "Status akun \"{$user->name}\" diubah menjadi {$statusLabel}.");
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        if ($user->id === $request->user()?->id) {
            return back()->with('warning', 'Akun yang sedang login tidak dapat dihapus.');
        }

        if (! $this->hasOtherActiveUser($user)) {
            return back()->with('warning', 'Minimal harus ada satu akun admin yang aktif.');
        }

        $label = "{$user->name} ({$user->email})";
        $user->delete();

        ActivityLog::record('Manajemen User', 'delete', $label);

        return back()->with('warning', "User \"{$label}\" berhasil dihapus.");
    }

    private function validateUser(Request $request, bool $isCreate, ?int $ignoreId = null): array
    {
        $passwordRules = $isCreate
            ? ['required', 'string', 'min:8', 'confirmed']
            : ['nullable', 'string', 'min:8', 'confirmed'];

        return $request->validate([
            'name'     => ['required', 'string', 'max:120'],
            'email'    => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')->ignore($ignoreId)],
            'password' => $passwordRules,
            'isActive' => ['boolean'],
        ]);
    }

    private function guardActiveUserSafety(
        Request $request,
        User $targetUser,
        bool $nextActive,
    ): ?string {
        if ($targetUser->id === $request->user()?->id && ! $nextActive) {
            return 'Akun yang sedang Anda gunakan tidak dapat dinonaktifkan.';
        }

        if (! $nextActive && ! $this->hasOtherActiveUser($targetUser)) {
            return 'Minimal harus ada satu akun admin yang aktif.';
        }

        return null;
    }

    private function hasOtherActiveUser(User $excludedUser): bool
    {
        return User::where('id', '!=', $excludedUser->id)
            ->where('is_active', true)
            ->exists();
    }
}
