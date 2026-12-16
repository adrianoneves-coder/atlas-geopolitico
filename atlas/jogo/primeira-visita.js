/*
 * Atlas · Jogo: abertura na primeira visita. Decide quando tocar a abertura (abertura.js, AtlasAbertura), guarda
 * que ela já foi vista e, depois dela, abre a missão 1, sem tela no meio.
 * Script clássico: a regra (pura, com teste em atlas/tools/testar-jogo-estado.mjs) fica no global
 * AtlasJogoPrimeiraVisita e em module.exports; a ligação com a página só roda no navegador, carregada por último.
 *
 * Estado no aparelho: seção 'abertura' de atlas.jogo. Valor true: a abertura já foi vista (terminada ou pulada) ou
 * a pessoa já tinha progresso antes desta seção existir. Qualquer outro valor guardado é inválido: é ignorado (vale
 * o padrão, false) e liga o aviso de dado com defeito, como nas outras seções. "Apagar meu progresso" remove a chave
 * inteira, e a abertura volta a tocar na próxima chegada a Hoje.
 *
 * Quando toca: só ao chegar em Hoje (sem # ou #hoje), sem a marca e sem nenhuma outra seção guardada. Quem chega por
 * endereço direto (#dia, #missao=..., #trilhas, #passaporte, #revisao) vai direto para o que pediu. Quem tem
 * progresso guardado e ainda não tem a marca ganha a marca na hora, sem ver a abertura.
 * Gravação negada (modo privado, cota): a marca vale na memória (estado.js) e, além disso, a abertura toca no
 * máximo uma vez por carga da página, para não repetir em laço.
 * Dado guardado que não dá para ler (texto quebrado, versão mais nova, seção inválida): não toca nem grava nada.
 * Terminada ou pulada (Pular, Esc): grava a marca e abre #missao=petroleo-1. O endereço novo entra no histórico; voltar
 * no navegador cai em Hoje, já com a marca, e a abertura não reabre. Sair de Hoje enquanto ela toca (voltar do
 * navegador) a interrompe sem gravar nada nem abrir a missão.
 * Som: a abertura é muda, e nada aqui toca som.
 */
(function () {
  'use strict';

  const SECAO = 'abertura';
  const PADRAO = false;
  const PRIMEIRA_MISSAO = 'petroleo-1';

  // Só true vale. Qualquer outra coisa guardada é dado com defeito (o estado ignora e avisa).
  const validar = v => v === true ? true : undefined;

  // O que fazer ao chegar numa tela.
  //   tela: a tela do endereço ('hoje', 'dia', 'missao'...). vista: a marca guardada (ou já tocou nesta carga).
  //   secoes: nomes das seções guardadas (estado.secoes()).
  //   defeito: o que está guardado tem dado que não deu para ler (estado.aviso() === 'invalidos'). Quem tem isso
  //   não é visitante de primeira vez: não toca nem grava, para a abertura não trocar o que estava guardado.
  // Devolve 'tocar', 'marcar' (já tem progresso: grava a marca sem tocar) ou 'nada'.
  function decidir({ tela, vista, secoes, defeito } = {}) {
    if (vista || defeito) return 'nada';
    if ((Array.isArray(secoes) ? secoes : []).some(s => s !== SECAO)) return 'marcar';
    return tela === 'hoje' ? 'tocar' : 'nada';
  }

  const regras = Object.freeze({ SECAO, PADRAO, PRIMEIRA_MISSAO, validar, decidir });
  if (typeof module !== 'undefined' && module.exports) module.exports = regras;
  if (typeof globalThis !== 'undefined') globalThis.AtlasJogoPrimeiraVisita = regras;

  /* ------------------------------------------------------------ página */
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const Jogo = window.AtlasJogo, Abertura = window.AtlasAbertura, Missao = window.AtlasJogoMissao;
  if (!Jogo) { console.error('Primeira visita: falta jogo.js.'); return; }
  const { estado, telas } = Jogo;

  let registrada = false;
  try { estado.registrar(SECAO, validar, PADRAO); registrada = true; } catch (e) { console.error(e); }

  let tocando = false;
  let tocouNestaCarga = false;   // gravação negada ou recusada: não repete em laço

  // Sem a seção registrada não dá para guardar a marca: conta como vista, para nunca repetir.
  function vista() {
    if (!registrada) return true;
    try { return estado.ler(SECAO) === true; } catch (e) { console.error(e); return true; }
  }
  function marcar() {
    if (!registrada) return;
    try { estado.gravar(SECAO, true); } catch (e) { console.error(e); }
  }
  function secoes() {
    try { return typeof estado.secoes === 'function' ? estado.secoes() : []; } catch (e) { console.error(e); return []; }
  }

  function defeito() {
    try { return estado.aviso() === 'invalidos'; } catch (e) { console.error(e); return false; }
  }

  function conferir(r) {
    const tela = (r || telas.rota()).tela;
    if (tocando) {
      if (tela !== 'hoje' && Abertura) Abertura.parar();   // saiu de Hoje (voltar do navegador): interrompe
      return;
    }
    const acao = decidir({ tela, vista: vista() || tocouNestaCarga, secoes: secoes(), defeito: defeito() });
    if (acao === 'marcar') marcar();
    else if (acao === 'tocar' && Abertura) tocar();
  }

  async function tocar() {
    tocando = true;
    tocouNestaCarga = true;
    let resultado;
    try { resultado = await Abertura.tocar(document.body); }
    catch (e) { console.error('Abertura:', e); resultado = 'falhou'; }   // sem abertura, segue para a missão
    finally { tocando = false; }
    if (resultado === 'interrompida') { tocouNestaCarga = false; return; }   // não foi vista: fica para a próxima chegada a Hoje
    marcar();
    if (telas.rota().tela !== 'hoje') return;
    // se a missão não abrir, a pessoa fica em Hoje, com a marca gravada: a abertura não volta
    try { if (Missao) Missao.abrir(PRIMEIRA_MISSAO); else telas.ir('missao', PRIMEIRA_MISSAO); }
    catch (e) { console.error('Primeira visita:', e); }
  }

  // "Apagar meu progresso" (nesta aba ou noutra): a abertura volta a valer para a próxima chegada a Hoje.
  if (estado.aoRecarregar) estado.aoRecarregar(info => { if (info.apagado) tocouNestaCarga = false; });
  telas.aoMudar(conferir);
  conferir();

  if (window.__jogo) window.__jogo.primeiraVisita = {
    get vista() { return vista(); }, get tocando() { return tocando; }, regras,
  };
})();
