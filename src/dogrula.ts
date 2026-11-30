/**
 * @internal Seçenek değerini izin verilenler arasında doğrular; verilmemişse varsayılanı döndürür.
 * Tüm seçenek hataları aynı biçimde ve aynı yerden üretilir.
 */
export function secim<T extends string, V extends T | undefined>(
  ad: string,
  deger: T | undefined,
  izinli: readonly T[],
  varsayilan: V,
): T | V {
  if (deger === undefined) return varsayilan;
  if (!izinli.includes(deger)) {
    throw new TypeError(`${ad} şunlardan biri olmalı: ${izinli.join(', ')}; gelen: ${String(deger)}`);
  }
  return deger;
}

/** @internal Hata mesajları için değerin türü: null, undefined, object, ... */
export function turAdi(deger: unknown): string {
  return deger === null ? 'null' : typeof deger;
}
