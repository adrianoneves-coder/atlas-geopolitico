#!/usr/bin/env node
/* ============================================================================
   Atlas Geopolítico — verificador dos dados
   ----------------------------------------------------------------------------
   Uso:   node atlas/tools/check-data.mjs            (confere atlas/js/data.js)
          node atlas/tools/check-data.mjs <arquivo>  (confere outro arquivo)
   Lê atlas/js/data.js (gerado por build-data.mjs) e confere se os dados estão
   sãos: identificadores únicos, valores dentro dos intervalos, referências
   entre países e cobertura por campo.
   Termina com código 1 se houver algum ERRO. AVISO não derruba a checagem.
   Sem dependências: só Node 18+.
   ========================================================================== */
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { RECENTES_ORDEM, problemasRecente } from './recentes.mjs';
import { RECORTES, problemasConflito, problemasFicha, mapaContornos, deslocarMes, FONTE_CONTEXTO } from './conflitos.mjs';
import { conferirMissoes } from './check-missoes.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = process.argv[2] ? path.resolve(process.argv[2]) : path.join(ROOT, 'js', 'data.js');   // outro arquivo, para testar o verificador
const COBERTURA = path.join(ROOT, 'data', 'cache', 'cobertura.json');
const QUEDA_MAX = 0.10;   // um campo pode perder até 10% dos países em relação à última coleta

const erros = [], avisos = [];
const erro = m => erros.push(m);
const aviso = m => avisos.push(m);

/* ------------------------------------------------------------------ carga */
let D;
try {
  const sandbox = { window: {} };
  vm.runInNewContext(await fs.readFile(DATA, 'utf8'), sandbox, { filename: DATA });
  D = sandbox.window.ATLAS;
} catch (e) {
  console.error(`ERRO  não consegui ler ${path.relative(process.cwd(), DATA)}: ${e.message}`);
  process.exit(1);
}
if (!D || typeof D !== 'object') { console.error('ERRO  data.js não define window.ATLAS'); process.exit(1); }

for (const k of ['paises', 'fluxos', 'conflitos', 'gargalos', 'categoriasRel', 'categoriasRegime']) {
  if (!Array.isArray(D[k])) erro(`ATLAS.${k} deveria ser uma lista`);
}
if (erros.length) finish();

/* -------------------------------------------------------------- utilitários */
const num = v => typeof v === 'number' && Number.isFinite(v);
const ANO_MAX = new Date().getFullYear() + 1;
const ANO_CORRENTE = new Date().getFullYear();
// Faixas plausíveis dos indicadores macro (% ao ano, % do PIB, % da força de trabalho). Fora delas é erro de coleta
// ou caso extremo que merece conferência antes de publicar (ex.: hiperinflação acima de 2.000% ao ano).
const MACRO_FAIXA = { infl: [-30, 2000], juros: [-5, 150], divida: [0, 400], desemp: [0, 50] };
const JUROS_FONTES = ['BIS', 'BCE', 'FMI'];
// Cobertura mínima (países com o dado). Abaixo disso a coleta provavelmente falhou (a fonte mudou de formato, a marca
// de ano realizado sumiu etc.). Na coleta de 03/12/2026: inflação 164, dívida 161, desemprego 97, juros 95.
const COB_MIN = { infl: 140, divida: 140, desemp: 80, juros: 80 };

// Confere um número opcional: se existir, tem de ser finito e estar em [min, max].
function faixa(onde, nome, v, min, max) {
  if (v == null) return;
  if (!num(v)) return erro(`${onde}: ${nome} não é um número (${JSON.stringify(v)})`);
  if (v < min || v > max) erro(`${onde}: ${nome} = ${v}, fora de ${min} a ${max}`);
}
const naoNeg = (onde, nome, v) => faixa(onde, nome, v, 0, Infinity);
const pct = (onde, nome, v) => faixa(onde, nome, v, 0, 100);
const ano = (onde, nome, v) => faixa(onde, nome, v, 1990, ANO_MAX);
const coord = (onde, o) => {
  if (!num(o.lat) || !num(o.lng)) return erro(`${onde}: sem lat/lng`);
  faixa(onde, 'lat', o.lat, -90, 90);
  faixa(onde, 'lng', o.lng, -180, 180);
};

function fonteGovernoValida(f) {
  if (!f || typeof f.nome !== 'string' || !f.nome.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(f.lidaEm || '')) return false;
  const dia = new Date(f.lidaEm + 'T00:00:00Z');
  if (Number.isNaN(dia.getTime()) || dia.toISOString().slice(0, 10) !== f.lidaEm) return false;
  try {
    const url = new URL(f.url);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password;
  } catch { return false; }
}

/* ------------------------------------------------------------------ países */
const vistos = { id: new Map(), a2: new Map(), a3: new Map() };
for (const p of D.paises) {
  const onde = p.nome || p.a2 || p.id || '(país sem nome)';
  if (!p.nome) erro(`${onde}: sem nome`);
  for (const k of ['id', 'a2', 'a3']) {
    if (!p[k]) { erro(`${onde}: sem ${k}`); continue; }
    if (vistos[k].has(p[k])) erro(`${onde}: ${k} "${p[k]}" repetido (também em ${vistos[k].get(p[k])})`);
    else vistos[k].set(p[k], onde);
  }
  coord(onde, p);

  for (const k of ['pop', 'gdp', 'gdppc', 'mcap', 'exp', 'imp', 'mil']) naoNeg(onde, k, p[k]);
  pct(onde, 'milPct', p.milPct);
  faixa(onde, 'pol', p.pol, -1, 1);
  faixa(onde, 'alin', p.alin, -1, 1);
  pct(onde, 'risco', p.risco);
  pct(onde, 'relPct', p.relPct);
  if (p.rel != null && !D.categoriasRel.includes(p.rel)) erro(`${onde}: religião "${p.rel}" não está em categoriasRel`);
  if (p.regime != null && !(D.categoriasRegime || []).includes(p.regime)) erro(`${onde}: regime "${p.regime}" não está em categoriasRegime`);
  faixa(onde, 'dem', p.dem, 0, 1);
  for (const k of ['corr', 'lei', 'efic']) {
    pct(onde, k, p[k]);
    if (p[k] != null && !Number.isInteger(p[k])) erro(`${onde}: "${k}" deveria ser um inteiro de 0 a 100 (${p[k]})`);
  }
  for (const k of ['regime', 'dem', 'corr', 'lei', 'efic']) if (p[k] != null && !(p.ano && p.ano[k])) erro(`${onde}: "${k}" sem o ano do dado`);
  // macro: faixa plausível; ano obrigatório e nunca o ano corrente (inflação, dívida e desemprego só com dado realizado)
  for (const [k, [min, max]] of Object.entries(MACRO_FAIXA)) {
    faixa(onde, k, p[k], min, max);
    if (p[k] == null) continue;
    if (!(p.ano && p.ano[k])) erro(`${onde}: "${k}" sem o ano do dado`);
    else if (p.ano[k] >= ANO_CORRENTE) erro(`${onde}: "${k}" do ano ${p.ano[k]}, que ainda não terminou (projeção?)`);
  }
  if (p.juros != null && !JUROS_FONTES.includes(p.jurosF)) erro(`${onde}: juros sem fonte conhecida (jurosF = ${JSON.stringify(p.jurosF)})`);
  if (p.jurosF != null && p.juros == null) erro(`${onde}: fonte de juros sem o valor`);

  if (p.voto) { pct(onde, 'voto.eua', p.voto.eua); pct(onde, 'voto.china', p.voto.china); }
  if (p.gov) {
    const g = p.gov;
    faixa(onde, 'gov.eco', g.eco, -1, 1); faixa(onde, 'gov.soc', g.soc, -1, 1); naoNeg(onde, 'gov.n', g.n);
    const manual = ['fonte', 'fontePartido', 'semPartido', 'poderDeFato'].some(k => Object.hasOwn(g, k));
    if (manual && (typeof g.chefe !== 'string' || !g.chefe.trim() || typeof g.cargo !== 'string' || !g.cargo.trim() || !fonteGovernoValida(g.fonte))) erro(`${onde}: governo conferido sem chefe, cargo ou fonte válida (com endereço e data)`);
    if (Object.hasOwn(g, 'fontePartido') && (!fonteGovernoValida(g.fontePartido) || !(g.partido || g.semPartido))) erro(`${onde}: fonte de filiação inválida ou sem filiação associada`);
    if (Object.hasOwn(g, 'semPartido') && (g.semPartido !== true || g.partido != null || p.pol != null)) erro(`${onde}: governante sem partido com filiação ou espectro político`);
    if (Object.hasOwn(g, 'poderDeFato') && (typeof g.poderDeFato?.descricao !== 'string' || !g.poderDeFato.descricao.trim() || !fonteGovernoValida(g.poderDeFato.fonte))) erro(`${onde}: poder de fato sem descrição ou fonte válida`);
  }
  if (p.conf) { naoNeg(onde, 'conf.mortes', p.conf.mortes); naoNeg(onde, 'conf.eventos', p.conf.eventos); }
  if (p.ano && typeof p.ano === 'object') for (const [k, v] of Object.entries(p.ano)) ano(onde, `ano.${k}`, v);

  for (const x of p.prod || []) {
    if (!x.nome) erro(`${onde}: produto exportado sem nome`);
    pct(onde, `prod "${x.nome}" pct`, x.pct);
    naoNeg(onde, `prod "${x.nome}" v`, x.v);
  }

  if (p.comb) {
    naoNeg(onde, 'comb.x', p.comb.x); naoNeg(onde, 'comb.m', p.comb.m);
    pct(onde, 'comb.xPct', p.comb.xPct); pct(onde, 'comb.mPct', p.comb.mPct);
    faixa(onde, 'comb.saldo', p.comb.saldo, -Infinity, Infinity);
  }
  if (p.en) {
    naoNeg(onde, 'en.pc', p.en.pc); ano(onde, 'en.pcAno', p.en.pcAno); naoNeg(onde, 'en.og', p.en.og);
    for (const f of ['oil', 'gas', 'coal']) {
      const e = p.en[f]; if (!e) continue;
      naoNeg(onde, `en.${f}.p`, e.p); naoNeg(onde, `en.${f}.c`, e.c);
      ano(onde, `en.${f}.pAno`, e.pAno); ano(onde, `en.${f}.cAno`, e.cAno);
      pct(onde, `en.${f}.mundo`, e.mundo);
    }
    const el = p.en.elec;
    if (el) {
      naoNeg(onde, 'en.elec.twh', el.twh); pct(onde, 'en.elec.limpa', el.limpa); ano(onde, 'en.elec.ano', el.ano);
      let soma = 0;
      for (const m of el.mix || []) { pct(onde, `matriz elétrica "${m.nome}"`, m.pct); if (num(m.pct)) soma += m.pct; }
      if (el.mix && el.mix.length && soma > 101) erro(`${onde}: matriz elétrica soma ${soma.toFixed(1)}%`);
    }
  }
}

/* ------------------------------------------------ séries históricas (perfil) */
/* p.serie[k] = { ini, v }: v[i] é o valor do ano ini + i (null = ano sem dado, nunca zero inventado).
   Anos de 2000 até o último ano fechado; o último ponto é o mesmo ano e o mesmo número do valor atual do país. */
const SERIE_INI = 2000, ANO_FECHADO = ANO_CORRENTE - 1;
// PIB e PIB per capita: faixa aberta em zero (PIB zero seria lacuna disfarçada)
const SERIE_FAIXA = { gdp: [1e-6, Infinity], gdppc: [1e-6, Infinity], milPct: [0, 100], infl: MACRO_FAIXA.infl, divida: MACRO_FAIXA.divida, desemp: MACRO_FAIXA.desemp };   // juros não tem série
// Episódios históricos conhecidos fora das faixas de MACRO_FAIXA, como vêm no próprio WEO (coleta de 05/12/2026:
// Zimbábue 2008 = 231.150.889%, Venezuela 2018 = 65.374%, Libéria 2003 = 600% do PIB). Qualquer outro valor fora
// da faixa é erro: pode ser falha de coleta e merece conferência antes de entrar nesta lista.
const SERIE_EXTREMOS = new Set([
  'ZW:infl:2007', 'ZW:infl:2008',                     // hiperinflação do Zimbábue
  'VE:infl:2018', 'VE:infl:2019', 'VE:infl:2020',     // hiperinflação da Venezuela
  'LR:divida:2000', 'LR:divida:2001', 'LR:divida:2002', 'LR:divida:2003', 'LR:divida:2004', 'LR:divida:2005', 'LR:divida:2006',   // Libéria antes do perdão da dívida (HIPC)
]);
// Cobertura mínima das séries (países com gráfico). Na coleta de 05/12/2026: PIB 168, PIB per capita 165,
// gasto militar 149, inflação 164, dívida 161, desemprego 97.
const SERIE_COB_MIN = { gdp: 150, gdppc: 150, milPct: 130, infl: 140, divida: 140, desemp: 80 };
const serieCob = Object.fromEntries(Object.keys(SERIE_FAIXA).map(k => [k, 0]));
for (const p of D.paises) {
  if (p.serie == null) continue;
  const onde = p.nome || p.a2;
  if (typeof p.serie !== 'object' || Array.isArray(p.serie)) { erro(`${onde}: "serie" deveria ser um objeto`); continue; }
  for (const [k, s] of Object.entries(p.serie)) {
    const o = `${onde}: série "${k}"`;
    if (!SERIE_FAIXA[k]) { erro(`${o}: indicador desconhecido`); continue; }
    if (!s || !Number.isInteger(s.ini) || !Array.isArray(s.v) || !s.v.length) { erro(`${o}: formato inválido (esperado { ini, v: [...] })`); continue; }
    const fim = s.ini + s.v.length - 1;
    if (s.ini < SERIE_INI || fim > ANO_FECHADO) erro(`${o}: anos de ${s.ini} a ${fim}, fora de ${SERIE_INI} a ${ANO_FECHADO} (ano corrente ou projeção?)`);
    if (s.v[0] == null || s.v.at(-1) == null) erro(`${o}: começa ou termina sem dado (a série deveria ser aparada)`);
    const [min, max] = SERIE_FAIXA[k];
    let n = 0;
    s.v.forEach((v, i) => {
      if (v == null) return;
      n++;
      if (!num(v)) return erro(`${o}: valor de ${s.ini + i} não é um número (${JSON.stringify(v)})`);
      if ((v < min || v > max) && !SERIE_EXTREMOS.has(`${p.a2}:${k}:${s.ini + i}`)) erro(`${o}: ${s.ini + i} = ${v}, fora de ${min} a ${max}`);
    });
    if (n < 3) erro(`${o}: só ${n} ano(s) com dado`);
    // ponto final solto depois de lacuna: costuma ser cache da série mais velho que o valor do cartão
    if (s.v.length > 1 && s.v.at(-2) == null) aviso(`${o}: o último ano (${fim}) vem depois de um ano sem dado`);
    // último ponto = valor do cartão, no mesmo ano
    if (p[k] == null) erro(`${o}: há série, mas o perfil não mostra o valor atual`);
    else if (p.ano?.[k] !== fim || s.v.at(-1) !== p[k]) erro(`${o}: termina em ${fim} com ${s.v.at(-1)}, mas o perfil mostra ${p[k]} (${p.ano?.[k]})`);
    if (s.fmi != null && (s.fmi !== true || k !== 'gdp' || !p.fmi)) erro(`${o}: marca "fmi" fora do PIB vindo do FMI`);
    serieCob[k]++;
  }
}
for (const [k, n] of Object.entries(serieCob)) if (n < SERIE_COB_MIN[k]) erro(`cobertura da série "${k}": ${n} países, abaixo do mínimo de ${SERIE_COB_MIN[k]}`);
if (!(D.meta?.fontes || []).some(f => /^Séries históricas/.test(f.o || ''))) erro('meta.fontes: falta a fonte das séries históricas');
// a série do WEO e o valor atual têm de vir da mesma edição (a fonte embaixo do gráfico cita uma só)
if (D.paises.some(p => p.serie?.infl || p.serie?.divida || p.serie?.desemp) && D.meta?.serie?.weoPublicado !== D.meta?.weo?.publicado)
  erro(`meta.serie: série do WEO de ${D.meta?.serie?.weoPublicado}, valor atual de ${D.meta?.weo?.publicado} (edições diferentes)`);
// último ponto trocado pelo número do cartão: a série baixada à parte discordava (revisão da fonte entre as coletas)
if (D.meta?.serie?.ajustes?.length) aviso(`séries: último ponto ajustado ao valor do cartão em ${D.meta.serie.ajustes.length} caso(s): ${D.meta.serie.ajustes.slice(0, 8).join('; ')}`);

/* ------------------------------------- dado mais recente no perfil (A-35) */
/* p.rec[k] = { valor, unidade, periodo, tipoPeriodo, orgao, fonte, url, lidoEm, marca?, obs?, min? }. Só aparece no perfil:
   o mapa, o ranking e o comparador leem p.infl, p.juros etc. As regras (faixa, tipo de período, janela de 12 meses,
   ou 9 nas séries trimestrais) são as da C-11 e ficam em recentes.mjs, que o build também usa. */
const recLido = D.meta?.recentes?.lidoEm;
let recN = 0;
for (const p of D.paises) {
  if (p.rec == null) continue;
  const onde = `${p.nome || p.a2}: mais recente`;
  if (typeof p.rec !== 'object' || Array.isArray(p.rec) || !Object.keys(p.rec).length) { erro(`${onde}: "rec" deveria ser um objeto com ao menos um indicador`); continue; }
  for (const [k, r] of Object.entries(p.rec)) {
    if (!RECENTES_ORDEM.includes(k)) { erro(`${onde}: indicador desconhecido "${k}"`); continue; }
    // a idade do período conta da geração dos dados, não da leitura (um valor lido há meses não passa por novo)
    let problemas;
    try { problemas = problemasRecente(k, r, D.meta?.geradoEm); }
    catch (e) { problemas = [`não deu para conferir (${e.message})`]; }
    for (const m of problemas) erro(`${onde} "${k}": ${m}`);
    if (r && /^\d{4}-\d{2}-\d{2}$/.test(r.lidoEm || '')) {
      if (!recLido || r.lidoEm > recLido) erro(`${onde} "${k}": lido em ${r.lidoEm}, depois da data registrada em meta.recentes (${recLido})`);
      const recDesde = D.meta?.recentes?.lidoDesde || recLido;
      if (recDesde && r.lidoEm < recDesde) erro(`${onde} "${k}": lido em ${r.lidoEm}, antes da leitura mais antiga registrada em meta.recentes (${recDesde})`);
      if (D.meta?.geradoEm && r.lidoEm > D.meta.geradoEm) erro(`${onde} "${k}": lido em ${r.lidoEm}, depois da geração dos dados (${D.meta.geradoEm})`);
    }
    recN++;
  }
}
if (recN) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(recLido || '')) erro(`meta.recentes.lidoEm ausente ou inválido (${JSON.stringify(recLido)})`);
  if (!(D.meta?.fontes || []).some(f => /^Mais recente/.test(f.o || '') && /^https:\/\//.test(f.u || ''))) erro('meta.fontes: falta a fonte do bloco "Mais recente" do perfil');
  if (!D.conceitos?.rec) erro('conceitos: falta a explicação "rec", usada no bloco "Mais recente" do perfil');
}

/* ------------------------------------------------- referências entre países */
const a2 = vistos.a2;
const orfaos = new Map();   // código que não existe -> quantas vezes foi citado
const cita = cod => orfaos.set(cod, (orfaos.get(cod) || 0) + 1);

/* Rotas (A-38): cada valor traz o ano de quem declarou (ano) e, quando é a declaração do exportador, a parte dele nas
   exportações do exportador (pct, de 0 a 100, mesmo arquivo e mesmo ano). Valor do importador não leva pct (misturaria
   declarantes); a declaração do exportador do mesmo par, quando existe, vem em x. */
const semPct = [];   // rotas declaradas pelo exportador sem a participação
let produtosCob = null;   // linha do relatório: declarações das setas com a divisão por produto
function rota(onde, r, doExportador) {
  if (r.ano == null) erro(`${onde}: sem o ano de quem declarou`);
  else ano(onde, 'ano', r.ano);
  pct(onde, 'pct', r.pct);
  if (doExportador) {
    if (r.pct == null) semPct.push(onde);
    if (r.x) erro(`${onde}: valor do exportador não deveria trazer x`);
  } else if (r.pct != null) erro(`${onde}: pct num valor declarado pelo importador (mistura declarantes)`);
  if (r.x) {
    if (!num(r.x.v) || r.x.v <= 0) erro(`${onde}: x.v inválido (${r.x.v})`);
    if (r.x.ano == null) erro(`${onde}: x sem ano`);
    else ano(onde, 'x.ano', r.x.ano);
    pct(onde, 'x.pct', r.x.pct);
  }
}
for (const p of D.paises) {
  for (const k of ['parcExp', 'parcImp']) {
    for (const x of p[k] || []) {
      if (!x.a2) { erro(`${p.nome}: parceiro sem código em ${k}`); continue; }
      if (x.a2 === p.a2) erro(`${p.nome}: aparece como parceiro de si mesmo em ${k}`);
      if (!a2.has(x.a2)) cita(x.a2);
      naoNeg(p.nome, `${k} → ${x.a2}`, x.v);
      // exportações de quem declara e importações de quem não declara (espelho) são valores do exportador
      rota(`${p.nome}: ${k} → ${x.a2}`, x, (k === 'parcExp') !== !!x.espelho);
    }
  }
}
D.fluxos.forEach((f, i) => {
  const onde = `fluxo ${i + 1} (${f.de} → ${f.para})`;
  for (const cod of [f.de, f.para]) { if (!cod) erro(`${onde}: sem origem ou destino`); else if (!a2.has(cod)) cita(cod); }
  if (f.de && f.de === f.para) erro(`${onde}: origem igual ao destino`);
  if (!num(f.v) || f.v <= 0) erro(`${onde}: valor inválido (${f.v})`);
  rota(onde, f, !f.espelho);
});
if (semPct.length) aviso(`${semPct.length} rota(s) declarada(s) pelo exportador sem a parte nas exportações (falta o total do mundo no WITS?): ${semPct.slice(0, 5).join('; ')}${semPct.length > 5 ? '…' : ''}`);
if (!(D.meta?.fontes || []).some(f => /^Rotas de comércio: parte/.test(f.o || ''))) erro('meta.fontes: falta a fonte da parte de cada rota nas exportações da origem');
/* O que passa em cada rota (A-40): D.produtos.d["BRCNx"] = [grupo, valor, parte, ... (até 5 grupos), valor de Outros,
   só quando há], na declaração da seta (x: do exportador; m: do importador), ou o motivo de não haver divisão.
   Valor em US$ bi; parte em centésimos de ponto; a parte de "Outros" é 100% menos a dos grupos. A soma dos grupos e de
   "Outros" tem de bater com o valor do par em cada lista que usa essa declaração (tolerância de 2%, a da C-12), e as
   partes têm de bater com os valores (1 ponto de folga: a base pode ser o total do WITS, a até 1% da soma dos setores).
   Os produtos são do ano da declaração: as listas que usam a mesma declaração têm de ter o mesmo ano, o da seta. */
{
  const P = D.produtos;
  if (!P || typeof P !== 'object' || !P.d || typeof P.d !== 'object') erro('ATLAS.produtos.d ausente (o que passa em cada rota, A-40)');
  else {
    const nG = Array.isArray(P.grupos) ? P.grupos.length : 0;
    if (nG !== 16 || P.grupos.some(g => typeof g !== 'string' || !g.trim())) erro('produtos.grupos: esperava os 16 setores do WITS com nome');
    if (!/^https:\/\/wits\.worldbank\.org\//.test(P.link || '') || !['{rep}', '{ano}', '{fluxo}', '{par}'].every(t => P.link.includes(t))) erro('produtos.link: modelo do endereço do WITS inválido');
    // HK e SG não são países do Atlas hoje: a nota vale para eles se entrarem
    for (const [a2r, u] of Object.entries(P.reexp || {})) if (!/^https:\/\//.test(u)) erro(`produtos.reexp.${a2r}: sem endereço https`);
    const usadas = new Map();   // chave -> { vs: valores do par, anos } nas listas que usam essa declaração
    const usa = (de, para, doExp, r) => {
      const k = de + para + (doExp ? 'x' : 'm'), u = usadas.get(k) || usadas.set(k, { vs: [], anos: new Set() }).get(k);
      u.vs.push(r.v); u.anos.add(r.ano);
    };
    for (const p of D.paises) {
      for (const x of p.parcExp || []) usa(p.a2, x.a2, !x.espelho, x);
      for (const x of p.parcImp || []) usa(x.a2, p.a2, !!x.espelho, x);
    }
    for (const f of D.fluxos) usa(f.de, f.para, !f.espelho, f);
    const motivos = { sem: [], dif: [], falha: [] };
    let comGrupos = 0;
    for (const [k, { vs, anos }] of usadas) {
      const r = P.d[k], onde = `produtos ${k.slice(0, 2)} → ${k.slice(2, 4)} (declarado pelo ${k[4] === 'x' ? 'exportador' : 'importador'})`;
      if (anos.size > 1) erro(`${onde}: a mesma declaração aparece com anos diferentes (${[...anos].join(', ')}); os produtos têm um ano só`);
      if (r === undefined) { erro(`${onde}: a seta não tem os produtos nem o motivo da falta`); continue; }
      if (typeof r === 'string') { if (motivos[r]) motivos[r].push(k); else erro(`${onde}: motivo desconhecido "${r}"`); continue; }
      if (!Array.isArray(r) || r.length < 3 || r.length > 16 || r.length % 3 === 2 || !r.every(num)) { erro(`${onde}: formato inválido (${JSON.stringify(r)})`); continue; }
      const grupos = [];
      for (let i = 0; i + 2 < r.length; i += 3) grupos.push(r.slice(i, i + 3));
      const outros = r.length % 3 === 1 ? r.at(-1) : null;
      if (grupos.some(([g]) => !Number.isInteger(g) || g < 0 || g >= nG) || new Set(grupos.map(([g]) => g)).size !== grupos.length) erro(`${onde}: setor inexistente ou repetido`);
      if (grupos.some(([, v]) => v <= 0) || (outros != null && outros <= 0)) erro(`${onde}: valor de grupo negativo ou zero`);
      if (grupos.some(([, v], i) => i > 0 && v > grupos[i - 1][1])) erro(`${onde}: grupos fora da ordem de valor`);
      if (grupos.length < 5 && outros != null) erro(`${onde}: "Outros" com menos de cinco grupos`);
      const soma = grupos.reduce((n, [, v]) => n + v, 0) + (outros || 0);
      for (const v of new Set(vs)) if (Math.abs(soma - v) > v * 0.02) erro(`${onde}: a soma dos grupos (US$ ${soma.toFixed(3)} bi) não bate com o total do par (US$ ${v} bi), diferença acima de 2%`);
      if (grupos.some(([, , p]) => !Number.isInteger(p) || p < 0 || p > 10000)) erro(`${onde}: parte fora de 0 a 10000 centésimos`);
      const somaP = grupos.reduce((n, [, , p]) => n + p, 0);
      if (somaP > 10100 || (outros == null && somaP < 9900)) erro(`${onde}: as partes dos grupos somam ${somaP / 100}%, sem fechar 100% (± 1 ponto)`);
      const partes = [...grupos.map(([, v, p]) => [v, p]), ...(outros != null ? [[outros, 10000 - somaP]] : [])];
      if (partes.some(([v, p]) => Math.abs(p / 100 - v / soma * 100) > 1)) erro(`${onde}: parte incompatível com o valor do grupo`);
      comGrupos++;
    }
    for (const k of Object.keys(P.d)) if (!usadas.has(k)) aviso(`produtos ${k}: declaração que nenhuma seta usa`);
    if (motivos.falha.length) aviso(`${motivos.falha.length} rota(s) sem produtos porque a consulta ao WITS falhou: ${motivos.falha.slice(0, 8).join(' ')}${motivos.falha.length > 8 ? '…' : ''}`);
    if (motivos.dif.length) aviso(`${motivos.dif.length} rota(s) sem produtos porque a soma por setor do WITS difere do total em mais de 2%: ${motivos.dif.slice(0, 8).join(' ')}${motivos.dif.length > 8 ? '…' : ''}`);
    // a coleta de dezembro de 2026 trouxe a divisão para todas as declarações: abaixo de 90%, a fonte provavelmente mudou
    if (usadas.size && comGrupos < usadas.size * 0.9) erro(`produtos: só ${comGrupos} de ${usadas.size} declarações das setas têm a divisão por produto (mínimo 90%)`);
    produtosCob = `${comGrupos} de ${usadas.size} declarações das setas com os grupos (sem dados no WITS: ${motivos.sem.length}, soma fora de 2%: ${motivos.dif.length}, falha: ${motivos.falha.length})`;
  }
  if (!(D.meta?.fontes || []).some(f => /^Rotas de comércio: o que passa/.test(f.o || '') && /^https:\/\//.test(f.u || ''))) erro('meta.fontes: falta a fonte dos produtos de cada rota');
}
if (orfaos.size) {
  // O app ignora esses registros em silêncio (não há país para ligar a rota): a rota some sem ninguém ver.
  const lista = [...orfaos].sort((a, b) => b[1] - a[1]).map(([c, n]) => `${c} (${n}x)`).join(', ');
  erro(`parceiros ou fluxos citam códigos que não estão em paises: ${lista}`);
}

/* ------------------------------------------------------ conflitos e gargalos */
/* A-41: a lista começa pelos conflitos da curadoria (com id): os 17 recortes do UCDP, com série, partes, manchas e
   deslocados, e as tensões sem combate. Depois vêm as outras zonas por país (sem id, com a2), como antes.
   Dos recortes se confere (tools/conflitos.mjs, problemasConflito): os números de 12 meses, a soma dos 12 meses da série
   mensal, cada mancha dentro dos países do conflito (com tolerância), o ano de cada número e os países citados.
   A-42: todo conflito da lista tem a ficha de contexto (c.ctx, de data/conflitos.json), com os campos obrigatórios, os
   textos dentro da regra, só gargalos e minerais que o Atlas mostra e a lacuna escrita quando a leitura parou três anos
   ou mais antes da janela do UCDP (tools/conflitos.mjs, problemasFicha). */
const TIPOS = ['guerra', 'conflito', 'tensao'];
const det = D.meta?.conflitosDet;
let conflitosCob = null;   // linha do relatório
{
  const mes = /^\d{4}-(0[1-9]|1[0-2])$/, dia = /^\d{4}-\d{2}-\d{2}$/;
  const detOk = det && mes.test(det.ate || '') && dia.test(det.lidoEm || '') && Number.isInteger(det.gedAte) && Number.isInteger(det.serieIni)
    && det.gedAte >= det.serieIni && typeof det.gedVersao === 'string' && Array.isArray(det.candidatos) && det.candidatos.length > 0;
  if (!detOk) erro('meta.conflitosDet ausente ou incompleto (último mês, versão e último ano do GED, arquivos de candidatos, data de leitura)');
  // o mês corrente fica fora da janela de 12 meses
  else if (det.ate >= det.lidoEm.slice(0, 7)) erro(`meta.conflitosDet: a janela termina em ${det.ate}, que não é anterior ao mês da leitura (${det.lidoEm})`);
  else if (det.ate < deslocarMes(det.lidoEm.slice(0, 7), -4)) aviso(`conflitos: a janela de 12 meses termina em ${det.ate}, mais de três meses antes da leitura (${det.lidoEm})`);
  const formas = await mapaContornos(D.paises);
  const ids = new Set(), representados = new Map();
  let semId = false, comNumeros = 0, manchas = 0, fichas = 0, emPreparacao = 0;
  const refsFicha = { gargalos: new Set(D.gargalos.map(g => g.nome)), minerais: new Set((D.minerais?.series || []).map(s => s.mineral)), temA2: x => a2.has(x), ate: det?.ate };
  D.conflitos.forEach((c, i) => {
    const onde = `conflito "${c.nome || i + 1}"`;
    if (!c.nome) erro(`${onde}: sem nome`);
    coord(onde, c);
    if (!TIPOS.includes(c.tipo)) erro(`${onde}: tipo "${c.tipo}" desconhecido`);
    // 0 só no conflito com contagem abaixo de 100 mortes (a interface diz "menos de 100", não "de 100 a 999")
    faixa(onde, 'int', c.int, c.id && c.m12 && !c.manual && c.mortes < 100 ? 0 : 1, c.id && c.m12 && !c.manual && c.mortes < 100 ? 0 : 3);
    if (c.manual && !c.desc) erro(`${onde}: tensão manual sem descrição`);
    if (c.id) {
      if (semId) erro(`${onde}: conflito da lista depois de uma zona por país (a ordem da lista "Conflitos" quebrou)`);
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c.id)) erro(`${onde}: id "${c.id}" fora do formato do link`);
      if (ids.has(c.id)) erro(`${onde}: id "${c.id}" repetido`);
      ids.add(c.id);
      if (c.a2) erro(`${onde}: conflito da lista não leva país próprio (a2)`);
      if (!c.ctx) erro(`${onde}: sem a ficha de contexto (data/conflitos.json)`);
      else {
        fichas++; if (c.ctx.emPreparacao) emPreparacao++;
        for (const m of problemasFicha(c.ctx, { conflito: c, ...refsFicha })) erro(`${onde}, ficha de contexto: ${m}`);
      }
      if (c.m12 == null) {
        // só as tensões da curadoria ficam sem números
        if (!c.manual || RECORTES[c.id]) erro(`${onde}: sem os números do UCDP`);
        return;
      }
      comNumeros++; manchas += (c.manchas || []).length / 3;
      if (!c.manual && c.mortes < 100) aviso(`${onde}: ${c.mortes} mortes em 12 meses, abaixo das 100 de "violência organizada"; o painel mostra "menos de 100 mortes no período"`);
      if (detOk) for (const m of problemasConflito(c, det, x => a2.has(x), formas)) erro(`${onde}: ${m}`);
      for (const x of c.rep || []) {
        if (representados.has(x)) erro(`${onde}: o país ${x} já é representado por "${representados.get(x)}"`);
        representados.set(x, c.nome);
      }
    } else {
      semId = true;
      if (!c.a2) erro(`${onde}: zona por país sem código de país`);
      else if (!a2.has(c.a2)) erro(`${onde}: país "${c.a2}" não existe`);
      if (c.ctx) erro(`${onde}: zona por país não leva ficha de contexto`);
      if (c.manual) return;
      if (!num(c.mortes)) erro(`${onde}: sem número de mortes`); else naoNeg(onde, 'mortes', c.mortes);
      if (!Array.isArray(c.principais)) erro(`${onde}: sem lista "principais"`);
    }
  });
  for (const id of Object.keys(RECORTES)) if (!ids.has(id)) erro(`o conflito "${id}", da lista aprovada, não está em ATLAS.conflitos`);
  // o link de cada zona é o id ou o código do país: os dois não podem coincidir, e país representado não tem marcador próprio
  for (const c of D.conflitos) if (!c.id && c.a2) {
    if (ids.has(c.a2.toLowerCase())) erro(`zona "${c.nome}": o código do país coincide com o id de um conflito`);
    if (representados.has(c.a2)) erro(`zona "${c.nome}": o país já é representado pelo conflito "${representados.get(c.a2)}" e não pode ter marcador próprio`);
  }
  // a ordem da lista: por mortes em 12 meses, com as tensões sem contagem no fim do grupo
  const ordem = D.conflitos.filter(c => c.id).map(c => c.mortes == null ? -1 : c.mortes);
  if (ordem.some((v, i) => i > 0 && v > ordem[i - 1])) erro('conflitos: a lista não está em ordem de mortes em 12 meses');
  for (const o of ['Conflitos: mortes e mortes de civis em 12 meses', 'Conflitos: mortes por ano', 'Conflitos: partes, apoios', 'Conflitos: refugiados e deslocados']) {
    const f = (D.meta?.fontes || []).find(x => (x.o || '').startsWith(o));
    if (!f || !/^https:\/\//.test(f.u || '') || !Array.isArray(f.cit) || !f.cit.length || !f.lic) erro(`meta.fontes: falta a fonte "${o}…", com endereço, citação e licença`);
  }
  if (!(D.meta?.fontes || []).some(f => f.o === FONTE_CONTEXTO.o)) erro(`meta.fontes: falta a fonte "${FONTE_CONTEXTO.o}"`);
  if (detOk) conflitosCob = `${comNumeros} com números do UCDP até ${det.ate} (${manchas} manchas), ${ids.size - comNumeros} tensões sem contagem, ${D.conflitos.length - ids.size} outras zonas por país; ${representados.size} países representados por um conflito; ${fichas} fichas de contexto (${emPreparacao} em preparação)`;
}
D.gargalos.forEach((g, i) => {
  const onde = `gargalo "${g.nome || i + 1}"`;
  if (!g.nome || !g.desc) erro(`${onde}: sem nome ou descrição`);
  coord(onde, g);
});

/* -------------------------------------------------------------------- meta */
const meta = D.meta || {};
if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.geradoEm || '')) erro(`meta.geradoEm inválido (${meta.geradoEm})`);
if (!Array.isArray(meta.fontes) || !meta.fontes.length) erro('meta.fontes está vazio');
else meta.fontes.forEach((f, i) => { if (!f.o || !f.f) erro(`meta.fontes[${i}]: falta o indicador ou o nome da fonte`); });
if (!meta.weo || !/^\d{4}-\d{2}-\d{2}$/.test(meta.weo.publicado || '') || !meta.weo.edicao) erro('meta.weo: falta a data de publicação ou a edição do World Economic Outlook');
if (!(meta.fontes || []).some(f => /World Economic Outlook/.test(f.f || '') && /Inflação/.test(f.o || ''))) erro('meta.fontes: falta a fonte da inflação, dívida e desemprego (FMI/WEO)');
if (!(meta.fontes || []).some(f => /juros/i.test(f.o || ''))) erro('meta.fontes: falta a fonte da taxa básica de juros');

/* -------------------------------------------------------- blocos e alianças */
if (!Array.isArray(D.blocos) || !D.blocos.length) erro('ATLAS.blocos deveria ser uma lista com os blocos e alianças');
else {
  const ids = new Set();
  const fonteOk = f => f && f.nome && /^https:\/\//.test(f.url || '');
  D.blocos.forEach((b, i) => {
    const onde = `bloco "${b.nome || b.id || i + 1}"`;
    if (!b.id || !b.nome) erro(`${onde}: sem id ou nome`);
    if (ids.has(b.id)) erro(`${onde}: id "${b.id}" repetido`); else ids.add(b.id);
    if (!Array.isArray(b.membros) || !b.membros.length) { erro(`${onde}: sem membros`); return; }
    const fora = b.membros.filter(c => !a2.has(c));
    if (fora.length) erro(`${onde}: membros que não estão em paises: ${fora.join(', ')}`);
    if (new Set(b.membros).size !== b.membros.length) erro(`${onde}: membro repetido`);
    if (b.foraDoAtlas != null && (!Array.isArray(b.foraDoAtlas) || b.foraDoAtlas.some(n => typeof n !== 'string' || !n))) erro(`${onde}: "foraDoAtlas" deveria ser uma lista de nomes`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(b.conferidoEm || '') || Number.isNaN(Date.parse(b.conferidoEm))) erro(`${onde}: "conferidoEm" ausente ou inválido (${b.conferidoEm})`);
    if (!fonteOk(b.fonte)) erro(`${onde}: fonte sem nome ou sem endereço https`);
    (b.outrasFontes || []).forEach((f, k) => { if (!fonteOk(f)) erro(`${onde}: outrasFontes[${k}] sem nome ou sem endereço https`); });
  });
}

/* ------------------------------------------- minerais críticos e chips (C-10) */
/* Cada série é a lista dos maiores (a fonte para ao chegar a 90% do mundo ou a 10 países). A participação fica em
   fração do total mundial (0 a 1). País fora da lista não entra: o app mostra "fora da lista", nunca zero. */
const MN_ETAPAS = { mineracao: 'min', refino: 'ref' };
const MN_SIGLAS = ['USGS', 'IEA'], CHIPS_SIGLAS = { fabricacao: ['OCDE'], avancados: ['SIA e BCG'] };
/* As duas séries de chips são de fontes, anos e critérios diferentes e não se misturam. O ano esperado fica aqui:
   ao trocar a edição de uma fonte em minerais.json, trocar também o ano abaixo. */
const CHIPS_ANOS = { fabricacao: 2025, avancados: 2022 };
const MN_OBRIGATORIAS = ['min-litio', 'min-cobalto', 'min-niquel', 'min-cobre', 'min-grafita-natural', 'min-terras-raras'];
function serieLista(s, onde, siglas) {
  if (!s || typeof s !== 'object') return erro(`${onde}: série ausente`);
  if (!Number.isInteger(s.ano)) erro(`${onde}: sem o ano do dado`); else ano(onde, 'ano', s.ano);
  if (!Array.isArray(s.fontes) || !s.fontes.length) erro(`${onde}: sem fonte`);
  else s.fontes.forEach((f, i) => {
    if (!siglas.includes(f.sigla)) erro(`${onde}: fonte desconhecida (${JSON.stringify(f.sigla)}; esperado ${siglas.join(' ou ')})`);
    if (!fonteGovernoValida(f)) erro(`${onde}: fontes[${i}] sem nome, endereço ou data de leitura válida`);
  });
  if (!Array.isArray(s.paises) || !s.paises.length) return erro(`${onde}: lista de países vazia (falta ao menos o líder)`);
  const vistosAqui = new Set();
  let soma = 0;
  s.paises.forEach((x, i) => {
    if (!a2.has(x.a2)) erro(`${onde}: código "${x.a2}" não está em paises`);
    if (vistosAqui.has(x.a2)) erro(`${onde}: "${x.a2}" repetido`); else vistosAqui.add(x.a2);
    if (!num(x.part) || x.part < 0 || x.part > 1) erro(`${onde}: participação de ${x.a2} fora de 0 a 1 (${JSON.stringify(x.part)})`);
    else soma += x.part;
    const ant = s.paises[i - 1];
    if (ant && num(ant.part) && num(x.part) && x.part > ant.part) erro(`${onde}: ${x.a2} fora da ordem decrescente`);
  });
  if (soma > 1 + 1e-6) erro(`${onde}: participações somam ${(soma * 100).toFixed(1)}%, mais de 100%`);
  if (!(num(s.paises[0].part) && s.paises[0].part > 0)) erro(`${onde}: o líder da lista não tem participação positiva`);
}
const MNd = D.minerais;
if (!MNd || !Array.isArray(MNd.series)) erro('ATLAS.minerais.series deveria ser uma lista (minerais críticos, C-10)');
else {
  const ids = new Set();
  MNd.series.forEach((s, i) => {
    const onde = `minerais "${s.id || i + 1}"`;
    if (!s.id || !s.nome || !s.mineral) erro(`${onde}: sem id, nome ou mineral`);
    if (ids.has(s.id)) erro(`${onde}: id repetido`); else ids.add(s.id);
    if (!MN_ETAPAS[s.etapa]) erro(`${onde}: etapa "${s.etapa}" desconhecida`);
    else if (s.id !== `${MN_ETAPAS[s.etapa]}-${s.mineral}`) erro(`${onde}: id não corresponde à etapa e ao mineral`);
    if (typeof s.unidade !== 'string' || !s.unidade.trim()) erro(`${onde}: sem unidade`);
    if (!Array.isArray(s.obs)) erro(`${onde}: "obs" deveria ser uma lista`);
    serieLista(s, onde, MN_SIGLAS);
  });
  for (const id of MN_OBRIGATORIAS) if (!ids.has(id)) erro(`minerais: falta a série "${id}"`);
  for (const x of MNd.semSerie || []) if (ids.has(`${MN_ETAPAS[x.etapa]}-${x.mineral}`)) erro(`minerais: "${x.mineral}/${x.etapa}" aparece como sem série e também como série`);
  const c = MNd.chips || {};
  for (const k of ['fabricacao', 'avancados']) {
    serieLista(c[k], `chips.${k}`, CHIPS_SIGLAS[k]);
    if (c[k] && c[k].ano !== CHIPS_ANOS[k]) erro(`chips.${k}: ano ${c[k].ano}, esperado ${CHIPS_ANOS[k]} (séries de chips não se misturam)`);
    if (c[k] && (typeof c[k].medida !== 'string' || !c[k].medida.trim())) erro(`chips.${k}: falta a medida`);
  }
}

/* -------------------------------------------- explicações dos indicadores */
const TEXTO_MAX = 320;
if (meta.wikidataEm != null && !/^\d{4}-\d{2}-\d{2}$/.test(meta.wikidataEm)) erro(`meta.wikidataEm inválido (${meta.wikidataEm})`);
if (!D.conceitos) aviso('sem "conceitos": o botão "?" não terá explicações');
else for (const k of ['gov', 'pol', 'dim', 'alin', 'risco', 'regime', 'dem', 'corr', 'lei', 'efic',
  'gdp', 'gdppc', 'pop', 'mcap', 'comercio', 'parceiros', 'prod', 'og', 'fosseis', 'comb', 'elec', 'pc', 'conf', 'rel', 'mil',
  'infl', 'juros', 'divida', 'desemp', 'minerais', 'chips']) if (!D.conceitos[k]) erro(`conceitos: falta a explicação "${k}", usada na interface`);
if (D.conceitos) for (const [k, c] of Object.entries(D.conceitos)) {
  const onde = `conceitos.${k}`;
  if (!c.titulo) erro(`${onde}: sem título`);
  for (const campo of ['oQueMede', 'comoLer', 'limites']) {
    if (!c[campo]) erro(`${onde}: falta "${campo}"`);
    else if (c[campo].length > TEXTO_MAX) erro(`${onde}.${campo}: ${c[campo].length} caracteres (máximo ${TEXTO_MAX})`);
  }
  if (!c.fonte || !c.fonte.nome || !/^https:\/\//.test(c.fonte.url || '')) erro(`${onde}: fonte sem nome ou sem endereço https`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(c.conferidoEm || '')) erro(`${onde}: "conferidoEm" ausente ou fora do formato AAAA-MM-DD`);
}

/* --------------------------------------------------------------- cobertura */
const tem = v => v != null && !(Array.isArray(v) && !v.length);
const CAMPOS = ['gdp', 'gdppc', 'pop', 'mcap', 'exp', 'imp', 'risco', 'alin', 'pol', 'gov', 'rel', 'conf', 'prod', 'parcExp', 'parcImp', 'emp', 'en', 'comb', 'mil', 'milPct', 'regime', 'dem', 'corr', 'lei', 'efic', 'infl', 'juros', 'divida', 'desemp'];
const cobertura = Object.fromEntries(CAMPOS.map(k => [k, D.paises.filter(p => tem(p[k])).length]));

let base = null;
try { base = JSON.parse(await fs.readFile(COBERTURA, 'utf8')); }
catch { aviso('sem data/cache/cobertura.json: a cobertura foi contada, mas não comparada com a última coleta'); }

const linhas = CAMPOS.map(k => {
  const n = cobertura[k], antes = base ? base[k] : undefined;
  let nota = '';
  if (COB_MIN[k] != null && n < COB_MIN[k]) erro(`cobertura de "${k}": ${n} países, abaixo do mínimo de ${COB_MIN[k]}`);
  if (antes != null) {
    if (n < antes * (1 - QUEDA_MAX)) { erro(`cobertura de "${k}" caiu de ${antes} para ${n} países (mais de ${QUEDA_MAX * 100}%)`); nota = `  ← era ${antes}`; }
    else if (n !== antes) nota = `  (era ${antes})`;
  } else if (base) nota = '  (campo novo, sem base)';
  return `  ${k.padEnd(8)} ${String(n).padStart(4)}${nota}`;
});

/* ------------------------------------------------------- missões do jogo */
/* As respostas dos desafios são calculadas nestes dados (atlas/jogo/regras.js). check-missoes.mjs refaz a conta de
   cada roteiro de atlas/jogo/missoes/: um dado que mudou e deixou um desafio sem resposta, ou um texto sem número,
   vira erro aqui, antes de a atualização dos dados ser publicada. */
let missoesCob = null;   // linha do relatório
{
  const m = await conferirMissoes(D);
  for (const e of m.erros) erro(e);
  for (const a of m.avisos) aviso(a);
  missoesCob = `${m.missoes} conferida(s), ${m.desafios} desafios com a resposta calculada nestes dados`;
}

/* ---------------------------------------------------------------- relatório */
finish(linhas);

function finish(linhasCobertura) {
  const total = Array.isArray(D.paises) ? D.paises.length : 0;
  console.log(`Atlas — verificação dos dados (gerados em ${D.meta && D.meta.geradoEm || '?'})`);
  if (Array.isArray(D.paises)) {
    console.log(`${total} países · ${D.fluxos.length} fluxos · ${D.conflitos.length} conflitos · ${D.gargalos.length} gargalos`);
  }
  if (linhasCobertura) console.log(`\nCobertura (países com o dado, de ${total}):\n${linhasCobertura.join('\n')}`);
  if (linhasCobertura) console.log(`\nSéries históricas (países com gráfico):\n${Object.entries(serieCob).map(([k, n]) => `  ${k.padEnd(8)} ${String(n).padStart(4)}`).join('\n')}`);
  if (linhasCobertura && produtosCob) console.log(`\nProdutos das rotas: ${produtosCob}`);
  if (linhasCobertura && conflitosCob) console.log(`\nConflitos: ${conflitosCob}`);
  if (linhasCobertura && missoesCob) console.log(`\nMissões do jogo: ${missoesCob}`);
  if (linhasCobertura) console.log(`\nMais recente no perfil (lido em ${D.meta?.recentes?.lidoEm || '—'}): ${D.paises.filter(p => p.rec).length} países, ${recN} valores`);
  if (avisos.length) console.log(`\n${avisos.map(a => `AVISO ${a}`).join('\n')}`);
  if (erros.length) {
    console.error(`\n${erros.map(e => `ERRO  ${e}`).join('\n')}`);
    console.error(`\nFALHOU: ${erros.length} erro(s).`);
    process.exit(1);
  }
  console.log(`\nOK: nenhum erro${avisos.length ? `, ${avisos.length} aviso(s)` : ''}.`);
  process.exit(0);
}
