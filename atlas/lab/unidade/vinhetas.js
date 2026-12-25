/*
 * Laboratório · Tocador de unidades: as vinhetas (campo "vinheta" da tela, formato em LEIAME.md).
 *
 * Uma vinheta é um desenho animado sobre petróleo, feito por código, que ocupa o palco no lugar do mapa: um barril que
 * enche, a torre da refinaria com os derivados saindo, o poço de 1859, um navio-tanque no mar. A tela escolhe uma pelo
 * nome, do catálogo deste arquivo, e pode passar parâmetros simples (rótulos curtos, quantos barris acender).
 *
 * Desenho: formas chapadas com contorno, nas cores de pecas.js e do cenário do porto. Tudo sai de <canvas>, nunca de
 * SVG (o Samsung Internet com tema escuro troca as cores dele): um canvas de fundo, do tamanho do palco (céu, chão), e
 * uma parte por canvas, pintada uma vez por tamanho, na densidade da tela. Em HTML, por cima, só os rótulos: letra
 * clara sobre fundo escuro, como o resto do que fica sobre o mapa.
 *
 * Movimento: cada parte se mexe por "transform" e "opacity" do CSS (unidade.css, classes "vin-..."): a chama oscila,
 * a bomba sobe e desce, as gotas caem. Não há laço de animação em JavaScript, e o navegador para o movimento sozinho
 * com a aba escondida. Com a foto ou o gráfico por cima (aria-hidden), tudo fica em pausa. Com redução de movimento, o
 * CSS desliga as animações e o desenho fica parado no quadro completo (o estado de base de cada parte).
 *
 * Dois estados: antes e depois da resposta. O que entregaria a resposta (um número, um nome, o lampião aceso) fica em
 * partes marcadas "depois", que só existem na tela quando o tocador chama responder(); as marcadas "antes" (um "?")
 * saem nessa hora. O texto alternativo acompanha: o de antes não diz o que só aparece depois.
 *
 * Medidas: cada cena é desenhada numa caixa de 320 × 240 "u", que cresce até caber no palco, encostada na faixa de
 * 46 px do pé (onde ficam o selo "simulação" e o botão "Fonte"). O fundo pinta o palco inteiro, além da caixa.
 *
 * A vinheta "caminho" (a cena da tela "ordenar") mora em caminho.js, que carrega antes deste arquivo. Ela é a única em
 * que a pessoa toca: montar() devolve também "vivo", e a camada repassa o controle dela a unidade.js.
 *
 * API: window.LabVinhetas (ou globalThis.LabVinhetas no Node, para o validador)
 *   nomes                    os nomes que valem em "vinheta.nome"
 *   catalogo                 { nome: { o_que, campos } }: os parâmetros de cada vinheta (LabNucleo confere por aqui).
 *                            Opcionais: so_em (os tipos de tela em que ela vale), minimo (px de altura do palco) e
 *                            conferir(vinheta, tela) -> { erros, avisos }
 *   descrever(info, depois)  o texto alternativo ("Desenho: ..."), antes ou depois da resposta
 *   criar(palco, opcoes)  -> a camada (ou null sem canvas)
 *     opcoes.antesDe         elemento do palco antes do qual a camada entra (foto, gráfico e botões ficam por cima)
 *     opcoes.reduzir         () => true com redução de movimento
 *     opcoes.evitar          () => os elementos HTML do palco que os rótulos não podem cobrir (botões, selo)
 *     camada.mostrar(info)   põe a vinheta "info" (de LabNucleo.vinhetaDaTela) no palco
 *     camada.responder()     passa ao estado "depois"; Promise do fim do movimento
 *     camada.esconder()      tira tudo (troca de tela)
 *     camada.visivel()
 *     camada.controle()      o controle da cena viva (caminho.js), ou null
 */
(function (raiz) {
  'use strict';

  const W = 320, H = 240;      // a caixa do desenho, em "u"
  const FAIXA = 46;            // px no pé do palco: o selo "simulação" e "Fonte" (botão de 44 px a 2 px da borda)
  const DPR_MAX = 3;
  const ESPERA = 140;          // ms sem mudar de tamanho antes de repintar as partes (o palco muda de altura aos poucos)

  // de pecas.js e de arte/porto.webp (casco, tanques, faixa do cais, céu e mar), mais a madeira e o fogo de 1859
  const COR = {
    traco: '#0a1f3d', marinho: '#0b3260', marinhoSombra: '#07244a', vermelho: '#d2452f', vermelhoSombra: '#a93328',
    amarelo: '#fcb502', amareloSombra: '#d18f0a', creme: '#f6ecd2', cremeSombra: '#cec5ab', aco: '#2f5f8f', acoClaro: '#5b8fc0',
    vidro: '#8fdcf5', pneu: '#14213a', espuma: '#d8f6f7', agua: '#06567c', mar: '#0d78a8', marClaro: '#35a4cf',
    ceuAlto: '#1f8fe6', ceuBaixo: '#6fd2f7', nuvemSombra: '#c9ecfb', cais: '#3b3d5c', caisSombra: '#2c2e48',
    terra: '#d39a3f', terraSombra: '#b07a2a', morro: '#e7b96a', madeira: '#a8672f', madeiraSombra: '#7a4520', madeiraClara: '#cf9455',
    oleo: '#1c1626', oleoBrilho: '#5a4a72', fogo: '#ff8a1f', fogoClaro: '#ffe27a', parede: '#1f2d4a', paredeSombra: '#18233b',
    noite: '#1b1838', grama: '#3d9a7a', gramaSombra: '#2f7d63',
  };
  // as cores das partes dos gráficos (unidade.css): azul, verde, amarelo e laranja
  const PARTES = ['#74b9ff', '#56dcb1', '#fab219', '#ff9978'];
  const PARTES_SOMBRA = ['#4f97e6', '#35b38b', '#d18f0a', '#e0704c'];

  /* ------------------------------------------------------------ formas */
  function tracar(c, pontos) {
    c.beginPath();
    pontos.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
  }
  function forma(c, cor, pontos, traco) {
    tracar(c, pontos);
    if (cor) { c.fillStyle = cor; c.fill(); }
    if (traco) c.stroke();
  }
  const caixa = (c, cor, x, y, w, h, traco) => forma(c, cor, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], traco);
  function linha(c, cor, grossura, ...pontos) {
    c.save();
    c.strokeStyle = cor;
    c.lineWidth = grossura;
    c.beginPath();
    pontos.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
    c.restore();
  }
  function arredondar(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function redonda(c, cor, x, y, w, h, r, traco) {
    arredondar(c, x, y, w, h, r);
    if (cor) { c.fillStyle = cor; c.fill(); }
    if (traco) c.stroke();
  }
  function elipse(c, cor, x, y, rx, ry, traco) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (cor) { c.fillStyle = cor; c.fill(); }
    if (traco) c.stroke();
  }
  const disco = (c, cor, x, y, r, traco) => elipse(c, cor, x, y, r, r, traco);
  // curva suave pelos pontos de controle: [x0, y0, cx, cy, x1, y1, cx, cy, x2, y2...]
  function curva(c, cor, grossura, x0, y0, ...resto) {
    c.save();
    c.strokeStyle = cor;
    c.lineWidth = grossura;
    c.beginPath();
    c.moveTo(x0, y0);
    for (let i = 0; i + 3 < resto.length; i += 4) c.quadraticCurveTo(resto[i], resto[i + 1], resto[i + 2], resto[i + 3]);
    c.stroke();
    c.restore();
  }
  function letra(c, texto, x, y, tamanho, cor, alinhar) {
    c.font = `800 ${tamanho}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    c.fillStyle = cor;
    c.textAlign = alinhar || 'center';
    c.textBaseline = 'middle';
    c.fillText(texto, x, y);
  }

  /* ------------------------------------------------------------ peças de desenho que várias cenas usam */
  // o céu, do alto do palco até "ate", e o chão, de "de" até o pé do palco ("v" é o que o palco mostra, em u)
  function ceu(c, v, ate, alto, baixo) {
    const g = c.createLinearGradient(0, v.y0, 0, ate);
    g.addColorStop(0, alto || COR.ceuAlto);
    g.addColorStop(1, baixo || COR.ceuBaixo);
    c.fillStyle = g;
    c.fillRect(v.x0, v.y0, v.x1 - v.x0, ate - v.y0 + 1);
  }
  function chao(c, v, de, cor) { c.fillStyle = cor; c.fillRect(v.x0, de, v.x1 - v.x0, v.y1 - de); }
  // a faixa amarela e azul da borda do cais, de lado a lado
  function faixaDoCais(c, v, y) {
    const h = 6, passo = 14;
    c.fillStyle = COR.amarelo;
    c.fillRect(v.x0, y, v.x1 - v.x0, h);
    c.fillStyle = COR.marinho;
    for (let x = Math.floor(v.x0 / passo) * passo; x < v.x1; x += passo) forma(c, COR.marinho, [[x, y + h], [x + h, y], [x + h + passo / 2, y], [x + passo / 2, y + h]]);
    linha(c, COR.traco, 1.2, [v.x0, y], [v.x1, y]);
  }
  function cais(c, v, y) {
    chao(c, v, y, COR.cais);
    faixaDoCais(c, v, y);
    c.fillStyle = COR.caisSombra;
    c.fillRect(v.x0, y + 22, v.x1 - v.x0, v.y1 - y - 22);
  }
  // nuvem de base reta, com a sombra clara embaixo; x e y são o canto de baixo, à esquerda
  function nuvem(c, x, y, k) {
    const bolas = [[8, -3, 9], [20, -11, 13], [36, -13, 15], [51, -7, 11], [60, -2, 8]];
    const pintar = (cor, dy) => {
      c.fillStyle = cor;
      c.beginPath();
      for (const [bx, by, r] of bolas) { c.moveTo(x + (bx + r) * k, y + (by + dy) * k); c.arc(x + bx * k, y + (by + dy) * k, r * k, 0, Math.PI * 2); }
      c.fill();
      redonda(c, cor, x, y + (dy - 8) * k, 68 * k, 8 * k, 4 * k);
    };
    pintar(COR.nuvemSombra, 3);
    pintar('#ffffff', 0);
  }
  // tambor de aço, de pé: corpo, dois aros e a tampa
  function barril(c, x, y, w, h, cor, sombra, tampa) {
    const ry = w * 0.13, r = w * 0.1;
    redonda(c, cor, x, y + ry, w, h - ry, r, false);
    c.save();
    arredondar(c, x, y + ry, w, h - ry, r);
    c.clip();
    c.fillStyle = sombra;
    c.fillRect(x + w * 0.66, y, w * 0.34, h);
    c.fillStyle = 'rgba(255, 255, 255, 0.24)';
    c.fillRect(x + w * 0.12, y, w * 0.11, h);
    c.restore();
    for (const k of [0.38, 0.7]) linha(c, COR.traco, c.lineWidth * 0.8, [x, y + h * k], [x + w, y + h * k]);
    arredondar(c, x, y + ry, w, h - ry, r);
    c.stroke();
    elipse(c, tampa || sombra, x + w / 2, y + ry, w / 2, ry, true);
    elipse(c, COR.traco, x + w * 0.66, y + ry, w * 0.07, ry * 0.32);
  }
  // barril de madeira, com aros escuros
  function pipa(c, x, y, w, h) {
    c.beginPath();
    c.moveTo(x + w * 0.12, y);
    c.lineTo(x + w * 0.88, y);
    c.quadraticCurveTo(x + w * 1.08, y + h / 2, x + w * 0.88, y + h);
    c.lineTo(x + w * 0.12, y + h);
    c.quadraticCurveTo(x - w * 0.08, y + h / 2, x + w * 0.12, y);
    c.closePath();
    c.fillStyle = COR.madeiraClara;
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = COR.madeira;
    c.fillRect(x + w * 0.6, y, w * 0.5, h);
    for (const k of [0.3, 0.5, 0.72]) linha(c, COR.madeiraSombra, 0.8, [x + w * k, y], [x + w * k, y + h]);
    c.fillStyle = COR.traco;
    c.fillRect(x - w * 0.1, y + h * 0.16, w * 1.2, h * 0.1);
    c.fillRect(x - w * 0.1, y + h * 0.74, w * 1.2, h * 0.1);
    c.restore();
    c.stroke();
  }
  // gota, com a ponta para cima: (x, y) é o meio do bojo
  function gota(c, cor, x, y, r) {
    c.beginPath();
    c.moveTo(x, y - r * 1.8);
    c.bezierCurveTo(x + r * 1.1, y - r * 0.5, x + r, y + r, x, y + r);
    c.bezierCurveTo(x - r, y + r, x - r * 1.1, y - r * 0.5, x, y - r * 1.8);
    c.closePath();
    c.fillStyle = cor;
    c.fill();
  }
  // chama: (x, y) é o meio da base
  function chama(c, x, y, w, h) {
    const lingua = (cor, k) => {
      c.beginPath();
      c.moveTo(x, y - h * k);
      c.bezierCurveTo(x + w * 0.62 * k, y - h * 0.42 * k, x + w * 0.5 * k, y, x, y);
      c.bezierCurveTo(x - w * 0.5 * k, y, x - w * 0.62 * k, y - h * 0.42 * k, x, y - h * k);
      c.closePath();
      c.fillStyle = cor;
      c.fill();
    };
    lingua(COR.fogo, 1);
    lingua(COR.fogoClaro, 0.58);
  }
  // clarão redondo, que some para as bordas
  function clarao(c, x, y, r, cor) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, cor);
    g.addColorStop(1, 'rgba(255, 200, 90, 0)');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // avião de linha, de lado, olhando para a direita: 130 × 52 u
  function aviao(c) {
    c.lineWidth = 2.2;
    // leme e estabilizador
    forma(c, COR.vermelho, [[14, 22], [5, 3], [19, 3], [34, 22]], true);
    forma(c, COR.cremeSombra, [[3, 25], [24, 23], [27, 28], [7, 31]], true);
    // fuselagem
    c.beginPath();
    c.moveTo(12, 20);
    c.lineTo(104, 18);
    c.quadraticCurveTo(126, 20, 128, 28);
    c.quadraticCurveTo(124, 37, 104, 38);
    c.lineTo(30, 38);
    c.quadraticCurveTo(10, 36, 6, 24);
    c.closePath();
    c.fillStyle = COR.creme;
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = COR.cremeSombra;
    c.fillRect(0, 33, 130, 8);
    c.fillStyle = COR.marinho;
    c.fillRect(0, 29.5, 130, 2.6);
    c.restore();
    c.stroke();
    // cabine e janelas
    forma(c, COR.vidro, [[106, 21], [117, 22.5], [121, 27], [105, 27]], true);
    for (let x = 34; x <= 96; x += 7.5) redonda(c, COR.marinho, x, 23, 3.6, 4, 1.4);
    // asa e motor
    redonda(c, COR.aco, 58, 37, 20, 9.5, 4.5, true);
    caixa(c, COR.traco, 74, 38.5, 3, 6.5);
    forma(c, COR.cremeSombra, [[54, 31], [82, 31], [60, 50], [45, 50]], true);
  }
  // cavalo de pau, olhando para a direita. Partes em u próprias (200 × 130): a viga gira no pino (100, 38)
  const CAVALO = { w: 200, h: 130, pino: [100, 38] };
  function cavaloBase(c) {
    c.lineWidth = 2.4;
    caixa(c, COR.marinho, 20, 118, 164, 8, true);                 // patim
    linha(c, COR.traco, 8, [82, 120], [100, 40]); linha(c, COR.traco, 8, [118, 120], [100, 40]);
    linha(c, COR.aco, 4.5, [82, 120], [100, 40]); linha(c, COR.aco, 4.5, [118, 120], [100, 40]);
    linha(c, COR.traco, 2.4, [88, 92], [112, 92]);
    caixa(c, COR.aco, 34, 88, 44, 32, true);                      // redutor
    caixa(c, COR.acoClaro, 36, 90, 40, 6);
    caixa(c, COR.vermelho, 14, 100, 20, 20, true);                // motor
    linha(c, COR.traco, 2.4, [18, 106], [30, 106]); linha(c, COR.traco, 2.4, [18, 112], [30, 112]);
    // cabeça do poço
    caixa(c, COR.aco, 168, 108, 12, 12, true);
    caixa(c, COR.vermelho, 164, 102, 20, 6, true);
  }
  function cavaloViga(c) {   // canvas de 200 × 100 u, com o pino em (100, 50)
    c.lineWidth = 2.4;
    linha(c, COR.traco, 5.4, [46, 48], [50, 96]); linha(c, COR.cremeSombra, 2.6, [46, 48], [50, 96]);   // biela
    forma(c, COR.amarelo, [[40, 43], [160, 43], [160, 56], [40, 56]], true);
    caixa(c, COR.amareloSombra, 41, 52, 118, 3);
    // cabeça: o arco por onde o cabo desce
    c.beginPath();
    c.moveTo(158, 34);
    c.lineTo(170, 30);
    c.quadraticCurveTo(184, 50, 172, 84);
    c.lineTo(162, 80);
    c.quadraticCurveTo(166, 58, 158, 56);
    c.closePath();
    c.fillStyle = COR.vermelho;
    c.fill();
    c.stroke();
    disco(c, COR.creme, 100, 50, 5, true);
  }
  function cavaloPeso(c) {   // canvas de 44 × 44 u: o contrapeso, que gira no meio
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(22, 22);
    c.arc(22, 22, 20, Math.PI * 0.15, Math.PI * 0.85);
    c.closePath();
    c.fillStyle = COR.marinho;
    c.fill();
    c.stroke();
    linha(c, COR.traco, 6, [22, 22], [22, 6]); linha(c, COR.amarelo, 3, [22, 22], [22, 6]);
    disco(c, COR.creme, 22, 22, 4, true);
  }
  // as partes de um cavalo de pau com o canto em (x, y), no tamanho k, e a fase "d" (segundos) do vaivém
  function cavalo(x, y, k, d) {
    const v = { '--t': '2.6s', '--d': `${d}s` };
    return [
      { x: x + 34 * k, y: y + 82 * k, w: 44 * k, h: 44 * k, k, desenha: cavaloPeso, cls: 'vin-gira', v: { '--t': '5.2s', '--d': `${d}s` } },
      { x: x + 172 * k, y: y + 70 * k, w: 4 * k, h: 40 * k, k, desenha: c => { linha(c, COR.traco, 3, [2, 0], [2, 40]); linha(c, COR.cremeSombra, 1.2, [2, 0], [2, 40]); }, cls: 'vin-vaivem', v: { ...v, '--ay': '27%' } },
      { x, y, w: 200 * k, h: 130 * k, k, desenha: cavaloBase },
      { x, y: y - 12 * k, w: 200 * k, h: 100 * k, k, desenha: cavaloViga, cls: 'vin-balanca', origem: '50% 50%', v: { ...v, '--a': '7deg' } },
    ];
  }
  function fumaca(x, y, r, d, t, cor) {
    return { x: x - r, y: y - r, w: r * 2, h: r * 2, desenha: c => disco(c, cor || 'rgba(255, 255, 255, 0.85)', r, r, r), cls: 'vin-fumaca', v: { '--d': `${d}s`, '--t': `${t || 4}s` } };
  }
  const nuvens = lista => lista.map(([x, y, k, t, d]) => ({ x, y: y - 30 * k, w: 70 * k, h: 34 * k, k, desenha: c => nuvem(c, 1, 28, 1), cls: 'vin-vaivem', v: { '--t': `${t}s`, '--d': `${d || 0}s`, '--ax': '9%' } }));
  // faixa que corre para a esquerda sem emenda: o desenho se repete a cada "passo" u, numa tira de 1600 u (sobra dos
  // dois lados da caixa, para o palco largo do computador)
  const TIRA = 1600;
  function tira(y, h, passo, segundos, desenha) {
    return {
      x: -640, y, w: TIRA, h, cls: 'vin-corre', v: { '--px': `${(-passo / TIRA * 100).toFixed(4)}%`, '--t': `${segundos}s` },
      desenha: c => { for (let x = 0; x < TIRA; x += passo) { c.save(); c.translate(x, 0); desenha(c); c.restore(); } },
    };
  }
  const ROTULO_TEXTO = 24, ROTULO_LONGO = 30;

  /* ------------------------------------------------------------ o catálogo
   * Cada cena: o_que (para o texto alternativo e o LEIAME), campos (os parâmetros, conferidos por LabNucleo),
   * descrever(p, depois) e montar(p) -> { fundo(c, v), partes, depoisMs }.
   * Parte: { x, y, w, h } em u (dentro da parte de fora, quando é "filho"), mais:
   *   desenha(c)      pinta num canvas de w × h u (ou de w/k × h/k, com "k"); "cx, cy, cw, ch" põem o canvas num
   *                   retângulo diferente do da parte (tira que corre dentro de um corte)
   *   cls, origem     classe de movimento e origem do giro, no canvas; "wcls" e "v" (variáveis do CSS), na parte
   *   quando          "antes" ou "depois" da resposta (sem isso, sempre)
   *   corte, raio     a parte corta o que passa dela (com cantos arredondados)
   *   filhos          partes dentro desta
   *   peca            um desenho de pecas.js (navio, caminhão), com "w" e "movimento"
   *   rotulo, sub     texto em HTML, com (x, y) no ponto de "ancora" ('c', 'e', 'd'); "ate": 'direita' ou 'esquerda'
   *                   deixa quebrar a linha na borda do palco e 'palco' usa a largura toda, andando para o lado; "destaque" acende o rótulo depois da resposta; "nota"
   *                   é letra miúda. Os rótulos ficam só no nível de fora (a camada os mantém dentro do palco) */
  const CENAS = {
    'barril': {
      o_que: 'um barril que enche por uma torneira',
      campos: { cheio: { tipo: 'numero', min: 10, max: 90, inteiro: true }, rotulo: { tipo: 'texto', max: ROTULO_TEXTO }, depois: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever(p, depois) {
        if (p.cheio == null) return `um barril de petróleo, enchendo por uma torneira${depois && p.depois ? `. Na marca de cheio: ${p.depois}` : ''}`;
        return `um barril com uma parte cheia${p.rotulo ? ` (${p.rotulo})` : ''}${depois ? ` e o resto preenchido${p.depois ? ` (${p.depois})` : ''}` : ' e o resto em branco, com um ponto de interrogação'}`;
      },
      montar(p) {
        const partido = p.cheio != null;
        const cheio = partido ? p.cheio : 100;
        const nivel = 100 - cheio;                 // % da janela que fica vazia
        const JX = 102, JY = 100, JW = 76, JH = 114;   // a janela do barril
        const cor = partido ? PARTES[0] : COR.oleo, corOnda = partido ? '#a6d2ff' : '#7d6a9c', corResto = PARTES[2];
        const vidro = partido ? '#0b1a33' : '#bfe6f5';
        const liquido = (corpo, onda) => [
          { x: 0, y: -4, w: JW, h: 9, cx: 0, cw: JW * 3, cls: 'vin-corre', v: { '--px': '-33.333%', '--t': '3.2s' },
            desenha: c => { c.fillStyle = onda; c.beginPath(); c.moveTo(0, 9); for (let x = 0; x <= JW * 3; x += 4) c.lineTo(x, 4 + Math.sin(x / JW * Math.PI * 4) * 2.2); c.lineTo(JW * 3, 9); c.closePath(); c.fill(); } },
          { x: 0, y: 4, w: JW, h: JH, desenha: c => { c.fillStyle = corpo; c.fillRect(0, 0, JW, JH); c.fillStyle = onda; c.fillRect(0, 0, JW, 2.5); c.fillStyle = 'rgba(255, 255, 255, 0.14)'; c.fillRect(10, 8, 7, JH); } },
        ];
        const partes = [
          ...nuvens([[18, 58, 0.8, 13], [236, 40, 0.62, 17, -6]]),
          // o cano e a torneira
          { x: -347, y: 14, w: 500, h: 44, desenha(c) {
            caixa(c, COR.amarelo, 0, 8, 484, 12, true);
            caixa(c, COR.amareloSombra, 1, 16, 482, 3);
            for (const x of [300, 420]) caixa(c, COR.aco, x, 5, 8, 18, true);
            forma(c, COR.aco, [[476, 4], [498, 4], [498, 24], [490, 24], [490, 40], [478, 40], [478, 24], [476, 24]], true);
            linha(c, COR.traco, 2.5, [487, 4], [487, -2]);
            caixa(c, COR.vermelho, 477, 0, 20, 5, true);
          } },
          { x: JX, y: JY, w: JW, h: JH, desenha: c => caixa(c, vidro, 0, 0, JW, JH) },
          // o jorro, por dentro do barril: some quando o barril enche
          { x: 136, y: JY, w: 8, h: JH, corte: true, wcls: 'vin-some', v: { '--t': '2.9s' }, filhos: [
            { x: 0, y: -JH, w: 8, h: JH * 2, cls: 'vin-corre', v: { '--py': '50%', '--t': '0.7s' }, desenha: c => { c.fillStyle = cor; c.fillRect(1, 0, 6, JH * 2); c.fillStyle = corOnda; for (let y = 0; y < JH * 2; y += JH / 4) c.fillRect(2.5, y, 1.6, JH / 8); } },
          ] },
          { x: JX, y: JY, w: JW, h: JH, corte: true, filhos: [
            { x: 0, y: 0, w: JW, h: JH, wcls: 'vin-enche', v: { '--nivel': `${nivel}%`, '--t': '2.8s' }, filhos: liquido(cor, corOnda) },
          ] },
        ];
        if (partido) {
          // depois da resposta, o resto do barril enche por cima da primeira parte
          partes.push({ x: JX, y: JY, w: JW, h: JH * nivel / 100, corte: true, quando: 'depois', filhos: [
            { x: 0, y: 0, w: JW, h: JH * nivel / 100, wcls: 'vin-enche', v: { '--t': '1.4s', '--d': '0.25s' }, filhos: liquido(corResto, '#ffd56b') },
          ] });
        }
        partes.push(
          // o barril, com a janela aberta no meio
          { x: 80, y: 52, w: 120, h: 184, desenha(c) {
            const jx = JX - 80, jy = JY - 52;
            c.lineWidth = 3;
            barril(c, 4, 4, 112, 176, COR.aco, '#234a73', COR.acoClaro);
            elipse(c, COR.traco, 60, 18.5, 8, 3);
            c.save();
            c.globalCompositeOperation = 'destination-out';
            redonda(c, '#000', jx, jy, JW, JH, 8);
            c.restore();
            arredondar(c, jx, jy, JW, JH, 8);
            c.stroke();
            // marcas de nível e o brilho do vidro
            for (let i = 1; i < 10; i++) linha(c, partido ? COR.creme : '#e9f7fc', i === 5 ? 2 : 1.2, [jx + JW - (i === 5 ? 13 : 8), jy + JH * i / 10], [jx + JW - 2.5, jy + JH * i / 10]);
            forma(c, 'rgba(255, 255, 255, 0.13)', [[jx + 7, jy + 6], [jx + 20, jy + 6], [jx + 7, jy + 36]]);
          } },
          // o jorro, da torneira à boca do barril, e a gota que fica pingando depois
          { x: 136, y: 54, w: 8, h: 17, wcls: 'vin-some', v: { '--t': '2.9s' }, desenha: c => { c.fillStyle = cor; c.fillRect(1, 0, 6, 17); } },
          { x: 136.5, y: 54, w: 7, h: 11, desenha: c => gota(c, cor, 3.5, 7, 3), cls: 'vin-pinga', v: { '--t': '3.4s', '--d': '3.2s', '--queda': '110%' } },
        );
        if (partido) {
          const yNivel = JY + JH * nivel / 100;
          partes.push(
            { x: JX + JW, y: yNivel - 4, w: 38, h: 8, desenha: c => { linha(c, COR.traco, 2.5, [0, 4], [34, 4]); disco(c, COR.traco, 34, 4, 3); } },
            { rotulo: p.rotulo, x: JX + JW + 44, y: yNivel + JH * cheio / 200, ancora: 'e', ate: 'direita' },
            { rotulo: '?', x: JX + JW / 2, y: JY + JH * nivel / 200, quando: 'antes', interrogacao: true },
            { rotulo: p.depois, x: JX + JW + 44, y: JY + JH * nivel / 200, ancora: 'e', ate: 'direita', quando: 'depois', destaque: true, v: { '--d': '900ms' } },
          );
        } else {
          partes.push(
            { x: JX + JW + 28, y: JY - 2, w: 14, h: JH + 4, quando: 'depois', cls: 'vin-surge', v: { '--d': '500ms' }, desenha: c => { linha(c, COR.traco, 2.8, [7, 2], [7, JH + 2]); linha(c, COR.traco, 2.8, [1, 2], [13, 2]); linha(c, COR.traco, 2.8, [1, JH + 2], [13, JH + 2]); } },
            { rotulo: p.depois, x: JX + JW + 48, y: JY + JH / 2, ancora: 'e', ate: 'direita', quando: 'depois', destaque: true, v: { '--d': '700ms' } },
          );
        }
        return {
          depoisMs: partido ? 1700 : 1100,
          fundo(c, v) { ceu(c, v, 214); cais(c, v, 214); elipse(c, 'rgba(10, 31, 61, 0.35)', 140, 232, 66, 6); },
          partes,
        };
      },
    },

    'cem-barris': {
      o_que: 'cem barris numa estante, em dez fileiras de dez',
      campos: { acesos: { tipo: 'numero', min: 1, max: 99, inteiro: true, obrigatorio: true }, rotulo: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever: (p, depois) => `cem barris numa estante, em dez fileiras de dez${depois ? `. ${p.acesos} deles acendem${p.rotulo ? `: ${p.rotulo}` : ''}` : ''}`,
      montar(p) {
        const X0 = 33, Y0 = 34, PX = 25.6, PY = 19.2, BW = 20, BH = 15.5;
        const um = (c, x, y, cor, sombra, tampa) => {
          redonda(c, cor, x, y + 2, BW, BH - 2, 2.5, false);
          c.fillStyle = sombra; c.fillRect(x + BW * 0.68, y + 3, BW * 0.3, BH - 4);
          linha(c, COR.traco, 0.9, [x, y + 7], [x + BW, y + 7]); linha(c, COR.traco, 0.9, [x, y + 11.5], [x + BW, y + 11.5]);
          arredondar(c, x, y + 2, BW, BH - 2, 2.5); c.stroke();
          elipse(c, tampa, x + BW / 2, y + 2.4, BW / 2, 2.4, true);
        };
        const partes = [{ x: 0, y: 0, w: W, h: H, desenha(c) {
          c.lineWidth = 1.3;
          for (let l = 0; l < 10; l++) {
            const y = Y0 + l * PY;
            caixa(c, '#101b33', X0 - 9, y + BH, 10 * PX + 12, 2.6);
            for (let k = 0; k < 10; k++) um(c, X0 + k * PX, y, '#3d5f8a', '#2b486e', '#5d7fa8');
          }
          for (const x of [X0 - 9, X0 + 10 * PX + 1]) caixa(c, '#101b33', x, Y0 - 8, 3, 10 * PY + 10);
        } }];
        // os acesos, de baixo para cima e da esquerda para a direita: uma fileira por canvas, uma depois da outra
        for (let l = 9, resto = p.acesos, i = 0; l >= 0 && resto > 0; l--, i++) {
          const n = Math.min(10, resto);
          resto -= n;
          partes.push({ x: X0 - 2, y: Y0 + l * PY - 2, w: 10 * PX, h: PY, quando: 'depois', cls: 'vin-acende', v: { '--d': `${200 + i * 170}ms` },
            desenha(c) { c.lineWidth = 1.3; for (let k = 0; k < n; k++) um(c, 2 + k * PX, 2, PARTES[0], PARTES_SOMBRA[0], '#c9e4ff'); } });
        }
        partes.push(
          // um brilho que passa pela estante
          { x: X0 - 6, y: Y0 - 4, w: 10 * PX + 8, h: 10 * PY + 4, corte: true, filhos: [{ x: 0, y: 0, w: 38, h: 10 * PY + 4, cls: 'vin-varre', desenha: c => forma(c, 'rgba(255, 255, 255, 0.13)', [[14, 0], [38, 0], [24, 10 * PY + 4], [0, 10 * PY + 4]]) }] },
          { rotulo: '100 barris', x: X0 - 8, y: 14, ancora: 'e', ate: 'palco', quando: p.rotulo ? 'antes' : undefined },
          { rotulo: p.rotulo, x: X0 - 8, y: 14, ancora: 'e', ate: 'palco', quando: 'depois', destaque: true },
        );
        return {
          depoisMs: 500 + Math.ceil(p.acesos / 10) * 170,
          fundo(c, v) {
            chao(c, v, v.y0, COR.parede);
            c.fillStyle = COR.paredeSombra;
            for (let x = Math.floor(v.x0 / 64) * 64; x < v.x1; x += 64) c.fillRect(x, v.y0, 2, 230 - v.y0);
            chao(c, v, 230, COR.cais);
            c.fillStyle = COR.caisSombra; c.fillRect(v.x0, 230, v.x1 - v.x0, 3);
          },
          partes,
        };
      },
    },

    'navio-tanque': {
      o_que: 'um navio-tanque no mar',
      campos: { rotulo: { tipo: 'texto', max: ROTULO_TEXTO } },
      descrever: p => `um navio-tanque navegando no mar${p.rotulo ? `, com a carga: ${p.rotulo}` : ''}`,
      montar(p) {
        const MAR = 160;
        const onda = (w, g) => c => { linha(c, COR.espuma, g, [4, 3], [4 + w, 3]); linha(c, COR.espuma, g * 0.7, [4 + w + 26, 7], [4 + w * 1.5 + 26, 7]); };
        return {
          fundo(c, v) {
            ceu(c, v, MAR);
            disco(c, '#fff6c2', 268, 46, 17); disco(c, '#ffe27a', 268, 46, 12.5);
            chao(c, v, MAR, COR.mar);
            c.fillStyle = COR.marClaro; c.fillRect(v.x0, MAR, v.x1 - v.x0, 4);
            c.fillStyle = COR.agua; c.fillRect(v.x0, 208, v.x1 - v.x0, v.y1 - 208);
          },
          partes: [
            ...nuvens([[10, 60, 0.9, 14], [150, 44, 0.6, 18, -5], [228, 96, 0.7, 16, -9]]),
            tira(MAR + 8, 10, 96, 16, onda(22, 1.6)),
            fumaca(62, 122, 6, 0, 4.5), fumaca(62, 122, 6, -2.2, 4.5),
            { peca: 'navio-tanque-a', x: 40, y: 104, w: 240, movimento: 'boia' },
            tira(200, 10, 120, 7, onda(34, 2.4)),
            tira(220, 10, 150, 5, onda(46, 3)),
            { rotulo: p.rotulo, x: 166, y: 92 },
          ],
        };
      },
    },

    'torre': {
      // A ordem das saídas vem da EIA (ver LEIAME.md): a gasolina sai no alto da torre; querosene e diesel, na faixa do
      // meio, sem ordem entre os dois. Por isso a primeira saída fica em cima e as outras duas na mesma altura, uma de
      // cada lado.
      o_que: 'a torre de uma refinaria: uma saída em cima e até duas no meio, na mesma altura',
      campos: {
        rotulos: { tipo: 'textos', min: 1, max: 3, cada: ROTULO_TEXTO, obrigatorio: true },
        antes: { tipo: 'indices', de: 'rotulos' }, destaque: { tipo: 'indice', de: 'rotulos' }, saidas_depois: { tipo: 'logico' },
      },
      descrever(p, depois) {
        const r = p.rotulos, n = r.length;
        const torre = 'a torre de uma refinaria, com o forno aceso e petróleo bruto entrando embaixo';
        if (!depois) {
          if (p.saidas_depois) return torre;
          const ja = p.antes || [], falta = n - ja.length;
          const saidas = n === 1 ? 'uma saída em cima' : n === 2 ? 'uma saída em cima e outra no meio' : 'uma saída em cima e duas no meio, na mesma altura';
          const semNome = falta === 1 ? (ja.length ? 'A outra saída está' : 'A saída está') : (ja.length ? 'As outras saídas estão' : 'As saídas estão');
          return `${torre}, ${saidas}${ja.length ? `. Já sai: ${ja.map(i => `${r[i]} (${i ? 'no meio' : 'em cima'})`).join(', ')}` : ''}${falta ? `. ${semNome} sem nome, com um ponto de interrogação` : ''}`;
        }
        const meio = r.slice(1);
        return `${torre}. Em cima sai ${r[0]}${meio.length ? `; no meio${meio.length > 1 ? ', na mesma altura' : ''}, ${meio.join(' e ')}` : ''}${p.destaque != null ? `. Em destaque: ${r[p.destaque]}` : ''}`;
      },
      montar(p) {
        const n = p.rotulos.length, escondidas = p.saidas_depois === true, ja = escondidas ? [] : p.antes || [];
        // cada saída: a altura do anel e o lado para onde o cano sai (a terceira é a segunda espelhada)
        const SAIDAS = [{ y: 64, lado: 1 }, { y: 128, lado: 1 }, { y: 128, lado: -1 }].slice(0, n);
        const EIXO = 146;                                  // o meio da torre
        const esp = (x, w, lado) => (lado > 0 ? x : 2 * EIXO - x - (w || 0));   // espelha em volta da torre
        // anel da torre, cano, bico, prateleira e o pote que recebe: canvas de 90 × 46 u, com a torre à esquerda
        const saida = lado => c => {
          if (lado < 0) { c.translate(90, 0); c.scale(-1, 1); }
          caixa(c, COR.aco, 2, 2, 46, 9, true);
          forma(c, COR.amarelo, [[48, 2.5], [76, 2.5], [76, 16], [67, 16], [67, 10.5], [48, 10.5]], true);
          caixa(c, COR.aco, 64.5, 15, 14, 4.5, true);
          linha(c, COR.traco, 2.5, [45, 43.5], [87, 43.5]);
          forma(c, 'rgba(216, 246, 247, 0.55)', [[60, 27], [83, 27], [81, 42.5], [62, 42.5]], true);
        };
        const partes = [
          ...nuvens([[204, 40, 0.7, 15], [238, 110, 0.5, 19, -8]]),
          fumaca(146, 24, 6, 0, 4.2), fumaca(146, 24, 6, -2.1, 4.2), fumaca(24, 122, 5, -1, 5, 'rgba(226, 232, 240, 0.85)'),
          { x: 0, y: 0, w: 180, h: H, desenha(c) {
            // forno, com a chaminé, e o cano até a torre
            caixa(c, COR.marinho, 18, 132, 12, 36, true);
            caixa(c, COR.traco, 15, 128, 18, 5);
            caixa(c, COR.aco, 8, 166, 48, 48, true);
            caixa(c, COR.acoClaro, 10, 168, 44, 5);
            redonda(c, '#0b1a33', 20, 182, 24, 26, 5, true);
            caixa(c, COR.amarelo, 56, 190, 70, 9, true);
            caixa(c, COR.amareloSombra, 57, 195.5, 68, 2.5);
            caixa(c, COR.aco, 87, 187.5, 7, 14, true);
            // torre
            caixa(c, COR.aco, 142, 28, 8, 14, true);
            const corpo = () => { c.beginPath(); c.moveTo(126, 210); c.lineTo(126, 58); c.arc(146, 58, 20, Math.PI, 0); c.lineTo(166, 210); c.closePath(); };
            corpo(); c.fillStyle = COR.creme; c.fill();
            c.save(); corpo(); c.clip(); c.fillStyle = COR.cremeSombra; c.fillRect(154, 30, 14, 190); c.fillStyle = 'rgba(255, 255, 255, 0.5)'; c.fillRect(131, 30, 4, 190); c.restore();
            corpo(); c.stroke();
            for (const y of [96, 160, 184]) linha(c, COR.cremeSombra, 1.4, [127, y], [165, y]);
            caixa(c, COR.marinho, 118, 205, 56, 9, true);
          } },
          { x: 23, y: 184, w: 18, h: 23, desenha: c => chama(c, 9, 22, 15, 20), cls: 'vin-chama' },
          { rotulo: 'petróleo bruto', x: 4, y: 234, ancora: 'e' },
        ];
        SAIDAS.forEach(({ y, lado }, i) => {
          const cor = PARTES[i % PARTES.length];
          // com "saidas_depois", a saída inteira espera a resposta; sem isso, só o nome, as gotas e o que enche o pote
          const quando = ja.includes(i) ? undefined : 'depois';
          partes.push(
            { x: esp(121, 90, lado), y: y - 7, w: 90, h: 46, quando: escondidas ? 'depois' : undefined, cls: escondidas ? 'vin-acende' : '', v: { '--d': `${i * 140}ms` }, desenha: saida(lado) },
            { x: esp(190, 5, lado), y: y + 12.5, w: 5, h: 8, quando, desenha: c => gota(c, cor, 2.5, 5, 2.1), cls: 'vin-gota', v: { '--t': '0.9s', '--d': `${-i * 0.23}s`, '--queda': '110%' } },
            { x: esp(183.6, 17.8, lado), y: y + 21.5, w: 17.8, h: 13.4, corte: true, quando, filhos: [{ x: 0, y: 0, w: 17.8, h: 13.4, wcls: 'vin-enche', v: { '--t': '1.5s', '--nivel': '22%' }, desenha: c => { c.fillStyle = cor; c.fillRect(0, 0, 18, 14); } }] },
            // o nome: à direita, ao lado do pote; à esquerda, em cima do cano (ao lado do pote ficaria sobre o forno)
            lado > 0
              ? { rotulo: p.rotulos[i], x: 213, y: y + 12, ancora: 'e', ate: 'direita', quando, destaque: p.destaque === i, v: { '--d': `${200 + i * 140}ms` } }
              : { rotulo: p.rotulos[i], x: 122, y: y - 28, ancora: 'd', ate: 'esquerda', quando, destaque: p.destaque === i, v: { '--d': `${200 + i * 140}ms` } },
          );
          if (quando && !escondidas) partes.push({ rotulo: '?', x: lado > 0 ? 228 : 96, y: lado > 0 ? y + 12 : y - 30, quando: 'antes', interrogacao: true });
        });
        return {
          depoisMs: 700 + n * 140,
          fundo(c, v) {
            ceu(c, v, 214);
            for (const [x, w, h] of [[236, 34, 26], [274, 26, 18]]) { redonda(c, '#4fb3e8', x, 214 - h, w, h + 4, 4); }
            cais(c, v, 214);
            c.lineWidth = 2.2;
            caixa(c, COR.pneu, v.x0 - 4, 196, 12 - v.x0, 9, true);
          },
          partes,
        };
      },
    },

    'caminhao-e-aviao': {
      o_que: 'um caminhão-tanque na estrada e um avião subindo',
      campos: { rotulos: { tipo: 'textos', min: 2, max: 2, cada: ROTULO_TEXTO }, depois: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever(p, depois) {
        const r = p.rotulos || [];
        return `um caminhão-tanque na estrada${r[0] ? ` (${r[0]})` : ''} e um avião subindo${r[1] ? ` (${r[1]})` : ''}${depois ? `. Um barril aparece, com uma seta para o caminhão e outra para o avião${p.depois ? `: ${p.depois}` : ''}` : ''}`;
      },
      montar(p) {
        const r = p.rotulos || [];
        return {
          depoisMs: 900,
          fundo(c, v) {
            ceu(c, v, 196);
            forma(c, '#4fb3e8', [[v.x0, 196], [v.x0, 176], [30, 160], [78, 182], [120, 166], [176, 186], [232, 170], [290, 184], [v.x1, 172], [v.x1, 196]]);
            chao(c, v, 194, COR.grama);
            c.fillStyle = COR.gramaSombra; c.fillRect(v.x0, 202, v.x1 - v.x0, 4);
            chao(c, v, 206, COR.cais);
            c.fillStyle = COR.creme; c.fillRect(v.x0, 208, v.x1 - v.x0, 1.6);
          },
          partes: [
            ...nuvens([[196, 66, 0.9, 14], [222, 126, 0.55, 19, -7], [-6, 146, 0.6, 17, -3]]),
            tira(229, 5, 64, 1.1, c => redonda(c, COR.creme, 6, 0.5, 30, 3.5, 1.5)),
            { x: 16, y: 28, w: 156, h: 62.4, k: 1.2, gira: -11, desenha: aviao, cls: 'vin-vaivem', v: { '--ay': '5%', '--t': '2.3s' } },
            { x: 0, y: 0, w: W, h: H, quando: 'depois', cls: 'vin-acende', v: { '--d': '350ms' }, desenha(c) {
              c.lineWidth = 3; c.setLineDash([1, 7]);
              c.beginPath(); c.moveTo(44, 148); c.quadraticCurveTo(40, 112, 70, 96); c.stroke();
              c.beginPath(); c.moveTo(70, 190); c.lineTo(156, 190); c.stroke();
              c.setLineDash([]);
              forma(c, COR.traco, [[66, 90], [80, 92], [71, 102]]);
              forma(c, COR.traco, [[156, 184], [166, 190], [156, 196]]);
            } },
            { x: 22, y: 150, w: 46, h: 60, quando: 'depois', cls: 'vin-surge', desenha: c => { c.lineWidth = 2.4; barril(c, 2, 2, 42, 56, COR.aco, '#234a73', COR.acoClaro); } },
            { peca: 'caminhao-tanque', x: 164, y: 166.5, w: 142, movimento: 'roda' },
            { rotulo: r[1], x: 96, y: 108 },
            { rotulo: r[0], x: 262, y: 148 },
            { rotulo: p.depois, x: 74, y: 226, ancora: 'd', quando: 'depois', destaque: true, v: { '--d': '500ms' } },
          ],
        };
      },
    },

    'cavalo-de-pau': {
      o_que: 'uma bomba de poço de petróleo (cavalo de pau) subindo e descendo',
      campos: {},
      descrever: () => 'uma bomba de poço de petróleo, do tipo cavalo de pau, subindo e descendo num campo; outra, menor, ao fundo',
      montar() {
        return {
          fundo(c, v) {
            ceu(c, v, 192);
            disco(c, '#fff6c2', 50, 50, 17); disco(c, '#ffe27a', 50, 50, 12.5);
            forma(c, COR.morro, [[196, 192], [214, 166], [262, 166], [276, 178], [v.x1, 178], [v.x1, 192]]);
            forma(c, COR.morro, [[v.x0, 192], [v.x0, 174], [-20, 174], [-4, 192]]);
            chao(c, v, 190, COR.terra);
            c.fillStyle = COR.terraSombra; c.fillRect(v.x0, 190, v.x1 - v.x0, 2.5);
            for (const [x, y, w] of [[24, 204, 30], [118, 226, 44], [262, 208, 26], [-60, 222, 40], [356, 224, 36]]) redonda(c, COR.terraSombra, x, y, w, 3, 1.5);
            c.fillRect(v.x0, 234, v.x1 - v.x0, v.y1 - 234);
            c.lineWidth = 2.2;
            caixa(c, COR.pneu, 256, 208, v.x1 - 250, 6, true);
          },
          partes: [
            ...nuvens([[120, 52, 0.85, 15], [226, 92, 0.55, 19, -6]]),
            ...cavalo(2, 150, 0.36, -1.1),
            ...cavalo(76, 92, 1, 0),
            { x: 6, y: 186, w: 64, h: 50, desenha(c) { c.lineWidth = 2.2; barril(c, 30, 4, 28, 40, COR.vermelho, COR.vermelhoSombra, '#e8735f'); barril(c, 3, 9, 28, 40, COR.aco, '#234a73', COR.acoClaro); } },
          ],
        };
      },
    },

    'poco-1859': {
      o_que: 'um poço de petróleo de 1859, com torre de madeira',
      campos: {},
      descrever: (p, depois) => `um poço de petróleo de 1859, ao entardecer: torre de madeira, casa de máquinas com chaminé, uma viga que sobe e desce e barris de madeira${depois ? '. Um lampião aceso pende de um poste, e a janela da casa se ilumina' : ''}`,
      montar() {
        const perna = (c, a, b) => { linha(c, COR.traco, 7.5, a, b); linha(c, COR.madeira, 4.2, a, b); };
        return {
          depoisMs: 700,
          fundo(c, v) {
            ceu(c, v, 204, '#4b3f8f', '#fbb96c');
            for (const [x, y, r] of [[30, 22, 1.2], [96, 40, 1], [150, 14, 1.3], [250, 30, 1.1], [300, 58, 1], [-40, 50, 1.1], [370, 26, 1.2]]) disco(c, 'rgba(255, 243, 214, 0.8)', x, y, r);
            disco(c, '#ffe9b0', 64, 200, 22);
            forma(c, '#5a3f78', [[v.x0, 204], [v.x0, 178], [-10, 168], [40, 186], [96, 170], [150, 190], [210, 174], [262, 188], [330, 166], [v.x1, 180], [v.x1, 204]]);
            for (const x of [-30, 8, 118, 138, 246, 318, 352]) forma(c, '#3f2a5c', [[x, 198], [x + 7, 170], [x + 14, 198]]);
            chao(c, v, 198, '#7a4f2e');
            c.fillStyle = '#946238'; c.fillRect(v.x0, 198, v.x1 - v.x0, 3);
            c.fillStyle = '#5e3b21'; c.fillRect(v.x0, 228, v.x1 - v.x0, v.y1 - 228);
          },
          partes: [
            fumaca(35, 104, 6, 0, 5, 'rgba(255, 236, 214, 0.8)'), fumaca(35, 104, 6, -2.5, 5, 'rgba(255, 236, 214, 0.8)'),
            { x: 0, y: 0, w: W, h: H, desenha(c) {
              // torre de madeira: duas pernas, travessas e cruzes
              const larg = y => [160 + (214 - y) / 178 * 25, 232 - (214 - y) / 178 * 25];
              const niveis = [214, 178, 140, 102, 66, 40];
              linha(c, COR.traco, 2.2, [196, 34], [196, 210]);
              for (let i = 0; i < niveis.length - 1; i++) {
                const [a0, b0] = larg(niveis[i]), [a1, b1] = larg(niveis[i + 1]);
                linha(c, COR.madeiraSombra, 2.6, [a0, niveis[i]], [b1, niveis[i + 1]]); linha(c, COR.madeiraSombra, 2.6, [b0, niveis[i]], [a1, niveis[i + 1]]);
                linha(c, COR.traco, 5, [a1, niveis[i + 1]], [b1, niveis[i + 1]]); linha(c, COR.madeiraClara, 2.6, [a1, niveis[i + 1]], [b1, niveis[i + 1]]);
              }
              perna(c, [160, 214], [185, 36]); perna(c, [232, 214], [207, 36]);
              caixa(c, COR.madeira, 180, 28, 32, 8, true);
              disco(c, COR.madeiraClara, 196, 26, 4.5, true);
              // casa de máquinas
              caixa(c, COR.marinho, 30, 110, 10, 36, true);
              caixa(c, COR.madeiraClara, 22, 156, 70, 58, true);
              for (let x = 32; x < 92; x += 10) linha(c, COR.madeira, 1.2, [x, 158], [x, 212]);
              forma(c, COR.madeiraSombra, [[13, 159], [57, 131], [101, 159]], true);
              caixa(c, '#1f1638', 36, 172, 22, 22, true);
              caixa(c, COR.madeiraSombra, 66, 178, 18, 36, true);
              // o poste da viga
              perna(c, [128, 214], [128, 150]); perna(c, [114, 214], [128, 176]); perna(c, [142, 214], [128, 176]);
              // barris e a placa do ano
              c.lineWidth = 2.2;
              pipa(c, 238, 160, 22, 26); pipa(c, 224, 186, 26, 28); pipa(c, 250, 188, 24, 26);
              perna(c, [300, 214], [300, 128]);
              linha(c, COR.traco, 3, [300, 158], [280, 158]);
              forma(c, COR.madeiraClara, [[272, 124], [318, 126], [318, 146], [272, 144]], true);
              letra(c, '1859', 295, 135.5, 13, COR.traco);
            } },
            { x: 194, y: 150, w: 4, h: 64, desenha: c => linha(c, COR.traco, 2.6, [2, 0], [2, 64]), cls: 'vin-vaivem', v: { '--ay': '9%', '--t': '1.7s' } },
            { x: 62, y: 120, w: 140, h: 60, origem: '47.143% 50%', cls: 'vin-balanca', v: { '--a': '5deg', '--t': '1.7s' }, desenha(c) {
              linha(c, COR.traco, 4.5, [10, 30], [28, 58]); linha(c, COR.madeiraClara, 2, [10, 30], [28, 58]);
              perna(c, [6, 30], [134, 30]);
              forma(c, COR.madeira, [[126, 22], [138, 24], [138, 38], [126, 38]], true);
              disco(c, COR.madeiraClara, 66, 30, 4, true);
            } },
            { x: 78, y: 176, w: 34, h: 34, cls: 'vin-gira', v: { '--t': '3.4s' }, desenha(c) {
              disco(c, null, 17, 17, 14, true);
              c.lineWidth = 5; c.strokeStyle = COR.traco; disco(c, null, 17, 17, 13, true);
              c.lineWidth = 2.6; c.strokeStyle = COR.madeiraClara; disco(c, null, 17, 17, 13, true);
              for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; linha(c, COR.traco, 2.2, [17 - Math.cos(a) * 12, 17 - Math.sin(a) * 12], [17 + Math.cos(a) * 12, 17 + Math.sin(a) * 12]); }
              disco(c, COR.madeira, 17, 17, 3.5, true);
            } },
            // depois da resposta: a janela e o lampião acendem
            { x: 37.5, y: 173.5, w: 19, h: 19, quando: 'depois', cls: 'vin-brilho', v: { '--o0': '0.75', '--t': '1.4s' }, desenha: c => { caixa(c, COR.fogoClaro, 0, 0, 19, 19); linha(c, COR.traco, 1.6, [9.5, 0], [9.5, 19]); linha(c, COR.traco, 1.6, [0, 9.5], [19, 9.5]); } },
            { x: 226, y: 124, w: 110, h: 110, quando: 'depois', cls: 'vin-brilho', v: { '--o0': '0.6', '--t': '1.4s' }, desenha: c => clarao(c, 55, 55, 55, 'rgba(255, 220, 120, 0.8)') },
            { x: 268, y: 158, w: 26, h: 40, quando: 'depois', cls: 'vin-surge', desenha(c) {
              c.lineWidth = 2;
              linha(c, COR.traco, 2, [13, 0], [13, 6]);
              forma(c, COR.traco, [[6, 10], [13, 5], [20, 10]]);
              redonda(c, 'rgba(255, 236, 170, 0.95)', 6, 10, 14, 20, 4, true);
              chama(c, 13, 28, 8, 14);
              caixa(c, COR.amareloSombra, 4, 30, 18, 6, true);
            } },
          ],
        };
      },
    },

    'lampiao': {
      o_que: 'um lampião a querosene aceso sobre uma mesa',
      campos: {},
      descrever: () => 'um lampião a querosene aceso sobre uma mesa de madeira, à noite. Pela janela se vê a torre de madeira de um poço de petróleo, sob a lua',
      montar() {
        return {
          fundo(c, v) {
            chao(c, v, v.y0, COR.noite);
            c.fillStyle = '#231f47';
            for (let x = Math.floor(v.x0 / 40) * 40; x < v.x1; x += 40) c.fillRect(x, v.y0, 1.5, 200 - v.y0);
            chao(c, v, 198, COR.madeira);
            c.fillStyle = COR.madeiraClara; c.fillRect(v.x0, 198, v.x1 - v.x0, 3.5);
            c.fillStyle = COR.madeiraSombra; c.fillRect(v.x0, 210, v.x1 - v.x0, v.y1 - 210);
          },
          partes: [
            { x: 78, y: 12, w: 244, h: 244, cls: 'vin-brilho', v: { '--o0': '0.72', '--t': '1.7s' }, desenha: c => clarao(c, 122, 122, 122, 'rgba(255, 196, 92, 0.62)') },
            { x: 0, y: 0, w: W, h: H, desenha(c) {
              // a janela: noite, lua, morros e a torre do poço
              caixa(c, COR.madeira, 18, 34, 100, 120, true);
              const g = c.createLinearGradient(0, 42, 0, 146); g.addColorStop(0, '#101c4a'); g.addColorStop(1, '#3a5aa6');
              c.fillStyle = g; c.fillRect(26, 42, 84, 104);
              for (const [x, y] of [[36, 54], [52, 70], [70, 50], [100, 84], [44, 92], [84, 104]]) disco(c, '#fff3d6', x, y, 1);
              disco(c, '#fff3d6', 92, 62, 9); disco(c, '#e6d8b4', 95, 60, 2.2);
              forma(c, '#0b1433', [[26, 146], [26, 128], [50, 118], [78, 132], [110, 120], [110, 146]]);
              for (const [a, b] of [[[44, 132], [52, 86]], [[68, 132], [60, 86]], [[46, 120], [66, 120]], [[48, 106], [64, 106]], [[46, 120], [64, 106]], [[66, 120], [48, 106]], [[50, 86], [62, 86]]]) linha(c, '#0b1433', 2, a, b);
              c.lineWidth = 2; c.strokeRect(26, 42, 84, 104);
              caixa(c, COR.madeira, 66, 42, 4.5, 104, true); caixa(c, COR.madeira, 26, 91, 84, 4.5, true);
              caixa(c, COR.madeiraClara, 12, 152, 112, 8, true);
              // o barril e a caneca, na mesa
              c.lineWidth = 2.2;
              pipa(c, 262, 152, 38, 46);
              forma(c, COR.aco, [[238, 180], [254, 180], [252, 198], [240, 198]], true);
              // o lampião: pé, depósito, colar e botão do pavio
              c.lineWidth = 2.5;
              forma(c, COR.amareloSombra, [[176, 198], [224, 198], [216, 189], [184, 189]], true);
              elipse(c, COR.amarelo, 200, 177, 28, 15, true);
              c.save(); c.beginPath(); c.ellipse(200, 177, 28, 15, 0, 0, Math.PI * 2); c.clip(); c.fillStyle = COR.amareloSombra; c.fillRect(214, 160, 20, 34); c.fillStyle = 'rgba(255, 255, 255, 0.45)'; c.fillRect(180, 166, 7, 14); c.restore();
              linha(c, COR.traco, 2.5, [211, 160], [222, 160]); disco(c, COR.amarelo, 224, 160, 3.6, true);
              caixa(c, COR.aco, 188, 155, 24, 9, true);
              caixa(c, COR.amareloSombra, 192, 149, 16, 7, true);
            } },
            { x: 191, y: 116, w: 18, h: 34, desenha: c => chama(c, 9, 33, 14, 30), cls: 'vin-chama', v: { '--t': '1.1s' } },
            { x: 170, y: 74, w: 60, h: 82, desenha(c) {
              c.strokeStyle = '#d9f3fb'; c.lineWidth = 2;
              c.beginPath();
              c.moveTo(19, 80); c.bezierCurveTo(2, 62, 8, 40, 21, 24); c.lineTo(21, 6); c.lineTo(39, 6); c.lineTo(39, 24); c.bezierCurveTo(52, 40, 58, 62, 41, 80); c.closePath();
              c.fillStyle = 'rgba(143, 220, 245, 0.16)'; c.fill(); c.stroke();
              curva(c, 'rgba(255, 255, 255, 0.7)', 2, 17, 66, 11, 52, 20, 36);
            } },
          ],
        };
      },
    },

    'aviao': {
      o_que: 'um avião de passageiros decolando',
      campos: {},
      descrever: () => 'um avião de passageiros decolando, entre nuvens, com a pista e o aeroporto passando embaixo',
      montar() {
        return {
          fundo(c, v) {
            ceu(c, v, 206);
            chao(c, v, 204, COR.grama);
            c.fillStyle = COR.gramaSombra; c.fillRect(v.x0, 210, v.x1 - v.x0, 4);
            chao(c, v, 214, COR.cais);
            c.fillStyle = COR.creme; c.fillRect(v.x0, 216, v.x1 - v.x0, 1.6);
          },
          partes: [
            ...nuvens([[-14, 64, 1.05, 15], [206, 46, 0.75, 19, -7], [228, 168, 0.8, 17, -3], [18, 176, 0.55, 21, -11]]),
            tira(176, 30, 320, 30, c => {
              c.lineWidth = 1.8;
              redonda(c, COR.cremeSombra, 96, 16, 58, 16, 7, true); caixa(c, COR.marinho, 104, 23, 42, 9);
              caixa(c, COR.creme, 196, 6, 9, 24, true); forma(c, COR.aco, [[189, 0], [212, 0], [209, 8], [192, 8]], true);
              for (const x of [20, 34, 250, 268, 284]) { disco(c, COR.gramaSombra, x, 22, 7); caixa(c, COR.gramaSombra, x - 1, 22, 2, 8); }
            }),
            tira(227, 6, 72, 0.8, c => redonda(c, COR.creme, 8, 1, 36, 3.6, 1.6)),
            { x: 56, y: 66, w: 195, h: 78, k: 1.5, gira: -9, desenha: aviao, cls: 'vin-vaivem', v: { '--ay': '4.5%', '--t': '2.2s' } },
          ],
        };
      },
    },

    'tanques': {
      o_que: 'os tanques de uma refinaria',
      campos: {},
      descrever: () => 'os tanques de uma refinaria: dois cilindros e uma esfera, com canos amarelos, uma coluna soltando vapor e uma tocha acesa ao fundo',
      montar() {
        return {
          fundo(c, v) { ceu(c, v, 212); cais(c, v, 212); },
          partes: [
            ...nuvens([[150, 50, 0.85, 15], [14, 62, 0.6, 19, -6]]),
            fumaca(133, 62, 6, 0, 4.4), fumaca(133, 62, 6, -2.2, 4.4), fumaca(301, 30, 5, -1, 5, 'rgba(70, 84, 110, 0.55)'),
            { x: 0, y: 0, w: W, h: H, desenha(c) {
              const cilindro = (x, y, w, h, faixa) => {
                caixa(c, COR.creme, x, y, w, h);
                c.fillStyle = COR.cremeSombra; c.fillRect(x + w * 0.7, y, w * 0.3, h);
                c.fillStyle = 'rgba(255, 255, 255, 0.6)'; c.fillRect(x + w * 0.1, y, w * 0.08, h);
                caixa(c, faixa, x, y + 20, w, 6);
                c.strokeRect(x, y, w, h);
                elipse(c, '#fffaf0', x + w / 2, y, w / 2, w * 0.085, true);
              };
              // a coluna e a tocha, atrás
              caixa(c, COR.aco, 126, 70, 14, 142, true);
              for (const y of [92, 126, 160]) caixa(c, COR.acoClaro, 124, y, 18, 5, true);
              linha(c, COR.traco, 5, [301, 212], [301, 64]); linha(c, COR.aco, 2.4, [301, 212], [301, 64]);
              for (let y = 196; y > 80; y -= 26) linha(c, COR.traco, 1.6, [294, y], [308, y - 13]);
              caixa(c, COR.traco, 296, 58, 10, 8);
              cilindro(20, 116, 102, 96, COR.aco);
              // escada do tanque grande
              linha(c, COR.traco, 5, [24, 206], [118, 130]); linha(c, COR.amarelo, 2.4, [24, 206], [118, 130]);
              linha(c, COR.traco, 2, [70, 108], [70, 96]);
              cilindro(148, 150, 62, 62, COR.vermelho);
              // a esfera, sobre pernas
              for (const x of [230, 247, 264]) linha(c, COR.traco, 3, [x, 212], [x, 180]);
              disco(c, COR.creme, 247, 162, 29, false);
              c.save(); c.beginPath(); c.arc(247, 162, 29, 0, Math.PI * 2); c.clip(); c.fillStyle = COR.cremeSombra; c.fillRect(262, 130, 20, 64); c.fillStyle = 'rgba(255, 255, 255, 0.6)'; c.fillRect(226, 140, 6, 30); c.fillStyle = COR.aco; c.fillRect(216, 160, 62, 5); c.restore();
              disco(c, null, 247, 162, 29, true);
              // canos na frente, com os apoios e o registro
              for (const x of [40, 110, 180, 250]) caixa(c, COR.traco, x, 198, 4, 14);
              caixa(c, COR.amarelo, 8, 194, 288, 7, true);
              caixa(c, COR.amareloSombra, 9, 198.5, 286, 2);
              for (const x of [92, 216]) caixa(c, COR.aco, x, 191.5, 6, 12, true);
              linha(c, COR.traco, 2.5, [134, 194], [134, 186]); disco(c, COR.vermelho, 134, 184, 6, true); disco(c, COR.traco, 134, 184, 1.6);
            } },
            { x: 66, y: 88, w: 8, h: 8, desenha: c => disco(c, COR.vermelho, 4, 4, 3.6, true), cls: 'vin-pisca' },
            { x: 292, y: 30, w: 18, h: 30, desenha: c => chama(c, 9, 29, 15, 27), cls: 'vin-chama', v: { '--t': '0.8s' } },
          ],
        };
      },
    },

    'bomba-de-posto': {
      o_que: 'uma ou duas bombas de um posto de combustível',
      campos: { rotulos: { tipo: 'textos', min: 1, max: 2, cada: ROTULO_TEXTO } },
      descrever(p) {
        const r = p.rotulos || [];
        return r.length > 1 ? `duas bombas de um posto de combustível, lado a lado: ${r[0]} e ${r[1]}` : `a bomba de um posto de combustível${r[0] ? `: ${r[0]}` : ''}, debaixo da cobertura`;
      },
      montar(p) {
        const r = p.rotulos || [], duas = r.length > 1;
        const k = duas ? 1.15 : 1.3;
        const bomba = c => {   // 76 × 124 u
          c.lineWidth = 2.4;
          curva(c, COR.traco, 4.2, 61, 70, 76, 54, 73, 82, 71, 110, 55, 112);
          caixa(c, COR.aco, 4, 114, 56, 8, true);
          redonda(c, COR.creme, 8, 30, 48, 86, 5, true);
          caixa(c, COR.cremeSombra, 45, 32, 9.5, 82);
          redonda(c, COR.vermelho, 4, 4, 56, 28, 6, true);
          redonda(c, COR.traco, 9, 9, 46, 18, 4);
          redonda(c, '#0b1a33', 14, 40, 30, 20, 3, true);
          caixa(c, PARTES[0], 18, 51, 22, 3);
          caixa(c, COR.vermelho, 14, 67, 30, 6, true);
          redonda(c, COR.cremeSombra, 16, 82, 26, 26, 3, true);
          caixa(c, COR.aco, 54, 66, 9, 17, true);
          linha(c, COR.traco, 4.5, [58, 82], [51, 93]); linha(c, COR.aco, 2, [58, 82], [51, 93]);
        };
        const xs = duas ? [44, 186] : [112], y = 214 - 122 * k;
        const partes = [...nuvens(duas ? [[130, 96, 0.6, 17]] : [[14, 100, 0.7, 16], [170, 84, 0.5, 20, -8]])];
        xs.forEach((x, i) => {
          partes.push(
            { x, y, w: 76 * k, h: 124 * k, k, desenha: bomba },
            { x: x + 18 * k, y: y + 45 * k, w: 14 * k, h: 3 * k, k, desenha: c => caixa(c, PARTES[0], 0, 0, 14, 3), cls: 'vin-pisca', v: { '--t': '1.2s', '--d': `${-i * 0.5}s` } },
            { x: x + 48 * k, y: y + 93 * k, w: 5 * k, h: 8 * k, k, desenha: c => gota(c, COR.oleo, 2.5, 5, 2.1), cls: 'vin-pinga', v: { '--t': '3.2s', '--d': `${-i * 1.4}s`, '--queda': '250%' } },
            { rotulo: r[i], x: x + 32 * k, y: y + 18 * k },
          );
        });
        return {
          fundo(c, v) {
            ceu(c, v, 214);
            c.lineWidth = 2.4;
            for (const x of duas ? [154] : [22, 286]) { caixa(c, COR.aco, x, 44, 12, 170, true); caixa(c, COR.acoClaro, x + 2, 46, 3, 166); }
            caixa(c, COR.vermelho, v.x0 - 4, 22, v.x1 - v.x0 + 8, 22, true);
            c.fillStyle = COR.creme; c.fillRect(v.x0, 36, v.x1 - v.x0, 5);
            c.fillStyle = COR.vermelhoSombra; c.fillRect(v.x0, 41, v.x1 - v.x0, 2);
            cais(c, v, 214);
            for (const x of xs) redonda(c, COR.cremeSombra, x - 6, 209, 76 * k + 2, 9, 3, true);
            if (!duas) {
              // a placa do posto, com uma gota
              caixa(c, COR.aco, 248, 120, 6, 94, true);
              redonda(c, COR.creme, 228, 72, 46, 50, 8, true);
              gota(c, COR.vermelho, 251, 101, 11); c.lineWidth = 2; c.stroke();
            }
          },
          partes,
        };
      },
    },

    'leve-e-pesado': {
      // Só o que os fatos sustentam: o petróleo pesado é mais denso. Dois copos iguais, com o mesmo volume, e a
      // balança pende para o pesado. Os dois líquidos têm a mesma cor: cor e jeito de escorrer não estão nos fatos.
      o_que: 'uma balança com dois copos iguais de petróleo, pendendo para o pesado',
      campos: { rotulos: { tipo: 'textos', min: 2, max: 2, cada: ROTULO_TEXTO } },
      descrever(p) {
        const r = p.rotulos || ['leve', 'pesado'];
        return `uma balança de dois pratos, com dois copos iguais, cheios até a mesma marca: ${r[0]}, à esquerda, e ${r[1]}, à direita. A balança pende para o lado de ${r[1]}`;
      },
      montar(p) {
        const r = p.rotulos || ['leve', 'pesado'];
        const PINO = [160, 50], BRACO = 96, GRAUS = 8, VAI = 1.1, T = '2.6s';   // a viga pende 9° e balança 1,2° para cada lado
        const rad = GRAUS * Math.PI / 180;
        const ponta = lado => [PINO[0] + lado * BRACO * Math.cos(rad), PINO[1] + lado * BRACO * Math.sin(rad)];
        const sobe = BRACO * Math.cos(rad) * Math.sin(VAI * Math.PI / 180);       // quanto a ponta sobe e desce, em u
        // o prato com o copo, pendurado da ponta da viga: canvas de 84 × 108 u, com a argola no alto, no meio
        const PW = 84, PH = 108;
        const prato = c => {
          c.lineWidth = 2.4;
          linha(c, COR.traco, 2, [42, 4], [3, 96]); linha(c, COR.traco, 2, [42, 4], [81, 96]);
          // o copo: os dois iguais, com o petróleo até a mesma marca
          redonda(c, 'rgba(216, 246, 247, 0.8)', 24, 52, 36, 44, 3);
          caixa(c, COR.oleo, 25.2, 66, 33.6, 29); caixa(c, COR.oleoBrilho, 25.2, 66, 33.6, 2.6);
          c.fillStyle = 'rgba(255, 255, 255, 0.2)'; c.fillRect(28.5, 56, 3.5, 37);
          arredondar(c, 24, 52, 36, 44, 3); c.stroke();
          for (let i = 1; i < 4; i++) linha(c, COR.creme, 1.3, [51, 96 - i * 10], [57.5, 96 - i * 10]);
          redonda(c, COR.amarelo, 1.5, 96, 81, 7.5, 3.5, true);
          caixa(c, COR.amareloSombra, 5, 100, 74, 2);
          disco(c, COR.creme, 42, 4, 3.4, true);
        };
        const pratos = [-1, 1].map(lado => {
          const [x, y] = ponta(lado);
          return { x: x - PW / 2, y: y - 4, w: PW, h: PH, desenha: prato, cls: 'vin-vaivem', v: { '--ay': `${(lado * sobe / PH * 100).toFixed(3)}%`, '--t': T } };
        });
        return {
          fundo(c, v) {
            chao(c, v, v.y0, '#dbe8f3');
            c.fillStyle = '#c5d6e6';
            for (let x = Math.floor(v.x0 / 46) * 46; x < v.x1; x += 46) c.fillRect(x, v.y0, 1.5, 210 - v.y0);
            for (let y = 208 - 46; y > v.y0; y -= 46) c.fillRect(v.x0, y, v.x1 - v.x0, 1.5);
            chao(c, v, 207, '#8e9db5');
            c.fillStyle = COR.creme; c.fillRect(v.x0, 207, v.x1 - v.x0, 3);
            c.fillStyle = COR.cais; c.fillRect(v.x0, 216, v.x1 - v.x0, v.y1 - 216);
          },
          partes: [
            // o pé e a coluna
            { x: 110, y: 30, w: 100, h: 180, desenha(c) {
              c.lineWidth = 2.6;
              elipse(c, 'rgba(10, 31, 61, 0.18)', 50, 177.5, 48, 3.5);
              forma(c, COR.marinho, [[10, 177], [90, 177], [80, 165], [20, 165]], true);
              forma(c, COR.aco, [[32, 165], [68, 165], [59, 153], [41, 153]], true);
              caixa(c, COR.aco, 44, 20, 12, 133, true);
              caixa(c, COR.acoClaro, 46, 21.5, 3, 130);
              forma(c, COR.vermelho, [[50, 3], [57, 14], [43, 14]], true);
            } },
            ...pratos,
            // a viga: a parte de fora dá a inclinação; o canvas, por dentro, balança em volta do pino
            { x: PINO[0] - 104, y: PINO[1] - 14, w: 208, h: 28, gira: GRAUS, origem: '50% 50%', cls: 'vin-balanca', v: { '--a': `${VAI}deg`, '--t': T }, desenha(c) {
              c.lineWidth = 2.6;
              forma(c, COR.amarelo, [[6, 10], [202, 10], [202, 18], [6, 18]], true);
              caixa(c, COR.amareloSombra, 7.3, 14.6, 193.4, 2.2);
              for (const x of [8, 200]) disco(c, COR.aco, x, 14, 4.6, true);
              forma(c, COR.vermelho, [[104, 2], [115, 14], [104, 26], [93, 14]], true);
              disco(c, COR.creme, 104, 14, 3.8, true);
            } },
            // o nome de cada copo, logo abaixo do prato dele
            { rotulo: r[0], x: ponta(-1)[0], y: ponta(-1)[1] + PH + 14 },
            { rotulo: r[1], x: ponta(1)[0], y: ponta(1)[1] + PH + 14 },
          ],
        };
      },
    },

    'barris-em-fila': {
      o_que: 'duas fileiras de barris, para comparar duas quantidades',
      campos: {
        rotulos: { tipo: 'textos', min: 2, max: 2, cada: ROTULO_TEXTO, obrigatorio: true },
        barris: { tipo: 'numeros', n: 2, min: 0.2, max: 6, obrigatorio: true },
        legendas: { tipo: 'textos', min: 2, max: 2, cada: ROTULO_LONGO },
        escala: { tipo: 'texto', max: 40 },
      },
      descrever(p, depois) {
        // com legenda, vale a legenda (a quantidade de verdade); sem ela, a conta dos barris desenhados
        const conta = n => `${String(n).replace('.', ',')} ${n === 1 ? 'barril' : 'barris'}`;
        const quanto = i => (p.legendas && p.legendas[i] ? p.legendas[i] : conta(p.barris[i]));
        return `duas fileiras de barris. Em cima, ${p.rotulos[0]}: ${quanto(0)}. Embaixo, ${p.rotulos[1]}: ${depois ? quanto(1) : 'um barril tracejado, com um ponto de interrogação'}${p.escala ? `. Escala do desenho: ${p.escala}` : ''}`;
      },
      montar(p) {
        const PASSO = 50, BW = 48, BH = 62, X0 = 10, TOPO = [38, 148];
        const cores = [[COR.aco, '#234a73', COR.acoClaro], [PARTES[2], PARTES_SOMBRA[2], '#ffe08a']];
        const um = (cor, parte) => c => {
          c.lineWidth = 2.2;
          if (parte < 1) {
            c.save(); c.globalAlpha = 0.3; barril(c, 1.5, 1.5, BW - 3, BH - 3, ...cor); c.restore();
            c.save(); c.beginPath(); c.rect(0, 0, 1.5 + (BW - 3) * parte, BH); c.clip(); barril(c, 1.5, 1.5, BW - 3, BH - 3, ...cor); c.restore();
            linha(c, COR.traco, 1.6, [1.5 + (BW - 3) * parte, 2], [1.5 + (BW - 3) * parte, BH - 1.5]);
          } else barril(c, 1.5, 1.5, BW - 3, BH - 3, ...cor);
        };
        const fileira = (i, quando) => {
          const n = p.barris[i], lista = [];
          for (let k = 0; k < Math.ceil(n - 1e-9); k++) {
            lista.push({ x: X0 + k * PASSO, y: TOPO[i], w: BW, h: BH, quando, cls: quando ? 'vin-surge' : '', origem: '50% 100%', v: { '--d': `${150 + k * 110}ms` }, desenha: um(cores[i], Math.min(1, n - k)) });
          }
          return lista;
        };
        const leg = p.legendas || [];
        const temLegenda = typeof leg[1] === 'string' && leg[1].trim();
        return {
          depoisMs: 500 + Math.ceil(p.barris[1]) * 110,
          fundo(c, v) {
            chao(c, v, v.y0, COR.parede);
            c.fillStyle = COR.paredeSombra;
            for (let x = Math.floor(v.x0 / 64) * 64; x < v.x1; x += 64) c.fillRect(x, v.y0, 2, 232 - v.y0);
            // a janela do galpão, com o céu lá fora, e a luminária
            const g = c.createLinearGradient(0, 30, 0, 84); g.addColorStop(0, COR.ceuAlto); g.addColorStop(1, COR.ceuBaixo);
            c.fillStyle = g; c.fillRect(236, 30, 68, 54);
            nuvem(c, 246, 62, 0.5);
            c.lineWidth = 2.5; c.strokeRect(236, 30, 68, 54);
            linha(c, COR.traco, 2.5, [270, 30], [270, 84]); linha(c, COR.traco, 2.5, [236, 57], [304, 57]);
            caixa(c, '#101b33', 232, 84, 76, 4);
            clarao(c, 166, 16, 70, 'rgba(255, 226, 122, 0.3)');
            linha(c, COR.traco, 2, [166, v.y0], [166, 6]);
            forma(c, COR.amarelo, [[156, 14], [160, 6], [172, 6], [176, 14]], true);
            elipse(c, COR.fogoClaro, 166, 14.5, 7, 2.4);
            // a prateleira de cima, com as mãos-francesas, e o chão do galpão
            for (let x = Math.floor(v.x0 / 64) * 64 + 2; x < v.x1; x += 64) forma(c, '#101b33', [[x, 100], [x + 12, 100], [x, 116]]);
            c.fillStyle = '#101b33'; c.fillRect(v.x0, 98, v.x1 - v.x0, 5);
            c.fillStyle = '#31466e'; c.fillRect(v.x0, 98, v.x1 - v.x0, 1.4);
            cais(c, v, 208);
          },
          partes: [
            ...fileira(0),
            ...fileira(1, 'depois'),
            { x: X0, y: TOPO[1], w: BW, h: BH, quando: 'antes', desenha: c => { c.setLineDash([5, 5]); c.strokeStyle = '#ffe09a'; c.lineWidth = 2.2; arredondar(c, 2.5, 8, BW - 5, BH - 10, 5); c.stroke(); }, cls: 'vin-brilho', v: { '--o0': '0.45', '--t': '1.1s' } },
            { rotulo: '?', x: X0 + BW / 2, y: TOPO[1] + BH / 2 + 3, quando: 'antes', interrogacao: true },
            { rotulo: p.rotulos[0], sub: leg[0], x: X0, y: TOPO[0] - 18, ancora: 'e', ate: 'palco' },
            { rotulo: p.rotulos[1], x: X0, y: TOPO[1] - 20, ancora: 'e', ate: 'palco', quando: temLegenda ? 'antes' : undefined },
            temLegenda ? { rotulo: p.rotulos[1], sub: leg[1], x: X0, y: TOPO[1] - 20, ancora: 'e', ate: 'palco', quando: 'depois', destaque: true } : null,
            { rotulo: p.escala, x: X0, y: 227, ancora: 'e', ate: 'palco', nota: true },
          ],
        };
      },
    },
  };

  // a cena da tela "ordenar", com as formas daqui
  if (raiz.LabCaminho) {
    CENAS.caminho = raiz.LabCaminho.cena({
      W, H, COR, forma, caixa, linha, redonda, elipse, disco, curva, ceu, chao, nuvem, barril, gota, chama, cavalo, fumaca,
    });
  }

  /* ------------------------------------------------------------ o que o validador e o leitor de tela usam */
  const tem = nome => typeof nome === 'string' && Object.prototype.hasOwnProperty.call(CENAS, nome);
  const catalogo = Object.freeze(Object.fromEntries(Object.entries(CENAS).map(([nome, cena]) => [nome, Object.freeze({
    o_que: cena.o_que, campos: Object.freeze(cena.campos), so_em: cena.so_em || null, minimo: cena.minimo || null, conferir: cena.conferir || null,
  })])));
  const dizer = t => `Desenho: ${t}${/[.!?]$/.test(t) ? '' : '.'}`;
  function descrever(info, depois) {
    if (!info || !tem(info.nome)) return 'Desenho.';
    if (!depois && info.descricao) return `Desenho: ${info.descricao}`;
    return dizer(CENAS[info.nome].descrever(info.p || {}, !!depois));
  }

  /* ------------------------------------------------------------ a camada */
  function criar(palco, opcoes) {
    const op = opcoes || {};
    const reduzir = op.reduzir || (() => false);
    const evitar = typeof op.evitar === 'function' ? op.evitar : () => [];   // o HTML do palco que os rótulos não cobrem
    const novo = (tag, classe) => { const e = document.createElement(tag); if (classe) e.className = classe; return e; };
    const el = novo('div', 'vinheta');
    el.hidden = true;
    el.setAttribute('role', 'img');
    const fundo = novo('canvas', 'vin-fundo');
    const ctxFundo = fundo.getContext && fundo.getContext('2d');
    if (!ctxFundo) return null;
    const quadro = novo('div', 'vin-caixa');
    el.append(fundo, quadro);
    palco.insertBefore(el, op.antesDe && op.antesDe.parentNode === palco ? op.antesDe : null);

    let cena = null;             // { info, def, telas: [{ p, canvas, ctx }], pecas: [{ p, no, desenho }], rotulos: [{ p, no }] }
    let medida = null;           // { w, h, s, x, y }: o palco em px, a escala (px por u) e o canto da caixa
    let pintado = '';            // a escala e a densidade da tela com que as partes foram pintadas
    let adiado = 0, fim = 0;

    const pct = (v, todo) => `${(v / todo * 100).toFixed(4)}%`;
    // monta as partes dentro de "pai", que mede pw × ph u
    function montar(lista, pai, pw, ph) {
      for (const p of lista) {
        if (!p) continue;
        if (p.rotulo != null || p.sub != null) {
          if (typeof p.rotulo !== 'string' || !p.rotulo.trim()) continue;   // rótulo que a tela não passou
          const ancora = novo('div', `vin-parte vin-ancora${p.quando ? ` vin-${p.quando}` : ''}${p.quando === 'depois' ? ' vin-surge' : ''}`);
          Object.assign(ancora.style, { left: pct(p.x, pw), top: pct(p.y, ph) });
          for (const [k, val] of Object.entries(p.v || {})) ancora.style.setProperty(k, val);
          const r = novo('span', `vin-rotulo vin-rotulo-${p.ancora || 'c'}${p.destaque ? ' vin-destaque' : ''}${p.interrogacao ? ' vin-interrogacao' : ''}${p.nota ? ' vin-nota' : ''}`);
          r.append(novo('strong'));
          r.firstChild.textContent = p.rotulo.trim();
          if (typeof p.sub === 'string' && p.sub.trim()) { const s = novo('span', 'vin-sub'); s.textContent = p.sub.trim(); r.append(' ', s); }
          ancora.append(r);
          pai.append(ancora);
          cena.rotulos.push({ p, no: r });
          continue;
        }
        const no = novo('div', `vin-parte${p.quando ? ` vin-${p.quando}` : ''}${p.corte ? ' vin-corte' : ''}${p.wcls ? ` ${p.wcls}` : ''}`);
        Object.assign(no.style, { left: pct(p.x, pw), top: pct(p.y, ph), width: pct(p.w, pw) });
        if (p.h != null) no.style.height = pct(p.h, ph);
        if (p.raio) no.style.borderRadius = p.raio;
        if (p.gira) no.style.transform = `rotate(${p.gira}deg)`;
        for (const [k, val] of Object.entries(p.v || {})) no.style.setProperty(k, val);
        if (p.peca) {
          // navio e caminhão vêm de pecas.js, com as partes e o movimento que têm no palco das cenas
          const desenho = raiz.LabPecas ? raiz.LabPecas.criar(p.peca) : null;
          if (!desenho) continue;
          no.classList.add('vin-peca');
          if (p.movimento) no.dataset.movimento = p.movimento;
          no.style.height = pct(p.w / desenho.proporcao, ph);
          no.append(...desenho.nos);
          pai.append(no);
          cena.pecas.push({ p, no, desenho });
          continue;
        }
        if (p.desenha) {
          const canvas = novo('canvas', p.cls || '');
          const ctx = canvas.getContext('2d');
          const cx = p.cx || 0, cy = p.cy || 0, cw = p.cw || p.w, ch = p.ch || p.h;
          Object.assign(canvas.style, { left: pct(cx, p.w), top: pct(cy, p.h), width: pct(cw, p.w), height: pct(ch, p.h) });
          if (p.origem) canvas.style.transformOrigin = p.origem;
          no.append(canvas);
          cena.telas.push({ p, canvas, ctx, cw, ch });
        }
        pai.append(no);
        if (p.filhos) montar(p.filhos, no, p.w, p.h);
      }
    }

    function medir() {
      if (el.hidden || !cena) return;
      const r = el.getBoundingClientRect();
      const w = r.width, h = r.height;
      if (!(w > 0) || !(h > 0)) return;
      let s = Math.max(0.2, Math.min(w / W, (h - FAIXA) / H));
      // a letra dos rótulos não encolhe com o desenho; em palco baixo ela diminui um pouco (de 13 para até 11 px)
      const letra = Math.max(11, Math.min(13, 11 + (s - 0.55) * 8));
      el.style.setProperty('--vin-letra', `${letra.toFixed(2)}px`);
      // rótulo acima do desenho: em palco baixo o desenho encolhe um pouco (até 12%) para o rótulo caber no palco
      // sem cobrir o que está embaixo dele. Conta todos os rótulos, os de antes e os de depois, com a altura de uma
      // linha: a escala não muda quando a resposta chega.
      const meia = (letra * 1.3 + 7) / 2;
      let teto = s;
      for (const { p } of cena.rotulos) {
        if (!p.interrogacao && p.y < H / 2) teto = Math.min(teto, (h - FAIXA - meia - 3) / (H - p.y));
      }
      s = Math.max(0.2, s * 0.88, teto);
      medida = { w, h, s, x: (w - W * s) / 2, y: Math.max(0, h - FAIXA - H * s) };
      Object.assign(quadro.style, { left: `${medida.x.toFixed(2)}px`, top: `${medida.y.toFixed(2)}px`, width: `${(W * s).toFixed(2)}px`, height: `${(H * s).toFixed(2)}px` });
      // rótulo que pode quebrar a linha vai até a borda do palco
      for (const { p, no } of cena.rotulos) {
        if (p.ate === 'direita') no.style.maxWidth = `${Math.max(48, w - medida.x - p.x * s - 6).toFixed(0)}px`;
        if (p.ate === 'esquerda') no.style.maxWidth = `${Math.max(48, medida.x + p.x * s - 6).toFixed(0)}px`;
        if (p.ate === 'palco') no.style.maxWidth = `${Math.max(48, w - 6).toFixed(0)}px`;
      }
      ajustarRotulos();
      pintarFundo();
      if (cena.vivo) cena.vivo.medir(medida);
      // as partes esticam pelo CSS enquanto o palco muda de altura e são repintadas quando ele para (ou quando a
      // densidade da tela muda: zoom do navegador, janela que troca de monitor)
      const chave = chaveDaPintura();
      clearTimeout(adiado);
      if (chave === pintado) return;
      if (!pintado) pintarPartes();
      else adiado = setTimeout(pintarPartes, ESPERA);
    }
    const densidade = () => Math.min(DPR_MAX, raiz.devicePixelRatio || 1);
    const chaveDaPintura = () => `${medida.s.toFixed(4)}@${densidade()}`;
    // Os rótulos têm letra de tamanho fixo e o desenho encolhe com o palco: em palco baixo, um rótulo pode passar da
    // borda ou encostar em outro. Aqui cada rótulo à vista volta para dentro do palco e, se cobrir um que já foi posto,
    // vai para o lugar livre mais perto (embaixo, em cima ou ao lado). Roda a cada medida e quando a resposta chega
    // (os rótulos de "depois" só têm tamanho a partir daí). Mede pelo layout, não pelo desenho: a animação de entrada
    // muda a escala do rótulo, não o tamanho dele.
    function ajustarRotulos() {
      if (!cena || !medida) return;
      const m = medida, FOLGA = 3, postos = [];
      // os botões do palco ("Fonte", o selo, "Ver a foto") já ocupam o lugar deles: o que ainda espera a resposta está
      // invisível, mas tem medida, e conta desde o começo para o rótulo não pular quando o botão aparece
      const base = el.getBoundingClientRect();
      for (const o of evitar()) {
        const r = o.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) postos.push({ x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height });
      }
      const cobre = (a, b) => a.x < b.x + b.w + FOLGA && b.x < a.x + a.w + FOLGA && a.y < b.y + b.h + FOLGA && b.y < a.y + a.h + FOLGA;
      const cabe = a => a.x >= FOLGA && a.y >= FOLGA && a.x + a.w <= m.w - FOLGA && a.y + a.h <= m.h - FOLGA;
      for (const { p, no } of cena.rotulos) {
        no.style.marginLeft = '';
        no.style.marginTop = '';
        const w = no.offsetWidth, h = no.offsetHeight;
        if (!w || !h) continue;   // fora da tela neste estado (antes ou depois da resposta)
        const ax = m.x + p.x * m.s, ay = m.y + p.y * m.s;
        const x0 = p.ancora === 'e' ? ax : p.ancora === 'd' ? ax - w : ax - w / 2, y0 = ay - h / 2;
        let a = { x: Math.max(FOLGA, Math.min(x0, m.w - FOLGA - w)), y: Math.max(FOLGA, Math.min(y0, m.h - FOLGA - h)), w, h };
        if (!p.interrogacao) {   // o "?" fica onde está: marca um lugar do desenho
          for (let volta = 0; volta < 4; volta++) {
            const b = postos.find(q => cobre(a, q));
            if (!b) break;
            const d = FOLGA + 0.5;   // meio pixel a mais: a conta de volta não pode dar "encosta" por arredondamento
            const opcoes = [{ ...a, y: b.y + b.h + d }, { ...a, y: b.y - h - d }, { ...a, x: b.x + b.w + d }, { ...a, x: b.x - w - d }]
              .filter(o => cabe(o) && !postos.some(q => cobre(o, q)))
              .sort((o1, o2) => Math.hypot(o1.x - a.x, o1.y - a.y) - Math.hypot(o2.x - a.x, o2.y - a.y));
            if (!opcoes.length) break;
            a = opcoes[0];
          }
        }
        postos.push(a);
        if (Math.abs(a.x - x0) > 0.5) no.style.marginLeft = `${(a.x - x0).toFixed(1)}px`;
        if (Math.abs(a.y - y0) > 0.5) no.style.marginTop = `${(a.y - y0).toFixed(1)}px`;
      }
    }
    function pronto(c) {
      c.strokeStyle = COR.traco;
      c.lineWidth = 2.5;
      c.lineJoin = 'round';
      c.lineCap = 'round';
    }
    function pintarFundo() {
      const m = medida, e = densidade();
      const cw = Math.round(m.w * e), ch = Math.round(m.h * e);
      if (fundo.width !== cw) fundo.width = cw;
      if (fundo.height !== ch) fundo.height = ch;
      ctxFundo.setTransform(e * m.s, 0, 0, e * m.s, e * m.x, e * m.y);
      pronto(ctxFundo);
      const v = { x0: -m.x / m.s - 1, y0: -m.y / m.s - 1, x1: (m.w - m.x) / m.s + 1, y1: (m.h - m.y) / m.s + 1 };
      cena.def.fundo(ctxFundo, v);
    }
    function pintarPartes() {
      if (!cena || !medida) return;
      const k = medida.s * densidade();
      pintado = chaveDaPintura();
      for (const t of cena.telas) {
        const escala = t.p.k || 1;
        t.canvas.width = Math.max(1, Math.round(t.cw * k));   // mudar o tamanho já limpa o canvas
        t.canvas.height = Math.max(1, Math.round(t.ch * k));
        t.ctx.setTransform(t.canvas.width / t.cw * escala, 0, 0, t.canvas.height / t.ch * escala, 0, 0);
        pronto(t.ctx);
        t.p.desenha(t.ctx);
      }
      for (const q of cena.pecas) q.desenho.pintar(q.p.w * medida.s, densidade());
    }
    if (typeof ResizeObserver === 'function') new ResizeObserver(medir).observe(el);
    if (raiz.addEventListener) raiz.addEventListener('resize', medir);   // o zoom do navegador muda a densidade e passa por aqui
    // a janela que troca de monitor muda a densidade sem mudar de tamanho: a consulta vale para a densidade de agora
    // e é refeita a cada mudança
    (function vigiarDensidade() {
      if (typeof raiz.matchMedia !== 'function') return;
      const consulta = raiz.matchMedia(`(resolution: ${raiz.devicePixelRatio || 1}dppx)`);
      if (!consulta || typeof consulta.addEventListener !== 'function') return;
      consulta.addEventListener('change', () => { medir(); vigiarDensidade(); }, { once: true });
    })();

    function limpar() {
      clearTimeout(adiado); clearTimeout(fim);
      adiado = 0; fim = 0;
      if (cena && cena.vivo) cena.vivo.parar();
      quadro.replaceChildren();
      cena = null;
      pintado = '';
    }
    function mostrar(info) {
      limpar();
      if (!info || !tem(info.nome)) { esconder(); return false; }
      cena = { info, def: CENAS[info.nome].montar(info.p || {}, info), telas: [], pecas: [], rotulos: [], vivo: null };
      el.className = 'vinheta';
      el.dataset.nome = info.nome;
      montar(cena.def.partes, quadro, W, H);
      if (cena.def.vivo) cena.vivo = cena.def.vivo({ el, quadro, reduzir, evitar, densidade, medida: () => medida, rotular: () => rotular(false) });
      rotular(false);
      el.hidden = false;
      medir();
      // os botões desta tela entram no palco logo depois da vinheta: os rótulos são conferidos de novo com eles lá
      const c = cena;
      if (raiz.requestAnimationFrame) raiz.requestAnimationFrame(() => {
        if (cena !== c) return;
        ajustarRotulos();
        if (c.vivo && medida) c.vivo.medir(medida);
      });
      return true;
    }
    // o texto alternativo; a cena viva diz o dela, que muda a cada toque
    function rotular(depois) {
      if (cena) el.setAttribute('aria-label', cena.vivo ? dizer(cena.vivo.descrever()) : descrever(cena.info, depois));
    }
    // a resposta certa está à vista: entra o que esperava por ela. A Promise resolve quando o movimento termina
    function responder() {
      if (!cena) return Promise.resolve();
      el.classList.add('respondida');
      rotular(true);
      ajustarRotulos();
      const ms = reduzir() ? 0 : cena.def.depoisMs || 0;
      if (!ms) return Promise.resolve();
      clearTimeout(fim);
      return new Promise(r => { fim = setTimeout(r, ms); });
    }
    function esconder() {
      limpar();
      el.hidden = true;
      el.className = 'vinheta';
      el.removeAttribute('aria-label');
      delete el.dataset.nome;
    }

    return { el, mostrar, responder, esconder, visivel: () => !!cena, controle: () => (cena && cena.vivo ? cena.vivo.controle : null) };
  }

  raiz.LabVinhetas = Object.freeze({ criar, descrever, catalogo, nomes: Object.freeze(Object.keys(CENAS)) });
})(typeof window !== 'undefined' ? window : globalThis);
