/*
 * Atlas · Jogo: sons de acerto, de erro e de fim de missão, feitos no próprio navegador (Web Audio: osciladores
 * com envelope curto), sem arquivo de áudio. Volume baixo e notas curtas: acerto com duas notas subindo, erro com
 * uma nota grave e macia, fim de missão com um arpejo curto.
 *
 * O contexto de áudio só é criado no primeiro gesto da pessoa (toque, clique ou tecla). Sem Web Audio, ou com o
 * navegador recusando, o jogo segue calado, sem erro no console.
 *
 * A escolha de som ligado ou desligado fica na seção "som" do estado do jogo (AtlasJogo.estado, chave atlas.jogo):
 * { "ligado": true | false }, padrão ligado. Valor inválido cai no padrão.
 *
 * Botão de silenciar: #missao-som, no cabeçalho da missão (index.html). O rótulo acessível é fixo ("Som") e
 * aria-pressed diz se o som está ligado (true) ou não; o ícone muda e o title diz "Som ligado" ou "Som desligado".
 *
 * API: window.AtlasJogoSom
 *   tocar('certo' | 'errado' | 'fim')   toca o som, se estiver ligado e o áudio já tiver sido liberado.
 *   ligado()                            true se o som está ligado.
 *   alternar()                          liga ou desliga, guarda a escolha e devolve o novo valor.
 *
 * Carrega depois de jogo.js (usa AtlasJogo.estado) e antes de abertura.js (que espera todas as seções registradas).
 */
(function () {
  'use strict';

  const SECAO = 'som';
  const PADRAO = { ligado: true };
  const VOLUME = 0.14;   // ganho geral: discreto
  const Jogo = window.AtlasJogo;
  const estado = Jogo && Jogo.estado;

  const validar = v => v && typeof v === 'object' && !Array.isArray(v) && typeof v.ligado === 'boolean' ? { ligado: v.ligado } : undefined;
  let registrada = false;
  if (estado) { try { estado.registrar(SECAO, validar, PADRAO); registrada = true; } catch (e) { console.error(e); } }
  let naMemoria = PADRAO.ligado;   // sem estado (não deveria acontecer): vale só até fechar a página
  function ligado() {
    if (!registrada) return naMemoria;
    try { return estado.ler(SECAO).ligado !== false; } catch { return naMemoria; }
  }

  /* ------------------------------------------------------------ áudio */
  let ctx = null, saida = null, recusado = false;
  function liberar() {
    if (recusado) return;
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { recusado = true; return; }
        ctx = new AC();
        saida = ctx.createGain();
        saida.gain.value = VOLUME;
        // filtro passa-baixa: tira o brilho áspero dos osciladores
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
  // o primeiro gesto libera o áudio (e cada gesto o reanima, se o navegador o suspendeu)
  for (const tipo of ['pointerdown', 'keydown', 'touchend']) document.addEventListener(tipo, liberar, { capture: true, passive: true });

  // Uma nota: frequência, começo (s, a partir de agora), duração (s), forma da onda, volume relativo e deslize final.
  function nota(freq, inicio, duracao, onda, volume, freqFinal) {
    const t0 = ctx.currentTime + inicio;
    const osc = ctx.createOscillator(), env = ctx.createGain();
    osc.type = onda;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqFinal) osc.frequency.exponentialRampToValueAtTime(freqFinal, t0 + duracao);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(volume, t0 + 0.015);          // ataque curto, sem estalo
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + duracao);        // cai macio
    osc.connect(env);
    env.connect(saida);
    osc.start(t0);
    osc.stop(t0 + duracao + 0.03);
  }
  const SONS = {
    // duas notas subindo (dó e sol)
    certo: () => { nota(523.25, 0, 0.16, 'triangle', 0.9); nota(783.99, 0.1, 0.24, 'triangle', 0.9); },
    // uma nota grave e macia, descendo um pouco
    errado: () => { nota(220, 0, 0.32, 'sine', 1, 185); },
    // arpejo curto (dó, mi, sol, dó)
    fim: () => { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => nota(f, i * 0.09, i === 3 ? 0.4 : 0.2, 'triangle', 0.8)); },
  };
  function tocar(qual) {
    if (!ligado() || !Object.prototype.hasOwnProperty.call(SONS, qual) || !ctx || recusado) return;
    try {
      if (ctx.state === 'suspended') return;   // o navegador ainda não deixou: fica calado
      SONS[qual]();
    } catch { /* sem som, sem erro: o jogo segue */ }
  }

  /* ------------------------------------------------------------ botão de silenciar */
  const botao = document.getElementById('missao-som');
  function desenharBotao() {
    if (!botao) return;
    const on = ligado();
    botao.setAttribute('aria-pressed', String(on));
    botao.setAttribute('aria-label', 'Som');   // rótulo fixo: o estado vem do aria-pressed
    botao.title = on ? 'Som ligado' : 'Som desligado';
    botao.classList.toggle('desligado', !on);
  }
  function alternar() {
    const novo = !ligado();
    naMemoria = novo;
    if (registrada) estado.gravar(SECAO, { ligado: novo });
    desenharBotao();
    if (novo) { liberar(); tocar('certo'); }   // ao ligar, um som curto confirma
    return novo;
  }
  if (botao) botao.addEventListener('click', alternar);
  // outra aba mudou a escolha, ou "apagar meu progresso" a levou de volta ao padrão
  if (estado && typeof estado.aoRecarregar === 'function') estado.aoRecarregar(desenharBotao);
  desenharBotao();

  window.AtlasJogoSom = Object.freeze({ tocar, ligado, alternar });
})();
