import { afterEach, describe, expect, it, vi } from 'vitest';

// tlFormat binlik biçimleyiciyi ilk çağrıda önbelleğe aldığı için her test modülü yeniden yükler.
async function tazeTlFormat() {
  vi.resetModules();
  return (await import('../src/format.js')).tlFormat;
}

describe('tlFormat: Intl olmayan ya da tr-TR verisi eksik ortamlar', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('Intl.NumberFormat hata verirse elle gruplar', async () => {
    vi.spyOn(Intl, 'NumberFormat').mockImplementation(
      class {
        constructor() {
          throw new Error('Intl yok');
        }
      } as never,
    );
    const tlFormat = await tazeTlFormat();
    expect(tlFormat(1234567.5)).toBe('1.234.567,50 ₺');
    expect(tlFormat(999)).toBe('999,00 ₺');
  });

  it('tr-TR verisi yoksa (ör. "1,234,567") elle gruplar', async () => {
    vi.spyOn(Intl, 'NumberFormat').mockImplementation(
      class {
        format() {
          return '1,234,567';
        }
      } as never,
    );
    const tlFormat = await tazeTlFormat();
    expect(tlFormat(1234567.5)).toBe('1.234.567,50 ₺');
  });

  it('gerçek Intl ile aynı sonucu verir', async () => {
    const tlFormat = await tazeTlFormat();
    expect(tlFormat(1234567.5)).toBe('1.234.567,50 ₺');
  });
});
