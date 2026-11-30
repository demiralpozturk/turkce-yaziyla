import { ayristir, type GirdiSecenekleri, type SayiGirdisi } from './girdi.js';
import { paydaKelimeleri, tamSayiKelimeleri } from './kelimeler.js';
import { birlestir, type YazimSecenekleri } from './yazim.js';
import { basamakDogrula, olcekliAyir, yuvarla, type YuvarlamaModu } from './yuvarlama.js';

/**
 * Ondalık kısmın okunuşu:
 * - `'virgul'` (varsayılan): 3,05 -> "üç virgül sıfır beş"
 * - `'tam'`: 3,05 -> "üç tam yüzde beş" (matematikteki okunuş)
 */
export type OndalikStili = 'virgul' | 'tam';

export interface SayiSecenekleri extends YazimSecenekleri, GirdiSecenekleri {
  /** Ondalık kısmın okunuşu. Varsayılan `'virgul'`. */
  ondalikStili?: OndalikStili;
  /**
   * Ondalık kısmı bu kadar haneye yuvarla ve sabit tut: `2` ile 2,5 -> "iki virgül elli".
   * Verilmezse sondaki sıfırlar atılır: 2,50 -> "iki virgül beş".
   */
  ondalikBasamak?: number;
  /** `ondalikBasamak` ile birlikte kullanılan yuvarlama modu. Varsayılan `'yarim-yukari'`. */
  yuvarlama?: YuvarlamaModu;
}

/** `'tam'` stilinde desteklenen en çok ondalık hane (10^35 paydası). */
const TAM_STILI_AZAMI_HANE = 35;

function kesirKelimeleri(kesir: string, stil: OndalikStili): string[] {
  if (stil === 'tam') {
    if (kesir.length > TAM_STILI_AZAMI_HANE) {
      throw new RangeError(`'tam' okunuşunda en çok ${TAM_STILI_AZAMI_HANE} ondalık hane destekleniyor.`);
    }
    return ['tam', ...paydaKelimeleri(kesir.length), ...tamSayiKelimeleri(BigInt(kesir))];
  }
  const sifir = (/^0*/.exec(kesir) as RegExpExecArray)[0].length;
  const k = ['virgül'];
  for (let i = 0; i < sifir; i++) k.push('sıfır');
  k.push(...tamSayiKelimeleri(BigInt(kesir.slice(sifir))));
  return k;
}

/**
 * Sayıyı Türkçe yazıya çevirir.
 *
 * @example
 * sayiyiYaziyaCevir(1250)                                   // "bin iki yüz elli"
 * sayiyiYaziyaCevir(1_000_000)                              // "bir milyon"
 * sayiyiYaziyaCevir(-3.05)                                  // "eksi üç virgül sıfır beş"
 * sayiyiYaziyaCevir('3,05', { ondalikStili: 'tam' })        // "üç tam yüzde beş"
 * sayiyiYaziyaCevir(1250, { harf: 'baslik', bitisik: true }) // "BinİkiYüzElli"
 * sayiyiYaziyaCevir(10n ** 18n - 1n)                        // "dokuz yüz doksan dokuz katrilyon ..."
 *
 * @throws {TypeError} Girdi sayı olarak okunamazsa ya da seçenek geçersizse.
 * @throws {RangeError} Sayı sonlu değilse, 2^53 üstü bir `number` ise ya da tam kısmı 10^36 ve üstüyse.
 */
export function sayiyiYaziyaCevir(sayi: SayiGirdisi, secenekler: SayiSecenekleri = {}): string {
  const stil = secenekler.ondalikStili ?? 'virgul';
  if (stil !== 'virgul' && stil !== 'tam') {
    throw new TypeError(`ondalikStili 'virgul' ya da 'tam' olmalı, gelen: ${String(stil)}`);
  }
  const girdi = ayristir(sayi, secenekler.ondalikAyirici);
  const { negatif } = girdi;
  let { tam, kesir } = girdi;

  if (secenekler.ondalikBasamak === undefined) {
    kesir = kesir.replace(/0+$/, '');
  } else {
    const basamak = basamakDogrula(secenekler.ondalikBasamak, 'ondalikBasamak', 20);
    ({ tam, kesir } = olcekliAyir(yuvarla(tam, kesir, basamak, secenekler.yuvarlama), basamak));
    if (!/[1-9]/.test(kesir)) kesir = '';
  }

  const kelimeler: string[] = [];
  if (negatif && (tam > 0n || kesir !== '')) kelimeler.push('eksi');
  kelimeler.push(...tamSayiKelimeleri(tam));
  if (kesir !== '') kelimeler.push(...kesirKelimeleri(kesir, stil));
  return birlestir([kelimeler], secenekler);
}
