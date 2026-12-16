#!/usr/bin/env node
/* ============================================================================
   Atlas · Jogo — recorte dos mapinhas das missões
   ----------------------------------------------------------------------------
   Uso:   node atlas/tools/recortar-mapa.mjs
   Lê o contorno da terra do Natural Earth 1:50m (land-50m.json do pacote world-atlas 2.0.2), recorta a terra
   em cada caixa da lista MAPAS abaixo e grava atlas/jogo/mapas/<id>.json:
     { id, nome, caixa: [oeste, sul, leste, norte], fonte: { texto, url, versao, licenca, sha256, lidoEm },
       terra: [ anéis de [lng, lat] ] }
   Coordenadas com 3 casas. Cada arquivo fica com no máximo LIMITE_BYTES: quando passa, o contorno é
   simplificado (Douglas-Peucker) com a menor tolerância da lista TOLERANCIAS que couber.
   O contorno fica no cache (atlas/data/cache/natural-earth/, fora do git). Se faltar, é baixado do endereço
   de ORIGEM e conferido pelo SHA-256; se o SHA não bater, a ferramenta para com erro e não grava nada.
   Rodar de novo dá o mesmo resultado, byte a byte. Sem dependências: só Node 18+.
   ========================================================================== */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));

/* ------------------------------------------------------------ o que recortar */
// caixa: [oeste, sul, leste, norte], em graus. Proporção pensada para o palco do celular (a parte do globo acima
// da doca): largura sobre altura perto de 1,15, já com a correção do cosseno da latitude do centro.
export const MAPAS = [
  { id: 'malaca-singapura', nome: 'o estreito de Malaca e Singapura', caixa: [97.6, -1.6, 106, 5.7] },
  { id: 'malaca-desvios', nome: 'Malaca e os estreitos de Sunda e Lombok', caixa: [93, -13.5, 121, 10.5] },
];
export const LIMITE_BYTES = 60 * 1024;
const TOLERANCIAS = [0, 0.002, 0.005, 0.01, 0.015, 0.02, 0.03, 0.05, 0.08, 0.12];   // graus

export const ORIGEM = {
  url: 'https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-50m.json',
  versao: 'world-atlas 2.0.2 (Natural Earth 1:50m, land-50m.json)',
  licenca: 'Pacote world-atlas: ISC. Dados do Natural Earth: domínio público.',
  sha256: '619477ff690c086885e45cb91707d783805561bd75ae8e437b7d4694b0204e0f',
  bytes: 545534,
  lidoEm: '2026-12-16',
};
const CACHE = path.join(AQUI, '..', 'data', 'cache', 'natural-earth', 'land-50m.json');
export const PASTA_MAPAS = path.join(AQUI, '..', 'jogo', 'mapas');
const TOPOJSON = path.join(AQUI, '..', 'vendor', 'topojson-client.min.js');

/* ------------------------------------------------------------ contorno: cache ou download conferido */
const sha = buf => crypto.createHash('sha256').update(buf).digest('hex');
async function lerContorno() {
  let buf = null;
  try { buf = await fs.readFile(CACHE); } catch { /* falta no cache: baixa abaixo */ }
  if (!buf) {
    console.log(`Baixando ${ORIGEM.url} …`);
    const r = await fetch(ORIGEM.url);
    if (!r.ok) throw new Error(`não deu para baixar o contorno (resposta ${r.status})`);
    buf = Buffer.from(await r.arrayBuffer());
    if (sha(buf) !== ORIGEM.sha256) throw new Error(`o SHA-256 do contorno baixado (${sha(buf)}) não é o esperado (${ORIGEM.sha256}): nada foi gravado`);
    await fs.mkdir(path.dirname(CACHE), { recursive: true });
    await fs.writeFile(CACHE, buf);
  }
  if (sha(buf) !== ORIGEM.sha256) throw new Error(`o SHA-256 do contorno no cache (${sha(buf)}) não é o esperado (${ORIGEM.sha256}): apague ${path.relative(process.cwd(), CACHE)} e rode de novo`);
  return JSON.parse(buf.toString('utf8'));
}

/* ------------------------------------------------------------ geometria */
// Anéis da terra (todos os anéis de todos os polígonos: o desenho usa a regra par-ímpar, então lagos continuam buracos).
function aneisDaTerra(topo) {
  const topojson = createRequire(import.meta.url)(TOPOJSON);
  const fc = topojson.feature(topo, topo.objects.land);
  const geoms = fc.type === 'FeatureCollection' ? fc.features.map(f => f.geometry) : [fc.geometry];
  const aneis = [];
  for (const g of geoms) {
    if (!g) continue;
    const polis = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    for (const p of polis) for (const anel of p) aneis.push(anel);
  }
  return aneis;
}

// Douglas-Peucker num anel fechado: guarda o primeiro ponto e o mais distante dele, e simplifica as duas metades.
function distSeg(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy;
  let t = l2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}
function dp(pts, tol) {
  if (pts.length <= 2) return pts.slice();
  const manter = new Uint8Array(pts.length);
  manter[0] = manter[pts.length - 1] = 1;
  const pilha = [[0, pts.length - 1]];
  while (pilha.length) {
    const [i, j] = pilha.pop();
    let maior = -1, k = -1;
    for (let m = i + 1; m < j; m++) { const d = distSeg(pts[m], pts[i], pts[j]); if (d > maior) { maior = d; k = m; } }
    if (k >= 0 && maior > tol) { manter[k] = 1; pilha.push([i, k], [k, j]); }
  }
  return pts.filter((_, i) => manter[i]);
}
function simplificar(anel, tol) {
  if (!tol) return anel;
  const pts = anel[0][0] === anel[anel.length - 1][0] && anel[0][1] === anel[anel.length - 1][1] ? anel.slice(0, -1) : anel.slice();
  if (pts.length < 4) return anel;
  let longe = 0, dl = -1;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[0][0], pts[i][1] - pts[0][1]); if (d > dl) { dl = d; longe = i; } }
  const a = dp(pts.slice(0, longe + 1), tol), b = dp([...pts.slice(longe), pts[0]], tol);
  const r = [...a, ...b.slice(1)];
  return r.length >= 4 ? r : [];   // fechado: o último repete o primeiro; com menos de 3 pontos distintos, some
}

// Sutherland-Hodgman: recorta o anel na caixa (aresta por aresta).
function recortar(anel, [w, s, e, n]) {
  const arestas = [
    [p => p[0] >= w, (a, b) => { const t = (w - a[0]) / (b[0] - a[0]); return [w, a[1] + t * (b[1] - a[1])]; }],
    [p => p[0] <= e, (a, b) => { const t = (e - a[0]) / (b[0] - a[0]); return [e, a[1] + t * (b[1] - a[1])]; }],
    [p => p[1] >= s, (a, b) => { const t = (s - a[1]) / (b[1] - a[1]); return [a[0] + t * (b[0] - a[0]), s]; }],
    [p => p[1] <= n, (a, b) => { const t = (n - a[1]) / (b[1] - a[1]); return [a[0] + t * (b[0] - a[0]), n]; }],
  ];
  let pts = anel[0][0] === anel[anel.length - 1][0] && anel[0][1] === anel[anel.length - 1][1] ? anel.slice(0, -1) : anel.slice();
  for (const [dentro, corte] of arestas) {
    if (!pts.length) break;
    const saida = [];
    for (let i = 0; i < pts.length; i++) {
      const atual = pts[i], antes = pts[(i + pts.length - 1) % pts.length];
      if (dentro(atual)) { if (!dentro(antes)) saida.push(corte(antes, atual)); saida.push(atual); }
      else if (dentro(antes)) saida.push(corte(antes, atual));
    }
    pts = saida;
  }
  return pts;
}
const r3 = v => Math.round(v * 1000) / 1000 || 0;   // || 0: sem "-0"

function recortarMapa(aneis, mapa, tol) {
  const [w, s, e, n] = mapa.caixa;
  const terra = [];
  for (const anel of aneis) {
    // caixa do anel: o que fica todo fora não entra na conta
    let aw = 180, ae = -180, as = 90, an = -90;
    for (const [x, y] of anel) { if (x < aw) aw = x; if (x > ae) ae = x; if (y < as) as = y; if (y > an) an = y; }
    if (ae < w || aw > e || an < s || as > n) continue;
    const simples = simplificar(anel, tol);
    if (!simples.length) continue;
    const pts = [];
    for (const p of recortar(simples, mapa.caixa)) {
      const q = [r3(p[0]), r3(p[1])];
      const u = pts[pts.length - 1];
      if (!u || u[0] !== q[0] || u[1] !== q[1]) pts.push(q);
    }
    while (pts.length > 1 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) pts.pop();
    if (pts.length >= 3) terra.push(pts);
  }
  return terra;
}

function texto(mapa, terra) {
  const fonte = {
    texto: 'Natural Earth, contorno da terra 1:50m, pelo pacote world-atlas',
    url: ORIGEM.url, versao: ORIGEM.versao, licenca: ORIGEM.licenca, sha256: ORIGEM.sha256, lidoEm: ORIGEM.lidoEm,
  };
  const cab = JSON.stringify({ id: mapa.id, nome: mapa.nome, caixa: mapa.caixa, fonte });
  // um anel por linha: o arquivo fica legível no diff
  return `${cab.slice(0, -1)},\n"terra":[\n${terra.map(a => JSON.stringify(a)).join(',\n')}\n]}\n`;
}

export async function gerar({ gravar = true } = {}) {
  const aneis = aneisDaTerra(await lerContorno());
  const feitos = [];
  if (gravar) await fs.mkdir(PASTA_MAPAS, { recursive: true });
  for (const mapa of MAPAS) {
    let escolhido = null;
    for (const tol of TOLERANCIAS) {
      const terra = recortarMapa(aneis, mapa, tol);
      const t = texto(mapa, terra);
      if (Buffer.byteLength(t) <= LIMITE_BYTES) { escolhido = { tol, terra, t }; break; }
    }
    if (!escolhido) throw new Error(`${mapa.id}: nem com a maior tolerância o arquivo coube em ${LIMITE_BYTES} bytes`);
    if (gravar) await fs.writeFile(path.join(PASTA_MAPAS, `${mapa.id}.json`), escolhido.t);
    feitos.push({ id: mapa.id, bytes: Buffer.byteLength(escolhido.t), aneis: escolhido.terra.length, tolerancia: escolhido.tol, texto: escolhido.t });
  }
  return feitos;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    for (const f of await gerar()) console.log(`${f.id}: ${f.bytes} bytes, ${f.aneis} anéis, tolerância ${f.tolerancia}°`);
    console.log(`OK: ${MAPAS.length} mapas em atlas/jogo/mapas/.`);
  } catch (e) {
    console.error(`ERRO  ${e.message}`);
    process.exit(1);
  }
}
