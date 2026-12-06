import { mkdir, readFile, writeFile, rename } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { pathToFileURL } from 'node:url';
import { randomUUID } from 'node:crypto';
import { setTimeout as esperar } from 'node:timers/promises';

const BASE = 'https://wits.worldbank.org/API/V1/SDMX/V21/datasource/tradestats-trade';
const FONTE = 'https://wits.worldbank.org/witsapiintro.aspx';
const DATA = new URL('../../atlas/js/data.js', import.meta.url);
const CACHE = new URL('../../atlas/data/cache/produtos/', import.meta.url);
export const PRODUTOS = new URL('C-12-produtos.json', import.meta.url);
export const GRUPOS = new URL('C-12-grupos.json', import.meta.url);
const ALIAS = { TWN: 'OAS', ROU: 'ROM', COD: 'ZAR', TLS: 'TMP', SRB: 'SER', MNE: 'MNT', SDN: 'SUD' };
const hoje = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());

export async function json(arq) {
  return JSON.parse(await readFile(arq, 'utf8'));
}

export async function rotas() {
  const contexto = { window: {} };
  runInNewContext(await readFile(DATA, 'utf8'), contexto);
  const { paises, fluxos } = contexto.window.ATLAS;
  const pais = new Map(paises.map(p => [p.a2, p]));
  const pares = new Map();
  function adicionar(de, para, visao, total, espelho, anoGlobal) {
    const chave = de + '>' + para;
    const importacao = visao === 'importacao' ? !espelho : espelho;
    const declarante = importacao ? para : de;
    const parceiro = importacao ? de : para;
    const ano = anoGlobal ?? pais.get(declarante).ano?.parc ?? null;
    const lado = importacao ? 'importacao' : 'exportacao';
    if (!pares.has(chave)) pares.set(chave, []);
    const variantes = pares.get(chave);
    const igual = variantes.find(v => v.ano === ano && v.total === total &&
      v.espelho === espelho && v.declarante === declarante && v.lado === lado);
    if (igual) {
      igual.visoes.push(visao);
      return;
    }
    variantes.push({
      ano, total, espelho, declarante, lado, visoes: [visao],
      relatorWits: ALIAS[pais.get(declarante).a3] || pais.get(declarante).a3,
      parceiroWits: ALIAS[pais.get(parceiro).a3] || pais.get(parceiro).a3,
    });
  }
  for (const f of fluxos) adicionar(f.de, f.para, 'global', f.v, !!f.espelho, f.ano);
  for (const p of paises) {
    for (const f of p.parcExp || []) adicionar(p.a2, f.a2, 'exportacao', f.v, !!f.espelho);
    for (const f of p.parcImp || []) adicionar(f.a2, p.a2, 'importacao', f.v, !!f.espelho);
  }
  return new Map([...pares].sort(([a], [b]) => a.localeCompare(b)));
}

function consulta(v) {
  const indicador = v.lado === 'exportacao' ? 'XPRT-TRD-VL' : 'MPRT-TRD-VL';
  const relator = v.relatorWits.toLowerCase();
  const chave = [relator, v.ano, indicador].join('-');
  const url = BASE + '/reporter/' + relator + '/year/' + v.ano +
    '/partner/all/product/all/indicator/' + indicador + '?format=JSON';
  return { chave, url };
}

function lerSDMX(dados, grupos, variantes) {
  const estrutura = dados.structure?.dimensions;
  const dimensoes = estrutura?.series;
  const series = dados.dataSets?.[0]?.series;
  const ip = dimensoes?.findIndex(d => d.id === 'PARTNER');
  const ig = dimensoes?.findIndex(d => d.id === 'PRODUCTCODE');
  if (!series || !dimensoes || ip < 0 || ig < 0) throw new Error('Formato SDMX não reconhecido.');
  const anos = [...dimensoes, ...(estrutura.observation || [])].find(d => d.id === 'TIME_PERIOD');
  if (anos && (anos.values.length !== 1 || Number(anos.values[0].id) !== variantes[0].ano)) {
    throw new Error('A resposta WITS trouxe ano diferente do solicitado.');
  }
  const parceiros = new Set(variantes.map(v => v.parceiroWits));
  const porParceiro = {};
  for (const [chave, linha] of Object.entries(series)) {
    const indices = chave.split(':').map(Number);
    const parceiro = dimensoes[ip].values[indices[ip]]?.id;
    const grupo = dimensoes[ig].values[indices[ig]]?.id;
    if (!parceiros.has(parceiro) || (grupo !== 'Total' && !Object.hasOwn(grupos, grupo))) continue;
    const obs = Object.values(linha.observations || {});
    if (obs.length !== 1 || !Number.isFinite(obs[0][0]) || obs[0][0] < 0) continue;
    const setores = (porParceiro[parceiro] ||= {});
    if (Object.hasOwn(setores, grupo)) throw new Error('O WITS repetiu a combinação de parceiro e setor.');
    setores[grupo] = obs[0][0]; // milhares de US$
  }
  return porParceiro;
}

async function baixar(url, interpretar) {
  for (let tentativa = 0; ; tentativa++) {
    try {
      const resp = await fetch(url, { signal: AbortSignal.timeout(35000) });
      if ([400, 404].includes(resp.status)) return { porParceiro: {}, erro: 'WITS sem dados (HTTP ' + resp.status + ').' };
      if (!resp.ok) throw new Error('WITS respondeu HTTP ' + resp.status + '.');
      const dados = await resp.json();
      return { porParceiro: interpretar(dados) };
    } catch (erro) {
      if (tentativa === 2) throw erro;
      await esperar(1500 * (tentativa + 1));
    }
  }
}

async function lerCache({ chave, variantes }) {
  const arq = new URL(chave + '.json', CACHE);
  let cache;
  try { cache = await json(arq); } catch (erro) {
    if (erro.code !== 'ENOENT' && !(erro instanceof SyntaxError)) throw erro;
    return null;
  }
  if (!Array.isArray(cache?.parceiros) || !variantes.every(v => cache.parceiros.includes(v.parceiroWits))) return null;
  return cache.erro || cache.porParceiro ? cache : null;
}

async function lerLote({ chave, url, variantes, cache }, grupos, offline) {
  if (cache) return cache;
  if (offline) return { erro: 'Sem resposta WITS válida no cache.' };
  const arq = new URL(chave + '.json', CACHE);
  let resposta;
  try { resposta = await baixar(url, dados => lerSDMX(dados, grupos, variantes)); }
  catch (erro) { resposta = { erro: erro.message }; }
  const parceiros = [...new Set(variantes.map(v => v.parceiroWits))].sort();
  const registro = { ...resposta, parceiros, lidoEm: hoje() };
  const temp = new URL(arq.href + '.' + randomUUID());
  try {
    await writeFile(temp, JSON.stringify(registro));
    await rename(temp, arq);
  } catch (erro) {
    console.error('Não foi possível guardar o lote ' + chave + ': ' + erro.message);
  }
  return registro;
}

const bilhoes = v => v / 1e6;
const pct = (v, soma) => Math.round(v / soma * 1e6) / 1e4;
const difere = (a, b) => Math.abs(a - b) > b * 0.02;

function resultado(v, leitura, { grupos, reexportacoes }, url) {
  const { ano, total, espelho, declarante, lado, visoes } = v;
  const base = { ano, total, espelho, declarante, lado, visoes, ...(url ? { url } : {}) };
  const falta = observacao => ({ ...base, grupos: null, outros: null, observacao });
  if (ano == null) return falta('Ano da declaração ausente na base do Atlas.');
  if (leitura.erro) return falta(leitura.erro);
  const valores = leitura.porParceiro[v.parceiroWits];
  if (!valores) return falta('O WITS não retornou o parceiro no lado e ano da declaração.');
  const setores = Object.entries(valores)
    .filter(([grupo, valor]) => Object.hasOwn(grupos, grupo) && valor > 0)
    .sort(([a, va], [b, vb]) => vb - va || a.localeCompare(b));
  const soma = setores.reduce((n, [, valor]) => n + valor, 0);
  if (!soma) return falta('O WITS não publicou grupos com valor positivo nesse lado e ano.');
  const aviso = [];
  const reexportacao = lado === 'exportacao' ? reexportacoes?.[declarante] : null;
  if (reexportacao) aviso.push('O total de exportações na metodologia do declarante inclui reexportações. A consulta WITS não discrimina essa parcela da rota.');
  const totalWits = valores.Total == null ? null : bilhoes(valores.Total);
  if (difere(bilhoes(soma), total)) {
    if (totalWits == null) aviso.push('A soma dos setores diverge do Atlas. O WITS não retornou o total para esclarecer a diferença.');
    else if (difere(totalWits, total)) aviso.push('O total do WITS para o mesmo lado e ano também diverge do Atlas. Revisão da base é uma causa possível, não confirmada.');
    else aviso.push('O total do WITS bate com o Atlas, mas a soma dos setores diverge. O WITS não identificou a diferença como um setor separado.');
  }
  const valorOutros = setores.slice(5).reduce((n, [, valor]) => n + valor, 0);
  const basePct = totalWits > 0 && Math.abs(bilhoes(soma) / totalWits - 1) <= 0.01 ? totalWits : bilhoes(soma);
  const medida = v => ({
    v: bilhoes(v), pct: pct(bilhoes(v), basePct),
    ...(basePct !== totalWits ? { pctTotalAtlas: pct(bilhoes(v), total) } : {}),
  });
  return {
    ...base, lidoEm: leitura.lidoEm, totalWits, basePct, ...(reexportacao ? { reexportacao } : {}),
    grupos: setores.slice(0, 5).map(([grupo, v]) => ({ grupo, ...medida(v) })),
    outros: medida(valorOutros),
    observacao: aviso.join(' '),
  };
}

export async function coletar({ refresh = false, offline = false, amostra = false } = {}) {
  if (refresh && offline) throw new Error('Escolha --refresh ou --offline.');
  const inicio = Date.now();
  const catalogo = await json(GRUPOS);
  const { grupos } = catalogo;
  const pares = await rotas();
  const amostras = new Set(['BR>CN', 'CN>US', 'DE>FR', 'NG>IN', 'AF>PK']);
  if (amostra) for (const chave of pares.keys()) if (!amostras.has(chave)) pares.delete(chave);
  const lotes = new Map();
  for (const variantes of pares.values()) for (const v of variantes) {
    if (v.ano == null) continue;
    const { chave, url } = consulta(v);
    if (!lotes.has(chave)) lotes.set(chave, { chave, url, variantes: [] });
    lotes.get(chave).variantes.push(v);
  }
  await mkdir(CACHE, { recursive: true });
  const fila = [...lotes.values()];
  if (!refresh) {
    await Promise.all(fila.map(async lote => { lote.cache = await lerCache(lote); }));
    const faltam = fila.filter(lote => !lote.cache || lote.cache.erro).length;
    if (faltam > Math.max(1, Math.floor(fila.length * 0.02))) {
      throw new Error('Cache insuficiente para os produtos WITS (' + faltam + '/' + fila.length +
        ' lotes sem resposta válida). Rode com --refresh para preencher o cache.');
    }
  }
  const leituras = new Map();
  async function lerFila() {
    for (let lote; (lote = fila.shift()); ) {
      leituras.set(lote.chave, await lerLote(lote, grupos, offline));
      if (leituras.size % 25 === 0) console.error('WITS: ' + leituras.size + '/' + lotes.size);
    }
  }
  await Promise.all([lerFila(), lerFila()]);
  const itens = Object.fromEntries([...pares].map(([id, variantes]) => {
    const lista = variantes.map(v => {
      const { chave, url } = consulta(v);
      return resultado(v, leituras.get(chave), catalogo, v.ano != null ? url : null);
    });
    return [id, lista.length === 1 ? lista[0] : { declaracoes: lista }];
  }));
  const datas = [...leituras.values()].map(l => l.lidoEm).filter(Boolean).sort();
  const fonte = { nome: 'Banco Mundial · WITS (UN Comtrade)', url: FONTE, tipo: 'agência internacional' };
  const dados = { lidoEm: datas.at(-1) || null, fonte, pares: itens };
  console.error('WITS: ' + lotes.size + ' lotes em ' + ((Date.now() - inicio) / 1000).toFixed(1) + ' s.');
  return dados;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const args = new Set(process.argv.slice(2));
    const dados = await coletar({ refresh: args.has('--refresh'), offline: args.has('--offline'), amostra: args.has('--amostra') });
    if (args.has('--amostra')) console.log(JSON.stringify(dados, null, 2));
    else {
      const { pares, ...cabecalho } = dados;
      const linhas = Object.entries(pares).map(([id, p]) => '    ' + JSON.stringify(id) + ': ' + JSON.stringify(p));
      const texto = JSON.stringify(cabecalho, null, 2).slice(0, -2) + ',\n  "pares": {\n' + linhas.join(',\n') + '\n  }\n}\n';
      const temp = new URL(PRODUTOS.href + '.' + randomUUID());
      await writeFile(temp, texto);
      await rename(temp, PRODUTOS);
    }
  } catch (erro) {
    console.error(erro.message);
    process.exitCode = 1;
  }
}

