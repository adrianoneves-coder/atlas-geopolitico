#!/usr/bin/env node
/* ============================================================================
   Atlas Geopolítico — resumo do que mudou entre duas coletas de dados (A-37)
   ----------------------------------------------------------------------------
   Uso:   node atlas/tools/resumo-dados.mjs <data.js antigo> <data.js novo> [opções]
            --coleta <arquivo>    registro da coleta (padrão: atlas/data/cache/ultima-coleta.json)
            --execucao <endereço> link da execução da tarefa do GitHub, citado no texto
          node atlas/tools/resumo-dados.mjs --mudou <data.js antigo> <data.js novo>
            escreve "sim" ou "nao": se algum dado mudou. Data de geração e datas de leitura
            não contam (mudam a cada coleta mesmo quando nenhum número muda).

   Saída: o corpo do pull request da atualização mensal, em markdown e em português, no formato
   que a Central de Projetos lê ("O que muda", "Como conferir", "Não testado", "Quem fez").
   Quem roda: .github/workflows/atualizar-dados.yml, com o data.js da main como "antigo".
   Sem dependências: só Node 18+.
   ========================================================================== */
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/* ------------------------------------------------------------- argumentos */
const args = process.argv.slice(2);
const tirar = nome => { const i = args.indexOf(nome); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const MODO_MUDOU = args.includes('--mudou');
if (MODO_MUDOU) args.splice(args.indexOf('--mudou'), 1);
const ARQ_COLETA = tirar('--coleta') || path.join(ROOT, 'data', 'cache', 'ultima-coleta.json');
const EXECUCAO = tirar('--execucao');
if (args.length !== 2) {
  console.error('uso: node atlas/tools/resumo-dados.mjs [--mudou] <data.js antigo> <data.js novo> [--coleta arquivo] [--execucao link]');
  process.exit(2);
}

async function carregar(arq) {
  const sandbox = { window: {} };
  vm.runInNewContext(await fs.readFile(arq, 'utf8'), sandbox, { filename: arq });
  const A = sandbox.window.ATLAS;
  if (!A || typeof A !== 'object') throw new Error(`${arq} não define window.ATLAS`);
  return JSON.parse(JSON.stringify(A));   // sai do contexto isolado: objetos comuns
}
const [ANTES, DEPOIS] = await Promise.all(args.map(carregar));

/* ------------------------------------------------------- comparação básica */
// texto canônico (chaves em ordem), para comparar objetos sem depender da ordem dos campos
const canon = v => Array.isArray(v) ? `[${v.map(canon).join(',')}]`
  : v && typeof v === 'object' ? `{${Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',')}}`
  : JSON.stringify(v ?? null);

// Tira o que muda a cada coleta sem ser dado: data de geração, data da consulta ao Wikidata,
// datas de leitura do "Mais recente" (no bloco e na lista de fontes).
function semDatas(A) {
  const c = JSON.parse(JSON.stringify(A));
  if (c.meta) {
    delete c.meta.geradoEm; delete c.meta.wikidataEm; delete c.meta.recentes;
    if (c.meta.conflitosDet) delete c.meta.conflitosDet.lidoEm;
    for (const f of c.meta.fontes || []) if (typeof f.f === 'string') f.f = f.f.replace(/Lido em \d{2}\/\d{2}\/\d{4}/g, 'Lido em —');
  }
  for (const p of c.paises || []) for (const r of Object.values(p.rec || {})) if (r && typeof r === 'object') delete r.lidoEm;
  return c;
}
const MUDOU = canon(semDatas(ANTES)) !== canon(semDatas(DEPOIS));
if (MODO_MUDOU) { console.log(MUDOU ? 'sim' : 'nao'); process.exit(0); }

/* --------------------------------------------------------------- formatos */
const nf = (v, d = 1) => typeof v === 'number' ? v.toLocaleString('pt-BR', { maximumFractionDigits: d }) : String(v ?? '—');
const bi = v => v >= 1000 ? `US$ ${nf(v / 1000, 2)} tri` : `US$ ${nf(v, 1)} bi`;
const pct = d => v => `${nf(v, d)}%`;
const pib = v => `${nf(v, 1)}% do PIB`;
const nota100 = v => `${nf(v, 0)}/100`;
const mtep = v => `${nf(v, v < 10 ? 1 : 0)} Mtep`;
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MES_LONGO = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const dataBR = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') ? s.split('-').reverse().join('/') : String(s ?? '—');
const mesAno = s => /^\d{4}-\d{2}/.test(s || '') ? `${MES[Number(s.slice(5, 7)) - 1]}/${s.slice(0, 4)}` : String(s ?? '—');
// mesmo texto de período do perfil (app.js, bloco "Mais recente")
const periodoRec = r => !r || !r.periodo ? '—'
  : r.tipoPeriodo === 'decisão' ? `decisão de ${dataBR(r.periodo)}`
  : r.tipoPeriodo === 'trimestre' ? `${r.periodo.slice(-1)}º tri/${r.periodo.slice(0, 4)}`
  : r.tipoPeriodo === 'trimestre móvel' ? `trimestre até ${mesAno(r.periodo)}`
  : mesAno(r.periodo);
const valorRec = r => {
  const un = r.unidade || '', d = 2;
  const junta = v => un.startsWith('%') ? `${nf(v, d)}${un}` : `${nf(v, d)} ${un}`.trim();
  return r.min != null ? `${nf(r.min, d)} a ${junta(r.valor)}` : junta(r.valor);
};

/* ------------------------------------------------------ indicadores por país
   Cada "valor" é uma unidade comparável: o número de um país num indicador, com o ano
   (ou um ponto de uma série histórica). Ordem da tabela = ordem desta lista. */
const ESCALARES = [
  ['gdp', 'PIB nominal', bi],
  ['gdppc', 'PIB per capita', v => `US$ ${nf(v, 0)}`],
  ['pop', 'População', v => `${nf(v, 1)} milhões`],
  ['mcap', 'Valor da bolsa', bi],
  ['exp', 'Exportações de bens', bi],
  ['imp', 'Importações de bens', bi],
  ['infl', 'Inflação (ano fechado)', pct(1)],
  ['juros', 'Taxa básica de juros (fim do ano)', v => `${nf(v, 2)}% ao ano`],
  ['divida', 'Dívida pública (ano fechado)', pib],
  ['desemp', 'Desemprego (ano fechado)', pct(1)],
  ['mil', 'Gasto militar', bi],
  ['milPct', 'Gasto militar (% do PIB)', v => `${nf(v, 2)}% do PIB`],
  ['risco', 'Risco de tensão política', nota100],
  ['wgi', 'Estabilidade política (estimativa do Banco Mundial)', v => nf(v, 2)],
  ['corr', 'Controle da corrupção', nota100],
  ['lei', 'Estado de direito', nota100],
  ['efic', 'Eficácia do governo', nota100],
  ['regime', 'Regime político', v => String(v)],
  ['dem', 'Índice de democracia eleitoral', v => nf(v, 3)],
  ['pol', 'Espectro político (partido no poder)', v => nf(v, 2)],
];
const ESC = Object.fromEntries(ESCALARES.map(([k, nome, fmt]) => [k, { nome, fmt }]));
const SERIE_NOME = { gdp: 'PIB nominal', gdppc: 'PIB per capita', infl: 'Inflação', divida: 'Dívida pública', desemp: 'Desemprego', milPct: 'Gasto militar (% do PIB)' };
const REC_NOME = { juros: 'Juros básicos', infl: 'Inflação em 12 meses', desemp: 'Desemprego', pib: 'PIB (variação)', divida: 'Dívida pública' };
const EN_NOME = { oil: 'Petróleo: produção e consumo', gas: 'Gás natural: produção e consumo', coal: 'Carvão: produção e consumo' };
const IDENT = ['id', 'a2', 'a3', 'nome', 'lat', 'lng', 'regiao'];

const GRUPOS = [
  ...ESCALARES.map(([, nome]) => nome),
  'Alinhamento EUA ↔ China (votos na ONU)', 'Religião predominante', 'Chefe de governo e partido', 'Conflitos no país (mortes no período)',
  'Setores exportados', 'Parceiros nas exportações', 'Parceiros nas importações', 'Combustíveis no comércio',
  ...Object.values(EN_NOME), 'Autossuficiência em petróleo e gás', 'Eletricidade por fonte', 'Energia consumida por pessoa', 'Energia (outros dados)',
  'Empresas (curadoria manual)',
  ...Object.values(REC_NOME).map(n => `Mais recente: ${n}`),
  ...Object.values(SERIE_NOME).map(n => `Série histórica: ${n}`),
  'Identificação do país (nome, região, posição)', 'Outros dados por país',
  'Rotas de comércio (maiores fluxos)', 'Rotas de comércio: o que passa em cada rota', 'Conflitos (lista, com série, partes e manchas)', 'Zonas de conflito', 'Referências e lista de fontes', 'Curadoria manual e categorias',
];
const ordemGrupo = g => { const i = GRUPOS.indexOf(g); return i < 0 ? GRUPOS.length : i; };

function nomesPaises(...As) {
  const m = new Map();
  for (const A of As) for (const p of A.paises || []) m.set(p.a2, p.nome);
  m.set('UE', 'União Europeia');
  return m;
}
const NOME = nomesPaises(ANTES, DEPOIS);
const nomeDe = a2 => NOME.get(a2) || a2;
const lista = (arr, f, n = 4) => (arr || []).slice(0, n).map(f).join(', ') + ((arr || []).length > n ? '…' : '');

/* unidades de um país: Map chave -> { grupo, v (texto canônico), mostra } */
function unidadesPais(p) {
  const u = new Map(), ano = p.ano || {}, usados = new Set(['ano']);
  const add = (chave, grupo, valor, mostra) => u.set(chave, { grupo, v: canon(valor), mostra });
  const comAno = (txt, a) => a != null ? `${txt} (${a})` : txt;
  for (const [k, nome, fmt] of ESCALARES) {
    usados.add(k);
    if (p[k] == null) continue;
    if (k === 'gdp') { usados.add('fmi').add('gdpFmi'); add(k, nome, [p.gdp, ano.gdp, p.fmi, p.gdpFmi], comAno(fmt(p.gdp), ano.gdp) + (p.gdpFmi ? ', FMI' : '')); continue; }
    if (k === 'juros') { usados.add('jurosF'); add(k, nome, [p.juros, ano.juros, p.jurosF], comAno(fmt(p.juros), [ano.juros, p.jurosF].filter(Boolean).join(', ') || null)); continue; }
    add(k, nome, [p[k], ano[k]], comAno(fmt(p[k]), ano[k]));
  }
  usados.add('alin').add('voto');
  if (p.alin != null || p.voto) add('alin', 'Alinhamento EUA ↔ China (votos na ONU)', [p.alin, p.voto, ano.alin],
    comAno(p.voto ? `com os EUA ${nf(p.voto.eua, 0)}%, com a China ${nf(p.voto.china, 0)}%` : nf(p.alin, 2), ano.alin));
  usados.add('rel').add('relPct').add('relDet');
  if (p.rel != null) add('rel', 'Religião predominante', [p.rel, p.relPct, p.relDet, ano.rel], comAno(p.relPct != null ? `${p.rel} (${nf(p.relPct, 1)}%)` : p.rel, ano.rel));
  usados.add('gov');
  if (p.gov) add('gov', 'Chefe de governo e partido', p.gov, `${p.gov.chefe || '—'}${p.gov.partido ? ` (${p.gov.partido})` : ''}`);
  usados.add('conf');
  if (p.conf) add('conf', 'Conflitos no país (mortes no período)', p.conf, `${nf(p.conf.mortes, 0)} mortes em ${nf(p.conf.eventos, 0)} eventos`);
  usados.add('prod');
  if (p.prod) add('prod', 'Setores exportados', [p.prod, ano.parc], comAno(lista(p.prod, x => `${x.nome} ${nf(x.pct, 0)}%`, 3), ano.parc));
  for (const [k, nome] of [['parcExp', 'Parceiros nas exportações'], ['parcImp', 'Parceiros nas importações']]) {
    usados.add(k);
    if (p[k]) add(k, nome, [p[k], ano.parc], comAno(lista(p[k], x => `${nomeDe(x.a2)} ${bi(x.v)}`, 3), ano.parc));
  }
  usados.add('comb');
  if (p.comb) add('comb', 'Combustíveis no comércio', [p.comb, ano.comb], comAno(`saldo ${bi(p.comb.saldo)} (exporta ${bi(p.comb.x)}, importa ${bi(p.comb.m)})`, ano.comb));
  usados.add('en');
  if (p.en) for (const [k, v] of Object.entries(p.en)) {
    if (EN_NOME[k]) add(`en.${k}`, EN_NOME[k], v, v ? `produção ${v.p != null ? comAno(mtep(v.p), v.pAno) : '—'}, consumo ${v.c != null ? comAno(mtep(v.c), v.cAno) : '—'}` : '—');
    else if (k === 'og' || k === 'ogVelho') { if (k === 'og') add('en.og', 'Autossuficiência em petróleo e gás', [p.en.og, p.en.ogVelho], `produz ${nf(p.en.og, 2)} vez(es) o que consome`); }
    else if (k === 'elec') add('en.elec', 'Eletricidade por fonte', v, comAno(`${nf(v.twh, 0)} TWh, ${nf(v.limpa, 0)}% de baixo carbono`, v.ano));
    else if (k === 'pc' || k === 'pcAno') { if (k === 'pc') add('en.pc', 'Energia consumida por pessoa', [p.en.pc, p.en.pcAno], comAno(`${nf(p.en.pc, 0)} kWh por ano`, p.en.pcAno)); }
    else add(`en.${k}`, 'Energia (outros dados)', v, 'revisto');
  }
  usados.add('emp');
  if (p.emp) add('emp', 'Empresas (curadoria manual)', p.emp, lista(p.emp, x => String(x), 5));
  usados.add('rec');
  if (p.rec) for (const [k, r] of Object.entries(p.rec)) {
    const { lidoEm, ...semData } = r || {};   // data de leitura não é dado
    add(`rec.${k}`, `Mais recente: ${REC_NOME[k] || k}`, semData, `${valorRec(r)} (${periodoRec(r)})`);
  }
  usados.add('serie');
  if (p.serie) for (const [k, s] of Object.entries(p.serie)) {
    const nome = `Série histórica: ${SERIE_NOME[k] || k}`, fmt = (ESC[k] || {}).fmt || (v => nf(v, 2));
    (s.v || []).forEach((v, i) => { if (v != null) add(`serie.${k}.${s.ini + i}`, nome, v, fmt(v)); });
    if (s.fmi) add(`serie.${k}.fonte`, nome, true, 'PIB do FMI');
  }
  for (const k of IDENT) usados.add(k);
  add('ident', 'Identificação do país (nome, região, posição)', IDENT.map(k => p[k]), `${p.nome}, ${p.regiao}`);
  for (const k of Object.keys(p)) if (!usados.has(k)) add(`outro.${k}`, 'Outros dados por país', p[k], 'revisto');
  return u;
}

/* unidades que não são de um país: rotas de comércio, conflitos, referências, curadoria */
function unidadesGerais(A) {
  const u = new Map();
  const add = (chave, grupo, valor, mostra = 'revisto') => u.set(chave, { grupo, v: canon(valor), mostra });
  for (const f of A.fluxos || []) add(`fluxo.${f.de}>${f.para}`, 'Rotas de comércio (maiores fluxos)', f, `${nomeDe(f.de)} → ${nomeDe(f.para)}: ${bi(f.v)} (${f.ano})`);
  // conflitos da lista (A-41, com id) e zonas por país (com a2); as tensões da curadoria não têm contagem
  for (const c of A.conflitos || []) add(`conflito.${c.id || c.a2}|${c.nome}`, c.id ? 'Conflitos (lista, com série, partes e manchas)' : 'Zonas de conflito', c,
    c.mortes != null ? `${c.nome}: ${nf(c.mortes, 0)} mortes em 12 meses` : `${c.nome}: tensão sem contagem`);
  const m = semDatas({ meta: A.meta || {} }).meta;
  for (const [k, v] of Object.entries(m)) {
    if (k === 'fontes') for (const f of v || []) add(`fonte.${f.o}`, 'Referências e lista de fontes', f);
    else add(`meta.${k}`, 'Referências e lista de fontes', v);
  }
  // o que passa em cada rota (A-40): uma unidade por declaração usada por uma seta
  const P = A.produtos || {};
  for (const [k, r] of Object.entries(P.d || {})) {
    const rota = `${nomeDe(k.slice(0, 2))} → ${nomeDe(k.slice(2, 4))} (declarado pelo ${k[4] === 'x' ? 'exportador' : 'importador'})`;
    add(`produtos.${k}`, 'Rotas de comércio: o que passa em cada rota', r, Array.isArray(r) ? `${rota}: ${(P.grupos || [])[r[0]] || r[0]} ${bi(r[1])}` : `${rota}: sem divisão por produto (${r})`);
  }
  for (const [k, v] of Object.entries(P)) if (k !== 'd') add(`produtos.${k}`, 'Referências e lista de fontes', v);
  for (const k of Object.keys(A)) {
    if (['meta', 'paises', 'fluxos', 'conflitos', 'produtos'].includes(k)) continue;
    const v = A[k];
    const itens = Array.isArray(v) ? v.map((x, i) => [x && (x.id || x.nome) || i, x])
      : v && typeof v === 'object' ? Object.entries(v).flatMap(([kk, x]) => Array.isArray(x) ? x.map((y, i) => [`${kk}.${y && (y.id || y.nome) || i}`, y]) : [[kk, x]])
      : [['', v]];
    for (const [id, x] of itens) add(`${k}.${id}`, 'Curadoria manual e categorias', x);
  }
  return u;
}

/* ------------------------------------------------------------------ diferença */
const porPais = A => new Map((A.paises || []).map(p => [p.a2, unidadesPais(p)]));
const uA = porPais(ANTES), uD = porPais(DEPOIS);
const gA = unidadesGerais(ANTES), gD = unidadesGerais(DEPOIS);
const mudancas = [];   // { a2|null, chave, grupo, tipo: 'mudou'|'novo'|'saiu', antes, depois }
function comparar(a2, ma = new Map(), md = new Map()) {
  for (const [chave, d] of md) {
    const a = ma.get(chave);
    if (!a) mudancas.push({ a2, chave, grupo: d.grupo, tipo: 'novo', depois: d.mostra });
    else if (a.v !== d.v) mudancas.push({ a2, chave, grupo: d.grupo, tipo: 'mudou', antes: a.mostra, depois: d.mostra });
  }
  for (const [chave, a] of ma) if (!md.has(chave)) mudancas.push({ a2, chave, grupo: a.grupo, tipo: 'saiu', antes: a.mostra });
}
for (const a2 of new Set([...uA.keys(), ...uD.keys()])) comparar(a2, uA.get(a2), uD.get(a2));
comparar(null, gA, gD);

/* --------------------------------------------------------------------- texto */
const out = [];
const L = (...x) => out.push(...x);
const geradoEm = DEPOIS.meta?.geradoEm;
const total = mudancas.length;
const grupos = new Map();
for (const m of mudancas) {
  const g = grupos.get(m.grupo) || { mudou: 0, novo: 0, saiu: 0, paises: new Set() };
  g[m.tipo]++; if (m.a2) g.paises.add(m.a2);
  grupos.set(m.grupo, g);
}
const nGrupos = grupos.size;
const weoA = ANTES.meta?.weo, weoD = DEPOIS.meta?.weo;
const weoMudou = !!weoD && weoA?.publicado !== weoD.publicado;

let fraseQue = MUDOU && !total ? `na coleta de ${dataBR(geradoEm)} só mudaram detalhes de texto ou de referência, nenhum número contado por indicador.`
  : MUDOU ? `os números do Atlas passam a ser os da coleta de ${dataBR(geradoEm)}: ${nf(total, 0)} valores novos ou revistos em ${nGrupos} indicadores${weoMudou ? `, já com a edição de ${weoD.edicao} do panorama econômico do FMI (WEO)` : ''}.`
  : `nenhum número mudou na coleta de ${dataBR(geradoEm)}; só as datas de leitura.`;
L(`**O que muda:** ${fraseQue[0].toUpperCase()}${fraseQue.slice(1)}`, '');
L('Pedido aberto pela atualização automática mensal dos dados. Nada entra no site sem a aprovação do dono, que é o merge deste pedido. ' +
  'Mudança só na data de geração ou nas datas de leitura não conta como mudança e não aparece abaixo.', '');

L('## O que mudou por indicador', '');
if (!total) L('Nenhum valor mudou.', '');
else {
  L('Cada linha conta valores: um país num indicador (com o ano) ou um ano de uma série histórica. "Novos" são valores que não existiam antes; "saíram", os que deixaram de existir.', '');
  L('| Indicador | Revistos | Novos | Saíram | Países |', '|---|---:|---:|---:|---:|');
  for (const [g, c] of [...grupos].sort((a, b) => ordemGrupo(a[0]) - ordemGrupo(b[0]) || a[0].localeCompare(b[0], 'pt-BR'))) {
    L(`| ${g} | ${c.mudou} | ${c.novo} | ${c.saiu} | ${c.paises.size || '—'} |`);
  }
  const soma = t => mudancas.filter(m => m.tipo === t).length;
  L(`| **Total** | **${soma('mudou')}** | **${soma('novo')}** | **${soma('saiu')}** | **${new Set(mudancas.map(m => m.a2).filter(Boolean)).size}** |`, '');
}

/* Brasil, EUA, China e Alemanha: cada valor, antes → depois */
L('## Brasil, EUA, China e Alemanha', '');
const linhaMud = m => m.tipo === 'mudou' ? `${m.antes} → ${m.depois}` : m.tipo === 'novo' ? `novo, ${m.depois}` : `saiu; era ${m.antes}`;
for (const a2 of ['BR', 'US', 'CN', 'DE']) {
  const ms = mudancas.filter(m => m.a2 === a2).sort((a, b) => ordemGrupo(a.grupo) - ordemGrupo(b.grupo) || a.chave.localeCompare(b.chave));
  L(`### ${nomeDe(a2)}`, '');
  if (!ms.length) { L('Nenhum valor mudou.', ''); continue; }
  const porGrupo = new Map();
  for (const m of ms) (porGrupo.get(m.grupo) || porGrupo.set(m.grupo, []).get(m.grupo)).push(m);
  for (const [g, l] of porGrupo) {
    if (g.startsWith('Série histórica')) {
      // série: um item por grupo, ano a ano (até 8 anos; o resto só contado)
      const ano = m => m.chave.split('.').pop();
      const anos = l.map(ano).filter(a => a !== 'fonte');
      // série que apareceu ou sumiu inteira: só o intervalo, sem listar ano a ano
      const inteira = anos.length > 3 && ['novo', 'saiu'].find(t => l.every(m => m.tipo === t));
      if (inteira) { L(`- **${g}:** ${inteira === 'novo' ? 'série nova' : 'série retirada'}, ${anos.length} anos (${anos[0]} a ${anos.at(-1)})`); continue; }
      const partes = l.map(m => `${ano(m)}${m.tipo === 'mudou' ? `: ${m.antes} → ${m.depois}` : m.tipo === 'novo' ? ` (novo): ${m.depois}` : ` (saiu): era ${m.antes}`}`);
      L(`- **${g}:** ${partes.slice(0, 8).join('; ')}${partes.length > 8 ? `; e mais ${partes.length - 8} ${partes.length - 8 === 1 ? 'ano' : 'anos'}` : ''}`);
    } else for (const m of l) L(`- **${g}:** ${m.antes === m.depois && m.tipo === 'mudou' ? `${m.depois} (detalhes revistos)` : linhaMud(m)}`);
  }
  L('');
}

/* Mais recente: períodos novos, agrupados por indicador e período */
L('## Mais recente: períodos novos', '');
{
  const trocas = new Map();   // "indicador|antes|depois" -> países
  let revistos = 0, iguais = 0;
  const recDe = (A, a2) => (A.paises || []).find(p => p.a2 === a2)?.rec || {};
  const todos = new Set([...(ANTES.paises || []), ...(DEPOIS.paises || [])].filter(p => p.rec).map(p => p.a2));
  for (const a2 of todos) {
    const ra = recDe(ANTES, a2), rd = recDe(DEPOIS, a2);
    for (const k of new Set([...Object.keys(ra), ...Object.keys(rd)])) {
      const a = ra[k], d = rd[k];
      const pa = a ? periodoRec(a) : null, pd = d ? periodoRec(d) : null;
      if (pa === pd) { if (a && d && canon({ ...a, lidoEm: 0 }) !== canon({ ...d, lidoEm: 0 })) revistos++; else iguais++; continue; }
      const chave = `${k}|${pa ?? ''}|${pd ?? ''}`;
      const t = trocas.get(chave) || trocas.set(chave, { k, pa, pd, bruto: (d || a).periodo, a2s: [] }).get(chave);
      t.a2s.push(a2);
    }
  }
  if (!trocas.size) L('Nenhum período novo.');
  // na ordem do perfil (juros, inflação, desemprego, PIB, dívida) e, em cada indicador, do período mais antigo ao mais novo
  const ORDEM_REC = Object.keys(REC_NOME), ordemK = k => { const i = ORDEM_REC.indexOf(k); return i < 0 ? ORDEM_REC.length : i; };
  for (const { k, pa, pd, a2s } of [...trocas.values()].sort((a, b) => ordemK(a.k) - ordemK(b.k) || String(a.bruto).localeCompare(String(b.bruto)))) {
    const ind = REC_NOME[k] || k;
    const nomes = a2s.map(nomeDe).sort((x, y) => x.localeCompare(y, 'pt-BR'));
    const passo = !pa ? `passou a ter dado (${pd})` : !pd ? `ficou sem dado (era ${pa})` : `${pa} → ${pd}`;
    L(`- **${ind}**, ${passo}: ${nomes.join(', ')} (${nomes.length})`);
  }
  L('', `Sem período novo: ${iguais} valor(es) iguais e ${revistos} revisto(s) no mesmo período.`, '');
}

/* Edição do WEO */
L('## Edição do WEO (FMI)', '');
if (!weoD) L('Os dados novos não informam a edição do WEO.', '');
else if (weoMudou) L(`Mudou: de ${weoA ? `${weoA.edicao} (publicada em ${dataBR(weoA.publicado)})` : 'nenhuma'} para **${weoD.edicao}** (publicada em ${dataBR(weoD.publicado)}). Inflação, dívida e desemprego do ano fechado e as séries históricas desses indicadores vêm da edição nova.`, '');
else L(`Sem mudança: continua a edição de ${weoD.edicao} (publicada em ${dataBR(weoD.publicado)}).`, '');

/* Fontes que falharam (registro gravado pelo build-data.mjs) */
L('## Fontes que falharam nesta coleta', '');
let coleta = null;
try { coleta = JSON.parse(await fs.readFile(ARQ_COLETA, 'utf8')); } catch { /* sem registro */ }
const FONTE_CACHE = [
  [/^world-atlas/, 'Contorno dos países (world-atlas)'],
  [/^world-countries/, 'Lista de países (world-countries)'],
  [/^wb-serie-/, 'Banco Mundial: séries históricas'],
  [/^wb-GOV_WGI/, 'Banco Mundial: indicadores de governança (WGI)'],
  [/^wb-/, 'Banco Mundial: indicadores do ano (WDI)'],
  [/^weo-/, 'FMI, WEO via DBnomics (PIB e população onde o Banco Mundial não tem)'],
  [/^imf-weo-macro/, 'FMI, WEO (inflação, dívida e desemprego)'],
  [/^imf-mfs/, 'FMI, estatísticas monetárias (juros onde o BIS não cobre)'],
  [/^bis-/, 'BIS (taxas básicas de juros)'],
  [/^unga-/, 'Votos na Assembleia Geral da ONU'],
  [/^owid-religion/, 'Religião (Pew, via Our World in Data)'],
  [/^owid-vdem/, 'Regime e democracia (V-Dem, via Our World in Data)'],
  [/^owid-energia/, 'Energia (Energy Institute e Ember, via Our World in Data)'],
  [/^wikidata-/, 'Chefes de governo (Wikidata)'],
  [/^partyfacts/, 'Party Facts (ligação entre bases de partidos)'],
  [/^gps-/, 'Global Party Survey 2019'],
  [/^parlgov/, 'ParlGov'],
  [/^ucdp-/, 'Conflitos (UCDP)'],
  [/^wits\//, 'Comércio entre países (UN Comtrade, via WITS)'],
];
const nomeFonte = arq => (FONTE_CACHE.find(([re]) => re.test(arq)) || [null, `Outra fonte (registro ${arq})`])[1];
if (!coleta) L('O registro da coleta não foi encontrado: não dá para dizer se alguma fonte falhou.', '');
else {
  if (coleta.em && coleta.em !== geradoEm) L(`Atenção: o registro é da coleta de ${dataBR(coleta.em)}, e os dados novos são de ${dataBR(geradoEm)}.`, '');
  if (!coleta.refresh) L('Esta coleta não baixou as fontes de novo: usou o que já estava guardado.', '');
  const quedas = coleta.quedas || [];
  if (!quedas.length) L('- Nenhuma fonte ficou com o dado anterior: todas responderam.');
  else {
    const porFonte = new Map();
    for (const q of quedas) { const n = nomeFonte(q.arquivo); const o = porFonte.get(n) || { n: 0, erro: q.erro }; o.n++; porFonte.set(n, o); }
    L('Ficaram com o dado da coleta anterior (a fonte não respondeu):', '');
    for (const [n, o] of porFonte) L(`- ${n}${o.n > 1 ? ` (${o.n} consultas)` : ''}: ${o.erro}`);
  }
  const rec = coleta.recentes || [];
  L('');
  if (!rec.length) L('- "Mais recente": todos os indicadores tiveram número.');
  else {
    L('"Mais recente" sem número nesta coleta (a fonte falhou sem resposta anterior guardada, ou o dado não passou nas regras):', '');
    for (const f of rec) {
      const m = /^([A-Z]{2})\.(\w+) \((.+?)\): (.*)$/.exec(f);
      L(m ? `- ${nomeDe(m[1])}, ${REC_NOME[m[2]] || m[2]} (${m[3]}): ${m[4]}` : `- ${f}`);
    }
  }
  const recAnt = coleta.recentesAnteriores || [];
  if (recAnt.length) {
    L('', '"Mais recente" que ficou com a resposta anterior (a fonte não respondeu; o perfil mostra o período daquela leitura):', '');
    for (const q of recAnt) L(`- ${q.url} (lida em ${dataBR(q.lidoEm || '')}): ${q.erro}`);
  }
  L('');
}

L('## Verificação', '');
L('A própria tarefa conferiu a sintaxe dos scripts e rodou o verificador dos dados antes de abrir este pedido, e os dois passaram. ' +
  'Pedido aberto pela tarefa automática não dispara a verificação de sempre do GitHub, por isso ela não aparece aqui.' +
  (EXECUCAO ? ` Registro completo da execução: ${EXECUCAO}` : ''), '');

L('## Como conferir', '');
L('1. Escolher por amostragem três ou quatro números das listas acima (de preferência os que mais mudaram) e conferir na fonte, pelo link da lista "Fontes" do Atlas.',
  '2. Abrir o Atlas desta versão no navegador, em tela larga e no celular, e olhar o perfil do Brasil, dos EUA, da China e da Alemanha.',
  '3. Se uma fonte aparece acima como falha, conferir se o número antigo que ficou no lugar ainda faz sentido.',
  '4. Estando certo, o dono aprova com o merge. Errado, o pedido é fechado sem merge e o problema vai para o backlog.', '');

L('## Não testado', '');
L('- A tarefa automática não abre o Atlas no navegador: a tela não foi conferida.',
  '- Os números não foram comparados com as fontes; isso fica para a revisão por amostragem.', '');

L('## Quem fez', '');
L('- Implementação: atualização automática (tarefa do GitHub)', '- Revisão: pendente (orquestradora)', '');

// o GitHub recusa corpo de pull request acima de 65.536 caracteres: corta o meio e avisa, mantendo o fim (seções da Central)
// texto vindo das fontes (nomes do Wikidata, por exemplo) não pode mencionar ninguém no GitHub: "@" ganha um espaço invisível
let texto = out.join('\n').replace(/@(?=\w)/g, '@​');
const MAX = 60000;
if (texto.length > MAX) {
  const fim = texto.slice(texto.indexOf('\n## Verificação'));
  let corte = texto.slice(0, MAX - fim.length - 200);
  corte = corte.slice(0, corte.lastIndexOf('\n'));   // não parte uma linha (de tabela, por exemplo) no meio
  texto = corte + '\n\n(… resumo cortado aqui por tamanho: os valores que faltam estão no próprio data.js do pedido)\n' + fim;
}
process.stdout.write(texto);
