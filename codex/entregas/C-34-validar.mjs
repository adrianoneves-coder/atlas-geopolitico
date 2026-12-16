import { readFileSync } from 'node:fs';

const missoes = ['petroleo-2', 'petroleo-3', 'petroleo-4', 'petroleo-5'];
const pontos = ['Ormuz', 'Malaca', 'Suez', 'Bab el-Mandeb', 'Panama', 'Bosforo', 'Gibraltar', 'Boa Esperanca'];
const tipos = ['oficial', 'governo estrangeiro', 'organismo internacional', 'empresa', 'imprensa'];
const leituras = ['página aberta', 'trecho de busca'];
const usos = ['permitido', 'proibido', 'não diz', 'não conferido'];

const texto = valor => typeof valor === 'string' && valor.trim().length > 0;
const objeto = valor => valor !== null && typeof valor === 'object' && !Array.isArray(valor);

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

function validarFonte(fonte, geradoEm, registrar) {
  if (!objeto(fonte)) {
    registrar(false, 'fonte precisa ser um objeto');
    return;
  }
  registrar(texto(fonte.nome), 'fonte.nome precisa ser um texto');
  registrar(urlHttps(fonte.url), 'fonte.url precisa ser um endereço HTTPS');
  registrar(urlHttps(fonte.termos_url), 'fonte.termos_url precisa ser um endereço HTTPS');
  registrar(dataValida(fonte.lido_em) && fonte.lido_em <= geradoEm, 'fonte.lido_em precisa ser uma data válida até gerado_em');
  registrar(tipos.includes(fonte.tipo), 'fonte.tipo inválido');
  registrar(leituras.includes(fonte.como_li), 'fonte.como_li inválido');
  registrar(usos.includes(fonte.uso_comercial), 'fonte.uso_comercial inválido');
  registrar(texto(fonte.trecho) && [...fonte.trecho].length <= 300, 'fonte.trecho precisa ter de 1 a 300 caracteres');
}

function validarFicha(dados) {
  const erros = [];
  const ids = new Set();
  if (!objeto(dados) || !Array.isArray(dados.fatos) || !Array.isArray(dados.rotas)) {
    return ['a ficha precisa ser um objeto com as listas fatos e rotas'];
  }
  if (!dataValida(dados.gerado_em)) erros.push('gerado_em precisa ser uma data válida');

  const contar = (registros, missao) => registros.filter(registro => registro?.missao === missao).length;
  for (const missao of missoes) {
    if (contar(dados.fatos, missao) < 5) erros.push(missao + ' precisa de pelo menos cinco fatos');
  }
  for (const missao of missoes.slice(1, 3)) {
    if (contar(dados.rotas, missao) === 0) erros.push(missao + ' precisa de pelo menos uma rota');
  }

  for (const [lista, registros] of Object.entries({ fatos: dados.fatos, rotas: dados.rotas })) {
    for (const [indice, registro] of registros.entries()) {
      const local = lista + '[' + indice + ']';
      const registrar = (condicao, mensagem) => {
        if (!condicao) erros.push(local + ': ' + mensagem);
      };
      if (!objeto(registro)) {
        registrar(false, 'precisa ser um objeto');
        continue;
      }

      registrar(texto(registro.id) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(registro.id), 'id inválido');
      registrar(!ids.has(registro.id), 'id repetido: ' + registro.id);
      ids.add(registro.id);
      registrar(missoes.includes(registro.missao), 'missao inválida');
      registrar(typeof registro.obs === 'string', 'obs precisa ser um texto');
      validarFonte(registro.fonte, dados.gerado_em, registrar);

      if (lista === 'fatos') {
        registrar(texto(registro.frase) && [...registro.frase].length <= 200, 'frase precisa ter de 1 a 200 caracteres');
        registrar(texto(registro.ano) && /^(?:\d{4}(?:-\d{4})?|s\/d)$/.test(registro.ano), 'ano precisa indicar ano, intervalo ou s/d');
        const qualitativo = registro.valor === null && registro.unidade === null;
        registrar(qualitativo || (Number.isFinite(registro.valor) && texto(registro.unidade)), 'valor e unidade precisam vir juntos');
        if (qualitativo || registro.ano === 's/d') {
          registrar(texto(registro.obs), 'obs precisa explicar valor/unidade nulos ou ano sem data');
        }
      } else {
        registrar(missoes.slice(1, 3).includes(registro.missao), 'rota precisa ser da missão 3 ou 4');
        registrar(texto(registro.de) && texto(registro.para), 'de e para precisam ser textos');
        registrar(Array.isArray(registro.pontos) && registro.pontos.length > 0 &&
          registro.pontos.every(ponto => pontos.includes(ponto)), 'pontos precisa listar marcadores do Atlas');
        registrar(Array.isArray(registro.pontos) && new Set(registro.pontos).size === registro.pontos.length,
          'pontos não pode repetir marcadores');
      }
    }
  }
  return erros;
}

function imprimirContagens(dados) {
  for (const missao of missoes) {
    const fatos = dados.fatos.filter(registro => registro.missao === missao).length;
    const rotas = dados.rotas.filter(registro => registro.missao === missao).length;
    console.log(missao + ': ' + fatos + ' fatos, ' + rotas + ' rotas');
  }
  const por = (campo, valores) => {
    for (const valor of valores) {
      const fatos = dados.fatos.filter(registro => registro.fonte[campo] === valor).length;
      const rotas = dados.rotas.filter(registro => registro.fonte[campo] === valor).length;
      console.log(campo + ' / ' + valor + ': ' + fatos + ' fatos, ' + rotas + ' rotas');
    }
  };
  por('tipo', tipos);
  por('como_li', leituras);
  por('uso_comercial', usos);
}

function main() {
  const arquivo = new URL('./C-34-fatos.json', import.meta.url);
  const dados = JSON.parse(readFileSync(arquivo, 'utf8'));
  const erros = validarFicha(dados);
  if (erros.length) {
    for (const erro of erros) console.error(erro);
    process.exitCode = 1;
    return;
  }
  imprimirContagens(dados);
  console.log('OK: nenhum erro');
}

try {
  main();
} catch (erro) {
  console.error('Falha ao ler C-34-fatos.json: ' + erro.message);
  process.exitCode = 1;
}
