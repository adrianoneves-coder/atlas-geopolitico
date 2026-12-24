#!/usr/bin/env node
/* ============================================================================
   Atlas Geopolítico — testes da coleta do "Mais recente" (A-46)
   ----------------------------------------------------------------------------
   Uso:   node atlas/tools/testar-recentes.mjs
   Quatro casos, sem rede (a resposta das fontes é simulada) e sem tocar no cache
   de verdade (usa uma pasta temporária, apagada no fim):
     1. resposta 200 fora do formato (HTML no lugar do CSV ou do JSON) não
        substitui a resposta boa do cache;
     2. data bem formada mas inexistente (mês 13) dá erro legível, com país e
        indicador, em vez de RangeError;
     3. a idade do período conta da data da geração, não da leitura guardada;
     4. juros do Brasil, dos EUA e da Suécia, da resposta da fonte ao valor do
        perfil (A-120).
   Termina com código 1 se algum caso falhar. Sem dependências: só Node 18+.
   ========================================================================== */
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { rede, coletarRecentes, FORMATOS, problemasRecente } from './recentes.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
let falhou = 0;
const caso = (ok, nome, detalhe = '') => {
  console.log(`${ok ? 'ok   ' : 'FALHA'} ${nome}${detalhe ? ` (${detalhe})` : ''}`);
  if (!ok) falhou++;
};

const tmp = await mkdtemp(path.join(tmpdir(), 'atlas-recentes-'));
const fetchOriginal = globalThis.fetch;
try {
  /* ---------------------------------------------- 1. resposta fora do formato */
  const cache = pathToFileURL(tmp + path.sep);
  const arquivo = url => new URL(createHash('sha256').update(url).digest('hex') + '.json', cache);
  const responde = (corpo, tipo) => { globalThis.fetch = async () => new Response(corpo, { status: 200, headers: { 'content-type': tipo } }); };
  const manutencao = '<!DOCTYPE html><html><body><h1>Service temporarily unavailable</h1></body></html>';

  // FRED: CSV bom no cache, a fonte devolve 200 com uma página de manutenção
  const fred = 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=CPIAUCNS';
  const bom = { url: fred, lidoEm: '2026-12-05', corpo: 'observation_date,CPIAUCNS\n2025-10-01,324.4\n2026-10-01,333.1\n' };
  await writeFile(arquivo(fred), JSON.stringify(bom, null, 2) + '\n');
  const antes = await readFile(arquivo(fred), 'utf8');
  responde(manutencao, 'text/html');
  let r = rede({ refresh: true, cache });
  const lido = await r.consultar(fred, { texto: true, validar: FORMATOS.fred('CPIAUCNS') });
  caso(await readFile(arquivo(fred), 'utf8') === antes, '1a. HTML no lugar do CSV do FRED não altera o cache');
  caso(lido.lidoEm === '2026-12-05' && lido.corpo === bom.corpo, '1b. a coleta segue com a resposta boa anterior, com a data em que foi lida');
  caso(r.conta.quedas.length === 1 && /formato esperado/.test(r.conta.quedas[0].erro), '1c. a troca vai para o registro de quedas', r.conta.quedas[0]?.erro);

  // Eurostat (JSON): HTML com status 200 e JSON sem a série também não entram
  const euro = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/prc_hicp_manr?coicop=CP00';
  const bomEuro = { url: euro, lidoEm: '2026-12-05', corpo: { id: ['geo', 'time'], size: [1, 1], value: { 0: 2.1 }, dimension: { geo: { category: { index: { EA: 0 } } }, time: { category: { index: { '2026-10': 0 } } } } } };
  await writeFile(arquivo(euro), JSON.stringify(bomEuro, null, 2) + '\n');
  const antesEuro = await readFile(arquivo(euro), 'utf8');
  responde(manutencao, 'text/html');
  r = rede({ refresh: true, cache });
  await r.consultar(euro, { validar: FORMATOS.eurostat });
  responde(JSON.stringify({ warning: 'maintenance' }), 'application/json');
  r = rede({ refresh: true, cache });
  await r.consultar(euro, { validar: FORMATOS.eurostat });
  caso(await readFile(arquivo(euro), 'utf8') === antesEuro, '1d. HTML e JSON sem a série no lugar do Eurostat não alteram o cache');

  // controle: resposta no formato certo substitui o cache, como antes
  responde('observation_date,CPIAUCNS\n2025-11-01,325.0\n2026-11-01,334.0\n', 'text/csv');
  r = rede({ refresh: true, cache });
  await r.consultar(fred, { texto: true, validar: FORMATOS.fred('CPIAUCNS') });
  caso(JSON.parse(await readFile(arquivo(fred), 'utf8')).corpo.includes('2026-11-01'), '1e. controle: CSV no formato certo atualiza o cache');

  // sem resposta anterior, a falha fica registrada como falha (e não como dado)
  const novo = 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=UNRATE';
  responde(manutencao, 'text/html');
  r = rede({ refresh: true, cache });
  let erro = null;
  try { await r.consultar(novo, { texto: true, validar: FORMATOS.fred('UNRATE') }); } catch (e) { erro = e; }
  caso(erro && /formato esperado/.test(erro.message) && JSON.parse(await readFile(arquivo(novo), 'utf8')).erro, '1f. sem cache anterior, o indicador fica de fora com o motivo', erro?.message);
  globalThis.fetch = fetchOriginal;

  /* ------------------------------------------- 2. data inexistente (mês 13) */
  const base = { valor: 15, unidade: '% ao ano', periodo: '2026-11-05', tipoPeriodo: 'decisão', orgao: 'BCB', fonte: 'Banco Central do Brasil — Copom',
    url: 'https://www.bcb.gov.br/controleinflacao/historicotaxasjuros', lidoEm: '2026-12-05' };
  let problemas, excecao = null;
  try { problemas = problemasRecente('juros', { ...base, periodo: '2026-13-05' }, '2026-12-07'); } catch (e) { excecao = e; }
  caso(!excecao && problemas.some(p => p.includes('período inválido')), '2a. período com mês 13 vira problema, sem exceção', excecao?.message || problemas.join('; '));
  excecao = null;
  try { problemas = problemasRecente('juros', { ...base, lidoEm: '2026-13-05' }, '2026-12-07'); } catch (e) { excecao = e; }
  caso(!excecao && problemas.some(p => p.includes('data de leitura inválida')), '2b. data de leitura com mês 13 vira problema, sem exceção', excecao?.message || problemas.join('; '));

  // o verificador, com um data.js em que o Brasil tem a decisão do Copom no mês 13
  const sandbox = { window: {} };
  vm.runInNewContext(await readFile(path.join(AQUI, '..', 'js', 'data.js'), 'utf8'), sandbox);
  const D = sandbox.window.ATLAS, br = D.paises.find(p => p.a2 === 'BR');
  if (!br?.rec?.juros) caso(false, '2c. o data.js atual não tem o juro recente do Brasil para o teste');
  else {
    br.rec.juros.periodo = '2026-13-05';
    const falso = path.join(tmp, 'data-mes13.js');
    await writeFile(falso, 'window.ATLAS = ' + JSON.stringify(D) + ';\n');
    const saida = await new Promise(res => execFile(process.execPath, [path.join(AQUI, 'check-data.mjs'), falso], (e, out, err) => res({ codigo: e?.code ?? 0, texto: out + err })));
    const linha = saida.texto.split('\n').find(l => l.includes('2026-13-05')) || '';
    caso(saida.codigo === 1 && /Brasil: mais recente "juros"/.test(linha) && !/RangeError/.test(saida.texto), '2c. o verificador aponta país e indicador', linha.trim());
  }

  /* --------------------------------- 3. idade contada da geração dos dados */
  const velho = { ...base, valor: 3.2, unidade: '%', periodo: '2024-11', tipoPeriodo: 'mês', lidoEm: '2024-12-15' };
  caso(problemasRecente('infl', velho).length === 0, '3a. contada da leitura (como antes), a inflação de nov/2024 lida em 15/12/2024 passaria');
  problemas = problemasRecente('infl', velho, '2026-12-07');
  caso(problemas.some(p => p.includes('mais velho que a janela') && p.includes('2026-12-07') && p.includes('lido em 2024-12-15')), '3b. contada da geração (07/12/2026), fica de fora', problemas.join('; '));
  caso(problemasRecente('infl', { ...velho, periodo: '2026-10', lidoEm: '2026-11-20' }, '2026-12-07').length === 0, '3c. controle: out/2026 lido em 20/11/2026 continua valendo');

  /* ----------------------------- 4. juros do Brasil, dos EUA e da Suécia (A-120)
     Catálogo de verdade, só com as três fontes; respostas simuladas por endereço, lidas em 24/12/2026. */
  const catalogo = JSON.parse(await readFile(path.join(AQUI, '..', 'data', 'recentes-fontes.json'), 'utf8'));
  const { juros: copom } = catalogo.BR, { juros: fed } = catalogo.US, riks = catalogo.UE.juros.SE;
  const so = { BR: { juros: copom }, US: { juros: fed }, UE: { zonaEuro: [], geografias: { SE: 'SE' }, juros: { SE: riks }, indicadores: {} } };
  const comunicadoFed = 'https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a.htm';
  const decisaoSE = 'https://www.riksbank.se/en-gb/monetary-policy/monetary-policy-report/2026/monetary-policy-decision-december-2026/';
  // um valor por dia, com o texto da SGS, do primeiro ao último dia
  const diario = (de, ate, valor) => {
    const linhas = [];
    for (let d = Date.parse(de); d <= Date.parse(ate); d += 864e5) linhas.push({ data: new Date(d).toISOString().slice(0, 10).split('-').reverse().join('/'), valor });
    return linhas;
  };
  const decisoes = { conteudo: [
    { DataReuniaoCopom: '2026-12-09T03:00:00Z', DataInicioVigencia: '2026-12-10T03:00:00Z', MetaSelic: 13.75 },
    { DataReuniaoCopom: '2026-11-04T03:00:00Z', DataInicioVigencia: '2026-11-05T03:00:00Z', MetaSelic: 13.5 }] };
  const notaFed = frase => `<p>The Committee decided to ${frase}, in support of the Federal Reserve's dual mandate.</p>`;
  const paginaSE = (...documentos) => `<p>Policy rate 2.00% Applies from 23 December 2026</p><ul>${documentos.map(d => `<li><a href="/x.pdf">${d}</a></li>`).join('')}</ul>`;
  const anuncioSE = 'Press release 16 December 2026: Policy rate unchanged at 2 per cent';
  const respostas = {
    [copom.url]: decisoes,
    // como a série de verdade: valor por dia até a véspera da próxima reunião, recortado pela janela pedida
    [copom.meta]: url => {
      const p = new URL(url).searchParams, dia = k => p.get(k).split('/').reverse().join('-');
      return diario('2026-12-10', '2027-01-27', '13.75').filter(l => { const d = l.data.split('/').reverse().join('-'); return d >= dia('dataInicial') && d <= dia('dataFinal'); });
    },
    [copom.efetiva]: diario('2026-12-01', '2026-12-23', '13.65'),
    [fed.url]: '<a href="/newsevents/pressreleases/monetary20261209a.htm">HTML</a>',
    [comunicadoFed]: notaFed('raise the target range for the federal funds rate by 1/4 percentage point to 4 to 4-1/4 percent'),
    [riks.url]: `<a href="${new URL(decisaoSE).pathname}">Monetary policy decision December 2026</a>`,
    [decisaoSE]: paginaSE(anuncioSE, 'Minutes of the Monetary Policy Meeting held on 15 December 2026'),
  };
  // número no lugar da resposta: status HTTP sem corpo
  const simular = trocas => {
    const mapa = { ...respostas, ...trocas }, pedidos = [];
    globalThis.fetch = async url => {
      pedidos.push(url);
      const chave = url.startsWith(copom.meta) ? copom.meta : url;
      const x = typeof mapa[chave] === 'function' ? mapa[chave](url) : mapa[chave];
      if (x === undefined) throw new Error('endereço não simulado: ' + url);
      return typeof x === 'number' ? new Response(null, { status: x }) : new Response(typeof x === 'string' ? x : JSON.stringify(x), { status: 200 });
    };
    return pedidos;
  };
  let pasta = 0;
  const novaPasta = () => pathToFileURL(path.join(tmp, 'juros-' + ++pasta) + path.sep);
  const coletar = async (trocas = {}, { dia = '2026-12-24', refresh = true, em = novaPasta() } = {}) => {
    const pedidos = simular(trocas);
    const c = await coletarRecentes({ refresh, geradoEm: dia, dia: () => dia, catalogo: so, cache: em });
    return { ...c, pedidos, BR: c.porPais.BR?.juros, US: c.porPais.US?.juros, SE: c.porPais.SE?.juros, falha: a2 => c.falhas.find(f => f.startsWith(a2 + '.')) || '' };
  };

  // Brasil
  const pastaBR = novaPasta();
  let c = await coletar({}, { em: pastaBR });
  const completa = c;
  caso(c.BR?.valor === 13.75 && c.BR.periodo === '2026-12-09' && c.BR.lidoEm === '2026-12-24', '4a. Brasil: meta de 13,75%, decisão de 09/12/2026', c.falha('BR'));
  caso(c.pedidos.includes(copom.meta + '&dataInicial=10/12/2026&dataFinal=24/12/2026'), '4b. a série 432 é pedida do início da vigência até a leitura');
  caso(/Selic efetiva em 23\/12\/2026: 13,65%/.test(c.BR?.obs), '4c. a observação traz a efetiva do último dia em comum', c.BR?.obs);
  c = await coletar({}, { em: pastaBR, refresh: false, dia: '2027-01-10' });
  caso(c.pedidos.length === 0 && JSON.stringify(c.porPais) === JSON.stringify(completa.porPais), '4d. sem --refresh, noutro dia, o cache basta: nenhum pedido à rede e o mesmo resultado', c.pedidos.join(' '));
  c = await coletar({ [copom.meta]: 503 }, { em: pastaBR, dia: '2027-01-10' });
  caso(c.BR?.valor === 13.75 && c.BR.lidoEm === '2026-12-24' && c.conta.quedas.length === 1, '4e. série 432 fora do ar no --refresh: vale a leitura anterior, com a data dela', c.falha('BR'));
  c = await coletar({ [copom.efetiva]: 304 });
  caso(c.BR?.valor === 13.75 && c.BR.lidoEm === '2026-12-24' && c.BR.obs === 'Meta da Selic definida pelo Copom.', '4f. efetiva com HTTP 304: a meta sai sem o trecho da efetiva', c.falha('BR') || c.BR?.obs);
  caso(c.avisos.length === 1 && /^BR\.juros .*taxa efetiva fora da observação.*HTTP 304/.test(c.avisos[0]) && !completa.avisos.length, '4f. e a queda da efetiva vai para os avisos do log', c.avisos.join(' | '));
  c = await coletar({ [copom.efetiva]: diario('2026-11-01', '2026-12-09', '13.4') });
  caso(c.BR?.valor === 13.75 && !/efetiva/.test(c.BR.obs), '4g. efetiva sem dia em comum com a vigência: idem', c.falha('BR') || c.BR?.obs);
  c = await coletar({ [copom.meta]: diario('2026-12-10', '2026-12-24', '13.5') });
  caso(!c.BR && /não confirmou a meta/.test(c.falha('BR')), '4h. série 432 com outro valor: o Brasil fica de fora', c.falha('BR'));
  c = await coletar({ [copom.meta]: diario('2027-01-08', '2027-01-27', '13.75') });
  caso(!c.BR && /não confirmou a meta/.test(c.falha('BR')), '4i. só datas futuras na série não confirmam a meta', c.falha('BR'));
  // série baixada num dia em que a lista de decisões veio do cache: ela só vai até a leitura da lista, embora leve a data do dia
  const serieToda = url => {
    const p = new URL(url).searchParams, dia = k => p.get(k).split('/').reverse().join('-');
    return [...diario('2026-11-05', '2026-12-09', '13.5'), ...diario('2026-12-10', '2027-01-27', '13.75')].filter(l => { const d = l.data.split('/').reverse().join('-'); return d >= dia('dataInicial') && d <= dia('dataFinal'); });
  };
  const pastaParcial = novaPasta();
  await coletar({ [copom.meta]: serieToda }, { em: pastaParcial, dia: '2026-12-05' });
  c = await coletar({ [copom.meta]: serieToda, [copom.url]: 503 }, { em: pastaParcial, dia: '2026-12-24' });
  caso(c.BR?.valor === 13.5 && c.BR.periodo === '2026-11-04' && c.BR.lidoEm === '2026-12-05', '4s. lista de decisões fora do ar: vale a decisão da leitura anterior, com a data dela', c.falha('BR'));
  c = await coletar({ [copom.meta]: 503 }, { em: pastaParcial, dia: '2026-12-26' });
  caso(c.BR?.valor === 13.5 && c.BR.periodo === '2026-11-04' && c.BR.lidoEm === '2026-12-05', '4t. depois, série fora do ar: a série guardada só vai até 05/12 e vale até ali, não até o dia em que foi baixada', c.falha('BR') || JSON.stringify(c.BR));

  // Estados Unidos
  const faixa = (x, min, valor) => x.US?.min === min && x.US.valor === valor && x.US.periodo === '2026-12-09';
  caso(faixa(completa, 4, 4.25), '4j. Fed com "by 1/4 percentage point to": 4 a 4,25%, decisão de 09/12/2026', completa.falha('US'));
  c = await coletar({ [comunicadoFed]: notaFed('maintain the target range for the federal funds rate at 3-3/4 to 4 percent') });
  caso(faixa(c, 3.75, 4), '4k. Fed sem mudança, "at 3-3/4 to 4 percent"', c.falha('US'));
  c = await coletar({ [comunicadoFed]: notaFed('lower the target range for the federal funds rate to 3-1/2 to 3-3/4 percent') });
  caso(faixa(c, 3.5, 3.75), '4l. Fed com "rate to X to Y percent"', c.falha('US'));
  c = await coletar({ [comunicadoFed]: notaFed('lower the target range for the federal funds rate by 50 basis points to 3-1/4 to 3-1/2 percent') });
  caso(faixa(c, 3.25, 3.5), '4m. Fed com "by 50 basis points to"', c.falha('US'));
  c = await coletar({ [comunicadoFed]: '<p>Voting against was a member who preferred to raise the target range for the federal funds rate by 1/4 percentage point to 4 to 4-1/4 percent.</p>' });
  caso(!c.US && /não confirmada/.test(c.falha('US')), '4n. o voto vencido não é lido como decisão', c.falha('US'));

  // Suécia
  caso(completa.SE?.valor === 2 && completa.SE.periodo === '2026-12-15' && !completa.SE.obs, '4o. Suécia com "held on": 2%, reunião de 15/12/2026, sem observação', completa.falha('SE'));
  for (const ligacao of ['', 'on ']) {
    c = await coletar({ [decisaoSE]: paginaSE(anuncioSE, `Minutes of the Monetary Policy Meeting ${ligacao}15 December 2026`) });
    caso(c.SE?.periodo === '2026-12-15' && !c.SE.obs, `4p. Suécia com "Meeting ${ligacao}15 December 2026"`, c.falha('SE'));
  }
  c = await coletar({ [decisaoSE]: paginaSE(anuncioSE) });
  caso(c.SE?.valor === 2 && c.SE.periodo === '2026-12-16' && /data é a do anúncio.*ata/.test(c.SE.obs), '4q. Suécia sem ata: data do comunicado, com a observação', c.falha('SE') || c.SE?.obs);
  c = await coletar({ [decisaoSE]: paginaSE() });
  caso(!c.SE && /nem a ata nem o comunicado/.test(c.falha('SE')), '4r. Suécia sem ata nem comunicado com data fica de fora', c.falha('SE'));
} finally {
  globalThis.fetch = fetchOriginal;
  await rm(tmp, { recursive: true, force: true });
}
console.log(falhou ? `\n${falhou} caso(s) falharam` : '\nTodos os casos passaram');
process.exit(falhou ? 1 : 0);
