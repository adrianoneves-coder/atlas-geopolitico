#!/usr/bin/env node
/* ============================================================================
   C-05 · Roteiros de conteúdo — recálculo dos números
   ----------------------------------------------------------------------------
   Uso:   node codex/entregas/C-05-analise.mjs
   Lê atlas/js/data.js (o mesmo arquivo que o Atlas usa), formata cada número
   do jeito que o Atlas mostra na tela e imprime, roteiro por roteiro, a tabela
   "Números usados". Também confere cada link do Atlas: país existente em
   data.js, camada existente em LAYERS e hash já na forma que o Atlas grava.
   Termina com código 1 se algum número ou link não puder ser conferido.
   Sem dependências: só Node 18+.
   ========================================================================== */
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const sandbox = { window: {} };
vm.runInNewContext(await fs.readFile(path.join(RAIZ, 'atlas', 'js', 'data.js'), 'utf8'), sandbox);
const D = sandbox.window.ATLAS;

// Mesmas derivações que atlas/js/app.js faz ao carregar
D.paises.forEach(p => {
  p.ano = p.ano || {};
  if (p.gdppc == null && p.gdp != null && p.pop) p.gdppc = p.gdp * 1000 / p.pop;
  p.saldo = p.exp != null && p.imp != null ? p.exp - p.imp : null;
});
const byA2 = new Map(D.paises.map(p => [p.a2, p]));

/* ------------------------------------------- formatação (cópia de app.js) */
const nf = (v, d = 0) => v.toLocaleString('pt-BR', { maximumFractionDigits: d });
const usd = bn => bn == null ? '—'
  : bn >= 1000 ? `US$ ${nf(bn / 1000, 2)} tri`
  : bn >= 1 ? `US$ ${nf(bn, bn < 10 ? 1 : 0)} bi`
  : `US$ ${nf(bn * 1000, bn < 0.01 ? 1 : 0)} mi`;
const usdPc = v => v == null ? '—' : `US$ ${nf(v >= 1000 ? Math.round(v / 100) * 100 : Math.round(v / 10) * 10)}`;
const popFmt = m => m == null ? '—' : m >= 1000 ? `${nf(m / 1000, 2)} bi` : m >= 1 ? `${nf(m, m < 20 ? 1 : 0)} mi` : `${nf(m * 1000)} mil`;
const signedUsd = v => v == null ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + usd(Math.abs(v));
const alinLabel = (v, p) => p && p.a2 === 'US' ? 'Polo (EUA)' : p && p.a2 === 'CN' ? 'Polo (China)'
  : v < -0.6 ? 'Vota muito mais com a China' : v < -0.2 ? 'Vota mais com a China' : v <= 0.2 ? 'No meio' : v <= 0.6 ? 'Vota mais com os EUA' : 'Vota muito mais com os EUA';
const riscoTxt = v => v < 40 ? 'Baixo' : v < 60 ? 'Moderado' : v < 75 ? 'Alto' : 'Crítico';
const mtep = v => `${nf(v, v < 10 ? 1 : 0)} Mtep`;
const autoFmt = v => v < 0.005 ? 'importa praticamente tudo' : v < 0.95 ? `produz ${nf(v * 100)}% do que consome`
  : v < 1.05 ? 'produz o que consome' : `produz ${nf(v, 1)}× o que consome`;
const pibPct = v => `${nf(v, v < 10 ? 1 : 0)}% do PIB`;
const pct = v => `${nf(v, v < 10 ? 1 : 0)}%`;              // percentuais do comparador e dos gráficos de barra
const inteiro = v => nf(v);
const vezes = v => `${nf(v, 1)} vezes`;

/* ------------------------------------------------------------- fontes */
const F = {
  wdi: 'Banco Mundial (WDI)',
  wgi: 'Banco Mundial (WGI)',
  onu: 'Bailey, Strezhnev e Voeten (votos na ONU)',
  comtrade: 'UN Comtrade, via WITS',
  ucdp: 'UCDP (Uppsala)',
  pew: 'Pew Research Center, via OWID',
  ei: 'Energy Institute, via OWID',
  ember: 'Ember, via OWID',
  sipri: 'SIPRI, via Banco Mundial',
  comb: 'Banco Mundial (WDI), a partir do UN Comtrade',
  calc: 'cálculo sobre data.js',
};

/* --------------------------------------------------------- acesso aos campos */
// Caminho legível: paises[a2=BR].en.elec.limpa
function pegar(a2, campo) {
  const p = byA2.get(a2);
  if (!p) throw new Error(`país ${a2} não existe em data.js`);
  const v = campo.split('.').reduce((o, k) => (o == null ? undefined : o[k]), p);
  if (v == null) throw new Error(`paises[a2=${a2}].${campo} está vazio`);
  return v;
}
const caminho = (a2, campo) => `paises[a2=${a2}].${campo}`;
const anoDe = (a2, chave) => {
  const v = byA2.get(a2).ano[chave];
  if (v == null) throw new Error(`paises[a2=${a2}].ano.${chave} está vazio`);
  return v;
};

// Uma linha da tabela "Números usados"
const linha = (numero, valor, ano, fonte, onde) => ({ numero, valor, ano: String(ano), fonte, onde });
// Campo direto de um país, com o ano tirado de p.ano[chaveAno] ou de um campo de ano próprio
const campo = (numero, a2, c, fmt, ano, fonte) => linha(numero, fmt(pegar(a2, c), byA2.get(a2)), ano, fonte, caminho(a2, c));

/* ------------------------------------------------------------- rankings */
const ordena = (get, desc = true) => D.paises.filter(p => get(p) != null).sort((a, b) => desc ? get(b) - get(a) : get(a) - get(b));
const posicao = (get, a2, desc = true) => { const o = ordena(get, desc); return { pos: o.findIndex(p => p.a2 === a2) + 1, de: o.length }; };
const prodOil = p => p.en && p.en.oil && !p.en.oil.pVelho && p.en.oil.p > 0 ? p.en.oil.p : null;   // igual a prodDe('oil')
const limpa = p => p.en && p.en.elec ? p.en.elec.limpa : null;

/* ------------------------------------------------------------- links */
const LAYERS = ['gdp', 'gdppc', 'mcap', 'saldo', 'og', 'comb', 'oilp', 'gasp', 'limpa', 'rel', 'pol', 'alin', 'risco', 'mil', 'milpib'];
const BASE = 'https://adrianoneves-coder.github.io/atlas-geopolitico/';
// Reproduz applyHash (lê) e hashNow (escreve) de atlas/js/app.js; o link só vale se sair igual ao que entrou.
function conferirLink(url) {
  if (!url.startsWith(BASE + '#')) throw new Error(`link fora do formato: ${url}`);
  const hash = url.slice(BASE.length);
  const q = new URLSearchParams(hash.slice(1));
  for (const k of q.keys()) if (!['pais', 'camada', 'aba', 'vs', 'sem'].includes(k)) throw new Error(`parâmetro desconhecido "${k}" em ${url}`);
  const p = byA2.get((q.get('pais') || '').toUpperCase());
  if (q.get('pais') && !p) throw new Error(`país ${q.get('pais')} não existe em data.js`);
  if (q.get('camada') && !LAYERS.includes(q.get('camada'))) throw new Error(`camada ${q.get('camada')} não existe`);
  const layer = LAYERS.includes(q.get('camada')) ? q.get('camada') : 'gdp';
  const tab = p && q.get('aba') === 'comparar' ? 'comparar' : 'perfil';
  const vs = (q.get('vs') || '').toUpperCase();
  const cmp = p && byA2.has(vs) && vs !== p.a2 ? vs : null;
  if (q.get('vs') && !cmp) throw new Error(`vs=${q.get('vs')} inválido em ${url}`);
  const out = [];
  if (p) out.push('pais=' + p.a2);
  if (layer !== 'gdp') out.push('camada=' + layer);
  if (p && tab === 'comparar') { out.push('aba=comparar'); if (cmp) out.push('vs=' + cmp); }
  const canon = out.length ? '#' + out.join('&') : '';
  if (canon !== hash) throw new Error(`o Atlas reescreveria ${hash} como ${canon}`);
  const desc = [p ? p.nome : 'sem país', `camada ${layer}`, tab === 'comparar' ? `comparando com ${byA2.get(cmp).nome}` : 'aba Perfil'];
  return desc.join(' · ');
}

/* ============================================================== roteiros */
const R = [];
const roteiro = (n, titulo, tema, link, montar) => R.push({ n, titulo, tema, link, montar });

/* 01 · Brasil: eletricidade limpa entre os grandes */
roteiro('01', 'Brasil: a 2ª eletricidade mais limpa entre os gigantes', 'Energia',
  `${BASE}#pais=BR&camada=limpa`, () => {
    const anoE = a2 => pegar(a2, 'en.elec.ano');
    const top10 = ordena(p => p.en && p.en.elec ? p.en.elec.twh : null).slice(0, 10);
    const top10Limpa = [...top10].sort((a, b) => b.en.elec.limpa - a.en.elec.limpa);
    const posBR = top10Limpa.findIndex(p => p.a2 === 'BR') + 1;
    const mix = pegar('BR', 'en.elec.mix');
    const fatia = nome => { const i = mix.findIndex(x => x.nome === nome); if (i < 0) throw new Error(`BR sem ${nome}`); return [i, mix[i].pct]; };
    const [iH, h] = fatia('Hidrelétrica'), [iE, e] = fatia('Eólica'), [iS, s] = fatia('Solar');
    return [
      campo('Eletricidade de baixo carbono no Brasil', 'BR', 'en.elec.limpa', v => `${v}%`, anoE('BR'), F.ember),
      linha('Hidrelétrica na eletricidade do Brasil', pct(h), anoE('BR'), F.ember, caminho('BR', `en.elec.mix[${iH}].pct`)),
      linha('Eólica na eletricidade do Brasil', pct(e), anoE('BR'), F.ember, caminho('BR', `en.elec.mix[${iE}].pct`)),
      linha('Solar na eletricidade do Brasil', pct(s), anoE('BR'), F.ember, caminho('BR', `en.elec.mix[${iS}].pct`)),
      linha('Posição do Brasil em baixo carbono entre os 10 países que mais geram eletricidade', `${posBR}º de 10`, anoE('BR'), F.calc,
        `ordem de paises[].en.elec.twh (10 maiores: ${top10.map(p => p.a2).join(', ')}), depois por en.elec.limpa`),
      campo('Eletricidade de baixo carbono na França', 'FR', 'en.elec.limpa', v => `${v}%`, anoE('FR'), F.ember),
      (() => { const m = pegar('FR', 'en.elec.mix'), i = m.findIndex(x => x.nome === 'Nuclear');
        return linha('Nuclear na eletricidade da França', pct(m[i].pct), anoE('FR'), F.ember, caminho('FR', `en.elec.mix[${i}].pct`)); })(),
      campo('Eletricidade de baixo carbono nos EUA', 'US', 'en.elec.limpa', v => `${v}%`, anoE('US'), F.ember),
      campo('Eletricidade de baixo carbono na China', 'CN', 'en.elec.limpa', v => `${v}%`, anoE('CN'), F.ember),
      campo('Eletricidade de baixo carbono na Índia', 'IN', 'en.elec.limpa', v => `${v}%`, anoE('IN'), F.ember),
      campo('Petróleo e gás no Brasil: produção ÷ consumo', 'BR', 'en.og', autoFmt, pegar('BR', 'en.oil.cAno'), F.ei),
    ];
  });

/* 02 · Noruega: exporta petróleo, a luz vem da água */
roteiro('02', 'Noruega: vende petróleo, mas a luz vem da água', 'Energia',
  `${BASE}#pais=NO&camada=og`, () => {
    const mix = pegar('NO', 'en.elec.mix'), iH = mix.findIndex(x => x.nome === 'Hidrelétrica');
    const og = ordena(p => p.en ? p.en.og : null);
    return [
      campo('Petróleo e gás na Noruega: produção ÷ consumo', 'NO', 'en.og', autoFmt, pegar('NO', 'en.oil.cAno'), F.ei),
      linha('Posição da Noruega entre os maiores excedentes de petróleo e gás', `1º de ${og.length} (o 2º, ${og[1].nome}, ${autoFmt(og[1].en.og)})`,
        pegar('NO', 'en.oil.cAno'), F.calc, 'ordem decrescente de paises[].en.og'),
      campo('População da Noruega', 'NO', 'pop', popFmt, anoDe('NO', 'pop'), F.wdi),
      campo('Combustíveis nas exportações de bens da Noruega', 'NO', 'comb.xPct', pct, anoDe('NO', 'comb'), F.comb),
      campo('Eletricidade de baixo carbono na Noruega', 'NO', 'en.elec.limpa', v => `${v}%`, pegar('NO', 'en.elec.ano'), F.ember),
      linha('Hidrelétrica na eletricidade da Noruega', pct(mix[iH].pct), pegar('NO', 'en.elec.ano'), F.ember, caminho('NO', `en.elec.mix[${iH}].pct`)),
    ];
  });

/* 03 · Ucrânia x Rússia: gasto militar como parte da economia */
roteiro('03', 'Ucrânia põe 40% do PIB na defesa. E a Rússia?', 'Defesa',
  `${BASE}#pais=UA&camada=milpib&aba=comparar&vs=RU`, () => {
    const ord = ordena(p => p.milPct);
    return [
      campo('Gasto militar da Ucrânia (% do PIB)', 'UA', 'milPct', pibPct, anoDe('UA', 'milPct'), F.sipri),
      campo('Gasto militar da Ucrânia (US$)', 'UA', 'mil', usd, anoDe('UA', 'mil'), F.sipri),
      campo('PIB da Ucrânia', 'UA', 'gdp', usd, anoDe('UA', 'gdp'), F.wdi),
      campo('Gasto militar da Rússia (% do PIB)', 'RU', 'milPct', pibPct, anoDe('RU', 'milPct'), F.sipri),
      campo('Gasto militar da Rússia (US$)', 'RU', 'mil', usd, anoDe('RU', 'mil'), F.sipri),
      campo('PIB da Rússia', 'RU', 'gdp', usd, anoDe('RU', 'gdp'), F.wdi),
      linha('2º maior gasto militar em % do PIB', `${ord[1].nome}, ${pibPct(ord[1].milPct)}`, anoDe(ord[1].a2, 'milPct'), F.sipri, caminho(ord[1].a2, 'milPct')),
      campo('Gasto militar do Brasil (% do PIB)', 'BR', 'milPct', pibPct, anoDe('BR', 'milPct'), F.sipri),
      campo('Mortes em violência organizada na Ucrânia', 'UA', 'conf.mortes', inteiro, D.meta.conflitosPeriodo, F.ucdp),
    ];
  });

/* 04 · EUA: o maior orçamento militar */
roteiro('04', 'O gasto militar dos EUA passa o dos 6 seguintes somados', 'Defesa',
  `${BASE}#pais=US&camada=mil`, () => {
    const ord = ordena(p => p.mil), us = ord[0];
    if (us.a2 !== 'US') throw new Error('EUA não lideram mais o gasto militar');
    let k = 0, soma = 0;
    while (k + 1 < ord.length && soma + ord[k + 1].mil < us.mil) { soma += ord[k + 1].mil; k++; }
    const seguintes = ord.slice(1, k + 1), anos = [...new Set([us, ...seguintes].map(p => p.ano.mil))];
    const somaMais1 = soma + ord[k + 1].mil;
    const br = posicao(p => p.mil, 'BR');
    return [
      campo('Gasto militar dos EUA', 'US', 'mil', usd, anoDe('US', 'mil'), F.sipri),
      campo('Gasto militar dos EUA (% do PIB)', 'US', 'milPct', pibPct, anoDe('US', 'milPct'), F.sipri),
      campo('Gasto militar da China (2º)', 'CN', 'mil', usd, anoDe('CN', 'mil'), F.sipri),
      campo('Gasto militar da Rússia (3º)', 'RU', 'mil', usd, anoDe('RU', 'mil'), F.sipri),
      linha(`Soma dos ${k} seguintes (${seguintes.map(p => p.nome).join(', ')})`, usd(soma), anos.join(', '), F.calc,
        `soma de paises[a2=${seguintes.map(p => p.a2).join('|')}].mil`),
      linha(`Soma dos ${k + 1} seguintes (inclui ${ord[k + 1].nome})`, usd(somaMais1), anos.join(', '), F.calc,
        `soma anterior + paises[a2=${ord[k + 1].a2}].mil`),
      campo('Gasto militar do Brasil', 'BR', 'mil', usd, anoDe('BR', 'mil'), F.sipri),
      linha('Posição do Brasil em gasto militar', `${br.pos}º de ${br.de}`, anoDe('BR', 'mil'), F.calc, 'ordem decrescente de paises[].mil'),
    ];
  });

/* 05 · Luxemburgo x Burundi: o abismo do PIB per capita */
roteiro('05', 'Luxemburgo x Burundi: 600 vezes mais PIB por pessoa', 'Economia',
  `${BASE}#pais=LU&camada=gdppc&aba=comparar&vs=BI`, () => {
    const ord = ordena(p => p.gdppc), lu = byA2.get('LU'), bi = byA2.get('BI');
    if (ord[0] !== lu || ord[ord.length - 1] !== bi) throw new Error('Luxemburgo e Burundi não são mais os extremos');
    return [
      campo('PIB per capita de Luxemburgo', 'LU', 'gdppc', usdPc, anoDe('LU', 'gdppc'), F.wdi),
      campo('PIB per capita do Burundi', 'BI', 'gdppc', usdPc, anoDe('BI', 'gdppc'), F.wdi),
      linha('Razão entre os dois', vezes(lu.gdppc / bi.gdppc), anoDe('LU', 'gdppc'), F.calc, 'paises[a2=LU].gdppc ÷ paises[a2=BI].gdppc'),
      linha('Países com PIB per capita no mapa', inteiro(ord.length), anoDe('LU', 'gdppc'), F.calc, 'contagem de paises[].gdppc'),
      campo('População de Luxemburgo', 'LU', 'pop', popFmt, anoDe('LU', 'pop'), F.wdi),
      campo('População do Burundi', 'BI', 'pop', popFmt, anoDe('BI', 'pop'), F.wdi),
      campo('PIB per capita do Brasil', 'BR', 'gdppc', usdPc, anoDe('BR', 'gdppc'), F.wdi),
    ];
  });

/* 06 · Índia x Brasil: valor da bolsa e tamanho da economia */
roteiro('06', 'A bolsa da Índia vale 2,7 vezes o PIB do país', 'Economia',
  `${BASE}#pais=IN&camada=mcap&aba=comparar&vs=BR`, () => {
    const inP = posicao(p => p.mcap, 'IN');
    const ord = ordena(p => p.mcap);
    return [
      campo('Valor da bolsa da Índia', 'IN', 'mcap', usd, anoDe('IN', 'mcap'), F.wdi),
      campo('PIB da Índia', 'IN', 'gdp', usd, anoDe('IN', 'gdp'), F.wdi),
      linha('Bolsa ÷ PIB na Índia', vezes(pegar('IN', 'mcap') / pegar('IN', 'gdp')), anoDe('IN', 'mcap'), F.calc, 'paises[a2=IN].mcap ÷ paises[a2=IN].gdp'),
      linha('Posição da Índia no valor da bolsa', `${inP.pos}º de ${inP.de} (atrás de ${ord[0].nome} e ${ord[1].nome})`, anoDe('IN', 'mcap'), F.calc, 'ordem decrescente de paises[].mcap'),
      campo('Valor da bolsa do Brasil', 'BR', 'mcap', usd, anoDe('BR', 'mcap'), F.wdi),
      campo('PIB do Brasil', 'BR', 'gdp', usd, anoDe('BR', 'gdp'), F.wdi),
      linha('Bolsa ÷ PIB no Brasil', `${nf(pegar('BR', 'mcap') / pegar('BR', 'gdp') * 100)}%`, anoDe('BR', 'mcap'), F.calc, 'paises[a2=BR].mcap ÷ paises[a2=BR].gdp'),
    ];
  });

/* 07 · China x EUA: o maior superávit e o maior déficit */
roteiro('07', 'O maior superávit e o maior déficit do mundo', 'Economia',
  `${BASE}#pais=CN&camada=saldo&aba=comparar&vs=US`, () => {
    const ord = ordena(p => p.saldo);
    if (ord[0].a2 !== 'CN' || ord[ord.length - 1].a2 !== 'US') throw new Error('China e EUA não são mais os extremos do saldo');
    return [
      linha('Saldo comercial de bens da China', signedUsd(byA2.get('CN').saldo), anoDe('CN', 'exp'), F.wdi, 'paises[a2=CN].exp − paises[a2=CN].imp'),
      campo('Exportações de bens da China', 'CN', 'exp', usd, anoDe('CN', 'exp'), F.wdi),
      campo('Importações de bens da China', 'CN', 'imp', usd, anoDe('CN', 'imp'), F.wdi),
      linha('Saldo comercial de bens dos EUA', signedUsd(byA2.get('US').saldo), anoDe('US', 'exp'), F.wdi, 'paises[a2=US].exp − paises[a2=US].imp'),
      campo('Exportações de bens dos EUA', 'US', 'exp', usd, anoDe('US', 'exp'), F.wdi),
      campo('Importações de bens dos EUA', 'US', 'imp', usd, anoDe('US', 'imp'), F.wdi),
      linha('2º maior superávit', `${ord[1].nome}, ${signedUsd(ord[1].saldo)}`, anoDe(ord[1].a2, 'exp'), F.wdi, `paises[a2=${ord[1].a2}].exp − .imp`),
      linha('Superávit da China ÷ 2º maior superávit', vezes(ord[0].saldo / ord[1].saldo), anoDe('CN', 'exp'), F.calc, `saldo de CN ÷ saldo de ${ord[1].a2}`),
      linha('Saldo comercial de bens do Brasil', signedUsd(byA2.get('BR').saldo), anoDe('BR', 'exp'), F.wdi, 'paises[a2=BR].exp − paises[a2=BR].imp'),
    ];
  });

/* 08 · Brasil → China: o maior comprador */
roteiro('08', 'A China compra mais do Brasil que os 4 seguintes somados', 'Comércio',
  `${BASE}#pais=BR`, () => {
    const exp = pegar('BR', 'parcExp'), ano = anoDe('BR', 'parc');
    if (exp[0].a2 !== 'CN') throw new Error('China não é mais o 1º destino do Brasil');
    const quatro = exp.slice(1, 5);   // o perfil mostra os 5 primeiros da lista
    const soma = quatro.reduce((s, x) => s + x.v, 0);
    const iImp = pegar('BR', 'parcImp').findIndex(x => x.a2 === 'CN');
    const prod = pegar('BR', 'prod')[0];
    return [
      linha('Exportações do Brasil para a China', usd(exp[0].v), ano, F.comtrade, caminho('BR', 'parcExp[0].v')),
      ...quatro.map((x, i) => linha(`Exportações do Brasil para ${byA2.get(x.a2).nome}`, usd(x.v), ano, F.comtrade, caminho('BR', `parcExp[${i + 1}].v`))),
      linha('Soma dos 4 destinos seguintes', usd(soma), ano, F.calc, 'soma de paises[a2=BR].parcExp[1..4].v'),
      linha('Importações do Brasil vindas da China', usd(pegar('BR', 'parcImp')[iImp].v), ano, F.comtrade, caminho('BR', `parcImp[${iImp}].v`)),
      linha(`Maior grupo exportado: ${prod.nome}`, `${prod.pct}%`, ano, F.comtrade, caminho('BR', 'prod[0].pct')),
    ];
  });

/* 09 · Brasil x Argentina na ONU */
roteiro('09', 'Brasil vota mais com a China; Argentina, com os EUA', 'Política',
  `${BASE}#pais=BR&camada=alin&aba=comparar&vs=AR`, () => {
    const ano = D.meta.onu.ano;
    return [
      campo('Votos do Brasil iguais aos dos EUA', 'BR', 'voto.eua', v => `${v}%`, anoDe('BR', 'alin'), F.onu),
      campo('Votos do Brasil iguais aos da China', 'BR', 'voto.china', v => `${v}%`, anoDe('BR', 'alin'), F.onu),
      campo('Classificação do Brasil', 'BR', 'alin', alinLabel, anoDe('BR', 'alin'), F.onu),
      campo('Votos da Argentina iguais aos dos EUA', 'AR', 'voto.eua', v => `${v}%`, anoDe('AR', 'alin'), F.onu),
      campo('Votos da Argentina iguais aos da China', 'AR', 'voto.china', v => `${v}%`, anoDe('AR', 'alin'), F.onu),
      campo('Classificação da Argentina', 'AR', 'alin', alinLabel, anoDe('AR', 'alin'), F.onu),
      linha('Ano das votações', String(ano), ano, F.onu, 'meta.onu.ano'),
    ];
  });

/* 10 · América do Sul no índice de risco */
roteiro('10', 'Do Uruguai à Venezuela: a estabilidade na América do Sul', 'Política',
  `${BASE}#pais=BR&camada=risco`, () => {
    const sul = ordena(p => p.regiao === 'South America' ? p.risco : null, false);
    const br = posicao(p => p.risco, 'BR');
    const r = a2 => campo(`Risco de tensão política: ${byA2.get(a2).nome}`, a2, 'risco', v => `${v}/100 (${riscoTxt(v)})`, anoDe(a2, 'risco'), F.wgi);
    return [
      r('UY'), r('CL'), r('AR'), r('BR'), r('CO'), r('VE'),
      linha('Países sul-americanos com o índice', inteiro(sul.length), anoDe('BR', 'risco'), F.calc, 'paises[regiao=South America].risco'),
      linha('Posição do Brasil no ranking mundial (do mais instável)', `${br.pos}º de ${br.de}`, anoDe('BR', 'risco'), F.calc, 'ordem decrescente de paises[].risco'),
    ];
  });

/* 11 · México e Brasil no mapa de conflitos */
roteiro('11', 'Por que o México aparece como guerra no mapa', 'Conflitos',
  `${BASE}#pais=MX`, () => {
    const c = a2 => { const x = D.conflitos.find(k => k.a2 === a2); if (!x) throw new Error(`${a2} fora de conflitos`); return [x, D.conflitos.indexOf(x)]; };
    const [mx, iMx] = c('MX'), [co, iCo] = c('CO'), [br, iBr] = c('BR');
    const per = D.meta.conflitosPeriodo;
    // a regra de build-data.mjs: "guerra" a partir de 1.000 mortes no período (é o que a legenda do Atlas diz)
    const comMortes = D.conflitos.filter(k => typeof k.mortes === 'number');
    const fora = comMortes.filter(k => (k.mortes >= 1000) !== (k.tipo === 'guerra'));
    if (fora.length) throw new Error(`classificação fora da regra de 1.000 mortes: ${fora.map(k => k.a2).join(', ')}`);
    return [
      linha('Limite para "guerra" no mapa', '1.000 mortes', per, 'regra do Atlas', `conferido em conflitos[].tipo × conflitos[].mortes (${comMortes.length} registros); legenda CONF.guerra em app.js`),
      campo('Mortes em violência organizada no México', 'MX', 'conf.mortes', inteiro, per, F.ucdp),
      campo('Eventos registrados no México', 'MX', 'conf.eventos', inteiro, per, F.ucdp),
      linha('Classificação do México no mapa', mx.tipo, per, F.ucdp, `conflitos[${iMx}].tipo`),
      linha('Mortes em violência organizada na Colômbia', inteiro(co.mortes), per, F.ucdp, `conflitos[${iCo}].mortes`),
      campo('Mortes em violência organizada no Brasil', 'BR', 'conf.mortes', inteiro, per, F.ucdp),
      campo('Eventos registrados no Brasil', 'BR', 'conf.eventos', inteiro, per, F.ucdp),
      linha('Classificação do Brasil no mapa', br.tipo, per, F.ucdp, `conflitos[${iBr}].tipo`),
      linha('Período da contagem', per, per, F.ucdp, 'meta.conflitosPeriodo'),
    ];
  });

/* 12 · Uruguai: o único país das Américas onde "sem religião" é o maior grupo */
roteiro('12', 'O vizinho do Brasil onde a maioria não tem religião', 'Sociedade',
  `${BASE}#pais=UY&camada=rel&aba=comparar&vs=BR`, () => {
    const sem = D.paises.filter(p => p.rel === 'Sem religião');
    const americas = sem.filter(p => /America|Caribbean/.test(p.regiao || ''));
    if (americas.length !== 1 || americas[0].a2 !== 'UY') throw new Error('Uruguai não é mais o único das Américas');
    const conta = nome => D.paises.filter(p => p.rel === nome).length;
    return [
      campo('Uruguai: sem religião', 'UY', 'relPct', v => `${nf(v)}%`, anoDe('UY', 'rel'), F.pew),
      campo('Uruguai: detalhamento', 'UY', 'relDet', v => v, anoDe('UY', 'rel'), F.pew),
      campo('Brasil: detalhamento', 'BR', 'relDet', v => v, anoDe('BR', 'rel'), F.pew),
      linha('Países onde "sem religião" é o maior grupo', `${sem.length} (${sem.map(p => p.nome).join(', ')})`, anoDe('UY', 'rel'), F.calc, 'contagem de paises[].rel === "Sem religião"'),
      linha('Países onde o cristianismo é o maior grupo', inteiro(conta('Cristianismo')), anoDe('UY', 'rel'), F.calc, 'contagem de paises[].rel === "Cristianismo"'),
    ];
  });

/* ============================================================== saída */
let falhas = 0;
const temas = {};
for (const r of R) {
  console.log(`\n=== ${r.n} · ${r.titulo}  [${r.tema}]`);
  try { console.log(`Link: ${r.link}\n      abre em: ${conferirLink(r.link)}`); }
  catch (e) { falhas++; console.log(`ERRO no link: ${e.message}`); }
  try {
    for (const l of r.montar()) console.log(`  | ${l.numero} | ${l.valor} | ${l.ano} | ${l.fonte} | ${l.onde} |`);
  } catch (e) { falhas++; console.log(`ERRO nos números: ${e.message}`); }
  temas[r.tema] = (temas[r.tema] || 0) + 1;
}
const comBrasil = R.filter(r => /pais=BR|vs=BR/.test(r.link)).map(r => r.n);
console.log(`\nTemas: ${Object.entries(temas).map(([t, n]) => `${t} ${n}`).join(' · ')}`);
console.log(`Roteiros com o Brasil no link: ${comBrasil.join(', ')} (${comBrasil.length})`);
console.log(`Base: data.js gerado em ${D.meta.geradoEm}, ${D.paises.length} países.`);
if (falhas) { console.log(`\n${falhas} falha(s).`); process.exit(1); }
console.log('\nOK: todos os números e links conferidos.');
