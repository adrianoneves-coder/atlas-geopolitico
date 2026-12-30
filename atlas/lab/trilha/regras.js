/*
 * Laboratório · Aplicativo: as regras das telas, sem DOM (testadas por atlas/lab/trilha/testar-trilha.mjs).
 *
 * Uma jornada é { id, titulo, do, icone, unidades }; uma unidade carregada (trilha.js) é
 *   { id, titulo, icone, fim, situacao: 'pronta' | 'em-breve' | 'falhou', pergunta, partes: [{ id, tipo, titulo, vale }] }
 * em que "vale" é quantas telas da parte valem acerto (LabNucleo.valePonto). O progresso vem de progresso.js.
 *
 * API: globalThis.LabTrilhaRegras
 *   achar(jornadas, alvo)          -> { jornada, unidade } pelo id da jornada ou de uma unidade dela; null se não existe
 *   rota(hash, guardado, jornadas) -> { tela: 'entrada' | 'aprender' | 'progresso' | 'fim', jornada, unidade }
 *   endereco(tela, alvo)           -> o hash daquela tela
 *   calcular(unidades, ler, disponivel) -> { blocos: [{ u, numero, paradas, feitas }], atual, feitas, total }
 *   blocoEmVista(conta, unidade)   -> o bloco que a tela Aprender abre: o pedido, se já abriu, ou o da parte da vez
 *   acertos(blocos)                -> { acertos, total } das partes feitas, como o aparelho guardou
 *   placarDoFim(bloco)             -> { feitas, partes, acertos, total }: o total é o que a unidade vale hoje
 *   mostrarFim(bloco, volta)       -> true quando a parte que acabou agora fecha a unidade
 *   fala(conta, bloco)             -> o que a Bia diz
 *   resumo(conta)                  -> a linha da jornada na folha de escolher
 */
(function (raiz) {
  'use strict';

  const TELAS = ['entrada', 'aprender', 'progresso', 'fim'];
  const tem = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

  function achar(jornadas, alvo) {
    for (const jornada of jornadas) {
      if (jornada.id === alvo) return { jornada, unidade: null };
      const unidade = jornada.unidades.find(u => u.id === alvo);
      if (unidade) return { jornada, unidade };
    }
    return null;
  }
  const endereco = (tela, alvo) => `#${tela}${alvo ? `/${alvo}` : ''}`;
  // endereço que não existe cai na tela inicial; sem endereço, a entrada só na primeira visita
  function rota(hash, guardado, jornadas) {
    const [pedida, alvo] = String(hash || '').replace(/^#/, '').split('/');
    const achado = achar(jornadas, alvo) || achar(jornadas, guardado.jornada) || { jornada: jornadas[0], unidade: null };
    let tela = TELAS.includes(pedida) ? pedida : guardado.entrou ? 'aprender' : 'entrada';
    if (tela === 'fim' && !achado.unidade) tela = 'aprender';
    return { tela, ...achado };
  }

  // a cena conta por qualquer abertura: quem jogou a B pelo endereço direto já fez a cena que a trilha mostra
  function resultadoDe(progresso, p) {
    const ids = p.tipo === 'cena' ? [p.id, ...Object.keys(progresso).filter(id => /^cena(-|$)/.test(id))] : [p.id];
    const id = ids.find(x => tem(progresso, x));
    return id ? progresso[id] : null;
  }
  // Fila única com as partes da jornada: a primeira começa liberada e cada feita libera a seguinte, também de uma
  // unidade para outra. "atual" é a primeira liberada por fazer. Sem armazenamento, tudo liberado.
  function calcular(unidades, ler, disponivel) {
    let anteriorFeita = true, atual = null, feitas = 0, total = 0;
    const blocos = unidades.map((u, i) => {
      const progresso = ler(u.id);
      const paradas = u.partes.map((parte, k) => {
        const resultado = resultadoDe(progresso, parte);
        const parada = { unidade: u, parte, numero: k + 1, resultado, estado: resultado ? 'feita' : anteriorFeita || !disponivel ? 'liberada' : 'fechada', atual: false };
        if (parada.estado === 'liberada' && !atual) { atual = parada; parada.atual = true; }
        anteriorFeita = !!resultado;
        return parada;
      });
      // sem o arquivo da unidade não dá para saber se ela foi terminada: a seguinte espera
      if (u.situacao === 'falhou') anteriorFeita = false;
      const n = paradas.filter(p => p.resultado).length;
      feitas += n;
      total += paradas.length;
      return { u, numero: i + 1, paradas, feitas: n };
    });
    return { blocos, atual, feitas, total };
  }
  const aberto = b => b.u.situacao === 'pronta' && b.paradas.some(p => p.estado !== 'fechada');
  const completo = b => b.paradas.length > 0 && b.feitas === b.paradas.length;
  function blocoEmVista(conta, unidade) {
    const pedido = unidade && conta.blocos.find(b => b.u.id === unidade.id);
    if (pedido && aberto(pedido)) return pedido;
    const daVez = conta.atual && conta.blocos.find(b => b.u === conta.atual.unidade);
    // sem parte da vez: a que não carregou ou, com tudo feito, a última pronta
    return daVez || conta.blocos.find(b => b.u.situacao === 'falhou') || conta.blocos.filter(b => b.paradas.length).pop() || conta.blocos[0];
  }

  function acertos(blocos) {
    const out = { acertos: 0, total: 0 };
    for (const b of blocos) for (const { resultado: r } of b.paradas) if (r) { out.acertos += r.acertos; out.total += r.total; }
    return out;
  }
  // o total sai das telas de hoje; se uma parte foi refeita com menos perguntas, o acerto guardado não passa dele
  function placarDoFim(b) {
    const out = { feitas: b.feitas, partes: b.paradas.length, acertos: 0, total: 0 };
    for (const p of b.paradas) {
      out.total += p.parte.vale;
      if (p.resultado) out.acertos += Math.min(p.resultado.acertos, p.parte.vale);
    }
    return out;
  }
  // "volta" é o que o tocador deixa ao terminar uma parte: { unidade, parte, nova }. Rever uma parte do meio de uma
  // unidade completa volta para a trilha; rever a última mostra o fim outra vez
  function mostrarFim(b, volta) {
    if (!b || !completo(b)) return false;
    return volta.nova === true || b.paradas[b.paradas.length - 1].parte.id === volta.parte;
  }

  const NUMEROS = ['', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis'];
  function fala(conta, b) {
    if (b.u.situacao === 'falhou') return 'Ih, esta unidade não carregou.';
    if (completo(b)) return conta.atual ? 'Esta você já fez!' : 'Você fez tudo o que já está no ar!';
    if (!conta.feitas) return 'Oi! Eu sou a Bia. Bora?';
    if (!b.feitas) return 'Unidade nova. Bora?';
    const faltam = b.paradas.length - b.feitas;
    return `Boa! ${faltam === 1 ? 'Falta' : 'Faltam'} ${faltam < 3 ? 'só ' : ''}${NUMEROS[faltam] || faltam}.`;
  }
  function resumo(conta) {
    const prontas = conta.blocos.filter(b => b.paradas.length);
    if (!prontas.length) return conta.blocos.some(b => b.u.situacao === 'falhou') ? 'Não carregou' : 'Em breve';
    if (!conta.atual) return conta.feitas === conta.total ? `Tudo feito: ${conta.feitas} de ${conta.total} partes` : `${conta.feitas} de ${conta.total} partes`;
    if (!conta.feitas && prontas.length > 1) return `${prontas.length} unidades prontas`;
    const b = blocoEmVista(conta, null);
    return `${b.feitas} de ${b.paradas.length} partes da unidade ${b.numero}`;
  }

  raiz.LabTrilhaRegras = Object.freeze({ achar, rota, endereco, calcular, aberto, completo, blocoEmVista, acertos, placarDoFim, mostrarFim, fala, resumo });
})(typeof window !== 'undefined' ? window : globalThis);
