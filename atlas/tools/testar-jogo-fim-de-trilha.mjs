// Teste das regras do fim da trilha (atlas/jogo/fim-de-trilha.js): a seção 'interesse' do estado (validar, marcar,
// desmarcar), o resumo da trilha e a conta de "trilha concluída" (progresso.js). Roda com:
// node atlas/tools/testar-jogo-fim-de-trilha.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import fim from '../jogo/fim-de-trilha.js';
import progresso from '../jogo/progresso.js';
import estadoMod from '../jogo/estado.js';

const { SECAO, PADRAO, LIMITE, PROXIMAS, validar, marcar, desmarcar, quer, resumoDaTrilha } = fim;
const { trilhaConcluida } = progresso;
const indice = JSON.parse(readFileSync(new URL('../jogo/missoes/index.json', import.meta.url), 'utf8'));
const trilha = indice.trilhas.find(t => t.id === 'petroleo');
assert.ok(trilha && trilha.missoes.length === 5, 'a trilha do petróleo tem 5 missões');

/* ------------------------------------------------------------ validar */
assert.equal(SECAO, 'interesse');
assert.deepEqual(PADRAO, {});
assert.deepEqual(validar({}), {});
assert.deepEqual(validar({ petroleo: '2026-12-16' }), { petroleo: '2026-12-16' });
for (const ruim of [null, undefined, [], 'petroleo', 7, true, { petroleo: true }, { petroleo: 1 }, { petroleo: '2026-02-30' },
  { petroleo: '16/12/2026' }, { petroleo: '2026-12-16T10:00' }, { 'Petroleo': '2026-12-16' }, { 'a b': '2026-12-16' },
  { '': '2026-12-16' }, { [`a${'b'.repeat(60)}`]: '2026-12-16' }, { petroleo: { quer: true } }]) {
  assert.equal(validar(ruim), undefined, JSON.stringify(ruim));
}
{
  const muitas = {};
  for (let i = 0; i <= LIMITE; i++) muitas[`trilha-${i}`] = '2026-12-16';
  assert.equal(validar(muitas), undefined, 'acima do limite: recusada');
  delete muitas[`trilha-${LIMITE}`];
  assert.equal(Object.keys(validar(muitas)).length, LIMITE);
}
assert.equal(validar({ petroleo: '2026-12-16', extra: 'x' }), undefined, 'um item ruim recusa a seção inteira');

/* ------------------------------------------------------------ marcar e desmarcar */
{
  const vazio = {};
  const m = marcar(vazio, 'petroleo', '2026-12-16');
  assert.deepEqual(m, { petroleo: '2026-12-16' });
  assert.deepEqual(vazio, {}, 'não muda o que recebe');
  assert.equal(quer(m, 'petroleo'), true);
  assert.equal(quer(m, 'china'), false);
  assert.equal(quer(vazio, 'toString'), false, 'só chave própria');
  assert.equal(marcar(m, 'petroleo', '2026-12-20'), m, 'já marcada: nada muda, a data da primeira vez fica');
  const d = desmarcar(m, 'petroleo');
  assert.deepEqual(d, {});
  assert.deepEqual(m, { petroleo: '2026-12-16' }, 'não muda o que recebe');
  assert.equal(desmarcar(d, 'petroleo'), d, 'já desmarcada: o mesmo objeto');
  assert.deepEqual(marcar(null, 'petroleo', '2026-12-16'), { petroleo: '2026-12-16' });
  assert.throws(() => marcar({}, 'Petróleo', '2026-12-16'), TypeError);
  // no limite, sai a marca de data mais antiga e a nova fica, mesmo com id só de algarismos (que vai para a frente das chaves)
  {
    let cheio = {};
    for (let i = 0; i < 20; i++) cheio = marcar(cheio, 't' + i, '2026-01-' + String(i + 1).padStart(2, '0'));
    const w = marcar(cheio, '9', '2026-12-16');
    assert.equal(Object.keys(w).length, 20);
    assert.equal(quer(w, '9'), true, 'a marca nova fica');
    assert.equal(quer(w, 't0'), false, 'a de data mais antiga sai');
    assert.equal(quer(w, 't19'), true);
    assert.ok(validar(w), 'o resultado continua válido');
  }
  assert.throws(() => marcar({}, 'petroleo', '2026-13-01'), TypeError);
  assert.throws(() => marcar({}, 'petroleo', null), TypeError);
  // acima do limite o mais antigo sai e a marca nova fica
  let v = {};
  for (let i = 0; i < LIMITE; i++) v = marcar(v, `trilha-${i}`, '2026-12-16');
  v = marcar(v, 'nova', '2026-12-17');
  assert.equal(Object.keys(v).length, LIMITE);
  assert.equal(quer(v, 'nova'), true);
  assert.equal(quer(v, 'trilha-0'), false);
  assert.notEqual(validar(v), undefined, 'o que marcar devolve sempre passa na validação');
}

/* ------------------------------------------------------------ resumo da trilha */
const todas = trilha.missoes.map((m, k) => ({ id: m.id, data: `2026-12-${String(10 + k).padStart(2, '0')}` }));
{
  const r = resumoDaTrilha(trilha, todas);
  assert.equal(r.total, 5);
  assert.equal(r.feitas, 5);
  assert.equal(r.faltam, 0);
  assert.equal(r.completa, true);
  assert.equal(r.proxima, null);
  assert.deepEqual(r.itens.map(i => i.n), [1, 2, 3, 4, 5]);
  assert.deepEqual(r.itens.map(i => i.data), todas.map(m => m.data), 'cada missão com a data em que foi concluída');
  assert.equal(r.itens[0].titulo, trilha.missoes[0].titulo);
  assert.ok(r.itens.every(i => !('feita' in i)), 'campo interno não vaza');
  assert.equal(trilhaConcluida(trilha, new Set(todas.map(m => m.id))), true);

  const quatro = resumoDaTrilha(trilha, todas.slice(0, 4));
  assert.equal(quatro.completa, false);
  assert.equal(quatro.faltam, 1);
  assert.equal(quatro.proxima.n, 5);
  assert.equal(quatro.proxima.missao.id, 'petroleo-5');
  assert.equal(quatro.itens[4].data, null);
  assert.equal(trilhaConcluida(trilha, new Set(todas.slice(0, 4).map(m => m.id))), false);

  // a primeira que falta, mesmo com a conta fora de ordem
  const furo = resumoDaTrilha(trilha, [todas[0], todas[2], todas[3], todas[4]]);
  assert.equal(furo.proxima.n, 2);
  assert.equal(furo.faltam, 1);

  const nada = resumoDaTrilha(trilha, []);
  assert.equal(nada.feitas, 0);
  assert.equal(nada.faltam, 5);
  assert.equal(nada.proxima.n, 1);
  assert.equal(resumoDaTrilha(trilha, null).faltam, 5);
  assert.equal(resumoDaTrilha(trilha, [{ id: 'outra-1', data: '2026-12-10' }]).feitas, 0, 'missão de fora não conta');

  // missão em preparo: a trilha não está completa, mesmo com todas as outras feitas
  const comPreparo = { id: 't', titulo: 'T', missoes: [{ id: 'a-1', titulo: 'A', pronta: true }, { id: 'a-2', titulo: 'B', pronta: false }] };
  assert.equal(resumoDaTrilha(comPreparo, [{ id: 'a-1', data: '2026-12-10' }]).completa, false);
  assert.equal(resumoDaTrilha(comPreparo, [{ id: 'a-1', data: '2026-12-10' }]).proxima.missao.pronta, false);
  assert.equal(trilhaConcluida(comPreparo, new Set(['a-1', 'a-2'])), false, 'em preparo nunca conta como concluída');
  assert.equal(trilhaConcluida({ missoes: [] }, new Set()), false, 'trilha vazia não está concluída');
  assert.equal(trilhaConcluida(null, new Set()), false);
  assert.equal(trilhaConcluida(trilha, ['petroleo-1']), false, 'aceita lista no lugar de Set');
}

/* ------------------------------------------------------------ próximas trilhas */
assert.deepEqual(PROXIMAS.map(t => t.titulo), ['Guerra Fria', 'China', 'Brasil no mundo']);
assert.ok(PROXIMAS.every(t => /^[a-z0-9-]+$/.test(t.id)));
assert.ok(PROXIMAS.every(t => !indice.trilhas.some(x => x.id === t.id)), 'nenhuma das próximas trilhas existe no índice');

/* ------------------------------------------------------------ no estado do aparelho */
function falso(inicial = {}) {
  const dados = new Map(Object.entries(inicial));
  return {
    dados, negarGravacao: false,
    getItem(k) { return dados.has(k) ? dados.get(k) : null; },
    setItem(k, v) { if (this.negarGravacao) throw new Error('QuotaExceededError'); dados.set(k, String(v)); },
    removeItem(k) { dados.delete(k); },
  };
}
const avisos = [];
const silenciar = console.warn;
console.warn = msg => avisos.push(msg);
const comSecao = arm => { const e = estadoMod.criar({ armazenamento: arm }); e.registrar(SECAO, validar, PADRAO); return e; };
{
  const arm = falso(), e = comSecao(arm);
  assert.deepEqual(e.ler(SECAO), {});
  assert.equal(e.aviso(), null);
  assert.equal(arm.dados.size, 0, 'ler não grava nada');
  assert.equal(e.gravar(SECAO, marcar(e.ler(SECAO), 'petroleo', '2026-12-16')), true);
  assert.deepEqual(JSON.parse(arm.dados.get('atlas.jogo')), { v: 1, interesse: { petroleo: '2026-12-16' } });
  // outra carga da página lê de volta
  const de_novo = comSecao(arm);
  assert.equal(quer(de_novo.ler(SECAO), 'petroleo'), true);
  // desmarcar guarda o objeto vazio; ler de volta vale como não marcado
  assert.equal(de_novo.gravar(SECAO, desmarcar(de_novo.ler(SECAO), 'petroleo')), true);
  assert.equal(quer(comSecao(arm).ler(SECAO), 'petroleo'), false);
  // valor inválido na gravação: recusado, nada muda
  assert.equal(de_novo.gravar(SECAO, { petroleo: 'sim' }), false);
  assert.equal(de_novo.gravar(SECAO, ['petroleo']), false);
  assert.deepEqual(de_novo.ler(SECAO), {});
}
{
  // guardado com defeito: ignorado, vale o padrão, aviso 'invalidos'; outras seções não são atingidas
  for (const ruim of [{ petroleo: true }, ['petroleo'], 'petroleo', { petroleo: '2026-99-99' }]) {
    const arm = falso({ 'atlas.jogo': JSON.stringify({ v: 1, interesse: ruim, outra: [1] }) });
    const e = estadoMod.criar({ armazenamento: arm });
    e.registrar('outra', v => Array.isArray(v) ? v : undefined, []);
    e.registrar(SECAO, validar, PADRAO);
    assert.deepEqual(e.ler(SECAO), {}, JSON.stringify(ruim));
    assert.equal(e.aviso(), 'invalidos', JSON.stringify(ruim));
    assert.deepEqual(e.ler('outra'), [1]);
  }
}
{
  // gravação negada: a marca vale na memória, e o estado avisa
  const arm = falso(), e = comSecao(arm);
  arm.negarGravacao = true;
  assert.equal(e.gravar(SECAO, marcar(e.ler(SECAO), 'petroleo', '2026-12-16')), false);
  assert.equal(e.aviso(), 'bloqueado');
  assert.equal(quer(e.ler(SECAO), 'petroleo'), true);
}
{
  // "apagar meu progresso" remove a chave inteira, e a marca vai junto
  const arm = falso(), e = comSecao(arm);
  e.gravar(SECAO, marcar({}, 'petroleo', '2026-12-16'));
  assert.equal(e.apagarTudo(), true);
  assert.equal(arm.dados.has('atlas.jogo'), false);
  assert.deepEqual(e.ler(SECAO), {});
}
console.warn = silenciar;

/* ------------------------------------------------------------ nada sai do aparelho */
{
  const fonte = readFileSync(new URL('../jogo/fim-de-trilha.js', import.meta.url), 'utf8')
    .split(/\r?\n/).filter(l => !/^\s*(\*|\/\*|\/\/)/.test(l)).join('\n');
  for (const proibido of [/\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /WebSocket/, /EventSource/, /\bnew Image\b/, /\bnavigator\b/,
    /https?:\/\//, /mailto:/, /<form/i, /type:\s*'(email|tel|password)'/]) {
    assert.ok(!proibido.test(fonte), `fim-de-trilha.js não deve conter ${proibido}`);
  }
  // sem texto de pagamento, preço, cadastro ou lista de espera nos textos que a tela mostra
  const textos = (fonte.match(/'[^'\n]*'|`[^`\n]*`/g) || []).join(' ').toLowerCase();
  for (const palavra of ['preço', 'comprar', 'assinar', 'cadastr', 'e-mail', 'email', 'cartão', 'pix', 'lista de espera', 'r$', 'checkout']) {
    assert.ok(!textos.includes(palavra), `texto da tela não deve citar "${palavra}"`);
  }
}

console.log('testar-jogo-fim-de-trilha: ok');
