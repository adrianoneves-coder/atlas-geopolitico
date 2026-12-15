// Teste do módulo de estado do jogo (atlas/jogo/estado.js). Roda com: node atlas/tools/testar-jogo-estado.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import modulo from '../jogo/estado.js';

const { criar, CHAVE } = modulo;
assert.equal(CHAVE, 'atlas.jogo');

// Armazenamento falso, com as falhas ligáveis.
function falso(inicial = {}) {
  const dados = new Map(Object.entries(inicial));
  return {
    dados, negarLeitura: false, negarGravacao: false, negarRemocao: false,
    getItem(k) { if (this.negarLeitura) throw new Error('SecurityError'); return dados.has(k) ? dados.get(k) : null; },
    setItem(k, v) { if (this.negarGravacao) throw new Error('QuotaExceededError'); dados.set(k, String(v)); },
    removeItem(k) { if (this.negarRemocao) throw new Error('SecurityError'); dados.delete(k); },
  };
}
// Seção de exemplo: lista de códigos de país, com no máximo 3.
const validarLista = v => Array.isArray(v) && v.length <= 3 && v.every(x => typeof x === 'string') ? v : undefined;
const comSecao = arm => { const e = criar({ armazenamento: arm }); e.registrar('carimbos', validarLista, []); return e; };
const guardado = arm => JSON.parse(arm.dados.get('atlas.jogo'));
const avisos = [];
const silenciar = console.warn;
console.warn = msg => avisos.push(msg);

// 1. Leitura vazia: vale o padrão, sem aviso; o padrão é copiado (quem lê não muda o estado).
{
  const arm = falso(), e = comSecao(arm);
  assert.deepEqual(e.ler('carimbos'), []);
  assert.equal(e.aviso(), null);
  e.ler('carimbos').push('BR');
  assert.deepEqual(e.ler('carimbos'), []);
  assert.equal(arm.dados.size, 0, 'ler não grava nada');
}

// 2. Gravação e leitura de volta, com versão.
{
  const arm = falso(), e = comSecao(arm);
  assert.equal(e.gravar('carimbos', ['BR', 'QA']), true);
  assert.deepEqual(guardado(arm), { v: 1, carimbos: ['BR', 'QA'] });
  const de_novo = comSecao(arm);
  assert.deepEqual(de_novo.ler('carimbos'), ['BR', 'QA']);
  assert.equal(de_novo.aviso(), null);
}

// 3. JSON quebrado, topo que não é objeto, versão desconhecida: tudo ignorado, aviso 'invalidos'.
for (const txt of ['{quebrado', '[1,2]', '"texto"', 'null', '42', '{"v":2,"carimbos":["BR"]}', '{"carimbos":["BR"]}']) {
  const arm = falso({ 'atlas.jogo': txt }), e = comSecao(arm);
  assert.deepEqual(e.ler('carimbos'), [], txt);
  assert.equal(e.aviso(), 'invalidos', txt);
  assert.equal(arm.dados.get('atlas.jogo'), txt, 'a chave só muda na próxima gravação');
  assert.equal(e.gravar('carimbos', ['AR']), true);
  assert.deepEqual(guardado(arm), { v: 1, carimbos: ['AR'] });
  assert.equal(e.aviso(), null, 'gravar troca o que estava inválido');
}

// 4. Seção inválida: vale o padrão, aviso 'invalidos'; as outras seções continuam valendo.
{
  const arm = falso({ 'atlas.jogo': JSON.stringify({ v: 1, carimbos: ['A', 'B', 'C', 'D'], dia: { n: 3 } }) });
  const e = criar({ armazenamento: arm });
  const mudancas = [];
  e.aoMudarAviso(a => mudancas.push(a));
  e.registrar('dia', v => v && Number.isInteger(v.n) ? { n: v.n } : undefined, { n: 0 });
  assert.equal(e.aviso(), null);
  e.registrar('carimbos', validarLista, []);
  assert.equal(e.aviso(), 'invalidos');
  assert.deepEqual(mudancas, ['invalidos']);
  assert.deepEqual(e.ler('carimbos'), []);
  assert.deepEqual(e.ler('dia'), { n: 3 });
  // validador que lança erro conta como inválido
  const arm2 = falso({ 'atlas.jogo': JSON.stringify({ v: 1, x: 1 }) }), e2 = criar({ armazenamento: arm2 });
  e2.registrar('x', () => { throw new Error('ruim'); }, 0);
  assert.equal(e2.aviso(), 'invalidos');
  assert.equal(e2.ler('x'), 0);
}

// 5. Gravar valor inválido: devolve false e nada muda.
{
  const arm = falso(), e = comSecao(arm);
  e.gravar('carimbos', ['BR']);
  assert.equal(e.gravar('carimbos', 'BR'), false);
  assert.equal(e.gravar('carimbos', [1]), false);
  assert.deepEqual(e.ler('carimbos'), ['BR']);
  assert.deepEqual(guardado(arm), { v: 1, carimbos: ['BR'] });
  assert.throws(() => e.gravar('nao-registrada', 1), Error);
  assert.throws(() => e.ler('nao-registrada'), Error);
  assert.throws(() => e.registrar('carimbos', validarLista, []), Error, 'seção repetida');
  assert.throws(() => e.registrar('v', validarLista, []), TypeError, 'a versão não é seção');
}

// 6. Gravação negada: false, aviso 'bloqueado', o valor vale na memória; volta ao normal quando grava.
{
  const arm = falso(), e = comSecao(arm);
  arm.negarGravacao = true;
  assert.equal(e.gravar('carimbos', ['JP']), false);
  assert.equal(e.aviso(), 'bloqueado');
  assert.deepEqual(e.ler('carimbos'), ['JP']);
  assert.equal(arm.dados.size, 0);
  arm.negarGravacao = false;
  assert.equal(e.gravar('carimbos', ['JP', 'CN']), true);
  assert.equal(e.aviso(), null);
  // acima do limite de tamanho: o valor é recusado (fica o anterior) e não trava as outras seções
  const pequeno = criar({ armazenamento: falso(), limite: 40 });
  pequeno.registrar('t', v => typeof v === 'string' ? v : undefined, '');
  pequeno.registrar('u', v => typeof v === 'string' ? v : undefined, '');
  assert.equal(pequeno.gravar('t', 'ab'), true);
  assert.equal(pequeno.gravar('t', 'x'.repeat(60)), false);
  assert.equal(pequeno.aviso(), 'bloqueado');
  assert.equal(pequeno.ler('t'), 'ab');
  assert.equal(pequeno.gravar('u', 'cd'), true);
  assert.equal(pequeno.aviso(), null);
  assert.equal(pequeno.ler('u'), 'cd');
}

// 7. Leitura negada (ou sem armazenamento): não quebra, aviso 'bloqueado', vale o padrão e a memória.
{
  const arm = falso({ 'atlas.jogo': JSON.stringify({ v: 1, carimbos: ['BR'] }) });
  arm.negarLeitura = true;
  const e = comSecao(arm);
  assert.equal(e.aviso(), 'bloqueado');
  assert.deepEqual(e.ler('carimbos'), []);
  const sem = comSecao(null);
  assert.equal(sem.aviso(), 'bloqueado');
  assert.equal(sem.gravar('carimbos', ['CL']), false);
  assert.deepEqual(sem.ler('carimbos'), ['CL']);
  assert.equal(sem.apagarTudo(), false);
}

// 8. Apagar tudo: remove só a chave do jogo.
{
  const arm = falso({ 'atlas.prefs': '{"v":1}', 'atlas.aparencia': 'verde' });
  const e = comSecao(arm);
  e.gravar('carimbos', ['BR']);
  assert.equal(e.apagarTudo(), true);
  assert.equal(arm.dados.has('atlas.jogo'), false);
  assert.equal(arm.dados.get('atlas.prefs'), '{"v":1}');
  assert.equal(arm.dados.get('atlas.aparencia'), 'verde');
  assert.deepEqual(e.ler('carimbos'), []);
  // remoção negada: false e aviso
  const arm2 = falso(), e2 = comSecao(arm2);
  arm2.negarRemocao = true;
  assert.equal(e2.apagarTudo(), false);
  assert.equal(e2.aviso(), 'bloqueado');
}

// 9. Seção não registrada (de outra versão do jogo) é preservada ao regravar; apagarTudo a remove.
{
  const arm = falso({ 'atlas.jogo': JSON.stringify({ v: 1, futura: { a: [1, 2] }, carimbos: ['BR'] }) });
  const e = comSecao(arm);
  assert.equal(e.aviso(), null);
  e.gravar('carimbos', ['BR', 'MX']);
  assert.deepEqual(guardado(arm), { v: 1, futura: { a: [1, 2] }, carimbos: ['BR', 'MX'] });
  e.apagarTudo();
  e.gravar('carimbos', ['PE']);
  assert.deepEqual(guardado(arm), { v: 1, carimbos: ['PE'] });
}

// 10. Nomes perigosos no JSON guardado não viram propriedades do objeto montado.
{
  const arm = falso({ 'atlas.jogo': '{"v":1,"__proto__":{"x":1},"carimbos":["BR"]}' });
  const e = comSecao(arm);
  e.gravar('carimbos', ['BR']);
  assert.deepEqual(guardado(arm), { v: 1, carimbos: ['BR'] });
  assert.equal({}.x, undefined);
}

// 11. Script clássico no navegador: expõe AtlasJogoEstado no global.
{
  const contexto = {};
  runInNewContext(readFileSync(new URL('../jogo/estado.js', import.meta.url), 'utf8'), contexto);
  assert.equal(typeof contexto.AtlasJogoEstado.criar, 'function');
}

console.warn = silenciar;
assert.ok(avisos.length >= 2, 'gravação inválida avisa no console');
console.log('OK: estado do jogo (vazio, quebrado, versão, seção inválida, gravação e leitura negadas, apagar, seção preservada)');
