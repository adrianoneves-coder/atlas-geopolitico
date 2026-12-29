/*
 * Laboratório · Tocador de unidades: o gráfico da tela (campo "grafico", formato em LEIAME.md).
 *
 * Dois tipos: "linha" (uma série de ano e valor, com até três pontos destacados) e "partes" (um todo dividido em até
 * seis partes, numa barra só). O desenho é canvas, não SVG: o Samsung Internet com tema escuro repinta as cores
 * escuras de SVG (ver mapa.js); canvas ele não repinta. Em HTML, por cima, só o título, a unidade, a nota, a linha da
 * fonte e os pontos tocáveis. Visual claro: o gráfico fica sobre o creme, com letra e eixos de tinta.
 *
 * A camada cobre o palco do mapa inteiro (como a foto). Em cima, o título e a unidade; no meio, o canvas; embaixo, a
 * linha "Fonte: <nome>, <ano>", que abre a folha da fonte e deixa à direita o lugar do selo e de "Fonte" da tela.
 * Para o leitor de tela, o canvas não existe (aria-hidden): os mesmos números vão numa tabela fora da vista, com o
 * título, a unidade, a nota e a fonte na legenda da tabela.
 *
 * Linha: o eixo vertical começa no zero (ou abaixo, se houver valor negativo), com 2 a 4 marcas de valor; o eixo dos
 * anos mostra o primeiro, o último e os do meio que couberem. Os destaques são um ponto amarelo com "ano: valor" (e o
 * rótulo do arquivo, se houver), numa caixa de tinta colocada onde não cobre outra caixa nem um ponto tocável.
 * Pontos tocáveis (tela "tocar-no-mapa" com gráfico de linha): botões de verdade de 44 px, como os do mapa, no lugar
 * do ponto da série. O ano deles não fica escrito ao lado do ponto (cobriria a linha): os anos dos pontos tocáveis
 * entram sempre no eixo, em letra mais forte, e só o ponto escolhido ganha o ano junto dele (embaixo do ponto num vale
 * da linha, em cima num pico), com uma guia tracejada até o eixo e o ano do eixo aceso. Depois de conferir, o certo e
 * o errado ganham "✓ ano" e "✕ ano" do mesmo jeito.
 * Partes: barra empilhada na ordem do arquivo, com um vão entre as partes e o valor dentro da parte quando cabe; a
 * parte por diferença leva listras. Embaixo, a legenda (cor, nome e valor), em uma coluna ou em duas.
 *
 * Movimento: a linha se desenha da esquerda para a direita e a barra cresce (700 ms). Com redução de movimento, tudo
 * aparece pronto. O canvas usa a densidade de pixels da tela até 2 e se redesenha quando muda de tamanho.
 *
 * API: LabGrafico.criar(palco, opcoes) -> camada (ou null sem canvas)
 *   opcoes.antesDe: elemento do palco antes do qual a camada entra (os botões do mapa ficam por cima dela)
 *   opcoes.aoTocarFonte(g, botao): a pessoa tocou na linha da fonte
 *   camada.reservar(px)                largura que a linha da fonte deixa livre à direita (selo e "Fonte" da tela)
 *   camada.mostrar(g, { animar, esmaecer, revelar }) põe o gráfico g (de LabNucleo.graficoDaTela) por cima do mapa
 *   camada.pontos(anos, aoEscolher)    pontos tocáveis nos anos dados
 *   camada.travar()                     os pontos deixam de responder
 *   camada.marcar(escolhido, certo)     depois de conferir: ✓ no certo, ✕ no escolhido errado
 *   camada.revelar()                    mostra os destaques que esperavam a resposta
 *   camada.esconder({ esmaecer })       tira a camada (troca de tela na hora; com esmaecer, sai em 300 ms)
 *   camada.visivel                      true enquanto cobre o palco
 *   camada.altura()                     a altura que a camada precisa para o gráfico à vista aparecer inteiro e
 *                                       legível: o cabeçalho (medido), o desenho com a altura mínima (a linha com as
 *                                       marcas do eixo; a barra com a escala e a legenda inteira, sem nome cortado) e
 *                                       a linha da fonte. Quem põe a camada no palco (unidade.js) não deixa o palco
 *                                       ficar mais baixo que isso: o corte seria dentro do canvas, e rolar a tela não
 *                                       o traria de volta
 */
(function () {
  'use strict';

  const DPR_MAX = 2;
  const DURACAO = 700;
  const FAMILIA = 'system-ui, -apple-system, "Segoe UI", sans-serif';
  const ALVO = 44;
  const DURACAO_SAIDA = 300;   // o esmaecimento da camada (o CSS usa o mesmo tempo)
  // altura mínima do desenho (a área do canvas) para ser lido
  const LINHA_MINIMA = 150;    // a linha: quatro marcas no eixo dos valores e lugar para as caixas dos destaques
  const LINHA_TOCAVEL = 170;   // com pontos de tocar (botões de 44 px e o ano em cima ou embaixo do ponto)
  const BARRA_MINIMA = 32;     // a barra das partes
  const MARGEM_AREA = 4;       // o vão entre o cabeçalho e o desenho (.grafico-area, em unidade.css)

  const reduzirMovimento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, classe, texto) => {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  };

  // número no jeito brasileiro, com as casas decimais do dado (30.0 com casas 1 vira "30,0")
  function formatar(v, casas) {
    try { return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }).format(v); }
    catch { return String(v).replace('.', ','); }
  }
  const anoDaFonte = f => (typeof f.ano === 'number' ? String(f.ano) : f.ano);

  function lerCores(e) {
    const cs = getComputedStyle(e);
    const v = (nome, reserva) => (cs.getPropertyValue(nome) || '').trim() || reserva;
    // Visual claro: o gráfico é desenhado sobre o creme (.mapa-grafico, em unidade.css). Letra e eixos de tinta, a
    // linha na cor do mar, o destaque amarelo com anel de tinta e a caixa do destaque de tinta com letra clara. As
    // partes usam as seis cores de sempre (claras), separadas por um fio de tinta e com contorno de tinta: a parte
    // branca não some no creme, e nenhuma parte depende só da cor (cada uma tem nome e valor na legenda)
    const tinta = v('--tinta', '#231b33'), apoio = v('--apoio', '#5a4f6e');
    return {
      tinta, papel: v('--papel', '#ffffff'), anel: v('--creme', '#fcefdc'), texto: tinta, texto2: apoio, apagado: apoio,
      accent: v('--graf-linha', '#23527b'), aviso: v('--destaque', '#fedd2c'), foco: v('--foco', '#231b33'),
      partes: [v('--graf-1', '#74b9ff'), v('--graf-2', '#fab219'), v('--graf-3', '#56dcb1'), v('--graf-4', '#ff9978'), v('--graf-5', '#ffffff'), v('--graf-6', '#b9a9e8')],
      cinza: v('--cinza', '#e7e0d2'), cinzaBorda: v('--cinza-borda', '#5a4f6e'),
      grade: 'rgba(35, 27, 51, 0.14)', eixo: 'rgba(35, 27, 51, 0.55)', tocavel: 'rgba(35, 27, 51, 0.5)',
    };
  }

  // passo "redondo" do eixo: 1, 2, 2,5 ou 5 vezes uma potência de 10
  function passoRedondo(bruto) {
    if (!(bruto > 0)) return 1;
    const p = 10 ** Math.floor(Math.log10(bruto));
    const n = bruto / p;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
  }
  const casasDoPasso = passo => { const s = String(passo); const i = s.indexOf('.'); return i < 0 ? 0 : s.length - i - 1; };
  const cruzam = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

  function criar(palco, opcoes) {
    const op = opcoes || {};
    const camada = el('div', 'mapa-grafico');
    camada.hidden = true;
    const cabeca = el('div', 'grafico-cabeca');
    cabeca.setAttribute('aria-hidden', 'true');   // o mesmo texto vai na legenda da tabela
    const titulo = el('p', 'grafico-titulo');
    const unidade = el('p', 'grafico-unidade');
    const nota = el('p', 'grafico-nota');
    cabeca.append(titulo, unidade, nota);
    const area = el('div', 'grafico-area');
    const canvas = el('canvas', 'grafico-canvas');
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return null;
    const toques = el('div', 'grafico-toques');
    area.append(canvas, toques);
    const linha = el('div', 'grafico-linha');
    const fonte = el('button', 'grafico-fonte');
    fonte.type = 'button';
    fonte.setAttribute('aria-haspopup', 'dialog');
    linha.append(fonte);
    // a tabela vai dentro de uma caixa fora da vista: tabela não respeita altura de 1 px e faria o palco rolar
    const leitor = el('div', 'so-leitor');
    const tabela = el('table');
    leitor.append(tabela);
    camada.append(cabeca, area, linha, leitor);
    palco.insertBefore(camada, op.antesDe && op.antesDe.parentNode === palco ? op.antesDe : null);
    const cor = lerCores(camada);

    let g = null;                 // o gráfico à vista
    let progresso = 1;            // 0 a 1 enquanto a linha se desenha ou a barra cresce
    let quadro = 0, inicio = 0;
    let revelado = true;          // destaques à vista
    let tocaveis = [];            // [{ ano, valor, botao }]
    let escolhido = null;         // o ano do ponto tocado (guia até o eixo e o ano do eixo aceso)
    let saida = 0;                // o esmaecimento da saída (esconder com esmaecer)
    let caixasOcupadas = [];      // onde estão os botões tocáveis e os nomes deles (para os destaques não cobrirem)
    let escala = null;            // { x(ano), y(valor) } da linha desenhada por último

    fonte.addEventListener('click', () => { if (g && typeof op.aoTocarFonte === 'function') op.aoTocarFonte(g, fonte); });
    if ('ResizeObserver' in window) new ResizeObserver(() => desenhar()).observe(area);
    else window.addEventListener('resize', () => desenhar());

    /* ---------------------------------------------------------- tabela para o leitor de tela */
    function montarTabela() {
      tabela.replaceChildren();
      const cap = el('caption');
      const partesDaLegenda = [`Gráfico: ${g.titulo}.`, `Valores em ${g.unidade}.`];
      if (g.nota) partesDaLegenda.push(g.nota);
      partesDaLegenda.push(`Fonte: ${g.fonte.nome}, ${anoDaFonte(g.fonte)}.`);
      cap.textContent = partesDaLegenda.join(' ');
      const cab = el('thead'), tr = el('tr');
      const th = t => { const c = el('th', null, t); c.scope = 'col'; return c; };
      tr.append(th(g.tipo === 'linha' ? 'Ano' : 'Parte'), th('Valor'));
      cab.append(tr);
      const corpo = el('tbody');
      const linhas = g.tipo === 'linha'
        ? g.serie.map(p => [String(p.ano), formatar(p.valor, g.casas)])
        : g.partes.map(p => [p.nome, `${formatar(p.valor, g.casas)}${p.diferenca ? ` (calculado por diferença: ${formatar(g.total, g.casasTotal)} menos as outras partes)` : ''}`]);
      if (g.tipo === 'partes' && g.total != null) linhas.push(['Total', formatar(g.total, g.casasTotal)]);
      for (const [a, b] of linhas) {
        const r = el('tr');
        const c0 = el('th', null, a); c0.scope = 'row';
        r.append(c0, el('td', null, b));
        corpo.append(r);
      }
      tabela.append(cap, cab, corpo);
    }

    /* ---------------------------------------------------------- mostrar e esconder */
    function mostrar(novo, o) {
      const opc = o || {};
      parar();
      clearTimeout(saida); saida = 0;
      g = novo;
      revelado = opc.revelar !== false;
      tirarPontos();
      titulo.textContent = g.titulo;
      unidade.textContent = g.unidade;
      nota.textContent = g.nota || '';
      nota.hidden = !g.nota;
      fonte.textContent = `Fonte: ${g.fonte.nome}, ${anoDaFonte(g.fonte)}`;
      fonte.title = g.fonte.detalhe ? `${g.fonte.nome}: ${g.fonte.detalhe}` : g.fonte.nome;
      fonte.setAttribute('aria-label', `Fonte do gráfico: ${g.fonte.nome}, ${anoDaFonte(g.fonte)}`);
      camada.dataset.tipo = g.tipo;
      montarTabela();
      // a camada some de verdade por um instante: o esmaecimento parte do zero
      camada.hidden = true;
      void camada.offsetWidth;
      camada.className = opc.esmaecer && !reduzirMovimento() ? 'mapa-grafico apagada' : 'mapa-grafico';
      camada.hidden = false;
      if (opc.esmaecer) { void camada.offsetWidth; camada.classList.remove('apagada'); }
      const animar = opc.animar !== false && !reduzirMovimento();
      progresso = animar ? 0 : 1;
      desenhar();
      if (animar) {
        inicio = 0;
        const passo = agora => {
          if (!inicio) inicio = agora;
          progresso = Math.min(1, (agora - inicio) / DURACAO);
          desenhar();
          quadro = progresso < 1 ? requestAnimationFrame(passo) : 0;
        };
        quadro = requestAnimationFrame(passo);
      }
    }
    function parar() { if (quadro) cancelAnimationFrame(quadro); quadro = 0; progresso = 1; }
    function esconder(o) {
      parar();
      clearTimeout(saida); saida = 0;
      tirarPontos();
      const sumir = () => { saida = 0; g = null; camada.hidden = true; camada.className = 'mapa-grafico'; tabela.replaceChildren(); };
      // com esmaecer, a camada apaga (o CSS leva 300 ms) e só então sai; um mostrar() no meio cancela a saída
      if (o && o.esmaecer && !camada.hidden && !reduzirMovimento()) {
        camada.classList.add('apagada');
        saida = setTimeout(sumir, DURACAO_SAIDA);
      } else sumir();
    }

    /* ---------------------------------------------------------- pontos tocáveis (linha) */
    function tirarPontos() { toques.replaceChildren(); tocaveis = []; caixasOcupadas = []; escolhido = null; }
    function pontos(anos, aoEscolher) {
      tirarPontos();
      if (!g || g.tipo !== 'linha') return [];
      // em ordem de ano: a ordem do Tab segue a da tela, da esquerda para a direita
      tocaveis = anos.slice().sort((a, b) => a - b).map(ano => {
        const p = g.serie.find(x => x.ano === ano);
        const b = el('button', 'mapa-alvo grafico-alvo');
        b.type = 'button';
        b.setAttribute('aria-label', `Ponto de ${ano}`);
        b.setAttribute('aria-pressed', 'false');
        const marca = el('span', 'mapa-alvo-marca');
        marca.setAttribute('aria-hidden', 'true');
        const rot = el('span', 'mapa-alvo-rotulo', String(ano));
        rot.setAttribute('aria-hidden', 'true');
        b.append(marca, rot);
        b.addEventListener('click', () => {
          if (b.disabled) return;
          for (const t of tocaveis) t.botao.setAttribute('aria-pressed', String(t.botao === b));
          escolhido = ano;
          posicionarPontos();
          desenhar();
          aoEscolher(ano);
        });
        toques.append(b);
        return { ano, valor: p ? p.valor : 0, botao: b };
      });
      posicionarPontos();
      desenhar();
      return tocaveis.map(t => t.botao);
    }
    function travar() { for (const t of tocaveis) t.botao.disabled = true; }
    function marcar(escolhido, certo) {
      for (const t of tocaveis) {
        const rot = t.botao.querySelector('.mapa-alvo-rotulo');
        if (t.ano === certo) {
          t.botao.classList.add('certo');
          rot.textContent = `✓ ${t.ano}`;
          t.botao.setAttribute('aria-label', `Ponto de ${t.ano}: a resposta certa`);
        } else if (t.ano === escolhido) {
          t.botao.classList.add('errado');
          rot.textContent = `✕ ${t.ano}`;
          t.botao.setAttribute('aria-label', `Ponto de ${t.ano}: sua escolha, errada`);
        }
      }
      posicionarPontos();
      desenhar();
    }
    function revelar() { if (!revelado) { revelado = true; desenhar(); } }
    // Os botões ficam no ponto da série. O ano só aparece no ponto escolhido e nos marcados depois de conferir (o CSS
    // esconde os outros), embaixo do ponto quando ele está num vale da linha e em cima num pico: assim ele não cobre a
    // linha. Sem lugar (borda do gráfico, ou o ano de outro ponto já ali), vai para o outro lado. Perto das bordas, o
    // ano desliza para dentro (--rotulo-dx).
    const ALTURA_ROT = 24;
    function rotuloVisivel(b) { return b.getAttribute('aria-pressed') === 'true' || b.classList.contains('certo') || b.classList.contains('errado'); }
    function posicionarPontos() {
      caixasOcupadas = [];
      if (!escala || !tocaveis.length || !g) return;
      // embaixo, o ano não desce até a faixa dos anos do eixo (tamparia o ano aceso e a guia)
      const largura = area.clientWidth, altura = escala.fundo != null ? escala.fundo : area.clientHeight;
      const rotulos = [];
      for (const t of tocaveis) {
        const x = escala.x(t.ano), y = escala.y(t.valor);
        t.botao.style.left = `${x}px`;
        t.botao.style.top = `${y}px`;
        caixasOcupadas.push({ x: x - ALVO / 2, y: y - ALVO / 2, w: ALVO, h: ALVO });
        const rot = t.botao.querySelector('.mapa-alvo-rotulo');
        const larguraRot = Math.max(40, (rot.textContent.length * 9) + 14);
        // vale ou pico: a média dos vizinhos na série, acima ou abaixo do ponto
        const i = g.serie.findIndex(p => p.ano === t.ano);
        const viz = [g.serie[i - 1], g.serie[i + 1]].filter(Boolean).map(p => p.valor);
        const media = viz.length ? viz.reduce((s, v) => s + v, 0) / viz.length : t.valor;
        const cabeAbaixo = y + ALVO / 2 - 4 + ALTURA_ROT <= altura, cabeAcima = y - ALVO / 2 + 4 - ALTURA_ROT >= 0;
        let abaixo = media >= t.valor ? cabeAbaixo || !cabeAcima : !(cabeAcima || !cabeAbaixo);
        const dx = Math.max(2 - (x - larguraRot / 2), Math.min(0, largura - 2 - (x + larguraRot / 2)));
        const caixa = lado => ({ x: x - larguraRot / 2 + dx, y: lado ? y + ALVO / 2 - 4 : y - ALVO / 2 + 4 - ALTURA_ROT, w: larguraRot, h: ALTURA_ROT });
        if (rotuloVisivel(t.botao)) {
          // o ano de outro ponto já está ali: troca de lado, se o outro lado cabe
          if (rotulos.some(r => cruzam(r, caixa(abaixo))) && (abaixo ? cabeAcima : cabeAbaixo)) abaixo = !abaixo;
          const c = caixa(abaixo);
          rotulos.push(c);
          caixasOcupadas.push(c);
        }
        t.botao.classList.toggle('rotulo-abaixo', abaixo);
        t.botao.classList.toggle('rotulo-acima', !abaixo);
        t.botao.style.setProperty('--rotulo-dx', `${Math.round(dx)}px`);
      }
    }

    /* ---------------------------------------------------------- desenho */
    function desenhar() {
      if (!g || camada.hidden) return;
      const w = Math.round(area.clientWidth), h = Math.round(area.clientHeight);
      if (!w || !h) return;
      const e = Math.min(DPR_MAX, window.devicePixelRatio || 1);
      const cw = Math.round(w * e), ch = Math.round(h * e);
      if (canvas.width !== cw) canvas.width = cw;
      if (canvas.height !== ch) canvas.height = ch;
      ctx.setTransform(e, 0, 0, e, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (g.tipo === 'linha') desenharLinha(w, h);
      else desenharPartes(w, h);
    }

    function texto(t, x, y, o) {
      ctx.font = `${o.peso || 400} ${o.tamanho || 12}px ${FAMILIA}`;
      ctx.fillStyle = o.cor || cor.texto;
      ctx.textAlign = o.alinhar || 'left';
      ctx.textBaseline = o.base || 'middle';
      ctx.fillText(t, x, y);
    }
    function medir(t, tamanho, peso) { ctx.font = `${peso || 400} ${tamanho}px ${FAMILIA}`; return ctx.measureText(t).width; }
    // corta o texto com reticências para caber na largura
    function caber(t, max, tamanho, peso) {
      if (medir(t, tamanho, peso) <= max) return t;
      let s = t;
      while (s.length > 1 && medir(`${s}…`, tamanho, peso) > max) s = s.slice(0, -1);
      return `${s.trimEnd()}…`;
    }
    function caixaArredondada(x, y, w, h, r) {
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, r);
      else {
        ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
      }
    }

    function desenharLinha(w, h) {
      const serie = g.serie;
      const a0 = serie[0].ano, a1 = serie[serie.length - 1].ano;
      const valores = serie.map(p => p.valor);
      let vMin = Math.min(0, ...valores), vMax = Math.max(0, ...valores);
      if (vMax === vMin) vMax = vMin + 1;
      const marcas = h >= 150 ? 4 : h >= 100 ? 3 : 2;
      const passo = passoRedondo((vMax - vMin) / marcas);
      const topo = Math.ceil(vMax / passo) * passo, base = Math.floor(vMin / passo) * passo;
      const casasEixo = casasDoPasso(passo);
      const rotulosY = [];
      // cada marca é base + k × passo, arredondada nas casas do passo (somar 0,1 dez vezes não dá 1 em ponto flutuante)
      for (let k = 0; base + k * passo <= topo + passo / 2; k++) rotulosY.push(Number((base + k * passo).toFixed(casasEixo)));
      const esq = Math.ceil(Math.max(...rotulosY.map(v => medir(formatar(v, casasEixo), 12)))) + 12;
      // à direita, metade de um botão de toque (o último ponto pode ser tocável)
      const dir = 26, cima = 14, baixo = 22;
      const pw = Math.max(10, w - esq - dir), ph = Math.max(10, h - cima - baixo);
      const x = ano => esq + (a1 === a0 ? pw / 2 : ((ano - a0) / (a1 - a0)) * pw);
      const y = v => cima + ((topo - v) / (topo - base)) * ph;
      escala = { x, y, fundo: cima + ph };

      // grade e valores do eixo
      ctx.lineWidth = 1;
      for (const v of rotulosY) {
        const yy = Math.round(y(v)) + 0.5;
        ctx.strokeStyle = v === 0 ? cor.eixo : cor.grade;
        ctx.beginPath(); ctx.moveTo(esq, yy); ctx.lineTo(esq + pw, yy); ctx.stroke();
        texto(formatar(v, casasEixo), esq - 8, yy, { cor: cor.apagado, alinhar: 'right' });
      }
      // anos do eixo, por prioridade: os dos pontos tocáveis (a pessoa acha no eixo o ano de cada ponto, sem o ano
      // escrito ao lado dele), o primeiro e o último, e os do meio de "salto" em "salto". Um ano só entra se não
      // encostar num que já entrou. O primeiro e o último ficam alinhados à ponta; os outros, centrados no ano.
      const anosTocaveis = tocaveis.map(t => t.ano);
      const porAno = a1 === a0 ? pw : pw / (a1 - a0);
      const larguraAno = medir('0000', 12) + 14;
      let salto = 1;
      for (const s of [1, 2, 5, 10, 20, 25, 50, 100]) { salto = s; if (s * porAno >= larguraAno) break; }
      const alinhar = a => (a === a0 && a1 !== a0 ? 'left' : a === a1 && a1 !== a0 ? 'right' : 'center');
      const faixa = a => {
        const lw = medir(String(a), 12, 700), xx = x(a), al = alinhar(a);
        return al === 'left' ? [xx, xx + lw] : al === 'right' ? [xx - lw, xx] : [xx - lw / 2, xx + lw / 2];
      };
      const anosEixo = [];
      const tentar = (a, sempre) => {
        if (anosEixo.includes(a)) return;
        if (sempre) { anosEixo.push(a); return; }
        const [l, r] = faixa(a);
        if (anosEixo.some(b => { const [l2, r2] = faixa(b); return l < r2 + 10 && l2 < r + 10; })) return;
        anosEixo.push(a);
      };
      // os dos pontos tocáveis entram sempre (o validador já os põe a 1/5 do intervalo um do outro)
      anosTocaveis.forEach(a => tentar(a, true));
      tentar(a0); tentar(a1);
      for (let a = Math.ceil((a0 + 1) / salto) * salto; a < a1; a += salto) tentar(a);
      for (const a of anosEixo) {
        const xx = x(a), tocavel = anosTocaveis.includes(a), aceso = a === escolhido;
        ctx.strokeStyle = aceso ? cor.foco : tocavel ? cor.tocavel : cor.grade;
        ctx.lineWidth = tocavel ? 1.5 : 1;
        ctx.beginPath(); ctx.moveTo(Math.round(xx) + 0.5, cima + ph); ctx.lineTo(Math.round(xx) + 0.5, cima + ph + (tocavel ? 6 : 4)); ctx.stroke();
        // o ano do ponto escolhido vai numa pílula de tinta com letra branca: o destaque é de forma, não só de cor
        // (os outros anos tocáveis já são de tinta e em negrito)
        if (aceso) {
          const [l, r] = faixa(a);
          caixaArredondada(l - 6, cima + ph + 5, r - l + 12, 17, 8.5);
          ctx.fillStyle = cor.tinta;
          ctx.fill();
        }
        texto(String(a), xx, cima + ph + 13.5, { cor: aceso ? cor.papel : tocavel ? cor.texto : cor.apagado, peso: tocavel ? 700 : 400, alinhar: alinhar(a) });
      }
      ctx.lineWidth = 1;
      // guia tracejada do ponto escolhido até o ano dele no eixo
      const pe = escolhido != null ? serie.find(p => p.ano === escolhido) : null;
      if (pe) {
        const gx = Math.round(x(pe.ano)) + 0.5;
        ctx.save();
        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = cor.foco;
        ctx.globalAlpha = 0.7;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(gx, y(pe.valor) + 14); ctx.lineTo(gx, cima + ph); ctx.stroke();
        ctx.restore();
      }

      // a linha (se desenha da esquerda para a direita enquanto "progresso" < 1)
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, esq + pw * progresso + 6, h);
      ctx.clip();
      ctx.strokeStyle = cor.accent;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      serie.forEach((p, i) => { if (i) ctx.lineTo(x(p.ano), y(p.valor)); else ctx.moveTo(x(p.ano), y(p.valor)); });
      ctx.stroke();
      // os pontos da série: anel escuro e miolo azul
      for (const p of serie) {
        ctx.beginPath(); ctx.arc(x(p.ano), y(p.valor), 4, 0, Math.PI * 2); ctx.fillStyle = cor.anel; ctx.fill();
        ctx.beginPath(); ctx.arc(x(p.ano), y(p.valor), 2.6, 0, Math.PI * 2); ctx.fillStyle = cor.accent; ctx.fill();
      }
      ctx.restore();

      posicionarPontos();
      if (!revelado || progresso < 1) return;
      // destaques: ponto amarelo e caixa com "ano: valor" (e o rótulo do arquivo, em cima), onde não cobrir nada
      const ocupadas = caixasOcupadas.slice();
      for (const d of g.destaques) {
        const px = x(d.ano), py = y(d.valor);
        ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fillStyle = cor.tinta; ctx.fill();
        ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fillStyle = cor.aviso; ctx.fill();
        ocupadas.push({ x: px - 7, y: py - 7, w: 14, h: 14 });
      }
      for (const d of g.destaques) {
        const px = x(d.ano), py = y(d.valor);
        const linhaValor = `${d.ano}: ${formatar(d.valor, g.casas)}`;
        const linhas = d.rotulo ? [d.rotulo, linhaValor] : [linhaValor];
        const largura = Math.ceil(Math.max(...linhas.map((t, i) => medir(t, 12, i === linhas.length - 1 ? 700 : 400)))) + 14;
        const altura = linhas.length * 15 + 8;
        const opcoesPos = [
          [px - largura / 2, py - 12 - altura], [px - largura / 2, py + 12], [px + 12, py - altura / 2], [px - 12 - largura, py - altura / 2],
          [px + 10, py - 10 - altura], [px - 10 - largura, py - 10 - altura], [px + 10, py + 10], [px - 10 - largura, py + 10],
        ];
        let melhor = null, menor = Infinity;
        for (const [bx0, by0] of opcoesPos) {
          const bx = Math.max(2, Math.min(w - largura - 2, bx0)), by = Math.max(2, Math.min(h - altura - 2, by0));
          const c = { x: bx, y: by, w: largura, h: altura };
          const sobra = ocupadas.filter(o => cruzam(o, c)).length;
          if (sobra < menor) { menor = sobra; melhor = c; }
          if (!sobra) break;
        }
        ocupadas.push(melhor);
        ctx.fillStyle = cor.tinta;
        caixaArredondada(melhor.x, melhor.y, melhor.w, melhor.h, 7);
        ctx.fill();
        ctx.strokeStyle = cor.aviso; ctx.lineWidth = 1.5; ctx.stroke();
        linhas.forEach((t, i) => texto(t, melhor.x + 7, melhor.y + 4 + 7.5 + i * 15, {
          cor: i === linhas.length - 1 ? cor.papel : cor.aviso, peso: i === linhas.length - 1 ? 700 : 600, tamanho: 12,
        }));
      }
    }

    // listras da parte por diferença (traços de apoio sobre cinza claro), alinhadas à tela
    function listras(x0, y0, w0, h0) {
      ctx.save();
      ctx.beginPath(); ctx.rect(x0, y0, w0, h0); ctx.clip();
      ctx.fillStyle = cor.cinza; ctx.fillRect(x0, y0, w0, h0);
      ctx.strokeStyle = cor.cinzaBorda; ctx.lineWidth = 2;
      for (let k = x0 - h0; k < x0 + w0 + h0; k += 7) { ctx.beginPath(); ctx.moveTo(k, y0 + h0); ctx.lineTo(k + h0, y0); ctx.stroke(); }
      ctx.restore();
    }
    // o valor de uma parte, como vai escrito na legenda
    const valorDaParte = p => `${formatar(p.valor, g.casas)}${p.diferenca ? ' (diferença)' : ''}`;
    // quebra o nome em linhas que cabem na largura. Devolve null se uma palavra sozinha não cabe na linha (esse
    // jeito de escrever a legenda não serve: cortaria o nome)
    function quebrar(nome, max, tamanho) {
      const linhas = [];
      let atual = '';
      for (const palavra of String(nome).split(/\s+/).filter(Boolean)) {
        const junto = atual ? `${atual} ${palavra}` : palavra;
        if (medir(junto, tamanho) <= max) { atual = junto; continue; }
        if (medir(palavra, tamanho) > max) return null;
        if (atual) linhas.push(atual);
        atual = palavra;
      }
      if (atual) linhas.push(atual);
      return linhas.length ? linhas : [''];
    }
    // Os jeitos de escrever a legenda inteira (cor, nome completo e valor de cada parte), do melhor para o mais baixo:
    // uma coluna com letra de 13 px, uma coluna com letra de 12 px e duas colunas com letra de 12 px. O nome que não
    // cabe na linha continua na linha de baixo. Cada jeito diz a altura que ocupa; o jeito em que uma palavra do nome
    // não cabe na coluna fica de fora
    function legendas(larg, largura) {
      const jeitos = [{ colunas: 1, tamanho: 13, passo: 20 }, { colunas: 1, tamanho: 12, passo: 18 }];
      if (largura >= 300 && g.partes.length > 1) jeitos.push({ colunas: 2, tamanho: 12, passo: 16 });
      return jeitos.map(j => {
        const porColuna = Math.ceil(g.partes.length / j.colunas);
        const largColuna = (larg - (j.colunas - 1) * 14) / j.colunas;
        const itens = g.partes.map(p => {
          const v = valorDaParte(p);
          return { v, nome: quebrar(p.nome, largColuna - 18 - medir(v, j.tamanho, 700) - 8, j.tamanho) };
        });
        if (itens.some(it => !it.nome)) return null;
        // cada linha da legenda tem a altura do nome mais comprido dela (nas duas colunas)
        const alturas = [];
        for (let lin = 0; lin < porColuna; lin++) {
          let n = 1;
          for (let col = 0; col < j.colunas; col++) { const it = itens[col * porColuna + lin]; if (it) n = Math.max(n, it.nome.length); }
          alturas.push(j.passo + (n - 1) * (j.tamanho + 2));
        }
        return { ...j, porColuna, largColuna, itens, alturas, altura: alturas.reduce((s, a) => s + a, 0) };
      }).filter(Boolean);
    }
    // a altura mínima do desenho das partes: a barra, a escala (ou o vão) e a legenda mais baixa que mostra tudo
    function minimoDasPartes(w) {
      const jeitos = legendas(w - 24, w);
      if (!jeitos.length) return 60 + g.partes.length * 18;   // cartão estreito demais para a legenda inteira: o aperto
      return 8 + BARRA_MINIMA + (g.total != null ? 22 : 10) + Math.min(...jeitos.map(j => j.altura)) + 4;
    }
    function desenharPartes(w, h) {
      escala = null;
      const CORES = cor.partes;
      const partes = g.partes;
      const soma = partes.reduce((s, p) => s + p.valor, 0);
      const todo = g.total != null ? Math.max(g.total, soma) : soma;
      const m = 12;
      const larg = w - 2 * m;
      // A legenda vai inteira sempre que a altura dá (quem põe a camada no palco garante a altura de "altura()"): do
      // jeito melhor que couber com a barra de 32 px. O que sobra engorda a barra (40 px) e afasta as linhas.
      // Sem altura nem para o jeito mais baixo (palco de outro tamanho, que não devia acontecer), fica o aperto de
      // antes: a barra afina, a escala sai e a legenda vai em duas colunas, com os nomes cortados
      const fixo = g.total != null ? 22 : 10;
      const inteira = legendas(larg, w).find(j => 8 + BARRA_MINIMA + fixo + j.altura + 4 <= h) || null;
      const apertado = !inteira;
      const livre = inteira ? h - 8 - fixo - inteira.altura - 4 : 0;
      const alturaBarra = apertado ? 22 : livre >= 40 ? 40 : BARRA_MINIMA;
      const yb = apertado ? 4 : 8;
      // a escala embaixo da barra: 0 e o total (só quando o arquivo diz qual é o todo)
      const temEscala = g.total != null && !apertado;
      const yLeg = yb + alturaBarra + (temEscala ? 22 : apertado ? 4 : 10);
      let xx = m;
      let indiceCor = 0;
      const cores = partes.map(p => (p.diferenca ? null : CORES[indiceCor++ % CORES.length]));
      partes.forEach((p, i) => {
        const largura = (p.valor / todo) * larg * progresso;
        if (largura <= 0) return;
        const c = cores[i];
        if (c) { ctx.fillStyle = c; ctx.fillRect(xx, yb, largura, alturaBarra); }
        else listras(xx, yb, largura, alturaBarra);
        // o valor dentro da parte, quando cabe (letra escura sobre cor clara; sobre as listras, numa caixa escura)
        const v = formatar(p.valor, g.casas);
        const tv = medir(v, 13, 700);
        if (progresso >= 1 && largura >= tv + 10) {
          if (c) texto(v, xx + largura / 2, yb + alturaBarra / 2, { cor: cor.tinta, peso: 700, tamanho: 13, alinhar: 'center' });
          else {
            ctx.fillStyle = cor.tinta;
            caixaArredondada(xx + largura / 2 - tv / 2 - 4, yb + alturaBarra / 2 - 9, tv + 8, 18, 4); ctx.fill();
            texto(v, xx + largura / 2, yb + alturaBarra / 2, { cor: cor.papel, peso: 700, tamanho: 13, alinhar: 'center' });
          }
        }
        xx += largura;
        // fio de tinta entre as partes (parte de menos de 4 px fica sem fio, para não sumir debaixo dele)
        if (largura >= 4 && i < partes.length - 1) { ctx.fillStyle = cor.tinta; ctx.fillRect(xx - 1, yb, 2, alturaBarra); }
      });
      // contorno de tinta em volta do que já foi desenhado da barra: a parte clara não some no fundo creme
      if (xx > m) { ctx.strokeStyle = cor.tinta; ctx.lineWidth = 2; ctx.strokeRect(m, yb, xx - m, alturaBarra); }
      // o que falta até o total (sem parte por diferença): contorno tracejado, sem cor
      if (g.total != null && soma < g.total && progresso >= 1) {
        ctx.setLineDash([4, 3]); ctx.strokeStyle = cor.cinzaBorda; ctx.lineWidth = 1;
        ctx.strokeRect(xx + 0.5, yb + 0.5, m + larg - xx - 1, alturaBarra - 1);
        ctx.setLineDash([]);
      }
      if (temEscala) {
        texto('0', m, yb + alturaBarra + 10, { cor: cor.apagado, tamanho: 12 });
        texto(formatar(g.total, g.casasTotal), m + larg, yb + alturaBarra + 10, { cor: cor.apagado, tamanho: 12, alinhar: 'right' });
      }

      // legenda inteira: cor, nome completo e valor de cada parte
      if (inteira) {
        const j = inteira;
        // a altura que sobrou afasta as linhas, até 4 px cada
        const folga = Math.max(0, Math.min(4, Math.floor((h - yLeg - 4 - j.altura) / j.porColuna)));
        const topos = [];
        let yy = yLeg;
        for (const a of j.alturas) { topos.push(yy); yy += a + folga; }
        j.itens.forEach((it, i) => {
          const p = partes[i];
          const col = Math.floor(i / j.porColuna), lin = i % j.porColuna;
          const x0 = m + col * (j.largColuna + 14), meio = topos[lin] + (j.alturas[lin] + folga) / 2;
          const linhaNome = j.tamanho + 2, y1 = meio - ((it.nome.length - 1) * linhaNome) / 2;
          const c = cores[i];
          if (c) { ctx.fillStyle = c; ctx.fillRect(x0, y1 - 6, 12, 12); } else listras(x0, y1 - 6, 12, 12);
          ctx.strokeStyle = cor.tinta; ctx.lineWidth = 1.5; ctx.strokeRect(x0, y1 - 6, 12, 12);
          texto(it.v, x0 + j.largColuna, y1, { cor: p.diferenca ? cor.texto2 : cor.texto, peso: 700, tamanho: j.tamanho, alinhar: 'right' });
          it.nome.forEach((t, k) => texto(t, x0 + 18, y1 + k * linhaNome, { cor: cor.texto2, tamanho: j.tamanho }));
        });
        return;
      }
      // o aperto: uma coluna se couber na altura (18 px por linha ou mais), senão duas, com o nome cortado
      const disponivel = h - yLeg - 4;
      const umaColuna = partes.length * 18 <= disponivel || w < 300;
      const colunas = umaColuna ? 1 : 2;
      const porColuna = Math.ceil(partes.length / colunas);
      const passoLinha = Math.max(16, Math.min(22, Math.floor(disponivel / porColuna)));
      const tamanho = passoLinha >= 20 ? 13 : 12;
      const largColuna = (larg - (colunas - 1) * 14) / colunas;
      partes.forEach((p, i) => {
        const col = Math.floor(i / porColuna), lin = i % porColuna;
        const x0 = m + col * (largColuna + 14), y0 = yLeg + lin * passoLinha + passoLinha / 2;
        const c = cores[i];
        if (c) { ctx.fillStyle = c; ctx.fillRect(x0, y0 - 6, 12, 12); } else listras(x0, y0 - 6, 12, 12);
        ctx.strokeStyle = cor.tinta; ctx.lineWidth = 1.5; ctx.strokeRect(x0, y0 - 6, 12, 12);
        const v = valorDaParte(p);
        const tv = medir(v, tamanho, 700);
        texto(v, x0 + largColuna, y0, { cor: p.diferenca ? cor.texto2 : cor.texto, peso: 700, tamanho, alinhar: 'right' });
        texto(caber(p.nome, largColuna - 20 - tv - 8, tamanho), x0 + 18, y0, { cor: cor.texto2, tamanho });
      });
    }

    return {
      el: camada,
      mostrar, esconder, pontos, travar, marcar, revelar,
      get visivel() { return !camada.hidden && !!g; },
      altura() {
        if (!g || camada.hidden) return 0;
        const w = Math.round(area.clientWidth);
        if (!w) return 0;
        const desenho = g.tipo === 'linha' ? (tocaveis.length ? LINHA_TOCAVEL : LINHA_MINIMA) : minimoDasPartes(w);
        // as alturas de verdade (com fração) e 1 px de folga: o desenho não fica 1 px abaixo do mínimo por arredondamento
        return Math.ceil(cabeca.getBoundingClientRect().height + MARGEM_AREA + desenho + linha.getBoundingClientRect().height) + 1;
      },
      reservar(px) { camada.style.setProperty('--fichas-largura', `${px}px`); },
    };
  }

  window.LabGrafico = Object.freeze({ criar, formatar });
})();
