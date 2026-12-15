import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { readFileSync } from 'node:fs';
import recorte from '../js/recorte.js';

const { classificar, filtrar } = recorte;
const paises = Object.freeze([
  { id: 'a', regiao: 'R', x: 3, y: 7, cat: 'A' },
  { id: 'b', regiao: 'R', x: -2, y: 4, cat: 'B' },
  { id: 'c', regiao: 'R', x: 3, y: 2, cat: 'A' },
  { id: 'd', regiao: 'S', x: 0, y: 8 },
  { id: 'e', regiao: 'S', x: null },
  { id: 'f', regiao: 'R' },
].map(Object.freeze));
const ler = (p, k) => p[k];
const ordem = classificar(paises, ler, { chave: 'x', tipo: 'saldo' });
assert.deepEqual(ordem.linhas.map(l => [l.id, l.posicao, l.empate]), [
  ['a', 1, true], ['c', 1, true], ['d', 3, false], ['b', 4, false],
]);
assert.deepEqual(ordem.ausentes, ['e', 'f']);
assert.deepEqual(ordem.exportadores.map(l => l.id), ['a', 'c']);
assert.deepEqual(ordem.importadores.map(l => l.id), ['b']);
assert.deepEqual(ordem.neutros.map(l => l.id), ['d']);
assert.deepEqual(classificar(paises, p => p.x, { sentido: 'asc' }).linhas.map(l => l.valor), [-2, 0, 3, 3]);
assert.equal(filtrar(paises, { membros: [] }, ler).excluidos.length, 6);
assert.deepEqual(filtrar([{ id: '001', a2: 'AA' }], { membros: ['AA'] }, ler).elegiveis, ['AA']);
const parcial = classificar(paises, p => p.x, {
  regras: { membros: new Set(['b', 'e', 'f']), regiao: 'R' }, posicoes: new Map([['b', 7]]),
});
assert.deepEqual(parcial.linhas[0], { id: 'b', valor: -2, posicao: 1, empate: false, posicaoPublicada: 7 });
assert.deepEqual(parcial.ausentes, ['f']);
assert.deepEqual(parcial.excluidos.map(l => l.motivo), ['Fora do bloco', 'Fora do bloco', 'Fora do bloco', 'Fora da região']);
const filtros = [{ chave: 'x', operador: '>', valor: 0 }, { chave: 'y', operador: '>=', valor: 7 }];
assert.deepEqual(filtrar(paises, { filtros }, ler).elegiveis, ['a']);
for (const [operador, esp] of [['<', ['b']], ['<=', ['b', 'd']], ['=', ['d']]]) {
  assert.deepEqual(filtrar(paises, { filtros: [{ chave: 'x', operador, valor: 0 }] }, ler).elegiveis, esp);
}
const cat = classificar(paises, p => p.cat, { tipo: 'categoria' });
assert.deepEqual(cat.distribuicao, [{ valor: 'A', quantidade: 2 }, { valor: 'B', quantidade: 1 }]);
assert.ok(cat.linhas.every(l => l.posicao === null && !l.empate));
const finos = [{ id: 0, x: 1.001 }, { id: 1, x: 1.002 }];
assert.deepEqual(classificar(finos, p => p.x).linhas.map(l => [l.id, l.posicao]), [[1, 1], [0, 2]]);
for (const regra of [{ chave: 'x', operador: '=' }, { chave: 'x', operador: '!=', valor: 0 }]) {
  assert.throws(() => filtrar([], { filtros: [regra] }, ler), TypeError);
}
assert.throws(() => classificar([...paises, paises[0]], p => p.x), TypeError);
assert.throws(() => classificar(paises, () => NaN), TypeError);
const contexto = {};
runInNewContext(readFileSync(new URL('../js/recorte.js', import.meta.url), 'utf8'), contexto);
assert.equal(contexto.AtlasRecorte.classificar(paises, p => p.x).linhas.length, 4);
console.log('OK: filtros, posição, saldos, distribuição, empates e script clássico');
