import { readFileSync } from 'node:fs';

const ler = caminho => readFileSync(new URL(caminho, import.meta.url), 'utf8');
const dados = JSON.parse(ler('./C-10-minerais.json'));
const codigos = new Set(Array.from(ler('../../atlas/js/data.js').matchAll(/"a2":"([A-Z]{2})"/g), m => m[1]));
const obrigatorios = ['litio', 'cobalto', 'niquel', 'cobre', 'grafitaNatural', 'terrasRaras'];
const tipos = new Set(['oficial', 'governo estrangeiro', 'agência internacional', 'relatório do setor']);
const erros = [];
const proveniencia = new Map();
const resumo = {};
const texto = v => typeof v === 'string' && v.trim().length > 0;
const objeto = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const positivo = v => Number.isFinite(v) && v > 0;
const fracao = v => Number.isFinite(v) && v >= 0 && v <= 1;
const anoValido = v => Number.isInteger(v) && v > 0 && v <= new Date().getFullYear();

function exigir(condicao, caminho, mensagem) {
  if (!condicao) erros.push(caminho + ': ' + mensagem);
  return condicao;
}

function dataValida(v) {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const data = new Date(v + 'T00:00:00Z');
  return !Number.isNaN(data.valueOf()) && data.toISOString().slice(0, 10) === v;
}

function urlValida(v) {
  if (typeof v !== 'string') return false;
  try {
    return ['https:', 'http:'].includes(new URL(v).protocol);
  } catch {
    return false;
  }
}

function validarCodigos(lista, caminho) {
  if (!exigir(Array.isArray(lista) && lista.length > 0, caminho, 'lista de códigos vazia ou inválida')) return;
  exigir(new Set(lista).size === lista.length, caminho, 'código repetido');
  for (const codigo of lista) exigir(codigos.has(codigo), caminho, 'código ausente do Atlas: ' + codigo);
}

function validarFontes(lista, caminho, chips, paises) {
  if (!exigir(Array.isArray(lista) && lista.length > 0, caminho, 'faltam fontes')) return [];
  return lista.filter((fonte, i) => {
    const onde = caminho + '[' + i + ']';
    if (!exigir(objeto(fonte), onde, 'fonte inválida')) return false;
    exigir(urlValida(fonte.url), onde, 'URL inválida');
    exigir(dataValida(fonte.lidaEm), onde, 'data de leitura inválida');
    exigir(tipos.has(fonte.tipo) && (!chips || fonte.tipo === 'relatório do setor'), onde, 'tipo de fonte inválido');
    if (fonte.a2 !== undefined) {
      validarCodigos(fonte.a2, onde + '.a2');
      if (Array.isArray(fonte.a2)) {
        for (const codigo of fonte.a2) exigir(paises.has(codigo), onde, 'fonte atribuída a linha ausente: ' + codigo);
      }
    }
    return fonte.a2 === undefined || Array.isArray(fonte.a2);
  });
}

function validarEtapa(etapa, caminho, { mineral = false, unidadePropria = false } = {}) {
  if (!exigir(objeto(etapa), caminho, 'etapa inválida')) return;
  exigir(anoValido(etapa.ano), caminho, 'ano inválido');
  if (mineral) exigir(positivo(etapa.mundo), caminho, 'total mundial deve ser positivo');
  if (!mineral) exigir(texto(etapa.medida), caminho, 'falta a medida');
  if (!exigir(Array.isArray(etapa.paises) && etapa.paises.length > 0, caminho, 'faltam países')) return;

  const codigosEtapa = etapa.paises.filter(objeto).map(pais => pais.a2);
  validarCodigos(codigosEtapa, caminho + '.paises');
  validarCodigos(codigosEtapa, caminho + '.paises');
  const fontes = validarFontes(etapa.fontes, caminho + '.fontes', !mineral, new Set(codigosEtapa));
  let soma = 0;
  for (const [i, pais] of etapa.paises.entries()) {
    const onde = caminho + '.paises[' + i + ']';
    if (!exigir(objeto(pais), onde, 'linha inválida')) continue;
    if (exigir(fracao(pais.participacao), onde, 'participação fora de 0 a 1')) soma += pais.participacao;
    if (mineral) {
      exigir(positivo(pais.valor) && pais.valor <= etapa.mundo, onde, 'quantidade fora do total mundial');
      const anterior = etapa.paises[i - 1]?.valor;
      if (anterior !== undefined) exigir(anterior >= pais.valor, onde, 'países fora da ordem decrescente');
      exigir(Math.abs(pais.valor / etapa.mundo - pais.participacao) <= 0.00000051, onde, 'participação difere de valor / mundo');
    }

    const aplicaveis = fontes.filter(fonte => fonte.a2 === undefined || fonte.a2.includes(pais.a2));
    exigir(aplicaveis.length > 0, onde, 'país sem fonte aplicável');
    if (mineral) {
      const tiposDoPais = proveniencia.get(pais.a2) ?? new Set();
      for (const fonte of aplicaveis) tiposDoPais.add(fonte.tipo);
      proveniencia.set(pais.a2, tiposDoPais);
    }
  }

  exigir(soma <= 1.01, caminho, 'participações somam mais de 101%');
  if (mineral) {
    exigir(etapa.paises.length <= 10, caminho, 'mais de 10 produtores');
    const antesDoUltimo = soma - (etapa.paises.at(-1)?.participacao ?? 0);
    exigir(antesDoUltimo < 0.9, caminho, 'a cobertura de 90% já havia sido atingida');
    if (soma < 0.9 && etapa.paises.length < 10) exigir(texto(etapa.observacao), caminho, 'explique por que a lista terminou abaixo da meta');
  }

  return {
    ano: etapa.ano,
    linhas: etapa.paises.length,
    cobertura: Number(soma.toFixed(6)),
    maiores: [...etapa.paises].filter(objeto).sort((a, b) => b.participacao - a.participacao).slice(0, 3),
  };
}

function validarObservacoes(valor, caminho, observacao) {
  if (valor === null) {
    exigir(texto(observacao), caminho, 'valor nulo sem motivo em observacao');
  } else if (Array.isArray(valor)) {
    valor.forEach((item, i) => validarObservacoes(item, caminho + '[' + i + ']', observacao));
  } else if (objeto(valor)) {
    if (valor.observacao !== undefined) exigir(texto(valor.observacao), caminho, 'observacao inválida');
    for (const [chave, item] of Object.entries(valor)) {
      validarObservacoes(item, caminho + '.' + chave, valor.observacao ?? observacao);
    }
  }
}

exigir(codigos.size > 0, 'atlas/js/data.js', 'nenhum código A2 encontrado');
if (exigir(objeto(dados?.minerais), 'minerais', 'objeto ausente ou inválido')) {
  for (const chave of obrigatorios) exigir(Object.hasOwn(dados.minerais, chave), 'minerais', 'falta ' + chave);
  for (const [chave, mineral] of Object.entries(dados.minerais)) {
    const caminho = 'minerais.' + chave;
    if (!exigir(objeto(mineral), caminho, 'mineral inválido')) continue;
    exigir(texto(mineral.nome), caminho, 'falta o nome');
    exigir(texto(mineral.unidade), caminho, 'falta a unidade da mineração');
    if (mineral.fontesComplementares !== undefined) validarFontes(mineral.fontesComplementares, caminho + '.fontesComplementares', false, new Set());
    exigir(mineral.mineracao !== undefined, caminho, 'falta mineracao');
    exigir(mineral.refino !== undefined, caminho, 'falta refino');
    if (obrigatorios.includes(chave)) exigir(mineral.mineracao !== null, caminho, 'mineração obrigatória');
    resumo[chave] = {
      nome: mineral.nome,
      mineracao: mineral.mineracao === null ? null : validarEtapa(mineral.mineracao, caminho + '.mineracao', { mineral: true }),
      refino: mineral.refino === null ? null : validarEtapa(mineral.refino, caminho + '.refino', { mineral: true, unidadePropria: true }),
    };
  }
}

const fabricacao = dados?.chips?.fabricacao;
resumo.chips = validarEtapa(fabricacao, 'chips.fabricacao');
if (objeto(fabricacao)) {
  exigir(fabricacao.avancados !== undefined, 'chips.fabricacao', 'falta avancados');
  resumo.chipsAvancados = fabricacao.avancados === null ? null : validarEtapa(fabricacao.avancados, 'chips.fabricacao.avancados');
}
validarObservacoes(dados, 'dados');

if (erros.length) {
  console.error(erros.join('\n'));
  process.exitCode = 1;
} else if (process.argv.includes('--resumo')) {
  const soFonteEstrangeira = [...proveniencia]
    .filter(([, fontes]) => fontes.size === 1 && fontes.has('governo estrangeiro'))
    .map(([codigo]) => codigo).sort();
  console.log(JSON.stringify({ resumo, soFonteEstrangeira }, null, 2));
} else {
  console.log('OK: dados da C-10 válidos.');
}
