# turkce-yaziyla

[![CI](https://github.com/demiralpozturk/turkce-yaziyla/actions/workflows/ci.yml/badge.svg)](https://github.com/demiralpozturk/turkce-yaziyla/actions/workflows/ci.yml)
![bağımlılık: 0](https://img.shields.io/badge/ba%C4%9F%C4%B1ml%C4%B1l%C4%B1k-0-brightgreen)
![min+gzip: 4.9 KB](https://img.shields.io/badge/min%2Bgzip-4.9%20KB-blue)
![kapsam: %100](https://img.shields.io/badge/kapsam-%25100-brightgreen)
![lisans: MIT](https://img.shields.io/badge/lisans-MIT-blue)

Sayıları ve para tutarlarını **Türkçe yazıya** çeviren küçük, bağımlılıksız ve iyi test edilmiş bir TypeScript kütüphanesi. Fatura, sözleşme, dekont, çek/senet ve bankacılık uygulamaları için.

```ts
import { paraYaziyla } from 'turkce-yaziyla';

paraYaziyla(1250.3, { stil: 'fatura' }); // "YALNIZ BİNİKİYÜZELLİ TL OTUZ KR"
```

Creator: **Demiralp Öztürk** · [GitHub](https://github.com/demiralpozturk) · [LinkedIn](https://www.linkedin.com/in/demiralp-%C3%B6zt%C3%BCrk/)

[English documentation below ↓](#english)

---

## İçindekiler

- [Neden turkce-yaziyla?](#neden-turkce-yaziyla)
- [Kurulum](#kurulum)
- [Hızlı başlangıç](#hızlı-başlangıç)
- [API](#api)
- [Seçenekler](#seçenekler)
- [Yuvarlama](#yuvarlama)
- [Girdi kuralları ve hatalar](#girdi-kuralları-ve-hatalar)
- [Yazım kuralları](#yazım-kuralları)
- [Alternatiflerle karşılaştırma](#alternatiflerle-karşılaştırma)
- [Paket boyutu](#paket-boyutu)
- [Proje yapısı](#proje-yapısı)
- [Geliştirme](#geliştirme)
- [Lisans](#lisans)

## Neden turkce-yaziyla?

- **Doğru Türkçe:** "bir bin" değil **bin**, "bir yüz" değil **yüz**; ama **bir milyon**, **on bir bin**, **yüz bir bin**. Para birimi adları TDK yazımıyla.
- **Kayan nokta hatası yok:** Tutarlar ondalık metin üzerinde yuvarlanır. `1.005` → **1,01** (çoğu kod `Math.round(1.005 * 100) / 100` ile 1,00 bulur).
- **Sessizce yanlış sonuç yok:** 2^53 üstü bir `number`, belirsiz `"1.250"` metni ya da "bir bin" gibi kuralsız bir yazı **hata** verir; tahmin yürütülmez.
- **Büyük sayılar:** `number`, `bigint` ve metin girdisi; **10^36 − 1**'e (desilyon) kadar.
- **5 belgelenmiş yuvarlama modu:** ticari (varsayılan), banker, kes, yukarı, hata.
- **Rakam ve yazı asla çelişmez:** `tlFormat` ve `paraYaziyla` aynı yuvarlama motorunu kullanır; bu, özellik tabanlı testle doğrulanır.
- **Fatura kalıbı:** `YALNIZ BİNİKİYÜZELLİ TL OTUZ KR`, ayrıca "Yalnız … Türk Lirasıdır", `#…#` çerçevesi.
- **Türkçe harf kuralları:** `İKİ`, `ALTI`, `BinİkiYüzElli`. Ortamın ICU/yerel ayarına bağlı değildir.
- **İki ondalık okunuşu:** "üç virgül sıfır beş" ve "üç tam yüzde beş".
- **Yazıdan sayıya:** `yazidanSayiya('BinİkiYüzElli') === 1250`; büyük harf, bitişik ve Türkçe karaktersiz yazımı okur.
- **Sıra sayıları:** birinci, dördüncü, yüzüncü, bininci ve kısa yazım `1.`.
- **Paket:** tam TypeScript tipleri, ESM + CJS, sıfır çalışma zamanı bağımlılığı, tree-shaking, Node ve tarayıcı. Tamamı **4.9 KB** (min + gzip).
- **Test:** 330+ test, **%100 kapsam**, fast-check ile gidiş-dönüş testleri: güvenli tam sayılar, 10^36'ya kadar `bigint`'ler ve [1e-12, 1e12] aralığındaki `double`'lar yazıya çevrilip birebir geri okunur (her çalıştırmada binlerce rastgele örnek).

## Kurulum

```bash
npm install turkce-yaziyla
```

Node 18+ (CI'da Node 20 ve 22 ile test edilir) ve `BigInt` destekleyen tüm güncel tarayıcılarda çalışır. DOM ya da Node API'si kullanmaz.

```ts
// ESM
import { sayiyiYaziyaCevir, paraYaziyla } from 'turkce-yaziyla';
// CommonJS
const { sayiyiYaziyaCevir, paraYaziyla } = require('turkce-yaziyla');
```

## Hızlı başlangıç

Aşağıdaki çıktılar paketin kendisinden alınmıştır.

```ts
import {
  sayiyiYaziyaCevir,
  paraYaziyla,
  siraSayisi,
  yazidanSayiya,
  yazidanBigInt,
  tlFormat,
} from 'turkce-yaziyla';

// Sayılar
sayiyiYaziyaCevir(1250);                                   // "bin iki yüz elli"
sayiyiYaziyaCevir(1001);                                   // "bin bir"
sayiyiYaziyaCevir(101000);                                 // "yüz bir bin"
sayiyiYaziyaCevir(1_000_000);                              // "bir milyon"
sayiyiYaziyaCevir(-3.05);                                  // "eksi üç virgül sıfır beş"
sayiyiYaziyaCevir('3,05', { ondalikStili: 'tam' });        // "üç tam yüzde beş"
sayiyiYaziyaCevir(1250, { harf: 'baslik', bitisik: true }); // "BinİkiYüzElli"
sayiyiYaziyaCevir(64, { harf: 'buyuk' });                  // "ALTMIŞ DÖRT"
sayiyiYaziyaCevir(1 / 3, { ondalikBasamak: 2 });           // "sıfır virgül otuz üç"
sayiyiYaziyaCevir(10n ** 18n - 1n);
// "dokuz yüz doksan dokuz katrilyon dokuz yüz doksan dokuz trilyon ... dokuz yüz doksan dokuz"

// Para
paraYaziyla(1250.3);                                       // "bin iki yüz elli Türk lirası otuz kuruş"
paraYaziyla(1250.3, { harf: 'baslik' });                   // "Bin İki Yüz Elli Türk Lirası Otuz Kuruş"
paraYaziyla(1250.3, { stil: 'fatura' });                   // "YALNIZ BİNİKİYÜZELLİ TL OTUZ KR"
paraYaziyla(1250.3, { stil: 'fatura', bitisik: false });   // "YALNIZ BİN İKİ YÜZ ELLİ TL OTUZ KR"
paraYaziyla(1250.3, { stil: 'fatura', onEk: '#', sonEk: '#' }); // "#YALNIZ BİNİKİYÜZELLİ TL OTUZ KR#"
paraYaziyla(1000, { harf: 'baslik', yalniz: true, sonEk: 'dır' }); // "Yalnız Bin Türk Lirasıdır"
paraYaziyla(1.005);                                        // "bir Türk lirası bir kuruş"
paraYaziyla(1.005, { yuvarlama: 'yarim-cift' });           // "bir Türk lirası"
paraYaziyla('0,50');                                       // "elli kuruş"
paraYaziyla(99.9, { paraBirimi: 'USD', harf: 'baslik' });  // "Doksan Dokuz Amerikan Doları Doksan Sent"
paraYaziyla(12.5, { paraBirimi: 'EUR' });                  // "on iki avro elli sent"
paraYaziyla(3.07, { paraBirimi: 'GBP', harf: 'buyuk' });   // "ÜÇ İNGİLİZ STERLİNİ YEDİ PENİ"

// Sıra sayıları
siraSayisi(1);                  // "birinci"
siraSayisi(4);                  // "dördüncü"
siraSayisi(23);                 // "yirmi üçüncü"
siraSayisi(100);                // "yüzüncü"
siraSayisi(1000);               // "bininci"
siraSayisi(23, { kisa: true }); // "23."

// Yazıdan sayıya
yazidanSayiya('bin iki yüz elli');      // 1250
yazidanSayiya('BinİkiYüzElli');         // 1250
yazidanSayiya('eksi üç tam yüzde beş'); // -3.05
yazidanBigInt('bir kentilyon');         // 1000000000000000000n

// Rakamla biçimleme
tlFormat(1250.5);                            // "1.250,50 ₺"
tlFormat(1.005);                             // "1,01 ₺"
tlFormat(1250.5, { sembolKonumu: 'once' });  // "₺1.250,50"
tlFormat('1250.5', { sembol: 'TL' });        // "1.250,50 TL"
```

## API

| Fonksiyon | Açıklama | Dönüş |
| --- | --- | --- |
| `sayiyiYaziyaCevir(sayi, secenekler?)` | Sayıyı Türkçe yazıya çevirir. Tam, ondalık, negatif; 10^36 − 1'e kadar. | `string` |
| `paraYaziyla(tutar, secenekler?)` | Para tutarını yazıya çevirir (TRY, USD, EUR, GBP ya da kendi biriminiz). | `string` |
| `siraSayisi(sayi, secenekler?)` | Sıra sayısı: birinci, ikinci … ya da kısa yazım `1.`. | `string` |
| `yazidanSayiya(metin)` | Türkçe yazılmış sayıyı `number`'a çevirir. | `number` |
| `yazidanBigInt(metin)` | Türkçe yazılmış tam sayıyı `bigint`'e çevirir (10^36 − 1'e kadar). | `bigint` |
| `tlFormat(tutar, secenekler?)` | Tutarı tr-TR biçiminde yazar: `1.250,50 ₺`. | `string` |
| `PARA_BIRIMLERI` | Hazır para birimi tanımları (TRY, USD, EUR, GBP). | `object` |
| `UST_SINIR` | Desteklenen en büyük tam sayının bir fazlası: `10n ** 36n`. | `bigint` |

`sayi` / `tutar` için kabul edilen tür: `number | bigint | string` (`SayiGirdisi`). Tüm seçenek tipleri de dışa aktarılır: `SayiSecenekleri`, `ParaSecenekleri`, `SiraSecenekleri`, `TlFormatSecenekleri`, `ParaBirimi`, `ParaKodu`, `HarfDurumu`, `YuvarlamaModu`, `OndalikStili`, `OndalikAyirici`.

## Seçenekler

### Ortak seçenekler

| Seçenek | Tür | Varsayılan | Açıklama |
| --- | --- | --- | --- |
| `harf` | `'kucuk' \| 'buyuk' \| 'baslik'` | `'kucuk'` | Harf durumu. `buyuk` Türkçe kurallarla (i → İ, ı → I). Küçük harfte para birimi adları tanımlandığı gibi kalır ("Türk lirası"). |
| `bitisik` | `boolean` | `false` | Sayı kelimelerini boşluksuz yaz: `binikiyüzelli`, `BinİkiYüzElli`. Para birimi adları ve "yalnız" ayrı kalır. |
| `ondalikAyirici` | `'.' \| ','` | otomatik | Metin girdide ondalık ayırıcı; diğeri binlik ayırıcı sayılır. Bkz. [Girdi kuralları](#girdi-kuralları-ve-hatalar). |

`tlFormat` yalnızca `ondalikAyirici` ortak seçeneğini alır.

### `sayiyiYaziyaCevir`

| Seçenek | Tür | Varsayılan | Açıklama |
| --- | --- | --- | --- |
| `ondalikStili` | `'virgul' \| 'tam'` | `'virgul'` | `3,05` → "üç virgül sıfır beş" ya da "üç tam yüzde beş". |
| `ondalikBasamak` | `0`–`20` | — | Ondalığı bu kadar haneye yuvarla ve sabit tut: `2` ile 2,5 → "iki virgül elli". Verilmezse sondaki sıfırlar atılır. |
| `yuvarlama` | `YuvarlamaModu` | `'yarim-yukari'` | `ondalikBasamak` ile kullanılır. |

### `paraYaziyla`

| Seçenek | Tür | Varsayılan | Açıklama |
| --- | --- | --- | --- |
| `paraBirimi` | `'TRY' \| 'TL' \| 'USD' \| 'EUR' \| 'GBP' \| ParaBirimi` | `'TRY'` | Kod (büyük/küçük harf duyarsız) ya da kendi tanımınız. |
| `yuvarlama` | `YuvarlamaModu` | `'yarim-yukari'` | Alt birim hanesinden fazlası nasıl yuvarlanır. |
| `stil` | `'fatura'` | — | `{ yalniz: true, kisaltma: true, harf: 'buyuk', bitisik: true }` kısayolu. Ayrıca verilen seçenekler kalıbın üzerine yazar. |
| `yalniz` | `boolean` | `false` | Başa "yalnız" ekler. |
| `kisaltma` | `boolean` | `false` | Birim adı yerine kısaltma: TL / KR, USD, EUR, GBP. |
| `sifirAnaBirim` | `boolean` | `false` | 0,50 → "sıfır Türk lirası elli kuruş". |
| `sifirAltBirim` | `boolean` | `false` | 1250 → "… Türk lirası sıfır kuruş". |
| `onEk` / `sonEk` | `string` | — | Sonucun başına/sonuna olduğu gibi eklenir: `'#'`, `'dır'`. |

### `siraSayisi`

| Seçenek | Tür | Varsayılan | Açıklama |
| --- | --- | --- | --- |
| `kisa` | `boolean` | `false` | Kısa yazım: `1.`, `23.`. |

### `tlFormat`

| Seçenek | Tür | Varsayılan | Açıklama |
| --- | --- | --- | --- |
| `sembol` | `string` | `'₺'` | `'TL'` ya da simgesiz için `''`. |
| `sembolKonumu` | `'sonra' \| 'once'` | `'sonra'` | `1.250,50 ₺` ya da `₺1.250,50`. |
| `ondalikBasamak` | `0`–`20` | `2` | Ondalık hane sayısı. |
| `yuvarlama` | `YuvarlamaModu` | `'yarim-yukari'` | `paraYaziyla` ile aynı motor. |

### Para birimleri

| Kod | Ana birim | Alt birim | Kısaltma |
| --- | --- | --- | --- |
| `TRY` (`TL`) | Türk lirası | kuruş | TL / KR |
| `USD` | Amerikan doları | sent | USD / sent |
| `EUR` | avro | sent | EUR / sent |
| `GBP` | İngiliz sterlini | peni | GBP / peni |

Kendi para biriminiz:

```ts
paraYaziyla(1250.5, { paraBirimi: { ana: 'Japon yeni', altBasamak: 0 } });
// "bin iki yüz elli bir Japon yeni"

paraYaziyla(1.2345, { paraBirimi: { ana: 'Kuveyt dinarı', alt: 'fils', altBasamak: 3 } });
// "bir Kuveyt dinarı iki yüz otuz beş fils"

paraYaziyla(2.5, { paraBirimi: { ...PARA_BIRIMLERI.TRY, ana: 'lira' } });
// "iki lira elli kuruş"
```

## Yuvarlama

Yuvarlama sayının **mutlak değeri** üzerinde yapılır, işaret sonra eklenir. `number` girdi önce `String(n)` ile en kısa ondalık gösterimine çevrilir (`1.005` → `"1.005"`), yuvarlama bu metin üzerinde tam sayı (`bigint`) aritmetiğiyle yapılır.

| Mod | Kural | 1,005 | 1,015 | 1,001 | −1,005 |
| --- | --- | --- | --- | --- | --- |
| `'yarim-yukari'` (varsayılan) | Ticari: yarım ve üstü sıfırdan uzağa | 1,01 | 1,02 | 1,00 | −1,01 |
| `'yarim-cift'` | Banker: tam yarımda çift olana | 1,00 | 1,02 | 1,00 | −1,00 |
| `'kes'` | Fazla haneleri at | 1,00 | 1,01 | 1,00 | −1,00 |
| `'yukari'` | Fazla hane varsa sıfırdan uzağa | 1,01 | 1,02 | 1,01 | −1,01 |
| `'hata'` | Fazla hane varsa `RangeError` | hata | hata | hata | hata |

Karşılaştırma için: `Math.round(1.005 * 100) / 100` → `1` ve `(1.005).toFixed(2)` → `"1.00"`, çünkü `1.005` bellekte `1.00499999999999989…` olarak saklanır.

## Girdi kuralları ve hatalar

- **`number`**: `Number.MAX_SAFE_INTEGER`'a (2^53 − 1) kadar. Daha büyüğü tam saklanamadığı için `RangeError` verir; `bigint` ya da metin kullanın.
- **`bigint`**: 10^36 − 1'e kadar.
- **metin**: `"1250"`, `"1250.75"`, `"1250,75"`, `"1.250,75"`, `"1,250.75"`, `"1.250.000"`, `"-5"`, `"+5"`, `"1e-7"`. Baştaki/sondaki boşluk yok sayılır.
- **Belirsiz metin**: `"1.250"` ya da `"12,500"` hem 1250 hem 1,25 olabilir. Tahmin yürütülmez, `TypeError` verilir. `ondalikAyirici: ','` (Türkçe) ya da `'.'` ile belirtin.

| Hata | Ne zaman |
| --- | --- |
| `TypeError` | Girdi sayı olarak okunamıyor, belirsiz ya da seçenek geçersiz (`harf: 'BUYUK'` gibi). |
| `RangeError` | `NaN`/`Infinity`, 2^53 üstü `number`, 10^36 ve üstü, negatif sıra sayısı, `yuvarlama: 'hata'` iken fazla hane. |
| `SyntaxError` | `yazidanSayiya` / `yazidanBigInt` metni çözemedi ("bir bin", "iki iki", "elma"). |

Hata mesajları Türkçedir ve nedeni söyler:

```ts
sayiyiYaziyaCevir('1.250');
// TypeError: Belirsiz sayı: "1.250". "." binlik ayırıcı mı ondalık ayırıcı mı anlaşılamıyor; ondalikAyirici seçeneğini '.' ya da ',' olarak verin.
yazidanSayiya('bir bin');
// SyntaxError: Sayı yazısı çözülemedi ("bir bin" değil "bin" yazılır): "bir bin"
```

## Yazım kuralları

- **bin**, **yüz** başına "bir" almaz; **bir milyon**, **bir milyar** alır. "on bir bin", "yüz bir bin" doğrudur.
- Sayılar ayrı yazılır ("on bir", "iki yüz"); çek ve senette araya kelime eklenmesin diye `bitisik: true` kullanılır.
- Ölçekler (kısa ölçek): bin, milyon, milyar, trilyon, katrilyon, kentilyon, seksilyon, septilyon, oktilyon, nonilyon, desilyon.
- Para birimi adları TDK yazımıyla küçük harfle başlar ("Türk lirası", "avro"); `harf: 'baslik'` ile "Türk Lirası".
- Ondalıklar: "virgül" okunuşunda baştaki sıfırlar tek tek okunur (0,05 → "sıfır virgül sıfır beş"); "tam" okunuşunda payda bulunma eki alır (onda, yüzde, binde, on binde, milyonda).
- Sıra sayıları ünlü uyumuna uyar ve "dört" → "dördüncü" yumuşar.
- `yazidanSayiya` bu kurallara uymayan yazımları ("bir bin", "bir yüz", tek başına "milyon") reddeder.

## Alternatiflerle karşılaştırma

npm'de yayımlanmış sürümlerin kaynak kodu okunarak Kasım 2026'da hazırlanmıştır. Yanlış bir bilgi görürseniz lütfen issue açın.

| | **turkce-yaziyla** | tutar-yaziyla 1.0.2 | n2words 6.3.1 (`tr`) | turkiye-kit 0.2.0 | turkce-utils 0.1.3 |
| --- | --- | --- | --- | --- | --- |
| TypeScript tipleri | ✅ | ✅ | ✅ | ✅ | ✅ |
| Girdi | number, bigint, metin | number, bigint, metin | number, bigint, metin | number | number |
| En büyük sayı | 10^36 − 1 | 10^27 − 1 | 10^21 − 1 | 2^53 − 1 | 10^15 − 1 |
| Ondalık okunuş | virgül + **tam** (yüzde beş) | virgül | virgül | yok | virgül (`toFixed(10)` ile) |
| Para birimleri | TRY, USD, EUR, GBP + özel | TRY, USD, EUR, GBP, CHF, JPY + özel | yalnızca TRY | birim adı parametre | yok |
| Kuruş yuvarlama | 5 mod, ondalık metinle | yarım-yukarı ya da hata | fazla haneyi keser | `Math.round(x * 100)`: 1,005 → 1,00 | yok |
| Fatura kalıbı | YALNIZ … TL … KR, Yalnız …dır | Yalnız …dır | yok | yok | yok |
| Harf (İ/I doğru) | küçük, BÜYÜK, Başlık | küçük, BÜYÜK, Başlık, Cümle | yok | yok | yok |
| Bitişik yazım | ✅ | ✅ | ✅ (`dropSpaces`) | yok | yok |
| Sıra sayısı | kelime + kısa `1.` | kelime | kelime | yok | kelime + kısa `1.` |
| Yazıdan sayıya | virgül + tam okunuş, geri izlemeli bitişik okuma | virgül okunuş, tutar okuma | yok | yok | yok |
| `1.250,50 ₺` biçimleme | ✅ (aynı yuvarlama motoru) | yok | yok | yok | yok |
| Belirsiz `"1.250"` | hata, `ondalikAyirici` ister | 1250 kabul eder | 1,25 kabul eder (JS sözdizimi) | metin almaz | metin almaz |
| Boyut, tamamı (min + gzip) | 4.9 KB | 4.4 KB | 2.9 KB | 1.9 KB¹ | 0.6 KB² |

¹ Paketin tamamı (TCKN, IBAN, telefon vb. dahil). ² Yalnızca `numbers.js`.
Diğerleri: `written-number` (0.11.1) ve `sayi-oku` (1.1.4, 2018) tip tanımı içermeyen eski JavaScript paketleridir.

En yakın alternatif **tutar-yaziyla** iyi bir pakettir ve `yazidanTutar` ile CHF/JPY desteği gibi bizde olmayan özelliklere sahiptir. turkce-yaziyla'yı ayıran noktalar: daha büyük aralık, "tam" ondalık okunuşu (yazma ve okuma), banker/kes/yukarı yuvarlama modları, TL/KR kısaltmalı fatura kalıbı, kısa sıra sayısı, aynı motorla `tlFormat` ve belirsiz metinlerde tahmin yerine hata.

## Paket boyutu

`npm run size` (esbuild ile küçültülmüş, `dist/index.js`):

| İçe aktarılan | min | min + gzip | min + brotli |
| --- | ---: | ---: | ---: |
| Tamamı | 11.75 KB | 4.88 KB | 4.62 KB |
| yalnızca `sayiyiYaziyaCevir` | 6.26 KB | 2.77 KB | 2.62 KB |
| yalnızca `paraYaziyla` | 7.00 KB | 3.11 KB | 2.93 KB |
| yalnızca `siraSayisi` | 5.12 KB | 2.30 KB | 2.17 KB |
| yalnızca `yazidanSayiya` | 3.70 KB | 1.78 KB | 1.71 KB |
| yalnızca `tlFormat` | 5.21 KB | 2.41 KB | 2.26 KB |

Boyutun önemli bir kısmı, hatanın nedenini söyleyen Türkçe mesajlardır. Yalnızca kullandığınız fonksiyon pakete girer (tree-shaking).

## Proje yapısı

```text
turkce-yaziyla/
├── src/
│   ├── index.ts        # dışa aktarımlar
│   ├── sayi.ts         # sayiyiYaziyaCevir
│   ├── para.ts         # paraYaziyla, PARA_BIRIMLERI
│   ├── sira.ts         # siraSayisi
│   ├── coz.ts          # yazidanSayiya, yazidanBigInt (geri izlemeli çözümleyici)
│   ├── format.ts       # tlFormat (Intl tr-TR)
│   ├── girdi.ts        # number/bigint/metin girdisini ayrıştırma
│   ├── kelimeler.ts    # sayı kelimeleri, ölçekler, payda ve bulunma hali
│   ├── yazim.ts        # Türkçe büyük/küçük harf, bitişik yazım
│   ├── yuvarlama.ts    # 5 yuvarlama modu (bigint aritmetiği)
│   └── dogrula.ts      # ortak seçenek doğrulama
├── test/               # vitest + fast-check (330+ test, %100 kapsam)
├── scripts/
│   ├── smoke.mjs       # derlenmiş ESM paketini paket adıyla dener
│   ├── smoke.cjs       # derlenmiş CJS paketini paket adıyla dener
│   └── size.mjs        # min + gzip/brotli boyut raporu
├── .github/workflows/
│   ├── ci.yml          # Node 20 ve 22: tip, test + kapsam, build, paket denetimi, boyut
│   └── publish.yml     # GitHub Release ile npm'e provenance'lı yayın
├── tsup.config.ts      # ESM + CJS + .d.ts/.d.cts
├── vitest.config.ts    # kapsam eşiği %100
└── package.json
```

## Geliştirme

```bash
npm ci
npm test              # testler
npm run coverage      # kapsam raporu (coverage/)
npm run typecheck     # tsc --noEmit
npm run build         # dist/ (ESM + CJS + tipler)
npm run test:dist     # derlenmiş paketi ESM ve CJS olarak dener
npm run lint:pkg      # publint + arethetypeswrong
npm run size          # paket boyutu
```

Yeni sürüm: `package.json` sürümünü artırın, `vX.Y.Z` etiketiyle bir GitHub Release yayımlayın; `publish.yml` testleri çalıştırıp `npm publish --provenance` yapar (`NPM_TOKEN` gizli anahtarı gerekir).

## Lisans

[MIT](./LICENSE) © 2026 Demiralp Öztürk

---

<a id="english"></a>

# English

**turkce-yaziyla** is a small, dependency-free, well-tested TypeScript library that writes numbers and money amounts in Turkish words, as required on Turkish invoices, contracts, receipts, cheques and in banking apps. The API uses Turkish names because its users are Turkish developers; this section explains it in English.

Creator: **Demiralp Öztürk** · [GitHub](https://github.com/demiralpozturk) · [LinkedIn](https://www.linkedin.com/in/demiralp-%C3%B6zt%C3%BCrk/)

## Highlights

- **Correct Turkish:** "bin" not "bir bin", "yüz" not "bir yüz", but "bir milyon", "on bir bin", "yüz bir bin".
- **No float bugs:** amounts are rounded on the decimal string with bigint arithmetic, so `1.005` → **1,01** (naive `Math.round(1.005 * 100) / 100` gives 1).
- **No silent wrong answers:** unsafe numbers above 2^53, ambiguous strings like `"1.250"` and malformed words like "bir bin" throw instead of guessing.
- **Big numbers:** `number`, `bigint` and numeric strings, up to **10^36 − 1** (desilyon).
- **Five documented rounding modes:** half-up (default), half-even, truncate, up, throw.
- **Digits and words never disagree:** `tlFormat` and `paraYaziyla` share one rounding engine (property-tested).
- **Invoice style:** `YALNIZ BİNİKİYÜZELLİ TL OTUZ KR`.
- **Turkish casing** (İ/I) independent of the runtime's ICU/locale; joined writing `BinİkiYüzElli`.
- **Two decimal readings:** "üç virgül sıfır beş" and "üç tam yüzde beş".
- **Parser:** `yazidanSayiya('BinİkiYüzElli') === 1250`, any casing, joined or ASCII-folded text.
- **Ordinals:** birinci, dördüncü, yüzüncü, bininci, and short form `1.`.
- Full types, ESM + CJS, zero runtime dependencies, tree-shakable, Node 18+ and browsers, **4.9 KB** min + gzip for everything.
- 330+ tests, **100% coverage**, fast-check round-trip properties (safe integers, bigints below 10^36 and doubles in [1e-12, 1e12] are written and parsed back exactly; thousands of random samples per run).

## Install

```bash
npm install turkce-yaziyla
```

## Usage

```ts
import { sayiyiYaziyaCevir, paraYaziyla, siraSayisi, yazidanSayiya, tlFormat } from 'turkce-yaziyla';

sayiyiYaziyaCevir(1250);                                   // "bin iki yüz elli"
sayiyiYaziyaCevir(-3.05);                                  // "eksi üç virgül sıfır beş"
sayiyiYaziyaCevir('3,05', { ondalikStili: 'tam' });        // "üç tam yüzde beş"
sayiyiYaziyaCevir(1250, { harf: 'baslik', bitisik: true }); // "BinİkiYüzElli"
sayiyiYaziyaCevir(10n ** 18n);                             // "bir kentilyon"

paraYaziyla(1250.3);                                       // "bin iki yüz elli Türk lirası otuz kuruş"
paraYaziyla(1250.3, { stil: 'fatura' });                   // "YALNIZ BİNİKİYÜZELLİ TL OTUZ KR"
paraYaziyla(99.9, { paraBirimi: 'USD', harf: 'baslik' });  // "Doksan Dokuz Amerikan Doları Doksan Sent"
paraYaziyla(1.005);                                        // "bir Türk lirası bir kuruş"

siraSayisi(4);                  // "dördüncü"
siraSayisi(23, { kisa: true }); // "23."

yazidanSayiya('BinİkiYüzElli'); // 1250
tlFormat(1250.5);               // "1.250,50 ₺"
```

## API

| Function | Description | Returns |
| --- | --- | --- |
| `sayiyiYaziyaCevir(n, options?)` | Number to words: integers, decimals, negatives, up to 10^36 − 1. | `string` |
| `paraYaziyla(amount, options?)` | Money to words: TRY, USD, EUR, GBP or a custom currency. | `string` |
| `siraSayisi(n, options?)` | Ordinal words, or the short form `1.`. | `string` |
| `yazidanSayiya(text)` | Turkish words to `number`. | `number` |
| `yazidanBigInt(text)` | Turkish words to `bigint` (integers up to 10^36 − 1). | `bigint` |
| `tlFormat(amount, options?)` | tr-TR money format: `1.250,50 ₺`. | `string` |
| `PARA_BIRIMLERI` / `UST_SINIR` | Built-in currencies / `10n ** 36n`. | |

## Options

| Option | Applies to | Values (default first) | Meaning |
| --- | --- | --- | --- |
| `harf` | words | `'kucuk'`, `'buyuk'`, `'baslik'` | lower, UPPER (Turkish İ/I), Title case |
| `bitisik` | words | `false`, `true` | join number words without spaces |
| `ondalikAyirici` | all | auto, `'.'`, `','` | decimal separator for string input |
| `ondalikStili` | `sayiyiYaziyaCevir` | `'virgul'`, `'tam'` | "virgül sıfır beş" or "tam yüzde beş" |
| `ondalikBasamak` | `sayiyiYaziyaCevir`, `tlFormat` | none / `2`, `0`–`20` | round to a fixed number of decimals |
| `yuvarlama` | number, money, format | `'yarim-yukari'`, `'yarim-cift'`, `'kes'`, `'yukari'`, `'hata'` | half-up, half-even, truncate, up, throw |
| `paraBirimi` | `paraYaziyla` | `'TRY'`, `'TL'`, `'USD'`, `'EUR'`, `'GBP'`, custom object | currency |
| `stil` | `paraYaziyla` | `'fatura'` | preset `{ yalniz, kisaltma, harf: 'buyuk', bitisik }` |
| `yalniz`, `kisaltma` | `paraYaziyla` | `false` | "yalnız" prefix, TL/KR abbreviations |
| `sifirAnaBirim`, `sifirAltBirim` | `paraYaziyla` | `false` | also write zero lira / zero kuruş |
| `onEk`, `sonEk` | `paraYaziyla` | `''` | raw prefix / suffix, e.g. `'#'`, `'dır'` |
| `kisa` | `siraSayisi` | `false` | short ordinal `1.` |
| `sembol`, `sembolKonumu` | `tlFormat` | `'₺'`, `'sonra'` / `'once'` | currency symbol and its position |

Rounding is applied to the absolute value and the sign is added afterwards (`-1.005` → `-1,01` with half-up). Errors: `TypeError` for unreadable input or invalid options, `RangeError` for out-of-range values, `SyntaxError` when the parser cannot read the text. Messages are in Turkish.

## Comparison

Prepared in November 2026 by reading the source of the published npm versions.

| | **turkce-yaziyla** | tutar-yaziyla 1.0.2 | n2words 6.3.1 (`tr`) | turkiye-kit 0.2.0 | turkce-utils 0.1.3 |
| --- | --- | --- | --- | --- | --- |
| Input | number, bigint, string | number, bigint, string | number, bigint, string | number | number |
| Max value | 10^36 − 1 | 10^27 − 1 | 10^21 − 1 | 2^53 − 1 | 10^15 − 1 |
| Decimal reading | virgül + tam | virgül | virgül | none | virgül (float `toFixed(10)`) |
| Currencies | TRY, USD, EUR, GBP + custom | TRY, USD, EUR, GBP, CHF, JPY + custom | TRY only | name as parameter | none |
| Minor-unit rounding | 5 modes, decimal-exact | half-up or throw | truncates | `Math.round(x * 100)`: 1.005 → 1.00 | none |
| Invoice style | YALNIZ … TL … KR | Yalnız …dır | none | none | none |
| Casing / joined | ✅ / ✅ | ✅ / ✅ | none / ✅ | none | none |
| Ordinals | words + `1.` | words | words | none | words + `1.` |
| Words → number | ✅ (virgül + tam) | ✅ (virgül, amounts) | none | none | none |
| tr-TR money format | ✅ | none | none | none | none |
| Ambiguous `"1.250"` | throws | read as 1250 | read as 1.25 | n/a | n/a |
| Size, everything (min + gzip) | 4.9 KB | 4.4 KB | 2.9 KB | 1.9 KB (whole kit) | 0.6 KB (numbers only) |

## License

[MIT](./LICENSE) © 2026 Demiralp Öztürk
