/*
 * Laboratório · A turma: os cinco personagens (Bia, Cara, Tuca, Piter e Uni) no tocador e na trilha.
 *
 * Quem aparece em cada tela, e com que roupa, é dado da unidade (campo "turma", ver LEIAME.md); aqui fica só o que
 * existe de cada um: os rostos (arte/turma/<quem>-<expressao>.png) e as roupas de época (arte/epoca/<quem>-<roupa>-360.png).
 * A roupa de época tem um rosto só: com ela, a reação é só o movimento. Quem não tem a roupa pedida fica com a de sempre.
 *
 * PNG, nunca SVG (o Samsung Internet repinta SVG). O <img> só entra na tela depois que o arquivo carregou: sem o
 * arquivo, cai para o rosto neutro e, sem ele também, o personagem some ("aoFalhar"), sem ícone quebrado.
 * O desenho é decorativo (aria-hidden, alt vazio): quem fala está escrito no texto.
 *
 * Sem DOM (validar-unidade.mjs), só "catalogo", "tem" e "temRoupa" fazem sentido.
 */
(function (raiz) {
  'use strict';

  const EXPRESSOES = ['neutro', 'pensando', 'acertou', 'errou'];
  const catalogo = {
    bia: { nome: 'Bia', expressoes: EXPRESSOES, roupas: ['mesopotamia', 'lidia', 'atenas', 'rio-1808', 'alemanha-1923'] },
    tuca: { nome: 'Tuca', expressoes: EXPRESSOES, roupas: ['mesopotamia', 'lidia', 'atenas', 'rio-1808', 'alemanha-1923'] },
    cara: { nome: 'Cara', expressoes: EXPRESSOES, roupas: ['lidia'] },
    piter: { nome: 'Piter', expressoes: EXPRESSOES, roupas: ['alemanha-1923'] },
    uni: { nome: 'Uni', expressoes: ['acertou'], roupas: ['atenas'] },
  };
  const tem = quem => typeof quem === 'string' && Object.prototype.hasOwnProperty.call(catalogo, quem);
  const temRoupa = (quem, roupa) => tem(quem) && catalogo[quem].roupas.includes(roupa);

  // a pose do tocador -> o rosto (personagens/expressoes/LEIAME.md)
  const ROSTO = { neutro: 'neutro', pensando: 'pensando', certo: 'acertou', errado: 'errou', comemora: 'acertou' };
  const pasta = raiz.document && raiz.document.currentScript ? new URL('arte/', raiz.document.currentScript.src).href : 'arte/';
  function arquivo(quem, pose, roupa) {
    if (temRoupa(quem, roupa)) return `${pasta}epoca/${quem}-${roupa}-360.png`;
    const rostos = catalogo[quem].expressoes;
    return `${pasta}turma/${quem}-${rostos.includes(ROSTO[pose]) ? ROSTO[pose] : rostos[0]}.png`;
  }

  // cada arquivo carrega uma vez, num Image fora da tela, e guarda se deu certo
  const imagens = new Map();   // endereço -> { estado: 'carregando' | 'ok' | 'falhou', avisar: [] }
  function carregar(url) {
    if (imagens.has(url)) return imagens.get(url);
    const a = { estado: 'carregando', avisar: [], img: new Image() };
    imagens.set(url, a);
    const pronto = ok => { a.estado = ok && a.img.naturalWidth > 0 ? 'ok' : 'falhou'; a.avisar.splice(0).forEach(f => f()); };
    a.img.onload = () => pronto(true);
    a.img.onerror = () => pronto(false);
    a.img.src = url;
    return a;
  }
  // chama f(true | false) quando o arquivo carregar ou falhar; já, se isso já aconteceu
  function quando(url, f) {
    const a = carregar(url);
    if (a.estado === 'carregando') a.avisar.push(() => f(a.estado === 'ok')); else f(a.estado === 'ok');
  }

  /* boneco(quem, { pose, roupa, classe, aoFalhar }) -> <div class="boneco">, ou null se "quem" não existe */
  function boneco(quem, op) {
    if (!tem(quem)) return null;
    const o = op || {};
    const d = document.createElement('div');
    d.className = `boneco${o.classe ? ` ${o.classe}` : ''}`;
    d.dataset.quem = quem;
    if (temRoupa(quem, o.roupa)) d.dataset.roupa = o.roupa;
    d.setAttribute('aria-hidden', 'true');
    d.aoFalhar = o.aoFalhar || null;
    vestir(d, o.pose || 'neutro');
    return d;
  }
  // põe o rosto da pose (ou a roupa). Só vale o último pedido: imagem atrasada não desfaz uma resposta rápida
  let pedidos = 0;
  function vestir(d, pose) {
    const quem = d.dataset.quem, meu = String(++pedidos);
    d.dataset.pedido = meu;
    const tentar = fila => {
      if (d.dataset.pedido !== meu) return;
      if (!fila.length) {
        if (d.querySelector('img')) return;   // fica o rosto que já está à vista
        d.hidden = true;
        if (d.aoFalhar && d.isConnected) d.aoFalhar();   // quem já saiu da tela não mexe no que veio depois
        return;
      }
      const url = fila[0];
      quando(url, ok => {
        if (d.dataset.pedido !== meu) return;
        if (!ok) { tentar(fila.slice(1)); return; }
        d.classList.toggle('de-epoca', url.includes('/epoca/'));
        let img = d.querySelector('img');
        if (!img) { img = document.createElement('img'); img.alt = ''; img.draggable = false; d.append(img); }
        if (img.getAttribute('src') !== url) img.src = url;
      });
    };
    tentar([...new Set([arquivo(quem, pose, d.dataset.roupa), arquivo(quem, pose), arquivo(quem, 'neutro')])]);
  }
  // muda o rosto e faz um movimento curto ("pula", "balanca" ou "vibra": unidade.css, que os tira com menos movimento)
  function trocar(d, pose, movimento) {
    vestir(d, pose);
    d.classList.remove('pula', 'balanca', 'vibra');
    if (!movimento) return;
    void d.offsetWidth;
    d.classList.add(movimento);
  }
  // busca já o que a parte vai usar: a troca de rosto na resposta não pisca
  function preparar(quem, roupa) {
    if (!tem(quem)) return;
    for (const pose of ['neutro', 'pensando', 'certo', 'errado']) carregar(arquivo(quem, pose, roupa));
  }

  raiz.LabTurma = { catalogo, tem, temRoupa, arquivo, boneco, trocar, preparar };
})(typeof window !== 'undefined' ? window : globalThis);
