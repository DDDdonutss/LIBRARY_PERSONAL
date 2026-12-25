'use client';

import { useRouter } from 'next/navigation';
import { BackToBookListLink } from '@/components/BackToBookListLink';
import { BookForm } from '@/components/BookForm';
import { ErrorAlert } from '@/components/ErrorAlert';
import { createBook } from '@/lib/api';
import { EMPTY_BOOK_VALUES, toBookInput, type BookFormValues } from '@/lib/bookInput';
import { BOOK_LIST_PATH } from '@/lib/bookListQuery';
import { confirmSecondCopy } from '@/lib/sameBook';
import { cardClass } from '@/lib/ui';
import { useCategories } from '@/lib/useCategories';

export default function NewBookPage() {
  const router = useRouter();
  const { categories, errors: categoryErrors } = useCategories();

  async function handleCreate(values: BookFormValues) {
    const input = toBookInput(values);
    if (!(await confirmSecondCopy(input))) return;

    await createBook(input);
    router.push(BOOK_LIST_PATH);
  }

  return (
    <div className="max-w-xl space-y-6">
      <BackToBookListLink />
      <h1 className="text-2xl font-semibold text-ink">Tambah Buku</h1>
      <ErrorAlert messages={categoryErrors} />
      <div className={cardClass}>
        <BookForm
          initialValues={EMPTY_BOOK_VALUES}
          categories={categories}
          submitLabel="Simpan buku"
          onSubmit={handleCreate}
        />
      </div>
    </div>
  );
}
