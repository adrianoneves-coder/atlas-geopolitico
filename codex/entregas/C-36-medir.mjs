import fs from 'node:fs/promises';
import vm from 'node:vm';
import { declaracoes, GRUPOS, WITS_ALIAS } from '../../atlas/tools/produtos.mjs';

const raiz = new URL('../../', import.meta.url);
const ler = caminho => fs.readFile(new URL(caminho, raiz), 'utf8');
const lerJson = async caminho => JSON.parse(await ler(caminho));
const numero = Number.isFinite;
const novoMapa = () => Object.create(null);
const soma = valores => valores.reduce((a, b) => a + b, 0);
const conta = (mapa, chave) => { mapa[chave] = (mapa[chave] ?? 0) + 1; };
const emContexto = (codigo, janela = {}) => {
  vm.runInNewContext(codigo, janela, { timeout: 5000 });
  return janela;
};

const [dados, codigo, dia, pagina, missao] = await Promise.all([
  ler('atlas/js/data.js'),
  ler('atlas/tools/build-data.mjs'),
  ler('atlas/jogo/dia.js'),
  ler('atlas/jogo/index.html'),
  ler('atlas/jogo/missoes/petroleo-1.json'),
]);
const atlas = emContexto(dados, { window: {} }).window.ATLAS;
const { paises, fluxos, produtos } = atlas;
const elegiveis = emContexto(dia).AtlasJogoDia.elegiveis(atlas);
const literal = nome => {
  const texto = codigo.match(new RegExp(`^const ${nome} = ([\\s\\S]*?);[ \\t]*(?://[^\\r\\n]*)?\\r?$`, 'm'))?.[1];
  if (!texto) throw new Error(`Constante ${nome} ausente no coletor.`);
  return vm.runInNewContext(`(${texto})`, {}, { timeout: 1000 });
};
const anosWits = literal('WITS_ANOS');
const anoMin = literal('ANO_MIN');
const fossil = literal('EN_FOSSIL');
const eletricidade = literal('EN_ELEC');
const setores = Object.keys(literal('SETORES')).length;
const wdi = Object.fromEntries(['fuelx', 'fuelm', 'exp', 'imp'].map(campo => {
  const indicador = codigo.match(new RegExp(`^  ${campo}: +\\['([^']+)'`, 'm'))?.[1];
  if (!indicador) throw new Error(`Indicador ${campo} ausente no coletor.`);
  return [campo, indicador];
}));
if (!pagina.includes('src="../js/data.js"') || !missao.includes('comb.saldo')) {
  throw new Error('O pacote ou o uso de combustíveis na missão mudou. Revise os recortes.');
}

const wits = p => WITS_ALIAS[p.a3] || p.a3;
const indicadorWits = lado => lado === 'x' ? 'XPRT-TRD-VL' : 'MPRT-TRD-VL';
const declarantes = paises.filter(p => numero(p.ano.parc));
const porAnoWits = novoMapa();
const consultas = { expTotal: [], impTotal: [], expSetoresMundo: [] };
for (const p of paises) {
  const ano = p.ano.parc;
  if (ano != null && !anosWits.includes(ano)) throw new Error(`Ano WITS inesperado em ${p.a2}.`);
  const rep = wits(p);
  for (const tentativa of anosWits) {
    consultas.expTotal.push(`${rep}-${tentativa}-XPRT-TRD-VL-all-Total`);
    if (tentativa !== ano) continue;
    conta(porAnoWits, ano);
    consultas.impTotal.push(`${rep}-${ano}-MPRT-TRD-VL-all-Total`);
    consultas.expSetoresMundo.push(`${rep}-${ano}-XPRT-TRD-VL-wld-all`);
    break;
  }
}
const declaracoesRotas = declaracoes(paises, fluxos);
const lotesProdutos = new Set([...declaracoesRotas.values()].map(d => {
  if (d.anoDiferente || !numero(d.ano)) throw new Error(`Ano ambíguo em ${d.k}.`);
  return `${wits(d.rep)}-${d.ano}-${indicadorWits(d.doExp ? 'x' : 'm')}`;
}));

// Sondagem registrada no relatório. É uma referência de escala para a projeção, não uma média amostral.
const exemplo = { parceiros: 235, produtos: 29, observacoes: 5760, produtosMundo: 29, linhasRetidas: 3291 };
const estimativa = {
  expTotal: declarantes.length * exemplo.parceiros,
  impTotal: declarantes.length * exemplo.parceiros,
  expSetoresMundo: declarantes.length * exemplo.produtosMundo,
  produtosRotas: lotesProdutos.size * exemplo.observacoes,
};
const comtrade = {
  declarantesPorAno: porAnoWits,
  coleta: {
    consultasWits: Object.fromEntries([
      ...Object.entries(consultas).map(([tipo, membros]) => [tipo, membros.length]),
      ['produtosRotas', lotesProdutos.size],
    ]),
    respostasExpTotalVaziasInferidas: consultas.expTotal.length - declarantes.length,
    amostraWitsBrasil2023: exemplo,
    observacoesWitsBaixadasEstimativaComRepeticoes: { ...estimativa, total: soma(Object.values(estimativa)) },
    observacoesWitsGuardadasEstimativaComRepeticoes:
      estimativa.expTotal + estimativa.impTotal + estimativa.expSetoresMundo + lotesProdutos.size * exemplo.linhasRetidas,
    witsProdutosRotasGuardadosEstimativa: lotesProdutos.size * exemplo.linhasRetidas,
    registrosOriginaisComtradeBaixadosDiretoDaApiWdi: 0,
    wdiIndicadores: wdi,
    wdiEconomiasNoCatalogo: 296,
    wdiPercentuaisCombustiveisEstimativaMaximaDeLinhas: 296 * 2,
    wdiTotaisOmcEstimativaMaximaDeLinhas: 296 * 2,
  },
  distribuido: {
    prod: { valores: 0, percentuais: 0 },
    parcExp: { valores: 0, valoresX: 0, percentuais: 0, percentuaisX: 0 },
    parcImp: { valores: 0, valoresX: 0, percentuais: 0, percentuaisX: 0 },
    fluxos: { valores: 0, valoresX: 0, percentuais: 0, percentuaisX: 0 },
    produtosRotas: { valores: 0, percentuais: 0, somasOutros: 0, rotasSemDivisao: 0 },
    comb: { x: 0, m: 0, xPct: 0, mPct: 0, saldo: 0, ano: 0 },
  },
};
const distribuido = comtrade.distribuido;
const originaisBilateral = new Set();
function rota(campo, de, para, lado, dados) {
  const t = distribuido[campo];
  t.valores++;
  originaisBilateral.add(`${de}:${para}:${lado}:${dados.ano}`);
  if (numero(dados.pct)) t.percentuais++;
  if (dados.x) {
    t.valoresX++;
    if (numero(dados.x.pct)) t.percentuaisX++;
    originaisBilateral.add(`${de}:${para}:x:${dados.x.ano}`);
  }
}
for (const p of paises) {
  for (const s of p.prod ?? []) {
    if (numero(s.v)) distribuido.prod.valores++;
    if (numero(s.pct)) distribuido.prod.percentuais++;
  }
  for (const r of p.parcExp ?? []) rota('parcExp', p.a2, r.a2, r.espelho ? 'm' : 'x', r);
  for (const r of p.parcImp ?? []) rota('parcImp', r.a2, p.a2, r.espelho ? 'x' : 'm', r);
  for (const campo of Object.keys(distribuido.comb)) {
    if (numero(campo === 'ano' ? p.ano.comb : p.comb?.[campo])) distribuido.comb[campo]++;
  }
}
for (const f of fluxos) rota('fluxos', f.de, f.para, f.espelho ? 'm' : 'x', f);
for (const r of Object.values(produtos.d)) {
  if (!Array.isArray(r)) {
    distribuido.produtosRotas.rotasSemDivisao++;
    continue;
  }
  const n = Math.floor(r.length / 3);
  distribuido.produtosRotas.valores += n;
  distribuido.produtosRotas.percentuais += n;
  if (r.length % 3 === 1) distribuido.produtosRotas.somasOutros++;
}
const totaisBens = paises.flatMap(p => ['exp', 'imp'].filter(k => numero(p[k]) && (
  p.espelho || numero(p.ano.parc) && p.ano[k] === p.ano.parc
)).map(campo => ({ pais: p.a2, campo, ano: p.ano[campo], espelhoPossivel: !!p.espelho,
  entraEmSaldo: numero(p.comb?.saldo) })));
const copias =
  distribuido.prod.valores + distribuido.produtosRotas.valores + originaisBilateral.size;
comtrade.distribuido.bilateraisOriginaisDistintos = originaisBilateral.size;
comtrade.distribuido.totaisBensProvenienciaAConferir = totaisBens;
const setoresJogo = soma(elegiveis.map(p => p.prod.filter(s => numero(s.v)).length));
const parcelasWitsPossiveis = totaisBens.filter(t => t.entraEmSaldo && !t.espelhoPossivel).length;
const parcelasEspelhoPossiveis = totaisBens.filter(t => t.entraEmSaldo && t.espelhoPossivel).length;
comtrade.cenarios = {
  limiteOriginalEstrito: 100_000,
  originaisWitsDistintosIdentificadosNoPacoteServido: copias,
  atlas: { copiasWitsIdentificadas: copias, totaisPossiveisWitsOuEspelho: totaisBens.length },
  jogoRecortado: {
    paisesDoDia: elegiveis.length,
    copiasWitsIdentificadas: setoresJogo,
    setoresMundoEstimativa: elegiveis.length * exemplo.produtosMundo,
    setoresMundoAte16PorDeclarante: elegiveis.length * setores,
    porcentagensWdiQueAlimentamSaldos: distribuido.comb.saldo * 2,
    parcelasWitsPossiveis, parcelasEspelhoPossiveis,
  },
  trilha1RecortadaAtual: {
    copiasWitsIdentificadas: 0,
    saldos: distribuido.comb.saldo,
    porcentagensWdiQueAlimentamSaldos: distribuido.comb.saldo * 2,
    parcelasWitsPossiveis, parcelasEspelhoPossiveis,
  },
};

const energia = { series: novoMapa(), valoresPorOrigem: novoMapa(), metadados: novoMapa() };
const ei = 'Energy Institute, Statistical Review 2025';
const shift = 'The Shift Data Portal, série de 2019';
const ember = 'Ember, edições global/europeia 2026 (inferência pelo ano)';
const elecIncerta = 'Ember 2026 ou Energy Institute 2025, origem por célula não confirmada';
const pcIncerta = 'EIA 2025 ou Energy Institute 2025, com população OWID 2024';
const ogColunas = ['oil_production', 'gas_production', 'oil_consumption', 'gas_consumption'];
function medida(campo, ano, colunas, origem, calculado = false) {
  const s = energia.series[campo] ??= { colunas, valores: 0, porAno: novoMapa(), porOrigem: novoMapa(), calculado };
  s.valores++;
  conta(s.porAno, ano);
  conta(s.porOrigem, origem);
  conta(energia.valoresPorOrigem, origem);
}
const metadado = (campo, valor) => { if (valor != null) conta(energia.metadados, campo); };
const chaveElec = new Map(Object.entries(eletricidade).map(([k, nome]) => [nome, k]));
for (const p of paises) {
  const e = p.en;
  if (!e) continue;
  for (const k of fossil) {
    const f = e[k];
    if (!f) continue;
    if (numero(f.p)) medida(`en.${k}.p`, f.pAno, [`${k}_production`],
      f.pVelho ? shift : ei);
    if (numero(f.c)) medida(`en.${k}.c`, f.cAno, [`${k}_consumption`], ei);
    if (numero(f.mundo)) medida(`en.${k}.mundo`, f.pAno, [`${k}_production`], ei, true);
    for (const campo of ['pAno', 'cAno', 'pVelho']) metadado(`en.${k}.${campo}`, f[campo]);
  }
  if (numero(e.og)) {
    const anos = [...new Set([e.oil.pAno, e.gas.pAno, e.oil.cAno, e.gas.cAno])].sort();
    medida('en.og', anos.join('+'), ogColunas, e.ogVelho ? 'Energy Institute 2025 + Shift 2019' : ei, true);
  }
  metadado('en.ogVelho', e.ogVelho);
  if (numero(e.pc)) medida('en.pc', e.pcAno, ['energy_per_capita'], pcIncerta);
  metadado('en.pcAno', e.pcAno);
  if (!e.elec) continue;
  const ano = e.elec.ano;
  const origem = ano === 2025 ? ember : elecIncerta;
  if (numero(e.elec.twh)) medida('en.elec.twh', ano, ['electricity_generation'], origem);
  if (numero(e.elec.limpa)) medida('en.elec.limpa', ano, ['low_carbon_share_elec'], origem);
  metadado('en.elec.ano', ano);
  for (const m of e.elec.mix) {
    const k = chaveElec.get(m.nome);
    if (!k) throw new Error(`Fonte elétrica inesperada: ${m.nome}.`);
    if (numero(m.pct)) medida(`en.elec.mix.${k}.pct`, ano, [`${k}_electricity`, 'electricity_generation'], origem, true);
    metadado('en.elec.mix.nome', m.nome);
  }
}
energia.total = soma(Object.values(energia.valoresPorOrigem));
energia.anoMinColetor = anoMin;

const resultado = { geradoEmAtlas: atlas.meta.geradoEm, paises: paises.length, comtrade, energia };

async function contarCache() {
  const base = 'atlas/data/cache/';
  async function opcional(caminho) {
    try { return await lerJson(base + caminho); }
    catch (erro) { if (erro.code === 'ENOENT') return null; throw erro; }
  }
  const distintos = new Set();
  const gruposCache = Object.fromEntries(Object.keys(consultas).concat('produtosRotas')
    .map(k => [k, { arquivos: 0, faltantes: 0, linhas: 0 }]));
  for (const [tipo, nomes] of Object.entries(consultas)) {
    for (const nome of nomes) {
      const cache = await opcional(`wits/${nome}.json`);
      const info = gruposCache[tipo];
      if (!cache) { info.faltantes++; continue; }
      info.arquivos++;
      const [rep, ano, lado] = nome.split('-');
      for (const [par, produto] of cache.rows) {
        info.linhas++;
        distintos.add(`${rep}:${ano}:${lado}:${par}:${produto}`);
      }
    }
  }
  for (const nome of lotesProdutos) {
    const cache = await opcional(`produtos/${nome}.json`);
    const info = gruposCache.produtosRotas;
    if (!cache) { info.faltantes++; continue; }
    info.arquivos++;
    const [rep, ano, lado] = nome.split('-');
    for (const [par, valores] of Object.entries(cache.linhas ?? {})) {
      for (const [i, v] of valores.entries()) {
        if (!numero(v)) continue;
        info.linhas++;
        distintos.add(`${rep}:${ano}:${lado}:${par}:${GRUPOS[i]?.[0] ?? 'Total'}`);
      }
    }
  }
  const wdiCache = {};
  for (const [k, indicador] of Object.entries(wdi)) {
    const cache = await opcional(`wb-${indicador}.json`);
    wdiCache[k] = cache?.rows.length ?? null;
  }
  return { wits: gruposCache, witsDistintosNosArquivosLidos: distintos.size, wdiLinhasGuardadas: wdiCache };
}

if (process.argv.includes('--cache')) {
  console.log(JSON.stringify(await contarCache(), null, 2));
} else {
  await fs.writeFile(new URL('C-36-contagens.json', import.meta.url), JSON.stringify(resultado, null, 2) + '\n');
  console.log(`C-36-contagens.json: ${paises.length} países, ${copias} observações WITS distintas identificadas e ${energia.total} valores de energia.`);
}
