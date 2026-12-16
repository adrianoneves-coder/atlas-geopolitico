/*
 * Atlas · Jogo: o progresso na tela. Sequência de dias e cartão de revisão em Hoje, a aba Passaporte (carimbos por
 * região, o que falta para o próximo carimbo, "fica só neste aparelho" e "apagar meu progresso") e as linhas de
 * progresso no fim de cada missão. As regras ficam em progresso.js (puro, com teste); aqui só a ligação com a página.
 * Carrega por último: lê AtlasJogo (jogo.js), AtlasJogoMissao (missao.js), AtlasJogoPaisDoDia (pais-do-dia.js),
 * AtlasJogoProgresso (progresso.js), AtlasJogoRelogio (relogio.js) e AtlasJogoDia (dia.js: data e nomes de região).
 *
 * Estado no aparelho (chave atlas.jogo, formato no cabeçalho de progresso.js): seções 'sequencia', 'carimbos',
 * 'revisao' e 'missoes'. Tudo é lido do estado na hora de desenhar (nada fica guardado em variável), então outra
 * aba que grava ou apaga (estado.aoRecarregar) só pede um redesenho.
 *
 * O que conta, e quando:
 *   - país do dia terminado (acertando ou não): um dia na sequência (a data do jogo); acerto: carimbo do país.
 *   - fim de missão: um dia na sequência (hoje no relógio do jogo) e a missão marcada como concluída.
 *   - cada resposta a desafio (AtlasJogoMissao.aoResponder): fila de revisão e acertos para o carimbo.
 *   - revisão do dia: só a fila (não conta para a sequência nem para o carimbo).
 * O relógio é o do jogo (relogio.js), o mesmo do país do dia, inclusive o simulado.
 *
 * Depuração no console: __jogo.progresso.ler() mostra as quatro seções.
 */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const Jogo = window.AtlasJogo, P = window.AtlasJogoProgresso, Relogio = window.AtlasJogoRelogio, Dia = window.AtlasJogoDia;
  const Missao = window.AtlasJogoMissao, PaisDoDia = window.AtlasJogoPaisDoDia;
  if (!Jogo || !P || !Relogio || !Dia) { console.error('Progresso: faltam jogo.js, progresso.js, relogio.js ou dia.js.'); return; }
  const { estado, telas } = Jogo;

  /* ------------------------------------------------------------ utilitários (como em missao.js) */
  function el(tag, attrs, ...filhos) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'onclick') e.addEventListener('click', v);
      else e.setAttribute(k, v === true ? '' : String(v));
    }
    for (const f of filhos.flat()) if (f != null && f !== false && f !== '') e.append(f);
    return e;
  }
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  const lista = nomes => nomes.length <= 1 ? nomes.join('') : `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`;
  const nomeDe = a2 => { const p = Jogo.paises.porA2(a2); return p ? p.nome : a2; };
  // Região com os mesmos nomes do país do dia (dia.js); país sem região conhecida vai para "Outras regiões".
  const regiaoDe = a2 => {
    const p = Jogo.paises.porA2(a2);
    return p && Object.prototype.hasOwnProperty.call(Dia.REGIAO, p.regiao) ? Dia.REGIAO[p.regiao] : null;
  };
  const hoje = () => Relogio.hoje();
  const N = P.N_CARIMBO;
  const faltaTexto = n => n === 1 ? 'falta 1 acerto de primeira' : `faltam ${n} acertos de primeira`;

  /* ------------------------------------------------------------ estado */
  const validar = P.validadores({ paisExiste: a2 => !!Jogo.paises.porA2(a2) });
  const registradas = new Set();
  for (const s of ['sequencia', 'carimbos', 'revisao', 'missoes']) {
    try { estado.registrar(s, validar[s], P.PADROES[s]); registradas.add(s); } catch (e) { console.error(e); }
  }
  const copia = v => JSON.parse(JSON.stringify(v));
  function ler(s) {
    if (registradas.has(s)) { try { return estado.ler(s); } catch (e) { console.error(e); } }
    return copia(P.PADROES[s]);
  }
  // Gravação negada: o estado avisa (#aviso-estado) e o valor vale na memória até fechar a página.
  function gravar(s, valor) {
    if (!registradas.has(s)) return;
    try { estado.gravar(s, valor); } catch (e) { console.error(e); }
  }
  // Só grava quando a regra devolveu um valor novo (mesmo objeto: nada mudou).
  // Antes de ler para gravar, reler a chave: outra aba pode ter gravado sem o aviso do navegador ter chegado ainda.
  function emDia() { try { estado.recarregar(); } catch (e) { console.error(e); } }
  function atualizar(s, fn) {
    emDia();
    const antes = ler(s);
    const depois = fn(antes);
    if (depois !== antes) gravar(s, depois);
    return depois;
  }

  /* ------------------------------------------------------------ fila de revisão */
  let conhecidos = null;   // { missao: [desafios] | null } das missões prontas, quando os roteiros carregarem
  function filaLimpa() { return conhecidos ? atualizar('revisao', f => P.limparFila(f, conhecidos)) : ler('revisao'); }
  const paraRevisar = () => P.filaParaHoje(filaLimpa(), hoje()).map(({ missao, desafio }) => ({ missao, desafio }));

  /* ------------------------------------------------------------ Hoje */
  function desenharSequencia() {
    const s = P.lerSequencia(ler('sequencia'), hoje());
    const dias = s.dias === 1 ? '1 dia' : `${s.dias} dias seguidos`;
    let texto;
    if (s.hojeConta) texto = `Sequência: ${dias}. Hoje já conta.`;
    else if (s.emRisco) texto = `Sequência: ${dias}. Hoje ainda não conta: jogue o país do dia ou uma missão até a meia-noite (horário de Brasília) para não zerar.`;
    else if (s.perdida) texto = `Sequência: 0 dias. A anterior parou em ${plural(s.perdida, 'dia', 'dias')}. Jogue o país do dia ou uma missão para começar outra.`;
    else texto = 'Sequência: 0 dias. Jogue o país do dia ou uma missão para começar.';
    const p = $('#hoje-sequencia');
    p.textContent = texto;
    p.className = s.emRisco ? 'dia-nota' : '';   // a borda de aviso só acompanha: o texto diz o risco
    p.hidden = false;
  }
  function desenharRevisao() {
    const n = paraRevisar().length;
    $('#hoje-revisao').hidden = !n;
    if (!n) return;
    $('#hoje-revisao-resumo').textContent = `${n === 1 ? '1 desafio que você errou espera' : `${n} desafios que você errou esperam`} revisão. Acertou, sai da lista.`;
    $('#hoje-revisao-abrir').setAttribute('aria-label', `Revisar ${plural(n, 'desafio', 'desafios')}`);
  }

  /* ------------------------------------------------------------ Passaporte */
  const REGRA = `Como ganhar um carimbo: acerte o país do dia, ou acerte de primeira ${N} desafios diferentes sobre o mesmo país nas missões (tocar no país certo, ou escolher o certo entre dois). Desafio de tocar num ponto do mapa não conta.`;
  function desenharPassaporte() {
    const c = ler('carimbos');
    const s = P.lerSequencia(ler('sequencia'), hoje());
    const grupos = P.porRegiao(c.lista, regiaoDe, nomeDe);
    const quase = Object.keys(c.parciais).map(a2 => ({ a2, nome: nomeDe(a2), falta: P.faltam(c, a2) }))
      .filter(x => x.falta > 0).sort((a, b) => a.falta - b.falta || a.nome.localeCompare(b.nome, 'pt-BR'));
    const total = c.lista.length;
    $('#passaporte-corpo').replaceChildren(...[
      el('p', { text: `Sequência: ${s.dias === 1 ? '1 dia' : `${s.dias} dias seguidos`}${s.hojeConta ? ', contando hoje' : ''}.` }),
      total
        ? el('p', { class: 'explicacao', text: `${plural(total, 'carimbo', 'carimbos')} em ${plural(grupos.length, 'região', 'regiões')} do mundo.` })
        : el('p', { class: 'explicacao', text: 'Seu passaporte ainda está vazio.' }),
      el('p', { class: 'miudo', text: REGRA }),
      !total && PaisDoDia && el('button', { type: 'button', class: 'primario', text: 'Jogar o país do dia', onclick: () => PaisDoDia.abrir() }),
      quase.length > 0 && el('h3', { text: 'Quase lá' }),
      quase.length > 0 && el('ul', { class: 'respostas' }, quase.map(x => el('li', { text: `${x.nome}: ${faltaTexto(x.falta)} para o carimbo.` }))),
      ...grupos.flatMap(g => [
        el('h3', { text: `${g.regiao} (${g.itens.length})` }),
        el('ul', { class: 'respostas' }, g.itens.map(x => el('li', null,
          el('span', { class: 'amostra certo', 'aria-hidden': 'true', text: '✓' }),
          el('span', { text: `${nomeDe(x.pais)}: ${x.como === 'dia' ? 'acertou o país do dia' : `${N} desafios acertados de primeira`}, em ${Dia.dataBR(x.data)}.` })))),
      ]),
    ].filter(Boolean));
  }

  /* ------------------------------------------------------------ apagar meu progresso (dois passos) */
  const abrirApagar = $('#apagar-abrir'), caixaApagar = $('#apagar-confirmar'), statusApagar = $('#apagar-status');
  function dizer(texto) {
    statusApagar.textContent = '';
    if (texto) requestAnimationFrame(() => { statusApagar.textContent = texto; });
  }
  function fecharConfirmacao() {
    caixaApagar.hidden = true;
    abrirApagar.hidden = false;
    abrirApagar.setAttribute('aria-expanded', 'false');
  }
  abrirApagar.addEventListener('click', () => {
    dizer('');
    caixaApagar.hidden = false;
    abrirApagar.setAttribute('aria-expanded', 'true');
    abrirApagar.hidden = true;   // o primeiro passo some: o que vale agora é a pergunta
    $('#apagar-pergunta').focus({ preventScroll: false });
  });
  $('#apagar-nao').addEventListener('click', () => {
    fecharConfirmacao();
    abrirApagar.focus();
    dizer('Nada foi apagado.');
  });
  $('#apagar-sim').addEventListener('click', () => {
    fecharConfirmacao();
    corrida = null;
    const ok = estado.apagarTudo();   // só a chave atlas.jogo; avisa aoRecarregar, que redesenha todas as telas
    $('#t-passaporte').focus({ preventScroll: true });
    $('#painel').scrollTop = 0;
    dizer(ok ? 'Pronto: o progresso deste aparelho foi apagado. O jogo recomeça como para quem nunca jogou.'
      : 'O progresso desta página foi zerado, mas o navegador não deixou mexer no que estava guardado: ao recarregar a página, ele pode voltar.');
  });

  /* ------------------------------------------------------------ desenhar */
  let desenhadoEm = null;   // data do último desenho, para notar a virada do dia
  function desenharTudo() {
    desenhadoEm = hoje();
    desenharSequencia();
    desenharRevisao();
    desenharPassaporte();
  }
  const checarDia = () => { if (hoje() !== desenhadoEm) desenharTudo(); };

  /* ------------------------------------------------------------ o que conta */
  // Partida em andamento: carimbos novos e países com acerto, para o fim da missão dizer o que mudou.
  let corrida = null;
  const daCorrida = () => corrida || (corrida = { novos: [], tocados: new Set() });

  if (PaisDoDia) PaisDoDia.aoTerminar(fim => {
    if (!P.dataValida(fim.data)) return;
    atualizar('sequencia', s => P.registrarAtividade(s, fim.data));
    if (fim.acertou && Jogo.paises.porA2(fim.pais)) atualizar('carimbos', c => P.carimbar(c, fim.pais, fim.data, 'dia').carimbos);
    desenharTudo();
  });

  if (Missao) {
    Missao.aoResponder(ev => {
      emDia();
      const antes = { carimbos: ler('carimbos'), revisao: ler('revisao') };
      const r = P.aplicarResposta(antes, ev, hoje());
      if (r.carimbos !== antes.carimbos) gravar('carimbos', r.carimbos);
      if (r.revisao !== antes.revisao) gravar('revisao', r.revisao);
      if (ev.modo === 'missao' && ev.certo && ev.pais) {
        const c = daCorrida();
        if (r.novoCarimbo) c.novos.push(r.novoCarimbo); else c.tocados.add(ev.pais);
      }
    });

    Missao.aoTerminar(fim => {
      const data = hoje();
      atualizar('sequencia', s => P.registrarAtividade(s, data));
      atualizar('missoes', m => P.concluirMissao(m, fim.missao, data));
      const c = daCorrida();
      corrida = null;
      const carimbos = ler('carimbos');
      const linhas = [];
      if (c.novos.length) linhas.push(`Carimbo novo no passaporte: ${lista(c.novos.map(nomeDe))}.`);
      for (const a2 of c.tocados) {
        const f = P.faltam(carimbos, a2);
        if (f > 0) linhas.push(`${nomeDe(a2)}: ${faltaTexto(f)} para o carimbo.`);
      }
      if (fim.erros.length) linhas.push(`${fim.erros.length === 1 ? 'O desafio que você errou volta' : `Os ${fim.erros.length} desafios que você errou voltam`} amanhã, na revisão.`);
      const vaga = $('#missao-corpo .fim-progresso');
      if (vaga && linhas.length) {
        vaga.replaceChildren(...linhas.map(t => el('p', { class: 'miudo', text: t })));
        vaga.hidden = false;
      }
      Missao.redesenharEntradas();
      desenharTudo();
    });

    Missao.usarConcluidas(() => new Set(ler('missoes').map(m => m.id)));
    Missao.definirRevisao(paraRevisar);
    $('#hoje-revisao-abrir').addEventListener('click', () => {
      const itens = paraRevisar();
      if (itens.length) Missao.revisar(itens); else desenharTudo();
    });
    // os roteiros das missões prontas: o que sumiu deles sai da fila (sem conexão agora, a fila fica como está)
    Missao.desafiosProntos().then(c => { conhecidos = c; desenharTudo(); }, e => console.warn('Progresso: roteiros não carregaram para conferir a revisão.', e));
  }

  // Outra aba gravou ou apagou, ou "apagar meu progresso" nesta aba: tudo relido do estado.
  if (estado.aoRecarregar) estado.aoRecarregar(info => {
    if (info.apagado) corrida = null;
    if (Missao) Missao.redesenharEntradas();
    desenharTudo();
  });

  telas.aoMudar(r => {
    if (r.tela !== 'passaporte') { fecharConfirmacao(); statusApagar.textContent = ''; }
    corrida = null;   // toda troca de tela começa ou deixa uma partida (o "jogar de novo" já zera no fim)
    if (r.tela === 'hoje' || r.tela === 'passaporte') desenharTudo();
  });
  Relogio.aoMudar(desenharTudo);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checarDia(); });
  setInterval(checarDia, 60000);
  desenharTudo();

  if (window.__jogo) window.__jogo.progresso = {
    ler: () => ({ sequencia: ler('sequencia'), carimbos: ler('carimbos'), revisao: ler('revisao'), missoes: ler('missoes') }),
    paraRevisar,
    regras: P,
  };
})();
