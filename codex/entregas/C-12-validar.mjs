import { GRUPOS, PRODUTOS, json, rotas } from './C-12-coletar.mjs';

const esperado = await rotas();
const { grupos } = await json(GRUPOS);
const dados = await json(PRODUTOS);
const erros = [];
const falta = (id, mensagem) => erros.push(id + ': ' + mensagem);
const eNumero = n => Number.isFinite(n) && n >= 0;
const eData = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
const eUrl = u => typeof u === 'string' && u.startsWith('https://wits.worldbank.org/');
const soma = (p, campo) => [...p.grupos, p.outros].reduce((total, item) => total + item[campo], 0);
const total = { pares: esperado.size, declaracoes: 0, comGrupos: 0, semGrupos: 0, divergencias: 0 };
if (!eData(dados.lidoEm)) falta('fonte', 'data de leitura ausente');
if (!eUrl(dados.fonte?.url)) falta('fonte', 'endereço do WITS ausente');
for (const [id, variantes] of esperado) {
  const entrada = dados.pares?.[id];
  const linhas = variantes.length === 1 ? (entrada && [entrada]) : entrada?.declaracoes;
  if (!Array.isArray(linhas) || linhas.length !== variantes.length || linhas.some(p => !p)) {
    falta(id, 'declarações do Atlas ausentes ou excedentes');
    continue;
  }
  for (const v of variantes) {
    const p = linhas.find(r => JSON.stringify(r.visoes) === JSON.stringify(v.visoes));
    const ref = id + ' (' + v.visoes.join('/') + ')';
    if (!p) { falta(ref, 'declaração ausente'); continue; }
    total.declaracoes++;
    if (p.ano !== v.ano) falta(ref, 'ano diferente do Atlas');
    if (p.total !== v.total || p.espelho !== v.espelho || p.declarante !== v.declarante || p.lado !== v.lado) {
      falta(ref, 'lado, total ou espelho diferente do Atlas');
    }
    const temObs = typeof p.observacao === 'string' && !!p.observacao.trim();
    if (p.ano != null && !eUrl(p.url)) falta(ref, 'link da consulta ausente');
    if (p.grupos === null) {
      total.semGrupos++;
      if (!temObs || p.outros !== null) falta(ref, 'lacuna precisa de motivo e outros nulo');
      continue;
    }
    if (!eData(p.lidoEm)) falta(ref, 'data de leitura da declaração ausente');
    if (!Array.isArray(p.grupos) || !p.grupos.length || p.grupos.length > 5 || !p.outros) {
      falta(ref, 'esperava até cinco grupos e outros');
      continue;
    }
    total.comGrupos++;
    if (!p.grupos.every(g => g && Object.hasOwn(grupos, g.grupo)) ||
        new Set(p.grupos.map(g => g?.grupo)).size !== p.grupos.length) falta(ref, 'setor inexistente ou repetido');
    if (![...p.grupos, p.outros].every(g => g && eNumero(g.v) && eNumero(g.pct) && g.pct <= 101)) {
      falta(ref, 'valor ou percentual inválido');
      continue;
    }
    if (p.grupos.some((g, i) => i > 0 && g.v > p.grupos[i - 1].v)) falta(ref, 'grupos fora da ordem de valor');
    const totalSetores = soma(p, 'v');
    if (Math.abs(totalSetores - v.total) > v.total * 0.02) {
      total.divergencias++;
      if (!temObs) falta(ref, 'soma fora da tolerância de 2% sem explicação');
    }
    if (Math.abs(soma(p, 'pct') - 100) > 1) falta(ref, 'soma percentual fora da tolerância de 1 ponto');
    const basePct = p.totalWits > 0 && Math.abs(totalSetores / p.totalWits - 1) <= 0.01 ? p.totalWits : totalSetores;
    if (!eNumero(p.basePct) || Math.abs(p.basePct - basePct) > 1e-9 || basePct === 0) falta(ref, 'base percentual inválida');
    if ([...p.grupos, p.outros].some(g => Math.abs(g.pct - g.v / basePct * 100) > 0.01)) {
      falta(ref, 'percentual incompatível com o valor do grupo');
    }
  }
}
for (const id of Object.keys(dados.pares || {})) if (!esperado.has(id)) falta(id, 'par ausente no Atlas');
if (erros.length) {
  erros.forEach(e => console.error(e));
  process.exitCode = 1;
} else {
  console.log('OK: nenhum erro. ' + JSON.stringify(total));
}

