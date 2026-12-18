import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gerarModelo, serializarModelo, simular } from './C-43-modelo.mjs';

const ler = nome => JSON.parse(readFileSync(new URL(nome, import.meta.url), 'utf8'));
const arquivo = new URL('./C-43-modelo.json', import.meta.url);
const tipos = ['oficial', 'governo estrangeiro', 'organismo internacional', 'empresa', 'imprensa'];
const leituras = ['página aberta', 'trecho de busca'];
const usos = ['permitido', 'proibido', 'não diz', 'não conferido'];
const texto = valor => typeof valor === 'string' && valor.trim().length > 0;
const objeto = valor => valor !== null && typeof valor === 'object' && !Array.isArray(valor);
const erros = [];

const registrar = (condicao, mensagem) => { if (!condicao) erros.push(mensagem); };

function dataValida(valor) {
  if (!texto(valor) || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const data = new Date(valor);
  return Number.isFinite(data.getTime()) && data.toISOString().slice(0, 10) === valor;
}

function urlHttps(valor) {
  if (!texto(valor) || !valor.startsWith('https://') || /\s/.test(valor)) return false;
  try {
    const url = new URL(valor);
    return Boolean(url.hostname) && !url.username && !url.password;
  } catch { return false; }
}

function validarFicha(dados, ids) {
  if (!objeto(dados) || !Array.isArray(dados.fatos) || !Array.isArray(dados.rotas)) {
    registrar(false, 'A ficha precisa ter listas de fatos e rotas.');
    return;
  }
  registrar(dataValida(dados.gerado_em), 'Data da ficha inválida.');
  registrar(dados.fatos.length <= 15 && dados.fatos.length > 0, 'Quantidade de fatos fora do intervalo 1 a 15.');
  registrar(dados.rotas.length === 0, 'A C-43 não possui rotas.');
  for (const [indice, fato] of dados.fatos.entries()) {
    const local = 'fatos[' + indice + ']: ';
    const exigir = (condicao, mensagem) => registrar(condicao, local + mensagem);
    if (!objeto(fato)) { exigir(false, 'fato inválido'); continue; }
    exigir(texto(fato.id) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fato.id), 'id inválido');
    exigir(!ids.has(fato.id), 'id repetido: ' + fato.id);
    ids.add(fato.id);
    exigir(fato.missao === 'petroleo-5', 'missão inválida');
    exigir(texto(fato.frase) && [...fato.frase].length <= 200, 'frase deve ter até 200 caracteres');
    exigir(texto(fato.ano) && /^(?:\d{4}(?:-\d{4})?|s\/d)$/.test(fato.ano), 'ano inválido');
    const qualitativo = fato.valor === null && fato.unidade === null;
    exigir(qualitativo || (Number.isFinite(fato.valor) && texto(fato.unidade)), 'valor e unidade devem vir juntos');
    exigir(typeof fato.obs === 'string', 'obs inválida');
    if (qualitativo || fato.ano === 's/d') exigir(texto(fato.obs), 'obs precisa explicar ausência de valor/ano');
    const fonte = fato.fonte;
    if (!objeto(fonte)) { exigir(false, 'fonte inválida'); continue; }
    exigir(texto(fonte.nome), 'fonte sem nome');
    exigir(urlHttps(fonte.url) && urlHttps(fonte.termos_url), 'URL inválida');
    exigir(dataValida(fonte.lido_em) && fonte.lido_em <= dados.gerado_em, 'data de leitura inválida');
    exigir(tipos.includes(fonte.tipo), 'tipo de fonte inválido');
    exigir(leituras.includes(fonte.como_li), 'tipo de leitura inválido');
    exigir(usos.includes(fonte.uso_comercial), 'uso comercial inválido');
    exigir(texto(fonte.trecho) && [...fonte.trecho].length <= 300, 'trecho deve ter até 300 caracteres');
  }
}

function validarPremissas(modelo, fatos) {
  const ids = new Set();
  for (const p of modelo.premissas) {
    registrar(objeto(p) && texto(p.id) && texto(p.texto) && !ids.has(p.id), 'Premissa inválida ou repetida: ' + p.id);
    ids.add(p.id);
    if (p.tipo === 'fato') {
      const fonte = fatos.get(p.fato_id);
      registrar(Boolean(fonte) && fonte.valor === p.valor, 'Fato ausente ou valor divergente: ' + p.id);
    } else if (p.tipo === 'suposicao') {
      registrar(texto(p.porque) && Object.hasOwn(p, 'valor'), 'Suposição sem valor ou justificativa: ' + p.id);
    } else registrar(false, 'Tipo de premissa inválido: ' + p.id);
  }
}

function validarSimulacao() {
  const inicial = simular(0, 'igual');
  for (const r of inicial.repasses) {
    assert.equal(r.diesel_final_brl_l, 6.09);
    assert.equal(r.diesel_variacao_pct, 0);
  }
  const forte = simular(10, 'real-mais-forte');
  assert.ok(forte.repasses[0].diesel_variacao_pct < 0);
  const maximo = simular(100, 'real-mais-fraco');
  assert.ok(maximo.repasses[0].diesel_final_brl_l > maximo.repasses[1].diesel_final_brl_l);
  assert.equal(maximo.repasses[2].diesel_final_brl_l, 6.09);
  assert.deepEqual(simular(25, 'igual').comercio, simular(25, 'real-mais-forte').comercio);
  assert.deepEqual(simular(25, 'igual').comercio, simular(25, 'real-mais-fraco').comercio);
  for (const alta of [-1, 100.01, NaN, Infinity, '25']) assert.throws(() => simular(alta, 'igual'), RangeError);
  assert.throws(() => simular(25, 'inexistente'), RangeError);
  assert.throws(() => simular(25, 'constructor'), RangeError);
}

try {
  const anteriores = ler('./C-34-fatos.json').fatos;
  const dados = ler('./C-43-fatos.json');
  validarFicha(dados, new Set(anteriores.map(f => f.id)));
  const mapa = new Map([...anteriores, ...dados.fatos].map(f => [f.id, f]));
  const modelo = ler('./C-43-modelo.json');
  validarPremissas(modelo, mapa);
  const combinacoes = modelo.combinacoes;
  const chaves = new Set(combinacoes.map(c => [c.alta_barril_pct, c.cambio, c.repasse].join('/')));
  registrar(combinacoes.length === 27 && chaves.size === 27, 'Esperadas 27 combinações distintas.');
  registrar(combinacoes.every(c => c.selo === 'simulação'), 'Combinação sem selo de simulação.');
  registrar(modelo.regua.length === 3 && modelo.regua.some(e => e.inicio === '2026-02-27' && e.fim === '2026-03-27') && modelo.regua.every(e => e.repasses.length === 3 &&
    dataValida(e.lido_em) && Object.values(e.fontes).every(urlHttps)), 'Régua histórica incompleta.');
  registrar(readFileSync(arquivo, 'utf8').replace(/\r\n/g, '\n') === serializarModelo(), 'JSON diferente da geração do script.');
  assert.deepEqual(modelo, gerarModelo());
  validarSimulacao();
  console.log(dados.fatos.length + ' fatos novos; ' + modelo.premissas.length + ' premissas; ' +
    combinacoes.length + ' combinações; ' + modelo.regua.length + ' episódios.');
  for (const tipo of tipos) console.log(tipo + ': ' + dados.fatos.filter(f => f.fonte.tipo === tipo).length);
  for (const leitura of leituras) console.log(leitura + ': ' + dados.fatos.filter(f => f.fonte.como_li === leitura).length);
  for (const uso of usos) console.log(uso + ': ' + dados.fatos.filter(f => f.fonte.uso_comercial === uso).length);
} catch (erro) {
  erros.push(erro.message);
}
if (erros.length) {
  for (const erro of erros) console.error(erro);
  process.exitCode = 1;
} else console.log('OK: nenhum erro');
