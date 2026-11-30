import { describe, expect, it } from 'vitest';
import { siraSayisi as sira, UST_SINIR } from '../src/index.js';

describe('siraSayisi', () => {
  it.each<[number | bigint, string]>([
    [0, 'sıfırıncı'],
    [1, 'birinci'],
    [2, 'ikinci'],
    [3, 'üçüncü'],
    [4, 'dördüncü'],
    [5, 'beşinci'],
    [6, 'altıncı'],
    [7, 'yedinci'],
    [8, 'sekizinci'],
    [9, 'dokuzuncu'],
    [10, 'onuncu'],
    [11, 'on birinci'],
    [14, 'on dördüncü'],
    [20, 'yirminci'],
    [23, 'yirmi üçüncü'],
    [30, 'otuzuncu'],
    [40, 'kırkıncı'],
    [50, 'ellinci'],
    [60, 'altmışıncı'],
    [70, 'yetmişinci'],
    [80, 'sekseninci'],
    [90, 'doksanıncı'],
    [99, 'doksan dokuzuncu'],
    [100, 'yüzüncü'],
    [101, 'yüz birinci'],
    [200, 'iki yüzüncü'],
    [1000, 'bininci'],
    [1001, 'bin birinci'],
    [2000, 'iki bininci'],
    [1_000_000, 'bir milyonuncu'],
    [1_000_000_000, 'bir milyarıncı'],
    [1_000_000_000_000, 'bir trilyonuncu'],
    [10n ** 15n, 'bir katrilyonuncu'],
    [10n ** 18n, 'bir kentilyonuncu'],
    [10n ** 21n, 'bir seksilyonuncu'],
    [10n ** 24n, 'bir septilyonuncu'],
    [10n ** 27n, 'bir oktilyonuncu'],
    [10n ** 30n, 'bir nonilyonuncu'],
    [10n ** 33n, 'bir desilyonuncu'],
  ])('%s -> %s', (n, beklenen) => {
    expect(sira(n)).toBe(beklenen);
  });

  it('kısa yazım', () => {
    expect(sira(1, { kisa: true })).toBe('1.');
    expect(sira(23, { kisa: true })).toBe('23.');
    expect(sira('1000', { kisa: true })).toBe('1000.');
    expect(sira(10n ** 18n, { kisa: true })).toBe('1000000000000000000.');
    expect(sira('5.0', { kisa: true })).toBe('5.');
  });

  it('harf ve bitişik yazım', () => {
    expect(sira(21, { harf: 'buyuk' })).toBe('YİRMİ BİRİNCİ');
    expect(sira(6, { harf: 'buyuk' })).toBe('ALTINCI');
    expect(sira(1001, { harf: 'baslik' })).toBe('Bin Birinci');
    expect(sira(1001, { harf: 'baslik', bitisik: true })).toBe('BinBirinci');
  });

  it('metin ve bigint girdisi, eksi sıfır', () => {
    expect(sira('42')).toBe('kırk ikinci');
    expect(sira(42n)).toBe('kırk ikinci');
    expect(sira(-0)).toBe('sıfırıncı');
  });

  it('geçersiz girdi', () => {
    expect(() => sira(-1)).toThrow(RangeError);
    expect(() => sira(-1n)).toThrow(RangeError);
    expect(() => sira(1.5)).toThrow(RangeError);
    expect(() => sira('2,5')).toThrow(RangeError);
    expect(() => sira(UST_SINIR)).toThrow(RangeError);
    expect(() => sira(UST_SINIR, { kisa: true })).toThrow(RangeError);
    expect(() => sira('abc')).toThrow(TypeError);
    expect(() => sira(Number.NaN)).toThrow(RangeError);
  });
});
