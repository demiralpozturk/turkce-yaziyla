import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  sayiyiYaziyaCevir as yaz,
  UST_SINIR,
  yazidanBigInt,
  yazidanSayiya,
  type HarfDurumu,
  type OndalikStili,
} from '../src/index.js';

describe('yazidanSayiya: geçerli yazımlar', () => {
  it.each<[string, number]>([
    ['sıfır', 0],
    ['bir', 1],
    ['on', 10],
    ['on bir', 11],
    ['yüz', 100],
    ['yüz bir', 101],
    ['bin', 1000],
    ['bin bir', 1001],
    ['on bir bin', 11_000],
    ['yüz bir bin', 101_000],
    ['bir milyon', 1_000_000],
    ['bir milyon bin', 1_001_000],
    ['bir milyar bir milyon bin bir', 1_001_001_001],
    ['bin iki yüz elli', 1250],
    ['altı', 6],
    ['altmış', 60],
    ['seksen sekiz', 88],
    ['yediyüzyetmişyedi', 777],
    [
      'dokuz katrilyon yedi trilyon yüz doksan dokuz milyar iki yüz elli dört milyon yedi yüz kırk bin dokuz yüz doksan bir',
      Number.MAX_SAFE_INTEGER,
    ],
  ])('"%s" -> %d', (metin, beklenen) => {
    expect(yazidanSayiya(metin)).toBe(beklenen);
  });

  it('harf, bitişik ve Türkçe karaktersiz yazım', () => {
    expect(yazidanSayiya('BinİkiYüzElli')).toBe(1250);
    expect(yazidanSayiya('BİNİKİYÜZELLİ')).toBe(1250);
    expect(yazidanSayiya('binikiyüzelli')).toBe(1250);
    expect(yazidanSayiya('iki yuz elli')).toBe(250);
    expect(yazidanSayiya('IKI YUZ ELLI')).toBe(250);
    expect(yazidanSayiya('  Bin \n İki\t')).toBe(1002);
    expect(yazidanSayiya('dört'.normalize('NFD'))).toBe(4);
    expect(yazidanSayiya('ALTMIŞ DÖRT')).toBe(64);
  });

  it('eksi sayılar', () => {
    expect(yazidanSayiya('Eksi Beş')).toBe(-5);
    expect(yazidanSayiya('eksi bin')).toBe(-1000);
    expect(Object.is(yazidanSayiya('eksi sıfır'), 0)).toBe(true);
  });

  it('"virgül" okunuşu', () => {
    expect(yazidanSayiya('üç virgül sıfır beş')).toBe(3.05);
    expect(yazidanSayiya('eksi üç virgül sıfır beş')).toBe(-3.05);
    expect(yazidanSayiya('sıfır virgül beş')).toBe(0.5);
    expect(yazidanSayiya('üç virgül on dört')).toBe(3.14);
    expect(yazidanSayiya('sıfır virgül sıfır sıfır bir')).toBe(0.001);
    expect(yazidanSayiya('üç virgül sıfır')).toBe(3);
  });

  it('"tam" okunuşu', () => {
    expect(yazidanSayiya('üç tam yüzde beş')).toBe(3.05);
    expect(yazidanSayiya('sıfır tam onda beş')).toBe(0.5);
    expect(yazidanSayiya('üç tam binde yüz yirmi beş')).toBe(3.125);
    expect(yazidanSayiya('sıfır tam on binde bir')).toBe(0.0001);
    expect(yazidanSayiya('sıfır tam yüz binde bir')).toBe(0.00001);
    expect(yazidanSayiya('sıfır tam milyonda bir')).toBe(0.000001);
    expect(yazidanSayiya('sıfır tam on milyonda bir')).toBe(1e-7);
    expect(yazidanSayiya('üç tam yüzde sıfır')).toBe(3);
    expect(yazidanSayiya('Eksi İki Tam Onda Beş')).toBe(-2.5);
  });

  it('bitişik yazımda geri izleme: "yüzdesilyon" = yüz desilyon', () => {
    expect(yazidanBigInt('yüzdesilyon')).toBe(10n ** 35n);
    expect(yazidanSayiya('sıfırtamyüzdesilyondabir')).toBe(1e-35);
    expect(yazidanSayiya('üçtamyüzdebeş')).toBe(3.05);
  });
});

describe('yazidanBigInt', () => {
  it('büyük sayılar', () => {
    expect(yazidanBigInt('bir kentilyon')).toBe(10n ** 18n);
    expect(yazidanBigInt('yüz desilyon')).toBe(10n ** 35n);
    expect(yazidanBigInt('eksi bir desilyon')).toBe(-(10n ** 33n));
    expect(yazidanBigInt(yaz(UST_SINIR - 1n))).toBe(UST_SINIR - 1n);
    expect(yazidanBigInt('üç virgül sıfır')).toBe(3n);
    expect(yazidanBigInt('eksi sıfır')).toBe(0n);
  });

  it('ondalıklı sayı RangeError', () => {
    expect(() => yazidanBigInt('üç virgül beş')).toThrow(RangeError);
  });
});

describe('yazidanSayiya: reddedilen yazımlar', () => {
  it.each<[string]>([
    [''],
    ['   '],
    ['bir bin'],
    ['bir yüz'],
    ['bir milyon bir bin'],
    ['milyon'],
    ['bin bin'],
    ['iki iki'],
    ['yüz yüz'],
    ['on yüz'],
    ['on on'],
    ['bin milyon'],
    ['milyon milyar'],
    ['eksi'],
    ['beş eksi'],
    ['sıfır sıfır'],
    ['sıfır bin'],
    ['yüzde beş'],
    ['virgül beş'],
    ['üç virgül'],
    ['üç virgül beş sıfır'],
    ['üç virgül sıfır tam'],
    ['üç tam'],
    ['üç tam beş'],
    ['üç tam onda on'],
    ['üç tam on onda bir'],
    ['üç tam yüz yüzde bir'],
    ['elma'],
    ['bin elma'],
    ['12'],
  ])('"%s" -> SyntaxError', (metin) => {
    expect(() => yazidanSayiya(metin)).toThrow(SyntaxError);
  });

  it('anlaşılır hata mesajları', () => {
    expect(() => yazidanSayiya('bir bin')).toThrow('"bir bin" değil "bin"');
    expect(() => yazidanSayiya('bir yüz')).toThrow('"bir yüz" değil "yüz"');
    expect(() => yazidanSayiya('milyon')).toThrow('önünde sayı olmalı');
    expect(() => yazidanSayiya('bin elma')).toThrow('Anlaşılamayan kısım "elma"');
  });

  it('belirsiz bitişik metinlerde geri izleme patlamaz', () => {
    const bas = Date.now();
    expect(() => yazidanSayiya('yüzde'.repeat(390))).toThrow(SyntaxError);
    expect(() => yazidanSayiya('yüzdesilyon'.repeat(180))).toThrow(SyntaxError);
    expect(() => yazidanSayiya('onda'.repeat(490))).toThrow(SyntaxError);
    expect(Date.now() - bas).toBeLessThan(2000);
  });

  it('tür ve aralık hataları', () => {
    expect(() => yazidanSayiya(5 as never)).toThrow(TypeError);
    expect(() => yazidanSayiya(null as never)).toThrow(TypeError);
    expect(() => yazidanSayiya('bir '.repeat(600))).toThrow(RangeError);
    expect(() => yazidanSayiya('bir kentilyon')).toThrow(RangeError);
  });
});

describe('gidiş-dönüş özellikleri (fast-check)', () => {
  const harfler = fc.constantFrom<HarfDurumu>('kucuk', 'buyuk', 'baslik');
  const stiller = fc.constantFrom<OndalikStili>('virgul', 'tam');
  const yazim = fc.record({ harf: harfler, bitisik: fc.boolean() });

  it('her güvenli tam sayı: yazidanSayiya(sayiyiYaziyaCevir(n)) === n', () => {
    fc.assert(
      fc.property(fc.maxSafeInteger(), yazim, (n, s) => {
        expect(yazidanSayiya(yaz(n, s))).toBe(n + 0);
      }),
      { numRuns: 3000 },
    );
  });

  it('10^36 - 1 e kadar her bigint: yazidanBigInt(sayiyiYaziyaCevir(n)) === n', () => {
    fc.assert(
      fc.property(fc.bigInt({ min: -(UST_SINIR - 1n), max: UST_SINIR - 1n }), yazim, (n, s) => {
        expect(yazidanBigInt(yaz(n, s))).toBe(n);
      }),
      { numRuns: 2000 },
    );
  });

  it('ondalıklı metinler, iki okunuş stiliyle', () => {
    const ondalik = fc
      .tuple(fc.bigInt({ min: 0n, max: 10n ** 12n }), fc.stringMatching(/^\d{1,12}$/), fc.boolean())
      .map(([tam, kesir, eksi]) => `${eksi ? '-' : ''}${tam}.${kesir}`);
    fc.assert(
      fc.property(ondalik, stiller, yazim, (metin, ondalikStili, s) => {
        const yazi = yaz(metin, { ...s, ondalikStili, ondalikAyirici: '.' });
        expect(yazidanSayiya(yazi)).toBe(Number(metin) + 0);
      }),
      { numRuns: 3000 },
    );
  });

  it('her double (|x| >= 1e-12, |x| <= 1e12) birebir geri okunur', () => {
    const sayilar = fc
      .double({ min: -1e12, max: 1e12, noNaN: true, noDefaultInfinity: true })
      .filter((d) => d === 0 || Math.abs(d) >= 1e-12);
    fc.assert(
      fc.property(sayilar, stiller, (d, ondalikStili) => {
        expect(yazidanSayiya(yaz(d, { ondalikStili }))).toBe(d + 0);
      }),
      { numRuns: 3000 },
    );
  });
});
