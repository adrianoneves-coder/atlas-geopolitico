// Gera atlas/img/compartilhar-og.png (1200 x 630): o título é aplicado por código sobre img/compartilhar.png.
// Regenerar: node atlas/tools/gerar-compartilhar.mjs   (precisa do Edge ou do Chrome instalado; sem dependências)
import { existsSync, statSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import zlib from 'node:zlib';

const W = 1200, H = 630;
const molde = fileURLToPath(new URL('./compartilhar.html', import.meta.url));
const saida = fileURLToPath(new URL('../img/compartilhar-og.png', import.meta.url));

const pf = process.env.PROGRAMFILES, pf86 = process.env['PROGRAMFILES(X86)'], local = process.env.LOCALAPPDATA;
const candidatos = [
  pf && `${pf}/Microsoft/Edge/Application/msedge.exe`,
  pf86 && `${pf86}/Microsoft/Edge/Application/msedge.exe`,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  pf && `${pf}/Google/Chrome/Application/chrome.exe`,
  pf86 && `${pf86}/Google/Chrome/Application/chrome.exe`,
  local && `${local}/Google/Chrome/Application/chrome.exe`,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].filter(Boolean);
const navegador = candidatos.find(existsSync);
if (!navegador) {
  console.error('Não achei o Edge nem o Chrome. Instale um deles e rode de novo.');
  process.exit(1);
}

execFileSync(navegador, [
  '--headless', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
  `--screenshot=${saida}`, `--window-size=${W},${H}`, pathToFileURL(molde).href,
], { stdio: 'ignore' });

/* ---- PNG do navegador (RGB, ~600 kB) -> PNG de 256 cores, menor que 400 kB (as redes sociais cortam arquivos grandes) */
const png = readFileSync(saida);
if (png.readUInt32BE(16) !== W || png.readUInt32BE(20) !== H || png[24] !== 8 || png[25] !== 2 || png[28] !== 0) {
  console.error('A captura do navegador não é um PNG RGB de 8 bits, 1200 x 630.'); process.exit(1);
}
const idat = []; let p = 8;
while (p < png.length) { const l = png.readUInt32BE(p); if (png.toString('latin1', p + 4, p + 8) === 'IDAT') idat.push(png.subarray(p + 8, p + 8 + l)); p += 12 + l; }
const raw = zlib.inflateSync(Buffer.concat(idat)), st = W * 3, rgb = Buffer.alloc(H * st);
for (let y = 0; y < H; y++) {            // desfaz os filtros do PNG
  const f = raw[y * (st + 1)];
  for (let x = 0; x < st; x++) {
    const v = raw[y * (st + 1) + 1 + x], a = x >= 3 ? rgb[y * st + x - 3] : 0, u = y ? rgb[(y - 1) * st + x] : 0, c = x >= 3 && y ? rgb[(y - 1) * st + x - 3] : 0;
    let r = v;
    if (f === 1) r = v + a; else if (f === 2) r = v + u; else if (f === 3) r = v + ((a + u) >> 1);
    else if (f === 4) { const q = a + u - c, pa = Math.abs(q - a), pb = Math.abs(q - u), pc = Math.abs(q - c); r = v + (pa <= pb && pa <= pc ? a : pb <= pc ? u : c); }
    rgb[y * st + x] = r & 255;
  }
}

// corte mediano: 256 cores a partir das cores que existem na imagem
const cont = new Map();
for (let i = 0; i < rgb.length; i += 3) { const k = (rgb[i] << 16) | (rgb[i + 1] << 8) | rgb[i + 2]; cont.set(k, (cont.get(k) || 0) + 1); }
let caixas = [[...cont].map(([k, n]) => [k >> 16, (k >> 8) & 255, k & 255, n])];
while (caixas.length < 256) {
  let bi = -1, bp = 0;
  caixas.forEach((cx, i) => {
    if (cx.length < 2) return;
    const n = cx.reduce((s, c) => s + c[3], 0), amp = Math.max(...[0, 1, 2].map(ch => Math.max(...cx.map(c => c[ch])) - Math.min(...cx.map(c => c[ch]))));
    if (n * amp > bp) { bp = n * amp; bi = i; }
  });
  if (bi < 0) break;
  const cx = caixas[bi];
  const eixo = [0, 1, 2].map(ch => Math.max(...cx.map(c => c[ch])) - Math.min(...cx.map(c => c[ch])));
  const ch = eixo.indexOf(Math.max(...eixo));
  cx.sort((a, b) => a[ch] - b[ch]);
  const meio = cx.reduce((s, c) => s + c[3], 0) / 2; let acc = 0, corte = 1;
  for (let i = 0; i < cx.length - 1; i++) { acc += cx[i][3]; corte = i + 1; if (acc >= meio) break; }
  caixas.splice(bi, 1, cx.slice(0, corte), cx.slice(corte));
}
const pal = caixas.map(cx => { const n = cx.reduce((s, c) => s + c[3], 0); return [0, 1, 2].map(ch => Math.round(cx.reduce((s, c) => s + c[ch] * c[3], 0) / n)); });
const idx = new Map();
for (const k of cont.keys()) {
  const r = k >> 16, g = (k >> 8) & 255, b = k & 255; let m = 1e18, mi = 0;
  pal.forEach((c, i) => { const d = (c[0] - r) ** 2 + (c[1] - g) ** 2 + (c[2] - b) ** 2; if (d < m) { m = d; mi = i; } });
  idx.set(k, mi);
}
const linhas = [];
for (let y = 0; y < H; y++) {
  const l = Buffer.alloc(W + 1);
  for (let x = 0; x < W; x++) { const i = y * st + x * 3; l[x + 1] = idx.get((rgb[i] << 16) | (rgb[i + 1] << 8) | rgb[i + 2]); }
  linhas.push(l);
}

const crcTab = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = buf => { let c = 0xffffffff; for (const b of buf) c = crcTab[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const bloco = (tipo, dados) => {
  const b = Buffer.alloc(12 + dados.length);
  b.writeUInt32BE(dados.length, 0); b.write(tipo, 4, 'latin1'); dados.copy(b, 8);
  b.writeUInt32BE(crc(b.subarray(4, 8 + dados.length)), 8 + dados.length); return b;
};
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 3;
writeFileSync(saida, Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', ihdr),
  bloco('PLTE', Buffer.from(pal.flat())),
  bloco('IDAT', zlib.deflateSync(Buffer.concat(linhas), { level: 9, memLevel: 9 })), bloco('IEND', Buffer.alloc(0)),
]));

const out = readFileSync(saida);
console.log(`${saida}\n${out.readUInt32BE(16)} x ${out.readUInt32BE(20)} px, ${(statSync(saida).size / 1024).toFixed(0)} kB`);
if (out.readUInt32BE(16) !== W || out.readUInt32BE(20) !== H) { console.error('Tamanho inesperado: a imagem deve ter 1200 x 630.'); process.exit(1); }
