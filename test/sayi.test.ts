import { describe, expect, it } from 'vitest';
import { sayiyiYaziyaCevir as yaz, UST_SINIR } from '../src/index.js';

const MAKS_SAFE =
  'dokuz katrilyon yedi trilyon yüz doksan dokuz milyar iki yüz elli dört milyon yedi yüz kırk bin dokuz yüz doksan bir';
const ON_UZERI_ON_SEKIZ_EKSI_BIR =
  'dokuz yüz doksan dokuz katrilyon dokuz yüz doksan dokuz trilyon dokuz yüz doksan dokuz milyar ' +
  'dokuz yüz doksan dokuz milyon dokuz yüz doksan dokuz bin dokuz yüz doksan dokuz';

describe('sayiyiYaziyaCevir: tam sayılar', () => {
  it.each<[number, string]>([
    [0, 'sıfır'],
    [1, 'bir'],
    [2, 'iki'],
    [3, 'üç'],
    [4, 'dört'],
    [5, 'beş'],
    [6, 'altı'],
    [7, 'yedi'],
    [8, 'sekiz'],
    [9, 'dokuz'],
    [10, 'on'],
    [11, 'on bir'],
    [19, 'on dokuz'],
    [20, 'yirmi'],
    [21, 'yirmi bir'],
    [30, 'otuz'],
    [40, 'kırk'],
    [50, 'elli'],
    [60, 'altmış'],
    [70, 'yetmiş'],
    [80, 'seksen'],
    [90, 'doksan'],
    [99, 'doksan dokuz'],
    [100, 'yüz'],
    [101, 'yüz bir'],
    [110, 'yüz on'],
    [111, 'yüz on bir'],
    [200, 'iki yüz'],
    [999, 'dokuz yüz doksan dokuz'],
    [1000, 'bin'],
    [1001, 'bin bir'],
    [1010, 'bin on'],
    [1100, 'bin yüz'],
    [1250, 'bin iki yüz elli'],
    [1984, 'bin dokuz yüz seksen dört'],
    [2000, 'iki bin'],
    [2026, 'iki bin yirmi altı'],
    [10_000, 'on bin'],
    [11_000, 'on bir bin'],
    [100_000, 'yüz bin'],
    [101_000, 'yüz bir bin'],
    [999_999, 'dokuz yüz doksan dokuz bin dokuz yüz doksan dokuz'],
    [1_000_000, 'bir milyon'],
    [1_000_001, 'bir milyon bir'],
    [1_001_000, 'bir milyon bin'],
    [1_100_000, 'bir milyon yüz bin'],
    [2_500_000, 'iki milyon beş yüz bin'],
    [1_000_000_000, 'bir milyar'],
    [1_001_001_001, 'bir milyar bir milyon bin bir'],
    [1_000_000_000_000, 'bir trilyon'],
    [1_000_000_000_000_000, 'bir katrilyon'],
    [Number.MAX_SAFE_INTEGER, MAKS_SAFE],
  ])('%d -> %s', (n, beklenen) => {
    expect(yaz(n)).toBe(beklenen);
  });

  it('"bir bin" ve "bir yüz" asla üretmez (ama "on bir bin", "yüz bir bin" doğru)', () => {
    const onlarVeYuz = new Set(['on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan', 'yüz']);
    for (let n = 1; n <= 300_000; n += 13) {
      const k = yaz(n).split(' ');
      k.forEach((kelime, i) => {
        if (kelime !== 'bir') return;
        expect(k[i + 1]).not.toBe('yüz');
        if (k[i + 1] === 'bin') expect(onlarVeYuz.has(k[i - 1] as string)).toBe(true);
      });
    }
  });

  it('bigint ile 10^18 - 1 ve üstü', () => {
    expect(yaz(10n ** 18n - 1n)).toBe(ON_UZERI_ON_SEKIZ_EKSI_BIR);
    expect(yaz(10n ** 18n)).toBe('bir kentilyon');
    expect(yaz(10n ** 21n)).toBe('bir seksilyon');
    expect(yaz(10n ** 24n)).toBe('bir septilyon');
    expect(yaz(10n ** 27n)).toBe('bir oktilyon');
    expect(yaz(10n ** 30n)).toBe('bir nonilyon');
    expect(yaz(10n ** 33n)).toBe('bir desilyon');
    expect(yaz(UST_SINIR - 1n)).toMatch(/^dokuz yüz doksan dokuz desilyon dokuz yüz doksan dokuz nonilyon .* dokuz yüz doksan dokuz$/);
  });

  it('metin ile 10^18 - 1', () => {
    expect(yaz('999999999999999999')).toBe(ON_UZERI_ON_SEKIZ_EKSI_BIR);
    expect(yaz('999.999.999.999.999.999')).toBe(ON_UZERI_ON_SEKIZ_EKSI_BIR);
  });

  it('üst sınır 10^36', () => {
    expect(UST_SINIR).toBe(10n ** 36n);
    expect(() => yaz(UST_SINIR)).toThrow(RangeError);
    expect(() => yaz(-UST_SINIR)).toThrow(RangeError);
  });

  it('2^53 üstü number güvenli değil: hata, bigint/metin ile çalışır', () => {
    expect(() => yaz(2 ** 53)).toThrow(RangeError);
    expect(() => yaz(1e21)).toThrow(/bigint ya da metin/);
    expect(yaz(2n ** 53n + 1n)).toBe(
      'dokuz katrilyon yedi trilyon yüz doksan dokuz milyar iki yüz elli dört milyon yedi yüz kırk bin dokuz yüz doksan üç',
    );
  });

  it('number, bigint ve metin aynı sonucu verir', () => {
    for (const n of [0, 7, 42, 1000, 1001, 65_536, 1_000_000, 123_456_789]) {
      expect(yaz(BigInt(n))).toBe(yaz(n));
      expect(yaz(String(n))).toBe(yaz(n));
    }
  });
});

describe('sayiyiYaziyaCevir: negatif sayılar', () => {
  it.each<[number | bigint | string, string]>([
    [-1, 'eksi bir'],
    [-15, 'eksi on beş'],
    [-1250, 'eksi bin iki yüz elli'],
    [-1_000_000, 'eksi bir milyon'],
    [-(10n ** 18n), 'eksi bir kentilyon'],
    ['-42', 'eksi kırk iki'],
    ['−5', 'eksi beş'],
    [-0.5, 'eksi sıfır virgül beş'],
  ])('%s -> %s', (n, beklenen) => {
    expect(yaz(n)).toBe(beklenen);
  });

  it('eksi sıfır "eksi" almaz', () => {
    expect(yaz(-0)).toBe('sıfır');
    expect(yaz('-0')).toBe('sıfır');
    expect(yaz('-0.000')).toBe('sıfır');
    expect(yaz(0n)).toBe('sıfır');
  });
});

describe('sayiyiYaziyaCevir: ondalıklar', () => {
  it.each<[number | string, string]>([
    [0.05, 'sıfır virgül sıfır beş'],
    [0.5, 'sıfır virgül beş'],
    [0.1, 'sıfır virgül bir'],
    [1.005, 'bir virgül sıfır sıfır beş'],
    [3.14, 'üç virgül on dört'],
    [3.05, 'üç virgül sıfır beş'],
    [1250.75, 'bin iki yüz elli virgül yetmiş beş'],
    ['2.50', 'iki virgül beş'],
    ['2,50', 'iki virgül beş'],
    ['10.0000', 'on'],
    [1e-7, 'sıfır virgül sıfır sıfır sıfır sıfır sıfır sıfır bir'],
    ['1.5e-3', 'sıfır virgül sıfır sıfır on beş'],
    [0.1 + 0.2, 'sıfır virgül otuz katrilyon dört'],
  ])('%s -> %s', (n, beklenen) => {
    expect(yaz(n)).toBe(beklenen);
  });

  it("'tam' okunuşu", () => {
    const tam = (n: number | string) => yaz(n, { ondalikStili: 'tam' });
    expect(tam(3.05)).toBe('üç tam yüzde beş');
    expect(tam(0.5)).toBe('sıfır tam onda beş');
    expect(tam(3.125)).toBe('üç tam binde yüz yirmi beş');
    expect(tam(0.0001)).toBe('sıfır tam on binde bir');
    expect(tam(0.00001)).toBe('sıfır tam yüz binde bir');
    expect(tam(0.000001)).toBe('sıfır tam milyonda bir');
    expect(tam('0.0000001')).toBe('sıfır tam on milyonda bir');
    expect(tam('0.000000001')).toBe('sıfır tam milyarda bir');
    expect(tam(1.2345678)).toBe('bir tam on milyonda iki milyon üç yüz kırk beş bin altı yüz yetmiş sekiz');
    expect(tam(-2.5)).toBe('eksi iki tam onda beş');
    expect(tam(42)).toBe('kırk iki');
    expect(tam(`0.${'0'.repeat(34)}1`)).toBe('sıfır tam yüz desilyonda bir');
    expect(() => tam(`0.${'0'.repeat(35)}1`)).toThrow(RangeError);
  });

  it('ondalikBasamak ile yuvarlama ve sabit hane', () => {
    expect(yaz(2.5, { ondalikBasamak: 2 })).toBe('iki virgül elli');
    expect(yaz(2.005, { ondalikBasamak: 2 })).toBe('iki virgül sıfır bir');
    expect(yaz(1.005, { ondalikBasamak: 2 })).toBe('bir virgül sıfır bir');
    expect(yaz(2.001, { ondalikBasamak: 2 })).toBe('iki');
    expect(yaz(2.999, { ondalikBasamak: 2 })).toBe('üç');
    expect(yaz(-0.001, { ondalikBasamak: 2 })).toBe('sıfır');
    expect(yaz(2.5, { ondalikBasamak: 0 })).toBe('üç');
    expect(yaz(0.1 + 0.2, { ondalikBasamak: 2 })).toBe('sıfır virgül otuz');
    expect(yaz(1.005, { ondalikBasamak: 2, yuvarlama: 'yarim-cift' })).toBe('bir');
    expect(yaz(1.015, { ondalikBasamak: 2, yuvarlama: 'yarim-cift' })).toBe('bir virgül sıfır iki');
    expect(yaz(1.009, { ondalikBasamak: 2, yuvarlama: 'kes' })).toBe('bir');
    expect(yaz(2.5, { ondalikBasamak: 2, ondalikStili: 'tam' })).toBe('iki tam yüzde elli');
    expect(() => yaz(1.001, { ondalikBasamak: 2, yuvarlama: 'hata' })).toThrow(RangeError);
  });
});

describe('sayiyiYaziyaCevir: harf ve bitişik yazım', () => {
  it('büyük harf Türkçe kurallarıyla', () => {
    expect(yaz(1001, { harf: 'buyuk' })).toBe('BİN BİR');
    expect(yaz(2, { harf: 'buyuk' })).toBe('İKİ');
    expect(yaz(6, { harf: 'buyuk' })).toBe('ALTI');
    expect(yaz(40, { harf: 'buyuk' })).toBe('KIRK');
    expect(yaz(64, { harf: 'buyuk' })).toBe('ALTMIŞ DÖRT');
    expect(yaz(3.05, { harf: 'buyuk' })).toBe('ÜÇ VİRGÜL SIFIR BEŞ');
  });

  it('başlık harfi', () => {
    expect(yaz(1250, { harf: 'baslik' })).toBe('Bin İki Yüz Elli');
    expect(yaz(-6, { harf: 'baslik' })).toBe('Eksi Altı');
    expect(yaz(3.05, { harf: 'baslik', ondalikStili: 'tam' })).toBe('Üç Tam Yüzde Beş');
  });

  it('bitişik yazım', () => {
    expect(yaz(1250, { bitisik: true })).toBe('binikiyüzelli');
    expect(yaz(1250, { bitisik: true, harf: 'baslik' })).toBe('BinİkiYüzElli');
    expect(yaz(1250, { bitisik: true, harf: 'buyuk' })).toBe('BİNİKİYÜZELLİ');
    expect(yaz(1250, { bitisik: false, harf: 'kucuk' })).toBe('bin iki yüz elli');
  });
});

describe('sayiyiYaziyaCevir: metin girdisi', () => {
  it.each<[string, string]>([
    ['1250', 'bin iki yüz elli'],
    ['  +42 ', 'kırk iki'],
    ['007', 'yedi'],
    ['1e3', 'bin'],
    ['1E+6', 'bir milyon'],
    ['12e-1', 'bir virgül iki'],
    ['1.25e1', 'on iki virgül beş'],
    ['-2.5e-2', 'eksi sıfır virgül sıfır yirmi beş'],
    ['1.250,50', 'bin iki yüz elli virgül beş'],
    ['1,250.50', 'bin iki yüz elli virgül beş'],
    ['1.250.000', 'bir milyon iki yüz elli bin'],
    ['1,250,000', 'bir milyon iki yüz elli bin'],
    ['12.5', 'on iki virgül beş'],
    ['0.125', 'sıfır virgül yüz yirmi beş'],
    ['0,125', 'sıfır virgül yüz yirmi beş'],
    ['1234.567', 'bin iki yüz otuz dört virgül beş yüz altmış yedi'],
  ])('"%s" -> %s', (girdi, beklenen) => {
    expect(yaz(girdi)).toBe(beklenen);
  });

  it('belirsiz "1.250" tahmin edilmez', () => {
    expect(() => yaz('1.250')).toThrow(TypeError);
    expect(() => yaz('12,500')).toThrow(/Belirsiz/);
    expect(yaz('1.250', { ondalikAyirici: ',' })).toBe('bin iki yüz elli');
    expect(yaz('1.250', { ondalikAyirici: '.' })).toBe('bir virgül yirmi beş');
    expect(yaz('1,250', { ondalikAyirici: ',' })).toBe('bir virgül yirmi beş');
    expect(yaz('1.250,5', { ondalikAyirici: ',' })).toBe('bin iki yüz elli virgül beş');
  });
});

describe('sayiyiYaziyaCevir: geçersiz girdi', () => {
  it.each<[unknown]>([[null], [undefined], [{}], [[]], [true], [Symbol('x')]])('%s -> TypeError', (girdi) => {
    expect(() => yaz(girdi as number)).toThrow(TypeError);
  });

  it.each<[number]>([[Number.NaN], [Number.POSITIVE_INFINITY], [Number.NEGATIVE_INFINITY]])('%s -> RangeError', (n) => {
    expect(() => yaz(n)).toThrow(RangeError);
  });

  it.each<[string]>([
    [''],
    ['   '],
    ['abc'],
    ['12a'],
    ['-'],
    ['+-5'],
    ['1.'],
    ['.5'],
    ['1,,2'],
    ['1.2.3,4.5'],
    ['1,2,3.4'],
    ['01.250.000'],
    ['1.25.000'],
  ])('"%s" -> TypeError', (girdi) => {
    expect(() => yaz(girdi)).toThrow(TypeError);
  });

  it('ondalikAyirici verilince diğer karakter yalnızca binlik ayırıcıdır', () => {
    expect(() => yaz('1.5', { ondalikAyirici: ',' })).toThrow(TypeError);
    expect(() => yaz('1,5,0', { ondalikAyirici: ',' })).toThrow(TypeError);
    expect(() => yaz('1,5.0', { ondalikAyirici: ',' })).toThrow(TypeError);
  });

  it('çok büyük üs', () => {
    expect(() => yaz('1e5000')).toThrow(RangeError);
    expect(() => yaz('1e-5000')).toThrow(RangeError);
  });

  it('geçersiz seçenekler', () => {
    expect(() => yaz(1, { harf: 'BUYUK' as never })).toThrow(TypeError);
    expect(() => yaz(1, { ondalikStili: 'nokta' as never })).toThrow(TypeError);
    expect(() => yaz(1, { ondalikAyirici: ';' as never })).toThrow(TypeError);
    expect(() => yaz(1, { ondalikBasamak: -1 })).toThrow(RangeError);
    expect(() => yaz(1, { ondalikBasamak: 1.5 })).toThrow(RangeError);
    expect(() => yaz(1, { ondalikBasamak: 21 })).toThrow(RangeError);
    expect(() => yaz(1, { ondalikBasamak: 2, yuvarlama: 'banker' as never })).toThrow(TypeError);
  });
});
