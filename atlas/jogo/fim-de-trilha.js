/*
 * Atlas · Jogo: fim da trilha. A tela de conclusão (#trilha=<id>) que a pessoa vê depois de terminar a última missão
 * de uma trilha: o que ela fez (calculado do progresso guardado no aparelho), as próximas trilhas fechadas e "em
 * preparo", e o botão "Quero a próxima trilha".
 * Script clássico: a regra (pura, com teste em atlas/tools/testar-jogo-fim-de-trilha.mjs) fica no global
 * AtlasJogoFimDeTrilha e em module.exports; a ligação com a página só roda no navegador, carregada depois de
 * progresso-tela.js. Lê AtlasJogo (jogo.js), AtlasJogoMissao (missao.js), AtlasJogoProgresso, AtlasJogoRelogio e
 * AtlasJogoDia.
 *
 * Como a tela abre: o botão "Ver a conclusão da trilha" do fim da última missão (missao.js), o cartão de Hoje e a
 * lista de Trilhas com a trilha concluída, ou o endereço direto (recarga, voltar, avançar do navegador).
 * Quem abre #trilha=<id> sem ter concluído todas as missões vê quantas faltam e um botão para a próxima missão, sem
 * as próximas trilhas e sem o botão de interesse. Trilha que não existe: aviso, com um botão que volta para Hoje.
 *
 * O botão "Quero a próxima trilha" diz a verdade: as próximas trilhas ainda não existem e não estão à venda. O toque
 * fica guardado SÓ no aparelho (seção 'interesse' de atlas.jogo) e nada é enviado: o jogo não tem serviço de
 * estatísticas nem pedido de rede para isso. Nenhuma tela de pagamento, preço, cadastro, e-mail ou lista de espera.
 *
 * Estado no aparelho: seção 'interesse' = objeto { '<id da trilha>': 'AAAA-MM-DD' }: a trilha concluída para a qual
 * a pessoa marcou "Quero a próxima trilha" e o dia da marca (relógio do jogo, relogio.js). Ausente = não marcou.
 * Qualquer outra forma (não objeto, id fora do padrão, data que não existe, mais de LIMITE trilhas) é inválida: a
 * seção inteira é ignorada (vale o padrão, {}) e liga o aviso de dado com defeito, como nas outras seções. "Apagar
 * meu progresso" remove a chave inteira, e a marca some junto.
 *
 * Regras (puras)
 *   validar(v)                      valor limpo ou undefined
 *   marcar(v, id, data)             valor novo (o mesmo objeto se já estava marcado). id ou data inválidos lançam TypeError.
 *   desmarcar(v, id)                valor novo (o mesmo objeto se não estava marcado)
 *   quer(v, id)                     true se está marcado
 *   resumoDaTrilha(trilha, missoes) { itens: [{ n, id, titulo, pronta, data }], total, feitas, faltam, completa,
 *                                     proxima: { n, missao } | null }
 *                                   missoes: seção 'missoes' do estado ([{ id, data }]). data: dia da conclusão ou null.
 *   PROXIMAS                        as próximas trilhas fechadas, na ordem mostrada
 */
(function () {
  'use strict';

  const SECAO = 'interesse';
  const PADRAO = Object.freeze({});
  const LIMITE = 20;   // trilhas com marca guardada
  // As próximas trilhas ainda não existem: só o nome, na ordem do plano (docs/jogo-etapa-1.md). Nada de roteiro nem de dado.
  const PROXIMAS = Object.freeze([
    Object.freeze({ id: 'guerra-fria', titulo: 'Guerra Fria' }),
    Object.freeze({ id: 'china', titulo: 'China' }),
    Object.freeze({ id: 'brasil-no-mundo', titulo: 'Brasil no mundo' }),
  ]);

  const objeto = o => !!o && typeof o === 'object' && !Array.isArray(o);
  const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  const idValido = s => typeof s === 'string' && s.length <= 60 && ID.test(s);
  const DATA = /^(\d{4})-(\d{2})-(\d{2})$/;
  function dataValida(d) {
    const m = typeof d === 'string' ? DATA.exec(d) : null;
    if (!m) return false;
    return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).toISOString().slice(0, 10) === d;
  }

  function validar(v) {
    if (!objeto(v)) return undefined;
    const chaves = Object.keys(v);
    if (chaves.length > LIMITE) return undefined;
    const limpo = {};
    for (const id of chaves) {
      if (!idValido(id) || !dataValida(v[id])) return undefined;
      limpo[id] = v[id];
    }
    return limpo;
  }
  const quer = (v, id) => objeto(v) && Object.prototype.hasOwnProperty.call(v, id);
  function marcar(v, id, data) {
    if (!idValido(id) || !dataValida(data)) throw new TypeError('Trilha ou data inválida.');
    const atual = objeto(v) ? v : {};
    if (quer(atual, id)) return atual;
    const novo = { ...atual, [id]: data };
    // acima do limite sai a marca de data mais antiga, nunca a nova (a ordem das chaves não serve: id só de
    // algarismos vai para a frente)
    const outras = Object.keys(novo).filter(k => k !== id);
    if (outras.length >= LIMITE) delete novo[outras.sort((a, b) => (novo[a] < novo[b] ? -1 : novo[a] > novo[b] ? 1 : 0))[0]];
    return novo;
  }
  function desmarcar(v, id) {
    if (!quer(v, id)) return v;
    const novo = { ...v };
    delete novo[id];
    return novo;
  }

  function resumoDaTrilha(trilha, missoes) {
    const lista = objeto(trilha) && Array.isArray(trilha.missoes) ? trilha.missoes.filter(objeto) : [];
    const guardadas = new Map((Array.isArray(missoes) ? missoes : []).filter(m => objeto(m) && typeof m.id === 'string').map(m => [m.id, m.data]));
    const itens = lista.map((m, k) => ({
      n: k + 1, id: m.id, titulo: m.titulo, pronta: m.pronta === true,
      data: guardadas.has(m.id) && dataValida(guardadas.get(m.id)) ? guardadas.get(m.id) : null,
      feita: guardadas.has(m.id),
    }));
    const feitas = itens.filter(i => i.feita).length;
    const falta = itens.find(i => !i.feita);
    return {
      itens: itens.map(({ feita, ...i }) => i),
      total: itens.length, feitas, faltam: itens.length - feitas,
      completa: itens.length > 0 && itens.every(i => i.feita && i.pronta),
      proxima: falta ? { n: falta.n, missao: lista[falta.n - 1] } : null,
    };
  }

  const regras = Object.freeze({ SECAO, PADRAO, LIMITE, PROXIMAS, validar, marcar, desmarcar, quer, resumoDaTrilha });
  if (typeof module !== 'undefined' && module.exports) module.exports = regras;
  if (typeof globalThis !== 'undefined') globalThis.AtlasJogoFimDeTrilha = regras;

  /* ------------------------------------------------------------ página */
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const $ = (s, r = document) => r.querySelector(s);
  const Jogo = window.AtlasJogo, Missao = window.AtlasJogoMissao, P = window.AtlasJogoProgresso;
  const Relogio = window.AtlasJogoRelogio, Dia = window.AtlasJogoDia;
  if (!Jogo || !Missao || !P || !Relogio || !Dia) { console.error('Fim da trilha: faltam jogo.js, missao.js, progresso.js, relogio.js ou dia.js.'); return; }
  const { estado, telas } = Jogo;

  // Texto entra na página só por textContent, como em missao.js.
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
  // Rumo, o guia: decorativo, com largura e altura declaradas, carregado só quando aparece e escondido se não carregar.
  function guia(pose, tamanho) {
    const img = el('img', { class: 'guia', src: `img/guia-${pose}.png`, alt: '', 'aria-hidden': 'true',
      width: tamanho, height: tamanho, loading: 'lazy', decoding: 'async' });
    img.addEventListener('error', () => { img.hidden = true; });
    return img;
  }
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

  let registrada = false;
  try { estado.registrar(SECAO, validar, PADRAO); registrada = true; } catch (e) { console.error(e); }

  function ler(secao) {
    try { return estado.ler(secao); } catch (e) { console.error(e); return secao === 'sequencia' ? null : secao === 'carimbos' ? { lista: [], parciais: {} } : []; }
  }
  const lerInteresse = () => { if (!registrada) return {}; try { return estado.ler(SECAO); } catch (e) { console.error(e); return {}; } };
  const hoje = () => { try { return Relogio.hoje(); } catch (e) { console.error(e); return null; } };

  /* ------------------------------------------------------------ "Quero a próxima trilha" */
  function blocoDeInteresse(trilhaId) {
    const status = el('p', { role: 'status', class: 'interesse-status' });
    const acao = el('div', { class: 'acoes' });
    const bloco = el('div', { id: 'trilha-interesse', class: 'trilha-interesse' },
      el('h3', { text: 'Quer que as próximas venham?' }),
      el('p', { text: 'As próximas trilhas ainda não existem e não estão à venda. Se você quer que elas venham, toque no botão: é só um sinal, anotado neste aparelho.' }),
      status, acao);

    // guardou: false quando o navegador não deixou guardar; falhou: nem na memória da página deu para anotar
    function mostrar({ guardou = true, falhou = false, foco = false } = {}) {
      const marcado = quer(lerInteresse(), trilhaId);
      const data = marcado ? lerInteresse()[trilhaId] : null;
      let texto = '';
      if (falhou) texto = 'Não deu para anotar o sinal. Nada foi enviado.';
      else if (marcado) {
        texto = `Anotado neste aparelho${data ? ` em ${Dia.dataBR(data)}` : ''}. Nada foi enviado: ainda não temos como receber esse sinal.`
          + (guardou ? '' : ' O navegador não deixou guardar: a marca vale só até fechar a página.');
      }
      const novo = marcado
        ? el('button', { type: 'button', id: 'trilha-interesse-botao', text: 'Desmarcar', 'aria-label': 'Desmarcar: não quero mais a próxima trilha', onclick: () => alternar(false) })
        : el('button', { type: 'button', id: 'trilha-interesse-botao', class: 'primario', text: 'Quero a próxima trilha', onclick: () => alternar(true) });
      acao.replaceChildren(novo);
      // o texto vem com ícone (✓) e palavras: a cor nunca diz sozinha. O elemento é o mesmo de antes, então o leitor fala a mudança uma vez.
      status.replaceChildren(...(texto ? [marcado && !falhou ? el('span', { 'aria-hidden': 'true', text: '✓ ' }) : null, texto].filter(Boolean) : []));
      if (foco) novo.focus({ preventScroll: false });
    }
    function alternar(querAgora) {
      try { estado.recarregar(); } catch (e) { console.error(e); }
      const atual = lerInteresse();
      let guardou = true, falhou = false;
      try {
        const data = hoje();
        const novo = querAgora ? marcar(atual, trilhaId, data) : desmarcar(atual, trilhaId);
        if (!registrada) falhou = querAgora;
        else if (novo !== atual) guardou = estado.gravar(SECAO, novo) !== false;
      } catch (e) { console.error(e); falhou = querAgora; }
      if (querAgora && !quer(lerInteresse(), trilhaId)) falhou = true;   // recusada de vez (por exemplo, acima do limite de guarda)
      mostrar({ guardou, falhou, foco: true });
    }
    mostrar();
    return bloco;
  }

  /* ------------------------------------------------------------ a tela */
  let vez = 0;   // muda a cada abertura ou saída: carga que chega atrasada é descartada

  function oQueVoceFez(resumo) {
    const c = ler('carimbos'), s = P.lerSequencia(ler('sequencia'), hoje() || '2000-01-01');
    const carimbos = c && Array.isArray(c.lista) ? c.lista.length : 0;
    const dias = s.dias === 0 ? '0 dias' : s.dias === 1 ? '1 dia' : `${s.dias} dias seguidos`;
    return el('div', { class: 'fim-grupo' },
      el('h3', { text: 'O que você fez' }),
      el('p', { class: 'miudo', text: 'Missões concluídas e a data de cada uma:' }),
      el('ul', { class: 'respostas' }, resumo.itens.map(i => el('li', null,
        el('span', { class: 'amostra certo', 'aria-hidden': 'true', text: '✓' }),
        el('span', { text: `${i.n}. ${i.titulo}${i.data ? ` · ${Dia.dataBR(i.data)}` : ''}` })))),
      el('p', { text: carimbos ? `Seu passaporte tem ${plural(carimbos, 'carimbo', 'carimbos')}.` : 'Seu passaporte ainda não tem carimbos.' }),
      el('p', { text: `Sequência atual: ${dias}.` }));
  }
  function proximasTrilhas() {
    return el('div', { class: 'fim-grupo' },
      el('h3', { text: 'Próximas trilhas' }),
      el('ul', { class: 'trilha-missoes proximas' }, PROXIMAS.map(t => el('li', { class: 'fechada' },
        el('span', { class: 'nome', text: t.titulo }),
        el('span', { class: 'preparo' }, el('span', { 'aria-hidden': 'true', text: '🔒 ' }), 'fechada, em preparo')))));
  }

  function telaDaTrilha(trilha, resumo) {
    if (resumo.completa) {
      return el('div', { class: 'fim-trilha' },
        el('div', { class: 'fim-titulo' }, guia('comemora', 64),
          el('p', { class: 'explicacao', text: `Você terminou as ${plural(resumo.total, 'missão', 'missões')} da trilha ${trilha.titulo}.` })),
        oQueVoceFez(resumo),
        proximasTrilhas(),
        blocoDeInteresse(trilha.id),
        // o único botão principal da tela é "Quero a próxima trilha"; os da barra fixa são secundários
        el('div', { class: 'acoes fixas' },
          el('button', { type: 'button', text: 'Voltar para Hoje', onclick: () => telas.ir('hoje') }),
          // rótulo curto para os dois botões caberem numa linha na coluna do computador; o nome completo vai no aria-label
          el('button', { type: 'button', text: 'Passaporte', 'aria-label': 'Ver o passaporte', onclick: () => telas.ir('passaporte') })));
    }
    // trilha ainda não concluída (endereço direto): quanto falta e a próxima missão, sem a parte do interesse
    const p = resumo.proxima;
    const jogavel = p && p.missao.pronta === true;
    return el('div', { class: 'fim-trilha' },
      // faltam 0 com a trilha incompleta: uma missão já feita voltou a ficar em preparo no índice
      el('p', { class: 'explicacao', text: resumo.faltam === 0
        ? 'Esta trilha ainda não terminou: uma das missões está em preparo.'
        : `Esta trilha ainda não terminou: ${resumo.faltam === 1 ? 'falta 1 missão' : `faltam ${resumo.faltam} missões`} de ${resumo.total}.` }),
      el('ul', { class: 'respostas' }, resumo.itens.map(i => el('li', null,
        el('span', { class: 'amostra', 'aria-hidden': 'true', text: i.data ? '✓' : '·' }),
        el('span', { text: `${i.n}. ${i.titulo}: ${i.data ? `concluída em ${Dia.dataBR(i.data)}` : 'falta fazer'}.` })))),
      p && !jogavel && el('p', { text: `A Missão ${p.n} · ${p.missao.titulo} ainda está em preparo.` }),
      el('div', { class: 'acoes fixas' },
        jogavel && el('button', { type: 'button', class: 'primario', text: `Jogar a missão ${p.n}`,
          'aria-label': `Jogar a missão ${p.n}: ${p.missao.titulo}`, onclick: () => Missao.abrir(p.missao.id) }),
        el('button', { type: 'button', class: jogavel ? null : 'primario', text: 'Voltar para Hoje', onclick: () => telas.ir('hoje') })));
  }

  async function abrir(r, { focar }) {
    const minha = ++vez;
    const corpo = $('#trilha-corpo'), titulo = $('#t-trilha');
    const emFoco = corpo.contains(document.activeElement);
    if (focar) {
      titulo.textContent = 'Fim da trilha';
      corpo.replaceChildren(el('p', { role: 'status', text: 'Carregando…' }));
      titulo.focus({ preventScroll: true });
    }
    let indice;
    try { indice = await Missao.indice(); } catch (e) { console.error('Fim da trilha:', e && e.message || e); }
    if (minha !== vez || telas.rota().tela !== 'trilha') return;
    const trilha = indice && Array.isArray(indice.trilhas) ? indice.trilhas.find(t => t && t.id === r.trilha) : null;
    let no, tituloTela;
    if (!indice) {
      tituloTela = 'Fim da trilha';
      no = el('div', { class: 'fim-trilha' }, el('p', { text: 'Não deu para carregar as trilhas. Confira a conexão e recarregue a página.' }),
        el('div', { class: 'acoes' }, el('button', { type: 'button', class: 'primario', text: 'Voltar para Hoje', onclick: () => telas.ir('hoje') })));
    } else if (!trilha) {
      tituloTela = 'Trilha não encontrada';
      no = el('div', { class: 'fim-trilha' }, el('p', { text: 'Essa trilha não existe.' }),
        el('div', { class: 'acoes' }, el('button', { type: 'button', class: 'primario', text: 'Voltar para Hoje', onclick: () => telas.ir('hoje') })));
    } else {
      const resumo = resumoDaTrilha(trilha, ler('missoes'));
      tituloTela = resumo.completa ? `Trilha concluída: ${trilha.titulo}` : `Trilha: ${trilha.titulo}`;
      no = telaDaTrilha(trilha, resumo);
    }
    titulo.textContent = tituloTela;
    document.title = `${tituloTela} · Atlas · Jogo`;
    corpo.replaceChildren(no);
    $('#painel').scrollTop = 0;
    $('#doca').scrollTop = 0;
    if (focar || emFoco) titulo.focus({ preventScroll: true });
    if (focar) telas.anunciar(tituloTela);
  }

  telas.aoMudar(r => {
    if (r.tela === 'trilha') abrir(r, { focar: true });
    else { vez++; $('#trilha-corpo').replaceChildren(); $('#t-trilha').textContent = 'Fim da trilha'; }
  });
  // Outra aba gravou ou apagou o progresso (ou "apagar meu progresso" nesta aba): a tela se refaz com o que sobrou.
  if (estado.aoRecarregar) estado.aoRecarregar(() => { const r = telas.rota(); if (r.tela === 'trilha') abrir(r, { focar: false }); });
  const inicial = telas.rota();
  if (inicial.tela === 'trilha') abrir(inicial, { focar: false });

  if (window.__jogo) window.__jogo.fimDeTrilha = { regras, ler: lerInteresse };
})();
