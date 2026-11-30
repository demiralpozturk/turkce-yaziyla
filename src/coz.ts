import { turAdi } from './dogrula.js';
import { BIRLER, bulunmaHali, OLCEKLER, ONLAR } from './kelimeler.js';
import { kucukHarf } from './yazim.js';

type Jeton =
  | { tur: 'birler' | 'onlar'; deger: number; k: string }
  | { tur: 'olcek' | 'payda'; us: number; k: string }
  | { tur: 'yuz' | 'sifir' | 'eksi' | 'virgul' | 'tam'; k: string };

interface Cozulmus {
  negatif: boolean;
  tam: bigint;
  kesir: string;
}

const AZAMI_UZUNLUK = 2000;
const DUZ: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };

/** Küçük harfe çevirir ve Türkçe karakterleri sadeleştirir: "İKİ YÜZ" -> "iki yuz". */
function duzle(metin: string): string {
  return kucukHarf(metin.normalize('NFC')).replace(/[çğıöşüâîû]/g, (h) => DUZ[h] as string);
}

const SOZLUK = new Map<string, Jeton>();
function ekle(j: Jeton): void {
  SOZLUK.set(duzle(j.k), j);
}
BIRLER.forEach((k, deger) => k && ekle({ tur: 'birler', deger, k }));
ONLAR.forEach((k, deger) => k && ekle({ tur: 'onlar', deger, k }));
OLCEKLER.forEach((k, i) => {
  if (!k) return;
  ekle({ tur: 'olcek', us: i, k });
  // "binde" (10^3), "milyonda" (10^6), ... : "üç tam binde beş"
  ekle({ tur: 'payda', us: 3 * i, k: bulunmaHali(k) });
});
ekle({ tur: 'payda', us: 1, k: 'onda' });
ekle({ tur: 'payda', us: 2, k: 'yüzde' });
ekle({ tur: 'yuz', k: 'yüz' });
ekle({ tur: 'sifir', k: 'sıfır' });
ekle({ tur: 'eksi', k: 'eksi' });
ekle({ tur: 'virgul', k: 'virgül' });
ekle({ tur: 'tam', k: 'tam' });
/** Uzun kelimeler önce denenir: "yüzde" > "yüz". */
const ANAHTARLAR = [...SOZLUK.keys()].sort((a, b) => b.length - a.length);

type Hata = (neden: string) => SyntaxError;

/** [yüzler][onlar][birler] (ölçek)? ... dizisini okur. */
function tamSayiOku(j: Jeton[], i: number, hata: Hata): [bigint, number] {
  if (j[i]?.tur === 'sifir') return [0n, i + 1];
  const bas = i;
  let toplam = 0n;
  let sonUs: number = OLCEKLER.length;
  for (;;) {
    let grup = 0;
    let t = j[i];
    const sonraki = j[i + 1];
    if (t?.tur === 'birler' && sonraki?.tur === 'yuz') {
      if (t.deger === 1) throw hata('"bir yüz" değil "yüz" yazılır');
      grup = t.deger * 100;
      i += 2;
    } else if (t?.tur === 'yuz') {
      grup = 100;
      i++;
    }
    t = j[i];
    if (t?.tur === 'onlar') {
      grup += t.deger * 10;
      i++;
    }
    t = j[i];
    if (t?.tur === 'birler') {
      grup += t.deger;
      i++;
    }
    t = j[i];
    if (t?.tur !== 'olcek') {
      toplam += BigInt(grup);
      break;
    }
    if (t.us >= sonUs) throw hata(`"${t.k}" yanlış yerde`);
    if (grup === 0) {
      if (t.us !== 1) throw hata(`"${t.k}" önünde sayı olmalı, ör. "bir ${t.k}"`);
      grup = 1;
    } else if (t.us === 1 && grup === 1) {
      throw hata('"bir bin" değil "bin" yazılır');
    }
    toplam += BigInt(grup) * 1000n ** BigInt(t.us);
    sonUs = t.us;
    i++;
  }
  if (i === bas) throw hata('sayı bekleniyordu');
  return [toplam, i];
}

function cozumle(j: Jeton[], metin: string): Cozulmus {
  const hata: Hata = (neden) => new SyntaxError(`Sayı yazısı çözülemedi (${neden}): "${metin}"`);
  let i = 0;
  const negatif = j[0]?.tur === 'eksi';
  if (negatif) i++;
  const [tam, sonra] = tamSayiOku(j, i, hata);
  i = sonra;
  let kesir = '';
  const t = j[i];

  if (t?.tur === 'virgul') {
    // "virgül sıfır sıfır beş" -> "005"
    i++;
    let sifirlar = 0;
    while (j[i]?.tur === 'sifir') {
      sifirlar++;
      i++;
    }
    let kalan = '';
    if (i < j.length || sifirlar === 0) {
      const [deger, son] = tamSayiOku(j, i, hata);
      kalan = deger.toString();
      i = son;
    }
    kesir = '0'.repeat(sifirlar) + kalan;
  } else if (t?.tur === 'tam') {
    // "tam yüzde beş", "tam on binde yirmi beş"
    i++;
    const c = j[i];
    const p = j[i + 1];
    let us: number;
    if (c?.tur === 'payda') {
      us = c.us;
      i++;
    } else if (((c?.tur === 'onlar' && c.deger === 1) || c?.tur === 'yuz') && p?.tur === 'payda' && p.us >= 3) {
      us = (c.tur === 'yuz' ? 2 : 1) + p.us;
      i += 2;
    } else {
      throw hata('"tam"dan sonra "onda", "yüzde", "binde" gibi bir payda bekleniyordu');
    }
    const [pay, son] = tamSayiOku(j, i, hata);
    i = son;
    if (pay >= 10n ** BigInt(us)) throw hata('pay paydadan küçük olmalı');
    kesir = pay.toString().padStart(us, '0');
  }

  const fazla = j[i];
  if (fazla) throw hata(`beklenmeyen "${fazla.k}"`);
  return { negatif, tam, kesir };
}

function coz(metin: string): Cozulmus {
  if (typeof metin !== 'string') {
    throw new TypeError(`Metin bekleniyordu, gelen: ${turAdi(metin)}`);
  }
  if (metin.length > AZAMI_UZUNLUK) throw new RangeError(`Metin çok uzun (en çok ${AZAMI_UZUNLUK} karakter).`);
  const govde = duzle(metin).replace(/\s+/g, '');
  if (govde === '') throw new SyntaxError('Boş metin sayıya çevrilemez.');

  // Boşluksuz ("BinİkiYüzElli") yazımı da okuyabilmek için kelimelere geri izlemeli bölünür:
  // "yüzdesilyon" önce "yüzde" + ? diye denenir, olmazsa "yüz" + "desilyon".
  const jetonlar: Jeton[] = [];
  let enUzak = 0;
  let ilkHata: SyntaxError | undefined;
  const ara = (i: number): Cozulmus | undefined => {
    enUzak = Math.max(enUzak, i);
    if (i === govde.length) {
      try {
        return cozumle(jetonlar, metin);
      } catch (e) {
        ilkHata = e as SyntaxError;
        return undefined;
      }
    }
    for (const anahtar of ANAHTARLAR) {
      if (!govde.startsWith(anahtar, i)) continue;
      jetonlar.push(SOZLUK.get(anahtar) as Jeton);
      const sonuc = ara(i + anahtar.length);
      jetonlar.pop();
      if (sonuc) return sonuc;
    }
    return undefined;
  };

  const sonuc = ara(0);
  if (sonuc) return sonuc;
  throw ilkHata ?? new SyntaxError(`Anlaşılamayan kısım "${govde.slice(enUzak, enUzak + 12)}": "${metin}"`);
}

/**
 * Türkçe yazılmış sayıyı `number`'a çevirir. Küçük/büyük harf, bitişik yazım ("BinİkiYüzElli"),
 * Türkçe karaktersiz yazım ("iki yuz elli"), "virgül" ve "tam" okunuşları desteklenir.
 * Yazım kurallarına uymayan metinler ("bir bin", "bir yüz", "iki iki") reddedilir.
 *
 * @example
 * yazidanSayiya('bin iki yüz elli')        // 1250
 * yazidanSayiya('BinİkiYüzElli')           // 1250
 * yazidanSayiya('eksi üç virgül sıfır beş') // -3.05
 * yazidanSayiya('üç tam yüzde beş')        // 3.05
 *
 * @throws {SyntaxError} Metin sayı olarak çözülemezse.
 * @throws {RangeError} Tam kısım 2^53 - 1'i aşarsa (bunun için `yazidanBigInt` kullanın).
 */
export function yazidanSayiya(metin: string): number {
  const { negatif, tam, kesir } = coz(metin);
  if (tam > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new RangeError(`"${metin}" JavaScript sayısına tam sığmıyor (2^53 üstü); yazidanBigInt kullanın.`);
  }
  const n = Number(kesir ? `${tam}.${kesir}` : `${tam}`);
  return negatif && n !== 0 ? -n : n;
}

/**
 * Türkçe yazılmış tam sayıyı `bigint`'e çevirir; 10^36 - 1'e kadar.
 *
 * @example
 * yazidanBigInt('bir kentilyon') // 1000000000000000000n
 *
 * @throws {SyntaxError} Metin sayı olarak çözülemezse.
 * @throws {RangeError} Sayının sıfır olmayan ondalık kısmı varsa.
 */
export function yazidanBigInt(metin: string): bigint {
  const { negatif, tam, kesir } = coz(metin);
  if (/[1-9]/.test(kesir)) {
    throw new RangeError(`Ondalıklı sayı bigint olamaz; yazidanSayiya kullanın: "${metin}"`);
  }
  return negatif ? -tam : tam;
}
