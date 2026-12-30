/*
 * Laboratório · Aplicativo: as telas do jogo fora da lição (Entrada, Aprender, Progresso e o fim da unidade).
 *
 * Lê trilha.json (as jornadas e a ordem das unidades), o arquivo de cada unidade pronta (../unidade/unidades/<id>.json)
 * e o progresso do aparelho (progresso.js). As contas são de regras.js; os ícones e o globo, de desenho.js; os
 * personagens, de ../unidade/turma.js. A tela aberta fica no endereço (#aprender/dinheiro, #progresso/petroleo): o
 * "voltar" do navegador funciona, e a lição volta para a jornada de onde saiu. Formato e regras em LEIAME.md.
 *
 * Cada parte abre o tocador com &de=trilha. Ao terminar, ele deixa um recado (sessionStorage) e volta para cá: a tela
 * Aprender mostra a parte feita e a seguinte em destaque ou, se a unidade acabou, abre o fim da unidade.
 */
(function () {
  'use strict';

  const N = window.LabNucleo, P = window.LabProgresso, R = window.LabRevisao, T = window.LabTurma;
  const G = window.LabTrilhaRegras, D = window.LabDesenho;
  const CHAVE = 'atlas-lab-app', VOLTA = 'atlas-lab-volta';
  const $ = id => document.getElementById(id);
  // a versão vem do endereço deste script: os JSON levam a mesma, para o celular não segurar conteúdo velho
  const V = new URL(document.currentScript.src).searchParams.get('v') || '';
  const comVersao = u => (V ? `${u}?v=${encodeURIComponent(V)}` : u);

  const el = (tag, classe, ...filhos) => {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    e.append(...filhos.filter(f => f != null && f !== false));
    return e;
  };
  const botao = (classe, ...filhos) => { const b = el('button', classe, ...filhos); b.type = 'button'; return b; };
  const link = (classe, href, ...filhos) => { const a = el('a', classe, ...filhos); a.href = href; return a; };
  const soLeitor = t => el('span', 'so-leitor', t);
  const estilo = getComputedStyle(document.documentElement);
  const cor = nome => estilo.getPropertyValue(nome).trim();
  const TINTA = cor('--tinta'), PAPEL = cor('--papel'), APOIO = cor('--apoio');

  let jornadas = [];       // o trilha.json, com as unidades já carregadas
  let onde = null;         // a tela aberta: { tela, jornada, unidade }
  const topo = $('topo'), painel = $('painel');

  /* ============================================================ o que o aplicativo guarda (fora o progresso) */
  // { versao: 1, entrou: true, jornada: "dinheiro" }: se a entrada já passou e a última jornada aberta
  function lerGuardado() {
    try {
      const d = JSON.parse(window.localStorage.getItem(CHAVE));
      if (d && d.versao === 1) return { entrou: d.entrou === true, jornada: typeof d.jornada === 'string' ? d.jornada : '' };
    } catch { /* sem armazenamento, ou estragado: vale como primeira visita */ }
    return { entrou: false, jornada: '' };
  }
  function guardar(mudanca) {
    try { window.localStorage.setItem(CHAVE, JSON.stringify({ versao: 1, ...lerGuardado(), ...mudanca })); } catch { /* segue sem guardar */ }
  }
  // o recado do tocador, lido uma vez só: { unidade, parte, nova }
  function lerVolta() {
    try {
      const d = JSON.parse(window.sessionStorage.getItem(VOLTA));
      window.sessionStorage.removeItem(VOLTA);
      return d && typeof d.unidade === 'string' ? d : null;
    } catch { return null; }
  }

  /* ============================================================ carga */
  async function pedir(u) {
    const r = await fetch(comVersao(u));
    if (!r.ok) throw Object.assign(new Error(`${u} (${r.status})`), { status: r.status });
    return r.json();
  }
  async function carregarUnidade(item) {
    const base = { ...item, situacao: 'em-breve', pergunta: '', partes: [] };
    if (item.pronta !== true) return base;
    try {
      const u = await pedir(`../unidade/unidades/${item.id}.json`);
      const partes = N.partesDaTrilha(u).map(p => ({ id: p.id, tipo: p.tipo, titulo: p.titulo, vale: p.telas.filter(N.valePonto).length }));
      if (!partes.length) return base;
      return { ...base, situacao: 'pronta', pergunta: u.unidade && typeof u.unidade.pergunta === 'string' ? u.unidade.pergunta : '', partes };
    } catch (e) {
      // arquivo que não existe é "em breve"; qualquer outra falha (sem rede, por exemplo) se diz na tela
      return e.status === 404 ? base : { ...base, situacao: 'falhou' };
    }
  }
  async function iniciar() {
    try {
      const d = await pedir('trilha.json');
      jornadas = await Promise.all(d.jornadas.map(async j => ({ ...j, unidades: await Promise.all(j.unidades.filter(u => u && /^[a-z0-9-]+$/.test(u.id)).map(carregarUnidade)) })));
    } catch {
      painel.replaceChildren(el('div', 'aviso-tela', el('h1', 'titulo-erro', 'Não deu para abrir'), el('p', null, 'Confira a internet e tente de novo.'), tentarDeNovo()));
      painel.removeAttribute('aria-busy');
      return;
    }
    prepararFolhas();
    chegar();
    buscarPaises();
    // uma folha aberta fala da tela em que nasceu: trocar de tela fecha a folha
    addEventListener('hashchange', () => { fecharFolhas(); abrir(); focarTitulo(); });
    // de volta da lição, a página pode vir guardada como estava: o recado e o progresso são lidos de novo
    addEventListener('pageshow', ev => { if (ev.persisted) chegar(); });
    // e progresso que mudou noutra aba
    addEventListener('storage', ev => { if (ev.key === null || ev.key === P.CHAVE) desenhar(); });
    addEventListener('resize', pintarGlobos);
  }
  function tentarDeNovo() {
    const b = botao('secundario tentar', 'Tentar de novo');
    b.addEventListener('click', () => location.reload());
    return b;
  }

  /* ============================================================ rotas */
  const contaDe = j => G.calcular(j.unidades, P.ler, P.disponivel);
  const trocarEndereco = (tela, alvo) => history.replaceState(null, '', G.endereco(tela, alvo));
  // a chegada de fora: com o recado do tocador, decide entre o fim da unidade e a parte seguinte
  function fecharFolhas() { for (const d of document.querySelectorAll('dialog[open]')) d.close(); }
  function chegar() {
    fecharFolhas();
    const volta = lerVolta(), achado = volta && G.achar(jornadas, volta.unidade);
    if (achado && achado.unidade) {
      const bloco = contaDe(achado.jornada).blocos.find(b => b.u.id === volta.unidade);
      if (G.mostrarFim(bloco, volta)) trocarEndereco('fim', volta.unidade); else trocarEndereco('aprender', achado.jornada.id);
    }
    abrir();
  }
  function abrir() {
    onde = G.rota(location.hash, lerGuardado(), jornadas);
    // endereço do fim de uma unidade que ainda não foi terminada: a trilha
    if (onde.tela === 'fim' && !G.completo(contaDe(onde.jornada).blocos.find(b => b.u === onde.unidade))) {
      trocarEndereco('aprender', onde.jornada.id);
      onde = { tela: 'aprender', jornada: onde.jornada, unidade: null };
    }
    if (onde.tela !== 'entrada') guardar({ entrou: true, jornada: onde.jornada.id });
    desenhar();
    painel.scrollTop = 0;
    if (R) R.contexto({ lugar: { aprender: 'trilha', fim: 'fim-da-unidade' }[onde.tela] || onde.tela, unidade: onde.unidade ? onde.unidade.id : '' });
  }
  function irPara(tela, alvo) {
    trocarEndereco(tela, alvo);
    abrir();
    focarTitulo();
  }
  function focarTitulo() {
    const h = painel.querySelector('h1');
    if (h) h.focus({ preventScroll: true });
  }
  // o endereço de uma parte no tocador. A saída fica marcada na tela Aprender: é para lá que a lição volta, mesmo
  // aberta pelo Progresso ou pelo fim da unidade
  function linkDaParte(classe, p, ...filhos) {
    const a = link(classe, `../unidade/?${new URLSearchParams({ u: p.unidade.id, parte: p.parte.id, de: 'trilha' })}`, ...filhos);
    a.addEventListener('click', ev => {
      if (ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
      trocarEndereco('aprender', p.unidade.id);
    });
    return a;
  }

  /* ============================================================ tela */
  function desenhar() {
    const conta = contaDe(onde.jornada);
    // redesenhar troca os elementos: o foco do teclado volta para o mesmo controle
    const focado = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
    const chave = focado && focado.dataset.foco;
    document.body.dataset.tela = onde.tela;
    document.body.dataset.momento = { entrada: 'mapa', aprender: 'trilha', progresso: 'fim', fim: 'fim' }[onde.tela];
    document.title = { entrada: 'Atlas', aprender: `${onde.jornada.titulo} · Atlas`, progresso: 'Progresso · Atlas', fim: 'Unidade completa · Atlas' }[onde.tela];
    $('topo-itens').replaceChildren();
    painel.replaceChildren(...TELAS[onde.tela](conta));
    painel.querySelectorAll('h1').forEach(h => { h.tabIndex = -1; });
    painel.removeAttribute('aria-busy');
    desenharBarra();
    pintarGlobos();
    if (focado && !focado.isConnected && chave) {
      const de = [...document.querySelectorAll('[data-foco]')].find(e => e.dataset.foco === chave);
      if (de) de.focus({ preventScroll: true });
    }
  }
  const comFoco = (e, chave) => { e.dataset.foco = chave; return e; };

  function desenharBarra() {
    const b = $('barra'), j = onde.jornada.id;
    b.hidden = onde.tela === 'entrada' || onde.tela === 'fim';
    const itens = [['aprender', 'Aprender', G.endereco('aprender', j)], ['progresso', 'Progresso', G.endereco('progresso', j)], ['globo', 'Globo', '../../']];
    const marca = el('p', 'barra-marca', 'Atlas');
    marca.setAttribute('aria-hidden', 'true');
    b.replaceChildren(marca, ...itens.map(([id, nome, href]) => {
      const atual = id === onde.tela;
      const a = comFoco(link(`barra-item${atual ? ' atual' : ''}`, href, el('span', 'barra-icone', D.icone(id, 24, atual ? PAPEL : TINTA)), el('span', 'barra-nome', nome)), `barra-${id}`);
      if (atual) {
        a.setAttribute('aria-current', 'page');
        // tocar na aba em que já se está não empilha a mesma tela no "voltar"
        a.addEventListener('click', ev => {
          if (ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
          ev.preventDefault();
          irPara(id, j);
        });
      }
      return a;
    }));
  }

  /* ------------------------------------------------------------ personagens e globo */
  function boneco(quem, pose, classe) { return T ? T.boneco(quem, { pose, classe }) : null; }
  // a turma toda; onde fica cada um é do CSS (.turma)
  function turma(pose, classe) {
    const d = el('div', `turma${classe ? ` ${classe}` : ''}`, ...['tuca', 'uni', 'bia', 'cara', 'piter'].map(q => boneco(q, pose, q)));
    d.setAttribute('aria-hidden', 'true');
    return d;
  }
  // cada frase é um bloco: o balão quebra entre uma e outra, e não no meio
  const balao = texto => el('p', 'balao', soLeitor('Bia: '), ...texto.split(/(?<=[.!?]) /).flatMap((f, i) => (i ? [' ', el('span', 'frase', f)] : [el('span', 'frase', f)])));
  function globo(qual) {
    const cv = el('canvas', 'globo');
    cv.setAttribute('aria-hidden', 'true');
    cv.dataset.globo = qual;
    return cv;
  }
  // o contorno chega depois da tela
  let paises = null;
  async function buscarPaises() {
    try {
      const topojson = await fetch('../../vendor/countries-110m.json').then(r => r.json());
      paises = window.topojson.feature(topojson, topojson.objects.countries).features;
      pintarGlobos();
    } catch { /* fica a bola */ }
  }
  const largo = () => window.matchMedia('(min-width: 1100px)').matches;
  function pintarGlobos() {
    const roxo = { lon: -52, lat: -42, mar: cor('--globo-mar'), terra: cor('--globo-terra') };
    const azul = { lon: -40, lat: -35, mar: cor('--oceano'), terra: cor('--cor-terra') };
    for (const cv of painel.querySelectorAll('.globo')) {
      const w = cv.clientWidth, h = cv.clientHeight, coluna = Math.min(w, 520);
      if (cv.dataset.globo === 'aprender') {
        const r = largo() ? 333 : coluna * 0.605;
        D.globo(cv, { ...roxo, r, cx: largo() ? 260 : w / 2, cy: largo() ? r + Math.max(2, h - 233) : r + Math.min(h * 0.32, h - 110) }, paises);
      } else if (largo()) {
        const k = Math.min(1, h / 800);
        D.globo(cv, { ...azul, lon: -30, lat: -30, r: 496 * k, cx: w / 2 + 300, cy: h + 130 * k }, paises);
      } else {
        const r = Math.max(308, coluna * 0.82);
        D.globo(cv, { ...azul, r, cx: w / 2, cy: h * 0.57 - 24 + r }, paises);
      }
    }
  }

  /* ------------------------------------------------------------ entrada */
  function telaEntrada() {
    const b = comFoco(botao('primario comecar', 'Começar'), 'comecar');
    b.addEventListener('click', () => irPara('aprender', onde.jornada.id));
    return [el('section', 'entrada',
      el('div', 'entrada-texto', el('h1', 'entrada-nome', 'Atlas'), el('p', 'entrada-frase', 'Entenda o mundo em lições curtas. Comece pelo dinheiro.'),
        el('p', 'entrada-aviso', P.disponivel ? 'Sem conta. O progresso fica neste aparelho.' : 'Sem conta. Este navegador não deixa guardar o progresso.')),
      el('div', 'entrada-cena', globo('entrada'), turma('neutro')), b), topo];
  }

  /* ------------------------------------------------------------ aprender */
  function telaAprender(conta) {
    const j = onde.jornada, bloco = G.blocoEmVista(conta, onde.unidade), { u, numero, paradas } = bloco;
    const trocar = comFoco(botao('ficha', D.icone(j.icone, 26), el('span', null, soLeitor('Jornada: '), j.titulo, soLeitor('. Trocar de jornada')), D.icone('abaixo', 24, TINTA)), 'jornada');
    trocar.setAttribute('aria-haspopup', 'dialog');
    trocar.addEventListener('click', () => { listarJornadas(); $('jornadas').showModal(); });
    $('topo-itens').append(trocar);
    if (paradas.length) $('topo-itens').append(el('p', 'ficha conta', el('span', null, `${bloco.feitas} de ${paradas.length}`, el('span', 'conta-nome', ' partes'))));

    const total = conta.blocos.length;
    const verTodas = comFoco(botao('ver-todas', `Ver as ${total} unidades`), 'ver-todas');
    const cabeca = el('div', 'unidade-cabeca', el('div', 'unidade-linha', el('p', null, `Unidade ${numero} de ${total}`), total > 1 && verTodas), el('h1', 'unidade-titulo', u.titulo));
    const agora = el('section', 'agora', cabeca);
    if (u.situacao === 'falhou') agora.append(el('p', 'aviso', 'Não consegui carregar esta unidade. Confira a internet.'), tentarDeNovo());
    if (paradas.length) agora.append(el('ol', 'paradas', ...paradas.map((p, i) => desenharParada(p, i, bloco, conta))));
    if (!P.disponivel) agora.append(el('p', 'aviso', 'Este navegador não deixa guardar o progresso. Todas as partes estão abertas.'));
    const cena = el('div', 'cena', globo('aprender'), boneco('bia', G.completo(bloco) ? 'comemora' : 'neutro'), balao(G.fala(conta, bloco)), botaoDeSeguir(conta, bloco));
    agora.append(cena);

    // a lista: a unidade à vista, encolhida (no computador ela já está ao lado), e as outras
    const encolhida = comFoco(botao('unidade encolhida', el('span', 'unidade-icone', D.icone(u.icone, 34)),
      el('span', 'unidade-texto', el('small', null, `Unidade ${numero}`), soLeitor(': '), u.titulo), paradas.length > 0 && el('span', 'unidade-conta', `${bloco.feitas} de ${paradas.length}`)), 'encolhida');
    const suave = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
    encolhida.addEventListener('click', () => { painel.scrollTo({ top: 0, behavior: suave() }); focarTitulo(); });
    const antes = conta.blocos.filter(b => b.numero < numero), depois = conta.blocos.filter(b => b.numero > numero);
    const lista = el('section', 'lista');
    lista.setAttribute('aria-label', 'Unidades da jornada');
    const grupo = (titulo, blocos) => { if (blocos.length) lista.append(el('h2', 'lista-titulo', titulo), el('ul', 'unidades', ...blocos.map(b => el('li', null, desenharUnidade(b, conta))))); };
    grupo('Antes desta', antes);
    lista.append(encolhida);
    grupo('Depois desta', depois);
    const pe = el('div', 'lista-pe', R && R.blocoDaTrilha(), el('p', 'versao', link('link', '../', 'Laboratório'), V && ` · versão ${V}`));
    lista.append(pe);
    // o topo fica preso no alto: a lista para logo abaixo dele (scroll-margin-top, em trilha.css)
    verTodas.addEventListener('click', () => { lista.scrollIntoView({ block: 'start', behavior: suave() }); encolhida.focus({ preventScroll: true }); });
    return [el('div', 'aprender', topo, agora, lista)];
  }

  function desenharParada(p, i, bloco, conta) {
    const r = p.resultado;
    const antes = i > 0 ? `Abre depois da ${i}ª parte` : `Abre depois da unidade ${bloco.numero - 1}`;
    const estado = r ? (r.total ? `${r.acertos} de ${r.total} de primeira` : 'Feita') : p.atual ? (conta.feitas ? 'Continue aqui' : 'Comece aqui') : p.estado === 'liberada' ? 'Já pode jogar' : antes;
    const no = el('span', 'no', r ? D.icone('feito', 26, PAPEL) : p.atual ? D.icone('tocar', 26) : String(p.numero));
    no.setAttribute('aria-hidden', 'true');
    const dentro = [no, el('span', 'parada-texto', p.parte.titulo, soLeitor(r ? '. Feita. ' : '. '), el('small', null, estado))];
    const aberta = p.estado !== 'fechada';
    const alvo = aberta ? comFoco(linkDaParte('parada-alvo', p, ...dentro), `${p.unidade.id}/${p.parte.id}`) : el('div', 'parada-alvo', ...dentro);
    if (p.atual) alvo.setAttribute('aria-current', 'step');
    return el('li', `parada ${p.estado}${p.atual ? ' atual' : ''}`, alvo);
  }
  // unidade em breve ou ainda fechada não é botão; a que já abriu troca a trilha para ela
  function desenharUnidade(b, conta) {
    const { u, numero } = b, abre = G.aberto(b);
    const estado = u.situacao === 'em-breve' ? 'em breve' : u.situacao === 'falhou' ? 'não carregou' : !abre ? `abre depois da ${numero - 1}` : G.completo(b) ? 'completa' : conta.atual && conta.atual.unidade === u ? 'continue aqui' : 'aberta';
    const dentro = [el('span', 'unidade-icone', D.icone(u.icone, 32)), el('span', 'unidade-texto', el('small', null, `Unidade ${numero} · ${estado}`), soLeitor(': '), u.titulo)];
    if (!abre) return el('div', 'unidade fechada', ...dentro, el('span', 'unidade-cadeado', D.icone('cadeado', 24, APOIO)));
    return comFoco(link('unidade', G.endereco('aprender', u.id), ...dentro, el('span', 'unidade-conta', `${b.feitas} de ${b.paradas.length}`)), `unidade-${u.id}`);
  }
  function botaoDeSeguir(conta, bloco) {
    const p = conta.atual;
    if (p && p.unidade === bloco.u) return comFoco(linkDaParte('primario seguir', p, conta.feitas ? 'Continuar' : 'Começar', soLeitor(`: ${p.parte.titulo}`)), 'seguir');
    if (p) return comFoco(link('primario seguir', G.endereco('aprender', p.unidade.id), `Ir para a unidade ${conta.blocos.find(b => b.u === p.unidade).numero}`), 'seguir');
    if (bloco.u.situacao === 'falhou') return null;
    const b = comFoco(botao('primario seguir', 'Escolher outra jornada'), 'seguir');
    b.addEventListener('click', () => { listarJornadas(); $('jornadas').showModal(); });
    return b;
  }

  /* ------------------------------------------------------------ progresso */
  function telaProgresso(conta) {
    const prontas = conta.blocos.filter(b => b.paradas.length), { acertos, total } = G.acertos(prontas);
    // outra jornada com progresso não some: uma linha leva até ela
    const outras = jornadas.filter(j => j !== onde.jornada).map(j => ({ j, c: contaDe(j) })).filter(x => x.c.feitas)
      .map(({ j, c }) => comFoco(link('unidade outra', G.endereco('progresso', j.id), el('span', 'unidade-icone', D.icone(j.icone, 32)),
        el('span', 'unidade-texto', el('small', null, 'Outra jornada'), soLeitor(': '), j.titulo), el('span', 'unidade-conta', `${c.feitas} de ${c.total}`, soLeitor(' partes feitas'))), `outra-${j.id}`));
    // unidade que não carregou se diz na tela: sem isso, parece que o progresso sumiu
    const falhas = conta.blocos.filter(b => b.u.situacao === 'falhou').map(b => b.numero);
    const aviso = falhas.length > 0 && el('div', 'cartao falha', el('p', null, `${falhas.length > 1 ? `As unidades ${falhas.join(', ')} não carregaram` : `A unidade ${falhas[0]} não carregou`}. O que você já fez continua guardado neste aparelho.`), tentarDeNovo());
    if (!conta.feitas && aviso) return [el('div', 'progresso-tela', topo, el('div', 'progresso-cabeca', el('h1', null, 'Seu progresso')), el('div', 'progresso-lista', aviso, ...outras))];
    if (!conta.feitas) {
      const seguir = conta.atual ? comFoco(linkDaParte('primario', conta.atual, 'Ir para a primeira parte'), 'seguir') : link('primario', G.endereco('aprender', onde.jornada.id), 'Ir para a trilha');
      const texto = P.disponivel ? 'Nada por aqui ainda. Faça a primeira parte e volte para ver.' : 'Este navegador não deixa guardar o progresso.';
      return [el('div', 'progresso-tela vazio', topo, el('h1', null, 'Seu progresso'),
        el('div', 'vazio-cena', el('span', 'morro'), el('span', 'muro'), boneco('piter', 'neutro'), el('p', 'balao', soLeitor('Piter: '), texto)), el('div', 'vazio-pe', ...outras, seguir))];
    }
    const partes = el('div', 'segmentos', ...prontas.flatMap(b => b.paradas).map(p => el('span', p.resultado ? 'cheio' : '')));
    partes.setAttribute('aria-hidden', 'true');
    const numero = (n, t) => el('p', 'numero', el('strong', null, n), ' ', el('span', null, t));
    const cartoes = prontas.map(b => {
      const h = el('h2', null, `Unidade ${b.numero}: ${b.u.titulo}`);
      return el('section', 'cartao', h, el('ol', 'linhas', ...b.paradas.map(p => el('li', p.resultado ? 'feita' : '',
        el('span', 'marca', p.resultado ? D.icone('feito', 18, PAPEL) : String(p.numero)), el('span', 'linha-nome', p.parte.titulo),
        el('span', 'linha-placar', p.resultado ? (p.resultado.total ? `${p.resultado.acertos} de ${p.resultado.total}` : 'Feita') : '', soLeitor(!p.resultado ? 'ainda não feita' : p.resultado.total ? ' acertos de primeira' : ''))))));
    });
    const breve = conta.blocos.filter(b => b.u.situacao === 'em-breve').map(b => b.numero);
    const recomecar = comFoco(botao('recomecar', 'Recomeçar do zero'), 'recomecar');
    recomecar.addEventListener('click', () => {
      aApagar = onde.jornada;
      $('recomecar-texto').textContent = `O progresso da jornada ${onde.jornada.do} será apagado deste aparelho. Não dá para desfazer.`;
      $('recomecar').showModal();
    });
    return [el('div', 'progresso-tela', topo,
      el('div', 'progresso-cabeca', el('h1', null, 'Seu ', el('span', null, 'progresso')), el('span', 'sol'), boneco('uni', 'comemora')),
      el('div', 'progresso-numeros', el('div', 'cartao', numero(`${conta.feitas} de ${conta.total}`, 'partes feitas'), partes),
        total > 0 && el('div', 'cartao destaque', numero(`${acertos} de ${total}`, 'acertos de primeira'))),
      el('div', 'progresso-lista', aviso, ...cartoes,
        breve.length > 0 && el('p', 'cartao breve', D.icone('cadeado', 24, APOIO), breve.length > 1 ? `Unidades ${breve[0]} a ${breve[breve.length - 1]} · em breve` : `Unidade ${breve[0]} · em breve`),
        ...outras, el('p', 'progresso-pe', 'Guardado só neste aparelho. ', recomecar)),
      el('div', 'progresso-festa', boneco('bia', 'comemora'), boneco('uni', 'comemora')))];
  }

  /* ------------------------------------------------------------ fim da unidade */
  function telaFim(conta) {
    const i = conta.blocos.findIndex(b => b.u === onde.unidade), bloco = conta.blocos[i];
    const { u, numero } = bloco, fim = u.fim || {}, placar = G.placarDoFim(bloco), proxima = conta.blocos[i + 1];
    const cor5 = ['#6b3fd4', '#43b0f1', '#ffffff', '#ef6a3a', '#eb539b'];
    const confete = el('div', 'confete', ...cor5.concat(cor5.slice(0, 2)).map((c, k) => { const s = el('span'); s.style.background = c; s.style.setProperty('--giro', `${k * 37}deg`); return s; }));
    confete.setAttribute('aria-hidden', 'true');
    const cartao = (n, t) => el('p', 'cartao', el('strong', null, n), el('span', null, t));
    const abre = proxima && G.aberto(proxima) ? proxima.paradas.find(p => !p.resultado) : null;
    const voltar = comFoco(link(abre ? 'secundario' : 'primario', G.endereco('aprender', onde.jornada.id), 'Voltar para a trilha'), 'voltar');
    voltar.addEventListener('click', ev => { ev.preventDefault(); irPara('aprender', onde.jornada.id); });
    return [el('section', `fim${abre ? ' dois-botoes' : ''}`,
      el('div', 'fim-topo', el('p', 'fim-olho', `Unidade ${numero} completa`), el('h1', null, fim.titulo || 'Parabéns!')),
      el('div', 'fim-cena', el('span', 'morro'), confete, turma('comemora', 'festa')),
      el('div', 'fim-pe', (u.pergunta || fim.resposta) && el('div', 'cartao resposta', el('p', 'resposta-pergunta', u.pergunta), fim.resposta && el('p', 'resposta-texto', fim.resposta)),
        el('div', 'fim-placar-app', cartao(`${placar.feitas} de ${placar.partes}`, 'partes feitas'), placar.total > 0 && cartao(`${placar.acertos} de ${placar.total}`, 'de primeira')),
        abre && linkDaParte('primario', abre, `Começar a unidade ${proxima.numero}`), voltar)), topo];
  }
  const TELAS = { entrada: telaEntrada, aprender: telaAprender, progresso: telaProgresso, fim: telaFim };

  /* ============================================================ folhas */
  function listarJornadas() {
    $('jornadas-lista').replaceChildren(...jornadas.map(j => {
      const atual = j === onde.jornada;
      const b = botao(`jornada${atual ? ' atual' : ''}`, D.icone(j.icone, 58), el('span', 'jornada-texto', el('strong', null, j.titulo), soLeitor('. '), el('span', null, G.resumo(contaDe(j)))), atual && el('span', 'jornada-marca', D.icone('feito', 18, PAPEL)));
      if (atual) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', () => { $('jornadas').close(); irPara('aprender', j.id); });
      return b;
    }));
  }
  let aApagar = null;   // a jornada escrita no texto da folha, e não a que estiver na tela na hora do toque
  function prepararFolhas() {
    const js = $('jornadas'), d = $('recomecar');
    $('jornadas-fechar').append(D.icone('fechar', 24, TINTA));
    $('jornadas-fechar').addEventListener('click', () => js.close());
    for (const f of [js, d]) f.addEventListener('click', ev => { if (ev.target === f) f.close(); });   // toque fora da folha
    $('recomecar-nao').addEventListener('click', () => d.close());
    $('recomecar-sim').addEventListener('click', () => {
      const j = aApagar;
      d.close();
      if (!j) return;
      P.apagar(j.unidades.map(u => u.id));
      irPara('aprender', j.id);
    });
  }

  iniciar();
})();
