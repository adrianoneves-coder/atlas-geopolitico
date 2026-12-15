/*
 * AtlasRecorte.filtrar(paises, regras, obterValor) usa pais.a2 (ou pais.id se a2 estiver ausente).
 * regras = {membros?: ID[]|Set, regiao?: string, filtros?: [{chave, operador, valor}]}.
 * obterValor(pais, chave) lê valores brutos. Os filtros são combinados com E.
 * Retorno: {elegiveis: ID[], ausentes: ID[], excluidos: [{id,motivo}]}.
 * Fora do bloco/região prevalece, depois falta de valor, depois falha de filtro.
 *
 * classificar(paises, obterValor, {chave?, regras?, tipo?, sentido?, posicoes?})
 * tipo = 'valor' (padrão), 'saldo' ou 'categoria'. Sem chave, o leitor pode
 * ser uma função de um argumento. sentido = 'desc' (padrão) ou 'asc'.
 * posicoes é um Map de ID para a posição publicada, sem recalcular.
 * Retorna o recorte e linhas [{id,valor,posicao,empate,posicaoPublicada}].
 * Em saldo, acrescenta exportadores, importadores e neutros (sublistas das
 * linhas, com posição no recorte inteiro). Categoria traz distribuicao
 * [{valor,quantidade}], posição nula e sem empate.
 * TypeError para opções, IDs, valores, operadores e filtros inválidos.
 * null e undefined são ausências. Não converte texto em número.
 */
(function () {
  'use strict';

  const operadores = new Map([
    ['<', (a, b) => a < b], ['<=', (a, b) => a <= b], ['=', (a, b) => a === b],
    ['>=', (a, b) => a >= b], ['>', (a, b) => a > b],
  ]);
  const texto = s => typeof s === 'string' && s.trim() !== '';
  const idDe = p => p?.a2 ?? p?.id;

  function selecionar(paises, regras, obterValor, incluir) {
    if (!Array.isArray(paises) || typeof obterValor !== 'function' ||
        !regras || typeof regras !== 'object' || Array.isArray(regras)) throw new TypeError('Recorte inválido.');
    const { membros, regiao, filtros = [] } = regras;
    if (membros != null && !Array.isArray(membros) && !(membros instanceof Set)) throw new TypeError('Membros inválidos.');
    if (regiao != null && !texto(regiao)) throw new TypeError('Região inválida.');
    if (!Array.isArray(filtros)) throw new TypeError('Esperada uma lista de filtros.');
    for (const f of filtros) {
      if (!texto(f?.chave) || !Number.isFinite(f.valor)) throw new TypeError('Informe a chave e o valor numérico do filtro.');
      if (!operadores.has(f.operador)) throw new TypeError('Operador desconhecido.');
    }

    const grupo = membros == null ? null : new Set(membros);
    const vistos = new Set();
    const elegiveis = [], ausentes = [], excluidos = [];
    for (const pais of paises) {
      const id = idDe(pais);
      if ((!texto(id) && !Number.isSafeInteger(id)) || vistos.has(id)) throw new TypeError('ID ausente, inválido ou duplicado.');
      vistos.add(id);
      if (grupo && !grupo.has(id)) { excluidos.push({ id, motivo: 'Fora do bloco' }); continue; }
      if (regiao != null && pais.regiao !== regiao) { excluidos.push({ id, motivo: 'Fora da região' }); continue; }
      let falta = false, motivo = '';
      for (const f of filtros) {
        const valor = obterValor(pais, f.chave);
        if (valor == null) { falta = true; break; }
        if (!Number.isFinite(valor)) throw new TypeError('Valor de filtro não numérico.');
        if (!motivo && !operadores.get(f.operador)(valor, f.valor)) motivo = 'Filtro não atendido: ' + f.chave;
      }
      if (falta) ausentes.push(id);
      else if (motivo) excluidos.push({ id, motivo });
      else if (incluir && !incluir(pais, id)) ausentes.push(id);
      else elegiveis.push(id);
    }
    return { elegiveis, ausentes, excluidos };
  }

  function filtrar(paises, regras = {}, obterValor) {
    return selecionar(paises, regras, obterValor);
  }

  function classificar(paises, obterValor, opcoes = {}) {
    const { chave, regras = {}, tipo = 'valor', sentido = 'desc', posicoes } = opcoes;
    if (!['valor', 'saldo', 'categoria'].includes(tipo) || !['asc', 'desc'].includes(sentido) ||
        (posicoes != null && !(posicoes instanceof Map))) throw new TypeError('Opções de classificação inválidas.');
    const linhas = [];
    const recorte = selecionar(paises, regras, obterValor, (pais, id) => {
      const valor = obterValor(pais, chave);
      if (valor == null) return false;
      if (!Number.isFinite(valor) && !(tipo === 'categoria' && texto(valor))) throw new TypeError('Valor de classificação inválido.');
      linhas.push({ id, valor, posicao: null, empate: false, posicaoPublicada: posicoes?.get(id) ?? null });
      return true;
    });
    const resultado = { ...recorte, linhas };
    if (tipo === 'categoria') {
      const contagens = new Map();
      for (const { valor } of linhas) contagens.set(valor, (contagens.get(valor) ?? 0) + 1);
      resultado.distribuicao = Array.from(contagens, ([valor, quantidade]) => ({ valor, quantidade }));
      return resultado;
    }
    linhas.sort((a, b) => sentido === 'asc' ? a.valor - b.valor : b.valor - a.valor);
    for (let i = 0; i < linhas.length; i++) {
      const linha = linhas[i], anterior = linhas[i - 1];
      const igual = anterior?.valor === linha.valor;
      linha.posicao = igual ? anterior.posicao : i + 1;
      linha.empate = igual || linhas[i + 1]?.valor === linha.valor;
    }
    if (tipo === 'saldo') {
      resultado.exportadores = linhas.filter(l => l.valor > 0);
      resultado.importadores = linhas.filter(l => l.valor < 0);
      resultado.neutros = linhas.filter(l => l.valor === 0);
    }
    return resultado;
  }

  const api = Object.freeze({ filtrar, classificar });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.AtlasRecorte = api;
})();
