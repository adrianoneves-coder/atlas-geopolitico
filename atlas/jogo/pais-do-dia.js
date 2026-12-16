/*
 * Atlas · Jogo: país do dia. Cartão na aba Hoje e tela própria (endereço #dia), com seis pistas, até seis
 * tentativas (no globo, com confirmação, ou pela busca), distância e direção a cada erro, e no fim a explicação,
 * o link para o perfil no Explorar e a imagem do resultado para compartilhar ou baixar.
 * Lê window.ATLAS (../js/data.js), AtlasJogoDia (dia.js: as regras, sem tela) e AtlasJogo (jogo.js).
 * Carrega depois de jogo.js e de missao.js.
 *
 * Estado no aparelho: seção 'dia' de atlas.jogo (formato e validação em dia.js, validarEstado). Guarda só o dia
 * em curso: { data, pais, tentativas, desfecho }. Recarregar mantém as tentativas; abrir de novo no mesmo dia,
 * depois do fim, mostra o resultado. Gravação negada não trava nada: o jogo segue na memória até fechar a página.
 * Se uma atualização dos dados trocar o país de hoje no meio do dia, quem já começou continua com o país guardado
 * (desde que ele ainda tenha as seis pistas).
 *
 * Virada do dia (meia-noite de Brasília) com a página aberta: o jogo confere a data ao abrir a tela, ao voltar para
 * a aba do navegador, a cada tentativa e a cada 15 segundos com a tela aberta. Tentativa confirmada depois da
 * virada não conta para o dia anterior: a tela troca para o país novo e avisa.
 *
 * API: window.AtlasJogoPaisDoDia
 *   abrir()          abre a tela (#dia).
 *   hoje()           null, ou cópia de { data, pais, tentativas, desfecho } do dia em curso.
 *   aoTerminar(fn)   fn({ data, pais, acertou, tentativas }) quando a pessoa termina o jogo do dia (acerto ou
 *                    seis erros), uma vez por dia. Devolve como parar de ouvir. Quem ouve: progresso-tela.js
 *                    (sequência de dias e carimbo no passaporte).
 *
 * "Apagar meu progresso" (ou outra aba que apaga a chave): o estado avisa por aoRecarregar e o jogo do dia volta
 * ao começo, como para quem nunca jogou.
 *
 * RELÓGIO SIMULADO (só para conferir). O relógio fica em relogio.js (AtlasJogoRelogio) e vale também para a
 * sequência de dias e a revisão:
 *   No console:  __jogo.relogio('2026-12-15T23:59:30-03:00')   o relógio do jogo começa nesse instante e anda
 *                                                              junto com o real (dá para ver a virada).
 *                __jogo.relogio(() => Date.parse('2027-01-01T12:00:00-03:00'))   relógio por função.
 *                __jogo.relogio(null)                          volta ao relógio do aparelho.
 *                __jogo.dia.paisDe('2026-12-20')               país de uma data (código), sem abrir nada.
 *                __jogo.dia.recomecar()                        apaga o jogo guardado do dia, para jogar de novo.
 *   No endereço, só em localhost:  ?relogio=2026-12-15T23:59:30-03:00#dia  (o mesmo que a primeira linha,
 *                aplicado ao carregar; vale a cada recarga). Use -03:00 ou Z no fuso (o "+" vira espaço).
 *   O jogo guardado leva a data simulada: ao voltar ao relógio real, o dia real começa um jogo novo.
 *
 * Texto de dados entra na página só por textContent.
 */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const Jogo = window.AtlasJogo, Dia = window.AtlasJogoDia, D = window.ATLAS;
  if (!Jogo || !Dia || !window.AtlasJogoRelogio) { console.error('País do dia: faltam jogo.js, dia.js ou relogio.js.'); return; }
  const { globo, telas, estado } = Jogo;
  const TOTAL = Dia.TENTATIVAS;
  const PUBLICADO = 'https://adrianoneves-coder.github.io/atlas-geopolitico/jogo/';
  const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.hostname.endsWith('.localhost');
  const AVISO_VIROU = 'Virou o dia em Brasília: chegou um país novo.';
  const VIGIA_MS = 15000;

  /* ------------------------------------------------------------ utilitários de tela (como em missao.js) */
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
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  const kmFmt = new Intl.NumberFormat('pt-BR');
  const km = v => `${kmFmt.format(v)} km`;
  const nomeDe = a2 => { const p = Jogo.paises.porA2(a2); return p ? p.nome : a2; };
  let trocadoEm = 0;
  const firme = fn => () => { if (performance.now() - trocadoEm > 350) fn(); };

  /* ------------------------------------------------------------ relógio (relogio.js) */
  const Relogio = window.AtlasJogoRelogio;
  const agora = () => Relogio.agora();
  // __jogo.relogio(x): troca o relógio do jogo inteiro (definir avisa este arquivo, que confere a data).
  function relogio(x) {
    Relogio.definir(x);
    return { agora: new Date(agora()).toISOString(), data: Dia.dataDe(agora()) };
  }

  /* ------------------------------------------------------------ estado */
  let registrado = false;
  try { estado.registrar('dia', Dia.validarEstado, null); registrado = true; } catch (e) { console.error(e); }
  function lerGuardado() {
    if (!registrado) return null;
    try { return estado.ler('dia'); } catch (e) { console.error(e); return null; }
  }
  // Gravação negada (cota, modo privado): o estado avisa e o jogo segue com o valor na memória.
  function guardar() {
    if (!registrado || !atual) return;
    try { estado.gravar('dia', atual); } catch (e) { console.error(e); }
  }
  const elegivel = a2 => Dia.elegiveis(D).some(p => p.a2 === a2);
  function jogoDe(data) {
    const g = lerGuardado();
    if (g && g.data === data && elegivel(g.pais) && g.tentativas.every(a2 => Dia.tentativa(D, g.pais, a2))) return g;
    const p = Dia.paisDaData(data, D);
    return p ? { data, pais: p.a2, tentativas: [], desfecho: null } : null;
  }

  let atual = null;   // jogo do dia em curso
  let dataAtual = null;
  // Confere a data de Brasília. Mudou: troca o jogo (sem desenhar a tela) e devolve true.
  function atualizarData() {
    const data = Dia.dataDe(agora());
    if (data === dataAtual) return false;
    const primeira = dataAtual === null;
    dataAtual = data;
    atual = jogoDe(data);
    liberarImagem();
    desenharCartao();
    return !primeira;
  }
  function checarDia() {
    if (!atualizarData()) return false;
    if (aberta) entrar(AVISO_VIROU);
    return true;
  }

  /* ------------------------------------------------------------ cartão em Hoje */
  function desenharCartao() {
    const c = $('#hoje-dia');
    if (!atual) { c.hidden = true; return; }
    const n = atual.tentativas.length;
    let resumo, botao, miudo = 'Seis pistas, seis tentativas, um país igual para todo mundo.';
    if (atual.desfecho === 'acertou') { resumo = `Você acertou na ${n}ª tentativa: era ${nomeDe(atual.pais)}.`; botao = 'Ver o resultado'; miudo = 'Amanhã tem outro país.'; }
    else if (atual.desfecho === 'errou') { resumo = `Não foi desta vez: era ${nomeDe(atual.pais)}.`; botao = 'Ver o resultado'; miudo = 'Amanhã tem outro país.'; }
    else if (n) { resumo = `Você já fez ${plural(n, 'tentativa', 'tentativas')} de ${TOTAL} hoje.`; botao = 'Continuar'; }
    else { resumo = 'Descubra o país de hoje com até seis pistas tiradas dos dados.'; botao = 'Jogar'; }
    $('#hoje-dia-resumo').textContent = resumo;
    $('#hoje-dia-miudo').textContent = miudo;
    const b = $('#hoje-dia-abrir');
    b.textContent = botao;
    b.setAttribute('aria-label', `${botao}: país do dia`);
    c.hidden = false;
  }

  /* ------------------------------------------------------------ tela */
  let aberta = false, vigia = 0;
  // O pedido de país fica ligado o jogo inteiro: refazê-lo a cada tentativa tiraria o foco da busca.
  let pedindo = false;
  function limparGlobo() { pedindo = false; globo.limpar(); }
  const abrir = () => telas.ir('dia');
  function entrar(aviso) {
    const virou = atualizarData();
    aberta = true;
    if (!vigia) vigia = setInterval(checarDia, VIGIA_MS);
    limparGlobo();
    const nota = aviso || (virou ? AVISO_VIROU : null);
    desenhar(nota);
    if (nota) telas.anunciar(nota);
    const ativo = document.activeElement;
    if (!(nota && ativo && ativo.tagName === 'INPUT')) $('#t-dia').focus({ preventScroll: true });
  }
  function sair() {
    if (!aberta) return;
    aberta = false;
    clearInterval(vigia); vigia = 0;
    const ativo = document.activeElement;
    const focoAqui = !ativo || ativo === document.body || $('#doca').contains(ativo) || $('#marcadores').contains(ativo);
    limparGlobo();
    $('#painel').classList.remove('dia-jogando');
    $('#dia-corpo').replaceChildren();
    $('#dia-andamento').textContent = '';
    const t = telas.atual();
    const titulo = t === 'missao' || t === 'dia' ? null : $(`#t-${t}`);
    if (focoAqui && titulo) titulo.focus({ preventScroll: true });
  }

  function desenhar(nota) {
    const corpo = $('#dia-corpo');
    trocadoEm = performance.now();
    if (!atual) {
      $('#dia-andamento').textContent = '';
      corpo.replaceChildren(el('p', { text: 'Hoje não deu para escolher o país: faltam dados no Atlas. Tente de novo mais tarde.' }));
      return;
    }
    if (atual.desfecho) desenharFim(nota);
    else desenharJogo(nota);
    $('#painel').scrollTop = 0;
    $('#doca').scrollTop = 0;
  }

  /* ------------------------------------------------------------ jogo em andamento */
  function desenharJogo(nota) {
    const pistas = Dia.pistas(D, atual.pais);
    const n = atual.tentativas.length, abertas = Math.min(TOTAL, n + 1), restam = TOTAL - n;
    $('#painel').classList.add('dia-jogando');
    $('#dia-andamento').textContent = `${Dia.dataBR(atual.data)} · pista ${abertas} de ${TOTAL} · ${plural(restam, 'tentativa restante', 'tentativas restantes')}`;
    const tentados = new Set(atual.tentativas);
    globo.pintar(p => tentados.has(p.a2) ? 'errado' : null);
    if (!pedindo) { globo.pedirPais({ umaVez: false, aoConfirmar: tentar }); pedindo = true; }

    // a pista mais nova vem primeiro; o número diz a ordem (da mais difícil à mais fácil)
    const itens = [];
    for (let i = abertas - 1; i >= 0; i--) itens.push(desenharPista(pistas[i], i, i === abertas - 1 && n > 0));
    const corpo = el('div', { class: 'dia' },
      nota && el('p', { class: 'dia-nota', text: nota }),
      // a busca vem antes do painel na página: este atalho, que só aparece com o foco do teclado, leva até ela
      el('button', { type: 'button', class: 'atalho', text: 'Ir para a busca de país', onclick: () => $('#busca-campo').focus() }),
      n === 0 && el('p', { class: 'miudo', text: 'Toque num país no globo e confirme, ou escreva o nome na busca.' }),
      el('h3', { class: n > 0 ? 'so-leitor' : null, text: abertas === 1 ? 'Primeira pista' : 'Pistas' }),
      el('ol', { class: 'dia-pistas', reversed: true }, itens),
      n > 0 && el('h3', { text: 'Suas tentativas' }),
      n > 0 && listaDeTentativas(atual.tentativas));
    $('#dia-corpo').replaceChildren(corpo);
  }

  function desenharPista(p, i, nova) {
    const li = el('li', { class: `dia-pista${nova ? ' nova' : ''}` },
      el('h4', null, `Pista ${i + 1} · ${p.titulo}`, nova && el('span', { class: 'selo', text: 'nova' })),
      p.linhas.length > 0 && el('ul', null, p.linhas.map(t => el('li', { text: t }))));
    if (p.id === 'contorno') li.append(desenharContorno(p));
    if (p.id === 'bandeira') li.append(desenharBandeira(p));
    return li;
  }

  // Contorno: o mesmo mapa que o globo usa (atlas/vendor), carregado uma vez.
  let contornos = null;
  function carregarContornos() {
    if (!contornos) {
      contornos = fetch('../vendor/countries-110m.json')
        .then(r => { if (!r.ok) throw new Error(`contorno: resposta ${r.status}`); return r.json(); })
        .then(m => {
          if (typeof topojson === 'undefined') throw new Error('contorno: topojson não carregou');
          return new Map(topojson.feature(m, m.objects.countries).features.map(f => [String(f.id), f]));
        })
        .catch(e => { contornos = null; throw e; });
    }
    return contornos;
  }
  function desenharContorno(p) {
    const caixa = el('div', { class: 'dia-contorno' }, el('p', { class: 'miudo', role: 'status', text: 'Carregando o contorno…' }));
    carregarContornos().then(mapa => {
      const aneis = Dia.contorno(mapa.get(String(p.mapaId)), { tamanho: 100 });
      if (!aneis.length) throw new Error('contorno vazio');
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 100 100');
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', p.alt);
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', aneis.map(a => `M${a.map(([x, y]) => `${x} ${y}`).join('L')}Z`).join(''));
      path.setAttribute('fill-rule', 'evenodd');
      svg.append(path);
      caixa.replaceChildren(svg);
    }).catch(e => {
      console.error('País do dia:', e);
      caixa.replaceChildren(el('p', { class: 'dia-falta', text: 'O contorno não carregou. O jogo segue com as outras pistas.' }));
    });
    return caixa;
  }
  // Bandeira de flagcdn.com, como na página do Atlas. Se não carregar, a pista avisa e o jogo segue.
  function desenharBandeira(p) {
    const caixa = el('div', { class: 'dia-bandeira' });
    const falhou = () => caixa.replaceChildren(el('p', { class: 'dia-falta', text: 'A bandeira não carregou (ela vem da internet). O jogo segue com as outras pistas.' }));
    const img = el('img', { alt: p.alt, width: 160, height: 107, decoding: 'async' });
    const prazo = setTimeout(() => { if (!img.complete || !img.naturalWidth) falhou(); }, 10000);
    img.addEventListener('load', () => clearTimeout(prazo));
    img.addEventListener('error', () => { clearTimeout(prazo); falhou(); });
    img.src = p.bandeira;
    caixa.append(img);
    return caixa;
  }

  // Na tela os nomes aparecem; só a imagem para compartilhar não leva nome nenhum.
  function listaDeTentativas(codigos) {
    return el('ol', { class: 'respostas dia-tentativas' }, codigos.map((a2, i) => {
      const t = Dia.tentativa(D, atual.pais, a2);
      const nome = nomeDe(a2);
      let texto;
      if (t.certo) texto = `${i + 1}. ${nome}: acertou.`;
      else if (t.km == null || !t.direcao) texto = `${i + 1}. ${nome}: sem distância.`;
      else texto = `${i + 1}. ${nome}: o país do dia fica a ${km(t.km)}, a ${t.direcao.nome}.`;
      return el('li', null,
        el('span', { class: `amostra ${t.certo ? 'certo' : 'errado'}`, 'aria-hidden': 'true', text: t.certo ? '✓' : '×' }),
        el('span', { text: texto }),
        t.direcao && el('span', { class: 'seta', 'aria-hidden': 'true', text: t.direcao.seta }));
    }));
  }

  function tentar(pais) {
    if (checarDia()) return;   // virou o dia: a tentativa não conta e a tela já mostra o país novo
    if (!aberta || !atual || atual.desfecho) return;
    if (atual.tentativas.includes(pais.a2)) {
      const aviso = `Você já tentou ${pais.nome} hoje. Escolha outro país.`;
      desenhar(aviso);
      telas.anunciar(aviso);
      return;
    }
    const t = Dia.tentativa(D, atual.pais, pais.a2);
    if (!t) return;
    const tentativas = [...atual.tentativas, pais.a2];
    const desfecho = t.certo ? 'acertou' : tentativas.length >= TOTAL ? 'errou' : null;
    atual = { ...atual, tentativas, desfecho };
    guardar();
    desenharCartao();
    if (desfecho) { terminar(); return; }
    const pista = Dia.pistas(D, atual.pais)[tentativas.length];
    const onde = t.km != null && t.direcao ? ` O país do dia fica a ${km(t.km)}, a ${t.direcao.nome}.` : '';
    const nota = `${pais.nome} não é o país do dia.${onde} Nova pista: ${pista.titulo}.`;
    desenhar(nota);
    telas.anunciar(`${nota} ${plural(TOTAL - tentativas.length, 'tentativa restante', 'tentativas restantes')}.`);
  }

  /* ------------------------------------------------------------ fim */
  const ouvintesDoFim = new Set();
  function aoTerminar(fn) {
    if (typeof fn !== 'function') throw new TypeError('Informe uma função.');
    ouvintesDoFim.add(fn);
    return () => ouvintesDoFim.delete(fn);
  }
  function terminar() {
    const resumo = { data: atual.data, pais: atual.pais, acertou: atual.desfecho === 'acertou', tentativas: [...atual.tentativas] };
    desenhar(null);
    const titulo = resumo.acertou ? `Acertou na ${resumo.tentativas.length}ª tentativa.` : 'Não foi desta vez.';
    telas.anunciar(`${titulo} O país do dia era ${nomeDe(resumo.pais)}.`);
    const corpo = $('#dia-corpo .resultado');
    if (corpo) corpo.focus({ preventScroll: true });
    for (const fn of ouvintesDoFim) { try { fn({ ...resumo, tentativas: [...resumo.tentativas] }); } catch (e) { console.error(e); } }
  }

  let serieFontes = 0;
  function linkDaFonte(f) {
    if (!f.url) return f.texto;
    return el('a', { href: f.url, target: '_blank', rel: 'noopener' }, f.texto, el('span', { class: 'so-leitor', text: ' (abre em nova aba)' }));
  }
  function blocoDeFontes(grupos) {
    const id = `dia-fontes-${++serieFontes}`;
    const painel = el('div', { class: 'fontes', id, hidden: true }, grupos.map(g => el('div', { class: 'fonte-grupo' },
      el('h4', { text: g.titulo }),
      g.itens.length > 0 && el('ul', null, g.itens.map(t => el('li', { text: t }))),
      g.fontes.map(f => el('p', null, 'Fonte: ', linkDaFonte(f))))));
    const botao = el('button', { type: 'button', text: 'De onde vem isso?', 'aria-expanded': 'false', 'aria-controls': id });
    botao.addEventListener('click', () => {
      painel.hidden = !painel.hidden;
      botao.setAttribute('aria-expanded', String(!painel.hidden));
      if (!painel.hidden) painel.scrollIntoView({ block: 'nearest' });
    });
    return [botao, painel];
  }

  function desenharFim(nota) {
    limparGlobo();   // sem pedido de país nem busca: o jogo do dia acabou
    $('#painel').classList.remove('dia-jogando');
    const acertou = atual.desfecho === 'acertou', n = atual.tentativas.length;
    const alvo = Jogo.paises.porA2(atual.pais);
    const ex = Dia.explicacao(D, atual.pais);
    $('#dia-andamento').textContent = `${Dia.dataBR(atual.data)} · ${acertou ? `acertou na ${n}ª de ${TOTAL} tentativas` : `${TOTAL} tentativas, sem acerto`}`;
    const errados = new Set(atual.tentativas.filter(a2 => a2 !== atual.pais));
    globo.pintar(p => p.a2 === atual.pais ? 'certo' : errados.has(p.a2) ? 'errado' : null);
    globo.irPara({ pais: atual.pais });

    const titulo = acertou ? `Acertou na ${n}ª tentativa` : 'Não foi desta vez';
    const bandeira = el('img', { class: 'dia-bandeira-mini', alt: `Bandeira: ${alvo.nome}`, width: 48, height: 32, src: `https://flagcdn.com/w80/${alvo.a2.toLowerCase()}.png` });
    bandeira.addEventListener('error', () => bandeira.remove());
    const [botaoFontes, painelFontes] = blocoDeFontes(ex ? ex.fontes : []);
    const estadoImagem = el('p', { class: 'miudo', role: 'status' });
    const previa = el('figure', { class: 'dia-previa' },
      el('img', { alt: '', hidden: true }),
      el('figcaption', { class: 'miudo', text: 'Imagem do resultado: mostra as tentativas sem dizer qual é o país.' }));
    const fim = el('div', { class: `resultado ${acertou ? 'certo' : 'errado'}`, tabindex: '-1' },
      nota && el('p', { class: 'dia-nota', text: nota }),
      el('p', { class: 'resultado-titulo' }, el('span', { class: 'icone', 'aria-hidden': 'true', text: acertou ? '✓' : '×' }), titulo),
      el('h3', { class: 'dia-alvo' }, bandeira, `O país do dia: ${alvo.nome}`),
      ex && el('p', { class: 'explicacao', text: ex.frase }),
      acertou && el('p', { class: 'miudo', text: `Carimbo no seu passaporte: ${alvo.nome}.` }),
      ex && el('ul', { class: 'dia-fatos' }, ex.fatos.map(t => el('li', { text: t }))),
      el('a', { class: 'botao', href: `../#pais=${encodeURIComponent(alvo.a2)}` }, `Ver o perfil de ${alvo.nome} no Explorar`),
      errados.size > 0 && el('ul', { class: 'legenda', 'aria-label': 'Cores do globo' },
        el('li', null, el('span', { class: 'amostra certo', 'aria-hidden': 'true', text: '✓' }), 'O país do dia'),
        el('li', null, el('span', { class: 'amostra errado', 'aria-hidden': 'true', text: '×' }), 'Suas tentativas')),
      el('h4', { text: 'Suas tentativas' }),
      listaDeTentativas(atual.tentativas),
      previa,
      el('div', { class: 'acoes' },
        el('button', { type: 'button', class: 'primario', text: 'Compartilhar', onclick: firme(() => compartilhar(estadoImagem)) }),
        el('button', { type: 'button', text: 'Baixar a imagem', onclick: firme(() => baixarImagem(estadoImagem)) }),
        botaoFontes),
      painelFontes,
      estadoImagem,
      el('p', { class: 'miudo', text: 'Amanhã tem outro país. O resultado fica guardado só neste aparelho.' }));
    $('#dia-corpo').replaceChildren(fim);
    mostrarPrevia(previa.querySelector('img'));
  }

  /* ------------------------------------------------------------ imagem do resultado */
  let imagemPronta = null, urlPrevia = null;
  function liberarImagem() {
    imagemPronta = null;
    if (urlPrevia) { URL.revokeObjectURL(urlPrevia); urlPrevia = null; }
  }
  function enderecoDoJogo() {
    if (/^https?:$/.test(location.protocol) && !LOCAL) return `${location.origin}${location.pathname.replace(/index\.html$/, '')}#dia`;
    return `${PUBLICADO}#dia`;
  }
  function resumoParaCompartilhar() {
    return {
      data: atual.data, acertou: atual.desfecho === 'acertou', url: enderecoDoJogo(),
      tentativas: atual.tentativas.map(a2 => { const t = Dia.tentativa(D, atual.pais, a2); return { certo: t.certo, km: t.km, direcao: t.direcao }; }),
    };
  }
  function imagem() {
    if (!imagemPronta) {
      const r = resumoParaCompartilhar();
      imagemPronta = new Promise((ok, falha) => {
        try { desenharImagem(r).toBlob(b => b ? ok(b) : falha(new Error('toBlob vazio')), 'image/png'); } catch (e) { falha(e); }
      });
      imagemPronta.catch(() => { imagemPronta = null; });
    }
    return imagemPronta;
  }
  function mostrarPrevia(img) {
    const r = resumoParaCompartilhar();
    imagem().then(b => {
      if (!img.isConnected) return;
      if (urlPrevia) URL.revokeObjectURL(urlPrevia);
      urlPrevia = URL.createObjectURL(b);
      img.alt = Dia.textoResultado({ ...r, url: '' }).split('\n').map(l => l.replace(/\.$/, '')).join('. ') + '.';
      img.src = urlPrevia;
      img.hidden = false;
    }).catch(e => console.error('País do dia: imagem', e));
  }
  const nomeDoArquivo = () => `atlas-pais-do-dia-${atual.data}.png`;
  function baixar(blob) {
    const url = URL.createObjectURL(blob);
    const a = el('a', { href: url, download: nomeDoArquivo(), hidden: true });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  function dizer(alvo, texto) { alvo.textContent = ''; requestAnimationFrame(() => { alvo.textContent = texto; }); }
  async function baixarImagem(status) {
    try { baixar(await imagem()); dizer(status, 'A imagem foi baixada.'); }
    catch (e) { console.error(e); dizer(status, 'Não deu para criar a imagem neste navegador.'); }
  }
  // Compartilhar: a folha de compartilhamento do aparelho, com o arquivo, quando o navegador aceita; senão, baixa.
  async function compartilhar(status) {
    let blob;
    try { blob = await imagem(); } catch (e) { console.error(e); dizer(status, 'Não deu para criar a imagem neste navegador.'); return; }
    const texto = Dia.textoResultado(resumoParaCompartilhar());
    try {
      const arquivo = new File([blob], nomeDoArquivo(), { type: 'image/png' });
      if (navigator.canShare && navigator.share && navigator.canShare({ files: [arquivo] })) {
        await navigator.share({ files: [arquivo], title: 'Atlas · País do dia', text: texto });
        return;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;   // a pessoa fechou a folha de compartilhamento
      console.warn('País do dia: compartilhar', e);
    }
    baixar(blob);
    dizer(status, 'Não deu para abrir o compartilhamento aqui: a imagem foi baixada.');
  }

  // PNG 1080 × 1350, desenhado aqui: data, tentativas (distância e direção, certo e errado por símbolo e texto) e o
  // endereço do jogo. Sem nome, contorno ou bandeira de país nenhum.
  function desenharImagem(r) {
    const W = 1080, H = 1350, M = 80;
    const cs = getComputedStyle(document.documentElement);
    const cor = (n, reserva) => cs.getPropertyValue(n).trim() || reserva;
    const C = { fundo: cor('--bg', '#05070c'), painel: cor('--panel-solid', '#0d111a'), texto: cor('--text', '#f0efec'), texto2: cor('--text-2', '#c3c2b7'),
      fraco: cor('--muted', '#898781'), linha: 'rgba(255,255,255,0.12)', certo: cor('--cor-certo', '#3987e5'), errado: cor('--cor-errado', '#d95926') };
    const FONTE = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    g.fillStyle = C.fundo; g.fillRect(0, 0, W, H);
    g.fillStyle = C.painel;
    g.beginPath(); (g.roundRect ? g.roundRect(40, 40, W - 80, H - 80, 36) : g.rect(40, 40, W - 80, H - 80)); g.fill();
    const escrever = (t, x, y, tam, c, peso = 400, alinhar = 'left') => {
      g.font = `${peso} ${tam}px ${FONTE}`; g.fillStyle = c; g.textAlign = alinhar; g.textBaseline = 'middle'; g.fillText(t, x, y);
    };
    escrever('Atlas · Jogo', M + 20, 130, 38, C.fraco, 600);
    escrever('País do dia', M + 20, 215, 84, C.texto, 800);
    escrever(Dia.dataBR(r.data), M + 20, 295, 44, C.texto2, 500);
    const n = r.tentativas.length;
    escrever(r.acertou ? `Acertei na ${n}ª de ${TOTAL} tentativas` : `Não acertei em ${TOTAL} tentativas`, M + 20, 385, 50, C.texto, 700);

    const topo = 450, passo = 118;
    for (let i = 0; i < TOTAL; i++) {
      const y = topo + i * passo + passo / 2, t = r.tentativas[i];
      g.strokeStyle = C.linha; g.lineWidth = 2;
      g.beginPath(); g.moveTo(M + 20, topo + i * passo); g.lineTo(W - M - 20, topo + i * passo); g.stroke();
      escrever(String(i + 1), M + 40, y, 44, C.fraco, 700, 'center');
      // símbolo: círculo cheio com ✓ ou ×; tentativa não usada, círculo vazio
      const cx = M + 130;
      g.beginPath(); g.arc(cx, y, 34, 0, 2 * Math.PI);
      if (t) { g.fillStyle = t.certo ? C.certo : C.errado; g.fill(); escrever(t.certo ? '✓' : '×', cx, y + 2, 46, '#ffffff', 800, 'center'); }
      else { g.strokeStyle = C.fraco; g.lineWidth = 3; g.stroke(); }
      const tx = M + 200;
      if (!t) escrever('não usada', tx, y, 40, C.fraco, 400);
      else if (t.certo) escrever('acertou', tx, y, 44, C.texto, 700);
      else if (t.km == null || !t.direcao) escrever('errou', tx, y, 44, C.texto, 600);
      else {
        escrever(km(t.km), tx, y, 44, C.texto, 700);
        // seta desenhada (não depende da fonte), girada para a direção, e o nome da direção
        const ax = W - M - 300;
        g.save(); g.translate(ax, y); g.rotate(t.direcao.graus * Math.PI / 180);
        g.strokeStyle = C.texto; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
        g.beginPath(); g.moveTo(0, 24); g.lineTo(0, -24); g.moveTo(-14, -10); g.lineTo(0, -24); g.lineTo(14, -10); g.stroke();
        g.restore();
        escrever(t.direcao.nome, ax + 48, y, 40, C.texto2, 500);
      }
    }
    g.strokeStyle = C.linha; g.lineWidth = 2;
    g.beginPath(); g.moveTo(M + 20, topo + TOTAL * passo); g.lineTo(W - M - 20, topo + TOTAL * passo); g.stroke();
    // o endereço encolhe até caber no cartão
    const endereco = r.url.replace(/^https?:\/\//, '');
    let tamanho = 32;
    g.font = `500 ${tamanho}px ${FONTE}`;
    while (tamanho > 18 && g.measureText(endereco).width > W - 2 * M - 40) { tamanho -= 2; g.font = `500 ${tamanho}px ${FONTE}`; }
    escrever(endereco, W / 2, H - 110, tamanho, C.fraco, 500, 'center');
    return cv;
  }

  /* ------------------------------------------------------------ início */
  $('#hoje-dia-abrir').addEventListener('click', firme(abrir));
  telas.aoMudar(r => {
    if (r.tela === 'dia') entrar();
    else { sair(); checarDia(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checarDia(); });
  addEventListener('focus', () => checarDia());
  // com a página parada em Hoje, o cartão também troca na virada do dia
  setInterval(checarDia, 60000);
  // outra aba deste navegador jogou: vale o jogo mais adiantado do mesmo dia, para uma aba não apagar o resultado da outra
  addEventListener('storage', e => {
    if (e.key !== 'atlas.jogo' || !e.newValue || !atual) return;
    let g = null;
    try { g = Dia.validarEstado(JSON.parse(e.newValue).dia); } catch (erro) { return; }
    if (!g || g.data !== atual.data || g.pais !== atual.pais || !g.tentativas.every(a2 => Dia.tentativa(D, g.pais, a2))) return;
    if (atual.desfecho || !(g.desfecho || g.tentativas.length > atual.tentativas.length)) return;
    atual = g;
    liberarImagem();
    guardar();
    desenharCartao();
    if (aberta) { limparGlobo(); desenhar('Este jogo continuou em outra aba: a tela foi atualizada.'); }
  });

  // o relógio do jogo mudou (__jogo.relogio): confere a data na hora
  Relogio.aoMudar(() => checarDia());
  // progresso apagado (nesta aba ou em outra): o jogo do dia volta ao começo, como para quem nunca jogou
  if (estado.aoRecarregar) estado.aoRecarregar(info => {
    if (!info.apagado) return;   // outra aba gravou: quem cuida é o ouvinte de 'storage' acima
    dataAtual = null;
    atualizarData();
    if (aberta) entrar();
  });
  atualizarData();
  if (telas.rota().tela === 'dia') entrar();

  window.AtlasJogoPaisDoDia = Object.freeze({
    abrir, aoTerminar,
    hoje: () => atual && { ...atual, tentativas: [...atual.tentativas] },
  });
  if (window.__jogo) {
    window.__jogo.relogio = relogio;
    window.__jogo.dia = {
      get atual() { return atual; },
      agora: () => new Date(agora()).toISOString(),
      paisDe: data => { const p = Dia.paisDaData(data, D); return p ? p.a2 : null; },
      recomecar() {
        if (registrado) { try { estado.gravar('dia', null); } catch (e) { console.error(e); } }
        dataAtual = null; atualizarData();
        if (aberta) entrar();
        return atual && atual.data;
      },
      regras: Dia,
    };
  }
})();
