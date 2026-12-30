// Teste do aplicativo do laboratório (atlas/lab/trilha/): o trilha.json contra os arquivos das unidades, e as regras das
// telas (regras.js): rota, parte da vez, placar e fim da unidade. Roda com: node atlas/tools/testar-lab-trilha.mjs
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import '../lab/unidade/nucleo.js';
import '../lab/trilha/regras.js';

const N = globalThis.LabNucleo, G = globalThis.LabTrilhaRegras;
const aqui = c => new URL(`../lab/${c}`, import.meta.url);
const ler = c => JSON.parse(readFileSync(aqui(c), 'utf8'));
const { jornadas } = ler('trilha/trilha.json');

/* ------------------------------------------------------------ trilha.json */
assert.deepEqual(jornadas.map(j => j.id), ['dinheiro', 'petroleo'], 'o dinheiro é a primeira jornada');
assert.equal(jornadas[0].unidades.length, 7);
const ids = jornadas.flatMap(j => [j.id, ...j.unidades.map(u => u.id)]);
assert.equal(new Set(ids).size, ids.length, 'nenhum id repetido entre jornadas e unidades');
const desenho = readFileSync(aqui('trilha/desenho.js'), 'utf8');
for (const j of jornadas) for (const x of [j, ...j.unidades]) assert.ok(desenho.includes(`    ${x.icone}: [`), `ícone "${x.icone}" existe em desenho.js`);
const carregadas = jornadas.map(j => ({ ...j, unidades: j.unidades.map(u => {
  if (!u.pronta) return { ...u, situacao: 'em-breve', partes: [] };
  assert.ok(existsSync(aqui(`unidade/unidades/${u.id}.json`)), `${u.id}: pronta, tem de ter arquivo`);
  const partes = N.partesDaTrilha(ler(`unidade/unidades/${u.id}.json`)).map(p => ({ id: p.id, tipo: p.tipo, titulo: p.titulo, vale: p.telas.filter(N.valePonto).length }));
  assert.ok(partes.length, `${u.id}: tem partes`);
  assert.ok(u.fim && u.fim.resposta, `${u.id}: pronta, tem a resposta curta do fim`);
  return { ...u, situacao: 'pronta', partes };
}) }));
const [dinheiro, petroleo] = carregadas;

/* ------------------------------------------------------------ rota */
const novo = { entrou: false, jornada: '' }, dePetroleo = { entrou: true, jornada: 'petroleo' };
const rota = (h, g) => { const r = G.rota(h, g, carregadas); return [r.tela, r.jornada.id, r.unidade && r.unidade.id]; };
assert.deepEqual(rota('', novo), ['entrada', 'dinheiro', null], 'primeira visita');
assert.deepEqual(rota('', dePetroleo), ['aprender', 'petroleo', null], 'volta para a última jornada');
assert.deepEqual(rota('#entrada', dePetroleo)[0], 'entrada');
assert.deepEqual(rota('#aprender/petroleo-u2-fable', novo), ['aprender', 'petroleo', 'petroleo-u2-fable']);
assert.deepEqual(rota('#progresso/dinheiro', dePetroleo), ['progresso', 'dinheiro', null]);
assert.deepEqual(rota('#fim/dinheiro-u1', novo), ['fim', 'dinheiro', 'dinheiro-u1']);
assert.deepEqual(rota('#fim/nada', dePetroleo), ['aprender', 'petroleo', null]);
assert.deepEqual(rota('#toString/__proto__', { entrou: true, jornada: 'sumiu' }), ['aprender', 'dinheiro', null], 'endereço e jornada que não existem');

/* ------------------------------------------------------------ a parte da vez */
const conta = (j, progresso, disponivel = true) => G.calcular(j.unidades, id => progresso[id] || {}, disponivel);
const feita = (acertos, total) => ({ feita: true, acertos, total });
const partes = dinheiro.unidades[0].partes, vale = partes.reduce((s, p) => s + p.vale, 0);
const todas = Object.fromEntries(partes.map(p => [p.id, feita(p.vale, p.vale)]));
const so = n => ({ 'dinheiro-u1': Object.fromEntries(Object.entries(todas).slice(0, n)) });
{
  const c = conta(dinheiro, {});
  assert.equal(c.atual.parte.id, partes[0].id);
  assert.equal(c.total, partes.length, 'unidade em breve não entra na conta');
  assert.deepEqual(c.blocos[0].paradas.map(p => p.estado), partes.map((p, i) => (i ? 'fechada' : 'liberada')));
  assert.equal(G.fala(c, c.blocos[0]), 'Oi! Eu sou a Bia. Bora?');
}
{
  const c = conta(dinheiro, so(2));
  assert.equal(c.atual.parte.id, partes[2].id);
  assert.equal(c.feitas, 2);
  assert.equal(G.resumo(c), `2 de ${partes.length} partes da unidade 1`);
  assert.deepEqual(G.acertos(c.blocos), { acertos: partes[0].vale + partes[1].vale, total: partes[0].vale + partes[1].vale });
}
{
  const c = conta(dinheiro, so(partes.length));
  assert.equal(c.atual, null);
  assert.equal(G.blocoEmVista(c, null).u.id, 'dinheiro-u1', 'com tudo feito, a tela continua na unidade pronta');
  assert.deepEqual(G.placarDoFim(c.blocos[0]), { feitas: partes.length, partes: partes.length, acertos: vale, total: vale });
}
assert.ok(conta(dinheiro, {}, false).blocos[0].paradas.every(p => p.estado === 'liberada'), 'sem armazenamento, tudo aberto');

// a cena jogada por outra abertura conta, e a unidade seguinte abre
{
  const u1 = petroleo.unidades[0], p1 = Object.fromEntries(u1.partes.map(p => [p.tipo === 'cena' ? 'cena-B' : p.id, feita(1, p.vale)]));
  const c = conta(petroleo, { 'petroleo-u1-fable': p1 });
  assert.equal(c.atual.unidade.id, 'petroleo-u2-fable');
  assert.equal(G.blocoEmVista(c, u1).u.id, u1.id, 'a unidade feita pode ser vista');
  assert.equal(G.blocoEmVista(c, petroleo.unidades[2]).u.id, 'petroleo-u2-fable', 'a que ainda não abriu, não');
  assert.equal(G.mostrarFim(c.blocos[0], { unidade: u1.id, parte: 'cena-A', nova: true }), true);
}
// unidade que não carregou segura a seguinte
{
  const us = petroleo.unidades.map((u, i) => (i ? u : { ...u, situacao: 'falhou', partes: [] }));
  const c = G.calcular(us, () => ({}), true);
  assert.equal(c.atual, null);
  assert.equal(G.blocoEmVista(c, null).u.situacao, 'falhou');
}

/* ------------------------------------------------------------ fim da unidade */
{
  const ultima = partes[partes.length - 1].id, cheio = conta(dinheiro, so(partes.length)).blocos[0], meio = conta(dinheiro, so(2)).blocos[0];
  assert.equal(G.mostrarFim(cheio, { parte: ultima, nova: true }), true);
  assert.equal(G.mostrarFim(cheio, { parte: ultima, nova: false }), true, 'rever a última mostra o fim de novo');
  assert.equal(G.mostrarFim(cheio, { parte: partes[0].id, nova: false }), false, 'rever outra parte volta para a trilha');
  assert.equal(G.mostrarFim(cheio, { parte: partes[0].id, nova: true }), true, 'fechou a unidade fora de ordem');
  assert.equal(G.mostrarFim(meio, { parte: partes[1].id, nova: true }), false);
  // lição refeita com menos perguntas: o acerto guardado não passa do total de hoje
  const velho = { 'dinheiro-u1': { ...todas, [partes[2].id]: feita(9, 9) } };
  assert.equal(G.placarDoFim(conta(dinheiro, velho).blocos[0]).acertos, vale);
}
console.log(`trilha do laboratório: ok (${carregadas.map(j => `${j.titulo}: ${j.unidades.filter(u => u.partes.length).map(u => u.partes.map(p => p.vale).join('+')).join(' | ')}`).join('; ')})`);
