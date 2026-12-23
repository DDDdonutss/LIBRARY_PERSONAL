'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState, type FormEvent } from 'react';
import { AuthCard } from '@/components/AuthCard';
import { ErrorAlert } from '@/components/ErrorAlert';
import { SuccessAlert } from '@/components/SuccessAlert';
import { errorMessages, login } from '@/lib/api';
import { saveToken, useToken } from '@/lib/auth';
import { BOOK_LIST_PATH } from '@/lib/bookListQuery';
import { parseLoginReason, safeNextPath, type LoginReason } from '@/lib/navigation';
import { inputClass, labelClass, primaryButtonClass } from '@/lib/ui';
import { validateLogin } from '@/lib/validation';

const LOGIN_NOTICES: Record<LoginReason, string> = {
  expired: 'Sesi Anda telah berakhir. Silakan masuk kembali.',
  'password-changed': 'Password berhasil diganti. Silakan masuk dengan password baru.',
  'account-deleted': 'Akun Anda dan semua bukunya sudah dihapus.',
};

const registerPrompt = (
  <>
    Belum punya akun?{' '}
    <Link href="/register" className="font-medium text-accent-ink hover:underline">
      Daftar akun
    </Link>
  </>
);

export default function LoginPage() {
  return (
    <AuthCard title="Masuk" footer={registerPrompt}>
      <Suspense fallback={<p className="text-sm text-ink-muted">Memuat…</p>}>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}

function LoginNotice({ reason }: { reason: LoginReason }) {
  const message = LOGIN_NOTICES[reason];
  if (reason !== 'expired') return <SuccessAlert message={message} />;

  return (
    <p role="status" className="rounded-md border border-warning-line bg-warning-soft px-4 py-3 text-sm text-warning-ink">
      {message}
    </p>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = useToken();
  const destination = safeNextPath(searchParams.get('next')) ?? BOOK_LIST_PATH;
  const reason = parseLoginReason(searchParams.get('reason'));

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (token) router.replace(destination);
  }, [token, destination, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const problems = validateLogin({ email, password });
    if (problems.length > 0) {
      setErrors(problems);
      return;
    }

    setErrors([]);
    setSubmitting(true);
    try {
      const result = await login({ email: email.trim(), password });
      saveToken(result.accessToken);
    } catch (error) {
      setErrors(errorMessages(error));
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {reason && <LoginNotice reason={reason} />}
      <ErrorAlert messages={errors} />

      <div>
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="password" className={labelClass}>
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className={inputClass}
        />
      </div>

      <button type="submit" disabled={submitting} className={`${primaryButtonClass} w-full`}>
        {submitting ? 'Memproses…' : 'Masuk'}
      </button>
    </form>
  );
}
