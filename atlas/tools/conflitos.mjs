/* ============================================================================
   Atlas Geopolítico — conflitos em detalhe: série, partes e manchas (A-41)
   ----------------------------------------------------------------------------
   Porta para o gerador a coleta da pesquisa C-13 (codex/entregas/C-13-*.mjs e o relatório).
   Chamado por build-data.mjs; também roda sozinho, para medir a coleta:
     node atlas/tools/conflitos.mjs [--refresh]
   O cache fica em data/cache/conflitos/ (fora do git).

   Fontes (todas CC BY 4.0, sem chave):
   - UCDP Candidate Events: mortes dos últimos 12 meses, civis, manchas e o ano corrente (preliminar).
   - UCDP GED (anual): mortes por ano desde 1989 e os meses já fechados da série mensal.
   - UCDP/PRIO Armed Conflict, Non-State e One-sided (anuais): partes, apoios, início e o que se disputa.
   - ACNUR, Refugee Population Statistics: refugiados e deslocados internos por país de origem.

   Regras (as do relatório da C-13):
   - A unidade é o recorte da curadoria (RECORTES): um conflito = uma lista de códigos conflict_new_id do UCDP.
     O código 506 é partilhado: cada recorte fica só com os eventos do seu país (recorte506). A Síria recebe também
     os outros códigos com eventos no país nos anos ainda preliminares, só na parte síria. A Caxemira é o código cujo
     nome no UCDP é "India: Kashmir".
   - Mortes: a estimativa "best". "low" e "high" vão só no total de 12 meses e nunca se somam.
   - Janela de 12 meses: termina no último mês com arquivo de candidatos (o mês corrente fica fora). Evento que
     aparece em dois arquivos vale pelo mais novo.
   - Manchas: grade de 1 grau, só células com 10 mortes ou mais em 12 meses, no máximo 40 por conflito, todas a até
     2 graus de um país do conflito. Só entram eventos com lugar conhecido até a província (where_prec de 1 a 4).
     Ficam fora os de região maior que a província (5: a coordenada é um ponto convencional da região), os que a
     UCDP só situa no país (6: a coordenada é o centro do país, e é onde ela põe estimativas do país inteiro) e os
     de mar ou espaço aéreo (7). Essas mortes continuam em todos os totais; só não viram mancha. O marcador e a
     câmera ficam na célula de mais mortes entre as que têm lugar conhecido.
   - ACNUR: totais do país de origem, um por país da curadoria, sem somar.
   - Falha de rede não apaga dado bom: fonte que falha fica com a resposta anterior do cache. Sem resposta anterior,
     a coleta para e o data.js não é gerado. Resposta vazia ou fora do formato conta como falha.
   - Tempo: os arquivos com a versão no endereço (GED 26.1, tabelas anuais, cada arquivo de candidatos) não mudam
     depois de publicados; uma vez no cache, não são baixados de novo nem com --refresh. O que se baixa todo mês
     são os dois catálogos, os arquivos de candidatos novos e o ACNUR. Passado ORCAMENTO_MS baixando, o que falta
     fica com o cache ou conta como falha.
   Sem dependências: só Node 18+.
   ========================================================================== */
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { inflateRawSync } from 'node:zlib';
import { randomUUID } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UCDP = 'https://ucdp.uu.se/downloads/';
const ACNUR = 'https://api.unhcr.org/population/v1/population/';
const UA = 'atlas-data-builder/0.1 (prototipo pessoal, uso nao comercial)';

export const VERSAO = '26.1';            // versão das bases anuais do UCDP (GED, Armed Conflict, Non-State, One-sided)
export const GED_ATE = 2025;             // último ano fechado nessa versão; os anos seguintes saem dos candidatos (preliminares)
export const SERIE_INI = 1989;           // primeiro ano do GED
export const MESES_SERIE = 36;           // meses da série mensal
export const CELULA_MIN = 10;            // mortes em 12 meses para a célula virar mancha
export const CELULAS_MAX = 40;           // manchas por conflito
export const TOLERANCIA_GRAUS = 2;       // distância máxima da mancha a um país do conflito
export const PREC_MANCHA_MAX = 4;        // precisão do lugar (where_prec do UCDP) até a qual o evento entra na mancha: até a província
export const ORCAMENTO_MS = 15 * 60 * 1000;   // tempo máximo baixando (a coleta do zero mediu menos de 2 min)
export const COBERTURA_MIN = 0.5;        // parte das mortes do país que tem de vir dos 20 conflitos para o conflito representá-lo

const V = VERSAO.replace('.', '');
const ARQ = {
  ged: `ged/ged${V}-csv.zip`,
  acd: `ucdpprio/ucdp-prio-acd-${V}-csv.zip`,
  naoEstatal: `nsos/ucdp-nonstate-${V}-csv.zip`,
  unilateral: `nsos/ucdp-onesided-${V}-csv.zip`,
};

/* A lista aprovada pelo dono (codex/C-13-conflitos-detalhe.md). paises: os países da curadoria, que ganham a linha do
   ACNUR e o botão de perfil no painel. ucdp: os códigos conflict_new_id. nota: aviso curto sobre o recorte, mostrado
   no painel (os casos de fronteira do relatório da C-13). notaSerie: aviso mostrado sob a série por ano. */
export const RECORTES = {
  'russia-ucrania': { nome: 'Rússia × Ucrânia', paises: ['UA', 'RU'], ucdp: [13243] },
  'israel-palestina': { nome: 'Israel × Palestina', paises: ['PS', 'IL'], ucdp: [234] },
  'israel-libano': { nome: 'Israel × Hezbollah (Líbano)', paises: ['LB', 'IL'], ucdp: [426] },
  'ira-israel-eua': { nome: 'Irã × Israel e EUA', paises: ['IR', 'IL', 'US'], ucdp: [16905] },
  sudao: { nome: 'Sudão (Exército × RSF)', paises: ['SD'], ucdp: [309, 16712, 480] },
  iemen: { nome: 'Iêmen', paises: ['YE'], ucdp: [230, 14623] },
  sahel: { nome: 'Sahel central (Mali, Burkina Faso, Níger)', paises: ['ML', 'BF', 'NE'], ucdp: [360, 11347, 16038, 14113, 13639, 430, 14864, 13968] },
  'nigeria-lago-chade': { nome: 'Nigéria e Lago Chade', paises: ['NG', 'TD', 'CM', 'NE'], ucdp: [13641, 297, 1850, 13884, 506, 119, 4378], recorte506: 475 },
  etiopia: { nome: 'Etiópia (Amhara e Oromia)', paises: ['ET'], ucdp: [16069, 267, 413, 474] },
  'rdc-leste': { nome: 'RD Congo (leste)', paises: ['CD'], ucdp: [283, 14692, 16179, 16101, 14745, 506], recorte506: 490 },
  somalia: { nome: 'Somália (al-Shabaab)', paises: ['SO'], ucdp: [337] },
  mianmar: { nome: 'Mianmar', paises: ['MM'], ucdp: [222, 223, 221, 488] },
  'paquistao-afeganistao': { nome: 'Paquistão (Baluchistão, TTP) e Afeganistão', paises: ['PK', 'AF'], ucdp: [404, 325, 11639, 333] },
  siria: { nome: 'Síria', paises: ['SY'], ucdp: [4409, 150], demaisNoPais: 652,
    nota: 'Além dos códigos da lista, entram os outros conflitos da UCDP com eventos na Síria nos anos ainda preliminares, só na parte ocorrida no país.',
    notaSerie: 'A série soma só os registros da UCDP que formam o conflito hoje.' },
  haiti: { nome: 'Haiti (gangues)', paises: ['HT'], ucdp: [381, 70, 16265] },
  'crime-america-latina': { nome: 'Crime organizado na América Latina', paises: ['MX', 'CO', 'EC', 'BR'], ucdp: [107, 16799, 14532, 13737, 35, 289, 16082, 4294, 16339, 49, 22, 13972] },
  caxemira: { nome: 'Caxemira (Índia × Paquistão)', paises: ['IN', 'PK'], ucdp: [], porNome: /^India:\s*Kashmir$/i,
    nota: 'Os números são só os do código territorial da Caxemira na UCDP ("India: Kashmir"). Outros registros de violência na Índia ou entre a Índia e o Paquistão não entram.' },
};
/* Violência unilateral colhida à parte (decisão do dono): aparece numa linha própria do painel do conflito "em",
   sem entrar na soma, nas manchas nem na ordem da lista. */
export const EXTRAS = { 'ira-violencia-unilateral': { em: 'ira-israel-eua', paises: ['IR'], ucdp: [709] } };
const CASOS = { ...RECORTES, ...EXTRAS };
const CURADOS = new Set(Object.values(CASOS).flatMap(c => c.ucdp));
const PAISES_INTEIROS = new Set(Object.values(CASOS).map(c => c.demaisNoPais).filter(Boolean));
const POR_NOME = Object.values(CASOS).map(c => c.porNome).filter(Boolean);
// nomes de país do UCDP que o Intl (inglês) escreve de outro jeito
const ALIAS = { 'DR Congo (Zaire)': 'CD', 'Congo': 'CG', 'Yemen (North Yemen)': 'YE', 'Russia (Soviet Union)': 'RU', 'Myanmar (Burma)': 'MM',
  'Ivory Coast': 'CI', Turkey: 'TR', 'Bosnia-Herzegovina': 'BA', 'United States of America': 'US', 'Vietnam (North Vietnam)': 'VN',
  'Cambodia (Kampuchea)': 'KH', 'Madagascar (Malagasy)': 'MG', 'Zimbabwe (Rhodesia)': 'ZW', 'Serbia (Yugoslavia)': 'RS', 'Kingdom of eSwatini (Swaziland)': 'SZ',
  'Trinidad and Tobago': 'TT' };
const INCOMPATIBILIDADE = { 1: 'território', 2: 'governo', 3: 'governo e território' };   // códigos do Armed Conflict Dataset

const ARTIGO = 'Davies, S., Pettersson, T. e Öberg, M. (2026). Organized violence 1989–2025, and violent political protests. Journal of Peace Research. https://doi.org/10.1093/jopres/xjag046';
const CITA = {
  candidatos: 'Hegre, H., Croicu, M., Eck, K. e Högbladh, S. (2020). Introducing the UCDP Candidate Events Dataset. Research & Politics. https://doi.org/10.1177/2053168020935257',
  ged: 'Sundberg, R. e Melander, E. (2013). Introducing the UCDP Georeferenced Event Dataset. Journal of Peace Research 50(4).',
  acd: 'Gleditsch, N. P., Wallensteen, P., Eriksson, M., Sollenberg, M. e Strand, H. (2002). Armed Conflict 1946–2001: A New Dataset. Journal of Peace Research 39(5).',
  naoEstatal: 'Sundberg, R., Eck, K. e Kreutz, J. (2012). Introducing the UCDP Non-State Conflict Dataset. Journal of Peace Research 49(2).',
  unilateral: 'Eck, K. e Hultman, L. (2007). Violence Against Civilians in War. Journal of Peace Research 44(2).',
};

const hoje = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const esperar = ms => new Promise(r => setTimeout(r, ms));
export const deslocarMes = (mes, delta) => {
  const [ano, m] = mes.split('-').map(Number);
  return new Date(Date.UTC(ano, m - 1 + delta, 1)).toISOString().slice(0, 7);
};
const janela = (fim, n) => Array.from({ length: n }, (_, i) => deslocarMes(fim, i - n + 1));
const inteiro = s => /^\d+$/.test(String(s ?? '')) ? Number(s) : null;
const limpo = s => /^(?:NA|N\/A|NULL)?$/i.test(s ?? '') ? null : s.trim();
const lista = s => limpo(s)?.split(/,\s+/).filter(Boolean) || [];
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/* ------------------------------------------------------------------ leitura */
/* CSV lido direto dos bytes, sem montar o texto inteiro: o GED descompactado passa de 200 MB. Só as colunas pedidas
   viram texto (colunas = null: todas). Campo entre aspas pode ter vírgula, quebra de linha e aspas dobradas. */
export function* csv(buf, colunas = null) {
  const n = buf.length;
  let i = n >= 3 && buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF ? 3 : 0;
  let cab = null, quero = null, linha = [], campo = 0, ini = i, aspas = false;
  const texto = (a, b) => {
    if (b > a && buf[b - 1] === 13) b--;
    if (b - a >= 2 && buf[a] === 34 && buf[b - 1] === 34) return buf.toString('utf8', a + 1, b - 1).replace(/""/g, '"');
    return buf.toString('utf8', a, b);
  };
  for (; i <= n; i++) {
    const c = i < n ? buf[i] : 10;
    if (c === 34) { if (aspas && buf[i + 1] === 34) i++; else aspas = !aspas; continue; }
    if (aspas || (c !== 44 && c !== 10)) continue;
    if (!cab || !quero || quero[campo]) linha.push(texto(ini, i));
    campo++; ini = i + 1;
    if (c === 44) continue;
    if (!cab) {
      cab = linha;
      if (colunas) {
        const falta = colunas.filter(k => !cab.includes(k));
        if (falta.length) throw new Error('CSV sem as colunas esperadas: ' + falta.join(', '));
        quero = cab.map(k => colunas.includes(k));
        cab = cab.filter((_, k) => quero[k]);
      }
      cab = { nomes: cab, total: campo };
    } else if (campo > 1) {
      if (campo !== cab.total) throw new Error('CSV com número inesperado de colunas.');
      const o = {};
      for (let k = 0; k < cab.nomes.length; k++) o[cab.nomes[k]] = linha[k];
      yield o;
    }
    linha = []; campo = 0;
  }
  if (aspas) throw new Error('CSV terminou com campo entre aspas aberto.');
}

// O CSV de dentro de um ZIP (um arquivo só), ainda em bytes.
function csvDoZip(buf) {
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
      if (metodo === 0) return dados;
      if (metodo === 8) return inflateRawSync(dados);
      throw new Error('Método ZIP não suportado: ' + metodo);
    }
    pos += 46 + nome + extra + comentario;
  }
  throw new Error('Nenhum CSV no ZIP.');
}

const COLUNAS = ['relid', 'id', 'conflict_new_id', 'type_of_violence', 'deaths_civilians', 'date_start', 'country_id',
  'best', 'low', 'high', 'country', 'conflict_name', 'conflict_dset_id', 'latitude', 'longitude', 'where_prec'];

/* Os eventos que interessam: códigos da curadoria, países lidos por inteiro (Síria) e nomes procurados (Caxemira).
   resto(r): chamado com cada um dos outros eventos válidos (os candidatos guardam deles só o país, o mês e as mortes). */
function* eventos(buf, resto = null) {
  let linhas = 0;
  for (const r of csv(buf, COLUNAS)) {
    linhas++;
    const id = inteiro(r.conflict_new_id), cid = inteiro(r.country_id);
    if (id == null || cid == null || !/^\d{4}-(0[1-9]|1[0-2])/.test(r.date_start)) continue;
    if (CURADOS.has(id) || PAISES_INTEIROS.has(cid) || POR_NOME.some(re => re.test(r.conflict_name))) yield r;
    else if (resto) resto(r);
  }
  if (!linhas) throw new Error('Arquivo de eventos vazio.');
}

/* Agrega os eventos por mês, código e país do evento. comCelulas: guarda também a grade de 1 grau (só os candidatos).
   mensal[mes]["código:país"] = [best, low, high, civis, eventos]; malhas[mes]["código:país"]["lat:lng"] = [best, eventos]. */
function agregar(linhas, comCelulas) {
  const codigos = {}, mensal = {}, malhas = {}, local = {}, precisao = {};
  for (const r of linhas) {
    const id = Number(r.conflict_new_id), cid = Number(r.country_id), mes = r.date_start.slice(0, 7), tipo = Number(r.type_of_violence);
    local[cid] = r.country;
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
    const v = [inteiro(r.best), inteiro(r.low), inteiro(r.high), inteiro(r.deaths_civilians), 1];
    if (v.includes(null)) throw new Error('Contagem de mortes ilegível no código ' + id + '.');
    const chave = id + ':' + cid;
    const ponto = (mensal[mes] ||= {})[chave] ||= [0, 0, 0, 0, 0];
    for (let k = 0; k < 5; k++) ponto[k] += v[k];
    if (!comCelulas) continue;
    // precisão do lugar: 1 a 3 = ponto, arredores ou distrito; 4 = província; 5 = região maior ou linha; 6 = só o país; 7 = mar ou espaço aéreo
    const prec = inteiro(r.where_prec) ?? 0;
    const pp = (precisao[mes] ||= {})[chave] ||= {};
    pp[prec] = (pp[prec] || 0) + v[0];
    if (prec < 1 || prec > PREC_MANCHA_MAX || !String(r.latitude ?? '').trim() || !String(r.longitude ?? '').trim()) continue;
    const lat = Number(r.latitude), lng = Number(r.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat >= 90 || lng < -180 || lng > 180) continue;
    const celula = Math.floor(lat) + ':' + Math.floor(lng === 180 ? -180 : lng);
    const grade = ((malhas[mes] ||= {})[chave] ||= {})[celula] ||= [0, 0];
    grade[0] += v[0]; grade[1]++;
  }
  return { codigos, mensal, malhas, local, precisao };
}

/* Um arquivo de candidatos, reduzido. linhas: os eventos que interessam, com as colunas de COLUNAS (a coordenada já vira
   a célula de 1 grau). todos: cada evento válido, dos conflitos da lista ou não, só com
   [identificador, país, nome do país, mês, mortes, nome do conflito, latitude, longitude] (coordenada com 2 casas, ou null),
   para o total e a zona de cada país saírem do mesmo conjunto de eventos, já sem repetição. */
const coordenada = v => String(v ?? '').trim() && Number.isFinite(Number(v)) ? Math.round(Number(v) * 100) / 100 : null;
function lerCandidatos(buf) {
  const todos = [];
  const guarda = r => todos.push([r.relid || r.id, Number(r.country_id), r.country, r.date_start.slice(0, 7), inteiro(r.best) ?? 0,
    r.conflict_name, coordenada(r.latitude), coordenada(r.longitude)]);
  const linhas = [...eventos(buf, guarda)].map(r => (guarda(r), r)).map(r => COLUNAS.map(k => {
    const valor = r[k];
    if (k === 'date_start') return valor.slice(0, 7);
    if ((k === 'latitude' || k === 'longitude') && valor.trim() && Number.isFinite(Number(valor))) return String(Math.floor(Number(valor)));
    return valor;
  }));
  return { linhas, todos };
}

// Tabelas anuais (Armed Conflict = 1, Non-State = 2, One-sided = 3): a linha do ano mais recente de cada código.
function lerPartes(buf, tipo) {
  const porId = {}, porLegado = {};
  let linhas = 0;
  for (const r of csv(buf)) {
    if (!linhas++ && !('conflict_id' in r && 'year' in r && 'version' in r)) throw new Error('Tabela anual do UCDP sem as colunas esperadas.');
    if (r.version !== VERSAO) throw new Error('A versão da tabela não é ' + VERSAO + '.');
    const id = inteiro(r.conflict_id), ano = inteiro(r.year);
    if (id == null || ano == null) continue;
    const nomeA = tipo === 3 ? r.actor_name : tipo === 2 ? r.side_a_name : r.side_a;
    const nomeB = tipo === 3 ? null : tipo === 2 ? r.side_b_name : r.side_b;
    const d = {
      idBase: id, v: tipo, ano, tipo: inteiro(r.type_of_conflict), inc: inteiro(r.incompatibility),
      ter: limpo(r.territory_name), ini: limpo(r.start_date), ep: limpo(r.start_date2), pi: inteiro(r.start_prec), pe: inteiro(r.start_prec2),
      a: tipo === 1 ? lista(nomeA) : [nomeA].filter(Boolean),
      b: tipo === 1 ? lista(nomeB) : [nomeB].filter(Boolean),
      aa: lista(r.side_a_2nd), ab: lista(r.side_b_2nd),
    };
    if (!porId[id] || ano >= porId[id].ano) porId[id] = d;
    const legado = inteiro(tipo === 3 ? r.actor_id : r.dyad_id);
    if (legado != null && (!porLegado[legado] || ano >= porLegado[legado].ano)) porLegado[legado] = d;
  }
  if (!linhas) throw new Error('Tabela anual do UCDP vazia.');
  return { porId, porLegado };
}

// Arquivos de candidatos citados numa página do catálogo: mensais (v26_0_10) e acumulados do ano (v26_01_26_09).
function hrefs(texto) {
  return [...new Set([...texto.matchAll(/href=["']([^"']*\/GEDEvent_v[0-9_]+\.csv)["']/gi)].map(m => new URL(m[1], UCDP).href))]
    .flatMap(url => {
      const m = /_v(\d{2})_(?:01_\d{2}_(\d{2})|0_(\d{1,2}))\.csv$/i.exec(url);
      if (!m) return [];
      const ano = 2000 + Number(m[1]), mes = Number(m[2] || m[3]);
      return [{ url, ano, mes, acumulado: !!m[2], versao: url.split('_v').at(-1).slice(0, -4).replaceAll('_', '.') }];
    });
}
// Versão anual do GED mais nova que a usada aqui, se o catálogo já citar uma (só para avisar).
const gedMaisNovo = texto => [...texto.matchAll(/ged\/ged(\d{3})-csv\.zip/gi)].map(m => m[1]).filter(v => Number(v) > Number(V)).sort().at(-1) || null;

/* ---------------------------------------------------------------- contornos */
// Contorno de cada país do Atlas (o mesmo arquivo do globo), para conferir onde cai cada mancha.
export async function mapaContornos(paises) {
  const contexto = {};
  vm.runInNewContext(await fs.readFile(path.join(ROOT, 'vendor', 'topojson-client.min.js'), 'utf8'), contexto);
  const t = JSON.parse(await fs.readFile(path.join(ROOT, 'vendor', 'countries-110m.json'), 'utf8'));
  const feicoes = contexto.topojson.feature(t, t.objects.countries).features;
  const ids = new Map(feicoes.filter(f => f.id != null).map(f => [Number(f.id), f.geometry]));
  return new Map(paises.map(p => [p.a2, ids.get(Number(p.id))]));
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
// O ponto está dentro do país ou a até TOLERANCIA_GRAUS da borda dele?
export function perto(geom, lat, lng) {
  const polis = geom?.type === 'Polygon' ? [geom.coordinates] : geom?.type === 'MultiPolygon' ? geom.coordinates : [];
  const limite = TOLERANCIA_GRAUS ** 2;
  return polis.some(([exterior, ...buracos]) => {
    const borda = distanciaAnel(exterior, lat, lng);
    if (borda.d2 <= limite) return true;
    if (!borda.dentro) return false;
    return !buracos.some(anel => { const ponto = distanciaAnel(anel, lat, lng); return ponto.dentro && ponto.d2 > limite; });
  });
}

/* ------------------------------------------------------------------- coleta */
/* paises: os países do Atlas ({ a2, a3, id, nome, lat, lng }). Devolve os 17 recortes já no formato do data.js (por id),
   a cobertura por país (mortes em 12 meses que vêm dos recortes), o total de cada país nos mesmos eventos e o que vai
   para meta. */
export async function coletarConflitos({ paises, refresh = false, cacheDir, log = console.log, orcamentoMs = ORCAMENTO_MS }) {
  const inicio = Date.now();
  await fs.mkdir(cacheDir, { recursive: true });
  const conta = { rede: 0, cache: 0, bytes: 0 }, quedas = [], medidas = [];

  // cada pedido espera no máximo 180 s, ou o que resta do orçamento da coleta, se for menos
  async function baixar(url) {
    for (let tentativa = 0; ; tentativa++) {
      const resta = orcamentoMs - (Date.now() - inicio);
      if (resta <= 0) throw new Error('orçamento de tempo da coleta esgotado');
      try {
        const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(Math.min(180000, resta)) });
        if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { status: r.status });
        return Buffer.from(await r.arrayBuffer());
      } catch (erro) {
        if (tentativa >= 2 || erro.status === 404 || Date.now() - inicio + 2500 * (tentativa + 1) >= orcamentoMs) throw erro;
        await esperar(2500 * (tentativa + 1));
      }
    }
  }
  /* fixo: arquivo com a versão no endereço. Uma vez no cache, não é baixado de novo, nem com --refresh.
     converter lança erro se a resposta vier vazia ou fora do formato: aí vale a resposta anterior, se houver. */
  async function obter(chave, url, converter, fixo = false) {
    const arq = path.join(cacheDir, `v3-${chave}.json`);
    let anterior = null;
    try { const c = JSON.parse(await fs.readFile(arq, 'utf8')); if (c && c.url === url && c.dados != null) anterior = c; } catch { /* sem cache */ }
    if (anterior && (fixo || !refresh)) { conta.cache++; return anterior; }
    const t0 = Date.now();
    try {
      if (Date.now() - inicio > orcamentoMs) throw new Error('orçamento de tempo da coleta esgotado');
      const bytes = await baixar(url);
      const t1 = Date.now();
      const dados = converter(bytes);
      const registro = { url, lidoEm: hoje(), bytes: bytes.length, dados };
      const temp = arq + '.' + randomUUID();
      await fs.writeFile(temp, JSON.stringify(registro));
      await fs.rename(temp, arq);
      conta.rede++; conta.bytes += bytes.length;
      medidas.push({ chave, bytes: bytes.length, baixar: (t1 - t0) / 1000, ler: (Date.now() - t1) / 1000 });
      return registro;
    } catch (erro) {
      if (anterior) {
        log(`  AVISO: conflitos/v3-${chave}.json não atualizou (${erro.message}); usando o cache anterior`);
        quedas.push({ arquivo: `conflitos/v3-${chave}.json`, erro: erro.message });
        conta.cache++;
        return anterior;
      }
      return { url, erro: erro.message, status: erro.status };
    }
  }
  const exigir = (r, nome) => {
    if (r.dados == null) throw new Error(`conflitos: a fonte ${nome} falhou (${r.erro}) e não há coleta anterior no cache para pôr no lugar; data.js não foi gerado`);
    return r;
  };

  /* --- candidatos: do ano em que começa a janela de 12 meses até o mês passado */
  const limite = deslocarMes(hoje().slice(0, 7), -1);
  async function candidatos() {
    const lerCatalogo = b => { const t = b.toString('utf8'), v = hrefs(t); if (!v.length) throw new Error('catálogo sem arquivos de candidatos'); return { versoes: v, gedNovo: gedMaisNovo(t) }; };
    const sites = await Promise.all([
      obter('catalogo', UCDP, lerCatalogo),
      obter('catalogo-historico', UCDP + 'olddw.html', lerCatalogo),
    ]);
    if (!sites.some(s => s.dados)) exigir(sites[0], 'catálogo do UCDP');
    const versoes = [...new Map(sites.flatMap(s => s.dados?.versoes || []).map(v => [v.url, v])).values()];
    const porMes = new Map(), arquivos = [], falhas = [], lotes = [];
    const fimAno = Number(limite.slice(0, 4)), ultimoMes = Number(limite.slice(5));
    const anoIni = Math.min(GED_ATE + 1, Number(deslocarMes(limite, -11).slice(0, 4)));
    async function ler(v) {
      // cand2: o arquivo reduzido guarda todos os eventos com conflito e coordenada (zonas por país, A-47)
      const r = await obter('cand2-' + v.versao, v.url, b => { const l = lerCandidatos(b); if (!l.linhas.length) throw new Error('arquivo de candidatos sem eventos dos conflitos'); return l; }, true);
      if (!r.dados) { falhas.push(`${v.versao}: ${r.erro}`); return false; }
      arquivos.push({ versao: v.versao, lidoEm: r.lidoEm, bytes: r.bytes });
      lotes.push({ ...v, ...r.dados });
      for (let m = v.acumulado ? 1 : v.mes; m <= v.mes; m++) porMes.set(v.ano + '-' + String(m).padStart(2, '0'), v.versao);
      return true;
    }
    for (let ano = anoIni; ano <= fimAno; ano++) {
      const disponiveis = versoes.filter(v => v.ano === ano && (ano !== fimAno || v.mes <= ultimoMes)).sort((a, b) => b.mes - a.mes);
      let fechado = 0;
      // o acumulado mais novo do ano que abrir; depois, os mensais dos meses seguintes
      for (const v of disponiveis.filter(x => x.acumulado)) if (await ler(v)) { fechado = v.mes; break; }
      for (const v of disponiveis.filter(x => !x.acumulado && x.mes > fechado)) {
        if (!porMes.has(v.ano + '-' + String(v.mes).padStart(2, '0'))) await ler(v);
      }
    }
    // o mesmo evento em dois arquivos vale pelo mais novo; evento de mês sem arquivo fica fora
    const registros = new Map(), unicos = new Map(), iData = COLUNAS.indexOf('date_start');
    for (const lote of lotes.sort((a, b) => a.ano - b.ano || a.mes - b.mes)) {
      for (const l of lote.linhas) { const chave = l[0] || l[1]; if (chave && porMes.has(l[iData])) registros.set(chave, l); }
      for (const l of lote.todos) if (l[0] && porMes.has(l[3])) unicos.set(l[0], l);
    }
    const linhas = [...registros.values()].map(l => Object.fromEntries(COLUNAS.map((k, i) => [k, l[i]])));
    const local = {};
    for (const l of unicos.values()) local[l[1]] = l[2];
    return { porMes, arquivos, falhas, dados: agregar(linhas, true), eventosPais: [...unicos.values()], local, gedNovo: sites.map(s => s.dados?.gedNovo).find(Boolean) || null };
  }

  const [ged, acd, naoEstatal, unilateral, cand] = await Promise.all([
    obter('ged-' + V, UCDP + ARQ.ged, b => agregar(eventos(csvDoZip(b)), false), true),
    obter('acd-' + V, UCDP + ARQ.acd, b => lerPartes(csvDoZip(b), 1), true),
    obter('nao-estatal-' + V, UCDP + ARQ.naoEstatal, b => lerPartes(csvDoZip(b), 2), true),
    obter('unilateral-' + V, UCDP + ARQ.unilateral, b => lerPartes(csvDoZip(b), 3), true),
    candidatos(),
  ]);
  exigir(ged, 'GED ' + VERSAO); exigir(acd, 'Armed Conflict Dataset'); exigir(naoEstatal, 'Non-State'); exigir(unilateral, 'One-sided');
  const ate = [...cand.porMes.keys()].filter(m => m <= limite).sort().at(-1) ?? null;
  const ultimos = ate ? janela(ate, 12) : [];
  if (!ate || !ultimos.every(m => cand.porMes.has(m))) {
    throw new Error(`conflitos: sem os 12 meses de candidatos do UCDP até ${ate || limite} (${cand.falhas.join('; ') || 'catálogo sem os arquivos'}); data.js não foi gerado`);
  }
  // cada ano depois do GED precisa de todos os meses, de janeiro até o fim da janela: sem isso a barra do ano sairia parcial ou deslocada
  const faltam = [];
  for (let mes = (GED_ATE + 1) + '-01'; mes <= ate; mes = deslocarMes(mes, 1)) if (!cand.porMes.has(mes)) faltam.push(mes);
  if (faltam.length) throw new Error(`conflitos: faltam os candidatos do UCDP de ${faltam.join(', ')}; sem eles a série por ano depois de ${GED_ATE} ficaria incompleta; data.js não foi gerado`);
  if (cand.falhas.length) log(`  UCDP candidatos: arquivos do catálogo que não abriram: ${cand.falhas.join('; ')}`);
  if (cand.gedNovo) log(`  AVISO: o catálogo do UCDP já cita o GED ${cand.gedNovo}; tools/conflitos.mjs ainda usa a versão ${VERSAO} (anos até ${GED_ATE})`);

  /* --- ACNUR: um total por país da curadoria */
  const byA2 = new Map(paises.map(p => [p.a2, p]));
  const porPaisAcnur = new Map();
  const fila = [...new Set(Object.values(RECORTES).flatMap(c => c.paises))].sort().map(a2 => byA2.get(a2)).filter(Boolean);
  async function lerFila() {
    for (let p; (p = fila.shift()); ) {
      const url = `${ACNUR}?coo=${p.a3}&cf_type=ISO`;
      const r = exigir(await obter('acnur-' + p.a3, url, bytes => {
        const json = JSON.parse(bytes.toString('utf8'));
        if (!Array.isArray(json.items) || json.maxPages > 1) throw new Error('resposta do ACNUR não agregada por ano');
        const linha = json.items.filter(x => x.coo_iso === p.a3 && x.coa_iso === '-' && Number.isInteger(Number(x.year)))
          .sort((a, b) => Number(b.year) - Number(a.year)).find(x => inteiro(x.refugees) != null || inteiro(x.idps) != null);
        if (!linha) throw new Error('resposta do ACNUR sem total do país');
        return { ano: Number(linha.year), refugiados: inteiro(linha.refugees), internos: inteiro(linha.idps) };
      }), 'ACNUR ' + p.a3);
      porPaisAcnur.set(p.a2, { ...r.dados, lidoEm: r.lidoEm });
    }
  }
  await Promise.all([lerFila(), lerFila(), lerFila()]);

  /* --- montagem */
  const G = ged.dados, C = cand.dados;
  const tradutor = new Intl.DisplayNames('en', { type: 'region' });
  const semAcento = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  const porNomeIngles = new Map(paises.map(p => [semAcento(tradutor.of(p.a2) || ''), p.a2]));
  const a2PorId = Object.fromEntries([cand, G, C].flatMap(b => Object.entries(b.local)).map(([id, rotulo]) =>
    [id, ALIAS[rotulo] || porNomeIngles.get(semAcento(rotulo)) || porNomeIngles.get(semAcento(rotulo.replace(/\s*\(.*?\)\s*/g, ''))) || null]));
  const formas = await mapaContornos(paises);
  const tabelas = { 1: acd.dados, 2: naoEstatal.dados, 3: unilateral.dados };
  const mesesPreliminares = [...cand.porMes.keys()].filter(m => Number(m.slice(0, 4)) > GED_ATE && m <= ate).sort();
  const somaMes = (base, mes, codigos, aceita, k = 0) => {
    let n = 0;
    for (const [chave, v] of Object.entries(base.mensal[mes] || {})) {
      const [id, cid] = chave.split(':').map(Number);
      if (codigos.has(id) && aceita(id, cid)) n += v[k];
    }
    return n;
  };
  function partesDe(id) {
    const linhas = [];
    for (const tipo of [1, 2, 3]) {
      const m = [G, C].map(b => b.codigos[id]?.tipos[tipo]).filter(Boolean), tabela = tabelas[tipo];
      // sem tipo conferido nos eventos, um código de outra tabela pode ser um identificador legado diferente
      const linha = (tipo === 1 || m.length) && tabela.porId[id]?.idBase === id ? tabela.porId[id]
        : tipo !== 1 && m.length ? m.flatMap(t => t.idsBase).map(k => tabela.porLegado[k]).find(Boolean) : null;
      // no data.js vai só o que tem valor (sem nulos nem listas vazias)
      if (linha) { const { idBase, ...resto } = linha; linhas.push({ c: id, ...Object.fromEntries(Object.entries(resto).filter(([, x]) => x != null && !(Array.isArray(x) && !x.length))) }); }
    }
    return linhas;
  }

  const recortes = {};   // id -> { codigos, aceita }
  function montar(chave, regra) {
    const extra = new Set();
    if (regra.demaisNoPais) for (const mes of mesesPreliminares) for (const item of Object.keys(C.mensal[mes] || {})) {
      const [id, cid] = item.split(':').map(Number);
      if (cid === regra.demaisNoPais && !regra.ucdp.includes(id)) extra.add(id);
    }
    const porNome = regra.porNome ? [...new Set([G, C].flatMap(b => Object.keys(b.codigos).map(Number)))].filter(id =>
      [G, C].some(b => Object.values(b.codigos[id]?.tipos || {}).some(t => t.nomes.some(n => regra.porNome.test(n))))) : [];
    const codigos = new Set([...regra.ucdp, ...extra, ...porNome].sort((a, b) => a - b));
    const aceita = (id, cid) => id === 506 && regra.recorte506 ? cid === regra.recorte506 : !extra.has(id) || cid === regra.demaisNoPais;
    recortes[chave] = { codigos, aceita };
    if (!codigos.size) throw new Error(`conflitos: nenhum código do UCDP para o recorte ${chave}`);

    const m12 = [0, 1, 2, 3].map(k => ultimos.reduce((n, mes) => n + somaMes(C, mes, codigos, aceita, k), 0));
    const anual = [];
    for (let ano = SERIE_INI; ano <= GED_ATE; ano++) anual.push(janela(ano + '-12', 12).reduce((n, mes) => n + somaMes(G, mes, codigos, aceita), 0));
    const anosPreliminares = [...new Set(mesesPreliminares.map(m => m.slice(0, 4)))];
    for (const ano of anosPreliminares) anual.push(mesesPreliminares.filter(m => m.startsWith(ano)).reduce((n, mes) => n + somaMes(C, mes, codigos, aceita), 0));
    // os 12 meses finais saem dos candidatos (somam o total de 12 meses); antes deles, o GED nos anos fechados
    const mensal = janela(ate, MESES_SERIE).map(mes => {
      if (ultimos.includes(mes) || Number(mes.slice(0, 4)) > GED_ATE) return cand.porMes.has(mes) ? somaMes(C, mes, codigos, aceita) : null;
      return somaMes(G, mes, codigos, aceita);
    });

    const partes = [], semPartes = [];
    for (const id of codigos) {
      const p = partesDe(id);
      if (p.length) partes.push(...p);
      else {
        // sem linha nas tabelas anuais: fica o nome que os eventos dão ao conflito (ex.: "Iran - Israel, United States of America")
        const reg = [C, G].flatMap(b => Object.entries(b.codigos[id]?.tipos || {})).map(([tipo, t]) => ({ tipo: Number(tipo), nomes: t.nomes, mes: t.periodo }))
          .sort((a, b) => b.mes.localeCompare(a.mes))[0];
        if (reg) semPartes.push([id, reg.tipo, reg.nomes.join(' / ')]);
        else log(`  UCDP: código ${id} (${chave}) não aparece no GED ${VERSAO} nem nos candidatos`);
      }
    }

    // mortes em 12 meses por país do evento e células de 1 grau
    const porPais = {}, celulas = new Map(), semPais = new Set(), prec = {};
    for (const mes of ultimos) {
      for (const [item, v] of Object.entries(C.mensal[mes] || {})) {
        const [id, cid] = item.split(':').map(Number);
        if (!codigos.has(id) || !aceita(id, cid)) continue;
        const a2 = a2PorId[cid];
        if (a2) porPais[a2] = (porPais[a2] || 0) + v[0]; else if (v[0]) semPais.add(C.local[cid]);
      }
      for (const [item, pp] of Object.entries(C.precisao[mes] || {})) {
        const [id, cid] = item.split(':').map(Number);
        if (codigos.has(id) && aceita(id, cid)) for (const [p, n] of Object.entries(pp)) prec[p] = (prec[p] || 0) + n;
      }
      for (const [item, mapa] of Object.entries(C.malhas[mes] || {})) {
        const [id, cid] = item.split(':').map(Number);
        if (!codigos.has(id) || !aceita(id, cid)) continue;
        for (const [celula, m] of Object.entries(mapa)) {
          const c = celulas.get(celula) || [0, 0];
          c[0] += m[0]; c[1] += m[1];
          celulas.set(celula, c);
        }
      }
    }
    if (semPais.size) log(`  UCDP: país não mapeado em ${chave}: ${[...semPais].join(', ')}`);
    const locais = [...new Set([...regra.paises, ...Object.keys(porPais).sort()])];
    const todas = [...celulas].filter(([, c]) => c[0] >= CELULA_MIN).map(([k, c]) => { const [lat, lng] = k.split(':').map(Number); return { lat: lat + 0.5, lng: lng + 0.5, mortes: c[0] }; })
      .sort((a, b) => b.mortes - a.mortes || a.lat - b.lat || a.lng - b.lng);
    const dentro = todas.filter(c => locais.some(a2 => perto(formas.get(a2), c.lat, c.lng)));
    if (dentro.length < todas.length) log(`  UCDP: ${todas.length - dentro.length} célula(s) de ${chave} ficaram a mais de ${TOLERANCIA_GRAUS}° dos países do conflito e saíram`);

    return {
      ucdp: [...codigos], paises: regra.paises, locais: locais.filter(a2 => !regra.paises.includes(a2)),
      m12: m12.slice(0, 3), civis: m12[3], anual, mensal, partes, ...(semPartes.length ? { semPartes } : {}),
      manchas: dentro.slice(0, CELULAS_MAX).flatMap(c => [c.lat, c.lng, c.mortes]),
      desl: regra.paises.map(a2 => porPaisAcnur.get(a2)).map((d, i) => d && [regra.paises[i], d.ano, d.refugiados, d.internos]).filter(Boolean),
      porPais, prec,
    };
  }

  const conflitos = {};
  for (const [id, regra] of Object.entries(RECORTES)) conflitos[id] = { id, nome: regra.nome, ...montar(id, regra), ...(regra.nota ? { nota: regra.nota } : {}), ...(regra.notaSerie ? { notaSerie: regra.notaSerie } : {}) };
  // violência unilateral à parte: só o total de 12 meses, o ator e o código
  for (const [chave, regra] of Object.entries(EXTRAS)) {
    const x = montar(chave, regra), ator = x.partes.find(p => p.v === 3)?.a?.[0] || null;
    const dono = conflitos[regra.em];
    if (!dono) continue;
    dono.unilateral = { ucdp: x.ucdp, m12: x.m12, ...(ator ? { ator } : {}) };
    // para saber quem representa o país no globo, essas mortes contam para o conflito que as mostra
    for (const [a2, n] of Object.entries(x.porPais)) dono.porPais[a2] = (dono.porPais[a2] || 0) + n;
  }
  // a mesma morte em dois recortes (um código e um país aceitos pelos dois): cada um diz quanto partilha com o outro
  const cobertura = {};
  for (const mes of ultimos) for (const [item, v] of Object.entries(C.mensal[mes] || {})) {
    const [id, cid] = item.split(':').map(Number);
    const a2 = a2PorId[cid];
    if (a2 && Object.keys(CASOS).some(k => recortes[k].codigos.has(id) && recortes[k].aceita(id, cid))) cobertura[a2] = (cobertura[a2] || 0) + v[0];
    const donos = Object.keys(RECORTES).filter(k => recortes[k].codigos.has(id) && recortes[k].aceita(id, cid));
    if (donos.length > 1 && v[0]) for (const k of donos) for (const outro of donos) if (outro !== k) {
      const s = conflitos[k].sobre ||= {};
      s[outro] = (s[outro] || 0) + v[0];
    }
  }
  for (const c of Object.values(conflitos)) if (c.sobre) c.sobre = Object.entries(c.sobre);
  /* Total e zona de cada país na mesma janela e no mesmo conjunto de eventos (todos os conflitos, da lista ou não), cada
     evento uma vez só. zonas[a2] = { mortes, eventos, w, lat, lng, conf }: o centro é a média das coordenadas pesada
     pelas mortes (mais meio, para o evento sem morte contar), e conf soma as mortes por nome de conflito do UCDP. */
  const totalPais = {}, zonas = {}, naoMapeados = new Set(), naJanela = new Set(ultimos);
  for (const [, cid, rotulo, mes, best, nome, lat, lng] of cand.eventosPais) {
    if (!naJanela.has(mes)) continue;
    const a2 = a2PorId[cid];
    if (!a2) { naoMapeados.add(rotulo); continue; }
    totalPais[a2] = (totalPais[a2] || 0) + best;
    const z = zonas[a2] ||= { mortes: 0, eventos: 0, w: 0, lat: 0, lng: 0, conf: {} };
    z.mortes += best; z.eventos++;
    if (lat != null && lng != null) { const w = best + 0.5; z.w += w; z.lat += lat * w; z.lng += lng * w; }
    if (nome) z.conf[nome] = (z.conf[nome] || 0) + best;
  }
  if (naoMapeados.size) log(`  UCDP: país não mapeado nos totais por país: ${[...naoMapeados].join(', ')}`);

  const segundos = (Date.now() - inicio) / 1000;
  const lidos = [ged, acd, naoEstatal, unilateral].map(r => r.lidoEm).concat(cand.arquivos.map(a => a.lidoEm), [...porPaisAcnur.values()].map(p => p.lidoEm)).filter(Boolean).sort();
  const versoesCand = cand.arquivos.map(a => a.versao);
  log(`Conflitos (UCDP e ACNUR): ${Object.keys(conflitos).length} recortes até ${ate}; candidatos ${versoesCand.join(', ')}; ${conta.rede} arquivo(s) da rede (${(conta.bytes / 1e6).toFixed(1)} MB), ${conta.cache} do cache, em ${segundos.toFixed(1)} s`);
  for (const m of medidas.filter(x => x.baixar + x.ler > 5)) log(`  ${m.chave}: ${(m.bytes / 1e6).toFixed(1)} MB, ${m.baixar.toFixed(1)} s baixando, ${m.ler.toFixed(1)} s lendo`);
  return {
    conflitos, cobertura, totalPais, zonas, quedas, segundos, medidas, conta,
    meta: { ate, gedVersao: VERSAO, gedAte: GED_ATE, serieIni: SERIE_INI, candidatos: versoesCand, lidoEm: lidos.at(-1) || null },
    fontes: fontesConflitos(versoesCand),
  };
}

/* As quatro linhas de meta.fontes, com a citação que cada base pede (cit) e a licença. */
export function fontesConflitos(versoesCand = []) {
  const licenca = 'CC BY 4.0';
  return [
    { o: 'Conflitos: mortes e mortes de civis em 12 meses, manchas e ano corrente', f: `UCDP Candidate Events Dataset (Uppsala)${versoesCand.length ? `, versões ${versoesCand.join(', ')}` : ''}: dados preliminares, publicados todo mês`,
      u: UCDP, cit: [CITA.candidatos], lic: licenca },
    { o: `Conflitos: mortes por ano (${SERIE_INI} a ${GED_ATE})`, f: `UCDP Georeferenced Event Dataset (GED) ${VERSAO}`, u: UCDP + ARQ.ged.replace('-csv.zip', '.pdf'), cit: [ARTIGO, CITA.ged], lic: licenca },
    { o: 'Conflitos: partes, apoios, início e o que se disputa', f: `UCDP/PRIO Armed Conflict Dataset, UCDP Non-State Conflict Dataset e UCDP One-sided Violence Dataset, versão ${VERSAO}`,
      u: UCDP, cit: [ARTIGO, CITA.acd, CITA.naoEstatal, CITA.unilateral], lic: licenca },
    { o: 'Conflitos: refugiados e deslocados internos por país', f: 'ACNUR (UNHCR): Refugee Population Statistics Database, por país de origem', u: 'https://www.unhcr.org/refugee-statistics/',
      cit: ['UNHCR Refugee Population Statistics Database. https://www.unhcr.org/refugee-statistics/'], lic: licenca },
  ];
}

/* ---------------------------------------------------------- lista do data.js */
/* Junta os recortes, as tensões da curadoria e as zonas por país numa lista só (ATLAS.conflitos), já na ordem da lista
   "Conflitos": primeiro os 20 conflitos por mortes em 12 meses (as tensões sem contagem no fim), depois as outras zonas.
   - zonas: a lista por país de antes ({ nome, a2, lat, lng, tipo, int, mortes, principais }), dos candidatos do UCDP.
   - Um país é representado por um conflito, e sai da lista por país, quando pelo menos COBERTURA_MIN das mortes
     registradas nele no período vêm dos conflitos que o têm na lista de países da curadoria (contando a violência
     unilateral mostrada à parte). Evento de um conflito num país fora da lista dele (ex.: um ataque no mar atribuído
     a um terceiro país) não faz o conflito representar esse país.
     As duas contas e o número da zona por país saem dos mesmos eventos (det.cobertura, det.totalPais e det.zonas),
     cada evento uma vez só, mesmo quando o UCDP o publica de novo, revisado, num arquivo mais novo.
     Quem o representa é o conflito com mais mortes nele (rep). As outras zonas não têm id: valem pelo código do país.
   - Tensão com o mesmo id de um recorte (Caxemira) vira uma ficha só: o texto e a posição da tensão, os números do UCDP. */
// Intensidade de um conflito com contagem: 3 = 10 mil mortes ou mais em 12 meses; 2 = guerra (1.000+); 1 = de 100 a 999; 0 = menos de 100.
export const intensidade = best => best >= 10000 ? 3 : best >= 1000 ? 2 : best >= 100 ? 1 : 0;
export function listaConflitos({ det, zonas, tensoes, paises }) {
  const byA2 = new Map(paises.map(p => [p.a2, p]));
  const lista = [], porId = new Map();
  for (const c of Object.values(det.conflitos)) {
    const { porPais, prec, ...resto } = c, best = c.m12[0];
    const p0 = byA2.get(c.paises[0]);
    const u = { ...resto, tipo: best >= 1000 ? 'guerra' : 'conflito', int: intensidade(best),
      lat: c.manchas.length ? c.manchas[0] : p0.lat, lng: c.manchas.length ? c.manchas[1] : p0.lng, mortes: best, rep: [] };
    lista.push(u); porId.set(c.id, u);
  }
  for (const t of tensoes) {
    const id = slug(t.nome), u = porId.get(id);
    if (u) Object.assign(u, { tipo: 'tensao', manual: true, int: t.int, lat: t.lat, lng: t.lng, desc: t.desc });
    else lista.push({ id, ...t, tipo: 'tensao', manual: true });
  }
  const outras = [];
  for (const z of zonas) {
    // só conta, e só pode representar o país, o conflito que o tem na lista de países da curadoria
    const donos = Object.values(det.conflitos).filter(c => c.paises.includes(z.a2)).map(c => [c.id, c.porPais[z.a2] || 0]).sort((a, b) => b[1] - a[1]);
    const cob = Math.min(det.cobertura[z.a2] || 0, donos.reduce((n, d) => n + d[1], 0)), total = det.totalPais[z.a2] || 0;
    const dono = cob > 0 && cob >= total * COBERTURA_MIN ? donos[0] : null;
    if (dono && dono[1] > 0) porId.get(dono[0]).rep.push(z.a2);
    else outras.push(z);
  }
  const ordem = c => c.mortes == null ? -1 : c.mortes;
  const vinte = lista.map((c, i) => [c, i]).sort((a, b) => ordem(b[0]) - ordem(a[0]) || a[1] - b[1]).map(([c]) => c);
  // campos na ordem de leitura do data.js
  const arruma = ({ id, nome, tipo, int, lat, lng, mortes, manual, desc, paises: ps, rep, locais, ...resto }) =>
    ({ id, nome, tipo, int, lat, lng, ...(mortes != null ? { mortes } : {}), ...(manual ? { manual } : {}), ...(desc ? { desc } : {}),
      ...(ps ? { paises: ps, rep, locais } : {}), ...resto });
  return [...vinte.map(arruma), ...outras.sort((a, b) => b.mortes - a.mortes)];
}

/* ------------------------------------------------------------- verificador */
/* Problemas de um conflito detalhado do data.js (lista vazia = está são). Usado por check-data.mjs.
   meta: ATLAS.meta.conflitosDet; temA2: código -> existe no Atlas; formas: mapaContornos(). */
export function problemasConflito(c, meta, temA2, formas) {
  const erros = [], int = n => Number.isSafeInteger(n) && n >= 0;
  const anos = meta.gedAte - meta.serieIni + 1;
  if (!Array.isArray(c.ucdp) || !c.ucdp.length || c.ucdp.some(x => !int(x)) || new Set(c.ucdp).size !== c.ucdp.length) erros.push('códigos do UCDP ausentes ou repetidos');
  const regra = RECORTES[c.id];
  if (regra && regra.ucdp.some(x => !(c.ucdp || []).includes(x))) erros.push('falta um código da lista aprovada');
  for (const k of ['paises', 'rep', 'locais']) {
    if (!Array.isArray(c[k])) { erros.push(`lista "${k}" ausente`); continue; }
    for (const a2 of c[k]) if (!temA2(a2)) erros.push(`${k}: país "${a2}" não existe no Atlas`);
  }
  if (!c.paises?.length) erros.push('sem país da curadoria');
  if (!Array.isArray(c.m12) || c.m12.length !== 3 || !c.m12.every(int)) erros.push('mortes em 12 meses (best, low, high) ausentes ou inválidas');
  else if (c.mortes !== c.m12[0]) erros.push('mortes difere da estimativa best de 12 meses');
  if (!int(c.civis)) erros.push('mortes de civis ausentes');
  const prelim = Number(String(meta.ate).slice(0, 4)) - meta.gedAte;   // anos depois do GED, um por barra preliminar
  if (!Array.isArray(c.anual) || !(prelim >= 1) || c.anual.length !== anos + prelim || !c.anual.every(int)) erros.push(`série anual: esperava ${anos} anos fechados e ${prelim} preliminar(es), até ${meta.ate}`);
  if (!c.manual && Number.isInteger(c.mortes)) {
    if (c.int !== intensidade(c.mortes) || c.tipo !== (c.mortes >= 1000 ? 'guerra' : 'conflito')) erros.push('tipo ou intensidade não batem com as mortes em 12 meses');
  }
  for (const a2 of c.rep || []) if (!(c.paises || []).includes(a2)) erros.push(`representa "${a2}", que não está na lista de países do conflito`);
  if (!Array.isArray(c.mensal) || c.mensal.length !== MESES_SERIE || !c.mensal.every(int)) erros.push(`série mensal: esperava ${MESES_SERIE} meses com número`);
  else if (Array.isArray(c.m12) && c.mensal.slice(-12).reduce((n, v) => n + v, 0) !== c.m12[0]) erros.push('a soma dos 12 meses da série mensal difere de mortes em 12 meses');
  if (!Array.isArray(c.partes)) erros.push('lista de partes ausente');
  else {
    for (const p of c.partes) {
      if (!(c.ucdp || []).includes(p.c) || ![1, 2, 3].includes(p.v) || !int(p.ano) || !p.a?.length || (p.v !== 3 && !p.b?.length)) erros.push(`partes do código ${p.c}: linha inválida`);
      if (p.v === 1 && (!/^\d{4}-\d{2}-\d{2}$/.test(p.ini || '') || !INCOMPATIBILIDADE[p.inc])) erros.push(`partes do código ${p.c}: conflito estatal sem início ou sem o que se disputa`);
    }
    // todo código tem as partes ou o motivo: o nome que os eventos dão ao conflito, porque as tabelas anuais não o trazem
    const com = new Set([...c.partes.map(p => p.c), ...(c.semPartes || []).map(s => s[0])]);
    for (const x of c.ucdp || []) if (!com.has(x)) erros.push(`código ${x} sem partes nem nome do conflito`);
    for (const s of c.semPartes || []) if (!int(s[0]) || ![1, 2, 3].includes(s[1]) || !s[2]) erros.push(`semPartes do código ${s[0]}: registro inválido`);
  }
  if (!Array.isArray(c.manchas) || c.manchas.length % 3 || c.manchas.length > CELULAS_MAX * 3) erros.push('manchas ausentes ou fora do formato');
  else {
    let soma = 0, antes = Infinity;
    const vistos = new Set(), lugares = [...(c.paises || []), ...(c.locais || [])];
    for (let i = 0; i < c.manchas.length; i += 3) {
      const [lat, lng, m] = c.manchas.slice(i, i + 3), k = lat + '|' + lng;
      if (!Number.isInteger(lat - 0.5) || !Number.isInteger(lng - 0.5) || lat <= -90 || lat >= 90 || lng <= -180 || lng >= 180) erros.push(`mancha ${k}: não é centro de célula de 1 grau`);
      else if (!lugares.some(a2 => perto(formas.get(a2), lat, lng))) erros.push(`mancha ${k}: a mais de ${TOLERANCIA_GRAUS}° dos países do conflito`);
      if (vistos.has(k)) erros.push(`mancha ${k} repetida`);
      if (!int(m) || m < CELULA_MIN || m > antes) erros.push(`mancha ${k}: mortes abaixo de ${CELULA_MIN} ou fora de ordem`);
      vistos.add(k); antes = m; soma += m;
    }
    if (Array.isArray(c.m12) && soma > c.m12[0]) erros.push('a soma das manchas passa das mortes em 12 meses');
    if (c.manchas.length && !c.manual && (c.lat !== c.manchas[0] || c.lng !== c.manchas[1])) erros.push('o marcador não está na célula de mais mortes');
  }
  if (!Array.isArray(c.desl) || c.desl.length !== (c.paises || []).length) erros.push('falta a linha do ACNUR de algum país da curadoria');
  else for (const [a2, ano, ref, idp] of c.desl) {
    if (!(c.paises || []).includes(a2) || !Number.isInteger(ano) || ano < 2000 || [ref, idp].some(n => n != null && !int(n)) || (ref == null && idp == null)) erros.push(`ACNUR de ${a2}: sem ano ou sem número`);
  }
  if (c.unilateral && (!Array.isArray(c.unilateral.m12) || !c.unilateral.m12.every(int) || !c.unilateral.ucdp?.length)) erros.push('violência unilateral à parte: sem número ou sem código');
  if (c.unilateral && (c.ucdp || []).some(x => c.unilateral.ucdp.includes(x))) erros.push('a violência unilateral à parte entrou na soma do conflito');
  for (const s of c.sobre || []) if (!RECORTES[s[0]] || !int(s[1])) erros.push('sobreposição com outro conflito inválida');
  return erros;
}

/* ------------------------------------------------- fichas de contexto (A-42) */
/* Curadoria em data/conflitos.json: uma ficha por conflito da lista (o mesmo id de ATLAS.conflitos), com o contexto em
   paráfrase das leituras do dono. Entra no data.js como c.ctx, sem tocar nos campos do UCDP e do ACNUR (nome, tipo,
   paises, ucdp e partes do conflito continuam os da coleta). Usado por build-data.mjs (aplicarFichas) e por
   check-data.mjs (problemasFicha). Regras:
   - causa, raizes.texto e cada situacao.texto: duas ou três frases; vazios só com emPreparacao (sem leitura ainda)
     ou com a lacuna escrita (o que as leituras não cobrem);
   - raizes.desde: ano ("1991") ou década ("anos 1980"), só quando a leitura diz; senão, vazio;
   - situacao: lista; cada item com data (ano da leitura), fonte (autor) e, na ficha de vários países, o país;
   - lacuna obrigatória quando a situação mais recente é de três anos ou mais antes do fim da janela do UCDP
     (meta.conflitosDet.ate): a leitura parou antes do período dos números, e o painel diz o que fica de fora;
   - gargalos: nomes de ATLAS.gargalos; minerais: chaves de data/minerais.json que têm camada no Atlas;
   - leituras: autor, título, ano e capítulo (vazio quando a nota não traz); url só em relatório público;
   - nada de caminho de máquina nem de citação da pasta de notas: o repositório é público. */
// A linha da lista "Fontes" (meta.fontes) do contexto dos conflitos.
export const FONTE_CONTEXTO = { o: 'Conflitos: contexto e leituras', f: 'Curadoria própria do Atlas, em paráfrase de livros e relatórios públicos; a lista de leituras de cada conflito fica no painel dele, em "Para ler"', u: null };
export const TIPOS_FICHA = ['guerra entre Estados', 'guerra civil', 'Estado contra grupo armado', 'insurgência jihadista', 'crime organizado', 'tensão sem combate'];
const CAMPOS_FICHA = ['tipo', 'paises', 'ucdp', 'partes', 'raizes', 'causa', 'situacao', 'recursos', 'gargalos', 'minerais', 'leituras', 'lacuna', 'emPreparacao'];
// chave de minerais.json -> id do mineral nas camadas do Atlas (a mesma regra de loadMinerais: grafitaNatural -> grafita-natural)
export const idMineral = chave => chave.replace(/[A-Z]/g, c => '-' + c.toLowerCase());
const frases = t => (t.match(/[.!?](?=\s|$)/g) || []).length;
const textoOk = t => typeof t === 'string' && t.trim() === t && t.length <= 520 && (t === '' || (frases(t) >= 2 && frases(t) <= 3 && /[.!?]$/.test(t)));
const PROIBIDO = /[A-Za-z]:\\|\/Users\/|\/home\/|obsidian|vault|\.md\b/i;
/* Problemas de uma ficha já no formato do data.js (c.ctx). conflito: o item de ATLAS.conflitos; gargalos: nomes dos
   gargalos do Atlas; minerais: ids dos minerais com camada; temA2: código -> existe no Atlas; ate: último mês da janela
   do UCDP (AAAA-MM), para a regra da lacuna. Lista vazia = está sã. */
export const ANOS_SEM_LACUNA = 3;
export function problemasFicha(f, { conflito, gargalos, minerais, temA2, ate }) {
  const e = [], texto = (v, onde) => { if (!textoOk(v)) e.push(`${onde}: texto fora da regra (string de duas ou três frases, até 520 caracteres)`); };
  const lista = (v, onde) => { if (!Array.isArray(v)) { e.push(`${onde}: deveria ser uma lista`); return []; } return v; };
  for (const k of Object.keys(f)) if (!CAMPOS_FICHA.includes(k)) e.push(`campo desconhecido "${k}"`);
  if (!TIPOS_FICHA.includes(f.tipo)) e.push(`tipo "${f.tipo}" fora da lista (${TIPOS_FICHA.join(', ')})`);
  const ps = lista(f.paises, 'paises');
  if (!ps.length) e.push('sem país');
  for (const a2 of ps) if (!temA2(a2)) e.push(`paises: "${a2}" não existe no Atlas`);
  // os países e os códigos do conflito com números são os da lista aprovada: a ficha não pode divergir deles
  if (conflito.paises && (ps.length !== conflito.paises.length || ps.some(a2 => !conflito.paises.includes(a2)))) e.push(`paises (${ps.join(', ')}) diferem dos do conflito (${conflito.paises.join(', ')})`);
  const uc = lista(f.ucdp, 'ucdp');
  if (uc.some(x => !Number.isSafeInteger(x)) || new Set(uc).size !== uc.length) e.push('ucdp: códigos inválidos ou repetidos');
  if (conflito.m12) {
    if (!uc.length) e.push('ucdp: conflito com números sem os códigos da lista');
    for (const x of uc) if (!(conflito.ucdp || []).includes(x)) e.push(`ucdp: o código ${x} não está entre os do conflito`);
  } else if (uc.length) e.push('ucdp: tensão sem contagem não leva código');
  for (const [i, p] of lista(f.partes, 'partes').entries()) {
    if (!p || typeof p.nome !== 'string' || !p.nome.trim() || typeof p.papel !== 'string' || !p.papel.trim() || Object.keys(p).some(k => !['nome', 'papel'].includes(k))) e.push(`partes[${i}]: precisa de nome e papel`);
  }
  if (!f.raizes || typeof f.raizes !== 'object') e.push('raizes ausente');
  else {
    if (!/^(\d{4}|anos \d{4})?$/.test(f.raizes.desde ?? '-')) e.push(`raizes.desde "${f.raizes.desde}": ano (1991), década (anos 1980) ou vazio`);
    texto(f.raizes.texto, 'raizes.texto');
  }
  texto(f.causa, 'causa');
  const sit = lista(f.situacao, 'situacao');
  for (const [i, s] of sit.entries()) {
    const onde = `situacao[${i}]`;
    if (!s || typeof s !== 'object') { e.push(`${onde}: inválida`); continue; }
    texto(s.texto, onde);
    if (!s.texto) e.push(`${onde}: sem texto`);
    if (!/^\d{4}$/.test(s.data || '')) e.push(`${onde}: sem data (ano da leitura, AAAA)`);
    if (typeof s.fonte !== 'string' || !s.fonte.trim()) e.push(`${onde}: sem fonte (autor)`);
    if (s.pais != null && !ps.includes(s.pais)) e.push(`${onde}: país "${s.pais}" fora da ficha`);
    if (sit.length > 1 && !s.pais) e.push(`${onde}: com mais de uma situação, cada uma diz o país`);
  }
  for (const [i, r] of lista(f.recursos, 'recursos').entries()) if (typeof r !== 'string' || !r.trim()) e.push(`recursos[${i}]: texto vazio`);
  for (const g of lista(f.gargalos, 'gargalos')) if (!gargalos.has(g)) e.push(`gargalos: "${g}" não é um gargalo do Atlas (${[...gargalos].join(', ')})`);
  for (const m of lista(f.minerais, 'minerais')) if (!minerais.has(m)) e.push(`minerais: "${m}" não tem camada no Atlas (${[...minerais].join(', ')})`);
  const leit = lista(f.leituras, 'leituras');
  for (const [i, l] of leit.entries()) {
    const onde = `leituras[${i}]`;
    if (!l || typeof l.autor !== 'string' || !l.autor.trim() || typeof l.titulo !== 'string' || !l.titulo.trim()) e.push(`${onde}: sem autor ou título`);
    else if (!Number.isInteger(l.ano) || l.ano < 1900 || l.ano > 2100) e.push(`${onde}: ano inválido`);
    else if (typeof l.capitulo !== 'string') e.push(`${onde}: capítulo deveria ser texto (vazio quando a nota não traz)`);
    else if (l.url != null && !/^https:\/\//.test(l.url)) e.push(`${onde}: url sem https`);
  }
  if (f.lacuna != null && (typeof f.lacuna !== 'string' || !f.lacuna.trim())) e.push('lacuna vazia');
  if (f.emPreparacao != null && f.emPreparacao !== true) e.push('emPreparacao só existe como true');
  if (f.emPreparacao) {
    // conflito sem leitura: nenhum texto, nada ligado; o painel diz "Contexto em preparação"
    if (f.causa || f.raizes?.texto || f.raizes?.desde || sit.length || leit.length || (f.partes || []).length || (f.recursos || []).length || (f.gargalos || []).length || (f.minerais || []).length || f.lacuna) e.push('ficha em preparação com conteúdo: os textos ficam vazios até haver leitura');
  } else {
    if (!leit.length) e.push('sem leitura (ficha sem leitura vai com emPreparacao)');
    if (!sit.length) e.push('sem situação');
    if ((!f.causa || !f.raizes?.texto) && !f.lacuna) e.push('causa ou raízes vazias sem a lacuna escrita');
    // leitura que parou três anos ou mais antes dos números do UCDP: a ficha diz o que fica de fora
    const ultima = Math.max(...sit.map(s => +s?.data).filter(Number.isInteger));
    if (!/^\d{4}-\d{2}$/.test(ate || '')) e.push('sem o último mês da janela do UCDP (ate), para conferir a lacuna');
    else if (Number.isFinite(ultima) && ultima <= +ate.slice(0, 4) - ANOS_SEM_LACUNA && !f.lacuna) e.push(`situação mais recente de ${ultima}, ${ANOS_SEM_LACUNA} anos ou mais antes da janela do UCDP (até ${ate}), sem a lacuna dizendo o que a leitura não cobre`);
  }
  if (PROIBIDO.test(JSON.stringify(f))) e.push('cita caminho de máquina ou a pasta de notas (o repositório é público)');
  return e;
}
/* Lê as fichas de data/conflitos.json (json: o arquivo já lido) e põe cada uma em c.ctx, no conflito de mesmo id.
   Todo conflito da lista (com id) tem de ter ficha, e o nome da ficha tem de ser o do conflito. Os minerais passam da
   chave de minerais.json para o id da camada. Para o build com a mensagem do primeiro problema; devolve as fichas. */
export function aplicarFichas(json, { conflitos, gargalos, minerais, temA2, ate }) {
  const onde = 'data/conflitos.json';
  if (!json || !Array.isArray(json.conflitos)) throw new Error(`${onde}: falta a lista "conflitos"`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(json.conferidoEm || '')) throw new Error(`${onde}: "conferidoEm" ausente ou fora do formato AAAA-MM-DD`);
  const porId = new Map(conflitos.filter(c => c.id).map(c => [c.id, c]));
  const vistos = new Set(), refs = { gargalos: new Set(gargalos), minerais: new Set(minerais), temA2, ate };
  const fichas = [];
  for (const [i, bruta] of json.conflitos.entries()) {
    const { id, nome, ...resto } = bruta || {};
    const c = porId.get(id), aqui = `${onde}, ficha "${id || i + 1}"`;
    if (!c) throw new Error(`${aqui}: id que não está na lista de conflitos do Atlas`);
    if (vistos.has(id)) throw new Error(`${aqui}: id repetido`);
    vistos.add(id);
    if (nome !== c.nome) throw new Error(`${aqui}: nome "${nome}" difere do conflito ("${c.nome}")`);
    const ctx = { ...resto, minerais: Array.isArray(resto.minerais) ? resto.minerais.map(idMineral) : resto.minerais };
    const problemas = problemasFicha(ctx, { conflito: c, ...refs });
    if (problemas.length) throw new Error(`${aqui}: ${problemas.join('; ')}`);
    fichas.push([c, ctx]);
  }
  const faltam = [...porId.keys()].filter(id => !vistos.has(id));
  if (faltam.length) throw new Error(`${onde}: faltam as fichas de ${faltam.join(', ')}`);
  for (const [c, ctx] of fichas) c.ctx = ctx;
  return fichas.map(([, ctx]) => ctx);
}

/* ------------------------------------------------------------- rodar sozinho */
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const contexto = { window: {} };
    vm.runInNewContext(await fs.readFile(path.join(ROOT, 'js', 'data.js'), 'utf8'), contexto);
    const r = await coletarConflitos({ paises: contexto.window.ATLAS.paises, refresh: process.argv.includes('--refresh'), cacheDir: path.join(ROOT, 'data', 'cache', 'conflitos') });
    for (const c of Object.values(r.conflitos)) console.log(`${c.id.padEnd(24)} ${String(c.m12[0]).padStart(7)} mortes · ${String(c.civis).padStart(6)} civis · ${c.manchas.length / 3} manchas · ${c.partes.length} partes`);
    if (process.argv.includes('--json')) await fs.writeFile(process.argv[process.argv.indexOf('--json') + 1], JSON.stringify(r, null, 1));
  } catch (erro) {
    console.error('FALHOU:', erro.message);
    process.exitCode = 1;
  }
}
