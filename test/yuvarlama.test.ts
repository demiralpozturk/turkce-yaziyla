import { describe, expect, it } from 'vitest';
import { basamakDogrula, olcekliAyir, yuvarla, type YuvarlamaModu } from '../src/yuvarlama.js';

describe('yuvarla', () => {
  it.each<[YuvarlamaModu, bigint, string, number, bigint]>([
    // yarım ve üstü sıfırdan uzağa
    ['yarim-yukari', 1n, '005', 2, 101n],
    ['yarim-yukari', 1n, '004999', 2, 100n],
    ['yarim-yukari', 1n, '0050', 2, 101n],
    ['yarim-yukari', 0n, '5', 0, 1n],
    ['yarim-yukari', 2n, '5', 0, 3n],
    ['yarim-yukari', 0n, '995', 2, 100n],
    // banker yuvarlaması
    ['yarim-cift', 1n, '005', 2, 100n],
    ['yarim-cift', 1n, '015', 2, 102n],
    ['yarim-cift', 1n, '025', 2, 102n],
    ['yarim-cift', 1n, '0250', 2, 102n],
    ['yarim-cift', 1n, '0051', 2, 101n],
    ['yarim-cift', 1n, '006', 2, 101n],
    ['yarim-cift', 1n, '004', 2, 100n],
    ['yarim-cift', 2n, '5', 0, 2n],
    ['yarim-cift', 3n, '5', 0, 4n],
    // kes
    ['kes', 1n, '009', 2, 100n],
    ['kes', 1n, '999', 0, 1n],
    // yukarı
    ['yukari', 1n, '001', 2, 101n],
    ['yukari', 1n, '000', 2, 100n],
    ['yukari', 0n, '0000001', 0, 1n],
    // hata: fazla hane yoksa sorun yok
    ['hata', 1n, '010', 2, 101n],
    ['hata', 5n, '', 2, 500n],
  ])('%s(%s, "%s", %d) -> %s', (mod, tam, kesir, basamak, beklenen) => {
    expect(yuvarla(tam, kesir, basamak, mod)).toBe(beklenen);
  });

  it('varsayılan mod yarim-yukari', () => {
    expect(yuvarla(1n, '005', 2)).toBe(101n);
  });

  it("'hata' modunda fazla hane RangeError", () => {
    expect(() => yuvarla(1n, '001', 2, 'hata')).toThrow(RangeError);
  });

  it('bilinmeyen mod TypeError, fazla hane olmasa da', () => {
    expect(() => yuvarla(1n, '', 2, 'yarim' as never)).toThrow(TypeError);
  });
});

describe('olcekliAyir', () => {
  it.each<[bigint, number, bigint, string]>([
    [5n, 2, 0n, '05'],
    [101n, 2, 1n, '01'],
    [125050n, 2, 1250n, '50'],
    [7n, 0, 7n, ''],
    [0n, 3, 0n, '000'],
  ])('(%s, %d) -> %s, "%s"', (olcekli, basamak, tam, kesir) => {
    expect(olcekliAyir(olcekli, basamak)).toEqual({ tam, kesir });
  });
});

describe('basamakDogrula', () => {
  it('geçerli değeri döndürür, geçersizde RangeError', () => {
    expect(basamakDogrula(2, 'x', 6)).toBe(2);
    expect(basamakDogrula(0, 'x', 6)).toBe(0);
    expect(() => basamakDogrula(7, 'x', 6)).toThrow(RangeError);
    expect(() => basamakDogrula(Number.NaN, 'x', 6)).toThrow(RangeError);
  });
});
