import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { PARA_BIRIMLERI, paraYaziyla as para, tlFormat } from '../src/index.js';

describe('paraYaziyla: TRY', () => {
  it.each<[number | bigint | string, string]>([
    [1250.3, 'bin iki yüz elli Türk lirası otuz kuruş'],
    [0, 'sıfır Türk lirası'],
    [1, 'bir Türk lirası'],
    [10, 'on Türk lirası'],
    [100, 'yüz Türk lirası'],
    [1000, 'bin Türk lirası'],
    [1001.01, 'bin bir Türk lirası bir kuruş'],
    [1_000_000, 'bir milyon Türk lirası'],
    [1_000_000_000, 'bir milyar Türk lirası'],
    [0.5, 'elli kuruş'],
    [0.05, 'beş kuruş'],
    [0.01, 'bir kuruş'],
    ['0,50', 'elli kuruş'],
    ['1.250.000,75', 'bir milyon iki yüz elli bin Türk lirası yetmiş beş kuruş'],
    [10n ** 18n, 'bir kentilyon Türk lirası'],
    ['999999999999999999.99', 'dokuz yüz doksan dokuz katrilyon dokuz yüz doksan dokuz trilyon dokuz yüz doksan dokuz milyar dokuz yüz doksan dokuz milyon dokuz yüz doksan dokuz bin dokuz yüz doksan dokuz Türk lirası doksan dokuz kuruş'],
    [-1250.3, 'eksi bin iki yüz elli Türk lirası otuz kuruş'],
  ])('%s -> %s', (tutar, beklenen) => {
    expect(para(tutar)).toBe(beklenen);
  });

  it('kuruşa yuvarlama ondalık metin üzerinde: 1.005 -> 1,01', () => {
    expect(para(1.005)).toBe('bir Türk lirası bir kuruş');
    expect(para(-1.005)).toBe('eksi bir Türk lirası bir kuruş');
    expect(para(0.995)).toBe('bir Türk lirası');
    expect(para(0.994)).toBe('doksan dokuz kuruş');
    expect(para(0.004)).toBe('sıfır Türk lirası');
    expect(para(-0.004)).toBe('sıfır Türk lirası');
    expect(para(1.0049999)).toBe('bir Türk lirası');
  });

  it('yuvarlama modları', () => {
    expect(para(1.005, { yuvarlama: 'yarim-cift' })).toBe('bir Türk lirası');
    expect(para(1.015, { yuvarlama: 'yarim-cift' })).toBe('bir Türk lirası iki kuruş');
    expect(para(1.009, { yuvarlama: 'kes' })).toBe('bir Türk lirası');
    expect(para(1.001, { yuvarlama: 'yukari' })).toBe('bir Türk lirası bir kuruş');
    expect(para(1.25, { yuvarlama: 'hata' })).toBe('bir Türk lirası yirmi beş kuruş');
    expect(() => para(1.255, { yuvarlama: 'hata' })).toThrow(RangeError);
    expect(() => para(1, { yuvarlama: 'aşağı' as never })).toThrow(TypeError);
  });

  it('sıfır birimleri yazma seçenekleri', () => {
    expect(para(1250, { sifirAltBirim: true })).toBe('bin iki yüz elli Türk lirası sıfır kuruş');
    expect(para(0.5, { sifirAnaBirim: true })).toBe('sıfır Türk lirası elli kuruş');
    expect(para(0, { sifirAltBirim: true })).toBe('sıfır Türk lirası sıfır kuruş');
  });

  it('harf ve bitişik yazım', () => {
    expect(para(1250.3, { harf: 'baslik' })).toBe('Bin İki Yüz Elli Türk Lirası Otuz Kuruş');
    expect(para(1250.3, { harf: 'buyuk' })).toBe('BİN İKİ YÜZ ELLİ TÜRK LİRASI OTUZ KURUŞ');
    expect(para(1250.3, { harf: 'baslik', bitisik: true })).toBe('BinİkiYüzElli Türk Lirası Otuz Kuruş');
    expect(para(1250.3, { bitisik: true })).toBe('binikiyüzelli Türk lirası otuz kuruş');
  });

  it('fatura kalıbı: YALNIZ ... TL ... KR', () => {
    expect(para(1250.3, { stil: 'fatura' })).toBe('YALNIZ BİNİKİYÜZELLİ TL OTUZ KR');
    expect(para(1250, { stil: 'fatura' })).toBe('YALNIZ BİNİKİYÜZELLİ TL');
    expect(para(0.75, { stil: 'fatura' })).toBe('YALNIZ YETMİŞBEŞ KR');
    expect(para(1250.3, { stil: 'fatura', bitisik: false })).toBe('YALNIZ BİN İKİ YÜZ ELLİ TL OTUZ KR');
    expect(para(1250.3, { stil: 'fatura', harf: 'baslik' })).toBe('Yalnız BinİkiYüzElli TL Otuz KR');
    expect(para(1250.3, { stil: 'fatura', harf: undefined })).toBe('YALNIZ BİNİKİYÜZELLİ TL OTUZ KR');
    expect(para(1250.3, { stil: 'fatura', onEk: '#', sonEk: '#' })).toBe('#YALNIZ BİNİKİYÜZELLİ TL OTUZ KR#');
    expect(para(1250.3, { stil: 'fatura', kisaltma: false, bitisik: false })).toBe(
      'YALNIZ BİN İKİ YÜZ ELLİ TÜRK LİRASI OTUZ KURUŞ',
    );
  });

  it('yalnız ve kısaltma ayrı ayrı', () => {
    expect(para(1250.3, { yalniz: true })).toBe('yalnız bin iki yüz elli Türk lirası otuz kuruş');
    expect(para(1250.3, { kisaltma: true })).toBe('bin iki yüz elli TL otuz KR');
    expect(para(-5, { yalniz: true, harf: 'baslik' })).toBe('Yalnız Eksi Beş Türk Lirası');
    expect(para(1000, { harf: 'baslik', sonEk: 'dır' })).toBe('Bin Türk Lirasıdır');
  });
});

describe('paraYaziyla: diğer para birimleri', () => {
  it('USD, EUR, GBP', () => {
    expect(para(99.9, { paraBirimi: 'USD' })).toBe('doksan dokuz Amerikan doları doksan sent');
    expect(para(99.9, { paraBirimi: 'USD', harf: 'baslik' })).toBe('Doksan Dokuz Amerikan Doları Doksan Sent');
    expect(para(12.5, { paraBirimi: 'EUR', harf: 'baslik' })).toBe('On İki Avro Elli Sent');
    expect(para(3.07, { paraBirimi: 'GBP' })).toBe('üç İngiliz sterlini yedi peni');
    expect(para(3.07, { paraBirimi: 'GBP', harf: 'buyuk' })).toBe('ÜÇ İNGİLİZ STERLİNİ YEDİ PENİ');
    expect(para(1500, { paraBirimi: 'USD', stil: 'fatura' })).toBe('YALNIZ BİNBEŞYÜZ USD');
  });

  it('kodlar büyük/küçük harf duyarsız, TL = TRY', () => {
    expect(para(5, { paraBirimi: 'TL' })).toBe('beş Türk lirası');
    expect(para(5, { paraBirimi: 'tl' as never })).toBe('beş Türk lirası');
    expect(para(5, { paraBirimi: 'usd' as never })).toBe('beş Amerikan doları');
  });

  it('kendi para biriminiz', () => {
    const yen = { ana: 'Japon yeni', altBasamak: 0 };
    expect(para(1250.5, { paraBirimi: yen })).toBe('bin iki yüz elli bir Japon yeni');
    expect(para(0, { paraBirimi: yen })).toBe('sıfır Japon yeni');
    expect(para(3, { paraBirimi: yen, kisaltma: true })).toBe('üç Japon yeni');

    const dinar = { ana: 'Kuveyt dinarı', alt: 'fils', altBasamak: 3 };
    expect(para(1.2345, { paraBirimi: dinar })).toBe('bir Kuveyt dinarı iki yüz otuz beş fils');

    const lira = { ...PARA_BIRIMLERI.TRY, ana: 'lira' };
    expect(para(2.5, { paraBirimi: lira })).toBe('iki lira elli kuruş');
    expect(para(2.5, { paraBirimi: { ana: 'frank', alt: 'santim' }, kisaltma: true })).toBe('iki frank elli santim');
  });

  it('geçersiz para birimi', () => {
    expect(() => para(1, { paraBirimi: 'JPY' as never })).toThrow(RangeError);
    expect(() => para(1, { paraBirimi: 'constructor' as never })).toThrow(RangeError);
    expect(() => para(1, { paraBirimi: {} as never })).toThrow(TypeError);
    expect(() => para(1, { paraBirimi: null as never })).toThrow(TypeError);
    expect(() => para(1, { paraBirimi: { ana: '  ' } })).toThrow(TypeError);
    expect(() => para(1, { paraBirimi: { ana: 'dinar' } })).toThrow(TypeError);
    expect(() => para(1, { paraBirimi: { ana: 'dinar', alt: 'fils', altBasamak: 7 } })).toThrow(RangeError);
  });

  it('geçersiz girdi ve seçenek', () => {
    expect(() => para('abc')).toThrow(TypeError);
    expect(() => para('1.250')).toThrow(TypeError);
    expect(para('1.250', { ondalikAyirici: ',' })).toBe('bin iki yüz elli Türk lirası');
    expect(() => para(Number.NaN)).toThrow(RangeError);
    expect(() => para(10n ** 36n)).toThrow(RangeError);
    expect(() => para(1, { stil: 'makbuz' as never })).toThrow(TypeError);
  });
});

describe('tlFormat', () => {
  it.each<[number | bigint | string, string]>([
    [1250.5, '1.250,50 ₺'],
    [0, '0,00 ₺'],
    [1, '1,00 ₺'],
    [999, '999,00 ₺'],
    [1000, '1.000,00 ₺'],
    [1234567.891, '1.234.567,89 ₺'],
    [1.005, '1,01 ₺'],
    [-1250.5, '-1.250,50 ₺'],
    [-0.004, '0,00 ₺'],
    ['1.250,5', '1.250,50 ₺'],
    [10n ** 18n, '1.000.000.000.000.000.000,00 ₺'],
  ])('%s -> %s', (tutar, beklenen) => {
    expect(tlFormat(tutar)).toBe(beklenen);
  });

  it('seçenekler', () => {
    expect(tlFormat(1250.5, { sembolKonumu: 'once' })).toBe('₺1.250,50');
    expect(tlFormat(-1250.5, { sembolKonumu: 'once' })).toBe('-₺1.250,50');
    expect(tlFormat(1250.5, { sembol: 'TL' })).toBe('1.250,50 TL');
    expect(tlFormat(1250.5, { sembol: '' })).toBe('1.250,50');
    expect(tlFormat(1250.5, { ondalikBasamak: 0 })).toBe('1.251 ₺');
    expect(tlFormat(1250.5, { ondalikBasamak: 3 })).toBe('1.250,500 ₺');
    expect(tlFormat(1.005, { yuvarlama: 'yarim-cift' })).toBe('1,00 ₺');
    expect(tlFormat('1.250', { ondalikAyirici: ',' })).toBe('1.250,00 ₺');
  });

  it('geçersiz seçenekler', () => {
    expect(() => tlFormat(1, { sembolKonumu: 'sol' as never })).toThrow(TypeError);
    expect(() => tlFormat(1, { ondalikBasamak: 21 })).toThrow(RangeError);
    expect(() => tlFormat('abc')).toThrow(TypeError);
  });

  it('rakamla ve yazıyla tutar asla çelişmez (özellik testi)', () => {
    const tutarlar = fc
      .tuple(fc.bigInt({ min: 0n, max: 10n ** 15n }), fc.stringMatching(/^\d{0,5}$/), fc.boolean())
      .map(([tam, kesir, eksi]) => `${eksi ? '-' : ''}${tam}${kesir ? `.${kesir}` : ''}`);
    const modlar = fc.constantFrom('yarim-yukari', 'yarim-cift', 'kes', 'yukari' as const);
    fc.assert(
      fc.property(tutarlar, modlar, (tutar, yuvarlama) => {
        const rakamla = tlFormat(tutar, { sembol: '', yuvarlama, ondalikAyirici: '.' });
        expect(para(rakamla, { ondalikAyirici: ',' })).toBe(para(tutar, { yuvarlama, ondalikAyirici: '.' }));
      }),
      { numRuns: 2000 },
    );
  });
});
