import { ayristir, type GirdiSecenekleri, type SayiGirdisi } from './girdi.js';
import { basamakDogrula, olcekliAyir, yuvarla, type YuvarlamaModu } from './yuvarlama.js';

export interface TlFormatSecenekleri extends GirdiSecenekleri {
  /** Para simgesi. Varsayılan `'₺'`; `'TL'` ya da simgesiz için `''` verilebilir. */
  sembol?: string;
  /** Simgenin yeri: `'sonra'` (varsayılan) "1.250,50 ₺", `'once'` "₺1.250,50". */
  sembolKonumu?: 'sonra' | 'once';
  /** Ondalık hane sayısı (0-20). Varsayılan 2. */
  ondalikBasamak?: number;
  /** Yuvarlama modu; `paraYaziyla` ile aynı. Varsayılan `'yarim-yukari'`. */
  yuvarlama?: YuvarlamaModu;
}

let binlikBicimleyici: Intl.NumberFormat | null | undefined;

/** Tam kısmı tr-TR binlik ayırıcısıyla yazar. Intl tr-TR verisi yoksa elle gruplar. */
function binlikliYaz(tam: bigint): string {
  if (binlikBicimleyici === undefined) {
    binlikBicimleyici = null;
    try {
      const f = new Intl.NumberFormat('tr-TR', { useGrouping: true, maximumFractionDigits: 0 });
      if (f.format(1234567n) === '1.234.567') binlikBicimleyici = f;
    } catch {
      // Intl yoksa ya da bigint desteklemiyorsa elle gruplanır.
    }
  }
  return binlikBicimleyici ? binlikBicimleyici.format(tam) : elleGrupla(tam);
}

function elleGrupla(tam: bigint): string {
  return tam.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Tutarı Türk lirası biçiminde yazar: "1.250,50 ₺". Binlik gruplama için `Intl.NumberFormat('tr-TR')`
 * kullanılır; yuvarlama ise `paraYaziyla` ile aynı ondalık motorla yapılır, böylece rakamla ve
 * yazıyla yazılan tutar hiçbir zaman çelişmez (1.005 -> "1,01 ₺" ve "bir Türk lirası bir kuruş").
 *
 * @example
 * tlFormat(1250.5)                         // "1.250,50 ₺"
 * tlFormat(1250.5, { sembolKonumu: 'once' }) // "₺1.250,50"
 * tlFormat('1250.5', { sembol: 'TL' })     // "1.250,50 TL"
 * tlFormat(-0.004)                         // "0,00 ₺"
 */
export function tlFormat(tutar: SayiGirdisi, secenekler: TlFormatSecenekleri = {}): string {
  const basamak = basamakDogrula(secenekler.ondalikBasamak ?? 2, 'ondalikBasamak', 20);
  const konum = secenekler.sembolKonumu ?? 'sonra';
  if (konum !== 'sonra' && konum !== 'once') {
    throw new TypeError(`sembolKonumu 'sonra' ya da 'once' olmalı, gelen: ${String(konum)}`);
  }
  const sembol = secenekler.sembol ?? '₺';
  const { negatif, tam, kesir } = ayristir(tutar, secenekler.ondalikAyirici);
  const olcekli = yuvarla(tam, kesir, basamak, secenekler.yuvarlama);
  const parca = olcekliAyir(olcekli, basamak);
  const sayi = binlikliYaz(parca.tam) + (basamak > 0 ? `,${parca.kesir}` : '');
  const isaret = negatif && olcekli > 0n ? '-' : '';
  if (sembol === '') return isaret + sayi;
  return konum === 'once' ? `${isaret}${sembol}${sayi}` : `${isaret}${sayi} ${sembol}`;
}
