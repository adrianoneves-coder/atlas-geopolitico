/*
 * Laboratório · Tocador de unidades: o mapa.
 *
 * Desenho em canvas 2D. Motivo: o Samsung Internet com tema escuro (versão 31, Android) repinta por conta própria
 * as cores escuras de forma e de texto dentro de SVG (a terra fica cinza-claro, o halo escuro dos nomes fica branco)
 * e ignora color-scheme: dark. Canvas ele não repinta (atlas/lab/cores/index.html, variante D). Por isso nenhum SVG
 * pinta o mapa: só canvas, e por cima uma camada HTML com os pontos tocáveis (botões de verdade), cada um com o nome
 * numa ficha branca de letra de tinta. A página é clara e declara "color-scheme: only light" (unidade.css).
 *
 * Duas telas de canvas, uma sobre a outra, do tamanho do mapa, com resolução de devicePixelRatio (teto DPR_MAX = 2):
 *   - .mapa-base: oceano e países. Redesenhada quando a câmera anda, a camada (leve ou detalhada) troca, o recorte
 *     muda ou um país acende ou apaga. Leva role="img" e o nome acessível vem do texto que o tocador escreve para o
 *     leitor de tela (opcoes.descricao, ver a API).
 *   - .mapa-sobre: rotas, pontos, "fechado", nomes com halo, número e a nota "trajeto ilustrativo". Redesenhada quando
 *     a câmera anda ou o conteúdo muda, e a cada quadro enquanto uma rota se desenha ou o número sobe.
 * Nada roda em laço permanente: quem muda algo marca a tela como suja e um requestAnimationFrame só a redesenha
 * ("sujar"), no máximo uma vez por quadro. O voo da câmera e o tamanho que muda desenham na hora ("pintar"): o canvas
 * não fica um quadro atrás dos botões HTML, e o canvas redimensionado (que se apaga) não chega vazio à tela. As cores vêm das variáveis de unidade.css, lidas uma vez na criação (visual claro: mar
 * azul-escuro, terra verde-clara, país marcado em laranja com um alfinete de tinta, letra de tinta com halo branco).
 *
 * Projeção equirretangular com a largura corrigida pelo cosseno da latitude do centro do enquadramento (como
 * atlas/jogo/mapinha.js): cada país é guardado como Path2D em graus (x = longitude, y = -latitude), uma vez só, e a
 * câmera é a transformação do contexto (escala diferente em x e em y, que faz a correção do cosseno). O contorno dos
 * países tem espessura constante na tela: os caminhos visíveis são juntados num Path2D em graus (refeito só quando o
 * recorte ou a camada mudam) e, a cada desenho, copiados com a matriz da câmera (addPath) e traçados sem
 * transformação. Ponto e letra têm sempre o mesmo tamanho na tela, qualquer que seja o zoom.
 *
 * Rótulos: uma colocação só, por prioridade (número > fechado > marcado > país aceso > nomes de fundo). Cada rótulo
 * testa posições em volta do seu ponto e fica na primeira que cabe no quadro sem cobrir rótulo ou ponto já colocado
 * (inclusive os tocáveis e o nome deles), a nota "trajeto ilustrativo" nem o que é HTML por cima do mapa
 * (opcoes.evitar: selo, "Fonte", botões do comparar); entre as que cabem, prefere não passar por cima de rota. Os
 * nomes de fundo (camada.nomes) somem se não couberem; os outros nunca somem: sem posição livre, ficam na de menor
 * sobreposição. A colocação roda quando o conteúdo muda e quando a câmera para; durante o voo da câmera os rótulos
 * só acompanham o ponto, com a posição relativa já escolhida. A largura de cada texto é medida com measureText uma vez
 * e guardada.
 * Mapa estreito (menos de 360 px): o número usa letra menor. Mapa de celular (menos de 480 px): o nome de lugar
 * fechado usa a forma curta quando lugares.json tem uma (a chave, se ela aparece dentro do nome: "Ormuz" em
 * "Estreito de Ormuz").
 *
 * Desempenho: durante o voo, só se desenham os países que cruzam a vista de partida ou a de chegada (com folga); ao
 * parar, só os que cruzam a vista final com folga. A cada quadro, se a vista sair da região preparada, ela é refeita
 * na hora: nenhum país falta na tela. O recorte vale para as duas camadas de países (abaixo), cada uma com as caixas
 * do próprio contorno.
 *
 * Dois contornos. A camada leve (atlas/vendor/countries-110m.json, 177 países) é montada na criação e serve para tudo
 * o que tem posição: caixaDe, o enquadramento e temPais vêm só dela (e os nomes, pontos e números vêm de
 * lugares.json). A camada detalhada (atlas/lab/vendor/countries-50m.json, 241 países, uns 80 mil pontos) chega
 * depois, por mapa.detalhar(topo), e é montada em fatias de até FATIA_MS no tempo ocioso do navegador (setTimeout onde
 * não há requestIdleCallback), parando durante o voo da câmera; cada país vira um Path2D por polígono, para o recorte
 * deixar de fora as ilhas e territórios longe da vista, e a unidade de trabalho de uma fatia é um polígono (o Canadá
 * tem 141). Ela só passa a valer com todos os países montados. Na camada leve, um Path2D por país.
 * Nível de detalhe: a cada aplicar(), vista com altura até LIMIAR_DETALHE (17° de latitude) usa a detalhada; vista
 * mais aberta usa a leve. Para sair da detalhada a vista precisa passar de 15% acima do limiar: a altura do mapa muda
 * (barra de endereço do celular) e a camada não fica trocando. Só uma das duas é desenhada por vez, nunca nenhuma.
 * 17°: as vistas do Golfo (8° a 12° de altura num celular de 360 px, até 16° num de 300 px) ganham o contorno
 * detalhado. Medido no navegador (no SVG de antes): 5 a 7 mil pontos desenhados em 360 px e 6 a 15 mil em 300 px,
 * contra uns 10 mil do mundo na leve. Mais aberto que isso a detalhada pesa demais para celular (16 a 19 mil pontos a
 * 25°, 25 a 47 mil em Suez + Golfo).
 * No voo da câmera, a detalhada só aparece se a partida e a chegada forem as duas de perto; senão o voo inteiro usa
 * a leve e a escolha é feita ao parar, já com o recorte da vista final (num voo do mundo para o Golfo, o recorte do
 * voo é o mundo inteiro: a detalhada entraria com os 80 mil pontos). País aceso pinta nas duas camadas, pelo código
 * (a2) que vem do id numérico, e acende (e apaga) em DURACAO_ACESO, como a transição de cor de antes. País que só
 * existe no 50m (Bahrein, Kosovo, Somalilândia...) é terra comum: sem nome, sem destaque, não pode ser citado numa tela.
 *
 * Antártida fica de fora. Anéis que cruzam a linha de 180° (Rússia, Fiji) são desdobrados para o leste.
 *
 * API: LabMapa.criar(elemento, topo, paises, opcoes) -> mapa
 *   paises: { A2: { num, nome, lat, lng } } (de lugares.json)
 *   opcoes.evitar: () => [elementos HTML por cima do mapa que os rótulos não podem cobrir] (opcional)
 *   opcoes.descricao: elemento (com id) onde o tocador escreve a descrição do mapa para o leitor de tela (opcional).
 *                     Vira o nome acessível do canvas (aria-labelledby) e sai da leitura como parágrafo solto
 *                     (aria-hidden), para não ser lido duas vezes. Sem ele, o canvas se chama só "Mapa".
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

  const MUNDO = [-170, -56, 180, 78];
  const DURACAO_CAMERA = 700;
  const DURACAO_ROTA = 1100;
  const DURACAO_NUMERO = 900;
  const DURACAO_ACESO = 400;     // país que acende ou apaga (era a transição "fill 400ms ease" do CSS)
  const ESTREITO = 360;          // largura (px) abaixo da qual o número encolhe
  const NOME_CURTO = 480;        // largura (px) abaixo da qual o "fechado" usa o nome curto (todo celular em pé)
  const LIMIAR_DETALHE = 17;     // altura da vista (graus de latitude) até a qual vale o contorno detalhado (ver o cabeçalho)
  const FOLGA_DETALHE = 1.15;    // para sair da detalhada, a altura da vista tem de passar do limiar vezes isto
  const FATIA_MS = 8;            // tempo máximo de cada fatia da montagem do contorno detalhado
  const DPR_MAX = 2;             // teto da densidade de pixels do canvas (mais que isso pesa no celular)
  const FAMILIA = 'system-ui, -apple-system, "Segoe UI", sans-serif';

  const reduzir = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const f1 = v => Math.round(v * 10) / 10;
  const suave = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const nf = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
  const larguraDoTexto = (t, tamanho) => t.length * tamanho * 0.56;   // estimativa (rótulo HTML dos pontos tocáveis)

  // curva de tempo cubic-bezier do CSS (para o país aceso e a rota que se desenha terem o mesmo ritmo de antes)
  function curvaDeTempo(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const X = s => ((ax * s + bx) * s + cx) * s, Y = s => ((ay * s + by) * s + cy) * s;
    return t => {
      if (t <= 0) return 0;
      if (t >= 1) return 1;
      let lo = 0, hi = 1, s = t;
      for (let i = 0; i < 24; i++) {
        const x = X(s);
        if (Math.abs(x - t) < 1e-4) break;
        if (x < t) lo = s; else hi = s;
        s = (lo + hi) / 2;
      }
      return Y(s);
    };
  }
  const ease = curvaDeTempo(0.25, 0.1, 0.25, 1);
  const easeInOut = curvaDeTempo(0.42, 0, 0.58, 1);

  // anel que cruza 180°: as longitudes negativas passam para o lado leste (+360)
  function desdobrar(anel) {
    let salta = false;
    for (let i = 1; i < anel.length; i++) if (Math.abs(anel[i][0] - anel[i - 1][0]) > 180) { salta = true; break; }
    return salta ? anel.map(([lng, lat]) => [lng < 0 ? lng + 360 : lng, lat]) : anel;
  }

  // cores de unidade.css, lidas uma vez (o valor de reserva é o mesmo do CSS)
  function lerCores(el) {
    const cs = getComputedStyle(el);
    const v = (nome, reserva) => (cs.getPropertyValue(nome) || '').trim() || reserva;
    // mar azul-escuro, terra verde-clara, país marcado em laranja (com o alfinete de tinta por cima: a marca não
    // depende da cor). Letra de tinta com halo branco, que se lê na terra, no mar e no laranja; sobre o mar, o que
    // é só do mar (nome de mar, rota, número) vai em cor clara com contorno de tinta
    return {
      oceano: v('--oceano', '#23527b'), terra: v('--cor-terra', '#a8e06a'), destaque: v('--cor-destaque', '#ef6a3a'),
      tinta: v('--tinta', '#231b33'), papel: v('--papel', '#ffffff'), ponto: v('--cor-ponto', '#fedd2c'),
      uiErrado: v('--ui-errado', '#b3261e'), nomeMar: v('--nome-mar', '#cfe6ff'),
    };
  }
  // cor CSS -> [r, g, b], pela normalização do próprio canvas
  function rgbDe(ctx, cor) {
    ctx.fillStyle = '#000';
    ctx.fillStyle = cor;
    const s = String(ctx.fillStyle);
    if (s[0] === '#') {
      const h = s.length === 4 ? s.slice(1).split('').map(c => c + c).join('') : s.slice(1, 7);
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    }
    const m = s.match(/[\d.]+/g) || [0, 0, 0];
    return [+m[0], +m[1], +m[2]];
  }
  const misturar = (a, b, k) => `rgb(${Math.round(a[0] + (b[0] - a[0]) * k)}, ${Math.round(a[1] + (b[1] - a[1]) * k)}, ${Math.round(a[2] + (b[2] - a[2]) * k)})`;

  function criar(raiz, topo, paises, opcoes) {
    const porNum = new Map(Object.entries(paises || {}).map(([a2, p]) => [String(p.num), a2]));
    const evitar = opcoes && typeof opcoes.evitar === 'function' ? opcoes.evitar : () => [];

    const base = document.createElement('canvas');
    base.className = 'mapa-base';
    const sobre = document.createElement('canvas');
    sobre.className = 'mapa-sobre';
    sobre.setAttribute('aria-hidden', 'true');
    const cb = base.getContext('2d'), cs = sobre.getContext('2d');
    if (!cb || !cs || typeof Path2D !== 'function') throw new Error('sem canvas');
    const toques = document.createElement('div');
    toques.className = 'mapa-toques';
    raiz.classList.add('mapa');
    raiz.append(base, sobre, toques);

    const cor = lerCores(raiz);
    const rgbTerra = rgbDe(cb, cor.terra), rgbDestaque = rgbDe(cb, cor.destaque);
    const temMatriz = typeof DOMMatrix === 'function';
    const temEspaco = 'letterSpacing' in cs;
    // estilos de texto: peso, cor, halo (largura, cor e junta) e espaço entre letras em em. O halo é branco, a não
    // ser que o estilo diga outro ("haloCor"): o nome de fundo de país e de região usa o verde da terra (some nela), o
    // nome de mar usa o azul do mar, e o número e o selo (amarelos) usam a tinta
    const ESTILO = {
      nome: { peso: 700, cor: cor.tinta, halo: 4, junta: 'round' },
      'pais-nome': { peso: 800, cor: cor.tinta, halo: 4, junta: 'round' },
      fechado: { peso: 700, cor: cor.uiErrado, halo: 4, junta: 'round' },
      numero: { peso: 800, cor: cor.ponto, haloCor: cor.tinta, halo: 5, junta: 'round' },
      selo: { peso: 700, cor: cor.ponto, haloCor: cor.tinta, halo: 4, junta: 'round' },
      nota: { peso: 600, cor: cor.tinta, halo: 3, junta: 'round' },
      'fundo-pais': { peso: 600, cor: cor.tinta, haloCor: cor.terra, halo: 3, junta: 'round' },
      'fundo-lugar': { peso: 600, cor: cor.tinta, halo: 3, junta: 'round' },
      'fundo-regiao': { peso: 600, cor: cor.tinta, haloCor: cor.terra, halo: 3, junta: 'round', espaco: 0.04 },
      'fundo-mar': { peso: 500, italico: true, cor: cor.nomeMar, haloCor: cor.oceano, halo: 3, junta: 'round', espaco: 0.02 },
    };
    for (const [id, e] of Object.entries(ESTILO)) e.id = id;
    const fonteDe = (e, tamanho) => `${e.italico ? 'italic ' : ''}${e.peso} ${tamanho}px ${FAMILIA}`;

    /* ---------------------------------------------------------- países
     * Duas camadas: a leve (110m, montada já) e a detalhada (50m, montada em fatias depois, por mapa.detalhar). Só
     * uma é desenhada por vez (ver "escolherCamada"). Caixas e enquadramento vêm sempre da leve. */
    const caixaDoPais = new Map();
    // um país: partes [{ p, o, s, l, n }], cada uma com o Path2D (graus) e a caixa (graus) do próprio contorno.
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
        if (!parte || separar) { parte = { p: new Path2D(), tem: false, o: Infinity, s: Infinity, l: -Infinity, n: -Infinity }; partes.push(parte); }
        for (const anel0 of poly) {
          const anel = desdobrar(anel0);
          // pontos que, arredondados, caem no mesmo lugar do anterior não entram (caminho menor, mesmo desenho)
          const xs = [], ys = [];
          let ax = NaN, ay = NaN;
          for (const [lng, lat] of anel) {
            const x = r(lng), y = r(-lat);
            if (x !== ax || y !== ay) { xs.push(x); ys.push(y); ax = x; ay = y; }
            parte.o = Math.min(parte.o, lng); parte.l = Math.max(parte.l, lng); parte.s = Math.min(parte.s, lat); parte.n = Math.max(parte.n, lat);
          }
          if (xs.length < 3) continue;
          parte.p.moveTo(xs[0], ys[0]);
          for (let i = 1; i < xs.length; i++) parte.p.lineTo(xs[i], ys[i]);
          parte.p.closePath();
          parte.tem = true;
        }
      }
      return partes.filter(p => p.tem);
    }
    // guarda a parte na lista do recorte e, se o país tem código, entre as partes dele
    function guardar(camada, a2, c, ve) {
      const item = { p: c.p, a2, o: c.o, s: c.s, l: c.l, n: c.n, ve };
      camada.lista.push(item);
      if (!a2) return;
      if (!camada.caminho.has(a2)) camada.caminho.set(a2, []);
      camada.caminho.get(a2).push(item);
    }

    // camada: { lista: [{ p, a2, o, s, l, n, ve }] (para o recorte e o desenho), caminho: Map a2 -> [partes] }
    const leve = { lista: [], caminho: new Map() };
    const feats = topo && window.topojson ? window.topojson.feature(topo, topo.objects.countries).features : [];
    for (const f of feats) {
      const [c] = contornoDe(f, 1, false);
      if (!c) continue;
      const a2 = porNum.get(String(f.id)) || null;
      guardar(leve, a2, c, true);
      if (a2) caixaDoPais.set(a2, [c.o, c.s, c.l, c.n]);
    }
    // camada detalhada: vazia e fora do desenho até mapa.detalhar(topo) terminar de montar
    const detalhe = { lista: [], caminho: new Map(), pronta: false, iniciada: false };
    const camadas = [leve, detalhe];
    let usandoDetalhe = false;
    const camadaAtual = () => usandoDetalhe ? detalhe : leve;
    let contornoVisivel = null;   // Path2D (graus) com o contorno das partes visíveis da camada atual

    /* ---------------------------------------------------------- países acesos
     * Cada país aceso (ou apagando) tem um brilho de 0 (terra) a 1 (destaque), que anda em DURACAO_ACESO com a curva
     * "ease" do CSS. Sem movimento (prefers-reduced-motion), muda na hora. */
    const acesos = new Set();     // países acesos agora
    const brilho = new Map();     // a2 -> { de, alvo, t0 }
    function valorBrilho(b, agora, instantaneo) {
      if (instantaneo) return b.alvo;
      return b.de + (b.alvo - b.de) * ease(Math.min(1, (agora - b.t0) / DURACAO_ACESO));
    }
    function mudarBrilho(a2, alvo) {
      const b = brilho.get(a2);
      if (b ? b.alvo === alvo : alvo === 0) return;
      const agora = performance.now();
      brilho.set(a2, { de: b ? valorBrilho(b, agora, reduzir()) : 0, alvo, t0: agora });
      sujar(true, false);
    }

    /* ---------------------------------------------------------- pintura
     * sujar(base, sobre): marca o que precisa ser redesenhado e agenda um quadro. pintar(): desenha já o que está sujo
     * (e cancela o quadro agendado). Animação em curso (país acendendo, rota se desenhando) agenda o quadro seguinte. */
    let escala = 1;               // devicePixelRatio usado (com teto)
    let quadro = 0, sujoBase = false, sujoSobre = false;
    let ultimoQuadro = -1;        // marca de tempo do quadro em que o voo da câmera já pintou
    function sujar(b, s) {
      if (b) sujoBase = true;
      if (s) sujoSobre = true;
      if (!quadro && (sujoBase || sujoSobre)) {
        quadro = requestAnimationFrame(ts => {
          quadro = 0;
          // o voo já pintou neste mesmo quadro: o que sobrou fica para o seguinte (uma pintura por quadro)
          if (ts === ultimoQuadro) sujar(false, false); else pintar();
        });
      }
    }
    function pintar() {
      if (quadro) { cancelAnimationFrame(quadro); quadro = 0; }
      const agora = performance.now();
      let maisBase = false, maisSobre = false;
      if (sujoBase) { sujoBase = false; maisBase = desenharBase(agora); }
      if (sujoSobre) { sujoSobre = false; maisSobre = desenharSobre(agora); }
      if (maisBase || maisSobre) sujar(maisBase, maisSobre);
    }

    // oceano, terra (com os acesos) e o contorno de espessura constante. Devolve true se um país ainda está mudando de cor.
    function desenharBase(agora) {
      cb.setTransform(1, 0, 0, 1, 0, 0);
      cb.fillStyle = cor.oceano;
      cb.fillRect(0, 0, base.width, base.height);
      if (!cam || !W || !H) return false;
      const camada = camadaAtual();
      // câmera: graus -> pixels do canvas
      const a = px.sx * escala, d = px.sy * escala, e = -px.x * px.sx * escala, f = -px.y * px.sy * escala;
      const instantaneo = reduzir();
      let animando = false;
      const cores = new Map();
      for (const [a2, b] of brilho) {
        const fim = instantaneo || agora - b.t0 >= DURACAO_ACESO;
        if (fim && b.alvo === 0) { brilho.delete(a2); continue; }
        if (!fim) animando = true;
        const v = valorBrilho(b, agora, fim);
        if (v > 0) cores.set(a2, v >= 1 ? cor.destaque : misturar(rgbTerra, rgbDestaque, v));
      }
      cb.setTransform(a, 0, 0, d, e, f);
      let atual = cor.terra;
      cb.fillStyle = atual;
      for (const c of camada.lista) {
        if (!c.ve) continue;
        const k = (c.a2 && cores.get(c.a2)) || cor.terra;
        if (k !== atual) { cb.fillStyle = k; atual = k; }
        cb.fill(c.p, 'evenodd');
      }
      // contorno: 0,8 px na tela, qualquer que seja o zoom (era o vector-effect do SVG)
      cb.strokeStyle = cor.oceano;
      cb.lineJoin = 'miter';
      cb.miterLimit = 4;
      if (temMatriz) {
        if (!contornoVisivel) {
          contornoVisivel = new Path2D();
          for (const c of camada.lista) if (c.ve) contornoVisivel.addPath(c.p);
        }
        const tela = new Path2D();
        tela.addPath(contornoVisivel, new DOMMatrix([a, 0, 0, d, e, f]));
        cb.setTransform(1, 0, 0, 1, 0, 0);
        cb.lineWidth = 0.8 * escala;
        cb.stroke(tela);
      } else {
        // sem DOMMatrix: traço com a câmera, espessura compensada pela escala média (quase igual)
        cb.lineWidth = 0.8 * escala / Math.sqrt(Math.abs(a * d));
        for (const c of camada.lista) if (c.ve) cb.stroke(c.p);
        cb.setTransform(1, 0, 0, 1, 0, 0);
      }
      return animando;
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
    // o recorte vale para as duas camadas (a que não está sendo desenhada também), para a troca nunca mostrar buraco
    function recortar(caixa) {
      regiao = caixa;
      let mudou = false;
      for (const cp of camadas) {
        for (const c of cp.lista) {
          const ve = cruza(c, caixa);
          if (ve !== c.ve) { c.ve = ve; mudou = true; }
        }
      }
      if (mudou) { contornoVisivel = null; sujar(true, false); }
    }
    // nível de detalhe: vista de perto (altura até LIMIAR_DETALHE graus) usa a camada detalhada, se ela já estiver
    // montada; senão, a leve. Quem já está na detalhada só sai acima do limiar com folga. "vooNaLeve": voo que passa
    // por vista aberta usa a leve do começo ao fim (ver o cabeçalho). Só uma das duas é desenhada por vez.
    let vooNaLeve = false;
    function escolherCamada() {
      const usar = detalhe.pronta && !vooNaLeve && !!cam && cam.h <= LIMIAR_DETALHE * (usandoDetalhe ? FOLGA_DETALHE : 1);
      if (usar === usandoDetalhe) return;
      usandoDetalhe = usar;
      contornoVisivel = null;
      sujar(true, false);
    }

    function aplicar() {
      if (!cam || !W || !H) return;
      const v = vista(cam);
      px = { x: v.x, y: v.y, sx: W / v.w, sy: H / v.h };
      // rede de segurança: se a vista sair da região preparada, refaz já (nenhum país falta na tela, em nenhuma camada)
      if (!contem(regiao, caixaDaVista(v, 0))) recortar(caixaDaVista(v, 0.25));
      escolherCamada();
      sujar(true, true);
      reposicionar();
    }

    /* ---------------------------------------------------------- contorno detalhado, em fatias
     * Cada fatia monta países até gastar FATIA_MS (no tempo ocioso do navegador, ou num setTimeout onde não houver
     * requestIdleCallback). A parte nasce com o recorte da região atual. A camada só passa a valer (detalhe.pronta)
     * com todos os países montados; até lá vale a leve. Qualquer erro no meio: a camada detalhada é descartada e o
     * mapa segue com a leve, sem aviso. */
    function detalhar(topo50) {
      if (detalhe.iniciada) return;
      const geoms = topo50 && topo50.objects && topo50.objects.countries && Array.isArray(topo50.objects.countries.geometries)
        ? topo50.objects.countries.geometries : null;
      if (!geoms || !window.topojson) return;
      detalhe.iniciada = true;
      let i = 0, k = 0;   // país e polígono dele em que a montagem está
      const ocioso = typeof window.requestIdleCallback === 'function';
      const agendar = () => ocioso ? window.requestIdleCallback(fatia, { timeout: 400 }) : setTimeout(fatia, 16);
      const descartar = () => { detalhe.lista = []; detalhe.caminho.clear(); };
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
            for (const c of contornoDe(poli, 2, true)) guardar(detalhe, a2, c, !regiao || cruza(c, regiao));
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
      const e = Math.min(DPR_MAX, window.devicePixelRatio || 1);
      if (w === W && h === H && e === escala && cam) return true;
      W = w; H = h; escala = e;
      // mudar o tamanho do canvas o apaga: desenha de novo na hora (abaixo), sem esperar um quadro
      for (const c of [base, sobre]) {
        const cw = Math.round(W * escala), ch = Math.round(H * escala);
        if (c.width !== cw) c.width = cw;
        if (c.height !== ch) c.height = ch;
      }
      if (!animacao) cam = camDaCaixa(ultimaCaixa);
      aplicar();
      if (!animacao) agendarColocacao();
      sujar(true, true);
      pintar();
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
          ultimoQuadro = agora;
          pintar();   // no mesmo quadro dos botões HTML, que já se moveram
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
    let marcas = [];           // pontos desenhados (e obstáculos dos rótulos): { lat, lng, raio, tipo: 'ponto' | 'fechado' }
    let rotulos = [];          // rótulos, na ordem de prioridade (ver "colocar")
    let rotas = [];            // { pontos: [{ lat, lng }], tracejada, anima, t0 }
    let notaVisivel = false;   // "trajeto ilustrativo", com rota na tela
    let pontosTocaveis = [];   // { botao, lat, lng }
    let timers = [];
    const NOTA = 'trajeto ilustrativo';
    const SELO = '≈ simulação';
    const medidas = new Map(); // largura medida de cada texto, por estilo e tamanho

    function limpar() {
      for (const t of timers) { clearTimeout(t); cancelAnimationFrame(t); }
      timers = [];
      marcas = []; rotulos = []; rotas = [];
      notaVisivel = false;
      for (const a2 of acesos) mudarBrilho(a2, 0);
      acesos.clear();
      sujar(false, true);
    }
    // largura do texto na tela (com o espaço entre letras do estilo), medida uma vez e guardada
    function larguraDe(texto, estilo, tamanho) {
      const chave = `${estilo.id}|${tamanho}|${texto}`;
      if (medidas.has(chave)) return medidas.get(chave);
      cs.save();
      cs.font = fonteDe(estilo, tamanho);
      if (temEspaco) cs.letterSpacing = '0px';
      let l = cs.measureText(texto).width;
      cs.restore();
      l += (estilo.espaco || 0) * tamanho * Array.from(texto).length;
      medidas.set(chave, l);
      return l;
    }

    function reposicionar() {
      if (!cam || !W || !H) return;
      sujar(false, true);
      for (const p of pontosTocaveis) {
        const [x, y] = projetar(p.lat, p.lng);
        p.botao.style.left = `${f1(x)}px`;
        p.botao.style.top = `${f1(y)}px`;
        p.botao.classList.toggle('rotulo-esquerda', x > W * 0.55);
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

    /* ---------------------------------------------------------- rótulos
     * Um rótulo: { lat, lng, essencial, estilo, tamanho, tamanhoBase, textos: { longo, curto }, texto, afastar, modo,
     *              selo, ponto, contando, dx, dy, linha, visivel }
     * texto é o que aparece agora; selo (só no número de simulação) e ponto (nome de fundo de passagem) são booleanos.
     * Durante o voo, o rótulo só acompanha o ponto: a posição na tela é o ponto projetado mais (dx, dy).
     * modo: 'lado' (ao lado de um ponto: direita, esquerda, acima, abaixo, diagonais), 'centro' (centrado no ponto e
     * depois em volta), 'alfinete' (o nome do país marcado, em volta do alfinete) ou 'numero' (acima, abaixo, direita,
     * esquerda). */
    function novoRotulo(r) {
      const rot = { dx: 0, dy: 0, linha: 0, visivel: false, texto: r.textos.longo, ...r };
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
      // o nome do país marcado foge do alfinete (ponta no ponto, 25 px de altura): embaixo, ao lado da cabeça, em cima
      if (r.modo === 'alfinete') return [[x - w / 2, y + 3], [x + 12, y - 16 - h / 2], [x - 12 - w, y - 16 - h / 2], [x - w / 2, y - 28 - h],
        [x + 6, y + 3], [x - 6 - w, y + 3]];
      return [[x - w / 2, y - h / 2], [x - w / 2, y - h * 1.5 - 2], [x - w / 2, y + h / 2 + 2], [x + 6, y - h / 2], [x - 6 - w, y - h / 2],
        [x - w / 2, y - h * 2.5 - 4], [x - w / 2, y + h * 1.5 + 4]];
    }
    const sobreposicao = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));

    // a colocação de todos os rótulos, por prioridade. Roda quando o conteúdo muda e quando a câmera para.
    function colocar() {
      if (!cam || !W || !H) return;
      reposicionar();
      const estreito = W < ESTREITO;
      const ocupados = [];
      const ocupar = (x0, y0, x1, y1) => ocupados.push([x0, y0, x1, y1]);
      // faixas reservadas: nota "trajeto ilustrativo" e o que é HTML por cima do mapa
      if (notaVisivel) {
        const ny = Math.max(14, H - 10);
        ocupar(4, ny - 13, 8 + larguraDe(NOTA, ESTILO.nota, 14) + 4, ny + 5);
      }
      // o alfinete de cada país marcado: nenhum nome passa por cima dele
      for (const a2 of acesos) {
        const info = paises[a2];
        if (!info) continue;
        const [ax, ay] = projetar(info.lat, info.lng);
        ocupar(ax - 10, ay - 26, ax + 10, ay + 1);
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
      for (const rt of rotas) {
        const ps = rt.pontos.map(p => projetar(p.lat, p.lng));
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
        if (r.texto !== texto && !r.contando) r.texto = texto;
        r.tamanho = r.modo === 'numero' ? (estreito ? 20 : 24) : r.tamanhoBase;
        // o número mede o texto final: a posição não pula enquanto ele sobe
        const w = larguraDe(r.modo === 'numero' ? r.textos.longo : texto, r.estilo, r.tamanho);
        const larg = r.selo ? Math.max(w, larguraDe(SELO, ESTILO.selo, 14)) : w;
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
        if (!melhor) continue;
        r.dx = melhor.bx - x; r.dy = melhor.by - y;
        r.linha = r.tamanho * 0.82 + 1;   // linha de base, a partir do alto da caixa
        ocupados.push(melhor.c);
        if (caixaDoPonto) ocupados.push(caixaDoPonto);
      }
      sujar(false, true);
    }

    function marcar(l) { marcas.push({ lat: l.lat, lng: l.lng, raio: 8, tipo: 'ponto' }); }
    function fechar(l) { marcas.push({ lat: l.lat, lng: l.lng, raio: 14, tipo: 'fechado' }); }
    // forma curta do nome: só a chave de lugares.json, e só se ela aparece dentro do nome ("Ormuz" em "Estreito de Ormuz")
    const nomeCurto = l => typeof l.id === 'string' && l.id !== l.nome && typeof l.nome === 'string' && l.nome.includes(l.id) ? l.id : null;

    /* ---------------------------------------------------------- desenho da camada de cima */
    // curva que passa por todos os pontos (Catmull-Rom convertida em Bézier cúbica): [[p1, c1, c2, p2]]
    function pedacos(ps) {
      const out = [];
      for (let i = 0; i < ps.length - 1; i++) {
        const p0 = ps[i - 1] || ps[i], p1 = ps[i], p2 = ps[i + 1], p3 = ps[i + 2] || p2;
        out.push([p1, [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6], p2]);
      }
      return out;
    }
    function caminhoInteiro(ps) {
      const p = new Path2D();
      p.moveTo(ps[0][0], ps[0][1]);
      if (ps.length < 3) { for (let i = 1; i < ps.length; i++) p.lineTo(ps[i][0], ps[i][1]); return p; }
      for (const [, c1, c2, p2] of pedacos(ps)) p.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], p2[0], p2[1]);
      return p;
    }
    // a mesma curva em segmentos retos, para desenhar só um trecho dela
    function achatar(ps) {
      if (ps.length < 3) return ps;
      const out = [ps[0]];
      for (const [p1, c1, c2, p2] of pedacos(ps)) {
        for (let k = 1; k <= 16; k++) {
          const t = k / 16, u = 1 - t;
          const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
          out.push([a * p1[0] + b * c1[0] + c * c2[0] + d * p2[0], a * p1[1] + b * c1[1] + c * c2[1] + d * p2[1]]);
        }
      }
      return out;
    }
    // trecho da polilinha do começo até o comprimento "ate" (px)
    function trecho(pl, ate) {
      const p = new Path2D();
      p.moveTo(pl[0][0], pl[0][1]);
      let feito = 0;
      for (let i = 1; i < pl.length; i++) {
        const [x0, y0] = pl[i - 1], [x1, y1] = pl[i];
        const seg = Math.hypot(x1 - x0, y1 - y0);
        if (feito + seg >= ate) {
          const k = seg ? (ate - feito) / seg : 0;
          p.lineTo(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k);
          return p;
        }
        p.lineTo(x1, y1);
        feito += seg;
      }
      return p;
    }
    // uma rota: contorno de tinta largo e, por cima, a linha amarela (cheia) ou branca (tracejada). A que se desenha cresce do começo ao fim em
    // DURACAO_ROTA (curva ease-in-out), adiantada 12 px como a máscara de traço largo de antes. Devolve true se ainda cresce.
    function desenharRota(rt, agora) {
      if (rt.pontos.length < 2) return false;
      const ps = rt.pontos.map(p => projetar(p.lat, p.lng));
      let caminho = null, cresce = false;
      if (rt.anima) {
        if (rt.t0 == null) rt.t0 = agora;
        const k = Math.min(1, (agora - rt.t0) / DURACAO_ROTA);
        if (k < 1) {
          const pl = achatar(ps);
          let total = 0;
          for (let i = 1; i < pl.length; i++) total += Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1]);
          const ate = easeInOut(k) * total + 12;
          cresce = true;
          if (ate < total) caminho = trecho(pl, ate);
        }
      }
      if (!caminho) caminho = caminhoInteiro(ps);
      cs.lineCap = 'round';
      cs.lineJoin = 'round';
      cs.setLineDash([]);
      cs.strokeStyle = cor.tinta;
      cs.lineWidth = 7;
      cs.stroke(caminho);
      cs.strokeStyle = rt.tracejada ? cor.papel : cor.ponto;
      cs.lineWidth = 3.5;
      if (rt.tracejada) cs.setLineDash([8, 7]);
      cs.stroke(caminho);
      cs.setLineDash([]);
      return cresce;
    }
    // texto com halo por baixo (era o paint-order: stroke do SVG)
    function escrever(texto, x, y, estilo, tamanho) {
      cs.font = fonteDe(estilo, tamanho);
      if (temEspaco) cs.letterSpacing = estilo.espaco ? `${estilo.espaco * tamanho}px` : '0px';
      cs.globalAlpha = estilo.alfa || 1;
      cs.lineJoin = estilo.junta;
      cs.miterLimit = 4;
      cs.lineWidth = estilo.halo;
      cs.strokeStyle = estilo.haloCor || cor.papel;
      cs.strokeText(texto, x, y);
      cs.fillStyle = estilo.cor;
      cs.fillText(texto, x, y);
      cs.globalAlpha = 1;
    }
    // O alfinete do país marcado: gota de tinta com a ponta no ponto e um miolo branco. É a marca que não depende da
    // cor (o laranja e o verde se confundem para quem não distingue vermelho de verde)
    function alfinete(x, y) {
      cs.beginPath();
      cs.moveTo(x, y);
      cs.bezierCurveTo(x - 4, y - 7, x - 9, y - 11, x - 9, y - 16);
      cs.arc(x, y - 16, 9, Math.PI, 0);
      cs.bezierCurveTo(x + 9, y - 11, x + 4, y - 7, x, y);
      cs.closePath();
      cs.fillStyle = cor.tinta;
      cs.fill();
      cs.strokeStyle = cor.papel;
      cs.lineWidth = 1.5;
      cs.lineJoin = 'round';
      cs.stroke();
      cs.beginPath();
      cs.arc(x, y - 16, 3.5, 0, Math.PI * 2);
      cs.fillStyle = cor.papel;
      cs.fill();
    }
    function circulo(x, y, raio, preenche, traco, largura) {
      cs.beginPath();
      cs.arc(x, y, raio, 0, Math.PI * 2);
      cs.fillStyle = preenche;
      cs.fill();
      cs.strokeStyle = traco;
      cs.lineWidth = largura;
      cs.stroke();
    }
    // ordem de pintura (a de antes): rotas, nomes de fundo (pontos e textos), pontos e "x", nomes principais (e o selo
    // logo depois do número), nota. Devolve true se uma rota ainda está se desenhando.
    function desenharSobre(agora) {
      cs.setTransform(1, 0, 0, 1, 0, 0);
      cs.clearRect(0, 0, sobre.width, sobre.height);
      if (!cam || !W || !H) return false;
      cs.setTransform(escala, 0, 0, escala, 0, 0);
      cs.textAlign = 'left';
      cs.textBaseline = 'alphabetic';
      let animando = false;
      for (const rt of rotas) if (desenharRota(rt, agora)) animando = true;
      for (const r of rotulos) {
        if (r.essencial || !r.visivel || !r.ponto) continue;
        const [x, y] = projetar(r.lat, r.lng);
        circulo(x, y, 3, cor.papel, cor.tinta, 1.5);
      }
      for (const r of rotulos) if (!r.essencial && r.visivel) escreverRotulo(r);
      for (const m of marcas) {
        const [x, y] = projetar(m.lat, m.lng);
        if (m.tipo === 'ponto') { circulo(x, y, 5, cor.papel, cor.tinta, 2); continue; }
        circulo(x, y, 11, cor.papel, cor.uiErrado, 2.5);
        cs.beginPath();
        cs.moveTo(x - 6, y - 6); cs.lineTo(x + 6, y + 6);
        cs.moveTo(x + 6, y - 6); cs.lineTo(x - 6, y + 6);
        cs.strokeStyle = cor.uiErrado;
        cs.lineWidth = 3;
        cs.lineCap = 'round';
        cs.stroke();
      }
      for (const a2 of acesos) {
        const info = paises[a2];
        if (!info) continue;
        const [x, y] = projetar(info.lat, info.lng);
        alfinete(x, y);
      }
      for (const r of rotulos) if (r.essencial && r.visivel) escreverRotulo(r);
      if (notaVisivel) escrever(NOTA, 8, Math.max(14, H - 10), ESTILO.nota, 14);
      return animando;
    }
    function escreverRotulo(r) {
      const [x, y] = projetar(r.lat, r.lng);
      const bx = x + r.dx, by = y + r.dy;
      escrever(r.texto, bx, by + r.linha, r.estilo, r.tamanho);
      if (r.selo) escrever(SELO, bx, by + r.linha + r.tamanho * 0.75 + 4, ESTILO.selo, 14);
    }

    function numero(nm) {
      const final = `${nm.simulacao ? '≈ ' : ''}${nf.format(nm.valor)}${nm.sufixo || ''}`;
      const r = novoRotulo({ lat: nm.lat, lng: nm.lng, essencial: true, modo: 'numero', estilo: ESTILO.numero, tamanhoBase: 24,
        tamanho: W < ESTREITO ? 20 : 24, textos: { longo: final, curto: null }, afastar: 14, selo: !!nm.simulacao });
      const escreverValor = v => { r.texto = `${nm.simulacao ? '≈ ' : ''}${nf.format(v)}${nm.sufixo || ''}`; };
      if (reduzir()) return Promise.resolve();
      r.contando = true;
      escreverValor(0);
      return new Promise(resolve => {
        const t0 = performance.now();
        const passo = agora => {
          const k = Math.min(1, (agora - t0) / DURACAO_NUMERO);
          const v = nm.valor * suave(k);
          escreverValor(Number.isInteger(nm.valor) ? Math.round(v) : Math.round(v * 10) / 10);
          if (k < 1) timers.push(requestAnimationFrame(passo)); else { r.contando = false; r.texto = final; resolve(); }
          sujar(false, true);
        };
        timers.push(requestAnimationFrame(passo));
      });
    }

    function desenhar(camada) {
      limpar();
      const c = camada || {};
      const promessas = [];
      const reduz = reduzir();
      rotas = (c.rotas || []).filter(r => r && Array.isArray(r.pontos))
        .map(r => ({ pontos: r.pontos, tracejada: r.estilo === 'tracejada', anima: !!r.animar && !reduz, t0: null }));
      notaVisivel = (c.rotas || []).length > 0;
      // lugar fechado já ganha o "x" e o nome com "(fechado)": não repete o ponto comum
      const fechados = new Set((c.fechado || []).map(l => `${l.lat},${l.lng}`));
      const marcados = (c.marcar || []).filter(l => !fechados.has(`${l.lat},${l.lng}`));
      for (const l of marcados) marcar(l);
      for (const l of c.fechado || []) fechar(l);
      // rótulos, na ordem de prioridade: número > fechado > marcado > país aceso > nomes de fundo
      if (c.numero) promessas.push(numero(c.numero));
      for (const l of c.fechado || []) {
        const curto = nomeCurto(l);
        novoRotulo({ lat: l.lat, lng: l.lng, essencial: true, modo: 'lado', estilo: ESTILO.fechado, tamanhoBase: 14, tamanho: 14,
          textos: { longo: `${l.nome} (fechado)`, curto: curto ? `${curto} (fechado)` : null }, afastar: 17 });
      }
      for (const l of marcados) {
        novoRotulo({ lat: l.lat, lng: l.lng, essencial: true, modo: 'lado', estilo: ESTILO.nome, tamanhoBase: 14, tamanho: 14,
          textos: { longo: l.nome, curto: null }, afastar: 10 });
      }
      for (const a2 of c.acender || []) {
        // aceso nas duas camadas (pelo código a2): a troca de camada não apaga o destaque
        acesos.add(a2);
        mudarBrilho(a2, 1);
        const info = paises[a2];
        if (info) novoRotulo({ lat: info.lat, lng: info.lng, essencial: true, modo: 'alfinete', estilo: ESTILO['pais-nome'], tamanhoBase: 14, tamanho: 14,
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
        // passagem (lugar com ponto) ganha um ponto pequeno, para o nome ter onde se apoiar
        novoRotulo({ lat: n.lat, lng: n.lng, essencial: false, modo: tipo === 'lugar' ? 'lado' : 'centro',
          estilo: ESTILO[`fundo-${tipo}`], tamanhoBase: tipo === 'mar' ? 13 : 12, tamanho: tipo === 'mar' ? 13 : 12,
          textos: { longo: n.texto, curto: null }, afastar: 7, ponto: tipo === 'lugar' });
      }
      reposicionar();
      colocar();
      // rotas que se desenham: crescem a partir do primeiro quadro desenhado (ver desenharRota)
      if (rotas.some(r => r.anima)) promessas.push(new Promise(resolve => timers.push(setTimeout(resolve, DURACAO_ROTA + 50))));
      return Promise.all(promessas);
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
          rot.textContent = `✕ ${rot.textContent}`;
          p.sufixo = ': sua escolha, errada';
        }
      }
      reposicionar();
      colocar();
    }
    function tirarPontos() { toques.replaceChildren(); pontosTocaveis = []; sujar(false, true); }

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

    // nome acessível: a descrição que o tocador escreve (ver a API); o parágrafo deixa de ser lido sozinho. Só no fim,
    // com o mapa já criado: se algo antes falhar, o parágrafo continua sendo lido como antes
    const descricao = opcoes && opcoes.descricao;
    base.setAttribute('role', 'img'); // junto com o nome: se a criação falhar antes, não sobra imagem sem nome
    if (descricao && descricao.id) {
      base.setAttribute('aria-labelledby', descricao.id);
      descricao.setAttribute('aria-hidden', 'true');
    } else base.setAttribute('aria-label', 'Mapa');

    medir();
    return { MUNDO, descrever, reservar, caixaDe, enquadrar, desenhar, limpar, pontos, travarPontos, marcarPontos, tirarPontos, detalhar,
      temPais: a2 => leve.caminho.has(a2) };
  }

  window.LabMapa = Object.freeze({ criar, MUNDO });
})();
