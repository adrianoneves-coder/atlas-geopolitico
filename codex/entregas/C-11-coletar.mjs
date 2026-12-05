import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';

const arquivo = nome => new URL(nome, import.meta.url);
const cache = arquivo('../../atlas/data/cache/recentes/');
const fontes = JSON.parse(await readFile(arquivo('C-11-fontes.json'), 'utf8'));
const atualizar = process.argv.includes('--refresh');
const offline = process.argv.includes('--offline');
if (offline && atualizar) throw new Error('Escolha --offline ou --refresh.');
await mkdir(cache, { recursive: true });
const hoje = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const consultas = new Map();

async function gravar(destino, dados) {
  const temporario = new URL(destino.href + '.' + randomUUID());
  await writeFile(temporario, JSON.stringify(dados, null, 2) + '\n');
  await rename(temporario, destino);
}

async function carregar(url, texto, formulario) {
  const nome = createHash('sha256').update(formulario ? url + '\n' + formulario : url).digest('hex') + '.json';
  const caminho = new URL(nome, cache);
  if (!atualizar) {
    try {
      const salvo = JSON.parse(await readFile(caminho, 'utf8'));
      if (!salvo.erro || offline) return salvo;
    }
    catch (erro) { if (erro.code !== 'ENOENT') throw erro; }
  }
  if (offline) throw new Error('Resposta ausente no cache.');
  let resposta;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(45000), ...(formulario ? { method: 'POST', body: new URLSearchParams(formulario) } : {}) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    resposta = { url, lidoEm: hoje, corpo: texto ? await r.text() : await r.json() };
  } catch (erro) {
    resposta = { url, lidoEm: hoje, erro: 'Falha na fonte (' + erro.message + ').' };
  }
  await gravar(caminho, resposta);
  return resposta;
}

async function consultar(url, texto = false, formulario = '') {
  const chave = url + formulario;
  if (!consultas.has(chave)) consultas.set(chave, carregar(url, texto, formulario));
  const resposta = await consultas.get(chave);
  if (resposta.erro) throw Object.assign(new Error(resposta.erro), { lidoEm: resposta.lidoEm });
  return resposta;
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


const mesNome = 'January February March April May June July August September October November December'.split(' ');
const dataIngles = /(\d{1,2}) (\w+) (\d{4})/;
function dataISO(texto) {
  const m = texto.match(dataIngles);
  const mes = m && mesNome.indexOf(m[2]) + 1;
  if (!mes) throw new Error('Data da decisão não reconhecida.');
  return m[3] + '-' + String(mes).padStart(2, '0') + '-' + m[1].padStart(2, '0');
}

function legivel(html) {
  return html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;|\u00a0/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
}

function achar(texto, re, motivo) {
  const m = texto.match(re);
  if (!m) throw new Error(motivo);
  return m;
}

function links(html, base) {
  return [...html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)]
    .filter(m => !/^(javascript:|#)/i.test(m[1]))
    .map(m => ({ url: new URL(m[1], base).href, titulo: legivel(m[2]) }));
}

async function primeiraPagina(html, base, teste) {
  const a = links(html, base).find(teste);
  if (!a) throw new Error('O índice da fonte não trouxe o comunicado esperado.');
  const r = await consultar(a.url, true);
  return { ...r, texto: legivel(r.corpo), documento: a.url };
}

function periodoEncerrado(periodo, corte) {
  const [ano, parte] = periodo.split('-');
  const mes = parte.startsWith('Q') ? Number(parte.slice(1)) * 3 : Number(parte);
  return new Date(Date.UTC(Number(ano), mes, 0)).toISOString().slice(0, 10) <= corte;
}

function periodoFred(dia, tipo) {
  return tipo === 'trimestre' ? dia.slice(0, 4) + '-Q' + Math.ceil(Number(dia.slice(5, 7)) / 3) : dia.slice(0, 7);
}

function tabelaFred(csv, fonte, corte) {
  const linhas = csv.trim().split(/\r?\n/);
  if (linhas.shift()?.trim() !== 'observation_date,' + fonte.coluna) throw new Error('Coluna FRED não reconhecida.');
  const obs = new Map();
  for (const linha of linhas) {
    const [dia, campo] = linha.split(',');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dia) || !/^-?\d+(?:\.\d+)?$/.test(campo)) continue;
    if (periodoEncerrado(periodoFred(dia, fonte.tipoPeriodo), corte)) obs.set(dia, numero(campo));
  }
  const dias = [...obs.keys()].sort().reverse();
  const variacao = ['GDPC1','CPIAUCNS'].includes(fonte.coluna);
  for (const dia of dias) {
    const anterior = (Number(dia.slice(0, 4)) - 1) + dia.slice(4);
    if (variacao && !obs.has(anterior)) continue;
    const valor = variacao ? Number(((obs.get(dia) / obs.get(anterior) - 1) * 100).toFixed(2)) : obs.get(dia);
    const periodo = periodoFred(dia, fonte.tipoPeriodo);
    let observacao = '';
    if (dia !== dias[0]) observacao = 'O índice mais recente (' + dias[0].slice(0, 7) + ') não tem base observada no mesmo mês do ano anterior.';
    if (fonte.coluna === 'GFDEGDQ188S') observacao = 'Dívida federal bruta dos EUA, incluindo títulos em contas do próprio governo. O mapa usa dívida do governo geral do FMI.';
    return { valor, periodo, observacao };
  }
  throw new Error('Sem observação que permita a comparação no período.');
}

async function lerNBS(fonte, html, lidoEm) {
  const criterios = { infl: /Consumer Price Index in /i, desemp: /National Economy /i, pib: /Preliminary Accounting Results of GDP/i };
  let comunicado;
  // Cada página reúne vários comunicados. O PIB pode estar em uma página anterior.
  for (let i = 0; i < 8 && !comunicado; i++) {
    const url = i ? new URL('index_' + i + '.html', fonte.url).href : fonte.url;
    const lista = i ? (await consultar(url, true)).corpo : html;
    comunicado = links(lista, url).find(a => criterios[fonte.indicador].test(a.titulo));
    if (!lista.includes('PressRelease') && !lista.includes('Latest Releases')) break;
  }
  if (!comunicado) throw new Error('Comunicado do NBS ausente do índice recente.');
  const pagina = await consultar(comunicado.url, true);
  const texto = legivel(pagina.corpo);
  const base = { documento: comunicado.url, lidoEm: pagina.lidoEm };
  if (fonte.indicador === 'pib') {
    const q = achar(texto, /GDP for the (First|Second|Third|Fourth) Quarter of (\d{4})/i, 'Trimestre do PIB não confirmado.');
    const trimestre = ['first','second','third','fourth'].indexOf(q[1].toLowerCase()) + 1;
    const tabela = achar(texto, /Growth Rate Y\/Y\s*\(%\)[\s\S]{0,160}?\bGDP\s+([-\d., ]+?)\s+Primary [Ii]ndustry/, 'Linha do PIB trimestral não reconhecida.');
    const celulas = tabela[1].trim().split(/\s+/);
    if (![2,4].includes(celulas.length)) throw new Error('Colunas do PIB trimestral não reconhecidas.');
    return { ...base, periodo: q[2] + '-Q' + trimestre, valor: numero(celulas[celulas.length / 2]) };
  }
  const anoPublicacao = achar(comunicado.url, /\/t(\d{4})(\d{2})\d{2}_/, 'Publicação sem data.');
  let mes, valor, observacao = '';
  if (fonte.indicador === 'infl') {
    const m = achar(texto, /In (\w+) (\d{4}), China[’']s Consumer Price Index \(CPI\) (increased|decreased|rose|fell) by ([\d.]+)\s*(?:%|percent) year on year/i, 'Variação anual do CPI não reconhecida.');
    mes = mesNome.indexOf(m[1]) + 1;
    if (!mes) throw new Error('Mês do CPI não confirmado.');
    valor = numero(m[4]) * (/decreased|fell/i.test(m[3]) ? -1 : 1);
    return { ...base, periodo: m[2] + '-' + String(mes).padStart(2, '0'), valor };
  }
  const m = achar(texto, /In (\w+), the (?:nationwide |national )?urban surveyed unemployment rate (?:was|stood at) ([\d.]+)\s*(?:percent|%)/i, 'Taxa mensal de desemprego urbano não reconhecida.');
  mes = mesNome.indexOf(m[1]) + 1;
  if (!mes) throw new Error('Mês do desemprego não confirmado.');
  const ano = Number(anoPublicacao[1]) - Number(mes > Number(anoPublicacao[2]));
  observacao = 'Pesquisa urbana nacional. Exclui áreas rurais e difere da taxa nacional de toda a força de trabalho de outros países.';
  return { ...base, periodo: ano + '-' + String(mes).padStart(2, '0'), valor: numero(m[2]), observacao };
}

function fracaoFed(s) {
  const m = /^(\d+)(?:-(\d+)\/(\d+))?$/.exec(s);
  if (!m) throw new Error('Limite da faixa do Fed não reconhecido.');
  return numero(m[1]) + (m[2] ? numero(m[2]) / numero(m[3]) : 0);
}

// O site público do BNR preenche os blocos de conteúdo com este mesmo formulário.
async function blocosBNR(html, url) {
  const slug = new URL(url).pathname.slice(1);
  const ids = [...html.matchAll(/class="block-wrapper"\s+id="(\d+)"/g)].map(m => m[1]);
  if (!ids.length) throw new Error('O portal do BNR não forneceu os blocos da publicação.');
  const blocos = await Promise.all(ids.map(bid => consultar('https://www.bnr.ro//blocks', true,
    new URLSearchParams({ bid, currentSlug: slug, cat_id: '' }).toString())));
  return blocos.map(r => r.corpo).join('\n');
}

async function jurosExterior(fonte, html, lidoEm) {
  const texto = legivel(html);
  let pagina;
  switch (fonte.formato) {
    case 'fomc': {
      const comunicados = links(html, fonte.url).map(a => a.url).filter(u => /pressreleases\/monetary\d{8}a\.htm$/.test(u)).sort().reverse();
      const url = comunicados.find(u => u.match(/monetary(\d{8})/)[1] <= lidoEm.replaceAll('-', ''));
      if (!url) throw new Error('Comunicado do FOMC ausente do calendário.');
      const nota = legivel((await consultar(url, true)).corpo);
      const m = achar(nota, /target range for the federal funds rate (?:at|to) ([\d/-]+) to ([\d/-]+) percent/i, 'Faixa-alvo não confirmada no comunicado.');
      const data = url.match(/monetary(\d{4})(\d{2})(\d{2})/);
      return { periodo: data.slice(1).join('-'), valor: fracaoFed(m[2]), documento: url, observacao: 'Faixa-alvo de ' + fracaoFed(m[1]) + '% a ' + fracaoFed(m[2]) + '%.' };
    }
    case 'bce': {
      const paginas = achar(html, /data-snippets='([^']+)'/, 'Listagem de decisões do BCE ausente.')[1].split(',');
      for (const caminho of paginas.slice(0, 2)) {
        const url = new URL(caminho, fonte.url).href;
        const lista = (await consultar(url, true)).corpo;
        if (!lista.includes('Monetary policy decisions')) continue;
        pagina = await primeiraPagina(lista, url, a => a.titulo === 'Monetary policy decisions');
        break;
      }
      if (!pagina) throw new Error('Comunicado do BCE ausente.');
      const m = achar(pagina.texto, /rates? on the deposit facility, the main refinancing operations and the marginal lending facility will [^.]{0,110}?(?:at|to) ([-\d.]+)%,/i, 'Taxa da facilidade de depósito não confirmada.');
      const d = achar(pagina.documento, /ecb\.mp(\d{2})(\d{2})(\d{2})/, 'Data do comunicado ausente.');
      return { periodo: '20' + d.slice(1).join('-'), valor: numero(m[1]), documento: pagina.documento, observacao: 'Facilidade de depósito do BCE (' + m[1] + '%), a taxa usada na série XM do BIS.' };
    }
    case 'cnb': {
      const m = achar(texto, /At its monetary policy meeting on (\d+ \w+ \d{4}) the CNB Bank Board [^.]{0,130}?two-week repo rate [^.]{0,40}?(?:at|to) ([\d.]+)%/i, 'Decisão da reunião do banco tcheco não reconhecida.');
      return { periodo: dataISO(m[1]), valor: numero(m[2]) };
    }
    case 'mnb': {
      pagina = await primeiraPagina(html, fonte.url, a => /^Press release on the Monetary Council meeting of \d/i.test(a.titulo));
      const m = achar(pagina.texto, /Central bank base rate\s+[\d.]+\s+(?:No change|[-+−]?\s*\d+(?:\.\d+)?)\s+([\d.]+)\s+O\/N/i, 'Nova taxa na tabela do MNB não reconhecida.');
      return { periodo: dataISO(achar(pagina.texto, /At its meeting on (\d+ \w+ \d{4})/i, 'Data da reunião ausente.')[1]), valor: numero(m[1]), documento: pagina.documento };
    }
    case 'riksbank': {
      pagina = await primeiraPagina(html, fonte.url, a => /\/\d{4}\/monetary-policy-decision-[\w-]+\/$/.test(a.url) && /Monetary policy decision/i.test(a.titulo));
      const m = achar(pagina.texto, /Policy rate\s+([-\d.,]+)\s*%\s+Applies from/i, 'Taxa da decisão sueca não reconhecida.');
      const dia = achar(pagina.texto, /Minutes of the Monetary Policy Meeting(?: on)? (\d+ \w+ \d{4})/i, 'A ata com o dia da reunião ainda não foi publicada.')[1];
      return { periodo: dataISO(dia), valor: numero(m[1].replace(',','.')), documento: pagina.documento };
    }
    case 'danmarks': {
      const x = achar(html, /<Cube time="([\d-]+)">\s*<Cube rate="([-\d,]+)"/, 'Mudança da taxa dinamarquesa não reconhecida.');
      const noticias = (await consultar(fonte.comunicados, true)).corpo;
      const urls = [...new Set(noticias.match(/https:\/\/www\.nationalbanken\.dk\/en\/news-and-knowledge\/press\/archive\/\d{4}\/interest-rate-[a-z-]+-\d{2}-\d{2}-\d{4}/g) || [])];
      for (const url of urls) {
        const data = url.slice(-10).split('-').reverse().join('-');
        if (data > x[1] || x[1].slice(0, 4) - data.slice(0, 4) > 1) continue;
        const nota = legivel((await consultar(url, true)).corpo);
        const m = nota.match(/with effect from (\d+ \w+ \d{4})/i);
        if (m && dataISO(m[1]) === x[1]) return { valor: numero(x[2].replace(',','.')), periodo: data, documento: url };
      }
      throw new Error('O XML informa a vigência, mas falta o comunicado com a data da decisão.');
    }
    case 'nbp':
      throw new Error(/incapsula|distil_referrer/i.test(html) ? 'O portal do NBP apresentou proteção anti-robô. A série diária do BIS não identifica o dia da decisão.' : 'O comunicado com a taxa e a data da decisão não foi identificado.');
    case 'bnr': {
      const lista = await blocosBNR(html, fonte.url);
      const pagina = await primeiraPagina(lista, fonte.url, a => /\/\d+-\d{4}-\d{2}-\d{2}-/.test(a.url) && /CA al BNR/i.test(a.titulo));
      const nota = legivel(await blocosBNR(pagina.corpo, pagina.documento));
      const m = achar(nota, /ratei dobânzii de politică monetară.{0,100}?la (?:nivelul de )?([\d,]+) la sută/i, 'Taxa de política monetária do BNR não reconhecida.');
      const d = achar(pagina.documento, /\/\d+-(\d{4}-\d{2}-\d{2})-/, 'Data da decisão do BNR ausente.');
      return { valor: numero(m[1].replace(',','.')), periodo: d[1], documento: pagina.documento };
    }
    default: throw new Error('Método de leitura da decisão desconhecido.');
  }
}

async function ler(fonte, { corpo, lidoEm }, pais) {
  if (fonte.formato === 'fred') return { ...tabelaFred(corpo, fonte, lidoEm), lidoEm };
  if (fonte.formato === 'nbs') return lerNBS(fonte, corpo, lidoEm);
  if (fonte.formato === 'lpr') {
    const ultima = corpo.records.filter(r => r.showDateCN <= lidoEm).sort((a,b) => b.showDateCN.localeCompare(a.showDateCN))[0];
    if (!ultima) throw new Error('Cotação realizada da LPR ausente.');
    return { valor: numero(ultima['1Y']), periodo: ultima.showDateCN, lidoEm, observacao: 'LPR de um ano, instrumento da série CN do BIS. Desde 02/11/2026 a recompra reversa de sete dias é leiloada a múltiplos preços e deixou de ter taxa fixa única. O relatório do banco central registra 1,25% na operação de um dia na mudança de regime.' };
  }
  if (fonte.formato === 'bis-divida') {
    const linhas = corpo.trim().split(/\r?\n/);
    const obs = linhas.slice(1).map(l => l.match(/,(20\d{2}-Q[1-4]),([\d.]+),A,/)).filter(Boolean).sort((a,b) => b[1].localeCompare(a[1]))[0];
    if (!obs || !periodoEncerrado(obs[1], lidoEm)) throw new Error('O BIS não retornou trimestre realizado nesta série.');
    return { valor: numero(obs[2]), periodo: obs[1], lidoEm, observacao: 'Crédito de todos os setores ao governo geral, a valor nominal e ajustado para quebras. A medida do BIS tem cobertura própria. A tabela do Ministério das Finanças consultada só cobre o governo central.' };
  }
  if (fonte.tipoPeriodo === 'decisão' && fonte.formato !== 'copom') return { ...await jurosExterior(fonte, corpo, lidoEm), lidoEm };
  if (fonte.formato === 'eurostat') {
    const geo = corpo.dimension.geo.category.index[(pais === 'zonaEuro' ? 'EA21' : fontes.UE.geografias[pais])];
    if (geo == null) throw new Error('Geografia ausente na série do Eurostat.');
    if (corpo.id.slice(-2).join(',') !== 'geo,time' || corpo.size.slice(0, -2).some(n => n !== 1)) {
      throw new Error('Dimensões inesperadas na resposta do Eurostat.');
    }
    const periodos = Object.entries(corpo.dimension.time.category.index).sort(([a], [b]) => b.localeCompare(a));
    for (const [periodo, pos] of periodos) {
      const indice = geo * corpo.size.at(-1) + pos;
      const valor = corpo.value[indice], marca = corpo.status?.[indice] || '';
      if (typeof valor !== 'number' || marca.includes('f') || !periodoEncerrado(periodo, lidoEm)) continue;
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

async function montar(pais, entradas) {
  const pares = await Promise.all(entradas.map(async ([id, fonte, caminho]) => {
    let obs, resposta;
    try {
      const json = ['copom', 'sgs', 'sidra', 'eurostat', 'lpr'].includes(fonte.formato);
      resposta = await consultar(fonte.url, !json);
      obs = await ler(fonte, resposta, pais);
    } catch (erro) {
      obs = { valor: null, periodo: null, lidoEm: erro.lidoEm ?? resposta?.lidoEm ?? null, observacao: erro.message };
    }
    return [id, { unidade: fonte.unidade, tipoPeriodo: fonte.tipoPeriodo, fonte: caminho, observacao: '', ...obs }];
  }));
  return Object.fromEntries(pares);
}

function europeias(pais) {
  const chave = pais === 'zonaEuro' || fontes.UE.zonaEuro.includes(pais) ? 'euro' : pais;
  return [['juros', fontes.UE.juros[chave], 'UE.juros.' + chave],
    ...Object.entries(fontes.UE.indicadores).map(([id, f]) => pais === 'zonaEuro' && id === 'pib'
      ? [id, fontes.UE.pibZonaEuro, 'UE.pibZonaEuro'] : [id, f, 'UE.indicadores.' + id])];
}

const paises = {};
for (const [pais, entradas] of Object.entries(fontes)) {
  if (pais !== 'UE') paises[pais] = await montar(pais, Object.entries(entradas).map(([id, f]) => [id, f, pais + '.' + id]));
}
for (const pais of Object.keys(fontes.UE.geografias)) paises[pais] = await montar(pais, europeias(pais));
const agregados = { zonaEuro: await montar('zonaEuro', europeias('zonaEuro')) };
const datas = Object.values({ ...paises, ...agregados }).flatMap(p => Object.values(p).map(v => v.lidoEm)).filter(Boolean);
if (!datas.length) throw new Error('Nenhuma resposta datada. O retrato anterior foi preservado.');
await gravar(arquivo('C-11-recentes.json'), { lidoEm: datas.sort().at(-1), paises, agregados });
