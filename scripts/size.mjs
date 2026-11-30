// Derlenmiş paketin küçültülmüş (minify) + gzip/brotli boyutunu ölçer: tamamı ve her fonksiyon tek başına.
// Kullanım: npm run build && npm run size
import { appendFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, gzipSync } from 'node:zlib';
import { build } from 'esbuild';

const giris = fileURLToPath(new URL('../dist/index.js', import.meta.url));
const disaAktarimlar = ['sayiyiYaziyaCevir', 'paraYaziyla', 'siraSayisi', 'yazidanSayiya', 'tlFormat'];

async function olc(kod) {
  const sonuc = await build({
    stdin: { contents: kod, resolveDir: process.cwd(), loader: 'js' },
    bundle: true,
    minify: true,
    format: 'esm',
    target: 'es2020',
    write: false,
    logLevel: 'silent',
  });
  const cikti = sonuc.outputFiles[0].contents;
  return { min: cikti.length, gzip: gzipSync(cikti, { level: 9 }).length, brotli: brotliCompressSync(cikti).length };
}

const kb = (b) => `${(b / 1024).toFixed(2)} KB`;
const satirlar = [['Tamamı (tüm dışa aktarımlar)', await olc(`export * from ${JSON.stringify(giris)};`)]];
for (const ad of disaAktarimlar) {
  satirlar.push([`yalnızca ${ad}`, await olc(`export { ${ad} } from ${JSON.stringify(giris)};`)]);
}

const tablo = [
  '| İçe aktarılan | min | min + gzip | min + brotli |',
  '| --- | ---: | ---: | ---: |',
  ...satirlar.map(([ad, b]) => `| ${ad} | ${kb(b.min)} | ${kb(b.gzip)} | ${kb(b.brotli)} |`),
].join('\n');

console.log(tablo);
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Paket boyutu\n\n${tablo}\n`);
}
