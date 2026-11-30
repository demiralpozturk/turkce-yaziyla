/**
 * Ondalık yuvarlama modu. Yuvarlama sayının mutlak değeri üzerinde yapılır, işaret sonra eklenir:
 * - `'yarim-yukari'` (varsayılan, ticari yuvarlama): yarım ve üstü sıfırdan uzağa. 1,005 -> 1,01; -1,005 -> -1,01
 * - `'yarim-cift'` (banker yuvarlaması): tam yarımda çift olana. 1,005 -> 1,00; 1,015 -> 1,02
 * - `'kes'`: fazla haneleri at. 1,009 -> 1,00
 * - `'yukari'`: fazla hane varsa sıfırdan uzağa. 1,001 -> 1,01
 * - `'hata'`: fazla hane varsa `RangeError` fırlat (tutar zaten yuvarlanmış olmalı)
 */
export type YuvarlamaModu = 'yarim-yukari' | 'yarim-cift' | 'kes' | 'yukari' | 'hata';

const MODLAR: readonly string[] = ['yarim-yukari', 'yarim-cift', 'kes', 'yukari', 'hata'];

/** @internal */
export function basamakDogrula(basamak: number, ad: string, azami: number): number {
  if (!Number.isInteger(basamak) || basamak < 0 || basamak > azami) {
    throw new RangeError(`${ad} 0 ile ${azami} arasında bir tam sayı olmalı, gelen: ${String(basamak)}`);
  }
  return basamak;
}

/**
 * @internal Mutlak değeri `basamak` ondalık haneye yuvarlar ve 10^basamak ile çarpılmış
 * tam sayı olarak döndürür: (1n, "005", 2, 'yarim-yukari') -> 101n.
 */
export function yuvarla(
  tam: bigint,
  kesir: string,
  basamak: number,
  mod: YuvarlamaModu = 'yarim-yukari',
): bigint {
  if (!MODLAR.includes(mod)) {
    throw new TypeError(`yuvarlama şunlardan biri olmalı: ${MODLAR.join(', ')}; gelen: ${String(mod)}`);
  }
  const ilk = kesir.slice(0, basamak).padEnd(basamak, '0');
  const artan = kesir.slice(basamak);
  let deger = tam * 10n ** BigInt(basamak) + (basamak > 0 ? BigInt(ilk) : 0n);
  if (!/[1-9]/.test(artan)) return deger;

  const ilkArtan = artan[0] as string;
  switch (mod) {
    case 'hata':
      throw new RangeError(`${basamak} ondalık haneden fazlası var; yuvarlama: 'hata' seçili.`);
    case 'kes':
      return deger;
    case 'yukari':
      return deger + 1n;
    case 'yarim-cift': {
      const yarimdanBuyuk = ilkArtan > '5' || (ilkArtan === '5' && /[1-9]/.test(artan.slice(1)));
      const tamYarim = ilkArtan === '5' && !yarimdanBuyuk;
      if (yarimdanBuyuk || (tamYarim && deger % 2n === 1n)) deger += 1n;
      return deger;
    }
    default:
      return ilkArtan >= '5' ? deger + 1n : deger;
  }
}

/** @internal 10^basamak ile çarpılmış değeri tam kısım ve sabit uzunlukta ondalık rakamlara ayırır. */
export function olcekliAyir(olcekli: bigint, basamak: number): { tam: bigint; kesir: string } {
  const metin = olcekli.toString().padStart(basamak + 1, '0');
  const bol = metin.length - basamak;
  return { tam: BigInt(metin.slice(0, bol)), kesir: metin.slice(bol) };
}
