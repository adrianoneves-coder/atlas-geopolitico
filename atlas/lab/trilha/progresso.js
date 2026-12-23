/*
 * Laboratório · Trilha: o progresso guardado no aparelho (localStorage). Usado pela trilha (que mostra) e pelo tocador
 * (que grava ao terminar uma parte). Sem conta e sem servidor: limpar os dados do navegador apaga tudo.
 *
 * Formato, na chave "atlas-lab-trilha":
 *   { "versao": 1, "unidades": { "<id da unidade>": { "<id da parte>": { "feita": true, "acertos": 4, "total": 5 } } } }
 * Conteúdo estragado ou de outra versão do formato conta como progresso vazio.
 *
 * API: window.LabProgresso
 *   CHAVE                                       -> o nome da chave no localStorage
 *   disponivel                                  -> false quando o navegador não deixa guardar
 *   ler(unidade)                                -> { <parte>: { feita, acertos, total } } (só as partes feitas)
 *   gravar(unidade, parte, { acertos, total })  -> guarda a parte como feita; repetir a parte nunca piora o placar
 *   apagar(unidades)                            -> esquece o progresso das unidades da lista
 */
(function () {
  'use strict';

  const CHAVE = 'atlas-lab-trilha', VERSAO = 1;
  const ehObjeto = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const contagem = v => (Number.isInteger(v) && v >= 0 ? v : 0);
  const tem = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

  // só o teste de escrita diz se dá para guardar: há navegador que tem o localStorage e recusa na hora de gravar
  let disponivel = false;
  try {
    const teste = `${CHAVE}-teste`;
    window.localStorage.setItem(teste, '1');
    window.localStorage.removeItem(teste);
    disponivel = true;
  } catch { /* sem armazenamento: a trilha abre tudo e não guarda nada */ }

  function lerTudo() {
    if (!disponivel) return {};
    try {
      const d = JSON.parse(window.localStorage.getItem(CHAVE));
      return ehObjeto(d) && d.versao === VERSAO && ehObjeto(d.unidades) ? d.unidades : {};
    } catch { return {}; }
  }
  function gravarTudo(unidades) {
    if (!disponivel) return;
    try { window.localStorage.setItem(CHAVE, JSON.stringify({ versao: VERSAO, unidades })); } catch { /* sem espaço: segue sem guardar */ }
  }
  function ler(unidade) {
    const tudo = lerTudo();
    const u = tem(tudo, unidade) && ehObjeto(tudo[unidade]) ? tudo[unidade] : {};
    const out = {};
    for (const [parte, r] of Object.entries(u)) {
      if (ehObjeto(r) && r.feita === true) out[parte] = { feita: true, acertos: contagem(r.acertos), total: contagem(r.total) };
    }
    return out;
  }
  function gravar(unidade, parte, { acertos, total }) {
    const u = ler(unidade), antes = tem(u, parte) ? u[parte] : null;
    // o melhor placar fica; se o número de perguntas mudou (a parte foi refeita), vale o novo
    if (antes && antes.total === total && antes.acertos > acertos) return;
    u[parte] = { feita: true, acertos: contagem(acertos), total: contagem(total) };
    gravarTudo({ ...lerTudo(), [unidade]: u });
  }
  function apagar(unidades) {
    const tudo = lerTudo();
    for (const id of unidades) delete tudo[id];
    gravarTudo(tudo);
  }

  window.LabProgresso = Object.freeze({ CHAVE, disponivel, ler, gravar, apagar });
})();
