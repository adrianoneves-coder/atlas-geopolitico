// A página decide quando abrir, salvar a primeira visita e iniciar a missão.
(function () {
  'use strict';

  const imagens = new URL('img/', document.currentScript.src);
  const duracao = 8000;
  const cenas = [
    ['neutro', 'O globo é seu controle.', 'Eu sou o Rumo. Toque num país ou busque pelo nome. Confira sua escolha antes de confirmar.'],
    ['pensando', 'Uma missão em 3 minutos.', 'Esse é o tempo aproximado. Se errar, você vê a explicação e a pergunta volta no fim.'],
    ['neutro', 'Todo número tem fonte.', 'Abra “De onde vem isso?” para conferir a fonte e o ano do dado. Vamos à primeira missão?']
  ];
  let encerrar;

  function parar() {
    if (encerrar) encerrar('interrompida');
  }

  function tocar(elemento, opcoes = {}) {
    if (!(elemento instanceof HTMLElement) || !elemento.isConnected) {
      throw new TypeError('Informe um elemento presente na página.');
    }
    parar();
    const preferencia = window.matchMedia('(prefers-reduced-motion: reduce)');
    // A trilha é silenciosa inclusive com som habilitado.
    let reduzida = Boolean(opcoes.reduzida || preferencia.matches);
    let cena = 0;
    let relogio;
    let inicio;
    let restante = duracao;
    let pausada = false;
    const eventos = new AbortController();
    const ouvir = { signal: eventos.signal };
    const tela = document.createElement('dialog');
    tela.className = 'atlas-abertura';
    tela.setAttribute('aria-label', 'Boas-vindas ao Atlas');
    tela.lang = 'pt-BR';
    tela.innerHTML = `
      <div class="aa-palco">
        <div class="aa-topo">
          <span class="aa-marca">
            <svg aria-hidden="true" viewBox="0 0 32 32"><circle cx="16" cy="16" r="13"/><ellipse cx="16" cy="16" rx="6" ry="13"/><path d="M3 16h26M6 8q10 5 20 0M6 24q10-5 20 0"/></svg>
            Atlas <span>· Jogo</span>
          </span>
          <button type="button" class="aa-pular" autofocus>Pular
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 5 9 7-9 7zM19 5v14"/></svg>
          </button>
        </div>
        <div class="aa-centro">
          <div class="aa-guia" aria-hidden="true">
            <svg class="aa-mapa" viewBox="0 0 320 320">
              <circle cx="160" cy="160" r="124"/>
              <g transform="rotate(-22 160 160)">
                <ellipse cx="160" cy="160" rx="62" ry="124"/>
                <path d="M36 160h248M160 36v248M53 98q107 32 214 0M53 222q107-32 214 0"/>
              </g>
              <circle class="aa-escala" cx="160" cy="160" r="143" pathLength="180"/>
              <path class="aa-eixos" d="M160 6v19m0 270v19M6 160h19m270 0h19"/>
              <g class="aa-rota"><path d="M28 220A145 145 0 0 1 227 31" pathLength="100"/><circle cx="227" cy="31" r="4"/></g>
            </svg>
            <img alt="" width="200" height="200">
          </div>
          <div class="aa-conteudo">
            <div class="aa-etapa"><span>Rumo</span><span class="aa-numero"></span></div>
            <div class="aa-fala" aria-live="polite" aria-atomic="true"></div>
            <div class="aa-acoes">
              <button type="button" class="aa-avancar"><span></span>
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>
              </button>
              <button type="button" class="aa-pausa">Pausar</button>
            </div>
          </div>
        </div>
        <div class="aa-progresso" aria-hidden="true"></div>
      </div>`;
    const buscar = seletor => tela.querySelector(seletor);
    const pular = buscar('.aa-pular');
    const pausa = buscar('.aa-pausa');
    const avancar = buscar('.aa-avancar');
    const fala = buscar('.aa-fala');
    const retrato = buscar('img');
    const progresso = buscar('.aa-progresso');
    const barras = cenas.map(() => progresso.appendChild(document.createElement('span')));
    tela.style.setProperty('--aa-tempo', duracao + 'ms');
    tela.classList.toggle('aa-estatica', reduzida);
    pausa.hidden = reduzida;

    return new Promise(resolve => {
      function finalizar(resultado) {
        if (encerrar !== finalizar) return;
        encerrar = undefined;
        clearTimeout(relogio);
        eventos.abort();
        tela.close();
        tela.remove();
        resolve(resultado);
      }

      function contar() {
        inicio = performance.now();
        relogio = setTimeout(proxima, restante);
      }

      function mostrar() {
        const [pose, titulo, texto] = cenas[cena];
        const cabecalho = document.createElement('h2');
        const corpo = document.createElement('p');
        cabecalho.textContent = titulo;
        corpo.textContent = texto;
        fala.replaceChildren(cabecalho, corpo);
        retrato.src = new URL('guia-' + pose + '.png', imagens).href;
        buscar('.aa-numero').textContent = (cena + 1) + ' / ' + cenas.length;
        buscar('.aa-avancar span').textContent = cena === cenas.length - 1 ? 'Começar missão' : 'Continuar';
        barras.forEach((barra, i) => {
          barra.className = i === cena ? 'aa-atual' : i < cena ? 'aa-feita' : '';
        });
        restante = duracao;
        if (!reduzida && !pausada) contar();
      }

      function proxima() {
        clearTimeout(relogio);
        if (++cena === cenas.length) finalizar('terminada');
        else mostrar();
      }

      function alternarPausa() {
        if (reduzida) return;
        pausada = !pausada;
        tela.classList.toggle('aa-pausada', pausada);
        pausa.textContent = pausada ? 'Retomar' : 'Pausar';
        if (pausada) {
          clearTimeout(relogio);
          restante = Math.max(0, restante - (performance.now() - inicio));
        } else contar();
      }

      pular.addEventListener('click', () => finalizar('pulada'), ouvir);
      tela.addEventListener('cancel', evento => {
        evento.preventDefault();
        finalizar('pulada');
      }, ouvir);
      avancar.addEventListener('click', proxima, ouvir);
      pausa.addEventListener('click', alternarPausa, ouvir);
      preferencia.addEventListener('change', evento => {
        if (!evento.matches || reduzida) return;
        reduzida = true;
        clearTimeout(relogio);
        tela.classList.add('aa-estatica');
        if (document.activeElement === pausa) avancar.focus();
        pausa.hidden = true;
      }, ouvir);
      elemento.appendChild(tela);
      encerrar = finalizar;
      tela.showModal();
      mostrar();
    });
  }

  window.AtlasAbertura = { tocar, parar };
})();
