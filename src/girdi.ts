/**
 * Kabul edilen sayı girdileri.
 *
 * Kayan nokta sorunlarından kaçınmak için büyük ya da hassas değerleri
 * `bigint` veya metin (`"1250.75"`, `"1.250,75"`) olarak verin.
 */
export type SayiGirdisi = number | bigint | string;

/** Metin girdide ondalık ayırıcı olarak kullanılan karakter. */
export type OndalikAyirici = '.' | ',';

export interface GirdiSecenekleri {
  /**
   * Metin girdide ondalık ayırıcı. Verilirse diğer karakter binlik ayırıcı sayılır.
   * Verilmezse otomatik algılanır; `"1.250"` gibi iki türlü okunabilen girdilerde
   * tahmin yürütülmez, `TypeError` fırlatılır.
   */
  ondalikAyirici?: OndalikAyirici;
}

/** @internal Girdinin işaret, tam kısım ve ondalık rakamlara ayrılmış hali. */
export interface Ayristirilmis {
  negatif: boolean;
  tam: bigint;
  /** Ondalık rakamlar; sondaki sıfırlar korunur. */
  kesir: string;
}

const USTEL = /^(\d+)(?:\.(\d+))?e([+-]?\d+)$/i;
const AZAMI_US = 1000;

/** `1.5e-7` gibi üstel gösterimi düz ondalık metne açar. */
function ussuAc(m: RegExpExecArray): string {
  const tamRakam = m[1] as string;
  const rakamlar = tamRakam + (m[2] ?? '');
  const us = Number(m[3]);
  if (Math.abs(us) > AZAMI_US) {
    throw new RangeError(`Üs çok büyük: ${m[0]}`);
  }
  const nokta = tamRakam.length + us;
  if (nokta <= 0) return `0.${'0'.repeat(-nokta)}${rakamlar}`;
  if (nokta >= rakamlar.length) return rakamlar + '0'.repeat(nokta - rakamlar.length);
  return `${rakamlar.slice(0, nokta)}.${rakamlar.slice(nokta)}`;
}

function sayidan(n: number): string {
  if (!Number.isFinite(n)) {
    throw new RangeError(`Sonlu bir sayı bekleniyordu, gelen: ${n}`);
  }
  if (Math.abs(n) > Number.MAX_SAFE_INTEGER) {
    throw new RangeError(
      `${n} JavaScript sayısı olarak tam saklanamıyor (2^53 üstü); bigint ya da metin olarak verin.`,
    );
  }
  // String(), sayıyı geri okunduğunda aynı değeri veren en kısa ondalık biçimde yazar:
  // 1.005 -> "1.005". Yuvarlama bu metin üzerinde yapıldığı için 1.005 * 100 gibi
  // kayan nokta hataları oluşmaz.
  const metin = String(Math.abs(n));
  const m = USTEL.exec(metin);
  return m ? ussuAc(m) : metin;
}

function sayac(metin: string, karakter: string): number {
  return metin.split(karakter).length - 1;
}

function metinden(ham: string, secilen: OndalikAyirici | undefined): { negatif: boolean; govde: string } {
  let m = ham.trim();
  let negatif = false;
  const ilk = m[0];
  if (ilk === '-' || ilk === '−') {
    negatif = true;
    m = m.slice(1);
  } else if (ilk === '+') {
    m = m.slice(1);
  }

  const ustel = USTEL.exec(m);
  if (ustel) return { negatif, govde: ussuAc(ustel) };

  if (!/^[\d.,]+$/.test(m) || !/\d/.test(m)) {
    throw new TypeError(`Sayı olarak okunamadı: "${ham}"`);
  }

  let ondalik = secilen;
  if (!ondalik) {
    const nokta = sayac(m, '.');
    const virgul = sayac(m, ',');
    if (nokta > 0 && virgul > 0) {
      ondalik = m.lastIndexOf('.') > m.lastIndexOf(',') ? '.' : ',';
    } else if (nokta + virgul > 1) {
      // Tek tür ayırıcı birden çok kez geçiyorsa binlik ayırıcıdır: "1.250.000"
      ondalik = nokta > 0 ? ',' : '.';
    } else if (nokta + virgul === 1) {
      const ayirici: OndalikAyirici = nokta > 0 ? '.' : ',';
      const [sol, sag] = m.split(ayirici) as [string, string];
      if (/^[1-9]\d{0,2}$/.test(sol) && /^\d{3}$/.test(sag)) {
        throw new TypeError(
          `Belirsiz sayı: "${ham}". "${ayirici}" binlik ayırıcı mı ondalık ayırıcı mı anlaşılamıyor; ` +
            `ondalikAyirici seçeneğini '.' ya da ',' olarak verin.`,
        );
      }
      ondalik = ayirici;
    } else {
      ondalik = ',';
    }
  }

  const binlik = ondalik === '.' ? ',' : '.';
  const parcalar = m.split(ondalik);
  if (parcalar.length > 2) {
    throw new TypeError(`Birden fazla ondalık ayırıcı var: "${ham}"`);
  }
  const tamKisim = parcalar[0] as string;
  const kesir = parcalar[1];
  if (kesir !== undefined && !/^\d+$/.test(kesir)) {
    throw new TypeError(`Ondalık kısım okunamadı: "${ham}"`);
  }
  const gruplar = tamKisim.split(binlik);
  if (
    gruplar.length > 1 &&
    (!/^[1-9]\d{0,2}$/.test(gruplar[0] as string) || !gruplar.slice(1).every((g) => /^\d{3}$/.test(g)))
  ) {
    throw new TypeError(`Binlik ayırıcılar yanlış yerde: "${ham}"`);
  }
  const tam = gruplar.join('');
  if (!/^\d+$/.test(tam)) {
    throw new TypeError(`Sayı olarak okunamadı: "${ham}"`);
  }
  return { negatif, govde: kesir === undefined ? tam : `${tam}.${kesir}` };
}

/** @internal Girdiyi işaret, tam kısım ve ondalık rakamlara ayırır. Kayan nokta aritmetiği kullanmaz. */
export function ayristir(girdi: SayiGirdisi, ondalikAyirici?: OndalikAyirici): Ayristirilmis {
  if (ondalikAyirici !== undefined && ondalikAyirici !== '.' && ondalikAyirici !== ',') {
    throw new TypeError(`ondalikAyirici '.' ya da ',' olmalı, gelen: ${String(ondalikAyirici)}`);
  }
  if (typeof girdi === 'bigint') {
    const negatif = girdi < 0n;
    return { negatif, tam: negatif ? -girdi : girdi, kesir: '' };
  }
  let sonuc: { negatif: boolean; govde: string };
  if (typeof girdi === 'number') {
    sonuc = { negatif: girdi < 0, govde: sayidan(girdi) };
  } else if (typeof girdi === 'string') {
    sonuc = metinden(girdi, ondalikAyirici);
  } else {
    throw new TypeError(
      `Sayı, bigint ya da metin bekleniyordu, gelen: ${girdi === null ? 'null' : typeof girdi}`,
    );
  }
  const [tam, kesir = ''] = sonuc.govde.split('.') as [string, string?];
  return { negatif: sonuc.negatif, tam: BigInt(tam), kesir };
}
