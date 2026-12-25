import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { findSameBooks } from './api';
import { confirmSecondCopy, isSameBook } from './sameBook';
import type { Book } from './types';

vi.mock('./api', () => ({ findSameBooks: vi.fn() }));

const CLEAN_CODE = { title: 'Clean Code', author: 'Robert C. Martin' };

describe('isSameBook', () => {
  it.each([
    { title: 'Clean Code', author: 'Robert C. Martin' },
    { title: '  clean code ', author: 'ROBERT C. MARTIN ' },
  ])('huruf besar/kecil dan spasi di tepi diabaikan: %j', (other) => {
    expect(isSameBook(CLEAN_CODE, other)).toBe(true);
  });

  it.each([
    { title: 'Clean Coder', author: 'Robert C. Martin' },
    { title: 'Clean Code', author: 'Martin Fowler' },
  ])('judul atau penulis berbeda berarti buku lain: %j', (other) => {
    expect(isSameBook(CLEAN_CODE, other)).toBe(false);
  });
});

describe('confirmSecondCopy', () => {
  const confirm = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('window', { confirm });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it('buku yang belum ada disimpan tanpa bertanya', async () => {
    vi.mocked(findSameBooks).mockResolvedValue([]);

    await expect(confirmSecondCopy(CLEAN_CODE)).resolves.toBe(true);
    expect(findSameBooks).toHaveBeenCalledWith(CLEAN_CODE);
    expect(confirm).not.toHaveBeenCalled();
  });

  it.each([true, false])('buku yang sudah ada: jawaban pengguna (%s) menentukan', async (answer) => {
    vi.mocked(findSameBooks).mockResolvedValue([CLEAN_CODE as Book]);
    confirm.mockReturnValue(answer);

    await expect(confirmSecondCopy({ ...CLEAN_CODE, title: 'clean code' })).resolves.toBe(answer);
    expect(confirm).toHaveBeenCalledWith(
      'Buku "Clean Code" karya Robert C. Martin sudah ada di koleksi Anda. Tetap simpan?',
    );
  });
});
