/*
 * AtlasBusca.indexar([{tipo, id, nome, aliases?: string[]}]) cria um índice opaco.
 * Textos obrigatórios vazios ou inválidos e aliases malformados geram TypeError.
 * Duplicatas (tipo, id) são descartadas após a primeira entrada válida.
 * buscar(indice, termo, limite = 8) devolve [{tipo, id, nome, casamento}].
 * casamento = {campo: 'nome'|'alias', texto, inicio, fim}. Use texto.slice(inicio,fim)
 * no campo indicado, em UTF-16. O fim é exclusivo. Não inserir a saída como HTML.
 * Termo em branco não tem resultados. Índice ou termo inválido gera TypeError,
 * limite que não seja inteiro não negativo gera RangeError.
 */
(function () {
  'use strict';

  const normalizar = texto => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const valido = s => typeof s === 'string' && s.trim() !== '';
  const indices = new WeakMap();

  // Uma letra e seus acentos podem consumir mais posições na grafia original.
  function preparar(texto, campo) {
    const inicio = [], fim = [];
    let chave = '';
    for (const parte of texto.matchAll(/\P{M}\p{M}*|\p{M}+/gu)) {
      const simples = normalizar(parte[0]);
      chave += simples;
      for (let i = 0; i < simples.length; i++) {
        inicio.push(parte.index);
        fim.push(parte.index + parte[0].length);
      }
    }
    return { campo, texto, chave, inicio, fim };
  }

  function indexar(itens) {
    if (!Array.isArray(itens)) throw new TypeError('Esperada uma lista de itens.');
    const vistos = new Set(), entradas = [];
    for (const item of itens) {
      const { tipo, id, nome, aliases = [] } = item ?? {};
      if (!valido(tipo) || !valido(id) || !valido(nome)) throw new TypeError('Informe tipo, id e nome.');
      const chave = JSON.stringify([tipo, id]);
      if (vistos.has(chave)) continue;
      if (!Array.isArray(aliases) || !aliases.every(valido)) throw new TypeError('Aliases inválidos.');
      vistos.add(chave);
      entradas.push({ tipo, id, nome, campos: [preparar(nome, 'nome'), ...aliases.map(a => preparar(a, 'alias'))] });
    }
    const indice = Object.freeze({});
    indices.set(indice, entradas);
    return indice;
  }

  function procurar(campos, termo) {
    let melhor = null;
    for (const { chave, campo, texto, inicio, fim } of campos) {
      // A segunda ocorrência pode começar uma palavra, mesmo se a primeira for interna.
      for (let i = chave.indexOf(termo); i !== -1; i = chave.indexOf(termo, i + 1)) {
        const grau = chave === termo ? 0 : i === 0 ? 1 : /[\p{L}\p{N}]$/u.test(chave.slice(0, i)) ? 3 : 2;
        if (!melhor || grau < melhor.grau) {
          melhor = { grau, casamento: { campo, texto, inicio: inicio[i], fim: fim[i + termo.length - 1] } };
        }
        if (grau === 0) return melhor;
        if (grau < 3) break;
      }
    }
    return melhor;
  }

  function buscar(indice, termo, limite = 8) {
    const itens = indices.get(indice);
    if (!itens || typeof termo !== 'string') throw new TypeError('Índice ou termo inválido.');
    if (!Number.isSafeInteger(limite) || limite < 0) throw new RangeError('Limite inválido.');
    const chave = normalizar(termo.trim());
    if (!chave || !limite) return [];
    const achados = [];
    for (const { tipo, id, nome, campos } of itens) {
      const acerto = procurar(campos, chave);
      if (acerto) achados.push({ tipo, id, nome, ...acerto });
    }
    // A ordenação estável conserva a ordem de entrada em caso de empate.
    achados.sort((a, b) => a.grau - b.grau || a.nome.localeCompare(b.nome, 'pt-BR'));
    return achados.slice(0, limite).map(({ tipo, id, nome, casamento }) => ({ tipo, id, nome, casamento }));
  }

  const api = Object.freeze({ indexar, buscar });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.AtlasBusca = api;
})();
