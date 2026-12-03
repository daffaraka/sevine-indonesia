<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class UserController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateUser($request, isCreate: true);

        $createdName = DB::transaction(function () use ($validated): string {
            $user = User::create([
                'name'              => $validated['name'],
                'email'             => strtolower($validated['email']),
                'password'          => $validated['password'],
                'email_verified_at' => now(),
                'is_active'         => $validated['isActive'] ?? true,
            ]);

            $this->syncRbacAccess($user, $validated['roleIds'], $validated['directPermissions'] ?? []);
            ActivityLog::record('Manajemen User', 'create', "{$user->name} ({$user->email})");

            return $user->name;
        });

        return back()->with('success', "User \"{$createdName}\" berhasil ditambahkan.");
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $validated = $this->validateUser($request, isCreate: false, ignoreId: $user->id);
        $nextActive = (bool) ($validated['isActive'] ?? $user->is_active);
        $roles = Role::whereIn('id', $validated['roleIds'])->get();
        $keepsAdminRole = $roles->contains('name', 'admin');

        if ($guardError = $this->guardAdminSafety($request, $user, $nextActive, $keepsAdminRole)) {
            return back()->with('warning', $guardError);
        }

        DB::transaction(function () use ($user, $validated, $nextActive, $roles): void {
            $attributes = [
                'name'      => $validated['name'],
                'email'     => strtolower($validated['email']),
                'is_active' => $nextActive,
            ];

            if (! empty($validated['password'])) {
                $attributes['password'] = $validated['password'];
            }

            $user->update($attributes);
            $this->syncRbacAccess($user, $roles->pluck('id')->all(), $validated['directPermissions'] ?? []);
            ActivityLog::record('Manajemen User', 'update', "{$user->name} ({$user->email})");
        });

        return back()->with('success', "Data user \"{$user->name}\" berhasil diperbarui.");
    }

    public function toggleStatus(Request $request, User $user): RedirectResponse
    {
        $nextActive = ! $user->is_active;

        if ($guardError = $this->guardAdminSafety($request, $user, $nextActive, keepsAdminRole: true)) {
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

        if ($user->hasRole('admin') && ! $this->hasOtherActiveAdmin($user)) {
            return back()->with('warning', 'Minimal harus ada satu user aktif dengan role admin.');
        }

        $label = "{$user->name} ({$user->email})";
        $user->syncRoles([]);
        $user->syncPermissions([]);
        $user->delete();

        app()[PermissionRegistrar::class]->forgetCachedPermissions();
        ActivityLog::record('Manajemen User', 'delete', $label);

        return back()->with('warning', "User \"{$label}\" berhasil dihapus.");
    }

    private function validateUser(Request $request, bool $isCreate, ?int $ignoreId = null): array
    {
        $passwordRules = $isCreate
            ? ['required', 'string', 'min:8', 'confirmed']
            : ['nullable', 'string', 'min:8', 'confirmed'];

        return $request->validate([
            'name'                => ['required', 'string', 'max:120'],
            'email'               => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')->ignore($ignoreId)],
            'password'            => $passwordRules,
            'roleIds'             => ['required', 'array', 'min:1'],
            'roleIds.*'           => ['integer', 'exists:roles,id'],
            'directPermissions'   => ['nullable', 'array'],
            'directPermissions.*' => ['string', 'max:64'],
            'isActive'            => ['boolean'],
        ]);
    }

    private function syncRbacAccess(User $user, array $roleIds, array $directPermissionNames): void
    {
        $roles = Role::whereIn('id', $roleIds)->get();
        $user->syncRoles($roles);

        $cleanDirect = array_values(array_unique(array_filter($directPermissionNames)));
        foreach ($cleanDirect as $permissionName) {
            Permission::firstOrCreate(['name' => $permissionName, 'guard_name' => 'web']);
        }
        $user->syncPermissions($cleanDirect);

        app()[PermissionRegistrar::class]->forgetCachedPermissions();
    }

    private function guardAdminSafety(
        Request $request,
        User $targetUser,
        bool $nextActive,
        bool $keepsAdminRole,
    ): ?string {
        $isSelf = $targetUser->id === $request->user()?->id;

        if ($isSelf && ! $nextActive) {
            return 'Akun yang sedang Anda gunakan tidak dapat dinonaktifkan.';
        }

        if ($isSelf && $targetUser->hasRole('admin') && ! $keepsAdminRole) {
            return 'Anda tidak dapat mencabut role admin dari akun Anda sendiri.';
        }

        if ($targetUser->hasRole('admin') && (! $keepsAdminRole || ! $nextActive)) {
            if (! $this->hasOtherActiveAdmin($targetUser)) {
                return 'Minimal harus ada satu user aktif dengan role admin.';
            }
        }

        return null;
    }

    private function hasOtherActiveAdmin(User $excludedUser): bool
    {
        return User::role('admin')
            ->where('id', '!=', $excludedUser->id)
            ->where('is_active', true)
            ->exists();
    }
}
