/*
 * Laboratório · Tocador de unidades: sons de acerto, de erro, de revelação e de fim de parte, feitos no navegador
 * (Web Audio: osciladores com envelope curto), sem arquivo de áudio. Mesma técnica de atlas/jogo/som.js, sem
 * importar o arquivo: o laboratório é autocontido.
 *
 * O contexto de áudio só é criado no primeiro gesto da pessoa (toque, clique ou tecla). Sem Web Audio, segue calado,
 * sem erro no console. A escolha de som ligado ou desligado vale até fechar a página (o laboratório não guarda nada).
 *
 * Botão de silenciar: #som, no topo. Rótulo acessível fixo ("Som"); aria-pressed diz se o som está ligado.
 *
 * API: window.LabSom
 *   tocar('certo' | 'errado' | 'revela' | 'fim')
 *   ligado()
 */
(function () {
  'use strict';

  const VOLUME = 0.14;
  let ligadoAgora = true;
  let ctx = null, saida = null, recusado = false;

  function liberar() {
    if (recusado) return;
    // só com gesto que o navegador aceita (Esc e Tab, por exemplo, não contam): sem isso, aviso no console
    if (navigator.userActivation && !navigator.userActivation.isActive) return;
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { recusado = true; return; }
        ctx = new AC();
        saida = ctx.createGain();
        saida.gain.value = VOLUME;
        const filtro = ctx.createBiquadFilter();
        filtro.type = 'lowpass';
        filtro.frequency.value = 2600;
        saida.connect(filtro);
        filtro.connect(ctx.destination);
      }
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        const p = ctx.resume();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    } catch { recusado = true; ctx = null; }
  }
  for (const tipo of ['pointerup', 'click', 'keyup', 'touchend']) document.addEventListener(tipo, liberar, { capture: true, passive: true });

  function nota(freq, inicio, duracao, onda, volume, freqFinal) {
    const t0 = ctx.currentTime + inicio;
    const osc = ctx.createOscillator(), env = ctx.createGain();
    osc.type = onda;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqFinal) osc.frequency.exponentialRampToValueAtTime(freqFinal, t0 + duracao);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(volume, t0 + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + duracao);
    osc.connect(env);
    env.connect(saida);
    osc.start(t0);
    osc.stop(t0 + duracao + 0.03);
  }
  const SONS = {
    certo: () => { nota(523.25, 0, 0.16, 'triangle', 0.9); nota(783.99, 0.1, 0.24, 'triangle', 0.9); },
    errado: () => { nota(220, 0, 0.32, 'sine', 1, 185); },
    revela: () => { nota(659.25, 0, 0.22, 'sine', 0.7); },
    fim: () => { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => nota(f, i * 0.09, i === 3 ? 0.4 : 0.2, 'triangle', 0.8)); },
  };
  function tocar(qual) {
    if (!ligadoAgora || !Object.prototype.hasOwnProperty.call(SONS, qual) || !ctx || recusado) return;
    try {
      if (ctx.state === 'suspended') return;
      SONS[qual]();
    } catch { /* sem som, sem erro */ }
  }

  const botao = document.getElementById('som');
  function desenharBotao() {
    if (!botao) return;
    botao.setAttribute('aria-pressed', String(ligadoAgora));
    botao.setAttribute('aria-label', 'Som');
    botao.title = ligadoAgora ? 'Som ligado' : 'Som desligado';
    botao.classList.toggle('desligado', !ligadoAgora);
  }
  if (botao) botao.addEventListener('click', () => {
    ligadoAgora = !ligadoAgora;
    desenharBotao();
    if (ligadoAgora) { liberar(); tocar('certo'); }
  });
  desenharBotao();

  window.LabSom = Object.freeze({ tocar, ligado: () => ligadoAgora });
})();
