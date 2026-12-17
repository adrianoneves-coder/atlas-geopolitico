/*
 * Laboratório · Tocador de unidades: o mapa.
 *
 * SVG próprio, desenhado de atlas/vendor/countries-110m.json com topojson-client. Projeção equirretangular com a
 * largura corrigida pelo cosseno da latitude do centro do enquadramento (como atlas/jogo/mapinha.js): o SVG dos
 * países usa graus como unidade (x = longitude, y = -latitude) e preserveAspectRatio="none", e o viewBox fica mais
 * largo por 1/cos(latitude do centro). Assim a câmera é só o viewBox, e animar o viewBox anima a câmera.
 *
 * Por cima, uma segunda camada SVG em pixels da tela (pontos, nomes, rotas, "fechado" e número) e uma camada HTML
 * com os pontos tocáveis (botões de verdade). As duas são reposicionadas a cada quadro da câmera, por isso ponto e
 * letra têm sempre o mesmo tamanho na tela, qualquer que seja o zoom.
 *
 * Antártida fica de fora. Anéis que cruzam a linha de 180° (Rússia, Fiji) são desdobrados para o leste.
 *
 * API: LabMapa.criar(elemento, topo, paises) -> mapa
 *   paises: { A2: { num, nome, lat, lng } } (de lugares.json)
 *   mapa.caixaDe(itens)                 itens resolvidos ({ tipo: 'ponto', lat, lng } ou { tipo: 'pais', id }) -> [o, s, l, n]
 *   mapa.enquadrar(caixa, animar)       Promise: anima a câmera até a caixa (na hora com redução de movimento)
 *   mapa.desenhar(camada)               Promise: troca o que está por cima. camada = { marcar, fechado, acender, rotas, numero }
 *                                         marcar/fechado: [{ nome, lat, lng }]; acender: ['BR', ...];
 *                                         rotas: [{ pontos: [{ lat, lng }], estilo, animar }]; numero: { lat, lng, valor, sufixo }
 *   mapa.pontos(lista, aoEscolher)      pontos tocáveis: [{ id, lat, lng }] -> botões "Ponto 1", "Ponto 2"...
 *   mapa.marcarPontos(escolhido, certo, nomeCerto)   depois de conferir: certo e errado, com ícone e nome
 *   mapa.travarPontos()                 os pontos deixam de responder
 *   mapa.MUNDO                          a caixa do mundo
 */
(function () {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const MUNDO = [-170, -56, 180, 78];
  const DURACAO_CAMERA = 700;
  const DURACAO_ROTA = 1100;
  const DURACAO_NUMERO = 900;
  let serie = 0;

  const reduzir = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const no = (tag, attrs, texto) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v != null) e.setAttribute(k, String(v));
    if (texto != null) e.textContent = texto;
    return e;
  };
  const f1 = v => Math.round(v * 10) / 10;
  const suave = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const nf = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
  const larguraDoTexto = (t, tamanho) => t.length * tamanho * 0.56;   // estimativa, sem medir na página

  // anel que cruza 180°: as longitudes negativas passam para o lado leste (+360)
  function desdobrar(anel) {
    let salta = false;
    for (let i = 1; i < anel.length; i++) if (Math.abs(anel[i][0] - anel[i - 1][0]) > 180) { salta = true; break; }
    return salta ? anel.map(([lng, lat]) => [lng < 0 ? lng + 360 : lng, lat]) : anel;
  }

  function criar(raiz, topo, paises) {
    const porNum = new Map(Object.entries(paises || {}).map(([a2, p]) => [String(p.num), a2]));

    raiz.classList.add('mapa');
    const base = no('svg', { class: 'mapa-base', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' });
    base.append(no('rect', { class: 'mapa-mar', x: -400, y: -100, width: 1000, height: 200 }));
    const gPaises = no('g', { class: 'mapa-paises' });
    base.append(gPaises);
    const sobre = no('svg', { class: 'mapa-sobre', 'aria-hidden': 'true', focusable: 'false' });
    const defs = no('defs');
    const gRotas = no('g'), gMarcas = no('g'), gNomes = no('g');
    sobre.append(defs, gRotas, gMarcas, gNomes);
    const nota = no('text', { class: 'mapa-nota' }, 'trajeto ilustrativo');
    sobre.append(nota);
    const toques = document.createElement('div');
    toques.className = 'mapa-toques';
    raiz.append(base, sobre, toques);

    /* ---------------------------------------------------------- países */
    const caixaDoPais = new Map();
    const caminhoDoPais = new Map();
    const feats = topo && window.topojson ? window.topojson.feature(topo, topo.objects.countries).features : [];
    for (const f of feats) {
      if (!f.geometry || String(f.id) === '010') continue;   // Antártida
      const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [];
      let d = '', o = Infinity, s = Infinity, l = -Infinity, n = -Infinity;
      for (const poly of polys) {
        for (const anel0 of poly) {
          const anel = desdobrar(anel0);
          d += `M${anel.map(([lng, lat]) => `${f1(lng)} ${f1(-lat)}`).join('L')}Z`;
          for (const [lng, lat] of anel) { o = Math.min(o, lng); l = Math.max(l, lng); s = Math.min(s, lat); n = Math.max(n, lat); }
        }
      }
      const a2 = porNum.get(String(f.id)) || null;
      const p = no('path', { d, class: 'pais', 'fill-rule': 'evenodd', 'vector-effect': 'non-scaling-stroke', 'data-a2': a2 });
      gPaises.append(p);
      if (a2) { caixaDoPais.set(a2, [o, s, l, n]); caminhoDoPais.set(a2, p); }
    }

    /* ---------------------------------------------------------- câmera */
    let W = 0, H = 0;
    let cam = null;            // { cx, cy, h }: centro (graus) e altura da vista (graus de latitude)
    let ultimaCaixa = MUNDO;
    let animacao = 0;
    let fimDaAnimacao = null;

    const cosDe = cy => Math.cos(Math.max(-75, Math.min(75, cy)) * Math.PI / 180);
    function vista(c) {
      const w = (W / H) * c.h / cosDe(c.cy);
      return { x: c.cx - w / 2, y: -c.cy - c.h / 2, w, h: c.h };
    }
    // faixas reservadas em cima e embaixo (fichas, nota, controles): o enquadramento cabe no que sobra
    let reservaTopo = 0, reservaBase = 40;
    function camDaCaixa([o, s, l, n]) {
      const util = Math.max(40, H - reservaTopo - reservaBase);
      const cyCaixa = (s + n) / 2, cx = (o + l) / 2, cos = cosDe(cyCaixa);
      const k = Math.min(W / ((l - o) * cos), util / (n - s));   // pixels por grau de latitude
      // o centro da caixa vai para o meio da faixa útil, não para o meio do mapa
      const deslocamento = (reservaTopo + util / 2 - H / 2) / k;
      return { cx, cy: cyCaixa + deslocamento, h: H / k };
    }
    function reservar(topo, basePx) {
      reservaTopo = topo || 0; reservaBase = basePx == null ? 40 : basePx;
    }
    function projetar(lat, lng) {
      const v = vista(cam);
      return [(lng - v.x) * W / v.w, (-lat - v.y) * H / v.h];
    }
    function aplicar() {
      if (!cam || !W || !H) return;
      const v = vista(cam);
      base.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`);
      sobre.setAttribute('viewBox', `0 0 ${W} ${H}`);
      reposicionar();
    }
    function medir() {
      const r = raiz.getBoundingClientRect();
      W = Math.round(r.width); H = Math.round(r.height);
      if (!W || !H) return false;
      if (!animacao) cam = camDaCaixa(ultimaCaixa);
      aplicar();
      return true;
    }
    if ('ResizeObserver' in window) new ResizeObserver(() => medir()).observe(raiz);
    else addEventListener('resize', medir);

    function pararCamera() {
      if (animacao) cancelAnimationFrame(animacao);
      animacao = 0;
      if (fimDaAnimacao) { const f = fimDaAnimacao; fimDaAnimacao = null; f(); }
    }
    function enquadrar(caixa, animar) {
      pararCamera();
      ultimaCaixa = caixa || MUNDO;
      if (!W || !H) { if (!medir()) return Promise.resolve(); }
      const alvo = camDaCaixa(ultimaCaixa);
      if (!animar || !cam || reduzir()) { cam = alvo; aplicar(); return Promise.resolve(); }
      const de = { ...cam };
      const caixaDoVoo = ultimaCaixa;
      if (Math.abs(de.cx - alvo.cx) < 0.01 && Math.abs(de.cy - alvo.cy) < 0.01 && Math.abs(de.h - alvo.h) < 0.01) return Promise.resolve();
      const t0 = performance.now();
      return new Promise(resolve => {
        fimDaAnimacao = resolve;
        const passo = agora => {
          const t = Math.min(1, (agora - t0) / DURACAO_CAMERA), e = suave(t);
          const alvo = camDaCaixa(caixaDoVoo);   // refeito a cada quadro: o mapa pode mudar de altura durante o voo
          cam = { cx: de.cx + (alvo.cx - de.cx) * e, cy: de.cy + (alvo.cy - de.cy) * e, h: de.h * Math.pow(alvo.h / de.h, e) };
          aplicar();
          if (t < 1) animacao = requestAnimationFrame(passo);
          else { animacao = 0; const f = fimDaAnimacao; fimDaAnimacao = null; if (f) f(); }
        };
        animacao = requestAnimationFrame(passo);
      });
    }

    function caixaDe(itens) {
      let o = Infinity, s = Infinity, l = -Infinity, n = -Infinity;
      const somar = (lng, lat) => { o = Math.min(o, lng); l = Math.max(l, lng); s = Math.min(s, lat); n = Math.max(n, lat); };
      for (const it of itens || []) {
        if (!it) continue;
        const c = it.tipo === 'pais' && caixaDoPais.get(it.id);
        if (c) {
          // país muito largo (Rússia, Estados Unidos): conta só o ponto central e um raio, para não abrir o mundo inteiro
          if (c[2] - c[0] > 60) { somar(it.lng - 15, it.lat - 10); somar(it.lng + 15, it.lat + 10); }
          else { somar(c[0], c[1]); somar(c[2], c[3]); }
        } else if (typeof it.lat === 'number' && typeof it.lng === 'number') somar(it.lng, it.lat);
      }
      if (!isFinite(o)) return MUNDO;
      // folga de 25% de cada lado (os nomes ficam ao lado dos pontos) e tamanho mínimo de 10° × 7°
      let lw = (l - o) * 1.5, lh = (n - s) * 1.5;
      lw = Math.max(lw, 10); lh = Math.max(lh, 7);
      const cx = (o + l) / 2, cy = (s + n) / 2;
      return [cx - lw / 2, Math.max(-85, cy - lh / 2), cx + lw / 2, Math.min(85, cy + lh / 2)];
    }

    /* ---------------------------------------------------------- camada de cima */
    let itens = [];            // { atualizar() } de tudo o que está desenhado por cima
    let pontosTocaveis = [];   // { botao, lat, lng }
    let timers = [];

    function limpar() {
      for (const t of timers) { clearTimeout(t); cancelAnimationFrame(t); }
      timers = [];
      itens = [];
      defs.replaceChildren(); gRotas.replaceChildren(); gMarcas.replaceChildren(); gNomes.replaceChildren();
      for (const p of caminhoDoPais.values()) p.classList.remove('aceso');
    }
    const larguraMedida = (t, tamanho) => {
      let l = 0;
      try { l = t.getComputedTextLength(); } catch { l = 0; }
      return l > 0 ? l : larguraDoTexto(t.textContent || '', tamanho) * 1.1;
    };
    function reposicionar() {
      nota.setAttribute('x', 8); nota.setAttribute('y', Math.max(14, H - 10));
      for (const it of itens) it.atualizar();
      for (const p of pontosTocaveis) {
        const [x, y] = projetar(p.lat, p.lng);
        p.botao.style.left = `${f1(x)}px`;
        p.botao.style.top = `${f1(y)}px`;
        p.botao.classList.toggle('rotulo-esquerda', x > W * 0.55);
        p.lugarNoQuadro = rumoNoQuadro(x, y);
        p.botao.setAttribute('aria-label', `Ponto ${p.n}, ${p.lugarNoQuadro}${p.sufixo || ''}`);
      }
    }

    // posição no quadro, em palavras, para o nome acessível dos pontos tocáveis (sem dizer o lugar)
    function rumoNoQuadro(x, y) {
      const v = y < H / 3 ? 'norte' : y > 2 * H / 3 ? 'sul' : '';
      const h = x < W / 3 ? 'oeste' : x > 2 * W / 3 ? 'leste' : '';
      if (!v && !h) return 'no centro';
      if (v && h) return `a ${{ norteoeste: 'noroeste', norteleste: 'nordeste', suloeste: 'sudoeste', sulleste: 'sudeste' }[v + h]}`;
      return v ? `ao ${v}` : `a ${h}`;
    }
    // nome ao lado do ponto: troca de lado perto da borda e, se não couber de nenhum lado, fica preso dentro do mapa
    function nome(texto, lat, lng, classe, afastar = 9) {
      const t = no('text', { class: `mapa-nome ${classe || ''}`, 'text-anchor': 'start' }, texto);
      gNomes.append(t);
      itens.push({ atualizar() {
        const [x, y] = projetar(lat, lng);
        const larg = larguraMedida(t, 14);
        let xx = x + afastar;
        if (xx + larg > W - 6) xx = x - afastar - larg;
        xx = Math.max(6, Math.min(W - 6 - larg, xx));
        t.setAttribute('x', f1(xx));
        t.setAttribute('y', f1(Math.max(16, Math.min(H - 24, y + 5))));
      } });
    }
    function marcar(l) {
      const c = no('circle', { class: 'mapa-ponto', r: 5 });
      gMarcas.append(c);
      itens.push({ atualizar() { const [x, y] = projetar(l.lat, l.lng); c.setAttribute('cx', f1(x)); c.setAttribute('cy', f1(y)); } });
      nome(l.nome, l.lat, l.lng);
    }
    function fechar(l) {
      const g = no('g', { class: 'mapa-fechado' });
      g.append(no('circle', { r: 11 }), no('path', { d: 'M-6 -6L6 6M6 -6L-6 6' }));
      gMarcas.append(g);
      itens.push({ atualizar() { const [x, y] = projetar(l.lat, l.lng); g.setAttribute('transform', `translate(${f1(x)} ${f1(y)})`); } });
      nome(`${l.nome} (fechado)`, l.lat, l.lng, 'fechado', 16);
    }
    // curva que passa por todos os pontos (Catmull-Rom convertida em Bézier cúbica)
    function curva(ps) {
      if (ps.length < 3) return `M${ps.map(p => p.map(f1).join(' ')).join('L')}`;
      let d = `M${f1(ps[0][0])} ${f1(ps[0][1])}`;
      for (let i = 0; i < ps.length - 1; i++) {
        const p0 = ps[i - 1] || ps[i], p1 = ps[i], p2 = ps[i + 1], p3 = ps[i + 2] || p2;
        const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
        const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
        d += `C${f1(c1[0])} ${f1(c1[1])} ${f1(c2[0])} ${f1(c2[1])} ${f1(p2[0])} ${f1(p2[1])}`;
      }
      return d;
    }
    function rota(r) {
      const tracejada = r.estilo === 'tracejada';
      const fundo = no('path', { class: 'mapa-rota-fundo' });
      const linha = no('path', { class: `mapa-rota ${tracejada ? 'tracejada' : 'cheia'}` });
      const caminhos = [fundo, linha];
      let traco = null;
      if (r.animar && !reduzir()) {
        // o traço que se desenha: uma máscara com pathLength=1, para a linha tracejada também se desenhar
        const id = `lab-rota-${++serie}`;
        const mask = no('mask', { id, maskUnits: 'userSpaceOnUse' });
        traco = no('path', { class: 'mapa-rota-mascara', pathLength: 1 });
        mask.append(no('rect', { x: -5000, y: -5000, width: 10000, height: 10000, fill: 'black' }), traco);
        defs.append(mask);
        caminhos.push(traco);
        fundo.setAttribute('mask', `url(#${id})`);
        linha.setAttribute('mask', `url(#${id})`);
      }
      gRotas.append(fundo, linha);
      itens.push({ atualizar() {
        const d = curva(r.pontos.map(p => projetar(p.lat, p.lng)));
        for (const c of caminhos) c.setAttribute('d', d);
      } });
      return traco;
    }
    function numero(nm) {
      const t = no('text', { class: 'mapa-numero', 'text-anchor': 'start' });
      const selo = nm.simulacao ? no('text', { class: 'mapa-numero-selo', 'text-anchor': 'start' }, '≈ simulação') : null;
      gNomes.append(t);
      if (selo) gNomes.append(selo);
      const escrever = v => { t.textContent = `${nm.simulacao ? '≈ ' : ''}${nf.format(v)}${nm.sufixo || ''}`; at.atualizar(); };
      // a largura do texto final segura o número dentro do mapa enquanto ele sobe
      t.textContent = `${nm.simulacao ? '≈ ' : ''}${nf.format(nm.valor)}${nm.sufixo || ''}`;
      const at = { atualizar() {
        const [x, y] = projetar(nm.lat, nm.lng);
        const larg = Math.min(larguraMedida(t, 24) + 6, W - 12);
        const xx = Math.max(8, Math.min(W - 8 - larg, x - larg / 2));
        const yy = Math.max(30, Math.min(H - (selo ? 42 : 26), y - 22 < 30 ? y + 40 : y - 18));
        t.setAttribute('x', f1(xx)); t.setAttribute('y', f1(yy));
        if (selo) { selo.setAttribute('x', f1(xx)); selo.setAttribute('y', f1(yy + 18)); }
      } };
      itens.push(at);
      if (reduzir()) { escrever(nm.valor); return Promise.resolve(); }
      escrever(0);
      return new Promise(resolve => {
        const t0 = performance.now();
        const passo = agora => {
          const k = Math.min(1, (agora - t0) / DURACAO_NUMERO);
          const v = nm.valor * suave(k);
          escrever(Number.isInteger(nm.valor) ? Math.round(v) : Math.round(v * 10) / 10);
          if (k < 1) timers.push(requestAnimationFrame(passo)); else resolve();
        };
        timers.push(requestAnimationFrame(passo));
      });
    }

    function desenhar(camada) {
      limpar();
      const c = camada || {};
      const promessas = [];
      for (const a2 of c.acender || []) {
        const p = caminhoDoPais.get(a2);
        if (p) p.classList.add('aceso');
        const info = paises[a2];
        if (info) nome(info.nome, info.lat, info.lng, 'pais-nome');
      }
      const tracos = (c.rotas || []).map(rota);
      nota.style.display = (c.rotas || []).length ? '' : 'none';
      // lugar fechado já ganha o "x" e o nome com "(fechado)": não repete o ponto comum
      const fechados = new Set((c.fechado || []).map(l => `${l.lat},${l.lng}`));
      for (const l of c.marcar || []) if (!fechados.has(`${l.lat},${l.lng}`)) marcar(l);
      for (const l of c.fechado || []) fechar(l);
      if (c.numero) promessas.push(numero(c.numero));
      reposicionar();
      // rotas que se desenham: o traço vai de 1 a 0 (pathLength = 1) por transição de CSS
      const animadas = tracos.filter(Boolean);
      if (animadas.length) {
        for (const tr of animadas) { tr.style.strokeDasharray = '1 1'; tr.style.strokeDashoffset = '1'; }
        desenharTracos(animadas);
        promessas.push(new Promise(resolve => timers.push(setTimeout(resolve, DURACAO_ROTA + 50))));
      }
      return Promise.all(promessas);
    }
    function desenharTracos(tracos) {
      timers.push(requestAnimationFrame(() => {
        for (const tr of tracos) tr.getBoundingClientRect();
        for (const tr of tracos) { tr.style.transition = `stroke-dashoffset ${DURACAO_ROTA}ms ease-in-out`; tr.style.strokeDashoffset = '0'; }
      }));
    }

    /* ---------------------------------------------------------- pontos tocáveis */
    function pontos(lista, aoEscolher) {
      toques.replaceChildren();
      pontosTocaveis = (lista || []).map((p, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'mapa-alvo';
        b.setAttribute('aria-label', `Ponto ${i + 1}`);
        b.setAttribute('aria-pressed', 'false');
        b.dataset.id = p.id;
        const marca = document.createElement('span');
        marca.className = 'mapa-alvo-marca';
        marca.setAttribute('aria-hidden', 'true');
        const rot = document.createElement('span');
        rot.className = 'mapa-alvo-rotulo';
        rot.setAttribute('aria-hidden', 'true');
        rot.textContent = String(i + 1);
        b.append(marca, rot);
        b.addEventListener('click', () => {
          if (b.disabled) return;
          for (const q of pontosTocaveis) q.botao.setAttribute('aria-pressed', String(q.botao === b));
          aoEscolher(p.id);
        });
        toques.append(b);
        return { botao: b, lat: p.lat, lng: p.lng, id: p.id, n: i + 1, sufixo: '' };
      });
      reposicionar();
      return pontosTocaveis.map(p => p.botao);
    }
    function travarPontos() { for (const p of pontosTocaveis) p.botao.disabled = true; }
    function marcarPontos(escolhido, certoId, nomeCerto) {
      for (const p of pontosTocaveis) {
        const rot = p.botao.querySelector('.mapa-alvo-rotulo');
        if (p.id === certoId) {
          p.botao.classList.add('certo');
          rot.textContent = `✓ ${nomeCerto}`;
          p.sufixo = `: ${nomeCerto}, a resposta certa`;
        } else if (p.id === escolhido) {
          p.botao.classList.add('errado');
          rot.textContent = `✗ ${rot.textContent}`;
          p.sufixo = ': sua escolha, errada';
        }
      }
      reposicionar();
    }
    function tirarPontos() { toques.replaceChildren(); pontosTocaveis = []; }

    // o que está desenhado, em palavras (para o leitor de tela): só o que se vê, nunca a nota de roteiro
    function descrever(c) {
      const partes = [];
      const acesos = (c.acender || []).map(a => paises[a] && paises[a].nome).filter(Boolean);
      if (acesos.length) partes.push(`Em destaque: ${acesos.join(', ')}.`);
      const marcados = (c.marcar || []).map(l => l.nome).filter(Boolean);
      if (marcados.length) partes.push(`Marcado: ${marcados.join(', ')}.`);
      const fechados = (c.fechado || []).map(l => l.nome).filter(Boolean);
      if (fechados.length) partes.push(`Fechado: ${fechados.join(', ')}.`);
      if ((c.rotas || []).length) partes.push((c.rotas.length === 1 ? 'Uma rota' : `${c.rotas.length} rotas`) + ' (trajeto ilustrativo).');
      if (c.numero) partes.push(`Número: ${c.numero.simulacao ? 'cerca de ' : ''}${nf.format(c.numero.valor)}${c.numero.sufixo || ''}${c.numero.simulacao ? ' (simulação)' : ''}.`);
      if (pontosTocaveis.length) partes.push(`${pontosTocaveis.length} pontos para tocar.`);
      return partes.join(' ');
    }

    medir();
    return { MUNDO, descrever, reservar, caixaDe, enquadrar, desenhar, limpar, pontos, travarPontos, marcarPontos, tirarPontos, temPais: a2 => caminhoDoPais.has(a2) };
  }

  window.LabMapa = Object.freeze({ criar, MUNDO });
})();
