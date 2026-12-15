import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import busca from '../js/busca.js';

const { indexar, buscar } = busca;
const item = (id, nome, aliases = []) => Object.freeze({ tipo: 'camada', id, nome, aliases: Object.freeze(aliases) });
const itens = Object.freeze([
  item('i', 'Inflação', ['IPCA']), item('i', 'Outra'), item('j', 'Ágio'),
  item('x', 'Ação em foco'), item('z', 'Reação'), item('w', 'Uma ação'),
  item('y', 'Ação'), item('v', 'Ação longa'), item('a', 'Reação à ação'),
  { ...item('y', 'Ação'), tipo: 'história' }, item('h', '<b> & (*\\'),
]);
const indice = indexar(itens);
const ids = (q, n) => buscar(indice, q, n).map(r => r.id);
assert.deepEqual(ids('  '), []);
assert.deepEqual(ids('  INFLACAO '), ['i']);
assert.deepEqual(ids('outra'), []);
assert.deepEqual(ids('acao'), ['y', 'y', 'x', 'v', 'a', 'w', 'i', 'z']);
assert.deepEqual(buscar(indice, 'ação', 2).map(r => r.tipo), ['camada', 'história']);
assert.deepEqual(ids('a', 0), []);
assert.equal(buscar(indice, 'acao').find(r => r.id === 'a').casamento.inicio, 9);
const acento = buscar(indice, 'acao').find(r => r.id === 'v').casamento;
assert.equal(acento.texto.slice(acento.inicio, acento.fim), 'Ação');
assert.equal(buscar(indice, 'IPCA')[0].casamento.campo, 'alias');
assert.deepEqual(buscar(indexar([item('q', 'Aba', ['ba', 'Ba'])]), 'ba').map(r => r.casamento.texto), ['ba']);
for (const q of ['<b>', '&', '(', '*', '\\']) assert.equal(buscar(indice, q)[0].nome, '<b> & (*\\');
for (const campo of ['tipo', 'nome', 'id', 'aliases']) assert.throws(() => indexar([{ ...itens[0], [campo]: null }]), TypeError);
assert.throws(() => buscar({}, 'i'), TypeError);
assert.throws(() => buscar(indice, 'i', -1), RangeError);
const contexto = {};
runInNewContext(readFileSync(new URL('../js/busca.js', import.meta.url), 'utf8'), contexto);
assert.equal(contexto.AtlasBusca.buscar(contexto.AtlasBusca.indexar(itens), 'inflacao')[0].nome, 'Inflação');
console.log('OK: busca, classificação, grafia, limites e script clássico');
