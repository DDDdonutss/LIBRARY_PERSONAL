'use client';

import { useState, type FormEvent } from 'react';
import { ErrorAlert } from './ErrorAlert';
import { SuccessAlert } from './SuccessAlert';
import { updateProfile } from '@/lib/api';
import type { User } from '@/lib/types';
import { inputClass, labelClass, primaryButtonClass } from '@/lib/ui';
import { useSubmission } from '@/lib/useSubmission';
import { validateName } from '@/lib/validation';

interface ProfileFormProps {
  user: User;
  onSaved: (user: User) => void;
}

export function ProfileForm({ user, onSaved }: ProfileFormProps) {
  const [name, setName] = useState(user.name);
  const [notice, setNotice] = useState('');
  const { errors, submitting, submit } = useSubmission();

  async function saveName() {
    const updated = await updateProfile({ name: name.trim() });
    setName(updated.name);
    setNotice('Nama disimpan');
    onSaved(updated);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice('');
    void submit(validateName(name), saveName);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <SuccessAlert message={notice} />
      <ErrorAlert messages={errors} />

      <div>
        <label htmlFor="account-name" className={labelClass}>
          Nama
        </label>
        <input
          id="account-name"
          type="text"
          autoComplete="name"
          maxLength={100}
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={inputClass}
        />
      </div>

      <button type="submit" disabled={submitting} className={primaryButtonClass}>
        {submitting ? 'Menyimpan…' : 'Simpan nama'}
      </button>
    </form>
  );
}
