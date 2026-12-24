/* ============================================================================
   Atlas Geopolítico — dado mais recente de cada indicador (A-35)
   ----------------------------------------------------------------------------
   O número mais recente já divulgado de juros, inflação, desemprego, PIB e dívida
   para Brasil, EUA, China e os países da União Europeia. Vai só para o perfil
   (campo "rec" de cada país): o mapa, o ranking e o comparador continuam com o
   último ano fechado.

   Catálogo das fontes: atlas/data/recentes-fontes.json (vindo da C-11, do Codex).
   Cache: atlas/data/cache/recentes/ (um arquivo por endereço, mesmo nome que o
   coletor da C-11 usava). Sem --refresh, o que está no cache vale, inclusive a
   falha registrada de uma fonte; só o que falta no cache é baixado.

   Só dado realizado ou decisão já tomada: período encerrado até a data da
   leitura, nenhuma observação marcada como previsão. Uma fonte que falha não
   derruba a coleta: o indicador fica de fora e o motivo vai para o log.

   build-data.mjs chama coletarRecentes(); check-data.mjs usa as regras
   (faixas, tipos de período e janela de idade) exportadas aqui.
   Sem dependências: só Node 18+.
   ========================================================================== */
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';

/* ------------------------------------------------- regras (build e verificador) */
export const RECENTES_ORDEM = ['juros', 'infl', 'desemp', 'pib', 'divida'];
// Faixas de triagem da C-11 (C-11-validar.mjs): juros nominais negativos são possíveis; desemprego é proporção;
// PIB e preços não caem mais de 100%; a dívida pode passar de várias vezes o PIB.
export const RECENTES_FAIXA = { juros: [-5, 100], infl: [-100, 1000], desemp: [0, 100], pib: [-100, 300], divida: [0, 500] };
export const RECENTES_TIPOS = { juros: ['decisão'], infl: ['mês'], desemp: ['mês', 'trimestre móvel'], pib: ['trimestre'], divida: ['mês', 'trimestre'] };
export const RECENTES_MARCAS = ['e', 'p'];   // e: prévia ou estimativa; p: provisório. Previsão (f) nunca entra.
// Data que existe no calendário (como no validador da C-11): '2026-13-01' e '2026-02-30' são recusadas sem lançar exceção.
const iso = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s + 'T00:00:00Z'))
  && new Date(s + 'T00:00:00Z').toISOString().startsWith(s);

// Último dia do período ('AAAA-MM-DD'), ou null se o período não tiver o formato do tipo.
export function fimPeriodo(tipo, periodo) {
  if (typeof periodo !== 'string') return null;
  if (tipo === 'decisão') return iso(periodo) ? periodo : null;
  const m = tipo === 'trimestre' ? /^(\d{4})-Q([1-4])$/.exec(periodo) : /^(\d{4})-(0[1-9]|1[0-2])$/.exec(periodo);
  if (!m) return null;
  const mes = Number(m[2]) * (tipo === 'trimestre' ? 3 : 1);
  return new Date(Date.UTC(Number(m[1]), mes, 0)).toISOString().slice(0, 10);
}

// Janela da C-11: o período termina no máximo 12 meses antes da leitura (9 meses nas séries trimestrais).
export function limiteIdade(tipo, lidoEm) {
  const meses = tipo.startsWith('trimestre') ? 9 : 12;
  const [ano, mes, dia] = lidoEm.split('-').map(Number);
  const d = new Date(Date.UTC(ano, mes - 1 - meses, 1));
  const ultimo = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(dia, ultimo));
  return { meses, desde: d.toISOString().slice(0, 10) };
}

/* Confere um valor de p.rec. Devolve a lista de problemas (vazia = válido).
   geradoEm: data da geração dos dados. A idade do período é medida a partir dela, não da leitura: uma resposta
   lida há meses e guardada no cache não pode passar por nova só porque a idade foi contada da data em que foi lida.
   Sem ela (dado antigo, sem meta.geradoEm), vale a data da leitura. */
export function problemasRecente(chave, r, geradoEm) {
  const erros = [];
  if (!RECENTES_FAIXA[chave]) return ['indicador desconhecido'];
  if (!r || typeof r !== 'object') return ['formato inválido'];
  const [min, max] = RECENTES_FAIXA[chave];
  if (typeof r.valor !== 'number' || !Number.isFinite(r.valor)) erros.push(`valor não numérico (${JSON.stringify(r.valor)})`);
  else if (r.valor < min || r.valor > max) erros.push(`valor ${r.valor} fora da faixa de ${min} a ${max}`);
  if (r.min != null && (typeof r.min !== 'number' || !Number.isFinite(r.min) || r.min > r.valor || r.min < min)) erros.push(`piso da faixa inválido (${JSON.stringify(r.min)})`);
  if (typeof r.unidade !== 'string' || !r.unidade.trim()) erros.push('sem unidade');
  if (!RECENTES_TIPOS[chave].includes(r.tipoPeriodo)) erros.push(`tipo de período "${r.tipoPeriodo}" não permitido (${RECENTES_TIPOS[chave].join(', ')})`);
  if (!iso(r.lidoEm)) erros.push(`data de leitura inválida (${JSON.stringify(r.lidoEm)})`);
  const fim = RECENTES_TIPOS[chave].includes(r.tipoPeriodo) ? fimPeriodo(r.tipoPeriodo, r.periodo) : null;
  if (!fim) erros.push(`período inválido (${JSON.stringify(r.periodo)})`);
  else if (iso(r.lidoEm)) {
    if (fim > r.lidoEm) erros.push(`período ${r.periodo} termina depois da leitura (${r.lidoEm}): projeção?`);
    const ref = iso(geradoEm) && geradoEm > r.lidoEm ? geradoEm : r.lidoEm;
    const { meses, desde } = limiteIdade(r.tipoPeriodo, ref);
    if (fim < desde) erros.push(`período ${r.periodo} mais velho que a janela de ${meses} meses contados de ${ref}${ref !== r.lidoEm ? ` (lido em ${r.lidoEm})` : ''}`);
  }
  if (typeof r.orgao !== 'string' || !r.orgao.trim()) erros.push('fonte sem sigla');
  if (typeof r.fonte !== 'string' || !r.fonte.trim()) erros.push('fonte sem nome');
  let url = null; try { url = new URL(r.url); } catch { /* inválido */ }
  if (!url || url.protocol !== 'https:' || url.username || url.password) erros.push(`endereço da fonte não é https (${JSON.stringify(r.url)})`);
  if (r.marca != null && (typeof r.marca !== 'string' || !r.marca || [...r.marca].some(c => !RECENTES_MARCAS.includes(c)))) erros.push(`marca da fonte desconhecida (${JSON.stringify(r.marca)})`);
  if (r.obs != null && (typeof r.obs !== 'string' || !r.obs.trim())) erros.push('observação vazia');
  return erros;
}

/* --------------------------------------------------------------- cache e rede */
const CACHE = new URL('../data/cache/recentes/', import.meta.url);
const CATALOGO = new URL('../data/recentes-fontes.json', import.meta.url);
const hoje = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());

/* Formato mínimo de cada resposta, conferido antes de ela entrar no cache. Uma página de indisponibilidade
   servida com status 200 (HTML no lugar do CSV, JSON sem a série) conta como queda da fonte: fica a última
   resposta boa do cache. Cada função devolve o motivo da recusa, ou '' quando o formato confere. */
export const FORMATOS = {
  sgs: c => Array.isArray(c) && c.length && c.every(l => l && typeof l.data === 'string' && 'valor' in l) ? '' : 'lista de observações da SGS ausente',
  decisoes: c => Array.isArray(c?.conteudo) ? '' : 'lista de decisões do Copom ausente',
  sidra: c => Array.isArray(c) && c[0]?.resultados?.[0]?.series?.[0]?.serie ? '' : 'série do IBGE ausente',
  eurostat: c => c?.dimension?.geo?.category?.index && c.dimension.time?.category?.index && c.value && Array.isArray(c.id) && Array.isArray(c.size) ? '' : 'estrutura do Eurostat ausente',
  lpr: c => Array.isArray(c?.records) ? '' : 'lista de cotações da LPR ausente',
  fred: coluna => t => t.split(/\r?\n/, 1)[0].trim() === 'observation_date,' + coluna ? '' : 'cabeçalho do CSV do FRED ausente',
  'bis-divida': t => !/^\s*</.test(t) && /,20\d{2}-Q[1-4],[\d.]+,A,/.test(t) ? '' : 'CSV do BIS sem observação trimestral',
  danmarks: t => /<Cube time="[\d-]+">\s*<Cube rate=/.test(t) ? '' : 'XML das taxas do Danmarks Nationalbank sem a taxa',
  // páginas e trechos de página dos bancos centrais e do NBS: o conteúdo de cada uma quem confere é a leitura
  html: t => /<[a-z][^>]*>/i.test(t) ? '' : 'página sem HTML',
};
const PAGINA = { texto: true, validar: FORMATOS.html };

// Como pedir a resposta principal de uma fonte do catálogo: texto ou JSON, e o formato que ela tem de ter.
function pedido(f) {
  if (f.formato === 'fred') return { texto: true, validar: FORMATOS.fred(f.coluna) };
  if (f.formato === 'bis-divida' || f.formato === 'danmarks') return { texto: true, validar: FORMATOS[f.formato] };
  if (f.formato === 'copom') return { validar: FORMATOS.decisoes };
  if (['sgs', 'sidra', 'eurostat', 'lpr'].includes(f.formato)) return { validar: FORMATOS[f.formato] };
  return PAGINA;
}

/* refresh: baixa de novo tudo o que for pedido. cache: pasta do cache; dia: data da leitura (outros só nos testes). */
export function rede({ refresh, cache = CACHE, dia = hoje }) {
  const consultas = new Map();
  const conta = { cache: 0, rede: 0, quedas: [] };
  async function gravar(destino, dados) {
    const temporario = new URL(destino.href + '.' + randomUUID());
    await writeFile(temporario, JSON.stringify(dados, null, 2) + '\n');
    await rename(temporario, destino);
  }
  /* O nome do arquivo é o mesmo do coletor da C-11: sha256 do endereço (e do formulário, quando há POST).
     guardarComo: endereço que dá o nome no lugar do pedido, quando este leva a data da leitura. Assim a resposta
     nova substitui a anterior, e a anterior continua valendo se a fonte cair. */
  async function carregar(url, texto, formulario, validar, guardarComo) {
    const nome = createHash('sha256').update(formulario ? guardarComo + '\n' + formulario : guardarComo).digest('hex') + '.json';
    const caminho = new URL(nome, cache);
    if (!refresh) {
      try { const salvo = JSON.parse(await readFile(caminho, 'utf8')); conta.cache++; return salvo; }
      catch (erro) { if (erro.code !== 'ENOENT') throw erro; }
    }
    conta.rede++;
    let resposta;
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(45000), ...(formulario ? { method: 'POST', body: new URLSearchParams(formulario) } : {}) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      let corpo;
      try { corpo = texto ? await r.text() : await r.json(); }
      catch { throw new Error('resposta fora do formato esperado: não é ' + (texto ? 'texto' : 'JSON')); }
      // só entra no cache o que tem o formato esperado: uma página de manutenção com status 200 não apaga a resposta boa
      const recusa = validar ? validar(corpo) : '';
      if (recusa) throw new Error('resposta fora do formato esperado: ' + recusa);
      resposta = { url, lidoEm: dia(), corpo };
    } catch (erro) {
      // fonte fora do ar ou fora do formato num --refresh: fica a última resposta boa do cache (com a data em que foi lida), como no resto do build
      try {
        const salvo = JSON.parse(await readFile(caminho, 'utf8'));
        if (!salvo.erro) { conta.quedas.push({ url, erro: erro.message, lidoEm: salvo.lidoEm }); return salvo; }
      } catch { /* sem resposta anterior */ }
      resposta = { url, lidoEm: dia(), erro: 'Falha na fonte (' + erro.message + ').' };
    }
    await gravar(caminho, resposta);
    return resposta;
  }
  async function consultar(url, { texto = false, validar = null, formulario = '', guardarComo = url } = {}) {
    const chave = guardarComo + formulario;
    if (!consultas.has(chave)) consultas.set(chave, carregar(url, texto, formulario, validar, guardarComo));
    const resposta = await consultas.get(chave);
    if (resposta.erro) throw Object.assign(new Error(resposta.erro), { lidoEm: resposta.lidoEm });
    return resposta;
  }
  return { consultar, conta };
}

/* ------------------------------------------------- leitura de cada formato
   Mesma lógica do coletor da C-11 (codex/entregas/C-11-coletar.mjs). As diferenças: a faixa do Fed sai com o piso
   (campo min), a Selic efetiva e o recuo da inflação dos EUA saem como dados, e a observação é escrita depois,
   em português, por observacao(). */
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
    .replace(/&nbsp;|&#160;| /g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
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
  const variacao = ['GDPC1', 'CPIAUCNS'].includes(fonte.coluna);
  for (const dia of dias) {
    const anterior = (Number(dia.slice(0, 4)) - 1) + dia.slice(4);
    if (variacao && !obs.has(anterior)) continue;
    const valor = variacao ? Number(((obs.get(dia) / obs.get(anterior) - 1) * 100).toFixed(2)) : obs.get(dia);
    // o índice mais recente não tinha base no mesmo mês do ano anterior: vale o último par comparável
    return { valor, periodo: periodoFred(dia, fonte.tipoPeriodo), ...(dia !== dias[0] ? { recuo: periodoFred(dias[0], fonte.tipoPeriodo) } : {}) };
  }
  throw new Error('Sem observação que permita a comparação no período.');
}

async function lerNBS(consultar, fonte, html) {
  const criterios = { infl: /Consumer Price Index in /i, desemp: /National Economy /i, pib: /Preliminary Accounting Results of GDP/i };
  let comunicado;
  // Cada página reúne vários comunicados. O PIB pode estar em uma página anterior.
  for (let i = 0; i < 8 && !comunicado; i++) {
    const url = i ? new URL('index_' + i + '.html', fonte.url).href : fonte.url;
    const lista = i ? (await consultar(url, PAGINA)).corpo : html;
    comunicado = links(lista, url).find(a => criterios[fonte.indicador].test(a.titulo));
    if (!lista.includes('PressRelease') && !lista.includes('Latest Releases')) break;
  }
  if (!comunicado) throw new Error('Comunicado do NBS ausente do índice recente.');
  const pagina = await consultar(comunicado.url, PAGINA);
  const texto = legivel(pagina.corpo);
  const base = { documento: comunicado.url, lidoEm: pagina.lidoEm };
  if (fonte.indicador === 'pib') {
    const q = achar(texto, /GDP for the (First|Second|Third|Fourth) Quarter of (\d{4})/i, 'Trimestre do PIB não confirmado.');
    const trimestre = ['first', 'second', 'third', 'fourth'].indexOf(q[1].toLowerCase()) + 1;
    const tabela = achar(texto, /Growth Rate Y\/Y\s*\(%\)[\s\S]{0,160}?\bGDP\s+([-\d., ]+?)\s+Primary [Ii]ndustry/, 'Linha do PIB trimestral não reconhecida.');
    const celulas = tabela[1].trim().split(/\s+/);
    if (![2, 4].includes(celulas.length)) throw new Error('Colunas do PIB trimestral não reconhecidas.');
    return { ...base, periodo: q[2] + '-Q' + trimestre, valor: numero(celulas[celulas.length / 2]) };
  }
  const anoPublicacao = achar(comunicado.url, /\/t(\d{4})(\d{2})\d{2}_/, 'Publicação sem data.');
  let mes;
  if (fonte.indicador === 'infl') {
    const m = achar(texto, /In (\w+) (\d{4}), China[’']s Consumer Price Index \(CPI\) (increased|decreased|rose|fell) by ([\d.]+)\s*(?:%|percent) year on year/i, 'Variação anual do CPI não reconhecida.');
    mes = mesNome.indexOf(m[1]) + 1;
    if (!mes) throw new Error('Mês do CPI não confirmado.');
    const valor = numero(m[4]) * (/decreased|fell/i.test(m[3]) ? -1 : 1);
    return { ...base, periodo: m[2] + '-' + String(mes).padStart(2, '0'), valor };
  }
  const m = achar(texto, /In (\w+), the (?:nationwide |national )?urban surveyed unemployment rate (?:was|stood at) ([\d.]+)\s*(?:percent|%)/i, 'Taxa mensal de desemprego urbano não reconhecida.');
  mes = mesNome.indexOf(m[1]) + 1;
  if (!mes) throw new Error('Mês do desemprego não confirmado.');
  const ano = Number(anoPublicacao[1]) - Number(mes > Number(anoPublicacao[2]));
  return { ...base, periodo: ano + '-' + String(mes).padStart(2, '0'), valor: numero(m[2]) };
}

function fracaoFed(s) {
  const m = /^(\d+)(?:-(\d+)\/(\d+))?$/.exec(s);
  if (!m) throw new Error('Limite da faixa do Fed não reconhecido.');
  return numero(m[1]) + (m[2] ? numero(m[2]) / numero(m[3]) : 0);
}

// O site público do BNR preenche os blocos de conteúdo com este mesmo formulário.
async function blocosBNR(consultar, html, url) {
  const slug = new URL(url).pathname.slice(1);
  const ids = [...html.matchAll(/class="block-wrapper"\s+id="(\d+)"/g)].map(m => m[1]);
  if (!ids.length) throw new Error('O portal do BNR não forneceu os blocos da publicação.');
  const blocos = await Promise.all(ids.map(bid => consultar('https://www.bnr.ro//blocks',
    { ...PAGINA, formulario: new URLSearchParams({ bid, currentSlug: slug, cat_id: '' }).toString() })));
  return blocos.map(r => r.corpo).join('\n');
}

async function jurosExterior(consultar, fonte, html, lidoEm) {
  const texto = legivel(html);
  const primeiraPagina = async (lista, base, teste) => {
    const a = links(lista, base).find(teste);
    if (!a) throw new Error('O índice da fonte não trouxe o comunicado esperado.');
    const r = await consultar(a.url, PAGINA);
    return { ...r, texto: legivel(r.corpo), documento: a.url };
  };
  let pagina;
  switch (fonte.formato) {
    case 'fomc': {
      const comunicados = links(html, fonte.url).map(a => a.url).filter(u => /pressreleases\/monetary\d{8}a\.htm$/.test(u)).sort().reverse();
      const url = comunicados.find(u => u.match(/monetary(\d{8})/)[1] <= lidoEm.replaceAll('-', ''));
      if (!url) throw new Error('Comunicado do FOMC ausente do calendário.');
      const nota = legivel((await consultar(url, PAGINA)).corpo);
      // "at X to Y", "to X to Y" ou, com alta ou corte, "by 1/4 percentage point to X to Y". O voto vencido
      // ("preferred to raise the target range...") não é a decisão.
      const m = achar(nota, /(?<!\bpreferred to \w+ the )target range for the federal funds rate (?:at|(?:by (?:[\d/-]+ percentage points?|\d+ basis points) )?to) ([\d/-]+) to ([\d/-]+) percent/i, 'Faixa-alvo não confirmada no comunicado.');
      const data = url.match(/monetary(\d{4})(\d{2})(\d{2})/);
      return { periodo: data.slice(1).join('-'), valor: fracaoFed(m[2]), min: fracaoFed(m[1]), documento: url };
    }
    case 'bce': {
      const paginas = achar(html, /data-snippets='([^']+)'/, 'Listagem de decisões do BCE ausente.')[1].split(',');
      for (const caminho of paginas.slice(0, 2)) {
        const url = new URL(caminho, fonte.url).href;
        const lista = (await consultar(url, PAGINA)).corpo;
        if (!lista.includes('Monetary policy decisions')) continue;
        pagina = await primeiraPagina(lista, url, a => a.titulo === 'Monetary policy decisions');
        break;
      }
      if (!pagina) throw new Error('Comunicado do BCE ausente.');
      const m = achar(pagina.texto, /rates? on the deposit facility, the main refinancing operations and the marginal lending facility will [^.]{0,110}?(?:at|to) ([-\d.]+)%,/i, 'Taxa da facilidade de depósito não confirmada.');
      const d = achar(pagina.documento, /ecb\.mp(\d{2})(\d{2})(\d{2})/, 'Data do comunicado ausente.');
      return { periodo: '20' + d.slice(1).join('-'), valor: numero(m[1]), documento: pagina.documento };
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
      const ata = pagina.texto.match(/Minutes of the Monetary Policy Meeting(?: held on| on)? (\d+ \w+ \d{4})/i);
      // a ata sai dias depois da decisão: até lá vale a data do comunicado, e a observação diz isso
      const dia = ata || achar(pagina.texto, /Press release (\d+ \w+ \d{4}): Policy rate/i, 'A página da decisão sueca não traz nem a ata nem o comunicado com data.');
      return { periodo: dataISO(dia[1]), valor: numero(m[1].replace(',', '.')), documento: pagina.documento, ...(ata ? {} : { semAta: true }) };
    }
    case 'danmarks': {
      const x = achar(html, /<Cube time="([\d-]+)">\s*<Cube rate="([-\d,]+)"/, 'Mudança da taxa dinamarquesa não reconhecida.');
      const noticias = (await consultar(fonte.comunicados, PAGINA)).corpo;
      const urls = [...new Set(noticias.match(/https:\/\/www\.nationalbanken\.dk\/en\/news-and-knowledge\/press\/archive\/\d{4}\/interest-rate-[a-z-]+-\d{2}-\d{2}-\d{4}/g) || [])];
      for (const url of urls) {
        const data = url.slice(-10).split('-').reverse().join('-');
        if (data > x[1] || x[1].slice(0, 4) - data.slice(0, 4) > 1) continue;
        const nota = legivel((await consultar(url, PAGINA)).corpo);
        const m = nota.match(/with effect from (\d+ \w+ \d{4})/i);
        if (m && dataISO(m[1]) === x[1]) return { valor: numero(x[2].replace(',', '.')), periodo: data, documento: url };
      }
      throw new Error('O XML informa a vigência, mas falta o comunicado com a data da decisão.');
    }
    case 'nbp':
      throw new Error(/incapsula|distil_referrer/i.test(html) ? 'O portal do NBP apresentou proteção anti-robô. A série diária do BIS não identifica o dia da decisão.' : 'O comunicado com a taxa e a data da decisão não foi identificado.');
    case 'bnr': {
      const lista = await blocosBNR(consultar, html, fonte.url);
      const pag = await primeiraPagina(lista, fonte.url, a => /\/\d+-\d{4}-\d{2}-\d{2}-/.test(a.url) && /CA al BNR/i.test(a.titulo));
      const nota = legivel(await blocosBNR(consultar, pag.corpo, pag.documento));
      const m = achar(nota, /ratei dobânzii de politică monetară.{0,100}?la (?:nivelul de )?([\d,]+) la sută/i, 'Taxa de política monetária do BNR não reconhecida.');
      const d = achar(pag.documento, /\/\d+-(\d{4}-\d{2}-\d{2})-/, 'Data da decisão do BNR ausente.');
      return { valor: numero(m[1].replace(',', '.')), periodo: d[1], documento: pag.documento };
    }
    default: throw new Error('Método de leitura da decisão desconhecido.');
  }
}

async function ler(consultar, fonte, { corpo, lidoEm }, geo) {
  if (fonte.formato === 'fred') return { ...tabelaFred(corpo, fonte, lidoEm), lidoEm };
  if (fonte.formato === 'nbs') return lerNBS(consultar, fonte, corpo);
  if (fonte.formato === 'lpr') {
    const ultima = corpo.records.filter(r => r.showDateCN <= lidoEm).sort((a, b) => b.showDateCN.localeCompare(a.showDateCN))[0];
    if (!ultima) throw new Error('Cotação realizada da LPR ausente.');
    return { valor: numero(ultima['1Y']), periodo: ultima.showDateCN, lidoEm };
  }
  if (fonte.formato === 'bis-divida') {
    const linhas = corpo.trim().split(/\r?\n/);
    const obs = linhas.slice(1).map(l => l.match(/,(20\d{2}-Q[1-4]),([\d.]+),A,/)).filter(Boolean).sort((a, b) => b[1].localeCompare(a[1]))[0];
    if (!obs || !periodoEncerrado(obs[1], lidoEm)) throw new Error('O BIS não retornou trimestre realizado nesta série.');
    return { valor: numero(obs[2]), periodo: obs[1], lidoEm };
  }
  if (fonte.tipoPeriodo === 'decisão' && fonte.formato !== 'copom') return { ...await jurosExterior(consultar, fonte, corpo, lidoEm), lidoEm };
  if (fonte.formato === 'eurostat') {
    const pos = corpo.dimension.geo.category.index[geo];
    if (pos == null) throw new Error('Geografia ausente na série do Eurostat.');
    if (corpo.id.slice(-2).join(',') !== 'geo,time' || corpo.size.slice(0, -2).some(n => n !== 1)) {
      throw new Error('Dimensões inesperadas na resposta do Eurostat.');
    }
    const periodos = Object.entries(corpo.dimension.time.category.index).sort(([a], [b]) => b.localeCompare(a));
    for (const [periodo, t] of periodos) {
      const indice = pos * corpo.size.at(-1) + t;
      const valor = corpo.value[indice], marca = corpo.status?.[indice] || '';
      // previsão (f) e período ainda não encerrado nunca entram
      if (typeof valor !== 'number' || marca.includes('f') || !periodoEncerrado(periodo, lidoEm)) continue;
      return { valor, periodo, lidoEm, marcaFonte: marca };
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
    return { valor: numero(serie[chave]), periodo, lidoEm };
  }
  if (fonte.formato === 'copom') {
    const emVigor = dia => {
      const reuniao = corpo.conteudo.filter(r => r.DataInicioVigencia?.slice(0, 10) <= dia)
        .sort((a, b) => b.DataInicioVigencia.localeCompare(a.DataInicioVigencia))[0];
      if (!reuniao) throw new Error('Sem decisão em vigor na data da consulta.');
      return { reuniao, inicio: reuniao.DataInicioVigencia.slice(0, 10) };
    };
    // A série 432 já traz a meta até a véspera da próxima reunião: pedir "os últimos 20" pode devolver só datas futuras.
    // Por isso a janela, do início da vigência até a leitura da lista de decisões.
    const janela = `&dataInicial=${dataBR(emVigor(lidoEm).inicio)}&dataFinal=${dataBR(lidoEm)}`;
    const serie = await consultar(fonte.meta + janela, { validar: FORMATOS.sgs, guardarComo: fonte.meta });
    /* se a série veio do cache de uma leitura anterior, vale a decisão que estava em vigor naquele dia. Conta também
       o último dia que a série guardada traz: a janela acompanha a leitura da lista de decisões, que pode ser mais
       antiga que o dia em que a série foi baixada. */
    const limite = [lidoEm, serie.lidoEm].sort()[0];
    const corte = [limite, observacoesSGS(serie.corpo, limite)[0]?.dia].filter(Boolean).sort()[0];
    const { reuniao, inicio } = emVigor(corte);
    const metas = observacoesSGS(serie.corpo, corte).filter(r => r.dia >= inicio);
    const valor = numero(reuniao.MetaSelic);
    if (metas[0]?.valor !== valor) throw new Error('A SGS 432 não confirmou a meta vigente do Copom.');
    // a taxa efetiva só completa a observação: se a consulta falhar, a meta sai sem ela
    let diaria = null, aviso = '';
    try {
      const efetiva = await consultar(fonte.efetiva, { validar: FORMATOS.sgs });
      diaria = observacoesSGS(efetiva.corpo, corte).find(r => metas.some(m => m.dia === r.dia && m.valor === valor));
    } catch (erro) { aviso = 'taxa efetiva fora da observação. ' + erro.message; }   // vai para o log: a fonte pode ficar meses parada sem ninguém ver
    return { valor, periodo: reuniao.DataReuniaoCopom.slice(0, 10), lidoEm: corte, ...(diaria ? { efetiva: diaria } : {}), ...(aviso ? { aviso } : {}) };
  }
  throw new Error('Formato desconhecido: ' + fonte.formato);
}

/* ------------------------------------------------ observação de recorte (pt-BR) */
const MES_PT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const mesAno = p => MES_PT[Number(p.slice(5, 7)) - 1] + '/' + p.slice(0, 4);
const dataBR = d => d.split('-').reverse().join('/');
const pctBR = v => v.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%';

// Texto curto quando o recorte do número difere do indicador do mapa. Vazio quando não há o que dizer.
function observacao(ref, chave, o) {
  if (ref === 'BR.juros') return 'Meta da Selic definida pelo Copom.' + (o.efetiva ? ` Selic efetiva em ${dataBR(o.efetiva.dia)}: ${pctBR(o.efetiva.valor)} ao ano.` : '');
  if (ref === 'US.juros') return 'Faixa-alvo dos juros do Fed (federal funds). O mapa usa o meio da faixa no fim do ano.';
  if (ref === 'US.infl' && o.recuo) return `O índice de ${mesAno(o.recuo)} não tem a base de ${mesAno((Number(o.recuo.slice(0, 4)) - 1) + o.recuo.slice(4))} para comparar; vale o último mês comparável.`;
  if (ref === 'US.divida') return 'Dívida federal bruta do Tesouro, não a dívida do governo geral que o mapa usa.';
  if (ref === 'CN.juros') return 'LPR de um ano, a mesma taxa de referência que o BIS usa para a China no mapa.';
  if (ref === 'CN.desemp') return 'Só a área urbana: a pesquisa da China exclui o campo.';
  if (ref === 'CN.divida') return 'Crédito ao governo geral medido pelo BIS, não a dívida do governo geral que o mapa usa.';
  if (ref === 'UE.juros.SE' && o.semAta) return 'A data é a do anúncio da decisão: a ata, que traz o dia da reunião, ainda não foi publicada.';
  if (ref === 'UE.juros.euro') return 'Taxa de depósito do BCE, que vale para toda a zona do euro.';
  return '';
}

/* ------------------------------------------------------------------- coleta */
function entradas(cat) {
  // [a2, chave, ref, fonte, geografia do Eurostat]
  const lista = [];
  for (const [g, ind] of Object.entries(cat)) {
    if (g === 'UE' || g.startsWith('_')) continue;
    for (const [k, f] of Object.entries(ind)) lista.push([g, k, `${g}.${k}`, f, null]);
  }
  const ue = cat.UE;
  for (const [a2, geo] of Object.entries(ue.geografias)) {
    const jur = ue.zonaEuro.includes(a2) ? 'euro' : a2;
    if (ue.juros[jur]) lista.push([a2, 'juros', `UE.juros.${jur}`, ue.juros[jur], geo]);
    for (const [k, f] of Object.entries(ue.indicadores)) lista.push([a2, k, `UE.indicadores.${k}`, f, geo]);
  }
  return lista;
}

const CASAS = { juros: 2, infl: 2, desemp: 1, pib: 2, divida: 1 };
// rótulo próprio quando o recorte difere do indicador do mapa (o perfil usa no lugar do rótulo padrão)
// A chave é a fonte do catálogo ou o país e o indicador (para uma série do Eurostat que só num país mede de outro jeito que o FMI).
const ROTULO = { 'US.divida': 'Dívida federal bruta', 'CN.divida': 'Crédito ao governo geral', 'CN.desemp': 'Desemprego urbano',
  'BR.divida': 'Dívida bruta (metodologia do BC)', 'DK.desemp': 'Desemprego (pesquisa do Eurostat)' };
const OBS_PAIS = {
  'BR.divida': 'Pela metodologia do Banco Central, sem os títulos do Tesouro na carteira do próprio BC; o FMI, usado no mapa, conta esses títulos e chega a um número maior.',
  'DK.desemp': 'Pesquisa da força de trabalho do Eurostat; o número do FMI usado no mapa segue a medida nacional de desemprego registrado, bem mais baixa.',
};
const arred = (v, d) => Math.round(v * 10 ** d) / 10 ** d;

/* Coleta tudo. temA2: códigos de país do Atlas (país fora dele é ignorado, como Malta). geradoEm: data da geração
   dos dados, de onde se conta a idade de cada período (padrão: hoje). Cada indicador guarda a própria data de leitura.
   catalogo, cache e dia só mudam nos testes.
   Devolve { lidoEm (a leitura mais nova), lidoDesde (a mais antiga), porPais: { A2: { juros: {...}, ... } },
   usadas (ref -> fonte do catálogo), ignorados, falhas, avisos (valor que saiu, mas sem um complemento), conta }. */
export async function coletarRecentes({ refresh = false, temA2, geradoEm = hoje(), catalogo = null, cache = CACHE, dia = hoje } = {}) {
  const cat = catalogo || JSON.parse(await readFile(CATALOGO, 'utf8'));
  await mkdir(cache, { recursive: true });
  const { consultar, conta } = rede({ refresh, cache, dia });
  const ignorados = new Set(), falhas = [], avisos = [], porPais = {};
  const usadas = new Map();   // ref -> fonte do catálogo (para a lista "Fontes")
  const todas = entradas(cat);
  const lidos = await Promise.all(todas.map(async ([a2, k, ref, f, geo]) => {
    if (temA2 && !temA2.has(a2)) { ignorados.add(a2); return null; }
    try {
      const resposta = await consultar(f.url, pedido(f));
      return [a2, k, ref, f, await ler(consultar, f, resposta, geo)];
    } catch (erro) {
      falhas.push(`${a2}.${k} (${f.sigla}): ${erro.message}`);
      return null;
    }
  }));
  for (const x of lidos) {
    if (!x) continue;
    const [a2, k, ref, f, o] = x;
    if (o.aviso) avisos.push(`${a2}.${k} (${f.sigla}): ${o.aviso}`);
    const marcaFonte = o.marcaFonte || '';
    const marca = [...new Set(marcaFonte)].filter(c => RECENTES_MARCAS.includes(c)).join('');
    const outras = [...new Set(marcaFonte)].filter(c => !RECENTES_MARCAS.includes(c)).join('');
    const chaveP = `${a2}.${k}`, rotulo = ROTULO[ref] || ROTULO[chaveP];
    const obs = [observacao(ref, k, o), OBS_PAIS[chaveP] || '', outras ? `Marca do Eurostat: ${outras}.` : ''].filter(Boolean).join(' ');
    const r = {
      valor: arred(o.valor, CASAS[k]),
      ...(o.min != null ? { min: arred(o.min, CASAS[k]) } : {}),
      unidade: f.unidade, periodo: o.periodo, tipoPeriodo: f.tipoPeriodo,
      orgao: f.sigla, fonte: `${f.orgao} — ${f.serie}`, url: o.documento || f.pagina, lidoEm: o.lidoEm,
      ...(rotulo ? { rotulo } : {}), ...(marca ? { marca } : {}), ...(obs ? { obs } : {}),
    };
    // mesmas regras do verificador: valor fora da faixa, período futuro ou velho demais fica de fora (e vai para o log)
    let problemas;
    try { problemas = problemasRecente(k, r, geradoEm); }
    catch (erro) { problemas = [`conferência interrompida (${erro.message})`]; }
    if (problemas.length) { falhas.push(`${a2}.${k} (${f.sigla}): ${problemas.join('; ')}`); continue; }
    (porPais[a2] ||= {})[k] = r;
    usadas.set(ref, f);
  }
  // cada país na ordem do perfil: juros, inflação, desemprego, PIB, dívida
  for (const a2 of Object.keys(porPais)) porPais[a2] = Object.fromEntries(RECENTES_ORDEM.filter(k => porPais[a2][k]).map(k => [k, porPais[a2][k]]));
  const datas = Object.values(porPais).flatMap(p => Object.values(p).map(r => r.lidoEm)).sort();
  return { lidoEm: datas.at(-1) || null, lidoDesde: datas[0] || null, porPais, usadas, ignorados: [...ignorados], falhas: falhas.sort(), avisos, conta };
}
