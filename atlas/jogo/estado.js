/*
 * AtlasJogoEstado: progresso do jogo guardado no aparelho, numa chave só ('atlas.jogo').
 * Script clássico (sem import), exposto no global e em module.exports, como atlas/js/busca.js.
 *
 * Formato guardado: {"v": 1, "<seção>": <valor>, ...}. Cada funcionalidade registra a sua seção.
 *
 *   const estado = AtlasJogoEstado.criar({ armazenamento: localStorage })
 *     armazenamento: objeto com getItem, setItem e removeItem (no Node, um objeto falso). Pode ser
 *       null: tudo vale só na memória, com o aviso 'bloqueado'.
 *     chave (padrão 'atlas.jogo') e limite (padrão 100000 caracteres do JSON guardado).
 *   estado.registrar('dia', validar, padrao)
 *     validar(valor) devolve o valor limpo, ou undefined quando ele não serve (lançar erro também conta
 *       como "não serve"). padrao é o valor de quem nunca jogou (copiado a cada leitura).
 *     A seção guardada que não passa na validação é ignorada (vale o padrão) e liga o aviso 'invalidos'.
 *   estado.ler('dia')            -> cópia do valor validado, ou do padrão.
 *   estado.gravar('dia', valor)  -> true se ficou guardado no aparelho. Valor inválido: false, nada muda.
 *     Gravação negada (cota, modo privado): false, aviso 'bloqueado', e o valor continua valendo na
 *     memória até fechar a página. Acima do limite: false, aviso 'bloqueado', e fica o valor anterior
 *     (o novo é recusado, para não travar a gravação das outras seções).
 *   estado.apagarTudo()          -> remove só a chave do jogo (nunca atlas.prefs nem atlas.aparencia).
 *   estado.aviso()               -> null | 'invalidos' | 'bloqueado'
 *   estado.aoMudarAviso(fn)      -> fn(aviso) a cada troca de aviso; devolve como parar de ouvir.
 *
 * Seção não registrada que já estava guardada (de uma versão mais nova do jogo, por exemplo) é mantida
 * como veio quando outra seção é gravada. JSON quebrado, topo que não é objeto ou versão desconhecida:
 * tudo é ignorado, com o aviso 'invalidos', e a chave só é trocada na próxima gravação.
 * Nada sai do aparelho.
 */
(function () {
  'use strict';

  const VERSAO = 1;
  const CHAVE = 'atlas.jogo';
  const LIMITE = 100000;
  const NOME_SECAO = /^(?!v$)[a-z][a-zA-Z0-9_-]{0,39}$/;   // 'v' é a versão, não uma seção

  const objetoSimples = o => !!o && typeof o === 'object' && !Array.isArray(o);
  // Cópia pelo JSON: o que é guardado tem de caber em JSON, e quem lê não mexe no estado por referência.
  const copiar = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));

  function criar(opcoes = {}) {
    const armazenamento = opcoes.armazenamento ?? null;
    const chave = opcoes.chave ?? CHAVE;
    const limite = opcoes.limite ?? LIMITE;
    if (typeof chave !== 'string' || !chave) throw new TypeError('Chave inválida.');
    if (!Number.isSafeInteger(limite) || limite < 10) throw new RangeError('Limite inválido.');

    const secoes = new Map();   // nome -> { validar, padrao }
    const memoria = new Map();  // nome -> valor validado (lido ou gravado)
    let bruto = new Map();      // seções guardadas ainda não registradas, como vieram
    let aviso = null;
    const ouvintes = new Set();

    function mudarAviso(novo) {
      if (novo === aviso) return;
      aviso = novo;
      for (const fn of ouvintes) { try { fn(aviso); } catch (e) { console.error(e); } }
    }

    // Leitura, uma vez, na criação.
    (function carregar() {
      if (!armazenamento) { aviso = 'bloqueado'; return; }
      let txt;
      try { txt = armazenamento.getItem(chave); } catch { aviso = 'bloqueado'; return; }
      if (txt == null) return;
      let obj = null;
      if (typeof txt === 'string' && txt.length <= limite) {
        try { obj = JSON.parse(txt); } catch { /* JSON quebrado: tratado como inválido abaixo */ }
      }
      if (!objetoSimples(obj) || obj.v !== VERSAO) { aviso = 'invalidos'; return; }
      for (const [nome, valor] of Object.entries(obj)) if (NOME_SECAO.test(nome)) bruto.set(nome, valor);
    })();

    function validarCom(secao, valor) {
      try {
        const limpo = secao.validar(copiar(valor));
        return limpo === undefined ? undefined : copiar(limpo);
      } catch { return undefined; }
    }

    function registrar(nome, validar, padrao) {
      if (typeof nome !== 'string' || !NOME_SECAO.test(nome)) throw new TypeError('Nome de seção inválido.');
      if (secoes.has(nome)) throw new Error(`Seção já registrada: ${nome}.`);
      if (typeof validar !== 'function') throw new TypeError('Informe a função de validação.');
      const secao = { validar, padrao: copiar(padrao) };
      secoes.set(nome, secao);
      if (bruto.has(nome)) {
        const valor = bruto.get(nome);
        bruto.delete(nome);
        const limpo = validarCom(secao, valor);
        if (limpo === undefined) mudarAviso(aviso || 'invalidos');
        else memoria.set(nome, limpo);
      }
    }

    function secaoDe(nome) {
      const s = secoes.get(nome);
      if (!s) throw new Error(`Seção não registrada: ${nome}.`);
      return s;
    }

    function ler(nome) {
      const s = secaoDe(nome);
      return copiar(memoria.has(nome) ? memoria.get(nome) : s.padrao);
    }

    function montar() {
      const obj = { v: VERSAO };
      for (const [nome, valor] of bruto) obj[nome] = valor;
      for (const [nome, valor] of memoria) obj[nome] = valor;
      return JSON.stringify(obj);
    }

    function gravar(nome, valor) {
      const s = secaoDe(nome);
      const limpo = validarCom(s, valor);
      if (limpo === undefined) { console.warn(`Valor inválido para a seção ${nome}: nada foi gravado.`); return false; }
      const tinha = memoria.has(nome), antes = memoria.get(nome);
      memoria.set(nome, limpo);
      const txt = montar();
      if (txt.length > limite) {
        // grande demais: o valor novo não fica nem na memória, senão travaria a gravação das outras seções
        if (tinha) memoria.set(nome, antes); else memoria.delete(nome);
        mudarAviso('bloqueado');
        return false;
      }
      if (!armazenamento) { mudarAviso('bloqueado'); return false; }
      try { armazenamento.setItem(chave, txt); } catch { mudarAviso('bloqueado'); return false; }
      mudarAviso(null);   // gravou: o que estava inválido foi substituído
      return true;
    }

    function apagarTudo() {
      memoria.clear();
      bruto = new Map();
      if (!armazenamento) { mudarAviso('bloqueado'); return false; }
      try { armazenamento.removeItem(chave); } catch { mudarAviso('bloqueado'); return false; }
      mudarAviso(null);
      return true;
    }

    function aoMudarAviso(fn) {
      if (typeof fn !== 'function') throw new TypeError('Informe uma função.');
      ouvintes.add(fn);
      return () => ouvintes.delete(fn);
    }

    return Object.freeze({ registrar, ler, gravar, apagarTudo, aviso: () => aviso, aoMudarAviso, chave });
  }

  const api = Object.freeze({ criar, VERSAO, CHAVE });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof globalThis !== 'undefined') globalThis.AtlasJogoEstado = api;
})();
