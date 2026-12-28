import { useEffect, useState } from 'react';
import { findSameBooks } from './api';
import type { Book } from './types';

const TYPING_PAUSE_MS = 500;

interface SearchResult {
  title: string;
  author: string;
  books: Book[];
}

export function useSameBooks(title: string, author: string): Book[] {
  const [result, setResult] = useState<SearchResult | null>(null);

  useEffect(() => {
    if (!title || !author) return;
    let active = true;
    const timer = setTimeout(() => {
      findSameBooks({ title, author })
        .then((books) => {
          if (active) setResult({ title, author, books });
        })
        .catch(() => undefined);
    }, TYPING_PAUSE_MS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [title, author]);

  const isUpToDate = result?.title === title && result.author === author;
  return isUpToDate ? result.books : [];
}
