/*
 * Laboratório · Tocador de unidades: o mapa.
 *
 * SVG próprio, desenhado com topojson-client de dois contornos (ver "Dois contornos", abaixo). Projeção
 * equirretangular com a largura corrigida pelo cosseno da latitude do centro do enquadramento (como
 * atlas/jogo/mapinha.js): o SVG dos países usa graus como unidade (x = longitude, y = -latitude) e
 * preserveAspectRatio="none", e o viewBox fica mais largo por 1/cos(latitude do centro). Assim a câmera é só o
 * viewBox, e animar o viewBox anima a câmera.
 *
 * Por cima, uma segunda camada SVG em pixels da tela (pontos, nomes, rotas, "fechado" e número) e uma camada HTML
 * com os pontos tocáveis (botões de verdade). Ponto e letra têm sempre o mesmo tamanho na tela, qualquer que seja o
 * zoom.
 *
 * Rótulos: uma colocação só, por prioridade (número > fechado > marcado > país aceso > nomes de fundo). Cada rótulo
 * testa posições em volta do seu ponto e fica na primeira que cabe no quadro sem cobrir rótulo ou ponto já colocado
 * (inclusive os tocáveis e o nome deles), a nota "trajeto ilustrativo" nem o que é HTML por cima do mapa
 * (opcoes.evitar: selo, "Fonte", botões do comparar); entre as que cabem, prefere não passar por cima de rota. Os
 * nomes de fundo (camada.nomes) somem se não couberem; os outros nunca somem: sem posição livre, ficam na de menor
 * sobreposição. A colocação roda quando o conteúdo muda e quando a câmera para; durante o voo da câmera os rótulos
 * só acompanham o ponto, com a posição relativa já escolhida. A largura de cada texto é medida uma vez e guardada.
 * Mapa estreito (menos de 360 px): o número usa letra menor. Mapa de celular (menos de 480 px): o nome de lugar
 * fechado usa a forma curta quando
 * lugares.json tem uma (a chave, se ela aparece dentro do nome: "Ormuz" em "Estreito de Ormuz").
 *
 * Desempenho: durante o voo, só ficam no SVG os países que cruzam a vista de partida ou a de chegada (com folga); ao
 * parar, só os que cruzam a vista final com folga. A cada quadro, se a vista sair da região preparada, ela é refeita
 * na hora: nenhum país falta na tela. O recorte vale para as duas camadas de países (abaixo), cada uma com as caixas
 * do próprio contorno.
 *
 * Dois contornos. A camada leve (atlas/vendor/countries-110m.json, 177 países) é montada na criação e serve para tudo
 * o que tem posição: caixaDe, o enquadramento e temPais vêm só dela (e os nomes, pontos e números vêm de
 * lugares.json). A camada detalhada (atlas/lab/vendor/countries-50m.json, 241 países, uns 80 mil pontos) chega
 * depois, por mapa.detalhar(topo), e é montada em fatias de até FATIA_MS no tempo ocioso do navegador (setTimeout onde
 * não há requestIdleCallback), parando durante o voo da câmera; cada país vira um caminho por polígono, para o recorte
 * deixar de fora as ilhas e territórios longe da vista, e a unidade de trabalho de uma fatia é um polígono (o Canadá
 * tem 141). Ela só passa a valer com todos os países montados.
 * Nível de detalhe: a cada aplicar(), vista com altura até LIMIAR_DETALHE (17° de latitude) usa a detalhada e esconde
 * a leve; vista mais aberta usa a leve. Para sair da detalhada a vista precisa passar de 15% acima do limiar: a altura
 * do mapa muda (barra de endereço do celular) e a camada não fica trocando. A troca é só o display das duas, no
 * mesmo passo: nunca as duas, nunca nenhuma. 17°: as vistas do Golfo (8° a 12° de altura num celular de 360 px, até
 * 16° num de 300 px) ganham o contorno detalhado. Medido no navegador: 5 a 7 mil pontos desenhados em 360 px e 6 a
 * 15 mil em 300 px, contra uns 10 mil do mundo na leve. Mais aberto que isso a detalhada pesa demais para celular
 * (16 a 19 mil pontos a 25°, 25 a 47 mil em Suez + Golfo).
 * No voo da câmera, a detalhada só aparece se a partida e a chegada forem as duas de perto; senão o voo inteiro usa
 * a leve e a escolha é feita ao parar, já com o recorte da vista final (num voo do mundo para o Golfo, o recorte do
 * voo é o mundo inteiro: a detalhada entraria com os 80 mil pontos). País aceso pinta nas duas camadas, pelo código
 * (a2) que vem do id numérico. País que só existe no 50m
 * (Bahrein, Kosovo, Somalilândia...) é terra comum: sem nome, sem destaque, não pode ser citado numa tela.
 * Os dois contornos usam a classe "pais" e traço que não escala com o zoom (vector-effect).
 *
 * Antártida fica de fora. Anéis que cruzam a linha de 180° (Rússia, Fiji) são desdobrados para o leste.
 *
 * API: LabMapa.criar(elemento, topo, paises, opcoes) -> mapa
 *   paises: { A2: { num, nome, lat, lng } } (de lugares.json)
 *   opcoes.evitar: () => [elementos HTML por cima do mapa que os rótulos não podem cobrir] (opcional)
 *   mapa.caixaDe(itens)                 itens resolvidos ({ tipo: 'ponto', lat, lng } ou { tipo: 'pais', id }) -> [o, s, l, n]
 *   mapa.enquadrar(caixa, animar)       Promise: anima a câmera até a caixa (na hora com redução de movimento)
 *   mapa.desenhar(camada)               Promise: troca o que está por cima. camada = { marcar, fechado, acender, rotas, numero, nomes }
 *                                         marcar/fechado: [{ id, nome, lat, lng }]; acender: ['BR', ...];
 *                                         rotas: [{ pontos: [{ lat, lng }], estilo, animar }]; numero: { lat, lng, valor, sufixo }
 *                                         nomes: [{ id, texto, lat, lng, tipo: 'pais' | 'lugar' | 'mar' | 'regiao' }] (na ordem de prioridade)
 *   mapa.pontos(lista, aoEscolher)      pontos tocáveis: [{ id, lat, lng }] -> botões "Ponto 1", "Ponto 2"...
 *   mapa.marcarPontos(escolhido, certo, nomeCerto)   depois de conferir: certo e errado, com ícone e nome
 *   mapa.travarPontos()                 os pontos deixam de responder
 *   mapa.detalhar(topo)                 recebe o contorno detalhado (topojson com objects.countries) e o monta em fatias
 *   mapa.MUNDO                          a caixa do mundo
 */
(function () {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const MUNDO = [-170, -56, 180, 78];
  const DURACAO_CAMERA = 700;
  const DURACAO_ROTA = 1100;
  const DURACAO_NUMERO = 900;
  const ESTREITO = 360;          // largura (px) abaixo da qual o número encolhe
  const NOME_CURTO = 480;        // largura (px) abaixo da qual o "fechado" usa o nome curto (todo celular em pé)
  const LIMIAR_DETALHE = 17;     // altura da vista (graus de latitude) até a qual vale o contorno detalhado (ver o cabeçalho)
  const FOLGA_DETALHE = 1.15;    // para sair da detalhada, a altura da vista tem de passar do limiar vezes isto
  const FATIA_MS = 8;            // tempo máximo de cada fatia da montagem do contorno detalhado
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

  function criar(raiz, topo, paises, opcoes) {
    const porNum = new Map(Object.entries(paises || {}).map(([a2, p]) => [String(p.num), a2]));
    const evitar = opcoes && typeof opcoes.evitar === 'function' ? opcoes.evitar : () => [];

    raiz.classList.add('mapa');
    const base = no('svg', { class: 'mapa-base', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' });
    base.append(no('rect', { class: 'mapa-mar', x: -400, y: -100, width: 1000, height: 200 }));
    const gPaises = no('g', { class: 'mapa-paises' });
    base.append(gPaises);
    const sobre = no('svg', { class: 'mapa-sobre', 'aria-hidden': 'true', focusable: 'false' });
    const defs = no('defs');
    const gRotas = no('g'), gFundo = no('g', { class: 'mapa-nomes-fundo' }), gMarcas = no('g'), gNomes = no('g');
    sobre.append(defs, gRotas, gFundo, gMarcas, gNomes);
    const nota = no('text', { class: 'mapa-nota' }, 'trajeto ilustrativo');
    sobre.append(nota);
    const toques = document.createElement('div');
    toques.className = 'mapa-toques';
    raiz.append(base, sobre, toques);

    /* ---------------------------------------------------------- países
     * Duas camadas: a leve (110m, montada já) e a detalhada (50m, montada em fatias depois, por mapa.detalhar). Só
     * uma aparece por vez (ver "escolherCamada"). Caixas e enquadramento vêm sempre da leve. */
    const caixaDoPais = new Map();
    // um país desenhado: partes [{ d, o, s, l, n }], cada uma com o caminho e a caixa (graus) do próprio contorno.
    // separar = false: uma parte só, o país inteiro (camada leve). separar = true: uma parte por polígono (camada
    // detalhada), para o recorte deixar de fora as ilhas e territórios longe da vista (Alasca, Havaí, Guiana Francesa,
    // Reunião...), que no contorno detalhado pesam muito. Vazio se não houver o que desenhar.
    function contornoDe(f, casas, separar) {
      if (!f || !f.geometry || String(f.id) === '010') return [];   // Antártida
      const g = f.geometry;
      const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
      const k = Math.pow(10, casas);
      const r = v => Math.round(v * k) / k;
      const partes = [];
      let parte = null;
      for (const poly of polys) {
        if (!parte || separar) { parte = { d: '', o: Infinity, s: Infinity, l: -Infinity, n: -Infinity }; partes.push(parte); }
        for (const anel0 of poly) {
          const anel = desdobrar(anel0);
          // pontos que, arredondados, caem no mesmo lugar do anterior não entram (caminho menor, mesmo desenho)
          const pts = [];
          let ax = NaN, ay = NaN;
          for (const [lng, lat] of anel) {
            const x = r(lng), y = r(-lat);
            if (x !== ax || y !== ay) { pts.push(`${x} ${y}`); ax = x; ay = y; }
            parte.o = Math.min(parte.o, lng); parte.l = Math.max(parte.l, lng); parte.s = Math.min(parte.s, lat); parte.n = Math.max(parte.n, lat);
          }
          if (pts.length >= 3) parte.d += `M${pts.join('L')}Z`;
        }
      }
      return partes.filter(p => p.d);
    }
    const novoCaminho = (d, a2) => no('path', { d, class: 'pais', 'fill-rule': 'evenodd', 'vector-effect': 'non-scaling-stroke', 'data-a2': a2 });
    // guarda o caminho na lista do recorte e, se o país tem código, entre os caminhos dele (para acender)
    function guardar(camada, a2, p, c, ve) {
      camada.lista.push({ p, o: c.o, s: c.s, l: c.l, n: c.n, ve });
      if (!a2) return;
      if (!camada.caminho.has(a2)) camada.caminho.set(a2, []);
      camada.caminho.get(a2).push(p);
    }

    // camada: { g, lista: [{ p, o, s, l, n, ve }] (para o recorte), caminho: Map a2 -> [path] (para acender) }
    const leve = { g: gPaises, lista: [], caminho: new Map() };
    const feats = topo && window.topojson ? window.topojson.feature(topo, topo.objects.countries).features : [];
    for (const f of feats) {
      const [c] = contornoDe(f, 1, false);
      if (!c) continue;
      const a2 = porNum.get(String(f.id)) || null;
      const p = novoCaminho(c.d, a2);
      gPaises.append(p);
      guardar(leve, a2, p, c, true);
      if (a2) caixaDoPais.set(a2, [c.o, c.s, c.l, c.n]);
    }
    // camada detalhada: vazia e escondida até mapa.detalhar(topo) terminar de montar
    const gDetalhe = no('g', { class: 'mapa-paises mapa-detalhe' });
    gDetalhe.style.display = 'none';
    base.append(gDetalhe);
    const detalhe = { g: gDetalhe, lista: [], caminho: new Map(), pronta: false, iniciada: false };
    const camadas = [leve, detalhe];
    let usandoDetalhe = false;
    const acesos = new Set();  // países acesos agora (o caminho detalhado montado depois já nasce aceso)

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
    // projeção da câmera atual em pixels, guardada a cada quadro (não refeita para cada ponto)
    let px = { x: 0, y: 0, sx: 1, sy: 1 };
    function projetar(lat, lng) { return [(lng - px.x) * px.sx, (-lat - px.y) * px.sy]; }

    // países longe da vista ficam fora do desenho; "regiao" é a caixa [o, s, l, n] (graus) em que todos os países que
    // a cruzam estão visíveis
    let regiao = null;
    const caixaDaVista = (v, folga) => {
      const fx = v.w * folga + 3, fy = v.h * folga + 3;
      return [v.x - fx, -(v.y + v.h) - fy, v.x + v.w + fx, -v.y + fy];
    };
    const contem = (a, b) => !!a && b[0] >= a[0] && b[1] >= a[1] && b[2] <= a[2] && b[3] <= a[3];
    const uniao = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
    const cruza = (c, caixa) => c.o <= caixa[2] && c.l >= caixa[0] && c.s <= caixa[3] && c.n >= caixa[1];
    // o recorte vale para as duas camadas (a escondida também), para a troca de camada nunca mostrar buraco
    function recortar(caixa) {
      regiao = caixa;
      for (const cp of camadas) {
        for (const c of cp.lista) {
          const ve = cruza(c, caixa);
          if (ve !== c.ve) { c.ve = ve; c.p.style.display = ve ? '' : 'none'; }
        }
      }
    }
    // nível de detalhe: vista de perto (altura até LIMIAR_DETALHE graus) usa a camada detalhada, se ela já estiver
    // montada; senão, a leve. Quem já está na detalhada só sai acima do limiar com folga. "vooNaLeve": voo que passa
    // por vista aberta usa a leve do começo ao fim (ver o cabeçalho). Só muda o display das duas camadas, no mesmo
    // passo: nunca as duas, nunca nenhuma.
    let vooNaLeve = false;
    function escolherCamada() {
      const usar = detalhe.pronta && !vooNaLeve && !!cam && cam.h <= LIMIAR_DETALHE * (usandoDetalhe ? FOLGA_DETALHE : 1);
      if (usar === usandoDetalhe) return;
      usandoDetalhe = usar;
      gDetalhe.style.display = usar ? '' : 'none';
      gPaises.style.display = usar ? 'none' : '';
    }

    function aplicar() {
      if (!cam || !W || !H) return;
      const v = vista(cam);
      px = { x: v.x, y: v.y, sx: W / v.w, sy: H / v.h };
      // rede de segurança: se a vista sair da região preparada, refaz já (nenhum país falta na tela, em nenhuma camada)
      if (!contem(regiao, caixaDaVista(v, 0))) recortar(caixaDaVista(v, 0.25));
      escolherCamada();
      base.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`);
      reposicionar();
    }

    /* ---------------------------------------------------------- contorno detalhado, em fatias
     * Cada fatia monta países até gastar FATIA_MS (no tempo ocioso do navegador, ou num setTimeout onde não houver
     * requestIdleCallback). O caminho nasce com o recorte da região atual e, se o país estiver aceso, já aceso. A
     * camada só passa a valer (detalhe.pronta) com todos os países montados; até lá vale a leve. Qualquer erro no
     * meio: a camada detalhada é descartada e o mapa segue com a leve, sem aviso. */
    function detalhar(topo50) {
      if (detalhe.iniciada) return;
      const geoms = topo50 && topo50.objects && topo50.objects.countries && Array.isArray(topo50.objects.countries.geometries)
        ? topo50.objects.countries.geometries : null;
      if (!geoms || !window.topojson) return;
      detalhe.iniciada = true;
      let i = 0, k = 0;   // país e polígono dele em que a montagem está
      const ocioso = typeof window.requestIdleCallback === 'function';
      const agendar = () => ocioso ? window.requestIdleCallback(fatia, { timeout: 400 }) : setTimeout(fatia, 16);
      const descartar = () => { detalhe.lista = []; detalhe.caminho.clear(); gDetalhe.replaceChildren(); };
      function fatia(prazo) {
        // câmera voando: espera o voo acabar
        if (animacao) { setTimeout(agendar, 120); return; }
        const fim = performance.now() + (prazo && typeof prazo.timeRemaining === 'function' ? Math.max(4, Math.min(FATIA_MS, prazo.timeRemaining())) : FATIA_MS);
        try {
          do {
            const geom = geoms[i];
            // um polígono por vez: o prazo da fatia é conferido entre os polígonos de um mesmo país
            const polis = !geom ? [] : geom.type === 'MultiPolygon' ? geom.arcs : geom.type === 'Polygon' ? [geom.arcs] : [];
            if (k >= polis.length) { i++; k = 0; continue; }
            // país sem id no 50m (Somalilândia, Kosovo, Chipre do Norte...): terra comum, sem nome nem destaque
            const a2 = geom.id != null ? porNum.get(String(geom.id)) || null : null;
            const poli = window.topojson.feature(topo50, { type: 'Polygon', arcs: polis[k++], id: geom.id });
            for (const c of contornoDe(poli, 2, true)) {
              const p = novoCaminho(c.d, a2);
              const ve = !regiao || cruza(c, regiao);
              if (!ve) p.style.display = 'none';
              if (a2 && acesos.has(a2)) p.classList.add('aceso');
              gDetalhe.append(p);
              guardar(detalhe, a2, p, c, ve);
            }
          } while (i < geoms.length && performance.now() < fim);
        } catch {
          descartar();
          return;
        }
        if (i < geoms.length) { agendar(); return; }
        detalhe.pronta = true;
        // a vista pode ter saído da região preparada enquanto a camada era montada: confere antes de trocar
        if (cam && W && H && !contem(regiao, caixaDaVista(vista(cam), 0))) recortar(caixaDaVista(vista(cam), 0.25));
        escolherCamada();
      }
      agendar();
    }
    // tamanho do mapa: só refaz quando muda. A altura do mapa anima e o observador avisa a cada quadro dessa
    // transição: a colocação dos rótulos espera o tamanho parar de mudar (até lá, eles só acompanham os pontos)
    let colocacaoPendente = 0;
    function agendarColocacao() {
      clearTimeout(colocacaoPendente);
      colocacaoPendente = setTimeout(() => { colocacaoPendente = 0; if (!animacao) colocar(); }, 120);
    }
    function medir() {
      const r = raiz.getBoundingClientRect();
      const w = Math.round(r.width), h = Math.round(r.height);
      if (!w || !h) return false;
      if (w === W && h === H && cam) return true;
      W = w; H = h;
      sobre.setAttribute('viewBox', `0 0 ${W} ${H}`);
      sobre.classList.toggle('estreito', W < ESTREITO);
      if (!animacao) cam = camDaCaixa(ultimaCaixa);
      aplicar();
      if (!animacao) agendarColocacao();
      return true;
    }
    if ('ResizeObserver' in window) new ResizeObserver(() => medir()).observe(raiz);
    else addEventListener('resize', medir);

    function pararCamera() {
      if (animacao) cancelAnimationFrame(animacao);
      animacao = 0;
      if (fimDaAnimacao) { const f = fimDaAnimacao; fimDaAnimacao = null; f(); }
    }
    // câmera parada: só os países perto da vista final, e os rótulos colocados de novo
    function aoParar() {
      vooNaLeve = false;
      if (cam && W && H) { recortar(caixaDaVista(vista(cam), 0.25)); escolherCamada(); }
      colocar();
    }
    function enquadrar(caixa, animar) {
      pararCamera();
      ultimaCaixa = caixa || MUNDO;
      if (!W || !H) { if (!medir()) return Promise.resolve(); }
      const alvo = camDaCaixa(ultimaCaixa);
      if (!animar || !cam || reduzir()) { cam = alvo; aplicar(); aoParar(); return Promise.resolve(); }
      const de = { ...cam };
      const caixaDoVoo = ultimaCaixa;
      if (Math.abs(de.cx - alvo.cx) < 0.01 && Math.abs(de.cy - alvo.cy) < 0.01 && Math.abs(de.h - alvo.h) < 0.01) { aoParar(); return Promise.resolve(); }
      // voo que começa ou termina numa vista aberta: a leve do começo ao fim (a escolha volta em aoParar)
      vooNaLeve = Math.max(de.h, alvo.h) > LIMIAR_DETALHE;
      // os rótulos são colocados já para a câmera de chegada: no voo só acompanham o ponto, e chegam no lugar
      // (colocados com a câmera de partida, um ponto ainda fora do quadro arrastaria o rótulo longe dele)
      cam = alvo; aplicar(); colocar();
      cam = { ...de }; aplicar();
      // durante o voo: os países que cruzam a vista de partida ou a de chegada (as do meio ficam entre as duas)
      recortar(uniao(caixaDaVista(vista(de), 0.2), caixaDaVista(vista(alvo), 0.2)));
      const t0 = performance.now();
      return new Promise(resolve => {
        fimDaAnimacao = resolve;
        const passo = agora => {
          const t = Math.min(1, (agora - t0) / DURACAO_CAMERA), e = suave(t);
          const alvo = camDaCaixa(caixaDoVoo);   // refeito a cada quadro: o mapa pode mudar de altura durante o voo
          cam = { cx: de.cx + (alvo.cx - de.cx) * e, cy: de.cy + (alvo.cy - de.cy) * e, h: de.h * Math.pow(alvo.h / de.h, e) };
          aplicar();
          if (t < 1) animacao = requestAnimationFrame(passo);
          else {
            animacao = 0;
            aoParar();
            const f = fimDaAnimacao; fimDaAnimacao = null; if (f) f();
          }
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
    let itens = [];            // { atualizar() } de pontos e rotas, refeito a cada quadro
    let marcas = [];           // pontos desenhados (obstáculos dos rótulos): { lat, lng, raio }
    let rotulos = [];          // rótulos, na ordem de prioridade (ver "colocar")
    let rotasDesenhadas = [];  // [[{ lat, lng }]]: para os rótulos evitarem passar por cima
    let pontosTocaveis = [];   // { botao, lat, lng }
    let timers = [];
    const medidas = new Map(); // largura medida de cada texto, por tamanho e classe

    function limpar() {
      for (const t of timers) { clearTimeout(t); cancelAnimationFrame(t); }
      timers = [];
      itens = []; marcas = []; rotulos = []; rotasDesenhadas = [];
      defs.replaceChildren(); gRotas.replaceChildren(); gFundo.replaceChildren(); gMarcas.replaceChildren(); gNomes.replaceChildren();
      for (const a2 of acesos) for (const cp of camadas) for (const p of cp.caminho.get(a2) || []) p.classList.remove('aceso');
      acesos.clear();
    }
    // largura do texto: medida uma vez (só quando o elemento já mostra esse texto) e guardada
    function larguraDe(el, texto, tamanho, classe, fator) {
      const chave = `${classe}|${tamanho}|${texto}`;
      if (medidas.has(chave)) return medidas.get(chave);
      let l = 0;
      if (el.textContent === texto) { try { l = el.getComputedTextLength(); } catch { l = 0; } }
      if (l > 0) { medidas.set(chave, l); return l; }
      return larguraDoTexto(texto, tamanho) * (fator || 1.1);
    }

    function reposicionar() {
      if (!cam || !W || !H) return;
      nota.setAttribute('x', 8); nota.setAttribute('y', Math.max(14, H - 10));
      for (const it of itens) it.atualizar();
      for (const r of rotulos) if (r.visivel) moverRotulo(r);
      for (const p of pontosTocaveis) {
        const [x, y] = projetar(p.lat, p.lng);
        p.botao.style.left = `${f1(x)}px`;
        p.botao.style.top = `${f1(y)}px`;
        p.botao.classList.toggle('rotulo-esquerda', x > W * 0.55);
      }
    }
    // durante o voo, o rótulo só acompanha o ponto (posição relativa escolhida na última colocação)
    function moverRotulo(r) {
      const [x, y] = projetar(r.lat, r.lng);
      const bx = x + r.dx, by = y + r.dy;
      r.el.setAttribute('x', f1(bx));
      r.el.setAttribute('y', f1(by + r.linha));
      if (r.selo) { r.selo.setAttribute('x', f1(bx)); r.selo.setAttribute('y', f1(by + r.linha + r.tamanho * 0.75 + 4)); }
      if (r.ponto) { r.ponto.setAttribute('cx', f1(x)); r.ponto.setAttribute('cy', f1(y)); }
    }

    // posição no quadro, em palavras, para o nome acessível dos pontos tocáveis (sem dizer o lugar)
    function rumoNoQuadro(x, y) {
      const v = y < H / 3 ? 'norte' : y > 2 * H / 3 ? 'sul' : '';
      const h = x < W / 3 ? 'oeste' : x > 2 * W / 3 ? 'leste' : '';
      if (!v && !h) return 'no centro';
      if (v && h) return `a ${{ norteoeste: 'noroeste', norteleste: 'nordeste', suloeste: 'sudoeste', sulleste: 'sudeste' }[v + h]}`;
      return v ? `ao ${v}` : `a ${h}`;
    }

    /* ---------------------------------------------------------- rótulos
     * Um rótulo: { el, lat, lng, tipo, essencial, tamanho, classe, textos: { longo, curto }, afastar, modo,
     *              selo, ponto, dx, dy, linha, visivel }
     * modo: 'lado' (ao lado de um ponto: direita, esquerda, acima, abaixo, diagonais), 'centro' (centrado no ponto e
     * depois em volta) ou 'numero' (acima, abaixo, direita, esquerda). */
    function novoRotulo(r) {
      const el = no('text', { class: r.classe, 'text-anchor': 'start', visibility: 'hidden' }, r.textos.longo);
      (r.essencial ? gNomes : gFundo).append(el);
      const rot = { dx: 0, dy: 0, linha: 0, visivel: false, ...r, el };
      rotulos.push(rot);
      return rot;
    }
    function posicoes(r, x, y, w, h) {
      const a = r.afastar;
      if (r.modo === 'numero') return [[x - w / 2, y - a - h], [x - w / 2, y + a], [x + a + 4, y - h / 2], [x - a - 4 - w, y - h / 2]];
      const lado = [
        [x + a, y - h / 2], [x - a - w, y - h / 2], [x - w / 2, y - a - h], [x - w / 2, y + a],
        [x + 4, y - a - h], [x + 4, y + a], [x - 4 - w, y - a - h], [x - 4 - w, y + a],
      ];
      if (r.modo === 'lado') return lado;
      return [[x - w / 2, y - h / 2], [x - w / 2, y - h * 1.5 - 2], [x - w / 2, y + h / 2 + 2], [x + 6, y - h / 2], [x - 6 - w, y - h / 2],
        [x - w / 2, y - h * 2.5 - 4], [x - w / 2, y + h * 1.5 + 4]];
    }
    const sobreposicao = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));

    // a colocação de todos os rótulos, por prioridade. Roda quando o conteúdo muda e quando a câmera para.
    function colocar() {
      if (!cam || !W || !H) return;
      reposicionar();
      const estreito = W < ESTREITO;
      sobre.classList.toggle('estreito', estreito);
      const ocupados = [];
      const ocupar = (x0, y0, x1, y1) => ocupados.push([x0, y0, x1, y1]);
      // faixas reservadas: nota "trajeto ilustrativo" e o que é HTML por cima do mapa
      if (nota.style.display !== 'none') {
        const ny = Math.max(14, H - 10);
        ocupar(4, ny - 13, 8 + larguraDe(nota, nota.textContent, 14, 'nota', 1) + 4, ny + 5);
      }
      const r0 = raiz.getBoundingClientRect();
      for (const e of evitar()) {
        if (!e || !e.getBoundingClientRect) continue;
        const r = e.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) ocupar(r.left - r0.left - 4, r.top - r0.top - 4, r.right - r0.left + 4, r.bottom - r0.top + 4);
      }
      // pontos: os marcados, os "x" de fechado e os tocáveis (com o rótulo deles, que é HTML)
      for (const m of marcas) { const [x, y] = projetar(m.lat, m.lng); ocupar(x - m.raio, y - m.raio, x + m.raio, y + m.raio); }
      for (const p of pontosTocaveis) {
        const [x, y] = projetar(p.lat, p.lng);
        ocupar(x - 24, y - 24, x + 24, y + 24);
        // o botão tem 44 px centrados no ponto; o rótulo dele ("1", ou o nome depois da resposta) começa (ou termina)
        // a 16 px do ponto, como no CSS
        const rot = p.botao.querySelector('.mapa-alvo-rotulo');
        const larg = larguraDoTexto(rot ? rot.textContent : '', 14) * 1.15 + 18;
        if (x > W * 0.55) ocupar(x - 16 - larg - 4, y - 14, x - 12, y + 14);
        else ocupar(x + 12, y - 14, x + 16 + larg + 4, y + 14);
        p.botao.setAttribute('aria-label', `Ponto ${p.n}, ${rumoNoQuadro(x, y)}${p.sufixo || ''}`);
      }
      // rotas: amostras a cada ~8 px, para os rótulos preferirem não passar por cima
      const amostras = [];
      for (const pontos of rotasDesenhadas) {
        const ps = pontos.map(p => projetar(p.lat, p.lng));
        for (let i = 1; i < ps.length; i++) {
          const [x0, y0] = ps[i - 1], [x1, y1] = ps[i];
          const passos = Math.min(200, Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8)));
          for (let k = 0; k <= passos; k++) amostras.push([x0 + (x1 - x0) * k / passos, y0 + (y1 - y0) * k / passos]);
        }
      }
      const naRota = c => { let n = 0; for (const [x, y] of amostras) if (x > c[0] && x < c[2] && y > c[1] && y < c[3]) n++; return n; };

      for (const r of rotulos) {
        // texto do rótulo: o "fechado" usa a forma curta em mapa de celular, se houver
        const texto = W < NOME_CURTO && r.textos.curto ? r.textos.curto : r.textos.longo;
        if (r.el.textContent !== texto && !r.contando) r.el.textContent = texto;
        r.tamanho = r.modo === 'numero' ? (estreito ? 20 : 24) : r.tamanhoBase;
        const w = larguraDe(r.el, r.modo === 'numero' ? r.textos.longo : texto, r.tamanho, r.classe, r.modo === 'numero' ? 1.15 : 1.1);
        const larg = r.selo ? Math.max(w, larguraDe(r.selo, r.selo.textContent, 14, 'selo', 1.1)) : w;
        const alt = r.tamanho + 4 + (r.selo ? 18 : 0);
        const [x, y] = projetar(r.lat, r.lng);
        let melhor = null;
        // o ponto do nome de fundo de passagem também não pode cobrir nada; sem lugar para ele, o nome some junto
        const caixaDoPonto = r.ponto ? [x - 5, y - 5, x + 5, y + 5] : null;
        const pontoLivre = !caixaDoPonto || (caixaDoPonto[0] >= 3 && caixaDoPonto[2] <= W - 3 && caixaDoPonto[1] >= 3 && caixaDoPonto[3] <= H - 3
          && !ocupados.some(o => sobreposicao(caixaDoPonto, o) > 0));
        if (pontoLivre) {
          posicoes(r, x, y, larg, alt).forEach(([cx0, cy0], ordem) => {
            let bx = cx0, by = cy0, desvio = 0;
            if (r.essencial) {
              // o rótulo principal nunca sai do quadro: a posição é empurrada para dentro (e isso custa um pouco)
              const nx = Math.max(6, Math.min(W - 6 - larg, bx)), ny = Math.max(4, Math.min(H - 4 - alt, by));
              desvio = Math.abs(nx - bx) + Math.abs(ny - by);
              bx = nx; by = ny;
            } else if (bx < 3 || by < 3 || bx + larg > W - 3 || by + alt > H - 3) return;
            const c = [bx - 2, by - 1, bx + larg + 2, by + alt + 1];
            let duro = 0;
            for (const o of ocupados) duro += sobreposicao(c, o);
            if (!r.essencial && duro > 0) return;
            // o número fica acima ou abaixo do ponto: ao lado, tomaria o lugar do nome do próprio ponto
            const lado = r.modo === 'numero' && ordem >= 2 ? 50 : 0;
            const custo = duro > 0 ? 1e6 + duro + lado : naRota(c) + desvio / 30 + lado;
            if (!melhor || custo < melhor.custo - 1e-9 || (Math.abs(custo - melhor.custo) < 1e-9 && ordem < melhor.ordem)) melhor = { bx, by, c, custo, ordem };
          });
        }
        r.visivel = !!melhor;
        r.el.setAttribute('visibility', r.visivel ? 'visible' : 'hidden');
        if (r.selo) r.selo.setAttribute('visibility', r.visivel ? 'visible' : 'hidden');
        if (r.ponto) r.ponto.setAttribute('visibility', r.visivel ? 'visible' : 'hidden');
        if (!melhor) continue;
        r.dx = melhor.bx - x; r.dy = melhor.by - y;
        r.linha = r.tamanho * 0.82 + 1;   // linha de base, a partir do alto da caixa
        // número largo cujo texto ainda sobe: alinhado à esquerda da caixa da largura final (não pula)
        moverRotulo(r);
        ocupados.push(melhor.c);
        if (caixaDoPonto) ocupados.push(caixaDoPonto);
      }
    }

    function marcar(l) {
      const c = no('circle', { class: 'mapa-ponto', r: 5 });
      gMarcas.append(c);
      itens.push({ atualizar() { const [x, y] = projetar(l.lat, l.lng); c.setAttribute('cx', f1(x)); c.setAttribute('cy', f1(y)); } });
      marcas.push({ lat: l.lat, lng: l.lng, raio: 8 });
    }
    function fechar(l) {
      const g = no('g', { class: 'mapa-fechado' });
      g.append(no('circle', { r: 11 }), no('path', { d: 'M-6 -6L6 6M6 -6L-6 6' }));
      gMarcas.append(g);
      itens.push({ atualizar() { const [x, y] = projetar(l.lat, l.lng); g.setAttribute('transform', `translate(${f1(x)} ${f1(y)})`); } });
      marcas.push({ lat: l.lat, lng: l.lng, raio: 14 });
    }
    // forma curta do nome: só a chave de lugares.json, e só se ela aparece dentro do nome ("Ormuz" em "Estreito de Ormuz")
    const nomeCurto = l => typeof l.id === 'string' && l.id !== l.nome && typeof l.nome === 'string' && l.nome.includes(l.id) ? l.id : null;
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
      rotasDesenhadas.push(r.pontos);
      itens.push({ atualizar() {
        const d = curva(r.pontos.map(p => projetar(p.lat, p.lng)));
        for (const c of caminhos) c.setAttribute('d', d);
      } });
      return traco;
    }
    function numero(nm) {
      const final = `${nm.simulacao ? '≈ ' : ''}${nf.format(nm.valor)}${nm.sufixo || ''}`;
      const r = novoRotulo({ lat: nm.lat, lng: nm.lng, essencial: true, modo: 'numero', classe: 'mapa-numero', tamanhoBase: 24,
        tamanho: W < ESTREITO ? 20 : 24, textos: { longo: final, curto: null }, afastar: 14 });
      if (nm.simulacao) {
        r.selo = no('text', { class: 'mapa-numero-selo', 'text-anchor': 'start', visibility: 'hidden' }, '≈ simulação');
        gNomes.append(r.selo);
      }
      // a largura do texto final segura a posição enquanto o número sobe: medida antes de começar a contar
      larguraDe(r.el, final, r.tamanho, r.classe);
      const escrever = v => { r.el.textContent = `${nm.simulacao ? '≈ ' : ''}${nf.format(v)}${nm.sufixo || ''}`; };
      if (reduzir()) return Promise.resolve();
      r.contando = true;
      escrever(0);
      return new Promise(resolve => {
        const t0 = performance.now();
        const passo = agora => {
          const k = Math.min(1, (agora - t0) / DURACAO_NUMERO);
          const v = nm.valor * suave(k);
          escrever(Number.isInteger(nm.valor) ? Math.round(v) : Math.round(v * 10) / 10);
          if (k < 1) timers.push(requestAnimationFrame(passo)); else { r.contando = false; r.el.textContent = final; resolve(); }
        };
        timers.push(requestAnimationFrame(passo));
      });
    }

    function desenhar(camada) {
      limpar();
      const c = camada || {};
      const promessas = [];
      const tracos = (c.rotas || []).map(rota);
      nota.style.display = (c.rotas || []).length ? '' : 'none';
      // lugar fechado já ganha o "x" e o nome com "(fechado)": não repete o ponto comum
      const fechados = new Set((c.fechado || []).map(l => `${l.lat},${l.lng}`));
      const marcados = (c.marcar || []).filter(l => !fechados.has(`${l.lat},${l.lng}`));
      for (const l of marcados) marcar(l);
      for (const l of c.fechado || []) fechar(l);
      // rótulos, na ordem de prioridade: número > fechado > marcado > país aceso > nomes de fundo
      if (c.numero) promessas.push(numero(c.numero));
      for (const l of c.fechado || []) {
        const curto = nomeCurto(l);
        novoRotulo({ lat: l.lat, lng: l.lng, essencial: true, modo: 'lado', classe: 'mapa-nome fechado', tamanhoBase: 14, tamanho: 14,
          textos: { longo: `${l.nome} (fechado)`, curto: curto ? `${curto} (fechado)` : null }, afastar: 17 });
      }
      for (const l of marcados) {
        novoRotulo({ lat: l.lat, lng: l.lng, essencial: true, modo: 'lado', classe: 'mapa-nome', tamanhoBase: 14, tamanho: 14,
          textos: { longo: l.nome, curto: null }, afastar: 10 });
      }
      for (const a2 of c.acender || []) {
        // aceso nas duas camadas (pelo id numérico, via a2): a troca de camada não apaga o destaque
        acesos.add(a2);
        for (const cp of camadas) for (const p of cp.caminho.get(a2) || []) p.classList.add('aceso');
        const info = paises[a2];
        if (info) novoRotulo({ lat: info.lat, lng: info.lng, essencial: true, modo: 'centro', classe: 'mapa-nome pais-nome', tamanhoBase: 14, tamanho: 14,
          textos: { longo: info.nome, curto: null }, afastar: 9 });
      }
      // nomes de fundo: o que já tem nome (marcado, aceso ou fechado) não ganha outro
      const jaTemNome = new Set([...(c.acender || []), ...(c.marcar || []).map(l => l.id), ...(c.fechado || []).map(l => l.id)].filter(Boolean));
      const comNome = new Set([...(c.marcar || []), ...(c.fechado || [])].map(l => `${l.lat},${l.lng}`));
      const vistos = new Set();
      for (const n of c.nomes || []) {
        if (!n || typeof n.lat !== 'number' || typeof n.lng !== 'number' || !n.texto) continue;
        if (jaTemNome.has(n.id) || vistos.has(n.id) || (n.tipo !== 'mar' && n.tipo !== 'regiao' && comNome.has(`${n.lat},${n.lng}`))) continue;
        vistos.add(n.id);
        const tipo = ['pais', 'lugar', 'mar', 'regiao'].includes(n.tipo) ? n.tipo : 'regiao';
        const r = novoRotulo({ lat: n.lat, lng: n.lng, essencial: false, modo: tipo === 'lugar' ? 'lado' : 'centro',
          classe: `mapa-fundo mapa-fundo-${tipo}`, tamanhoBase: tipo === 'mar' ? 13 : 12, tamanho: tipo === 'mar' ? 13 : 12,
          textos: { longo: n.texto, curto: null }, afastar: 7 });
        // passagem (lugar com ponto) ganha um ponto pequeno, para o nome ter onde se apoiar
        if (tipo === 'lugar') { r.ponto = no('circle', { class: 'mapa-fundo-ponto', r: 3, visibility: 'hidden' }); gFundo.prepend(r.ponto); }
      }
      reposicionar();
      colocar();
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
      colocar();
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
      colocar();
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
    return { MUNDO, descrever, reservar, caixaDe, enquadrar, desenhar, limpar, pontos, travarPontos, marcarPontos, tirarPontos, detalhar,
      temPais: a2 => leve.caminho.has(a2) };
  }

  window.LabMapa = Object.freeze({ criar, MUNDO });
})();
