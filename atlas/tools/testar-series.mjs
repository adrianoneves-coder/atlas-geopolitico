import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { readFileSync } from 'node:fs';
import series from '../js/series.js';

const { pontos, variacao } = series;
const serie = v => pontos(Object.freeze({ ini: 2019, v: Object.freeze(v) }));
const medir = (v, opcoes = {}) => variacao(Object.freeze(serie(v).map(Object.freeze)), { taxa: false, ...opcoes });
const pp = { taxa: true };
assert.deepEqual(serie([0, null]), [{ ano: 2019, valor: 0 }, { ano: 2020, valor: null }]);
assert.deepEqual(medir([2, -1, null], pp), { anoInicial: 2019, anoFinal: 2020, tipo: 'pp', valor: -3, motivo: null });
assert.deepEqual(medir([80, 100]), { anoInicial: 2019, anoFinal: 2020, tipo: 'relativa', valor: 25, motivo: null });
assert.equal(medir([-3, -2], pp).valor, 1);
assert.equal(medir([0, 1], pp).valor, 1);
assert.equal(medir([10, 0]).valor, -100);
assert.equal(medir([10, 10]).valor, 0);
for (const [v, opcoes, motivo] of [
  [[], {}, 'Sem observações.'], [[null, null], pp, 'Sem observações.'],
  [[2], pp, 'Ano anterior sem dado.'], [[0, 3], {}, 'Base não positiva.'],
  [[-1, 4], {}, 'Base não positiva.'], [[2, 4, null, 8], {}, 'Ano anterior sem dado.'],
  [[2, 3], { ...pp, quebra: true }, 'Quebra de metodologia.'],
  [[2, 3], { razaoValida: false }, 'Razão sem sentido econômico.'],
  [[Number.MIN_VALUE, 1], {}, 'Resultado fora do intervalo numérico.'],
]) {
  const r = medir(v, opcoes);
  assert.equal(r.valor, null);
  assert.equal(r.motivo, motivo);
}
assert.equal(variacao([{ ano: 2019, valor: 2 }, { ano: 2021, valor: 3 }], pp).valor, null);
assert.throws(() => variacao(serie([1, 2])), TypeError);
assert.throws(() => variacao(serie([1, 2]).reverse(), pp), TypeError);
for (const x of [undefined, NaN, Infinity, '2']) assert.throws(() => serie([x]), TypeError);
const contexto = {};
runInNewContext(readFileSync(new URL('../js/series.js', import.meta.url), 'utf8'), contexto);
assert.equal(contexto.AtlasSeries.variacao(serie([1, 3]), pp).valor, 2);
console.log('OK: pontos, variações, lacunas, metodologia e script clássico');
