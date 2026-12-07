#!/usr/bin/env node
/* ============================================================================
   Atlas Geopolítico — coleta de dados reais
   ----------------------------------------------------------------------------
   Uso:   node atlas/tools/build-data.mjs            (usa o cache quando existe)
          node atlas/tools/build-data.mjs --refresh  (baixa tudo de novo)
   Saída: atlas/js/data.js   (lido pelo app)
          atlas/data/cache/  (respostas resumidas de cada fonte)
   Sem dependências: só Node 18+ (fetch nativo). Nenhuma chave de API.
   Registro: data/cache/ultima-coleta.json lista as fontes que falharam num --refresh e ficaram com o dado
          da coleta anterior, mais as falhas do bloco "Mais recente" (lido por tools/resumo-dados.mjs).
          Fonte que falha sem coleta anterior no cache (primeira execução) para o build, com o motivo.

   Atualização mensal: a tarefa do GitHub .github/workflows/atualizar-dados.yml roda este script com
   --refresh uma vez por mês e abre um pull request (branch dados/AAAA-MM-DD) com o resumo do que mudou,
   escrito por tools/resumo-dados.mjs. A orquestradora revisa esse PR por amostragem (números contra as
   fontes e o Atlas no navegador); quem mescla é o dono. Nada entra na main sem o merge dele.

   Fontes (detalhes no documento "Atlas Geopolítico — fontes de dados"):
     Banco Mundial (WDI + WGI) · FMI/WEO via DBnomics · WITS (dados do UN Comtrade)
     UCDP Candidate Events · Votos na ONU (Bailey, Strezhnev, Voeten)
     Global Party Survey 2019 · ParlGov · Party Facts
     Wikidata · Our World in Data / Pew · world-countries · world-atlas
     Energia: Energy Institute + Ember, via Our World in Data
     Macro: FMI (WEO e MFS, pela API SDMX do FMI) · BIS (taxas básicas de juros)
     Mais recente no perfil (A-35): bancos centrais e institutos de estatística de Brasil, EUA, China e UE
       (catálogo em data/recentes-fontes.json, coleta em tools/recentes.mjs, cache em data/cache/recentes/)
     O que passa em cada rota (A-40, pesquisa C-12): WITS por declarante, ano e lado, nos 16 setores
       (coleta em tools/produtos.mjs, cache em data/cache/produtos/)
     Minerais e chips: USGS, IEA, OCDE e SIA/BCG, levantados na C-10 (cópia em data/minerais.json)
     Contexto dos conflitos (A-42): curadoria própria, em paráfrase das leituras do dono (data/conflitos.json;
       regras em tools/conflitos.mjs, aplicarFichas)
   ========================================================================== */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { coletarRecentes, RECENTES_ORDEM } from './recentes.mjs';
import { coletarProdutos, produtosJS, FONTE_PRODUTOS, WITS_ALIAS } from './produtos.mjs';
import { coletarConflitos, listaConflitos, aplicarFichas, FONTE_CONTEXTO } from './conflitos.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, 'data', 'cache');
const REFRESH = process.argv.includes('--refresh');
const UA = 'atlas-data-builder/0.1 (prototipo pessoal, uso nao comercial)';
const HOJE = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);   // data local
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const round = (v, d = 2) => v == null ? null : Math.round(v * 10 ** d) / 10 ** d;
const sig = (v, n = 4) => v == null ? null : Number(v.toPrecision(n));

/* ------------------------------------------------------------------ rede */
async function get(url, { as = 'json', headers = {}, tries = 5, timeout = 120000 } = {}) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA, ...headers }, signal: AbortSignal.timeout(timeout) });
      if (r.status === 404) { const e = new Error('404'); e.status = 404; throw e; }
      if (r.status === 429 || r.status >= 500) throw new Error(`http ${r.status}`);
      if (!r.ok) { const e = new Error(`http ${r.status}`); e.status = r.status; throw e; }
      return as === 'json' ? await r.json() : await r.text();
    } catch (e) {
      last = e;
      if (e.status && e.status < 500 && e.status !== 429) throw e;
      await sleep(4000 * (i + 1));
    }
  }
  throw last;
}
const quedas = [];   // fontes que falharam num --refresh e ficaram com o cache anterior (vão para cache/ultima-coleta.json)
async function cached(name, fn) {
  const f = path.join(CACHE, name);
  if (!REFRESH) { try { return JSON.parse(await fs.readFile(f, 'utf8')); } catch { /* sem cache */ } }
  let v;
  try { v = await fn(); }
  catch (e) {
    // fonte fora do ar durante um --refresh: melhor o dado antigo do que nenhum
    let old;
    try { old = JSON.parse(await fs.readFile(f, 'utf8')); }
    catch {
      // sem coleta anterior (primeira execução, cache apagado): para aqui em vez de gerar os dados com um buraco
      const erro = new Error(`a fonte de ${name} falhou (${e.message}) e não há coleta anterior no cache para pôr no lugar; data.js não foi gerado`);
      erro.status = e.status; erro.cause = e;
      throw erro;
    }
    log(`  AVISO: ${name} não atualizou (${e.message}); usando o cache anterior`);
    quedas.push({ arquivo: name, erro: e.message });
    return old;
  }
  await fs.mkdir(path.dirname(f), { recursive: true });
  await fs.writeFile(f, JSON.stringify(v));
  return v;
}
async function pool(items, n, fn) {
  const out = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
    while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); }
  }));
  return out;
}
function parseCSV(text) {
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else if (c !== '\r') cur += c;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  const head = rows.shift();
  return rows.filter(r => r.length === head.length).map(r => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}

/* ------------------------------------------------------- 1. lista de países */
// nomes mais usuais no Brasil onde o padrão do sistema (CLDR) fica estranho
const NOMES = { CD: 'RD Congo', CG: 'Congo', MM: 'Mianmar', BF: 'Burkina Faso', PS: 'Palestina', CZ: 'Tchéquia', BA: 'Bósnia e Herzegovina', TT: 'Trinidad e Tobago' };
async function loadCountries() {
  const atlas = await cached('world-atlas-ids.json', async () => {
    const w = await get('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json');
    return w.objects.countries.geometries.map(g => ({ id: g.id, name: g.properties.name }));
  });
  const wc = await cached('world-countries.json', async () => {
    const all = await get('https://cdn.jsdelivr.net/npm/world-countries@5/countries.json');
    return all.map(c => ({ ccn3: c.ccn3, cca2: c.cca2, cca3: c.cca3, latlng: c.latlng, region: c.region, sub: c.subregion,
      names: [c.name.common, c.name.official, ...(c.altSpellings || [])] }));
  });
  const pt = new Intl.DisplayNames(['pt-BR'], { type: 'region' });
  const byNum = new Map(wc.filter(c => c.ccn3).map(c => [c.ccn3, c]));
  const paises = [];
  for (const g of atlas) {
    const c = g.id && byNum.get(g.id);
    if (!c) continue;                       // Kosovo, Chipre do Norte, Somalilândia: sem código ISO no mapa
    if (c.cca2 === 'AQ') continue;          // Antártida
    paises.push({ id: g.id, a2: c.cca2, a3: c.cca3, nome: NOMES[c.cca2] || pt.of(c.cca2) || g.name, lat: c.latlng[0], lng: c.latlng[1], regiao: c.sub || c.region, ano: {} });
  }
  const nameIdx = new Map();
  for (const c of wc) for (const n of c.names) if (n && n.length > 3) nameIdx.set(n.toLowerCase(), c.cca3);
  return { paises, nameIdx };
}

/* ------------------------------------------------------------ 2. Banco Mundial */
const WB = {
  gdp:   ['NY.GDP.MKTP.CD', v => v / 1e9],
  gdppc: ['NY.GDP.PCAP.CD', v => v],
  pop:   ['SP.POP.TOTL', v => v / 1e6],
  mcap:  ['CM.MKT.LCAP.CD', v => v / 1e9],
  exp:   ['TX.VAL.MRCH.CD.WT', v => v / 1e9],
  imp:   ['TM.VAL.MRCH.CD.WT', v => v / 1e9],
  wgi:   ['GOV_WGI_PV.EST', v => v],
  corr:  ['GOV_WGI_CC.SC', v => v],   // controle da corrupção: nota de 0 a 100 publicada pelo próprio WGI
  lei:   ['GOV_WGI_RL.SC', v => v],   // Estado de direito, idem
  efic:  ['GOV_WGI_GE.SC', v => v],   // eficácia do governo, idem
  fuelx: ['TX.VAL.FUEL.ZS.UN', v => v],   // combustíveis, % das exportações de bens
  fuelm: ['TM.VAL.FUEL.ZS.UN', v => v],   // combustíveis, % das importações de bens
  mil:    ['MS.MIL.XPND.CD', v => v / 1e9],   // gasto militar em US$ (dado do SIPRI)
  milPct: ['MS.MIL.XPND.GD.ZS', v => v],      // gasto militar, % do PIB (dado do SIPRI)
};
const ANO_MIN = 2019;   // valor mais antigo que isso é tratado como "sem dado"
async function loadWorldBank() {
  const out = {};
  for (const [key, [ind]] of Object.entries(WB)) {
    out[key] = await cached(`wb-${ind}.json`, async () => {
      const rows = [];
      for (let page = 1; ; page++) {
        const j = await get(`https://api.worldbank.org/v2/country/all/indicator/${ind}?format=json&mrnev=1&per_page=400&page=${page}`);
        if (!Array.isArray(j) || !j[1]) break;
        for (const r of j[1]) if (r.value != null && r.countryiso3code) rows.push([r.countryiso3code, Number(r.date), r.value]);
        if (page >= j[0].pages) break;
      }
      return { atualizado: HOJE, rows };
    });
    log(`Banco Mundial ${ind}: ${out[key].rows.length} valores`);
  }
  return out;
}

/* Séries históricas do perfil (de 2000 até o último ano fechado), nos mesmos indicadores do Banco Mundial.
   Cache à parte (wb-serie-*): o valor mais recente que o Atlas mostra continua saindo do cache acima (mrnev=1). */
const SERIE_INI = 2000;
const SERIE_MIN = 3;   // menos anos com dado que isso não vira gráfico
const WB_SERIE = { gdp: 'NY.GDP.MKTP.CD', gdppc: 'NY.GDP.PCAP.CD', milPct: 'MS.MIL.XPND.GD.ZS' };
async function loadWorldBankSeries() {
  const out = {};
  for (const [key, ind] of Object.entries(WB_SERIE)) {
    // o último ano fechado vai no nome: virando o ano, a série é baixada de novo em vez de parar no ano anterior
    out[key] = await cached(`wb-serie-${ind}-ate${ANO_FECHADO}.json`, async () => {
      const rows = [];
      for (let page = 1; ; page++) {
        const j = await get(`https://api.worldbank.org/v2/country/all/indicator/${ind}?format=json&date=${SERIE_INI}:${ANO_FECHADO}&per_page=10000&page=${page}`);
        if (!Array.isArray(j) || !j[1]) break;
        for (const r of j[1]) if (r.value != null && r.countryiso3code) rows.push([r.countryiso3code, Number(r.date), r.value]);
        if (page >= j[0].pages) break;
      }
      if (!rows.length) throw new Error(`Banco Mundial ${ind}: série vazia`);
      return { atualizado: HOJE, rows };
    });
    log(`Banco Mundial ${ind} (série ${SERIE_INI}–${ANO_FECHADO}): ${out[key].rows.length} valores`);
  }
  return out;
}

/* ------------------------------------------- 3. FMI/WEO via DBnomics (lacunas) */
const WEO = 'WEO:2025-04', WEO_ANO = 2024;
async function weoSeries(a3, code) {
  return cached(`weo-${a3}-${code}.json`, async () => {
    try {
      const j = await get(`https://api.db.nomics.world/v22/series/IMF/${WEO}/${a3}.${code}?observations=1`, { tries: 2 });
      const s = j.series && j.series.docs && j.series.docs[0];
      if (!s) return { v: null };
      const i = s.period.indexOf(String(WEO_ANO));
      const v = i >= 0 ? s.value[i] : null;
      return { v: typeof v === 'number' ? v : null };
    } catch { return { v: null }; }
  });
}
// A série inteira do mesmo arquivo (mesma edição do WEO), de 2000 até WEO_ANO: o ano que o Atlas já usa no valor atual.
async function weoSerie(a3, code) {
  return cached(`weo-serie-${a3}-${code}.json`, async () => {
    let j;
    // série inexistente fica vazia; falha de rede derruba a coleta (não grava um cache vazio por engano)
    try { j = await get(`https://api.db.nomics.world/v22/series/IMF/${WEO}/${a3}.${code}?observations=1`, { tries: 3 }); }
    catch (e) { if (e.status === 404) return { obs: [] }; throw e; }
    const s = j.series && j.series.docs && j.series.docs[0];
    if (!s) return { obs: [] };
    return { obs: s.period.map((y, i) => [Number(y), s.value[i]]).filter(([y, v]) => y >= SERIE_INI && y <= WEO_ANO && typeof v === 'number') };
  });
}

/* ------------------------------------------------- 4. votos na ONU (alinhamento) */
/* Para cada país: em que fração das votações ele votou igual aos EUA e igual à China.
   O arquivo de pares tem 145 MB; é lido em fluxo e só o último ano fica no cache. */
async function loadUNGA() {
  return cached('unga-concordancia.json', async () => {
    const ipTxt = await get('https://dataverse.harvard.edu/api/access/datafile/14098429', { as: 'text' });
    const cow = {};   // código Correlates of War → ISO3
    for (const r of parseCSV(ipTxt)) if (r.iso3c) cow[r.ccode] = r.iso3c;
    const r = await fetch('https://dataverse.harvard.edu/api/access/datafile/11837234?format=original', { headers: { 'User-Agent': UA } });
    if (!r.ok) throw new Error('Dataverse http ' + r.status);
    const dec = new TextDecoder(), byYear = {}; let buf = '';
    const eat = line => {
      const f = line.split(','); if (f.length < 6) return;
      const y = Number(f[5]); if (!(y >= 2022)) return;
      let pole, other;
      if (f[2] === '2' || f[2] === '710') { pole = f[2]; other = f[3]; }
      else if (f[3] === '2' || f[3] === '710') { pole = f[3]; other = f[2]; }
      else return;
      const a = Number(f[4]), iso = cow[other]; if (Number.isNaN(a) || !iso) return;
      const o = (byYear[y] ||= { us: {}, cn: {} });
      (pole === '2' ? o.us : o.cn)[iso] = a;
    };
    for await (const chunk of r.body) {
      buf += dec.decode(chunk, { stream: true });
      const i = buf.lastIndexOf('\n'); if (i < 0) continue;
      for (const line of buf.slice(0, i).split('\n')) eat(line);
      buf = buf.slice(i + 1);
    }
    if (buf) eat(buf);
    const ano = Math.max(...Object.keys(byYear).map(Number));
    return { arquivo: 'AgreementScores.csv (Dataverse doi:10.7910/DVN/LEJUQZ, v39)', ano, ...byYear[ano] };
  });
}
const ALIN_ESCALA = 0.6;   // diferença de 60 pontos percentuais = extremo da escala

/* ------------------------------------------------------ 5. religião (OWID / Pew) */
const REL_MAP = { Christians: 'Cristianismo', Muslims: 'Islã', Hindus: 'Hinduísmo', Buddhists: 'Budismo', Jews: 'Judaísmo', 'No religion': 'Sem religião', Other: 'Outras religiões' };
const REL_PLURAL = { Christians: 'cristãos', Muslims: 'muçulmanos', Hindus: 'hindus', Buddhists: 'budistas', Jews: 'judeus', 'No religion': 'sem religião', Other: 'outras religiões' };
async function loadReligion() {
  return cached('owid-religion.json', async () => {
    const txt = await get('https://ourworldindata.org/grapher/share-of-population-by-religious-affiliation.csv?v=1&csvType=full&useColumnShortNames=false', { as: 'text' });
    const out = {};
    for (const r of parseCSV(txt)) {
      if (!r.Code || r.Year !== '2020') continue;
      out[r.Code] = Object.keys(REL_MAP).map(k => [k, Number(r[k])]).filter(x => !Number.isNaN(x[1])).sort((a, b) => b[1] - a[1]);
    }
    return out;
  });
}

/* ----------------------------- 5b. regime político e democracia (V-Dem, via OWID) */
/* Classificação "Regimes of the World" e índice de democracia eleitoral do V-Dem, pelo Our World in Data.
   Fica só o ano mais recente de cada país. */
const REGIME_MAP = { 'Closed autocracy': 'Autocracia fechada', 'Electoral autocracy': 'Autocracia eleitoral', 'Electoral democracy': 'Democracia eleitoral', 'Liberal democracy': 'Democracia liberal' };
async function loadVDem() {
  return cached('owid-vdem.json', async () => {
    const ultimo = async (slug, col) => {
      const txt = await get(`https://ourworldindata.org/grapher/${slug}.csv?v=1&csvType=full&useColumnShortNames=true`, { as: 'text' });
      const out = {};
      for (const r of parseCSV(txt)) {
        const y = Number(r.year), v = r[col];
        if (!r.code || v == null || v === '' || !(y > 0)) continue;
        if (!out[r.code] || out[r.code][0] < y) out[r.code] = [y, v];
      }
      return out;
    };
    return { atualizado: HOJE, regime: await ultimo('political-regime', 'regime_row_owid'), dem: await ultimo('electoral-democracy-index', 'electdem_vdem__estimate_best') };
  });
}

/* ------------------- 6. governo e espectro político (Wikidata + pesquisas com especialistas) */
/* QUEM governa e por qual partido: Wikidata.
   POSIÇÃO do partido, nesta ordem de preferência:
     1) Global Party Survey 2019 (Pippa Norris, Harvard): economia (V4) e costumes (V6), escala 0–10
     2) ParlGov: state_market e liberty_authority, escala 0–10 (democracias da OCDE/UE)
     3) rótulos do próprio Wikidata (posição declarada do partido; depois ideologias) — último recurso
   A ponte entre o partido do Wikidata e essas bases é o Party Facts, casando pelo título da Wikipédia em inglês. */
const ALIGN = [
  [/far[- ]left|radical left|ultra-left/i, -1], [/cent(re|er)[- ]left/i, -0.35], [/left[- ]wing|^left$/i, -0.7],
  [/far[- ]right|radical right|extreme right/i, 1], [/cent(re|er)[- ]right/i, 0.35], [/right[- ]wing|^right$/i, 0.7],
  [/^centrism$|^cent(re|er)$|radical cent/i, 0],
];
const IDEO = [
  [/marxism|communis|juche|maoism/i, -0.9], [/socialism of the 21st|chavism|bolivarian/i, -0.8], [/left-wing populism/i, -0.7],
  [/democratic socialism|^socialism|eco-socialism|socialism with/i, -0.6], [/social democra|labourism|progressivism|kirchnerism|lulism/i, -0.4],
  [/social liberalism/i, -0.1], [/^centrism|third way/i, 0], [/^liberalism|classical liberalism/i, 0.15],
  [/christian democra|gaullism/i, 0.3], [/economic liberalism|islamic democracy/i, 0.4], [/liberal conservatism/i, 0.45],
  [/neoliberalism|fiscal conservatism|libertarian/i, 0.5], [/^conservatism|social conservatism|monarchism|islamism|putinism/i, 0.6],
  [/national conservatism|right-wing populism|hindu nationalism|hindutva|ultranationalism/i, 0.8], [/trumpism/i, 0.9],
];
const mean = a => { const v = a.filter(x => x != null); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : null; };
const score = (labels, table, semCentro) => {
  let vals = [];
  for (const l of labels) { const m = table.find(([re]) => re.test(l)); if (m) vals.push(m[1]); }
  // "centro" junto de "centro-direita" quer dizer centro-direita: o rótulo genérico não dilui o específico
  if (semCentro && vals.some(v => v !== 0)) vals = vals.filter(v => v !== 0);
  return mean(vals);
};
const normT = s => s.replace(/_/g, ' ').trim().toLowerCase();

async function sparql(q) {
  // o Wikidata às vezes devolve caracteres de controle dentro de rótulos, o que quebra o JSON.parse
  const txt = await get('https://query.wikidata.org/sparql?query=' + encodeURIComponent(q), { as: 'text', headers: { Accept: 'application/sparql-results+json' } });
  return JSON.parse(txt.replace(/[\u0000-\u001f]/g, ' ')).results.bindings;
}
/* Duas consultas leves em vez de uma pesada (que estourava o tempo do servidor):
   1) chefes de governo/Estado e suas filiações partidárias, com datas;
   2) posição e ideologias declaradas de cada partido encontrado. */
async function loadWikidata() {
  return cached('wikidata-governo-v3.json', async () => {
    const out = {}, partidos = {}, semNome = new Set();
    const q1 = `SELECT ?iso ?role ?hog ?hogLabel ?ps ?party ?partyLabel ?ini ?fim ?enwiki WHERE {
      ?c wdt:P297 ?iso .
      { ?c wdt:P6 ?hog . BIND("g" AS ?role) } UNION { ?c wdt:P35 ?hog . BIND("e" AS ?role) }
      OPTIONAL { ?hog p:P102 ?ps . ?ps ps:P102 ?party ; wikibase:rank ?rk . FILTER(?rk != wikibase:DeprecatedRank)
        OPTIONAL { ?ps pq:P580 ?ini } OPTIONAL { ?ps pq:P582 ?fim }
        OPTIONAL { ?art schema:about ?party ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?enwiki } }
      SERVICE wikibase:label { bd:serviceParam wikibase:language "pt,pt-br,en". } }`;
    for (const b of await sparql(q1)) {
      const iso = b.iso.value, o = (out[iso] ||= { chefes: {} });
      const hq = b.hog.value.split('/').pop();
      const h = (o.chefes[b.role.value + b.hog.value] ||= { nome: b.hogLabel?.value, hq, cargo: b.role.value, partidos: {} });
      if (/^Q\d+$/.test(h.nome || '')) semNome.add(hq);
      if (!b.party) continue;
      const qid = b.party.value.split('/').pop();
      const p = (h.partidos[qid] ||= { qid, nome: b.partyLabel?.value, enwiki: b.enwiki?.value, filiacoes: {}, align: [], ideo: [] });
      p.filiacoes[b.ps.value.split('/').pop()] = { ini: b.ini?.value?.slice(0, 10) || null, fim: b.fim?.value?.slice(0, 10) || null };
      (partidos[qid] ||= []).push(p);
    }
    // chefes sem nome em português nem inglês: pega o nome em qualquer outra língua
    if (semNome.size) {
      const nomes = {};
      const j = await get(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${[...semNome].slice(0, 50).join('|')}&props=labels|sitelinks&sitefilter=ptwiki|enwiki|eswiki&format=json`);
      for (const [q, e] of Object.entries(j.entities || {})) {
        const L = e.labels || {}, latim = Object.values(L).map(x => x.value).find(v => /^[ -ɏ]+$/.test(v));
        // primeiro o título do artigo na Wikipédia (pt, en, es), depois rótulos em outras línguas
        const wiki = ['ptwiki', 'enwiki', 'eswiki'].map(k => e.sitelinks?.[k]?.title).find(Boolean);
        const n = (wiki && wiki.replace(/\s*\(.*\)$/, '')) || ['es', 'fr', 'de', 'it', 'nl', 'ca'].map(k => L[k]?.value).find(Boolean) || latim;
        if (n) nomes[q] = n;
      }
      for (const o of Object.values(out)) for (const h of Object.values(o.chefes)) if (nomes[h.hq]) h.nome = nomes[h.hq];
    }
    const qids = Object.keys(partidos);
    // uma propriedade por consulta e rótulos pelo serviço de labels: a versão com UNION + rdfs:label estourava o tempo
    for (const [prop, campo] of [['P1387', 'align'], ['P1142', 'ideo']]) for (let i = 0; i < qids.length; i += 170) {
      const q2 = `SELECT ?party ?xLabel WHERE { VALUES ?party { ${qids.slice(i, i + 170).map(x => 'wd:' + x).join(' ')} }
        ?party wdt:${prop} ?x . SERVICE wikibase:label { bd:serviceParam wikibase:language "en". } }`;
      for (const b of await sparql(q2)) for (const p of partidos[b.party.value.split('/').pop()] || []) {
        const l = b.xLabel?.value;
        if (l && !/^Q\d+$/.test(l) && !p[campo].includes(l)) p[campo].push(l);
      }
    }
    return out;
  });
}

async function loadPartyFacts() {
  return cached('partyfacts.json', async () => {
    const core = parseCSV(await get('https://partyfacts.herokuapp.com/download/core-parties-csv/', { as: 'text' }));
    const ext = parseCSV(await get('https://partyfacts.herokuapp.com/download/external-parties-csv/', { as: 'text' }));
    const titulo = {}, ids = {};   // título da Wikipédia → id Party Facts · id Party Facts → ids nas bases
    for (const r of core) {
      const m = (r.wikipedia || '').match(/en\.wikipedia\.org\/wiki\/(.+)$/); if (!m) continue;
      let t = m[1]; try { t = decodeURIComponent(t); } catch { /* fica como está */ }
      titulo[normT(t)] = r.partyfacts_id;
    }
    for (const r of ext) {
      if (!r.partyfacts_id) continue;
      if (r.dataset_key === 'wikipedia' && r.name_english) titulo[normT(r.name_english)] ??= r.partyfacts_id;
      if (r.dataset_key === 'gps' || r.dataset_key === 'parlgov') ((ids[r.partyfacts_id] ||= {})[r.dataset_key] ||= []).push(String(parseInt(r.dataset_party_id, 10)));
    }
    return { titulo, ids };
  });
}
/* O Party Facts guarda títulos antigos da Wikipédia. Para casar, busca todos os redirecionamentos
   que apontam para a página atual de cada partido (API pública da Wikipédia em inglês). */
async function loadRedirects(titles) {
  const lista = [...new Set(titles)].sort();
  const c = await cached('wikipedia-redirects.json', async () => ({ titles: [], map: {} }));
  const faltam = lista.filter(t => !(t in c.map));
  if (!faltam.length) return c.map;
  for (let i = 0; i < faltam.length; i += 50) {
    const lote = faltam.slice(i, i + 50); let cont = {};
    for (const t of lote) c.map[t] = [];
    for (let guard = 0; guard < 20; guard++) {
      const qs = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', prop: 'redirects', rdlimit: 'max', titles: lote.join('|'), ...cont });
      const j = await get('https://en.wikipedia.org/w/api.php?' + qs);
      const norm = Object.fromEntries((j.query?.normalized || []).map(n => [n.to, n.from]));
      for (const pg of j.query?.pages || []) { const k = norm[pg.title] || pg.title; if (c.map[k]) for (const r of pg.redirects || []) c.map[k].push(r.title); }
      if (!j.continue) break; cont = j.continue;
    }
  }
  await fs.writeFile(path.join(CACHE, 'wikipedia-redirects.json'), JSON.stringify(c));
  return c.map;
}
async function loadGPS() {
  return cached('gps-2019-v2.json', async () => {
    const lines = (await get('https://dataverse.harvard.edu/api/access/datafile/3788853', { as: 'text' })).split(/\r?\n/).map(l => l.split('\t').map(c => c.replace(/^"|"$/g, '')));
    const H = lines[0], iId = H.indexOf('ID_GPS'), i4 = H.indexOf('V4_Scale'), i6 = H.indexOf('V6_Scale'), iN = H.indexOf('Partyname'), iE = H.indexOf('Experts');
    const num = s => s === '' || s == null || Number.isNaN(Number(s)) ? null : Number(s);
    const out = {};
    for (const r of lines.slice(1)) if (r[iId]) out[String(parseInt(r[iId], 10))] = [num(r[i4]), num(r[i6]), r[iN], num(r[iE]) || 0];
    return out;
  });
}
async function loadParlGov() {
  return cached('parlgov-party.json', async () => {
    const rows = parseCSV(await get('https://www.parlgov.org/data/parlgov-development_csv-utf-8/view_party.csv', { as: 'text' }));
    const num = s => s === '' || s == null || Number.isNaN(Number(s)) ? null : Number(s);
    const out = {};
    for (const r of rows) out[String(parseInt(r.party_id, 10))] = [num(r.left_right), num(r.state_market), num(r.liberty_authority), r.party_name_english];
    return out;
  });
}
const GPS_MIN = 5;
const F_GPS = 'Global Party Survey 2019', F_PG = 'ParlGov', F_WA = 'Wikidata (posição declarada do partido)', F_WI = 'Wikidata (ideologias do partido)';
const F_ORDEM = [F_GPS, F_PG, F_WA, F_WI];
function partyScore(p, pf, gps, pg, redir) {
  const to = v => v == null ? null : clamp((v - 5) / 5, -1, 1);
  // página atual da Wikipédia e todos os títulos antigos dela; fica com o primeiro que tiver nota de especialistas
  const pfids = [...new Set((p.enwiki ? [p.enwiki, ...(redir[p.enwiki] || [])] : []).map(t => pf.titulo[normT(t)]).filter(Boolean))];
  const x = pfids.map(id => pf.ids[id]).filter(Boolean).reduce((a, b) => ({ gps: [...(a.gps || []), ...(b.gps || [])], parlgov: [...(a.parlgov || []), ...(b.parlgov || [])] }), {});
  for (const id of (x && x.gps) || []) {
    const g = gps[id]; if (!g || g[3] < GPS_MIN || (g[0] == null && g[1] == null)) continue;   // o codebook pede no mínimo 5 especialistas por país
    const eco = to(g[0]), soc = to(g[1]);
    return { v: mean([eco, soc]), eco, soc, n: g[3], fonte: F_GPS };
  }
  for (const id of (x && x.parlgov) || []) {
    const r = pg[id]; if (!r || (r[0] == null && r[1] == null && r[2] == null)) continue;
    const eco = to(r[1]), soc = to(r[2]);
    return { v: eco != null && soc != null ? mean([eco, soc]) : to(r[0]) ?? mean([eco, soc]), eco, soc, fonte: F_PG };
  }
  const al = score(p.align, ALIGN, true); if (al != null) return { v: al, fonte: F_WA };
  const id = score(p.ideo, IDEO, false); if (id != null) return { v: id, fonte: F_WI };
  return null;
}
/* Avalia um chefe (de governo ou de Estado): partidos atuais; se não houver, o último partido conhecido. */
const NAO_PARTIDO = new Set(['Q327591', 'Q49896', 'Q208242']);   // "sem partido", "ditadura militar", Partido Popular Europeu (supranacional)
const EX_LIMITE = String(new Date().getFullYear() - 10);        // ex-partido só vale se a filiação for dos últimos 10 anos
function partidosDoChefe(c) {
  const reais = Object.values(c.partidos).filter(x => !NAO_PARTIDO.has(x.qid) && !/sem partido|independente|independent/i.test(x.nome || ''));
  for (const x of reais) {
    const f = Object.values(x.filiacoes);
    x.atual = f.some(s => !s.fim);
    x.ini = f.filter(s => !s.fim).map(s => s.ini || '').sort().pop() || '';
    x.ult = f.map(s => s.fim || s.ini || '').sort().pop() || '';
  }
  let sel = reais.filter(x => x.atual), ex = false;
  // vários partidos "atuais" (o Wikidata esqueceu de fechar os antigos): fica o de filiação mais recente
  if (sel.length > 1 && sel.some(x => x.ini)) { const max = sel.map(x => x.ini).sort().pop(); sel = sel.filter(x => x.ini === max); }
  // último partido de que saiu (se foi nos últimos 10 anos): usado quando não há partido atual, ou quando o atual é novo demais para ter nota
  const ult = [...reais].filter(x => !x.atual).sort((a, b) => b.ult.localeCompare(a.ult))[0];
  const anterior = ult && ult.ult >= EX_LIMITE ? ult : null;
  if (!sel.length && anterior) { sel = [anterior]; ex = true; }
  return { sel, ex, anterior };
}
function avaliaChefe(c, pf, gps, pg, redir, governista, partidoConferido) {
  let { sel, ex, anterior } = partidosDoChefe(c), manual = false;
  // chefe formalmente sem partido, mas com partido de sustentação indicado na curadoria manual
  if (partidoConferido !== undefined) { sel = partidoConferido ? [partidoConferido] : []; ex = false; }
  else if (!sel.length && governista) { sel = [{ nome: governista.nome, enwiki: governista.enwiki, align: [], ideo: [] }]; manual = true; ex = false; }
  let sc = sel.map(x => ({ x, s: partyScore(x, pf, gps, pg, redir) })).filter(y => y.s);
  // partido atual sem nenhuma nota (ex.: recém-fundado por fusão): vale o partido anterior, marcado como tal
  if (partidoConferido === undefined && !sc.length && !ex && !manual && anterior) {
    const s = partyScore(anterior, pf, gps, pg, redir);
    if (s) { sel = [anterior]; sc = [{ x: anterior, s }]; ex = true; }
  }
  const fonte = F_ORDEM.find(f => sc.some(y => y.s.fonte === f)) || null;
  const usados = sc.filter(y => y.s.fonte === fonte);
  return { c, ex, manual, fonte, n: usados.map(y => y.s.n).find(Boolean) || null, v: mean(usados.map(y => y.s.v)), eco: mean(usados.map(y => y.s.eco)), soc: mean(usados.map(y => y.s.soc)),
    nomes: (usados.length ? usados.map(y => y.x) : sel).map(x => x.nome).filter(n => n && !/^Q\d+$/.test(n)).slice(0, 2) };
}


/* ---------------------------------------------------------- 7. conflitos (UCDP) */
const UCDP_ALIAS = { 'dr congo': 'COD', 'congo': 'COG', 'ivory coast': 'CIV', 'bosnia-herzegovina': 'BIH', 'kingdom of eswatini': 'SWZ', 'turkey': 'TUR', 'türkiye': 'TUR',
  'czech republic': 'CZE', 'macedonia, fyr': 'MKD', 'north macedonia': 'MKD', 'russia': 'RUS', 'myanmar': 'MMR', 'yemen': 'YEM', 'cambodia': 'KHM', 'vietnam': 'VNM',
  'serbia': 'SRB', 'madagascar': 'MDG', 'zimbabwe': 'ZWE', 'tanzania': 'TZA', 'gambia': 'GMB', 'syria': 'SYR', 'iran': 'IRN', 'laos': 'LAO', 'bolivia': 'BOL',
  'venezuela': 'VEN', 'moldova': 'MDA', 'south korea': 'KOR', 'north korea': 'PRK', 'united states of america': 'USA', 'united kingdom': 'GBR', 'israel': 'ISR', 'palestine': 'PSE' };
async function loadUCDP(nameIdx) {
  const cand = [];
  const anoAtual = new Date().getFullYear();
  for (let y = anoAtual; y >= anoAtual - 1; y--) for (let m = 12; m >= 1; m--) cand.push([y, m]);
  const meses = [];
  for (const [y, m] of cand) {
    if (meses.length >= 12) break;
    const tag = `v${String(y).slice(2)}_0_${m}`;
    const agg = await cached(`ucdp-${tag}.json`, async () => {
      let txt;
      try { txt = await get(`https://ucdp.uu.se/downloads/candidateged/GEDEvent_${tag}.csv`, { as: 'text', tries: 2 }); }
      catch (e) { if (e.status === 404) return { vazio: true }; throw e; }
      const byC = {};
      for (const r of parseCSV(txt)) {
        const best = Number(r.best) || 0, lat = Number(r.latitude), lng = Number(r.longitude);
        const o = (byC[r.country] ||= { mortes: 0, eventos: 0, w: 0, lat: 0, lng: 0, conf: {} });
        o.mortes += best; o.eventos++;
        if (!Number.isNaN(lat) && !Number.isNaN(lng)) { const w = best + 0.5; o.w += w; o.lat += lat * w; o.lng += lng * w; }
        o.conf[r.conflict_name] = (o.conf[r.conflict_name] || 0) + best;
      }
      return { tag, ano: y, mes: m, byC };
    });
    if (!agg.vazio) meses.push(agg);
  }
  const tot = {};
  for (const mth of meses) for (const [name, o] of Object.entries(mth.byC)) {
    const key = name.replace(/\s*\(.*?\)\s*/g, '').trim().toLowerCase();
    const a3 = UCDP_ALIAS[key] || nameIdx.get(key);
    if (!a3) { log('  UCDP: país não mapeado:', name); continue; }
    const t = (tot[a3] ||= { mortes: 0, eventos: 0, w: 0, lat: 0, lng: 0, conf: {} });
    t.mortes += o.mortes; t.eventos += o.eventos; t.w += o.w; t.lat += o.lat; t.lng += o.lng;
    for (const [c, d] of Object.entries(o.conf)) t.conf[c] = (t.conf[c] || 0) + d;
  }
  const ord = meses.map(m => m.ano * 100 + m.mes).sort((a, b) => a - b);
  const fmt = n => `${String(n % 100).padStart(2, '0')}/${Math.floor(n / 100)}`;
  log(`UCDP: ${meses.length} meses (${fmt(ord[0])} a ${fmt(ord.at(-1))}), ${Object.keys(tot).length} países com eventos`);
  return { tot, periodo: `${fmt(ord[0])} a ${fmt(ord.at(-1))}`, meses: meses.length };
}

/* ------------------------------------------- 8. comércio bilateral (WITS / Comtrade) */
/* O WITS (Banco Mundial) redistribui os dados do UN Comtrade. O endpoint público do próprio
   Comtrade foi testado e descartado: sem chave ele leva 20 s+ por chamada e trava com frequência. */
const WITS = 'https://wits.worldbank.org/API/V1/SDMX/V21/datasource/tradestats-trade';
// WITS_ALIAS (códigos próprios do WITS) vem de tools/produtos.mjs, que também consulta o WITS
const WITS_REV = Object.fromEntries(Object.entries(WITS_ALIAS).map(([iso, w]) => [w, iso]));
const WITS_ANOS = [2024, 2023, 2022, 2021];
async function witsCall(rep, year, partner, product, ind) {
  return cached(`wits/${rep}-${year}-${ind}-${partner}-${product}.json`, async () => {
    let j;
    try { j = await get(`${WITS}/reporter/${rep.toLowerCase()}/year/${year}/partner/${partner}/product/${product}/indicator/${ind}?format=JSON`, { tries: 4, timeout: 60000 }); }
    catch (e) { if (e.status === 404 || e.status === 400) return { rows: [] }; throw e; }
    const dims = j.structure && j.structure.dimensions && j.structure.dimensions.series;
    const ser = j.dataSets && j.dataSets[0] && j.dataSets[0].series;
    if (!dims || !ser) return { rows: [] };
    const iP = dims.findIndex(d => d.id === 'PARTNER'), iC = dims.findIndex(d => d.id === 'PRODUCTCODE');
    const rows = [];
    for (const [key, s] of Object.entries(ser)) {
      const k = key.split(':').map(Number), obs = s.observations && Object.values(s.observations)[0];
      if (!obs || typeof obs[0] !== 'number') continue;
      rows.push([dims[iP].values[k[iP]].id, dims[iC].values[k[iC]].id, obs[0]]);   // valor em US$ mil
    }
    return { rows };
  });
}
/* Para cada país: último ano disponível, exportações e importações por parceiro, exportações por setor. */
async function loadTrade(paises) {
  const out = new Map(); let done = 0;
  await pool(paises, 4, async p => {
    const rep = WITS_ALIAS[p.a3] || p.a3;
    for (const year of WITS_ANOS) {
      const x = await witsCall(rep, year, 'all', 'Total', 'XPRT-TRD-VL');
      if (!x.rows.length) continue;
      const m = await witsCall(rep, year, 'all', 'Total', 'MPRT-TRD-VL');
      const s = await witsCall(rep, year, 'wld', 'all', 'XPRT-TRD-VL');
      out.set(p.a3, { ano: year, x: x.rows, m: m.rows, s: s.rows });
      break;
    }
    if (++done % 25 === 0) log(`  WITS: ${done}/${paises.length} países`);
  });
  return out;
}
const SETORES = { '01-05_Animal': 'Produtos animais', '06-15_Vegetable': 'Produtos vegetais (grãos, soja, café)', '16-24_FoodProd': 'Alimentos processados e bebidas',
  '25-26_Minerals': 'Minérios', '27-27_Fuels': 'Petróleo, gás e carvão', '28-38_Chemicals': 'Químicos e farmacêuticos', '39-40_PlastiRub': 'Plásticos e borracha',
  '41-43_HidesSkin': 'Couros e peles', '44-49_Wood': 'Madeira, celulose e papel', '50-63_TextCloth': 'Têxteis e vestuário', '64-67_Footwear': 'Calçados',
  '68-71_StoneGlas': 'Pedras, vidro, ouro e joias', '72-83_Metals': 'Metais', '84-85_MachElec': 'Máquinas e eletrônicos', '86-89_Transport': 'Veículos, aviões e navios',
  '90-99_Miscellan': 'Diversos (instrumentos, móveis etc.)' };

/* ------------------------------------------------ 9. energia (Our World in Data) */
/* O OWID junta num só arquivo o Statistical Review of World Energy (Energy Institute: produção e
   consumo de petróleo, gás e carvão) e a Ember (eletricidade por fonte). No arquivo tudo vem em TWh.
   Produção fóssil recente só existe para os ~50 produtores que o Energy Institute lista um a um.
   Para os demais o arquivo traz um valor antigo (2016, Shift Data Portal): ele só é aproveitado, e
   marcado como antigo, quando o país tem consumo recente no Energy Institute (aí a ausência na lista
   de produtores quer dizer produção pequena). Valor antigo nunca entra nas camadas de produção. */
const EN_FOSSIL = ['oil', 'gas', 'coal'];
const EN_ELEC = { coal: 'Carvão', gas: 'Gás natural', oil: 'Derivados de petróleo', nuclear: 'Nuclear', hydro: 'Hidrelétrica',
  wind: 'Eólica', solar: 'Solar', other_renewable: 'Biomassa e outras renováveis' };
const TWH_MTEP = 11.63;   // 1 Mtep (milhão de toneladas equivalentes de petróleo) = 11,63 TWh
async function loadEnergy() {
  return cached('owid-energia.json', async () => {
    const txt = await get('https://owid-public.owid.io/data/energy/owid-energy-data.csv', { as: 'text', timeout: 300000 });
    // o arquivo tem 16 MB e começa em 1900: só as linhas de 2015 em diante viram objeto
    const linhas = txt.split(/\r?\n/).filter((l, i) => i === 0 || /,(201[5-9]|20[2-9]\d),/.test(l.slice(0, 90)));
    const num = v => v === '' || v == null || Number.isNaN(Number(v)) ? null : Number(v);
    const out = { atualizado: HOJE, mundo: {}, paises: {} };
    for (const r of parseCSV(linhas.join('\n'))) {
      const y = Number(r.year); if (!(y >= 2015)) continue;
      if (r.country === 'World') {
        for (const k of EN_FOSSIL) { const v = num(r[k + '_production']); if (v != null) (out.mundo[k] ||= {})[y] = v; }
        continue;
      }
      if (!r.iso_code || r.iso_code.length !== 3) continue;   // agregados (continentes, OCDE…) não têm ISO
      const o = (out.paises[r.iso_code] ||= {});
      const put = (k, v) => { if (v != null && (!o[k] || o[k][0] < y)) o[k] = [y, v]; };
      for (const k of EN_FOSSIL) { put(k + 'P', num(r[k + '_production'])); put(k + 'C', num(r[k + '_consumption'])); }
      put('pc', num(r.energy_per_capita));
      const g = num(r.electricity_generation);
      // a matriz elétrica sai inteira do mesmo ano, para as parcelas somarem 100%
      if (g > 0 && (!o.elec || o.elec.ano < y)) o.elec = { ano: y, twh: g, limpa: num(r.low_carbon_share_elec),
        mix: Object.fromEntries(Object.keys(EN_ELEC).map(k => [k, num(r[k + '_electricity'])])) };
    }
    return out;
  });
}

/* ---------------------------------- 10. indicadores macro: inflação, dívida, desemprego, juros */
/* Inflação, dívida pública e desemprego: FMI, World Economic Outlook, pela API SDMX do próprio FMI (api.imf.org).
   A API do DataMapper recusa clientes automáticos e não diz quais anos são projeção; a SDMX diz: cada par
   país × indicador traz o atributo LATEST_ACTUAL_ANNUAL_DATA (último ano com dado realizado). Só entram anos
   até essa marca, e nunca o ano corrente (ano ainda aberto). Sem a marca, o país fica sem dado.
   Ano fiscal ("FY2024/25"): a coluna do WEO depende da convenção que o FMI anota em METHODOLOGY_NOTES.
   Com "FY(t-1/t) = CY(t)" (Egito, por exemplo), o exercício 2024/25 está na coluna 2025: vale o ano de fim.
   Nos demais ("FY(t/t+1) = CY(t)", como a Índia, média de dois exercícios, ou sem nota), vale o ano de início,
   que nunca deixa passar projeção. (O que entra na dívida varia muito entre países: ver o "?" da dívida.) */
const WEO_MACRO = { infl: 'PCPIPCH', divida: 'GGXWDG_NGDP', desemp: 'LUR' };
const ANO_FECHADO = new Date().getFullYear() - 1;   // último ano já encerrado
const xmlAttr = (tag, k) => (tag.match(new RegExp(`\\s${k}="([^"]*)"`)) || [])[1];
async function loadWEOMacro() {
  return cached('imf-weo-macro-v2.json', () => weoSDMX(ANO_MIN));   // v2: guarda também a convenção do ano fiscal
}
// Série histórica do perfil: a mesma consulta, desde 2000, num cache à parte (o valor atual continua saindo do cache acima)
async function loadWEOMacroSerie() {
  return cached('imf-weo-macro-serie.json', () => weoSDMX(SERIE_INI));
}
async function weoSDMX(inicio) {
  const xml = await get(`https://api.imf.org/external/sdmx/2.1/data/IMF.RES,WEO/.${Object.values(WEO_MACRO).join('+')}.A?startPeriod=${inicio}`, { as: 'text', timeout: 300000 });
  const publicado = (xmlAttr(xml.match(/<message:DataSet [^>]*>/)?.[0] || '', 'PUBLICATION_DATE') || '').slice(0, 10);
  const real = {}, fimFY = {};
  for (const [g] of xml.matchAll(/<Group [^>]*GROUP_COUNTRY__INDICATOR[^>]*>/g)) {
    const k = xmlAttr(g, 'INDICATOR') + ':' + xmlAttr(g, 'COUNTRY'), notas = xmlAttr(g, 'METHODOLOGY_NOTES') || '';
    real[k] = xmlAttr(g, 'LATEST_ACTUAL_ANNUAL_DATA') || null;
    // só a convenção FY(t-1/t) = CY(t) pura; média ponderada de dois exercícios (África do Sul) fica no ano de início
    if (/FY\(t-1\/t\)\s*=\s*CY\(t\)/i.test(notas) && !/FY\(t\/t\+1\)/i.test(notas)) fimFY[k] = true;
  }
  const ind = {};
  for (const [, cab, corpo] of xml.matchAll(/<Series ([^>]*)>([\s\S]*?)<\/Series>/g)) {
    const c = xmlAttr(' ' + cab, 'COUNTRY'), i = xmlAttr(' ' + cab, 'INDICATOR');
    const obs = [...corpo.matchAll(/<Obs ([^>]*)\/>/g)].map(([, o]) => [Number(xmlAttr(' ' + o, 'TIME_PERIOD')), Number(xmlAttr(' ' + o, 'OBS_VALUE'))])
      .filter(([y, v]) => y > 0 && Number.isFinite(v)).sort((a, b) => a[0] - b[0]);
    const k = i + ':' + c;
    if (c && i && obs.length) (ind[i] ||= {})[c] = { real: real[k] ?? null, ...(fimFY[k] ? { fimFY: true } : {}), obs };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(publicado) || !Object.keys(ind).length) throw new Error('WEO (SDMX): resposta sem data de publicação ou sem séries');
  return { publicado, ind };
}
// "2025" → 2025; "FY2024/25" → 2024 (ano de início) ou 2025 (ano de fim, na convenção FY(t-1/t) = CY(t)); sem marca → null
const anoRealizado = s => { const m = /^(FY)?(\d{4})\b/.exec(s.real || ''); return m ? Number(m[2]) + (m[1] && s.fimFY ? 1 : 0) : null; };

/* Taxa básica de juros (taxa de política monetária do banco central) no fim do ano: valor de dezembro.
   Fonte principal: BIS (Banco de Compensações Internacionais), série mensal de fim de período.
   Onde o BIS não cobre: FMI, Monetary and Financial Statistics (indicador MFS166, taxa de política monetária,
   valor anual de fim de período). Nos países que as duas fontes cobrem, os valores de 2024 e 2025 batem, menos na
   Turquia (BIS 47,5 e 38; FMI 46 e 36,5): o FMI usa outra taxa do banco central turco, e ali vale a do BIS.
   Países da zona do euro não têm taxa própria: vale a do Banco Central Europeu (série "XM" do BIS),
   a partir do ano de entrada no euro (lista do BCE: https://www.ecb.europa.eu/euro/intro/html/index.en.html). */
const EURO_DESDE = { AUT: 1999, BEL: 1999, DEU: 1999, ESP: 1999, FIN: 1999, FRA: 1999, IRL: 1999, ITA: 1999, LUX: 1999, NLD: 1999, PRT: 1999,
  GRC: 2001, SVN: 2007, CYP: 2008, MLT: 2008, SVK: 2009, EST: 2011, LVA: 2014, LTU: 2015, HRV: 2023, BGR: 2026 };
async function loadBISJuros() {
  return cached('bis-cbpol.json', async () => {
    const txt = await get(`https://stats.bis.org/api/v2/data/dataflow/BIS/WS_CBPOL/1.0/M.?startPeriod=${ANO_MIN}-01&format=csv`, { as: 'text', timeout: 300000 });
    const dez = {};   // área (código de 2 letras do BIS; XM = zona do euro) → { ano: taxa em dezembro }
    for (const r of parseCSV(txt)) {
      const m = /^(\d{4})-12$/.exec(r.TIME_PERIOD || ''), v = Number(r.OBS_VALUE);
      if (m && r.REF_AREA && r.OBS_VALUE !== '' && Number.isFinite(v)) (dez[r.REF_AREA] ||= {})[m[1]] = v;
    }
    if (!dez.US || !dez.XM) throw new Error('BIS: resposta sem as séries esperadas');
    return { atualizado: HOJE, dez };
  });
}
async function loadIMFJuros() {
  return cached('imf-mfs-juros.json', async () => {
    const xml = await get(`https://api.imf.org/external/sdmx/2.1/data/IMF.STA,MFS_IR/.MFS166_RT_PT_A_PT.A?startPeriod=${ANO_MIN}`, { as: 'text', timeout: 300000 });
    const out = {};   // ISO3 → [[ano, taxa no fim do ano]]
    for (const [, cab, corpo] of xml.matchAll(/<Series ([^>]*)>([\s\S]*?)<\/Series>/g)) {
      const c = xmlAttr(' ' + cab, 'COUNTRY');
      const obs = [...corpo.matchAll(/<Obs ([^>]*)\/>/g)].map(([, o]) => [Number(xmlAttr(' ' + o, 'TIME_PERIOD')), Number(xmlAttr(' ' + o, 'OBS_VALUE'))])
        .filter(([y, v]) => y > 0 && Number.isFinite(v)).sort((a, b) => a[0] - b[0]);
      if (c && obs.length) out[c] = obs;
    }
    if (!out.BRA) throw new Error('FMI (MFS): resposta sem as séries esperadas');
    return { atualizado: HOJE, taxas: out };
  });
}


/* --- Minerais críticos e chips (C-10). A fonte só lista os maiores: a lista para ao chegar a 90% do mundo ou a 10
   países. Quem não está nela fica "fora dos maiores listados" (nunca zero). Os valores vêm da cópia em data/minerais.json
   sem mudança; daqui saem só o id da camada, o nome de cada fonte (pelo endereço) e as etapas sem série. */
const ETAPAS_MN = [['mineracao', 'min'], ['refino', 'ref']];
async function loadMinerais(temA2) {
  const bruto = JSON.parse(await fs.readFile(path.join(ROOT, 'data', 'minerais.json'), 'utf8'));
  const cur = bruto.atlas || {};
  const kebab = s => s.replace(/[A-Z]/g, c => '-' + c.toLowerCase());   // grafitaNatural -> grafita-natural
  const fonte = (f, onde) => {
    const o = (cur.fontes || {})[new URL(f.url).host];
    if (!o) throw new Error(`minerais.json, ${onde}: fonte sem nome em "atlas.fontes" (${f.url})`);
    return { sigla: o.sigla, nome: o.nome, url: f.url, lidaEm: f.lidaEm };
  };
  // uma fonte por sigla (o cobre cita a mesma página do USGS duas vezes: para os EUA e para os demais)
  const fontes = (lista, onde) => { const vistas = new Set(); return lista.map(f => fonte(f, onde)).filter(f => !vistas.has(f.sigla) && vistas.add(f.sigla)); };
  const paises = (lista, onde) => lista.map(x => {
    if (!temA2.has(x.a2)) throw new Error(`minerais.json, ${onde}: código que não está no Atlas (${x.a2})`);
    return { a2: x.a2, part: x.participacao };
  });
  const series = [], semSerie = [];
  for (const [chave, m] of Object.entries(bruto.minerais)) {
    const mineral = kebab(chave);
    for (const [etapa, pre] of ETAPAS_MN) {
      const e = m[etapa], onde = `minerais.${chave}.${etapa}`;
      if (!e) {
        semSerie.push({ mineral, nome: m.nome, etapa, motivo: (cur.semSerie || {})[`${chave}.${etapa}`] || (cur.semSerie || {})[chave] || null });
        continue;
      }
      const s = { id: `${pre}-${mineral}`, mineral, nome: m.nome, etapa, ano: e.ano, unidade: e.unidade || m.unidade };
      if (e.recorte) s.recorte = e.recorte;
      s.obs = [e.observacao, m.observacao].filter(Boolean);
      s.fontes = fontes(e.fontes, onde);
      s.paises = paises(e.paises, onde);
      series.push(s);
    }
  }
  const chip = (c, onde) => ({ ano: c.ano, medida: c.medida, obs: c.observacao ? [c.observacao] : [], fontes: fontes(c.fontes, onde), paises: paises(c.paises, onde) });
  const fab = bruto.chips.fabricacao;
  return { series, semSerie, chips: { fabricacao: chip(fab, 'chips.fabricacao'), avancados: chip(fab.avancados, 'chips.fabricacao.avancados') } };
}
/* Fichas de contexto dos conflitos da lista (A-42): curadoria em data/conflitos.json, uma por conflito, que vira c.ctx.
   Precisa da lista de conflitos já montada, dos gargalos e das camadas de minerais (os links da ficha abrem os dois).
   Ficha com problema (texto fora da regra, gargalo ou mineral que o Atlas não tem, conflito sem ficha, leitura antiga
   sem a lacuna) para o build. ate: último mês da janela do UCDP. */
async function lerFichasConflitos({ conflitos, gargalos, minerais, temA2, ate }) {
  const json = JSON.parse(await fs.readFile(path.join(ROOT, 'data', 'conflitos.json'), 'utf8'));
  return aplicarFichas(json, { conflitos, gargalos: gargalos.map(g => g.nome), minerais: minerais.series.map(s => s.mineral), temA2: a2 => temA2.has(a2), ate });
}
// Linhas da lista "Fontes": uma por fonte, dizendo quais minerais e etapas vêm dela.
function fontesMinerais(mn) {
  const juntar = l => new Intl.ListFormat('pt-BR', { type: 'conjunction' }).format(l);
  const semAncora = u => u.replace(/#.*$/, '');
  const todas = mn.series.flatMap(s => s.fontes);
  const linhas = [...new Set(todas.map(f => f.sigla))].map(sig => {
    const etapas = ETAPAS_MN.map(([e]) => [e, mn.series.filter(s => s.etapa === e && s.fontes.some(f => f.sigla === sig)).map(s => s.nome.toLowerCase())]).filter(([, l]) => l.length);
    const f = todas.find(x => x.sigla === sig);
    return { o: `Minerais críticos (participação dos maiores listados pela fonte): ${etapas.map(([e, l]) => `${e === 'refino' ? 'refino' : 'mineração'} de ${juntar(l)}`).join('; ')}`, f: f.nome, u: semAncora(f.url) };
  });
  const { fabricacao: fab, avancados: av } = mn.chips;
  return [...linhas,
    { o: `Fabricação de chips: capacidade de wafers em operação (${fab.ano}, participação aproximada)`, f: fab.fontes.map(x => x.nome).join('; '), u: semAncora(fab.fontes[0].url) },
    { o: `Fabricação de chips de lógica abaixo de 10 nm (${av.ano}, série à parte)`, f: av.fontes.map(x => x.nome).join('; '), u: semAncora(av.fontes[0].url) }];
}


/* ==================================================================== main */
async function main() {
  await fs.mkdir(CACHE, { recursive: true });
  const { paises, nameIdx } = await loadCountries();
  const byA3 = new Map(paises.map(p => [p.a3, p]));
  log(`${paises.length} países no mapa`);

  /* --- Banco Mundial */
  const wb = await loadWorldBank();
  for (const [key, [, conv]] of Object.entries(WB)) for (const [a3, ano, v] of wb[key].rows) {
    const p = byA3.get(a3); if (!p || ano < ANO_MIN) continue;
    p[key] = conv(v); p.ano[key] = ano;
  }
  /* --- lacunas de PIB/população: FMI WEO (via DBnomics) */
  for (const p of paises.filter(p => p.gdp == null || p.pop == null)) {
    if (p.gdp == null) { const s = await weoSeries(p.a3, 'NGDPD.us_dollars'); if (s.v != null) { p.gdp = s.v; p.ano.gdp = WEO_ANO; p.fmi = true; p.gdpFmi = true; } }
    if (p.pop == null) { const s = await weoSeries(p.a3, 'LP.persons'); if (s.v != null) { p.pop = s.v; p.ano.pop = WEO_ANO; p.fmi = true; } }
    if (p.gdppc == null && p.gdp != null && p.pop) { p.gdppc = p.gdp * 1000 / p.pop; p.ano.gdppc = p.ano.gdp; p.gdppcConta = true; }   // conta, não dado da fonte: fica sem série
  }
  log('PIB via FMI/WEO para:', paises.filter(p => p.fmi).map(p => p.a2).join(' ') || '(nenhum)');

  /* --- risco = estabilidade política do WGI, invertida para 0–100 */
  for (const p of paises) if (p.wgi != null) { p.risco = Math.round(clamp((2.5 - p.wgi) / 5 * 100, 0, 100)); p.ano.risco = p.ano.wgi; }

  /* --- alinhamento EUA ↔ China pelos votos na Assembleia Geral da ONU */
  const unga = await loadUNGA();
  for (const p of paises) {
    if (p.a3 === 'USA') { p.alin = 1; p.ano.alin = unga.ano; continue; }
    if (p.a3 === 'CHN') { p.alin = -1; p.ano.alin = unga.ano; continue; }
    const a = unga.us[p.a3], b = unga.cn[p.a3]; if (a == null || b == null) continue;
    p.voto = { eua: Math.round(a * 100), china: Math.round(b * 100) }; p.ano.alin = unga.ano;
    p.alin = round(clamp((a - b) / ALIN_ESCALA, -1, 1), 2);
  }
  {
    const d = paises.filter(p => p.voto).map(p => p.voto.eua - p.voto.china).sort((x, y) => x - y), q = k => d[Math.floor((d.length - 1) * k)];
    log(`ONU ${unga.ano}: ${d.length} países; diferença EUA−China em p.p.: mín ${q(0)}, p10 ${q(.1)}, mediana ${q(.5)}, p90 ${q(.9)}, máx ${q(1)}; EUA×China concordam em ${Math.round((unga.us.CHN ?? unga.cn.USA) * 100)}%`);
  }

  /* --- religião */
  const rel = await loadReligion();
  const pct = v => v.toLocaleString('pt-BR', { maximumFractionDigits: v < 10 ? 1 : 0 }) + '%';
  for (const p of paises) {
    const r = rel[p.a3]; if (!r || !r.length) continue;
    p.rel = REL_MAP[r[0][0]]; p.relPct = round(r[0][1], 1); p.ano.rel = 2020;
    p.relDet = r.slice(0, 3).filter(x => x[1] >= 1).map(x => `${REL_PLURAL[x[0]]} ${pct(x[1])}`).join(' · ');
  }
  log(`Religião: ${paises.filter(p => p.rel).length} países`);

  /* --- regime político e índice de democracia eleitoral (V-Dem) */
  const vdem = await loadVDem();
  for (const p of paises) {
    const r = vdem.regime[p.a3], d = vdem.dem[p.a3];
    if (r && r[0] >= ANO_MIN && REGIME_MAP[r[1]]) { p.regime = REGIME_MAP[r[1]]; p.ano.regime = r[0]; }
    if (d && d[0] >= ANO_MIN && d[1] !== '' && !Number.isNaN(Number(d[1]))) { p.dem = round(Number(d[1]), 3); p.ano.dem = d[0]; }
  }
  log(`V-Dem: regime em ${paises.filter(p => p.regime).length} países, índice de democracia em ${paises.filter(p => p.dem != null).length}`);

  /* --- governo e espectro político (Wikidata + Global Party Survey + ParlGov) */
  const manual = JSON.parse(await fs.readFile(path.join(ROOT, 'data', 'manual.json'), 'utf8'));
  const governistas = manual.partidoGovernista || {}, governo = manual.governo || {};
  const foraDoAtlas = Object.keys(governo).filter(a2 => !paises.some(p => p.a2 === a2));
  if (foraDoAtlas.length) throw new Error(`manual.json: governo sem país no Atlas (${foraDoAtlas.join(', ')})`);
  const wd = await loadWikidata();
  const [pf, gps, pg] = [await loadPartyFacts(), await loadGPS(), await loadParlGov()];
  const redir = await loadRedirects([
    ...Object.values(wd).flatMap(w => Object.values(w.chefes).flatMap(c => Object.values(c.partidos).map(x => x.enwiki))),
    ...Object.values(governistas).map(g => g.enwiki)].filter(Boolean));
  const igual = (a, b) => (a || '').localeCompare(b, 'pt', { sensitivity: 'base' }) === 0;
  for (const p of paises) {
    const chefes = Object.values(wd[p.a2]?.chefes || {}), ajuste = governo[p.a2];
    let e;
    if (ajuste) {
      if (!ajuste.chefe?.trim() || !ajuste.cargo?.trim() || !ajuste.fonte) throw new Error(`manual.json: governo de ${p.a2} sem chefe, cargo ou fonte`);
      // Reaproveita a filiação do cache só quando se trata da mesma pessoa.
      const mesmo = chefes.find(c => c.cargo === 'g' && igual(c.nome, ajuste.chefe))
        || chefes.find(c => igual(c.nome, ajuste.chefe));
      const c = mesmo || { nome: ajuste.chefe, partidos: {} };
      let partido;
      if (Object.hasOwn(ajuste, 'partido')) {
        const mesmosPartidos = chefes.flatMap(chefe => Object.values(chefe.partidos));
        const conhecido = ajuste.partido && mesmosPartidos.find(x => igual(x.nome, ajuste.partido));
        partido = ajuste.partido ? { align: [], ideo: [], ...conhecido, nome: ajuste.partido } : null;
      }
      e = avaliaChefe(c, pf, gps, pg, redir, mesmo ? governistas[p.a2] : null, partido);
    } else {
      const chefesGoverno = chefes.filter(c => c.cargo === 'g');
      const candidatos = chefesGoverno.length ? chefesGoverno : chefes;
      const av = candidatos.map(c => avaliaChefe(c, pf, gps, pg, redir, governistas[p.a2]));
      e = av.find(x => x.v != null) || av[0];
      if (!e) continue;
    }
    const nome = ajuste?.chefe ?? e.c.nome;
    p.gov = { chefe: /^Q\d+$/.test(nome || '') ? null : nome,
      cargo: ajuste?.cargo ?? (e.c.cargo === 'g' ? 'chefe de governo' : 'chefe de Estado'),
      partido: e.nomes.join(' / ') || null };
    if (ajuste) {
      p.gov.fonte = ajuste.fonte;
      if (ajuste.fontePartido) p.gov.fontePartido = ajuste.fontePartido;
      if (ajuste.partido === null) p.gov.semPartido = true;
      if (ajuste.poderDeFato) p.gov.poderDeFato = ajuste.poderDeFato;
    }
    if (e.ex && p.gov.partido) p.gov.exPartido = true;   // sem filiação atual no Wikidata: vale o último partido conhecido
    if (e.manual && p.gov.partido) p.gov.partidoManual = true;   // partido de sustentação indicado em manual.json
    if (e.v != null) {
      p.pol = round(e.v, 2); p.gov.base = e.fonte;
      if (e.eco != null) p.gov.eco = round(e.eco, 2);
      if (e.soc != null) p.gov.soc = round(e.soc, 2);
      if (e.n) p.gov.n = e.n;   // nº de especialistas que avaliaram os partidos do país
    }
  }
  {
    const porFonte = {}; for (const p of paises) if (p.pol != null) porFonte[p.gov.base] = (porFonte[p.gov.base] || 0) + 1;
    log(`Governo: ${paises.filter(p => p.gov).length} chefes; espectro político em ${paises.filter(p => p.pol != null).length} países → ${JSON.stringify(porFonte)}; ${paises.filter(p => p.pol != null && p.gov.exPartido).length} pelo último partido conhecido`);
  }


  /* --- conflitos (UCDP) */
  const ucdp = await loadUCDP(nameIdx);
  const conflitos = [];
  for (const [a3, t] of Object.entries(ucdp.tot)) {
    const p = byA3.get(a3); if (!p) continue;
    const principais = Object.entries(t.conf).sort((a, b) => b[1] - a[1]).filter(c => c[1] > 0 && !/XXX/.test(c[0])).slice(0, 3).map(c => c[0]);   // XXX = ator não identificado no UCDP
    if (t.mortes >= 25) p.conf = { mortes: t.mortes, eventos: t.eventos, principais };
    if (t.mortes >= 100 && t.w > 0) conflitos.push({
      nome: p.nome, a2: p.a2, lat: round(t.lat / t.w, 2), lng: round(t.lng / t.w, 2),
      tipo: t.mortes >= 1000 ? 'guerra' : 'conflito', int: t.mortes >= 10000 ? 3 : t.mortes >= 1000 ? 2 : 1,
      mortes: t.mortes, principais });
  }
  conflitos.sort((a, b) => b.mortes - a.mortes);
  log(`UCDP: ${conflitos.length} países com 100+ mortes em ${ucdp.meses} meses`);

  /* --- comércio bilateral (WITS, dados do UN Comtrade) */
  const trade = await loadTrade(paises);
  const isoOf = w => WITS_REV[w] || w;
  // fx: declarado pelo exportador · fm: declarado pelo importador (US$ bilhões). ano: o do arquivo de quem declarou.
  // pct (só em fx): parte do fluxo no total que o exportador declara para o mundo (linha WLD do mesmo arquivo, mesmo
  // ano). O total do Banco Mundial (exp) é de outro ano e não entra aqui.
  const fx = [], fm = [];
  const wld = rows => { const r = rows.find(x => x[0] === 'WLD'); return r && r[2] > 0 ? r[2] / 1e6 : null; };
  for (const [a3, t] of trade) {
    const p = byA3.get(a3); p.ano.parc = t.ano;
    const totX = wld(t.x);
    for (const [par, , v] of t.x) {
      const o = isoOf(par);
      if (byA3.has(o) && o !== a3 && v > 0) fx.push({ de: a3, para: o, v: v / 1e6, ano: t.ano, ...(totX ? { pct: v / 1e6 / totX * 100 } : {}) });
    }
    for (const [par, , v] of t.m) { const o = isoOf(par); if (byA3.has(o) && o !== a3 && v > 0) fm.push({ de: o, para: a3, v: v / 1e6, ano: t.ano, imp: true }); }
    // total de bens: Banco Mundial; se faltar (Taiwan), o total "mundo" do próprio WITS
    if (p.exp == null && wld(t.x)) { p.exp = wld(t.x); p.ano.exp = t.ano; }
    if (p.imp == null && wld(t.m)) { p.imp = wld(t.m); p.ano.imp = t.ano; }
    // setores exportados
    const set = t.s.filter(r => SETORES[r[1]] && r[2] > 0), tot = set.reduce((a, r) => a + r[2], 0);
    if (tot) p.prod = set.sort((a, b) => b[2] - a[2]).slice(0, 5).map(r => ({ nome: SETORES[r[1]], v: sig(r[2] / 1e6, 3), pct: Math.round(r[2] / tot * 100) }));
  }
  /* Cada rota guarda o ano de quem declarou (inclusive no espelho) e, quando o valor é do exportador, a parte nas
     exportações dele (pct, em %). Valor declarado pelo importador leva em x a declaração do exportador para o mesmo par,
     quando ele declara: é dela que sai a participação, sem misturar declarantes nem anos. */
  const fxPar = new Map(fx.map(f => [f.de + '>' + f.para, f]));
  const pctDe = f => f.pct != null ? { pct: sig(f.pct, 3) } : {};
  const rotaDe = f => {
    const o = { v: sig(f.v, 3), ano: f.ano, ...pctDe(f) };
    const e = f.imp && fxPar.get(f.de + '>' + f.para);
    if (e) o.x = { v: sig(e.v, 3), ano: e.ano, ...pctDe(e) };
    return o;
  };
  const top = (arr, key, espelho) => arr.sort((a, b) => b.v - a.v).slice(0, 6).map(f => ({ a2: byA3.get(f[key]).a2, ...rotaDe(f), ...(espelho ? { espelho: true } : {}) }));
  for (const p of paises) {
    const rep = trade.has(p.a3);
    // quem não reporta: "espelho" = o que os parceiros declaram
    const ex = rep ? top(fx.filter(f => f.de === p.a3), 'para', false) : top(fm.filter(f => f.de === p.a3), 'para', true);
    const im = rep ? top(fm.filter(f => f.para === p.a3), 'de', false) : top(fx.filter(f => f.para === p.a3), 'de', true);
    if (ex.length) p.parcExp = ex;
    if (im.length) p.parcImp = im;
    if (!rep) {
      if (p.exp == null) { const s = fm.filter(f => f.de === p.a3).reduce((a, f) => a + f.v, 0); if (s > 0) { p.exp = s; p.ano.exp = 2023; p.expEspelho = true; } }
      if (p.imp == null) { const s = fx.filter(f => f.para === p.a3).reduce((a, f) => a + f.v, 0); if (s > 0) { p.imp = s; p.ano.imp = 2023; p.expEspelho = true; } }
    }
  }
  const all = [...fx, ...fm.filter(f => !trade.has(f.de)).map(f => ({ ...f, espelho: true }))];
  const fluxos = all.sort((a, b) => b.v - a.v).slice(0, 70).map(f => ({ de: byA3.get(f.de).a2, para: byA3.get(f.para).a2, ...rotaDe(f), ...(f.espelho ? { espelho: true } : {}) }));
  {
    // rotas que podem ir para o globo (parceiros de cada país e maiores fluxos) sem a parte nas exportações da origem
    const reporta = new Set(trade.keys()), sem = { naoDeclara: new Set(), semPar: new Set() };
    const conta = (de, para, r) => { if (r.pct != null || (r.x && r.x.pct != null)) return; (reporta.has(de) ? sem.semPar : sem.naoDeclara).add(de + '>' + para); };
    const a3De = new Map(paises.map(p => [p.a2, p.a3]));
    for (const p of paises) {
      for (const r of p.parcExp || []) conta(p.a3, a3De.get(r.a2), r);
      for (const r of p.parcImp || []) conta(a3De.get(r.a2), p.a3, r);
    }
    for (const f of fluxos) conta(a3De.get(f.de), a3De.get(f.para), f);
    log(`WITS: rotas sem participação nas exportações da origem: ${sem.naoDeclara.size} (origem não declara ao WITS), ${sem.semPar.size} (origem declara, mas não este parceiro)`);
  }
  const anosT = {}; for (const t of trade.values()) anosT[t.ano] = (anosT[t.ano] || 0) + 1;
  log(`WITS: ${trade.size} países reportam; anos ${JSON.stringify(anosT)}; ${all.length} fluxos bilaterais`);
  log('WITS sem dados:', paises.filter(p => !trade.has(p.a3)).map(p => p.a2).join(' '));

  /* --- o que passa em cada rota (A-40): os 5 maiores setores de cada declaração usada por uma seta, mais "Outros".
         Consulta que falha fica com a resposta anterior; sem ela em mais de 2% das consultas, o build para. */
  const prod = await coletarProdutos({ paises, fluxos, refresh: REFRESH, cacheDir: path.join(CACHE, 'produtos'), log });
  quedas.push(...prod.quedas);


  /* --- curadoria manual */
  for (const p of paises) if (manual.empresas[p.a2]) p.emp = manual.empresas[p.a2];

  /* --- conflitos em detalhe (A-41): os 17 recortes da curadoria com série, partes, manchas e deslocados (UCDP e ACNUR),
         mais as tensões da curadoria. O país que um conflito representa sai da lista por país; os outros ficam no fim.
         Fonte que falha fica com a resposta anterior; sem ela, o build para (tools/conflitos.mjs). */
  const det = await coletarConflitos({ paises, refresh: REFRESH, cacheDir: path.join(CACHE, 'conflitos'), log });
  quedas.push(...det.quedas);
  const zonasPais = conflitos.splice(0);
  conflitos.push(...listaConflitos({ det, zonas: zonasPais, tensoes: manual.tensoes, paises }));
  log(`Conflitos: ${conflitos.filter(c => c.id).length} na lista (${conflitos.filter(c => c.rep).map(c => c.rep.length).reduce((a, b) => a + b, 0)} países representados por eles), ${conflitos.filter(c => !c.id).length} outras zonas por país`);

  /* --- energia: produção e consumo (Energy Institute), eletricidade (Ember) */
  const energia = await loadEnergy();
  for (const p of paises) {
    const e = energia.paises[p.a3]; if (!e) continue;
    const o = {};
    for (const k of EN_FOSSIL) {
      const P = e[k + 'P'], C = e[k + 'C'], x = {};
      if (C && C[0] >= ANO_MIN) { x.c = sig(C[1] / TWH_MTEP, 3); x.cAno = C[0]; }
      if (P && P[0] >= ANO_MIN) {
        x.p = sig(P[1] / TWH_MTEP, 3); x.pAno = P[0];
        const w = energia.mundo[k] && energia.mundo[k][P[0]];
        if (w) x.mundo = round(P[1] / w * 100, 1);
      } else if (P && x.c != null) { x.p = sig(P[1] / TWH_MTEP, 3); x.pAno = P[0]; x.pVelho = true; }
      if (x.p != null || x.c != null) o[k] = x;
    }
    // autossuficiência em petróleo + gás: quanto o país produz para cada unidade que consome
    const { oil, gas } = o;
    if (oil && gas && oil.c != null && gas.c != null && oil.p != null && gas.p != null && oil.c + gas.c > 0) {
      o.og = round((oil.p + gas.p) / (oil.c + gas.c), 2);
      if (oil.pVelho || gas.pVelho) o.ogVelho = true;
    }
    if (e.elec && e.elec.ano >= ANO_MIN) {
      const mix = Object.entries(e.elec.mix).filter(([, v]) => v > 0).map(([k, v]) => ({ k, nome: EN_ELEC[k], pct: round(v / e.elec.twh * 100, 1) }));
      const limpa = e.elec.limpa ?? mix.filter(m => !['coal', 'gas', 'oil'].includes(m.k)).reduce((a, m) => a + m.pct, 0);
      o.elec = { ano: e.elec.ano, twh: sig(e.elec.twh, 3), limpa: Math.round(limpa),
        mix: mix.filter(m => m.pct >= 0.5).sort((a, b) => b.pct - a.pct).map(({ nome, pct }) => ({ nome, pct })) };
    }
    if (e.pc && e.pc[0] >= ANO_MIN) { o.pc = Math.round(e.pc[1]); o.pcAno = e.pc[0]; }
    if (Object.keys(o).length) p.en = o;
  }
  /* --- combustíveis no comércio exterior: participação (Banco Mundial) × total de bens.
         Só quando o ano da participação e o do total ficam a no máximo 2 anos um do outro. */
  for (const p of paises) {
    const perto = (a, b) => a && b && Math.abs(a - b) <= 2;
    const x = p.fuelx != null && p.exp != null && perto(p.ano.fuelx, p.ano.exp) ? p.exp * p.fuelx / 100 : null;
    const m = p.fuelm != null && p.imp != null && perto(p.ano.fuelm, p.ano.imp) ? p.imp * p.fuelm / 100 : null;
    if (x == null && m == null) continue;
    p.comb = {};
    if (x != null) { p.comb.x = sig(x, 3); p.comb.xPct = round(p.fuelx, 1); }
    if (m != null) { p.comb.m = sig(m, 3); p.comb.mPct = round(p.fuelm, 1); }
    if (x != null && m != null) p.comb.saldo = sig(x - m, 3);
    p.ano.comb = Math.min(x != null ? p.ano.fuelx : 9999, m != null ? p.ano.fuelm : 9999);
  }
  log(`Energia: ${paises.filter(p => p.en).length} países; produção recente de petróleo em ${paises.filter(p => p.en?.oil?.p != null && !p.en.oil.pVelho).length}, autossuficiência em ${paises.filter(p => p.en?.og != null).length}, eletricidade em ${paises.filter(p => p.en?.elec).length}; saldo de combustíveis em ${paises.filter(p => p.comb?.saldo != null).length}`);

  /* --- inflação, dívida pública e desemprego (FMI/WEO): só anos com dado realizado */
  const weo = await loadWEOMacro();
  const semMarca = {};
  for (const [k, ind] of Object.entries(WEO_MACRO)) for (const [a3, s] of Object.entries(weo.ind[ind] || {})) {
    const p = byA3.get(a3); if (!p) continue;
    const real = anoRealizado(s);
    if (real == null) { (semMarca[k] ||= []).push(p.a2); continue; }
    const o = s.obs.filter(([y]) => y <= Math.min(real, ANO_FECHADO)).at(-1);
    if (!o || o[0] < ANO_MIN) continue;
    p[k] = o[1]; p.ano[k] = o[0];
  }
  /* --- taxa básica de juros no fim do ano: BIS (zona do euro: BCE); onde faltar, FMI. Vale o ano mais recente; empate, BIS */
  const [bis, mfs] = [await loadBISJuros(), await loadIMFJuros()];
  const ultimoDez = (serie, desde = ANO_MIN) => {
    const anos = Object.keys(serie || {}).map(Number).filter(y => y >= desde && y <= ANO_FECHADO);
    return anos.length ? [Math.max(...anos), serie[Math.max(...anos)]] : null;
  };
  for (const p of paises) {
    const cands = [];
    const b = ultimoDez(bis.dez[p.a2]); if (b) cands.push([...b, 'BIS']);
    if (EURO_DESDE[p.a3]) { const e = ultimoDez(bis.dez.XM, Math.max(ANO_MIN, EURO_DESDE[p.a3])); if (e) cands.push([...e, 'BCE']); }
    const f = (mfs.taxas[p.a3] || []).filter(([y]) => y >= ANO_MIN && y <= ANO_FECHADO).at(-1); if (f) cands.push([...f, 'FMI']);
    const best = cands.sort((x, y) => y[0] - x[0])[0];   // sort estável: no empate fica a ordem BIS, BCE, FMI
    if (best) { p.juros = best[1]; p.ano.juros = best[0]; p.jurosF = best[2]; }
  }
  {
    const anos = k => { const a = {}; for (const p of paises) if (p[k] != null) a[p.ano[k]] = (a[p.ano[k]] || 0) + 1; return JSON.stringify(a); };
    const porF = {}; for (const p of paises) if (p.juros != null) porF[p.jurosF] = (porF[p.jurosF] || 0) + 1;
    log(`FMI WEO (publicado em ${weo.publicado}): inflação em ${paises.filter(p => p.infl != null).length} países ${anos('infl')}, dívida em ${paises.filter(p => p.divida != null).length} ${anos('divida')}, desemprego em ${paises.filter(p => p.desemp != null).length} ${anos('desemp')}`);
    log(`  ano fiscal contado pelo ano de fim: ${Object.entries(WEO_MACRO).map(([k, i]) => `${k} ${Object.entries(weo.ind[i] || {}).filter(([, s]) => s.fimFY && /^FY/.test(s.real || '')).map(([c]) => c).join(' ') || '—'}`).join('; ')}`);
    for (const [k, l] of Object.entries(semMarca)) log(`  ${k}: sem marca de último ano realizado (ficam sem dado): ${l.join(' ')}`);
    log(`Juros: ${paises.filter(p => p.juros != null).length} países ${anos('juros')} → ${JSON.stringify(porF)}`);
  }

  /* --- séries históricas do perfil (A-29): de 2000 até o ano do valor que o perfil mostra, ano a ano.
         Mesmas fontes e mesmas regras do valor atual: Banco Mundial (PIB, PIB per capita, gasto militar % do PIB),
         FMI/WEO via DBnomics onde o PIB atual veio de lá, FMI/WEO pela SDMX para inflação, dívida e desemprego
         (só anos realizados, nunca o ano corrente). Só há série onde o perfil mostra o valor atual, e ela termina
         no ano dele, com o mesmo número: o último ponto do gráfico é sempre o do cartão. Ano sem dado = null (lacuna). */
  const wbS = await loadWorldBankSeries(), weoS = await loadWEOMacroSerie();
  // edições diferentes misturariam dois WEO no mesmo gráfico, com a fonte dizendo uma só: melhor parar
  if (weoS.publicado !== weo.publicado) throw new Error(`série do WEO publicada em ${weoS.publicado}, valor atual em ${weo.publicado}: rode com --refresh para baixar as duas da mesma edição`);
  const RODA = { gdp: v => sig(v, 4), gdppc: v => Math.round(v), milPct: v => round(v, 2), infl: v => round(v, 1), divida: v => round(v, 1), desemp: v => round(v, 1) };
  const brutas = {};   // chave → a3 → Map(ano → valor já convertido)
  for (const [k, conv] of [['gdp', v => v / 1e9], ['gdppc', v => v], ['milPct', v => v]]) {
    for (const [a3, y, v] of wbS[k].rows) ((brutas[k] ||= {})[a3] ||= new Map()).set(y, conv(v));
  }
  for (const p of paises.filter(p => p.gdpFmi)) {
    // PIB que já vem do FMI (Taiwan, Iêmen, Sudão do Sul): a série vem do mesmo arquivo; a do Banco Mundial, se houver, não se mistura
    const s = await weoSerie(p.a3, 'NGDPD.us_dollars');
    (brutas.gdp ||= {})[p.a3] = new Map(s.obs);
  }
  for (const [k, ind] of Object.entries(WEO_MACRO)) for (const [a3, s] of Object.entries(weoS.ind[ind] || {})) {
    const real = anoRealizado(s); if (real == null) continue;
    (brutas[k] ||= {})[a3] = new Map(s.obs.filter(([y]) => y >= SERIE_INI && y <= Math.min(real, ANO_FECHADO)));
  }
  const ajustes = {};
  for (const p of paises) for (const k of Object.keys(RODA)) {
    if (p[k] == null || !p.ano[k] || (k === 'gdppc' && p.gdppcConta)) continue;
    const m = brutas[k]?.[p.a3]; if (!m) continue;
    const fim = p.ano[k], atual = RODA[k](p[k]);
    const v = [];
    for (let y = SERIE_INI; y <= fim; y++) v.push(m.has(y) ? RODA[k](m.get(y)) : null);
    // o último ponto é o número do cartão; se a série baixada à parte trouxer outro (revisão da fonte entre as duas coletas), vale o do cartão
    if (v.at(-1) !== atual) (ajustes[k] ||= []).push(`${p.a2} ${fim}: ${v.at(-1)} → ${atual}`);
    v[v.length - 1] = atual;
    const ini = v.findIndex(x => x != null);
    if (v.filter(x => x != null).length < SERIE_MIN) continue;
    (p.serie ||= {})[k] = { ini: SERIE_INI + ini, v: v.slice(ini), ...(k === 'gdp' && p.gdpFmi ? { fmi: true } : {}) };   // fmi: PIB do FMI/WEO, não do Banco Mundial
  }
  log(`Séries históricas: ${Object.keys(RODA).map(k => `${k} ${paises.filter(p => p.serie?.[k]).length}`).join(', ')} países`);
  for (const [k, l] of Object.entries(ajustes)) log(`  ${k}: último ponto trocado pelo valor do cartão em ${l.length} país(es): ${l.slice(0, 12).join('; ')}${l.length > 12 ? '…' : ''}`);

  /* --- saída */
  const lista = paises.map(p => {
    const o = { id: p.id, a2: p.a2, a3: p.a3, nome: p.nome, lat: p.lat, lng: p.lng, regiao: p.regiao };
    for (const k of ['pop', 'gdp', 'mcap', 'exp', 'imp', 'mil']) if (p[k] != null) o[k] = sig(p[k], 4);
    if (p.milPct != null) o.milPct = round(p.milPct, 2);
    for (const k of ['infl', 'divida', 'desemp']) if (p[k] != null) o[k] = round(p[k], 1);
    if (p.juros != null) { o.juros = round(p.juros, 2); o.jurosF = p.jurosF; }
    if (p.gdppc != null) o.gdppc = Math.round(p.gdppc);
    for (const k of ['corr', 'lei', 'efic']) if (p[k] != null) o[k] = Math.round(p[k]);
    for (const k of ['risco', 'wgi', 'alin', 'voto', 'pol', 'gov', 'regime', 'dem', 'rel', 'relPct', 'relDet', 'conf', 'prod', 'parcExp', 'parcImp', 'emp', 'en', 'comb']) if (p[k] != null) o[k] = k === 'wgi' ? round(p[k], 2) : p[k];
    if (p.fmi) o.fmi = true;
    if (p.serie) o.serie = p.serie;
    if (p.expEspelho) o.espelho = true;
    o.ano = p.ano; for (const k of ['wgi', 'fuelx', 'fuelm']) delete o.ano[k];
    return o;
  }).sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));

  /* --- explicações dos indicadores (botão "?"): curadoria em data/conceitos.json */
  const conceitos = JSON.parse(await fs.readFile(path.join(ROOT, 'data', 'conceitos.json'), 'utf8'));
  delete conceitos._nota;
  /* --- blocos e alianças: membros plenos, curadoria em manual.json (cada bloco com fonte e data da conferência) */
  const temA2 = new Set(lista.map(p => p.a2));
  const fonteOk = f => f && f.nome && /^https:\/\//.test(f.url || '');
  const blocos = (manual.blocos || []).map(b => {
    const onde = `manual.json, bloco "${b.id || b.nome}"`;
    if (!b.id || !b.nome) throw new Error(`${onde}: sem id ou nome`);
    if (!Array.isArray(b.membros) || !b.membros.length) throw new Error(`${onde}: sem membros`);
    const fora = b.membros.filter(a2 => !temA2.has(a2));
    if (fora.length) throw new Error(`${onde}: códigos que não estão no Atlas (${fora.join(', ')}); membro sem dado vai em "foraDoAtlas"`);
    if (new Set(b.membros).size !== b.membros.length) throw new Error(`${onde}: membro repetido`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(b.conferidoEm || '')) throw new Error(`${onde}: "conferidoEm" fora do formato AAAA-MM-DD`);
    if (!fonteOk(b.fonte) || !(b.outrasFontes || []).every(fonteOk)) throw new Error(`${onde}: fonte sem nome ou sem endereço https`);
    const o = { id: b.id, nome: b.nome, membros: b.membros, conferidoEm: b.conferidoEm, fonte: b.fonte };
    for (const k of ['nomeCompleto', 'foraDoAtlas', 'outrasFontes', 'obs', 'nota']) if (b[k] != null && !(Array.isArray(b[k]) && !b[k].length)) o[k] = b[k];
    return o;
  });
  if (new Set(blocos.map(b => b.id)).size !== blocos.length) throw new Error('manual.json: id de bloco repetido');
  log(`Blocos: ${blocos.map(b => `${b.nome} (${b.membros.length}${b.foraDoAtlas ? ` + ${b.foraDoAtlas.length} fora do Atlas` : ''})`).join(', ')}`);

  /* --- minerais críticos e chips: levantamento da C-10, cópia curada em data/minerais.json */
  const minerais = await loadMinerais(temA2);
  log(`Minerais: ${minerais.series.length} séries (${minerais.series.map(s => s.id).join(' ')}); sem série: ${minerais.semSerie.map(x => `${x.mineral}/${x.etapa}`).join(' ')}; chips: ${minerais.chips.fabricacao.paises.length} economias (${minerais.chips.fabricacao.ano}), lógica < 10 nm: ${minerais.chips.avancados.paises.length} (${minerais.chips.avancados.ano})`);

  /* --- contexto dos conflitos da lista (A-42): as fichas de data/conflitos.json entram nos conflitos montados acima
         (c.ctx). Fica depois dos minerais porque os links da ficha só valem para mineral com camada no Atlas. */
  const fichas = await lerFichasConflitos({ conflitos, gargalos: manual.gargalos, minerais, temA2, ate: det.meta.ate });
  log(`Conflitos, contexto: ${fichas.length} fichas, ${fichas.filter(f => f.emPreparacao).length} em preparação (${conflitos.filter(c => c.ctx?.emPreparacao).map(c => c.id).join(', ') || 'nenhuma'})`);

  /* --- dado mais recente de cada indicador (A-35), só para o perfil: Brasil, EUA, China e União Europeia.
         Fica em p.rec, separado de p.infl, p.juros etc.: o mapa, o ranking e o comparador continuam com o ano fechado.
         Catálogo em data/recentes-fontes.json; coleta e regras em tools/recentes.mjs. Fonte que falha não derruba o build. */
  const rec = await coletarRecentes({ refresh: REFRESH, temA2, geradoEm: HOJE });
  for (const o of lista) if (rec.porPais[o.a2]) o.rec = rec.porPais[o.a2];
  {
    const n = k => lista.filter(o => o.rec?.[k]).length;
    log(`Mais recente (perfil): ${Object.keys(rec.porPais).length} países, lido ${rec.lidoDesde === rec.lidoEm ? `em ${rec.lidoEm}` : `entre ${rec.lidoDesde} e ${rec.lidoEm}`}; ${RECENTES_ORDEM.map(k => `${k} ${n(k)}`).join(', ')} (respostas: ${rec.conta.cache} do cache, ${rec.conta.rede} da rede)`);
    if (rec.ignorados.length) log(`  fora do Atlas, ignorados: ${rec.ignorados.join(' ')}`);
    for (const f of rec.falhas) log(`  sem valor: ${f}`);
  }
  // Linhas da lista "Fontes": uma por grupo do catálogo, com os órgãos de onde veio algum número
  const GRUPO_REC = { BR: 'Brasil', US: 'EUA', CN: 'China', UE: 'União Europeia' };
  const GRUPO_DE = a2 => GRUPO_REC[a2] && a2 !== 'UE' ? a2 : 'UE';
  const fontesRec = Object.entries(GRUPO_REC).map(([g, nome]) => {
    const refs = [...rec.usadas].filter(([ref]) => ref.startsWith(g + '.'));
    if (!refs.length) return null;
    const orgaos = [...new Set(refs.map(([, f]) => f.orgao))];
    const pag = (refs.find(([ref]) => ref.endsWith('.infl')) || refs[0])[1].pagina;
    // datas de leitura das fontes do grupo: cada indicador guarda a sua, e uma resposta antiga do cache não passa por nova
    const datas = lista.filter(o => GRUPO_DE(o.a2) === g).flatMap(o => Object.values(o.rec || {}).map(r => r.lidoEm)).sort();
    const br = d => d.split('-').reverse().join('/');
    const lido = datas[0] === datas.at(-1) ? `Lido em ${br(datas[0])}` : `Lido entre ${br(datas[0])} e ${br(datas.at(-1))}`;
    return { o: `Mais recente no perfil (${nome})`, f: `${orgaos.join('; ')}. ${lido}; só dado realizado ou decisão já tomada, sem projeção`, u: pag };
  }).filter(Boolean);

  const diaDoCache = async nome => { const d = (await fs.stat(path.join(CACHE, nome))).mtime; return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

  const weoEdicao = new Date(weo.publicado + 'T12:00:00Z').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' });   // ex.: "outubro de 2026"
  const meta = {
    geradoEm: HOJE,
    conflitosPeriodo: ucdp.periodo,
    conflitosDet: det.meta,   // conflitos em detalhe: último mês, versão do GED, arquivos de candidatos e data de leitura
    onu: { ano: unga.ano, escala: ALIN_ESCALA },
    weo: { publicado: weo.publicado, edicao: weoEdicao },
    serie: { ini: SERIE_INI, weoPublicado: weoS.publicado, ajustes: Object.entries(ajustes).flatMap(([k, l]) => l.map(x => `${k} ${x}`)) },
    wikidataEm: await diaDoCache('wikidata-governo-v3.json'),   // sem --refresh o cache é reaproveitado: esta é a data real da consulta
    // datas de leitura do bloco "Mais recente" do perfil: a mais nova e, se diferente, a mais antiga (cada valor guarda a sua em p.rec)
    ...(rec.lidoEm ? { recentes: { lidoEm: rec.lidoEm, ...(rec.lidoDesde !== rec.lidoEm ? { lidoDesde: rec.lidoDesde } : {}) } } : {}),
    fontes: [
      { o: 'PIB, PIB per capita, população, valor da bolsa, exportações e importações', f: 'Banco Mundial — World Development Indicators', u: 'https://data.worldbank.org/' },
      { o: 'Risco de tensão política', f: 'Banco Mundial — Worldwide Governance Indicators (estabilidade política)', u: 'https://www.worldbank.org/en/publication/worldwide-governance-indicators' },
      { o: 'Controle da corrupção, Estado de direito e eficácia do governo', f: 'Banco Mundial — Worldwide Governance Indicators (nota de 0 a 100)', u: 'https://www.worldbank.org/en/publication/worldwide-governance-indicators' },
      { o: 'Alinhamento EUA ↔ China', f: 'Bailey, Strezhnev e Voeten — concordância de votos na Assembleia Geral da ONU', u: 'https://doi.org/10.7910/DVN/LEJUQZ' },
      { o: 'Rotas de comércio, parceiros e setores exportados', f: 'UN Comtrade, via WITS (Banco Mundial)', u: 'https://wits.worldbank.org/' },
      { o: 'Rotas de comércio: parte de cada rota nas exportações da origem', f: 'UN Comtrade, via WITS (Banco Mundial): o valor que o exportador declara para o parceiro dividido pelo total que ele declara para o mundo, no mesmo ano', u: 'https://wits.worldbank.org/' },
      FONTE_PRODUTOS,
      { o: 'Zonas de conflito', f: 'UCDP Candidate Events Dataset (Uppsala)', u: 'https://ucdp.uu.se/downloads/' },
      ...det.fontes,
      FONTE_CONTEXTO,
      { o: 'Regime político e índice de democracia eleitoral', f: 'V-Dem (Varieties of Democracy), via Our World in Data', u: 'https://ourworldindata.org/grapher/political-regime' },
      { o: 'Religião predominante', f: 'Pew Research Center, via Our World in Data', u: 'https://ourworldindata.org/grapher/share-of-population-by-religious-affiliation' },
      { o: 'Chefe de governo e partido', f: 'Wikidata', u: 'https://www.wikidata.org/' },
      { o: 'Chefes de governo, partidos e poder de fato conferidos', f: 'Curadoria por país, com fontes e datas no perfil', u: null },
      { o: 'Espectro político (posição dos partidos)', f: 'Global Party Survey 2019 e ParlGov, ligados pelo Party Facts; Wikidata onde faltam', u: 'https://www.globalpartysurvey.org/' },
      { o: 'Produção e consumo de petróleo, gás e carvão', f: 'Energy Institute — Statistical Review of World Energy, via Our World in Data', u: 'https://ourworldindata.org/energy' },
      { o: 'Eletricidade por fonte e parcela de baixo carbono', f: 'Ember — Yearly Electricity Data, via Our World in Data', u: 'https://ember-energy.org/data/' },
      { o: 'Gasto militar, em dólares e em % do PIB', f: 'SIPRI — Military Expenditure Database, via Banco Mundial (WDI)', u: 'https://data.worldbank.org/indicator/MS.MIL.XPND.CD' },
      { o: 'Combustíveis nas exportações e importações', f: 'Banco Mundial (WDI), a partir do UN Comtrade', u: 'https://data.worldbank.org/indicator/TX.VAL.FUEL.ZS.UN' },
      { o: 'Inflação, dívida pública e desemprego', f: `FMI — World Economic Outlook (${weoEdicao}), só anos com dado realizado`, u: 'https://data.imf.org/en/datasets/IMF.RES:WEO' },
      { o: 'Taxa básica de juros (fim do ano)', f: 'BIS — Central bank policy rates (zona do euro: taxa do BCE); FMI — Monetary and Financial Statistics onde o BIS não cobre', u: 'https://data.bis.org/topics/CBPOL' },
      { o: 'Séries históricas do perfil (desde 2000)', f: 'As mesmas fontes do valor atual de cada indicador: Banco Mundial (WDI) para PIB e PIB per capita; SIPRI, via Banco Mundial, para o gasto militar (% do PIB); FMI — World Economic Outlook para inflação, dívida e desemprego, só anos realizados; FMI/WEO via DBnomics para o PIB de Taiwan e das outras lacunas', u: 'https://data.worldbank.org/' },
      { o: 'PIB de Taiwan e outras lacunas', f: 'FMI — World Economic Outlook, via DBnomics', u: 'https://db.nomics.world/IMF' },
      { o: 'Empresas, tensões sem combate e gargalos marítimos', f: 'Curadoria manual (não é dado de API)', u: null },
      { o: 'Blocos e alianças (membros)', f: `Sites oficiais de cada bloco, lidos à mão (curadoria manual); fonte e data de cada um no painel do bloco: ${blocos.map(b => b.nome).join(', ')}`, u: null },
      ...fontesMinerais(minerais),
      ...fontesRec,
    ],
  };
  const js = `/* GERADO por atlas/tools/build-data.mjs em ${HOJE} — não edite à mão.\n   Para atualizar: node atlas/tools/build-data.mjs --refresh\n   Curadoria manual fica em atlas/data/manual.json, atlas/data/conceitos.json, atlas/data/conflitos.json e atlas/data/minerais.json. */\nwindow.ATLAS = {\n  meta: ${JSON.stringify(meta)},\n  categoriasRel: ${JSON.stringify(Object.values(REL_MAP))},\n  categoriasRegime: ${JSON.stringify(Object.values(REGIME_MAP))},\n  paises: [\n${lista.map(p => '    ' + JSON.stringify(p)).join(',\n')}\n  ],\n  fluxos: ${JSON.stringify(fluxos)},\n  produtos: ${produtosJS(prod.produtos)},\n  conflitos: [\n${conflitos.map(c => '    ' + JSON.stringify(c)).join(',\n')}\n  ],\n  gargalos: ${JSON.stringify(manual.gargalos)},\n  conceitos: ${JSON.stringify(conceitos)},\n  blocos: [\n${blocos.map(b => '    ' + JSON.stringify(b)).join(',\n')}\n  ],\n  minerais: ${JSON.stringify(minerais)}\n};\n`;
  await fs.writeFile(path.join(ROOT, 'js', 'data.js'), js);

  const cob = k => lista.filter(p => p[k] != null).length;
  log('--- cobertura (de ' + lista.length + ' países) ---');
  for (const k of ['gdp', 'gdppc', 'pop', 'mcap', 'exp', 'imp', 'risco', 'alin', 'pol', 'gov', 'rel', 'conf', 'prod', 'parcExp', 'parcImp', 'emp', 'en', 'comb', 'mil', 'milPct', 'regime', 'dem', 'corr', 'lei', 'efic', 'infl', 'juros', 'divida', 'desemp']) log(`  ${k.padEnd(8)} ${cob(k)}`);
  await fs.writeFile(path.join(CACHE, 'cobertura.json'), JSON.stringify(Object.fromEntries(['gdp', 'gdppc', 'pop', 'mcap', 'exp', 'imp', 'risco', 'alin', 'pol', 'gov', 'rel', 'conf', 'prod', 'parcExp', 'parcImp', 'emp', 'en', 'comb', 'mil', 'milPct', 'regime', 'dem', 'corr', 'lei', 'efic', 'infl', 'juros', 'divida', 'desemp'].map(k => [k, cob(k)])), null, 1));
  // registro da coleta: fontes que ficaram com o dado anterior e falhas do "Mais recente" (lido por tools/resumo-dados.mjs)
  await fs.writeFile(path.join(CACHE, 'ultima-coleta.json'), JSON.stringify({ em: HOJE, refresh: REFRESH, quedas, recentes: rec.falhas, recentesAnteriores: rec.conta.quedas }, null, 1));
  if (quedas.length) log(`${quedas.length} fonte(s) ficaram com o dado da coleta anterior: ${quedas.map(q => q.arquivo).join(' ')}`);
  log('OK → atlas/js/data.js');
}
main().catch(e => { console.error('FALHOU:', e); process.exit(1); });
