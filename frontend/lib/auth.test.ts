import { afterEach, describe, expect, it, vi } from 'vitest';
import { endSession } from './auth';

function stubBrowser() {
  const removeItem = vi.fn();
  const replace = vi.fn();
  vi.stubGlobal('window', {
    location: { replace },
    localStorage: { removeItem },
    dispatchEvent: vi.fn(),
  });
  return { removeItem, replace };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('endSession', () => {
  it('menghapus token lalu membuka Masuk dengan alasannya', () => {
    const { removeItem, replace } = stubBrowser();

    endSession({ reason: 'password-changed' });

    expect(removeItem).toHaveBeenCalledWith('accessToken');
    expect(replace).toHaveBeenCalledWith('/login?reason=password-changed');
  });

  it('menyertakan alamat untuk kembali setelah masuk lagi', () => {
    const { replace } = stubBrowser();

    endSession({ reason: 'expired', next: '/books?page=2' });

    expect(replace).toHaveBeenCalledWith('/login?next=%2Fbooks%3Fpage%3D2&reason=expired');
  });
});
