'use client';

import { ChangePasswordForm } from '@/components/ChangePasswordForm';
import { DeleteAccountForm } from '@/components/DeleteAccountForm';
import { ProfileForm } from '@/components/ProfileForm';
import { useCurrentUser } from '@/lib/currentUser';
import { formatDateTime } from '@/lib/format';
import { cardClass } from '@/lib/ui';

export default function AccountPage() {
  const { user, replaceUser } = useCurrentUser();

  const details = [
    { label: 'Email', value: user.email },
    { label: 'Terdaftar sejak', value: formatDateTime(user.createdAt) },
  ];

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold text-ink">Akun</h1>

      <section className={cardClass} aria-labelledby="profile-heading">
        <h2 id="profile-heading" className="mb-4 text-lg font-semibold text-ink">
          Profil
        </h2>
        <dl className="mb-6 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
          {details.map((item) => (
            <div key={item.label}>
              <dt className="text-xs font-medium uppercase tracking-wide text-ink-faint">{item.label}</dt>
              <dd className="mt-1 text-sm text-ink wrap-anywhere">{item.value}</dd>
            </div>
          ))}
        </dl>
        <ProfileForm user={user} onSaved={replaceUser} />
      </section>

      <section className={cardClass} aria-labelledby="password-heading">
        <h2 id="password-heading" className="mb-2 text-lg font-semibold text-ink">
          Ganti password
        </h2>
        <p className="mb-4 text-sm text-ink-muted">
          Setelah password diganti, semua perangkat keluar otomatis, termasuk yang ini. Masuk lagi
          dengan password baru.
        </p>
        <ChangePasswordForm email={user.email} />
      </section>

      <section className={cardClass} aria-labelledby="delete-heading">
        <h2 id="delete-heading" className="mb-2 text-lg font-semibold text-ink">
          Hapus akun
        </h2>
        <p className="mb-4 text-sm text-ink-muted">
          Akun dan semua buku Anda dihapus permanen dan tidak bisa dikembalikan. Ekspor koleksi Anda
          lebih dulu bila masih diperlukan.
        </p>
        <DeleteAccountForm email={user.email} />
      </section>
    </div>
  );
}
