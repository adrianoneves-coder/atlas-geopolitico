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
 * No pé, a Bia (../unidade/turma.js) está em pé na frente do globo, em cima do botão "Continuar"; em tela baixa ela vai para
 * o cabeçalho. O globo também é canvas, com o contorno de atlas/vendor/; sem o contorno, fica só a bola roxa.
 *
 * Visual claro: fundo lilás; a parada da vez é um círculo laranja com anel branco; a parada feita, verde com a marca;
 * a que ainda não foi feita, lilás escuro com o número dela em tinta. As cores vêm de trilha.css e de unidade.css.
 */
(function () {
  'use strict';

  const N = window.LabNucleo, P = window.LabProgresso, R = window.LabRevisao, T = window.LabTurma;
  const $ = id => document.getElementById(id);
  // a versão vem do endereço deste script: os JSON levam a mesma, para o celular não segurar conteúdo velho
  const V = new URL(document.currentScript.src).searchParams.get('v') || '';
  const comVersao = u => (V ? `${u}?v=${encodeURIComponent(V)}` : u);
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
    buscarPaises();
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
        paradas.forEach((p, k) => ol.append(desenharParada(p, DESVIO[passo++ % DESVIO.length], feitas > 0, k + 1)));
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
    base.replaceChildren(cenaDaBia(atual, feitas, total));
    base.hidden = false;
    base.classList.toggle('sem-botao', !atual);
    if (atual) {
      const rodape = el('div', 'rodape');
      const a = el('a', 'primario continuar');
      a.href = endereco(atual);
      a.append(el('span', null, 'Continuar'), el('span', 'so-leitor', ': '), el('span', 'continuar-nome', atual.parte.titulo));
      rodape.append(a);
      base.append(rodape);
    }
    $('painel').removeAttribute('aria-busy');
    tracarTudo();
    pintarGlobo();
    if (focado) {
      // o bloco do modo de revisão é sempre o mesmo elemento: quem estava nele continua lá
      const de = focado.isConnected ? focado : noContinuar ? document.querySelector('.continuar') : [...document.querySelectorAll('a.parada-alvo')].find(a => a.getAttribute('href') === alvoFocado);
      if (de) de.focus({ preventScroll: true });
    }
  }

  function cabecalho(atual, feitas, total) {
    const d = el('div', 'trilha-cabeca');
    const { bia, balao } = falaDaBia(atual, feitas, total);
    const txt = el('div', 'trilha-texto');
    txt.append(el('p', 'rotulo', 'Trilha'), el('h1', 'trilha-titulo', trilha.titulo), balao);
    if (bia) d.append(bia);
    d.append(txt);
    return d;
  }
  // A Bia e o que ela diz. São dois lugares, e só um aparece de cada vez (trilha.css, pela altura da tela): na frente
  // do globo, em cima do botão, ou, em tela baixa, no cabeçalho
  function falaDaBia(atual, feitas, total) {
    const faltou = unidades.some(u => u.situacao === 'falhou');
    const acabou = total > 0 && feitas === total && !faltou;
    const fala = acabou ? 'Você terminou tudo o que já está no ar!' : faltou && !atual ? 'Uma unidade não carregou.' : feitas ? 'Boa! Vamos para a próxima?' : 'Oi! Eu sou a Bia. Bora?';
    const balao = el('p', 'balao trilha-fala');
    balao.append(el('span', 'so-leitor', 'Bia: '), fala);
    return { bia: T ? T.boneco('bia', { pose: acabou ? 'comemora' : 'neutro' }) : null, balao };
  }
  function cenaDaBia(atual, feitas, total) {
    const d = el('div', 'trilha-cena');
    const globo = el('canvas', 'trilha-globo');
    globo.setAttribute('aria-hidden', 'true');
    const { bia, balao } = falaDaBia(atual, feitas, total);
    d.append(globo);
    if (bia) d.append(bia);
    d.append(balao);
    return d;
  }

  function desenharParada(p, desvio, jaComecou, numero) {
    const li = el('li', `parada ${p.estado}${p.atual ? ' atual' : ''}`);
    li.style.setProperty('--desvio', `${desvio}px`);
    const aberta = p.estado !== 'fechada';
    const alvo = el(aberta ? 'a' : 'div', 'parada-alvo');
    if (aberta) alvo.href = endereco(p);
    if (p.atual) alvo.setAttribute('aria-current', 'step');
    const no = el('span', 'no');
    no.setAttribute('aria-hidden', 'true');
    no.append(desenharNo(p, numero));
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
  const NO = 88;   // lado do canvas do botão redondo, em px de tela: um círculo de 72 px e a folga do anel da parada da vez
  const densidade = () => Math.min(3, Math.max(1, window.devicePixelRatio || 1));
  function preparar(cv, w, h) {
    const d = densidade();
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    const g = cv.getContext('2d');
    g.scale(d, d);
    return g;
  }
  // Três desenhos, que não dependem só da cor: a parada da vez é laranja, com anel branco e o triângulo de tocar; a
  // feita é verde, com a marca; a que ainda não foi feita (aberta ou fechada) é lilás escuro, com o número em tinta
  function desenharNo(p, numero) {
    const cv = el('canvas');
    const g = preparar(cv, NO, NO);
    const feita = p.estado === 'feita';
    const r = 36, cx = NO / 2, cy = NO / 2;
    const disco = (raio, c) => { g.beginPath(); g.arc(cx, cy, raio, 0, 2 * Math.PI); g.fillStyle = c; g.fill(); };
    if (p.atual) disco(r + 7, cor('--papel'));
    disco(r, p.atual ? cor('--cena') : feita ? cor('--ui-certo') : cor('--trilha-espera'));
    g.strokeStyle = cor('--papel'); g.fillStyle = cor('--papel');
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath();
    if (p.atual) {          // tocar
      g.lineWidth = 4;
      g.moveTo(cx - 8, cy - 13); g.lineTo(cx + 14, cy); g.lineTo(cx - 8, cy + 13); g.closePath(); g.fill(); g.stroke();
    } else if (feita) {     // marca de feito
      g.lineWidth = 6;
      g.moveTo(cx - 14, cy + 1); g.lineTo(cx - 4, cy + 11); g.lineTo(cx + 15, cy - 10); g.stroke();
    } else {                // o número da parada
      g.fillStyle = cor('--tinta');
      g.font = '900 30px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(String(numero), cx, cy + 2);
    }
    return cv;
  }
  // o traço pontilhado entre as paradas de uma unidade: verde até onde a pessoa chegou, branco daí em diante
  function tracar(caminho) {
    const cv = caminho.querySelector('.traco');
    const q = caminho.getBoundingClientRect();
    if (!q.width || !q.height) return;
    const g = preparar(cv, q.width, q.height);
    const lis = [...caminho.querySelectorAll('.parada')];
    const pontos = lis.map(li => { const r = li.querySelector('.no').getBoundingClientRect(); return { x: r.left - q.left + NO / 2, y: r.top - q.top + NO / 2 }; });
    g.lineWidth = 9; g.lineCap = 'round'; g.setLineDash([0.1, 17]);
    for (let i = 1; i < pontos.length; i++) {
      const a = pontos[i - 1], b = pontos[i], meio = (a.y + b.y) / 2;
      g.strokeStyle = lis[i - 1].classList.contains('feita') ? cor('--ui-certo') : cor('--papel');
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.bezierCurveTo(a.x, meio, b.x, meio, b.x, b.y);
      g.stroke();
    }
  }
  function tracarTudo() { document.querySelectorAll('.caminho').forEach(tracar); }
  addEventListener('resize', () => { tracarTudo(); pintarGlobo(); });

  // O globo atrás da Bia: o alto de uma esfera, com o Brasil à vista. O contorno chega depois da lista e, se não
  // chegar, fica a bola sem países (é enfeite: nada depende dele)
  let paises = null;
  async function buscarPaises() {
    try {
      const r = await fetch('../../vendor/countries-110m.json');
      const topo = await r.json();
      paises = window.topojson.feature(topo, topo.objects.countries).features;
      pintarGlobo();
    } catch { /* fica a bola */ }
  }
  function pintarGlobo() {
    const cv = document.querySelector('.trilha-globo');
    const w = cv ? cv.clientWidth : 0, h = cv ? cv.clientHeight : 0;
    if (!w || !h) return;   // em tela baixa a cena não aparece
    const g = preparar(cv, w, h), mar = cor('--globo-mar'), terra = cor('--globo-terra'), brasil = cor('--cena');
    const r = h * 1.17, cx = w / 2, cy = r + 6, GRAU = Math.PI / 180, LON = -52, LAT = -42 * GRAU;
    g.beginPath(); g.arc(cx, cy, r, 0, 2 * Math.PI); g.fillStyle = mar; g.fill();
    if (!paises) return;
    g.strokeStyle = mar; g.lineWidth = 1; g.lineJoin = 'round';
    for (const f of paises) {
      if (!f.geometry) continue;
      const poligonos = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
      g.beginPath();
      for (const anel of poligonos.flat()) {
        // projeção ortográfica; ponto do lado de lá da esfera fica na borda, e anel todo do lado de lá não entra
        let frente = false;
        const pontos = anel.map(([lon, lat]) => {
          const l = (lon - LON) * GRAU, a = lat * GRAU;
          let x = Math.cos(a) * Math.sin(l), y = Math.cos(LAT) * Math.sin(a) - Math.sin(LAT) * Math.cos(a) * Math.cos(l);
          if (Math.sin(LAT) * Math.sin(a) + Math.cos(LAT) * Math.cos(a) * Math.cos(l) > 0) frente = true;
          else { const m = Math.hypot(x, y) || 1; x /= m; y /= m; }
          return [cx + x * r, cy - y * r];
        });
        if (!frente) continue;
        pontos.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.closePath();
      }
      g.fillStyle = f.properties.name === 'Brazil' ? brasil : terra;
      g.fill(); g.stroke();
    }
  }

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
