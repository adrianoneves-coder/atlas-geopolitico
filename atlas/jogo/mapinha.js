/*
 * Atlas · Jogo: o mapinha (como o de um livro didático), a foto de perto, o palco do celular e a camada ampliada.
 *
 * O mapinha é um SVG desenhado a partir de um arquivo de atlas/jogo/mapas/ (recorte do Natural Earth 1:50m feito
 * por atlas/tools/recortar-mapa.mjs) mais os lugares e as linhas do passo. Projeção equirretangular com a largura
 * corrigida pelo cosseno da latitude do centro, barra de escala em quilômetros calculada da projeção (número
 * redondo) e, em letra pequena, "Contorno: Natural Earth". Terra, mar, linhas e nomes nas cores do tema escuro
 * (classes de jogo.css). Cada lugar tem ponto e nome; o lado do nome vem do roteiro. Linha "cheia" e "tracejada",
 * com a legenda de cada uma embaixo do mapa.
 *
 * Mapa e foto ficam dentro de um <button> de verdade, com o nome "Ampliar: " mais a descrição. Tocar (ou Enter e
 * Espaço) abre a figura ampliada numa camada por cima, com o botão "Fechar"; Esc também fecha, o foco fica preso na
 * camada enquanto ela está aberta e volta ao botão ao fechar. Foto que não carrega some com a legenda e o crédito.
 *
 * Palco (só no celular em pé, pelo CSS): #palco cobre a parte do globo acima da doca (#doca), do topo da tela até a
 * borda de cima dela, e mostra o mapa inteiro (contain, no fundo da cor do mar) ou a foto (cover). Legenda das
 * linhas, escala e crédito ficam numa faixa na base, sobre um degradê escuro, fora da área do mapa. A figura entra
 * depois do voo da câmera (ESPERA_PALCO), com opacidade e uma leve redução de escala; com redução de movimento,
 * na hora. O botão do canto alterna entre a figura e o globo ("Ver o globo" / "Ver o mapa" ou "Ver a foto").
 * No computador o palco não aparece e a figura fica no cartão (quem decide é o CSS: os dois existem juntos).
 *
 * API: window.AtlasJogoMapinha
 *   carregar(id)          Promise do mapa (mapas/<id>.json), guardado depois da primeira vez; null se não carregou
 *                         (falha não fica guardada: a próxima chamada busca de novo).
 *   mapa(id)              o mapa já carregado, ou null.
 *   criar(mapa, { lugares: [{ nome, lat, lng, lado }], linhas: [{ pontos: [{ lat, lng }], estilo, legenda }] })
 *                         -> <figure class="mapinha"> com o botão e o SVG. Lugar fora da caixa do mapa fica de fora.
 *   foto({ arquivo, alt, legenda, credito, url }) -> <figure class="foto"> com o botão, a foto, a legenda e o crédito.
 *   palco.mostrar({ mapa, lugares, linhas } | { imagem })   põe a figura no palco (substitui a anterior).
 *   palco.esvaziar()      tira tudo do palco e o esconde.
 *   ampliar(no, rotulo, voltarPara)   abre a camada com o nó; ao fechar, o foco volta para voltarPara.
 *   medidas(caixa, largura) -> { largura, altura, x(lng), y(lat), kmPorPx }   (a projeção, para conferir)
 *   escala(kmPorPx, largura) -> { km, px }     a barra de escala: número redondo perto de um quarto da largura
 */
(function () {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const LARGURA = 320;            // unidades do SVG; no cartão do celular, 1 unidade fica perto de 1 px
  const KM_POR_GRAU = 111.195;    // 2πR/360, com R = 6371 km
  const LINHA_RODAPE = 17;
  const LADOS = ['direita', 'esquerda', 'cima', 'baixo'];
  const ESPERA_PALCO = 900;       // ms: o voo da câmera do globo (irPara) dura 900 ms
  let serie = 0;

  /* ------------------------------------------------------------ projeção e escala */
  function medidas(caixa, largura = LARGURA) {
    const [w, s, e, n] = caixa;
    const cos = Math.cos((s + n) / 2 * Math.PI / 180);
    const k = largura / ((e - w) * cos);   // unidades por grau de latitude
    return { largura, altura: Math.round((n - s) * k), x: lng => (lng - w) * cos * k, y: lat => (n - lat) * k, kmPorPx: KM_POR_GRAU / k };
  }
  function escala(kmPorPx, largura = LARGURA) {
    const alvo = largura * 0.25 * kmPorPx;
    const p = Math.pow(10, Math.floor(Math.log10(alvo)));
    const km = [5, 2, 1].map(m => m * p).find(v => v <= alvo) || p;
    return { km, px: km / kmPorPx };
  }

  /* ------------------------------------------------------------ carga */
  const cache = new Map();
  const prontos = new Map();
  function carregar(id) {
    if (!cache.has(id)) {
      const pedido = fetch(`mapas/${id}.json`).then(r => r.ok ? r.json() : null).then(m => {
        const ok = m && m.id === id && Array.isArray(m.caixa) && m.caixa.length === 4 && Array.isArray(m.terra);
        if (ok) prontos.set(id, m);
        return ok ? m : null;
      }).catch(() => null).then(m => {
        if (!m && cache.get(id) === pedido) cache.delete(id);   // falha (rede, arquivo): a próxima vez tenta de novo
        return m;
      });
      cache.set(id, pedido);
    }
    return cache.get(id);
  }

  /* ------------------------------------------------------------ desenho */
  function no(tag, attrs, texto) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v != null) e.setAttribute(k, String(v));
    if (texto != null) e.textContent = texto;
    return e;
  }
  function html(tag, classe, texto) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  }
  const f1 = v => Math.round(v * 10) / 10;
  const larguraDoTexto = (t, tamanho) => t.length * tamanho * 0.56;   // estimativa (sem medir na página)
  const nf = new Intl.NumberFormat('pt-BR');
  const lista = nomes => nomes.length <= 1 ? nomes.join('') : `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`;
  const naCaixa = (mapa, l) => l.lng >= mapa.caixa[0] && l.lng <= mapa.caixa[2] && l.lat >= mapa.caixa[1] && l.lat <= mapa.caixa[3];
  const classeDaLinha = l => `linha ${l.estilo === 'tracejada' ? 'tracejada' : 'cheia'}`;

  function textoAlternativo(mapa, lugares, linhas) {
    const partes = [mapa.nome ? `Mapa que mostra ${mapa.nome}.` : 'Mapa da região.'];
    if (lugares.length) partes.push(`Lugares marcados: ${lista(lugares.map(l => l.nome))}.`);
    const descritas = linhas.map(l => `${l.legenda || 'uma rota'} (linha ${l.estilo === 'tracejada' ? 'tracejada' : 'cheia'})`);
    if (descritas.length) partes.push(`Linhas: ${descritas.join('; ')}.`);
    return partes.join(' ');
  }

  // O SVG do mapa. comRodape: legenda das linhas, escala e crédito embaixo, dentro do próprio SVG (cartão e camada
  // ampliada); sem ele, só o mapa (o palco escreve o rodapé em HTML, na faixa de baixo).
  function svgDoMapa(mapa, lugares, linhas, { comRodape = true } = {}) {
    const m = medidas(mapa.caixa);
    const { largura: W, altura: H } = m;
    const comLegenda = comRodape ? linhas.filter(l => l.legenda) : [];
    // rodapé: legendas das linhas em fileiras, depois a escala e o crédito
    const itens = [];
    let x = 0, fila = 0;
    for (const l of comLegenda) {
      const larg = 28 + larguraDoTexto(l.legenda, 11);
      if (x > 0 && x + larg > W) { x = 0; fila++; }
      itens.push({ l, x, fila });
      x += larg + 12;
    }
    const filas = comLegenda.length ? fila + 1 : 0;
    const total = comRodape ? H + 6 + (filas + 1) * LINHA_RODAPE : H;

    const svg = no('svg', { viewBox: `0 0 ${W} ${total}`, class: 'mapinha-svg', 'aria-hidden': 'true', focusable: 'false' });
    const id = `mapinha-corte-${++serie}`;
    const defs = no('defs');
    const corte = no('clipPath', { id });
    corte.append(no('rect', { x: 0, y: 0, width: W, height: H }));
    defs.append(corte);
    svg.append(defs, no('rect', { class: 'mar', x: 0, y: 0, width: W, height: H }));
    const desenho = no('g', { 'clip-path': `url(#${id})` });
    const d = mapa.terra.map(anel => `M${anel.map(([lng, lat]) => `${f1(m.x(lng))} ${f1(m.y(lat))}`).join('L')}Z`).join('');
    desenho.append(no('path', { class: 'terra', d, 'fill-rule': 'evenodd' }));
    for (const l of linhas) {
      const dl = `M${l.pontos.map(p => `${f1(m.x(p.lng))} ${f1(m.y(p.lat))}`).join('L')}`;
      desenho.append(no('path', { class: 'linha-fundo', d: dl }), no('path', { class: classeDaLinha(l), d: dl }));
    }
    svg.append(desenho);
    // lugares: ponto e nome (o nome por cima de tudo, com contorno escuro para ler sobre terra e mar)
    const dentro = lugares.filter(l => naCaixa(mapa, l));
    for (const l of dentro) svg.append(no('circle', { class: 'lugar-ponto', cx: f1(m.x(l.lng)), cy: f1(m.y(l.lat)), r: 4 }));
    for (const l of dentro) {
      const cx = m.x(l.lng), cy = m.y(l.lat), lado = LADOS.includes(l.lado) ? l.lado : 'direita';
      const pos = lado === 'esquerda' ? { x: cx - 7, y: cy + 4.5, a: 'end' }
        : lado === 'cima' ? { x: cx, y: cy - 8, a: 'middle' }
        : lado === 'baixo' ? { x: cx, y: cy + 17, a: 'middle' }
        : { x: cx + 7, y: cy + 4.5, a: 'start' };
      // nome que sairia pela borda do mapa troca de lado (ou, em cima e embaixo, encosta na borda)
      const larg = larguraDoTexto(l.nome, 12.5);
      if (pos.a === 'start' && pos.x + larg > W) Object.assign(pos, { x: cx - 7, a: 'end' });
      else if (pos.a === 'end' && pos.x - larg < 0) Object.assign(pos, { x: cx + 7, a: 'start' });
      else if (pos.a === 'middle') pos.x = Math.min(W - larg / 2 - 2, Math.max(larg / 2 + 2, pos.x));
      svg.append(no('text', { class: 'lugar-nome', x: f1(pos.x), y: f1(pos.y), 'text-anchor': pos.a }, l.nome));
    }
    if (!comRodape) return { svg, medidas: m };
    // rodapé
    const rodape = no('g', { class: 'mapa-rodape' });
    for (const { l, x: lx, fila: f } of itens) {
      const y = H + 6 + f * LINHA_RODAPE + 10;
      rodape.append(no('path', { class: 'linha-fundo', d: `M${f1(lx + 1)} ${y - 4}h22` }), no('path', { class: classeDaLinha(l), d: `M${f1(lx + 1)} ${y - 4}h22` }),
        no('text', { x: f1(lx + 28), y, class: 'mapa-legenda' }, l.legenda));
    }
    const esc = escala(m.kmPorPx), ye = H + 6 + filas * LINHA_RODAPE + 10;
    rodape.append(no('path', { class: 'escala', d: `M1 ${ye - 7}v5h${f1(esc.px)}v-5` }),
      no('text', { x: f1(esc.px + 6), y: ye, class: 'mapa-legenda' }, `${nf.format(esc.km)} km`),
      no('text', { x: W - 1, y: ye, 'text-anchor': 'end', class: 'mapa-credito' }, 'Contorno: Natural Earth'));
    svg.append(rodape);
    return { svg, medidas: m };
  }

  // O mapa grande da camada ampliada: o SVG com o rodapé, que ocupa a largura da camada.
  function mapaAmpliado(mapa, lugares, linhas, alt) {
    const { svg } = svgDoMapa(mapa, lugares, linhas);
    svg.removeAttribute('aria-hidden');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', alt);
    return svg;
  }

  // Botão que amplia: o que recebe o foco e o toque é um <button> de verdade, com o nome "Ampliar: ...".
  function botaoAmpliar(classe, conteudo, descricao, abrir) {
    const b = html('button', classe);
    b.type = 'button';
    b.setAttribute('aria-label', `Ampliar: ${descricao}`);
    b.append(conteudo);
    b.addEventListener('click', () => abrir(b));
    return b;
  }

  function criar(mapa, { lugares = [], linhas = [] } = {}) {
    const alt = textoAlternativo(mapa, lugares.filter(l => naCaixa(mapa, l)), linhas);
    const { svg } = svgDoMapa(mapa, lugares, linhas);
    const fig = html('figure', 'mapinha');
    fig.append(botaoAmpliar('ampliar', svg, alt, b => ampliar(mapaAmpliado(mapa, lugares, linhas, alt), 'Mapa ampliado', b)));
    return fig;
  }

  function imagemDaFoto(img, aoFalhar) {
    const el = document.createElement('img');
    Object.assign(el, { src: img.arquivo, alt: img.alt, decoding: 'async' });
    el.width = 720; el.height = 600;
    if (aoFalhar) el.addEventListener('error', aoFalhar, { once: true });
    return el;
  }
  function creditoDaFoto(img) {
    const credito = html('span', 'foto-credito');
    const a = html('a', null, img.credito);
    a.href = img.url; a.target = '_blank'; a.rel = 'noopener';
    a.append(html('span', 'so-leitor', ' (abre em nova aba)'));
    credito.append('Crédito: ', a);
    return credito;
  }
  function foto(img) {
    const fig = html('figure', 'foto');
    // foto que não carrega: some a figura inteira (botão, legenda e crédito), não só a imagem
    const el = imagemDaFoto(img, () => { fig.hidden = true; });
    el.loading = 'lazy';
    const ampliarFoto = b => ampliar(imagemDaFoto(img), 'Foto ampliada', b);
    const cap = html('figcaption');
    cap.append(html('span', 'foto-legenda', img.legenda), creditoDaFoto(img));
    fig.append(botaoAmpliar('ampliar', el, img.alt, ampliarFoto), cap);
    return fig;
  }

  /* ------------------------------------------------------------ palco (celular em pé) */
  let noPalco = null;   // { timer, observador, aoRedimensionar }
  const elPalco = () => document.getElementById('palco');
  const elDoca = () => document.getElementById('doca');
  // O palco vai do topo da tela até a borda de cima da doca (que muda de altura a cada passo).
  function medirPalco() {
    const palco = elPalco(), doca = elDoca();
    if (!palco || !doca) return;
    const topo = Math.max(0, Math.round(doca.getBoundingClientRect().top));
    palco.style.setProperty('--palco-altura', `${topo}px`);
  }
  function esvaziarPalco() {
    const palco = elPalco();
    if (noPalco) {
      clearTimeout(noPalco.timer);
      if (noPalco.observador) noPalco.observador.disconnect();
      removeEventListener('resize', noPalco.aoRedimensionar);
      noPalco = null;
    }
    if (!palco) return;
    palco.hidden = true;
    palco.className = '';
    palco.replaceChildren();
  }
  function mostrarNoPalco(item) {
    esvaziarPalco();
    const palco = elPalco();
    if (!palco || !item) return;
    const ehFoto = !!item.imagem;
    if (!ehFoto && !item.mapa) return;
    const atual = { timer: 0, observador: null, aoRedimensionar: null };
    noPalco = atual;

    const rodape = html('div', 'palco-rodape');
    let quadro, ajustarEscala = () => {};
    if (ehFoto) {
      const img = item.imagem;
      const el = imagemDaFoto(img, () => { if (noPalco === atual) esvaziarPalco(); });
      quadro = botaoAmpliar('palco-quadro', el, img.alt, b => ampliar(imagemDaFoto(img), 'Foto ampliada', b));
      rodape.append(html('span', 'foto-legenda', img.legenda), creditoDaFoto(img));
    } else {
      const { mapa, lugares = [], linhas = [] } = item;
      const alt = textoAlternativo(mapa, lugares.filter(l => naCaixa(mapa, l)), linhas);
      const { svg, medidas: m } = svgDoMapa(mapa, lugares, linhas, { comRodape: false });
      quadro = botaoAmpliar('palco-quadro', svg, alt, b => ampliar(mapaAmpliado(mapa, lugares, linhas, alt), 'Mapa ampliado', b));
      const comLegenda = linhas.filter(l => l.legenda);
      if (comLegenda.length) {
        const ul = html('ul', 'palco-linhas');
        for (const l of comLegenda) {
          const amostra = no('svg', { viewBox: '0 0 24 8', width: 24, height: 8, class: 'mapinha-svg amostra-linha', 'aria-hidden': 'true', focusable: 'false' });
          amostra.append(no('path', { class: 'linha-fundo', d: 'M1 4h22' }), no('path', { class: classeDaLinha(l), d: 'M1 4h22' }));
          const li = html('li');
          li.append(amostra, ` ${l.legenda}`);
          ul.append(li);
        }
        rodape.append(ul);
      }
      // escala: a barra acompanha o tamanho em que o mapa aparece (contain dentro do quadro)
      const barra = html('span', 'palco-barra');
      barra.setAttribute('aria-hidden', 'true');
      const km = html('span', 'palco-km');
      const linhaEscala = html('p', 'palco-escala');
      linhaEscala.append(barra, km, html('span', 'mapa-credito', 'Contorno: Natural Earth'));
      rodape.append(linhaEscala);
      ajustarEscala = () => {
        const r = quadro.getBoundingClientRect();
        const fator = Math.min(r.width / m.largura, r.height / m.altura);
        if (!(fator > 0)) return;
        const e = escala(m.kmPorPx / fator, m.largura * fator);
        barra.style.width = `${Math.round(e.px)}px`;
        km.textContent = `${nf.format(e.km)} km`;
      };
    }

    const alternar = html('button', 'palco-alternar');
    alternar.type = 'button';
    const rotuloFigura = ehFoto ? 'Ver a foto' : 'Ver o mapa';
    alternar.textContent = 'Ver o globo';
    alternar.addEventListener('click', () => {
      const globo = palco.classList.toggle('vendo-globo');
      alternar.textContent = globo ? rotuloFigura : 'Ver o globo';
    });

    palco.className = ehFoto ? 'foto' : 'mapa';
    palco.append(quadro, rodape, alternar);
    atual.aoRedimensionar = () => { medirPalco(); ajustarEscala(); };
    addEventListener('resize', atual.aoRedimensionar);
    if ('ResizeObserver' in window) {
      atual.observador = new ResizeObserver(atual.aoRedimensionar);
      atual.observador.observe(elDoca());
      atual.observador.observe(quadro);
    }
    medirPalco();
    // entra depois do voo da câmera; com redução de movimento, na hora e sem animação (o CSS decide a animação)
    const reduzir = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    atual.timer = setTimeout(() => {
      if (noPalco !== atual) return;
      palco.hidden = false;
      medirPalco();
      ajustarEscala();
    }, reduzir ? 0 : ESPERA_PALCO);
  }

  /* ------------------------------------------------------------ camada ampliada */
  let aberta = null;
  function ampliar(conteudo, rotulo, voltarPara) {
    if (aberta) aberta.fechar();
    const camada = html('div', 'ampliado');
    camada.setAttribute('role', 'dialog');
    camada.setAttribute('aria-modal', 'true');
    camada.setAttribute('aria-label', rotulo);
    const caixa = html('div', 'ampliado-caixa');
    const area = html('div', 'ampliado-conteudo');
    area.append(conteudo);
    const fechar = html('button', 'primario', 'Fechar');
    fechar.type = 'button';
    caixa.append(area, fechar);
    camada.append(caixa);
    // Esc e Tab valem em qualquer lugar da página enquanto a camada está aberta; o foco não sai dela
    const teclas = ev => {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); estado.fechar(); }
      else if (ev.key === 'Tab') { ev.preventDefault(); fechar.focus({ preventScroll: true }); }   // o único controle da camada
    };
    const prender = ev => { if (!camada.contains(ev.target)) fechar.focus({ preventScroll: true }); };
    // tocar no conteúdo não tira o foco do "Fechar" (sem isso ele iria para o body)
    const segurar = ev => { if (ev.target !== fechar && !fechar.contains(ev.target)) ev.preventDefault(); };
    const estado = {
      fechar() {
        if (aberta !== estado) return;
        aberta = null;
        document.removeEventListener('keydown', teclas, true);
        document.removeEventListener('focusin', prender, true);
        camada.remove();
        if (voltarPara && voltarPara.isConnected) voltarPara.focus({ preventScroll: true });
      },
    };
    fechar.addEventListener('click', estado.fechar);
    camada.addEventListener('mousedown', segurar);
    camada.addEventListener('click', ev => { if (ev.target === camada) estado.fechar(); });
    document.addEventListener('keydown', teclas, true);
    document.addEventListener('focusin', prender, true);
    document.body.append(camada);
    aberta = estado;
    fechar.focus({ preventScroll: true });
  }
  // Fecha a camada se a tela mudar por baixo dela (voltar do navegador, por exemplo).
  addEventListener('hashchange', () => { if (aberta) aberta.fechar(); });

  window.AtlasJogoMapinha = Object.freeze({
    carregar, mapa: id => prontos.get(id) || null, criar, foto, ampliar, medidas, escala,
    palco: Object.freeze({ mostrar: mostrarNoPalco, esvaziar: esvaziarPalco }),
  });
})();
