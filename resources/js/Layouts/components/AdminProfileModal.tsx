import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import { Eye, EyeOff, KeyRound, UserCheck } from 'lucide-react';
import { AdminModal } from '../../admin/admin-shared/AdminModal';

interface AdminProfileModalProps {
  isOpen: boolean;
  currentName: string;
  onClose: () => void;
}

export const AdminProfileModal: React.FC<AdminProfileModalProps> = ({
  isOpen,
  currentName,
  onClose,
}) => {
  const [name, setName] = useState(currentName);
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setName(currentName);
    setCurrentPassword('');
    setPassword('');
    setPasswordConfirmation('');
    setShowPasswords(false);
    setErrors({});
    setIsSubmitting(false);
  }, [isOpen, currentName]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setErrors({});
    setIsSubmitting(true);

    router.put(
      '/admin/profile',
      {
        name,
        current_password: password ? currentPassword : '',
        password,
        password_confirmation: passwordConfirmation,
      },
      {
        preserveScroll: true,
        onError: (validationErrors) => {
          setErrors(validationErrors);
        },
        onSuccess: () => {
          onClose();
        },
        onFinish: () => {
          setIsSubmitting(false);
        },
      },
    );
  };

  const hasUnsavedChanges =
    name.trim() !== currentName.trim() ||
    currentPassword.length > 0 ||
    password.length > 0 ||
    passwordConfirmation.length > 0;

  return (
    <AdminModal
      isOpen={isOpen}
      title="Edit Profil Akun"
      subtitle="Anda hanya dapat memperbarui nama tampilan dan kata sandi akun."
      maxWidthClass="max-w-md"
      hasUnsavedChanges={hasUnsavedChanges}
      onDiscardAndClose={onClose}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="profile-name" className="block text-xs font-semibold text-doff-navy">
            Nama Lengkap
          </label>
          <div className="relative">
            <UserCheck className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
              maxLength={120}
              placeholder="Masukkan nama lengkap"
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-doff-border focus:outline-none focus:border-doff-navy"
            />
          </div>
          {errors.name && <p className="text-[11px] text-red-600">{errors.name}</p>}
        </div>

        <div className="pt-2 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-doff-navy flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-slate-500" />
              <span>Ganti Kata Sandi (Opsional)</span>
            </span>
            <button
              type="button"
              onClick={() => setShowPasswords((prev) => !prev)}
              className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-doff-navy cursor-pointer"
            >
              {showPasswords ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showPasswords ? 'Sembunyikan' : 'Tampilkan'}</span>
            </button>
          </div>
          <p className="text-[11px] text-slate-500">
            Kosongkan kolom kata sandi jika hanya ingin mengubah nama.
          </p>

          <div className="space-y-1">
            <label htmlFor="profile-current-password" className="block text-[11px] font-medium text-slate-600">
              Kata Sandi Saat Ini
            </label>
            <input
              id="profile-current-password"
              type={showPasswords ? 'text' : 'password'}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Wajib diisi jika mengganti kata sandi"
              className="w-full px-3 py-2 text-xs rounded-lg border border-doff-border focus:outline-none focus:border-doff-navy"
            />
            {errors.current_password && (
              <p className="text-[11px] text-red-600">{errors.current_password}</p>
            )}
          </div>

          <div className="space-y-1">
            <label htmlFor="profile-new-password" className="block text-[11px] font-medium text-slate-600">
              Kata Sandi Baru
            </label>
            <input
              id="profile-new-password"
              type={showPasswords ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="w-full px-3 py-2 text-xs rounded-lg border border-doff-border focus:outline-none focus:border-doff-navy"
            />
            {errors.password && <p className="text-[11px] text-red-600">{errors.password}</p>}
          </div>

          <div className="space-y-1">
            <label htmlFor="profile-confirm-password" className="block text-[11px] font-medium text-slate-600">
              Ulangi Kata Sandi Baru
            </label>
            <input
              id="profile-confirm-password"
              type={showPasswords ? 'text' : 'password'}
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              placeholder="Ketik ulang kata sandi baru"
              className="w-full px-3 py-2 text-xs rounded-lg border border-doff-border focus:outline-none focus:border-doff-navy"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-lg border border-doff-border text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 rounded-lg bg-doff-navy hover:bg-doff-navydark disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
          >
            {isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </form>
    </AdminModal>
  );
};
