'use client';

import { useState, type FormEvent } from 'react';
import { ErrorAlert } from './ErrorAlert';
import { PasswordField } from './PasswordField';
import { deleteAccount } from '@/lib/api';
import { endSession } from '@/lib/auth';
import { downloadCollection } from '@/lib/download';
import { dangerButtonClass, secondaryButtonClass } from '@/lib/ui';
import { useSubmission } from '@/lib/useSubmission';
import { validateCurrentPassword } from '@/lib/validation';

export function DeleteAccountForm({ email }: { email: string }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const backup = useSubmission();
  const deletion = useSubmission();

  async function confirmAndDelete() {
    const question = `Hapus akun ${email} beserta semua bukunya? Tindakan ini tidak bisa dibatalkan.`;
    if (!window.confirm(question)) return;

    await deleteAccount({ currentPassword });
    endSession({ reason: 'account-deleted' });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void deletion.submit(validateCurrentPassword(currentPassword), confirmAndDelete);
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <ErrorAlert messages={backup.errors} />
        <button
          type="button"
          onClick={() => void backup.submit([], downloadCollection)}
          disabled={backup.submitting}
          className={secondaryButtonClass}
        >
          {backup.submitting ? 'Mengekspor…' : 'Ekspor CSV'}
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <ErrorAlert messages={deletion.errors} />
        <input type="email" autoComplete="username" value={email} readOnly hidden />
        <PasswordField
          id="delete-account-password"
          label="Password saat ini"
          autoComplete="current-password"
          value={currentPassword}
          onChange={setCurrentPassword}
        />
        <button type="submit" disabled={deletion.submitting} className={dangerButtonClass}>
          {deletion.submitting ? 'Menghapus…' : 'Hapus akun'}
        </button>
      </form>
    </div>
  );
}
