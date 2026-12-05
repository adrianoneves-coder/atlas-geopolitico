import { readFile } from 'node:fs/promises';

const arquivo = nome => new URL(nome, import.meta.url);
const ler = nome => readFile(arquivo(nome), 'utf8');
const catalogo = JSON.parse(await ler('C-11-fontes.json'));
const dados = JSON.parse(await ler('C-11-recentes.json'));
const atlas = new Set([...(await ler('../../atlas/js/data.js')).matchAll(/"a2":"([A-Z]{2})","a3":/g)].map(m => m[1]));
const europeus = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split(' ');
const obrigatorios = ['BR','US','CN', ...europeus];
const erros = [];
const falha = (chave, motivo) => erros.push(chave + ' — ' + motivo);
const urlWeb = s => { try { return ['http:', 'https:'].includes(new URL(s).protocol); } catch { return false; } };
const iso = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
const hoje = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());

// Limites de triagem: juros nominais negativos são possíveis; desemprego é proporção.
// PIB e preços não caem mais de 100%; a margem superior aceita crises e recuperações.
// A dívida pode superar várias vezes o PIB. Exceder um limite exige conferência da fonte.
const faixas = { juros: [-5,100], infl: [-100,1000], desemp: [0,100], pib: [-100,300], divida: [0,500] };
const tipos = { juros: ['decisão'], infl: ['mês'], desemp: ['mês','trimestre móvel'], pib: ['trimestre'], divida: ['mês','trimestre'] };
const fontes = new Map();
for (const [grupo, entradas] of Object.entries(catalogo)) {
  if (grupo === 'UE') {
    fontes.set('UE.pibZonaEuro', entradas.pibZonaEuro);
    for (const secao of ['indicadores','juros']) {
      for (const [id, f] of Object.entries(entradas[secao])) fontes.set('UE.' + secao + '.' + id, f);
    }
  } else {
    for (const [id, f] of Object.entries(entradas)) fontes.set(grupo + '.' + id, f);
  }
}
for (const [id, f] of fontes) {
  if (!urlWeb(f?.url) || !urlWeb(f?.pagina)) falha(id, 'endereço da fonte inválido');
  if (!['oficial','agência internacional'].includes(f?.tipo)) falha(id, 'tipo de fonte inválido');
  for (const campo of ['comoLer','orgao','serie','frequencia','defasagem','formato','unidade']) {
    if (!f?.[campo]?.trim()) falha(id, 'campo obrigatório vazio: ' + campo);
  }
  if (!iso(f?.lidaEm) || f.lidaEm > hoje) falha(id, 'data de conferência inválida');
}

function fimPeriodo(tipo, periodo) {
  if (tipo === 'decisão') return iso(periodo) ? periodo : null;
  const m = tipo === 'trimestre' ? /^(\d{4})-Q([1-4])$/.exec(periodo) : /^(\d{4})-(0[1-9]|1[0-2])$/.exec(periodo);
  if (!m) return null;
  const mes = Number(m[2]) * (tipo === 'trimestre' ? 3 : 1);
  return new Date(Date.UTC(Number(m[1]), mes, 0)).toISOString().slice(0,10);
}

function validar(id, chave, item) {
  const onde = id + '.' + chave;
  if (!item || typeof item !== 'object') return falha(onde, 'indicador ausente');
  const f = fontes.get(item.fonte);
  const europeu = europeus.includes(id) || id === 'zonaEuro';
  const esperado = !europeu ? onde : id === 'zonaEuro' && chave === 'pib' ? 'UE.pibZonaEuro' : chave !== 'juros' ? 'UE.indicadores.' + chave
    : 'UE.juros.' + (id === 'zonaEuro' || catalogo.UE.zonaEuro.includes(id) ? 'euro' : id);
  if (!f || item.fonte !== esperado) return falha(onde, 'fonte incompatível');
  if (f.unidade !== item.unidade || f.tipoPeriodo !== item.tipoPeriodo || !tipos[chave].includes(item.tipoPeriodo)) falha(onde, 'unidade ou tipo de período incompatível');
  if (!iso(item.lidoEm) || item.lidoEm > dados.lidoEm) return falha(onde, 'data de leitura inválida');
  if (item.documento && !urlWeb(item.documento)) falha(onde, 'endereço do documento inválido');
  if (item.valor === null) {
    if (!item.observacao?.trim()) falha(onde, 'valor nulo sem justificativa');
    if (item.periodo === null) return;
  } else {
    const [min, max] = faixas[chave];
    if (!Number.isFinite(item.valor) || item.valor < min || item.valor > max) falha(onde, 'valor fora da faixa de triagem');
  }
  const fim = fimPeriodo(item.tipoPeriodo, item.periodo);
  if (!fim || fim > item.lidoEm) return falha(onde, 'período inválido ou futuro');
  const meses = item.tipoPeriodo.startsWith('trimestre') ? 9 : 12;
  const [ano, mes, dia] = item.lidoEm.split('-').map(Number);
  const mesLimite = new Date(Date.UTC(ano, mes - 1 - meses, 1));
  const ultimoDia = new Date(Date.UTC(mesLimite.getUTCFullYear(), mesLimite.getUTCMonth() + 1, 0)).getUTCDate();
  mesLimite.setUTCDate(Math.min(dia, ultimoDia));
  if (fim < mesLimite.toISOString().slice(0,10)) falha(onde, 'período anterior à janela de ' + meses + ' meses');
}

if (!iso(dados.lidoEm) || dados.lidoEm > hoje) falha('lidoEm','data do retrato inválida');
for (const id of obrigatorios) if (!dados.paises?.[id]) falha(id, 'país obrigatório ausente');
for (const id of europeus) if (!catalogo.UE.geografias[id]) falha(id, 'geografia ausente no catálogo');
if (!dados.agregados?.zonaEuro) falha('zonaEuro', 'agregado ausente');
for (const [id, p] of Object.entries(dados.paises || {})) {
  // Malta integra a UE e é a única exceção autorizada no retrato da C-11 (P-0008).
  if (!atlas.has(id) && id !== 'MT') falha(id, 'país ausente da base do Atlas');
  for (const chave of Object.keys(faixas)) validar(id, chave, p[chave]);
}
if (dados.agregados?.zonaEuro) for (const chave of Object.keys(faixas)) validar('zonaEuro', chave, dados.agregados.zonaEuro[chave]);
if (erros.length) {
  console.error(erros.join('\n'));
  process.exitCode = 1;
} else {
  for (const chave of Object.keys(faixas)) {
    const faltam = europeus.filter(id => dados.paises[id][chave].valor === null);
    console.log(chave + ': ' + (europeus.length - faltam.length) + '/' + europeus.length + ' na UE. Sem valor: ' + (faltam.join(', ') || 'nenhum'));
  }
  console.log('OK: nenhum erro');
}
