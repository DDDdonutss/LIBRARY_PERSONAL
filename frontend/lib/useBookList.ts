import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { errorMessages, getAllBooks, getBooks } from './api';
import { bookListHref, type BookListQuery } from './bookListQuery';
import {
  EMPTY_SELECTION,
  refreshSelected,
  selectBooks,
  type BookSelection,
  type SelectionChange,
} from './bookSelection';
import type { BooksPerPage } from './booksPerPage';
import type { Book, BookList } from './types';

interface LoadedList {
  href: string;
  list?: BookList;
  errors?: string[];
  selection: BookSelection;
}

interface BookListState {
  list: BookList | undefined;
  errors: string[] | undefined;
  selection: BookSelection;
  reloadCount: number;
  reload: () => void;
  replaceBook: (updated: Book) => void;
  changeSelection: (change: SelectionChange) => void;
  selectWholeList: () => Promise<void>;
}

export function useBookList(query: BookListQuery, booksPerPage: BooksPerPage): BookListState {
  const router = useRouter();
  const [loaded, setLoaded] = useState<LoadedList | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const href = bookListHref(query);
  const current = loaded?.href === href ? loaded : null;

  useEffect(() => {
    let active = true;
    getBooks(query, booksPerPage)
      .then((list) => {
        if (!active) return;
        if (isPastLastPage(list, query.page)) {
          router.replace(bookListHref({ ...query, page: list.meta.totalPages }));
          return;
        }
        setLoaded({ href, list, selection: EMPTY_SELECTION });
      })
      .catch((error: unknown) => {
        if (!active) return;
        setLoaded({ href, errors: errorMessages(error), selection: EMPTY_SELECTION });
      });
    return () => {
      active = false;
    };
  }, [query, href, booksPerPage, reloadCount, router]);

  function reload() {
    setReloadCount((count) => count + 1);
  }

  function replaceBook(updated: Book) {
    setLoaded((state) =>
      state?.list
        ? {
            ...state,
            list: withBook(state.list, updated),
            selection: refreshSelected(state.selection, updated),
          }
        : state,
    );
  }

  function changeSelection(change: SelectionChange) {
    setLoaded((state) => state && { ...state, selection: change(state.selection) });
  }

  async function selectWholeList() {
    const books = await getAllBooks(query);
    setLoaded((state) =>
      state?.href === href ? { ...state, selection: selectBooks(books) } : state,
    );
  }

  return {
    list: current?.list,
    errors: current?.errors,
    selection: current?.selection ?? EMPTY_SELECTION,
    reloadCount,
    reload,
    replaceBook,
    changeSelection,
    selectWholeList,
  };
}

function isPastLastPage(list: BookList, page: number): boolean {
  return list.data.length === 0 && list.meta.totalPages > 0 && page > list.meta.totalPages;
}

function withBook(list: BookList, updated: Book): BookList {
  return { ...list, data: list.data.map((book) => (book.id === updated.id ? updated : book)) };
}
