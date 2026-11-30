// Derlenmiş ESM paketini paket adıyla (exports haritası üzerinden) yükleyip dener.
import assert from 'node:assert/strict';
import * as paket from 'turkce-yaziyla';

assert.equal(paket.sayiyiYaziyaCevir(1250), 'bin iki yüz elli');
assert.equal(paket.sayiyiYaziyaCevir(10n ** 18n), 'bir kentilyon');
assert.equal(paket.sayiyiYaziyaCevir(1250, { harf: 'baslik', bitisik: true }), 'BinİkiYüzElli');
assert.equal(paket.paraYaziyla(1250.3, { stil: 'fatura' }), 'YALNIZ BİNİKİYÜZELLİ TL OTUZ KR');
assert.equal(paket.tlFormat(1250.5), '1.250,50 ₺');
assert.equal(paket.siraSayisi(1000), 'bininci');
assert.equal(paket.yazidanSayiya('BinİkiYüzElli'), 1250);
assert.equal(paket.yazidanBigInt('bir kentilyon'), 10n ** 18n);

console.log(`ESM tamam: ${Object.keys(paket).sort().join(', ')}`);
