/**
 * Harf durumu:
 * - `'kucuk'`: bin iki yüz elli (para birimi adları tanımlandığı gibi kalır: Türk lirası)
 * - `'buyuk'`: BİN İKİ YÜZ ELLİ (Türkçe kurallarıyla: i -> İ, ı -> I)
 * - `'baslik'`: Bin İki Yüz Elli
 */
export type HarfDurumu = 'kucuk' | 'buyuk' | 'baslik';

export interface YazimSecenekleri {
  /** Harf durumu. Varsayılan `'kucuk'`. */
  harf?: HarfDurumu;
  /**
   * Sayı kelimelerini boşluksuz yaz: `"binikiyüzelli"`, `harf: 'baslik'` ile `"BinİkiYüzElli"`.
   * Çek, senet ve faturada araya kelime eklenmesini önlemek için kullanılır. Varsayılan `false`.
   */
  bitisik?: boolean;
}

/** Türkçe büyük harf: "i" -> "İ", "ı" -> "I". Ortamın yerel ayarına (ICU) bağlı değildir. */
export function buyukHarf(metin: string): string {
  return metin.replace(/i/g, 'İ').toUpperCase();
}

/** Türkçe küçük harf: "I" -> "ı", "İ" -> "i". Ortamın yerel ayarına (ICU) bağlı değildir. */
export function kucukHarf(metin: string): string {
  return metin.replace(/I/g, 'ı').replace(/İ/g, 'i').toLowerCase();
}

function harfUygula(kelime: string, harf: HarfDurumu): string {
  if (harf === 'buyuk') return buyukHarf(kelime);
  if (harf === 'baslik') return kelime.replace(/(^|\s)(\S)/g, (_, bosluk: string, h: string) => bosluk + buyukHarf(h));
  return kelime;
}

/** @internal Seçenekleri doğrular, varsayılanları uygular. */
export function harfDurumu(harf: HarfDurumu | undefined): HarfDurumu {
  if (harf === undefined) return 'kucuk';
  if (harf !== 'kucuk' && harf !== 'buyuk' && harf !== 'baslik') {
    throw new TypeError(`harf 'kucuk', 'buyuk' ya da 'baslik' olmalı, gelen: ${String(harf)}`);
  }
  return harf;
}

/**
 * @internal Kelime gruplarını birleştirir. Bitişik yazımda bir grubun kelimeleri boşluksuz
 * birleşir; gruplar (ör. sayı ve para birimi adı) arasında her zaman boşluk kalır.
 */
export function birlestir(gruplar: string[][], s: YazimSecenekleri): string {
  const harf = harfDurumu(s.harf);
  const ara = s.bitisik ? '' : ' ';
  return gruplar
    .filter((g) => g.length > 0)
    .map((g) => g.map((k) => harfUygula(k, harf)).join(ara))
    .join(' ');
}
