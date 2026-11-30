/** @internal */
export const BIRLER = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'] as const;

/** @internal */
export const ONLAR = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'] as const;

/** @internal Kısa ölçek: her biri bir öncekinin bin katı. */
export const OLCEKLER = [
  '',
  'bin',
  'milyon',
  'milyar',
  'trilyon',
  'katrilyon',
  'kentilyon',
  'seksilyon',
  'septilyon',
  'oktilyon',
  'nonilyon',
  'desilyon',
] as const;

/** Desteklenen en büyük tam sayının bir fazlası: 10^36 (36 basamak, "dokuz yüz doksan dokuz desilyon ..."). */
export const UST_SINIR: bigint = 10n ** BigInt(OLCEKLER.length * 3);

function grupKelimeleri(n: number, k: string[]): void {
  const yuz = Math.floor(n / 100);
  const on = Math.floor((n % 100) / 10);
  const bir = n % 10;
  // "bir yüz" değil "yüz"
  if (yuz > 1) k.push(BIRLER[yuz] as string);
  if (yuz > 0) k.push('yüz');
  if (on > 0) k.push(ONLAR[on] as string);
  if (bir > 0) k.push(BIRLER[bir] as string);
}

/** @internal Negatif olmayan tam sayıyı kelime dizisine çevirir: 1250n -> ["bin", "iki", "yüz", "elli"]. */
export function tamSayiKelimeleri(n: bigint): string[] {
  if (n >= UST_SINIR) {
    throw new RangeError(
      `Sayı çok büyük: en fazla ${OLCEKLER.length * 3} basamaklı tam kısım destekleniyor (10^36 - 1).`,
    );
  }
  if (n === 0n) return ['sıfır'];
  const gruplar: number[] = [];
  for (let kalan = n; kalan > 0n; kalan /= 1000n) gruplar.push(Number(kalan % 1000n));
  const k: string[] = [];
  for (let i = gruplar.length - 1; i >= 0; i--) {
    const g = gruplar[i] as number;
    if (g === 0) continue;
    // "bir bin" değil "bin"; ama "bir milyon", "yüz bir bin"
    if (!(i === 1 && g === 1)) grupKelimeleri(g, k);
    if (i > 0) k.push(OLCEKLER[i] as string);
  }
  return k;
}

const UNLULER = /[aeıioöuü]/g;

/** @internal Kelimenin son ünlüsü. Yalnızca kütüphanenin kendi (ünlü içeren) kelimeleri için kullanılır. */
export function sonUnlu(kelime: string): string {
  const u = kelime.match(UNLULER) as RegExpMatchArray;
  return u[u.length - 1] as string;
}

/** @internal Bulunma hali eki (-de/-da/-te/-ta): "yüz" -> "yüzde", "milyon" -> "milyonda". */
export function bulunmaHali(kelime: string): string {
  const unlu = 'aıou'.includes(sonUnlu(kelime)) ? 'a' : 'e';
  const unsuz = /[fstkçşhp]$/.test(kelime) ? 't' : 'd';
  return kelime + unsuz + unlu;
}

/**
 * @internal 10^k paydasının kelimeleri, son kelime bulunma halinde:
 * 1 -> ["onda"], 2 -> ["yüzde"], 4 -> ["on", "binde"], 6 -> ["milyonda"].
 */
export function paydaKelimeleri(basamak: number): string[] {
  const k = tamSayiKelimeleri(10n ** BigInt(basamak));
  // "bir milyonda" değil "milyonda": milyonda bir
  if (k[0] === 'bir') k.shift();
  k[k.length - 1] = bulunmaHali(k[k.length - 1] as string);
  return k;
}
