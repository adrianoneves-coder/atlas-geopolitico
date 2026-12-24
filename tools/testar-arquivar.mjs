/* Testes de tools/arquivar-feitos.mjs. Uso: node tools/testar-arquivar.mjs */
import assert from 'node:assert/strict';
import { arquivar, AVISO } from './arquivar-feitos.mjs';

const B = '# B\n\n## Prontas\n\n### A-3 · Três\n- c\n\n## Feito\n\n### A-2 · Dois\n- b\n\n### A-1 · Um\n- a\n';
const r = arquivar(B, '');
assert.deepEqual(r.movidos, ['A-2', 'A-1']);
assert.ok(r.backlog.includes('### A-3 · Três\n- c') && r.backlog.includes(AVISO) && !r.backlog.includes('A-2'));
assert.ok(r.historico.endsWith('## Feito\n\n### A-2 · Dois\n- b\n\n### A-1 · Um\n- a\n'));

// de novo, sem item novo: nada muda
assert.deepEqual(arquivar(r.backlog, r.historico), { backlog: r.backlog, historico: r.historico, movidos: [] });

// item novo entra na frente dos antigos, e o aviso não se repete
const s = arquivar(r.backlog + '\n### A-3 · Três\n- c\n', r.historico);
assert.deepEqual(s.movidos, ['A-3']);
assert.ok(s.historico.indexOf('A-3') < s.historico.indexOf('A-2'));
assert.equal(s.backlog.split(AVISO).length, 2);

// o mesmo com o item novo acima do aviso, que não pode ir junto para o histórico
const c = arquivar(r.backlog.replace('## Feito\n', '## Feito\n\n### A-4 · Quatro\n- d\n'), r.historico);
assert.deepEqual(c.movidos, ['A-4']);
assert.ok(!c.historico.includes(AVISO) && c.historico.includes('### A-4 · Quatro\n- d\n\n### A-2'));
assert.equal(c.backlog.split(AVISO).length, 2);

// id repetido para tudo; seção que falta também
assert.throws(() => arquivar(B, r.historico), /id repetido: A-2, A-1/);
assert.throws(() => arquivar('# sem seção\n', ''), /sem a seção/);

// "Feito" no meio do arquivo e fim de linha do Windows
const m = arquivar(B.replace('## Prontas', '## Feito').replace('## Feito\n\n### A-2', '## Prontas\n\n### A-2').replace(/\n/g, '\r\n'), '');
assert.deepEqual(m.movidos, ['A-3']);
assert.ok(m.backlog.includes('## Prontas\r\n\r\n### A-2') && !/[^\r]\n/.test(m.backlog + m.historico));

console.log('OK: arquivar feitos (primeira vez, repetição, item novo, id repetido, seção no meio, fim de linha do Windows)');
