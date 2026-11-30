import { describe, expect, it } from 'vitest';
import { bulunmaHali, OLCEKLER, paydaKelimeleri, tamSayiKelimeleri } from '../src/kelimeler.js';

describe('bulunmaHali (-de/-da/-te/-ta)', () => {
  it.each<[string, string]>([
    ['on', 'onda'],
    ['yüz', 'yüzde'],
    ['bin', 'binde'],
    ['milyon', 'milyonda'],
    ['milyar', 'milyarda'],
    ['trilyon', 'trilyonda'],
    ['ev', 'evde'],
    ['kitap', 'kitapta'],
    ['sepet', 'sepette'],
  ])('%s -> %s', (kelime, beklenen) => {
    expect(bulunmaHali(kelime)).toBe(beklenen);
  });
});

describe('paydaKelimeleri', () => {
  it.each<[number, string]>([
    [1, 'onda'],
    [2, 'yüzde'],
    [3, 'binde'],
    [4, 'on binde'],
    [5, 'yüz binde'],
    [6, 'milyonda'],
    [7, 'on milyonda'],
    [9, 'milyarda'],
    [12, 'trilyonda'],
    [18, 'kentilyonda'],
    [35, 'yüz desilyonda'],
  ])('10^%d -> %s', (k, beklenen) => {
    expect(paydaKelimeleri(k).join(' ')).toBe(beklenen);
  });
});

describe('tamSayiKelimeleri', () => {
  it('her ölçek adı 10^(3i) için kullanılır', () => {
    OLCEKLER.forEach((ad, i) => {
      if (i < 2) return;
      expect(tamSayiKelimeleri(10n ** BigInt(3 * i))).toEqual(['bir', ad]);
    });
    expect(tamSayiKelimeleri(1000n)).toEqual(['bin']);
  });
});
