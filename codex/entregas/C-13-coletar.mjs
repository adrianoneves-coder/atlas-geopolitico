import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { inflateRawSync } from 'node:zlib';
import { runInNewContext } from 'node:vm';
import { pathToFileURL } from 'node:url';
import { randomUUID } from 'node:crypto';
import { setTimeout as esperar } from 'node:timers/promises';

const ATLAS = new URL('../../atlas/', import.meta.url);
const CACHE = new URL('data/cache/conflitos/', ATLAS);
export const SAIDA = new URL('C-13-conflitos.json', import.meta.url);
const UCDP = 'https://ucdp.uu.se/downloads/';
const ACNUR = 'https://api.unhcr.org/population/v1/population/';
const LICENCA = 'https://creativecommons.org/licenses/by/4.0/';
const ARTIGO = 'Davies, S., Pettersson, T. e Öberg, M. (2026). Organized violence 1989–2025, and violent political protests. Journal of Peace Research. https://doi.org/10.1093/jopres/xjag046';
const CITA_CAND = 'Hegre, H., Croicu, M., Eck, K. e Högbladh, S. (2020). Introducing the UCDP Candidate Events Dataset. Research & Politics. https://doi.org/10.1177/2053168020935257';
const CAND_BOOK = UCDP + 'candidateged/ucdp-candidate-codebook1.5.pdf';
const fixa = (nome, zip, book, citacao) => ({ nome, url: UCDP + zip, codebook: UCDP + book, versao: '26.1', licenca: LICENCA, citacao: [ARTIGO, citacao] });
const FONTES = {
  ged: fixa('UCDP Georeferenced Event Dataset (GED)', 'ged/ged261-csv.zip', 'ged/ged261.pdf', 'Sundberg, R. e Melander, E. (2013). Introducing the UCDP Georeferenced Event Dataset. Journal of Peace Research 50(4).'),
  acd: fixa('UCDP/PRIO Armed Conflict Dataset', 'ucdpprio/ucdp-prio-acd-261-csv.zip', 'ucdpprio/ucdp-prio-acd-261.pdf', 'Gleditsch, N. P., Wallensteen, P., Eriksson, M., Sollenberg, M. e Strand, H. (2002). Armed Conflict 1946–2001: A New Dataset. Journal of Peace Research 39(5).'),
  naoEstatal: fixa('UCDP Non-State Conflict Dataset', 'nsos/ucdp-nonstate-261-csv.zip', 'nsos/ucdp-nonstate-261.pdf', 'Sundberg, R., Eck, K. e Kreutz, J. (2012). Introducing the UCDP Non-State Conflict Dataset. Journal of Peace Research 49(2).'),
  unilateral: fixa('UCDP One-sided Violence Dataset', 'nsos/ucdp-onesided-261-csv.zip', 'nsos/ucdp-onesided-261.pdf', 'Eck, K. e Hultman, L. (2007). Violence Against Civilians in War. Journal of Peace Research 44(2).'),
  acnur: { nome: 'UNHCR Refugee Population Statistics Database', url: ACNUR, codebook: 'https://api.unhcr.org/docs/refugee-statistics.html', versao: 'API v1', licenca: LICENCA, citacao: ['UNHCR Refugee Population Statistics Database'] },
};

// Países da curadoria, em ordem de comparação com a marca atual do Atlas.
export const RECORTES = {
  'russia-ucrania': { paises: ['UA', 'RU'], ucdp: [13243] },
  'israel-palestina': { paises: ['PS', 'IL'], ucdp: [234] },
  'israel-libano': { paises: ['LB', 'IL'], ucdp: [426] },
  'ira-israel-eua': { paises: ['IR', 'IL', 'US'], ucdp: [16905] },
  sudao: { paises: ['SD'], ucdp: [309, 16712, 480] },
  iemen: { paises: ['YE'], ucdp: [230, 14623] },
  sahel: { paises: ['ML', 'BF', 'NE'], ucdp: [360, 11347, 16038, 14113, 13639, 430, 14864, 13968] },
  'nigeria-lago-chade': { paises: ['NG', 'TD', 'CM', 'NE'], ucdp: [13641, 297, 1850, 13884, 506, 119, 4378], recorte506: 475 },
  etiopia: { paises: ['ET'], ucdp: [16069, 267, 413, 474] },
  'rdc-leste': { paises: ['CD'], ucdp: [283, 14692, 16179, 16101, 14745, 506], recorte506: 490 },
  somalia: { paises: ['SO'], ucdp: [337] },
  mianmar: { paises: ['MM'], ucdp: [222, 223, 221, 488] },
  'paquistao-afeganistao': { paises: ['PK', 'AF'], ucdp: [404, 325, 11639, 333] },
  siria: { paises: ['SY'], ucdp: [4409, 150] },
  haiti: { paises: ['HT'], ucdp: [381, 70, 16265] },
  'crime-america-latina': { paises: ['MX', 'CO', 'EC', 'BR'], ucdp: [107, 16799, 14532, 13737, 35, 289, 16082, 4294, 16339, 49, 22, 13972] },
  caxemira: { paises: ['IN', 'PK'], ucdp: [] },
};
const EXTRA = 'ira-violencia-unilateral';
const CASOS = { ...RECORTES, [EXTRA]: { paises: ['IR'], ucdp: [709] } };
const CURADOS = new Set(Object.values(CASOS).flatMap(c => c.ucdp));
const CAXEMIRA = /^India:\s*Kashmir$/i;
const ALIAS = { 'DR Congo (Zaire)': 'CD', 'Congo': 'CG', 'Yemen (North Yemen)': 'YE',
  'Russia (Soviet Union)': 'RU', 'Myanmar (Burma)': 'MM', 'Ivory Coast': 'CI', Turkey: 'TR',
  'Bosnia-Herzegovina': 'BA', 'United States of America': 'US', 'Vietnam (North Vietnam)': 'VN' };
const agora = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());
export const deslocarMes = (mes, delta) => {
  const [ano, m] = mes.split('-').map(Number);
  return new Date(Date.UTC(ano, m - 1 + delta, 1)).toISOString().slice(0, 7);
};
const janela = (fim, n) => Array.from({ length: n }, (_, i) => deslocarMes(fim, i - n + 1));
const ordem = (a, b) => a - b;
const inteiro = s => /^\d+$/.test(String(s ?? '')) ? Number(s) : null;
const limpo = s => /^(?:NA|N\/A|NULL)?$/i.test(s ?? '') ? null : s.trim();
const lista = s => limpo(s)?.split(/,\s+/).filter(Boolean) || [];
const vazio = () => ({ best: 0, low: 0, high: 0, civis: 0, eventos: 0 });

export async function atlas() {
  const contexto = { window: {} };
  runInNewContext(await readFile(new URL('js/data.js', ATLAS), 'utf8'), contexto);
  return contexto.window.ATLAS;
}

function* csv(texto) {
  texto = texto.replace(/^\uFEFF/, '');
  let cab, valores = [], inicio = 0, aspas = false;
  for (let i = 0; i <= texto.length; i++) {
    const c = texto[i];
    if (c === '"') {
      if (aspas && texto[i + 1] === '"') i++;
      else aspas = !aspas;
    }
    if (aspas || (c !== ',' && c !== '\n' && c !== undefined)) continue;
    let campo = texto.slice(inicio, i);
    if (campo.endsWith('\r')) campo = campo.slice(0, -1);
    if (campo.startsWith('"')) campo = campo.slice(1, -1).replace(/""/g, '"');
    valores.push(campo);
    inicio = i + 1;
    if (c === ',') continue;
    if (!cab) cab = valores;
    else if (valores.length > 1) {
      if (valores.length !== cab.length) throw new Error('CSV com número inesperado de colunas.');
      yield Object.fromEntries(cab.map((nome, idx) => [nome, valores[idx]]));
    }
    valores = [];
  }
  if (aspas) throw new Error('CSV terminou com campo entre aspas aberto.');
}

function csvZip(buf) {
  const fim = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6]));
  if (fim < 0 || fim + 22 > buf.length) throw new Error('Arquivo ZIP sem diretório.');
  let pos = buf.readUInt32LE(fim + 16);
  const n = buf.readUInt16LE(fim + 10);
  for (let i = 0; i < n; i++) {
    if (buf.readUInt32LE(pos) !== 0x02014b50) throw new Error('Diretório ZIP inválido.');
    const nome = buf.readUInt16LE(pos + 28), extra = buf.readUInt16LE(pos + 30), comentario = buf.readUInt16LE(pos + 32);
    if (buf.toString('utf8', pos + 46, pos + 46 + nome).endsWith('.csv')) {
      const tamanho = buf.readUInt32LE(pos + 20), local = buf.readUInt32LE(pos + 42), metodo = buf.readUInt16LE(pos + 10);
      if (buf.readUInt32LE(local) !== 0x04034b50) throw new Error('Entrada CSV inválida no ZIP.');
      const inicio = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
      const dados = buf.subarray(inicio, inicio + tamanho);
      if (dados.length !== tamanho) throw new Error('CSV truncado dentro do ZIP.');
      if (metodo === 0) return dados.toString('utf8');
      if (metodo === 8) return inflateRawSync(dados).toString('utf8');
      throw new Error('Método ZIP não suportado: ' + metodo);
    }
    pos += 46 + nome + extra + comentario;
  }
  throw new Error('Nenhum CSV no ZIP.');
}

async function baixar(url) {
  for (let tentativa = 0; ; tentativa++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(180000) });
      if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { status: r.status });
      return Buffer.from(await r.arrayBuffer());
    } catch (erro) {
      if (tentativa >= 1 || erro.status === 404) throw erro;
      await esperar(1400);
    }
  }
}

function fonteCache(modo) {
  const medidas = [];
  async function obter(chave, url, converter) {
    const arq = new URL('v1-' + chave + '.json', CACHE);
    let anterior;
    try { anterior = JSON.parse(await readFile(arq, 'utf8')); } catch (erro) {
      if (erro.code !== 'ENOENT' && !(erro instanceof SyntaxError)) throw erro;
    }
    if (anterior && anterior.url === url && !modo.refresh) return anterior;
    if (modo.offline) return { url, erro: 'Fonte ausente no cache.' };
    const inicio = Date.now();
    try {
      const bytes = await baixar(url);
      const dados = converter(bytes);
      const registro = { url, lidoEm: agora(), bytes: bytes.length, dados };
      const temp = new URL(arq.href + '.' + randomUUID());
      await writeFile(temp, JSON.stringify(registro));
      await rename(temp, arq);
      medidas.push({ chave, bytes: bytes.length, segundos: (Date.now() - inicio) / 1000 });
      return registro;
    } catch (erro) {
      console.error(chave + ': ' + erro.message);
      if (anterior?.dados && anterior.url === url) return { ...anterior, aviso: erro.message };
      const falha = { url, erro: erro.message };
      if (erro.status === 404) await writeFile(arq, JSON.stringify(falha));
      return falha;
    }
  }
  return { obter, medidas };
}

function somar(total, x) {
  for (const k of Object.keys(total)) total[k] += x[k];
}

const COLUNAS = ['relid', 'id', 'conflict_new_id', 'type_of_violence', 'deaths_civilians', 'date_start', 'country_id',
  'best', 'low', 'high', 'country', 'conflict_name', 'conflict_dset_id', 'latitude', 'longitude'];

function* eventosValidos(texto) {
  let linhas = 0;
  for (const r of csv(texto)) {
    if (!linhas++ && !COLUNAS.every(k => k in r)) throw new Error('Colunas de eventos do UCDP ausentes.');
    const id = inteiro(r.conflict_new_id), cid = inteiro(r.country_id), mes = r.date_start.slice(0, 7);
    if (id == null || cid == null || !/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) continue;
    if (CURADOS.has(id) || cid === 652 || CAXEMIRA.test(r.conflict_name)) yield r;
  }
  if (!linhas) throw new Error('Arquivo de eventos vazio.');
}

function lerCandidatos(texto) {
  return [...eventosValidos(texto)].map(r => Object.fromEntries(COLUNAS.map(k => {
    const valor = r[k];
    if (k === 'date_start') return [k, valor.slice(0, 7)];
    if ((k === 'latitude' || k === 'longitude') && valor.trim() && Number.isFinite(Number(valor))) {
      return [k, String(Math.floor(Number(valor)))];
    }
    return [k, valor];
  })));
}

function lerEventos(linhas, candidato) {
  const codigos = {}, mensal = {}, malhas = {}, local = {};
  for (const r of linhas) {
    const id = Number(r.conflict_new_id), cid = Number(r.country_id), mes = r.date_start.slice(0, 7);
    local[cid] = r.country;
    const tipo = Number(r.type_of_violence);
    const meta = codigos[id] ||= { tipos: {}, paises: [] };
    const t = meta.tipos[tipo] ||= { nomes: [], idsBase: [], periodo: mes };
    if (mes >= t.periodo) {
      if (mes > t.periodo) t.nomes = [];
      if (!t.nomes.includes(r.conflict_name)) t.nomes.push(r.conflict_name);
      t.periodo = mes;
    }
    const idBase = inteiro(r.conflict_dset_id);
    if (idBase != null && !t.idsBase.includes(idBase)) t.idsBase.push(idBase);
    if (!meta.paises.includes(cid)) meta.paises.push(cid);
    const best = inteiro(r.best), low = inteiro(r.low), high = inteiro(r.high), civis = inteiro(r.deaths_civilians);
    if ([best, low, high, civis].includes(null)) throw new Error('Contagem de mortes ilegível no código ' + id + '.');
    const v = { best, low, high, civis, eventos: 1 };
    const chave = id + ':' + cid;
    const ponto = (mensal[mes] ||= {})[chave] ||= vazio();
    somar(ponto, v);
    if (!candidato || !r.latitude?.trim() || !r.longitude?.trim()) continue;
    const lat = Number(r.latitude), lng = Number(r.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat >= 90 || lng < -180 || lng > 180) continue;
    const celula = [Math.floor(lat), Math.floor(lng === 180 ? -180 : lng)].join(':');
    const mapa = (malhas[mes] ||= {})[chave] ||= {};
    const grade = mapa[celula] ||= { best: 0, eventos: 0 };
    somar(grade, v);
  }
  return { codigos, mensal, malhas, local };
}

function lerPartes(texto, tipo) {
  const porId = {}, porLegado = {};
  let linhas = 0;
  for (const r of csv(texto)) {
    if (!linhas++ && !('conflict_id' in r && 'year' in r && 'version' in r)) throw new Error('Tabela anual do UCDP sem as colunas esperadas.');
    if (r.version !== '26.1') throw new Error('A versão da tabela não é 26.1.');
    const id = inteiro(r.conflict_id), ano = inteiro(r.year);
    if (id == null || ano == null) continue;
    const nomeA = tipo === 3 ? r.actor_name : tipo === 2 ? r.side_a_name : r.side_a;
    const nomeB = tipo === 3 ? 'Civis' : tipo === 2 ? r.side_b_name : r.side_b;
    const d = {
      idBase: id, tipoViolencia: tipo, ano, local: r.location,
      tipo: inteiro(r.type_of_conflict),
      incompatibilidade: { '1': 'território', '2': 'governo', '3': 'governo e território' }[r.incompatibility] || null,
      territorio: limpo(r.territory_name), inicio: limpo(r.start_date), inicioEpisodio: limpo(r.start_date2),
      precisaoInicio: inteiro(r.start_prec), precisaoEpisodio: inteiro(r.start_prec2),
      ladoA: tipo === 1 ? lista(nomeA) : [nomeA].filter(Boolean),
      ladoB: tipo === 1 ? lista(nomeB) : [nomeB].filter(Boolean),
      apoioA: lista(r.side_a_2nd), apoioB: lista(r.side_b_2nd),
      ...(tipo === 2 ? { organizacao: inteiro(r.org) } : {}),
      ...(tipo === 3 ? { governo: r.is_government_actor === '1' } : {}),
    };
    if (!porId[id] || ano >= porId[id].ano) porId[id] = d;
    const legado = inteiro(tipo === 3 ? r.actor_id : r.dyad_id);
    if (legado != null && (!porLegado[legado] || ano >= porLegado[legado].ano)) porLegado[legado] = d;
  }
  if (!linhas) throw new Error('Tabela anual do UCDP vazia.');
  return { porId, porLegado };
}

function hrefs(texto) {
  return [...new Set([...texto.matchAll(/href=["']([^"']*\/GEDEvent_v[0-9_]+\.csv)["']/gi)].map(m => new URL(m[1], UCDP).href))]
    .flatMap(url => {
      const m = /_v(\d{2})_(?:01_\d{2}_(\d{2})|0_(\d{1,2}))\.csv$/i.exec(url);
      if (!m) return [];
      const ano = 2000 + Number(m[1]), mes = Number(m[2] || m[3]);
      return [{ url, ano, mes, acumulado: !!m[2], versao: url.split('_v').at(-1).slice(0, -4).replaceAll('_', '.') }];
    });
}

async function candidatos(obter, limite) {
  const sites = await Promise.all([
    obter('catalogo', UCDP, b => hrefs(b.toString('utf8'))),
    obter('catalogo-historico', UCDP + 'olddw.html', b => hrefs(b.toString('utf8'))),
  ]);
  const versoes = [...new Map(sites.flatMap(s => s.dados || []).map(v => [v.url, v])).values()];
  const porMes = new Map(), fontes = [], falhas = [], lotes = [];
  const fimAno = Number(limite.slice(0, 4));
  const ultimoMes = Number(limite.slice(5));
  async function ler(v) {
    const r = await obter('lote-cand-' + v.versao, v.url, b => lerCandidatos(b.toString('utf8')));
    if (!r.dados) { falhas.push(v.versao + ': ' + r.erro); return false; }
    fontes.push({ versao: v.versao, url: v.url, lidoEm: r.lidoEm, bytes: r.bytes, ...(r.aviso ? { aviso: r.aviso } : {}) });
    lotes.push({ ...v, eventos: r.dados });
    for (let m = v.acumulado ? 1 : v.mes; m <= v.mes; m++) {
      const mes = v.ano + '-' + String(m).padStart(2, '0');
      porMes.set(mes, { versao: v.versao });
    }
    return true;
  }
  for (let ano = 2025; ano <= fimAno; ano++) {
    const disponiveis = versoes.filter(v => v.ano === ano && (ano !== fimAno || v.mes <= ultimoMes)).sort((a, b) => b.mes - a.mes);
    let fechado = 0;
    for (const v of disponiveis.filter(x => x.acumulado)) {
      if (await ler(v)) { fechado = v.mes; break; }
    }
    for (const v of disponiveis.filter(x => !x.acumulado && x.mes > fechado)) {
      const mes = v.ano + '-' + String(v.mes).padStart(2, '0');
      if (!porMes.has(mes)) await ler(v);
    }
  }
  const registros = new Map();
  for (const lote of lotes.sort((a, b) => a.ano - b.ano || a.mes - b.mes)) for (const r of lote.eventos) {
    const chave = r.relid || r.id;
    if (chave && porMes.has(r.date_start)) registros.set(chave, r);
  }
  const dados = lerEventos(registros.values(), true);
  for (const mes of porMes.values()) mes.dados = dados;
  return { porMes, fontes, falhas, sites };
}

function mesTotal(mes, codigos, aceita, base) {
  const total = vazio();
  for (const [chave, v] of Object.entries(base?.mensal[mes] || {})) {
    const [id, cid] = chave.split(':').map(Number);
    if (codigos.has(id) && aceita(id, cid)) somar(total, v);
  }
  return total;
}
const codigosDa = bases => new Set(bases.flatMap(b => Object.keys(b?.codigos || {}).map(Number)));
function mapaPaises(baseAtlas, bases) {
  const nome = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  const tradutor = new Intl.DisplayNames('en', { type: 'region' });
  const porNome = new Map(baseAtlas.paises.map(p => [nome(tradutor.of(p.a2)), p.a2]));
  return Object.fromEntries(bases.flatMap(b => Object.entries(b?.local || {})).map(([id, rotulo]) =>
    [id, ALIAS[rotulo] || porNome.get(nome(rotulo)) || null]));
}

function dadosPartes(id, fontesMeta, tabelas) {
  const dados = [];
  for (const tipo of [1, 2, 3]) {
    const m = fontesMeta.map(b => b?.codigos[id]?.tipos[tipo]).filter(Boolean);
    const tabela = tabelas[tipo];
    const chaves = tipo === 1 ? [id] : [id, ...m.flatMap(t => t.idsBase)];
    // Sem tipo conferido nos eventos, um código de outra tabela pode ser um identificador legado diferente.
    const linha = (tipo === 1 || m.length) && tabela?.dados?.porId[id]?.idBase === id
      ? tabela.dados.porId[id] : m.length ? chaves.slice(1).map(k => tabela?.dados?.porLegado[k]).find(Boolean) : null;
    if (linha) dados.push({ id, ...linha });
  }
  return dados;
}

async function refugio(pais, obter) {
  const url = ACNUR + '?coo=' + pais.a3 + '&cf_type=ISO';
  const registro = await obter('acnur-' + pais.a3, url, bytes => {
    const json = JSON.parse(bytes.toString('utf8'));
    if (!Array.isArray(json.items) || json.maxPages > 1) throw new Error('Resposta do ACNUR não agregada por ano.');
    const filtrados = json.items.filter(r => r.coo_iso === pais.a3 && r.coa_iso === '-' && Number.isInteger(Number(r.year)))
      .sort((a, b) => Number(b.year) - Number(a.year));
    const r = filtrados.find(x => inteiro(x.refugees) != null || inteiro(x.idps) != null);
    return { ano: r ? Number(r.year) : null, refugiados: inteiro(r?.refugees), internos: inteiro(r?.idps) };
  });
  const dados = registro.dados || { ano: null, refugiados: null, internos: null };
  return {
    pais: pais.a2, ...dados, url, lidoEm: registro.lidoEm || null,
    ...(registro.erro ? { observacao: 'ACNUR: ' + registro.erro } :
      dados.refugiados == null || dados.internos == null ? { observacao: 'ACNUR sem uma ou ambas as contagens neste recorte.' } : {}),
  };
}

export async function mapaContornos(baseAtlas) {
  const contexto = {};
  runInNewContext(await readFile(new URL('vendor/topojson-client.min.js', ATLAS), 'utf8'), contexto);
  const t = JSON.parse(await readFile(new URL('vendor/countries-110m.json', ATLAS), 'utf8'));
  const feicoes = contexto.topojson.feature(t, t.objects.countries).features;
  const ids = new Map(feicoes.filter(f => f.id != null).map(f => [Number(f.id), f.geometry]));
  return new Map(baseAtlas.paises.map(p => [p.a2, ids.get(Number(p.id))]));
}

function distanciaAnel(anel, lat, lng) {
  let dentro = false, d2 = Infinity;
  let anterior = ((anel[0][0] - lng + 540) % 360) - 180;
  for (let i = 1; i < anel.length; i++) {
    const a = anel[i - 1], b = anel[i];
    const x = anterior, y = a[1] - lat;
    anterior += ((b[0] - a[0] + 540) % 360) - 180;
    const xb = anterior, yb = b[1] - lat;
    const dx = xb - x, dy = yb - y, comprimento = dx * dx + dy * dy;
    const t = comprimento ? Math.max(0, Math.min(1, -(x * dx + y * dy) / comprimento)) : 0;
    d2 = Math.min(d2, (x + t * dx) ** 2 + (y + t * dy) ** 2);
    if ((y > 0) !== (yb > 0) && x - y * dx / dy > 0) dentro = !dentro;
  }
  return { dentro, d2 };
}

export function perto(geom, lat, lng) {
  const polis = geom?.type === 'Polygon' ? [geom.coordinates] : geom?.type === 'MultiPolygon' ? geom.coordinates : [];
  return polis.some(([exterior, ...buracos]) => {
    const borda = distanciaAnel(exterior, lat, lng);
    if (borda.d2 <= 4) return true;
    if (!borda.dentro) return false;
    return !buracos.some(anel => {
      const ponto = distanciaAnel(anel, lat, lng);
      return ponto.dentro && ponto.d2 > 4;
    });
  });
}

function juntarMalhas(codigos, aceita, meses, porMes, a2PorId) {
  const celulas = new Map();
  for (const mes of meses) for (const [chave, mapa] of Object.entries(porMes.get(mes)?.dados.malhas[mes] || {})) {
    const [id, cid] = chave.split(':').map(Number);
    if (!codigos.has(id) || !aceita(id, cid)) continue;
    for (const [celula, m] of Object.entries(mapa)) {
      const item = celulas.get(celula) || { mortes: 0, eventos: 0, paises: new Set() };
      item.mortes += m.best;
      item.eventos += m.eventos;
      if (a2PorId[cid]) item.paises.add(a2PorId[cid]);
      celulas.set(celula, item);
    }
  }
  return [...celulas].filter(([, c]) => c.mortes >= 10).map(([chave, x]) => {
    const [lat, lng] = chave.split(':').map(Number);
    return { lat: lat + 0.5, lng: lng + 0.5, mortes: x.mortes, eventos: x.eventos, paises: [...x.paises].sort() };
  }).sort((a, b) => b.mortes - a.mortes || a.lat - b.lat || a.lng - b.lng);
}

function fontesReg(registros) {
  return Object.fromEntries(Object.entries(FONTES).map(([k, f]) => {
    const r = registros[k];
    return [k, { ...f, ...(r?.lidoEm ? { lidoEm: r.lidoEm, bytes: r.bytes } : {}), ...(r?.erro ? { observacao: r.erro } : {}) }];
  }));
}

function montarConflito(chave, regra, ctx) {
  const { dadosAtlas, ged, cand, ate, tabelas, a2PorId, formas, porPais, ultimos, fontesMeta } = ctx;
  const obs = [];
  const confirmadas = codigosDa(fontesMeta);
  const sib = new Set();
  if (chave === 'siria') for (const [mes, lote] of cand.porMes) {
    if (mes < '2026-01') continue;
    for (const item of Object.keys(lote.dados.mensal[mes] || {})) {
      const [id, pais] = item.split(':').map(Number);
      if (pais === 652 && !regra.ucdp.includes(id)) sib.add(id);
    }
  }
  const cax = chave === 'caxemira' ? [...confirmadas].filter(id => fontesMeta.some(b =>
    Object.values(b?.codigos[id]?.tipos || {}).some(t => t.nomes.some(n => CAXEMIRA.test(n))))) : [];
  const codigos = new Set([...regra.ucdp, ...sib, ...cax].sort(ordem));
  const aceita = (id, cid) => id === 506 && regra.recorte506 ? cid === regra.recorte506 : !sib.has(id) || cid === 652;
  if (!codigos.size) obs.push('Nenhum código confirmado para este recorte nas bases abertas.');
  if (chave === 'caxemira' && cax.length) obs.push('A correspondência buscada foi India: Kashmir no GED. O rótulo da curadoria cita Índia e Paquistão. O recorte não inclui automaticamente outros códigos interestatais.');
  if (chave === 'siria') obs.push('Códigos adicionais com eventos na Síria no candidato de 2026: ' + [...sib].sort(ordem).join(', ') + '. As parcelas adicionais usam apenas country_id 652. A parcela síria de um código também exibido em outro recorte se sobrepõe ao total daquele conflito.');
  if (regra.recorte506) obs.push('O código 506 usa apenas eventos com country_id ' + regra.recorte506 + '.');
  const seriesValem = [...codigos].some(id => confirmadas.has(id) || tabelas[1]?.dados?.porId?.[id]);
  const mortos = vazio();
  const tem12 = !!(seriesValem && ultimos.length && ultimos.every(m => cand.porMes.has(m)));
  if (tem12) for (const mes of ultimos) somar(mortos, mesTotal(mes, codigos, aceita, cand.porMes.get(mes).dados));
  else if (seriesValem) obs.push('Sem janela completa de 12 meses dos candidatos do UCDP.');
  const faixaInconsistente = tem12 && (mortos.low > mortos.best || mortos.best > mortos.high);
  if (faixaInconsistente) obs.push('As estimativas low, best e high agregadas da fonte estão fora de ordem. Os três valores foram preservados.');
  if (tem12 && mortos.civis > mortos.best) obs.push('A contagem publicada de civis supera o total best agregado. Os dois valores foram preservados.');
  const anos = ged.dados && seriesValem
    ? Array.from({ length: 37 }, (_, i) => {
      const ano = 1989 + i;
      const mortes = janela(ano + '-12', 12).reduce((n, m) => n + mesTotal(m, codigos, aceita, ged.dados).best, 0);
      return { ano, mortes, preliminar: false };
    }) : null;
  const mesesCandidato = [...cand.porMes.keys()].filter(m => m >= '2026-01' && m <= ate).sort();
  if (!anos && seriesValem) obs.push('Série anual GED sem base confirmada.');
  if (anos) for (const ano of new Set(mesesCandidato.map(m => Number(m.slice(0, 4))))) {
    const meses = mesesCandidato.filter(m => m.startsWith(String(ano)));
    const mortes = meses.reduce((n, m) => n + mesTotal(m, codigos, aceita, cand.porMes.get(m).dados).best, 0);
    anos.push({ ano, mortes, preliminar: true, de: meses[0], ate: meses.at(-1) });
  }
  const mensal = seriesValem && ate ? janela(ate, 36).map(mes => {
    const provisoria = cand.porMes.get(mes);
    if (ultimos.includes(mes) && provisoria) {
      const mort = mesTotal(mes, codigos, aceita, provisoria.dados).best;
      return { mes, mortes: mort, base: 'candidato', versao: provisoria.versao,
        ...(mes < '2026-01' && ged.dados ? { mortesGed: mesTotal(mes, codigos, aceita, ged.dados).best } : {}) };
    }
    if (mes < '2026-01' && ged.dados) return { mes, mortes: mesTotal(mes, codigos, aceita, ged.dados).best, base: 'ged' };
    if (provisoria) return { mes, mortes: mesTotal(mes, codigos, aceita, provisoria.dados).best, base: 'candidato', versao: provisoria.versao };
    return { mes, mortes: null, base: null };
  }) : null;
  if (mensal?.some(m => m.mortes == null)) obs.push('Meses sem arquivo de cobertura foram mantidos nulos.');
  const cobertura = [...codigos].map(id => {
    const noGed = !!ged.dados?.codigos[id], noCandidato = fontesMeta.slice(1).some(b => b.codigos[id]);
    const partes = dadosPartes(id, fontesMeta, tabelas);
    const registro = fontesMeta.filter(Boolean).flatMap(b => Object.entries(b.codigos[id]?.tipos || {}))
      .map(([tipo, t]) => ({ tipo: Number(tipo), nomes: t.nomes, mes: t.periodo })).sort((a, b) => b.mes.localeCompare(a.mes));
    if (!noGed) obs.push('Código ' + id + ' ausente do GED 26.1' + (noCandidato ? ', confirmado nos candidatos.' : '.'));
    if (!partes.length) obs.push('Código ' + id + ' sem partes confirmadas nas bases anuais.');
    return { id, ged: noGed, candidato: noCandidato, registro: registro[0] || null, partes };
  });
  const acd = cobertura.flatMap(c => c.partes);
  const paisesEventos = new Set();
  for (const m of ultimos) for (const item of Object.keys(cand.porMes.get(m)?.dados.mensal[m] || {})) {
    const [id, cid] = item.split(':').map(Number);
    if (codigos.has(id) && aceita(id, cid) && a2PorId[cid]) paisesEventos.add(a2PorId[cid]);
  }
  const paises = [...new Set([...regra.paises, ...[...paisesEventos].sort()])];
  const malhas = tem12 ? juntarMalhas(codigos, aceita, ultimos, cand.porMes, a2PorId) : null;
  const dentro = malhas?.filter(c => paises.some(p => perto(formas.get(p), c.lat, c.lng)));
  if (malhas && dentro.length < malhas.length) obs.push((malhas.length - dentro.length) + ' células ficaram fora dos contornos do Atlas com tolerância de 2°.');
  const deslocados = regra.paises.map(p => porPais.get(p)).filter(Boolean);
  const atual = dadosAtlas.paises.find(p => p.a2 === regra.paises[0])?.conf?.mortes ?? null;
  if (tem12 && atual > 0 && Math.abs(mortos.best - atual) / atual > 0.2) {
    obs.push('O total por códigos difere mais de 20% do Atlas para ' + regra.paises[0] + '. O Atlas reúne todos os conflitos no país e este recorte pode incluir eventos em outros países e usar outra janela.');
  } else if (atual == null) obs.push('O Atlas não exibe total comparável para ' + regra.paises[0] + '.');
  return {
    ucdp: [...codigos], ate, paises, paisesCuradoria: regra.paises,
    ...(chave === 'siria' ? { sobreposicoes: [...sib].filter(id => CURADOS.has(id)) } : {}),
    mortes12m: tem12 ? { best: mortos.best, low: mortos.low, high: mortos.high,
      periodo: ultimos[0] + ' a ' + ultimos.at(-1), base: 'candidato',
      ...(faixaInconsistente ? { faixaInconsistente: true } : {}) } : null,
    civis12m: tem12 ? mortos.civis : null,
    anual: anos, mensal, acd, manchas: dentro?.slice(0, 40) ?? null, deslocados,
    auditoria: cobertura.map(({ partes, ...c }) => ({ ...c, tabelasPartes: partes.map(p => p.tipoViolencia) })),
    atlas: { pais: regra.paises[0], mortes: atual, periodo: dadosAtlas.meta.conflitosPeriodo ?? null },
    observacao: obs.join(' '),
  };
}

export async function coletar({ refresh = false, offline = false, amostra = false } = {}) {
  if (refresh && offline) throw new Error('Escolha --refresh ou --offline.');
  const inicio = Date.now();
  await mkdir(CACHE, { recursive: true });
  const { obter, medidas } = fonteCache({ refresh, offline });
  const dadosAtlas = await atlas();
  const formas = await mapaContornos(dadosAtlas);
  const limite = deslocarMes(agora().slice(0, 7), -1);
  const [ged, acd, naoEstatal, unilateral, cand] = await Promise.all([
    obter('ged-261', FONTES.ged.url, b => lerEventos(eventosValidos(csvZip(b)), false)),
    obter('acd-261', FONTES.acd.url, b => lerPartes(csvZip(b), 1)),
    obter('nao-estatal-261', FONTES.naoEstatal.url, b => lerPartes(csvZip(b), 2)),
    obter('unilateral-261', FONTES.unilateral.url, b => lerPartes(csvZip(b), 3)),
    candidatos(obter, limite),
  ]);
  const ate = [...cand.porMes.keys()].filter(m => m <= limite).sort().at(-1) ?? null;
  if (!ged.dados && !ate) throw new Error('Nenhuma fonte de eventos do UCDP disponível. Rode com --refresh para preencher o cache.');
  const ultimos = ate ? janela(ate, 12) : [];
  const basesRecentes = [...new Set([...cand.porMes.values()].map(v => v.dados))];
  const fontesMeta = [ged.dados, ...basesRecentes];
  const a2PorId = mapaPaises(dadosAtlas, fontesMeta);
  const conhecidos = new Map(dadosAtlas.paises.map(p => [p.a2, p]));
  const relevantes = new Set(Object.values(CASOS).flatMap(c => c.paises));

  const porPais = new Map();
  const fila = [...relevantes].sort().map(p => conhecidos.get(p)).filter(Boolean);
  async function lerFila() {
    for (let p; (p = fila.shift()); ) porPais.set(p.a2, await refugio(p, obter));
  }
  await Promise.all([lerFila(), lerFila(), lerFila()]);
  const ctx = { dadosAtlas, ged, cand, ate, tabelas: { 1: acd, 2: naoEstatal, 3: unilateral }, a2PorId, formas, porPais, ultimos, fontesMeta };
  const ids = Object.keys(CASOS).filter(id => !amostra || ['russia-ucrania', 'sudao', 'mianmar', 'crime-america-latina'].includes(id));
  const todos = Object.fromEntries(ids.map(id => [id, montarConflito(id, CASOS[id], ctx)]));
  const extras = todos[EXTRA] ? { [EXTRA]: todos[EXTRA] } : {};
  delete todos[EXTRA];
  const fontes = fontesReg({ ged, acd, naoEstatal, unilateral });
  fontes.candidatos = { nome: 'UCDP Candidate Events Dataset', codebook: CAND_BOOK,
    url: UCDP, licenca: LICENCA, citacao: [CITA_CAND], arquivos: cand.fontes };
  const datas = [
    ...[ged, acd, naoEstatal, unilateral, ...cand.fontes].map(r => r.lidoEm),
    ...[...porPais.values()].map(p => p.lidoEm),
  ].filter(Boolean).sort();
  const lacunasDoCatalogo = cand.sites.filter(s => !s.dados).map(s => s.url + ': ' + s.erro);
  const resultado = {
    lidoEm: datas.at(-1) || null, fontes, conflitos: todos, extras,
    observacao: [...lacunasDoCatalogo, ...cand.falhas].join(' '),
  };
  console.error(JSON.stringify({ segundos: (Date.now() - inicio) / 1000, baixados: medidas }));
  return resultado;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const args = new Set(process.argv.slice(2));
    const resultado = await coletar({ refresh: args.has('--refresh'), offline: args.has('--offline'), amostra: args.has('--amostra') });
    if (args.has('--amostra')) console.log(JSON.stringify(resultado, null, 2));
    else {
      const temp = new URL(SAIDA.href + '.' + randomUUID());
      await writeFile(temp, JSON.stringify(resultado, null, 2) + '\n');
      await rename(temp, SAIDA);
    }
  } catch (erro) {
    console.error(erro.message);
    process.exitCode = 1;
  }
}
