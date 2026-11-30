import { ayristir, type GirdiSecenekleri, type SayiGirdisi } from './girdi.js';
import { sonUnlu, tamSayiKelimeleri } from './kelimeler.js';
import { birlestir, type YazimSecenekleri } from './yazim.js';

export interface SiraSecenekleri extends YazimSecenekleri, GirdiSecenekleri {
  /** Kısa yazım: 1 -> "1.", 23 -> "23.". Varsayılan `false`. */
  kisa?: boolean;
}

const UYUM: Record<string, string> = { a: 'ı', ı: 'ı', o: 'u', u: 'u', e: 'i', i: 'i', ö: 'ü', ü: 'ü' };

/** Sıra sayı eki (-ıncı/-inci/-uncu/-üncü), ünlü uyumuyla: "üç" -> "üçüncü", "dört" -> "dördüncü". */
function siraKelimesi(kelime: string): string {
  const unlu = UYUM[sonUnlu(kelime)] as string;
  // "dört" ünlüyle başlayan ek alınca yumuşar: dördüncü
  const govde = kelime === 'dört' ? 'dörd' : kelime;
  return /[aeıioöuü]$/.test(kelime) ? `${govde}nc${unlu}` : `${govde}${unlu}nc${unlu}`;
}

/**
 * Sıra sayısı: 1 -> "birinci", 4 -> "dördüncü", 100 -> "yüzüncü", 1000 -> "bininci".
 * `kisa: true` ile "1.", "2." biçiminde yazar.
 *
 * @example
 * siraSayisi(1)                       // "birinci"
 * siraSayisi(23)                      // "yirmi üçüncü"
 * siraSayisi(1000)                    // "bininci"
 * siraSayisi(1_000_000)               // "bir milyonuncu"
 * siraSayisi(3, { kisa: true })       // "3."
 * siraSayisi(21, { harf: 'buyuk' })   // "YİRMİ BİRİNCİ"
 *
 * @throws {RangeError} Sayı negatif ya da tam sayı değilse.
 */
export function siraSayisi(sayi: SayiGirdisi, secenekler: SiraSecenekleri = {}): string {
  const { negatif, tam, kesir } = ayristir(sayi, secenekler.ondalikAyirici);
  if (/[1-9]/.test(kesir) || (negatif && tam > 0n)) {
    throw new RangeError(`Sıra sayısı için negatif olmayan bir tam sayı gerekiyor, gelen: ${String(sayi)}`);
  }
  const k = tamSayiKelimeleri(tam);
  if (secenekler.kisa) return `${tam}.`;
  k[k.length - 1] = siraKelimesi(k[k.length - 1] as string);
  return birlestir([k], secenekler);
}
