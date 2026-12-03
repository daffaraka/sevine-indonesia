import { Head, router } from '@inertiajs/react';
import { AdminCareerItem } from '../../types/AdminDashboardTypes';
import { renderAdminPersistentLayout } from '../../Layouts/AdminInertiaShell';
import { useAdminShell } from '../../Layouts/AdminShellContext';
import { submitInertiaMutation } from '../../services/AdminInertiaBridge';
import { AdminCareerFormPage } from '../../admin/admin-careers/AdminCareerFormPage';

function CareerCreatePage() {
  const { showAlert } = useAdminShell();
  const handleError = (message: string) => showAlert(message, 'warning');

  const handleSaveCareer = (payload: Omit<AdminCareerItem, 'id' | 'updatedAt'>) => {
    submitInertiaMutation('post', '/admin/careers', payload, handleError);
  };

  const handleBack = () => {
    router.visit('/admin/careers');
  };

  return (
    <>
      <Head title="Tambah Lowongan Kerja" />
      <AdminCareerFormPage onBack={handleBack} onSave={handleSaveCareer} />
    </>
  );
}

CareerCreatePage.layout = renderAdminPersistentLayout;

export default CareerCreatePage;
