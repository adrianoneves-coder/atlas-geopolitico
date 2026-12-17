const ns = "http://www.w3.org/2000/svg";
const largura = 480;
const altura = 256;
const svg = document.querySelector(".palco svg");
const estado = document.querySelector(".estado");
const fps = document.querySelector(".fps");
const disparar = document.querySelector(".disparar");
const repetir = document.querySelector(".repetir");
const reduzir = matchMedia("(prefers-reduced-motion: reduce)");

function mensagem(texto) {
  if (estado.textContent !== texto) estado.textContent = texto;
}

function elemento(pai, tag, atributos = {}) {
  const no = document.createElementNS(ns, tag);
  for (const [nome, valor] of Object.entries(atributos)) no.setAttribute(nome, valor);
  pai.append(no);
  return no;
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

// Projeção equiretangular, como o tocador. O contorno leve é traçado uma vez por página.
function mapa(dados, [oeste, sul, leste, norte]) {
  const escala = Math.min(largura / (leste - oeste), altura / (norte - sul));
  const xCentro = (oeste + leste) / 2;
  const yCentro = (sul + norte) / 2;
  const camada = elemento(svg, "g");
  const terra = elemento(camada, "g");
  const tracos = elemento(camada, "g");
  const etiquetas = elemento(camada, "g");
  const caminhos = new Map();

  function projetar(lugar) {
    const { lng, lat } = dados.lugares[lugar] ?? {};
    const [x, y] = Array.isArray(lugar) ? lugar : [lng, lat];
    return [largura / 2 + (x - xCentro) * escala, altura / 2 - (y - yCentro) * escala];
  }

  for (const pais of dados.paises) {
    const { type, coordinates } = pais.geometry;
    const poligonos = type === "Polygon" ? [coordinates] : coordinates;
    const segmentos = [];
    for (const poligono of poligonos) {
      const exterior = poligono[0];
      const xs = exterior.map(([x]) => x);
      const ys = exterior.map(([, y]) => y);
      const margemX = largura / (2 * escala) + 3;
      const margemY = altura / (2 * escala) + 3;
      if (Math.min(...xs) > xCentro + margemX || Math.max(...xs) < xCentro - margemX ||
          Math.min(...ys) > yCentro + margemY || Math.max(...ys) < yCentro - margemY) continue;
      for (const anel of poligono) {
        segmentos.push("M" + anel.map(pt => projetar(pt).map(n => n.toFixed(1)).join(",")).join("L") + "Z");
      }
    }
    if (!segmentos.length) continue;
    const caminho = segmentos.join("");
    caminhos.set(String(pais.id).padStart(3, "0"), caminho);
    elemento(terra, "path", { d: caminho, class: "terra", "fill-rule": "evenodd" });
  }

  function destacar(codigo) {
    return elemento(terra, "path", {
      d: caminhos.get(dados.lugares[codigo].num), class: "pais-aceso", "fill-rule": "evenodd",
    });
  }

  function rota(pontos, classe, espessura) {
    const ps = pontos.map(projetar);
    let d = "M" + ps[0].join(",");
    for (let i = 1; i < ps.length - 1; i++) {
      const [x, y] = ps[i];
      const [nx, ny] = ps[i + 1];
      d += "Q" + [x, y, (x + nx) / 2, (y + ny) / 2].join(",");
    }
    d += "L" + ps.at(-1).join(",");
    return elemento(tracos, "path", { d, class: classe, "stroke-width": espessura });
  }

  function rotular(id, texto, dx, dy, marcado = true) {
    const [x, y] = projetar(id);
    if (marcado) elemento(etiquetas, "circle", { cx: x, cy: y, r: 4, class: "ponto" });
    const no = elemento(etiquetas, "text", { x: x + dx, y: y + dy, class: "rotulo" });
    no.textContent = texto ?? dados.lugares[id].nome;
  }

  function fechamento() {
    const [x, y] = projetar("Ormuz");
    return elemento(etiquetas, "path", {
      d: "M" + (x - 6) + "," + (y - 6) + "l12,12m0,-12l-12,12", class: "fechado",
    });
  }

  return { tracos, projetar, destacar, rota, rotular, fechamento };
}

function navios(dados) {
  const m = mapa(dados, [44, 21, 61, 32]);
  const percurso = m.rota([...dados.golfo, ...dados.asia.slice(1, 3)], "rota tracado", 2);
  const ateOrmuz = m.rota(dados.golfo, "rota", 2).getTotalLength();
  const comprimento = percurso.getTotalLength();
  const amostras = Array.from({ length: 181 }, (_, i) => percurso.getPointAtLength(comprimento * i / 180));
  const embarcacoes = Array.from({ length: 5 }, () =>
    elemento(m.tracos, "path", { d: "M9,0L3,4H-7V-4H3Z M-2,-4V4", class: "navio" })
  );
  m.rotular("KW", null, -18, 21);
  m.rotular("Ormuz", "Ormuz", -20, -17);
  const bloqueio = m.fechamento();
  const inicios = [.04, .25, .46, .72, .93];
  const paradas = [.53, .72, .91];

  function mover(nav, distancia) {
    const i = limitar(distancia * ateOrmuz / comprimento) * (amostras.length - 1);
    const antes = Math.min(Math.floor(i), amostras.length - 2);
    const [{ x, y }, { x: nx, y: ny }] = amostras.slice(antes, antes + 2);
    const angulo = Math.atan2(ny - y, nx - x) * 180 / Math.PI;
    nav.style.transform = "translate(" + entre(x, nx, i - antes) + "px," +
      entre(y, ny, i - antes) + "px) rotate(" + angulo + "deg)";
    nav.style.opacity = 1 - suavizar((distancia - 1.12) / .23);
  }

  return {
    duracao: 5100,
    mostrar(t) {
      const aberto = t < 2400;
      bloqueio.style.opacity = aberto ? 0 : suavizar((t - 2400) / 200);
      embarcacoes.forEach((nav, i) => {
        const distancia = inicios[i] + .00017 * t;
        mover(nav, !aberto && i < paradas.length ? Math.min(distancia, paradas[i]) : distancia);
      });
      mensagem(aberto ? "Estreito aberto · navios seguem viagem." :
        t < 3600 ? "Estreito fechado · os navios começam a parar." : "A fila cresce dentro do Golfo.");
    },
  };
}

function fluxo(dados) {
  const m = mapa(dados, [48, -8, 151, 44]);
  const destinos = ["IN", "CN", "KR", "JP"].map(id => m.destacar(id));
  m.rota(dados.asia, "rota tracado", 2);
  const faixa = m.rota(dados.asia, "rota", 13);
  m.rotular("Ormuz", "Ormuz", -8, -14);
  m.rotular("Malaca", "Malaca", 3, 21);
  const bloqueio = m.fechamento();

  return {
    duracao: 3700,
    mostrar(t) {
      const fechamento = suavizar((t - 350) / 300);
      bloqueio.style.opacity = fechamento;
      faixa.style.strokeWidth = entre(13, 2, suavizar((t - 500) / 2450));
      destinos.forEach((pais, i) => {
        pais.style.opacity = 1 - suavizar((t - 950 - i * 420) / 590);
      });
      mensagem(t < 650 ? "Estreito aberto · a faixa larga representa mais fluxo." :
        t < 3150 ? "Ormuz fecha · a faixa afina e os destinos perdem o destaque." :
        "Menos fluxo chega à Ásia. A ordem dos destaques é ilustrativa.");
    },
  };
}

function preco() {
  const mascara = document.querySelector("#revelar rect");
  const ponto = document.querySelector(".cotacao");
  const valor = document.querySelector(".valor");
  valor.setAttribute("aria-live", "off");
  let ultimo;
  return {
    duracao: 2900,
    mostrar(t) {
      const alta = suavizar((t - 500) / 2200);
      const x = entre(135, 426, alta);
      const y = entre(190, 74, alta);
      mascara.style.transform = "scaleX(" + x / largura + ")";
      ponto.style.transform = "translate(" + x + "px," + y + "px)";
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
  const m = mapa(dados, [-104, -53, 153, 63]);
  const brasil = m.destacar("BR");
  const faixa = m.rota(dados.asia, "rota tracado", 2);
  m.rotular("Ormuz", "Ormuz", 7, -8);
  m.rotular("Malaca", "Malaca", 5, 15);
  m.rotular("BR", "Brasil", 6, -9);
  const bloqueio = m.fechamento();
  const [ormuz, malaca, centro, br] = ["Ormuz", "Malaca", [5, 21], "BR"].map(m.projetar);
  const vistas = [[...ormuz, 2.45], [...malaca, 2.1], [...centro, 1.06], [...br, 2.0]];
  const precoMundial = elemento(m.tracos, "g", { transform: "translate(" + centro.join(",") + ")" });
  elemento(precoMundial, "path", { d: "M-17,14L-3,1L6,6L19,-10M10,-10H19V-1", class: "curva" });
  const legendaPreco = elemento(precoMundial, "text", { x: 25, y: 0, class: "rotulo" });
  legendaPreco.textContent = "Barril";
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
      const [x, y, escala] = para.map((n, eixo) => entre(de[eixo], n, transicao));
      svg.style.transform = "translate(" + (50 - 100 * x * escala / largura) + "%," +
        (50 - 100 * y * escala / altura) + "%) scale(" + escala + ")";
      bloqueio.style.opacity = suavizar((t - 150) / 350);
      faixa.style.opacity = .25 + .75 * suavizar((t - 1900) / 510);
      brasil.style.opacity = suavizar((t - 5100) / 440);
      precoMundial.style.opacity = suavizar((t - 3450) / 360) * (1 - suavizar((t - 4650) / 330));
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
  const mapaNecessario = document.querySelector(".palco.mapa");
  const animacao = prototipos[id](mapaNecessario ? await dados() : undefined);
  let quadro;

  function rodar() {
    cancelAnimationFrame(quadro);
    delete fps.dataset.medicao;
    repetir.disabled = false;
    if (reduzir.matches) {
      animacao.mostrar(animacao.duracao, true);
      fps.textContent = "FPS · movimento reduzido";
      fps.dataset.medicao = "reduzida";
      return;
    }
    animacao.mostrar(0);
    fps.textContent = "FPS · medindo…";
    let iniciou;
    let anterior;
    let quadros = 0;
    let soma = 0;
    let pior = 0;
    let proximaLeitura = 0;

    function medir() {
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
      animacao.mostrar(Math.min(tempo, animacao.duracao), final);
      if (quadros && (tempo >= proximaLeitura || final)) {
        fps.textContent = "FPS · média " + (1000 * quadros / soma).toFixed(1) +
          " / mín. " + (1000 / pior).toFixed(1);
        proximaLeitura = tempo + 300;
      }
      if (final) fps.dataset.medicao = "concluida";
      else quadro = requestAnimationFrame(medir);
    }

    quadro = requestAnimationFrame(medir);
  }

  animacao.mostrar(0);
  disparar.disabled = false;
  disparar.addEventListener("click", rodar);
  repetir.addEventListener("click", rodar);
}

preparar().catch(erro => {
  mensagem("Não foi possível carregar o protótipo. Recarregue a página para tentar de novo.");
  console.error(erro);
});
