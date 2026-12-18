/*
 * Laboratório · Protótipos de animação.
 *
 * Desenho em canvas 2D. Motivo: o Samsung Internet com tema escuro (versão 31, Android) repinta por conta própria as
 * cores escuras de forma e de texto dentro de SVG (a terra fica cinza-claro, o halo escuro dos nomes fica branco) e
 * ignora color-scheme: dark. Canvas ele não repinta (atlas/lab/cores/index.html). Por isso nenhum SVG pinta o palco:
 * o mapa e o gráfico saem de um <canvas>; o que fica por cima (selo, FPS, legenda, cotação, elos) é HTML, com cor
 * escura só em fundo. A técnica é a de atlas/lab/unidade/mapa.js.
 *
 * O canvas tem o sistema de coordenadas lógico 480 × 256 (o viewBox do SVG de antes), escalado para o tamanho do
 * palco com resolução de devicePixelRatio (teto 2). Cores das variáveis de animacoes.css, lidas uma vez; espessuras,
 * tamanhos de letra, tracejados e opacidades são os do CSS do SVG de antes. Cada mostrar(t) redesenha o quadro
 * inteiro. A terra de cada país vira um Path2D uma vez só (mais um Path2D com todos, para pintar de uma vez); a
 * projeção não é refeita a cada quadro. Na onda, a câmera é a transformação do contexto.
 */
const largura = 480;
const altura = 256;
const DPR_MAX = 2;
const FAMILIA = 'system-ui, -apple-system, "Segoe UI", sans-serif';
const tela = document.querySelector(".palco canvas");
const ctx = tela ? tela.getContext("2d") : null;
const estado = document.querySelector(".estado");
const fps = document.querySelector(".fps");
const disparar = document.querySelector(".disparar");
const repetir = document.querySelector(".repetir");
const reduzir = matchMedia("(prefers-reduced-motion: reduce)");
const cor = lerCores();
// pixels do canvas por unidade lógica, em x e em y
let px = 1;
let py = 1;

function lerCores() {
  const cs = getComputedStyle(document.documentElement);
  const v = (nome, reserva) => cs.getPropertyValue(nome).trim() || reserva;
  return {
    oceano: v("--oceano", "#0a1220"), interno: v("--interno", "#182334"), terra: v("--cor-terra", "#5a5850"),
    certo: v("--cor-certo", "#3987e5"), accent: v("--accent", "#74b9ff"), contorno: v("--contorno", "#7288a4"),
    foco: v("--foco", "#ffe09a"), uiErrado: v("--ui-errado", "#ff9978"), uiCerto: v("--ui-certo", "#56dcb1"),
    texto: v("--text", "#f0efec"),
  };
}

function mensagem(texto) {
  if (estado.textContent !== texto) estado.textContent = texto;
}

function limitar(x) {
  return Math.max(0, Math.min(1, x));
}

function suavizar(x) {
  const t = limitar(x);
  return t * t * (3 - 2 * t);
}

function entre(a, b, t) {
  return a + (b - a) * t;
}

// Tamanho do canvas = tamanho do palco × devicePixelRatio (teto 2). Mudar o tamanho apaga o canvas: quem chama redesenha.
function medir() {
  if (!tela) return;
  const { width, height } = tela.getBoundingClientRect();
  if (!width || !height) return;
  const dpr = Math.min(DPR_MAX, window.devicePixelRatio || 1);
  const w = Math.max(1, Math.round(width * dpr));
  const h = Math.max(1, Math.round(height * dpr));
  if (tela.width !== w) tela.width = w;
  if (tela.height !== h) tela.height = h;
  px = w / largura;
  py = h / altura;
}

// Um quadro: fundo de oceano, câmera [x, y, escala] (o ponto x, y fica no centro) e recorte no retângulo lógico,
// como o SVG recortava o que passava do viewBox.
function quadro(camera, desenho) {
  const [cx, cy, s] = camera ?? [largura / 2, altura / 2, 1];
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = cor.oceano;
  ctx.fillRect(0, 0, tela.width, tela.height);
  ctx.setTransform(px * s, 0, 0, py * s, px * (largura / 2 - cx * s), py * (altura / 2 - cy * s));
  ctx.beginPath();
  ctx.rect(0, 0, largura, altura);
  ctx.clip();
  desenho();
  ctx.restore();
}

function comAlfa(alfa, desenho) {
  if (alfa <= 0) return;
  ctx.save();
  ctx.globalAlpha *= Math.min(1, alfa);
  desenho();
  ctx.restore();
}

function linha(caminho, estilo, espessura, { tracejado = null, ponta = "round" } = {}) {
  ctx.save();
  ctx.strokeStyle = estilo;
  ctx.lineWidth = espessura;
  ctx.lineCap = ponta;
  ctx.lineJoin = ponta === "round" ? "round" : "miter";
  ctx.miterLimit = 4;
  if (tracejado) ctx.setLineDash(tracejado);
  ctx.stroke(caminho);
  ctx.restore();
}

function rotulo(conteudo, x, y) {
  ctx.save();
  ctx.font = "700 16px " + FAMILIA;
  ctx.textAlign = "start";
  ctx.textBaseline = "alphabetic";
  ctx.lineJoin = "round";
  ctx.lineWidth = 4;
  ctx.strokeStyle = cor.oceano;
  ctx.strokeText(conteudo, x, y);
  ctx.fillStyle = cor.texto;
  ctx.fillText(conteudo, x, y);
  ctx.restore();
}

function circulo(x, y, r, preenchimento, borda, espessura) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.fillStyle = preenchimento;
  ctx.fill();
  ctx.lineWidth = espessura;
  ctx.strokeStyle = borda;
  ctx.stroke();
}

async function ler(url) {
  const resposta = await fetch(url);
  if (!resposta.ok) throw new Error(url + ": HTTP " + resposta.status);
  return resposta.json();
}

async function dados() {
  const [topologia, lugares, amostra] = await Promise.all([
    ler("../../vendor/countries-110m.json"),
    ler("../unidade/lugares.json"),
    ler("../unidade/unidades/ormuz-amostra.json"),
  ]);
  const paises = window.topojson.feature(topologia, topologia.objects.countries).features;
  const rotas = amostra.licoes.flatMap(licao => licao.telas.flatMap(({ mapa }) =>
    [mapa.rota, mapa.depois?.rota, ...(mapa.estados ?? []).map(estado => estado.rota)]
  )).filter(Boolean);
  return {
    paises,
    lugares: { ...lugares.lugares, ...lugares.paises },
    golfo: rotas.find(({ pontos }) => pontos[0] === "KW" && pontos.at(-1) === "Ormuz").pontos,
    asia: rotas.find(({ pontos }) => pontos[0] === "Ormuz" && pontos.at(-1) === "Malaca").pontos,
  };
}

// Caminho com curvas como o do SVG de antes (M, Q até o meio de cada trecho, L no fim) e uma amostra densa dele,
// para medir o comprimento e achar o ponto a uma distância do começo (o que getTotalLength e getPointAtLength faziam).
function caminhoSuave(ps) {
  const caminho = new Path2D();
  const amostra = [ps[0]];
  let [ax, ay] = ps[0];
  caminho.moveTo(ax, ay);
  for (let i = 1; i < ps.length - 1; i++) {
    const [x, y] = ps[i];
    const [nx, ny] = ps[i + 1];
    const fx = (x + nx) / 2;
    const fy = (y + ny) / 2;
    caminho.quadraticCurveTo(x, y, fx, fy);
    for (let k = 1; k <= 32; k++) {
      const t = k / 32;
      const u = 1 - t;
      amostra.push([u * u * ax + 2 * u * t * x + t * t * fx, u * u * ay + 2 * u * t * y + t * t * fy]);
    }
    ax = fx;
    ay = fy;
  }
  const [lx, ly] = ps.at(-1);
  caminho.lineTo(lx, ly);
  amostra.push([lx, ly]);
  const acumulado = [0];
  for (let i = 1; i < amostra.length; i++) {
    const [x0, y0] = amostra[i - 1];
    const [x1, y1] = amostra[i];
    acumulado.push(acumulado[i - 1] + Math.hypot(x1 - x0, y1 - y0));
  }
  const comprimento = acumulado.at(-1);

  function ponto(distancia) {
    const d = Math.max(0, Math.min(comprimento, distancia));
    let baixo = 0;
    let alto = acumulado.length - 1;
    while (alto - baixo > 1) {
      const meio = (baixo + alto) >> 1;
      if (acumulado[meio] < d) baixo = meio;
      else alto = meio;
    }
    const trecho = acumulado[alto] - acumulado[baixo] || 1;
    const k = (d - acumulado[baixo]) / trecho;
    return { x: entre(amostra[baixo][0], amostra[alto][0], k), y: entre(amostra[baixo][1], amostra[alto][1], k) };
  }

  return { caminho, comprimento, ponto };
}

// Projeção equiretangular, como o tocador. A terra é montada uma vez por página.
function mapa(dados, [oeste, sul, leste, norte], zoomMaximo = 1) {
  const escala = Math.min(largura / (leste - oeste), altura / (norte - sul));
  const xCentro = (oeste + leste) / 2;
  const yCentro = (sul + norte) / 2;
  const terra = new Path2D();
  const caminhos = new Map();
  const etiquetas = [];
  let pintada = null;
  const arredondar = n => Math.round(n * 10) / 10;

  function projetar(lugar) {
    const { lng, lat } = dados.lugares[lugar] ?? {};
    const [x, y] = Array.isArray(lugar) ? lugar : [lng, lat];
    return [largura / 2 + (x - xCentro) * escala, altura / 2 - (y - yCentro) * escala];
  }

  for (const pais of dados.paises) {
    const { type, coordinates } = pais.geometry;
    const poligonos = type === "Polygon" ? [coordinates] : coordinates;
    const caminho = new Path2D();
    let partes = 0;
    for (const poligono of poligonos) {
      const exterior = poligono[0];
      const xs = exterior.map(([x]) => x);
      const ys = exterior.map(([, y]) => y);
      const margemX = largura / (2 * escala) + 3;
      const margemY = altura / (2 * escala) + 3;
      if (Math.min(...xs) > xCentro + margemX || Math.max(...xs) < xCentro - margemX ||
          Math.min(...ys) > yCentro + margemY || Math.max(...ys) < yCentro - margemY) continue;
      for (const anel of poligono) {
        anel.forEach((pt, i) => {
          const [x, y] = projetar(pt).map(arredondar);
          if (i) caminho.lineTo(x, y);
          else caminho.moveTo(x, y);
        });
        caminho.closePath();
        partes++;
      }
    }
    if (!partes) continue;
    caminhos.set(String(pais.id).padStart(3, "0"), caminho);
    terra.addPath(caminho);
  }

  function pintarPais(caminho, preenchimento, borda) {
    ctx.fillStyle = preenchimento;
    ctx.fill(caminho, "evenodd");
    linha(caminho, borda, .7, { ponta: "butt" });
  }

  return {
    projetar,
    // A terra não muda durante a animação: é pintada uma vez numa tela de apoio, na resolução do maior zoom da câmera,
    // e cada quadro só copia essa imagem (como o navegador fazia com o SVG de antes). Pintar o mundo inteiro a cada
    // quadro, com a escala mudando, derrubava a fluidez na onda. Refaz quando o tamanho do canvas muda.
    terra() {
      const fator = Math.min(zoomMaximo, 4096 / tela.width, 4096 / tela.height);
      const w = Math.max(1, Math.round(tela.width * fator));
      const h = Math.max(1, Math.round(tela.height * fator));
      if (!pintada || pintada.width !== w || pintada.height !== h) {
        pintada = pintada ?? document.createElement("canvas");
        pintada.width = w;
        pintada.height = h;
        const apoio = pintada.getContext("2d");
        apoio.setTransform(w / largura, 0, 0, h / altura, 0, 0);
        apoio.fillStyle = cor.interno;
        apoio.fill(terra, "evenodd");
        apoio.strokeStyle = cor.terra;
        apoio.lineWidth = .7;
        apoio.lineCap = "butt";
        apoio.lineJoin = "miter";
        apoio.miterLimit = 4;
        apoio.stroke(terra);
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(pintada, 0, 0, largura, altura);
    },
    destacar(codigo) {
      const caminho = caminhos.get(dados.lugares[codigo].num);
      return alfa => comAlfa(alfa, () => pintarPais(caminho, cor.certo, cor.accent));
    },
    rota(pontos) {
      return caminhoSuave(pontos.map(projetar));
    },
    rotular(id, conteudo, dx, dy, marcado = true) {
      etiquetas.push({ ponto: projetar(id), conteudo: conteudo ?? dados.lugares[id].nome, dx, dy, marcado });
    },
    etiquetas() {
      for (const { ponto: [x, y], conteudo, dx, dy, marcado } of etiquetas) {
        if (marcado) circulo(x, y, 4, cor.accent, cor.oceano, 2);
        rotulo(conteudo, x + dx, y + dy);
      }
    },
    fechamento() {
      const [x, y] = projetar("Ormuz");
      const xis = new Path2D();
      xis.moveTo(x - 6, y - 6);
      xis.lineTo(x + 6, y + 6);
      xis.moveTo(x + 6, y - 6);
      xis.lineTo(x - 6, y + 6);
      return alfa => comAlfa(alfa, () => linha(xis, cor.uiErrado, 4));
    },
  };
}

function tracado(rota) {
  linha(rota.caminho, cor.contorno, 2, { tracejado: [3, 6] });
}

function navios(dados) {
  const m = mapa(dados, [44, 21, 61, 32]);
  const percurso = m.rota([...dados.golfo, ...dados.asia.slice(1, 3)]);
  const golfo = m.rota(dados.golfo);
  const ateOrmuz = golfo.comprimento;
  const comprimento = percurso.comprimento;
  const amostras = Array.from({ length: 181 }, (_, i) => percurso.ponto(comprimento * i / 180));
  const casco = new Path2D("M9,0L3,4H-7V-4H3Z M-2,-4V4");
  m.rotular("KW", null, -18, 21);
  m.rotular("Ormuz", "Ormuz", -20, -17);
  const bloqueio = m.fechamento();
  const inicios = [.04, .25, .46, .72, .93];
  const paradas = [.53, .72, .91];

  function navio(distancia) {
    const i = limitar(distancia * ateOrmuz / comprimento) * (amostras.length - 1);
    const antes = Math.min(Math.floor(i), amostras.length - 2);
    const [{ x, y }, { x: nx, y: ny }] = amostras.slice(antes, antes + 2);
    comAlfa(1 - suavizar((distancia - 1.12) / .23), () => {
      ctx.translate(entre(x, nx, i - antes), entre(y, ny, i - antes));
      ctx.rotate(Math.atan2(ny - y, nx - x));
      ctx.fillStyle = cor.foco;
      ctx.fill(casco);
      linha(casco, cor.oceano, 1, { ponta: "butt" });
    });
  }

  return {
    duracao: 5100,
    mostrar(t) {
      const aberto = t < 2400;
      quadro(null, () => {
        m.terra();
        tracado(percurso);
        linha(golfo.caminho, cor.accent, 2);
        inicios.forEach((inicio, i) => {
          const distancia = inicio + .00017 * t;
          navio(!aberto && i < paradas.length ? Math.min(distancia, paradas[i]) : distancia);
        });
        m.etiquetas();
        bloqueio(aberto ? 0 : suavizar((t - 2400) / 200));
      });
      mensagem(aberto ? "Estreito aberto · navios seguem viagem." :
        t < 3600 ? "Estreito fechado · os navios começam a parar." : "A fila cresce dentro do Golfo.");
    },
  };
}

function fluxo(dados) {
  const m = mapa(dados, [48, -8, 151, 44]);
  const destinos = ["IN", "CN", "KR", "JP"].map(id => m.destacar(id));
  const asia = m.rota(dados.asia);
  m.rotular("Ormuz", "Ormuz", -8, -14);
  m.rotular("Malaca", "Malaca", 3, 21);
  const bloqueio = m.fechamento();

  return {
    duracao: 3700,
    mostrar(t) {
      quadro(null, () => {
        m.terra();
        destinos.forEach((pais, i) => pais(1 - suavizar((t - 950 - i * 420) / 590)));
        tracado(asia);
        linha(asia.caminho, cor.accent, entre(13, 2, suavizar((t - 500) / 2450)));
        m.etiquetas();
        bloqueio(suavizar((t - 350) / 300));
      });
      mensagem(t < 650 ? "Estreito aberto · a faixa larga representa mais fluxo." :
        t < 3150 ? "Ormuz fecha · a faixa afina e os destinos perdem o destaque." :
        "Menos fluxo chega à Ásia. A ordem dos destaques é ilustrativa.");
    },
  };
}

function preco() {
  const valor = document.querySelector(".valor");
  valor.setAttribute("aria-live", "off");
  const grade = new Path2D("M32 70H448 M32 130H448 M32 190H448");
  const eixos = new Path2D("M32 52V210H448");
  const referencia = new Path2D("M48 190H426");
  const curva = new Path2D("M48 190H135L426 74");
  let ultimo;
  return {
    duracao: 2900,
    mostrar(t) {
      const alta = suavizar((t - 500) / 2200);
      const x = entre(135, 426, alta);
      const y = entre(190, 74, alta);
      quadro(null, () => {
        comAlfa(.28, () => linha(grade, cor.contorno, 1, { ponta: "butt" }));
        linha(eixos, cor.contorno, 1, { ponta: "butt" });
        linha(referencia, cor.contorno, 1, { ponta: "butt", tracejado: [5, 6] });
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, x, altura);
        ctx.clip();
        linha(curva, cor.uiCerto, 5);
        ctx.restore();
        circulo(x, y, 7, cor.foco, cor.oceano, 2);
      });
      const cotacao = Math.round(entre(70, 95, alta));
      if (cotacao !== ultimo) {
        valor.firstChild.nodeValue = "US$ " + cotacao + " ";
        ultimo = cotacao;
      }
      mensagem(t < 500 ? "Estreito aberto · US$ 70 por barril no exemplo." :
        t < 2700 ? "Ormuz fecha · o preço sobe no cenário simulado." :
        "Estreito fechado · US$ 95 por barril no exemplo.");
    },
  };
}

function onda(dados) {
  const m = mapa(dados, [-104, -53, 153, 63], 2.45); // 2.45: o maior zoom das vistas abaixo
  const brasil = m.destacar("BR");
  const faixa = m.rota(dados.asia);
  m.rotular("Ormuz", "Ormuz", 7, -8);
  m.rotular("Malaca", "Malaca", 5, 15);
  m.rotular("BR", "Brasil", 6, -9);
  const bloqueio = m.fechamento();
  // A vista do passo 2 mira um pouco ao norte de Malaca (e não Malaca em si): assim Ormuz e o nome dele ficam
  // abaixo do selo "Simulação", que cobria os dois no celular. Malaca continua no quadro, embaixo.
  const [ormuz, malaca, centro, br] = ["Ormuz", [102.3, 15.6], [5, 21], "BR"].map(m.projetar);
  const vistas = [[...ormuz, 2.45], [...malaca, 2.1], [...centro, 1.06], [...br, 2.0]];
  const linhaPreco = new Path2D("M-17,14L-3,1L6,6L19,-10M10,-10H19V-1");
  const elos = [...document.querySelectorAll(".elos li")];
  const frases = [
    "O estreito fecha.", "Chega menos petróleo aos destinos.", "A oferta aperta e o preço do barril sobe.",
    "O diesel pode subir no Brasil, mesmo com o país exportando petróleo.",
  ];
  let anterior = -1;
  return {
    duracao: 6350,
    mostrar(t) {
      const i = Math.min(3, Math.floor(t / 1550));
      const de = vistas[Math.max(0, i - 1)];
      const para = vistas[i];
      const transicao = suavizar((t - i * 1550) / 740);
      const camera = para.map((n, eixo) => entre(de[eixo], n, transicao));
      quadro(camera, () => {
        m.terra();
        brasil(suavizar((t - 5100) / 440));
        comAlfa(.25 + .75 * suavizar((t - 1900) / 510), () => tracado(faixa));
        comAlfa(suavizar((t - 3450) / 360) * (1 - suavizar((t - 4650) / 330)), () => {
          ctx.translate(...centro);
          linha(linhaPreco, cor.uiCerto, 5);
          rotulo("Barril", 25, 0);
        });
        m.etiquetas();
        bloqueio(suavizar((t - 150) / 350));
      });
      if (i !== anterior) {
        elos.forEach((elo, k) => {
          elo.toggleAttribute("data-visto", k <= i);
          if (k === i) elo.setAttribute("aria-current", "step");
          else elo.removeAttribute("aria-current");
        });
        anterior = i;
      }
      mensagem(t === 0 ? "Ormuz em foco. Dispare para ver a sequência." : frases[i]);
    },
  };
}

function cena() {
  const personagens = [...document.querySelectorAll(".personagem")];
  const balao = document.querySelector(".fala");
  const conversa = document.querySelector(".conversa");
  const falas = [
    ["Lia", "Se Ormuz fechar, o diesel pode subir aqui no Brasil?"],
    ["Rumo", "Mas a gente vende petróleo. Isso não protege a gente?"],
    ["Lia", "A gente exporta o bruto e também compra diesel de fora."],
  ];
  for (const [nome, texto] of falas) {
    const item = document.createElement("li");
    item.textContent = nome + " · " + texto;
    conversa.append(item);
  }
  let anterior = -2;
  return {
    duracao: 9000,
    mostrar(t, final = false) {
      const i = Math.min(2, Math.floor((t - 200) / 2800));
      balao.hidden = final;
      conversa.hidden = !final;
      if (i !== anterior) {
        balao.textContent = i < 0 ? "Rumo e Lia no porto." : falas[i].join(" · ");
        mensagem(i < 0 ? "Conversa no porto." : falas[i][0] + " fala.");
        anterior = i;
      }
      if (final) mensagem("Conversa concluída.");
      const entrada = suavizar((t - 200 - i * 2800) / 260);
      balao.style.opacity = i < 0 ? 1 : entrada;
      balao.style.transform = "translateY(" + (i < 0 ? 0 : entre(10, 0, entrada)) + "px)";
      for (const personagem of personagens) {
        const papel = personagem.dataset.quem;
        const falaAgora = falas[i]?.[0].toLowerCase() === papel;
        const falouAntes = falas[i - 1]?.[0].toLowerCase() === papel;
        const foco = entre(Number(falouAntes), Number(falaAgora), entrada);
        personagem.style.opacity = entre(.58, 1, foco);
        personagem.style.transform = "scale(" + entre(.94, 1.05, foco) + ")";
      }
    },
  };
}

const prototipos = { navios, fluxo, preco, onda, cena };

async function preparar() {
  const id = document.body.dataset.prototipo;
  if (tela && (!ctx || typeof Path2D !== "function")) throw new Error("canvas 2D indisponível");
  const mapaNecessario = document.querySelector(".palco.mapa");
  const animacao = prototipos[id](mapaNecessario ? await dados() : undefined);
  let quadroPedido;
  let ultimo = [0, false];

  // guarda o último instante mostrado, para redesenhar o mesmo quadro quando o palco muda de tamanho
  function mostrar(t, final = false) {
    ultimo = [t, final];
    animacao.mostrar(t, final);
  }

  function rodar() {
    cancelAnimationFrame(quadroPedido);
    delete fps.dataset.medicao;
    repetir.disabled = false;
    if (reduzir.matches) {
      mostrar(animacao.duracao, true);
      fps.textContent = "FPS · movimento reduzido";
      fps.dataset.medicao = "reduzida";
      return;
    }
    mostrar(0);
    fps.textContent = "FPS · medindo…";
    let iniciou;
    let anterior;
    let quadros = 0;
    let soma = 0;
    let pior = 0;
    let proximaLeitura = 0;

    function medirFps() {
      const agora = performance.now();
      iniciou ??= agora;
      if (anterior !== undefined) {
        const intervalo = agora - anterior;
        soma += intervalo;
        pior = Math.max(pior, intervalo);
        quadros++;
      }
      anterior = agora;
      const tempo = agora - iniciou;
      const final = tempo >= animacao.duracao;
      mostrar(Math.min(tempo, animacao.duracao), final);
      if (quadros && (tempo >= proximaLeitura || final)) {
        fps.textContent = "FPS · média " + (1000 * quadros / soma).toFixed(1) +
          " / mín. " + (1000 / pior).toFixed(1);
        proximaLeitura = tempo + 300;
      }
      if (final) fps.dataset.medicao = "concluida";
      else quadroPedido = requestAnimationFrame(medirFps);
    }

    quadroPedido = requestAnimationFrame(medirFps);
  }

  medir();
  if (tela) {
    const redimensionar = () => {
      medir();
      animacao.mostrar(...ultimo);
    };
    if ("ResizeObserver" in window) new ResizeObserver(redimensionar).observe(tela);
    else addEventListener("resize", redimensionar);
  }
  mostrar(0);
  disparar.disabled = false;
  disparar.addEventListener("click", rodar);
  repetir.addEventListener("click", rodar);
}

preparar().catch(erro => {
  mensagem("Não foi possível carregar o protótipo. Recarregue a página para tentar de novo.");
  console.error(erro);
});
