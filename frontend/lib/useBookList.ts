import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { errorMessages, getBooks } from './api';
import { bookListHref, type BookListQuery } from './bookListQuery';
import type { BooksPerPage } from './booksPerPage';
import type { Book, BookList } from './types';

interface LoadedList {
  href: string;
  list?: BookList;
  errors?: string[];
}

interface BookListState {
  list: BookList | undefined;
  errors: string[] | undefined;
  reloadCount: number;
  reload: () => void;
  replaceBook: (updated: Book) => void;
}

export function useBookList(query: BookListQuery, booksPerPage: BooksPerPage): BookListState {
  const router = useRouter();
  const [loaded, setLoaded] = useState<LoadedList | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const current = loaded?.href === bookListHref(query) ? loaded : null;

  useEffect(() => {
    let active = true;
    const href = bookListHref(query);
    getBooks(query, booksPerPage)
      .then((list) => {
        if (!active) return;
        if (isPastLastPage(list, query.page)) {
          router.replace(bookListHref({ ...query, page: list.meta.totalPages }));
          return;
        }
        setLoaded({ href, list });
      })
      .catch((error: unknown) => {
        if (active) setLoaded({ href, errors: errorMessages(error) });
      });
    return () => {
      active = false;
    };
  }, [query, booksPerPage, reloadCount, router]);

  function reload() {
    setReloadCount((count) => count + 1);
  }

  function replaceBook(updated: Book) {
    setLoaded((state) =>
      state?.list ? { ...state, list: withBook(state.list, updated) } : state,
    );
  }

  return { list: current?.list, errors: current?.errors, reloadCount, reload, replaceBook };
}

function isPastLastPage(list: BookList, page: number): boolean {
  return list.data.length === 0 && list.meta.totalPages > 0 && page > list.meta.totalPages;
}

function withBook(list: BookList, updated: Book): BookList {
  return { ...list, data: list.data.map((book) => (book.id === updated.id ? updated : book)) };
}
