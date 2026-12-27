/*
 * Laboratório · Tocador de unidades: o palco de arte das cenas.
 *
 * Tela de cena com o campo "palco" (formato em LEIAME.md) troca o mapa por um cenário, com a Lia e o Rumo de corpo
 * inteiro e peças que se movem (navio, caminhão). O que existe, com arquivo, linha de chão e escala, está em
 * arte/palco.json; arte nova entra por lá, sem mexer aqui. Peça com "desenho" no catálogo é feita por pecas.js.
 *
 * Desenho: <img> (cenário, personagens, peça com "arquivo") e canvas pintado uma vez por tamanho (peça com "desenho",
 * pecas.js), movidos por "transform" do CSS (transição e animação). O navegador compõe esse movimento
 * fora do JavaScript, não há laço de animação nosso, e ele para sozinho com a aba escondida. Cada coisa do palco fica
 * numa camada do tamanho do palco, deslocada em % dela: 1% da camada é 1% do palco, em qualquer tamanho, sem medir nada.
 *
 * Posições em % do palco. A borda do cais e o chão ficam sempre na mesma altura do palco: o cenário é cortado em volta
 * da borda, então palco baixo perde céu e chão, não o cais. Quando o palco é tão baixo que os pés cairiam embaixo do
 * selo "simulação" e do botão "Fonte", a cena inteira sobe (ver medidas) e todo mundo encolhe.
 *
 * API: window.LabPalco
 *   medidas(w, h, cenario, proporcao) -> { quadro, escala, sobe, fundo }: em px, a altura do quadro dos personagens, quanto
 *                                      a cena sobe e a posição vertical do cenário; "escala" é a das peças
 *   lugar(pos, outra, largura)        -> { x, y } em % (resolve "esquerda" e "direita", fora do palco)
 *   criar(caixa, opcoes)              -> a camada, com:
 *     carregar(info)                  pede antes a arte de uma tela
 *     mostrar(info, { quem, momento, aoFalhar }) monta ou atualiza o palco; quem já está em cena continua em cena
 *     manter({ quem, momento })       o palco fica como está; mudam só o destaque e a pose
 *     reagir(momento)                 'certo' | 'errado' | 'comemora' | 'neutro'
 *     responder()                     move as peças que esperavam a resposta certa; Promise do fim do movimento
 *     esconder(), visivel()
 *     cobrir(sim), coberta()          a cena sai da vista e volta, sem ser desmontada (os cartões do fim da parte)
 *   opcoes = { catalogo, antesDe, reduzir: () => bool, pasta, novaImagem, avisar }
 *   "info" vem de LabNucleo.palcoDaTela.
 */
(function (raiz) {
  'use strict';

  const ENTRADA = 750;         // personagem que entra em cena
  const PASSO = 500;           // personagem ou peça que já estava em cena e muda de lugar sem "de"
  const PECA = 2500;           // peça com "de" e sem "duracao"
  const ACOMODA = 'cubic-bezier(.2, 1.2, .4, 1)';   // passa um pouco do lugar e volta
  const DESLIZA = 'cubic-bezier(.3, 0, .2, 1)';
  const ESTREITO = 480;        // até esta largura de palco (px), o recorte de celular do cenário
  // a faixa das fichas (selo, "Fonte") no pé do palco: botão de 44 px a 2 px da borda (unidade.css)
  const FICHAS = 46;
  // o que o pé desce além da linha do chão: 3 px do passo à frente, até 3,5 px do giro do recuo e 1 px de arredondamento
  const FOLGA = 8;
  // do pé ao ponto mais alto, em quadros: 0,927 (o corpo da Lia) mais 0,09 (o pulo da comemoração), vezes 1,06 (quem fala)
  const ALCANCE = 1.08;

  // O quadro do personagem tem "escala"% da altura do cenário como ele aparece (cenário largo encosta nos lados).
  // Chão (px): o menor entre "chao"% da altura e altura - FICHAS - FOLGA; a diferença é quanto a cena inteira sobe. O
  // quadro cabe entre o alto do palco e o chão, com o pulo. Cenário, peças e personagens sobem e encolhem juntos.
  function medidas(w, h, cenario, proporcao) {
    if (!(w > 0) || !(h > 0)) return { quadro: 0, escala: 1, sobe: 0, fundo: 0 };
    const altura = Math.max(w / (proporcao || 4 / 3), h);   // do cenário inteiro, com o que fica cortado
    const natural = altura * cenario.escala / 100;
    const chao = Math.min(h * cenario.chao / 100, h - FICHAS - FOLGA);
    const sobe = h * cenario.chao / 100 - chao;
    const quadro = Math.max(0, Math.min(natural, chao / ALCANCE));
    // a borda do cenário fica em "borda"% do palco, menos o que a cena sobe, sem descobrir o fundo
    const fundo = Math.max(h - altura, Math.min(0, (h - altura) * cenario.borda / 100 - sobe));
    return { quadro, escala: quadro / natural, sobe, fundo };
  }
  // "esquerda" e "direita" ficam fora do palco, na altura da outra ponta do movimento
  function lugar(pos, outra, largura) {
    if (typeof pos === 'object' && pos) return { x: pos.x, y: pos.y };
    const fora = largura / 2 + 2;
    return { x: pos === 'esquerda' ? -fora : 100 + fora, y: outra.y };
  }

  function criar(caixa, opcoes) {
    const cat = opcoes.catalogo;
    const pasta = opcoes.pasta || 'arte/';
    const reduzir = opcoes.reduzir || (() => false);
    const novaImagem = opcoes.novaImagem || (() => new Image());
    const avisar = opcoes.avisar || (m => console.warn(m));

    /* ------------------------------------------------------------ arte: cada arquivo é pedido uma vez só */
    const pedidos = new Map();   // arquivo -> Promise da imagem, ou de null
    function buscar(arquivo) {
      return new Promise(pronto => {
        const img = novaImagem();
        img.onload = () => pronto(img.naturalWidth > 0 ? img : null);
        img.onerror = () => pronto(null);
        img.src = pasta + arquivo;
      });
    }
    // arte que ainda não chegou ("faltam", no catálogo) nem é pedida: um 404 sairia em vermelho no console
    const faltam = new Set(cat.faltam || []);
    function pedir(arquivo) {
      if (pedidos.has(arquivo)) return pedidos.get(arquivo);
      const p = faltam.has(arquivo) ? Promise.resolve(null) : buscar(arquivo).then(img => {
        if (!img) avisar(`Palco: a arte ${pasta}${arquivo} não abriu. A tela segue sem ela.`);
        return img;
      });
      pedidos.set(arquivo, p);
      return p;
    }
    async function primeiro(lista) {
      for (const c of lista) { const img = await pedir(c.arquivo); if (img) return { ...c, img }; }
      return null;
    }
    // o cenário pedido e o de reserva: no palco estreito, os recortes de celular primeiro
    function fundos(id) {
      const ids = [id, cat.cenarios[id].reserva].filter(Boolean);
      const largos = ids.map(i => ({ id: i, arquivo: cat.cenarios[i].arquivo }));
      const estreito = caixa.getBoundingClientRect().width <= ESTREITO;
      return estreito ? ids.map(i => ({ id: i, arquivo: cat.cenarios[i].celular })).concat(largos) : largos;
    }
    const arquivoDaPose = (quem, pose) => (cat.personagens[quem].poses[pose] || cat.personagens[quem].poses[cat.personagens[quem].base]).arquivo;
    const poseDoMomento = (quem, momento) => (cat.personagens[quem].momentos || {})[momento] || cat.personagens[quem].base;

    function carregar(info) {
      primeiro(fundos(info.cenario));
      for (const p of info.pecas) if (cat.pecas[p.peca].arquivo) pedir(cat.pecas[p.peca].arquivo);
      for (const p of info.personagens) {
        const f = cat.personagens[p.quem];
        for (const pose of new Set([f.base, p.pose || f.base, ...Object.values(f.momentos || {})])) pedir(arquivoDaPose(p.quem, pose));
      }
    }

    /* ------------------------------------------------------------ camada */
    const novo = (tag, classe) => { const e = document.createElement(tag); e.className = classe; return e; };
    const imagem = classe => { const i = novo('img', classe); i.alt = ''; i.draggable = false; return i; };
    const el = novo('div', 'palco-cena');
    el.hidden = true;
    el.setAttribute('role', 'img');
    const fundo = imagem('palco-fundo');
    const mundo = novo('div', 'palco-mundo');   // tudo o que fica no cenário; sobe inteiro em palco baixo
    el.append(fundo, mundo);
    caixa.insertBefore(el, opcoes.antesDe || null);

    let pedido = 0;              // cada mostrar() ou esconder() invalida o que o anterior ainda ia fazer
    let atual = null;            // { info, quem }
    let montado = Promise.resolve();
    let cenario = null;          // { id, arquivo, img } à vista
    const atores = new Map();    // quem -> { quem, el, corpo, gesto, img, x, pose, emCena }
    const pecas = new Map();     // chave -> { info, el, corpo, ficha, desenho, emCena, pos, giro, parada }

    function medir() {
      if (el.hidden || !cenario) return;
      const r = el.getBoundingClientRect();
      const m = medidas(r.width, r.height, cat.cenarios[cenario.id], cenario.img.naturalWidth / cenario.img.naturalHeight);
      el.style.setProperty('--palco-quadro', `${m.quadro.toFixed(1)}px`);
      el.style.setProperty('--palco-escala', m.escala.toFixed(4));
      mundo.style.transform = `translateY(${(-m.sobe).toFixed(1)}px)`;
      fundo.style.objectPosition = `50% ${m.fundo.toFixed(1)}px`;
      medido = { largura: r.width, escala: m.escala };
      for (const q of pecas.values()) pintar(q);
    }
    let medido = { largura: 0, escala: 1 };
    const larguraDaPeca = q => medido.largura * q.ficha.largura / 100 * medido.escala;
    // peça desenhada: do tamanho que ela tem agora, na densidade da tela
    function pintar(q) {
      const w = larguraDaPeca(q);
      if (!q.desenho || !(w > 0)) return;
      q.corpo.style.height = `${(w / q.desenho.proporcao).toFixed(2)}px`;
      q.desenho.pintar(w, raiz.devicePixelRatio || 1);
    }
    if (typeof ResizeObserver === 'function') new ResizeObserver(medir).observe(el);
    if (raiz.addEventListener) raiz.addEventListener('resize', medir);   // também quando só a densidade da tela muda

    // leva a camada "e" ao lugar; ms = 0 (ou redução de movimento) põe direto
    function levar(e, pos, ms, curva) {
      const anda = ms > 0 && !reduzir();
      if (anda) void e.offsetWidth;   // o ponto de partida entra na conta antes de a transição começar
      e.style.transition = anda ? `transform ${ms}ms ${curva}` : 'none';
      e.style.transform = `translate(${pos.x}%, ${pos.y}%)`;
    }

    /* ------------------------------------------------------------ personagens */
    const chao = () => cat.cenarios[cenario.id].chao;
    function criarAtor(quem) {
      const a = { quem, el: novo('div', 'palco-camada'), corpo: novo('div', 'palco-ator'), gesto: novo('div', 'palco-gesto'), img: imagem('palco-corpo'), x: 50, pose: null, emCena: false };
      a.el.hidden = true;
      a.gesto.append(a.img);
      a.corpo.append(a.gesto);
      a.el.append(a.corpo);
      mundo.append(a.el);
      atores.set(quem, a);
      return a;
    }
    // troca a pose quando a imagem dela estiver pronta; sem o arquivo, fica (ou volta) a pose-base. Vale o último pedido
    function posar(a, pose) {
      a.pose = pose;
      const f = cat.personagens[a.quem];
      const usar = p => pedir(arquivoDaPose(a.quem, p)).then(img => (img ? { img, p } : null));
      return usar(pose).then(r => r || (pose === f.base ? null : usar(f.base))).then(r => {
        if (!r || a.pose !== pose || atores.get(a.quem) !== a) return;
        if (a.img.getAttribute('src') !== r.img.src) a.img.src = r.img.src;
        a.img.style.setProperty('--pe', String((f.poses[r.p] || f.poses[f.base]).pe / 100));
        if (!a.emCena) entrar(a);
      });
    }
    // primeira vez em cena: vem de fora, pelo lado mais perto do lugar dele
    function entrar(a) {
      a.emCena = true;
      a.el.hidden = false;
      levar(a.el, { x: a.x < 50 ? -30 : 130, y: chao() }, 0);
      levar(a.el, { x: a.x, y: chao() }, ENTRADA, ACOMODA);
    }
    function destacar(quem) {
      const alguem = atores.has(quem);
      for (const a of atores.values()) {
        a.el.dataset.papel = !alguem ? '' : a.quem === quem ? 'fala' : 'ouve';
        a.el.style.zIndex = String(Math.round(chao()) + (a.quem === quem ? 1 : 0));
      }
    }
    // quem reage: quem fala na tela; sem ninguém falando, todos
    const emDestaque = quem => (atores.has(quem) ? [atores.get(quem)] : [...atores.values()]);
    function fazerGesto(a, classe) {
      a.gesto.className = 'palco-gesto';
      void a.gesto.offsetWidth;
      a.gesto.className = `palco-gesto ${classe}`;
    }

    /* ------------------------------------------------------------ peças */
    function porPeca(p) {
      let q = pecas.get(p.chave);
      if (q) { q.info = p; if (q.emCena) situar(q, false); return; }
      const ficha = cat.pecas[p.peca];
      q = { info: p, el: novo('div', 'palco-camada'), corpo: novo('div', 'palco-peca'), ficha, desenho: null, emCena: false, pos: null, giro: 0, parada: 0 };
      q.el.hidden = true;
      q.corpo.style.setProperty('--largura', `${ficha.largura}%`);
      if (ficha.movimento) q.corpo.dataset.movimento = ficha.movimento;
      q.el.append(q.corpo);
      mundo.append(q.el);
      pecas.set(p.chave, q);
      const chegar = (pe, ...nos) => {
        q.corpo.style.setProperty('--pe', `${-pe}%`);
        q.corpo.append(...nos);
        q.emCena = true;
        q.el.hidden = false;
        pintar(q);
        situar(q, true);
      };
      if (ficha.desenho) {
        q.desenho = raiz.LabPecas ? raiz.LabPecas.criar(ficha.desenho) : null;
        if (q.desenho) chegar(q.desenho.pe, ...q.desenho.nos);
        else avisar(`Palco: não há desenho "${ficha.desenho}" (pecas.js). A tela segue sem ele.`);
        return;
      }
      pedir(ficha.arquivo).then(img => {
        if (!img || pecas.get(p.chave) !== q) return;
        const figura = imagem('palco-figura');
        figura.src = img.src;
        chegar(ficha.pe, figura);
      });
    }
    const ponto = (q, qual) => lugar(q.info[qual], q.info[qual === 'de' ? 'para' : 'de'], q.ficha.largura);
    const mesmo = (a, b) => !!a && a.x === b.x && a.y === b.y;
    // leva a peça; a roda gira junto, com o mesmo tempo e a mesma curva, o que a peça andou dividido pelo raio
    function mover(q, pos, ms) {
      const anda = ms > 0 && !reduzir();
      const passo = q.pos ? pos.x - q.pos.x : 0;
      q.pos = pos;
      levar(q.el, pos, ms, DESLIZA);
      clearTimeout(q.parada);
      q.corpo.classList.toggle('andando', anda);
      if (anda) q.parada = setTimeout(() => q.corpo.classList.remove('andando'), ms);
      if (!q.desenho || !q.desenho.rodas.length) return;
      const raio = q.desenho.raio * larguraDaPeca(q);
      if (anda && raio > 0) q.giro += passo / 100 * medido.largura / raio * (q.info.espelhar ? -1 : 1);
      for (const r of q.desenho.rodas) {
        r.style.transition = anda ? `transform ${ms}ms ${DESLIZA}` : 'none';
        r.style.transform = `rotate(${q.giro.toFixed(3)}rad)`;
      }
    }
    // começo da tela: a peça parte (ou espera a resposta) no "de"; sem "de", vai ao lugar, direto se acabou de entrar.
    // Quem já está lá, ou ainda a caminho de lá, segue como estava: passar de tela depressa não apressa o navio
    function situar(q, entrou) {
      const p = q.info;
      q.corpo.style.setProperty('--lado', p.espelhar ? '-1' : '1');
      q.el.style.zIndex = String(Math.round(ponto(q, 'para').y));
      const comeco = ponto(q, p.de ? 'de' : 'para');
      if (!mesmo(q.pos, comeco)) mover(q, comeco, p.de || entrou ? 0 : PASSO);
      if (p.de && (p.quando === 'inicio' || q.solta)) mover(q, ponto(q, 'para'), p.duracao || PECA);
    }
    function responder() {
      const meu = pedido;
      return montado.then(() => {
        if (meu !== pedido) return undefined;
        let fim = 0;
        for (const q of pecas.values()) {
          if (q.info.quando !== 'certo' || !q.info.de) continue;
          q.solta = true;   // se a imagem ainda está a caminho, a peça já entra andando
          if (!q.emCena) continue;
          mover(q, ponto(q, 'para'), q.info.duracao || PECA);
          fim = Math.max(fim, q.info.duracao || PECA);
        }
        descrever();   // a peça que entrou passa a ser dita
        return fim && !reduzir() ? new Promise(r => setTimeout(r, fim)) : undefined;
      });
    }

    /* ------------------------------------------------------------ o palco */
    // o que o leitor de tela lê: a descrição da tela, ou o cenário, quem está em cena e as peças que apareceram
    function descrever() {
      if (!atual || !cenario) return;
      if (atual.info.descricao) { el.setAttribute('aria-label', `Cena: ${atual.info.descricao}`); return; }
      const gente = [...atores.values()].filter(a => a.emCena).map(a => cat.personagens[a.quem].nome);
      const coisas = new Map();
      // peça que espera a resposta certa fora do palco não é dita antes: o texto não pode entregar a resposta
      const espera = q => q.info.quando === 'certo' && typeof q.info.de === 'string' && !q.solta;
      for (const q of pecas.values()) if (q.emCena && !espera(q)) coisas.set(q.ficha.nome, true);
      const e = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}` : l[0]);
      el.setAttribute('aria-label', [`Cena: ${cat.cenarios[cenario.id].nome}.`, gente.length ? `Em cena: ${e(gente)}.` : '',
        coisas.size ? `Também aparece: ${e([...coisas.keys()])}.` : ''].filter(Boolean).join(' '));
    }
    function mostrar(info, { quem = null, momento = 'neutro', aoFalhar } = {}) {
      const meu = ++pedido;
      atual = { info, quem };
      el.hidden = false;
      el.setAttribute('aria-label', 'Cena.');
      montado = primeiro(fundos(info.cenario)).then(f => {
        if (meu !== pedido) return undefined;
        if (!f) { esconder(); if (aoFalhar) aoFalhar(); return undefined; }
        cenario = f;
        if (fundo.getAttribute('src') !== f.img.src) fundo.src = f.img.src;
        el.classList.add('pronta');
        medir();
        const ficam = new Set(info.personagens.map(p => p.quem)), chaves = new Set(info.pecas.map(p => p.chave));
        for (const [k, a] of atores) if (!ficam.has(k)) { a.el.remove(); atores.delete(k); }
        for (const [k, q] of pecas) if (!chaves.has(k)) { q.el.remove(); pecas.delete(k); }
        const esperas = [];
        for (const p of info.personagens) {
          const a = atores.get(p.quem) || criarAtor(p.quem);
          a.x = p.x;
          a.el.style.setProperty('--tras', p.x < 50 ? '-1' : '1');   // o lado para onde recua no erro
          a.gesto.className = 'palco-gesto';
          if (a.emCena) levar(a.el, { x: a.x, y: chao() }, PASSO, DESLIZA);
          esperas.push(posar(a, p.pose || (p.quem === quem ? poseDoMomento(p.quem, momento) : cat.personagens[p.quem].base)));
        }
        for (const q of pecas.values()) q.solta = false;
        for (const p of info.pecas) { porPeca(p); if (cat.pecas[p.peca].arquivo) esperas.push(pedir(cat.pecas[p.peca].arquivo)); }
        destacar(quem);
        descrever();
        Promise.all(esperas).then(() => { if (meu === pedido) descrever(); });
        return undefined;
      });
      return montado;
    }
    function manter({ quem = null, momento = 'neutro' } = {}) {
      if (!atual || !cenario) return;
      atual.quem = quem;
      destacar(quem);
      for (const a of atores.values()) posar(a, !quem || a.quem === quem ? poseDoMomento(a.quem, momento) : cat.personagens[a.quem].base);
    }
    const GESTOS = { certo: 'pula', errado: 'recua', comemora: 'comemora' };
    function reagir(momento) {
      if (!atual || !cenario) return;
      for (const a of momento === 'comemora' ? atores.values() : emDestaque(atual.quem)) {
        posar(a, poseDoMomento(a.quem, momento));
        if (GESTOS[momento]) fazerGesto(a, GESTOS[momento]);
      }
    }
    function esconder() {
      pedido++;
      atual = null;
      cenario = null;
      montado = Promise.resolve();
      for (const x of [...atores.values(), ...pecas.values()]) x.el.remove();
      atores.clear();
      pecas.clear();
      el.hidden = true;
      el.classList.remove('pronta');
    }

    // A cena sai da vista sem ser desmontada (quem está nela continua lá) e volta como estava: no fim da parte, um
    // cartão da recapitulação pode pôr no lugar o desenho ou o mapa da tela dele. "visivel" continua valendo: a cena
    // está montada; "coberta" diz se ela está fora da vista por isso
    function cobrir(sim) { if (atual) el.hidden = !!sim; }

    return { el, carregar, mostrar, manter, reagir, responder, esconder, cobrir, visivel: () => !!atual, coberta: () => !!atual && el.hidden };
  }

  raiz.LabPalco = Object.freeze({ criar, medidas, lugar });
})(typeof window !== 'undefined' ? window : globalThis);
