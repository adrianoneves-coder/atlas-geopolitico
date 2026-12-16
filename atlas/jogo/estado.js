/*
 * AtlasJogoEstado: progresso do jogo guardado no aparelho, numa chave só ('atlas.jogo').
 * Script clássico (sem import), exposto no global e em module.exports, como atlas/js/busca.js.
 *
 * Formato guardado: {"v": 1, "<seção>": <valor>, ...}. Cada funcionalidade registra a sua seção.
 *
 *   const estado = AtlasJogoEstado.criar({ armazenamento: localStorage, janela: window })
 *     armazenamento: objeto com getItem, setItem e removeItem (no Node, um objeto falso). Pode ser
 *       null: tudo vale só na memória, com o aviso 'bloqueado'.
 *     janela (opcional): quem dispara o evento 'storage' (addEventListener). Ver "Duas abas" abaixo.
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
 *   estado.secoes()              -> nomes das seções que esta aba tem guardadas (lidas válidas, gravadas, ou de
 *     versão mais nova e ainda não registradas), em ordem alfabética. Vazio para quem nunca jogou ou apagou tudo.
 *     Gravação negada conta: o valor vale na memória até fechar a página.
 *   estado.aviso()               -> null | 'invalidos' | 'bloqueado'
 *   estado.aoMudarAviso(fn)      -> fn(aviso) a cada troca de aviso; devolve como parar de ouvir.
 *   estado.recarregar()          -> relê a chave do armazenamento e valida de novo todas as seções. Devolve
 *     true se o que estava guardado mudou desde a última leitura ou gravação desta aba.
 *   estado.aoRecarregar(fn)      -> fn({ origem, apagado }) quando o estado da memória foi trocado de fora:
 *     origem 'outra-aba' (outra aba ou janela deste navegador gravou ou apagou) ou 'esta-aba' (apagarTudo).
 *     apagado: a chave não existe mais. Quem guarda cópia do estado em variável relê e redesenha aqui.
 *
 * DUAS ABAS DO MESMO NAVEGADOR. Cada aba guarda as seções na memória e grava a chave inteira. Para uma aba não
 * apagar o que a outra acabou de gravar:
 *   - com a opção janela (window no navegador), o evento 'storage' da chave faz a aba reler tudo (recarregar);
 *   - antes de cada gravação, a aba confere se a chave mudou desde a última vez que ela leu ou gravou; se mudou,
 *     relê as outras seções antes (e avisa os ouvintes de aoRecarregar depois de gravar).
 *   A seção que está sendo gravada vale a desta aba; as outras, as do armazenamento.
 *
 * Seção não registrada que já estava guardada (de uma versão mais nova do jogo, por exemplo) é mantida
 * como veio quando outra seção é gravada. JSON quebrado, topo que não é objeto ou versão desconhecida:
 * tudo é ignorado, com o aviso 'invalidos', e a chave só é trocada na próxima gravação.
 * O aviso 'bloqueado' só sai com uma gravação que funcione (reler não o tira).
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
    let visto = null;           // texto da chave que esta aba leu ou gravou por último (null: chave ausente)
    const ouvintes = new Set();
    const ouvintesDeRecarga = new Set();

    function mudarAviso(novo) {
      if (novo === aviso) return;
      aviso = novo;
      for (const fn of ouvintes) { try { fn(aviso); } catch (e) { console.error(e); } }
    }
    function avisarRecarga(info) {
      for (const fn of ouvintesDeRecarga) { try { fn({ ...info }); } catch (e) { console.error(e); } }
    }

    // Texto guardado na chave: { ok: false } se o armazenamento não deixa ler; txt null se a chave não existe.
    function lerTexto() {
      if (!armazenamento) return { ok: false };
      try { const t = armazenamento.getItem(chave); return { ok: true, txt: t == null ? null : t }; } catch { return { ok: false }; }
    }
    // Seções de um texto guardado; invalido quando o texto não serve inteiro.
    function interpretar(txt) {
      const secoesLidas = new Map();
      if (txt == null) return { invalido: false, secoesLidas };
      let obj = null;
      if (typeof txt === 'string' && txt.length <= limite) {
        try { obj = JSON.parse(txt); } catch { /* JSON quebrado: tratado como inválido abaixo */ }
      }
      if (!objetoSimples(obj) || obj.v !== VERSAO) return { invalido: true, secoesLidas };
      for (const [nome, valor] of Object.entries(obj)) if (NOME_SECAO.test(nome)) secoesLidas.set(nome, valor);
      return { invalido: false, secoesLidas };
    }

    // Leitura na criação. As seções só são validadas quando registradas.
    (function carregar() {
      const r = lerTexto();
      if (!r.ok) { aviso = 'bloqueado'; return; }
      visto = r.txt;
      const { invalido, secoesLidas } = interpretar(r.txt);
      if (invalido) aviso = 'invalidos';
      bruto = secoesLidas;
    })();

    // Troca toda a memória pelo texto guardado (seções registradas, validadas já). Devolve se algo era inválido.
    // manter: nome de uma seção cujo valor da memória vale mais que o guardado (a que está sendo gravada).
    function aplicar(txt, manter) {
      const { invalido, secoesLidas } = interpretar(txt);
      const fica = manter && memoria.has(manter) ? memoria.get(manter) : undefined;
      memoria.clear();
      bruto = new Map();
      let algumInvalido = invalido;
      for (const [nome, valor] of secoesLidas) {
        const s = secoes.get(nome);
        if (!s) { bruto.set(nome, valor); continue; }
        const limpo = validarCom(s, valor);
        if (limpo === undefined) algumInvalido = true; else memoria.set(nome, limpo);
      }
      if (fica !== undefined) memoria.set(manter, fica);
      visto = txt;
      return algumInvalido;
    }

    function recarregar() {
      const r = lerTexto();
      if (!r.ok || r.txt === visto) return false;
      const invalido = aplicar(r.txt);
      if (aviso !== 'bloqueado') mudarAviso(invalido ? 'invalidos' : null);
      avisarRecarga({ origem: 'outra-aba', apagado: r.txt == null });
      return true;
    }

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
      // outra aba gravou (ou apagou) desde a última vez: as outras seções passam a ser as dela
      let recarga = null;
      const r = lerTexto();
      if (r.ok && r.txt !== visto) {
        // texto que não serve inteiro (quebrado, outra versão): fica a memória desta aba, que esta gravação põe no lugar
        if (interpretar(r.txt).invalido) visto = r.txt;
        else { aplicar(r.txt, nome); recarga = { origem: 'outra-aba', apagado: r.txt == null }; }
      }
      const tinha = memoria.has(nome), antes = memoria.get(nome);
      memoria.set(nome, limpo);
      const txt = montar();
      let ok = false;
      if (txt.length > limite) {
        // grande demais: o valor novo não fica nem na memória, senão travaria a gravação das outras seções
        if (tinha) memoria.set(nome, antes); else memoria.delete(nome);
        mudarAviso('bloqueado');
      } else if (!armazenamento) mudarAviso('bloqueado');
      else {
        try { armazenamento.setItem(chave, txt); visto = txt; ok = true; } catch { mudarAviso('bloqueado'); }
        if (ok) mudarAviso(null);   // gravou: o que estava inválido foi substituído
      }
      if (recarga) avisarRecarga(recarga);
      return ok;
    }

    function apagarTudo() {
      memoria.clear();
      bruto = new Map();
      let ok = false;
      if (!armazenamento) mudarAviso('bloqueado');
      else {
        try { armazenamento.removeItem(chave); visto = null; ok = true; } catch { mudarAviso('bloqueado'); }
        if (ok) mudarAviso(null);
      }
      avisarRecarga({ origem: 'esta-aba', apagado: true });   // a memória foi zerada de qualquer jeito
      return ok;
    }

    function secoesGuardadas() {
      return [...new Set([...bruto.keys(), ...memoria.keys()])].sort();
    }

    function aoMudarAviso(fn) {
      if (typeof fn !== 'function') throw new TypeError('Informe uma função.');
      ouvintes.add(fn);
      return () => ouvintes.delete(fn);
    }
    function aoRecarregar(fn) {
      if (typeof fn !== 'function') throw new TypeError('Informe uma função.');
      ouvintesDeRecarga.add(fn);
      return () => ouvintesDeRecarga.delete(fn);
    }

    // Outra aba do navegador mexeu na chave (key null: o armazenamento inteiro foi limpo).
    if (opcoes.janela && typeof opcoes.janela.addEventListener === 'function') {
      opcoes.janela.addEventListener('storage', e => {
        if (!e || (e.key !== chave && e.key !== null)) return;
        if (e.storageArea && armazenamento && e.storageArea !== armazenamento) return;
        recarregar();
      });
    }

    return Object.freeze({ registrar, ler, gravar, apagarTudo, recarregar, secoes: secoesGuardadas, aviso: () => aviso, aoMudarAviso, aoRecarregar, chave });
  }

  const api = Object.freeze({ criar, VERSAO, CHAVE });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof globalThis !== 'undefined') globalThis.AtlasJogoEstado = api;
})();
