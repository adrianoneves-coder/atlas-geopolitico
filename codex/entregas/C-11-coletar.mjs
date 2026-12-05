import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';

const arquivo = nome => new URL(nome, import.meta.url);
const cache = arquivo('../../atlas/data/cache/recentes/');
const fontes = JSON.parse(await readFile(arquivo('C-11-fontes.json'), 'utf8'));
const atualizar = process.argv.includes('--refresh');
await mkdir(cache, { recursive: true });
const hoje = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const consultas = new Map();

async function gravar(destino, dados) {
  const temporario = new URL(destino.href + '.' + randomUUID());
  await writeFile(temporario, JSON.stringify(dados, null, 2) + '\n');
  await rename(temporario, destino);
}

async function carregar(url) {
  const nome = createHash('sha256').update(url).digest('hex') + '.json';
  const caminho = new URL(nome, cache);
  if (!atualizar) {
    try { return JSON.parse(await readFile(caminho, 'utf8')); }
    catch (erro) { if (erro.code !== 'ENOENT') throw erro; }
  }
  const r = await fetch(url, { signal: AbortSignal.timeout(45000) });
  if (!r.ok) throw new Error('HTTP ' + r.status + ' em ' + url);
  const resposta = { url, lidoEm: hoje, corpo: await r.json() };
  await gravar(caminho, resposta);
  return resposta;
}

function consultar(url) {
  if (!consultas.has(url)) consultas.set(url, carregar(url));
  return consultas.get(url);
}

function numero(valor) {
  if ((typeof valor !== 'string' && typeof valor !== 'number') || String(valor).trim() === '' || !Number.isFinite(Number(valor))) {
    throw new Error('A fonte não retornou um número nesta observação.');
  }
  return Number(valor);
}

function observacoesSGS(linhas, corte) {
  return linhas.map(linha => ({
    dia: linha.data.split('/').reverse().join('-'), valor: numero(linha.valor)
  })).filter(linha => linha.dia <= corte).sort((a, b) => b.dia.localeCompare(a.dia));
}

async function ler(fonte, pais) {
  const { corpo, lidoEm } = await consultar(fonte.url);
  if (fonte.formato === 'eurostat') {
    const geo = corpo.dimension.geo.category.index[fontes.UE.geografias[pais]];
    if (geo == null) throw new Error('Geografia ausente na série do Eurostat.');
    if (corpo.id.slice(-2).join(',') !== 'geo,time' || corpo.size.slice(0, -2).some(n => n !== 1)) {
      throw new Error('Dimensões inesperadas na resposta do Eurostat.');
    }
    const periodos = Object.entries(corpo.dimension.time.category.index).sort(([a], [b]) => b.localeCompare(a));
    for (const [periodo, pos] of periodos) {
      const indice = geo * corpo.size.at(-1) + pos;
      const valor = corpo.value[indice], marca = corpo.status?.[indice] || '';
      if (typeof valor !== 'number' || marca.includes('f')) continue;
      return { valor, periodo, lidoEm, observacao: marca ? 'Marca do Eurostat: ' + marca + '.' : '' };
    }
    throw new Error('Nenhuma observação realizada na janela consultada.');
  }
  if (fonte.formato === 'sgs') {
    const obs = observacoesSGS(corpo, lidoEm)[0];
    if (!obs) throw new Error('Sem observação até a data da leitura.');
    return { valor: obs.valor, periodo: obs.dia.slice(0, 7), lidoEm };
  }
  if (fonte.formato === 'sidra') {
    const serie = corpo[0].resultados[0].series[0].serie;
    const chave = Object.keys(serie).sort().at(-1);
    if (!/^\d{6}$/.test(chave)) throw new Error('Período do IBGE não reconhecido.');
    const ano = chave.slice(0, 4), parte = chave.slice(4);
    const periodo = fonte.tipoPeriodo === 'trimestre' ? ano + '-Q' + Number(parte) : ano + '-' + parte;
    const observacao = fonte.tipoPeriodo === 'trimestre móvel' ? 'Trimestre móvel encerrado no mês indicado.' : '';
    return { valor: numero(serie[chave]), periodo, observacao, lidoEm };
  }
  if (fonte.formato === 'copom') {
    const decisoes = await consultar(fonte.decisoes);
    const efetiva = await consultar(fonte.efetiva);
    const corte = [lidoEm, decisoes.lidoEm, efetiva.lidoEm].sort()[0];
    const reuniao = decisoes.corpo.conteudo.filter(r => r.DataInicioVigencia?.slice(0, 10) <= corte)
      .sort((a, b) => b.DataInicioVigencia.localeCompare(a.DataInicioVigencia))[0];
    if (!reuniao) throw new Error('Sem decisão em vigor na data da consulta.');
    const inicio = reuniao.DataInicioVigencia.slice(0, 10);
    const metas = observacoesSGS(corpo, corte).filter(r => r.dia >= inicio);
    const valor = numero(reuniao.MetaSelic);
    if (metas[0]?.valor !== valor) throw new Error('A SGS 432 não confirmou a meta vigente do Copom.');
    const diaria = observacoesSGS(efetiva.corpo, corte).find(r => metas.some(m => m.dia === r.dia && m.valor === valor));
    const observacao = diaria ? 'Em ' + diaria.dia + ', meta de ' + valor + '% e Selic efetiva anualizada de ' + diaria.valor + '% (SGS 1178).'
      : 'Sem taxa efetiva de um mesmo dia da vigência nas duas séries.';
    return { valor, periodo: reuniao.DataReuniaoCopom.slice(0, 10), observacao, lidoEm: corte };
  }
  throw new Error('Formato desconhecido para ' + pais + ': ' + fonte.formato);
}

const paises = {};
const escopos = Object.entries(fontes).filter(([codigo]) => codigo !== 'UE');
for (const pais of Object.keys(fontes.UE.geografias)) escopos.push([pais, fontes.UE.indicadores]);
for (const [pais, indicadores] of escopos) {
  paises[pais] = {};
  for (const [id, fonte] of Object.entries(indicadores)) {
    let obs;
    try { obs = await ler(fonte, pais); }
    catch (erro) { obs = { valor: null, periodo: null, observacao: erro.message }; }
    paises[pais][id] = { unidade: fonte.unidade, tipoPeriodo: fonte.tipoPeriodo, fonte: (fonte.formato === 'eurostat' ? 'UE.indicadores' : pais) + '.' + id, observacao: '', ...obs };
  }
}
const datas = Object.values(paises).flatMap(p => Object.values(p).map(v => v.lidoEm)).filter(Boolean);
await gravar(arquivo('C-11-recentes.json'), { lidoEm: datas.sort().at(-1) || hoje, paises });
