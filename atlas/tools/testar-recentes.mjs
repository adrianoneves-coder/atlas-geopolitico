#!/usr/bin/env node
/* ============================================================================
   Atlas Geopolítico — testes da coleta do "Mais recente" (A-46)
   ----------------------------------------------------------------------------
   Uso:   node atlas/tools/testar-recentes.mjs
   Três casos, sem rede (a resposta das fontes é simulada) e sem tocar no cache
   de verdade (usa uma pasta temporária, apagada no fim):
     1. resposta 200 fora do formato (HTML no lugar do CSV ou do JSON) não
        substitui a resposta boa do cache;
     2. data bem formada mas inexistente (mês 13) dá erro legível, com país e
        indicador, em vez de RangeError;
     3. a idade do período conta da data da geração, não da leitura guardada.
   Termina com código 1 se algum caso falhar. Sem dependências: só Node 18+.
   ========================================================================== */
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { rede, FORMATOS, problemasRecente } from './recentes.mjs';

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
} finally {
  globalThis.fetch = fetchOriginal;
  await rm(tmp, { recursive: true, force: true });
}
console.log(falhou ? `\n${falhou} caso(s) falharam` : '\nTodos os casos passaram');
process.exit(falhou ? 1 : 0);
