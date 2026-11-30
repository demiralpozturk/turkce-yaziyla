// Derlenmiş CommonJS paketini paket adıyla (exports haritası üzerinden) yükleyip dener.
const assert = require('node:assert/strict');
const paket = require('turkce-yaziyla');

assert.equal(paket.sayiyiYaziyaCevir(1250), 'bin iki yüz elli');
assert.equal(paket.sayiyiYaziyaCevir(-3.05, { ondalikStili: 'tam' }), 'eksi üç tam yüzde beş');
assert.equal(paket.paraYaziyla(1.005), 'bir Türk lirası bir kuruş');
assert.equal(paket.tlFormat(1.005), '1,01 ₺');
assert.equal(paket.siraSayisi(4), 'dördüncü');
assert.equal(paket.yazidanSayiya('üç tam yüzde beş'), 3.05);

console.log(`CJS tamam: ${Object.keys(paket).sort().join(', ')}`);
