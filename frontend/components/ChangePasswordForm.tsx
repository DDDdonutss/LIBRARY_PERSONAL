'use client';

import { useState, type FormEvent } from 'react';
import { ErrorAlert } from './ErrorAlert';
import { PasswordField } from './PasswordField';
import { changePassword } from '@/lib/api';
import { endSession } from '@/lib/auth';
import { primaryButtonClass } from '@/lib/ui';
import { useSubmission } from '@/lib/useSubmission';
import { validatePasswordChange } from '@/lib/validation';

export function ChangePasswordForm({ email }: { email: string }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [repeatedPassword, setRepeatedPassword] = useState('');
  const { errors, submitting, submit } = useSubmission();

  async function savePassword() {
    await changePassword({ currentPassword, newPassword });
    endSession({ reason: 'password-changed' });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problems = validatePasswordChange({ currentPassword, newPassword, repeatedPassword });
    void submit(problems, savePassword);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <ErrorAlert messages={errors} />
      <input type="email" autoComplete="username" value={email} readOnly hidden />

      <PasswordField
        id="current-password"
        label="Password saat ini"
        autoComplete="current-password"
        value={currentPassword}
        onChange={setCurrentPassword}
      />
      <PasswordField
        id="new-password"
        label="Password baru"
        hint="8–72 karakter."
        autoComplete="new-password"
        value={newPassword}
        onChange={setNewPassword}
      />
      <PasswordField
        id="repeated-password"
        label="Ulangi password baru"
        autoComplete="new-password"
        value={repeatedPassword}
        onChange={setRepeatedPassword}
      />

      <button type="submit" disabled={submitting} className={primaryButtonClass}>
        {submitting ? 'Menyimpan…' : 'Ganti password'}
      </button>
    </form>
  );
}
