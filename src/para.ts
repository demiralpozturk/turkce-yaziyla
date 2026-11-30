import { ayristir, type GirdiSecenekleri, type SayiGirdisi } from './girdi.js';
import { tamSayiKelimeleri } from './kelimeler.js';
import { birlestir, type YazimSecenekleri } from './yazim.js';
import { basamakDogrula, yuvarla, type YuvarlamaModu } from './yuvarlama.js';

/** Para birimi tanımı. Kendi para biriminizi bu biçimde verebilirsiniz. */
export interface ParaBirimi {
  /** Ana birim adı: `'Türk lirası'`. Küçük harf modunda tanımlandığı gibi yazılır. */
  ana: string;
  /** Alt birim adı: `'kuruş'`. `altBasamak` 0 ise gerekmez. */
  alt?: string;
  /** Kısaltma modunda ana birim: `'TL'`. Verilmezse `ana` kullanılır. */
  anaKisa?: string;
  /** Kısaltma modunda alt birim: `'KR'`. Verilmezse `alt` kullanılır. */
  altKisa?: string;
  /** Alt birim hane sayısı (0-6). Varsayılan 2 (1 lira = 100 kuruş). */
  altBasamak?: number;
}

/** Hazır para birimleri. Adlar TDK yazımıyla; `harf: 'baslik'` ile "Türk Lirası" olur. */
export const PARA_BIRIMLERI = {
  TRY: { ana: 'Türk lirası', alt: 'kuruş', anaKisa: 'TL', altKisa: 'KR', altBasamak: 2 },
  USD: { ana: 'Amerikan doları', alt: 'sent', anaKisa: 'USD', altKisa: 'sent', altBasamak: 2 },
  EUR: { ana: 'avro', alt: 'sent', anaKisa: 'EUR', altKisa: 'sent', altBasamak: 2 },
  GBP: { ana: 'İngiliz sterlini', alt: 'peni', anaKisa: 'GBP', altKisa: 'peni', altBasamak: 2 },
} as const satisfies Record<string, Required<ParaBirimi>>;

/** Hazır para birimi kodları. `'TL'`, `'TRY'` ile aynıdır; küçük harf de kabul edilir. */
export type ParaKodu = keyof typeof PARA_BIRIMLERI | 'TL';

/** Hazır yazım kalıbı. `'fatura'`: `{ yalniz: true, kisaltma: true, harf: 'buyuk', bitisik: true }`. */
export type ParaStili = 'fatura';

export interface ParaSecenekleri extends YazimSecenekleri, GirdiSecenekleri {
  /** Para birimi kodu ya da kendi tanımınız. Varsayılan `'TRY'`. */
  paraBirimi?: ParaKodu | ParaBirimi;
  /** Alt birim hanesinden fazlası nasıl yuvarlanır. Varsayılan `'yarim-yukari'` (ticari yuvarlama). */
  yuvarlama?: YuvarlamaModu;
  /** Hazır kalıp. Ayrıca verilen seçenekler kalıbın üzerine yazar. */
  stil?: ParaStili;
  /** Başa "yalnız" ekle (faturadaki "Yalnız ... TL" kalıbı). */
  yalniz?: boolean;
  /** Birim adları yerine kısaltmalarını kullan: TL / KR. */
  kisaltma?: boolean;
  /** Alt birim sıfırsa da yaz: "... Türk lirası sıfır kuruş". */
  sifirAltBirim?: boolean;
  /** Ana birim sıfırsa da yaz: "sıfır Türk lirası elli kuruş". */
  sifirAnaBirim?: boolean;
  /** Sonucun başına eklenecek metin (ör. `'#'`). Olduğu gibi eklenir. */
  onEk?: string;
  /** Sonucun sonuna eklenecek metin (ör. `'#'` ya da `'dır'`). Olduğu gibi eklenir. */
  sonEk?: string;
}

const FATURA: ParaSecenekleri = { yalniz: true, kisaltma: true, harf: 'buyuk', bitisik: true };

function paraBirimiBul(p: ParaKodu | ParaBirimi | undefined): Required<ParaBirimi> {
  if (p === undefined) return PARA_BIRIMLERI.TRY;
  if (typeof p === 'string') {
    const kod = p.toUpperCase() === 'TL' ? 'TRY' : p.toUpperCase();
    if (Object.prototype.hasOwnProperty.call(PARA_BIRIMLERI, kod)) {
      return PARA_BIRIMLERI[kod as keyof typeof PARA_BIRIMLERI];
    }
    throw new RangeError(
      `Bilinmeyen para birimi: "${p}". Hazır olanlar: TRY (TL), USD, EUR, GBP; başka bir birim için nesne verin.`,
    );
  }
  if (typeof p !== 'object' || p === null || typeof p.ana !== 'string' || p.ana.trim() === '') {
    throw new TypeError('paraBirimi bir kod ya da en azından "ana" adı olan bir nesne olmalı.');
  }
  const altBasamak = basamakDogrula(p.altBasamak ?? 2, 'altBasamak', 6);
  const alt = p.alt ?? '';
  if (altBasamak > 0 && alt.trim() === '') {
    throw new TypeError('altBasamak 0 değilse paraBirimi.alt (alt birim adı) gerekli.');
  }
  return { ana: p.ana, alt, anaKisa: p.anaKisa ?? p.ana, altKisa: p.altKisa ?? alt, altBasamak };
}

function stilUygula(s: ParaSecenekleri): ParaSecenekleri {
  if (s.stil === undefined) return s;
  if (s.stil !== 'fatura') {
    throw new TypeError(`stil yalnızca 'fatura' olabilir, gelen: ${String(s.stil)}`);
  }
  const sonuc: ParaSecenekleri = { ...FATURA };
  for (const [anahtar, deger] of Object.entries(s)) {
    if (deger !== undefined) (sonuc as Record<string, unknown>)[anahtar] = deger;
  }
  return sonuc;
}

/**
 * Para tutarını Türkçe yazıya çevirir. Tutar, para biriminin alt birim hanesine
 * (TL için 2) seçilen yuvarlama moduyla yuvarlanır; yuvarlama kayan nokta değil
 * ondalık metin üzerinde yapılır, bu yüzden 1.005 -> 1,01 olur.
 *
 * @example
 * paraYaziyla(1250.3)                       // "bin iki yüz elli Türk lirası otuz kuruş"
 * paraYaziyla(1250.3, { harf: 'baslik' })   // "Bin İki Yüz Elli Türk Lirası Otuz Kuruş"
 * paraYaziyla(1250.3, { stil: 'fatura' })   // "YALNIZ BİNİKİYÜZELLİ TL OTUZ KR"
 * paraYaziyla(99.9, { paraBirimi: 'USD' })  // "doksan dokuz Amerikan doları doksan sent"
 * paraYaziyla('0,50')                       // "elli kuruş"
 *
 * @throws {TypeError} Girdi okunamazsa ya da seçenek geçersizse.
 * @throws {RangeError} Tutar sonlu değilse, çok büyükse, para birimi bilinmiyorsa ya da `yuvarlama: 'hata'` iken fazla hane varsa.
 */
export function paraYaziyla(tutar: SayiGirdisi, secenekler: ParaSecenekleri = {}): string {
  const s = stilUygula(secenekler);
  const para = paraBirimiBul(s.paraBirimi);
  const { negatif, tam, kesir } = ayristir(tutar, s.ondalikAyirici);
  const olcekli = yuvarla(tam, kesir, para.altBasamak, s.yuvarlama);
  const carpan = 10n ** BigInt(para.altBasamak);
  const ana = olcekli / carpan;
  const alt = olcekli % carpan;
  const altVar = para.altBasamak > 0;

  const gruplar: string[][] = [];
  if (s.yalniz) gruplar.push(['yalnız']);
  if (negatif && olcekli > 0n) gruplar.push(['eksi']);
  if (ana > 0n || alt === 0n || s.sifirAnaBirim || !altVar) {
    gruplar.push(tamSayiKelimeleri(ana), [s.kisaltma ? para.anaKisa : para.ana]);
  }
  if (altVar && (alt > 0n || s.sifirAltBirim)) {
    gruplar.push(tamSayiKelimeleri(alt), [s.kisaltma ? para.altKisa : para.alt]);
  }
  return (s.onEk ?? '') + birlestir(gruplar, s) + (s.sonEk ?? '');
}
