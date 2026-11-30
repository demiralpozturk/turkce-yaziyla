// Derlenmiş ESM paketini paket adıyla (exports haritası üzerinden) yükleyip dener.
import assert from 'node:assert/strict';
import * as paket from 'turkce-yaziyla';

assert.equal(paket.sayiyiYaziyaCevir(1250), 'bin iki yüz elli');
assert.equal(paket.sayiyiYaziyaCevir(10n ** 18n), 'bir kentilyon');
assert.equal(paket.sayiyiYaziyaCevir(1250, { harf: 'baslik', bitisik: true }), 'BinİkiYüzElli');

console.log(`ESM tamam: ${Object.keys(paket).sort().join(', ')}`);
