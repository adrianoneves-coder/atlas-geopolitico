#!/usr/bin/env node
/* ============================================================================
   Laboratório · Tocador de unidades — gera fatos.json e lugares.json
   ----------------------------------------------------------------------------
   Uso:   node atlas/lab/unidade/gerar-dados.mjs

   fatos.json   cópia dos fatos de codex/entregas/C-34-fatos.json (e de
                codex/entregas/C-41-fatos.json, se existir), só com os campos
                que o tocador mostra. O site publica só a pasta atlas/, por
                isso o tocador não lê codex/ direto. Por último entram os de
                atlas/lab/unidade/fatos-lab.json: fatos que o laboratório usa
                e que ainda não estão em codex/entregas/ (id repetido é erro).
   lugares.json posições que JÁ EXISTEM no repositório, cada uma com a origem:
                - gargalos de atlas/data/manual.json;
                - lugares de atlas/jogo/lugares.json (Wikidata, com a fonte);
                - países de atlas/js/data.js: código de duas letras, código
                  numérico do contorno (countries-110m), nome em português e o
                  ponto central que o data.js já traz (campo latlng do REST
                  Countries, gravado por atlas/tools/build-data.mjs).
                Nenhuma coordenada é escrita à mão aqui.

   Rodar de novo dá o mesmo resultado (sem data de geração, ordem fixa).
   Sem dependências: só Node 18+.
   ========================================================================== */
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, '..', '..', '..');
const rel = p => path.relative(RAIZ, p).split(path.sep).join('/');

const FONTES_FATOS = [
  path.join(RAIZ, 'codex', 'entregas', 'C-34-fatos.json'),
  path.join(RAIZ, 'codex', 'entregas', 'C-41-fatos.json'),   // opcional: só quando o Codex entregar
  path.join(AQUI, 'fatos-lab.json'),                          // opcional: fatos do laboratório que ainda não estão em codex/entregas/
];
const MANUAL = path.join(RAIZ, 'atlas', 'data', 'manual.json');
const LUGARES_JOGO = path.join(RAIZ, 'atlas', 'jogo', 'lugares.json');
const DATA = path.join(RAIZ, 'atlas', 'js', 'data.js');

const existe = p => fs.access(p).then(() => true, () => false);
const lerJson = async p => JSON.parse(await fs.readFile(p, 'utf8'));
const gravar = (p, obj) => fs.writeFile(p, JSON.stringify(obj, null, 2) + '\n', 'utf8');

/* ------------------------------------------------------------------ fatos */
const fatos = [];
const vistos = new Set();
const origens = [];
for (const arq of FONTES_FATOS) {
  if (!(await existe(arq))) continue;
  const j = await lerJson(arq);
  const lista = Array.isArray(j.fatos) ? j.fatos : [];
  origens.push(rel(arq));
  for (const f of lista) {
    if (!f || typeof f.id !== 'string') continue;
    if (vistos.has(f.id)) throw new Error(`fato repetido entre os arquivos: ${f.id}`);
    vistos.add(f.id);
    const fonte = f.fonte || {};
    fatos.push({
      id: f.id,
      frase: f.frase ?? null,
      valor: f.valor ?? null,
      unidade: f.unidade ?? null,
      ano: f.ano ?? null,
      fonte: { nome: fonte.nome ?? null, url: fonte.url ?? null, lido_em: fonte.lido_em ?? null },
      obs: f.obs ?? null,
      origem: rel(arq),
    });
  }
}
if (!fatos.length) throw new Error('nenhum fato lido: confira codex/entregas/C-34-fatos.json');

await gravar(path.join(AQUI, 'fatos.json'), {
  _nota: `GERADO por atlas/lab/unidade/gerar-dados.mjs. Não editar à mão. Cópia dos campos que o tocador mostra, lidos de: ${origens.join(', ')}.`,
  fatos,
});

/* ------------------------------------------------------------------ lugares */
const manual = await lerJson(MANUAL);
const lugares = {};
for (const g of manual.gargalos || []) {
  if (!g || typeof g.nome !== 'string' || typeof g.lat !== 'number' || typeof g.lng !== 'number') continue;
  // nome de exibição: o trecho do "desc" antes do travessão ("Estreito de Ormuz — ..."), que traz acentos
  const nome = typeof g.desc === 'string' && g.desc.includes(' — ') ? g.desc.split(' — ')[0].trim() : g.nome;
  lugares[g.nome] = { nome, lat: g.lat, lng: g.lng, origem: 'atlas/data/manual.json, gargalos' };
}
const doJogo = await lerJson(LUGARES_JOGO);
for (const [chave, l] of Object.entries(doJogo)) {
  if (!l || typeof l.lat !== 'number' || typeof l.lng !== 'number') continue;
  if (lugares[chave]) throw new Error(`lugar repetido entre manual.json e jogo/lugares.json: ${chave}`);
  const fonte = l.fonte || {};
  lugares[chave] = { nome: l.nome || chave, lat: l.lat, lng: l.lng, origem: `atlas/jogo/lugares.json (${fonte.texto || 'sem fonte'})` };
}

const caixa = { window: {} };
vm.runInNewContext(await fs.readFile(DATA, 'utf8'), caixa, { filename: DATA });
const paisesAtlas = caixa.window.ATLAS && caixa.window.ATLAS.paises;
if (!Array.isArray(paisesAtlas)) throw new Error('atlas/js/data.js sem a lista de países');
// centro de cada país: centroide do maior polígono do próprio contorno (atlas/vendor/countries-110m.json).
// O latlng do data.js (REST Countries) às vezes cai fora do país (Kuwait); fica só de reserva, para país sem contorno.
const tj = {};
vm.runInNewContext(await fs.readFile(path.join(RAIZ, 'atlas', 'vendor', 'topojson-client.min.js'), 'utf8'), Object.assign(tj, { self: tj }));
const topo = await lerJson(path.join(RAIZ, 'atlas', 'vendor', 'countries-110m.json'));
const centroPorNum = new Map();
for (const f of tj.topojson.feature(topo, topo.objects.countries).features) {
  if (!f.geometry) continue;
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [];
  let melhor = null;
  for (const poly of polys) {
    let anel = poly[0];
    if (anel.some((p, i) => i && Math.abs(p[0] - anel[i - 1][0]) > 180)) anel = anel.map(([x, y]) => [x < 0 ? x + 360 : x, y]);
    let a = 0, cx = 0, cy = 0;
    for (let i = 0; i < anel.length - 1; i++) {
      const [x0, y0] = anel[i], [x1, y1] = anel[i + 1], k = x0 * y1 - x1 * y0;
      a += k; cx += (x0 + x1) * k; cy += (y0 + y1) * k;
    }
    if (!a) continue;
    if (!melhor || Math.abs(a) > Math.abs(melhor.a)) melhor = { a, lng: cx / (3 * a), lat: cy / (3 * a) };
  }
  if (melhor) {
    const lng = melhor.lng > 180 ? melhor.lng - 360 : melhor.lng;
    centroPorNum.set(String(f.id), { lat: Math.round(melhor.lat * 100) / 100, lng: Math.round(lng * 100) / 100 });
  }
}
const paises = {};
for (const p of [...paisesAtlas].sort((a, b) => a.a2.localeCompare(b.a2))) {
  if (!/^[A-Z]{2}$/.test(p.a2)) continue;
  const c = centroPorNum.get(String(p.id));
  if (c) paises[p.a2] = { num: p.id, nome: p.nome, lat: c.lat, lng: c.lng, centro: 'contorno' };
  else if (typeof p.lat === 'number' && typeof p.lng === 'number') paises[p.a2] = { num: p.id, nome: p.nome, lat: p.lat, lng: p.lng, centro: 'data.js' };
}

await gravar(path.join(AQUI, 'lugares.json'), {
  _nota: 'GERADO por atlas/lab/unidade/gerar-dados.mjs. Não editar à mão. Só posições que já existem no repositório; a origem de cada lugar vai no campo "origem". Países: código de duas letras, código numérico do contorno e nome tirados de atlas/js/data.js. O ponto do país (âncora de rota, nome e número) é o centroide do maior polígono do contorno de atlas/vendor/countries-110m.json, calculado por este script ("centro": "contorno"); país sem contorno usaria o latlng do data.js ("centro": "data.js"). O tocador calcula a caixa de enquadramento de cada país do próprio contorno.',
  lugares,
  paises,
});

console.log(`fatos.json: ${fatos.length} fatos (${origens.join(', ')})`);
console.log(`lugares.json: ${Object.keys(lugares).length} lugares e ${Object.keys(paises).length} países`);
