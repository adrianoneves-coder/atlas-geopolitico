/*
 * Laboratório · Trilha: a tela inicial do jogo.
 *
 * Lê trilha.json (a ordem das unidades), o arquivo de cada unidade pronta (../unidade/unidades/<id>.json) e o progresso
 * do aparelho (progresso.js), e mostra o caminho de cima para baixo. As paradas de cada unidade vêm de
 * LabNucleo.partesDaTrilha, a mesma regra que o tocador usa para saber qual é a próxima. Cada parada abre o tocador com
 * &de=trilha no endereço, que faz o tocador voltar para cá. Formato e regras em LEIAME.md.
 *
 * O modo de revisão (../unidade/revisao.js) põe o botão "Anotar" no topo e o bloco dele no fim da página.
 *
 * O traço do caminho e os botões redondos são canvas: o Samsung Internet com tema escuro repinta SVG.
 */
(function () {
  'use strict';

  const N = window.LabNucleo, P = window.LabProgresso, R = window.LabRevisao;
  const $ = id => document.getElementById(id);
  // a versão vem do endereço deste script: os JSON levam a mesma, para o celular não segurar conteúdo velho
  const V = new URL(document.currentScript.src).searchParams.get('v') || '';
  const comVersao = u => (V ? `${u}?v=${encodeURIComponent(V)}` : u);
  const RUMO = pose => `../../jogo/img/guia-${pose}-128.png`;
  const DESVIO = [0, 34, 52, 34];   // quanto cada parada se afasta da esquerda (px): o caminho serpenteia

  const el = (tag, classe, texto) => {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  };
  const botao = (classe, texto) => { const b = el('button', classe, texto); b.type = 'button'; return b; };
  const estilo = getComputedStyle(document.documentElement);
  const cor = nome => estilo.getPropertyValue(nome).trim();

  let trilha = null;
  let unidades = [];        // { id, titulo, situacao: 'pronta' | 'em-breve' | 'falhou', pergunta, partes }

  /* ============================================================ carga */
  async function pedir(u) {
    const r = await fetch(comVersao(u));
    if (!r.ok) throw Object.assign(new Error(`${u} (${r.status})`), { status: r.status });
    return r.json();
  }
  async function carregarUnidade(item) {
    const base = { id: item.id, titulo: item.titulo, situacao: 'em-breve', pergunta: '', partes: [] };
    if (item.pronta !== true) return base;
    try {
      const u = await pedir(`../unidade/unidades/${item.id}.json`);
      const partes = N.partesDaTrilha(u);
      if (!partes.length) return base;
      return { ...base, situacao: 'pronta', pergunta: u.unidade && typeof u.unidade.pergunta === 'string' ? u.unidade.pergunta : '', partes };
    } catch (e) {
      // arquivo que não existe é "em breve"; qualquer outra falha (sem rede, por exemplo) se diz na tela
      return e.status === 404 ? base : { ...base, situacao: 'falhou' };
    }
  }
  async function iniciar() {
    try {
      trilha = await pedir('trilha.json');
      const itens = trilha.unidades.filter(u => u && /^[a-z0-9-]+$/.test(u.id));
      unidades = await Promise.all(itens.map(carregarUnidade));
    } catch {
      $('conteudo').replaceChildren(el('h1', 'titulo-erro', 'Não deu para abrir a trilha'), el('p', null, 'Confira a internet e tente de novo.'), tentarDeNovo());
      $('painel').removeAttribute('aria-busy');
      return;
    }
    prepararRecomecar();
    desenhar();
    if (R) R.contexto({ lugar: 'trilha' });
    irParaAtual();
    // de volta pelo "voltar" do navegador, a página pode vir guardada como estava: o progresso é lido de novo
    addEventListener('pageshow', ev => { if (ev.persisted) { desenhar(); irParaAtual(); } });
    // e progresso que mudou noutra aba
    addEventListener('storage', ev => { if (ev.key === null || ev.key === P.CHAVE) desenhar(); });
  }
  function tentarDeNovo() {
    const b = botao('secundario tentar', 'Tentar de novo');
    b.addEventListener('click', () => location.reload());
    return b;
  }

  /* ============================================================ estado das paradas */
  // a cena conta por qualquer abertura: quem jogou a B pelo endereço direto já fez a cena que a trilha mostra
  function resultadoDe(progresso, p) {
    const ids = p.tipo === 'cena' ? [p.id, ...Object.keys(progresso).filter(id => /^cena(-|$)/.test(id))] : [p.id];
    const id = ids.find(x => Object.prototype.hasOwnProperty.call(progresso, x));
    return id ? progresso[id] : null;
  }
  // Fila única com todas as partes: a primeira começa liberada e cada feita libera a seguinte, também de uma unidade
  // para outra. "atual" é a primeira liberada por fazer (a do botão "Continuar"). Sem armazenamento, tudo liberado.
  function calcular() {
    let anteriorFeita = true, atual = null, feitas = 0, total = 0;
    const blocos = unidades.map(u => {
      const progresso = P.ler(u.id);
      const paradas = u.partes.map(p => {
        const r = resultadoDe(progresso, p);
        const parada = { unidade: u, parte: p, resultado: r, estado: r ? 'feita' : anteriorFeita || !P.disponivel ? 'liberada' : 'fechada', atual: false };
        if (parada.estado === 'liberada' && !atual) { atual = parada; parada.atual = true; }
        anteriorFeita = !!r;
        total++;
        if (r) feitas++;
        return parada;
      });
      // sem o arquivo da unidade não dá para saber se ela foi terminada: a seguinte espera
      if (u.situacao === 'falhou') anteriorFeita = false;
      return { u, paradas };
    });
    return { blocos, atual, feitas, total };
  }
  const endereco = p => `../unidade/?${new URLSearchParams({ u: p.unidade.id, parte: p.parte.id, de: 'trilha' })}`;

  /* ============================================================ tela */
  function desenhar() {
    const { blocos, atual, feitas, total } = calcular();
    const c = $('conteudo');
    // redesenhar troca os elementos: o foco do teclado volta para o mesmo controle
    const focado = $('painel').contains(document.activeElement) ? document.activeElement : null;
    const noContinuar = !!focado && focado.classList.contains('continuar');
    const alvoFocado = focado ? focado.getAttribute('href') : null;
    c.replaceChildren(cabecalho(atual, feitas, total));
    let passo = 0;
    blocos.forEach(({ u, paradas }, i) => {
      const s = el('section', `unidade ${u.situacao}`);
      s.setAttribute('aria-labelledby', `unidade-${i + 1}`);
      const cab = el('div', 'unidade-cabeca');
      const linha = el('p', 'unidade-linha');
      linha.append(el('span', null, `Unidade ${i + 1}`));
      const n = paradas.filter(p => p.estado === 'feita').length;
      if (u.situacao === 'em-breve') linha.append(el('span', 'unidade-selo', 'Em breve'));
      else if (paradas.length) linha.append(el('span', n === paradas.length ? 'unidade-conta completa' : 'unidade-conta', `${n} de ${paradas.length} feitas`));
      const h = el('h2', 'unidade-titulo', u.titulo);
      h.id = `unidade-${i + 1}`;
      cab.append(linha, h);
      if (u.pergunta) cab.append(el('p', 'unidade-pergunta', u.pergunta));
      if (u.situacao === 'falhou') cab.append(el('p', 'unidade-pergunta', 'Não consegui carregar esta unidade. Confira a internet.'), tentarDeNovo());
      s.append(cab);
      if (paradas.length) {
        const caminho = el('div', 'caminho');
        const traco = el('canvas', 'traco');
        traco.setAttribute('aria-hidden', 'true');
        const ol = el('ol', 'paradas');
        for (const p of paradas) ol.append(desenharParada(p, DESVIO[passo++ % DESVIO.length], feitas > 0));
        caminho.append(traco, ol);
        s.append(caminho);
      }
      c.append(s);
    });
    if (!P.disponivel) c.append(el('p', 'aviso', 'Este navegador não deixa guardar o progresso. Todas as partes estão abertas.'));
    if (feitas) {
      const b = botao('recomecar', 'Recomeçar do zero');
      b.addEventListener('click', () => $('recomecar').showModal());
      c.append(b);
    }
    if (R) c.append(R.blocoDaTrilha());

    const base = $('base');
    base.replaceChildren();
    base.hidden = !atual;
    if (atual) {
      const rodape = el('div', 'rodape');
      const a = el('a', 'primario continuar');
      a.href = endereco(atual);
      a.append(el('span', null, 'Continuar'), el('span', 'so-leitor', ': '), el('span', 'continuar-nome', atual.parte.titulo));
      rodape.append(a);
      base.append(rodape);
    }
    $('painel').style.setProperty('--base-altura', `${Math.ceil(base.getBoundingClientRect().height)}px`);
    $('painel').removeAttribute('aria-busy');
    tracarTudo();
    if (focado) {
      // o bloco do modo de revisão é sempre o mesmo elemento: quem estava nele continua lá
      const de = focado.isConnected ? focado : noContinuar ? document.querySelector('.continuar') : [...document.querySelectorAll('a.parada-alvo')].find(a => a.getAttribute('href') === alvoFocado);
      if (de) de.focus({ preventScroll: true });
    }
  }

  function cabecalho(atual, feitas, total) {
    const d = el('div', 'trilha-cabeca');
    const faltou = unidades.some(u => u.situacao === 'falhou');
    const acabou = total > 0 && feitas === total && !faltou;
    const rumo = el('div', `personagem rumo grande${acabou ? ' festa' : ''}`);
    const img = el('img');
    img.src = RUMO(acabou ? 'comemora' : 'neutro');
    img.alt = '';
    img.width = 128; img.height = 128;
    rumo.append(img);
    const txt = el('div', 'trilha-texto');
    txt.append(el('p', 'rotulo', 'Trilha'), el('h1', 'trilha-titulo', trilha.titulo));
    const fala = acabou ? 'Você terminou tudo o que já está no ar!' : faltou && !atual ? 'Uma unidade não carregou.' : feitas ? 'Boa! Vamos para a próxima?' : 'Eu sou o Rumo. Vamos começar?';
    const p = el('p', 'balao trilha-fala');
    p.append(el('span', 'so-leitor', 'Rumo: '), fala);
    txt.append(p);
    d.append(rumo, txt);
    return d;
  }

  function desenharParada(p, desvio, jaComecou) {
    const li = el('li', `parada ${p.estado}${p.atual ? ' atual' : ''}`);
    li.style.setProperty('--desvio', `${desvio}px`);
    const aberta = p.estado !== 'fechada';
    const alvo = el(aberta ? 'a' : 'div', 'parada-alvo');
    if (aberta) alvo.href = endereco(p);
    if (p.atual) alvo.setAttribute('aria-current', 'step');
    const no = el('span', 'no');
    no.setAttribute('aria-hidden', 'true');
    no.append(desenharNo(p));
    const txt = el('span', 'parada-texto');
    txt.append(el('span', 'parada-sub', p.parte.subtitulo), el('span', 'so-leitor', '. '), el('span', 'parada-titulo', p.parte.titulo));
    const r = p.resultado;
    if (r) txt.append(el('span', 'so-leitor', '. Feita. '), el('span', 'parada-placar', r.total ? `${r.acertos} de ${r.total} de primeira` : 'Feita'));
    else if (p.atual) txt.append(el('span', 'so-leitor', '. '), el('span', 'parada-agora', jaComecou ? 'A próxima' : 'Comece aqui'));
    else if (!aberta) txt.append(el('span', 'so-leitor', '. Fechada: termine a parte anterior.'));
    alvo.append(no, txt);
    li.append(alvo);
    return li;
  }

  /* ============================================================ desenho (canvas) */
  const NO = 64;   // lado do botão redondo, em px de tela
  const densidade = () => Math.min(3, Math.max(1, window.devicePixelRatio || 1));
  function preparar(cv, w, h) {
    const d = densidade();
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    const g = cv.getContext('2d');
    g.scale(d, d);
    return g;
  }
  function desenharNo(p) {
    const cv = el('canvas');
    const g = preparar(cv, NO, NO);
    const feita = p.estado === 'feita', fechada = p.estado === 'fechada';
    const r = 28, cx = NO / 2, cy = 30;
    const disco = (y, c) => { g.beginPath(); g.arc(cx, y, r, 0, 2 * Math.PI); g.fillStyle = c; g.fill(); };
    // a borda de baixo dá o relevo de botão
    disco(cy + 4, cor('--contorno'));
    disco(cy, feita ? cor('--ui-certo') : fechada ? cor('--interno') : cor('--accent'));
    const tinta = fechada ? cor('--muted') : cor('--bg');
    g.strokeStyle = tinta; g.fillStyle = tinta;
    g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath();
    if (feita) {            // marca de feito
      g.moveTo(cx - 11, cy + 1); g.lineTo(cx - 3, cy + 9); g.lineTo(cx + 12, cy - 8); g.stroke();
    } else if (fechada) {   // cadeado
      g.lineWidth = 3.5;
      g.arc(cx, cy - 4, 6, Math.PI, 0); g.stroke();
      g.fillRect(cx - 10, cy - 3, 20, 14);
    } else {                // tocar
      g.lineWidth = 4;
      g.moveTo(cx - 6, cy - 10); g.lineTo(cx + 11, cy); g.lineTo(cx - 6, cy + 10); g.closePath(); g.fill(); g.stroke();
    }
    return cv;
  }
  // o traço pontilhado entre as paradas de uma unidade: verde até onde a pessoa chegou
  function tracar(caminho) {
    const cv = caminho.querySelector('.traco');
    const q = caminho.getBoundingClientRect();
    if (!q.width || !q.height) return;
    const g = preparar(cv, q.width, q.height);
    const lis = [...caminho.querySelectorAll('.parada')];
    const pontos = lis.map(li => { const r = li.querySelector('.no').getBoundingClientRect(); return { x: r.left - q.left + NO / 2, y: r.top - q.top + 30 }; });
    g.lineWidth = 7; g.lineCap = 'round'; g.setLineDash([0.1, 14]);
    for (let i = 1; i < pontos.length; i++) {
      const a = pontos[i - 1], b = pontos[i], meio = (a.y + b.y) / 2;
      g.strokeStyle = lis[i - 1].classList.contains('feita') ? cor('--ui-certo') : cor('--contorno');
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.bezierCurveTo(a.x, meio, b.x, meio, b.x, b.y);
      g.stroke();
    }
  }
  function tracarTudo() { document.querySelectorAll('.caminho').forEach(tracar); }
  addEventListener('resize', tracarTudo);

  // com a trilha já andada, a parada da vez aparece no meio da tela; no começo, a tela abre no topo
  function irParaAtual() {
    const li = document.querySelector('.parada.atual');
    if (li && document.querySelector('.parada.feita')) li.scrollIntoView({ block: 'center' });
  }

  /* ============================================================ recomeçar */
  function prepararRecomecar() {
    const d = $('recomecar');
    $('recomecar-nao').addEventListener('click', () => d.close());
    d.addEventListener('click', ev => { if (ev.target === d) d.close(); });   // toque fora da folha
    $('recomecar-sim').addEventListener('click', () => {
      P.apagar(unidades.map(u => u.id));
      d.close();
      desenhar();
      $('painel').scrollTop = 0;
      const primeira = document.querySelector('.parada.atual a');
      if (primeira) primeira.focus({ preventScroll: true });
    });
  }

  iniciar();
})();
