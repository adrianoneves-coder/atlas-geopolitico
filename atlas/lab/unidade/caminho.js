/*
 * Laboratório · Tocador de unidades: a cena de caminho da tela "ordenar" (vinheta "caminho", formato em LEIAME.md).
 *
 * As opções da pergunta viram paradas desenhadas numa paisagem: poço, refinaria, navio, posto... Cada parada fica numa
 * plataforma que afunda ao toque. Tocar nela vale o mesmo que tocar na peça da lista (quem guarda a ordem é
 * unidade.js): a parada acende, começa a funcionar e ganha o número, e um cano se desenha da anterior até ela.
 *
 * É uma vinheta como as outras (vinhetas.js cuida do fundo, das partes, da medida e da densidade), com uma diferença:
 * ela é viva. montar() devolve "vivo", uma função que a camada chama quando a cena está na página e que devolve o
 * controle dela (abaixo). Este arquivo não conhece a resposta: só mostra a ordem que recebe.
 *
 * Lugar das paradas: o da opção na lista (duas colunas), nunca o da resposta. Os trechos passam todos pelo vão do meio.
 *
 * Desenho: tudo em <canvas>, com as formas e as cores de vinhetas.js; em HTML, só os nomes, os números e a legenda (letra
 * clara sobre fundo escuro). O que se repete (a bomba, a chama, a água) é CSS (unidade.css, classes "cam-..."). O cano, a
 * gota e os confetes, que mudam de forma, saem de dois canvas redesenhados por um laço que só roda enquanto há o que
 * mexer, e para com a cena coberta, fora da tela ou com a aba escondida. Com redução de movimento não há laço: cada
 * estado aparece pronto.
 *
 * O que corre no cano: antes da resposta, traços amarelos iguais para qualquer ordem. Com a ordem certa à vista, a carga:
 * escura (petróleo bruto) até a refinaria e amarela (derivado) depois dela.
 *
 * API: window.LabCaminho (ou globalThis.LabCaminho no Node, para o validador)
 *   paradas            os nomes que valem em "paradas"
 *   cena(ferramentas)  a ficha da vinheta "caminho", para o catálogo de vinhetas.js
 *   O controle da cena (camadaVinheta.controle(), em unidade.js):
 *     aoTocar(f)       f(i) quando a pessoa toca na parada da opção i
 *     ordem(seq)       a ordem de agora (índices das opções): acende, numera e liga
 *     verificar(certo) certo: a carga percorre o caminho inteiro; errado: a gota seca antes de chegar
 *     mostrar(seq)     depois do erro: desfaz o caminho e refaz com a ordem dada
 */
(function (raiz) {
  'use strict';

  const CW = 104, CH = 92, CX = 52, CHAO = 72;   // a caixa de cada parada, em "u", com o centro da plataforma em (52, 72)
  const RX = 47, RY = 13;                        // a plataforma
  const LUGARES = [[60, 87], [260, 87], [60, 188], [260, 188]];   // na ordem das opções, como na lista de duas colunas
  const CORAL = '#ff9978', VERDE = '#56dcb1', AGUA = '#2f9fd0';
  const MAX_NOME = 18;   // caracteres: no celular, cabe em uma ou duas linhas
  // o nome, em "u" abaixo do centro da plataforma: onde fica quando há espaço, o mais alto que sobe, e até onde vai
  // o pé dele (o alto do desenho da fileira de baixo). Palco baixo: ele sobe na própria plataforma, não cobre o vizinho
  const NOME = { y: 16, alto: 4, pe: 34 };

  /* ------------------------------------------------------------ as paradas
   * o_que: para o texto alternativo; chao: a cor da plataforma; agua: a parada pede mar em volta; cru e refina: dizem
   * onde a carga é petróleo bruto; partes(T, lado) -> partes de vinhetas.js, na caixa de 104 × 92 u. "lado" é -1 na
   * coluna da esquerda e 1 na da direita. Classes: "cam-ligada" só aparece com a parada acesa; "cam-nivel" enche quando
   * a carga chega. */
  const vapor = (T, x, y, r, d, cor) => ({ ...T.fumaca(x, y, r, d, 3.4, cor), wcls: 'cam-ligada' });
  // vidro que enche: o corte fica parado e o líquido sobe por dentro
  const vidro = (x, y, w, h) => ({
    x, y, w, h, corte: true, filhos: [{ x: 0, y: 0, w, h, cls: 'cam-nivel', desenha(c) { c.fillStyle = '#fcb502'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe27a'; c.fillRect(0, 0, w, 2); } }],
  });
  const PARADAS = {
    poco: {
      o_que: 'um poço de petróleo, com a bomba cavalo de pau', chao: '#e0b061', cru: true,
      partes: T => [
        ...T.cavalo(7, 12, 0.46, -1.3),
        { x: 78, y: 48, w: 22, h: 28, desenha(c) { c.lineWidth = 1.8; T.barril(c, 2, 2, 18, 24, T.COR.aco, '#234a73', T.COR.acoClaro); } },
      ],
    },
    refinaria: {
      o_que: 'uma refinaria, com torres e tocha', chao: '#9fb0c6', refina: true,
      partes: T => {
        const { COR, caixa, linha, disco, redonda } = T;
        return [
          { x: 0, y: 0, w: CW, h: CH, desenha(c) {
            c.lineWidth = 2;
            // tocha
            linha(c, COR.traco, 4.6, [13, 72], [13, 24]); linha(c, COR.acoClaro, 2, [13, 72], [13, 24]);
            for (let y = 68; y > 32; y -= 11) linha(c, COR.traco, 1.3, [9, y], [17, y - 6]);
            caixa(c, COR.traco, 9.5, 20, 7, 5);
            // torre alta, de topo redondo
            const torre = (x, w, y, cor, sombra) => {
              const r = w / 2, corpo = () => { c.beginPath(); c.moveTo(x, 73); c.lineTo(x, y + r); c.arc(x + r, y + r, r, Math.PI, 0); c.lineTo(x + w, 73); c.closePath(); };
              corpo(); c.fillStyle = cor; c.fill();
              c.save(); corpo(); c.clip(); c.fillStyle = sombra; c.fillRect(x + w * 0.62, y, w, 80); c.fillStyle = 'rgba(255, 255, 255, 0.45)'; c.fillRect(x + w * 0.14, y, w * 0.14, 80); c.restore();
              corpo(); c.stroke();
            };
            torre(35, 18, 13, COR.creme, COR.cremeSombra);
            for (const y of [27, 42]) caixa(c, COR.vermelho, 33, y, 22, 4.5, true);
            torre(58, 13, 25, COR.acoClaro, COR.aco);
            for (const y of [40, 54]) caixa(c, COR.marinho, 56.5, y, 16, 3.4, true);
            // esfera, sobre pernas
            for (const x of [78, 86, 94]) linha(c, COR.traco, 2.6, [x, 74], [x, 60]);
            disco(c, COR.creme, 86, 53, 13);
            c.save(); c.beginPath(); c.arc(86, 53, 13, 0, Math.PI * 2); c.clip(); c.fillStyle = COR.cremeSombra; c.fillRect(92, 38, 10, 30); c.fillStyle = COR.vermelho; c.fillRect(70, 51, 32, 4); c.restore();
            disco(c, null, 86, 53, 13, true);
            // forno e canos
            caixa(c, COR.marinho, 19, 52, 17, 22, true);
            redonda(c, '#0b1a33', 22, 58, 11, 11, 2.5, true);
            linha(c, COR.traco, 6.4, [33, 68], [80, 68]); linha(c, COR.amarelo, 3.4, [33, 68], [80, 68]);
            linha(c, COR.traco, 5.4, [53, 30], [62, 30], [62, 34]); linha(c, COR.amarelo, 2.6, [53, 30], [62, 30], [62, 34]);
          } },
          { x: 22, y: 57, w: 11, h: 12, wcls: 'cam-ligada', cls: 'vin-chama', desenha: c => T.chama(c, 5.5, 12, 9, 12) },
          { x: 4, y: 1, w: 18, h: 21, wcls: 'cam-ligada', cls: 'vin-chama', v: { '--t': '0.8s' }, desenha: c => T.chama(c, 9, 20, 13, 19) },
        ];
      },
    },
    navio: {
      o_que: 'um navio-tanque no mar', chao: AGUA, agua: true,
      partes: T => [
        vapor(T, 13, 30, 4, 0), vapor(T, 13, 30, 4, -1.7),
        { peca: 'navio-tanque-a', x: -3, y: 30, w: 114, movimento: 'boia' },
      ],
    },
    posto: {
      o_que: 'um posto de combustível, com a bomba e um carro', chao: '#8088ad',
      partes: T => {
        const { COR, caixa, linha, disco, redonda, forma } = T;
        return [
          { x: 0, y: 0, w: CW, h: CH, desenha(c) {
            c.lineWidth = 2;
            for (const x of [10, 88]) caixa(c, COR.aco, x, 24, 6, 48, true);
          } },
          { x: 10, y: 25, w: 84, h: 48, wcls: 'cam-ligada', desenha: c => forma(c, 'rgba(255, 236, 150, 0.5)', [[12, 0], [72, 0], [84, 46], [0, 46]]) },
          { x: 0, y: 0, w: CW, h: CH, desenha(c) {
            c.lineWidth = 2;
            // cobertura, com a placa da gota
            caixa(c, COR.vermelho, 2, 13, 100, 13, true);
            caixa(c, COR.creme, 3, 19, 98, 3.4);
            disco(c, COR.creme, 52, 12, 10.5, true);
            T.gota(c, COR.vermelho, 52, 14, 4.6);
            // bomba
            redonda(c, COR.creme, 19, 38, 25, 35, 3, true);
            caixa(c, COR.cremeSombra, 38, 40, 5, 32);
            redonda(c, COR.vermelho, 17, 33, 29, 9, 3, true);
            redonda(c, '#0b1a33', 22, 46, 15, 20, 2.5, true);
            // mangueira até o carro
            T.curva(c, COR.traco, 2.8, 44, 48, 53, 44, 52, 54, 51, 63, 57, 59);
            // carro
            forma(c, '#4f97e6', [[62, 57], [68, 45], [86, 45], [93, 57]], true);
            forma(c, COR.vidro, [[66.5, 56], [70.5, 48], [76, 48], [76, 56]]); forma(c, COR.vidro, [[79, 48], [84.5, 48], [89, 56], [79, 56]]);
            redonda(c, '#4f97e6', 54, 56, 47, 13, 4, true);
            caixa(c, '#2f6fb8', 56, 64, 43, 4);
            caixa(c, COR.fogoClaro, 97, 59, 3, 4);
            for (const x of [65, 89]) { disco(c, COR.pneu, x, 69, 6); disco(c, COR.cremeSombra, x, 69, 2.6); }
          } },
          vidro(23, 47, 13, 18),
        ];
      },
    },
    caminhao: {
      o_que: 'um caminhão-tanque na estrada', chao: '#6d749b',
      partes: T => [{ peca: 'caminhao-tanque', x: -4, y: 25, w: 112, movimento: 'roda' }],
    },
    tanque: {
      o_que: 'os tanques de um depósito', chao: '#9fb0c6',
      partes: T => {
        const { COR, caixa, linha, elipse, redonda } = T;
        return [
          { x: 0, y: 0, w: CW, h: CH, desenha(c) {
            c.lineWidth = 2;
            const cilindro = (x, y, w, h, faixa) => {
              caixa(c, COR.creme, x, y, w, h);
              caixa(c, COR.cremeSombra, x + w * 0.72, y, w * 0.28, h);
              c.fillStyle = 'rgba(255, 255, 255, 0.6)'; c.fillRect(x + w * 0.08, y, w * 0.08, h);
              caixa(c, faixa, x, y + 6, w, 5);
              c.strokeRect(x, y, w, h);
              elipse(c, '#fffaf0', x + w / 2, y, w / 2, w * 0.1, true);
            };
            cilindro(62, 34, 36, 39, COR.aco);
            cilindro(10, 16, 48, 57, COR.vermelho);
            linha(c, COR.traco, 4, [62, 70], [96, 38]); linha(c, COR.amarelo, 1.8, [62, 70], [96, 38]);
            redonda(c, '#0b1a33', 27, 32, 14, 34, 3, true);
            linha(c, COR.traco, 6, [4, 70], [100, 70]); linha(c, COR.amarelo, 3.2, [4, 70], [100, 70]);
          } },
          vidro(28, 33, 12, 32),
        ];
      },
    },
    porto: {
      o_que: 'um porto, com cais e guindaste', chao: AGUA, agua: true,
      partes(T, lado) {
        const { COR, caixa, linha, forma, disco } = T;
        const esp = (x, w) => (lado < 0 ? CW - x - w : x);   // o braço do guindaste aponta para o mar
        return [
          { x: 0, y: -4, w: CW, h: CH, desenha(c) {
            if (lado < 0) { c.translate(CW, 0); c.scale(-1, 1); }
            c.translate(0, 4);
            c.lineWidth = 2;
            // cais
            caixa(c, COR.cais, 4, 60, 58, 16, true);
            caixa(c, COR.amarelo, 5, 61, 56, 4.5);
            for (let x = 5; x < 58; x += 10) forma(c, COR.marinho, [[x, 65.5], [x + 4.5, 61], [x + 9, 61], [x + 4.5, 65.5]]);
            // guindaste
            for (const x of [15, 41]) { linha(c, COR.traco, 7, [x, 60], [x, 24]); linha(c, COR.vermelho, 4, [x, 60], [x, 24]); }
            linha(c, COR.traco, 3.4, [15, 58], [41, 40]); linha(c, COR.traco, 3.4, [15, 40], [41, 40]);
            linha(c, COR.traco, 2, [28, 3], [6, 21]); linha(c, COR.traco, 2, [28, 3], [92, 21]);
            linha(c, COR.traco, 5.4, [28, 22], [28, 3]); linha(c, COR.vermelho, 2.6, [28, 22], [28, 4]);
            caixa(c, COR.vermelho, 3, 20, 94, 7, true);
            caixa(c, COR.creme, 33, 27, 13, 10, true); caixa(c, COR.marinho, 39, 29, 6, 5);
            // contêineres e o cabeço
            caixa(c, COR.aco, 20, 51, 17, 9, true);
            disco(c, COR.traco, 55, 58, 3);
            linha(c, COR.espuma, 1.8, [66, 75], [78, 75]); linha(c, COR.espuma, 1.8, [84, 72], [94, 72]);
          } },
          { x: esp(70, 24), y: 26, w: 24, h: 34, cls: 'vin-vaivem', v: { '--ay': '9%', '--t': '1.8s' }, desenha(c) {
            c.lineWidth = 1.8;
            linha(c, COR.traco, 1.6, [8, 0], [8, 16]); linha(c, COR.traco, 1.6, [16, 0], [16, 16]);
            caixa(c, COR.amarelo, 2, 16, 20, 11, true);
            for (const x of [7, 12, 17]) linha(c, COR.amareloSombra, 1.4, [x, 18], [x, 25]);
          } },
        ];
      },
    },
  };
  const existe = n => typeof n === 'string' && Object.prototype.hasOwnProperty.call(PARADAS, n);

  // A carga de cada trecho, na ordem dada: "cru" (petróleo bruto) ou "pronto" (derivado). A refinaria muda a carga; sem
  // ela, a carga é bruta se o caminho tem um poço.
  function cargaDosTrechos(nomes) {
    const refina = nomes.findIndex(n => PARADAS[n].refina), temPoco = nomes.some(n => PARADAS[n].cru);
    return nomes.slice(1).map((_, i) => ((refina >= 0 ? i < refina : temPoco) ? 'cru' : 'pronto'));
  }

  /* ------------------------------------------------------------ as regras que só esta vinheta tem (validador) */
  function conferir(v, t) {
    const erros = [], avisos = [];
    const nomes = Array.isArray(v.paradas) ? v.paradas : [], opcoes = Array.isArray(t.opcoes) ? t.opcoes : [];
    const estranhas = nomes.filter(n => !existe(n));
    if (estranhas.length) erros.push(`"paradas": não há desenho para ${estranhas.map(n => JSON.stringify(n)).join(', ')} (valem: ${Object.keys(PARADAS).join(', ')})`);
    if (nomes.length !== opcoes.length) erros.push(`"paradas" tem ${nomes.length} e "opcoes" tem ${opcoes.length}: é uma parada por opção, na mesma ordem`);
    for (const o of opcoes) if (typeof o === 'string' && o.trim().length > MAX_NOME) erros.push(`a opção "${o.trim()}" tem ${o.trim().length} caracteres (máximo ${MAX_NOME}: ela é o nome da parada no desenho)`);
    if (erros.length) return { erros, avisos };
    if (new Set(nomes).size < nomes.length) avisos.push('"paradas" repete um desenho: só o nome vai dizer qual é qual');
    const certa = Array.isArray(t.certa) ? t.certa : [];
    if (certa.length !== nomes.length || !certa.every(i => existe(nomes[i]))) return { erros, avisos };   // a tela já é acusada
    if (certa.every((c, i) => c === i)) avisos.push('a ordem certa é a ordem das opções: as paradas ficam na ordem da resposta');
    if (v.cargas != null && Array.isArray(v.cargas)) {
      const n = new Set(cargaDosTrechos(certa.map(i => nomes[i]))).size;
      if (v.cargas.length !== n) erros.push(`"cargas" tem ${v.cargas.length} e o caminho certo tem ${n} (${n > 1 ? 'antes e depois da refinaria' : 'a carga não muda no caminho'})`);
    }
    return { erros, avisos };
  }

  /* ------------------------------------------------------------ a ficha da vinheta */
  const juntar = l => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}`);
  const NUMEROS = ['nenhuma', 'uma', 'duas', 'três', 'quatro'];
  function cena(T) {
    return {
      o_que: 'as opções de "ordenar" como paradas de um caminho, que a pessoa liga tocando',
      campos: {
        paradas: { tipo: 'textos', min: 3, max: 4, cada: 20, obrigatorio: true },
        cargas: { tipo: 'textos', min: 1, max: 2, cada: 20 },
      },
      so_em: ['ordenar'],
      minimo: 220,   // px: abaixo disto, os nomes cobririam os desenhos
      conferir,
      descrever: p => `${NUMEROS[p.paradas.length]} paradas espalhadas numa paisagem: ${juntar(p.paradas.map(n => PARADAS[n].o_que))}`,
      montar: (p, info) => montar(T, p, info),
    };
  }

  function montar(T, p, info) {
    const { COR, elipse, disco, caixa, forma } = T;
    const nomes = p.paradas, n = nomes.length;
    const lugar = i => LUGARES[i], lado = i => (LUGARES[i][0] < T.W / 2 ? -1 : 1);

    /* o fundo: céu e morros no alto, campo embaixo, e o mar entrando pelo lado das paradas de água */
    const HORIZONTE = 40;
    function mar(c, v, i) {
      const s = lado(i), alto = i < 2, x = dx => (s < 0 ? dx : T.W - dx), borda = s < 0 ? v.x0 : v.x1;
      // o contorno da enseada, da beirada do palco até o meio; "f" alarga para a faixa de areia
      const enseada = f => {
        c.beginPath();
        if (alto) {
          c.moveTo(borda, HORIZONTE);
          c.lineTo(x(112 + f), HORIZONTE);
          c.bezierCurveTo(x(132 + f), 60, x(120 + f), 92 + f, x(124 + f), 112 + f);
          c.bezierCurveTo(x(120 + f), 142 + f, x(40), 132 + f, borda, 144 + f);
        } else {
          c.moveTo(borda, 134 - f);
          c.bezierCurveTo(x(30), 128 - f, x(108), 126 - f, x(122 + f), 150 - f);
          c.bezierCurveTo(x(134 + f), 180, x(112 + f), 214, x(122 + f), v.y1);
          c.lineTo(borda, v.y1);
        }
        c.closePath();
      };
      enseada(7); c.fillStyle = '#ecd196'; c.fill();
      enseada(2.5); c.fillStyle = COR.espuma; c.fill();
      enseada(0); c.fillStyle = COR.mar; c.fill();
      c.save();
      enseada(0); c.clip();
      const y0 = alto ? 52 : 142, y1 = alto ? 136 : v.y1;
      for (let y = y0, k = 0; y < y1; y += 13, k++) for (let q = v.x0 + (k % 2) * 23; q < v.x1; q += 46) T.linha(c, 'rgba(216, 246, 247, 0.45)', 1.5, [q, y], [q + 11, y]);
      c.restore();
    }
    const arvore = (c, x, y, k) => {
      elipse(c, 'rgba(10, 31, 61, 0.22)', x, y + 1, 9 * k, 2.6 * k);
      caixa(c, COR.madeiraSombra, x - 1.6 * k, y - 8 * k, 3.2 * k, 9 * k);
      c.save(); c.lineWidth = 1.6;
      disco(c, COR.gramaSombra, x, y - 15 * k, 9 * k, true);
      disco(c, '#57b98f', x - 2.4 * k, y - 17.5 * k, 5 * k);
      c.restore();
    };
    function fundo(c, v) {
      T.ceu(c, v, HORIZONTE);
      const colina = (cor, y, h, passo, dx) => {
        c.fillStyle = cor;
        c.beginPath(); c.moveTo(v.x0, y);
        for (let q = Math.floor(v.x0 / passo) * passo + dx - passo; q < v.x1 + passo; q += passo) c.quadraticCurveTo(q + passo / 2, y - h * 2, q + passo, y);
        c.lineTo(v.x1, y + 4); c.lineTo(v.x0, y + 4); c.closePath(); c.fill();
      };
      colina('#5fb6dd', HORIZONTE, 12, 96, 20);
      colina('#4aa98b', HORIZONTE + 1, 7, 70, 44);
      T.chao(c, v, HORIZONTE, '#46a884');
      // o campo: manchas mais claras e mais escuras
      for (const [x, y, rx, ry, cor] of [[160, 70, 74, 14, '#52b691'], [150, 150, 90, 18, '#3d9a7a'], [40, 226, 90, 14, '#52b691'], [290, 150, 80, 12, '#52b691'], [210, 236, 90, 12, '#3d9a7a'], [-50, 110, 60, 14, '#3d9a7a'], [390, 90, 60, 14, '#3d9a7a'], [400, 210, 60, 16, '#52b691']]) elipse(c, cor, x, y, rx, ry);
      nomes.forEach((q, i) => { if (PARADAS[q].agua) mar(c, v, i); });
      const seco = i => i >= n || !PARADAS[nomes[i]].agua;
      // árvores só em terra, longe dos canos e dos nomes
      arvore(c, 146, 50, 0.7); arvore(c, 157, 53, 0.85); arvore(c, 170, 49, 0.65);
      if (seco(0)) { arvore(c, -24, 66, 0.9); arvore(c, -40, 74, 1.1); arvore(c, -14, 118, 0.8); }
      if (seco(1)) { arvore(c, 344, 66, 0.9); arvore(c, 360, 76, 1.1); arvore(c, 338, 122, 0.8); }
      if (seco(2)) { arvore(c, -26, 190, 1.1); arvore(c, -44, 178, 0.9); }
      if (seco(3)) { arvore(c, 346, 188, 1.1); arvore(c, 364, 176, 0.9); }
      if (n < 4) { arvore(c, 236, 196, 1.2); arvore(c, 262, 184, 1); arvore(c, 284, 200, 1.35); arvore(c, 212, 206, 0.9); }
    }

    /* cada parada: a sombra e o pé da plataforma ficam parados; o tampo, com o desenho, afunda e pula */
    const anel = cor => c => { c.lineWidth = 7; c.strokeStyle = COR.traco; elipse(c, null, CX, CHAO, RX - 2, RY - 1.2, true); c.lineWidth = 3.6; c.strokeStyle = cor; elipse(c, null, CX, CHAO, RX - 2, RY - 1.2, true); };
    const inteira = (desenha, cls, wcls) => ({ x: 0, y: 0, w: CW, h: CH, desenha, cls: cls || '', wcls: wcls || '' });
    const partes = [
      ...[[116, 22, 0.42, 16], [214, 18, 0.34, 21, -8]].map(([x, y, k, t, d]) => ({ x, y: y - 30 * k, w: 70 * k, h: 34 * k, k, desenha: c => T.nuvem(c, 1, 28, 1), cls: 'vin-vaivem', v: { '--t': `${t}s`, '--d': `${d || 0}s`, '--ax': '12%' } })),
      ...nomes.map((nome, i) => {
        const f = PARADAS[nome], [x, y] = lugar(i);
        return {
          x: x - CX, y: y - CHAO, w: CW, h: CH, wcls: 'cam-parada', filhos: [
            inteira(c => { elipse(c, 'rgba(10, 31, 61, 0.28)', CX, CHAO + 9, RX + 3, RY); elipse(c, COR.marinhoSombra, CX, CHAO + 5.5, RX, RY); elipse(c, COR.marinho, CX, CHAO + 4, RX, RY); }),
            { x: 0, y: 0, w: CW, h: CH, wcls: 'cam-corpo', filhos: [
              inteira(c => { c.lineWidth = 2; elipse(c, f.chao, CX, CHAO, RX, RY, true); elipse(c, 'rgba(255, 255, 255, 0.16)', CX - 8, CHAO - 4, RX * 0.62, RY * 0.45); }),
              inteira(anel('#dfe7f0'), 'cam-anel cam-anel-solto'), inteira(anel('#ffc933'), 'cam-anel cam-anel-aceso'), inteira(anel(VERDE), 'cam-anel cam-anel-certo'), inteira(anel(CORAL), 'cam-anel cam-anel-errado'),
              { x: 0, y: 0, w: CW, h: CH, wcls: 'cam-figura', filhos: f.partes(T, lado(i)) },
            ] },
          ],
        };
      }),
    ];
    return { depoisMs: 5200, fundo, partes, vivo: ctx => darVida(T, { ...ctx, nomes, cargas: p.cargas || [], opcoes: info.opcoes, base: info.descricao || `${NUMEROS[n]} paradas espalhadas numa paisagem` }) };
  }

  /* ------------------------------------------------------------ a cena viva
   * ctx: { el, quadro, reduzir, evitar, medida(), densidade(), rotular() } da camada, mais nomes, cargas, opcoes e base */
  function darVida(T, ctx) {
    const { COR, disco, elipse, forma } = T, { el, quadro, nomes, opcoes } = ctx, n = nomes.length;
    const novo = (tag, classe, texto) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texto != null) e.textContent = texto; return e; };
    const nos = [...quadro.querySelectorAll('.cam-parada')];
    const corpos = nos.map(q => q.querySelector('.cam-corpo'));

    // o cano fica entre o fundo e as paradas; a gota e os confetes, na frente delas; os nomes e o toque, por cima
    const tras = novo('canvas', 'cam-tela'), frente = novo('canvas', 'cam-tela');
    const c1 = tras.getContext('2d'), c2 = frente.getContext('2d');
    quadro.before(tras);
    const toques = novo('div', 'cam-toques');
    const fichas = nomes.map((_, i) => {
      const [x, y] = LUGARES[i];
      const alvo = novo('div', 'cam-toque');
      Object.assign(alvo.style, { left: `${x / T.W * 100}%`, top: `${(y - 66) / T.H * 100}%`, height: `${106 / T.H * 100}%` });
      const nome = novo('div', 'cam-nome'), num = novo('span', 'cam-num');
      nome.append(num, novo('span', 'cam-texto', opcoes[i]));
      alvo.append(nome);
      toques.append(alvo);
      return { alvo, nome, num };
    });
    const legenda = novo('div', 'cam-legenda');
    const dizeres = ctx.cargas.map(t => {
      const l = novo('div', 'cam-carga');
      l.append(novo('i'), t);
      legenda.append(l);
      return l;
    });
    el.append(frente, toques, legenda);

    let tocar = null, travada = false, estado = 'montando', atual = [];
    let pernas = [];                 // { a, b, t: quanto do cano já existe, cheio: quanto a carga encheu, cor, modo, quer }
    let gotas = [], aneis = [], confetes = [], puffs = [];
    let tarefas = [], raf = 0, antes = 0, fase = 0, vez = 0, fimDoErro = Promise.resolve();

    /* ---------------------------------------- o laço: só com tarefa ou com cano correndo, e com a cena à vista */
    const aVista = () => !document.hidden && !el.hidden && el.getAttribute('aria-hidden') !== 'true';
    const corre = () => !ctx.reduzir() && pernas.some(q => q.modo !== 'errado' && q.t > 0);
    function quadroNovo(agora) {
      raf = 0;
      const dt = antes ? Math.min(50, agora - antes) : 16;
      antes = agora;
      fase += dt;
      const ja = tarefas;
      tarefas = [];
      const prontas = [];
      for (const t of ja) {
        t.t += dt;
        const k = Math.min(1, t.t / t.ms);
        t.f(k);
        if (k < 1) tarefas.push(t); else prontas.push(t);
      }
      for (const t of prontas) t.ok();
      desenhar();
      if (tarefas.length || corre()) ligar(); else antes = 0;
    }
    function ligar() { if (!raf && aVista()) raf = requestAnimationFrame(quadroNovo); }
    function desligar() { cancelAnimationFrame(raf); raf = 0; antes = 0; }
    // f(k) com k de 0 a 1 durante "ms"; a Promise resolve no fim. Com redução de movimento, vai direto ao fim
    function animar(ms, f) {
      if (ctx.reduzir()) { f(1); return Promise.resolve(); }
      return new Promise(ok => { tarefas.push({ ms, f, t: 0, ok }); ligar(); });
    }
    const esperar = ms => animar(ms, () => {});
    const suave = k => (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);
    const aoMudarDeVista = () => { if (aVista()) { desenhar(); ligar(); } else desligar(); };
    document.addEventListener('visibilitychange', aoMudarDeVista);
    const olho = typeof MutationObserver === 'function' ? new MutationObserver(aoMudarDeVista) : null;
    if (olho) olho.observe(el, { attributes: true, attributeFilter: ['aria-hidden', 'hidden'] });

    /* ---------------------------------------- o traçado: todo trecho passa pelo vão entre as duas colunas */
    const guardados = {};
    function tracado(a, b) {
      const chave = `${a}>${b}`;
      if (guardados[chave]) return guardados[chave];
      const [ax, ay] = LUGARES[a], [bx, by] = LUGARES[b], sa = ax < T.W / 2 ? 1 : -1, sb = bx < T.W / 2 ? 1 : -1;
      const desce = Math.sign(by - ay);
      let P;
      if (ay === by) P = [[ax + sa * 38, ay - 2], [ax + sa * 74, ay - 13], [bx + sb * 74, by + 9], [bx + sb * 38, by - 2]];              // de um lado ao outro
      else if (sa === sb) P = [[ax + sa * 36, ay + desce * 5], [ax + sa * 92, ay + desce * 12], [bx + sb * 92, by - desce * 12], [bx + sb * 36, by - desce * 5]];   // na mesma coluna
      else P = [[ax + sa * 36, ay + desce * 5], [ax + sa * 104, ay + desce * 6], [bx + sb * 104, by - desce * 6], [bx + sb * 36, by - desce * 5]];                // em diagonal
      const pts = [], N = 60;
      let total = 0;
      for (let i = 0; i <= N; i++) {
        const t = i / N, u = 1 - t, w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
        const q = [0, 1].map(e => P.reduce((s, r, j) => s + r[e] * w[j], 0));
        if (i) total += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]);
        pts.push([q[0], q[1], total]);
      }
      return (guardados[chave] = { pts, total });
    }
    // o ponto a "k" (0 a 1) do comprimento, com a direção
    function ponto(tr, k) {
      const d = k * tr.total;
      let i = 1;
      while (i < tr.pts.length - 1 && tr.pts[i][2] < d) i++;
      const p = tr.pts[i - 1], q = tr.pts[i], f = q[2] > p[2] ? Math.max(0, Math.min(1, (d - p[2]) / (q[2] - p[2]))) : 0;
      return { x: p[0] + (q[0] - p[0]) * f, y: p[1] + (q[1] - p[1]) * f, ang: Math.atan2(q[1] - p[1], q[0] - p[0]) };
    }
    function seguir(c, tr, ate) {
      const fim = ponto(tr, ate);
      c.beginPath();
      c.moveTo(tr.pts[0][0], tr.pts[0][1]);
      for (const q of tr.pts) if (q[2] > 0 && q[2] < ate * tr.total) c.lineTo(q[0], q[1]);
      c.lineTo(fim.x, fim.y);
    }

    /* ---------------------------------------- o desenho de cada quadro */
    const CARGA = { cru: [COR.oleo, '#8a76ad'], pronto: ['#fcb502', '#fff0b8'] };
    function risco(c, cor, w, traco, desloca) { c.setLineDash(traco || []); c.lineDashOffset = desloca || 0; c.lineCap = traco ? 'butt' : 'round'; c.strokeStyle = cor; c.lineWidth = w; c.stroke(); c.setLineDash([]); }
    function desenharPerna(c, q) {
      if (!(q.t > 0)) return;
      const tr = tracado(q.a, q.b);
      seguir(c, tr, q.t);
      if (q.modo === 'errado') {
        risco(c, COR.traco, 10, [11, 8], 1);
        risco(c, CORAL, 6, [9, 10], 0);
      } else {
        c.save(); c.translate(0, 3); risco(c, 'rgba(10, 31, 61, 0.28)', 11); c.restore();
        seguir(c, tr, q.t);
        risco(c, COR.traco, 11);
        risco(c, COR.creme, 7.6);
        if (q.cheio > 0) {
          seguir(c, tr, q.cheio * q.t);
          risco(c, CARGA[q.cor][0], 5);
          risco(c, CARGA[q.cor][1], 1.7, [5, 13], -fase * 0.034);
        } else risco(c, '#e09a00', 3.2, [6, 9], -fase * 0.022);
      }
      // a seta diz o sentido também a quem não vê o movimento
      if (q.t > 0.66) {
        const s = ponto(tr, 0.62), k = Math.min(1, (q.t - 0.66) / 0.2);
        c.save(); c.translate(s.x, s.y); c.rotate(s.ang); c.scale(k, k);
        c.lineWidth = 2.2; c.strokeStyle = COR.traco; c.lineJoin = 'round';
        forma(c, q.modo === 'errado' ? CORAL : q.cheio >= 0.62 ? VERDE : '#ffc933', [[9.5, 0], [-6, -8.5], [-6, 8.5]], true);
        c.restore();
      }
    }
    function desenharGota(c, g) {
      if (!(g.k > 0)) return;
      c.save(); c.translate(g.x, g.y); c.scale(g.k, g.k);
      const [cor, brilho] = CARGA[g.cor];
      T.gota(c, COR.traco, 0, 0, 10.8); T.gota(c, '#ffffff', 0, 0, 9.4); T.gota(c, cor, 0, 0, 7.4);
      elipse(c, brilho, -2.6, 0.6, 1.6, 2.8);
      c.restore();
    }
    function preparar(c, tela) {
      const m = ctx.medida(), e = ctx.densidade();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, tela.width, tela.height);
      c.setTransform(e * m.s, 0, 0, e * m.s, e * m.x, e * m.y);
      c.lineJoin = 'round';
    }
    function desenhar() {
      if (!ctx.medida()) return;
      preparar(c1, tras);
      for (const q of pernas) desenharPerna(c1, q);
      for (const a of aneis) { c1.globalAlpha = 1 - a.k; c1.lineWidth = 5 * (1 - a.k) + 1; c1.strokeStyle = a.cor; elipse(c1, null, a.x, a.y, RX + 34 * a.k, RY + 13 * a.k, true); }
      c1.globalAlpha = 1;
      preparar(c2, frente);
      for (const f of puffs) { c2.globalAlpha = (1 - f.k) * 0.9; for (let i = 0; i < 6; i++) { const g = i / 6 * Math.PI * 2; disco(c2, i % 2 ? '#ffffff' : '#ffd0bf', f.x + Math.cos(g) * 15 * f.k, f.y + Math.sin(g) * 11 * f.k - 5 * f.k, 4.4 * (1 - f.k * 0.6)); } }
      c2.globalAlpha = 1;
      for (const g of gotas) desenharGota(c2, g);
      for (const f of confetes) {
        const s = f.k * 1.35;
        c2.globalAlpha = Math.min(1, (1 - f.k) * 2.6);
        c2.save(); c2.translate(f.x + f.vx * s, f.y + f.vy * s + 105 * s * s); c2.rotate(f.g + f.vg * s); c2.scale(1, Math.cos(f.g + s * 9));
        c2.fillStyle = f.cor; c2.fillRect(-3.4, -2.3, 6.8, 4.6); c2.restore();
      }
      c2.globalAlpha = 1;
    }

    /* ---------------------------------------- os gestos */
    const classe = (i, nome, sim) => { nos[i].classList.toggle(nome, sim); fichas[i].alvo.classList.toggle(nome, sim); };
    function pular(i) {
      const q = corpos[i];
      q.classList.remove('cam-pula');
      void q.offsetWidth;   // recomeça a animação
      q.classList.add('cam-pula');
    }
    // o que dura um tempo e some: entra na lista, anima e sai dela
    function passageiro(lista, item, ms) {
      if (ctx.reduzir()) return Promise.resolve();
      item.k = 0;
      lista.push(item);
      return animar(ms, k => { item.k = k; }).then(() => { lista.splice(lista.indexOf(item), 1); desenhar(); });
    }
    const onda = (i, cor) => passageiro(aneis, { x: LUGARES[i][0], y: LUGARES[i][1] + 3, cor }, 620);
    function festejar(i) {
      const [x, y] = LUGARES[i], cores = ['#74b9ff', VERDE, '#fcb502', CORAL, '#ffffff'];
      for (let k = 0; k < 34; k++) {
        const g = -Math.PI / 2 + (k / 33 - 0.5) * 2.5, v = 78 + (k * 37 % 46);
        passageiro(confetes, { x, y: y - 40, vx: Math.cos(g) * v, vy: Math.sin(g) * v * 1.15, g: k, vg: (k % 2 ? 1 : -1) * (3 + k % 5), cor: cores[k % 5] }, 1250 + (k % 6) * 110);
      }
    }
    function numerar(i, k) {
      const { num } = fichas[i], texto = k >= 0 ? String(k + 1) : '';
      if (num.textContent === texto) return;
      num.textContent = texto;
      num.classList.remove('cam-num-novo');
      if (texto) { void num.offsetWidth; num.classList.add('cam-num-novo'); }
    }
    const acender = (seq) => nomes.forEach((_, i) => { const k = seq.indexOf(i); classe(i, 'acesa', k >= 0); numerar(i, k); });
    const novaPerna = (a, b, mais) => { const q = { a, b, t: 0, cheio: 0, cor: 'pronto', modo: 'montando', quer: 1, ...mais }; pernas.push(q); return q; };
    // a gota vai com a ponta do cano (ou da carga) e entra na parada
    async function levar(q, ms, campo, cor) {
      const g = { cor, k: 0, x: 0, y: 0 }, tr = tracado(q.a, q.b);
      if (!ctx.reduzir()) gotas.push(g);
      const de = q[campo];
      await animar(ms, k => {
        if (q.quer) q[campo] = Math.max(q[campo], de + (1 - de) * suave(k));
        const p = ponto(tr, q[campo]);
        g.x = p.x; g.y = p.y - 4; g.k = q.quer ? Math.min(1, k * 7, (1 - k) * 7) : 0;
      });
      const i = gotas.indexOf(g);
      if (i >= 0) gotas.splice(i, 1);
    }

    function ordem(seq) {
      if (travada) return;
      const nova = seq.find(i => !atual.includes(i));
      atual = seq.slice();
      acender(seq);
      if (nova != null) { pular(nova); onda(nova, '#ffc933'); }
      const quer = seq.slice(1).map((b, i) => `${seq[i]}>${b}`);
      for (const q of pernas) {
        if (!q.quer || quer.includes(`${q.a}>${q.b}`)) continue;
        q.quer = 0;
        const de = q.t;
        animar(240, k => { q.t = de * (1 - k); }).then(() => { pernas = pernas.filter(o => o !== q); desenhar(); });
      }
      for (let i = 1; i < seq.length; i++) {
        const [a, b] = [seq[i - 1], seq[i]];
        if (pernas.some(q => q.quer && q.a === a && q.b === b)) continue;
        const q = novaPerna(a, b);
        levar(q, 520, 't', 'pronto').then(() => { if (q.quer && !travada) pular(b); });
      }
      desenhar();
      ligar();
      ctx.rotular();
    }
    // o caminho todo pronto, sem o que ainda se desenhava
    function assentar() {
      tarefas = []; gotas = []; aneis = []; puffs = []; confetes = [];
      pernas = pernas.filter(q => q.quer);
      for (const q of pernas) q.t = 1;
    }
    const cargasDe = seq => cargaDosTrechos(seq.map(i => nomes[i]));
    // a legenda ganha a carga que começa a correr, com a cor dela
    function dizer(cor) { const l = dizeres[ctx.cargas.length > 1 && cor === 'pronto' ? 1 : 0]; if (l) l.classList.add('a-vista', `cam-carga-${cor}`); }
    const passou = i => { classe(i, 'certa', true); classe(i, 'cheia', true); pular(i); };

    // a carga percorre o caminho: no acerto, por dentro dos canos que a pessoa montou; na revelação, abrindo cada um
    async function percorrer(seq, revelar) {
      const minha = vez, cargas = cargasDe(seq);
      if (revelar) { classe(seq[0], 'acesa', true); numerar(seq[0], 0); }
      passou(seq[0]);
      await esperar(260);
      for (let i = 1; i < seq.length; i++) {
        if (minha !== vez) return;
        const cor = cargas[i - 1];
        const q = revelar ? novaPerna(seq[i - 1], seq[i], { cor, cheio: 1 }) : pernas.find(o => o.a === seq[i - 1] && o.b === seq[i]);
        if (!q) continue;
        q.cor = cor;
        dizer(cor);
        await levar(q, 640, revelar ? 't' : 'cheio', cor);
        if (minha !== vez) return;
        if (revelar) { classe(seq[i], 'acesa', true); numerar(seq[i], i); }
        passou(seq[i]);
        if (i < seq.length - 1) { if (cargas[i] !== cor) onda(seq[i], '#ffe27a'); await esperar(190); }
      }
      const fim = seq[seq.length - 1];
      classe(fim, 'chegada', true);
      onda(fim, VERDE);
      if (!revelar && !ctx.reduzir()) festejar(fim);
      desenhar();
    }
    // Não fecha: a gota sai da primeira parada, encolhe e seca na metade do caminho. É sempre igual, qualquer que seja o
    // erro: a tela volta no fim da parte, e o desenho não pode dizer qual trecho estava certo
    async function secar(seq) {
      const minha = vez, meio = (seq.length - 1) / 2, g = { cor: 'pronto', k: 0, x: 0, y: 0 };
      for (const i of seq) classe(i, 'errada', true);
      if (!ctx.reduzir()) gotas.push(g);
      await animar(950, k => {
        const d = suave(k) * meio, i = Math.min(seq.length - 2, Math.floor(d)), p = ponto(tracado(seq[i], seq[i + 1]), d - i);
        g.x = p.x; g.y = p.y - 4; g.k = Math.min(1, k * 8) * (1 - k * 0.7);
      });
      if (minha !== vez) return;
      gotas = [];
      passageiro(puffs, { x: g.x, y: g.y }, 520);
      for (const q of pernas) q.modo = 'errado';
      classe(seq[seq.length - 1], 'acesa', false);
      desenhar();
      ligar();
      await esperar(320);
    }

    function verificar(certo) {
      travada = true;
      el.classList.add('cam-travada');
      vez++;
      assentar();
      estado = certo ? 'certo' : 'errado';
      if (certo) percorrer(atual, false); else fimDoErro = secar(atual);
      desenhar();
      ligar();
      ctx.rotular();
    }
    async function mostrar(seq) {
      estado = 'mostrada';
      atual = seq.slice();
      ctx.rotular();
      const minha = vez;
      await fimDoErro;
      await esperar(260);
      if (minha !== vez) return;
      await animar(280, k => { for (const q of pernas) q.t = 1 - k; });
      if (minha !== vez) return;
      pernas = [];
      nomes.forEach((_, i) => { for (const s of ['acesa', 'errada']) classe(i, s, false); numerar(i, -1); });
      percorrer(seq, true);
    }

    fichas.forEach(({ alvo }, i) => {
      const solta = () => nos[i].classList.remove('apertada');
      alvo.addEventListener('pointerdown', ev => { if (!travada && ev.isPrimary !== false) nos[i].classList.add('apertada'); });
      for (const t of ['pointerup', 'pointerleave', 'pointercancel']) alvo.addEventListener(t, solta);
      alvo.addEventListener('mousedown', ev => ev.preventDefault());   // o foco do teclado fica na lista
      alvo.addEventListener('click', () => { if (!travada && tocar) tocar(i); });
    });

    function medir(m) {
      const e = ctx.densidade();
      for (const t of [tras, frente]) {
        const w = Math.round(m.w * e), h = Math.round(m.h * e);
        if (t.width !== w) t.width = w;
        if (t.height !== h) t.height = h;
      }
      Object.assign(toques.style, { left: quadro.style.left, top: quadro.style.top, width: quadro.style.width, height: quadro.style.height });
      const largura = Math.max(44, 112 * m.s);
      // o nome vai até a borda do palco ou até o meio da cena, o que vier antes; daí em diante, quebra a linha
      const cabe = 2 * Math.min(m.x + LUGARES[0][0] * m.s, (T.W / 2 - LUGARES[0][0]) * m.s) - 6;
      for (const { alvo, nome } of fichas) { alvo.style.width = `${largura.toFixed(1)}px`; nome.style.maxWidth = `${cabe.toFixed(0)}px`; }
      const alturaNome = Math.max(...fichas.map(q => q.nome.offsetHeight)) / m.s;
      const topo = Math.max(NOME.alto, Math.min(NOME.y, NOME.pe - alturaNome));
      for (const { nome } of fichas) nome.style.top = `${(topo + 66) / 106 * 100}%`;
      // a legenda fica no pé, à esquerda do selo e de "Fonte"
      const base = el.getBoundingClientRect();
      let livre = m.w - 16;
      for (const o of ctx.evitar()) {
        const r = o.getBoundingClientRect();
        if (r.width > 0 && r.bottom > base.bottom - 46) livre = Math.min(livre, r.left - base.left - 14);
      }
      legenda.style.maxWidth = `${Math.max(60, livre).toFixed(0)}px`;
      desenhar();
    }
    function descrever() {
      const nomeDe = i => opcoes[i], lista = l => l.map((i, k) => `${k + 1}, ${nomeDe(i)}`).join('; ');
      const quem = `${ctx.base}: ${juntar(nomes.map((q, i) => `${opcoes[i]} (${PARADAS[q].o_que})`))}`;
      if (estado === 'errado') return `${quem}. O caminho montado não fecha: a gota seca antes de chegar. A ordem montada: ${lista(atual)}`;
      if (estado === 'montando') return `${quem}. ${atual.length ? `Caminho até agora: ${lista(atual)}` : 'Nenhuma ligada ainda'}`;
      const cargas = ctx.cargas.length > 1 ? `. O que corre no caminho: ${ctx.cargas[0]} até a refinaria e ${ctx.cargas[1]} depois dela` : ctx.cargas.length ? `. O que corre no caminho: ${ctx.cargas[0]}` : '';
      return `${quem}. O caminho certo, ligado do começo ao fim: ${lista(atual)}${cargas}`;
    }
    function parar() {
      vez++;
      desligar();
      tarefas = [];
      document.removeEventListener('visibilitychange', aoMudarDeVista);
      if (olho) olho.disconnect();
      for (const q of [tras, frente, toques, legenda]) q.remove();
    }

    return { medir, descrever, parar, controle: Object.freeze({ aoTocar: f => { tocar = f; }, ordem, verificar, mostrar }) };
  }

  raiz.LabCaminho = Object.freeze({ cena, paradas: Object.freeze(Object.keys(PARADAS)) });
})(typeof window !== 'undefined' ? window : globalThis);
