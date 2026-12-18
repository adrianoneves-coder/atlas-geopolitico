import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const ler = caminho => readFileSync(new URL(caminho, import.meta.url), 'utf8');
const lerJson = caminho => JSON.parse(ler(caminho));
const texto = valor => typeof valor === 'string' && valor.trim().length > 0;
const objeto = valor => valor !== null && typeof valor === 'object' && !Array.isArray(valor);
const tamanho = (valor, maximo) => texto(valor) && valor.length <= maximo;
const lista = (valor, minimo, maximo) =>
  Array.isArray(valor) && valor.length >= minimo && valor.length <= maximo;
const idValido = valor => texto(valor) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(valor);

const tiposFonte = ['oficial', 'governo estrangeiro', 'organismo internacional', 'empresa', 'imprensa'];
const tiposLeitura = ['página aberta', 'trecho de busca'];
const tiposUso = ['permitido', 'proibido', 'não diz', 'não conferido'];
const missoes = ['petroleo-2', 'petroleo-3', 'petroleo-4', 'petroleo-5'];
const tiposTela = ['tocar-no-mapa', 'escolha', 'aconteceu', 'ordenar', 'palpite', 'animacao', 'comparar', 'conclusao', 'fala'];
const tiposSemOpcoes = ['tocar-no-mapa', 'animacao', 'comparar', 'fala'];

const erros = [];
function conferir(condicao, local, mensagem) {
  if (!condicao) erros.push(local + ': ' + mensagem);
  return Boolean(condicao);
}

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
  } catch {
    return false;
  }
}

function validarFonte(fonte, geradoEm, local) {
  if (!conferir(objeto(fonte), local, 'fonte precisa ser um objeto')) return;
  conferir(texto(fonte.nome), local, 'fonte.nome precisa ser texto');
  conferir(urlHttps(fonte.url), local, 'fonte.url precisa ser HTTPS');
  conferir(urlHttps(fonte.termos_url), local, 'fonte.termos_url precisa ser HTTPS');
  conferir(dataValida(fonte.lido_em) && fonte.lido_em <= geradoEm, local, 'fonte.lido_em inválida');
  conferir(tiposFonte.includes(fonte.tipo), local, 'fonte.tipo inválido');
  conferir(tiposLeitura.includes(fonte.como_li), local, 'fonte.como_li inválido');
  conferir(tiposUso.includes(fonte.uso_comercial), local, 'fonte.uso_comercial inválido');
  conferir(tamanho(fonte.trecho, 300), local, 'fonte.trecho precisa ter de 1 a 300 caracteres');
}

function validarFicha(ficha, fatos) {
  if (!conferir(objeto(ficha), 'ficha', 'precisa ser um objeto')) return;
  conferir(dataValida(ficha.gerado_em), 'ficha', 'gerado_em inválida');
  conferir(lista(ficha.rotas, 0, 0), 'ficha', 'rotas precisa ser uma lista vazia nesta tarefa de fatos');
  if (!conferir(lista(ficha.fatos, 1, 20), 'ficha', 'esperados de 1 a 20 fatos')) return;
  for (const [indice, fato] of ficha.fatos.entries()) {
    const local = 'fatos[' + indice + ']';
    if (!conferir(objeto(fato), local, 'precisa ser um objeto')) continue;
    if (conferir(idValido(fato.id) && !Object.hasOwn(fatos, fato.id), local, 'id inválido ou repetido')) {
      fatos[fato.id] = fato;
    }
    conferir(missoes.includes(fato.missao), local, 'missao inválida');
    conferir(tamanho(fato.frase, 200), local, 'frase precisa ter de 1 a 200 caracteres');
    conferir(texto(fato.ano) && /^(?:\d{4}(?:-\d{4})?|s\/d)$/.test(fato.ano), local, 'ano inválido');
    const qualitativo = fato.valor === null && fato.unidade === null;
    conferir(qualitativo || (Number.isFinite(fato.valor) && texto(fato.unidade)), local, 'valor e unidade precisam vir juntos');
    const obsValida = qualitativo || fato.ano === 's/d' ? texto(fato.obs) : typeof fato.obs === 'string';
    conferir(obsValida, local, 'obs precisa ser texto e explicar lacunas de data ou valor');
    validarFonte(fato.fonte, ficha.gerado_em, local);
  }
}

function validarApoio(item, fatos, local) {
  const ids = item.fatos;
  const comFatos = Array.isArray(ids) && ids.every(id => idValido(id) && Object.hasOwn(fatos, id));
  conferir(comFatos, local, 'fatos precisa listar IDs da C-34 ou da C-41');
  conferir(!comFatos || new Set(ids).size === ids.length, local, 'fatos repetidos');
  const comSimulacao = objeto(item.simulacao) && texto(item.simulacao.premissa);
  conferir(item.simulacao === null || comSimulacao, local, 'simulacao precisa ser nula ou ter premissa');
  conferir((comFatos && ids.length > 0) || comSimulacao, local, 'falta fato ou simulação com premissa');
}

function validarMapa(mapa, local) {
  if (!conferir(objeto(mapa), local, 'mapa precisa ser um objeto')) return;
  conferir(texto(mapa.lugar) && texto(mapa.mostra), local, 'mapa precisa ter lugar e mostra');
  conferir(lista(mapa.nomes, 1, Infinity), local, 'mapa.nomes precisa listar os rótulos');
}

function validarSequencia(telas, local, fatos, emLicao) {
  let aconteceu = 0;
  for (const [indice, tela] of telas.entries()) {
    const aqui = local + '[' + indice + ']';
    if (!conferir(objeto(tela), aqui, 'tela precisa ser um objeto')) continue;
    conferir(tiposTela.includes(tela.tipo), aqui, 'tipo de tela inválido');
    conferir(tela.quem === null || ['rumo', 'lia'].includes(tela.quem), aqui, 'quem inválido');
    conferir(tamanho(tela.fala, 140) || (tela.quem === null && tela.fala === null), aqui, 'fala inválida ou longa');
    conferir(texto(tela.acao) && texto(tela.descoberta), aqui, 'acao e descoberta precisam ser textos');
    conferir(tela.se_errar === null || texto(tela.se_errar), aqui, 'se_errar precisa ser texto ou nulo');
    if (tiposSemOpcoes.includes(tela.tipo)) {
      conferir(tela.opcoes === null && tela.certa === null, aqui, 'este tipo não usa opcoes nem certa');
    }
    if (tela.tipo === 'fala') {
      conferir(!emLicao && telas[indice - 1]?.tipo !== 'fala', aqui, 'fala só na cena e sem fala anterior');
    }
    if (tela.tipo === 'aconteceu') {
      aconteceu++;
      conferir(tamanho(tela.quando, 40) && tamanho(tela.manchete, 90), aqui, 'cartão precisa de quando e manchete curta');
      conferir(Array.isArray(tela.fatos) && tela.fatos.length > 0 && tela.simulacao === null, aqui, 'cartão precisa de fato real');
    }
    if (['animacao', 'comparar'].includes(telas[indice - 1]?.tipo)) {
      const anteriores = telas[indice - 1].fatos;
      const ligado = Array.isArray(tela.fatos) && Array.isArray(anteriores) &&
        tela.fatos.some(id => anteriores.includes(id));
      conferir(ligado && !['fala', 'animacao', 'comparar'].includes(tela.tipo), aqui, 'precisa de ação com fato ligado ao quadro anterior');
    }
    validarMapa(tela.mapa, aqui);
    validarApoio(tela, fatos, aqui);
  }
  conferir(!emLicao || aconteceu <= 2, local, 'mais de dois cartões aconteceu');
  conferir(!['animacao', 'comparar'].includes(telas.at(-1)?.tipo), local, 'faltou ação com fato após o último quadro');
}

function validarRoteiro(dados, fatos) {
  if (!conferir(objeto(dados), 'quadros', 'precisa ser um objeto')) return;
  const { unidade, cadeia, licoes, cena } = dados;
  conferir(idValido(unidade?.id) && texto(unidade.pergunta) && texto(unidade.resposta_esperada), 'unidade', 'falta id, pergunta ou resposta esperada');
  conferir(tamanho(unidade?.abertura?.fala, 140), 'unidade.abertura', 'falta fala de até 140 caracteres');
  validarMapa(unidade?.abertura?.mapa, 'unidade.abertura');

  const elos = new Set();
  if (conferir(lista(cadeia, 7, 7), 'cadeia', 'esperados sete elos')) {
    for (const [indice, elo] of cadeia.entries()) {
      const local = 'cadeia[' + indice + ']';
      if (!conferir(objeto(elo), local, 'elo precisa ser um objeto')) continue;
      conferir(elo.n === indice + 1 && texto(elo.elo), local, 'numeração ou descrição inválida');
      elos.add(elo.n);
      validarApoio(elo, fatos, local);
    }
  }

  const ids = new Set();
  const ensinados = new Set();
  if (conferir(lista(licoes, 4, 4), 'lições', 'esperadas quatro lições')) {
    for (const [indice, licao] of licoes.entries()) {
      const local = 'lições[' + indice + ']';
      if (!conferir(objeto(licao), local, 'lição precisa ser um objeto')) continue;
      conferir(idValido(licao.id) && !ids.has(licao.id), local, 'id inválido ou repetido');
      ids.add(licao.id);
      conferir(texto(licao.titulo) && tamanho(licao.objetivo, 90), local, 'falta título ou objetivo curto');
      conferir(['geografia', 'história', 'economia'].includes(licao.disciplina), local, 'disciplina inválida');
      conferir(Number.isInteger(licao.duracao_segundos) && licao.duracao_segundos >= 60 &&
        licao.duracao_segundos <= 120, local, 'duração precisa ficar entre 60 e 120 segundos');
      const temElos = lista(licao.elos, 1, 2) && new Set(licao.elos).size === licao.elos.length;
      if (conferir(temElos && licao.elos.every(n => elos.has(n)), local, 'informe um ou dois elos da cadeia')) {
        for (const n of licao.elos) ensinados.add(n);
      }
      if (conferir(lista(licao.telas, 8, 10), local, 'esperadas de 8 a 10 telas')) {
        validarSequencia(licao.telas, local, fatos, true);
      }
    }
  }
  for (const n of elos) conferir(ensinados.has(n), 'cadeia', 'elo ' + n + ' não é ensinado');

  if (!conferir(objeto(cena), 'cena', 'precisa ser um objeto')) return;
  conferir(tamanho(cena.objetivo, 90), 'cena', 'falta objetivo curto');
  const temDesfecho = conferir(lista(cena.telas, 8, 12), 'cena.telas', 'esperadas de 8 a 12 telas');
  if (!conferir(objeto(cena.aberturas) && Object.keys(cena.aberturas).sort().join(',') === 'A,B',
    'cena.aberturas', 'esperadas as aberturas A e B')) return;
  for (const [nome, abertura] of Object.entries(cena.aberturas)) {
    const local = 'cena.' + nome;
    if (!conferir(lista(abertura, 3, 5), local, 'esperadas de 3 a 5 telas')) continue;
    if (temDesfecho) validarSequencia([...abertura, ...cena.telas], local + ' + desfecho', fatos, false);
  }
}

function listarPerguntas(dados) {
  const telas = [...dados.licoes.flatMap(l => l.telas), ...dados.cena.aberturas.A, ...dados.cena.aberturas.B, ...dados.cena.telas];
  return telas.filter(t => ['escolha', 'palpite', 'aconteceu'].includes(t.tipo));
}

function contagens(dados, ficha) {
  function imprimir(label, telas) {
    const contagem = Object.fromEntries(tiposTela.map(tipo => [tipo, 0]));
    for (const tela of telas) contagem[tela.tipo]++;
    console.log(label + ' (' + telas.length + '): ' + tiposTela.map(tipo => tipo + '=' + contagem[tipo]).join(', '));
  }
  for (const licao of dados.licoes) imprimir(licao.titulo, licao.telas);
  imprimir('Abertura A', dados.cena.aberturas.A);
  imprimir('Abertura B', dados.cena.aberturas.B);
  imprimir('Desfecho comum', dados.cena.telas);
  const perguntas = listarPerguntas(dados);
  const comTres = perguntas.filter(t => t.opcoes.length === 3).length;
  console.log(comTres + ' de ' + perguntas.length + ' telas de escolha, palpite e fato têm três alternativas');
  console.log(ficha.fatos.length + ' fatos novos');
  for (const tipo of tiposFonte) console.log(tipo + ': ' + ficha.fatos.filter(f => f.fonte.tipo === tipo).length);
  for (const tipo of tiposLeitura) console.log(tipo + ': ' + ficha.fatos.filter(f => f.fonte.como_li === tipo).length);
}

function main() {
  const anterior = lerJson('./C-34-fatos.json');
  const ficha = lerJson('./C-41-fatos.json');
  const dados = lerJson('./C-41-quadros.json');
  const fatos = Object.fromEntries(anterior.fatos.map(fato => [fato.id, fato]));
  validarFicha(ficha, fatos);
  validarRoteiro(dados, fatos);

  if (erros.length === 0) {
    const base = '../../atlas/lab/unidade/';
    const ambiente = {};
    runInNewContext(ler(base + 'nucleo.js'), ambiente, { filename: 'nucleo.js' });
    const { lugares, paises } = lerJson(base + 'lugares.json');
    const revisao = ambiente.LabNucleo.validarUnidade(dados, { fatos, lugares, paises });
    erros.push(...revisao.erros);
    const perguntas = listarPerguntas(dados);
    const comTres = perguntas.filter(t => Array.isArray(t.opcoes) && t.opcoes.length === 3);
    conferir(comTres.length * 3 >= perguntas.length * 2, 'quadros', 'dois terços das perguntas precisam ter três alternativas');
    conferir(dados.licoes[0].telas[0].tipo === 'tocar-no-mapa' &&
      !dados.unidade.abertura.mapa.marcar?.includes('Ormuz'), 'lição 1', 'o primeiro toque deve vir antes de marcar Ormuz');
    for (const aviso of revisao.avisos) console.warn(aviso);
  }

  if (erros.length) {
    for (const erro of erros) console.error(erro);
    process.exitCode = 1;
    return;
  }
  contagens(dados, ficha);
  console.log('OK: nenhum erro');
}

try {
  main();
} catch (erro) {
  console.error('Falha ao validar a C-41: ' + erro.message);
  process.exitCode = 1;
}
