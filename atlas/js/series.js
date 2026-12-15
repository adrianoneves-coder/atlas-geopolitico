/*
 * AtlasSeries.pontos({ini, v}) cria [{ano, valor}] anuais sem preencher lacunas.
 * variacao(lista, {taxa, quebra = false, razaoValida = true}) compara o último
 * ano observado ao seu antecessor imediato. taxa é obrigatório e indica que
 * os valores já são percentuais. quebra refere-se ao par em questão.
 * Retorno: {anoInicial, anoFinal, tipo: 'pp'|'relativa', valor, motivo}.
 * O período pretendido fica nulo se não há observação. Valor nulo indica
 * ausência de observações, ano anterior ausente, quebra, razão inadequada,
 * base não positiva ou resultado fora do intervalo numérico.
 * TypeError para dados ou opções inválidos, inclusive anos fora de ordem.
 */
(function () {
  'use strict';

  function validar(ano, valor) {
    if (!Number.isSafeInteger(ano) || ano < 1 || (valor !== null && !Number.isFinite(valor))) {
      throw new TypeError('Esperado ano positivo e valor numérico finito ou nulo.');
    }
  }

  function pontos(serie) {
    const { ini, v } = serie ?? {};
    if (!Array.isArray(v)) throw new TypeError('Esperada a lista anual v.');
    validar(ini, null);
    return Array.from(v, (valor, i) => {
      const ano = ini + i;
      validar(ano, valor);
      return { ano, valor };
    });
  }

  function variacao(lista, opcoes) {
    const { taxa, quebra = false, razaoValida = true } = opcoes ?? {};
    if (!Array.isArray(lista) || ![taxa, quebra, razaoValida].every(x => typeof x === 'boolean')) {
      throw new TypeError('Informe a lista anual e as opções booleanas, incluindo taxa.');
    }
    let ultimo = -1;
    for (let i = 0; i < lista.length; i++) {
      const p = lista[i];
      validar(p?.ano, p?.valor);
      if (i && p.ano <= lista[i - 1].ano) throw new TypeError('Os anos devem ser crescentes e únicos.');
      if (p.valor !== null) ultimo = i;
    }
    const fim = lista[ultimo], base = lista[ultimo - 1];
    const periodo = {
      anoInicial: fim ? fim.ano - 1 : null,
      anoFinal: fim?.ano ?? null,
      tipo: taxa ? 'pp' : 'relativa',
    };
    const sem = motivo => ({ ...periodo, valor: null, motivo });
    if (!fim) return sem('Sem observações.');
    if (!base || base.ano !== periodo.anoInicial || base.valor === null) return sem('Ano anterior sem dado.');
    if (quebra) return sem('Quebra de metodologia.');
    if (!taxa && !razaoValida) return sem('Razão sem sentido econômico.');
    if (!taxa && base.valor <= 0) return sem('Base não positiva.');
    const diferenca = fim.valor - base.valor;
    const valor = taxa ? diferenca : diferenca / base.valor * 100;
    if (!Number.isFinite(valor)) return sem('Resultado fora do intervalo numérico.');
    return { ...periodo, valor, motivo: null };
  }

  const api = Object.freeze({ pontos, variacao });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.AtlasSeries = api;
})();
