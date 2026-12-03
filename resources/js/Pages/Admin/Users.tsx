import { Head, router, usePage } from '@inertiajs/react';
import {
  AdminInertiaSharedProps,
  AdminUserItem,
} from '../../types/AdminDashboardTypes';
import { renderAdminPersistentLayout } from '../../Layouts/AdminInertiaShell';
import { useAdminShell } from '../../Layouts/AdminShellContext';
import { submitInertiaMutation } from '../../services/AdminInertiaBridge';
import {
  AdminSimpleUserPayload,
  AdminUsersSection,
} from '../../admin/admin-users/AdminUsersSection';

interface UsersPageProps {
  users: AdminUserItem[];
}

function UsersPage({ users }: UsersPageProps) {
  const { props } = usePage<AdminInertiaSharedProps>();
  const { headerSearch, showAlert } = useAdminShell();
  const handleError = (message: string) => showAlert(message, 'warning');
  const currentUserId = props.auth?.user ? String(props.auth.user.id) : undefined;

  const handleSaveUser = (
    payload: AdminSimpleUserPayload,
    editId: string | undefined,
    onSuccess: () => void,
  ) => {
    const options = {
      preserveScroll: true,
      preserveState: true,
      onSuccess: () => onSuccess(),
      onError: (errors: Record<string, string>) => {
        const firstError = Object.values(errors)[0];
        handleError(firstError || 'Validasi gagal. Periksa kembali data user.');
      },
    };

    if (editId) {
      router.put(`/admin/users/${editId}`, payload as never, options);
      return;
    }

    router.post('/admin/users', payload as never, options);
  };

  const handleToggleStatus = (id: string) => {
    submitInertiaMutation('patch', `/admin/users/${id}/toggle-status`, {}, handleError);
  };

  const handleDeleteUser = (id: string) => {
    submitInertiaMutation('delete', `/admin/users/${id}`, undefined, handleError);
  };

  return (
    <>
      <Head title="Manajemen Akun Admin" />
      <AdminUsersSection
        users={users}
        currentUserId={currentUserId}
        externalSearch={headerSearch}
        onSaveUser={handleSaveUser}
        onToggleStatus={handleToggleStatus}
        onDeleteUser={handleDeleteUser}
      />
    </>
  );
}

UsersPage.layout = renderAdminPersistentLayout;

export default UsersPage;
