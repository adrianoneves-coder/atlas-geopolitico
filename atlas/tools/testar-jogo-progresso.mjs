// Teste das regras do progresso do jogo (atlas/jogo/progresso.js): sequência de dias, carimbos do passaporte, fila de
// revisão, missões concluídas e a validação das seções guardadas no aparelho.
// Roda com: node atlas/tools/testar-jogo-progresso.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import progresso from '../jogo/progresso.js';
import estadoMod from '../jogo/estado.js';

const {
  N_CARIMBO, LIMITES, PADROES, validadores, diasEntre, registrarAtividade, lerSequencia, carimbar, contarAcerto,
  faltam, porRegiao, aplicarResposta, anotarErro, tirarDaFila, filaParaHoje, limparFila, concluirMissao, proximaMissao,
} = progresso;

assert.ok(Number.isInteger(N_CARIMBO) && N_CARIMBO >= 2, 'N_CARIMBO é um inteiro de pelo menos 2');

/* ------------------------------------------------------------ sequência */
{
  // primeira atividade; mesmo dia conta uma; dia seguinte soma; pular um dia zera
  let s = registrarAtividade(null, '2026-12-15');
  assert.deepEqual(s, { ultima: '2026-12-15', dias: 1 });
  const igual = registrarAtividade(s, '2026-12-15');
  assert.equal(igual, s, 'duas atividades no mesmo dia contam uma (nada muda)');
  s = registrarAtividade(s, '2026-12-16');
  assert.deepEqual(s, { ultima: '2026-12-16', dias: 2 });
  s = registrarAtividade(s, '2026-12-17');
  assert.equal(s.dias, 3);
  const pulou = registrarAtividade(s, '2026-12-19');
  assert.deepEqual(pulou, { ultima: '2026-12-19', dias: 1 }, 'um dia inteiro sem atividade zera');
  // relógio que voltou (simulado): nada muda
  assert.equal(registrarAtividade(s, '2026-12-10'), s);
  // virada de mês, de ano e 29 de fevereiro
  assert.equal(registrarAtividade({ ultima: '2026-01-31', dias: 4 }, '2026-02-01').dias, 5);
  assert.equal(registrarAtividade({ ultima: '2026-04-30', dias: 4 }, '2026-05-01').dias, 5);
  assert.equal(registrarAtividade({ ultima: '2026-12-31', dias: 9 }, '2027-01-01').dias, 10);
  assert.equal(registrarAtividade({ ultima: '2028-02-28', dias: 1 }, '2028-02-29').dias, 2);
  assert.equal(registrarAtividade({ ultima: '2028-02-29', dias: 2 }, '2028-03-01').dias, 3);
  assert.equal(registrarAtividade({ ultima: '2027-02-28', dias: 2 }, '2027-03-01').dias, 3, 'ano sem 29 de fevereiro');
  assert.equal(registrarAtividade({ ultima: '2026-12-31', dias: 9 }, '2027-01-02').dias, 1, 'pular o 1º de janeiro zera');
  assert.equal(diasEntre('2026-12-31', '2027-01-01'), 1);
  assert.throws(() => registrarAtividade(null, '2026-02-30'), TypeError);

  // leitura em Hoje
  const seq = { ultima: '2026-12-16', dias: 2 };
  assert.deepEqual(lerSequencia(null, '2026-12-16'), { dias: 0, hojeConta: false, emRisco: false, perdida: 0 });
  assert.deepEqual(lerSequencia(seq, '2026-12-16'), { dias: 2, hojeConta: true, emRisco: false, perdida: 0 });
  assert.deepEqual(lerSequencia(seq, '2026-12-17'), { dias: 2, hojeConta: false, emRisco: true, perdida: 0 }, 'ontem contou, hoje não: em risco');
  assert.deepEqual(lerSequencia(seq, '2026-12-18'), { dias: 0, hojeConta: false, emRisco: false, perdida: 2 }, 'pulou: zerou');
  assert.equal(lerSequencia({ ultima: '2026-12-31', dias: 5 }, '2027-01-01').emRisco, true);
  assert.equal(lerSequencia(seq, '2026-12-10').hojeConta, true, 'relógio simulado que voltou não zera');
}

/* ------------------------------------------------------------ carimbos */
const resp = (desafio, extra) => ({ missao: 'petroleo-1', desafio, tipo: 'maior', certo: true, modo: 'missao', pais: 'BR', ...extra });
{
  // país do dia
  let r = carimbar(PADROES.carimbos, 'QA', '2026-12-15', 'dia');
  assert.equal(r.novo, true);
  assert.deepEqual(r.carimbos.lista, [{ pais: 'QA', data: '2026-12-15', como: 'dia' }]);
  assert.deepEqual(PADROES.carimbos.lista, [], 'o padrão não muda');
  const de_novo = carimbar(r.carimbos, 'QA', '2026-12-16', 'dia');
  assert.equal(de_novo.novo, false, 'não duplica');
  assert.equal(de_novo.carimbos, r.carimbos);
  assert.equal(faltam(r.carimbos, 'QA'), 0);
  assert.equal(faltam(r.carimbos, 'BR'), N_CARIMBO);

  // N acertos de primeira, em desafios diferentes
  let est = { carimbos: PADROES.carimbos, revisao: [] };
  const passos = [];
  for (let i = 1; i <= N_CARIMBO; i++) {
    const x = aplicarResposta(est, resp(`desafio-${i}`), '2026-12-15');
    passos.push(x.novoCarimbo);
    est = { carimbos: x.carimbos, revisao: x.revisao };
    if (i < N_CARIMBO) assert.equal(faltam(est.carimbos, 'BR'), N_CARIMBO - i);
  }
  assert.deepEqual(passos, [...Array(N_CARIMBO - 1).fill(null), 'BR'], 'o carimbo vem no N-ésimo acerto');
  assert.deepEqual(est.carimbos.lista, [{ pais: 'BR', data: '2026-12-15', como: 'desafios' }]);
  assert.equal(est.carimbos.parciais.BR, undefined, 'com o carimbo, a contagem parcial sai');
  // já carimbado: outro acerto não duplica
  const mais = aplicarResposta(est, resp('desafio-9'), '2026-12-16');
  assert.equal(mais.novoCarimbo, null);
  assert.equal(mais.carimbos.lista.length, 1);

  // o mesmo desafio duas vezes (jogar a missão de novo) conta uma vez só
  let e2 = { carimbos: PADROES.carimbos, revisao: [] };
  e2 = aplicarResposta(e2, resp('brasil-catar', { pais: 'JP' }), '2026-12-15');
  e2 = aplicarResposta(e2, resp('brasil-catar', { pais: 'JP' }), '2026-12-15');
  assert.equal(e2.novoCarimbo, null);
  assert.equal(faltam(e2.carimbos, 'JP'), N_CARIMBO - 1);

  // ponto, volta no fim da missão, revisão do dia, erro e país ausente não contam
  const nada = [
    resp('a', { tipo: 'ponto', pais: 'BR' }),
    resp('b', { modo: 'fim-da-missao' }),
    resp('c', { modo: 'revisao' }),
    resp('d', { certo: false }),
    resp('e', { pais: null }),
    resp('f', { pais: 'br' }),
  ];
  for (const ev of nada) {
    const x = aplicarResposta({ carimbos: PADROES.carimbos, revisao: [] }, ev, '2026-12-15');
    assert.equal(x.carimbos, PADROES.carimbos, `não conta: ${JSON.stringify(ev)}`);
  }
  // contarAcerto direto: a chave repetida não soma
  const c1 = contarAcerto(PADROES.carimbos, 'NO', 'petroleo-1/vende-mais', '2026-12-15');
  assert.equal(c1.faltam, N_CARIMBO - 1);
  assert.equal(contarAcerto(c1.carimbos, 'NO', 'petroleo-1/vende-mais', '2026-12-15').carimbos, c1.carimbos);
  assert.throws(() => contarAcerto(PADROES.carimbos, 'NO', 'sem-barra', '2026-12-15'), TypeError);
}

/* ------------------------------------------------------------ carimbos por região */
{
  const lista = [
    { pais: 'BR', data: '2026-12-15', como: 'dia' }, { pais: 'AR', data: '2026-12-16', como: 'desafios' },
    { pais: 'JP', data: '2026-12-17', como: 'dia' }, { pais: 'XX', data: '2026-12-17', como: 'dia' },
  ];
  const regiao = { BR: 'América do Sul', AR: 'América do Sul', JP: 'Leste Asiático' };
  const nome = { BR: 'Brasil', AR: 'Argentina', JP: 'Japão', XX: 'Xis' };
  const g = porRegiao(lista, a2 => regiao[a2], a2 => nome[a2]);
  assert.deepEqual(g.map(x => [x.regiao, x.itens.map(i => i.pais)]),
    [['América do Sul', ['AR', 'BR']], ['Leste Asiático', ['JP']], ['Outras regiões', ['XX']]]);
}

/* ------------------------------------------------------------ fila de revisão */
{
  const erro = (desafio, modo = 'missao') => ({ missao: 'petroleo-1', desafio, tipo: 'pais', certo: false, modo, pais: null });
  const certo = (desafio, modo) => ({ ...erro(desafio, modo), certo: true });
  let est = { carimbos: PADROES.carimbos, revisao: [] };
  est = aplicarResposta(est, erro('vende-mais'), '2026-12-15');
  est = aplicarResposta(est, erro('saida-do-golfo'), '2026-12-15');
  assert.deepEqual(est.revisao, [
    { missao: 'petroleo-1', desafio: 'vende-mais', data: '2026-12-15' },
    { missao: 'petroleo-1', desafio: 'saida-do-golfo', data: '2026-12-15' },
  ], 'erro de primeira entra na fila com a data');
  // a volta no fim da missão não mexe na fila (nem quando acerta)
  assert.equal(aplicarResposta(est, certo('vende-mais', 'fim-da-missao'), '2026-12-15').revisao, est.revisao);
  // só aparece no dia seguinte
  assert.deepEqual(filaParaHoje(est.revisao, '2026-12-15'), []);
  assert.equal(filaParaHoje(est.revisao, '2026-12-16').length, 2);
  assert.equal(filaParaHoje(est.revisao, '2027-01-03').length, 2, 'e continua esperando depois');
  // acertou na revisão: sai; errou de novo: fica, com a data de hoje, e volta no dia seguinte
  est = aplicarResposta(est, certo('vende-mais', 'revisao'), '2026-12-16');
  est = aplicarResposta(est, erro('saida-do-golfo', 'revisao'), '2026-12-16');
  assert.deepEqual(est.revisao, [{ missao: 'petroleo-1', desafio: 'saida-do-golfo', data: '2026-12-16' }]);
  assert.deepEqual(filaParaHoje(est.revisao, '2026-12-16'), [], 'errou na revisão: não volta no mesmo dia');
  assert.equal(filaParaHoje(est.revisao, '2026-12-17').length, 1, 'volta no dia seguinte');
  // acerto de primeira numa missão também tira da fila
  assert.deepEqual(aplicarResposta(est, certo('saida-do-golfo', 'missao'), '2026-12-17').revisao, []);
  // não repete e respeita o limite (sai o mais antigo)
  let f = [];
  for (let i = 0; i < LIMITES.revisao + 5; i++) f = anotarErro(f, { missao: 'm', desafio: `d${i}` }, `2026-01-${String(1 + (i % 28)).padStart(2, '0')}`);
  assert.equal(f.length, LIMITES.revisao);
  f = anotarErro(f, { missao: 'm', desafio: 'd70' }, '2026-02-01');
  assert.equal(f.filter(x => x.desafio === 'd70').length, 1);
  assert.equal(tirarDaFila(f, { missao: 'x', desafio: 'y' }), f, 'tirar o que não está: nada muda');
  // ordem: do mais antigo ao mais novo
  assert.deepEqual(filaParaHoje([{ missao: 'a', desafio: 'b', data: '2026-12-10' }, { missao: 'a', desafio: 'c', data: '2026-12-01' }], '2026-12-20').map(x => x.desafio), ['c', 'b']);

  // desafio que sumiu do roteiro, missão que saiu do índice, roteiro que não carregou agora
  const fila = [
    { missao: 'petroleo-1', desafio: 'vende-mais', data: '2026-12-15' },
    { missao: 'petroleo-1', desafio: 'removido', data: '2026-12-15' },
    { missao: 'petroleo-9', desafio: 'qualquer', data: '2026-12-15' },
    { missao: 'petroleo-2', desafio: 'talvez', data: '2026-12-15' },
  ];
  const limpa = limparFila(fila, { 'petroleo-1': ['vende-mais', 'brasil-catar'], 'petroleo-2': null });
  assert.deepEqual(limpa.map(x => x.desafio), ['vende-mais', 'talvez']);
  const inteira = limparFila(limpa, { 'petroleo-1': ['vende-mais'], 'petroleo-2': null });
  assert.equal(inteira, limpa, 'nada sumiu: a mesma fila');
}

/* ------------------------------------------------------------ missões concluídas e próxima missão */
{
  let m = concluirMissao([], 'petroleo-1', '2026-12-15');
  assert.deepEqual(m, [{ id: 'petroleo-1', data: '2026-12-15' }]);
  assert.equal(concluirMissao(m, 'petroleo-1', '2026-12-16'), m, 'jogar de novo não duplica nem troca a data');
  const indice = { trilhas: [{ id: 't', titulo: 'T', missoes: [
    { id: 'petroleo-1', titulo: 'Um', pronta: true }, { id: 'petroleo-2', titulo: 'Dois', pronta: true }, { id: 'petroleo-3', titulo: 'Três' },
  ] }] };
  let r = proximaMissao(indice, new Set());
  assert.equal(r.proxima.missao.id, 'petroleo-1');
  assert.equal(r.proxima.n, 1);
  r = proximaMissao(indice, new Set(['petroleo-1']));
  assert.equal(r.proxima.missao.id, 'petroleo-2');
  r = proximaMissao(indice, ['petroleo-1', 'petroleo-2']);
  assert.equal(r.proxima, null, 'todas as prontas feitas');
  assert.equal(r.emPreparo.missao.id, 'petroleo-3');
  assert.equal(r.emPreparo.n, 3);
  assert.equal(r.primeira.missao.id, 'petroleo-1');
}

/* ------------------------------------------------------------ validação das seções */
{
  const existe = new Set(['BR', 'QA', 'JP']);
  const v = validadores({ paisExiste: a2 => existe.has(a2) });
  // sequência
  assert.equal(v.sequencia(null), null);
  assert.deepEqual(v.sequencia({ ultima: '2026-12-15', dias: 3, extra: 1 }), { ultima: '2026-12-15', dias: 3 });
  for (const ruim of [{}, { ultima: '2026-13-01', dias: 1 }, { ultima: '2026-12-15', dias: 0 }, { ultima: '2026-12-15', dias: 1.5 }, { ultima: '2026-12-15', dias: '3' }, [], 'x', 3]) {
    assert.equal(v.sequencia(ruim), undefined, JSON.stringify(ruim));
  }
  // carimbos: formato errado recusa a seção; país que saiu dos dados e repetido saem sem aviso
  const bom = { lista: [{ pais: 'BR', data: '2026-12-15', como: 'dia' }, { pais: 'ZZ', data: '2026-12-15', como: 'dia' }, { pais: 'BR', data: '2026-12-16', como: 'desafios' }],
    parciais: { QA: ['petroleo-1/brasil-catar', 'petroleo-1/brasil-catar'], ZZ: ['petroleo-1/x'], BR: ['petroleo-1/y'] } };
  assert.deepEqual(v.carimbos(bom), { lista: [{ pais: 'BR', data: '2026-12-15', como: 'dia' }], parciais: { QA: ['petroleo-1/brasil-catar'] } });
  for (const ruim of [
    null, [], { lista: [] }, { parciais: {} },
    { lista: [{ pais: 'Brasil', data: '2026-12-15', como: 'dia' }], parciais: {} },
    { lista: [{ pais: 'BR', data: 'ontem', como: 'dia' }], parciais: {} },
    { lista: [{ pais: 'BR', data: '2026-12-15', como: 'sorte' }], parciais: {} },
    { lista: [], parciais: { BR: 'petroleo-1/a' } },
    { lista: [], parciais: { BR: [] } },
    { lista: [], parciais: { BR: ['sem barra'] } },
    { lista: [], parciais: { br: ['petroleo-1/a'] } },
    { lista: Array(LIMITES.carimbos + 1).fill({ pais: 'BR', data: '2026-12-15', como: 'dia' }), parciais: {} },
  ]) assert.equal(v.carimbos(ruim), undefined, JSON.stringify(ruim).slice(0, 80));
  // revisão
  assert.deepEqual(v.revisao([{ missao: 'petroleo-1', desafio: 'a', data: '2026-12-15' }, { missao: 'petroleo-1', desafio: 'a', data: '2026-12-16' }]),
    [{ missao: 'petroleo-1', desafio: 'a', data: '2026-12-16' }], 'repetido: fica um, com a data mais nova');
  for (const ruim of [null, {}, [{ missao: 'Petroleo 1', desafio: 'a', data: '2026-12-15' }], [{ missao: 'p', desafio: 'a' }], [{ missao: 'p', desafio: '', data: '2026-12-15' }],
    Array(LIMITES.revisao + 1).fill({ missao: 'p', desafio: 'a', data: '2026-12-15' })]) {
    assert.equal(v.revisao(ruim), undefined, JSON.stringify(ruim).slice(0, 80));
  }
  // missões
  assert.deepEqual(v.missoes([{ id: 'petroleo-1', data: '2026-12-15' }, { id: 'petroleo-1', data: '2026-12-16' }]), [{ id: 'petroleo-1', data: '2026-12-15' }]);
  for (const ruim of [null, {}, [{ id: 'petroleo-1' }], [{ id: '../x', data: '2026-12-15' }], ['petroleo-1']]) assert.equal(v.missoes(ruim), undefined);

  // com o estado (estado.js): seção quebrada no aparelho vale o padrão, com o aviso, e as outras continuam
  const guardado = JSON.stringify({
    v: 1,
    sequencia: { ultima: '2026-12-15', dias: 4 },
    carimbos: { lista: 'quebrado', parciais: {} },
    revisao: [{ missao: 'petroleo-1', desafio: 'vende-mais', data: '2026-12-15' }],
    missoes: [{ id: 'petroleo-1', data: '2026-12-15' }],
  });
  const dados = new Map([['atlas.jogo', guardado]]);
  const arm = { getItem: k => dados.get(k) ?? null, setItem: (k, x) => dados.set(k, String(x)), removeItem: k => dados.delete(k) };
  const e = estadoMod.criar({ armazenamento: arm });
  for (const s of ['sequencia', 'carimbos', 'revisao', 'missoes']) e.registrar(s, v[s], PADROES[s]);
  assert.equal(e.aviso(), 'invalidos');
  assert.deepEqual(e.ler('carimbos'), { lista: [], parciais: {} });
  assert.deepEqual(e.ler('sequencia'), { ultima: '2026-12-15', dias: 4 });
  assert.equal(e.ler('revisao').length, 1);
  // gravar valor fora do formato: recusado, nada muda
  const silenciar = console.warn;
  console.warn = () => {};
  assert.equal(e.gravar('revisao', [{ missao: 'x' }]), false);
  console.warn = silenciar;
  assert.equal(e.ler('revisao').length, 1);
}

/* ------------------------------------------------------------ script clássico no navegador */
{
  const contexto = {};
  runInNewContext(readFileSync(new URL('../jogo/progresso.js', import.meta.url), 'utf8'), contexto);
  assert.equal(typeof contexto.AtlasJogoProgresso.registrarAtividade, 'function');
}

console.log(`OK: progresso do jogo (sequência com virada de mês e de ano, carimbos com N = ${N_CARIMBO}, fila de revisão, missões, validação)`);
