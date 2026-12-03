<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\SevineRolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class AdminUserRbacTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_crud_user_with_rbac_roles_and_direct_permissions(): void
    {
        $this->seed(SevineRolePermissionSeeder::class);
        $admin = User::where('email', 'admin@sevine.co.id')->firstOrFail();

        $editorRole = Role::create([
            'name'        => 'Editor Katalog',
            'description' => 'Mengelola produk dan kategori',
            'guard_name'  => 'web',
            'is_system'   => false,
        ]);
        $editorRole->syncPermissions(['products', 'categories']);

        $this->actingAs($admin);

        // 1. Halaman Manajemen User memuat daftar user & pilihan role RBAC
        $this->get('/admin/users')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Users')
                ->has('users', 1)
                ->has('roles', 2));

        // 2. Tambah user baru dengan role RBAC + 1 direct permission
        $this->post('/admin/users', [
            'name'                  => 'Budi Katalog',
            'email'                 => 'budi@sevine.co.id',
            'password'              => 'secret1234',
            'password_confirmation' => 'secret1234',
            'roleIds'               => [$editorRole->id],
            'directPermissions'     => ['brands'],
            'isActive'              => true,
        ])->assertSessionHas('success');

        $budi = User::where('email', 'budi@sevine.co.id')->firstOrFail();
        $this->assertTrue($budi->hasRole('Editor Katalog'));
        $this->assertTrue($budi->can('products'));
        $this->assertTrue($budi->can('categories'));
        $this->assertTrue($budi->can('brands'));
        $this->assertFalse($budi->can('users'));

        // 3. Edit user tanpa mengubah password
        $this->put("/admin/users/{$budi->id}", [
            'name'              => 'Budi Santoso',
            'email'             => 'budi@sevine.co.id',
            'roleIds'           => [$editorRole->id],
            'directPermissions' => [],
            'isActive'          => true,
        ])->assertSessionHas('success');

        $budi->refresh();
        $this->assertSame('Budi Santoso', $budi->name);
        $this->assertFalse($budi->can('brands'));

        // 4. Toggle status aktif user
        $this->patch("/admin/users/{$budi->id}/toggle-status")
            ->assertSessionHas('info');
        $this->assertFalse($budi->fresh()->is_active);

        // 5. Admin tidak dapat menghapus atau menonaktifkan dirinya sendiri
        $this->delete("/admin/users/{$admin->id}")
            ->assertSessionHas('warning');
        $this->assertDatabaseHas('users', ['id' => $admin->id]);

        $this->patch("/admin/users/{$admin->id}/toggle-status")
            ->assertSessionHas('warning');
        $this->assertTrue($admin->fresh()->is_active);

        // 6. Hapus user non-admin
        $this->delete("/admin/users/{$budi->id}")
            ->assertSessionHas('warning');
        $this->assertDatabaseMissing('users', ['id' => $budi->id]);
    }

    public function test_custom_rbac_user_can_login_and_is_restricted_to_assigned_modules(): void
    {
        $this->seed(SevineRolePermissionSeeder::class);

        $role = Role::create([
            'name'        => 'Staff Rekrutmen',
            'description' => 'Kelola lowongan karir',
            'guard_name'  => 'web',
            'is_system'   => false,
        ]);
        $role->syncPermissions([
            Permission::findByName('careers', 'web'),
        ]);

        $staff = User::create([
            'name'              => 'Siti HRD',
            'email'             => 'siti@sevine.co.id',
            'password'          => 'password123',
            'email_verified_at' => now(),
            'is_active'         => true,
        ]);
        $staff->assignRole($role);

        // Login mengarahkan ke modul pertama yang diizinkan (/admin/careers)
        $this->post('/login', [
            'email'    => 'siti@sevine.co.id',
            'password' => 'password123',
        ])->assertRedirect('/admin/careers');

        // Boleh mengakses /admin/careers, ditolak di /admin/users dan /admin/access
        $this->get('/admin/careers')->assertOk();
        $this->get('/admin/users')->assertForbidden();
        $this->get('/admin/access')->assertForbidden();
    }
}
