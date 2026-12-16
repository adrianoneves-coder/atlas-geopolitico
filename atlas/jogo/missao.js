/*
 * Atlas · Jogo: motor de missão. Toca no globo um roteiro de atlas/jogo/missoes/ (formato no cabeçalho de
 * regras.js): passos de história, desafios (tocar no país, tocar no ponto, maior ou menor, ligar origem e destino,
 * certo ou errado no mapa), resultado com "De onde vem isso?", revisão do que a pessoa errou e a tela final.
 *
 * Ligar origem e destino ("rota"): a pessoa toca os pontos na ordem (no globo, ou na lista de pontos do painel, que
 * é o caminho do teclado e do leitor de tela). Cada ponto escolhido ganha o número da ordem no globo e na lista, e
 * uma linha liga os escolhidos (globo.linhas). "Desfazer o último ponto" tira o último; "Confirmar o caminho" só
 * vale com dois pontos ou mais. Certa só com a sequência exata. Depois da resposta: a sequência da pessoa e a certa
 * lado a lado, a linha certa no globo e os pontos que a rota não usa marcados "fora do caminho".
 * Certo ou errado no mapa ("afirmacao"): a afirmação, a camada de pista pintada com a legenda e os botões "Certo" e
 * "Errado". Depois da resposta: os números que decidiram, com o ano, e a explicação.
 *
 * Demonstração: roteiro com "demonstracao": true (missoes/demo-tipos.json). Não está no index.json, abre só em
 * localhost (#missao=demo-tipos) e não avisa aoResponder nem aoTerminar: não conta para o progresso.
 * Missão modelo: roteiro com "modelo": true, listado em "modelos" no index.json (fora das trilhas). Abre sempre por
 * #missao=<id> (nunca fica fechada), aparece em Trilhas numa seção "Em teste", não avisa aoResponder nem aoTerminar
 * (não conta para sequência, passaporte, missões concluídas nem revisão do dia) e tem um fim próprio: o que se
 * aprendeu, a ressalva, o aviso de que é exemplo e os botões "Jogar de novo" e "Voltar para Hoje".
 *
 * Lugares, linhas, mapinha e foto (campos opcionais do passo; formato em regras.js): em história, os lugares e as
 * linhas aparecem no globo assim que ela abre (sem "camera", o globo enquadra os lugares, sem descer de altitude
 * 1,1); em desafio, só com a explicação. Lugar com "so": "mapa" fica só no mapinha. Na explicação do desafio de
 * tocar no ponto, os nomes do desafio no globo dão lugar aos lugares (a resposta certa e a da pessoa entram como
 * lugares também) e o globo os enquadra; nos outros desafios a câmera fica onde estava. Na rota com "linhas", elas
 * substituem a reta entre os pontos do caminho certo. O mapinha e a foto (mapinha.js) entram no cartão, antes dos
 * botões; no celular em pé, a primeira figura do passo (a foto, se houver) vai para o palco, por cima do globo, e
 * sai do cartão. O palco esvazia a cada passo, ao terminar e ao sair da missão. Os nomes dos lugares marcados no
 * globo também vão em texto para o leitor de tela. lugares.json só é pedido quando o roteiro marca lugares.
 *
 * Som (som.js): acerto e erro em toda resposta (também na revisão), fim ao terminar a missão ou a revisão do dia.
 *
 * Lê window.ATLAS (../js/data.js), AtlasJogoRegras (regras.js), AtlasJogoProgresso (progresso.js, só para escolher
 * a próxima missão), AtlasJogo (jogo.js), AtlasJogoSom (som.js) e AtlasJogoMapinha (mapinha.js). Carrega depois deles.
 *
 * Endereço: #missao=<id>. Entrar nele abre a missão do começo; sair dele (botão "Sair", outra aba, voltar do
 * navegador) limpa o globo. Nada é gravado no aparelho aqui: o progresso ouve aoResponder e aoTerminar.
 *
 * Revisão do dia: endereço #revisao, na mesma tela. Toca uma lista de desafios soltos (de uma ou mais missões),
 * um por um, com a mesma tela, a mesma explicação e a mesma fonte a um toque. Cada desafio aparece uma vez (quem
 * erra vê a resposta e segue; ele volta noutro dia, pela fila do progresso). Não tem passos de história nem tela
 * de fim de missão, e não chama aoTerminar. Desafio que não está mais no roteiro (ou missão que saiu do índice ou
 * deixou de estar pronta) é pulado sem aviso. Entrar em #revisao pelo voltar e avançar do navegador, ou
 * recarregando a página, pede a lista de novo a quem a definiu em definirRevisao.
 *
 * Respostas e números: todos vêm de AtlasJogoRegras.preparar(roteiro, ATLAS), a mesma conta do verificador
 * (atlas/tools/check-missoes.mjs). Roteiro que não carrega ou não passa na validação mostra um aviso em Hoje.
 * Texto de roteiro e de dados entra na página só por textContent.
 *
 * API: window.AtlasJogoMissao
 *   abrir(id)        abre a missão (troca o endereço para #missao=<id>).
 *   sair()           sai da missão em andamento e volta para Hoje.
 *   aoTerminar(fn)   fn({ missao, acertos, erros }) quando a pessoa chega ao fim de uma missão:
 *                    missao é o id; acertos e erros são os ids dos desafios acertados e errados de primeira
 *                    (o que foi errado e acertado na revisão continua em erros). Devolve como parar de ouvir.
 *                    É o ponto de extensão para o progresso (sequência, passaporte, revisão do dia seguinte).
 *                    Não é chamado no fim da revisão do dia.
 *   aoResponder(fn)  fn({ missao, desafio, tipo, certo, modo, pais }) a cada resposta a um desafio, antes da tela
 *                    do resultado. missao: id da missão do desafio (também na revisão do dia). modo: 'missao' (a
 *                    primeira resposta àquele desafio na partida), 'fim-da-missao' (a volta do desafio errado no
 *                    fim da missão) ou 'revisao' (revisão do dia). pais: o país "sobre" o qual o desafio é, só
 *                    quando a resposta está certa: no desafio de tocar no país, o país tocado; no de maior ou
 *                    menor, o país certo do par; nos de tocar no ponto, de rota e de afirmação, null. Devolve como parar de ouvir.
 *   revisar(lista)   abre a revisão do dia (#revisao) com [{ missao, desafio }].
 *   definirRevisao(fn)    fn() devolve a lista [{ missao, desafio }] que espera revisão agora; usada quando a
 *                    pessoa chega em #revisao sem passar por revisar() (recarga, voltar, avançar).
 *   usarConcluidas(fn)    fn() devolve os ids das missões concluídas (Set ou lista). O cartão de Hoje mostra a
 *                    próxima não concluída (ou, com a trilha toda feita, oferece jogar de novo). Trilhas mostra,
 *                    na ordem: as concluídas ("✓ concluída", jogáveis de novo), a primeira não concluída como a
 *                    próxima e as seguintes fechadas (cadeado e "Abre depois da missão N", sem botão). A primeira
 *                    da trilha nunca fecha. Missão fechada aberta pelo endereço (#missao=<id>) mostra qual fazer
 *                    antes, com um botão que leva a ela. Chamar de novo redesenha os dois.
 *   redesenharEntradas()  redesenha o cartão de Hoje e a lista de Trilhas (depois que o progresso mudou).
 *   indice()         Promise do index.json validado (rejeita se não carregou). Para fim-de-trilha.js.
 *
 * Fim da trilha: ao terminar a última missão de uma trilha com todas as missões concluídas, o botão principal do fim
 * da missão é "Ver a conclusão da trilha" (endereço #trilha=<id>, tela de fim-de-trilha.js). Com a trilha concluída,
 * o cartão de Hoje e a lista de Trilhas têm o mesmo caminho. A demonstração nunca leva a essa tela.
 *   desafiosProntos()     Promise de { idDaMissao: [ids dos desafios] | null } das missões prontas do índice
 *                    (null: o roteiro não carregou agora). Para o progresso tirar da fila o que sumiu.
 *   atual()          null, ou { missao, passo, total, emRevisao, revisaoDoDia, terminou } da partida em andamento
 *                    (na revisão do dia, missao é null).
 */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const Jogo = window.AtlasJogo, Regras = window.AtlasJogoRegras, D = window.ATLAS;
  if (!Jogo || !Regras) { console.error('Motor de missão: faltam jogo.js ou regras.js.'); return; }
  const { globo, telas } = Jogo;

  const PASTA = 'missoes/';
  const ID_MISSAO = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  // o roteiro de demonstração só abre aqui (a mesma regra do relógio simulado, relogio.js)
  const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.hostname.endsWith('.localhost');
  const AVISOS = {
    indice: 'Não deu para carregar as missões. Confira a conexão e recarregue a página.',
    carga: 'A missão não abriu. Confira a conexão e tente de novo.',
    defeito: 'Esta missão está com um problema e não pode ser jogada agora. Tente de novo mais tarde.',
    preparo: 'Essa missão ainda está em preparo.',
    inexistente: 'Essa missão não existe.',
    mapa: 'Sem o mapa não dá para jogar a missão. Recarregue a página.',
    revisaoVazia: 'Nada para revisar agora.',
    revisaoCarga: 'A revisão não abriu. Confira a conexão e tente de novo.',
  };

  /* ------------------------------------------------------------ utilitários de tela */
  // Cria um elemento. Texto entra sempre como texto (textContent ou nó de texto), nunca como HTML.
  function el(tag, attrs, ...filhos) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'onclick') e.addEventListener('click', v);
      else e.setAttribute(k, v === true ? '' : String(v));
    }
    for (const f of filhos.flat()) if (f != null && f !== false && f !== '') e.append(f);
    return e;
  }
  // Rumo, o guia (img/guia-*.png): decorativo, porque o texto ao lado já diz certo, errado ou fim. Criado só quando
  // aparece (nenhum é pré-carregado), com largura e altura declaradas para o painel não pular quando a imagem chega.
  // Se não carregar, some, e o resto segue igual.
  function guia(pose, tamanho) {
    const img = el('img', { class: 'guia', src: `img/guia-${pose}.png`, alt: '', 'aria-hidden': 'true',
      width: tamanho, height: tamanho, loading: 'lazy', decoding: 'async' });
    img.addEventListener('error', () => { img.hidden = true; });
    return img;
  }
  const dataBR = iso => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
  const lista = nomes => nomes.length <= 1 ? nomes.join('') : `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`;
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

  /* ------------------------------------------------------------ carga dos roteiros */
  async function carregarJSON(nome) {
    const r = await fetch(PASTA + nome);
    if (!r.ok) throw new Error(`${nome}: resposta ${r.status}`);
    // arquivo que chegou mas não é JSON é defeito do roteiro, não da conexão
    try { return await r.json(); } catch (e) { throw Object.assign(new Error(`${nome}: JSON inválido`), { problemas: [String(e && e.message || e)] }); }
  }
  let indice = null;
  const indicePronto = carregarJSON('index.json').then(j => {
    const problemas = Regras.validarIndice(j);
    if (problemas.length) throw Object.assign(new Error('index.json inválido'), { problemas });
    indice = j;
    return j;
  });
  const prontas = new Map();   // id -> missão preparada (textos resolvidos, respostas calculadas)
  // Lugares com posição de fonte pública (lugares.json): só são pedidos quando um roteiro marca lugares.
  let lugaresPedidos = null;
  const carregarLugares = () => lugaresPedidos || (lugaresPedidos = fetch('lugares.json').then(r => {
    if (!r.ok) throw new Error(`lugares.json: resposta ${r.status}`);
    return r.json();
  }).catch(e => { lugaresPedidos = null; throw e; }));
  const usaLugares = roteiro => !!roteiro && Array.isArray(roteiro.passos) && roteiro.passos.some(p => p && (p.lugares != null || p.linhas != null));
  async function carregarMissao(id) {
    if (prontas.has(id)) return prontas.get(id);
    const roteiro = await carregarJSON(`${id}.json`);
    const lugares = usaLugares(roteiro) ? await carregarLugares() : null;
    const { problemas, missao } = Regras.preparar(roteiro, D, { lugares });
    if (missao && missao.id !== id) problemas.push(`o roteiro traz outro id (${missao.id})`);
    if (!missao || problemas.length) throw Object.assign(new Error(`roteiro ${id} inválido`), { problemas });
    // os mapinhas da missão vêm antes do primeiro passo; mapa que não carrega só deixa de aparecer
    const Mapinha = window.AtlasJogoMapinha;
    const ids = [...new Set(missao.passos.map(p => p.mapinha).filter(Boolean))];
    if (Mapinha && ids.length) await Promise.all(ids.map(m => Mapinha.carregar(m)));
    prontas.set(id, missao);
    return missao;
  }
  const mapaPronto = () => Jogo.pronto.catch(e => { throw Object.assign(new Error('o mapa não carregou'), { mapa: true, causa: e }); });

  /* ------------------------------------------------------------ aviso (em Hoje) */
  let avisoPendente = null;
  // O aviso só é escrito com a aba Hoje à vista, para o leitor de tela anunciar (role="status").
  function mostrarAvisoPendente() {
    if (avisoPendente == null || telas.atual() !== 'hoje') return;
    const texto = avisoPendente;
    avisoPendente = null;
    const p = $('#aviso-missao');
    p.textContent = '';
    requestAnimationFrame(() => { p.textContent = texto; });
  }
  function falhar(qual, detalhe) {
    if (detalhe) console.error('Missão:', detalhe.message || detalhe, ...(detalhe.problemas || []));
    avisoPendente = AVISOS[qual];
    // o endereço que não abriu sai do histórico: o botão de voltar não cai nele de novo
    if (telas.atual() === 'missao') telas.ir('hoje', null, { substituir: true }); else mostrarAvisoPendente();
  }

  /* ------------------------------------------------------------ entradas: cartão de Hoje e lista de Trilhas */
  let concluidasDe = () => new Set();
  function concluidas() {
    try { const c = concluidasDe(); return c instanceof Set ? c : new Set(Array.isArray(c) ? c : []); }
    catch (e) { console.error(e); return new Set(); }
  }
  // Situação de cada missão na trilha: 'feita' (concluída, joga de novo), 'aberta' (dá para jogar), 'fechada' (abre
  // depois da anterior) ou 'preparo' (sem roteiro pronto). A primeira da trilha nunca fecha; as outras abrem quando a
  // anterior foi concluída. Missão já concluída continua aberta, mesmo que a anterior tenha saído do progresso.
  function situacoes(trilha, feitas) {
    const lista = Array.isArray(trilha.missoes) ? trilha.missoes : [];
    return lista.map((m, k) => {
      if (!m.pronta) return 'preparo';
      if (feitas.has(m.id)) return 'feita';
      return k === 0 || feitas.has(lista[k - 1].id) ? 'aberta' : 'fechada';
    });
  }
  // Missão fechada: a anterior (que abre esta) e a que dá para jogar agora (a primeira aberta antes dela), cada uma
  // { missao, n } ou null. null quando a missão não está fechada.
  function fechadaPor(trilha, id, feitas) {
    const s = situacoes(trilha, feitas), k = trilha.missoes.findIndex(m => m.id === id);
    if (k < 0 || s[k] !== 'fechada') return null;
    const j = s.slice(0, k).indexOf('aberta');
    return { anterior: { missao: trilha.missoes[k - 1], n: k }, agora: j >= 0 ? { missao: trilha.missoes[j], n: j + 1 } : null, n: k + 1 };
  }
  function desenharEntradas() {
    if (!indice) return;
    const trilhas = indice.trilhas, feitas = concluidas();
    // Hoje: a primeira missão pronta ainda não concluída; com todas as prontas feitas, a próxima em preparo ou, sem
    // nenhuma em preparo, o aviso de trilha terminada (a tela de fim de trilha é outra)
    const P = window.AtlasJogoProgresso;
    const { proxima, emPreparo, primeira } = P ? P.proximaMissao(indice, feitas) : { proxima: null, emPreparo: null, primeira: null };
    const botao = $('#hoje-missao-comecar');
    const botaoTrilha = $('#hoje-missao-trilha');
    botaoTrilha.hidden = true;
    botaoTrilha.onclick = null;
    if (proxima) {
      $('#hoje-missao-titulo').textContent = `Missão ${proxima.n} · ${proxima.missao.titulo}`;
      $('#hoje-missao-resumo').textContent = proxima.missao.resumo || '';
      $('#hoje-missao-miudo').textContent = 'Cerca de 3 minutos, respondendo no globo.';
      botao.textContent = 'Começar';
      botao.setAttribute('aria-label', `Começar a missão ${proxima.n}: ${proxima.missao.titulo}`);
      botao.onclick = () => abrir(proxima.missao.id);
      $('#hoje-missao').hidden = false;
    } else if (primeira) {
      if (emPreparo) {
        $('#hoje-missao-titulo').textContent = 'Você fez todas as missões prontas';
        $('#hoje-missao-resumo').textContent = `A próxima, Missão ${emPreparo.n} · ${emPreparo.missao.titulo}, ainda está em preparo.`;
        $('#hoje-missao-miudo').textContent = `Enquanto isso, dá para jogar de novo a Missão ${primeira.n} · ${primeira.missao.titulo}.`;
      } else {
        const t = primeira.trilha, n = Array.isArray(t.missoes) ? t.missoes.length : 0;
        $('#hoje-missao-titulo').textContent = `Trilha concluída: ${t.titulo}`;
        $('#hoje-missao-resumo').textContent = `Você terminou as ${plural(n, 'missão', 'missões')} da trilha.`;
        $('#hoje-missao-miudo').textContent = `Dá para jogar de novo, a começar pela Missão ${primeira.n} · ${primeira.missao.titulo}. As outras estão em Trilhas.`;
        if (P && P.trilhaConcluida(t, feitas) && typeof t.id === 'string') {
          botaoTrilha.textContent = 'Ver a conclusão da trilha';
          botaoTrilha.setAttribute('aria-label', `Ver a conclusão da trilha ${t.titulo}`);
          botaoTrilha.onclick = () => telas.ir('trilha', t.id);
          botaoTrilha.hidden = false;
        }
      }
      botao.textContent = 'Jogar de novo';
      botao.setAttribute('aria-label', `Jogar de novo a missão ${primeira.n}: ${primeira.missao.titulo}`);
      botao.onclick = () => abrir(primeira.missao.id);
      $('#hoje-missao').hidden = false;
    } else $('#hoje-missao').hidden = true;
    // missões modelo (formato novo em teste): depois das trilhas, sempre abertas, fora da sequência e do passaporte
    const modelos = Array.isArray(indice.modelos) ? indice.modelos : [];
    const emTeste = modelos.length > 0 && el('section', { class: 'trilha em-teste' },
      el('h3', { text: 'Em teste' }),
      el('p', { text: 'Missões de exemplo, com um formato novo. Não contam para a trilha, a sequência nem o passaporte.' }),
      el('ul', { class: 'trilha-missoes' }, modelos.map(m => el('li', null,
        el('span', { class: 'nome', text: m.titulo }),
        m.resumo && el('span', { class: 'preparo', text: m.resumo }),
        el('button', { type: 'button', text: 'Jogar', 'aria-label': `Jogar a missão de exemplo: ${m.titulo}`, onclick: () => abrir(m.id) })))));
    $('#trilhas-lista').replaceChildren(...trilhas.map(t => {
      const s = situacoes(t, feitas), proximaAqui = s.indexOf('aberta');
      return el('section', { class: 'trilha' },
        el('h3', { text: t.titulo }),
        t.resumo && el('p', { text: t.resumo }),
        el('ol', { class: 'trilha-missoes' }, t.missoes.map((m, k) => {
          const nome = el('span', { class: 'nome', text: `${k + 1}. ${m.titulo}` });
          if (s[k] === 'preparo') return el('li', null, nome, el('span', { class: 'preparo', text: 'em preparo' }));
          // fechada: texto e cadeado (não só cor), sem botão: não abre por toque
          if (s[k] === 'fechada') return el('li', { class: 'fechada' }, nome,
            el('span', { class: 'preparo' }, el('span', { 'aria-hidden': 'true', text: '🔒 ' }), `Abre depois da missão ${k}`));
          const feita = s[k] === 'feita', ehProxima = k === proximaAqui;
          return el('li', ehProxima ? { class: 'proxima' } : null, nome,
            feita && el('span', { class: 'preparo', text: '✓ concluída' }),
            ehProxima && el('span', { class: 'preparo', text: 'próxima' }),
            el('button', { type: 'button', class: ehProxima ? 'primario' : null, text: feita ? 'Jogar de novo' : 'Jogar',
              'aria-label': `${feita ? 'Jogar de novo' : 'Jogar'} a missão ${k + 1}${ehProxima ? ', a próxima' : ''}: ${m.titulo}`, onclick: () => abrir(m.id) }));
        })),
        // trilha toda concluída: o caminho para a tela de conclusão
        P && P.trilhaConcluida(t, feitas) && typeof t.id === 'string' && el('div', { class: 'acoes' },
          el('button', { type: 'button', text: 'Ver a conclusão da trilha', 'aria-label': `Ver a conclusão da trilha ${t.titulo}`,
            onclick: () => telas.ir('trilha', t.id) })));
    }), ...(emTeste ? [emTeste] : []));
  }
  function usarConcluidas(fn) {
    if (typeof fn !== 'function') throw new TypeError('Informe uma função.');
    concluidasDe = fn;
    desenharEntradas();
  }

  // Ids dos desafios de cada missão pronta, para o progresso tirar da fila o que sumiu do roteiro.
  async function desafiosProntos() {
    const ind = await indicePronto;
    const ids = ind.trilhas.flatMap(t => t.missoes.filter(m => m.pronta).map(m => m.id));
    const res = {};
    await Promise.all(ids.map(async id => {
      try { res[id] = (await carregarMissao(id)).passos.filter(p => p.tipo !== 'historia').map(p => p.id); }
      catch (e) { res[id] = null; }   // não carregou agora (conexão, defeito): não dá para saber o que sumiu
    }));
    return res;
  }

  /* ------------------------------------------------------------ partida */
  // { missao, pos, revisao, posRevisao, acertos, erros, passo, terminou, diaria, origem }
  // diaria: revisão do dia (missao é uma lista montada com os desafios; origem: passo -> missão de onde ele veio)
  let partida = null;
  let aberta = false;   // a tela de missão está em uso (carregando ou jogando)
  let vez = 0;          // muda a cada entrada ou saída: carga que chega atrasada é descartada
  const ouvintesDoFim = new Set();
  const ouvintesDaResposta = new Set();
  let revisaoPedida = null;             // lista passada a revisar(), usada na próxima entrada em #revisao
  let revisaoDe = () => [];             // quem diz o que espera revisão (definirRevisao)

  const abrir = id => telas.ir('missao', id);
  // Limpa o globo e esvazia o palco do mapinha: nada de um passo passa para o seguinte nem sai da missão.
  function limparGlobo() {
    globo.limpar();
    if (window.AtlasJogoMapinha) window.AtlasJogoMapinha.palco.esvaziar();
  }
  function sair() {
    if (telas.atual() === 'missao') telas.ir('hoje');   // a troca de tela chama encerrar()
    else encerrar();
  }
  // Fim da tela de missão: nada da partida fica no globo nem na página. Fora da missão, não mexe em nada.
  function encerrar() {
    vez++;
    if (!aberta) return;
    aberta = false;
    partida = null;
    // o foco que estava na missão (ou que se perdeu com ela) vai para o título da tela de destino
    const ativo = document.activeElement;
    const focoNaMissao = !ativo || ativo === document.body || $('#doca').contains(ativo) || $('#marcadores').contains(ativo) || $('#palco').contains(ativo);
    limparGlobo();
    $('#missao-faixa').hidden = true;
    $('#missao-corpo').replaceChildren();
    $('#t-missao').textContent = 'Missão';
    const titulo = telas.atual() === 'missao' ? null : $(`#t-${telas.atual()}`);
    if (focoNaMissao && titulo) titulo.focus({ preventScroll: true });
  }

  async function entrar(id) {
    encerrar();
    aberta = true;
    const minha = vez;
    $('#aviso-missao').textContent = '';
    avisoPendente = null;
    $('#missao-corpo').replaceChildren(el('p', { role: 'status', text: 'Carregando a missão…' }));
    $('#t-missao').focus({ preventScroll: true });
    let missao;
    try {
      const ind = await indicePronto.catch(e => { throw Object.assign(e, { indice: true }); });
      if (minha !== vez) return;
      const v = ID_MISSAO.test(id) ? Regras.vizinhas(ind, id) : null;
      const modelo = ID_MISSAO.test(id) ? Regras.modeloDoIndice(ind, id) : null;
      if (modelo) {
        // missão modelo: abre sempre pelo endereço (nunca fechada), fora da trilha
        [missao] = await Promise.all([carregarMissao(id), mapaPronto()]);
        if (minha !== vez) return;
        if (!missao.modelo) return falhar('inexistente');
      } else if (!v) {
        // fora do índice, só o roteiro de demonstração, e só em localhost
        if (!ID_MISSAO.test(id) || !LOCAL) return falhar('inexistente');
        try { [missao] = await Promise.all([carregarMissao(id), mapaPronto()]); }
        catch (e) { if (minha !== vez) return; return falhar(e.mapa ? 'mapa' : e.problemas ? 'defeito' : 'inexistente', e); }
        if (minha !== vez) return;
        if (!missao.demonstracao) return falhar('inexistente');
      } else {
        if (!v.missao.pronta) return falhar('preparo');
        // fechada (a anterior ainda não foi concluída): pelo endereço direto, diz qual fazer antes
        const fecho = fechadaPor(v.trilha, id, concluidas());
        if (fecho) return mostrarFechada(v.missao, fecho);
        [missao] = await Promise.all([carregarMissao(id), mapaPronto()]);
      }
    } catch (e) {
      if (minha !== vez) return;
      return falhar(e.indice ? 'indice' : e.mapa ? 'mapa' : e.problemas ? 'defeito' : 'carga', e);
    }
    if (minha !== vez) return;
    try { comecar(missao); } catch (e) { falhar('defeito', e); }   // defeito ao montar o primeiro passo: aviso, não tela parada
  }

  // Missão fechada aberta pelo endereço: o que fazer antes e um botão que leva à missão que dá para jogar agora.
  function mostrarFechada(m, fecho) {
    const { anterior, agora } = fecho;
    $('#t-missao').textContent = `Missão ${fecho.n} · ${m.titulo}`;
    $('#missao-progresso').textContent = '';   // sem partida: o rótulo da missão anterior não vale aqui
    document.title = `${m.titulo} · Atlas · Jogo`;
    const texto = `Esta missão ainda está fechada. Ela abre quando você concluir a Missão ${anterior.n} · ${anterior.missao.titulo}.`;
    const falta = agora && agora.n !== anterior.n ? `As missões da trilha abrem em ordem. A primeira que falta é a Missão ${agora.n} · ${agora.missao.titulo}.` : null;
    trocarCorpo(el('div', { class: 'passo', tabindex: '-1' },
      el('p', { class: 'fechada-aviso' }, el('span', { 'aria-hidden': 'true', text: '🔒 ' }), texto),
      falta && el('p', { text: falta }),
      el('div', { class: 'acoes' },
        agora && el('button', { type: 'button', class: 'primario', text: `Jogar a missão ${agora.n}`,
          'aria-label': `Jogar a missão ${agora.n}: ${agora.missao.titulo}`, onclick: firme(() => abrir(agora.missao.id)) }),
        el('button', { type: 'button', class: agora ? null : 'primario', text: 'Voltar para Hoje', onclick: firme(() => sair()) }))),
    [texto, falta].filter(Boolean).join(' '));
  }

  function comecar(missao) {
    limparGlobo();
    partida = { missao, pos: 0, revisao: [], posRevisao: -1, acertos: [], erros: [], passo: null, terminou: false, diaria: false, origem: null,
      demo: !!missao.demonstracao, modelo: !!missao.modelo };
    $('#t-missao').textContent = missao.demonstracao ? `Demonstração · ${missao.titulo}` : missao.modelo ? `Em teste · ${missao.titulo}` : `Missão ${missao.ordem} · ${missao.titulo}`;
    document.title = `${missao.titulo} · Atlas · Jogo`;
    $('#missao-faixa').hidden = false;
    mostrarPasso();
  }

  /* ------------------------------------------------------------ revisão do dia (#revisao) */
  const itemValido = x => x && typeof x.missao === 'string' && ID_MISSAO.test(x.missao) && typeof x.desafio === 'string';
  function revisar(lista) {
    if (!Array.isArray(lista)) throw new TypeError('Informe a lista de desafios.');
    revisaoPedida = lista.filter(itemValido).map(x => ({ missao: x.missao, desafio: x.desafio }));
    if (telas.atual() === 'missao' && telas.rota().revisao) entrarRevisao();   // já está no endereço: recomeça
    else telas.ir('revisao');
  }
  function definirRevisao(fn) {
    if (typeof fn !== 'function') throw new TypeError('Informe uma função.');
    revisaoDe = fn;
  }
  async function entrarRevisao() {
    encerrar();
    aberta = true;
    const minha = vez;
    $('#aviso-missao').textContent = '';
    avisoPendente = null;
    let pedidos = revisaoPedida;
    revisaoPedida = null;
    if (!pedidos) { try { pedidos = (revisaoDe() || []).filter(itemValido); } catch (e) { console.error(e); pedidos = []; } }
    $('#t-missao').textContent = 'Revisão';
    $('#missao-corpo').replaceChildren(el('p', { role: 'status', text: 'Carregando a revisão…' }));
    $('#t-missao').focus({ preventScroll: true });
    if (!pedidos.length) return falhar('revisaoVazia');
    let itens, faltou = false;
    try {
      const ind = await indicePronto.catch(e => { throw Object.assign(e, { indice: true }); });
      if (minha !== vez) return;
      // só missões que estão no índice e prontas; roteiro que não carrega fica de fora desta vez
      const ids = [...new Set(pedidos.map(x => x.missao))].filter(id => { const v = Regras.vizinhas(ind, id); return v && v.missao.pronta; });
      const [missoes] = await Promise.all([
        Promise.all(ids.map(id => carregarMissao(id).catch(e => { faltou = true; console.error('Revisão:', e.message || e, ...(e.problemas || [])); return null; }))),
        mapaPronto(),
      ]);
      if (minha !== vez) return;
      const porId = new Map(missoes.filter(Boolean).map(m => [m.id, m]));
      const vistos = new Set();
      itens = [];
      for (const x of pedidos) {
        const m = porId.get(x.missao), chave = `${x.missao}/${x.desafio}`;
        const passo = m && m.passos.find(p => p.id === x.desafio && p.tipo !== 'historia');
        if (passo && !vistos.has(chave)) { vistos.add(chave); itens.push({ missao: m, passo }); }
      }
    } catch (e) {
      if (minha !== vez) return;
      return falhar(e.indice ? 'indice' : e.mapa ? 'mapa' : 'revisaoCarga', e);
    }
    if (!itens.length) return falhar(faltou ? 'revisaoCarga' : 'revisaoVazia');
    try { comecarRevisao(itens); } catch (e) { falhar('defeito', e); }
  }
  function comecarRevisao(itens) {
    limparGlobo();
    const lista = { id: null, ordem: 0, titulo: 'Revisão', passos: itens.map(i => i.passo), desafios: itens.length, fim: null };
    partida = { missao: lista, pos: 0, revisao: [], posRevisao: -1, acertos: [], erros: [], passo: null, terminou: false,
      diaria: true, origem: new Map(itens.map(i => [i.passo, i.missao.id])) };
    $('#t-missao').textContent = 'Revisão';
    document.title = 'Revisão · Atlas · Jogo';
    $('#missao-faixa').hidden = false;
    mostrarPasso();
  }

  function atualizarAndamento() {
    const p = partida, total = p.missao.passos.length, rev = p.revisao.length;
    const barra = $('#missao-barra');
    let texto, valor, max = total + (p.posRevisao >= 0 || p.terminou ? rev : 0);
    if (p.diaria) { texto = p.terminou ? 'Revisão concluída' : `Revisão ${p.pos + 1} de ${total}`; valor = p.terminou ? max : p.pos + 1; }
    else if (p.terminou) { texto = 'Missão concluída'; valor = max; }
    else if (p.posRevisao >= 0) { texto = `Revisão ${p.posRevisao + 1} de ${rev}`; valor = total + p.posRevisao + 1; }
    else { texto = `Passo ${p.pos + 1} de ${total}`; valor = p.pos + 1; }
    $('#missao-progresso').textContent = texto;
    barra.max = max;
    barra.value = valor;
  }

  // Troca o conteúdo do painel da missão e leva o foco para ele.
  let trocadoEm = 0;
  function trocarCorpo(no, anuncio) {
    $('#missao-corpo').replaceChildren(no);
    $('#painel').scrollTop = 0;
    $('#doca').scrollTop = 0;   // no celular deitado quem rola é a coluna inteira
    trocadoEm = performance.now();
    // O texto é lido uma vez, pelo anúncio. O bloco que recebe o foco leva só o rótulo de onde a pessoa está.
    const onde = $('#missao-progresso').textContent.trim();
    if (anuncio && onde) { no.setAttribute('role', 'group'); no.setAttribute('aria-label', onde); }
    no.focus({ preventScroll: true });
    if (anuncio) telas.anunciar(anuncio);
  }
  // O segundo clique de um clique duplo cairia no "Continuar" do passo seguinte, que nasce no mesmo lugar.
  const firme = fn => () => { if (performance.now() - trocadoEm > 350) fn(); };
  const seguir = firme(() => avancar());
  function irPara(camera) {
    if (!camera) return;
    const opcoes = camera.altitude != null ? { altitude: camera.altitude } : {};
    globo.irPara(camera.pais ? { pais: camera.pais } : { lat: camera.lat, lng: camera.lng }, opcoes);
  }

  function mostrarPasso() {
    const p = partida;
    const emRevisao = p.posRevisao >= 0;
    const passo = emRevisao ? p.revisao[p.posRevisao] : p.missao.passos[p.pos];
    p.passo = passo;
    limparGlobo();
    atualizarAndamento();
    irPara(passo.camera);
    if (passo.tipo === 'historia') historia(passo);
    else if (passo.tipo === 'pais') desafioPais(passo, emRevisao);
    else if (passo.tipo === 'ponto') desafioPonto(passo, emRevisao);
    else if (passo.tipo === 'rota') desafioRota(passo, emRevisao);
    else if (passo.tipo === 'afirmacao') desafioAfirmacao(passo, emRevisao);
    else desafioMaior(passo, emRevisao);
  }
  function avancar() {
    const p = partida;
    if (!p || p.terminou) return;
    if (p.posRevisao < 0) {
      p.pos++;
      if (p.pos < p.missao.passos.length) return mostrarPasso();
      if (p.revisao.length) { p.posRevisao = 0; return mostrarPasso(); }
    } else {
      p.posRevisao++;   // errou de novo na revisão: a resposta já foi mostrada, e a missão segue
      if (p.posRevisao < p.revisao.length) return mostrarPasso();
    }
    terminar();
  }
  // Só vale a resposta dada no passo que está na tela (um toque atrasado não conta).
  const valeAinda = (p, passo) => partida === p && p.passo === passo && !p.terminou;

  /* ------------------------------------------------------------ "De onde vem isso?" */
  let serieFontes = 0;
  function linkDaFonte(f) {
    if (!f) return 'fonte não informada';
    if (!f.url) return f.texto;
    return el('a', { href: f.url, target: '_blank', rel: 'noopener' }, f.texto, el('span', { class: 'so-leitor', text: ' (abre em nova aba)' }));
  }
  // Botão e lista: cada número usado, com o que é, o valor, a unidade, o ano e a fonte. Vazio se não há o que citar.
  // lugares: os lugares marcados no passo; os de lugares.json entram com a fonte da posição, e os gargalos trazem a
  // fonte dos pontos do Atlas.
  function blocoDeFontes(numeros, fontes, fonteDosMarcadores, lugares) {
    const grupos = Regras.agruparNumeros(numeros, D);
    const comFonte = (lugares || []).filter(l => l.fonte);
    if (!fonteDosMarcadores && (lugares || []).some(l => l.gargalo)) fonteDosMarcadores = Regras.fonteDosMarcadores(D);
    if (!grupos.length && !(fontes && fontes.length) && !fonteDosMarcadores && !comFonte.length) return [];
    const id = `fontes-${++serieFontes}`;
    const painel = el('div', { class: 'fontes', id, hidden: true },
      grupos.map(g => el('div', { class: 'fonte-grupo' },
        el('h4', { text: g.nome }),
        el('p', { class: 'miudo', text: g.unidade }),
        el('ul', null, g.itens.map(i => el('li', { text: `${i.rotulo}: ${i.texto} (${i.obs || i.ano})` }))),
        el('p', null, 'Fonte: ', linkDaFonte(g.fonte)))),
      fonteDosMarcadores && el('div', { class: 'fonte-grupo' },
        el('h4', { text: 'Posição dos pontos no globo' }),
        el('p', null, 'Fonte: ', linkDaFonte(fonteDosMarcadores))),
      comFonte.length > 0 && el('div', { class: 'fonte-grupo' },
        el('h4', { text: 'Posição dos lugares marcados' }),
        el('ul', null, comFonte.map(l => el('li', null, `${l.nome}: `, linkDaFonte(l.fonte), `, lida em ${dataBR(l.fonte.lidoEm)} (licença ${l.fonte.licenca}).`)))),
      (fontes || []).map(f => el('div', { class: 'fonte-grupo' },
        el('h4', { text: 'O que não está nos dados do Atlas' }),
        el('p', null, 'Fonte: ', linkDaFonte(f), `, lida em ${dataBR(f.lidoEm)}.`))));
    const botao = el('button', { type: 'button', text: 'De onde vem isso?', 'aria-expanded': 'false', 'aria-controls': id });
    botao.addEventListener('click', () => {
      painel.hidden = !painel.hidden;
      botao.setAttribute('aria-expanded', String(!painel.hidden));
      if (!painel.hidden) painel.scrollIntoView({ block: 'nearest' });
    });
    return [botao, painel];
  }
  // "Continuar" e "De onde vem isso?" lado a lado, numa faixa que fica à vista quando o texto rola; a lista abre abaixo.
  function acoesDoPasso(numeros, fontes, fonteDosMarcadores, lugares) {
    const [botao, painel] = blocoDeFontes(numeros, fontes, fonteDosMarcadores, lugares);
    return [el('div', { class: 'acoes fixas' }, el('button', { type: 'button', class: 'primario', text: 'Continuar', onclick: seguir }), botao), painel];
  }

  /* ------------------------------------------------------------ passo de história */
  // Pintura em dois tons (história e pista da afirmação) e a legenda em texto que a acompanha.
  function pintarPintura(pintura) {
    const a = new Set(pintura.passam), b = new Set(pintura.naoPassam);
    // dois tons do par azul e laranja do Atlas; quem não tem o dado fica na cor neutra
    globo.pintar(pais => a.has(pais.a2) ? 'certo' : b.has(pais.a2) ? 'errado' : null);
  }
  function legendaDe(pintura, rotulo) {
    const l = pintura.legenda;
    return el('ul', { class: 'legenda', 'aria-label': rotulo || 'Cores do globo' },
      el('li', null, el('span', { class: 'amostra tom-a', 'aria-hidden': 'true' }), l.passa),
      el('li', null, el('span', { class: 'amostra tom-b', 'aria-hidden': 'true' }), l.naoPassa),
      el('li', null, el('span', { class: 'amostra', 'aria-hidden': 'true' }), l.semDado));
  }
  function historia(passo) {
    let legenda = null;
    if (passo.pintura) {
      pintarPintura(passo.pintura);
      legenda = legendaDe(passo.pintura);
    }
    // os lugares aparecem assim que a história abre; com "camera" no roteiro, ela vale e os lugares só são desenhados
    const noGlobo = mostrarLugares(passo, { enquadrar: !passo.camera });
    if ((passo.linhas || []).length) globo.linhas(linhasDoGlobo(passo));
    const ls = lugaresDe(passo);
    const dito = ditoDosLugares(noGlobo);
    trocarCorpo(el('div', { class: 'passo', tabindex: '-1' },
      passo.titulo && el('h3', { text: passo.titulo }),
      passo.paragrafos.map(t => el('p', { text: t })),
      dito && el('p', { class: 'so-leitor', text: dito }),
      legenda,
      figuras(passo),
      acoesDoPasso(passo.numeros, passo.fontes, null, ls)),
    [passo.titulo, ...passo.paragrafos, dito].filter(Boolean).join(' '));
  }

  /* ------------------------------------------------------------ lugares, linhas, mapinha e foto (missão modelo) */
  // Nome de tela: os gargalos vêm com o nome curto dos dados ("Malaca"), os de lugares.json já por extenso.
  const lugaresDe = passo => (passo.lugares || []).map(l => ({ ...l, nome: l.gargalo ? nomeDoPonto(l.chave) : l.nome }));
  const linhasDoGlobo = passo => (passo.linhas || []).map(l => ({ pontos: l.pontos, estado: 'destaque', estilo: l.estilo }));
  const ditoDosLugares = ls => ls.length ? `Marcados no globo: ${lista(ls.map(l => l.nome))}.` : null;
  const ALTITUDE_MINIMA_LUGARES = 1.1;   // o contorno do globo é grosso de perto: o detalhe fica com o mapinha
  // Câmera para os lugares: o meio deles (altitude pela distância do mais afastado ao meio, nunca abaixo de 1,1).
  function enquadrarLugares(ls) {
    if (!ls.length) return;
    const rad = Math.PI / 180;
    const v = ls.map(l => [Math.cos(l.lat * rad) * Math.cos(l.lng * rad), Math.cos(l.lat * rad) * Math.sin(l.lng * rad), Math.sin(l.lat * rad)]);
    const soma = v.reduce((s, x) => [s[0] + x[0], s[1] + x[1], s[2] + x[2]], [0, 0, 0]);
    const t = Math.hypot(...soma);
    if (t < 1e-6) return;
    const meio = soma.map(x => x / t);
    const abertura = Math.max(...v.map(x => Math.acos(Math.max(-1, Math.min(1, x[0] * meio[0] + x[1] * meio[1] + x[2] * meio[2]))))) / rad;
    globo.irPara({ lat: Math.asin(meio[2]) / rad, lng: Math.atan2(meio[1], meio[0]) / rad }, { altitude: Math.min(2.5, Math.max(ALTITUDE_MINIMA_LUGARES, 0.4 + abertura / 10)) });
  }
  // Desenha no globo os lugares do passo (menos os "so": "mapa" e os de fora) mais os extras, enquadra se pedido e
  // devolve a lista dos que estão no globo, com o nome de tela.
  function mostrarLugares(passo, { fora = [], extras = [], enquadrar = true } = {}) {
    const ls = lugaresDe(passo).filter(l => l.so !== 'mapa' && !fora.includes(l.chave));
    const todos = [...ls, ...extras.filter(x => !ls.some(l => l.chave === x.chave))];
    globo.lugares(todos);
    if (enquadrar) enquadrarLugares(todos);
    return todos;
  }
  // Foto de perto e mapinha do passo (o mapa já foi carregado com a missão; se não veio, o cartão segue sem ele).
  // A primeira figura (a foto, se houver) também vai para o palco, que só aparece no celular em pé; lá, ela some do
  // cartão (classe no-palco, pelo CSS).
  function figuras(passo) {
    const M = window.AtlasJogoMapinha;
    if (!M) return null;
    const nos = [];
    const mapa = passo.mapinha ? M.mapa(passo.mapinha) : null;
    const doMapa = mapa && { mapa, lugares: lugaresDe(passo), linhas: passo.linhas || [] };
    if (passo.imagem) nos.push(M.foto(passo.imagem));
    if (doMapa) nos.push(M.criar(mapa, doMapa));
    if (!nos.length) return null;
    nos[0].classList.add('no-palco');
    M.palco.mostrar(passo.imagem ? { imagem: passo.imagem } : doMapa);
    return el('div', { class: 'figuras' }, nos);
  }

  /* ------------------------------------------------------------ desafios */
  const NOTA_REVISAO = 'Vamos rever uma que escapou.';
  const NOTA_DIARIA = 'Revisão: este desafio escapou num dia anterior.';
  // Nota antes do enunciado: a volta no fim da missão ou a revisão do dia.
  const notaDoPasso = emRevisao => emRevisao ? NOTA_REVISAO : partida && partida.diaria ? NOTA_DIARIA : null;
  // Os gargalos vêm dos dados com um nome curto e sem acento ("Bosforo", "Panama"). Na tela, por extenso.
  const NOMES_DOS_PONTOS = {
    'Ormuz': 'Estreito de Ormuz', 'Malaca': 'Estreito de Malaca', 'Suez': 'Canal de Suez',
    'Bab el-Mandeb': 'Estreito de Bab el-Mandeb', 'Panama': 'Canal do Panamá', 'Bosforo': 'Bósforo',
    'Gibraltar': 'Estreito de Gibraltar', 'Boa Esperanca': 'Cabo da Boa Esperança',
  };
  const nomeDoPonto = nome => (Object.prototype.hasOwnProperty.call(NOMES_DOS_PONTOS, nome) ? NOMES_DOS_PONTOS[nome] : nome);

  // Tocar no país: a resposta é dada no globo (ou pela busca), com o painel encolhido.
  function desafioPais(passo, emRevisao) {
    const p = partida;
    $('#missao-corpo').replaceChildren();
    const certas = new Set(passo.certas), erradas = new Set(passo.erradas);
    if (passo.pista) {
      const destaque = new Set(passo.pista.passam);
      globo.pintar(pais => destaque.has(pais.a2) ? 'destaque' : null);
    }
    const faixa = aviso => telas.modoResposta(true, passo.enunciado, {
      nota: [notaDoPasso(emRevisao), aviso].filter(Boolean),
      dica: passo.pista ? passo.pista.legenda : null,
    });
    faixa();
    globo.pedirPais({
      umaVez: false,
      aoConfirmar: pais => {
        if (!valeAinda(p, passo)) return;
        if (!certas.has(pais.a2) && !erradas.has(pais.a2)) {
          // sem o dado não é erro: a pessoa tenta outro país
          const aviso = `O Atlas não tem esse dado para ${pais.nome}. Tente outro país.`;
          faixa(aviso);
          telas.anunciar(aviso);
          return;
        }
        responder(passo, emRevisao, { certo: certas.has(pais.a2), a2: pais.a2 });
      },
    });
  }

  // Tocar no ponto: os marcadores aparecem sem nome; pelo teclado, viram a lista "Pontos no globo".
  function desafioPonto(passo, emRevisao) {
    const p = partida;
    $('#missao-corpo').replaceChildren();
    telas.modoResposta(true, passo.enunciado, {
      nota: notaDoPasso(emRevisao),
      dica: 'Toque num dos pontos marcados no globo, ou escolha na lista de pontos (tecla Tab).',
    });
    globo.mostrarMarcadores(passo.marcadores, {
      nomes: false,
      aoTocar: m => { if (valeAinda(p, passo)) responder(passo, emRevisao, { certo: m.nome === passo.certo, marcador: m.nome }); },
    });
  }

  // Maior ou menor: dois botões grandes; os dois países ficam em destaque no globo.
  function desafioMaior(passo, emRevisao) {
    const p = partida;
    const dois = new Set(passo.lados.map(l => l.a2));
    globo.pintar(pais => dois.has(pais.a2) ? 'destaque' : null);
    const nota = notaDoPasso(emRevisao);
    trocarCorpo(el('div', { class: 'passo', tabindex: '-1' },
      nota && el('p', { class: 'revisao-nota', text: nota }),
      el('p', { class: 'enunciado', id: 'missao-enunciado', text: passo.enunciado }),
      el('div', { class: 'dupla', role: 'group', 'aria-labelledby': 'missao-enunciado' }, passo.lados.map(l =>
        el('button', { type: 'button', text: l.rotulo, onclick: firme(() => { if (valeAinda(p, passo)) responder(passo, emRevisao, { certo: l.a2 === passo.certo, a2: l.a2 }); }) }))),
      el('p', { class: 'miudo', id: 'missao-onde', text: 'Os dois países estão em destaque no globo.' })),
    [nota, passo.enunciado].filter(Boolean).join(' '));
    // sem câmera no roteiro, o globo mostra os dois juntos; se ficam longe demais, mostra o primeiro e avisa
    if (!passo.camera && !globo.enquadrar(passo.lados.map(l => l.a2))) {
      globo.irPara({ pais: passo.lados[0].a2 });
      $('#missao-onde').textContent = 'Os dois países estão em destaque no globo. Gire o globo para ver o outro.';
    }
  }

  // Câmera de um desafio sem "camera" no roteiro: enquadra os pontos; se não cabem juntos, vai para o meio deles.
  // Devolve false quando foi preciso ir para o meio (alguns pontos podem ficar do outro lado do globo).
  function enquadrarPontos(pontos) {
    if (globo.enquadrar(pontos)) return true;
    const rad = Math.PI / 180;
    const lat = pontos.reduce((s, p) => s + p.lat, 0) / pontos.length;
    const lng = Math.atan2(pontos.reduce((s, p) => s + Math.sin(p.lng * rad), 0), pontos.reduce((s, p) => s + Math.cos(p.lng * rad), 0)) / rad;
    globo.irPara({ lat, lng }, { altitude: 2.8 });
    return false;
  }
  const ordinal = n => `${n}º`;
  // Texto escrito no globo: a fonte dos rótulos do globe.gl não tem letra acentuada nem "º" (o que falta vira
  // "?"). No globo vai sem acento e com "1."; o painel mostra o nome por extenso.
  const noGlobo = (nome, k) => `${k == null ? '' : `${k}. `}${nomeDoPonto(nome).normalize('NFD').replace(/[̀-ͯ]/g, '')}`;

  // Ligar origem e destino: tocar os pontos na ordem; o globo numera os escolhidos e liga com uma linha.
  function desafioRota(passo, emRevisao) {
    const p = partida;
    const escolhidos = [];
    const porNome = new Map(passo.pontos.map(m => [m.nome, m]));
    // a lista vai em ordem alfabética: a ordem do roteiro poderia entregar o caminho
    const pontos = passo.pontos.slice().sort((a, b) => nomeDoPonto(a.nome).localeCompare(nomeDoPonto(b.nome), 'pt-BR'));
    const nota = notaDoPasso(emRevisao);
    const seu = el('p', { id: 'rota-seu' });
    const botoes = new Map(pontos.map(m => [m.nome, el('button', { type: 'button', onclick: () => tocar(m.nome) })]));
    const confirmar = el('button', { type: 'button', class: 'primario', text: 'Confirmar', 'aria-label': 'Confirmar o caminho', 'aria-describedby': 'rota-seu',
      onclick: firme(() => { if (valeAinda(p, passo) && escolhidos.length >= 2) responder(passo, emRevisao, { certo: Regras.acertouRota(passo, escolhidos), caminho: escolhidos.slice() }); }) });
    const desfazer = el('button', { type: 'button', text: 'Desfazer', 'aria-label': 'Desfazer o último ponto', onclick: () => {
      if (!valeAinda(p, passo) || !escolhidos.length) return;
      const tirado = escolhidos.pop();
      desenhar(`${nomeDoPonto(tirado)} saiu do caminho.`);
    } });
    const onde = el('p', { class: 'miudo', id: 'missao-onde', hidden: true, text: 'Gire o globo para ver todos os pontos.' });
    const corpo = el('div', { class: 'passo', tabindex: '-1' },
      nota && el('p', { class: 'revisao-nota', text: nota }),
      el('p', { class: 'enunciado', id: 'missao-enunciado', text: passo.enunciado }),
      el('p', { class: 'miudo', text: `De: ${passo.origem}. Para: ${passo.destino}.` }),
      seu,
      el('p', { class: 'miudo', id: 'rota-pontos-titulo', text: 'Pontos de passagem (toque no globo ou aqui):' }),
      el('div', { class: 'escolha-lista', role: 'group', 'aria-labelledby': 'rota-pontos-titulo' }, [...botoes.values()]),
      onde,
      // rótulos curtos, lado a lado: no celular a faixa de botões não pode cobrir a lista de pontos
      el('div', { class: 'acoes fixas' }, confirmar, desfazer));

    function desenhar(anuncio) {
      seu.textContent = escolhidos.length
        ? `Seu caminho: ${escolhidos.map((n, i) => `${ordinal(i + 1)} ${nomeDoPonto(n)}`).join(', ')}.${escolhidos.length < 2 ? ' Escolha pelo menos mais um ponto para confirmar.' : ''}`
        : 'Seu caminho: nenhum ponto ainda. Escolha pelo menos dois, na ordem.';
      for (const [nome, b] of botoes) {
        const k = escolhidos.indexOf(nome);
        b.textContent = k < 0 ? nomeDoPonto(nome) : `${nomeDoPonto(nome)} · ${ordinal(k + 1)} no caminho`;
        b.className = k < 0 ? '' : 'primario';
      }
      const foco = document.activeElement;
      confirmar.disabled = escolhidos.length < 2;
      desfazer.disabled = !escolhidos.length;
      // o botão que tinha o foco ficou desligado: o foco volta para o passo, não some
      if ((foco === confirmar || foco === desfazer) && foco.disabled) corpo.focus({ preventScroll: true });
      // no globo: o número da ordem no nome do ponto (texto, não só cor) e a linha ligando os escolhidos
      globo.mostrarMarcadores(passo.pontos.map(m => {
        const k = escolhidos.indexOf(m.nome);
        return { nome: noGlobo(m.nome, k < 0 ? null : k + 1), lat: m.lat, lng: m.lng, ponto: m.nome, escolhido: k >= 0 };
      }), { aoTocar: m => tocar(m.ponto), confirmar: false, nomes: true, teclado: false, cor: m => m.escolhido ? 'destaque' : null });
      globo.linhas(escolhidos.length >= 2 ? [{ pontos: escolhidos.map(n => porNome.get(n)), estado: 'destaque' }] : []);
      if (anuncio) telas.anunciar(anuncio);
    }
    function tocar(nome) {
      if (!valeAinda(p, passo)) return;
      const k = escolhidos.indexOf(nome);
      if (k >= 0) { telas.anunciar(`${nomeDoPonto(nome)} já é o ${ordinal(k + 1)} do caminho. Para tirar, use "Desfazer".`); return; }
      escolhidos.push(nome);
      desenhar(`${nomeDoPonto(nome)}: ${ordinal(escolhidos.length)} no caminho.`);
    }

    trocarCorpo(corpo, [nota, passo.enunciado, `De: ${passo.origem}. Para: ${passo.destino}.`].filter(Boolean).join(' '));
    desenhar();
    if (!passo.camera && !enquadrarPontos(passo.pontos)) onde.hidden = false;
  }

  // Certo ou errado no mapa: a afirmação, a pista pintada com a legenda e dois botões grandes.
  function desafioAfirmacao(passo, emRevisao) {
    const p = partida;
    pintarPintura(passo.pintura);
    const nota = notaDoPasso(emRevisao);
    const responde = escolha => firme(() => { if (valeAinda(p, passo)) responder(passo, emRevisao, { certo: Regras.acertouAfirmacao(passo, escolha), escolha }); });
    const l = passo.pintura.legenda;
    trocarCorpo(el('div', { class: 'passo', tabindex: '-1' },
      nota && el('p', { class: 'revisao-nota', text: nota }),
      el('p', { class: 'miudo', id: 'missao-pergunta', text: 'Certo ou errado?' }),
      el('p', { class: 'enunciado', id: 'missao-enunciado', text: passo.enunciado }),
      el('p', { class: 'miudo', text: 'Pista: a camada ligada no globo.' }),
      legendaDe(passo.pintura, 'Pista: cores do globo'),
      el('div', { class: 'dupla', role: 'group', 'aria-labelledby': 'missao-pergunta missao-enunciado' },
        el('button', { type: 'button', onclick: responde('certo') }, el('span', { 'aria-hidden': 'true', text: '✓ ' }), 'Certo'),
        el('button', { type: 'button', onclick: responde('errado') }, el('span', { 'aria-hidden': 'true', text: '× ' }), 'Errado'))),
    [nota, 'Certo ou errado?', passo.enunciado, `Pista no globo: ${l.passa}; ${l.naoPassa}; ${l.semDado}.`].filter(Boolean).join(' '));
    if (!passo.camera && passo.paises.length) {
      if (passo.paises.length === 1 || !globo.enquadrar(passo.paises)) globo.irPara({ pais: passo.paises[0] });
    }
  }

  // Resultado da rota: a sequência da pessoa e a certa lado a lado, a linha certa no globo, os pontos fora do caminho.
  function resultadoRota(passo, r) {
    const certo = passo.caminho, seu = r.caminho;
    const coluna = (titulo, nomes, comparar) => el('div', { class: 'fonte-grupo' },
      el('h4', { text: titulo }),
      el('ol', { class: 'respostas' }, nomes.map((n, i) => {
        const ok = !comparar || n === certo[i];
        return el('li', null,
          el('span', { class: `amostra ${ok ? 'certo' : 'errado'}`, 'aria-hidden': 'true', text: ok ? '✓' : '×' }),
          el('span', { text: `${ordinal(i + 1)} ${nomeDoPonto(n)}` }),
          comparar && el('span', { class: 'so-leitor', text: ok ? ' (certo nesta posição)' : ' (errado nesta posição)' }));
      })));
    const fora = passo.fora.map(nomeDoPonto);
    const comLinhas = (passo.linhas || []).length > 0;   // a rota pelo mar do roteiro substitui a reta entre os pontos
    const no = el('div', { class: 'passo' },
      r.certo ? coluna('Seu caminho', seu, false)
        : el('div', { class: 'dupla' }, coluna('Seu caminho', seu, true), coluna('Caminho certo', certo, false)),
      fora.length > 0 && el('p', { class: 'miudo', text: `Fora do caminho: ${lista(fora)}.` }),
      el('p', { class: 'miudo', text: comLinhas ? 'A linha no globo é uma rota possível pelo mar; não é o traçado exato do navio.'
        : 'A linha no globo liga os pontos do caminho certo, na ordem; não é o traçado exato do navio.' }));
    const dito = [
      `Seu caminho: ${seu.map((n, i) => `${ordinal(i + 1)} ${nomeDoPonto(n)}`).join(', ')}.`,
      r.certo ? '' : `Caminho certo: ${certo.map((n, i) => `${ordinal(i + 1)} ${nomeDoPonto(n)}`).join(', ')}.`,
      fora.length ? `Fora do caminho: ${lista(fora)}.` : '',
    ].filter(Boolean).join(' ');
    // no globo: a linha certa, os pontos do caminho com o número e os outros com "fora do caminho"
    const porNome = new Map(passo.pontos.map(m => [m.nome, m]));
    globo.linhas(comLinhas ? passo.linhas.map(l => ({ pontos: l.pontos, estado: 'certo', estilo: l.estilo }))
      : [{ pontos: certo.map(n => porNome.get(n)), estado: 'certo' }]);
    globo.mostrarMarcadores(passo.pontos.map(m => {
      const k = certo.indexOf(m.nome);
      return { nome: k < 0 ? `${noGlobo(m.nome)} (fora do caminho)` : noGlobo(m.nome, k + 1), lat: m.lat, lng: m.lng,
        estado: k >= 0 ? 'certo' : seu.includes(m.nome) ? 'errado' : null };
    }), { nomes: true, cor: m => m.estado });
    globo.enquadrar(certo.map(n => porNome.get(n)));
    return { no, dito };
  }

  // Resultado da afirmação: os números que decidiram (com o ano) e a pista de novo no globo, com a legenda.
  function resultadoAfirmacao(passo) {
    pintarPintura(passo.pintura);
    const no = el('div', { class: 'passo' },
      el('div', { class: 'fonte-grupo' },
        el('h4', { text: 'Os números que decidiram' }),
        el('ul', { class: 'respostas' }, passo.decisao.map(t => el('li', { text: t })))),
      legendaDe(passo.pintura, 'Cores do globo'));
    return { no, dito: `Os números que decidiram: ${passo.decisao.join('. ')}.` };
  }

  /* ------------------------------------------------------------ resultado */
  function responder(passo, emRevisao, r) {
    const p = partida;
    limparGlobo();   // desliga o pedido de país e os pontos, tira a pista e devolve o painel
    if (!emRevisao) {
      (r.certo ? p.acertos : p.erros).push(passo.id);
      if (!r.certo && !p.diaria) p.revisao.push(passo);   // volta uma vez, no fim da missão (na revisão do dia, não)
    }
    atualizarAndamento();
    avisarResposta(p, passo, emRevisao, r);

    // O que dizer de cada resposta (texto) e o que mostrar no globo (cor): os dois dizem o mesmo.
    const linhas = [], numeros = [...passo.numeros];
    let extra = null, extras = [];
    const frase = a2 => {
      const n = Regras.numeroDe(D, a2, passo.campo);
      if (n.erro) return (Jogo.paises.porA2(a2) || {}).nome || a2;
      numeros.push(n);
      return `${n.rotulo}, que ${n.frase} (${n.obs || n.ano})`;
    };
    if (passo.tipo === 'ponto') {
      linhas.push({ estado: r.certo ? 'certo' : 'errado', texto: `Sua resposta: ${nomeDoPonto(r.marcador)}.` });
      if (!r.certo) linhas.push({ estado: 'certo', texto: `Resposta certa: ${nomeDoPonto(passo.certo)}.` });
      const mostrar = passo.marcadores.filter(m => m.nome === passo.certo || m.nome === r.marcador)
        .map(m => ({ nome: nomeDoPonto(m.nome), lat: m.lat, lng: m.lng, certo: m.nome === passo.certo, chave: m.nome }));
      // com lugares no passo, os nomes do desafio (rótulos do globo) saem: tudo fica no estilo dos lugares
      const comLugares = (passo.lugares || []).length > 0;
      globo.mostrarMarcadores(mostrar, { nomes: !comLugares, cor: m => m.certo ? 'certo' : 'errado' });
      if (comLugares) extras = mostrar.map(m => ({ chave: m.chave, nome: m.nome, lat: m.lat, lng: m.lng, lado: 'direita' }));
      const alvo = passo.marcadores.find(m => m.nome === passo.certo);
      if (alvo) globo.irPara({ lat: alvo.lat, lng: alvo.lng });
    } else if (passo.tipo === 'rota') {
      linhas.push({ estado: r.certo ? 'certo' : 'errado', texto: r.certo ? 'Sua resposta: o caminho certo, na ordem certa.' : 'Sua resposta não é o caminho certo.' });
      extra = resultadoRota(passo, r);
    } else if (passo.tipo === 'afirmacao') {
      linhas.push({ estado: r.certo ? 'certo' : 'errado', texto: `Sua resposta: ${r.escolha === 'certo' ? 'Certo' : 'Errado'}.` });
      linhas.push({ estado: r.certo ? null : 'certo', texto: `A afirmação está ${passo.verdadeira ? 'certa' : 'errada'}.` });
      extra = resultadoAfirmacao(passo);
    } else {
      const certas = new Set(passo.certas);
      linhas.push({ estado: r.certo ? 'certo' : 'errado', texto: `Sua resposta: ${frase(r.a2)}.` });
      if (passo.tipo === 'maior') {
        const outro = passo.lados.find(l => l.a2 !== r.a2);
        linhas.push({ estado: r.certo ? null : 'certo', texto: `${r.certo ? 'O outro país' : 'Resposta certa'}: ${frase(outro.a2)}.` });
      } else if (!r.certo && passo.certas.length === 1) {
        linhas.push({ estado: 'certo', texto: `Resposta certa: ${frase(passo.certas[0])}.` });
      } else if (passo.certas.length > 1) {
        const exemplos = (passo.exemplos || []).filter(nome => r.certo ? nome !== (Jogo.paises.porA2(r.a2) || {}).nome : true);
        linhas.push({
          estado: r.certo ? null : 'certo',
          texto: `${r.certo ? 'Era uma das' : 'Havia'} ${plural(passo.certas.length, 'resposta certa', 'respostas certas')}${r.certo ? '' : ', marcadas no globo'}.${exemplos.length ? ` ${r.certo ? 'Outras' : 'Por exemplo'}: ${lista(exemplos)}.` : ''}`,
        });
      }
      // certo: só o país da resposta. errado: o tocado como errado e as respostas certas como certas.
      globo.pintar(pais => pais.a2 === r.a2 ? (r.certo ? 'certo' : 'errado') : !r.certo && certas.has(pais.a2) ? 'certo' : null);
      if (!r.certo && passo.certas.length === 1) globo.irPara({ pais: passo.certas[0] });
    }
    // lugares e linhas do passo: só agora, com a explicação (antes entregariam a resposta). No ponto, a resposta certa
    // e a da pessoa entram como lugares e o globo enquadra todos; na rota, os pontos do caminho já têm nome no globo
    // e a linha é a do resultado; nos outros, a câmera fica onde o desafio a deixou.
    const jaNoGlobo = passo.tipo === 'rota' ? passo.pontos.map(m => m.nome) : [];
    const noGlobo = mostrarLugares(passo, { fora: jaNoGlobo, extras, enquadrar: passo.tipo === 'ponto' });
    if (passo.tipo !== 'rota' && (passo.linhas || []).length) globo.linhas(linhasDoGlobo(passo));
    const ls = lugaresDe(passo);
    const dito = ditoDosLugares(noGlobo);
    if (window.AtlasJogoSom) window.AtlasJogoSom.tocar(r.certo ? 'certo' : 'errado');

    const titulo = r.certo ? 'Acertou' : 'Ainda não';
    const nota = p.diaria ? (r.certo ? 'Saiu da sua lista de revisão.' : 'Ele continua na sua lista de revisão e volta amanhã.')
      : r.certo ? (emRevisao ? 'Agora foi.' : null)
      : emRevisao ? 'Desta vez a missão segue em frente. A resposta fica aqui.'
      : 'Este desafio volta no fim da missão.';
    trocarCorpo(el('div', { class: `resultado ${r.certo ? 'certo' : 'errado'}`, tabindex: '-1' },
      el('p', { class: 'resultado-titulo' }, guia(r.certo ? 'certo' : 'errado', 48),
        el('span', { class: 'icone', 'aria-hidden': 'true', text: r.certo ? '✓' : '×' }), titulo),
      nota && el('p', { class: 'miudo', text: nota }),
      el('ul', { class: 'respostas' }, linhas.map(l => el('li', null,
        el('span', { class: `amostra${l.estado ? ` ${l.estado}` : ''}`, 'aria-hidden': 'true', text: l.estado === 'certo' ? '✓' : l.estado === 'errado' ? '×' : '' }),
        el('span', { text: l.texto })))),
      extra && extra.no,
      el('p', { class: 'explicacao', text: passo.explicacao }),
      dito && el('p', { class: 'so-leitor', text: dito }),
      figuras(passo),
      acoesDoPasso(numeros, passo.fontes, passo.tipo === 'ponto' || passo.tipo === 'rota' ? passo.fonteDosMarcadores : null, ls)),
    [`${titulo}.`, nota, ...linhas.map(l => l.texto), extra && extra.dito, passo.explicacao, dito].filter(Boolean).join(' '));
  }

  // Aviso de cada resposta para o progresso. O país "sobre" o qual o desafio é sai dos dados do próprio desafio.
  function avisarResposta(p, passo, emRevisao, r) {
    // a demonstração e a missão modelo não contam para o progresso (na revisão do dia, a lista não é roteiro)
    if (!ouvintesDaResposta.size || (!p.diaria && !Regras.contaParaProgresso(p.missao))) return;
    const pais = !r.certo ? null : passo.tipo === 'pais' ? r.a2 || null : passo.tipo === 'maior' ? passo.certo || null : null;
    const ev = {
      missao: p.diaria ? p.origem.get(passo) : p.missao.id, desafio: passo.id, tipo: passo.tipo, certo: !!r.certo,
      modo: p.diaria ? 'revisao' : emRevisao ? 'fim-da-missao' : 'missao', pais,
    };
    for (const fn of ouvintesDaResposta) { try { fn({ ...ev }); } catch (e) { console.error(e); } }
  }
  function aoResponder(fn) {
    if (typeof fn !== 'function') throw new TypeError('Informe uma função.');
    ouvintesDaResposta.add(fn);
    return () => ouvintesDaResposta.delete(fn);
  }

  /* ------------------------------------------------------------ fim da revisão do dia */
  function terminarRevisao() {
    const p = partida, total = p.missao.passos.length, errados = p.erros.length;
    p.terminou = true;
    p.passo = null;
    limparGlobo();
    atualizarAndamento();
    if (window.AtlasJogoSom) window.AtlasJogoSom.tocar('fim');
    const placar = `Você acertou ${p.acertos.length} de ${plural(total, 'desafio', 'desafios')}.`;
    const resto = errados
      ? `${plural(errados, 'desafio continua', 'desafios continuam')} na sua lista e ${errados === 1 ? 'volta' : 'voltam'} amanhã.`
      : 'Os acertos saíram da sua lista de revisão.';
    trocarCorpo(el('div', { class: 'passo', tabindex: '-1' },
      el('div', { class: 'fim-titulo' }, guia('comemora', 64), el('h3', { text: 'Revisão concluída' })),
      el('p', { class: 'explicacao', text: placar }),
      el('p', { text: resto }),
      el('div', { class: 'acoes fixas' },
        el('button', { type: 'button', class: 'primario', text: 'Voltar para Hoje', onclick: firme(() => sair()) }))),
    `Revisão concluída. ${placar} ${resto}`);
  }

  /* ------------------------------------------------------------ fim da missão */
  function terminar() {
    if (partida.diaria) return terminarRevisao();
    const p = partida, m = p.missao;
    p.terminou = true;
    p.passo = null;
    limparGlobo();
    atualizarAndamento();
    if (window.AtlasJogoSom) window.AtlasJogoSom.tocar('fim');
    const placar = `Você acertou ${p.acertos.length} de ${plural(m.desafios, 'desafio', 'desafios')} de primeira.`;
    const linha = (rotulo, texto, extra) => el('div', { class: 'fonte-grupo' }, el('h4', { text: rotulo }), el('p', { text: texto }), extra);
    if (p.modelo) {
      // missão modelo: o que se aprendeu, o aviso de que não conta e só jogar de novo ou voltar (nada vai ao progresso)
      const aviso = 'Esta é uma missão de exemplo: ela mostra um formato novo e não conta para a trilha.';
      trocarCorpo(el('div', { class: 'passo', tabindex: '-1' },
        el('div', { class: 'fim-titulo' }, guia('comemora', 64), el('h3', { text: 'Missão concluída' })),
        el('p', { class: 'explicacao', text: placar }),
        linha('O que você aprendeu', m.fim.aprendeu),
        linha('Uma ressalva', m.fim.ressalva),
        el('p', { class: 'fechada-aviso', text: aviso }),
        blocoDeFontes(m.fim.numeros, []),
        el('div', { class: 'acoes fixas' },
          el('button', { type: 'button', class: 'primario', text: 'Jogar de novo', onclick: firme(() => comecar(m)) }),
          el('button', { type: 'button', text: 'Voltar para Hoje', onclick: firme(() => sair()) }))),
      `Missão concluída. ${placar} ${aviso}`);
      return;
    }
    const v = indice ? Regras.vizinhas(indice, m.id) : null;
    const proxima = v && v.proxima;
    // última missão da trilha, com todas as outras (e esta) concluídas: o fim leva à conclusão da trilha. O progresso
    // grava esta missão depois de desenhar o fim (ouvintes abaixo), por isso ela entra na conta aqui.
    const PR = window.AtlasJogoProgresso;
    const fimDaTrilha = !!(v && !proxima && !p.demo && PR && PR.trilhaConcluida(v.trilha, new Set([...concluidas(), m.id])));
    trocarCorpo(el('div', { class: 'passo', tabindex: '-1' },
      el('div', { class: 'fim-titulo' }, guia('comemora', 64), el('h3', { text: 'Missão concluída' })),
      el('p', { class: 'explicacao', text: placar }),
      // o progresso (progresso-tela.js) escreve aqui os carimbos novos e o que volta na revisão
      el('div', { class: 'fim-progresso', hidden: true }),
      linha('O que você aprendeu', m.fim.aprendeu),
      linha('Uma ressalva', m.fim.ressalva),
      linha('E depois', m.fim.convite, proxima && el('p', { class: 'miudo', text: `Próxima missão: ${proxima.titulo}.${proxima.pronta ? '' : ' Ainda está em preparo.'}` })),
      blocoDeFontes(m.fim.numeros, []),
      el('div', { class: 'acoes fixas' },
        proxima && proxima.pronta && el('button', { type: 'button', class: 'primario', text: 'Jogar a próxima', onclick: firme(() => abrir(proxima.id)) }),
        fimDaTrilha && el('button', { type: 'button', class: 'primario', text: 'Ver a conclusão da trilha', onclick: firme(() => telas.ir('trilha', v.trilha.id)) }),
        el('button', { type: 'button', class: (proxima && proxima.pronta) || fimDaTrilha ? null : 'primario', text: 'Voltar para Hoje', onclick: firme(() => sair()) }),
        el('button', { type: 'button', text: 'Jogar de novo', onclick: firme(() => comecar(m)) }))),
    `Missão concluída. ${placar}`);
    if (!Regras.contaParaProgresso(m)) return;   // a demonstração (e a missão modelo, acima) não conta para o progresso
    const resumo = { missao: m.id, acertos: [...p.acertos], erros: [...p.erros] };
    for (const fn of ouvintesDoFim) { try { fn({ ...resumo, acertos: [...resumo.acertos], erros: [...resumo.erros] }); } catch (e) { console.error(e); } }
  }
  function aoTerminar(fn) {
    if (typeof fn !== 'function') throw new TypeError('Informe uma função.');
    ouvintesDoFim.add(fn);
    return () => ouvintesDoFim.delete(fn);
  }

  /* ------------------------------------------------------------ início */
  $('#missao-sair').addEventListener('click', sair);
  telas.aoMudar(r => {
    if (r.tela === 'missao') { if (r.revisao) entrarRevisao(); else entrar(r.missao); }
    else { encerrar(); mostrarAvisoPendente(); }
  });
  indicePronto.then(desenharEntradas, e => {
    console.error('Missões:', e.message || e, ...(e.problemas || []));
    $('#trilhas-lista').replaceChildren(el('p', { text: AVISOS.indice }));
    if (telas.atual() !== 'missao') { avisoPendente = AVISOS.indice; mostrarAvisoPendente(); }   // na missão, entrar() avisa
  });
  // A revisão do dia aberta pelo endereço (recarga) espera o progresso carregar (ele define a lista depois daqui).
  const inicial = telas.rota();
  if (inicial.tela === 'missao') {
    if (!inicial.revisao) entrar(inicial.missao);
    else {
      const depois = () => { if (telas.rota().revisao && !aberta) entrarRevisao(); };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', depois, { once: true }); else setTimeout(depois, 0);
    }
  }

  window.AtlasJogoMissao = Object.freeze({
    abrir, sair, aoTerminar, aoResponder, revisar, definirRevisao, usarConcluidas, desafiosProntos,
    redesenharEntradas: desenharEntradas, indice: () => indicePronto,
    atual: () => partida && {
      missao: partida.missao.id, passo: partida.passo ? partida.passo.id : null, total: partida.missao.passos.length,
      emRevisao: partida.posRevisao >= 0, revisaoDoDia: partida.diaria, terminou: partida.terminou, demonstracao: !!partida.demo, modelo: !!partida.modelo,
    },
  });
  if (window.__jogo) window.__jogo.missao = { get partida() { return partida; }, prontas, get indice() { return indice; } };
})();
