import React, { useCallback, useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { AdminCareerItem } from '../../types/AdminDashboardTypes';
import { AdminDraftStatusBar } from '../admin-shared/AdminDraftStatusBar';
import { useModalDraftPersistence } from '../admin-shared/useModalDraftPersistence';
import { AdminButton } from '../admin-datatable/AdminButton';
import { AdminRichTextEditor } from '../admin-shared/AdminRichTextEditor';
import { isRichHtmlEmpty, sanitizeRichHtml } from '../admin-shared/richTextSanitizer';
import { AdminCareerBasicFields, CareerBasicFormValues } from './AdminCareerBasicFields';

interface AdminCareerFormPageProps {
  onBack: () => void;
  onSave: (payload: Omit<AdminCareerItem, 'id' | 'updatedAt'>) => void;
}

interface CareerDraftState extends CareerBasicFormValues {
  qualifications: string;
  responsibilities: string;
}

const INITIAL_CAREER_DRAFT: CareerDraftState = {
  title: '',
  division: 'Produksi Manufaktur',
  location: 'Ngawi',
  employmentType: 'Full-time',
  qualifications: '',
  responsibilities: '',
  googleFormUrl: 'https://forms.gle/',
  isActive: true,
};

export const AdminCareerFormPage: React.FC<AdminCareerFormPageProps> = ({ onBack, onSave }) => {
  const initialDraft = useMemo(() => ({ ...INITIAL_CAREER_DRAFT }), []);
  const [formState, setFormState] = useState<CareerDraftState>(initialDraft);
  const [error, setError] = useState('');

  const handleRestoreDraft = useCallback((draft: CareerDraftState) => {
    setFormState(draft);
  }, []);

  const draft = useModalDraftPersistence<CareerDraftState>({
    storageKey: 'sevine_draft_career_new',
    isOpen: true,
    initialValue: initialDraft,
    currentValue: formState,
    onRestore: handleRestoreDraft,
  });

  const handleBasicChange = <K extends keyof CareerBasicFormValues>(
    field: K,
    value: CareerBasicFormValues[K],
  ) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.title.trim() || !formState.googleFormUrl.trim()) {
      setError('Posisi lowongan dan tautan Google Form wajib diisi.');
      return;
    }

    const cleanQualifications = sanitizeRichHtml(formState.qualifications);
    const cleanResponsibilities = sanitizeRichHtml(formState.responsibilities);

    onSave({
      title: formState.title.trim(),
      division: formState.division.trim() || 'Umum',
      location: formState.location,
      employmentType: formState.employmentType,
      qualifications: isRichHtmlEmpty(cleanQualifications) ? '<p>-</p>' : cleanQualifications,
      responsibilities: isRichHtmlEmpty(cleanResponsibilities) ? '<p>-</p>' : cleanResponsibilities,
      googleFormUrl: formState.googleFormUrl.trim(),
      isActive: formState.isActive,
    });
    draft.clearDraft();
  };

  return (
    <div className="bg-white border border-doff-border rounded-xl shadow-md overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-doff-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-doff-muted hover:text-doff-navy transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Daftar Lowongan</span>
          </button>
          <h2 className="text-base font-bold tracking-wide text-doff-navy">
            Tambah Lowongan Kerja Baru
          </h2>
          <p className="text-xs text-doff-muted">
            Pelamar pada halaman karir publik akan diarahkan langsung ke tautan Google Form.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <AdminButton variant="secondary" onClick={onBack}>
            Batal
          </AdminButton>
          <AdminButton type="submit" form="admin-career-create-form" variant="primary">
            Publikasikan Lowongan
          </AdminButton>
        </div>
      </div>

      <form
        id="admin-career-create-form"
        onSubmit={handleSubmit}
        className="p-4 sm:p-6 space-y-5 text-xs"
      >
        <AdminDraftStatusBar
          isDirty={draft.isDirty}
          hasPendingDraft={draft.hasPendingDraft}
          pendingDraftSavedAt={draft.pendingDraftSavedAt}
          lastSavedAt={draft.lastSavedAt}
          onRestoreDraft={draft.restorePendingDraft}
          onDiscardDraft={draft.discardPendingDraft}
          onResetForm={() => {
            setFormState(initialDraft);
            draft.clearDraft();
          }}
        />

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 font-medium">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4 bg-doff-subtle/40 border border-doff-border rounded-xl p-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-doff-navy">
                Informasi Dasar Lowongan
              </h3>
              <p className="text-[11px] text-doff-muted mt-0.5">
                Detail posisi, penempatan, tipe kerja, dan tautan formulir pendaftaran.
              </p>
            </div>

            <div className="space-y-3.5">
              <AdminCareerBasicFields values={formState} onChange={handleBasicChange} />
            </div>

            <div className="pt-3 border-t border-doff-border">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={formState.isActive}
                  onChange={(e) => handleBasicChange('isActive', e.target.checked)}
                  className="rounded-sm border-doff-border text-doff-navy"
                />
                <span className="font-medium text-doff-navy">
                  Publikasikan lowongan langsung (Aktif &amp; Tayang)
                </span>
              </label>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <AdminRichTextEditor
              label="Kualifikasi Pelamar"
              value={formState.qualifications}
              onChange={(qualifications) => setFormState((prev) => ({ ...prev, qualifications }))}
              placeholder="Tulis atau tempel daftar kualifikasi dari Google Docs..."
            />

            <AdminRichTextEditor
              label="Tanggung Jawab Pekerjaan"
              value={formState.responsibilities}
              onChange={(responsibilities) =>
                setFormState((prev) => ({ ...prev, responsibilities }))
              }
              placeholder="Tulis atau tempel daftar tanggung jawab pekerjaan..."
            />
          </div>
        </div>

        <div className="pt-4 border-t border-doff-border flex items-center justify-end gap-2">
          <AdminButton variant="secondary" onClick={onBack}>
            Batal
          </AdminButton>
          <AdminButton type="submit" variant="primary">
            Publikasikan Lowongan
          </AdminButton>
        </div>
      </form>
    </div>
  );
};
