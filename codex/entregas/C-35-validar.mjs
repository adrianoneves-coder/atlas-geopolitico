import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const classes = [
  'livre', 'livre com condição', 'proibido sem licença',
  'não diz', 'não conferido', 'próprio',
];

const texto = valor => typeof valor === 'string' && valor.trim().length > 0;
const chave = (fonte, objeto) => JSON.stringify([fonte, objeto]);

function dataValida(valor) {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const data = new Date(valor);
  return Number.isFinite(data.valueOf()) && data.toISOString().slice(0, 10) === valor;
}

function enderecoValido(valor) {
  if (!texto(valor)) return false;
  try {
    return new URL(valor).protocol === 'https:';
  } catch {
    return false;
  }
}

async function validar() {
  const gerarDados = new URL('../../atlas/js/data.js', import.meta.url);
  const fichas = new URL('./C-35-licencas.json', import.meta.url);
  const contexto = { window: {} };
  runInNewContext(await readFile(gerarDados, 'utf8'), contexto, { timeout: 3000 });
  const esperadas = new Map(contexto.window.ATLAS.meta.fontes
    .map(({ f, o }) => [chave(f, o), f]));
  const inventario = JSON.parse(await readFile(fichas, 'utf8'));
  if (!dataValida(inventario.gerado_em) || !Array.isArray(inventario.fontes)) {
    throw new Error('O inventário precisa de uma data válida e de uma lista de fontes.');
  }

  const erros = [];
  const vistas = new Set();
  const contagens = new Map(classes.map(classe => [classe, 0]));
  for (const [indice, ficha] of inventario.fontes.entries()) {
    if (!ficha || typeof ficha !== 'object') {
      erros.push(`Ficha ${indice + 1} inválida.`);
      continue;
    }
    const id = chave(ficha.fonte, ficha.o_que);
    const erro = motivo => erros.push(`Ficha ${indice + 1} (${ficha.fonte}): ${motivo}`);
    if (!esperadas.has(id)) erro('fonte ou descrição diverge de ATLAS.meta.fontes.');
    if (vistas.has(id)) erro('fonte duplicada.');
    vistas.add(id);

    if (contagens.has(ficha.classe)) {
      contagens.set(ficha.classe, contagens.get(ficha.classe) + 1);
    } else {
      erro('classe inválida.');
    }
    if (![ficha.dono_do_dado, ficha.licenca, ficha.exige, ficha.obs].every(texto)
      || (ficha.intermediario !== null && !texto(ficha.intermediario))) {
      erro('identificação, termos resumidos ou observação incompletos.');
    }
    if (!Array.isArray(ficha.campos) || ficha.campos.length === 0 || !ficha.campos.every(texto)
      || typeof ficha.usado_no_jogo !== 'boolean') {
      erro('campos ou uso no jogo inválidos.');
    }
    if (!Array.isArray(ficha.termos) || (ficha.classe !== 'próprio' && ficha.termos.length === 0)) {
      erro('falta registrar a consulta aos termos.');
    } else {
      for (const termo of ficha.termos) {
        if (!termo || !texto(termo.de) || !enderecoValido(termo.url)
          || !dataValida(termo.lido_em) || termo.lido_em > inventario.gerado_em
          || !['página aberta', 'trecho de busca'].includes(termo.como_li)
          || !texto(termo.trecho) || termo.trecho.trim().split(/\s+/).length > 15) {
          erro('consulta sem referência válida ou trecho acima de 15 palavras.');
        }
      }
      if (!['próprio', 'não conferido'].includes(ficha.classe)
        && !ficha.termos.some(termo => termo?.como_li === 'página aberta')) {
        erro('a classificação requer uma página aberta.');
      }
    }

    const precisaAlternativa = ficha.classe === 'proibido sem licença'
      || ficha.dono_do_dado === 'Energy Institute';
    if (!Array.isArray(ficha.alternativas)
      || (!precisaAlternativa && ficha.alternativas.length > 0)
      || (precisaAlternativa && (ficha.alternativas.length < 1 || ficha.alternativas.length > 2))) {
      erro('quantidade de alternativas inválida.');
    } else {
      for (const alternativa of ficha.alternativas) {
        if (!alternativa || !enderecoValido(alternativa.url)
          || !['nome', 'licenca', 'cobertura', 'o_que_se_perde'].every(campo => texto(alternativa[campo]))) {
          erro('alternativa sem documentação suficiente.');
        }
      }
    }
  }
  for (const [id, nome] of esperadas) {
    if (!vistas.has(id)) erros.push(`Fonte sem ficha: ${nome}.`);
  }
  if (erros.length) throw new Error(erros.join('\n'));
  console.log(`${esperadas.size} fontes conferidas`);
  for (const [classe, total] of contagens) console.log(`${classe}: ${total}`);
  console.log('OK: nenhum erro');
}

try {
  await validar();
} catch (erro) {
  console.error(erro.message);
  process.exitCode = 1;
}
