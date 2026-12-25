import { findSameBooks, type BookInput } from './api';

type BookIdentity = Pick<BookInput, 'title' | 'author'>;

export function isSameBook(one: BookIdentity, other: BookIdentity): boolean {
  return isSameText(one.title, other.title) && isSameText(one.author, other.author);
}

export async function confirmSecondCopy(book: BookIdentity): Promise<boolean> {
  const [existing] = await findSameBooks(book);
  return !existing || window.confirm(secondCopyQuestion(existing));
}

function isSameText(one: string, other: string): boolean {
  return one.trim().toLowerCase() === other.trim().toLowerCase();
}

function secondCopyQuestion({ title, author }: BookIdentity): string {
  return `Buku "${title}" karya ${author} sudah ada di koleksi Anda. Tetap simpan?`;
}
