import { readFile } from 'node:fs/promises';
import { atlas, deslocarMes, mapaContornos, perto, RECORTES, SAIDA } from './C-13-coletar.mjs';

const arquivo = process.argv[2] || SAIDA;
const [dados, atlasD, atlasJs] = await Promise.all([
  readFile(arquivo, 'utf8').then(JSON.parse),
  atlas(),
  readFile(new URL('../../atlas/js/data.js', import.meta.url), 'utf8'),
]);
const a2 = new Set([...atlasJs.matchAll(/"a2":"([A-Z]{2})"/g)].map(m => m[1]));
const geos = await mapaContornos(atlasD);
const erros = [];
const contagem = { conflitos: 0, mortes: 0, anual: 0, mensal: 0, manchas: 0, partes: 0, deslocados: 0 };
const aviso = (id, m) => erros.push(id + ': ' + m);
const temObs = texto => typeof texto === 'string' && texto.trim();
const mes = m => typeof m === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(m);
const leitura = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
const inteiro = n => Number.isSafeInteger(n) && n >= 0;
const ano = a => Number.isInteger(a) && a >= 1900 && a <= Number(dados.lidoEm?.slice(0, 4));
const url = valor => typeof valor === 'string' && /^https:\/\//.test(valor);
if (!leitura(dados.lidoEm)) aviso('fontes', 'data de leitura ausente');
for (const k of ['ged', 'candidatos', 'acd', 'naoEstatal', 'unilateral', 'acnur']) {
  const f = dados.fontes?.[k];
  if (!f || !url(f.url) || !url(f.licenca) || !f.nome || !f.citacao?.length) aviso('fontes', 'metadados ausentes em ' + k);
}
const extras = 'ira-violencia-unilateral';
const recortes = { ...RECORTES, [extras]: { ucdp: [709] } };
for (const [id, regra] of Object.entries(recortes)) {
  const c = id === extras ? dados.extras?.[id] : dados.conflitos?.[id];
  if (!c || typeof c !== 'object') {
    if (c !== null || !temObs(dados.lacunas?.[id])) aviso(id, 'conflito ausente ou sem justificativa');
    continue;
  }
  if (id !== extras) contagem.conflitos++;
  const obs = temObs(c.observacao);
  if (!Array.isArray(c.ucdp) || new Set(c.ucdp).size !== c.ucdp.length ||
    c.ucdp.some(x => !inteiro(x)) || regra.ucdp.some(x => !c.ucdp.includes(x))) aviso(id, 'códigos inválidos ou fora da lista aprovada');
  if (!c.ucdp?.length && !obs) aviso(id, 'recorte sem código e sem justificativa');
  if (id === 'ira-israel-eua' && c.ucdp?.includes(709)) aviso(id, 'violência unilateral incluída no conflito interestatal');
  const auditoria = new Map((c.auditoria || []).map(x => [x.id, x]));
  for (const x of c.ucdp || []) {
    const fonte = auditoria.get(x);
    if (!fonte || (!fonte.ged && !fonte.candidato && !fonte.tabelasPartes?.length && !obs)) aviso(id, 'código ' + x + ' sem evidência ou observação');
  }
  const paises = c.paises || [];
  if (!paises.length || paises.some(x => !a2.has(x)) || new Set(paises).size !== paises.length) aviso(id, 'países ausentes ou inválidos');
  if (c.ate != null && !mes(c.ate)) aviso(id, 'mês de corte inválido');
  if (c.ate && c.ate >= dados.lidoEm?.slice(0, 7)) aviso(id, 'mês de corte inclui mês corrente ou futuro');

  const m12 = c.mortes12m;
  if (m12) {
    contagem.mortes += id !== extras ? 1 : 0;
    const faixaInconsistente = m12.low > m12.best || m12.best > m12.high;
    if (![m12.best, m12.low, m12.high, c.civis12m].every(inteiro)) aviso(id, 'mortes ou civis inválidos');
    if (faixaInconsistente !== (m12.faixaInconsistente === true) || (faixaInconsistente && !obs)) aviso(id, 'intervalo fora de ordem sem registro');
    if (c.civis12m > m12.best && !obs) aviso(id, 'civis acima do total sem registro');
    if (!mes(c.ate) || m12.periodo !== deslocarMes(c.ate, -11) + ' a ' + c.ate || m12.base !== 'candidato') aviso(id, 'período móvel de 12 meses inválido');
  } else if (!obs || c.civis12m != null) aviso(id, 'mortes nulas sem motivo ou civis avulsos');

  if (Array.isArray(c.anual)) {
    contagem.anual += id !== extras ? 1 : 0;
    if (c.anual.length < 37 || c.anual.some((a, i) =>
      !inteiro(a.mortes) || (i < 37 && (a.ano !== 1989 + i || a.preliminar !== false)) ||
      (i >= 37 && (!ano(a.ano) || a.ano <= c.anual[i - 1].ano || a.preliminar !== true || !mes(a.de) ||
        !mes(a.ate) || !a.de.startsWith(String(a.ano)) || !a.ate.startsWith(String(a.ano)) || a.de > a.ate)))) aviso(id, 'série anual inválida');
  } else if (!obs) aviso(id, 'série anual nula sem motivo');

  if (Array.isArray(c.mensal) && mes(c.ate)) {
    contagem.mensal += id !== extras ? 1 : 0;
    if (c.mensal.length !== 36 || c.mensal.some((m, i) => m.mes !== deslocarMes(c.ate, i - 35) ||
      (m.mortes === null ? !obs || m.base !== null : !inteiro(m.mortes) || !['ged', 'candidato'].includes(m.base)) ||
      (m.base === 'candidato' && !m.versao) || (m.mortesGed != null && !inteiro(m.mortesGed)))) aviso(id, 'série mensal inválida');
    const trecho = c.mensal.slice(-12);
    if (m12 && (trecho.some(m => !inteiro(m.mortes) || m.base !== 'candidato') ||
      trecho.reduce((n, m) => n + m.mortes, 0) !== m12.best)) aviso(id, 'soma dos 12 meses difere da estimativa melhor');
  } else if (m12 || !obs) aviso(id, 'série mensal ausente ou sem motivo');

  if (Array.isArray(c.manchas)) {
    contagem.manchas += id !== extras ? 1 : 0;
    const unicos = new Set();
    if (c.manchas.length > 40) aviso(id, 'mais de 40 células');
    let soma = 0;
    for (const [i, m] of c.manchas.entries()) {
      const chave = m.lat + '|' + m.lng;
      if (unicos.has(chave) || !Number.isInteger(m.lat - 0.5) || !Number.isInteger(m.lng - 0.5) ||
          m.lat <= -90 || m.lat >= 90 || m.lng <= -180 || m.lng >= 180 ||
          !inteiro(m.mortes) || m.mortes < 10 || !inteiro(m.eventos) || !m.eventos ||
          (i > 0 && m.mortes > c.manchas[i - 1].mortes)) aviso(id, 'célula inválida, repetida ou fora de ordem');
      unicos.add(chave);
      soma += m.mortes;
      if ((m.paises || []).some(p => !paises.includes(p)) ||
          !paises.some(p => perto(geos.get(p), m.lat, m.lng))) aviso(id, 'célula fora do recorte geográfico com tolerância de 2°');
    }
    if (!m12 || soma > m12.best) aviso(id, 'soma de células maior que o total móvel');
  } else if (m12 || !obs) aviso(id, 'manchas ausentes ou sem motivo');

  if (Array.isArray(c.acd)) {
    if (c.acd.length) contagem.partes += id !== extras ? 1 : 0;
    for (const p of c.acd) {
      if (!c.ucdp?.includes(p.id) || ![1, 2, 3].includes(p.tipoViolencia) || !ano(p.ano) ||
          !p.ladoA?.length || !p.ladoB?.length ||
          (p.tipoViolencia === 1 && (!leitura(p.inicio) || !p.incompatibilidade || ![1, 2, 3, 4].includes(p.tipo)))) aviso(id, 'linha anual de partes inválida para ' + p.id);
    }
    if (!c.acd.length && !obs) aviso(id, 'ausência de partes sem motivo');
  } else if (!obs) aviso(id, 'partes ausentes sem motivo');

  const paisesCuradoria = c.paisesCuradoria || [];
  if (!paisesCuradoria.length || paisesCuradoria.some(x => !paises.includes(x))) aviso(id, 'países da curadoria ausentes da cobertura');
  if (!Array.isArray(c.deslocados) || new Set(c.deslocados.map(p => p.pais)).size !== paisesCuradoria.length) {
    aviso(id, 'falta linha do ACNUR por país');
  } else {
    if (c.deslocados.some(p => p.ano != null)) contagem.deslocados += id !== extras ? 1 : 0;
    for (const p of c.deslocados) {
      if (!paisesCuradoria.includes(p.pais) || !a2.has(p.pais) || !url(p.url) ||
          ((p.refugiados !== null || p.internos !== null) && (!ano(p.ano) || !leitura(p.lidoEm))) ||
          [p.refugiados, p.internos].some(n => n != null && !inteiro(n)) ||
          ([p.refugiados, p.internos].includes(null) && !temObs(p.observacao))) aviso(id, 'linha do ACNUR inválida para ' + p.pais);
    }
  }
}
for (const id of Object.keys(dados.conflitos || {})) if (!(id in RECORTES)) aviso(id, 'conflito fora da lista aprovada');
if (erros.length) {
  erros.forEach(m => console.error(m));
  process.exitCode = 1;
} else console.log('OK: nenhum erro. ' + JSON.stringify(contagem));
