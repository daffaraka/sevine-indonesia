import React, { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import {
  AdminMenuKey,
  AdminRoleItem,
  AdminUserItem,
  AdminUserMutationPayload,
} from '../../types/AdminDashboardTypes';
import { AdminModal } from '../admin-shared/AdminModal';
import { AdminButton } from '../admin-datatable/AdminButton';
import { AdminUserRbacSelector } from './AdminUserRbacSelector';

interface AdminUserFormModalProps {
  isOpen: boolean;
  editingUser: AdminUserItem | null;
  currentUserId?: string;
  roles: AdminRoleItem[];
  onClose: () => void;
  onSave: (
    payload: AdminUserMutationPayload,
    editId: string | undefined,
    onSuccess: () => void,
  ) => void;
}

export const AdminUserFormModal: React.FC<AdminUserFormModalProps> = ({
  isOpen,
  editingUser,
  currentUserId,
  roles,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
  const [directPermissions, setDirectPermissions] = useState<AdminMenuKey[]>([]);
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState('');

  const isEditingSelf = Boolean(editingUser && editingUser.id === currentUserId);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setShowPassword(false);
    setPassword('');
    setPasswordConfirmation('');

    if (editingUser) {
      setName(editingUser.name);
      setEmail(editingUser.email);
      setSelectedRoleIds(editingUser.roleIds);
      setDirectPermissions(editingUser.directPermissions);
      setIsActive(editingUser.isActive);
      return;
    }

    setName('');
    setEmail('');
    setSelectedRoleIds(roles[0] ? [roles[0].id] : []);
    setDirectPermissions([]);
    setIsActive(true);
  }, [isOpen, editingUser, roles]);

  const handleToggleRole = (roleId: string) => {
    setSelectedRoleIds((prev) =>
      prev.includes(roleId) ? prev.filter((id) => id !== roleId) : [...prev, roleId],
    );
  };

  const handleToggleDirectPermission = (permission: AdminMenuKey) => {
    setDirectPermissions((prev) =>
      prev.includes(permission)
        ? prev.filter((item) => item !== permission)
        : [...prev, permission],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Nama lengkap user wajib diisi.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Format email tidak valid.');
      return;
    }
    if (!editingUser && password.length < 8) {
      setError('Kata sandi minimal 8 karakter untuk akun baru.');
      return;
    }
    if (password && password.length < 8) {
      setError('Kata sandi baru minimal 8 karakter.');
      return;
    }
    if (password !== passwordConfirmation) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }
    if (selectedRoleIds.length === 0) {
      setError('Pilih minimal satu role RBAC untuk user ini.');
      return;
    }

    const payload: AdminUserMutationPayload = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      roleIds: selectedRoleIds.map((id) => Number(id)),
      directPermissions,
      isActive,
    };

    if (password) {
      payload.password = password;
      payload.password_confirmation = passwordConfirmation;
    }

    onSave(payload, editingUser?.id, onClose);
  };

  return (
    <AdminModal
      isOpen={isOpen}
      title={editingUser ? `Edit User: ${editingUser.name}` : 'Tambah User & Hak Akses RBAC'}
      subtitle="Atur profil akun staf dan pilih role RBAC sesuai modul yang diizinkan."
      maxWidthClass="max-w-2xl"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {error && (
          <div className="p-2.5 rounded-sm bg-red-50 border border-red-200 text-red-700 font-medium">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-doff-navy mb-1">Nama Lengkap *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Mis. Staff Katalog Sevine"
              className="w-full px-3 py-2 border border-doff-border rounded-lg focus:outline-none focus:border-doff-navy"
            />
          </div>

          <div>
            <label className="block font-semibold text-doff-navy mb-1">Alamat Email *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@sevine.co.id"
              className="w-full px-3 py-2 border border-doff-border rounded-lg focus:outline-none focus:border-doff-navy"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-doff-navy mb-1">
              {editingUser ? 'Kata Sandi Baru (Opsional)' : 'Kata Sandi *'}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={editingUser ? 'Kosongkan jika tetap' : 'Minimal 8 karakter'}
                className="w-full px-3 py-2 pr-9 border border-doff-border rounded-lg focus:outline-none focus:border-doff-navy"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                className="absolute right-2.5 top-2.5 text-doff-muted hover:text-doff-navy cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-doff-navy mb-1">
              Konfirmasi Kata Sandi {editingUser ? '(Opsional)' : '*'}
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              placeholder="Ulangi kata sandi"
              className="w-full px-3 py-2 border border-doff-border rounded-lg focus:outline-none focus:border-doff-navy"
            />
          </div>
        </div>

        <AdminUserRbacSelector
          roles={roles}
          selectedRoleIds={selectedRoleIds}
          directPermissions={directPermissions}
          onToggleRole={handleToggleRole}
          onToggleDirectPermission={handleToggleDirectPermission}
        />

        <label
          className={`flex items-center gap-2 select-none ${
            isEditingSelf ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'
          }`}
        >
          <input
            type="checkbox"
            checked={isActive}
            disabled={isEditingSelf}
            onChange={(e) => setIsActive(e.target.checked)}
            className="rounded-sm border-doff-border text-doff-navy"
          />
          <span className="font-medium text-doff-navy">
            Akun aktif (dapat login ke backoffice)
            {isEditingSelf && ' — tidak dapat menonaktifkan akun sendiri'}
          </span>
        </label>

        <div className="pt-3 border-t border-doff-border flex items-center justify-end gap-2">
          <AdminButton variant="secondary" onClick={onClose}>
            Batal
          </AdminButton>
          <AdminButton type="submit" variant="primary">
            Simpan User
          </AdminButton>
        </div>
      </form>
    </AdminModal>
  );
};
