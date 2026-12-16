/*
 * AtlasJogoRelogio: o relógio do jogo, um só para o país do dia, a sequência de dias e a revisão.
 * Script clássico (sem import), exposto no global e em module.exports. Carrega depois de dia.js (usa
 * AtlasJogoDia.dataDe para a data de Brasília) e antes de jogo.js.
 *
 * API
 *   agora()          milissegundos do relógio do jogo (o do aparelho, ou o simulado).
 *   hoje()           'AAAA-MM-DD' de Brasília no relógio do jogo.
 *   definir(x)       relógio simulado: instante (texto ISO, Date ou milissegundos) em que o relógio começa e anda
 *                    junto com o real; função que devolve o instante; ou null para voltar ao relógio do aparelho.
 *                    Texto inválido lança TypeError. Avisa quem ouve aoMudar.
 *   aoMudar(fn)      fn() a cada definir(). Devolve como parar de ouvir.
 *
 * Para conferir no navegador (documentado em pais-do-dia.js): __jogo.relogio(...) no console chama definir();
 * no endereço, só em localhost, ?relogio=2026-12-15T23:59:30-03:00 vale desde o carregamento da página.
 */
(function () {
  'use strict';

  let relogioFn = null, deslocamento = 0;
  const ouvintes = new Set();

  function agora() {
    if (relogioFn) {
      let v = null;
      try { v = relogioFn(); } catch (e) { console.error(e); }
      const t = v instanceof Date ? v.getTime() : v;
      if (Number.isFinite(t)) return t;
    }
    return Date.now() + deslocamento;
  }
  function hoje() {
    const Dia = globalThis.AtlasJogoDia;
    if (!Dia) throw new Error('Relógio do jogo: falta dia.js.');
    return Dia.dataDe(agora());
  }
  function definir(x) {
    if (x == null) { relogioFn = null; deslocamento = 0; }
    else if (typeof x === 'function') { relogioFn = x; deslocamento = 0; }
    else {
      const t = x instanceof Date ? x.getTime() : typeof x === 'number' ? x : Date.parse(x);
      if (!Number.isFinite(t)) throw new TypeError('Instante inválido. Exemplo: "2026-12-15T23:59:30-03:00".');
      relogioFn = null; deslocamento = t - Date.now();
    }
    for (const fn of ouvintes) { try { fn(); } catch (e) { console.error(e); } }
  }
  function aoMudar(fn) {
    if (typeof fn !== 'function') throw new TypeError('Informe uma função.');
    ouvintes.add(fn);
    return () => ouvintes.delete(fn);
  }

  // Relógio pelo endereço, só em localhost (aplicado antes de qualquer outro script ler a data).
  if (typeof location !== 'undefined' && location && typeof location.hostname === 'string') {
    const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.hostname.endsWith('.localhost');
    const q = local && typeof URLSearchParams !== 'undefined' ? new URLSearchParams(location.search).get('relogio') : null;
    if (q) {
      const t = Date.parse(q);
      if (Number.isFinite(t)) deslocamento = t - Date.now();
      else console.warn(`Relógio do jogo: relógio do endereço inválido (${q}).`);
    }
  }

  const api = Object.freeze({ agora, hoje, definir, aoMudar });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof globalThis !== 'undefined') globalThis.AtlasJogoRelogio = api;
})();
