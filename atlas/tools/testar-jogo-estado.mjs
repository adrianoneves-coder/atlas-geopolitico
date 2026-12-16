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

// 11. Duas abas do mesmo navegador (mesmo armazenamento): uma não apaga o que a outra gravou.
{
  // janela falsa: guarda o ouvinte de 'storage' para o teste disparar o evento como o navegador faria
  const janela = () => ({ ouvintes: [], addEventListener(tipo, fn) { if (tipo === 'storage') this.ouvintes.push(fn); },
    disparar(e) { for (const fn of this.ouvintes) fn(e); } });
  const duas = (arm, ja, jb) => {
    const a = criar({ armazenamento: arm, janela: ja }), b = criar({ armazenamento: arm, janela: jb });
    for (const e of [a, b]) { e.registrar('carimbos', validarLista, []); e.registrar('dia', v => typeof v === 'string' ? v : undefined, ''); }
    return [a, b];
  };

  // a) sem o evento: a gravação confere a chave antes e relê as outras seções
  {
    const arm = falso(), [a, b] = duas(arm, null, null);
    const recargas = [];
    a.aoRecarregar(info => recargas.push(info));
    assert.equal(b.gravar('carimbos', ['BR']), true);
    assert.equal(a.gravar('dia', 'jogo de a'), true);
    assert.deepEqual(guardado(arm), { v: 1, carimbos: ['BR'], dia: 'jogo de a' }, 'a aba A não apagou o carimbo da aba B');
    assert.deepEqual(a.ler('carimbos'), ['BR']);
    assert.deepEqual(recargas, [{ origem: 'outra-aba', apagado: false }]);
    // a seção que está sendo gravada vale a desta aba
    b.gravar('dia', 'jogo de b');
    a.gravar('dia', 'jogo de a de novo');
    assert.equal(guardado(arm).dia, 'jogo de a de novo');
  }

  // a2) a chave ficou com texto que não serve (quebrado ou de outra versão) e o evento não chegou:
  //     a gravação não joga fora o que esta aba tinha na memória
  for (const lixo of ['{quebrado', '{"v":99,"carimbos":["XX"]}']) {
    const arm = falso(), [a] = duas(arm, null, null);
    a.gravar('carimbos', ['BR', 'CL']);
    arm.dados.set('atlas.jogo', lixo);
    assert.equal(a.gravar('dia', 'segue'), true);
    assert.deepEqual(guardado(arm), { v: 1, carimbos: ['BR', 'CL'], dia: 'segue' }, 'os carimbos desta aba continuam');
    assert.equal(a.aviso(), null);
  }

  // b) com o evento 'storage': relê na hora e avisa
  {
    const arm = falso(), ja = janela(), jb = janela(), [a, b] = duas(arm, ja, jb);
    const recargas = [];
    a.aoRecarregar(info => recargas.push(info));
    b.gravar('carimbos', ['JP', 'QA']);
    ja.disparar({ key: 'atlas.jogo', newValue: arm.dados.get('atlas.jogo') });
    assert.deepEqual(a.ler('carimbos'), ['JP', 'QA'], 'a outra aba já vê o carimbo novo');
    assert.equal(recargas.length, 1);
    ja.disparar({ key: 'atlas.jogo' });   // nada mudou desde a releitura: não avisa de novo
    ja.disparar({ key: 'atlas.prefs' });  // outra chave: ignorada
    assert.equal(recargas.length, 1);
    // outra aba apagou o progresso: esta zera e avisa com apagado
    b.apagarTudo();
    ja.disparar({ key: 'atlas.jogo', newValue: null });
    assert.deepEqual(a.ler('carimbos'), []);
    assert.deepEqual(recargas[1], { origem: 'outra-aba', apagado: true });
    // armazenamento inteiro limpo (key null) também relê
    a.gravar('carimbos', ['CL']);
    arm.dados.clear();
    ja.disparar({ key: null });
    assert.deepEqual(a.ler('carimbos'), []);
    // a outra aba gravou algo com defeito: vale o padrão, aviso 'invalidos'
    arm.dados.set('atlas.jogo', '{quebrado');
    ja.disparar({ key: 'atlas.jogo' });
    assert.equal(a.aviso(), 'invalidos');
    assert.deepEqual(a.ler('dia'), '');
  }

  // c) apagarTudo nesta aba avisa os ouvintes (para todas as telas voltarem ao começo), mesmo quando a remoção falha
  {
    const arm = falso(), e = comSecao(arm), recargas = [];
    e.aoRecarregar(info => recargas.push(info));
    e.gravar('carimbos', ['BR']);
    e.apagarTudo();
    arm.negarRemocao = true;
    e.apagarTudo();
    assert.deepEqual(recargas, [{ origem: 'esta-aba', apagado: true }, { origem: 'esta-aba', apagado: true }]);
    assert.throws(() => e.aoRecarregar('x'), TypeError);
  }

  // d) gravação negada continua 'bloqueado' depois de reler (só uma gravação que funcione tira o aviso)
  {
    const arm = falso(), ja = janela(), [a, b] = duas(arm, ja, null);
    arm.negarGravacao = true;
    assert.equal(a.gravar('dia', 'só na memória'), false);
    assert.equal(a.aviso(), 'bloqueado');
    arm.negarGravacao = false;
    b.gravar('carimbos', ['AR']);
    ja.disparar({ key: 'atlas.jogo' });
    assert.equal(a.aviso(), 'bloqueado');
    assert.deepEqual(a.ler('carimbos'), ['AR']);
    assert.equal(a.recarregar(), false, 'nada novo para reler');
  }
}

// 12. Script clássico no navegador: expõe AtlasJogoEstado no global.
{
  const contexto = {};
  runInNewContext(readFileSync(new URL('../jogo/estado.js', import.meta.url), 'utf8'), contexto);
  assert.equal(typeof contexto.AtlasJogoEstado.criar, 'function');
}

console.warn = silenciar;
assert.ok(avisos.length >= 2, 'gravação inválida avisa no console');
console.log('OK: estado do jogo (vazio, quebrado, versão, seção inválida, gravação e leitura negadas, apagar, seção preservada, duas abas)');
