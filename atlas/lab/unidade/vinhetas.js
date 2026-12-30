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
 * clara sobre fundo escuro, como o resto do que fica sobre o mapa. A manchete de um jornal e a fala de um balão são
 * parte do desenho (texto pintado no canvas, que encolhe com ele): a tela diz o mesmo na fala e no texto alternativo.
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
 * A cena de ordenar ("caminho") é a única em que a pessoa toca: as opções da tela são paradas desenhadas (poço,
 * refinaria, navio...), cada uma num medalhão. O tocador avisa a ordem a cada toque e a cena desenha o caminho de uma
 * parada à outra; na resposta, a carga percorre o caminho certo. Ver "a cena de ordenar", na camada.
 *
 * Medidas: cada cena é desenhada numa caixa de 320 × 240 "u", que cresce até caber no palco, encostada na faixa de
 * 46 px do pé (onde ficam o selo "simulação" e o botão "Fonte"). O fundo pinta a moldura inteira, além da caixa; na
 * cena com "inteira: true", pinta o palco todo, por trás do personagem.
 *
 * API: window.LabVinhetas (ou globalThis.LabVinhetas no Node, para o validador)
 *   nomes                    os nomes que valem em "vinheta.nome"
 *   catalogo                 { nome: { o_que, campos, so_em, minimo, toca } }: os parâmetros de cada vinheta, os tipos de
 *                            tela em que ela vale (null: todos os da vinheta) e a altura mínima do palco, em px (0: a
 *                            de sempre) e se o desenho é para tocar ("toca": não aceita foto "antes"). LabNucleo confere por aqui
 *   descrever(info, depois, ordem)  o texto alternativo ("Desenho: ..."), antes ou depois da resposta; "ordem"
 *                            ({ seq, estado }) só na cena de ordenar: o que a pessoa já pôs em ordem
 *   criar(palco, opcoes)  -> a camada (ou null sem canvas)
 *     opcoes.antesDe         elemento do palco antes do qual a camada entra (foto, gráfico e botões ficam por cima)
 *     opcoes.reduzir         () => true com redução de movimento
 *     opcoes.evitar          () => os elementos HTML do palco que os rótulos não podem cobrir (botões, selo)
 *     camada.mostrar(info)   põe a vinheta "info" (de LabNucleo.vinhetaDaTela) no palco
 *     camada.responder()     passa ao estado "depois"; Promise do fim do movimento
 *     camada.paradas(aoTocar)  só na cena de ordenar (senão, null): aoTocar(i) é chamado quando a pessoa toca na
 *                            parada da opção "i"; devolve { ordem(seq), resultado(estado, seq) }, com que o tocador
 *                            diz à cena a ordem de agora e o que deu a resposta ('certo', 'errado' ou 'mostrada')
 *     camada.esconder()      tira tudo (troca de tela)
 *     camada.visivel()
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
    // o laranja da área da cena (o --cena de unidade.css, repetido aqui porque este arquivo também roda no Node): o
    // desenho sem cenário próprio pinta este fundo e fica solto sobre o palco
    cena: '#ef6a3a',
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
  // Texto escrito dentro do desenho (a manchete de um jornal, a fala de um balão): quebra em até "linhasMax" linhas
  // e diminui a letra até caber em larg × alt. (x, y) é o meio da caixa; com alinhar 'left', x é a borda esquerda.
  // É parte do desenho e encolhe com ele: o que a tela precisa que se leia está também na fala e no texto alternativo
  function textoEmCaixa(c, texto, x, y, larg, alt, tamanho, cor, linhasMax, alinhar) {
    const palavras = String(texto).trim().split(/\s+/);
    let t = tamanho, linhas = [];
    for (; t > 4; t -= 0.5) {
      c.font = `800 ${t}px system-ui, -apple-system, "Segoe UI", sans-serif`;
      linhas = [];
      let atual = '';
      for (const p of palavras) {
        const tenta = atual ? `${atual} ${p}` : p;
        if (atual && c.measureText(tenta).width > larg) { linhas.push(atual); atual = p; } else atual = tenta;
      }
      linhas.push(atual);
      if (linhas.length <= linhasMax && linhas.length * t * 1.14 <= alt && linhas.every(l => c.measureText(l).width <= larg)) break;
    }
    c.fillStyle = cor;
    c.textAlign = alinhar || 'center';
    c.textBaseline = 'middle';
    linhas.forEach((l, i) => c.fillText(l, x, y + (i - (linhas.length - 1) / 2) * t * 1.14));
  }
  // luz redonda de uma cor só, que some para as bordas ("rgb" como "255, 226, 122")
  function luz(c, x, y, r, rgb, forca) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb}, ${forca})`);
    g.addColorStop(1, `rgba(${rgb}, 0)`);
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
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
  // bomba de um posto de combustível, com a mangueira e o bico: 76 × 124 u (o visor não mostra número nenhum)
  function bombaDePosto(c) {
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
  }
  // o que se mexe na bomba com o canto em (x, y), no tamanho k: o risco do visor pisca e uma gota pinga do bico
  function vidaDaBomba(x, y, k, d) {
    return [
      { x: x + 18 * k, y: y + 45 * k, w: 14 * k, h: 3 * k, k, desenha: c => caixa(c, PARTES[0], 0, 0, 14, 3), cls: 'vin-pisca', v: { '--t': '1.2s', '--d': `${-(d || 0) * 0.5}s` } },
      { x: x + 48 * k, y: y + 93 * k, w: 5 * k, h: 8 * k, k, desenha: c => gota(c, COR.oleo, 2.5, 5, 2.1), cls: 'vin-pinga', v: { '--t': '3.2s', '--d': `${-(d || 0) * 1.4}s`, '--queda': '250%' } },
    ];
  }
  // tambor de aço com a marca de uma gota, para as cenas em que o barril é personagem: w × h u, com 3 u de folga
  function barrilComGota(c, w, h) {
    c.lineWidth = 2.6;
    barril(c, 3, 3, w - 6, h - 6, COR.aco, '#234a73', COR.acoClaro);
    const r = w * 0.2;
    disco(c, COR.creme, w / 2, h * 0.58, r, true);
    gota(c, COR.oleo, w / 2, h * 0.58 + r * 0.2, r * 0.5);
  }
  // A primeira página de um jornal, de w × h u: a faixa do nome, a manchete e o resto em riscos. "o.linhas" e
  // "o.letra" dizem em quantas linhas e com que letra a manchete entra (ela encolhe se não couber); "o.figura(c, x,
  // y, w, h)" desenha a figura da notícia, ao lado dos riscos
  function jornal(c, w, h, manchete, o) {
    const m = 6, hF = Math.max(9, h * 0.125), lado = w - m * 2;
    c.lineWidth = 2.4;
    redonda(c, COR.creme, 1.5, 1.5, w - 3, h - 3, 3);
    c.save();
    arredondar(c, 1.5, 1.5, w - 3, h - 3, 3); c.clip();
    c.fillStyle = COR.cremeSombra; c.fillRect(w - 9, 0, 9, h);            // a dobra
    c.fillStyle = 'rgba(255, 255, 255, 0.55)'; c.fillRect(0, 0, w, 3.5);
    c.restore();
    caixa(c, COR.vermelho, m, m, lado, hF);
    letra(c, 'NOTÍCIA', m + 4, m + hF / 2 + 0.4, hF * 0.68, COR.creme, 'left');
    for (let i = 0; i < 3; i++) caixa(c, COR.creme, w - m - 5 - i * 5, m + hF / 2 - 1.2, 2.6, 2.4);
    const yM = m + hF + 3, hM = o.linhas * o.letra * 1.14 + 2;
    textoEmCaixa(c, manchete, m + 1, yM + hM / 2, lado - 6, hM, o.letra, COR.traco, o.linhas, 'left');
    const yR = yM + hM + 3, hR = h - m - yR;
    linha(c, COR.traco, 1.4, [m, yR - 1.5], [w - m - 3, yR - 1.5]);
    const wF = o.figura ? Math.min(lado * 0.42, hR * 1.7) : 0;
    if (o.figura && hR > 9) o.figura(c, w - m - 3 - wF, yR + 1.5, wF, hR - 2);
    // os riscos do texto miúdo, em linhas de comprimento desigual
    const ateX = w - m - 3 - (wF ? wF + 5 : 0);
    for (let y = yR + 3, i = 0; y < h - m - 1.5; y += 5.2, i++) redonda(c, 'rgba(10, 31, 61, 0.34)', m + 1, y, (ateX - m - 1) * [1, 0.86, 0.94, 0.6, 0.9][i % 5], 2.2, 1.1);
    arredondar(c, 1.5, 1.5, w - 3, h - 3, 3);
    c.stroke();
  }
  // uma refinaria pequena: o forno, a torre com os anéis, a coluna e a tocha. 60 × 104 u, com o pé em 102
  function refinariaPequena(c) {
    c.lineWidth = 2.2;
    linha(c, COR.traco, 4.2, [52, 102], [52, 30]); linha(c, COR.aco, 1.9, [52, 102], [52, 30]);   // a tocha, atrás
    caixa(c, COR.traco, 49, 26, 6, 4.5);
    caixa(c, COR.marinho, 5.5, 52, 5.5, 16, true);                                                // o forno e a chaminé
    caixa(c, COR.aco, 1.5, 66, 18, 36, true);
    caixa(c, COR.acoClaro, 3, 67.5, 15, 3.4);
    redonda(c, '#0b1a33', 5, 79, 11, 15, 2.4, true);
    const corpo = () => { c.beginPath(); c.moveTo(22, 102); c.lineTo(22, 24); c.arc(32, 24, 10, Math.PI, 0); c.lineTo(42, 102); c.closePath(); };
    corpo(); c.fillStyle = COR.creme; c.fill();                                                   // a torre
    c.save(); corpo(); c.clip(); c.fillStyle = COR.cremeSombra; c.fillRect(36.5, 10, 7, 94); c.fillStyle = 'rgba(255, 255, 255, 0.5)'; c.fillRect(24.5, 12, 2.6, 92); c.restore();
    corpo(); c.stroke();
    for (const y of [36, 56, 76]) caixa(c, COR.aco, 20.5, y, 23, 3.6, true);
    caixa(c, COR.amarelo, 14, 93, 36, 4, true);                                                   // o cano, na frente
    caixa(c, COR.marinho, 0.5, 100, 58, 3.2, true);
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
  const MANCHETE_CURTA = 24, MANCHETE_LONGA = 30;   // a manchete escrita no jornal do desenho: numa linha, ou em até três
  // os pontos de uma linha pontilhada que acendem um depois do outro, de "a" a "b" (u), passando perto de "c" (o
  // ponto de controle da curva; sem ele, em linha reta). "extra" entra em cada ponto (quando, por exemplo)
  function pontosEmFila(a, b, c, n, cor, extra) {
    const em = t => (c
      ? [(1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]]
      : [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    return Array.from({ length: n }, (_, i) => {
      const [x, y] = em(n > 1 ? i / (n - 1) : 0.5);
      return { x: x - 4, y: y - 4, w: 8, h: 8, desenha: cor, cls: 'vin-segue', v: { '--t': '2.2s', '--d': `${(i * 0.16).toFixed(2)}s` }, ...extra };
    });
  }
  const pontoClaro = c => { disco(c, COR.traco, 4, 4, 3.6); disco(c, COR.creme, 4, 4, 2.3); };

  /* ------------------------------------------------------------ peças das cenas do dinheiro (unidade "dinheiro-u1")
   * Moeda, nota, búzio, saco de grão, gente e celular: formas chapadas, nas cores de sempre. A nota e a moeda não
   * copiam dinheiro de verdade: são um retângulo com moldura e um disco com aro, sem brasão nem retrato. */
  function moeda(c, x, y, r, cor, sombra) {
    disco(c, cor || COR.amarelo, x, y, r, true);
    c.save();
    c.strokeStyle = sombra || COR.amareloSombra; c.lineWidth = Math.max(0.8, r * 0.14);
    disco(c, null, x, y, r * 0.66, true);
    c.restore();
    disco(c, 'rgba(255, 255, 255, 0.6)', x - r * 0.36, y - r * 0.4, r * 0.15);
  }
  function nota(c, x, y, w, h, valor, cor, sombra) {
    redonda(c, cor || COR.grama, x, y, w, h, h * 0.09, true);
    c.save();
    c.strokeStyle = COR.creme; c.lineWidth = Math.max(0.8, h * 0.045);
    arredondar(c, x + h * 0.12, y + h * 0.12, w - h * 0.24, h * 0.76, h * 0.05); c.stroke();
    c.restore();
    elipse(c, sombra || COR.gramaSombra, x + w / 2, y + h / 2, h * 0.27, h * 0.3);
    disco(c, COR.creme, x + w / 2, y + h / 2, h * 0.1);
    if (valor) { letra(c, valor, x + w * 0.21, y + h * 0.35, h * 0.26, COR.creme); letra(c, valor, x + w * 0.79, y + h * 0.68, h * 0.26, COR.creme); }
  }
  function buzio(c, x, y, r) {   // a concha que já foi dinheiro: oval clara, com a fenda no meio
    elipse(c, COR.creme, x, y, r, r * 0.68, true);
    curva(c, COR.traco, Math.max(0.8, r * 0.12), x - r * 0.62, y, x, y - r * 0.22, x + r * 0.62, y);
    for (let i = -2; i <= 2; i++) linha(c, COR.cremeSombra, Math.max(0.6, r * 0.08), [x + i * r * 0.2, y + r * 0.02], [x + i * r * 0.2, y + r * 0.24]);
  }
  function saco(c, x, y, w, h, cor, boca) {   // saco de pano amarrado, com o meio da base em (x, y)
    c.beginPath();
    c.moveTo(x - w * 0.5, y); c.quadraticCurveTo(x - w * 0.64, y - h * 0.5, x - w * 0.2, y - h * 0.8);
    c.lineTo(x + w * 0.2, y - h * 0.8); c.quadraticCurveTo(x + w * 0.64, y - h * 0.5, x + w * 0.5, y); c.closePath();
    c.fillStyle = cor || COR.morro; c.fill(); c.stroke();
    forma(c, boca || COR.terra, [[x - w * 0.22, y - h * 0.8], [x - w * 0.3, y - h], [x + w * 0.3, y - h], [x + w * 0.22, y - h * 0.8]], true);
  }
  function gente(c, x, y, k, roupa, pele) {   // uma pessoa de frente, com os pés em (x, y)
    forma(c, roupa, [[x - 12 * k, y], [x - 9 * k, y - 30 * k], [x + 9 * k, y - 30 * k], [x + 12 * k, y]], true);
    disco(c, pele || COR.morro, x, y - 39 * k, 8.5 * k, true);
  }
  function celular(c, x, y, w, h, tela) {
    redonda(c, COR.marinho, x, y, w, h, w * 0.14, true);
    redonda(c, tela || COR.vidro, x + w * 0.09, y + h * 0.07, w * 0.82, h * 0.8, w * 0.07);
    disco(c, COR.creme, x + w / 2, y + h * 0.935, w * 0.05);
  }
  // o quadriculado de um código para apontar a câmera. Não é um código de verdade: não leva a lugar nenhum
  function quadriculado(c, x, y, lado) {
    const linhas = ['1110111', '1010101', '1110111', '0001000', '1110101', '1010010', '1110111'], q = lado / 7;
    caixa(c, COR.creme, x - q * 0.7, y - q * 0.7, lado + q * 1.4, lado + q * 1.4);
    c.fillStyle = COR.traco;
    linhas.forEach((l, j) => [...l].forEach((b, i) => { if (b === '1') c.fillRect(x + i * q, y + j * q, q + 0.2, q + 0.2); }));
  }
  // a marca de cunha da escrita em argila: um triângulo e um risco
  function cunha(c, x, y, deitada) {
    if (deitada) { forma(c, COR.madeiraSombra, [[x, y], [x + 5, y + 2.5], [x, y + 5]]); linha(c, COR.madeiraSombra, 1.5, [x + 4, y + 2.5], [x + 11, y + 2.5]); }
    else { forma(c, COR.madeiraSombra, [[x, y], [x + 5, y], [x + 2.5, y + 5]]); linha(c, COR.madeiraSombra, 1.5, [x + 2.5, y + 4], [x + 2.5, y + 10]); }
  }
  // uma estrela de quatro pontas (o brilho do metal), num canvas de lado × lado
  const brilho = (c, lado, cor) => forma(c, cor || COR.creme, [[lado / 2, 0], [lado * 0.62, lado * 0.38], [lado, lado / 2], [lado * 0.62, lado * 0.62], [lado / 2, lado], [lado * 0.38, lado * 0.62], [0, lado / 2], [lado * 0.38, lado * 0.38]]);
  // o "certo" desenhado: um disco verde com o risco dentro
  function certinho(c, x, y, r) {
    disco(c, PARTES[1], x, y, r, true);
    linha(c, COR.traco, Math.max(1.6, r * 0.24), [x - r * 0.45, y + r * 0.02], [x - r * 0.1, y + r * 0.38], [x + r * 0.5, y - r * 0.36]);
  }
  // a parede de dentro de casa, com as juntas das tábuas, e a mesa (ou o balcão) na frente
  function salaComMesa(c, v, mesa, parede, junta) {
    chao(c, v, v.y0, parede || COR.parede);
    c.fillStyle = junta || COR.paredeSombra;
    for (let x = Math.floor(v.x0 / 52) * 52; x < v.x1; x += 52) c.fillRect(x, v.y0, 2, mesa - v.y0);
    chao(c, v, mesa, COR.madeira);
    c.fillStyle = COR.madeiraClara; c.fillRect(v.x0, mesa, v.x1 - v.x0, 4);
    c.fillStyle = COR.madeiraSombra; c.fillRect(v.x0, 216, v.x1 - v.x0, v.y1 - 216);
  }

  /* ------------------------------------------------------------ peças do visual novo (A-132)
   * As cenas de design/cenas (a referência aprovada pelo dono): cor chapada, sem contorno, sombra num tom mais escuro da
   * própria cor, sobre o laranja da área da cena. As cores são as de design/visual-novo e de personagens/. */
  const V = {
    fundo: COR.cena, morro: '#e25a2c', escuro: '#d4532a', fundo2: '#bd4720', fundo3: '#9c3817', luz: '#ffd84a', luz2: '#ffeb9a',
    tinta: '#231b33', tinta2: '#3d3152', branco: '#ffffff', creme: '#fcefdc', creme2: '#ecd6b2', creme3: '#d3b483',
    ouro: '#fedd2c', ouro2: '#e08b00', ouro3: '#f8b800', azul: '#43b0f1', azul2: '#2b8bd0', ceu: '#cfe6f8', mar: '#23527b', mar2: '#183b5a', mar3: '#3a78a8',
    verde: '#1f5a2c', verde2: '#2f8f5b', folha: '#a8e06a', certo: '#1c7c4a', barro: '#ba6c3c', barro2: '#8c502f', barro3: '#5a3019',
    areia: '#f6d89c', areia2: '#d9a95a', areia3: '#c98f3f', rosa: '#f9abcb', roxo: '#6b3fd4', lilas: '#e4dbff', lilas2: '#b9a9ec', cinza: '#d9d5e2', cinza2: '#9a93a8',
  };
  const SOMBRA = 'rgba(74, 20, 6, 0.24)';
  // pinta "miolo" só dentro do caminho que "trilha" abre: é assim que a sombra de cada peça acompanha a forma dela
  function dentro(c, trilha, miolo) { c.save(); trilha(); c.clip(); miolo(); c.restore(); }
  function sombreada(c, cor, sombra, x, y, w, h, r, faixa) {   // caixa arredondada com a faixa de baixo mais escura
    redonda(c, cor, x, y, w, h, r);
    dentro(c, () => arredondar(c, x, y, w, h, r), () => { c.fillStyle = sombra; c.fillRect(x, y + h - faixa, w, faixa); });
  }
  // silhueta de lado a lado do palco, suave, que passa pelos pontos e desce até o pé
  function ondulado(c, v, cor, pts) {
    const p = [[v.x0 - 4, pts[0][1]], ...pts, [v.x1 + 4, pts[pts.length - 1][1]]];
    c.beginPath(); c.moveTo(p[0][0], v.y1); c.lineTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
    c.lineTo(p[p.length - 1][0], p[p.length - 1][1]); c.lineTo(p[p.length - 1][0], v.y1); c.closePath();
    c.fillStyle = cor; c.fill();
  }
  // o fundo das cenas novas: o laranja, um sol com dois halos e os morros, do mais longe ao mais perto
  function poente(c, v, sol, morros) {
    chao(c, v, v.y0, V.fundo);
    if (sol) { const [x, y, r] = sol; disco(c, 'rgba(255, 216, 74, 0.16)', x, y, r * 1.55); disco(c, 'rgba(255, 216, 74, 0.3)', x, y, r * 1.25); disco(c, V.luz, x, y, r); }
    for (const [cor, ...pts] of morros || []) ondulado(c, v, cor, pts);
  }
  function estrela(c, cor, x, y, r) {
    tracar(c, Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.46 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }));
    c.fillStyle = cor; c.fill();
  }
  function moedaNova(c, x, y, r, marca) {   // "marca": o que vem no meio (sem ela, uma estrela)
    disco(c, '#b96f00', x, y + r * 0.07, r * 0.97); disco(c, V.ouro2, x, y, r * 0.96); disco(c, V.ouro3, x, y, r * 0.8);
    dentro(c, () => { c.beginPath(); c.arc(x, y, r * 0.8, 0, Math.PI * 2); }, () => disco(c, V.ouro, x - r * 0.1, y - r * 0.14, r * 0.76));
    if (marca) letra(c, marca, x, y + r * 0.05, r * 0.86, V.ouro2); else estrela(c, V.ouro2, x, y, r * 0.44);
    curva(c, 'rgba(255, 255, 255, 0.75)', Math.max(1, r * 0.1), x - r * 0.6, y - r * 0.12, x - r * 0.52, y - r * 0.54, x - r * 0.12, y - r * 0.62);
  }
  const NOTAS = { ocre: ['#c98f3f', '#f6e3bd', '#8c502f'], azul: ['#5296cc', '#cfe6f8', '#2f6797'], roxo: ['#6b3fd4', '#e4dbff', '#4a27a3'], verde: ['#2f8f5b', '#d3f2dc', '#1d6a40'] };
  // nota de enfeite: moldura, ondas de segurança e um medalhão com estrela. Não copia nenhuma nota de verdade
  function notaNova(c, x, y, w, h, tinta, valor) {
    const [a, b, d] = NOTAS[tinta || 'ocre'], cx = x + w / 2, cy = y + h / 2;
    redonda(c, a, x, y, w, h, h * 0.14);
    const dx = x + h * 0.09, dy = y + h * 0.09, dw = w - h * 0.18, dh = h * 0.82;
    redonda(c, b, dx, dy, dw, dh, h * 0.08);
    dentro(c, () => arredondar(c, dx, dy, dw, dh, h * 0.08), () => {
      c.save(); c.globalAlpha = 0.3;
      for (let i = -1; i < 5; i++) curva(c, a, h * 0.03, dx, dy + dh * (0.1 + i * 0.24), dx + dw * 0.25, dy + dh * (-0.1 + i * 0.24), cx, dy + dh * (0.1 + i * 0.24), dx + dw * 0.75, dy + dh * (0.3 + i * 0.24), dx + dw, dy + dh * (0.1 + i * 0.24));
      c.restore();
    });
    if (!valor || valor.length < 4) { disco(c, a, cx, cy, h * 0.25); estrela(c, b, cx, cy, h * 0.17); }
    if (valor && valor.length < 4) { letra(c, valor, dx + h * 0.08, dy + h * 0.17, h * 0.24, d, 'left'); letra(c, valor, dx + dw - h * 0.08, dy + dh - h * 0.13, h * 0.24, d, 'right'); }
    else if (valor) letra(c, valor, cx, cy + h * 0.03, Math.min(h * 0.42, w * 1.25 / valor.length), d);
  }
  // maço de notas deitado, com a cinta: (x, y) é o canto de cima, à esquerda
  function macoNovo(c, x, y, w, h, tinta) {
    const [a, b, d] = NOTAS[tinta || 'ocre'];
    redonda(c, b, x, y, w, h, h * 0.2);
    dentro(c, () => arredondar(c, x, y, w, h, h * 0.2), () => { c.fillStyle = a; for (let i = 1; i < 4; i++) c.fillRect(x, y + h * (i * 0.25) - 0.5, w, 1); c.fillRect(x, y, w, h * 0.16); });
    c.fillStyle = d; c.fillRect(x + w * 0.4, y, w * 0.2, h);
  }
  // cartão-postal visto do lado de escrever, com selo de flor: desenhado em 208 × 140 e levado para o tamanho pedido
  function cartaoPostal(c, x, y, w, o) {
    c.save(); c.translate(x, y); c.scale(w / 208, w / 208);
    redonda(c, V.creme2, 0, 4, 208, 138, 12); redonda(c, V.creme, 0, 0, 208, 138, 12);
    for (const [i, l] of [66, 72, 58, 70, 40].entries()) redonda(c, V.creme2, 16, 26 + i * 20, l, 6, 3);
    redonda(c, V.creme2, 101, 16, 4, 106, 2);
    for (const [i, l] of [74, 64, 48].entries()) redonda(c, V.creme2, 118, 76 + i * 18, l, 5, 2.5);
    // o selo picotado: uma flor sobre azul
    c.save(); c.translate(150, 10);
    redonda(c, V.branco, 0, 0, 46, 54, 2); c.fillStyle = V.creme;
    for (let i = 0; i < 6; i++) { disco(c, V.creme, 4 + i * 7.7, 0, 1.9); disco(c, V.creme, 4 + i * 7.7, 54, 1.9); }
    for (let i = 0; i < 7; i++) { disco(c, V.creme, 0, 4 + i * 7.7, 1.9); disco(c, V.creme, 46, 4 + i * 7.7, 1.9); }
    redonda(c, V.azul, 5, 5, 36, 44, 2); caixa(c, V.verde2, 21.5, 30, 3, 19); elipse(c, V.verde2, 30, 40, 6, 3);
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 0.4; disco(c, V.branco, 23 + Math.cos(a) * 8, 23 + Math.sin(a) * 8, 6); }
    disco(c, V.ouro, 23, 23, 5);
    c.restore();
    if (!o || o.carimbo !== false) {   // o carimbo, por cima do canto do selo
      c.save(); c.globalAlpha = 0.72; c.strokeStyle = V.mar; c.lineWidth = 2.6;
      for (const r of [17, 11]) { c.beginPath(); c.arc(132, 34, r, 0, Math.PI * 2); c.stroke(); }
      for (let i = 0; i < 3; i++) curva(c, V.mar, 2.6, 150, 26 + i * 9, 157, 20 + i * 9, 164, 26 + i * 9, 171, 32 + i * 9, 178, 26 + i * 9);
      c.restore();
    }
    c.restore();
  }
  // celular do visual novo, com a tela branca; "tela(c)" pinta por cima dela, em unidades do canvas
  function celularNovo(c, x, y, w, h, tela) {
    redonda(c, V.tinta2, x - w * 0.018, y + h * 0.16, w * 0.05, h * 0.12, w * 0.02);
    redonda(c, V.tinta, x, y, w, h, w * 0.17);
    const tx = x + w * 0.07, ty = y + w * 0.07, tw = w * 0.86, th = h - w * 0.14;
    redonda(c, V.branco, tx, ty, tw, th, w * 0.11);
    dentro(c, () => arredondar(c, tx, ty, tw, th, w * 0.11), () => tela(c, tx, ty, tw, th));
    redonda(c, V.tinta, x + w * 0.34, y + w * 0.045, w * 0.32, w * 0.085, w * 0.042);
  }
  // etiqueta de preço com o furo e o cordão, com o texto no meio
  function etiqueta(c, x, y, w, h, texto, cor, tamanho) {
    const b = h * 0.42;
    c.beginPath(); c.moveTo(x + b, y); c.lineTo(x + w - 7, y); c.quadraticCurveTo(x + w, y, x + w, y + 7); c.lineTo(x + w, y + h - 7); c.quadraticCurveTo(x + w, y + h, x + w - 7, y + h);
    c.lineTo(x + b, y + h); c.lineTo(x + 3, y + h / 2 + 5); c.quadraticCurveTo(x, y + h / 2, x + 3, y + h / 2 - 5); c.closePath();
    c.fillStyle = cor || V.ouro; c.fill();
    disco(c, V.fundo2, x + b * 0.72, y + h / 2, h * 0.09);
    if (texto) letra(c, texto, x + b + (w - b) / 2 - h * 0.04, y + h * 0.53, tamanho || h * 0.56, V.tinta);
  }
  // casa antiga de telhado em bico, em silhueta, com as janelas acesas de "acesas" (linha, coluna)
  function casaDeBico(c, x, pe, w, h, cor, telha, luzes) {
    caixa(c, cor, x, pe - h, w, h + 40);
    forma(c, telha, [[x - w * 0.09, pe - h + 1], [x + w / 2, pe - h - w * 0.78], [x + w * 1.09, pe - h + 1]]);
    for (const [cx, cy, acesa] of luzes) redonda(c, acesa ? V.luz : 'rgba(90, 24, 8, 0.45)', x + cx * w - w * 0.1, pe - h + cy * h, w * 0.2, w * 0.28, w * 0.04);
  }
  // prédio com cornija e quatro colunas (governo ou banco), com o meio da base em (x, pe)
  function predioComColunas(c, x, pe, w, h, claro, sombra) {
    const e = x - w / 2;
    forma(c, claro, [[e - 4, pe - h * 0.66], [x, pe - h], [e + w + 4, pe - h * 0.66]]); disco(c, sombra, x, pe - h * 0.77, h * 0.055);
    caixa(c, sombra, e, pe - h * 0.66, w, h * 0.09); caixa(c, sombra, e + w * 0.06, pe - h * 0.57, w * 0.88, h * 0.43);
    for (let i = 0; i < 4; i++) { const cx = e + w * (0.1 + i * 0.234); caixa(c, claro, cx, pe - h * 0.57, w * 0.1, h * 0.43); }
    caixa(c, claro, e - 1, pe - h * 0.14, w + 2, h * 0.07); caixa(c, sombra, e - 6, pe - h * 0.07, w + 12, h * 0.07);
  }
  // linha pontilhada clara (um caminho) por uma curva, em partes que acendem em sequência
  const pontoDeLuz = c => disco(c, V.luz2, 4, 4, 2.7);

  function veleiro(c) {   // canvas de 92 × 80
    for (const x of [34, 60]) redonda(c, V.barro3, x - 1.3, 4, 2.6, 58, 1.3);
    const vela = (x, y, w, h) => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w * 1.25, y + h / 2, x, y + h); c.lineTo(x - w * 0.55, y + h); c.quadraticCurveTo(x + w * 0.5, y + h / 2, x - w * 0.55, y); c.closePath(); c.fillStyle = V.creme; c.fill(); };
    vela(32, 10, 20, 18); vela(32, 30, 24, 24); vela(60, 8, 18, 17); vela(60, 27, 22, 26);
    forma(c, V.creme2, [[72, 30], [88, 54], [74, 54]]); forma(c, V.rosa, [[34, 4], [48, 1], [34, -2]]);
    c.beginPath(); c.moveTo(4, 54); c.lineTo(88, 58); c.quadraticCurveTo(80, 76, 68, 77); c.lineTo(22, 77); c.quadraticCurveTo(8, 72, 4, 54); c.closePath(); c.fillStyle = V.barro2; c.fill();
    dentro(c, () => { c.beginPath(); c.moveTo(4, 54); c.lineTo(88, 58); c.quadraticCurveTo(80, 76, 68, 77); c.lineTo(22, 77); c.quadraticCurveTo(8, 72, 4, 54); c.closePath(); }, () => { c.fillStyle = V.barro3; c.fillRect(0, 69, 92, 12); c.fillStyle = V.areia2; c.fillRect(0, 62, 92, 2.4); });
  }
  // balcão de tábuas de lado a lado, com o tampo claro e a frente mais escura
  function balcaoDeTabuas(c, v, y) {
    chao(c, v, y, V.barro2);
    c.fillStyle = V.barro3; for (let x = Math.floor(v.x0 / 64) * 64 + 20; x < v.x1; x += 64) c.fillRect(x, y + 16, 2, v.y1 - y);
    c.fillStyle = 'rgba(60, 24, 10, 0.28)'; c.fillRect(v.x0, y + 16, v.x1 - v.x0, 7);
    c.fillStyle = V.barro; c.fillRect(v.x0, y, v.x1 - v.x0, 16); c.fillStyle = '#cf8450'; c.fillRect(v.x0, y, v.x1 - v.x0, 4);
  }

  /* ------------------------------------------------------------ as paradas da cena de ordenar (vinheta "caminho")
   * Cada parada é um medalhão redondo com um desenho pequeno, que se reconhece sem ler: "fundo(c)" pinta a arte parada
   * num quadrado de 80 u, cortado em círculo (o que passa de 40 u do meio não aparece), e "partes" são os pedaços que
   * se mexem, no formato das partes das cenas, com x, y, w e h nesse mesmo quadrado. "nome" entra no texto alternativo. */
  const ARTE = 80;
  function ceuDaParada(c, horizonte, cor, borda) {
    const g = c.createLinearGradient(0, 0, 0, horizonte);
    g.addColorStop(0, COR.ceuAlto);
    g.addColorStop(1, COR.ceuBaixo);
    c.fillStyle = g; c.fillRect(0, 0, ARTE, horizonte + 1);
    c.fillStyle = cor; c.fillRect(0, horizonte, ARTE, ARTE - horizonte);
    if (borda) { c.fillStyle = borda; c.fillRect(0, horizonte, ARTE, 2.2); }
  }
  const sol = (c, x, y) => { disco(c, '#fff6c2', x, y, 7); disco(c, '#ffe27a', x, y, 5); };
  const PARADAS = {
    'poco': {
      nome: 'poço de petróleo',
      fundo(c) {
        ceuDaParada(c, 58, COR.terra, COR.terraSombra);
        sol(c, 17, 22);
        forma(c, COR.morro, [[46, 58], [55, 49], [69, 49], [80, 55], [80, 58]]);
        c.lineWidth = 2;
        caixa(c, COR.marinho, 14, 62, 52, 5, true);                                                  // patim
        for (const x of [32, 48]) { linha(c, COR.traco, 5.5, [x, 63], [40, 36]); linha(c, COR.aco, 2.6, [x, 63], [40, 36]); }
        caixa(c, COR.vermelho, 14, 51, 12, 11, true);                                                // motor
        caixa(c, COR.aco, 60.5, 56, 7, 8, true); caixa(c, COR.vermelho, 58.5, 53, 11, 4, true);      // cabeça do poço
      },
      partes: [
        // o cabo e a viga, com a cabeça: sobem e descem juntos, em volta do pino (40, 36)
        { x: 62.8, y: 34, w: 2.4, h: 22, desenha: c => linha(c, COR.traco, 2.2, [1.2, 0], [1.2, 22]), cls: 'vin-vaivem', v: { '--t': '1.3s', '--ay': '13%' } },
        { x: 10, y: 16, w: 60, h: 40, cls: 'vin-balanca', v: { '--a': '7deg', '--t': '1.3s' }, desenha(c) {
          c.lineWidth = 2;
          forma(c, COR.amarelo, [[6, 17], [50, 17], [50, 23.5], [6, 23.5]], true);
          c.beginPath(); c.moveTo(49, 11); c.lineTo(55, 9.5); c.quadraticCurveTo(61, 20, 56, 34); c.lineTo(51, 32); c.quadraticCurveTo(53, 24, 49, 23.5); c.closePath();
          c.fillStyle = COR.vermelho; c.fill(); c.stroke();
          disco(c, COR.creme, 30, 20, 3, true);
        } },
      ],
    },
    'refinaria': {
      nome: 'refinaria',
      fundo(c) {
        ceuDaParada(c, 60, COR.cais, COR.caisSombra);
        c.lineWidth = 2;
        linha(c, COR.traco, 4, [66, 60], [66, 27]); linha(c, COR.aco, 1.8, [66, 60], [66, 27]);       // a tocha, atrás
        caixa(c, COR.traco, 63, 23, 6, 4.5);
        caixa(c, COR.marinho, 13, 33, 5, 13, true);                                                  // o forno e a chaminé
        caixa(c, COR.aco, 9, 44, 16, 16, true);
        redonda(c, '#0b1a33', 12.5, 49, 9, 9, 2, true);
        const corpo = () => { c.beginPath(); c.moveTo(31, 60); c.lineTo(31, 22); c.arc(38, 22, 7, Math.PI, 0); c.lineTo(45, 60); c.closePath(); };
        corpo(); c.fillStyle = COR.creme; c.fill();                                                  // a torre
        c.save(); corpo(); c.clip(); c.fillStyle = COR.cremeSombra; c.fillRect(41, 10, 5, 52); c.restore();
        corpo(); c.stroke();
        for (const y of [29, 40, 51]) caixa(c, COR.aco, 29.5, y, 17, 3, true);
        caixa(c, COR.acoClaro, 50, 37, 8, 23, true);                                                 // a coluna menor e o cano
        caixa(c, COR.amarelo, 22, 54.5, 40, 3.6, true);
      },
      partes: [
        fumaca(38, 12, 3.6, 0, 3.6), fumaca(38, 12, 3.6, -1.8, 3.6),
        { x: 61.5, y: 10.5, w: 9, h: 13, desenha: c => chama(c, 4.5, 12.5, 8, 12), cls: 'vin-chama', v: { '--t': '0.8s' } },
        { x: 14, y: 51, w: 6, h: 6.5, desenha: c => chama(c, 3, 6.2, 5.4, 6), cls: 'vin-chama', v: { '--t': '1.1s' } },
      ],
    },
    'navio': {
      nome: 'navio-tanque',
      fundo(c) {
        ceuDaParada(c, 50, COR.mar, COR.marClaro);
        sol(c, 61, 19);
        nuvem(c, 9, 27, 0.3);
      },
      partes: [
        { x: 4, y: 20, w: 72, h: 44, cls: 'vin-vaivem', v: { '--t': '2.4s', '--ay': '2.4%' }, desenha(c) {
          c.lineWidth = 2;
          caixa(c, COR.vermelho, 10, 6, 6, 12, true); caixa(c, COR.creme, 10.8, 9, 4.4, 3);            // chaminé
          caixa(c, COR.creme, 8, 16, 18, 14, true); caixa(c, COR.marinho, 11, 19, 12, 4);             // casa de comando
          for (const x of [32, 43, 54]) redonda(c, COR.creme, x, 23, 8, 8, 3, true);                   // tampas dos tanques
          linha(c, COR.traco, 3.4, [28, 27], [62, 27]); linha(c, COR.amarelo, 1.6, [28, 27], [62, 27]);
          linha(c, COR.traco, 2, [65, 27], [65, 16]);
          const casco = [[2, 30], [58, 30], [63, 26], [71, 26], [66, 44], [6, 44]];
          forma(c, COR.vermelho, casco);
          forma(c, COR.vermelhoSombra, [[2, 30], [12, 30], [14, 44], [6, 44]]);
          forma(c, COR.marinhoSombra, [[4.4, 38], [67.6, 38], [66, 44], [6, 44]]);
          linha(c, COR.creme, 1.6, [3.6, 33.6], [64, 33.6]);
          tracar(c, casco); c.stroke();
        } },
        // a água da frente, por cima do casco, e a espuma que corre
        { x: 0, y: 60, w: ARTE, h: 20, desenha: c => { c.fillStyle = COR.agua; c.fillRect(0, 0, ARTE, 20); } },
        { x: -40, y: 58, w: 160, h: 8, cls: 'vin-corre', v: { '--px': '-25%', '--t': '4s' },
          desenha: c => { for (let x = 0; x < 160; x += 40) { linha(c, COR.espuma, 2, [x + 3, 3], [x + 21, 3]); linha(c, COR.espuma, 1.3, [x + 26, 6], [x + 35, 6]); } } },
      ],
    },
    'posto': {
      nome: 'posto de combustível',
      fundo(c) {
        ceuDaParada(c, 62, COR.cais, COR.caisSombra);
        c.lineWidth = 2;
        for (const x of [12, 63]) caixa(c, COR.aco, x, 22, 5, 40, true);                              // a cobertura
        caixa(c, COR.vermelho, 1, 12, 78, 10, true);
        c.fillStyle = COR.creme; c.fillRect(2, 18, 76, 2.2);
        curva(c, COR.traco, 2.8, 50, 42, 59, 35, 57, 50, 56, 61, 50, 60);                            // a mangueira
        caixa(c, COR.aco, 26.5, 60, 27, 4.5, true);                                                  // a bomba
        redonda(c, COR.creme, 29, 34, 22, 27, 3, true);
        caixa(c, COR.cremeSombra, 46.5, 35.5, 3.6, 24);
        redonda(c, COR.vermelho, 27, 26.5, 26, 10, 3, true);
        redonda(c, '#0b1a33', 32, 39, 14, 9, 1.5, true);
        caixa(c, COR.vermelho, 32, 51, 14, 3.2, true);
      },
      partes: [
        { x: 34, y: 42.4, w: 10, h: 2.4, desenha: c => caixa(c, PARTES[0], 0, 0, 10, 2.4), cls: 'vin-pisca', v: { '--t': '1.2s' } },
      ],
    },
    'caminhao': {
      nome: 'caminhão-tanque',
      fundo(c) {
        ceuDaParada(c, 54, COR.grama, COR.gramaSombra);
        forma(c, '#4fb3e8', [[0, 54], [0, 45], [14, 39], [30, 49], [46, 41], [62, 50], [80, 43], [80, 54]]);
        c.fillStyle = COR.cais; c.fillRect(0, 60, ARTE, 20);
        c.fillStyle = COR.creme; c.fillRect(0, 60.6, ARTE, 1);
      },
      partes: [
        // a faixa da estrada corre para trás; a lataria treme e as rodas giram
        { x: -40, y: 70, w: 160, h: 3, cls: 'vin-corre', v: { '--px': '-25%', '--t': '0.9s' }, desenha: c => { for (let x = 0; x < 160; x += 40) redonda(c, COR.creme, x + 4, 0.5, 18, 2, 1); } },
        { x: 8, y: 30, w: 66, h: 34, cls: 'vin-treme', desenha(c) {
          c.lineWidth = 2;
          caixa(c, COR.marinho, 3, 22, 58, 4, true);
          redonda(c, COR.creme, 2, 4, 42, 19, 8);
          c.save(); arredondar(c, 2, 4, 42, 19, 8); c.clip(); c.fillStyle = COR.cremeSombra; c.fillRect(2, 18, 42, 6); c.fillStyle = COR.aco; c.fillRect(2, 11, 42, 3); c.restore();
          arredondar(c, 2, 4, 42, 19, 8); c.stroke();
          caixa(c, COR.amarelo, 18, 1.2, 9, 3.4, true);
          forma(c, COR.amarelo, [[47, 7], [57, 7], [62, 16], [64, 17], [64, 25.5], [47, 25.5]], true);
          forma(c, COR.vidro, [[50, 10], [56, 10], [59.4, 16], [50, 16]], true);
          for (const x of [12, 23, 55]) { c.beginPath(); c.arc(x, 27, 6.6, Math.PI, 0); c.closePath(); c.fillStyle = COR.traco; c.fill(); }
        } },
        ...[12, 23, 55].map(x => ({ x: 3 + x, y: 52, w: 10, h: 10, cls: 'vin-gira', v: { '--t': '0.7s' },
          desenha: c => { disco(c, COR.pneu, 5, 5, 5); disco(c, COR.cremeSombra, 5, 5, 3); disco(c, COR.amarelo, 5, 2.9, 0.9); disco(c, COR.traco, 5, 5, 0.9); } })),
      ],
    },
    'tanque': {
      nome: 'tanque de armazenamento',
      fundo(c) {
        ceuDaParada(c, 60, COR.cais, COR.caisSombra);
        nuvem(c, 50, 22, 0.28);
        c.lineWidth = 2;
        caixa(c, COR.amarelo, 54, 52, 24, 4, true);                                                  // o cano e o registro
        linha(c, COR.traco, 2, [69, 52], [69, 47]); disco(c, COR.vermelho, 69, 45.4, 3.2, true);
        caixa(c, COR.creme, 15, 28, 44, 32);                                                         // o tanque
        c.fillStyle = COR.cremeSombra; c.fillRect(46, 28, 13, 32);
        c.fillStyle = 'rgba(255, 255, 255, 0.6)'; c.fillRect(19, 28, 3.5, 32);
        caixa(c, COR.aco, 15, 39, 44, 4);
        c.strokeRect(15, 28, 44, 32);
        elipse(c, '#fffaf0', 37, 28, 22, 4.5, true);
        linha(c, COR.traco, 3.8, [17, 58], [57, 33]); linha(c, COR.amarelo, 1.8, [17, 58], [57, 33]);  // a escada
        linha(c, COR.traco, 2, [37, 24.5], [37, 17]);
      },
      partes: [
        { x: 34.6, y: 13, w: 4.8, h: 4.8, desenha: c => { c.lineWidth = 1.2; disco(c, COR.vermelho, 2.4, 2.4, 1.9, true); }, cls: 'vin-pisca' },
      ],
    },
    'porto': {
      nome: 'porto',
      fundo(c) {
        ceuDaParada(c, 46, COR.mar, COR.marClaro);
        c.fillStyle = COR.cais; c.fillRect(0, 58, ARTE, 22);                                         // o cais e a faixa da borda
        c.fillStyle = COR.amarelo; c.fillRect(0, 58, ARTE, 3.6);
        for (let x = -2; x < ARTE; x += 8) forma(c, COR.marinho, [[x, 61.6], [x + 3.6, 58], [x + 7.6, 58], [x + 4, 61.6]]);
        linha(c, COR.traco, 1, [0, 58], [ARTE, 58]);
        c.lineWidth = 2;
        caixa(c, COR.vermelho, 49, 48, 19, 10, true); caixa(c, COR.marinho, 52, 39, 14, 9, true);    // os contêineres
        for (const x of [54, 58.5, 63]) linha(c, COR.traco, 1, [x, 50], [x, 56]);
        for (const [a, b] of [[16, 20], [31, 27]]) { linha(c, COR.traco, 4.6, [a, 58], [b, 30]); linha(c, COR.aco, 2, [a, 58], [b, 30]); }   // o guindaste
        linha(c, COR.traco, 1.6, [17.6, 46], [29.4, 46]);
        linha(c, COR.traco, 1.4, [18, 22], [25, 12]); linha(c, COR.traco, 1.4, [25, 12], [50, 10.5]);
        linha(c, COR.traco, 4.6, [24, 24], [52, 11]); linha(c, COR.amarelo, 2.2, [24, 24], [52, 11]);
        caixa(c, COR.amarelo, 15, 22, 17, 9, true); caixa(c, COR.vidro, 25, 24, 5, 4, true);
      },
      partes: [
        // o cabo e a carga sobem e descem; a roldana, na ponta da lança, esconde o começo do cabo
        { x: 44, y: 9, w: 12, h: 28, cls: 'vin-vaivem', v: { '--t': '2.2s', '--ay': '8%' }, desenha(c) { linha(c, COR.traco, 1.4, [6, 0], [6, 20]); c.lineWidth = 1.8; caixa(c, COR.amarelo, 1, 19.5, 10, 7, true); } },
        { x: 47.5, y: 8, w: 6, h: 6, desenha: c => { c.lineWidth = 1.4; disco(c, COR.aco, 3, 3, 2.4, true); } },
      ],
    },
    // as quatro formas do dinheiro (unidade "dinheiro-u1")
    'grao': {
      nome: 'saco de grãos',
      fundo(c) {
        ceuDaParada(c, 56, COR.terra, COR.terraSombra);
        sol(c, 62, 19);
        c.lineWidth = 2;
        saco(c, 50, 70, 32, 34);
        for (const [x, y] of [[28, 71], [33, 68], [24, 67], [36, 72]]) elipse(c, COR.amarelo, x, y, 2.2, 1.4);
      },
      partes: [14, 24, 34].map((x, i) => ({
        x, y: 20, w: 14, h: 46, origem: '50% 100%', cls: 'vin-balanca', v: { '--a': '5deg', '--t': '1.7s', '--d': `${-i * 0.5}s` },
        desenha(c) {   // uma espiga: o talo e os grãos, dois a dois
          linha(c, COR.amareloSombra, 1.8, [7, 46], [7, 12]);
          c.lineWidth = 1;
          for (let y = 8; y < 30; y += 5.5) { elipse(c, COR.amarelo, 4.2, y, 2.6, 3.4, true); elipse(c, COR.amarelo, 9.8, y, 2.6, 3.4, true); }
          elipse(c, COR.amarelo, 7, 4, 2.6, 3.6, true);
        },
      })),
    },
    'nota': {
      nome: 'nota de papel',
      fundo(c) {
        c.fillStyle = COR.parede; c.fillRect(0, 0, ARTE, ARTE);
        luz(c, 40, 40, 40, '255, 255, 255', 0.22);
      },
      partes: [
        // a nota, balançando de leve, como papel solto
        { x: 9, y: 22, w: 62, h: 36, origem: '50% 50%', cls: 'vin-balanca', v: { '--a': '4deg', '--t': '2.2s' },
          desenha: c => { c.lineWidth = 2; nota(c, 3, 4, 56, 28); } },
      ],
    },
    'moeda': {
      nome: 'moeda de metal com selo',
      fundo(c) {
        c.fillStyle = COR.marinho; c.fillRect(0, 0, ARTE, ARTE);
        luz(c, 40, 40, 40, '252, 181, 2', 0.4);
      },
      partes: [
        { x: 15, y: 15, w: 50, h: 50, cls: 'vin-vaivem', v: { '--ay': '5%', '--t': '1.3s' }, desenha(c) {
          c.lineWidth = 2;
          moeda(c, 25, 25, 22);
          c.save(); c.translate(13, 13); brilho(c, 24, COR.amareloSombra); c.restore();   // o selo, no meio
          disco(c, COR.amarelo, 25, 25, 4.5, true);
        } },
        { x: 52, y: 14, w: 12, h: 12, cls: 'vin-pisca', v: { '--t': '1.4s' }, desenha: c => brilho(c, 12) },
        { x: 14, y: 52, w: 9, h: 9, cls: 'vin-pisca', v: { '--t': '1.4s', '--d': '-0.7s' }, desenha: c => brilho(c, 9) },
      ],
    },
    'tela': {
      nome: 'celular com um número na tela',
      fundo(c) {
        c.fillStyle = COR.parede; c.fillRect(0, 0, ARTE, ARTE);
        luz(c, 40, 40, 40, '116, 185, 255', 0.3);
        c.lineWidth = 2;
        celular(c, 23, 7, 34, 66, COR.marinhoSombra);
        redonda(c, COR.acoClaro, 29, 16, 14, 4, 2);
        for (const x of [29, 36.5]) redonda(c, PARTES[1], x, 27, 6, 10, 1.6);
        for (const y of [46, 53]) redonda(c, COR.aco, 29, y, 22, 3.4, 1.7);
      },
      partes: [
        // o último algarismo, piscando: o número que ainda está sendo escrito
        { x: 44, y: 27, w: 6, h: 10, cls: 'vin-pisca', v: { '--t': '1.1s' }, desenha: c => redonda(c, PARTES[1], 0, 0, 6, 10, 1.6) },
      ],
    },
  };
  // onde ficam as paradas, pela ordem das opções: nas pontas de um losango (esquerda, embaixo, em cima, direita) ou de
  // um triângulo, e não numa fila, para a posição não sugerir ordem nenhuma e todo trecho ter por onde passar
  const CAMINHO = {
    R: 38, ARTE_R: 31,
    lugares: { 3: [[62, 150], [160, 62], [258, 150]], 4: [[52, 110], [160, 164], [160, 56], [268, 110]] },
    TRECHO: 520, FECHO: 900,     // ms: a carga em cada trecho do caminho certo, e a comemoração no fim
    ERRO: 900,                   // ms: quanto o caminho errado fica à vista antes de a cena refazer o certo (segundo erro)
  };
  // os textos da cena de paradas: o nome de cada parada quebra a linha ao lado do medalhão vizinho, e por isso é mais
  // curto que os outros rótulos; a segunda linha ("vira diesel") também
  const NOME_DA_PARADA = 20, CARGA_TEXTO = 20, VIRA_TEXTO = 14;
  // as cores de cada momento da cena, as mesmas da lista de peças: azul (posta), verde (certa) e laranja (não fecha)
  const COR_DA_ORDEM = { montando: 0, certo: 1, mostrada: 1, errado: 3 };
  const QUANTAS = { 3: 'três', 4: 'quatro' };
  const emLista = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}` : l.join(''));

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
   *                   é letra miúda. Os rótulos ficam só no nível de fora (a camada os mantém dentro do palco)
   *   parada          uma parada que se toca (só na cena "caminho": ver "a cena de ordenar", na camada)
   * A cena pode trazer ainda "so_em" (os tipos de tela em que vale), "minimo" (a altura do palco, em px, abaixo da
   * qual ele não cede) e "andamento(p, ordem)" (o que o texto alternativo diz do que a pessoa já fez). */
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
        const xs = duas ? [44, 186] : [112], y = 214 - 122 * k;
        const partes = [...nuvens(duas ? [[130, 96, 0.6, 17]] : [[14, 100, 0.7, 16], [170, 84, 0.5, 20, -8]])];
        xs.forEach((x, i) => {
          partes.push(
            { x, y, w: 76 * k, h: 124 * k, k, desenha: bombaDePosto },
            ...vidaDaBomba(x, y, k, i),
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

    'manchete-e-posto': {
      // Uma capa: a manchete no alto, o barril e a bomba do posto embaixo, e a dúvida entre os dois. Feita para a
      // abertura de uma parte: não tem estado de depois, e o desenho não afirma nada além da manchete que recebe
      // (nenhum número, nenhum preço, nenhuma ligação entre o barril e a bomba: só o ponto de interrogação).
      o_que: 'uma capa: a manchete de um jornal, um barril e a bomba de um posto, com um ponto de interrogação entre os dois',
      campos: { manchete: { tipo: 'texto', max: MANCHETE_CURTA, obrigatorio: true } },
      descrever: p => `a primeira página de um jornal, no céu de uma rua ao anoitecer, com a manchete “${p.manchete}” e uma seta para cima. Embaixo, um barril de um lado, sob a luz de um poste, e a bomba de um posto do outro; entre os dois, uma linha pontilhada e um ponto de interrogação`,
      montar(p) {
        const HOR = 188, PE = 206;        // onde os prédios encostam no chão, e o pé do barril e da bomba
        const KB = 0.88, BX = 232, BY = PE - 122 * KB;   // a bomba
        // a figura da notícia: uma linha que sobe (a seta, que se mexe, fica numa parte por cima)
        const sobe = (c, x, y, w, h) => {
          caixa(c, '#0b1a33', x, y, w, h);
          const pts = [[0.08, 0.84], [0.3, 0.6], [0.46, 0.72], [0.78, 0.26]].map(([a, b]) => [x + w * a, y + h * b]);
          linha(c, COR.amarelo, 2.2, ...pts);
          c.lineWidth = 1.2; c.strokeRect(x, y, w, h);
        };
        // as medidas do jornal e de onde fica a figura dentro dele (as mesmas contas de "jornal")
        const JW = 188, JH = 88, hF = Math.max(9, JH * 0.125), yR = 6 + hF + 3 + (17 * 1.14 + 2) + 3, hR = JH - 6 - yR, wF = Math.min((JW - 12) * 0.42, hR * 1.7);
        const figX = JW - 6 - 3 - wF, figY = yR + 1.5;
        return {
          fundo(c, v) {
            const L = v.x1 - v.x0;
            // o céu do começo da noite, com o clarão atrás do jornal, e as estrelas
            const g = c.createLinearGradient(0, Math.min(v.y0, -30), 0, HOR);
            g.addColorStop(0, COR.noite); g.addColorStop(0.55, COR.marinho); g.addColorStop(1, COR.aco);
            c.fillStyle = g; c.fillRect(v.x0, v.y0, L, HOR - v.y0 + 1);
            luz(c, 150, 56, 170, '116, 185, 255', 0.3);
            for (let i = Math.floor(v.x0 / 29) - 1; i * 29 < v.x1; i++) {
              const r = ((i * 2654435761) >>> 0) % 89;
              disco(c, 'rgba(255, 243, 214, 0.7)', i * 29 + r % 23, v.y0 + 6 + (r * 7) % Math.max(20, 118 - v.y0), r % 3 ? 0.8 : 1.2);
            }
            // a cidade ao fundo, em duas fileiras: a de trás mais clara, a da frente com janelas acesas
            const predios = (passo, cor, alto, varia, janela) => {
              for (let i = Math.floor(v.x0 / passo) - 1; i * passo < v.x1; i++) {
                const r = (((i + 7) * 2654435761) >>> 0) % 97 / 97, h = alto + r * varia, x = i * passo, w = passo - 1.5;
                c.fillStyle = cor; c.fillRect(x, HOR - h, w, h + 1);
                if (!janela) continue;
                c.fillStyle = janela;
                for (let jy = HOR - h + 5, l = 0; jy < HOR - 6; jy += 8, l++) for (let jx = x + 4, k = 0; jx < x + w - 5; jx += 7, k++) if ((((i * 31 + l * 17 + k * 5) * 2654435761) >>> 0) % 5 < 2) c.fillRect(jx, jy, 3, 4);
              }
            };
            predios(37, 'rgba(11, 50, 96, 0.6)', 34, 30);
            predios(24, COR.marinhoSombra, 12, 30, 'rgba(252, 181, 2, 0.8)');
            // a rua: a calçada, o asfalto e a faixa pintada
            chao(c, v, HOR, COR.cais);
            c.fillStyle = 'rgba(246, 236, 210, 0.3)'; c.fillRect(v.x0, HOR, L, 1.6);
            c.fillStyle = COR.caisSombra; c.fillRect(v.x0, 214, L, v.y1 - 214);
            c.fillStyle = 'rgba(246, 236, 210, 0.45)';
            for (let x = Math.floor(v.x0 / 46) * 46 + 8; x < v.x1; x += 46) c.fillRect(x, 228, 24, 2.6);
            // o poste, à esquerda, e a luz dele no chão
            forma(c, 'rgba(255, 226, 122, 0.13)', [[40, 106], [58, 106], [118, PE + 6], [10, PE + 6]]);
            elipse(c, 'rgba(255, 226, 122, 0.2)', 64, PE + 3, 56, 8);
            c.lineWidth = 2.2;
            linha(c, COR.traco, 5.4, [16, PE + 2], [16, 112]); linha(c, COR.aco, 2.6, [16, PE + 2], [16, 112]);
            curva(c, COR.traco, 5.4, 16, 112, 18, 98, 44, 100); curva(c, COR.aco, 2.6, 16, 112, 18, 98, 44, 100);
            forma(c, COR.marinho, [[38, 97], [58, 97], [55, 105], [41, 105]], true);
            caixa(c, COR.fogoClaro, 42.5, 104.5, 11, 2.6);
            caixa(c, COR.marinho, 11, PE - 2, 10, 6, true);
            // o posto, à direita: o pilar, a cobertura acesa e a luz dela no chão
            forma(c, 'rgba(255, 246, 194, 0.12)', [[208, 88], [v.x1, 88], [v.x1, PE + 6], [190, PE + 6]]);
            elipse(c, 'rgba(255, 246, 194, 0.2)', 262, PE + 3, 58, 8);
            caixa(c, COR.aco, 304, 88, 9, PE - 86, true); caixa(c, COR.acoClaro, 306, 90, 2.4, PE - 90);
            caixa(c, COR.vermelho, 200, 70, v.x1 - 200 + 4, 18, true);
            c.fillStyle = COR.creme; c.fillRect(201.2, 81, v.x1 - 201, 4);
            for (let x = 214; x < v.x1; x += 30) caixa(c, COR.fogoClaro, x, 88, 12, 2.2);
            redonda(c, COR.cremeSombra, BX - 6, PE - 3, 76 * KB + 6, 8, 3, true);
          },
          partes: [
            // estrelas que piscam e a lâmpada do poste
            ...[[30, 34, 0], [100, 8, -0.8], [284, 22, -1.5], [306, 52, -0.4], [12, 74, -2.1], [226, 4, -1.1]].map(([x, y, d]) => (
              { x: x - 2.5, y: y - 2.5, w: 5, h: 5, desenha: c => disco(c, '#fff3d6', 2.5, 2.5, 1.7), cls: 'vin-brilho', v: { '--o0': '0.2', '--t': '1.7s', '--d': `${d}s` } })),
            { x: 28, y: 86, w: 40, h: 40, desenha: c => luz(c, 20, 20, 20, '255, 226, 122', 0.85), cls: 'vin-brilho', v: { '--o0': '0.6', '--t': '2.4s' } },
            // o barril, com um brilho que passa por ele
            { x: 33, y: PE - 86, w: 62, h: 88, desenha: c => barrilComGota(c, 62, 88) },
            { x: 37, y: PE - 74, w: 54, h: 72, corte: true, raio: '9%', filhos: [
              { x: 0, y: 0, w: 13, h: 72, cls: 'vin-varre', v: { '--t': '6.5s', '--d': '0.6s' }, desenha: c => forma(c, 'rgba(255, 255, 255, 0.24)', [[6, 0], [13, 0], [7, 72], [0, 72]]) },
            ] },
            // a bomba do posto
            { x: BX, y: BY, w: 76 * KB, h: 124 * KB, k: KB, desenha: bombaDePosto },
            ...vidaDaBomba(BX, BY, KB, 0),
            // a dúvida entre os dois: os pontos acendem um depois do outro e o "?" balança
            ...pontosEmFila([104, 164], [128, 164], null, 3, pontoClaro),
            ...pontosEmFila([194, 164], [218, 164], null, 3, pontoClaro).map((q, i) => ({ ...q, v: { ...q.v, '--d': `${((i + 4) * 0.16).toFixed(2)}s` } })),
            { x: 139, y: 142, w: 44, h: 44, wcls: 'vin-vaivem', v: { '--ay': '7%', '--t': '1.5s' }, filhos: [
              { x: 0, y: 0, w: 44, h: 44, cls: 'vin-balanca', v: { '--a': '8deg', '--t': '2.1s' }, desenha(c) {
                luz(c, 22, 22, 22, '255, 226, 122', 0.5);
                c.lineWidth = 2.6;
                disco(c, '#0b1a33', 22, 22, 16, true);
                c.strokeStyle = COR.fogoClaro; c.lineWidth = 2; c.setLineDash([4.2, 3.6]);
                disco(c, null, 22, 22, 12, true);
                c.setLineDash([]);
                letra(c, '?', 22, 23.2, 19, COR.fogoClaro);
              } },
            ] },
            // o jornal, na frente de tudo: flutua devagar; a folha de trás aparece por baixo e a seta da figura sobe
            { x: 52, y: 8, w: JW + 6, h: JH + 10, wcls: 'vin-vaivem', v: { '--ay': '2.8%', '--t': '3.3s' }, filhos: [
              { x: 8, y: 7, w: JW - 4, h: JH, gira: 4.5, desenha(c) { c.lineWidth = 2.4; redonda(c, COR.cremeSombra, 1.5, 1.5, JW - 7, JH - 3, 3, true); } },
              { x: 0, y: 2, w: JW, h: JH, gira: -3.5, desenha: c => jornal(c, JW, JH, p.manchete, { linhas: 1, letra: 17, figura: sobe }), filhos: [
                { x: figX + wF * 0.62, y: figY - 5, w: 18, h: 18, cls: 'vin-vaivem', v: { '--ay': '11%', '--t': '0.8s' }, desenha(c) {
                  c.lineWidth = 1.8;
                  disco(c, COR.vermelho, 9, 9, 7.6, true);
                  forma(c, COR.creme, [[9, 3.4], [13.4, 8.6], [10.6, 8.6], [10.6, 14], [7.4, 14], [7.4, 8.6], [4.6, 8.6]]);
                } },
                { x: 3, y: 3, w: JW - 6, h: JH - 6, corte: true, filhos: [
                  { x: 0, y: 0, w: 26, h: JH - 6, cls: 'vin-varre', v: { '--t': '7s', '--d': '2.2s' }, desenha: c => forma(c, 'rgba(255, 255, 255, 0.5)', [[12, 0], [26, 0], [14, JH - 6], [0, JH - 6]]) },
                ] },
              ] },
            ] },
          ],
        };
      },
    },

    'recorde-e-gasolina': {
      // Um leitor comemora a manchete de um recorde, com um balão. Ao lado, o barril e a bomba, com uma linha
      // pontilhada direto de um à outra: é a ideia do leitor, e não diz o que ele confundiu. O que faltava entre os
      // dois (a refinaria) e o nome de cada coisa só entram com a resposta certa à vista: daí em diante, o que anda
      // pela linha é escuro até a refinaria e amarelo depois dela, as cores da carga na cena de ordenar.
      o_que: 'um leitor comemora a manchete de um jornal, ao lado de um barril e da bomba de um posto',
      campos: {
        manchete: { tipo: 'texto', max: MANCHETE_LONGA, obrigatorio: true },
        balao: { tipo: 'texto', max: ROTULO_TEXTO },
        rotulos: { tipo: 'textos', min: 3, max: 3, cada: ROTULO_TEXTO, obrigatorio: true },
      },
      descrever(p, depois) {
        const cena = `um leitor comemora, de braço erguido, atrás de um jornal aberto com a manchete “${p.manchete}”${p.balao ? `. No balão dele: “${p.balao}”` : ''}. Ao lado, um barril e a bomba de um posto`;
        if (!depois) return `${cena}, com uma linha pontilhada que vai direto do barril para a bomba`;
        const [barrilNome, meio, bombaNome] = p.rotulos;
        return `${cena}. Entre o barril (${barrilNome}) e a bomba (${bombaNome}) aparece o que faltava: ${meio}. A linha pontilhada agora passa por ela: escura do barril até ali, amarela dali até a bomba`;
      },
      montar(p) {
        // O chão fica alto no desenho: embaixo dele sobra uma faixa para os nomes do barril e da bomba, que em palco
        // baixo (o desenho encolhe, a letra não) não cabem em outro lugar sem cobrir o que nomeiam
        const PE = 186, HOR = 180;
        const KB = 0.7, BX = 266, BY = PE - 122 * KB;        // a bomba
        const RX = 192, RY = PE - 102;                        // a refinaria que entra depois (60 × 104)
        const Y = PE - 26;                                    // a altura da linha pontilhada
        const pele = COR.morro, peleSombra = COR.terra, cabelo = COR.madeiraSombra, camisa = PARTES[1], camisaSombra = PARTES_SOMBRA[1];
        // a figura da notícia: três barris e uma estrela (o recorde), sem número nenhum
        const recorde = (c, x, y, w, h) => {
          caixa(c, '#0b1a33', x, y, w, h);
          c.lineWidth = 1;
          const bw = w * 0.2, bh = h * 0.56;
          for (let i = 0; i < 3; i++) barril(c, x + w * 0.07 + i * (bw + 1.6), y + h - bh - 2, bw, bh, COR.aco, '#234a73', COR.acoClaro);
          const ex = x + w * 0.84, ey = y + h * 0.36, R = Math.min(w * 0.16, h * 0.3);
          const pontas = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.46 : R; return [ex + Math.cos(a) * r, ey + Math.sin(a) * r]; });
          forma(c, COR.amarelo, pontas);
          c.lineWidth = 1.2; c.strokeRect(x, y, w, h);
        };
        // o leitor, de perto: canvas de 124 × 300 u (o corpo segue para baixo do desenho, até o pé do palco)
        const leitor = c => {
          c.lineWidth = 2.4;
          // o tronco e o pescoço
          redonda(c, camisa, 16, 66, 88, 250, 22, true);
          c.save(); arredondar(c, 16, 66, 88, 250, 22); c.clip(); c.fillStyle = camisaSombra; c.fillRect(82, 60, 30, 250); c.restore();
          caixa(c, peleSombra, 50, 52, 20, 20, true);
          // a cabeça: orelhas, rosto, cabelo, olhos fechados de riso e a boca aberta
          disco(c, pele, 37, 40, 5, true); disco(c, pele, 83, 40, 5, true);
          disco(c, pele, 60, 36, 23, true);
          c.beginPath(); c.moveTo(37, 34); c.quadraticCurveTo(36, 8, 60, 9); c.quadraticCurveTo(86, 8, 83, 34); c.quadraticCurveTo(76, 22, 62, 24); c.quadraticCurveTo(48, 20, 37, 34); c.closePath();
          c.fillStyle = cabelo; c.fill(); c.stroke();
          for (const x of [50, 70]) { c.beginPath(); c.arc(x, 39, 4.2, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); }
          c.beginPath(); c.moveTo(51, 46); c.lineTo(69, 46); c.quadraticCurveTo(68, 57, 60, 57); c.quadraticCurveTo(52, 57, 51, 46); c.closePath();
          c.fillStyle = COR.traco; c.fill();
          caixa(c, COR.creme, 53.5, 46.6, 13, 2.6);
          elipse(c, COR.vermelho, 60, 54, 4.2, 2.2);
        };
        // o jornal aberto, na frente do leitor, com os dedos da outra mão na borda: 118 × 104 u
        const JW = 112, JH = 96;
        const folha = c => {
          c.translate(3, 4);
          jornal(c, JW, JH, p.manchete, { linhas: 3, letra: 12.5, figura: recorde });
          c.lineWidth = 2;
          for (let i = 0; i < 3; i++) redonda(c, pele, JW - 6.6, 44 + i * 7.4, 9, 6.6, 3, true);
        };
        // o braço erguido: canvas de 44 × 74 u, que balança em volta do ombro (em baixo, à direita)
        const braco = c => {
          c.lineWidth = 2.4;
          linha(c, COR.traco, 16.4, [36, 66], [20, 50]); linha(c, camisa, 11.6, [36, 66], [20, 50]);      // a manga
          linha(c, COR.traco, 12.4, [19, 49], [15, 24]); linha(c, pele, 7.8, [19, 49], [15, 24]);          // o antebraço
          disco(c, pele, 14, 16, 9, true);                                                              // o punho fechado
          for (const x of [9.4, 14, 18.6]) linha(c, COR.traco, 1.4, [x, 9.4], [x, 14.4]);
        };
        const balao = c => {   // 150 × 54 u, com a ponta para baixo, à esquerda
          c.lineWidth = 2.4;
          const corpo = () => {
            c.beginPath();
            c.moveTo(14, 2); c.lineTo(136, 2); c.arcTo(148, 2, 148, 14, 12); c.lineTo(148, 26); c.arcTo(148, 38, 136, 38, 12);
            c.lineTo(38, 38); c.lineTo(8, 52); c.lineTo(20, 38); c.lineTo(14, 38); c.arcTo(2, 38, 2, 26, 12); c.lineTo(2, 14); c.arcTo(2, 2, 14, 2, 12);
            c.closePath();
          };
          corpo(); c.fillStyle = '#fffaf0'; c.fill(); c.stroke();
          textoEmCaixa(c, p.balao, 75, 20.4, 134, 32, 13.5, COR.traco, 2);
        };
        const escuro = c => { disco(c, COR.creme, 4, 4, 3.8); disco(c, COR.oleo, 4, 4, 2.7); };
        const amarelo = c => { disco(c, COR.traco, 4, 4, 3.8); disco(c, PARTES[2], 4, 4, 2.7); };
        const ponta = { x: BX - 5, y: Y - 5, w: 9, h: 10, desenha: c => { c.lineWidth = 1.4; forma(c, COR.creme, [[1, 1], [8, 5], [1, 9]], true); } };
        return {
          depoisMs: 1000,
          fundo(c, v) {
            ceu(c, v, HOR);
            disco(c, '#fff6c2', 292, 34, 15); disco(c, '#ffe27a', 292, 34, 11);
            forma(c, '#4fb3e8', [[v.x0, HOR], [v.x0, HOR - 28], [-30, HOR - 34], [36, HOR - 20], [104, HOR - 38], [150, HOR - 22], [214, HOR - 34], [270, HOR - 18], [330, HOR - 36], [v.x1, HOR - 24], [v.x1, HOR]]);
            cais(c, v, HOR);
            elipse(c, 'rgba(10, 31, 61, 0.3)', 151, PE + 1, 27, 4.5);
            redonda(c, COR.cremeSombra, BX - 5, PE - 3, 76 * KB + 4, 7, 3, true);
          },
          partes: [
            ...nuvens([[128, 84, 0.6, 16], [254, 66, 0.5, 21, -8]]),
            // o barril e a bomba, com o que a bomba tem de movimento
            { x: 128, y: PE - 62, w: 46, h: 64, desenha: c => barrilComGota(c, 46, 64) },
            { x: BX, y: BY, w: 76 * KB, h: 124 * KB, k: KB, desenha: bombaDePosto },
            ...vidaDaBomba(BX, BY, KB, 0),
            // antes: a linha pontilhada vai direto do barril à bomba
            ...pontosEmFila([180, Y], [BX - 9, Y], null, 9, pontoClaro, { quando: 'antes' }),
            // depois: a mesma linha, escura até a refinaria e amarela dali em diante, e a refinaria no meio dela
            ...pontosEmFila([178, Y], [RX - 4, Y], null, 2, escuro, { quando: 'depois' }),
            ...pontosEmFila([RX + 66, Y], [BX - 9, Y], null, 1, amarelo, { quando: 'depois' }).map(q => ({ ...q, v: { ...q.v, '--d': '0.6s' } })),
            ponta,
            { x: RX, y: RY, w: 60, h: 104, quando: 'depois', wcls: 'vin-brota', filhos: [
              fumaca(32, 10, 4.4, 0, 3.8), fumaca(32, 10, 4.4, -1.9, 3.8),
              { x: 0, y: 0, w: 60, h: 104, desenha: refinariaPequena },
              { x: 46.5, y: 11, w: 11, h: 16, desenha: c => chama(c, 5.5, 15.4, 9.6, 14.6), cls: 'vin-chama', v: { '--t': '0.8s' } },
              { x: 6.5, y: 82.5, w: 8, h: 10.5, desenha: c => chama(c, 4, 10, 7, 9.6), cls: 'vin-chama', v: { '--t': '1.1s' } },
            ] },
            // o leitor, na frente: pula de leve, com o braço no ar, atrás do jornal
            { x: 4, y: 38, w: 124, h: 300, wcls: 'vin-vaivem', v: { '--ay': '0.9%', '--t': '0.46s' }, filhos: [
              { x: 0, y: -6, w: 44, h: 74, origem: '82% 89%', cls: 'vin-balanca', v: { '--a': '9deg', '--t': '0.46s' }, desenha: braco },
              { x: 0, y: 0, w: 124, h: 300, desenha: leitor },
              { x: 0, y: 62, w: 118, h: 104, gira: -3, desenha: folha },
            ] },
            typeof p.balao === 'string' && p.balao.trim()
              ? { x: 90, y: 4, w: 150, h: 54, cls: 'vin-vaivem', v: { '--ay': '2.6%', '--t': '0.92s' }, desenha: balao } : null,
            // Os nomes, só com a resposta: o do meio, que faltava, em destaque, acima da refinaria. Os outros dois
            // ficam na faixa de baixo do chão e crescem para lados opostos: o do barril, centrado nele; o da bomba,
            // do canto esquerdo dela para a direita. Com 110 u entre o centro de um e a borda do outro, no palco mais
            // baixo (0,51 px por u, letra de 11 px) "petróleo bruto" e "gasolina" ficam a uns 8 px um do outro, e
            // nenhum dos dois precisa subir para cima do desenho. Em palco baixo, quem tira os dois de cima do selo e
            // de "Fonte" é ajustarRotulos, que os sobe só o que falta: o chão alto deixa esse lugar livre
            { rotulo: p.rotulos[0], x: 154, y: 223, quando: 'depois', v: { '--d': '250ms' } },
            { rotulo: p.rotulos[1], x: RX + 30, y: RY - 20, quando: 'depois', destaque: true, v: { '--d': '450ms' } },
            { rotulo: p.rotulos[2], x: BX - 2, y: 223, ancora: 'e', quando: 'depois', v: { '--d': '650ms' } },
          ],
        };
      },
    },

    /* ---------------------------------------------------------- as cenas do dinheiro (unidade "dinheiro-u1") */
    'jeitos-de-pagar': {
      o_que: 'três jeitos de pagar num balcão: celular, cartão e dinheiro vivo',
      campos: { rotulos: { tipo: 'textos', min: 3, max: 3, cada: ROTULO_TEXTO } },
      descrever(p) {
        const r = p.rotulos || [], n = i => (r[i] ? ` (${r[i]})` : '');
        return `um balcão de loja com três jeitos de pagar, lado a lado: um celular com um código quadriculado na tela${n(0)}, um cartão${n(1)} e uma nota com duas moedas${n(2)}`;
      },
      montar(p) {
        const r = p.rotulos || [];
        return {
          fundo(c, v) { salaComMesa(c, v, 150); },
          partes: [
            // o celular, de pé, com as ondas do sinal piscando em cima
            { x: 30, y: 72, w: 56, h: 100, desenha(c) { celular(c, 3, 3, 50, 94); quadriculado(c, 15, 30, 26); } },
            { x: 38, y: 40, w: 40, h: 30, cls: 'vin-brilho', v: { '--o0': '0.2', '--t': '1.1s' }, desenha(c) {
              c.strokeStyle = COR.vidro; c.lineWidth = 2.6;
              for (const raio of [9, 17, 25]) { c.beginPath(); c.arc(20, 32, raio, Math.PI * 1.22, Math.PI * 1.78); c.stroke(); }
            } },
            // o cartão
            { x: 116, y: 104, w: 88, h: 58, gira: -8, cls: 'vin-vaivem', v: { '--ay': '5%', '--t': '1.9s' }, desenha(c) {
              redonda(c, PARTES[0], 2, 2, 84, 54, 7, true);
              caixa(c, COR.traco, 3.2, 13, 81.6, 9);
              redonda(c, COR.amarelo, 12, 30, 15, 11, 2.5, true);
              for (const x of [34, 46, 58]) redonda(c, COR.creme, x, 40, 9, 4, 2);
            } },
            // a nota e as moedas
            { x: 222, y: 104, w: 86, h: 46, gira: 6, desenha: c => nota(c, 2, 2, 82, 42) },
            { x: 232, y: 140, w: 30, h: 30, desenha: c => moeda(c, 15, 15, 12) },
            { x: 262, y: 134, w: 30, h: 30, desenha: c => moeda(c, 15, 15, 12), cls: 'vin-vaivem', v: { '--ay': '13%', '--t': '0.9s' } },
            { rotulo: r[0], x: 58, y: 194 }, { rotulo: r[1], x: 160, y: 194 }, { rotulo: r[2], x: 264, y: 194 },
          ],
        };
      },
    },

    'banca-de-troca': {
      // O desenho é fixo: folhas, jarro e monte de areia, nessa ordem. Os rótulos dão nome a cada um.
      o_que: 'uma banca de feira com três coisas à mostra: um maço de folhas, um jarro de água e um monte de areia',
      campos: { rotulos: { tipo: 'textos', min: 3, max: 3, cada: ROTULO_TEXTO, obrigatorio: true }, aceita: { tipo: 'indice', de: 'rotulos' } },
      descrever(p, depois) {
        const r = p.rotulos;
        return `uma banca de feira, debaixo de um toldo listrado, com três coisas à mostra: um maço de folhas secas (${r[0]}), um jarro de barro pingando (${r[1]}) e um monte de areia (${r[2]})${depois && p.aceita != null ? `. Uma moeda aparece em cima de ${r[p.aceita]}` : ''}`;
      },
      montar(p) {
        const r = p.rotulos, xs = [66, 160, 254];
        const partes = [
          // o toldo e os dois paus
          { x: 6, y: 14, w: 308, h: 150, desenha(c) {
            for (const x of [14, 290]) { caixa(c, COR.madeira, x, 30, 6, 120, true); }
            for (let i = 0; i < 9; i++) {
              const x = 4 + i * 33.4;
              c.beginPath(); c.moveTo(x, 4); c.lineTo(x + 33.4, 4); c.lineTo(x + 33.4, 30); c.arc(x + 16.7, 30, 16.7, 0, Math.PI); c.closePath();
              c.fillStyle = i % 2 ? COR.creme : COR.vermelho; c.fill(); c.stroke();
            }
          } },
          // a mesa
          { x: 14, y: 158, w: 292, h: 60, desenha(c) {
            caixa(c, COR.madeiraClara, 2, 2, 288, 12, true);
            caixa(c, COR.madeira, 8, 14, 276, 24, true);
            for (const x of [18, 262]) caixa(c, COR.madeiraSombra, x, 38, 12, 20, true);
          } },
          // o maço de folhas, que balança
          { x: xs[0] - 34, y: 96, w: 68, h: 66, origem: '50% 100%', cls: 'vin-balanca', v: { '--a': '2.5deg', '--t': '2.1s' }, desenha(c) {
            c.lineWidth = 2;
            const folha = (ang, cor) => {
              c.save(); c.translate(34, 62); c.rotate(ang);
              c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-13, -26, 0, -56); c.quadraticCurveTo(13, -26, 0, 0); c.closePath();
              c.fillStyle = cor; c.fill(); c.stroke();
              linha(c, COR.madeiraSombra, 1.3, [0, -6], [0, -48]);
              c.restore();
            };
            folha(-0.62, COR.madeira); folha(0.62, COR.madeira); folha(-0.3, COR.madeiraClara); folha(0.3, COR.madeiraClara); folha(0, COR.terra);
            redonda(c, COR.creme, 26, 50, 16, 7, 2.5, true);
          } },
          // o jarro e a gota
          { x: xs[1] - 28, y: 92, w: 56, h: 70, desenha(c) {
            c.lineWidth = 2.2;
            c.beginPath(); c.arc(46, 34, 11, -Math.PI * 0.5, Math.PI * 0.5); c.lineWidth = 5; c.strokeStyle = COR.traco; c.stroke(); c.lineWidth = 2.2; c.strokeStyle = COR.terraSombra; c.stroke(); c.strokeStyle = COR.traco;
            c.beginPath(); c.moveTo(18, 6); c.lineTo(38, 6); c.lineTo(36, 18); c.quadraticCurveTo(54, 40, 40, 68); c.lineTo(16, 68); c.quadraticCurveTo(2, 40, 20, 18); c.closePath();
            c.fillStyle = COR.terra; c.fill(); c.stroke();
            elipse(c, COR.vidro, 28, 7, 10, 3, true);
            caixa(c, COR.terraSombra, 13, 40, 30, 4);
          } },
          { x: xs[1] - 36, y: 104, w: 8, h: 12, desenha: c => gota(c, COR.vidro, 4, 7, 3.2), cls: 'vin-pinga', v: { '--t': '2.6s', '--queda': '380%' } },
          // o monte de areia
          { x: xs[2] - 40, y: 122, w: 80, h: 40, desenha(c) {
            c.lineWidth = 2.2;
            c.beginPath(); c.moveTo(2, 38); c.quadraticCurveTo(20, 30, 34, 8); c.quadraticCurveTo(40, 0, 47, 8); c.quadraticCurveTo(60, 30, 78, 38); c.closePath();
            c.fillStyle = COR.morro; c.fill(); c.stroke();
            for (const [x, y] of [[30, 24], [42, 16], [50, 28], [22, 33], [60, 34], [38, 31]]) disco(c, COR.terraSombra, x, y, 1.2);
          } },
        ];
        r.forEach((t, i) => partes.push({ rotulo: t, x: xs[i], y: 184 }));
        if (p.aceita != null) {
          partes.push({ x: xs[p.aceita] - 15, y: 58, w: 30, h: 30, quando: 'depois', wcls: 'vin-surge', v: { '--d': '200ms', '--ay': '9%', '--t': '0.9s' }, desenha: c => moeda(c, 15, 15, 12.5), cls: 'vin-vaivem' });
        }
        return {
          depoisMs: 700,
          fundo(c, v) { ceu(c, v, 206); chao(c, v, 204, COR.terra); c.fillStyle = COR.terraSombra; c.fillRect(v.x0, 204, v.x1 - v.x0, 3); },
          partes,
        };
      },
    },

    'de-mao-em-mao': {
      o_que: 'três pessoas numa feira, de mão erguida, e uma concha que passa da mão de uma para a da outra',
      campos: { depois: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever: (p, depois) => `três pessoas numa feira, cada uma atrás do seu caixote: uma com peixes, uma com pães e uma com potes. Cada uma ergue uma das mãos, e a primeira tem uma concha na mão${depois ? `. Agora a concha passa de mão em mão: da primeira para a segunda e da segunda para a terceira, e as três ficam com uma concha na mão${p.depois ? `. Aparece o rótulo: “${p.depois}”` : ''}` : ''}`,
      montar(p) {
        const xs = [58, 160, 262], PE = 150;
        const roupas = [PARTES[0], PARTES[3], PARTES[1]], peles = [COR.madeiraClara, COR.morro, COR.madeira];
        const partes = [
          ...nuvens([[20, 50, 0.7, 16], [220, 38, 0.55, 20, -7]]),
          { x: 0, y: 0, w: W, h: H, desenha(c) {
            c.lineWidth = 2.4;
            xs.forEach((x, i) => {
              gente(c, x, PE, 1.5, roupas[i], peles[i]);
              // o braço erguido e a mão aberta, ao lado da cabeça: é nela que a concha fica
              linha(c, COR.traco, 8.4, [x + 11, PE - 40], [x + 27, PE - 50]); linha(c, roupas[i], 4.6, [x + 11, PE - 40], [x + 26, PE - 49.4]);
              disco(c, peles[i], x + 28, PE - 52, 5.2, true);
              caixa(c, COR.madeira, x - 34, PE - 4, 68, 40, true);
              caixa(c, COR.madeiraClara, x - 38, PE - 10, 76, 9, true);
              for (const dx of [-17, 17]) linha(c, COR.madeiraSombra, 1.6, [x + dx, PE + 3], [x + dx, PE + 32]);
            });
            c.lineWidth = 1.8;
            // peixes, pães e potes, em cima de cada caixote
            for (const dx of [-16, 12]) { elipse(c, COR.acoClaro, xs[0] + dx, PE - 16, 12, 5.5, true); forma(c, COR.acoClaro, [[xs[0] + dx + 11, PE - 16], [xs[0] + dx + 19, PE - 22], [xs[0] + dx + 19, PE - 10]], true); disco(c, COR.traco, xs[0] + dx - 6, PE - 17, 1.1); }
            for (const dx of [-16, 14]) { elipse(c, COR.madeiraClara, xs[1] + dx, PE - 17, 13, 7, true); for (const k of [-5, 0, 5]) linha(c, COR.madeiraSombra, 1.4, [xs[1] + dx + k - 2, PE - 20], [xs[1] + dx + k + 2, PE - 14]); }
            for (const dx of [-17, 15]) { c.beginPath(); c.moveTo(xs[2] + dx - 6, PE - 28); c.lineTo(xs[2] + dx + 6, PE - 28); c.quadraticCurveTo(xs[2] + dx + 15, PE - 18, xs[2] + dx + 8, PE - 10); c.lineTo(xs[2] + dx - 8, PE - 10); c.quadraticCurveTo(xs[2] + dx - 15, PE - 18, xs[2] + dx - 6, PE - 28); c.closePath(); c.fillStyle = COR.terra; c.fill(); c.stroke(); }
          } },
          // antes: a concha na mão da primeira pessoa
          { x: xs[0] + 28 - 13, y: PE - 73, w: 26, h: 20, quando: 'antes', cls: 'vin-vaivem', v: { '--ay': '8%', '--t': '1.3s' }, desenha: c => { c.lineWidth = 2; buzio(c, 13, 10, 10.5); } },
          // depois: a concha passa de mão em mão, e cada mão fica com a sua
          ...pontosEmFila([xs[0] + 44, PE - 66], [xs[1] + 12, PE - 66], [(xs[0] + xs[1]) / 2 + 28, 44], 5, pontoClaro, { quando: 'depois' }),
          ...pontosEmFila([xs[1] + 44, PE - 66], [xs[2] + 12, PE - 66], [(xs[1] + xs[2]) / 2 + 28, 44], 5, pontoClaro, { quando: 'depois' }).map(q => ({ ...q, v: { ...q.v, '--d': `${(parseFloat(q.v['--d']) + 0.8).toFixed(2)}s` } })),
          ...xs.map((x, i) => ({ x: x + 28 - 13, y: PE - 73, w: 26, h: 20, quando: 'depois', cls: 'vin-surge', v: { '--d': `${i * 260}ms` }, desenha: c => { c.lineWidth = 2; buzio(c, 13, 10, 10.5); } })),
          { rotulo: p.depois, x: 160, y: 16, quando: 'depois', destaque: true, v: { '--d': '700ms' } },
        ];
        return {
          depoisMs: 1100,
          fundo(c, v) { ceu(c, v, 190); chao(c, v, 188, COR.terra); c.fillStyle = COR.terraSombra; c.fillRect(v.x0, 188, v.x1 - v.x0, 3); },
          partes,
        };
      },
    },

    'nota-de-papel': {
      o_que: 'uma mão estendendo uma nota de papel',
      campos: { valor: { tipo: 'texto', max: 5 }, depois: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever: (p, depois) => `uma mão estende uma nota de papel${p.valor ? ` com o número ${p.valor}` : ''}, que balança de leve${depois ? `. A estampa da nota some, e fica só o papel em branco${p.depois ? `: ${p.depois}` : ''}` : ''}`,
      montar(p) {
        const NW = 196, NH = 104;
        const papel = c => { redonda(c, COR.creme, 3, 3, NW - 6, NH - 6, 9, true); c.fillStyle = COR.cremeSombra; c.fillRect(12, NH - 16, NW - 24, 3); c.fillRect(12, 13, NW - 24, 3); };
        const estampa = c => nota(c, 3, 3, NW - 6, NH - 6, p.valor || '');
        const inteiro = { x: 0, y: 0, w: NW, h: NH };
        return {
          depoisMs: 1300,
          fundo(c, v) { chao(c, v, v.y0, COR.cena); },   // sem cenário: a nota fica solta sobre o laranja da cena
          partes: [
            { x: 62, y: 44, w: NW, h: NH, gira: -5, filhos: [
              { ...inteiro, wcls: 'vin-vaivem', v: { '--ay': '4%', '--t': '2.2s' }, filhos: [
                { ...inteiro, desenha: papel },
                { ...inteiro, desenha: estampa, quando: 'antes' },
                { ...inteiro, desenha: estampa, quando: 'depois', wcls: 'vin-some', v: { '--t': '1.2s' } },
              ] },
            ] },
            // a manga e a mão, por cima da ponta da nota
            { x: 104, y: 124, w: 110, h: 130, desenha(c) {
              c.lineWidth = 2.6;
              forma(c, PARTES[0], [[30, 130], [36, 64], [84, 64], [90, 130]], true);
              caixa(c, COR.creme, 33, 56, 54, 11, true);
              redonda(c, COR.madeiraClara, 34, 8, 52, 52, 16, true);
              redonda(c, COR.madeiraClara, 22, 2, 22, 34, 10, true);
              for (const x of [50, 62, 74]) linha(c, COR.madeiraSombra, 1.6, [x, 12], [x, 30]);
            } },
            { x: 36, y: 34, w: 16, h: 16, quando: 'antes', cls: 'vin-pisca', v: { '--t': '1.5s' }, desenha: c => brilho(c, 16) },
            { x: 268, y: 126, w: 12, h: 12, quando: 'antes', cls: 'vin-pisca', v: { '--t': '1.5s', '--d': '-0.7s' }, desenha: c => brilho(c, 12) },
            { rotulo: p.depois, x: 160, y: 22, quando: 'depois', destaque: true, v: { '--d': '1100ms' } },
          ],
        };
      },
    },

    'tablete-de-argila': {
      o_que: 'um tablete de argila sendo escrito, ao lado de sacos de grãos',
      campos: { depois: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever: (p, depois) => `um tablete de argila em cima de uma mesa, com fileiras de marcas em forma de cunha. Um estilete de junco risca a argila. Ao lado, dois sacos de grãos${depois ? `. As últimas fileiras de marcas aparecem${p.depois ? `: ${p.depois}` : ''}` : ''}`,
      montar(p) {
        const TX = 118, TY = 50, TW = 150, TH = 150;
        const fileira = (l, n) => c => { for (let i = 0; i < n; i++) cunha(c, 8 + i * 19, 4, (l + i) % 2 === 0); };
        const partes = [
          { x: 0, y: 0, w: W, h: H, desenha(c) {
            // os sacos de grãos e um punhado caído
            c.lineWidth = 2.4;
            saco(c, 44, 196, 62, 84); saco(c, 86, 198, 50, 62, COR.madeiraClara, COR.madeira);
            for (const [x, y] of [[20, 200], [30, 204], [104, 204], [112, 199], [64, 205]]) elipse(c, COR.amarelo, x, y, 3.2, 2);
            // o tablete
            redonda(c, COR.terraSombra, TX, TY + 6, TW, TH, 12, true);
            redonda(c, COR.terra, TX, TY, TW, TH, 12, true);
            c.fillStyle = 'rgba(255, 255, 255, 0.16)'; c.fillRect(TX + 8, TY + 8, 5, TH - 16);
          } },
          ...[0, 1, 2].map(l => ({ x: TX + 8, y: TY + 16 + l * 26, w: TW - 16, h: 16, desenha: fileira(l, 7) })),
          { x: TX + 8, y: TY + 94, w: TW - 16, h: 16, desenha: fileira(3, 3), quando: 'antes' },
          { x: TX + 8, y: TY + 94, w: TW - 16, h: 16, desenha: fileira(3, 7), quando: 'depois', cls: 'vin-acende', v: { '--d': '150ms' } },
          { x: TX + 8, y: TY + 120, w: TW - 16, h: 16, desenha: fileira(4, 5), quando: 'depois', cls: 'vin-acende', v: { '--d': '500ms' } },
          // o estilete
          { x: TX + 62, y: TY + 34, w: 96, h: 76, quando: 'antes', cls: 'vin-vaivem', v: { '--ax': '5%', '--ay': '4%', '--t': '0.65s' },
            desenha: c => { linha(c, COR.traco, 8, [6, 70], [88, 8]); linha(c, COR.madeiraClara, 4.4, [6, 70], [88, 8]); linha(c, COR.madeiraSombra, 4.4, [6, 70], [16, 62]); } },
          { rotulo: p.depois, x: TX + TW / 2, y: 22, quando: 'depois', destaque: true, v: { '--d': '800ms' } },
        ];
        return {
          depoisMs: 1000,
          fundo(c, v) { salaComMesa(c, v, 196); luz(c, 40, 60, 150, '255, 196, 92', 0.25); },
          partes,
        };
      },
    },

    'balanca-de-metal': {
      // Só o que a fonte diz: metal pago por peso, e pesos oficiais em forma de pato. A balança fica em equilíbrio:
      // o desenho não afirma quanto pesa nada.
      o_que: 'uma balança de dois pratos, com pedaços de metal precioso de um lado e um peso em forma de pato do outro',
      campos: { rotulos: { tipo: 'textos', min: 2, max: 2, cada: ROTULO_TEXTO } },
      descrever(p) {
        const r = p.rotulos || ['metal', 'peso'];
        return `uma balança de dois pratos, em equilíbrio, balançando de leve: num prato, pedaços de metal claro de vários tamanhos (${r[0]}); no outro, um peso de pedra em forma de pato deitado (${r[1]})`;
      },
      montar(p) {
        const r = p.rotulos || ['metal', 'peso'];
        const PINO = [160, 56], BRACO = 92, VAI = 3, T = '2.4s', PW = 88, PH = 100;
        const sobe = BRACO * Math.sin(VAI * Math.PI / 180);
        const cordas = c => { linha(c, COR.traco, 2, [44, 4], [4, 84]); linha(c, COR.traco, 2, [44, 4], [84, 84]); };
        const prato = c => { redonda(c, COR.amarelo, 2, 84, 84, 8, 4, true); caixa(c, COR.amareloSombra, 6, 88.5, 76, 2); disco(c, COR.creme, 44, 4, 3.4, true); };
        const metais = c => {
          c.lineWidth = 2.2; cordas(c);
          forma(c, COR.creme, [[18, 84], [22, 68], [36, 64], [44, 74], [42, 84]], true);
          forma(c, COR.cremeSombra, [[40, 84], [46, 60], [60, 58], [66, 72], [62, 84]], true);
          forma(c, COR.creme, [[58, 84], [62, 74], [72, 72], [76, 84]], true);
          forma(c, COR.creme, [[30, 66], [34, 54], [46, 52], [48, 62], [40, 68]], true);
          prato(c);
        };
        const pato = c => {
          c.lineWidth = 2.2; cordas(c);
          elipse(c, COR.aco, 42, 70, 26, 14, true);                       // o corpo
          c.beginPath(); c.moveTo(58, 64); c.quadraticCurveTo(70, 50, 54, 50); c.quadraticCurveTo(40, 52, 36, 62);   // o pescoço, virado para trás
          c.lineWidth = 9; c.strokeStyle = COR.traco; c.stroke(); c.lineWidth = 5; c.strokeStyle = COR.aco; c.stroke();
          c.lineWidth = 2.2; c.strokeStyle = COR.traco;
          disco(c, COR.aco, 36, 62, 6, true); forma(c, COR.amareloSombra, [[31, 63], [24, 66], [32, 67]], true); disco(c, COR.traco, 37, 60.5, 1.1);
          caixa(c, COR.acoClaro, 30, 74, 22, 3);
          prato(c);
        };
        const ponta = lado => [PINO[0] + lado * BRACO, PINO[1]];
        return {
          fundo(c, v) { ceu(c, v, 208); chao(c, v, 206, COR.terra); c.fillStyle = COR.terraSombra; c.fillRect(v.x0, 206, v.x1 - v.x0, 3); },
          partes: [
            ...nuvens([[24, 150, 0.6, 18], [230, 170, 0.5, 21, -8]]),
            { x: 110, y: 30, w: 100, h: 184, desenha(c) {
              c.lineWidth = 2.6;
              forma(c, COR.madeira, [[8, 180], [92, 180], [82, 166], [18, 166]], true);
              caixa(c, COR.madeiraClara, 44, 26, 12, 140, true);
              forma(c, COR.vermelho, [[50, 8], [58, 22], [42, 22]], true);
            } },
            { x: ponta(-1)[0] - PW / 2, y: PINO[1] - 4, w: PW, h: PH, desenha: metais, cls: 'vin-vaivem', v: { '--ay': `${(-sobe / PH * 100).toFixed(3)}%`, '--t': T } },
            { x: ponta(1)[0] - PW / 2, y: PINO[1] - 4, w: PW, h: PH, desenha: pato, cls: 'vin-vaivem', v: { '--ay': `${(sobe / PH * 100).toFixed(3)}%`, '--t': T } },
            { x: PINO[0] - 100, y: PINO[1] - 12, w: 200, h: 24, origem: '50% 50%', cls: 'vin-balanca', v: { '--a': `${VAI}deg`, '--t': T }, desenha(c) {
              c.lineWidth = 2.6;
              caixa(c, COR.madeiraClara, 6, 8, 188, 8, true);
              for (const x of [8, 192]) disco(c, COR.aco, x, 12, 4.4, true);
              disco(c, COR.creme, 100, 12, 5, true);
            } },
            { rotulo: r[0], x: ponta(-1)[0], y: PINO[1] + PH + 12 },
            { rotulo: r[1], x: ponta(1)[0], y: PINO[1] + PH + 12 },
          ],
        };
      },
    },

    'cunhagem': {
      o_que: 'um martelo batendo um selo num pedaço de metal, em cima de uma bigorna',
      campos: { depois: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever: (p, depois) => `uma oficina à luz do fogo: um martelo sobe e desce sobre um pedaço de metal dourado, em cima de uma bigorna${depois ? `. Aparece a moeda pronta, com um selo no meio: a cabeça de um leão${p.depois ? `. Aparece o rótulo: “${p.depois}”` : ''}` : ''}`,
      montar(p) {
        const leao = c => {   // a moeda pronta, num canvas de 84 × 84
          c.lineWidth = 2.4;
          disco(c, COR.amarelo, 42, 42, 38, true);
          c.lineWidth = 1.6;
          for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; forma(c, COR.amareloSombra, [[42 + Math.cos(a) * 27, 42 + Math.sin(a) * 27], [42 + Math.cos(a + 0.2) * 16, 42 + Math.sin(a + 0.2) * 16], [42 + Math.cos(a - 0.2) * 16, 42 + Math.sin(a - 0.2) * 16]], true); }
          disco(c, COR.amarelo, 42, 43, 15, true);
          for (const x of [36, 48]) disco(c, COR.traco, x, 40, 1.8);
          forma(c, COR.traco, [[39, 46], [45, 46], [42, 50]]);
          linha(c, COR.traco, 1.4, [42, 50], [42, 53]); curva(c, COR.traco, 1.4, 37, 53, 42, 57, 47, 53);
          disco(c, 'rgba(255, 255, 255, 0.55)', 22, 20, 4);
        };
        return {
          depoisMs: 900,
          fundo(c, v) {
            chao(c, v, v.y0, COR.noite);
            luz(c, 300, 150, 190, '255, 138, 31', 0.42);
            chao(c, v, 212, COR.madeiraSombra);
            c.fillStyle = COR.madeira; c.fillRect(v.x0, 212, v.x1 - v.x0, 3);
          },
          partes: [
            // a fornalha, no canto, e o fogo dela
            { x: 262, y: 120, w: 60, h: 94, desenha(c) { c.lineWidth = 2.4; caixa(c, COR.cais, 4, 20, 60, 74, true); redonda(c, COR.traco, 14, 42, 40, 44, 16); caixa(c, COR.caisSombra, 0, 12, 64, 10, true); } },
            { x: 282, y: 150, w: 26, h: 46, desenha: c => chama(c, 13, 45, 22, 42), cls: 'vin-chama', v: { '--t': '0.9s' } },
            // o toco e a bigorna, com o metal em cima
            { x: 96, y: 138, w: 132, h: 76, desenha(c) {
              c.lineWidth = 2.6;
              caixa(c, COR.madeira, 34, 44, 64, 32, true); caixa(c, COR.madeiraClara, 34, 44, 64, 6, true);
              forma(c, COR.aco, [[4, 14], [128, 14], [118, 26], [86, 28], [80, 44], [52, 44], [46, 28], [26, 26]], true);
              caixa(c, COR.acoClaro, 6, 14, 120, 4);
              elipse(c, COR.amarelo, 66, 11, 13, 4.5, true);
            } },
            // as faíscas
            { x: 132, y: 128, w: 10, h: 10, cls: 'vin-pisca', v: { '--t': '0.6s' }, desenha: c => brilho(c, 10, COR.fogoClaro) },
            { x: 184, y: 124, w: 12, h: 12, cls: 'vin-pisca', v: { '--t': '0.6s', '--d': '-0.2s' }, desenha: c => brilho(c, 12, COR.fogoClaro) },
            { x: 150, y: 112, w: 8, h: 8, cls: 'vin-pisca', v: { '--t': '0.6s', '--d': '-0.4s' }, desenha: c => brilho(c, 8, COR.fogo) },
            // o martelo: gira em volta da mão, na ponta do cabo
            { x: 136, y: 54, w: 150, h: 100, origem: '90% 76%', cls: 'vin-balanca', v: { '--a': '11deg', '--t': '0.5s' }, desenha(c) {
              c.lineWidth = 2.6;
              linha(c, COR.traco, 9, [36, 74], [136, 76]); linha(c, COR.madeiraClara, 5, [36, 74], [136, 76]);
              caixa(c, COR.aco, 12, 56, 30, 36, true); caixa(c, COR.acoClaro, 12, 56, 30, 6);
              caixa(c, COR.cremeSombra, 20, 92, 14, 8, true);          // o cunho, na ponta
              redonda(c, COR.madeiraClara, 122, 64, 24, 24, 9, true);  // a mão
            } },
            // depois: a moeda pronta, com o selo
            { x: 14, y: 30, w: 84, h: 84, quando: 'depois', cls: 'vin-surge', v: { '--d': '150ms' }, desenha: leao },
            { rotulo: p.depois, x: 56, y: 132, quando: 'depois', destaque: true, v: { '--d': '500ms' } },
          ],
        };
      },
    },

    'cem-moedas': {
      o_que: 'cem moedas numa bandeja, em dez fileiras de dez',
      campos: { fisicas: { tipo: 'numero', min: 1, max: 99, inteiro: true, obrigatorio: true }, rotulo: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever: (p, depois) => `cem moedas douradas numa bandeja, em dez fileiras de dez${depois ? `. ${p.fisicas} continuam moedas; as outras ${100 - p.fisicas} viram quadradinhos azuis com zeros e uns, como números numa tela${p.rotulo ? `: ${p.rotulo}` : ''}` : ''}`,
      montar(p) {
        const n = p.fisicas, PASSO = 20.4, X0 = 58, Y0 = 26;
        // a moeda "i" (0 a 99): a contagem começa na fileira de baixo, da esquerda para a direita
        const lugar = i => [X0 + (i % 10) * PASSO + PASSO / 2, Y0 + (9 - Math.floor(i / 10)) * PASSO + PASSO / 2];
        const todas = Array.from({ length: 100 }, (_, i) => i);
        const moedas = lista => c => { c.lineWidth = 1.6; for (const i of lista) { const [x, y] = lugar(i); moeda(c, x, y, 8.2); } };
        const numeros = c => {
          c.lineWidth = 1.6;
          for (const i of todas.slice(n)) { const [x, y] = lugar(i); redonda(c, PARTES[0], x - 7.8, y - 7.8, 15.6, 15.6, 3.5, true); letra(c, (i * 7 + Math.floor(i / 10)) % 3 ? '0' : '1', x, y + 0.6, 10.5, COR.traco); }
        };
        const inteiro = { x: 0, y: 0, w: W, h: H };
        return {
          depoisMs: 700,
          fundo(c, v) {
            chao(c, v, v.y0, COR.cena);   // sem cenário: a bandeja fica solta sobre o laranja da cena
            c.lineWidth = 2.5;
            redonda(c, COR.marinhoSombra, X0 - 8, Y0 - 8, PASSO * 10 + 16, PASSO * 10 + 16, 10, true);
          },
          partes: [
            { ...inteiro, desenha: moedas(todas.slice(0, n)) },
            { ...inteiro, desenha: moedas(todas.slice(n)), quando: 'antes' },
            { ...inteiro, desenha: numeros, quando: 'depois', cls: 'vin-acende' },
            // antes: um brilho passa pelas moedas
            { x: X0, y: Y0, w: PASSO * 10, h: PASSO * 10, corte: true, quando: 'antes', filhos: [
              { x: 0, y: 0, w: 30, h: PASSO * 10, cls: 'vin-varre', v: { '--t': '4s', '--d': '0.6s' }, desenha: c => forma(c, 'rgba(255, 255, 255, 0.3)', [[12, 0], [30, 0], [18, PASSO * 10], [0, PASSO * 10]]) },
            ] },
            { rotulo: p.rotulo, x: 160, y: 10, quando: 'depois', destaque: true, v: { '--d': '400ms' } },
          ],
        };
      },
    },

    'saldo-no-celular': {
      o_que: 'um celular com o saldo na tela e moedas caindo para dentro dele',
      campos: { depois: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever: (p, depois) => `um celular grande, com um saldo escrito em blocos na tela e um bloco piscando no fim do número. Moedas douradas caem do alto e somem dentro do aparelho. Ao lado, o contorno tracejado de uma nota e de uma moeda${depois ? `${p.depois ? `. Aparece o rótulo: “${p.depois}”` : ''}` : ''}`,
      montar(p) {
        const CX = 54, CY = 44, CW = 108, CH = 176;
        return {
          fundo(c, v) {
            chao(c, v, v.y0, COR.cena);   // sem cenário: o celular fica solto sobre o laranja da cena
          },
          partes: [
            // as moedas caem e somem atrás do alto do celular
            ...[[78, 0], [108, -0.6], [134, -1.2]].map(([x, d]) => ({ x, y: 2, w: 24, h: 24, cls: 'vin-gota', v: { '--t': '1.8s', '--d': `${d}s`, '--queda': '190%' }, desenha: c => { c.lineWidth = 2; moeda(c, 12, 12, 10); } })),
            { x: CX, y: CY, w: CW, h: CH, desenha(c) {
              c.lineWidth = 2.8;
              celular(c, 3, 3, CW - 6, CH - 6, COR.marinhoSombra);
              redonda(c, COR.acoClaro, 20, 28, 40, 7, 3.5);                                   // "saldo"
              for (let i = 0; i < 4; i++) redonda(c, PARTES[1], 20 + i * 15, 44, 11, 20, 3);   // o número, em blocos
              for (let l = 0; l < 4; l++) { disco(c, COR.aco, 25, 88 + l * 18, 5); redonda(c, COR.aco, 36, 84.5 + l * 18, 50, 7, 3.5); }
            } },
            { x: CX + 80, y: CY + 44, w: 11, h: 20, cls: 'vin-pisca', v: { '--t': '1.1s' }, desenha: c => redonda(c, PARTES[1], 0, 0, 11, 20, 3) },
            // o que o dinheiro era: só o contorno
            { x: 186, y: 150, w: 116, h: 66, desenha(c) {
              c.setLineDash([6, 5]); c.strokeStyle = COR.traco; c.lineWidth = 2.4;
              arredondar(c, 4, 6, 84, 44, 5); c.stroke();
              disco(c, null, 92, 44, 17, true);
              c.setLineDash([]);
            } },
            { rotulo: p.depois, x: 178, y: 96, ancora: 'e', ate: 'direita', quando: 'depois', destaque: true, v: { '--d': '200ms' } },
          ],
        };
      },
    },

    'algema-da-divida': {
      o_que: 'uma algema de ferro presa à parede, ao lado de um tablete com a dívida anotada',
      campos: { depois: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever: (p, depois) => `uma parede de pedra à luz de uma tocha. Da parede pende uma corrente com uma algema de ferro ${depois ? 'aberta, com as duas metades soltas' : 'fechada'}. Ao lado, pendurado num prego, balança um tablete com marcas${depois ? `, agora riscado de ponta a ponta${p.depois ? `. Aparece o rótulo: “${p.depois}”` : ''}` : ''}`,
      montar(p) {
        const ferro = (c, desenhar) => { c.lineWidth = 11; c.strokeStyle = COR.traco; desenhar(); c.stroke(); c.lineWidth = 6.4; c.strokeStyle = COR.acoClaro; desenhar(); c.stroke(); c.lineWidth = 2.4; c.strokeStyle = COR.traco; };
        const elos = (c, a, b, n) => {
          for (let i = 0; i < n; i++) {
            const t = (i + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
            c.save(); c.translate(x, y); c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) + (i % 2 ? 0.5 : -0.5));
            c.lineWidth = 5.4; c.strokeStyle = COR.traco; elipse(c, null, 0, 0, 7, 4.4, true); c.lineWidth = 2.4; c.strokeStyle = COR.aco; elipse(c, null, 0, 0, 7, 4.4, true);
            c.restore();
          }
          c.strokeStyle = COR.traco;
        };
        // a corrente e a algema num canvas de 150 × 190, com a argola da parede em (75, 14)
        const corrente = c => { c.lineWidth = 2.4; disco(c, COR.cais, 75, 14, 11, true); disco(c, COR.traco, 75, 14, 4); elos(c, [75, 22], [75, 104], 6); };
        const fechada = c => {
          corrente(c);
          ferro(c, () => { c.beginPath(); c.arc(75, 140, 30, 0, Math.PI * 2); });
          redonda(c, COR.aco, 62, 104, 26, 16, 4, true); disco(c, COR.traco, 75, 112, 2.6);
        };
        const aberta = c => {
          corrente(c);
          ferro(c, () => { c.beginPath(); c.arc(75, 140, 30, Math.PI * 1.5, Math.PI * 2.5); });          // a metade que ficou
          c.save(); c.translate(75, 170); c.rotate(-0.95); c.translate(-75, -170);
          ferro(c, () => { c.beginPath(); c.arc(75, 140, 30, Math.PI * 0.5, Math.PI * 1.5); });          // a metade que abriu, pela dobradiça de baixo
          c.restore();
          redonda(c, COR.aco, 62, 104, 26, 16, 4, true); disco(c, COR.traco, 75, 112, 2.6);
          disco(c, COR.aco, 75, 170, 4.6, true);
        };
        const TW = 78, TH = 104;
        const tablete = c => {
          c.lineWidth = 2.4;
          linha(c, COR.traco, 1.8, [TW / 2, 2], [14, 20]); linha(c, COR.traco, 1.8, [TW / 2, 2], [TW - 14, 20]);
          redonda(c, COR.terraSombra, 4, 22, TW - 8, TH - 26, 8, true);
          redonda(c, COR.terra, 4, 18, TW - 8, TH - 26, 8, true);
          for (let l = 0; l < 4; l++) for (let i = 0; i < 4; i++) cunha(c, 12 + i * 15, 28 + l * 16, (l + i) % 2 === 0);
          disco(c, COR.traco, TW / 2, 3, 2.6);
        };
        return {
          depoisMs: 900,
          fundo(c, v) {
            chao(c, v, v.y0, COR.cais);
            c.fillStyle = COR.caisSombra;
            for (let l = Math.floor(v.y0 / 34); l * 34 < 214; l++) {
              c.fillRect(v.x0, l * 34, v.x1 - v.x0, 2);
              for (let x = Math.floor(v.x0 / 68) * 68 + (l % 2 ? 34 : 0); x < v.x1; x += 68) c.fillRect(x, l * 34, 2, 34);
            }
            luz(c, 40, 70, 150, '255, 138, 31', 0.4);
            chao(c, v, 214, COR.caisSombra);
          },
          partes: [
            // a tocha
            { x: 22, y: 78, w: 36, h: 84, desenha(c) { c.lineWidth = 2.4; forma(c, COR.madeira, [[12, 0], [24, 0], [21, 70], [15, 70]], true); caixa(c, COR.aco, 8, 22, 20, 7, true); } },
            { x: 26, y: 40, w: 28, h: 42, desenha: c => chama(c, 14, 41, 24, 38), cls: 'vin-chama', v: { '--t': '0.9s' } },
            { x: 86, y: 18, w: 150, h: 190, desenha: fechada, quando: 'antes' },
            { x: 86, y: 18, w: 150, h: 190, desenha: aberta, quando: 'depois', cls: 'vin-surge' },
            // o tablete da dívida, pendurado, e o risco de depois
            { x: 226, y: 62, w: TW, h: TH, origem: '50% 3%', cls: 'vin-balanca', v: { '--a': '3deg', '--t': '2.6s' }, desenha: tablete },
            { x: 226, y: 62, w: TW, h: TH, quando: 'depois', cls: 'vin-acende', v: { '--d': '350ms' }, desenha: c => { linha(c, COR.traco, 8, [12, 30], [TW - 12, TH - 16]); linha(c, COR.vermelho, 4.4, [12, 30], [TW - 12, TH - 16]); } },
            { rotulo: p.depois, x: 160, y: 14, quando: 'depois', destaque: true, v: { '--d': '500ms' } },
          ],
        };
      },
    },

    'moedas-na-mesa': {
      // O desenho só afirma o que a fonte conta: a mesma quantia de moedas, e cada moeda valendo menos. Não diz que a
      // moeda ficou menor nem que tem menos metal: as moedas de depois têm o mesmo tamanho, só opacas e com uma seta para baixo.
      o_que: 'cinco moedas em fila numa mesa, ao lado de um tablete com cinco riscos',
      campos: { depois: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever: (p, depois) => `cinco moedas claras em fila, em cima de uma mesa, e embaixo delas um tablete com cinco riscos: a conta da dívida${depois ? `. As cinco moedas continuam do mesmo tamanho, mas ficam opacas, cada uma com uma seta para baixo; os cinco riscos continuam iguais${p.depois ? `. Aparece o rótulo: “${p.depois}”` : ''}` : ''}`,
      montar(p) {
        const xs = [48, 104, 160, 216, 272], Y = 92, R = 23;
        const clara = c => { c.lineWidth = 2.2; moeda(c, 26, 26, R, COR.creme, COR.cremeSombra); };
        const opaca = c => {
          c.lineWidth = 2.2; moeda(c, 26, 26, R, COR.acoClaro, COR.aco);
          disco(c, COR.acoClaro, 26, 26, 13);   // cobre o miolo, para a seta aparecer limpa
          linha(c, COR.vermelho, 4.2, [26, 15], [26, 30]);
          forma(c, COR.vermelho, [[17.5, 27], [34.5, 27], [26, 38.5]]);
        };
        const partes = [
          // o tablete com os riscos: a conta, que não muda
          { x: 100, y: 150, w: 120, h: 56, desenha(c) {
            c.lineWidth = 2.4;
            redonda(c, COR.terraSombra, 2, 6, 116, 48, 8, true); redonda(c, COR.terra, 2, 2, 116, 48, 8, true);
            for (let i = 0; i < 5; i++) linha(c, COR.madeiraSombra, 4, [24 + i * 18, 14], [24 + i * 18, 38]);
          } },
          ...xs.map((x, i) => ({ x: x - 26, y: Y - 26, w: 52, h: 52, quando: 'antes', desenha: clara, cls: 'vin-vaivem', v: { '--ay': '5%', '--t': '1.1s', '--d': `${-i * 0.22}s` } })),
          ...xs.map((x, i) => ({ x: x - 26, y: Y - 26, w: 52, h: 52, quando: 'depois', desenha: opaca, cls: 'vin-surge', v: { '--d': `${i * 110}ms` } })),
          { rotulo: p.depois, x: 160, y: 30, quando: 'depois', destaque: true, v: { '--d': '650ms' } },
        ];
        return {
          depoisMs: 1000,
          fundo(c, v) { salaComMesa(c, v, 128); },
          partes,
        };
      },
    },

    'selo-postal': {
      o_que: 'um cartão-postal com um selo',
      campos: { rotulo: { tipo: 'texto', max: ROTULO_TEXTO }, depois: { tipo: 'texto', max: ROTULO_LONGO }, cifras: { tipo: 'textos', min: 2, max: 2, cada: 16 } },
      descrever: (p, depois) => `um cartão-postal grande, com linhas escritas, um carimbo e um selo de flor no canto${p.rotulo ? `. Embaixo, o preço: ${p.rotulo}` : ''}${depois ? `. Uma etiqueta de preço enorme${p.cifras ? `, com o número ${p.cifras[1]},` : ''} cai em cima do cartão${p.depois ? `: ${p.depois}` : ''}` : ''}`,
      montar(p) {
        const n = p.cifras || [];
        return {
          depoisMs: 1000,
          inteira: true,
          fundo(c, v) { poente(c, v, [160, 104, 84], [[V.morro, [20, 176], [120, 160], [240, 178], [320, 166]], [V.escuro, [30, 206], [170, 188], [300, 206]]]); },
          partes: [
            { x: 70, y: 186, w: 190, h: 18, desenha: c => elipse(c, SOMBRA, 95, 9, 92, 7), cls: 'vin-brilho', v: { '--o0': '0.7', '--t': '2.4s' } },
            { x: 48, y: 26, w: 224, h: 156, gira: -4, desenha(c) { cartaoPostal(c, 4, 3, 214); }, cls: 'vin-vaivem', v: { '--ay': '2.5%', '--t': '2.4s' } },
            ...(n[0] ? [{ x: 206, y: 122, w: 84, h: 44, gira: 8, quando: 'antes', origem: '10% 50%', cls: 'vin-balanca', v: { '--a': '3deg', '--t': '1.9s' }, desenha: c => etiqueta(c, 2, 2, 80, 38, n[0], V.branco) }] : []),
            ...(n[1] ? [
              { x: 18, y: 86, w: 286, h: 76, gira: 3, quando: 'depois', cls: 'vin-cai', v: { '--d': '120ms' }, desenha(c) { c.save(); c.translate(0, 5); etiqueta(c, 4, 3, 278, 64, '', SOMBRA); c.restore(); etiqueta(c, 4, 3, 278, 64, n[1], V.ouro, Math.min(34, 420 / n[1].length)); } },
              ...[[30, 66, -30], [286, 74, 24], [60, 176, 200], [264, 178, 150]].map(([x, y, g], i) => ({ x: x - 9, y: y - 9, w: 18, h: 18, gira: g, quando: 'depois', cls: 'vin-surge', v: { '--d': `${480 + i * 50}ms` }, desenha: c => { for (const q of [-1, 0, 1]) { c.save(); c.translate(9, 16); c.rotate(q * 0.6); redonda(c, V.luz2, -1.5, -14, 3, 9, 1.5); c.restore(); } } })),
            ] : []),
            { rotulo: p.rotulo, x: 160, y: 212, quando: 'antes' },
            { rotulo: p.depois, x: 160, y: 212, quando: 'depois', destaque: true, v: { '--d': '560ms' } },
          ],
        };
      },
    },

    'prensa-de-notas': {
      o_que: 'uma máquina que imprime notas sem parar',
      campos: { depois: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever: (p, depois) => (depois
        ? `uma máquina de imprimir notas, agora parada: a roda não gira, a luz verde virou vermelha e nenhuma nota cai. O monte de notas no chão continua lá${p.depois ? `. Aparece o rótulo: “${p.depois}”` : ''}`
        : 'uma máquina de imprimir notas trabalhando: um rolo de papel desenrola, uma roda grande gira e as notas caem uma atrás da outra num monte no chão'),
      montar(p) {
        const roda = c => {   // canvas de 92 × 92: a roda de ferro que move a prensa
          disco(c, V.mar2, 46, 46, 45); disco(c, V.mar3, 46, 46, 41); disco(c, V.mar2, 46, 46, 33);
          for (let i = 0; i < 6; i++) { c.save(); c.translate(46, 46); c.rotate(i * Math.PI / 3); redonda(c, V.mar3, -3.5, -36, 7, 36, 2); c.restore(); }
          disco(c, V.ouro2, 46, 46, 10); disco(c, V.ouro, 46, 46, 7); disco(c, V.creme, 46, 10, 4);
        };
        const papel = c => {   // canvas de 60 × 60: o rolo de papel, visto de lado
          disco(c, V.creme2, 30, 30, 29); disco(c, V.creme, 30, 30, 26);
          c.strokeStyle = V.creme2; c.lineWidth = 2; for (const r of [21, 16, 11]) { c.beginPath(); c.arc(30, 30, r, r * 0.3, r * 0.3 + 5.2); c.stroke(); }
          disco(c, V.barro2, 30, 30, 6);
        };
        const solta = c => notaNova(c, 1, 1, 46, 24, 'ocre');
        const monte = [[88, 208, -7], [140, 210, 5], [192, 208, -4], [112, 198, 9], [164, 198, -10], [138, 188, 3]];
        return {
          depoisMs: 700,
          inteira: true,
          fundo(c, v) {
            poente(c, v, [170, 92, 86], [[V.morro, [40, 170], [180, 158], [310, 172]], [V.escuro, [20, 196], [160, 184], [300, 196]]]);
            // janelas altas de oficina, ao fundo
            for (let x = -190; x < v.x1; x += 76) if (Math.abs(x + 21 - 170) > 90) { redonda(c, V.morro, x, 26, 42, 84, 20); c.fillStyle = V.fundo; c.fillRect(x + 19.5, 28, 3, 82); c.fillRect(x, 70, 42, 3); }
          },
          partes: [
            // o rolo de papel e a folha que entra na máquina
            { x: 24, y: 22, w: 60, h: 60, quando: 'antes', desenha: papel, cls: 'vin-gira', v: { '--t': '3.2s' } },
            { x: 24, y: 22, w: 60, h: 60, quando: 'depois', desenha: papel },
            { x: 48, y: 18, w: 90, h: 60, desenha(c) { forma(c, V.creme, [[6, 5], [52, 26], [52, 40], [70, 52], [76, 46], [62, 22], [10, 4]]); } },
            // o corpo da máquina
            { x: 66, y: 48, w: 200, h: 166, desenha(c) {
              for (const x of [16, 158]) { redonda(c, V.mar2, x, 96, 18, 66, 3); redonda(c, V.mar2, x - 6, 154, 30, 9, 4); }
              redonda(c, V.mar3, 20, 4, 118, 34, 12); redonda(c, V.mar2, 32, 12, 40, 18, 9); disco(c, V.creme2, 44, 21, 7); disco(c, V.creme2, 60, 21, 7); disco(c, V.mar2, 44, 21, 2.4); disco(c, V.mar2, 60, 21, 2.4);
              sombreada(c, V.mar, V.mar2, 4, 30, 184, 74, 14, 14);
              redonda(c, '#2f6797', 12, 36, 150, 5, 2.5);
              redonda(c, V.mar2, 16, 48, 78, 38, 8);                                       // o painel
              for (const [i, l] of [20, 13, 17].entries()) redonda(c, i === 1 ? V.ouro : V.mar3, 50, 56 + i * 9, l, 4, 2);
              for (const x of [12, 178]) for (const y of [38, 92]) disco(c, V.mar3, x, y, 2.6);
              redonda(c, V.mar2, 40, 100, 110, 14, 4); redonda(c, V.tinta, 48, 106, 94, 8, 3);   // a boca por onde a nota sai
            } },
            { x: 88, y: 102, w: 26, h: 26, quando: 'antes', desenha: c => { disco(c, 'rgba(95, 211, 140, 0.3)', 13, 13, 12); disco(c, '#5fd38c', 13, 13, 8); disco(c, '#c9f5da', 10.5, 10.5, 2.4); }, cls: 'vin-brilho', v: { '--o0': '0.75', '--t': '0.7s' } },
            { x: 88, y: 102, w: 26, h: 26, quando: 'depois', cls: 'vin-surge', desenha: c => { redonda(c, '#ff8f7f', 4, 4, 18, 18, 4); redonda(c, V.branco, 8, 11, 10, 4, 1.5); } },
            { x: 196, y: 74, w: 92, h: 92, quando: 'antes', desenha: roda, cls: 'vin-gira', v: { '--t': '2.2s' } },
            { x: 196, y: 74, w: 92, h: 92, quando: 'depois', desenha: roda, cls: 'vin-freia' },
            // as notas que caem, uma atrás da outra
            ...[[118, 0, -12], [158, 0.45, 10], [136, 0.9, 4]].map(([x, d, g]) => ({ x, y: 158, w: 48, h: 26, gira: g, quando: 'antes', desenha: solta, cls: 'vin-pinga', v: { '--t': '1.35s', '--d': `${-d}s`, '--queda': '130%' } })),
            { x: 74, y: 174, w: 176, h: 50, desenha(c) {
              elipse(c, SOMBRA, 88, 44, 84, 5);
              for (const [x, y, g] of monte) { c.save(); c.translate(x - 50, y - 178); c.rotate(g * Math.PI / 180); notaNova(c, -23, -12, 46, 24, 'ocre'); c.restore(); }
            } },
            { rotulo: p.depois, x: 172, y: 20, quando: 'depois', destaque: true, v: { '--d': '650ms' } },
          ],
        };
      },
    },

    'mercadorias-da-colonia': {
      // O desenho é fixo: pano, pão de açúcar e rolo de fumo, nessa ordem. Os rótulos dão nome a cada um.
      o_que: 'um cais antigo com três mercadorias: um rolo de pano, um pão de açúcar e um rolo de fumo',
      campos: { rotulos: { tipo: 'textos', min: 3, max: 3, cada: ROTULO_TEXTO, obrigatorio: true }, depois: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever(p, depois) {
        const r = p.rotulos;
        return `um balcão de madeira num cais, com o sol baixo e um veleiro no mar ao fundo. No balcão, três mercadorias: um rolo de pano claro (${r[0]}), um cone branco (${r[1]}) e um rolo de corda escura (${r[2]})${depois ? `. Moedas de metal aparecem ao lado das três, que continuam no lugar${p.depois ? `. Aparece o rótulo: “${p.depois}”` : ''}` : ''}`;
      },
      montar(p) {
        const r = p.rotulos, xs = [60, 160, 260], B = 162;
        const partes = [
          { x: 180, y: 36, w: 92, h: 80, k: 0.8, cls: 'vin-vaivem', v: { '--ay': '2.6%', '--t': '2.6s' }, desenha: veleiro },
          { x: -330, y: 112, w: 990, h: 10, cls: 'vin-corre', v: { '--px': '-6.6667%', '--t': '7s' }, desenha: c => { for (let x = 0; x < 990; x += 66) { redonda(c, V.azul, x + 4, 2, 26, 2.6, 1.3); redonda(c, V.mar3, x + 40, 6, 16, 2.4, 1.2); } } },
          // o pano: um rolo deitado, com a ponta caída na beira do balcão
          { x: xs[0] - 50, y: B - 58, w: 100, h: 86, cls: 'vin-vaivem', v: { '--ay': '1.4%', '--t': '2.1s' }, desenha(c) {
            elipse(c, SOMBRA, 50, 60, 46, 5);
            redonda(c, '#efeaf7', 16, 16, 76, 42, 21); redonda(c, V.branco, 16, 14, 76, 34, 17);
            for (const x of [40, 58, 76]) { c.fillStyle = V.azul; c.fillRect(x, 14, 4, 43); }
            forma(c, V.branco, [[24, 40], [66, 40], [66, 80], [59, 76], [52, 80], [45, 76], [38, 80], [31, 76], [24, 80]]); forma(c, '#efeaf7', [[24, 40], [32, 40], [32, 76], [24, 80]]);
            c.fillStyle = V.azul; c.fillRect(24, 64, 42, 4);
            elipse(c, V.cinza, 22, 36, 15, 21.5); elipse(c, '#efeaf7', 22, 36, 11, 16.5); c.strokeStyle = V.cinza2; c.lineWidth = 2.4; c.beginPath(); c.arc(22, 36, 7, 0.6, 5.4); c.stroke();
          } },
          // o pão de açúcar, na fôrma de barro
          { x: xs[1] - 36, y: B - 84, w: 72, h: 88, cls: 'vin-vaivem', v: { '--ay': '1.4%', '--t': '2.3s', '--d': '-0.8s' }, desenha(c) {
            elipse(c, SOMBRA, 36, 83, 34, 4.5);
            const cone = () => { c.beginPath(); c.moveTo(12, 70); c.quadraticCurveTo(24, 8, 36, 4); c.quadraticCurveTo(48, 8, 60, 70); c.closePath(); };
            cone(); c.fillStyle = V.branco; c.fill();
            dentro(c, cone, () => { forma(c, V.cinza, [[40, 0], [72, 0], [72, 72], [47, 72]]); for (const [x, y] of [[26, 48], [32, 30], [22, 62], [37, 56]]) disco(c, '#efeaf7', x, y, 2.4); });
            redonda(c, V.barro, 6, 66, 60, 16, 5); redonda(c, V.barro2, 6, 75, 60, 7, 3.5);
          } },
          // o fumo: corda grossa enrolada
          { x: xs[2] - 42, y: B - 64, w: 84, h: 70, cls: 'vin-vaivem', v: { '--ay': '1.4%', '--t': '1.9s', '--d': '-0.4s' }, desenha(c) {
            elipse(c, SOMBRA, 42, 64, 40, 4.5);
            for (let l = 0; l < 4; l++) {
              const y = 54 - l * 13, w = 76 - l * 5;
              redonda(c, '#3f2212', 42 - w / 2, y - 7, w, 15, 7.5); redonda(c, V.barro3, 42 - w / 2, y - 8, w, 12, 6);
              for (let x = 42 - w / 2 + 8; x < 42 + w / 2 - 6; x += 10) curva(c, V.barro2, 2.6, x - 3, y + 3, x + 1, y - 1, x + 4, y - 6);
            }
            elipse(c, '#3f2212', 42, 7, 16, 5);
          } },
        ];
        r.forEach((t, i) => partes.push({ rotulo: t, x: xs[i], y: 206 }));
        // depois: as moedas de metal chegam, e as mercadorias continuam valendo
        [[xs[0] + 50, B - 34, 0], [xs[1] + 46, B - 34, 1], [xs[2], B - 96, 2]].forEach(([x, y, i]) => partes.push({ x: x - 17, y, w: 34, h: 34, quando: 'depois', cls: 'vin-cai', v: { '--d': `${100 + i * 150}ms` }, desenha: c => moedaNova(c, 17, 17, 16) }));
        partes.push({ rotulo: p.depois, x: 130, y: 22, quando: 'depois', destaque: true, v: { '--d': '650ms' } });
        return {
          depoisMs: 1000,
          inteira: true,
          fundo(c, v) {
            poente(c, v, [142, 84, 60], []);
            ondulado(c, v, V.morro, [[20, 92], [60, 74], [96, 98], [200, 106]]);
            chao(c, v, 104, V.mar); c.fillStyle = V.mar3; c.fillRect(v.x0, 104, v.x1 - v.x0, 3);
            for (const [x, y, l] of [[116, 110, 52], [124, 118, 36], [130, 126, 24]]) redonda(c, V.luz, x, y, l, 3, 1.5);   // o sol na água
            balcaoDeTabuas(c, v, 156);
          },
          partes,
        };
      },
    },

    'caixa-eletronico': {
      o_que: 'um caixa eletrônico soltando notas, com uma fila de gente esperando',
      campos: { valor: { tipo: 'texto', max: 5 }, depois: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever: (p, depois) => `um caixa eletrônico na calçada, com uma nota saindo pela boca dele, e três pessoas em fila esperando a vez${depois ? `. Em cima da fila aparece uma nota grande${p.valor ? `, com o número ${p.valor}` : ''}${p.depois ? `: ${p.depois}` : ''}` : ''}`,
      montar(p) {
        const fila = [[196, 1.5, PARTES[3], COR.madeiraClara], [240, 1.42, PARTES[0], COR.morro], [282, 1.36, PARTES[1], COR.madeira]];
        return {
          depoisMs: 800,
          fundo(c, v) {
            chao(c, v, v.y0, COR.parede);
            c.fillStyle = COR.paredeSombra;
            for (let y = 214 - 30; y > v.y0; y -= 30) c.fillRect(v.x0, y, v.x1 - v.x0, 2);
            cais(c, v, 214);
          },
          partes: [
            // a nota que sai (por baixo da boca do caixa)
            { x: 58, y: 142, w: 60, h: 30, cls: 'vin-vaivem', v: { '--ay': '16%', '--t': '0.8s' }, desenha: c => { c.lineWidth = 2; nota(c, 3, 2, 54, 26); } },
            { x: 26, y: 34, w: 124, h: 180, desenha(c) {
              c.lineWidth = 2.6;
              redonda(c, COR.aco, 4, 4, 116, 176, 8, true);
              caixa(c, COR.acoClaro, 5.4, 5.4, 10, 173.2);
              redonda(c, COR.marinhoSombra, 22, 16, 80, 54, 5, true);
              redonda(c, COR.vidro, 28, 22, 68, 42, 3);
              for (const y of [32, 42, 52]) redonda(c, COR.marinho, 36, y, y === 32 ? 30 : 50, 4.4, 2.2);
              for (let l = 0; l < 2; l++) for (let i = 0; i < 4; i++) redonda(c, COR.creme, 30 + i * 17, 80 + l * 12, 12, 8, 2, true);
              redonda(c, COR.traco, 26, 106, 72, 10, 4);                              // a boca das notas
              caixa(c, COR.amarelo, 30, 150, 64, 8, true);
            } },
            ...fila.map(([x, k, roupa, pele], i) => ({ x: x - 22, y: 214 - 76, w: 44, h: 78, cls: 'vin-vaivem', v: { '--ax': '2.5%', '--t': `${2 + i * 0.4}s`, '--d': `${-i * 0.6}s` }, desenha: c => { c.lineWidth = 2.4; gente(c, 22, 76, k, roupa, pele); } })),
            { x: 186, y: 44, w: 112, h: 60, quando: 'depois', cls: 'vin-surge', v: { '--d': '150ms' }, desenha: c => { c.lineWidth = 2.6; nota(c, 3, 3, 106, 54, p.valor || '', PARTES[0], PARTES_SOMBRA[0]); } },
            { rotulo: p.depois, x: 160, y: 16, quando: 'depois', destaque: true, v: { '--d': '450ms' } },   // em cima, no meio: acima do caixa, sem cobrir nada
          ],
        };
      },
    },

    'barraca-com-placa': {
      o_que: 'uma barraca de frutas com uma plaquinha de código para pagar pelo celular',
      campos: { depois: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever: (p, depois) => `uma barraca de frutas na rua, debaixo de um toldo listrado, com o vendedor atrás do balcão. No balcão, um pote de vidro com moedas e uma plaquinha com um código quadriculado. Um celular se aproxima da plaquinha${depois ? `, e um sinal de certo aparece na frente do balcão, embaixo da plaquinha${p.depois ? `. Aparece o rótulo: “${p.depois}”` : ''}` : ''}`,
      montar(p) {
        return {
          depoisMs: 700,
          fundo(c, v) { ceu(c, v, 214); cais(c, v, 214); },
          partes: [
            ...nuvens([[8, 30, 0.55, 19], [248, 24, 0.5, 22, -9]]),
            { x: 0, y: 0, w: W, h: H, desenha(c) {
              c.lineWidth = 2.6;
              for (const x of [40, 266]) caixa(c, COR.aco, x, 60, 8, 154, true);
              gente(c, 150, 150, 1.7, PARTES[3], COR.madeiraClara);                       // o vendedor
              for (let i = 0; i < 7; i++) {                                                 // o toldo
                const x = 28 + i * 37;
                c.beginPath(); c.moveTo(x, 34); c.lineTo(x + 37, 34); c.lineTo(x + 37, 60); c.arc(x + 18.5, 60, 18.5, 0, Math.PI); c.closePath();
                c.fillStyle = i % 2 ? COR.creme : PARTES[1]; c.fill(); c.stroke();
              }
              caixa(c, COR.madeiraClara, 30, 132, 254, 12, true);                           // o balcão
              caixa(c, COR.madeira, 36, 144, 242, 70, true);
              for (const x of [96, 156, 216]) linha(c, COR.madeiraSombra, 1.8, [x, 146], [x, 212]);
              // as frutas, em dois caixotes inclinados
              c.lineWidth = 2;
              forma(c, COR.madeiraSombra, [[44, 132], [118, 132], [112, 110], [50, 110]], true);
              [[60, 116, COR.vermelho], [76, 114, COR.amarelo], [92, 116, COR.vermelho], [104, 118, PARTES[3]], [68, 104, PARTES[3]], [86, 102, COR.amarelo]].forEach(([x, y, cor]) => disco(c, cor, x, y, 8.5, true));
              // o pote de moedas
              redonda(c, 'rgba(216, 246, 247, 0.55)', 178, 100, 26, 32, 5, true);
              for (const [x, y] of [[185, 124], [196, 125], [190, 117]]) { c.lineWidth = 1.4; moeda(c, x, y, 5); }
              c.lineWidth = 2; caixa(c, COR.aco, 176, 96, 30, 6, true);
              // a plaquinha com o código
              forma(c, COR.creme, [[222, 132], [262, 132], [258, 88], [226, 88]], true);
              quadriculado(c, 231, 96, 22);
            } },
            // o celular, chegando perto da plaquinha
            { x: 256, y: 60, w: 46, h: 84, gira: -16, cls: 'vin-vaivem', v: { '--ax': '9%', '--ay': '5%', '--t': '1.4s' }, desenha: c => { c.lineWidth = 2.4; celular(c, 3, 3, 40, 78); redonda(c, PARTES[0], 12, 24, 22, 22, 4); } },
            { x: 225, y: 150, w: 34, h: 34, quando: 'depois', cls: 'vin-surge', v: { '--d': '120ms' }, desenha: c => { c.lineWidth = 2.4; certinho(c, 17, 17, 14); } },
            { rotulo: p.depois, x: 160, y: 14, quando: 'depois', destaque: true, v: { '--d': '350ms' } },
          ],
        };
      },
    },

    'corte-de-zeros': {
      o_que: 'uma etiqueta de preço com o número 1.000',
      campos: { depois: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever: (p, depois) => (depois
        ? `uma tesoura corta a etiqueta de preço: os três zeros de 1.000 caem, e fica só o número 1${p.depois ? `. Aparece o rótulo: “${p.depois}”` : ''}`
        : 'uma etiqueta de preço grande, pendurada, com o número 1.000, e atrás dela outras etiquetas cheias de zeros'),
      montar(p) {
        const zero = c => letra(c, '0', 24, 30, 52, V.luz2);
        const atras = [[-86, 40, 90, '100.000', -6], [-24, 12, 74, '10.000', 5], [232, 22, 82, '100.000', -5], [318, 60, 96, '1.000.000', 6], [-120, 128, 84, '10.000', 5], [330, 148, 84, '10.000', -5], [420, 90, 90, '100.000', 4], [-200, 82, 90, '1.000.000', -4]];
        const tesoura = lado => c => {   // canvas de 120 × 84, com o pino em (58, 42); a ponta corta para a esquerda
          c.save(); c.translate(58, 42); c.scale(1, lado);
          forma(c, V.cinza, [[2, -4], [2, 4], [-54, 9], [-56, 6]]); forma(c, V.branco, [[2, -4], [2, 0], [-56, 6]]);
          c.strokeStyle = V.roxo; c.lineWidth = 8; c.beginPath(); c.moveTo(2, 0); c.lineTo(26, -11); c.stroke();
          c.lineWidth = 8; c.beginPath(); c.ellipse(40, -18, 14, 11, 0.35, 0, Math.PI * 2); c.stroke();
          c.restore(); disco(c, V.tinta, 58, 42, 4.4); disco(c, V.cinza2, 58, 42, 1.8);
        };
        return {
          depoisMs: 1200,
          inteira: true,
          fundo(c, v) {
            poente(c, v, [160, 100, 80], [[V.morro, [40, 190], [180, 178], [310, 192]], [V.escuro, [20, 214], [170, 204], [300, 214]]]);
            for (const [x, y, w, t, g] of atras) { c.save(); c.translate(x + w / 2, y + 14); c.rotate(g * Math.PI / 180); linha(c, V.escuro, 1.6, [-w / 2 + 8, 0], [-w / 2 + 2, -90]); etiqueta(c, -w / 2, -14, w, 28, '', '#f28a55'); letra(c, t, 5, 1, 12, V.fundo2); c.restore(); }
          },
          partes: [
            // a etiqueta inteira, antes; depois, só o pedaço do 1
            { x: 30, y: -140, w: 264, h: 302, origem: '14% 20%', quando: 'antes', cls: 'vin-balanca', v: { '--a': '1.1deg', '--t': '2.4s' }, desenha(c) {
              c.translate(0, 180);
              curva(c, V.creme2, 2.6, 32, 70, 30, 20, 38, -178);
              c.save(); c.translate(0, 5); etiqueta(c, 6, 28, 252, 86, '', SOMBRA); c.restore(); etiqueta(c, 6, 28, 252, 86, '', V.branco);
              letra(c, '1.000', 146, 74, 62, V.tinta);
            } },
            { x: 30, y: -140, w: 128, h: 302, origem: '28% 20%', quando: 'depois', cls: 'vin-balanca', v: { '--a': '1.6deg', '--t': '2s' }, desenha(c) {
              c.translate(0, 180);
              curva(c, V.creme2, 2.6, 32, 70, 30, 20, 38, -178);
              const pedaco = cor => { c.beginPath(); c.moveTo(42, 28); c.lineTo(114, 28); for (let i = 0; i < 6; i++) c.lineTo(i % 2 ? 114 : 120, 35 + i * 14.4); c.lineTo(114, 114); c.lineTo(42, 114); c.lineTo(9, 76); c.quadraticCurveTo(6, 71, 9, 66); c.closePath(); c.fillStyle = cor; c.fill(); };
              c.save(); c.translate(0, 5); pedaco(SOMBRA); c.restore(); pedaco(V.branco); disco(c, V.fundo2, 32, 71, 7);
              letra(c, '1', 78, 74, 66, V.tinta);
            } },
            ...[[156, 0, -24], [200, 1, 10], [244, 2, 30]].map(([x, i, g]) => ({ x, y: 154, w: 48, h: 60, gira: g, quando: 'depois', cls: 'vin-cai', v: { '--d': `${260 + i * 130}ms` }, desenha: zero })),
            { x: 148, y: 62, w: 120, h: 84, origem: '48.3% 50%', quando: 'depois', cls: 'vin-corta', v: { '--a': '13deg' }, desenha: tesoura(1) },
            { x: 148, y: 62, w: 120, h: 84, origem: '48.3% 50%', quando: 'depois', cls: 'vin-corta', v: { '--a': '-13deg' }, desenha: tesoura(-1) },
            { rotulo: p.depois, x: 160, y: 22, quando: 'depois', destaque: true, v: { '--d': '800ms' } },
          ],
        };
      },
    },

    /* --- as cenas novas da A-132, no desenho do visual novo --- */
    'peixe-sal-areia': {
      // O desenho é fixo: peixe, barra de sal e monte de areia, nessa ordem. Os rótulos dão nome a cada um.
      o_que: 'um balcão com três coisas: um peixe fresco, uma barra de sal e um monte de areia',
      campos: { rotulos: { tipo: 'textos', min: 3, max: 3, cada: ROTULO_TEXTO, obrigatorio: true }, depois: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever(p, depois) {
        const r = p.rotulos;
        return `um balcão de madeira ao sol com três coisas, lado a lado: um peixe numa folha (${r[0]}), uma barra branca amarrada com cordas (${r[1]}) e um monte de grãos claros (${r[2]})${depois ? `. O tempo passa: o peixe fica verde, com moscas em volta; a areia cresce e transborda; a barra de sal continua igual e ganha uma moeda em cima${p.depois ? `. Aparece o rótulo: “${p.depois}”` : ''}` : ''}`;
      },
      montar(p) {
        const r = p.rotulos, xs = [58, 162, 262], B = 162;
        const peixe = (corpo, barriga, escuro, ruim) => c => {   // canvas de 104 × 64
          elipse(c, SOMBRA, 52, 57, 48, 5);
          c.beginPath(); c.moveTo(2, 50); c.quadraticCurveTo(30, 34, 102, 46); c.quadraticCurveTo(76, 64, 30, 60); c.closePath(); c.fillStyle = ruim ? '#6f7d3a' : V.verde2; c.fill();
          curva(c, ruim ? '#8f9c55' : V.folha, 2, 10, 51, 48, 46, 94, 48);
          forma(c, escuro, [[78, 30], [101, 12], [97, 31], [101, 50]]);
          forma(c, escuro, [[40, 16], [54, 4], [66, 18]]);
          const corpoDoPeixe = () => { c.beginPath(); c.moveTo(6, 32); c.quadraticCurveTo(30, 6, 62, 16); c.quadraticCurveTo(76, 22, 84, 31); c.quadraticCurveTo(70, 46, 48, 50); c.quadraticCurveTo(20, 52, 6, 32); c.closePath(); };
          corpoDoPeixe(); c.fillStyle = corpo; c.fill();
          dentro(c, corpoDoPeixe, () => { elipse(c, barriga, 40, 52, 44, 14); for (const [x, y] of [[46, 24], [56, 28], [66, 27], [50, 34], [61, 36]]) { c.strokeStyle = escuro; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 4, -1.2, 1.2); c.stroke(); } });
          curva(c, escuro, 2.6, 30, 18, 37, 30, 30, 44);
          if (ruim) { linha(c, V.tinta, 2.4, [15, 24], [22, 31]); linha(c, V.tinta, 2.4, [22, 24], [15, 31]); } else { disco(c, V.branco, 19, 28, 5.4); disco(c, V.tinta, 18.4, 28, 2.8); disco(c, V.branco, 17.4, 27, 1); }
          curva(c, V.tinta, 1.8, 7, 35, 11, ruim ? 34 : 38, 15, 37);
        };
        const monteDe = (w, h) => c => {   // o monte de areia, num canvas de w × h
          const m = () => { c.beginPath(); c.moveTo(2, h - 4); c.quadraticCurveTo(w * 0.26, h * 0.62, w * 0.42, h * 0.14); c.quadraticCurveTo(w * 0.5, 0, w * 0.58, h * 0.14); c.quadraticCurveTo(w * 0.74, h * 0.62, w - 2, h - 4); c.closePath(); };
          elipse(c, SOMBRA, w / 2, h - 4, w / 2 - 1, 4);
          m(); c.fillStyle = V.areia; c.fill();
          dentro(c, m, () => { forma(c, V.areia2, [[w * 0.52, 0], [w, 0], [w, h], [w * 0.6, h], [w * 0.66, h * 0.55]]); for (let i = 0; i < 26; i++) disco(c, i % 3 ? V.areia3 : V.creme, (i * 37) % w, h * 0.2 + ((i * 53) % (h * 0.78)), 1.3); });
        };
        const mosca = c => { elipse(c, 'rgba(255, 255, 255, 0.8)', 5, 4, 3, 4); elipse(c, 'rgba(255, 255, 255, 0.8)', 11, 4, 3, 4); elipse(c, V.tinta, 8, 9, 4.4, 3.4); };
        const partes = [
          { x: xs[0] - 52, y: B - 56, w: 104, h: 64, quando: 'antes', origem: '50% 90%', cls: 'vin-balanca', v: { '--a': '1.6deg', '--t': '0.9s' }, desenha: peixe(V.azul, V.ceu, V.azul2) },
          { x: xs[0] - 52, y: B - 56, w: 104, h: 64, quando: 'depois', cls: 'vin-acende', v: { '--d': '150ms' }, desenha: peixe('#a5b35c', '#dfe0a6', '#76843c', true) },
          ...[[-26, 0], [4, 0.5], [32, 0.9]].map(([dx, d]) => ({ x: xs[0] + dx - 6, y: B - 98, w: 14, h: 38, quando: 'depois', cls: 'vin-brilho', v: { '--o0': '0.15', '--t': '0.9s', '--d': `${-d}s` }, desenha: c => curva(c, V.folha, 3, 7, 35, 1, 27, 7, 19, 13, 11, 7, 3) })),
          ...[[-44, -72, 0], [36, -84, 0.6]].map(([dx, dy, d]) => ({ x: xs[0] + dx, y: B + dy, w: 16, h: 16, quando: 'depois', cls: 'vin-vaivem', v: { '--ax': '55%', '--ay': '40%', '--t': '0.7s', '--d': `${-d}s` }, desenha: mosca })),
          // a barra de sal, amarrada com fibra, e uns cristais soltos
          { x: xs[1] - 40, y: B - 78, w: 80, h: 86, desenha(c) {
            elipse(c, SOMBRA, 42, 79, 38, 5);
            forma(c, V.branco, [[18, 14], [52, 8], [66, 16], [32, 23]]); forma(c, '#f4f0fb', [[18, 14], [32, 23], [32, 80], [18, 70]]); forma(c, V.cinza, [[32, 23], [66, 16], [66, 73], [32, 80]]);
            for (const [x, y] of [[40, 36], [56, 48], [44, 62], [58, 30], [50, 70]]) forma(c, '#efeaf7', [[x, y - 3], [x + 3, y], [x, y + 3], [x - 3, y]]);
            for (const y of [34, 58]) { forma(c, V.areia3, [[18, y - 10], [32, y], [32, y + 5], [18, y - 5]]); forma(c, V.barro, [[32, y], [66, y - 7], [66, y - 2], [32, y + 5]]); }
            forma(c, V.areia3, [[46, 26], [40, 38], [46, 35], [52, 37]]);
            for (const [x, y, l] of [[8, 74, 9], [70, 74, 8], [76, 79, 5]]) { forma(c, V.branco, [[x - l / 2, y - l * 0.4], [x, y - l * 0.8], [x + l / 2, y - l * 0.4], [x + l / 2, y + l * 0.4], [x, y + l * 0.7], [x - l / 2, y + l * 0.4]]); forma(c, V.cinza, [[x, y - l * 0.1], [x + l / 2, y - l * 0.4], [x + l / 2, y + l * 0.4], [x, y + l * 0.7]]); }
          } },
          { x: xs[1] - 30, y: B - 78, w: 14, h: 14, cls: 'vin-pisca', v: { '--t': '1.7s' }, desenha: c => brilho(c, 14, V.branco) },
          { x: xs[1] + 20, y: B - 36, w: 10, h: 10, cls: 'vin-pisca', v: { '--t': '1.7s', '--d': '-0.8s' }, desenha: c => brilho(c, 10, V.branco) },
          { x: xs[2] - 44, y: B - 44, w: 88, h: 52, quando: 'antes', desenha: monteDe(88, 52) },
          { x: xs[2] - 66, y: B - 74, w: 132, h: 82, quando: 'depois', cls: 'vin-brota', v: { '--d': '150ms' }, desenha: monteDe(132, 82) },
          { x: xs[1] - 19, y: B - 111, w: 38, h: 38, quando: 'depois', cls: 'vin-cai', v: { '--d': '500ms' }, desenha: c => moedaNova(c, 19, 19, 18) },
        ];
        r.forEach((t, i) => partes.push({ rotulo: t, x: xs[i], y: 202 }));
        partes.push({ rotulo: p.depois, x: 160, y: 20, quando: 'depois', destaque: true, v: { '--d': '850ms' } });
        return {
          depoisMs: 1200,
          inteira: true,
          fundo(c, v) { poente(c, v, [162, 96, 70], [[V.morro, [30, 128], [110, 116], [220, 132], [310, 120]], [V.escuro, [40, 146], [170, 138], [290, 148]]]); balcaoDeTabuas(c, v, 156); },
          partes,
        };
      },
    },

    'correio-antigo': {
      o_que: 'uma rua antiga com uma caixa de correio e um cartão-postal a caminho dela',
      campos: {},
      descrever: () => 'uma rua antiga ao pôr do sol, com casas de telhado em bico e janelas acesas. Na frente, uma caixa de correio azul e um cartão-postal que flutua na direção dela',
      montar() {
        const casas = c => {   // canvas de 420 × 150, com o chão em 150
          casaDeBico(c, 8, 150, 50, 56, '#d9552b', '#c44a22', [[0.3, 0.34, 1], [0.7, 0.34], [0.3, 0.74], [0.7, 0.74, 1]]);
          casaDeBico(c, 66, 150, 42, 76, '#cf4e26', '#b9441f', [[0.3, 0.26], [0.7, 0.26, 1], [0.3, 0.56, 1], [0.7, 0.56]]);
          casaDeBico(c, 268, 150, 46, 74, '#cf4e26', '#b9441f', [[0.3, 0.26, 1], [0.7, 0.26], [0.3, 0.56], [0.7, 0.56, 1]]);
          casaDeBico(c, 322, 150, 54, 58, '#d9552b', '#c44a22', [[0.3, 0.32, 1], [0.7, 0.32, 1], [0.3, 0.72], [0.7, 0.72]]);
        };
        const torre = c => { caixa(c, '#d9552b', 14, 44, 28, 90); forma(c, '#c44a22', [[9, 45], [28, 2], [47, 45]]); disco(c, V.luz, 28, 60, 8); linha(c, V.fundo3, 2, [28, 60], [28, 55]); linha(c, V.fundo3, 2, [28, 60], [32, 61]); };
        return {
          inteira: true,
          fundo(c, v) {
            poente(c, v, [150, 108, 66], []);
            for (const [x, y, l] of [[-70, 46, 90], [40, 26, 64], [214, 40, 84], [330, 64, 100]]) { redonda(c, 'rgba(255, 235, 154, 0.38)', x, y, l, 9, 4.5); redonda(c, 'rgba(255, 235, 154, 0.38)', x + l * 0.24, y - 8, l * 0.5, 9, 4.5); }
            for (const x of [-420, 420]) { c.save(); c.translate(x - 50, 22); casas(c); c.restore(); }
            c.save(); c.translate(152, 38); torre(c); c.restore();
            c.save(); c.translate(-50, 22); casas(c); c.restore();
            ondulado(c, v, V.fundo2, [[0, 174], [160, 164], [320, 176]]);
            // o calçamento
            for (let l = 0; l < 6; l++) for (let x = Math.floor(v.x0 / 34) * 34 + (l % 2) * 17; x < v.x1; x += 34) redonda(c, V.fundo3, x, 182 + l * 15, 28, 9, 4.5);
          },
          partes: [
            // o caminho pontilhado do cartão até a boca da caixa
            ...pontosEmFila([146, 84], [214, 118], [196, 62], 6, pontoDeLuz),
            { x: 18, y: 50, w: 144, h: 106, gira: -8, cls: 'vin-vaivem', v: { '--ay': '6%', '--ax': '1.5%', '--t': '2.3s' }, desenha(c) { cartaoPostal(c, 4, 3, 134); } },
            { x: 196, y: 70, w: 96, h: 152, desenha(c) {   // a caixa de correio
              elipse(c, 'rgba(50, 12, 4, 0.35)', 48, 145, 44, 6);
              redonda(c, V.mar2, 40, 104, 16, 40, 3); redonda(c, V.mar2, 26, 138, 44, 8, 4);
              const corpo = () => { c.beginPath(); c.moveTo(8, 110); c.lineTo(8, 38); c.quadraticCurveTo(8, 4, 48, 4); c.quadraticCurveTo(88, 4, 88, 38); c.lineTo(88, 110); c.closePath(); };
              corpo(); c.fillStyle = V.mar; c.fill();
              dentro(c, corpo, () => { c.fillStyle = V.mar2; c.fillRect(74, 0, 20, 120); c.fillStyle = V.mar3; c.fillRect(8, 0, 6, 120); });
              redonda(c, V.mar3, 4, 40, 88, 8, 4); redonda(c, V.tinta, 20, 54, 50, 9, 4.5); redonda(c, V.mar3, 18, 50, 54, 5, 2.5);
              redonda(c, V.creme, 26, 74, 38, 26, 4); c.strokeStyle = V.creme3; c.lineWidth = 2.6; c.beginPath(); c.moveTo(28, 77); c.lineTo(45, 89); c.lineTo(62, 77); c.stroke();
              redonda(c, V.mar2, 4, 106, 88, 8, 4);
            } },
            { x: 276, y: 60, w: 16, h: 16, cls: 'vin-pisca', v: { '--t': '1.8s' }, desenha: c => brilho(c, 16, V.luz2) },
          ],
        };
      },
    },

    'mesmo-cartao': {
      o_que: 'dois cartões-postais iguais, de anos diferentes, e o que uma nota de 1 marco valia em cada um',
      campos: { rotulos: { tipo: 'textos', min: 2, max: 2, cada: ROTULO_TEXTO, obrigatorio: true }, depois: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever(p, depois) {
        const r = p.rotulos;
        return `dois cartões-postais iguais, um de ${r[0]} e outro de ${r[1]}, com um sinal de igual entre eles. Embaixo do primeiro, uma nota de 1 marco; embaixo do segundo, ${depois ? `a mesma nota encolhe até ficar bem pequena${p.depois ? `. Aparece o rótulo: “${p.depois}”` : ''}` : 'um lugar vazio, com um ponto de interrogação'}`;
      },
      montar(p) {
        const vaga = c => { c.setLineDash([7, 6]); c.lineCap = 'butt'; c.strokeStyle = V.luz2; c.lineWidth = 2.6; arredondar(c, 3, 3, 114, 56, 8); c.stroke(); c.setLineDash([]); };
        return {
          depoisMs: 1200,
          inteira: true,
          fundo(c, v) {
            poente(c, v, null, [[V.morro, [30, 150], [150, 132], [290, 150]]]);
            for (const x of [84, 236]) { disco(c, 'rgba(255, 216, 74, 0.26)', x, 82, 74); disco(c, V.luz, x, 82, 58); }
            ondulado(c, v, V.escuro, [[30, 206], [160, 192], [300, 206]]);
          },
          partes: [
            ...[[20, 0], [172, -1.1]].map(([x, d]) => ({ x, y: 34, w: 130, h: 92, cls: 'vin-vaivem', v: { '--ay': '2.6%', '--t': '2.2s', '--d': `${d}s` }, desenha(c) { cartaoPostal(c, 3, 3, 124); } })),
            { x: 142, y: 60, w: 36, h: 36, desenha(c) { disco(c, V.tinta, 18, 18, 17); redonda(c, V.branco, 9, 11.5, 18, 4.6, 2); redonda(c, V.branco, 9, 20, 18, 4.6, 2); } },
            { rotulo: p.rotulos[0], x: 84, y: 24 }, { rotulo: p.rotulos[1], x: 236, y: 24 },
            { x: 24, y: 142, w: 120, h: 62, desenha(c) { redonda(c, SOMBRA, 3, 7, 114, 54, 8); notaNova(c, 3, 3, 114, 54, 'ocre', '1 marco'); } },
            { x: 176, y: 142, w: 120, h: 62, desenha: vaga },
            { rotulo: '?', x: 236, y: 173, quando: 'antes', interrogacao: true },
            { x: 215, y: 162, w: 42, h: 22, quando: 'depois', cls: 'vin-encolhe', v: { '--k': '2.75', '--d': '150ms' }, desenha: c => notaNova(c, 1, 1, 40, 20, 'ocre', '1 marco') },
            { rotulo: p.depois, x: 160, y: 222, quando: 'depois', destaque: true, v: { '--d': '950ms' } },
          ],
        };
      },
    },

    'cofre-do-governo': {
      o_que: 'o cofre vazio de um governo, com os salários por pagar',
      campos: { rotulo: { tipo: 'texto', max: ROTULO_TEXTO }, depois: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever: (p, depois) => `um prédio de governo com colunas, ao fundo, e na frente um cofre aberto. Ao lado dele, uma pilha de envelopes${p.rotulo ? ` com o nome “${p.rotulo}”` : ''}. ${depois ? `Notas novas caem do alto e enchem o cofre${p.depois ? `. Aparece o rótulo: “${p.depois}”` : ''}` : 'O cofre está vazio: só uma teia de aranha e uma moeda'}`,
      montar(p) {
        const X = 150, Y = 62;
        return {
          depoisMs: 1400,
          inteira: true,
          fundo(c, v) {
            poente(c, v, [84, 92, 62], [[V.morro, [20, 160], [130, 146], [300, 164]]]);
            predioComColunas(c, 82, 158, 116, 112, '#f7b28f', '#dd6d44');
            linha(c, '#dd6d44', 2, [82, 46], [82, 26]); forma(c, V.creme, [[83, 26], [104, 30], [83, 36]]);
            ondulado(c, v, V.escuro, [[10, 172], [150, 160], [310, 174]]);
          },
          partes: [
            { x: X, y: Y, w: 162, h: 154, desenha(c) {   // o cofre, com a porta aberta para a direita
              elipse(c, SOMBRA, 76, 147, 74, 6);
              for (const x of [14, 90]) redonda(c, V.mar2, x, 134, 20, 13, 4);
              sombreada(c, V.mar, V.mar2, 2, 4, 120, 134, 14, 12); redonda(c, V.mar3, 10, 9, 104, 4, 2);
              redonda(c, V.mar2, 12, 18, 100, 108, 8); redonda(c, '#0f2539', 17, 23, 90, 98, 6);
              c.fillStyle = V.mar3; c.fillRect(17, 70, 90, 4); c.fillStyle = '#0a1a29'; c.fillRect(17, 74, 90, 4);
              forma(c, V.mar3, [[118, 14], [152, 2], [152, 142], [118, 130]]); forma(c, V.mar, [[124, 20], [147, 12], [147, 132], [124, 124]]);
              elipse(c, V.mar2, 136, 72, 8, 15); elipse(c, V.ouro2, 136, 72, 6, 12); elipse(c, V.mar, 136, 72, 3, 7); linha(c, V.ouro, 2.4, [136, 56], [136, 88]);
              for (const y of [32, 110]) redonda(c, V.cinza2, 149, y, 8, 7, 2);
            } },
            // vazio: a teia no canto e uma moeda sozinha
            { x: X + 18, y: Y + 24, w: 90, h: 100, quando: 'antes', desenha(c) {
              c.strokeStyle = 'rgba(217, 213, 226, 0.6)'; c.lineWidth = 1.2;
              for (const [x, y] of [[34, 0], [30, 17], [16, 31], [0, 34]]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(x, y); c.stroke(); }
              for (const r of [11, 20, 29]) { c.beginPath(); c.moveTo(r, 0); c.quadraticCurveTo(r * 0.72, r * 0.26, r * 0.87, r * 0.5); c.quadraticCurveTo(r * 0.5, r * 0.5, r * 0.46, r * 0.88); c.quadraticCurveTo(r * 0.24, r * 0.74, 0, r); c.stroke(); }
              moedaNova(c, 62, 87, 9);
            } },
            { x: X + 88, y: Y + 88, w: 12, h: 12, quando: 'antes', cls: 'vin-pisca', v: { '--t': '1.6s' }, desenha: c => brilho(c, 12, V.luz2) },
            // cheio: os maços nas duas prateleiras
            ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => ({ x: X + 20 + (i % 2) * 43, y: Y + 108 - Math.floor(i / 2) % 3 * 14 - (i > 5 ? 52 : 0), w: 42, h: 14, quando: 'depois', cls: 'vin-cai', v: { '--d': `${160 + i * 70}ms` }, desenha: c => macoNovo(c, 1, 0.5, 40, 13, i % 5 === 3 ? 'azul' : 'ocre') })),
            // as notas novas, que continuam caindo do alto
            ...[[168, 0, -14, 'ocre'], [214, 0.5, 9, 'azul'], [190, 1, 18, 'ocre'], [236, 1.4, -8, 'ocre']].map(([x, d, g, t]) => ({ x, y: 2, w: 46, h: 25, gira: g, quando: 'depois', cls: 'vin-pinga', v: { '--t': '1.9s', '--d': `${-d}s`, '--queda': '250%' }, desenha: c => notaNova(c, 1, 1, 44, 23, t) })),
            // os envelopes dos salários
            { x: 22, y: 150, w: 118, h: 72, desenha(c) {
              elipse(c, SOMBRA, 58, 65, 54, 6);
              const env = (x, y, g) => { c.save(); c.translate(x, y); c.rotate(g); redonda(c, V.creme2, -40, -19, 80, 42, 5); redonda(c, V.creme, -40, -22, 80, 42, 5); c.strokeStyle = V.creme3; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-37, -19); c.lineTo(0, 3); c.lineTo(37, -19); c.stroke(); disco(c, V.fundo, 0, 3, 5); c.restore(); };
              env(56, 44, 0.04); env(62, 34, -0.09); env(55, 25, 0.06);
            } },
            { rotulo: p.rotulo, x: 80, y: 222 },
            { rotulo: p.depois, x: 214, y: 40, quando: 'depois', destaque: true, v: { '--d': '1000ms' } },
          ],
        };
      },
    },

    'salario-que-derrete': {
      o_que: 'um envelope de pagamento cheio de notas, numa mesa, de manhã',
      campos: { rotulo: { tipo: 'texto', max: ROTULO_TEXTO }, depois: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever: (p, depois) => (depois
        ? `o relógio anda até o fim da tarde, a luz da janela muda, e as notas do envelope derretem e escorrem pela mesa${p.depois ? `. Aparece o rótulo: “${p.depois}”` : ''}`
        : `um envelope aberto numa mesa, cheio de notas${p.rotulo ? `, com o nome “${p.rotulo}”` : ''}. Atrás, uma janela com o sol da manhã e um relógio que marca oito horas`),
      montar(p) {
        const MESA = 170;
        const vidro = (alto, baixo, sol) => c => {   // canvas de 112 × 118: o que se vê pela janela
          const g = c.createLinearGradient(0, 0, 0, 118); g.addColorStop(0, alto); g.addColorStop(1, baixo); c.fillStyle = g; c.fillRect(0, 0, 112, 118);
          disco(c, 'rgba(255, 235, 154, 0.45)', sol[0], sol[1], 25); disco(c, V.luz, sol[0], sol[1], 17);
          casaDeBico(c, 6, 118, 30, 26, sol[2], sol[3], [[0.5, 0.5, sol[4]]]); casaDeBico(c, 40, 118, 26, 38, sol[2], sol[3], [[0.3, 0.3, sol[4]], [0.7, 0.3], [0.5, 0.66, sol[4]]]); casaDeBico(c, 74, 118, 32, 28, sol[2], sol[3], [[0.3, 0.45], [0.7, 0.45, sol[4]]]);
        };
        const relogio = (h, m) => c => {
          disco(c, V.barro3, 30, 31, 29); disco(c, V.barro, 30, 30, 28.5); disco(c, V.creme, 30, 30, 23);
          for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; disco(c, V.barro2, 30 + Math.sin(a) * 19, 30 - Math.cos(a) * 19, i % 3 ? 1.1 : 2); }
          const pont = (a, l, g) => linha(c, V.tinta, g, [30, 30], [30 + Math.sin(a) * l, 30 - Math.cos(a) * l]);
          pont((h + m / 60) * Math.PI / 6, 10, 3.6); pont(m * Math.PI / 30, 16, 2.6); disco(c, V.fundo, 30, 30, 2.8);
        };
        const caixilho = c => { c.strokeStyle = V.creme; c.lineWidth = 8; arredondar(c, 6, 6, 112, 118, 6); c.stroke(); c.fillStyle = V.creme; c.fillRect(59, 6, 6, 118); c.fillRect(6, 60, 112, 6); redonda(c, V.creme2, 0, 122, 124, 10, 3); };
        return {
          depoisMs: 1700,
          inteira: true,
          fundo(c, v) {
            chao(c, v, v.y0, V.morro);
            c.fillStyle = 'rgba(189, 71, 32, 0.28)'; for (let x = Math.floor(v.x0 / 36) * 36; x < v.x1; x += 36) c.fillRect(x, v.y0, 14, MESA - v.y0);
            c.save(); c.globalAlpha = 0.24; forma(c, V.luz2, [[24, 20], [140, 20], [300, MESA], [96, MESA]]); c.restore();
            balcaoDeTabuas(c, v, MESA);
          },
          partes: [
            { x: 22, y: 16, w: 112, h: 118, quando: 'antes', desenha: vidro('#bfe3fa', V.creme, [34, 58, '#c98f6a', '#a96b48', 0]) },
            { x: 22, y: 16, w: 112, h: 118, quando: 'depois', cls: 'vin-acende', v: { '--d': '100ms' }, desenha: vidro('#4a2a8f', '#f28a55', [82, 74, '#3a2166', '#2b1750', 1]) },
            { x: 16, y: 10, w: 124, h: 134, desenha: caixilho },
            { x: 232, y: 20, w: 60, h: 61, quando: 'antes', desenha: relogio(8, 0) },
            { x: 232, y: 20, w: 60, h: 61, quando: 'depois', cls: 'vin-surge', desenha: relogio(16, 0) },
            // as notas em leque, saindo do envelope
            { x: 108, y: 60, w: 150, h: 100, quando: 'antes', origem: '50% 100%', cls: 'vin-balanca', v: { '--a': '1.2deg', '--t': '1.8s' }, desenha(c) {
              for (const [g, x, t] of [[-0.42, 52, 'ocre'], [0.4, 98, 'ocre'], [-0.16, 66, 'azul'], [0.12, 84, 'ocre']]) { c.save(); c.translate(x, 98); c.rotate(g); c.rotate(-Math.PI / 2); notaNova(c, 8, -20, 82, 40, t, '1'); c.restore(); }
            } },
            { x: 88, y: 84, w: 190, h: 78, quando: 'depois', origem: '50% 100%', cls: 'vin-murcha', desenha(c) {   // o que sobrou delas: moles, dobradas para fora do envelope
              const mole = (t, m, x0, y0, cx, cy, x1, y1) => {
                const [a, b] = NOTAS[t]; c.lineCap = 'round';
                curva(c, a, 38, x0, y0, cx, cy, x1, y1); curva(c, b, 29, x0, y0, cx, cy, x1, y1);
                const [mx, my] = [x0 * 0.25 + cx * 0.5 + x1 * 0.25, y0 * 0.25 + cy * 0.5 + y1 * 0.25];
                c.save(); c.translate(mx, my); c.scale(1.25, 0.8); c.rotate(m); disco(c, a, 0, 0, 9); estrela(c, b, 0, 0, 6); c.restore();
                for (const [dx, l] of [[-9, 13], [3, 20], [11, 10]]) redonda(c, a, x1 + dx - 4, y1, 8, l + 14, 4);
                for (const [dx, l] of [[-9, 8], [3, 15]]) redonda(c, b, x1 + dx - 2.6, y1 - 2, 5.2, l + 10, 2.6);
              };
              mole('azul', 0.2, 96, 84, 92, 26, 104, 60); mole('ocre', -0.4, 74, 80, 58, 12, 26, 38); mole('ocre', 0.4, 118, 80, 136, 10, 164, 40);
            } },
            { x: 104, y: 112, w: 158, h: 82, desenha(c) {   // o envelope, na frente
              elipse(c, 'rgba(50, 16, 4, 0.3)', 80, 73, 74, 5);
              forma(c, V.creme3, [[14, 34], [80, 20], [146, 34], [146, 44], [14, 44]]);
              redonda(c, V.creme2, 12, 34, 136, 40, 5); redonda(c, V.creme, 12, 32, 136, 38, 5);
              c.strokeStyle = V.creme2; c.lineWidth = 2.6; c.beginPath(); c.moveTo(14, 68); c.lineTo(62, 48); c.moveTo(146, 68); c.lineTo(98, 48); c.stroke();
            } },
            // depois: o dinheiro escorre por cima do envelope e pinga da mesa
            { x: 104, y: 134, w: 158, h: 96, quando: 'depois', cls: 'vin-escorre', v: { '--d': '450ms' }, desenha(c) {
              const escorre = (cor, desce, pts) => { c.beginPath(); c.moveTo(16, 6); let x = 16; for (const [w, h] of pts) { c.lineTo(x, desce + h - w / 2); c.arc(x + w / 2, desce + h - w / 2, w / 2, Math.PI, 0, true); x += w; c.lineTo(x, desce + 8); c.arc(x + 3, desce + 8, 3, Math.PI, 0); x += 6; } c.lineTo(x, 6); c.closePath(); c.fillStyle = cor; c.fill(); };
              escorre(NOTAS.ocre[0], 6, [[13, 42], [15, 22], [13, 74], [14, 30], [12, 50], [15, 20]]);
              escorre(NOTAS.ocre[1], 0, [[13, 34], [15, 15], [13, 64], [14, 22], [12, 40], [15, 14]]);
              for (const [x, y] of [[23, 20], [62, 38], [101, 24]]) redonda(c, V.branco, x, y - 8, 2.6, 12, 1.3);
            } },
            ...[[162, 0], [208, 0.9]].map(([x, d]) => ({ x, y: 196, w: 10, h: 14, quando: 'depois', cls: 'vin-pinga', v: { '--t': '1.7s', '--d': `${d + 1.2}s`, '--queda': '180%' }, desenha: c => gota(c, NOTAS.ocre[1], 5, 8, 4) })),
            { rotulo: p.rotulo, x: 182, y: 196, quando: 'antes' },
            { rotulo: p.depois, x: 182, y: 222, quando: 'depois', destaque: true, v: { '--d': '1250ms' } },
          ],
        };
      },
    },

    'do-pano-ao-celular': {
      o_que: 'uma paisagem que vai de um porto antigo a uma cidade de hoje, ligada por uma faixa de pano que chega a um celular',
      campos: {},
      descrever: () => 'uma paisagem ao pôr do sol. À esquerda, um porto antigo, com morros, um veleiro, uma palmeira e um rolo de pano. O pano se desenrola, vira uma estrada por onde rolam moedas e chega, à direita, a um celular grande, na frente de uma cidade de prédios acesos',
      montar() {
        // a faixa de pano: a linha do meio é uma curva; a largura cresce para quem está perto
        const P0 = [54, 176], P1 = [120, 262], P2 = [172, 118], P3 = [258, 172];
        const em = t => { const u = 1 - t; return [0, 1].map(i => u * u * u * P0[i] + 3 * u * u * t * P1[i] + 3 * u * t * t * P2[i] + t * t * t * P3[i]); };
        const faixa = (c, de, ate, cor, dy) => {   // de e ate: fração da largura, de -1 (borda de cima) a 1 (borda de baixo)
          c.beginPath();
          for (let i = 0; i <= 40; i++) { const t = i / 40, [x, y] = em(t), l = 13 + 5 * Math.sin(t * Math.PI); if (i) c.lineTo(x, y + l * de + (dy || 0)); else c.moveTo(x, y + l * de + (dy || 0)); }
          for (let i = 40; i >= 0; i--) { const t = i / 40, [x, y] = em(t), l = 13 + 5 * Math.sin(t * Math.PI); c.lineTo(x, y + l * ate + (dy || 0)); }
          c.closePath(); c.fillStyle = cor; c.fill();
        };
        const predios = (c, v, base, cor, luzes, lista) => { for (const [x, w, h] of lista) { redonda(c, cor, x, base - h, w, h + 40, 3); if (luzes) for (let l = 0; l < Math.floor(h / 13) - 1; l++) for (let k = 0; k < Math.floor(w / 9); k++) if ((x * 7 + l * 5 + k * 3) % 4 < 2) redonda(c, luzes, x + 4 + k * 9, base - h + 8 + l * 13, 4, 6, 1); } };
        const longe = [[176, 20, 58], [200, 26, 84], [230, 18, 66], [252, 30, 104], [286, 22, 74], [312, 28, 96], [344, 24, 64], [372, 30, 88], [406, 22, 58], [432, 34, 100], [470, 28, 70]];
        const perto = [[190, 24, 34], [218, 18, 46], [276, 20, 38], [300, 30, 58], [334, 22, 44], [360, 26, 60], [390, 34, 40], [428, 24, 54], [456, 40, 36]];
        return {
          inteira: true,
          fundo(c, v) {
            poente(c, v, [164, 92, 62], []);
            for (const [x, y, l] of [[-90, 40, 96], [6, 22, 70], [92, 44, 54], [206, 26, 78], [320, 46, 110]]) { redonda(c, 'rgba(255, 235, 154, 0.42)', x, y, l, 9, 4.5); redonda(c, 'rgba(255, 235, 154, 0.42)', x + l * 0.22, y - 8, l * 0.48, 9, 4.5); }
            // à esquerda, os morros e o mar
            c.beginPath(); c.moveTo(v.x0, 134); c.lineTo(v.x0, 104); c.quadraticCurveTo(-60, 78, -20, 108); c.bezierCurveTo(-8, 104, 0, 44, 18, 44); c.bezierCurveTo(38, 44, 40, 106, 62, 112); c.quadraticCurveTo(84, 90, 108, 116); c.lineTo(130, 134); c.closePath(); c.fillStyle = '#e0582b'; c.fill();
            c.save(); c.beginPath(); c.moveTo(18, 44); c.bezierCurveTo(38, 44, 40, 106, 62, 112); c.lineTo(30, 134); c.bezierCurveTo(34, 100, 30, 60, 18, 44); c.closePath(); c.fillStyle = V.escuro; c.fill(); c.restore();
            predios(c, v, 150, '#d9552b', null, longe);
            chao(c, v, 128, V.mar); c.fillStyle = V.mar3; c.fillRect(v.x0, 128, v.x1 - v.x0, 2.6);
            for (const [x, y, l] of [[138, 134, 54], [146, 141, 36], [152, 148, 22]]) redonda(c, V.luz, x, y, l, 3, 1.5);
            for (const [x, y, l] of [[-40, 138, 24], [14, 144, 18], [96, 137, 20], [66, 150, 26]]) redonda(c, V.mar3, x, y, l, 2.6, 1.3);
            predios(c, v, 156, V.fundo2, V.luz, perto);
            // a terra da frente, da praia à cidade
            ondulado(c, v, V.fundo2, [[-20, 164], [70, 158], [150, 172], [230, 152], [330, 150]]);
            ondulado(c, v, V.escuro, [[0, 182], [90, 206], [200, 184], [320, 182]]);
            // a faixa de pano: sombra, avesso, pano e as duas listras
            faixa(c, -1, 1, 'rgba(74, 20, 6, 0.3)', 7); faixa(c, -1, 1, V.creme3, 3.4); faixa(c, -1, 1, V.creme); faixa(c, -0.78, -0.5, V.azul); faixa(c, 0.5, 0.78, V.azul);
            ondulado(c, v, V.fundo3, [[-10, 226], [60, 236], [160, 230], [270, 234], [340, 222]]);
            // o mato da frente, escuro: dá a profundidade
            const moita = (x, y, k) => { for (const [g, l] of [[-1.1, 34], [-0.65, 46], [-0.2, 54], [0.25, 50], [0.7, 42], [1.15, 30]]) { c.save(); c.translate(x, y); c.rotate(g); c.scale(k, k); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-9, -l * 0.6, 0, -l); c.quadraticCurveTo(9, -l * 0.6, 0, 0); c.closePath(); c.fillStyle = g < 0 ? '#7c2a10' : '#8a3113'; c.fill(); c.restore(); } };
            moita(-16, 250, 1.05); moita(150, 262, 0.7); moita(322, 252, 1.15); moita(78, 270, 0.8);
          },
          partes: [
            { x: 78, y: 70, w: 66, h: 62, k: 0.72, cls: 'vin-vaivem', v: { '--ay': '3%', '--t': '2.7s' }, desenha: veleiro },
            // a palmeira, à esquerda
            { x: -26, y: 60, w: 78, h: 112, origem: '46% 100%', cls: 'vin-balanca', v: { '--a': '1.6deg', '--t': '2.9s' }, desenha(c) {
              c.beginPath(); c.moveTo(30, 111); c.quadraticCurveTo(38, 70, 34, 32); c.lineTo(40, 32); c.quadraticCurveTo(46, 72, 42, 111); c.closePath(); c.fillStyle = V.barro3; c.fill();
              for (const y of [48, 62, 76, 90]) curva(c, V.barro2, 1.8, 35, y, 39, y + 3, 43, y - 1);
              const folha = (dx, dy, cor) => { c.beginPath(); c.moveTo(37, 32); c.quadraticCurveTo(37 + dx * 0.45, 32 + dy * 0.5 - 20, 37 + dx, 32 + dy); c.quadraticCurveTo(37 + dx * 0.45, 32 + dy * 0.5 - 2, 37, 32); c.closePath(); c.fillStyle = cor; c.fill(); };
              folha(-35, 16, V.verde); folha(36, 18, V.verde); folha(-24, 30, V.verde2); folha(26, 32, V.verde2); folha(-30, -8, V.verde2); folha(32, -6, V.verde2); folha(-14, -26, V.verde); folha(18, -25, V.verde);
              for (const [x, y] of [[33, 36], [41, 37], [37, 41]]) disco(c, V.barro2, x, y, 4);
            } },
            // o rolo de pano, de onde a estrada sai
            { x: 14, y: 138, w: 62, h: 66, desenha(c) {
              elipse(c, 'rgba(50, 12, 4, 0.35)', 32, 60, 29, 5);
              redonda(c, V.creme2, 14, 8, 44, 50, 22); redonda(c, V.creme, 14, 6, 42, 48, 21);
              c.fillStyle = V.azul; c.fillRect(30, 6, 4, 50); c.fillRect(44, 8, 4, 46);
              elipse(c, V.creme3, 20, 32, 15, 25); elipse(c, V.creme, 20, 32, 12, 21); c.strokeStyle = V.creme3; c.lineWidth = 2.6;
              c.beginPath(); c.ellipse(20, 32, 8, 14, 0, 0.5, 5.6); c.stroke(); c.beginPath(); c.ellipse(20, 32, 3.6, 7, 0, 0.8, 5.2); c.stroke();
            } },
            // as moedas, rolando pela faixa
            ...[[92, 188, 11], [140, 176, 12.5], [190, 152, 11]].map(([x, y, r], i) => ({ x: x - 15, y: y - 15, w: 30, h: 30, cls: 'vin-rola', v: { '--t': '2.8s', '--d': `${-i * 0.5}s` }, desenha: c => moedaNova(c, 15, 15, r) })),
            // o celular, onde o pano vira tela
            { x: 216, y: 30, w: 92, h: 172, gira: 7, cls: 'vin-vaivem', v: { '--ay': '1.4%', '--t': '2.5s' }, desenha(c) {
              redonda(c, 'rgba(50, 12, 4, 0.3)', 8, 10, 82, 158, 15);
              celularNovo(c, 4, 4, 82, 158, (d, x, y, w, h) => {
                d.fillStyle = V.lilas; d.fillRect(x, y, w, h);
                d.fillStyle = V.roxo; d.fillRect(x, y, w, 46); disco(d, V.ouro, x + 15, y + 28, 8); redonda(d, V.lilas2, x + 28, y + 21, 28, 5, 2.5); redonda(d, V.lilas2, x + 28, y + 30, 18, 4, 2);
                redonda(d, V.branco, x + 7, y + 38, w - 14, 32, 7); redonda(d, V.tinta, x + 14, y + 47, 30, 6, 3); redonda(d, V.cinza, x + 14, y + 58, 40, 4, 2);
                for (let i = 0; i < 3; i++) { const cx = x + 14 + i * 21.2; disco(d, [V.fundo, V.azul, V.verde2][i], cx, y + 86, 8); }
                // o pano entra pela tela e vira a faixa de baixo
                d.beginPath(); d.moveTo(x - 4, y + 112); d.quadraticCurveTo(x + w * 0.4, y + 96, x + w + 4, y + 110); d.lineTo(x + w + 4, y + h + 4); d.lineTo(x - 4, y + h + 4); d.closePath(); d.fillStyle = V.creme; d.fill();
                curva(d, V.azul, 4, x - 4, y + 118, x + w * 0.4, y + 102, x + w + 4, y + 116);
                redonda(d, V.tinta, x + 12, y + 122, w - 24, 14, 7); redonda(d, V.ouro, x + 22, y + 127, w - 44, 4, 2);
              });
            } },
            // o sinal do celular
            { x: 268, y: 4, w: 48, h: 34, gira: 12, cls: 'vin-brilho', v: { '--o0': '0.25', '--t': '1.1s' }, desenha(c) { c.strokeStyle = V.luz2; c.lineWidth = 3.4; for (const r of [10, 19, 28]) { c.beginPath(); c.arc(24, 34, r, Math.PI * 1.25, Math.PI * 1.75); c.stroke(); } } },
          ],
        };
      },
    },

    'falta-de-moeda': {
      o_que: 'um baú aberto com uma moeda só dentro',
      campos: { depois: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever: (p, depois) => `um baú de madeira grande e aberto, com ferragens e um cadeado dourado, na frente de morros e do sol. ${depois ? `Bilhetes de papel sobem e enchem o baú${p.depois ? `. Aparece o rótulo: “${p.depois}”` : ''}` : 'Lá dentro, uma moeda só'}`,
      montar(p) {
        const X = 60, Y = 34;
        const bilhetes = [[52, 74, -22], [150, 72, 20], [84, 58, -9], [120, 56, 9], [36, 92, -12], [168, 92, 14], [70, 88, 6], [136, 88, -7], [102, 76, 2], [102, 96, -3]];
        return {
          depoisMs: 1300,
          inteira: true,
          fundo(c, v) {
            poente(c, v, [226, 78, 50], []);
            // os morros da baía e uma faixa de mar
            c.beginPath(); c.moveTo(v.x0, 160); c.lineTo(v.x0, 122); c.quadraticCurveTo(-50, 98, -10, 122); c.bezierCurveTo(10, 118, 14, 54, 36, 54); c.bezierCurveTo(60, 54, 62, 116, 92, 124); c.quadraticCurveTo(130, 100, 176, 128); c.quadraticCurveTo(260, 114, v.x1, 134); c.lineTo(v.x1, 160); c.closePath(); c.fillStyle = V.morro; c.fill();
            c.beginPath(); c.moveTo(36, 54); c.bezierCurveTo(60, 54, 62, 116, 92, 124); c.lineTo(58, 160); c.bezierCurveTo(56, 116, 50, 70, 36, 54); c.closePath(); c.fillStyle = V.escuro; c.fill();
            chao(c, v, 142, V.mar); c.fillStyle = V.mar3; c.fillRect(v.x0, 142, v.x1 - v.x0, 2.6);
            for (const [x, y, l] of [[204, 149, 44], [212, 156, 28], [6, 150, 22], [-60, 156, 28], [296, 154, 20]]) redonda(c, x > 190 && x < 220 ? V.luz : V.mar3, x, y, l, 3, 1.5);
            chao(c, v, 164, V.escuro);
            c.fillStyle = V.fundo2; for (let y = 176, h = 12; y < v.y1; y += h, h += 5) c.fillRect(v.x0, y, v.x1 - v.x0, 2);
          },
          partes: [
            { x: X, y: Y, w: 204, h: 120, desenha(c) {   // a tampa aberta e o fundo escuro do baú
              const tampa = () => { c.beginPath(); c.moveTo(10, 100); c.lineTo(10, 62); c.quadraticCurveTo(10, 6, 102, 6); c.quadraticCurveTo(194, 6, 194, 62); c.lineTo(194, 100); c.closePath(); };
              tampa(); c.fillStyle = V.barro2; c.fill();
              const forro = () => { c.beginPath(); c.moveTo(22, 104); c.lineTo(22, 66); c.quadraticCurveTo(22, 18, 102, 18); c.quadraticCurveTo(182, 18, 182, 66); c.lineTo(182, 104); c.closePath(); };
              forro(); c.fillStyle = V.barro3; c.fill();
              dentro(c, forro, () => { c.fillStyle = '#48250f'; c.fillRect(0, 74, 204, 40); for (const x of [52, 98, 146]) c.fillRect(x, 10, 3, 80); });
              for (const x of [40, 152]) { c.save(); tampa(); c.clip(); c.fillStyle = V.areia2; c.fillRect(x, 0, 12, 18); c.restore(); disco(c, V.barro3, x + 6, 15, 1.8); }
            } },
            { x: X + 80, y: Y + 62, w: 44, h: 44, quando: 'antes', desenha: c => moedaNova(c, 22, 22, 20), cls: 'vin-vaivem', v: { '--ay': '4%', '--t': '1.6s' } },
            { x: X + 118, y: Y + 54, w: 16, h: 16, quando: 'antes', cls: 'vin-pisca', v: { '--t': '1.5s' }, desenha: c => brilho(c, 16, V.luz2) },
            { x: X + 66, y: Y + 78, w: 11, h: 11, quando: 'antes', cls: 'vin-pisca', v: { '--t': '1.5s', '--d': '-0.7s' }, desenha: c => brilho(c, 11, V.luz2) },
            ...bilhetes.map(([x, y, g], i) => ({ x: X + x - 33, y: Y + y - 18, w: 66, h: 36, gira: g, quando: 'depois', cls: 'vin-sobe', v: { '--d': `${80 + i * 80}ms` }, desenha: c => { redonda(c, 'rgba(60, 24, 10, 0.25)', 1, 3, 64, 33, 5); notaNova(c, 1, 1, 64, 33, 'ocre'); } })),
            { x: X - 6, y: Y + 96, w: 216, h: 102, desenha(c) {   // a frente do baú
              elipse(c, 'rgba(50, 12, 4, 0.35)', 108, 94, 104, 7);
              sombreada(c, V.barro, V.barro2, 8, 6, 200, 86, 9, 15); redonda(c, '#cf8450', 8, 4, 200, 11, 5);
              c.fillStyle = V.barro2; c.fillRect(10, 34, 196, 2.6); c.fillRect(10, 56, 196, 2.6);
              for (const [x, y, l] of [[60, 26, 26], [132, 46, 30], [66, 68, 22], [26, 47, 16], [172, 66, 18]]) redonda(c, V.barro2, x, y, l, 2.4, 1.2);
              for (const x of [40, 158]) { c.fillStyle = V.areia2; c.fillRect(x, 4, 16, 88); c.fillStyle = V.areia3; c.fillRect(x + 11, 4, 5, 88); for (const y of [13, 45, 80]) disco(c, V.barro3, x + 7, y, 2.6); }
              redonda(c, V.ouro2, 90, 12, 36, 42, 8); redonda(c, V.ouro, 90, 10, 36, 39, 8); disco(c, V.tinta, 108, 26, 5.6); forma(c, V.tinta, [[105.5, 27], [110.5, 27], [112.5, 40], [103.5, 40]]);
            } },
            { rotulo: p.depois, x: 162, y: 18, quando: 'depois', destaque: true, v: { '--d': '950ms' } },
          ],
        };
      },
    },

    'troca-pelo-real': {
      o_que: 'uma nota antiga que vira uma moeda de 1 real, e uma sacola de compras',
      campos: { rotulos: { tipo: 'textos', min: 2, max: 2, cada: ROTULO_TEXTO, obrigatorio: true }, valor: { tipo: 'texto', max: 5 }, depois: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever(p, depois) {
        const r = p.rotulos;
        return `uma nota antiga${p.valor ? ` com o número ${p.valor}` : ''} (${r[0]}) e uma seta que vai dela até uma moeda (${r[1]}). Embaixo da nota, uma sacola com pão, leite e frutas; embaixo da moeda, ${depois ? `aparece uma sacola igual, com as mesmas coisas${p.depois ? `. Aparece o rótulo: “${p.depois}”` : ''}` : 'só o contorno de uma sacola, com um ponto de interrogação'}`;
      },
      montar(p) {
        const sacola = c => {   // canvas de 96 × 100
          elipse(c, SOMBRA, 48, 94, 40, 5);
          c.save(); c.translate(30, 34); c.rotate(-0.24); redonda(c, V.areia3, -11, -31, 21, 60, 10); redonda(c, V.areia2, -11, -31, 17, 60, 8); for (let i = 0; i < 3; i++) curva(c, V.creme, 3, -8, -18 + i * 13, -2, -23 + i * 13, 4, -20 + i * 13); c.restore();
          redonda(c, V.branco, 43, 14, 22, 44, 3); forma(c, V.cinza, [[43, 16], [48, 5], [60, 5], [65, 16]]); c.fillStyle = V.azul; c.fillRect(43, 26, 22, 11); redonda(c, V.cinza2, 48, 2, 12, 5, 2);
          disco(c, V.fundo2, 74, 34, 11); disco(c, '#e5533a', 73, 33, 10.4); disco(c, 'rgba(255,255,255,.55)', 69.5, 29, 2.4); curva(c, V.verde, 2.6, 74, 24, 75, 19, 79, 18);
          c.beginPath(); c.moveTo(12, 42); for (let i = 0; i < 8; i++) c.lineTo(12 + (i + 0.5) * 9, 42 + (i % 2 ? 0 : 5)); c.lineTo(84, 42); c.lineTo(79, 94); c.lineTo(17, 94); c.closePath(); c.fillStyle = V.roxo; c.fill();
          forma(c, '#4a27a3', [[66, 45], [84, 42], [79, 94], [66, 94]]); disco(c, V.lilas2, 42, 70, 12); estrela(c, V.roxo, 42, 70, 7.6);
        };
        return {
          depoisMs: 1000,
          inteira: true,
          fundo(c, v) {
            poente(c, v, [160, 118, 92], [[V.morro, [40, 180], [170, 168], [310, 180]]]);
            balcaoDeTabuas(c, v, 194);
          },
          partes: [
            { x: 14, y: 20, w: 124, h: 66, gira: -4, cls: 'vin-vaivem', v: { '--ay': '3%', '--t': '2.1s' }, desenha(c) { redonda(c, SOMBRA, 4, 7, 116, 56, 9); notaNova(c, 4, 3, 116, 56, 'roxo', p.valor || ''); } },
            { x: 146, y: 36, w: 46, h: 34, cls: 'vin-vaivem', v: { '--ax': '7%', '--t': '0.9s' }, desenha: c => { redonda(c, V.creme, 3, 12.5, 26, 9, 4.5); forma(c, V.creme, [[24, 3], [43, 17], [24, 31]]); } },
            { x: 206, y: 18, w: 68, h: 68, cls: 'vin-vaivem', v: { '--ay': '3%', '--t': '2.1s', '--d': '-1s' }, desenha: c => moedaNova(c, 34, 34, 32, '1') },
            { rotulo: p.rotulos[0], x: 76, y: 96 }, { rotulo: p.rotulos[1], x: 240, y: 96 },
            { x: 28, y: 108, w: 96, h: 100, desenha: sacola },
            { x: 192, y: 108, w: 96, h: 100, quando: 'antes', desenha(c) { c.setLineDash([7, 6]); c.lineCap = 'butt'; c.strokeStyle = V.creme; c.lineWidth = 3; c.beginPath(); c.moveTo(12, 34); c.lineTo(84, 34); c.lineTo(79, 92); c.lineTo(17, 92); c.closePath(); c.stroke(); c.setLineDash([]); } },
            { rotulo: '?', x: 240, y: 171, quando: 'antes', interrogacao: true },
            { x: 192, y: 108, w: 96, h: 100, quando: 'depois', cls: 'vin-cai', v: { '--d': '150ms' }, desenha: sacola },
            { x: 141, y: 144, w: 38, h: 38, quando: 'depois', cls: 'vin-surge', v: { '--d': '500ms' }, desenha(c) { disco(c, V.tinta, 19, 19, 18); redonda(c, V.branco, 9.5, 12, 19, 5, 2); redonda(c, V.branco, 9.5, 21, 19, 5, 2); } },
            { rotulo: p.depois, x: 160, y: 223, quando: 'depois', destaque: true, v: { '--d': '700ms' } },
          ],
        };
      },
    },

    'pix-entre-celulares': {
      o_que: 'dois celulares, o de quem paga e o de quem recebe, cada um com o saldo da conta',
      campos: { rotulos: { tipo: 'textos', min: 2, max: 2, cada: ROTULO_TEXTO, obrigatorio: true }, antes: { tipo: 'textos', min: 2, max: 2, cada: 6, obrigatorio: true }, agora: { tipo: 'textos', min: 2, max: 2, cada: 6, obrigatorio: true }, valor: { tipo: 'texto', max: 5 }, depois: { tipo: 'texto', max: ROTULO_LONGO } },
      descrever(p, depois) {
        const r = p.rotulos;
        return `dois celulares, de frente, com uma cidade ao fundo: na tela de um (${r[0]}), o saldo ${p.antes[0]}; na do outro (${r[1]}), o saldo ${p.antes[1]}. ${depois ? `Nada passa de um para o outro: o primeiro saldo muda para ${p.agora[0]} e o segundo, para ${p.agora[1]}${p.depois ? `. Aparece o rótulo: “${p.depois}”` : ''}` : 'Entre eles, uma linha pontilhada e um ponto de interrogação'}`;
      },
      montar(p) {
        const CW = 96, CH = 168, cores = [[V.roxo, V.lilas2, V.ouro], [V.azul2, V.ceu, V.rosa]];
        const fone = i => c => {
          redonda(c, 'rgba(60, 14, 4, 0.28)', 7, 9, 86, 157, 15);
          celularNovo(c, 4, 3, 86, 156, (d, x, y, w, h) => {
            d.fillStyle = '#f7f4fc'; d.fillRect(x, y, w, h); d.fillStyle = cores[i][0]; d.fillRect(x, y, w, 40);
            disco(d, cores[i][2], x + 16, y + 26, 8.4); disco(d, V.tinta, x + 16, y + 24, 3); d.beginPath(); d.arc(x + 16, y + 33, 5.6, Math.PI, 0); d.fillStyle = V.tinta; d.fill();
            redonda(d, cores[i][1], x + 30, y + 20, 30, 5, 2.5); redonda(d, cores[i][1], x + 30, y + 29, 20, 4, 2);
            redonda(d, V.branco, x + 6, y + 48, w - 12, 52, 8); letra(d, 'saldo', x + w / 2, y + 59, 10, '#5a4f6e');
            for (let l = 0; l < 2; l++) { disco(d, V.lilas, x + 13, y + 111 + l * 14, 4.6); redonda(d, V.cinza, x + 22, y + 109 + l * 14, 28 - l * 6, 4.4, 2.2); }
          });
        };
        const numero = (t, cor) => c => letra(c, t, CW / 2 - 1, 14, Math.min(28, 92 / Math.max(3, t.length)), cor);
        const sinal = (t, cor, letraCor) => c => { redonda(c, cor, 2, 2, 54, 26, 13); letra(c, t, 29, 16, 16, letraCor); };
        const lados = [[14, -5], [210, 5]];
        const partes = [];
        lados.forEach(([x, g], i) => partes.push({ x, y: 26, w: CW, h: CH, gira: g, filhos: [
          { x: 0, y: 0, w: CW, h: CH, wcls: 'vin-vaivem', v: { '--ay': '1.2%', '--t': '2.3s', '--d': `${-i}s` }, filhos: [
            { x: 0, y: 0, w: CW, h: CH, desenha: fone(i) },
            { x: 0, y: 78, w: CW, h: 28, quando: 'antes', desenha: numero(p.antes[i], V.tinta) },
            { x: 0, y: 78, w: CW, h: 28, quando: 'depois', cls: 'vin-cai', v: { '--d': '250ms' }, desenha: numero(p.agora[i], i ? V.certo : '#b3261e') },
          ] },
        ] }));
        if (p.valor) partes.push(
          { x: 88, y: 118, w: 58, h: 30, quando: 'depois', cls: 'vin-surge', v: { '--d': '550ms' }, desenha: sinal(`− ${p.valor}`, '#b3261e', V.branco) },
          { x: 176, y: 118, w: 58, h: 30, quando: 'depois', cls: 'vin-surge', v: { '--d': '550ms' }, desenha: sinal(`+ ${p.valor}`, V.certo, V.branco) });
        partes.push(
          ...pontosEmFila([112, 72], [208, 72], [160, 30], 8, pontoDeLuz, { quando: 'antes' }),
          { rotulo: '?', x: 160, y: 88, quando: 'antes', interrogacao: true },
          { rotulo: p.rotulos[0], x: 58, y: 206 }, { rotulo: p.rotulos[1], x: 262, y: 206 },
          { rotulo: p.depois, x: 160, y: 16, quando: 'depois', destaque: true, v: { '--d': '800ms' } });
        return {
          depoisMs: 1100,
          inteira: true,
          fundo(c, v) {
            poente(c, v, [160, 104, 74], []);
            const bloco = (cor, base, luzes, passo, alt) => { for (let i = Math.floor(v.x0 / passo) - 1; i * passo < v.x1; i++) { const a = Math.abs(i * 37 + 11), w = passo - 5, h = alt + a % 46, x = i * passo; redonda(c, cor, x, base - h, w, h + 30, 3); if (luzes) for (let l = 0; l < h / 14 - 1; l++) for (let k = 0; k < Math.floor((w - 4) / 9); k++) if ((a + l * 3 + k * 5) % 5 < 2) redonda(c, luzes, x + 5 + k * 9, base - h + 8 + l * 14, 4, 6, 1); } };
            bloco('#e0582b', 170, null, 34, 48); bloco(V.fundo2, 186, V.luz, 44, 22);
            ondulado(c, v, V.fundo3, [[20, 186], [160, 178], [300, 186]]);
          },
          partes,
        };
      },
    },

    'caminho': {
      // A cena da tela "ordenar": as opções viram paradas desenhadas, que a pessoa toca na ordem. Cada parada fica no
      // lugar da opção dela (a ordem do arquivo, já embaralhada), em zigue-zague: nem a posição nem o texto
      // alternativo dizem a ordem certa. A carga só viaja, com nome e cor, quando a resposta certa está à vista.
      o_que: 'as paradas de um caminho, para tocar na ordem',
      so_em: ['ordenar'],
      toca: true,     // a pessoa toca na cena: nada pode cobri-la antes da resposta (foto "antes" é erro no validador)
      minimo: 200,
      campos: {
        paradas: { tipo: 'paradas', valem: Object.freeze(Object.keys(PARADAS)), obrigatorio: true },
        rotulos: { tipo: 'nomes', de: 'paradas', cada: NOME_DA_PARADA, padrao: 'opcoes' },
        carga: { tipo: 'texto', max: CARGA_TEXTO, aviso_sem: { campo: 'vira', texto: 'a gota que viaja no caminho certo sai amarela, a cor de derivado: se a carga é petróleo bruto do começo ao fim, o desenho fica com a cor errada' } },
        vira: { tipo: 'texto', max: VIRA_TEXTO, exige: ['carga', 'vira_em'] },
        vira_em: { tipo: 'parada', de: 'paradas', exige: ['vira'] },
        // caminho que não é de petróleo: quem viaja é a bolha clara de sempre, e a última parada não enche de líquido
        sem_gota: { tipo: 'logico' },
      },
      descrever(p, depois, ordem) {
        const nomes = p.nomes || p.paradas, n = p.paradas.length;
        if (!depois || !ordem || !['certo', 'mostrada'].includes(ordem.estado)) {
          // o desenho entre parênteses só quando diz mais que o nome ("Navio (navio-tanque)", mas "Refinaria" sozinha)
          const comDesenho = (nomeDela, d) => (nomeDela.trim().toLowerCase() === PARADAS[d].nome.toLowerCase() ? nomeDela : `${nomeDela} (${PARADAS[d].nome})`);
          return `${QUANTAS[n] || n} paradas num tabuleiro, fora de ordem, cada uma com o desenho e o nome: ${emLista(p.paradas.map((d, i) => comDesenho(nomes[i], d)))}`;
        }
        const s = ordem.seq, nome = k => nomes[s[k]], fim = s.length - 1;
        let carga = '';
        if (p.carga) {
          const v = p.vira ? s.indexOf(p.paradas.indexOf(p.vira_em)) : -1;
          const trecho = (o_que, de, ate) => (ate > de ? `${o_que}, de ${nome(de)} até ${nome(ate)}` : '');
          carga = `. Pelo caminho vai: ${[v < 0 ? trecho(p.carga, 0, fim) : trecho(p.carga, 0, v), v < 0 ? '' : trecho(p.vira, v, fim)].filter(Boolean).join('; ')}`;
          if (v >= 0) carga += `. Na parada ${nome(v)}, ${p.carga} vira ${p.vira}`;
        }
        return `o caminho na ordem certa: ${s.map((i, k) => `${k + 1}, ${nomes[i]}`).join('; ')}${carga}`;
      },
      // o que a pessoa já fez, para o texto alternativo de antes da resposta
      andamento(p, ordem) {
        const nomes = p.nomes || p.paradas, s = ordem ? ordem.seq : [];
        if (ordem && ordem.estado === 'errado') return `O caminho na ordem que você pôs (${s.map(i => nomes[i]).join(', ')}) não fecha.`;
        if (ordem && ordem.estado !== 'montando') return '';
        return s.length ? `Caminho até agora: ${s.map((i, k) => `${k + 1}, ${nomes[i]}`).join('; ')}.` : 'Nenhuma parada tem número ainda.';
      },
      montar(p) {
        const n = p.paradas.length, R = CAMINHO.R;
        const pos = CAMINHO.lugares[n] || CAMINHO.lugares[4].slice(0, n);
        const nomes = p.nomes || p.paradas;
        return {
          depoisMs: (n - 1) * CAMINHO.TRECHO + CAMINHO.FECHO,
          ordem: { pos, R, carga: p.carga || null, vira: p.vira || null, viraEm: p.vira ? p.paradas.indexOf(p.vira_em) : -1, semGota: p.sem_gota === true },
          fundo(c, v) {
            chao(c, v, v.y0, COR.cena);   // sem cenário: o tabuleiro é o laranja da cena
            // o pontilhado do tabuleiro, bem de leve, para o fundo não ficar liso
            c.fillStyle = 'rgba(255, 255, 255, 0.2)';
            for (let l = Math.floor(v.y0 / 20); l * 20 < v.y1; l++) {
              for (let x = Math.floor(v.x0 / 20) * 20 + (l % 2 ? 10 : 0); x < v.x1; x += 20) { c.beginPath(); c.arc(x, l * 20, 1.1, 0, Math.PI * 2); c.fill(); }
            }
            // a sombra de cada medalhão no tabuleiro
            for (const [x, y] of pos) elipse(c, 'rgba(35, 27, 51, 0.3)', x, y + 5.5, R, R * 0.97);
          },
          partes: p.paradas.map((desenho, i) => ({ parada: { i, desenho, nome: nomes[i], x: pos[i][0], y: pos[i][1], r: R } })),
        };
      },
    },
  };

  /* ------------------------------------------------------------ o que o validador e o leitor de tela usam */
  const tem = nome => typeof nome === 'string' && Object.prototype.hasOwnProperty.call(CENAS, nome);
  const catalogo = Object.freeze(Object.fromEntries(Object.entries(CENAS).map(([nome, cena]) => [nome, Object.freeze({
    o_que: cena.o_que, campos: Object.freeze(cena.campos), so_em: cena.so_em ? Object.freeze(cena.so_em.slice()) : null, minimo: cena.minimo || 0, toca: !!cena.toca,
  })])));
  // "ordem" ({ seq, estado }) só existe na cena de ordenar: o texto acompanha o que a pessoa já pôs em ordem
  function descrever(info, depois, ordem) {
    if (!info || !tem(info.nome)) return 'Desenho.';
    const def = CENAS[info.nome], p = info.p || {};
    const ponto = t => `${t}${/[.!?]$/.test(t) ? '' : '.'}`;
    const feito = !depois && def.andamento ? def.andamento(p, ordem || null) : '';
    if (!depois && info.descricao) return `Desenho: ${feito ? `${ponto(info.descricao)} ${feito}` : info.descricao}`;
    return `Desenho: ${ponto(def.descrever(p, !!depois, ordem || null))}${feito ? ` ${feito}` : ''}`;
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
        if (p.parada) { montarParada(p.parada, pai, pw, ph); continue; }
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

    // cena "inteira" (a que pinta uma paisagem): na tela de pergunta, o fundo vai até a borda do palco laranja, por trás
    // do personagem, e não para na moldura. Aqui, quanto sobra de palco em cada lado da moldura
    function bordas(r) {
      const q = cena.def.inteira && document.body.dataset.momento === 'pergunta' && palco.getBoundingClientRect();
      const n = v => Math.max(0, Math.round(v));
      const b = q ? { esq: n(r.left - q.left), dir: n(q.right - r.right), alto: n(r.top - q.top), pe: n(q.bottom - r.bottom) } : { esq: 0, dir: 0, alto: 0, pe: 0 };
      el.classList.toggle('vin-inteira', b.esq + b.dir + b.alto + b.pe > 0);
      return b;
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
      // Na cena de paradas, o nome fica inteiro acima (ou abaixo) do ponto dele, pode quebrar a linha e ganha a
      // segunda linha depois da resposta: ali vale a altura medida de cada nome, e o desenho encolhe o que for
      // preciso para o nome de cima caber no palco
      const meia = (letra * 1.3 + 7) / 2, cheia = s, linha = letra * 1.3 + 7;
      const larguras = escalaDeAgora => {
        const mx = (w - W * escalaDeAgora) / 2;
        for (const { p, no } of cena.rotulos) {
          if (!p.parada) continue;
          const ate = p.limD == null ? w - 3 : Math.min(w - 3, mx + p.limD * escalaDeAgora), de = p.limE == null ? 3 : Math.max(3, mx + p.limE * escalaDeAgora);
          no.style.maxWidth = `${Math.max(48, Math.min(NOME_LARGO, ate - de)).toFixed(0)}px`;
        }
      };
      const escala = () => {
        let teto = cheia;
        for (const { p, no } of cena.rotulos) {
          const alto = p.vertical === 'acima' ? Math.max(linha, no.offsetHeight) : p.vertical === 'abaixo' ? 0 : meia;
          if (!p.interrogacao && p.y < H / 2) teto = Math.min(teto, (h - FAIXA - alto - 3) / (H - p.y));
        }
        return Math.max(0.2, cena.ordem ? 0 : cheia * 0.88, teto);
      };
      // põe a escala "s" em uso: a caixa, a largura dos rótulos que quebram a linha e o lugar de cada um. Devolve
      // quantos rótulos ficaram encostados em outra coisa, sem lugar livre por perto
      const usar = () => {
        larguras(s);
        medida = { w, h, s, x: (w - W * s) / 2, y: Math.max(0, h - FAIXA - H * s), ...bordas(r) };
        el.style.setProperty('--vin-u', `${s.toFixed(4)}px`);   // 1 u em px, para o que o CSS mede em u (a carga do caminho)
        Object.assign(quadro.style, { left: `${medida.x.toFixed(2)}px`, top: `${medida.y.toFixed(2)}px`, width: `${(W * s).toFixed(2)}px`, height: `${(H * s).toFixed(2)}px` });
        // rótulo que pode quebrar a linha vai até a borda do palco
        for (const { p, no } of cena.rotulos) {
          if (p.ate === 'direita') no.style.maxWidth = `${Math.max(48, w - medida.x - p.x * s - 6).toFixed(0)}px`;
          if (p.ate === 'esquerda') no.style.maxWidth = `${Math.max(48, medida.x + p.x * s - 6).toFixed(0)}px`;
          if (p.ate === 'palco') no.style.maxWidth = `${Math.max(48, w - 6).toFixed(0)}px`;
        }
        return ajustarRotulos();
      };
      el.classList.remove('vin-apertada');
      larguras(cheia);
      s = escala();
      // Cena de paradas sem lugar para a segunda linha dos nomes (o que a carga é): em palco baixo, ou quando, com
      // ela, um nome ficaria em cima de outro. A linha some (o CSS a esconde) e a conta é refeita sem ela; o texto
      // alternativo e a descoberta continuam dizendo
      const baixo = !!cena.ordem && s < APERTO;
      const soltos = baixo ? 0 : usar();
      if (baixo || (cena.ordem && soltos && el.classList.contains('respondida'))) {
        el.classList.add('vin-apertada');
        s = escala();
        usar();
      }
      pintarFundo();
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
      if (!cena || !medida) return 0;
      const m = medida, FOLGA = 3, postos = [];
      let soltos = 0;
      // os botões do palco ("Fonte", o selo, "Ver a foto") já ocupam o lugar deles: o que ainda espera a resposta está
      // invisível, mas tem medida, e conta desde o começo para o rótulo não pular quando o botão aparece
      const base = el.getBoundingClientRect();
      for (const o of evitar()) {
        const r = o.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) postos.push({ x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height });
      }
      // na cena de paradas, os medalhões também: nome nenhum vai para cima de um deles (o quadrado é um pouco menor
      // que o círculo, para o nome encostado no próprio medalhão não contar)
      if (cena.ordem) {
        const lado = cena.ordem.R * m.s - 4;
        if (lado > 0) for (const [px, py] of cena.ordem.pos) postos.push({ x: m.x + px * m.s - lado, y: m.y + py * m.s - lado, w: lado * 2, h: lado * 2 });
      }
      const cobre = (a, b) => a.x < b.x + b.w + FOLGA && b.x < a.x + a.w + FOLGA && a.y < b.y + b.h + FOLGA && b.y < a.y + a.h + FOLGA;
      const cabe = a => a.x >= FOLGA && a.y >= FOLGA && a.x + a.w <= m.w - FOLGA && a.y + a.h <= m.h - FOLGA;
      for (const { p, no } of cena.rotulos) {
        no.style.marginLeft = '';
        no.style.marginTop = '';
        const w = no.offsetWidth, h = no.offsetHeight;
        if (!w || !h) continue;   // fora da tela neste estado (antes ou depois da resposta)
        const ax = m.x + p.x * m.s, ay = m.y + p.y * m.s;
        const x0 = p.ancora === 'e' ? ax : p.ancora === 'd' ? ax - w : ax - w / 2;
        const y0 = p.vertical === 'acima' ? ay - h : p.vertical === 'abaixo' ? ay : ay - h / 2;
        // o nome de uma parada não passa do medalhão vizinho ("limE" e "limD", em u): anda para o lado de fora
        const deX = p.limE == null ? FOLGA : Math.max(FOLGA, m.x + p.limE * m.s), ateX = (p.limD == null ? m.w - FOLGA : Math.min(m.w - FOLGA, m.x + p.limD * m.s)) - w;
        let a = { x: Math.max(deX, Math.min(x0, ateX)), y: Math.max(FOLGA, Math.min(y0, m.h - FOLGA - h)), w, h };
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
        if (!p.interrogacao && postos.some(q => cobre(a, q))) soltos++;
        postos.push(a);
        if (Math.abs(a.x - x0) > 0.5) no.style.marginLeft = `${(a.x - x0).toFixed(1)}px`;
        if (Math.abs(a.y - y0) > 0.5) no.style.marginTop = `${(a.y - y0).toFixed(1)}px`;
      }
      return soltos;
    }
    function pronto(c) {
      c.strokeStyle = COR.traco;
      c.lineWidth = 2.5;
      c.lineJoin = 'round';
      c.lineCap = 'round';
    }
    function pintarFundo() {
      const m = medida, e = densidade();
      const cw = Math.round((m.esq + m.w + m.dir) * e), ch = Math.round((m.alto + m.h + m.pe) * e);
      Object.assign(fundo.style, m.esq + m.dir + m.alto + m.pe > 0
        ? { left: `${-m.esq}px`, top: `${-m.alto}px`, width: `${m.esq + m.w + m.dir}px`, height: `${m.alto + m.h + m.pe}px` }
        : { left: '', top: '', width: '', height: '' });
      if (fundo.width !== cw) fundo.width = cw;
      if (fundo.height !== ch) fundo.height = ch;
      ctxFundo.setTransform(e * m.s, 0, 0, e * m.s, e * (m.x + m.esq), e * (m.y + m.alto));
      pronto(ctxFundo);
      const v = { x0: -(m.x + m.esq) / m.s - 1, y0: -(m.y + m.alto) / m.s - 1, x1: (m.w + m.dir - m.x) / m.s + 1, y1: (m.h + m.pe - m.y) / m.s + 1 };
      cena.def.fundo(ctxFundo, v);
    }
    function pintarUma(t) {
      if (!cena || !medida) return;
      const k = medida.s * densidade(), escala = t.p.k || 1;
      t.canvas.width = Math.max(1, Math.round(t.cw * k));   // mudar o tamanho já limpa o canvas
      t.canvas.height = Math.max(1, Math.round(t.ch * k));
      t.ctx.setTransform(t.canvas.width / t.cw * escala, 0, 0, t.canvas.height / t.ch * escala, 0, 0);
      pronto(t.ctx);
      t.p.desenha(t.ctx);
    }
    function pintarPartes() {
      if (!cena || !medida) return;
      pintado = chaveDaPintura();
      for (const t of cena.telas) pintarUma(t);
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

    /* ---------------------------------------------------------- a cena de ordenar (vinheta "caminho")
     * As paradas são medalhões que a pessoa toca (um alvo de pelo menos 44 px por cima de cada um, e o nome também).
     * Quem manda na ordem é o tocador (unidade.js): a camada avisa o toque e desenha a ordem que recebe de volta, para
     * a lista de peças e a cena andarem juntas. O alvo é só para o dedo e o mouse: teclado e leitor de tela usam a
     * lista, e a camada continua sendo uma imagem com texto alternativo, que acompanha o que a pessoa fez.
     *   paradas(aoTocar) -> null (a vinheta à vista não tem paradas) ou:
     *     ordem(seq)              enquanto a pessoa monta: anel e número em cada parada posta; o fio do trecho novo se
     *                             desenha, com uma bolha que corre por ele; tirar uma parada desfaz os fios dela
     *     resultado(estado, seq)  'certo': o caminho se refaz em verde, trecho a trecho, com a carga viajando, as
     *                             paradas pulam e a última enche; 'errado': o caminho fica laranja e tracejado, sem
     *                             dizer qual trecho falhou; 'mostrada': a ordem certa, em verde tracejado, com a carga
     *                             (logo depois de 'errado', espera um instante com o erro à vista)
     * Movimento: o fio se revela por uma janela que desliza (duas camadas com "transform" opostos) e a carga anda pela
     * curva com dois "transform" somados (ao longo da corda, linear, e para o lado, em parábola). Não há laço em
     * JavaScript. Com redução de movimento, os fios aparecem prontos e a carga não aparece. */
    const FIO_FOLGA = 9, CARGA = 18, FIO_NOVO = 380;
    const APERTO = 0.66;   // px por u: abaixo disso o medalhão tem menos de 50 px e os nomes ficam sem a segunda linha
    const NOME_LARGO = 160;   // px: o nome de uma parada não passa disso (quebra a linha)
    const NOME_ALTO = 70;     // u: até onde um nome pode crescer para cima ou para baixo da parada (para achar os vizinhos)
    const rotular = depois => { if (cena) el.setAttribute('aria-label', descrever(cena.info, depois, cena.ordem)); };
    const corDaOrdem = () => { const i = COR_DA_ORDEM[cena.ordem.estado] || 0; return [PARTES[i], PARTES_SOMBRA[i]]; };
    const tracejada = () => cena.ordem.estado === 'errado' || cena.ordem.estado === 'mostrada';
    // um canvas a mais na cena: pintado já e de novo a cada mudança de tamanho, como as partes. Sem "pw", o lugar dele vem do CSS
    function novaTela(pai, classe, x, y, w, h, pw, ph, desenha) {
      const canvas = novo('canvas', classe);
      if (pw) Object.assign(canvas.style, { left: pct(x, pw), top: pct(y, ph), width: pct(w, pw), height: pct(h, ph) });
      pai.append(canvas);
      const t = { p: { desenha }, canvas, ctx: canvas.getContext('2d'), cw: w, ch: h };
      cena.telas.push(t);
      return t;
    }
    function comecarOrdem() {
      const fios = novo('div', 'vin-fios'), toques = novo('div', 'vin-toques');
      quadro.append(fios, toques);   // os fios e a carga passam por baixo dos medalhões; os alvos do toque ficam por cima de tudo (CSS)
      cena.ordem = { ...cena.def.ordem, seq: [], estado: 'montando', nos: [], fios: new Map(), caixa: fios, toques, aoTocar: null, espera: 0 };
      el.dataset.ordem = 'montando';
    }
    function tocar(i) {
      const o = cena && cena.ordem;
      if (o && o.estado === 'montando' && typeof o.aoTocar === 'function') o.aoTocar(i);
    }
    function montarParada(d, pai, pw, ph) {
      const o = cena.ordem, ficha = PARADAS[d.desenho], R = d.r, lado = R * 2, AR = CAMINHO.ARTE_R;
      if (!o || !ficha) return;
      const no = novo('div', 'vin-parte vin-parada');
      Object.assign(no.style, { left: pct(d.x - R, pw), top: pct(d.y - R, ph), width: pct(lado, pw), height: pct(lado, ph) });
      const gesto = novo('div', 'vin-parada-gesto'), corpo = novo('div', 'vin-parada-corpo'), arte = novo('div', 'vin-parada-arte');
      corpo.style.setProperty('--d', `${(d.i * 0.45).toFixed(2)}s`);
      Object.assign(arte.style, { left: pct(R - AR, lado), top: pct(R - AR, lado), width: pct(AR * 2, lado), height: pct(AR * 2, lado) });
      corpo.append(arte);
      gesto.append(corpo);
      no.append(gesto);
      pai.append(no);
      // a arte: o desenho parado e as partes que se mexem, do quadrado de 80 u para o círculo do medalhão
      const f = AR * 2 / ARTE;
      const naArte = q => ({ ...q, x: q.x * f, y: q.y * f, w: q.w * f, h: q.h * f, k: f * (q.k || 1) });
      montar([{ x: 0, y: 0, w: ARTE, h: ARTE, desenha: ficha.fundo }, ...ficha.partes].map(naArte), arte, AR * 2, AR * 2);
      // o aro, por cima da borda do corte; o anel do momento e o número só aparecem com a parada posta
      const aro = (c, cor, grossura) => { c.lineWidth = grossura; c.strokeStyle = cor; disco(c, null, R, R, R - 3.75, true); };
      novaTela(corpo, 'vin-parada-aro', 0, 0, lado, lado, lado, lado, c => {
        aro(c, COR.traco, 7.5);
        aro(c, COR.creme, 4);
        c.strokeStyle = COR.cremeSombra; c.beginPath(); c.arc(R, R, R - 3.75, Math.PI * 0.12, Math.PI * 0.88); c.stroke();
      });
      const anel = novaTela(corpo, 'vin-parada-anel', 0, 0, lado, lado, lado, lado, c => {
        aro(c, COR.traco, 7.5);
        if (tracejada()) { c.setLineDash([9, 7]); c.lineCap = 'butt'; }   // a cor nunca vale sozinha: o que não fechou fica tracejado
        aro(c, corDaOrdem()[0], 5);
        c.setLineDash([]);
      });
      // o número fica no canto de fora do medalhão (o lado oposto ao meio da cena): é por dentro que os fios chegam
      const meio = o.pos.reduce((m, q) => [m[0] + q[0] / o.pos.length, m[1] + q[1] / o.pos.length], [0, 0]);
      const num = novaTela(corpo, 'vin-parada-num', d.x < meio[0] - 1 ? 0 : lado - 24, d.y > meio[1] + 1 ? lado - 24 : 0, 24, 24, lado, lado, c => {
        const k = o.seq.indexOf(d.i);
        if (k < 0) return;
        c.lineWidth = 2;
        disco(c, corDaOrdem()[0], 12, 12, 10.5, true);
        letra(c, String(k + 1), 12, 12.9, 14, COR.traco);
      });
      // o alvo do toque fica numa camada por cima dos nomes: onde um nome encostar num medalhão, quem recebe o toque é o medalhão
      const toque = novo('div', 'vin-parada-toque');
      Object.assign(toque.style, { left: pct(d.x, pw), top: pct(d.y, ph), width: pct(lado, pw), height: pct(lado, ph) });
      toque.addEventListener('click', () => tocar(d.i));
      toque.addEventListener('pointerenter', () => no.classList.add('vin-sobre'));
      toque.addEventListener('pointerleave', () => no.classList.remove('vin-sobre'));
      o.toques.append(toque);
      // o nome, em HTML: em cima da parada na fileira de cima, embaixo na de baixo (longe do caminho dos fios). Ele
      // quebra a linha e não passa do medalhão vizinho que estiver na altura dele: "limE" e "limD" são esses limites
      const acima = d.y < H / 2;
      const pr = { x: d.x, y: acima ? d.y - R - 4 : d.y + R + 4, vertical: acima ? 'acima' : 'abaixo', parada: true, limE: null, limD: null };
      o.pos.forEach(([qx, qy], j) => {
        if (j === d.i || Math.abs(qx - d.x) < 1) return;
        const naAltura = acima ? qy < d.y - 4 && qy > d.y - 2 * R - 4 - NOME_ALTO : qy > d.y + 4 && qy < d.y + 2 * R + 4 + NOME_ALTO;
        if (!naAltura) return;
        if (qx < d.x) pr.limE = Math.max(pr.limE == null ? -Infinity : pr.limE, qx + R + 4);
        else pr.limD = Math.min(pr.limD == null ? Infinity : pr.limD, qx - R - 4);
      });
      const ancora = novo('div', 'vin-parte vin-ancora vin-ancora-parada');
      Object.assign(ancora.style, { left: pct(pr.x, pw), top: pct(pr.y, ph) });
      const r = novo('span', `vin-rotulo vin-rotulo-parada vin-rotulo-${pr.vertical}`);
      r.append(novo('strong'));
      r.firstChild.textContent = d.nome;
      r.addEventListener('click', () => tocar(d.i));
      ancora.append(r);
      pai.append(ancora);
      cena.rotulos.push({ p: pr, no: r });
      o.nos[d.i] = { no, gesto, arte, anel, num, rotulo: r };
    }
    // um movimento curto da parada (o estalo do toque, o pulo da carga que chega): recomeça se já estava tocando
    function mexer(q, classe, atraso) {
      q.gesto.classList.remove('vin-pop', 'vin-salta');
      void q.gesto.offsetWidth;
      q.gesto.style.setProperty('--d', `${atraso || 0}ms`);
      q.gesto.classList.add(classe);
    }
    // o anel, o número e o nome de cada parada, pela ordem de agora; "antes" (a ordem anterior) diz quem mudou
    function atualizarParadas(antes) {
      const o = cena.ordem;
      o.nos.forEach((q, i) => {
        const posta = o.seq.includes(i);
        q.no.classList.toggle('posta', posta);
        q.rotulo.classList.toggle('vin-posta', posta);
        if (antes && posta !== antes.includes(i)) mexer(q, 'vin-pop');
        if (!posta) return;   // quem saiu some esmaecendo, com o número que tinha
        pintarUma(q.anel);
        pintarUma(q.num);
      });
    }
    // o trecho de "a" a "b": uma curva suave, da borda de um medalhão à do outro, que desvia para o lado em que passa
    // mais longe das outras paradas. Devolve o começo, o comprimento da corda, o ângulo dela e a flecha do ponto de
    // controle (para o lado, já no eixo da corda)
    function tracado(o, a, b) {
      const A = o.pos[a], B = o.pos[b], margem = o.R + 3;
      const dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy) || 1;
      const em = (C, t) => [(1 - t) * (1 - t) * A[0] + 2 * t * (1 - t) * C[0] + t * t * B[0], (1 - t) * (1 - t) * A[1] + 2 * t * (1 - t) * C[1] + t * t * B[1]];
      // "desvio": quanto o ponto de controle sai da corda, em fração do comprimento dela (o sinal diz o lado)
      const tentar = desvio => {
        const C = [(A[0] + B[0]) / 2 - dy * desvio, (A[1] + B[1]) / 2 + dx * desvio];
        let folga = Infinity;
        for (let t = 0.1; t < 0.95; t += 0.05) {
          const [x, y] = em(C, t);
          folga = Math.min(folga, x - 8, W - 8 - x, y - 8, H - 8 - y);
          o.pos.forEach((P, i) => { if (i !== a && i !== b) folga = Math.min(folga, Math.hypot(x - P[0], y - P[1]) - o.R - 6); });
        }
        return { C, folga };
      };
      // a primeira curva que passa com folga das outras paradas e da borda; se nenhuma passa, a que passa mais longe
      const curvas = [0.2, -0.2, 0.12, -0.12, 0.3, -0.3, 0].map(tentar);
      const C = (curvas.find(q => q.folga >= 5) || curvas.reduce((m, q) => (q.folga > m.folga ? q : m))).C;
      let dentro = 0, fora = 0.5;   // onde a curva sai do medalhão de "a" (do outro lado é igual: a curva é simétrica)
      for (let i = 0; i < 18; i++) {
        const t = (dentro + fora) / 2, [x, y] = em(C, t);
        if (Math.hypot(x - A[0], y - A[1]) < margem) dentro = t; else fora = t;
      }
      const P0 = em(C, fora), P1 = em(C, 1 - fora), dt = 1 - 2 * fora;
      const vx = 2 * ((1 - fora) * (C[0] - A[0]) + fora * (B[0] - C[0])), vy = 2 * ((1 - fora) * (C[1] - A[1]) + fora * (B[1] - C[1]));
      const Q = [P0[0] + vx * dt / 2, P0[1] + vy * dt / 2];
      const L = Math.max(1, Math.hypot(P1[0] - P0[0], P1[1] - P0[1])), ang = Math.atan2(P1[1] - P0[1], P1[0] - P0[0]);
      const flecha = (Q[0] - (P0[0] + P1[0]) / 2) * -Math.sin(ang) + (Q[1] - (P0[1] + P1[1]) / 2) * Math.cos(ang);
      return { P0, L, ang, flecha: len < margem * 2 ? 0 : flecha };
    }
    // a carga que viaja: uma bolha clara enquanto a pessoa monta (não diz o que é); com a resposta certa, uma gota
    // escura (a matéria-prima, como o petróleo do barril) ou amarela (o derivado), num canvas de CARGA u
    function desenharCarga(c, tipo) {
      const m = CARGA / 2;
      if (tipo === 'bolha') { disco(c, COR.traco, m, m, 6.4); disco(c, COR.creme, m, m, 4.4); return; }   // contorno escuro: a bolha clara se vê no laranja
      const bruta = tipo === 'bruta';
      c.lineWidth = 1.8;
      c.strokeStyle = bruta ? COR.creme : COR.traco;
      gota(c, bruta ? COR.oleo : PARTES[2], m, m + 1.5, 5.2);
      c.stroke();
      disco(c, bruta ? COR.oleoBrilho : '#ffe08a', m - 1.6, m + 2, 1.5);
    }
    // "modo": 'novo' (o fio se desenha já), 'corrida' (o trecho "k" espera a vez dele, e leva a carga) ou 'parado'
    function criarFio(chave, a, b, k, modo) {
      const o = cena.ordem, g = tracado(o, a, b), folga = FIO_FOLGA;
      const meia = Math.abs(g.flecha) / 2 + folga, w = g.L + folga * 2, h = meia * 2;
      const corrida = modo === 'corrida';
      const no = novo('div', `vin-fio${modo === 'parado' ? '' : ' vin-fio-entra'}`);
      Object.assign(no.style, {
        left: pct(g.P0[0] - folga, W), top: pct(g.P0[1] - meia, H), width: pct(w, W), height: pct(h, H),
        transformOrigin: `${pct(folga, w)} 50%`, transform: `rotate(${g.ang.toFixed(5)}rad)`,
      });
      no.style.setProperty('--t', `${corrida ? CAMINHO.TRECHO : FIO_NOVO}ms`);
      no.style.setProperty('--d', `${corrida ? k * CAMINHO.TRECHO : 0}ms`);
      const janela = novo('div', 'vin-fio-a'), fundoDoFio = novo('div', 'vin-fio-b');
      janela.append(fundoDoFio);
      no.append(janela);
      // o fio guarda a cor do momento em que foi feito; o contorno é sempre o traço escuro, para o fio se ver no
      // laranja da cena qualquer que seja a cor (o salmão do "errado" quase some nele sem o contorno)
      const cor = corDaOrdem()[0], sombra = COR.traco, risca = tracejada();
      const telas = [novaTela(fundoDoFio, '', 0, 0, w, h, w, h, c => {
        const x0 = folga, x1 = folga + g.L, y0 = meia;
        const tl = Math.hypot(g.L / 2, g.flecha) || 1, ux = g.L / 2 / tl, uy = -g.flecha / tl;   // a direção em que a curva chega
        const risco = (corDoRisco, grossura) => {
          c.strokeStyle = corDoRisco; c.lineWidth = grossura;
          c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(folga + g.L / 2, meia + g.flecha, x1 - ux * 7, y0 - uy * 7); c.stroke();
        };
        if (risca) { c.setLineDash([8, 7]); c.lineCap = 'butt'; }
        risco(sombra, 7.5);
        risco(cor, 4.2);
        c.setLineDash([]);
        c.lineWidth = 1.6; c.strokeStyle = sombra;   // a seta, na ponta: o caminho tem sentido
        forma(c, cor, [[x1 + ux * 1.5, y0 + uy * 1.5], [x1 - ux * 9 - uy * 6.5, y0 - uy * 9 + ux * 6.5], [x1 - ux * 9 + uy * 6.5, y0 - uy * 9 - ux * 6.5]], true);
      })];
      if (modo !== 'parado' && !reduzir()) {
        const tipo = !corrida || o.semGota ? 'bolha' : o.viraEm >= 0 && k < o.seq.indexOf(o.viraEm) ? 'bruta' : 'produto';
        const anda = novo('div', 'vin-fio-x'), desvia = novo('div', 'vin-fio-y');
        Object.assign(anda.style, { left: pct(folga, w), width: pct(g.L, w), height: pct(Math.abs(g.flecha) / 2, h) });
        desvia.style.setProperty('--b', g.flecha < 0 ? '-100%' : '100%');
        anda.append(desvia);
        no.append(anda);
        const t = novaTela(desvia, 'vin-fio-gota', 0, 0, CARGA, CARGA, 0, 0, c => desenharCarga(c, tipo));
        t.canvas.style.transform = `rotate(${(-g.ang).toFixed(5)}rad)`;   // a gota viaja de pé, qualquer que seja o rumo do trecho
        telas.push(t);
      }
      o.caixa.append(no);
      o.fios.set(chave, { no, telas });
      telas.forEach(pintarUma);
    }
    function tirarFio(chave) {
      const o = cena.ordem, fio = o.fios.get(chave);
      if (!fio) return;
      fio.no.remove();
      cena.telas = cena.telas.filter(t => !fio.telas.includes(t));
      o.fios.delete(chave);
    }
    // os fios da ordem de agora. Em 'novo', fica o que já estava e só o trecho novo se desenha; nos outros modos, todos
    // são refeitos, na cor do momento
    function refazerFios(modo) {
      const o = cena.ordem, querem = new Map();
      for (let k = 0; k + 1 < o.seq.length; k++) querem.set(`${o.seq[k]}>${o.seq[k + 1]}`, k);
      for (const chave of [...o.fios.keys()]) if (modo !== 'novo' || !querem.has(chave)) tirarFio(chave);
      for (const [chave, k] of querem) if (!o.fios.has(chave)) criarFio(chave, o.seq[k], o.seq[k + 1], k, modo);
    }
    // o que a carga é, escrito embaixo do nome: na primeira parada, a carga; na parada em que ela muda, "vira ..."
    // (só aparece com a resposta certa à vista: o CSS esconde até lá)
    function legendar() {
      const o = cena.ordem;
      for (const q of o.nos) { const s = q && q.rotulo.querySelector('.vin-sub'); if (s) s.remove(); }
      if (!o.carga) return;
      const por = (i, texto) => { const s = novo('span', 'vin-sub'); s.textContent = texto; if (o.nos[i]) o.nos[i].rotulo.append(s); };
      const muda = o.vira && o.viraEm >= 0;
      por(o.seq[0], muda && o.viraEm === o.seq[0] ? `${o.carga} vira ${o.vira}` : o.carga);
      if (muda && o.viraEm !== o.seq[0]) por(o.viraEm, `vira ${o.vira}`);
    }
    // o fecho: a carga chega e a última parada enche; no acerto, as paradas pulam uma a uma e a última solta faíscas
    function fechar(festa) {
      const o = cena.ordem, ultima = o.nos[o.seq[o.seq.length - 1]];
      if (!ultima) return;
      const espera = reduzir() ? 0 : (o.seq.length - 1) * CAMINHO.TRECHO, lado = CAMINHO.ARTE_R * 2, de = cena.telas.length;
      // (com "sem_gota", nada enche: o caminho não é de líquido)
      if (!o.semGota) montar([{ x: 0, y: 0, w: lado, h: lado, wcls: 'vin-enche', v: { '--nivel': '62%', '--t': '900ms', '--d': `${espera}ms` }, desenha(c) {
        c.globalAlpha = 0.9;
        c.fillStyle = PARTES[2];
        c.beginPath(); c.moveTo(0, lado);
        for (let x = 0; x <= lado; x += 2) c.lineTo(x, 3 + Math.sin(x / lado * Math.PI * 4) * 1.6);
        c.lineTo(lado, lado); c.closePath(); c.fill();
        c.globalAlpha = 1;
        c.strokeStyle = '#ffe08a'; c.lineWidth = 1.6;
        c.beginPath();
        for (let x = 0; x <= lado; x += 2) c.lineTo(x, 3 + Math.sin(x / lado * Math.PI * 4) * 1.6);
        c.stroke();
      } }], ultima.arte, lado, lado);
      if (festa && !reduzir()) {
        o.seq.forEach((i, k) => mexer(o.nos[i], 'vin-salta', k * CAMINHO.TRECHO));
        for (let j = 0; j < 8; j++) {
          const a = j / 8 * Math.PI * 2 + 0.3;
          const t = novaTela(ultima.no, 'vin-fagulha', 0, 0, 10, 10, 0, 0, c => forma(c, j % 2 ? PARTES[1] : COR.fogoClaro, [[5, 0], [6.4, 3.6], [10, 5], [6.4, 6.4], [5, 10], [3.6, 6.4], [0, 5], [3.6, 3.6]]));
          t.canvas.style.setProperty('--fx', (Math.cos(a) * 58).toFixed(1));
          t.canvas.style.setProperty('--fy', (Math.sin(a) * 58).toFixed(1));
          t.canvas.style.setProperty('--d', `${espera + 60 + (j % 3) * 70}ms`);
        }
      }
      cena.telas.slice(de).forEach(pintarUma);
    }
    function porOrdem(seq) {
      const o = cena && cena.ordem;
      if (!o || o.estado !== 'montando') return;
      const antes = o.seq;
      o.seq = seq.filter(i => o.nos[i]);
      atualizarParadas(antes);
      refazerFios('novo');
      rotular(false);
    }
    function aplicar(estado, seq) {
      const o = cena.ordem;
      o.estado = estado;
      o.seq = seq.filter(i => o.nos[i]);
      el.dataset.ordem = estado;
      atualizarParadas(null);
      if (estado === 'errado') refazerFios('parado');
      else { refazerFios('corrida'); legendar(); fechar(estado === 'certo'); }
      rotular(el.classList.contains('respondida'));
      medir();   // a segunda linha dos nomes muda a altura deles
    }
    // Segundo erro: o tocador avisa o erro e, em seguida, pede a ordem certa. O caminho que a pessoa montou fica à vista
    // um instante, laranja e tracejado, e só então a cena refaz o certo. Com redução de movimento, sem espera.
    function resultado(estado, seq) {
      const o = cena && cena.ordem;
      if (!o || !Object.prototype.hasOwnProperty.call(COR_DA_ORDEM, estado)) return;
      clearTimeout(o.espera);
      o.espera = 0;
      if (estado === 'mostrada' && o.estado === 'errado' && !reduzir()) {
        const c = cena, certa = seq.slice();
        o.espera = setTimeout(() => { if (cena === c) { o.espera = 0; aplicar(estado, certa); } }, CAMINHO.ERRO);
        return;
      }
      aplicar(estado, seq);
    }
    function paradas(aoTocar) {
      if (!cena || !cena.ordem) return null;
      cena.ordem.aoTocar = aoTocar;
      return { ordem: porOrdem, resultado };
    }

    function limpar() {
      clearTimeout(adiado); clearTimeout(fim);
      if (cena && cena.ordem) clearTimeout(cena.ordem.espera);
      adiado = 0; fim = 0;
      quadro.replaceChildren();
      cena = null;
      pintado = '';
    }
    function mostrar(info) {
      limpar();
      if (!info || !tem(info.nome)) { esconder(); return false; }
      cena = { info, def: CENAS[info.nome].montar(info.p || {}), telas: [], pecas: [], rotulos: [], ordem: null };
      el.className = 'vinheta';
      el.dataset.nome = info.nome;
      delete el.dataset.ordem;
      if (cena.def.ordem) comecarOrdem();
      rotular(false);
      montar(cena.def.partes, quadro, W, H);
      el.hidden = false;
      medir();
      // os botões desta tela entram no palco logo depois da vinheta: os rótulos são conferidos de novo com eles lá
      const c = cena;
      if (raiz.requestAnimationFrame) raiz.requestAnimationFrame(() => { if (cena === c) ajustarRotulos(); });
      return true;
    }
    // a resposta certa está à vista: entra o que esperava por ela. A Promise resolve quando o movimento termina
    function responder() {
      if (!cena) return Promise.resolve();
      el.classList.add('respondida');
      rotular(true);
      if (cena.ordem) medir();   // a segunda linha dos nomes das paradas aparece agora: a altura deles muda
      else ajustarRotulos();
      // (na cena de paradas, depois de um erro, o caminho errado ainda fica à vista um instante antes do certo)
      const ms = reduzir() ? 0 : (cena.def.depoisMs || 0) + (cena.ordem && cena.ordem.estado === 'errado' ? CAMINHO.ERRO : 0);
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
      delete el.dataset.ordem;
    }

    return { el, mostrar, responder, esconder, paradas, visivel: () => !!cena };
  }

  raiz.LabVinhetas = Object.freeze({ criar, descrever, catalogo, nomes: Object.freeze(Object.keys(CENAS)) });
})(typeof window !== 'undefined' ? window : globalThis);
