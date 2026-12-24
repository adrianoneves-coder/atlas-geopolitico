/*
 * Laboratório · Tocador de unidades: as peças do palco desenhadas por código (navio e caminhão).
 *
 * Peça do catálogo (arte/palco.json) com "desenho" em vez de "arquivo" sai daqui, em canvas. Formas chapadas, com
 * contorno, nas cores do cenário do porto. Nada de SVG: o Samsung Internet com tema escuro troca as cores dele.
 *
 * Cada desenho tem medidas próprias ("u"), olha para a direita e é feito de partes, uma por canvas, para o CSS mover
 * uma sem redesenhar (unidade.css: o casco balança, a roda gira). O canvas só é pintado de novo quando muda de tamanho.
 *
 * API: window.LabPecas
 *   desenhos                 os nomes que valem no campo "desenho"
 *   criar(nome)           -> null (nome que não existe, ou sem canvas) ou { nos, proporcao, pe, pintar(largura, dpr), raio }
 *     nos                    elementos para pôr dentro da peça, na ordem
 *     proporcao, pe          largura / altura; e a base do objeto (linha d'água, chão), em % da altura
 *     pintar(largura, dpr)   pinta para essa largura, em px do CSS
 *     raio, rodas            raio da roda em partes da largura da peça, e os canvas das rodas (só no caminhão)
 */
(function (raiz) {
  'use strict';

  // tiradas de arte/porto.webp (casco, guarda-corpo, faixa do cais, tanques) e do contorno dos personagens
  const COR = {
    traco: '#0a1f3d', marinho: '#0b3260', marinhoSombra: '#07244a', vermelho: '#d2452f', vermelhoSombra: '#a93328',
    amarelo: '#fcb502', amareloSombra: '#d18f0a', creme: '#f6ecd2', cremeSombra: '#cec5ab', aco: '#2f5f8f',
    vidro: '#8fdcf5', pneu: '#14213a', espuma: '#d8f6f7', agua: '#06567c',
  };

  function forma(c, cor, pontos, traco) {
    c.beginPath();
    pontos.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fillStyle = cor;
    c.fill();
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
  function redonda(c, cor, x, y, w, h, r, traco) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
    c.fillStyle = cor;
    c.fill();
    if (traco) c.stroke();
  }
  function disco(c, cor, x, y, r, traco) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = cor;
    c.fill();
    if (traco) c.stroke();
  }

  /* ------------------------------------------------------------ navio-tanque: 400 x 152 u, linha d'água em 140 */
  const NAVIO = { w: 400, h: 152, base: 140 };
  function casco(cores) {
    return c => {
      c.lineWidth = 4;
      // chaminé e mastro, atrás da casa de comando
      caixa(c, cores.casco, 26, 34, 22, 40, true);
      caixa(c, COR.creme, 28, 44, 18, 9);
      linha(c, COR.traco, 4, [72, 36], [72, 10]);
      linha(c, COR.traco, 4, [60, 11], [84, 11]);
      // casa de comando, na popa: três andares e a ponte, mais larga
      caixa(c, COR.creme, 32, 58, 66, 46, true);
      caixa(c, COR.cremeSombra, 34, 60, 14, 42);
      caixa(c, COR.creme, 50, 34, 58, 24, true);
      caixa(c, COR.marinho, 64, 40, 42, 9);
      for (const x of [58, 72, 86]) { caixa(c, COR.marinho, x, 68, 7, 7); caixa(c, COR.marinho, x, 84, 7, 7); }
      // convés: tampas dos tanques, tubos e o guindaste do meio
      for (const x of [128, 174, 250, 296]) redonda(c, COR.creme, x, 84, 30, 26, 9, true);
      linha(c, COR.traco, 9, [108, 92], [336, 92]);
      linha(c, COR.amarelo, 4.5, [108, 92], [336, 92]);
      caixa(c, COR.aco, 220, 54, 11, 48, true);
      linha(c, COR.traco, 10, [222, 56], [262, 42]);
      linha(c, COR.amarelo, 5, [223, 56], [260, 43]);
      // mastro da proa
      linha(c, COR.traco, 4, [362, 94], [362, 58]);
      disco(c, COR.creme, 362, 58, 4, true);
      // casco: desce além da linha d'água, para o balanço não abrir fresta (quem corta é a camada em volta)
      const contorno = [[10, 98], [330, 98], [346, 86], [394, 84], [374, 152], [24, 152], [14, 128]];
      forma(c, cores.casco, contorno);
      forma(c, cores.sombra, [[10, 98], [58, 98], [44, 122], [60, 152], [24, 152], [14, 128]]);
      forma(c, cores.sombra, [[394, 84], [374, 152], [340, 152], [362, 118], [370, 86]]);
      forma(c, cores.fundo, [[14, 127], [382, 127], [374, 152], [24, 152]]);
      linha(c, cores.filete, 4.5, [14, 108], [362, 108]);
      c.beginPath();
      contorno.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.stroke();
    };
  }
  // o que fica parado na água: a sombra do casco e a espuma
  function espuma(c) {
    forma(c, COR.agua, [[16, 139], [386, 139], [366, 145], [300, 144], [250, 148], [150, 145], [90, 148], [34, 144]]);
    for (const [x, y, w] of [[8, 140, 62], [92, 141, 34], [150, 139.5, 70], [246, 141, 38], [312, 139.5, 84]]) {
      linha(c, COR.espuma, 4, [x, y], [x + w, y]);
    }
    for (const [x, y, w] of [[44, 148, 26], [196, 148, 34], [330, 148, 30]]) linha(c, COR.espuma, 2.5, [x, y], [x + w, y]);
  }

  /* ------------------------------------------------------------ caminhão-tanque: 300 x 128 u, chão em 126 */
  const CAMINHAO = { w: 300, h: 128, base: 126, r: 19, eixos: [44, 88, 252] };
  function lataria(c) {
    c.lineWidth = 4;
    // chassi e para-choque
    caixa(c, COR.marinho, 14, 88, 268, 14, true);
    caixa(c, COR.aco, 280, 90, 14, 15, true);
    // tanque
    redonda(c, COR.creme, 6, 24, 204, 66, 26, true);
    c.save();
    redonda(c, COR.creme, 8, 26, 200, 62, 24);
    c.clip();
    caixa(c, COR.cremeSombra, 6, 72, 204, 20);
    caixa(c, COR.aco, 6, 48, 204, 11);
    c.restore();
    for (const x of [72, 142]) linha(c, COR.traco, 3, [x, 26], [x, 88]);
    caixa(c, COR.amarelo, 90, 13, 34, 11, true);
    // cabine
    forma(c, COR.amarelo, [[220, 30], [266, 30], [284, 62], [292, 66], [292, 94], [220, 94]], true);
    forma(c, COR.amareloSombra, [[222, 80], [290, 80], [290, 92], [222, 92]]);
    forma(c, COR.vidro, [[238, 40], [261, 40], [273, 62], [238, 62]], true);
    linha(c, COR.traco, 3, [232, 34], [232, 92]);
    caixa(c, COR.creme, 283, 72, 8, 8);
    // para-lamas: o vão escuro em volta das rodas
    for (const x of CAMINHAO.eixos) {
      c.beginPath();
      c.arc(x, CAMINHAO.base - CAMINHAO.r, CAMINHAO.r + 5, Math.PI, 0);
      c.closePath();
      c.fillStyle = COR.traco;
      c.fill();
    }
  }
  // a roda tem os furos em volta do cubo e um raio claro só, para se ver que gira
  function roda(c) {
    const r = CAMINHAO.r;
    disco(c, COR.pneu, r, r, r);
    disco(c, COR.cremeSombra, r, r, r * 0.62);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      disco(c, i ? COR.aco : COR.amarelo, r + Math.cos(a) * r * 0.4, r + Math.sin(a) * r * 0.4, r * 0.15);
    }
    disco(c, COR.traco, r, r, r * 0.15);
  }

  /* ------------------------------------------------------------ partes: { classe, x, y, w, h, desenha, dentro } em u */
  const navio = cores => ({
    ...NAVIO,
    partes: [
      { classe: 'palco-casco', x: 0, y: 0, w: NAVIO.w, h: NAVIO.h, desenha: casco(cores), corte: NAVIO.base },
      { classe: 'palco-espuma', x: 0, y: 0, w: NAVIO.w, h: NAVIO.h, desenha: espuma },
    ],
  });
  const FICHAS = {
    // casco vermelho e casco azul: a diferença é também de claro e escuro, para quem não distingue as cores
    'navio-tanque-a': navio({ casco: COR.vermelho, sombra: COR.vermelhoSombra, fundo: COR.marinhoSombra, filete: COR.creme }),
    'navio-tanque-b': navio({ casco: COR.marinho, sombra: COR.marinhoSombra, fundo: COR.vermelhoSombra, filete: COR.amarelo }),
    'caminhao-tanque': {
      ...CAMINHAO,
      partes: [
        { classe: 'palco-lataria', x: 0, y: 0, w: CAMINHAO.w, h: CAMINHAO.h, desenha: lataria },
        ...CAMINHAO.eixos.map(x => ({
          classe: 'palco-roda', x: x - CAMINHAO.r, y: CAMINHAO.base - CAMINHAO.r * 2, w: CAMINHAO.r * 2, h: CAMINHAO.r * 2, desenha: roda,
        })),
      ],
    },
  };

  function criar(nome) {
    const f = Object.prototype.hasOwnProperty.call(FICHAS, nome) ? FICHAS[nome] : null;
    if (!f) return null;
    const pct = (v, todo) => `${(v / todo * 100).toFixed(3)}%`;
    const partes = f.partes.map(p => {
      const canvas = document.createElement('canvas');
      canvas.className = p.classe;
      Object.assign(canvas.style, { left: pct(p.x, f.w), top: pct(p.y, f.h), width: pct(p.w, f.w), height: pct(p.h, f.h) });
      let no = canvas;
      if (p.corte) {   // a camada em volta corta o que passa da linha d'água
        no = document.createElement('div');
        no.className = 'palco-corte';
        no.style.height = pct(p.corte, f.h);
        canvas.style.height = pct(p.h, p.corte);
        no.append(canvas);
      }
      return { ...p, canvas, no, ctx: canvas.getContext('2d') };
    });
    if (partes.some(p => !p.ctx)) return null;
    let pintada = '';
    function pintar(largura, dpr) {
      const k = largura / f.w * dpr, chave = k.toFixed(3);
      if (!(k > 0) || chave === pintada) return;
      pintada = chave;
      for (const p of partes) {
        p.canvas.width = Math.max(1, Math.round(p.w * k));   // mudar o tamanho já limpa o canvas
        p.canvas.height = Math.max(1, Math.round(p.h * k));
        p.ctx.setTransform(p.canvas.width / p.w, 0, 0, p.canvas.height / p.h, 0, 0);
        p.ctx.strokeStyle = COR.traco;
        p.ctx.lineJoin = 'round';
        p.ctx.lineCap = 'round';
        p.desenha(p.ctx);
      }
    }
    return {
      nos: partes.map(p => p.no), proporcao: f.w / f.h, pe: f.base / f.h * 100, pintar,
      raio: f.r ? f.r / f.w : 0, rodas: partes.filter(p => p.classe === 'palco-roda').map(p => p.canvas),
    };
  }

  raiz.LabPecas = Object.freeze({ criar, desenhos: Object.freeze(Object.keys(FICHAS)) });
})(typeof window !== 'undefined' ? window : globalThis);
