/*
 * AtlasJogoProgresso: as regras do progresso de quem joga (sequência de dias, carimbos do passaporte, fila de
 * revisão e missões concluídas) e a validação das seções de estado que guardam isso no aparelho. Módulo puro (sem
 * tela, sem rede, sem relógio): toda função que depende do dia recebe a data ('AAAA-MM-DD' de Brasília, de
 * AtlasJogoDia.dataDe) por parâmetro. Script clássico (sem import), exposto no global e em module.exports, como
 * dia.js e estado.js. Teste: atlas/tools/testar-jogo-progresso.mjs. A tela fica em progresso-tela.js.
 *
 * Nenhuma função muda o que recebe: devolve um valor novo (ou o mesmo objeto, quando nada mudou).
 *
 * SEQUÊNCIA
 *   Conta um dia quando a pessoa termina o país do dia (acertando ou não) ou chega ao fim de uma missão.
 *   Duas atividades no mesmo dia contam uma. Atividade no dia seguinte ao último soma um; um dia de calendário
 *   inteiro sem atividade zera (a próxima atividade começa outra sequência, com 1). A revisão do dia NÃO conta:
 *   ela só repete desafios que já foram jogados.
 *   Data anterior à última (relógio simulado que voltou) não muda nada.
 *
 * CARIMBO NO PASSAPORTE
 *   Um país ganha carimbo (uma vez só) quando a pessoa:
 *     - acerta o país do dia (como: 'dia'); ou
 *     - acerta de primeira N_CARIMBO desafios diferentes "sobre o país" nas missões (como: 'desafios').
 *   "Sobre o país" sai dos dados do desafio, sem lista à mão: no desafio de tocar no país, o país que a pessoa
 *   tocou e que era resposta certa; no de maior ou menor, o país certo do par. Desafio de tocar num ponto não é
 *   sobre país nenhum. "De primeira" é a primeira resposta da pessoa àquele desafio dentro da partida (a volta do
 *   desafio no fim da missão e a revisão do dia seguinte não contam). "Diferentes": o mesmo desafio (missão e id)
 *   conta uma vez só para o mesmo país, mesmo jogando a missão de novo.
 *
 * FILA DE REVISÃO
 *   Desafio errado de primeira numa missão entra na fila com a data do erro (se já estava, a data é trocada).
 *   Ele aparece na revisão a partir do dia seguinte (data < hoje). Acertou na revisão, ou de primeira numa missão:
 *   sai da fila. Errou na revisão: fica, com a data de hoje, e volta no dia seguinte. A volta no fim da própria
 *   missão não mexe na fila (por isso o desafio errado volta no fim da missão e de novo no dia seguinte).
 *   Desafio cujo roteiro mudou ou sumiu sai da fila sem erro (limparFila).
 *
 * SEÇÕES DE ESTADO (chave atlas.jogo; validadores() devolve a função de validação de cada uma)
 *   sequencia  null | { ultima: 'AAAA-MM-DD', dias: inteiro >= 1 }
 *   carimbos   { lista: [{ pais: 'BR', data: 'AAAA-MM-DD', como: 'dia' | 'desafios' }],
 *                parciais: { BR: ['petroleo-1/brasil-catar', ...] } }   (acertos de primeira ainda sem carimbo)
 *   revisao    [{ missao: 'petroleo-1', desafio: 'brasil-catar', data: 'AAAA-MM-DD' }]
 *   missoes    [{ id: 'petroleo-1', data: 'AAAA-MM-DD' }]   (missões concluídas, com a data da primeira vez)
 *   Formato errado em qualquer item: a seção inteira é recusada (vale o padrão, com aviso). País que não existe
 *   mais nos dados: só aquele item sai, sem aviso (a atualização mensal pode tirar um país). Repetidos saem.
 *   Listas com tamanho acima de LIMITES: recusadas na leitura; na gravação, o item mais antigo sai antes.
 *
 * API
 *   N_CARIMBO, LIMITES, PADROES
 *   validadores({ paisExiste })            { sequencia, carimbos, revisao, missoes }: valor limpo ou undefined
 *   diasEntre(a, b), dataValida(d)
 *   registrarAtividade(seq, data)          sequência nova
 *   lerSequencia(seq, hoje)                { dias, hojeConta, emRisco, perdida }
 *   carimbar(carimbos, pais, data, como)   { carimbos, novo }
 *   contarAcerto(carimbos, pais, chave, data)   { carimbos, novo, faltam }
 *   faltam(carimbos, pais)                 acertos que faltam (0: já tem carimbo)
 *   porRegiao(lista, regiaoDe)             [{ regiao, itens }] em ordem alfabética
 *   aplicarResposta({ carimbos, revisao }, evento, hoje)   { carimbos, revisao, novoCarimbo }
 *     evento (de AtlasJogoMissao.aoResponder): { missao, desafio, tipo, certo, modo, pais }
 *     modo: 'missao' (primeira resposta na partida), 'fim-da-missao' (a volta no fim) ou 'revisao' (do dia)
 *   anotarErro(fila, item, data), tirarDaFila(fila, item), filaParaHoje(fila, hoje), limparFila(fila, conhecidos)
 *   concluirMissao(missoes, id, data)
 *   proximaMissao(indice, feitas)          { proxima, emPreparo, primeira } (cada um { missao, n, trilha } ou null)
 *   trilhaConcluida(trilha, feitas)        true com a trilha toda pronta e toda concluída
 */
(function () {
  'use strict';

  const N_CARIMBO = 2;                    // acertos de primeira, em desafios diferentes, para o carimbo de um país
  const MAX_DIAS = 100000;
  const LIMITES = Object.freeze({ carimbos: 400, parciais: 400, chavesPorPais: 20, revisao: 60, missoes: 200 });
  const COMO = ['dia', 'desafios'];
  const PADROES = Object.freeze({
    sequencia: null,
    carimbos: Object.freeze({ lista: Object.freeze([]), parciais: Object.freeze({}) }),
    revisao: Object.freeze([]),
    missoes: Object.freeze([]),
  });

  const objeto = o => !!o && typeof o === 'object' && !Array.isArray(o);
  const A2 = /^[A-Z]{2}$/;
  const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  const idValido = s => typeof s === 'string' && s.length <= 60 && ID.test(s);
  const chaveValida = s => typeof s === 'string' && s.split('/').length === 2 && s.split('/').every(idValido);
  const chaveDe = item => `${item.missao}/${item.desafio}`;
  const mesmo = (a, b) => a.missao === b.missao && a.desafio === b.desafio;

  /* ------------------------------------------------------------ datas */
  const DATA = /^(\d{4})-(\d{2})-(\d{2})$/;
  function utc(d) {
    const m = typeof d === 'string' ? DATA.exec(d) : null;
    if (!m) return NaN;
    const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    return new Date(t).toISOString().slice(0, 10) === d ? t : NaN;
  }
  const dataValida = d => Number.isFinite(utc(d));
  function diasEntre(a, b) {
    const ta = utc(a), tb = utc(b);
    if (!Number.isFinite(ta) || !Number.isFinite(tb)) throw new TypeError(`Data inválida: ${Number.isFinite(ta) ? b : a}.`);
    return Math.round((tb - ta) / 864e5);
  }

  /* ------------------------------------------------------------ validação das seções */
  function validadores({ paisExiste = () => true } = {}) {
    const existe = a2 => { try { return !!paisExiste(a2); } catch { return false; } };

    function sequencia(v) {
      if (v === null) return null;
      if (!objeto(v) || !dataValida(v.ultima) || !Number.isSafeInteger(v.dias) || v.dias < 1 || v.dias > MAX_DIAS) return undefined;
      return { ultima: v.ultima, dias: v.dias };
    }

    function carimbos(v) {
      if (!objeto(v) || !Array.isArray(v.lista) || !objeto(v.parciais)) return undefined;
      if (v.lista.length > LIMITES.carimbos) return undefined;
      const lista = [], com = new Set();
      for (const c of v.lista) {
        if (!objeto(c) || typeof c.pais !== 'string' || !A2.test(c.pais) || !dataValida(c.data) || !COMO.includes(c.como)) return undefined;
        if (!existe(c.pais) || com.has(c.pais)) continue;
        com.add(c.pais);
        lista.push({ pais: c.pais, data: c.data, como: c.como });
      }
      const nomes = Object.keys(v.parciais);
      if (nomes.length > LIMITES.parciais) return undefined;
      const parciais = {};
      for (const a2 of nomes) {
        const l = v.parciais[a2];
        if (!A2.test(a2) || !Array.isArray(l) || !l.length || l.length > LIMITES.chavesPorPais || !l.every(chaveValida)) return undefined;
        if (!existe(a2) || com.has(a2)) continue;
        parciais[a2] = [...new Set(l)];
      }
      return { lista, parciais };
    }

    function revisao(v) {
      if (!Array.isArray(v) || v.length > LIMITES.revisao) return undefined;
      const fila = [];
      for (const i of v) {
        if (!objeto(i) || !idValido(i.missao) || !idValido(i.desafio) || !dataValida(i.data)) return undefined;
        const k = fila.findIndex(x => mesmo(x, i));
        if (k >= 0) { if (i.data > fila[k].data) fila[k].data = i.data; continue; }
        fila.push({ missao: i.missao, desafio: i.desafio, data: i.data });
      }
      return fila;
    }

    function missoes(v) {
      if (!Array.isArray(v) || v.length > LIMITES.missoes) return undefined;
      const lista = [];
      for (const m of v) {
        if (!objeto(m) || !idValido(m.id) || !dataValida(m.data)) return undefined;
        if (!lista.some(x => x.id === m.id)) lista.push({ id: m.id, data: m.data });
      }
      return lista;
    }

    return Object.freeze({ sequencia, carimbos, revisao, missoes });
  }

  /* ------------------------------------------------------------ sequência */
  function registrarAtividade(seq, data) {
    if (!dataValida(data)) throw new TypeError(`Data inválida: ${data}.`);
    if (!seq) return { ultima: data, dias: 1 };
    const d = diasEntre(seq.ultima, data);
    if (d <= 0) return seq;                                    // mesmo dia (ou relógio que voltou): nada muda
    if (d === 1) return { ultima: data, dias: Math.min(MAX_DIAS, seq.dias + 1) };
    return { ultima: data, dias: 1 };                          // pulou pelo menos um dia inteiro: começa outra
  }
  // dias: a sequência que vale hoje (0 se já zerou). hojeConta: hoje já teve atividade. emRisco: ontem contou e
  // hoje ainda não (sem atividade até a meia-noite de Brasília, zera). perdida: a sequência que zerou (ou 0).
  function lerSequencia(seq, hoje) {
    const nada = { dias: 0, hojeConta: false, emRisco: false, perdida: 0 };
    if (!seq) return nada;
    const d = diasEntre(seq.ultima, hoje);
    if (d <= 0) return { dias: seq.dias, hojeConta: true, emRisco: false, perdida: 0 };   // d < 0: relógio simulado voltou
    if (d === 1) return { dias: seq.dias, hojeConta: false, emRisco: true, perdida: 0 };
    return { ...nada, perdida: seq.dias };
  }

  /* ------------------------------------------------------------ carimbos */
  const copiaCarimbos = c => ({ lista: c.lista.map(x => ({ ...x })), parciais: Object.fromEntries(Object.entries(c.parciais).map(([k, l]) => [k, l.slice()])) });
  const temCarimbo = (c, pais) => c.lista.some(x => x.pais === pais);

  function carimbar(carimbos, pais, data, como) {
    const c = carimbos || PADROES.carimbos;
    if (!A2.test(pais) || !dataValida(data) || !COMO.includes(como)) throw new TypeError('Carimbo inválido.');
    if (temCarimbo(c, pais)) return { carimbos: c, novo: false };
    const n = copiaCarimbos(c);
    if (n.lista.length >= LIMITES.carimbos) n.lista.shift();
    n.lista.push({ pais, data, como });
    delete n.parciais[pais];
    return { carimbos: n, novo: true };
  }
  function faltam(carimbos, pais) {
    const c = carimbos || PADROES.carimbos;
    if (temCarimbo(c, pais)) return 0;
    return Math.max(0, N_CARIMBO - (Object.prototype.hasOwnProperty.call(c.parciais, pais) ? c.parciais[pais].length : 0));
  }
  // Acerto de primeira num desafio (chave 'missao/desafio') sobre o país.
  function contarAcerto(carimbos, pais, chave, data) {
    const c = carimbos || PADROES.carimbos;
    if (!A2.test(pais) || !chaveValida(chave)) throw new TypeError('Acerto inválido.');
    if (temCarimbo(c, pais)) return { carimbos: c, novo: false, faltam: 0 };
    const tinha = Object.prototype.hasOwnProperty.call(c.parciais, pais) ? c.parciais[pais] : [];
    if (tinha.includes(chave)) return { carimbos: c, novo: false, faltam: faltam(c, pais) };
    const chaves = [...tinha, chave];
    if (chaves.length >= N_CARIMBO) { const r = carimbar(c, pais, data, 'desafios'); return { ...r, faltam: 0 }; }
    const n = copiaCarimbos(c);
    // muitos países pela metade: sai o mais antigo (a ordem das chaves do objeto é a ordem de entrada)
    if (!Object.prototype.hasOwnProperty.call(n.parciais, pais) && Object.keys(n.parciais).length >= LIMITES.parciais) delete n.parciais[Object.keys(n.parciais)[0]];
    delete n.parciais[pais];
    n.parciais[pais] = chaves.slice(-LIMITES.chavesPorPais);
    return { carimbos: n, novo: false, faltam: N_CARIMBO - chaves.length };
  }
  // Carimbos agrupados por região (regiaoDe(a2) devolve o nome; vazio vira "Outras regiões"), cada grupo em ordem
  // de nome (nomeDe, opcional), e os grupos em ordem alfabética.
  function porRegiao(lista, regiaoDe, nomeDe = a2 => a2) {
    const grupos = new Map();
    for (const c of lista || []) {
      let r = null;
      try { r = regiaoDe(c.pais); } catch { r = null; }
      r = typeof r === 'string' && r.trim() ? r : 'Outras regiões';
      if (!grupos.has(r)) grupos.set(r, []);
      grupos.get(r).push(c);
    }
    const cmp = (a, b) => a.localeCompare(b, 'pt-BR');
    return [...grupos].map(([regiao, itens]) => ({ regiao, itens: itens.sort((a, b) => cmp(String(nomeDe(a.pais)), String(nomeDe(b.pais)))) }))
      .sort((a, b) => a.regiao === 'Outras regiões' ? 1 : b.regiao === 'Outras regiões' ? -1 : cmp(a.regiao, b.regiao));
  }

  /* ------------------------------------------------------------ fila de revisão */
  function anotarErro(fila, item, data) {
    if (!idValido(item.missao) || !idValido(item.desafio) || !dataValida(data)) throw new TypeError('Item de revisão inválido.');
    const resto = (fila || []).filter(x => !mesmo(x, item)).map(x => ({ ...x }));
    resto.push({ missao: item.missao, desafio: item.desafio, data });
    // cheia: saem os mais antigos
    while (resto.length > LIMITES.revisao) {
      let k = 0;
      resto.forEach((x, i) => { if (x.data < resto[k].data) k = i; });
      resto.splice(k, 1);
    }
    return resto;
  }
  function tirarDaFila(fila, item) {
    const f = fila || [];
    return f.some(x => mesmo(x, item)) ? f.filter(x => !mesmo(x, item)).map(x => ({ ...x })) : f;
  }
  // O que espera revisão hoje: o que entrou antes de hoje, do mais antigo ao mais novo.
  function filaParaHoje(fila, hoje) {
    return (fila || []).filter(x => x.data < hoje).sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : 0).map(x => ({ ...x }));
  }
  // conhecidos: { idDaMissao: [ids dos desafios] | null } das missões prontas. null: o roteiro não carregou agora
  // (conexão), então não dá para saber e o item fica. Missão fora da lista (saiu do índice ou deixou de estar
  // pronta) ou desafio fora do roteiro: o item sai.
  function limparFila(fila, conhecidos) {
    const f = fila || [];
    const fica = x => Object.prototype.hasOwnProperty.call(conhecidos || {}, x.missao)
      && (conhecidos[x.missao] === null || (Array.isArray(conhecidos[x.missao]) && conhecidos[x.missao].includes(x.desafio)));
    return f.every(fica) ? f : f.filter(fica).map(x => ({ ...x }));
  }

  /* ------------------------------------------------------------ resposta a um desafio */
  function aplicarResposta({ carimbos, revisao }, ev, hoje) {
    let c = carimbos || PADROES.carimbos, r = revisao || [], novoCarimbo = null;
    if (!objeto(ev) || !idValido(ev.missao) || !idValido(ev.desafio) || !dataValida(hoje)) return { carimbos: c, revisao: r, novoCarimbo };
    const item = { missao: ev.missao, desafio: ev.desafio };
    if (ev.modo === 'missao' || ev.modo === 'revisao') r = ev.certo === true ? tirarDaFila(r, item) : anotarErro(r, item, hoje);
    if (ev.modo === 'missao' && ev.certo === true && ev.tipo !== 'ponto' && typeof ev.pais === 'string' && A2.test(ev.pais)) {
      const x = contarAcerto(c, ev.pais, chaveDe(item), hoje);
      c = x.carimbos;
      if (x.novo) novoCarimbo = ev.pais;
    }
    return { carimbos: c, revisao: r, novoCarimbo };
  }

  /* ------------------------------------------------------------ missões */
  function concluirMissao(missoes, id, data) {
    const l = missoes || [];
    if (!idValido(id) || !dataValida(data)) throw new TypeError('Missão inválida.');
    if (l.some(m => m.id === id)) return l;
    const n = l.map(m => ({ ...m }));
    if (n.length >= LIMITES.missoes) n.shift();
    n.push({ id, data });
    return n;
  }
  // Pelo index.json: a primeira missão pronta ainda não feita, a primeira em preparo e a primeira pronta.
  function proximaMissao(indice, feitas) {
    const fez = feitas instanceof Set ? feitas : new Set(feitas || []);
    let proxima = null, emPreparo = null, primeira = null;
    for (const t of objeto(indice) && Array.isArray(indice.trilhas) ? indice.trilhas : []) {
      (Array.isArray(t.missoes) ? t.missoes : []).forEach((m, k) => {
        const x = { missao: m, n: k + 1, trilha: t };
        if (m.pronta) { if (!primeira) primeira = x; if (!proxima && !fez.has(m.id)) proxima = x; }
        else if (!emPreparo) emPreparo = x;
      });
    }
    return { proxima, emPreparo, primeira };
  }

  // Trilha toda concluída: tem missões, todas prontas e todas em feitas (Set ou lista de ids).
  function trilhaConcluida(trilha, feitas) {
    const fez = feitas instanceof Set ? feitas : new Set(feitas || []);
    const lista = objeto(trilha) && Array.isArray(trilha.missoes) ? trilha.missoes : [];
    return lista.length > 0 && lista.every(m => objeto(m) && m.pronta === true && fez.has(m.id));
  }

  const api = Object.freeze({
    N_CARIMBO, LIMITES, PADROES,
    validadores, diasEntre, dataValida,
    registrarAtividade, lerSequencia,
    carimbar, contarAcerto, faltam, porRegiao,
    anotarErro, tirarDaFila, filaParaHoje, limparFila,
    aplicarResposta, concluirMissao, proximaMissao, trilhaConcluida,
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof globalThis !== 'undefined') globalThis.AtlasJogoProgresso = api;
})();
