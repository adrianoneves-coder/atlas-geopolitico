/*
 * Laboratório · Tocador de unidades: a tela.
 *
 * Lê uma unidade de unidades/<id>.json (formato em LEIAME.md), os fatos de fatos.json, as posições de lugares.json e
 * o contorno dos países (o leve, de atlas/vendor/; o detalhado, de atlas/lab/vendor/, chega depois da primeira tela),
 * e toca a unidade: tela inicial com a pergunta e as partes; cada parte começa por uma tela de abertura (uma
 * ilustração, o nome da parte, a pergunta da unidade e uma fala, fora do progresso e do placar) e segue tela por tela, com o erro voltando no fim; o
 * fim de cada parte traz o resumo.
 *
 * Endereço: ?u=<id da unidade> (sem u, a amostra) e &parte=l1 | cena-A | cena-B | cena para abrir direto numa parte.
 * Ao terminar uma parte, guarda o resultado no aparelho (../trilha/progresso.js). Com &de=trilha (quem veio da trilha,
 * atlas/lab/trilha/), sair e terminar levam de volta à trilha, que mostra a parte seguinte ou o fim da unidade; sem isso,
 * à tela inicial da unidade.
 *
 * A tela, de cima para baixo: o progresso, o enunciado (#enunciado: a fala da tela em letra de título, direto sobre o
 * fundo), o palco (a cena, o mapa, a foto ou o gráfico), as opções (#conteudo) e o botão. Depois da resposta, o
 * retorno sobe do pé da tela numa folha branca, com o botão dentro.
 *
 * Momento: cada tela diz ao CSS que cor de fundo a página tem (body[data-momento], ver "momento", abaixo, e o alto
 * de unidade.css): lilás na tela inicial, amarelo na tela com cena, foto ou gráfico no palco, azul na tela com o mapa
 * no palco, rosa no fim da parte.
 *
 * Altura do palco: ele ocupa o que sobra entre o enunciado e as opções (flex, no CSS) e é quem encolhe em tela baixa,
 * até o mínimo que "encaixar" escreve em --palco-minimo; abaixo disso, o painel das opções rola. O mapa se reenquadra
 * quando a altura muda. (.app[data-mapa] só distingue hoje o palco "liso" da abertura sem ilustração.)
 *
 * Fotos: tela com "imagem" (id de img/creditos.json) mostra a foto num canvas por cima do mapa, com legenda e crédito;
 * "antes" cobre o mapa até a resposta, "depois" entra quando a pessoa pede, depois dela (ver "fotos", abaixo, e
 * LEIAME.md). Sem creditos.json, sem a ficha ou sem o arquivo, a tela toca só com o mapa.
 *
 * Gráficos: tela com "grafico" (linha ou partes) desenha o gráfico num canvas que cobre o palco do mapa (grafico.js);
 * "antes" fica a tela toda (o mapa nem aparece), "depois" entra, como a foto, quando a pessoa pede, depois da resposta
 * certa. Na tela "tocar-no-mapa" com gráfico de linha, a pessoa toca num ponto da série (ver "gráficos", abaixo).
 *
 * Palco de arte: tela de cena com "palco" mostra um cenário com os personagens de corpo inteiro e peças que se movem no
 * lugar do mapa (palco.js; catálogo em arte/palco.json). A foto e o gráfico cobrem o palco como cobrem o mapa. Sem a
 * arte do cenário, a tela toca com o mapa.
 *
 * Vinheta: tela com "vinheta" mostra, no lugar do mapa, um desenho animado em canvas escolhido pelo nome (vinhetas.js).
 * O que entregaria a resposta só entra no desenho com a resposta certa à vista. A foto e o gráfico cobrem a vinheta
 * como cobrem o mapa. Sem vinhetas.js, a tela toca com o mapa que tiver (ou o mundo). Na tela "ordenar" com a vinheta
 * "caminho", as opções são paradas desenhadas: tocar numa delas vale o mesmo que tocar na peça da lista.
 *
 * Botões do palco: depois da resposta, no alto do mapa, "Rever a rota" (o movimento do mapa toca de novo) e a troca
 * entre o mapa e a foto ou o gráfico (ver "botões do palco", abaixo, e LEIAME.md).
 *
 * Turma: unidade com "turma" (Bia, Tuca, Cara, Piter e Uni; turma.js e LEIAME.md) usa os personagens novos no lugar do
 * Rumo e da Lia. O arquivo da unidade diz quem fica na cena, quem fica na folha do retorno e com que roupa.
 *
 * Modo de revisão: a cada mudança de tela, o tocador diz a revisao.js que tela está aberta (naRevisao); o botão "Anotar"
 * e as anotações são de lá. Com o modo desligado, nada muda aqui.
 *
 * Depende de nucleo.js (LabNucleo), mapa.js (LabMapa), grafico.js (LabGrafico), palco.js (LabPalco), vinhetas.js (LabVinhetas), turma.js (LabTurma), som.js (LabSom) e topojson-client (window.topojson). Sem o
 * mapa (contorno que não carrega, script que falha), o tocador segue sem países, com um aviso discreto.
 */
(function () {
  'use strict';

  const N = window.LabNucleo;
  const $ = id => document.getElementById(id);
  const AMOSTRA = 'ormuz-amostra';
  // a versão vem do endereço deste script (?v=): os JSON levam a mesma, para o celular não segurar conteúdo velho
  const V = new URL(document.currentScript.src).searchParams.get('v') || '';
  const DA_TRILHA = new URLSearchParams(location.search).get('de') === 'trilha';
  const TRILHA = '../trilha/';
  const POSE = p => `../../jogo/img/guia-${p}-128.png`;
  // a Lia tem expressões próprias; cada pose do tocador usa uma delas (arte em arte/, ver LEIAME.md)
  const LIA = e => `arte/lia-${e}-128.png`;
  const EXPRESSAO_LIA = { neutro: 'neutra', pensando: 'investigando', certo: 'satisfeita', errado: 'preocupada', comemora: 'satisfeita' };
  const expressaoLia = pose => EXPRESSAO_LIA[pose] || 'neutra';
  const T = window.LabTurma || null;   // a turma nova; sem o script dela, a unidade que a usa toca sem personagem
  const PERGUNTAM = ['tocar-no-mapa', 'escolha', 'aconteceu', 'ordenar', 'conclusao', 'palpite'];
  const MAPA_BAIXO = ['escolha', 'aconteceu', 'palpite', 'ordenar', 'conclusao'];
  const MUNDO = [-170, -56, 180, 78];

  const el = (tag, classe, texto) => {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  };
  const botao = (classe, texto) => { const b = el('button', classe, texto); b.type = 'button'; return b; };
  const soLeitor = texto => el('span', 'so-leitor', texto);
  const dataBr = iso => /^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? iso.split('-').reverse().join('/') : (iso || '');
  const ehObjeto = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const lista = v => Array.isArray(v) ? v : [];

  // o modo de revisão é opcional: sem o script dele, o tocador segue igual
  function naRevisao(lugar, extras) {
    if (!window.LabRevisao) return;
    window.LabRevisao.contexto({ lugar, unidade: uId, parte: parte && { id: parte.id, tipo: parte.tipo, titulo: parte.titulo, subtitulo: parte.subtitulo }, ...extras });
  }

  let dados = null, unidade = null, mapa = null, mapaOk = false, uId = AMOSTRA;
  let parte = null, sessao = null, avisouRevisao = false, maxProgresso = 0;
  let geracao = 0;          // cada tela nova invalida o que a anterior ainda ia fazer (promessas do mapa)
  let ui = null;            // a tela em andamento
  let noFim = null;         // { encaixar } enquanto o fim da parte está na tela: o que refazer quando a janela muda de tamanho
  let creditos = {};        // fichas das fotos (img/creditos.json), por id

  // mapa que não faz nada: o tocador segue sem países quando o mapa de verdade não pôde ser criado
  const SEM_MAPA = {
    MUNDO, descrever: () => '', caixaDe: () => MUNDO, enquadrar: () => Promise.resolve(), desenhar: () => Promise.resolve(),
    reservar() {}, limpar() {}, pontos: () => [], travarPontos() {}, marcarPontos() {}, tirarPontos() {}, detalhar() {}, temPais: () => false,
  };

  /* ============================================================ carga */
  async function iniciar() {
    const q = new URLSearchParams(location.search);
    uId = q.get('u') || AMOSTRA;
    if (!/^[a-z0-9-]+$/.test(uId)) { erroDeCarga(`O nome da unidade "${uId}" não é válido.`); return; }
    const abrir = u => fetch(u).then(r => r.ok ? r.json() : Promise.reject(new Error(`${u} (${r.status})`)));
    const pedir = u => abrir(V ? `${u}?v=${encodeURIComponent(V)}` : u);
    let u, fatos, lugares;
    // as fichas das fotos são opcionais: sem elas, as telas tocam só com o mapa
    const pedidoCreditos = pedir('img/creditos.json').catch(() => null);
    try {
      [u, fatos, lugares] = await Promise.all([pedir(`unidades/${uId}.json`), pedir('fatos.json'), pedir('lugares.json')]);
    } catch (e) {
      erroDeCarga(`Não consegui abrir a unidade "${uId}". ${e.message}`);
      return;
    }
    const cred = await pedidoCreditos;
    creditos = Object.fromEntries(lista(ehObjeto(cred) && cred.imagens)
      .filter(f => ehObjeto(f) && typeof f.id === 'string' && typeof f.arquivo === 'string' && /^[a-z0-9-]+\.jpg$/.test(f.arquivo))
      .map(f => [f.id, f]));
    if (!ehObjeto(u) || !ehObjeto(u.unidade)) { erroDeCarga(`O arquivo da unidade "${uId}" não está no formato esperado (falta o bloco "unidade").`); return; }
    unidade = u;
    // o catálogo do palco só é buscado quando a cena usa o palco; sem ele, a cena toca com o mapa
    const usaPalco = N.partes(u).some(p => p.tipo === 'cena' && [p.abertura, ...p.telas].some(t => ehObjeto(t) && t.palco != null));
    const catalogo = usaPalco && window.LabPalco ? await pedir('arte/palco.json').catch(() => null) : null;
    dados = {
      palco: catalogo,
      vinhetas: window.LabVinhetas ? window.LabVinhetas.catalogo : null,
      fatos: Object.fromEntries(lista(ehObjeto(fatos) && fatos.fatos).filter(ehObjeto).map(f => [f.id, f])),
      lugares: ehObjeto(lugares) && ehObjeto(lugares.lugares) ? lugares.lugares : {},
      paises: ehObjeto(lugares) && ehObjeto(lugares.paises) ? lugares.paises : {},
    };
    // o contorno dos países é opcional: sem ele (ou sem o script do mapa), segue sem mapa
    const topo = await abrir('../../vendor/countries-110m.json').catch(() => null);
    try {
      if (!topo || !window.LabMapa || !window.topojson) throw new Error('sem contorno');
      // os rótulos do mapa não cobrem o que é HTML por cima dele: selo, "Fonte", botões do comparar, rascunho
      const evitar = () => document.querySelectorAll('#mapa-fichas > *, #mapa-controles > *, #mapa-rascunho:not([hidden])');
      // a descrição para o leitor de tela vira o nome acessível do desenho do mapa (canvas)
      mapa = window.LabMapa.criar($('mapa'), topo, dados.paises, { evitar, descricao: $('mapa-descricao') });
      mapaOk = true;
    } catch {
      mapa = SEM_MAPA;
      mapaOk = false;
      const aviso = el('p', 'mapa-indisponivel', 'O mapa não carregou. As telas seguem sem ele.');
      $('mapa').append(aviso);
    }
    prepararPalco();   // antes da foto e do gráfico, que ficam por cima dele
    prepararVinheta();
    prepararFoto();
    prepararGrafico();
    prepararControles();
    addEventListener('popstate', rotear);
    $('sair').addEventListener('click', sair);
    desenharIcones();
    if (DA_TRILHA) { $('voltar-lab').href = TRILHA; $('voltar-lab').textContent = 'Trilha'; }
    prepararFolha();
    rotear();
    if (mapaOk) depoisDaPrimeiraTela(carregarDetalhe);
  }
  // o contorno detalhado (atlas/lab/vendor/countries-50m.json, ~740 KB) vem depois da primeira tela, sem bloquear
  // nada: com a página carregada, passado o primeiro voo da câmera, no tempo ocioso. Com economia de dados ligada, ou
  // se a busca falhar, o mapa segue só com o contorno leve, sem aviso.
  function depoisDaPrimeiraTela(f) {
    const ocioso = () => (typeof window.requestIdleCallback === 'function' ? window.requestIdleCallback(f, { timeout: 3000 }) : f());
    const esperar = () => setTimeout(ocioso, 1000);
    if (document.readyState === 'complete') esperar();
    else window.addEventListener('load', esperar, { once: true });
  }
  function carregarDetalhe() {
    const conexao = navigator.connection;
    if ((conexao && conexao.saveData) || typeof mapa.detalhar !== 'function') return;
    fetch('../vendor/countries-50m.json')
      .then(r => (r.ok ? r.json() : null))
      .then(topo50 => { if (topo50) mapa.detalhar(topo50); })
      .catch(() => {});
  }
  function erroDeCarga(msg) {
    const c = $('conteudo');
    c.replaceChildren(el('h1', 'titulo-erro', 'Não deu para abrir'), el('p', null, msg));
    const a = el('a', 'link', DA_TRILHA ? 'Voltar à trilha' : 'Abrir a unidade de amostra');
    a.href = DA_TRILHA ? TRILHA : `?u=${AMOSTRA}`;
    c.append(a);
  }
  // Os dois ícones do topo (fechar e som) são canvas, não SVG: o Samsung Internet com tema escuro repinta SVG por
  // conta própria (ver mapa.js). Cada um é desenhado em tinta, na densidade da tela; o do som tem dois desenhos
  // (ligado: o alto-falante com as ondas; desligado: o alto-falante com um xis), e é redesenhado quando o botão muda
  // de estado (som.js escreve "aria-pressed")
  function desenharIcones() {
    const tinta = getComputedStyle(document.documentElement).getPropertyValue('--tinta').trim() || '#231b33';
    const LADO = 22;
    const desenhar = c => {
      const k = Math.max(1, Math.min(4, window.devicePixelRatio || 1));
      c.width = c.height = Math.round(LADO * k);
      c.style.width = c.style.height = `${LADO}px`;
      const x = c.getContext('2d');
      if (!x) return;
      x.setTransform(c.width / 24, 0, 0, c.height / 24, 0, 0);   // o desenho é feito numa grade de 24 por 24
      x.clearRect(0, 0, 24, 24);
      x.strokeStyle = x.fillStyle = tinta;
      x.lineWidth = 2;
      x.lineCap = x.lineJoin = 'round';
      const linhas = pares => { x.beginPath(); for (const [a, b, c2, d] of pares) { x.moveTo(a, b); x.lineTo(c2, d); } x.stroke(); };
      if (c.dataset.icone === 'fechar') { linhas([[6, 6, 18, 18], [18, 6, 6, 18]]); return; }
      // som: o corpo do alto-falante, cheio
      x.beginPath();
      x.moveTo(4, 9); x.lineTo(8, 9); x.lineTo(13, 5); x.lineTo(13, 19); x.lineTo(8, 15); x.lineTo(4, 15); x.closePath();
      x.fill(); x.stroke();
      const ligado = !c.parentElement || c.parentElement.getAttribute('aria-pressed') !== 'false';
      if (!ligado) { linhas([[16, 9, 22, 15], [22, 9, 16, 15]]); return; }
      x.beginPath();
      x.moveTo(16, 9); x.bezierCurveTo(17.3, 10.6, 17.3, 13.4, 16, 15);
      x.moveTo(18.5, 6.5); x.bezierCurveTo(21.2, 9.5, 21.2, 14.5, 18.5, 17.5);
      x.stroke();
    };
    const todos = [...document.querySelectorAll('canvas.icone-desenho')];
    const tudo = () => todos.forEach(desenhar);
    tudo();
    const som = $('som');
    if (som && 'MutationObserver' in window) new MutationObserver(tudo).observe(som, { attributes: true, attributeFilter: ['aria-pressed'] });
    window.addEventListener('resize', tudo);   // o zoom do navegador muda a densidade
  }

  /* ============================================================ rotas */
  function endereco(parteId) {
    const p = new URLSearchParams();
    p.set('u', uId);
    if (parteId) p.set('parte', parteId);
    if (DA_TRILHA) p.set('de', 'trilha');
    return `?${p}`;
  }
  // vindo da trilha, a parte seguinte toma o lugar desta no histórico: o "voltar" do celular leva sempre à trilha
  function ir(parteId) {
    history[DA_TRILHA ? 'replaceState' : 'pushState'](null, '', endereco(parteId));
    rotear(true);
  }
  // de volta à trilha: se ela é a página anterior, volta no histórico em vez de empilhar mais uma cópia dela
  function voltarATrilha() {
    const trilha = new URL(TRILHA, location.href).href;
    const anterior = document.referrer.replace(/(index\.html)?([?#].*)?$/, '');
    if (anterior === trilha && history.length > 1) history.back();
    else location.replace(trilha);
  }
  function sair() { if (DA_TRILHA) voltarATrilha(); else ir(null); }
  // guarda a parte terminada. Vindo da trilha, deixa também o recado do que acabou, lido uma vez só por ela, que decide
  // entre a parte seguinte e o fim da unidade, seja qual for a saída (o botão, o X ou o "voltar" do celular)
  function gravarFim() {
    const P = window.LabProgresso;
    if (!P) return;
    const nova = !P.ler(uId)[parte.id];
    P.gravar(uId, parte.id, { acertos: sessao.acertosDePrimeira, total: sessao.totalValendo });
    if (!DA_TRILHA) return;
    try { sessionStorage.setItem('atlas-lab-volta', JSON.stringify({ unidade: uId, parte: parte.id, nova })); } catch { /* a trilha abre na parte seguinte */ }
  }
  function rotear(focar) {
    fecharFolha(false);
    const id = new URLSearchParams(location.search).get('parte');
    // vindo da trilha, a parte leva o nome que tem lá (a cena é só "Cena")
    const p = id ? (DA_TRILHA && N.partesDaTrilha(unidade).find(x => x.id === id)) || N.acharParte(unidade, id) : null;
    if (p) abrirParte(p);
    else inicio(focar === true || (focar && focar.type === 'popstate'));
  }

  /* ============================================================ topo */
  function topo(modo) {
    const naParte = modo === 'parte';
    $('sair').hidden = !naParte;
    $('sair').setAttribute('aria-label', parte && parte.tipo === 'cena' ? 'Sair da cena' : 'Sair da lição');
    $('progresso').hidden = !naParte;
    $('voltar-lab').hidden = naParte;
  }
  // a barra nunca anda para trás (a fila cresce quando a pessoa erra)
  function progresso(v) {
    maxProgresso = Math.max(maxProgresso, Math.max(0, Math.min(1, v)));
    const pct = Math.round(maxProgresso * 100);
    const barra = $('progresso');
    barra.setAttribute('aria-valuenow', String(pct));
    barra.querySelector('span').style.width = `${pct}%`;
  }
  // 'alto': o palco ocupa o que sobra da tela. 'mundo': o palco mostra só o mapa-múndi (tela inicial, aviso de
  // revisão, fim da parte) e fica da altura dele. 'liso': abertura sem ilustração nem mapa. ('baixo' e 'abertura', de
  // quando o palco tinha altura fixa, valem hoje o mesmo que 'alto'.)
  function alturaDoMapa(qual) {
    document.querySelector('.app').dataset.mapa = qual;
    document.querySelector('.app').classList.remove('fim-curto');
    document.querySelector('.palco-mapa').style.removeProperty('--palco-minimo');   // o mínimo é de cada tela (encaixar)
  }
  // A cor de fundo da página é a do momento (unidade.css, body[data-momento]): 'trilha' (lilás) na tela inicial,
  // 'pergunta' (amarelo) na tela com cena, foto ou gráfico no palco, 'mapa' (azul) na tela com o mapa no palco e 'fim'
  // (rosa) no fim da parte. Vale o que o palco mostra quando a tela abre: a cor não muda no meio da tela (a foto que
  // sai na resposta ou o gráfico que entra depois não trocam o fundo).
  function momento(qual) { document.body.dataset.momento = qual; }
  const momentoDoPalco = cobreOMapa => momento(cobreOMapa ? 'pergunta' : 'mapa');
  // O palco cede altura quando o conteúdo da tela não cabe: a pessoa vê a fala e todas as opções sem rolar. Ele é
  // flexível (CSS); "encaixar" só escreve o mínimo dele. Roda depois de montar a tela (e quando a janela muda) e
  // também depois da resposta ("soCeder", em qualquer tela), com um mínimo menor.
  // O enunciado, o palco e as opções ficam numa área só (#painel), acima do pé (o botão e a folha do retorno). Se nem
  // com o palco no mínimo a tela couber, essa área rola inteira: nada fica sem alcance.
  const MAPA_MINIMO = 120;
  const VINHETA_MINIMO = 170;   // a vinheta encolhe inteira e continua legível: cede mais, para as opções caberem em celular baixo
  // depois da resposta, com a folha do retorno aberta: a vinheta cede até 150 px (abaixo disso os rótulos dela não
  // têm onde ficar) e o resto (mapa, foto "antes" que saiu, cena de arte) até 120 px
  const VINHETA_RESPONDIDA = 150;
  // O gráfico e a foto que cobrem o palco não cedem por número fixo: pedem a altura de que precisam.
  //   gráfico (antes ou depois da resposta): a altura em que ele aparece inteiro, com título, desenho, legenda com
  //     todos os nomes e a linha da fonte (grafico.js, "altura()"). Espremido, o corte é dentro do canvas e rolar a
  //     tela não o traz de volta;
  //   foto trazida de volta depois da resposta ("Ver a foto"): a legenda e o crédito inteiros e, em cima deles, uma
  //     faixa da imagem em que os botões do alto não cobrem tudo.
  // Se essa altura não cabe na tela, a área rola. O palco que cresceu para o gráfico ou a foto fica desse tamanho até
  // a tela acabar (não encolhe de novo em "Ver o mapa": a tela não fica pulando)
  const FOTO_FAIXA = 150;       // a faixa da imagem acima da legenda: os botões do alto ocupam uns 52 px dela
  function alturaDaCobertura(soCeder) {
    if (grafico && camadaGrafico && grafico.estado === 'cobrindo') return camadaGrafico.altura();
    if (soCeder && controles && foto && camadaFoto && foto.estado === 'cobrindo') {
      const texto = camadaFoto.el.querySelector('.foto-texto');
      return texto ? Math.ceil(texto.offsetHeight) + FOTO_FAIXA : 0;
    }
    return 0;
  }
  const MUNDO_MINIMO = 72;          // o mapa-múndi de enfeite do fim da parte: abaixo disto, sai (ver encaixarFim)
  // a vinheta em que a pessoa toca (as paradas do "caminho") pede mais altura: o catálogo diz quanto ("minimo")
  const minimoDaVinheta = v => Math.max(VINHETA_MINIMO, (dados.vinhetas && dados.vinhetas[v.nome] && dados.vinhetas[v.nome].minimo) || 0);
  // em tela muito baixa (celular deitado), a página rola inteira e o painel não tem rolagem própria (unidade.css)
  const paginaRola = () => getComputedStyle($('painel')).overflowY === 'visible';
  // O palco é o que sobra da tela (flex: unidade.css): aqui só se diz até onde ele encolhe ("--palco-minimo").
  // "minimoDoPalco": quem não tem tela em andamento (o fim da parte) diz esse mínimo.
  // Devolve quantos px ainda faltam com o palco no mínimo (0: o conteúdo cabe sem rolagem)
  function encaixar(soCeder, minimoDoPalco) {
    const palco = document.querySelector('.palco-mapa'), painel = $('painel');
    // o gráfico (e a foto trazida de volta) só pede a altura dele quando está no palco: o "antes" desde o começo, o
    // "depois" quando a pessoa toca em "Ver o gráfico"
    let cobertura = ui && !(minimoDoPalco > 0) ? alturaDaCobertura(!!soCeder) : 0;
    let minimo = minimoDoPalco > 0 ? minimoDoPalco : ui && ui.vinheta ? minimoDaVinheta(ui.vinheta) : MAPA_MINIMO;
    // depois da resposta ("soCeder"), o palco já foi visto: cede mais, para a folha do retorno não empurrar as opções
    // para fora da vista
    if (soCeder) minimo = ui && ui.vinheta ? Math.min(minimo, VINHETA_RESPONDIDA) : MAPA_MINIMO;
    if (soCeder && ui && ui.alturaAberta) minimo = Math.max(minimo, ui.alturaAberta);
    // o que cobre o palco manda: o palco não fica mais baixo que o gráfico inteiro
    if (cobertura > 0) minimo = cobertura;
    palco.style.setProperty('--palco-minimo', `${minimo}px`);
    // com o mínimo novo, a área pode ganhar barra de rolagem e o cartão ficar mais estreito: o título quebra em mais
    // linhas e o gráfico pede mais altura. Mede de novo até a conta fechar
    for (let k = 0; k < 3 && cobertura > 0; k++) {
      const deNovo = alturaDaCobertura(!!soCeder);
      if (!(deNovo > 0) || deNovo === cobertura) break;
      cobertura = minimo = deNovo;
      palco.style.setProperty('--palco-minimo', `${minimo}px`);
    }
    if (ui && cobertura > 0) ui.alturaAberta = cobertura;
    const falta = () => Math.max(0, painel.scrollHeight - painel.clientHeight);
    // Antes da resposta, se nem com o palco no mínimo a tela couber, cede o que custa menos, um passo por vez:
    //   1. a letra do enunciado desce um degrau (25, 22, 20 px);
    //   2. o cartão "Aconteceu" fica justo: manchete um ponto menor e sem a linha da fonte, quando o palco já tem o
    //      botão "Fonte" (os dois abrem a mesma folha);
    //   3. a vinheta sem pontos de tocar cede até o mínimo de depois da resposta.
    // Nada é cortado; se ainda faltar, a área rola. Depois da resposta quem cuida é aposResposta()
    const fala = soCeder ? null : document.querySelector('#enunciado .fala[data-letra]');
    const cartao = soCeder ? null : document.querySelector('#enunciado .aconteceu');
    if (fala) {
      if (!fala.dataset.letraCheia) fala.dataset.letraCheia = fala.dataset.letra;
      fala.dataset.letra = fala.dataset.letraCheia;
    }
    if (cartao) cartao.classList.remove('justo', 'sem-fonte');
    let sobra = falta();
    while (sobra > 0 && fala && fala.dataset.letra !== 'p') {
      fala.dataset.letra = fala.dataset.letra === 'g' ? 'm' : 'p';
      sobra = falta();
    }
    if (sobra > 0 && cartao) {
      cartao.classList.add('justo');
      if ($('mapa-fichas').querySelector('.fonte')) cartao.classList.add('sem-fonte');
      sobra = falta();
    }
    if (sobra > 0 && !soCeder && !(minimoDoPalco > 0) && ui && ui.vinheta && !cobertura && minimo === VINHETA_MINIMO) {
      palco.style.setProperty('--palco-minimo', `${VINHETA_RESPONDIDA}px`);
      sobra = falta();
    }
    return sobra;
  }
  // No fim da parte: o palco cede até "minimo" e, se ainda assim o conteúdo não couber, o Rumo encolhe. Encolhido, fica
  // assim até a janela mudar de tamanho ("doZero": confere de novo com ele grande). Se nem assim a lista couber e o
  // palco só mostrar o mapa-múndi (enfeite, sem informação), o mapa sai e fica só a faixa do chão ("fim-curto").
  function encaixarFim(minimo, doZero) {
    const bloco = document.querySelector('#enunciado .fim-bloco'), app = document.querySelector('.app');
    if (doZero) app.classList.remove('fim-curto', 'festa-ao-lado');
    if (bloco && doZero) bloco.classList.remove('apertado');
    if (encaixar(false, minimo) > 0 && bloco && !bloco.classList.contains('apertado')) {
      bloco.classList.add('apertado');
      encaixar(false, minimo);
    }
    if (app.dataset.mapa === 'mundo' && !app.classList.contains('fim-curto')) {
      let falta = encaixar(false, minimo);
      // quem festeja no palco não encolhe com ele: passa para o lado do título, e o palco volta a ser só enfeite
      if (falta > 0 && document.querySelector('.palco-mapa').classList.contains('em-festa')) {
        app.classList.add('festa-ao-lado');
        falta = encaixar(false, minimo);
      }
      // falta pouco: o mapa-múndi fica mais baixo; falta muito: ele sai
      if (falta > 0 && minimo - falta >= MUNDO_MINIMO) encaixar(false, minimo - falta);
      else if (falta > 0) { app.classList.add('fim-curto'); encaixar(false, minimo); }
    }
  }
  // Depois da resposta, com a folha do retorno aberta, a tela cede um passo por vez, só enquanto faltar altura:
  //   1. o palco vai ao mínimo de depois da resposta (mapa, cena e foto que saiu: 120 px; vinheta: 150 px). O
  //      gráfico que está no palco não cede: fica com a altura em que aparece inteiro (alturaDaCobertura);
  //   2. do personagem da folha (unidade com "turma") fica só o rosto, e o texto ganha largura (classe "folha-justa"; em
  //      tela baixa, sempre);
  //   3. o cartão "Aconteceu" recolhe e fica só a manchete;
  //   4. as folgas apertam (classe "justa": menos laranja em cima e embaixo do desenho, menos espaço entre o
  //      enunciado, o palco e as opções, opções de 50 px);
  //   5. a letra do enunciado desce um degrau (até os 20 px).
  //   6. o personagem da folha sai: ele não faz a tela rolar.
  // Se ainda assim a área rolar, ela desce até o fim, onde estão a opção escolhida e a certa, logo acima da folha.
  // Em tela muito baixa (a página rola inteira), é a folha que vem para a vista. O que saiu da vista volta rolando:
  // nada fica sem alcance
  function aposResposta() {
    const painel = $('painel');
    const medir = () => Math.max(0, painel.scrollHeight - painel.clientHeight);
    let falta = encaixar(true);
    if ((falta > 0 || window.innerHeight <= 700) && $('retorno').classList.contains('com-boneco')) { document.querySelector('.app').classList.add('folha-justa'); falta = medir(); }
    const cartao = document.querySelector('#enunciado .aconteceu');
    if (falta > 0 && cartao) { cartao.classList.add('recolhido'); falta = medir(); }
    if (falta > 0) { document.querySelector('.app').classList.add('justa'); falta = medir(); }
    const fala = document.querySelector('#enunciado .fala[data-letra]');
    while (falta > 0 && fala && fala.dataset.letra !== 'p') {
      fala.dataset.letra = fala.dataset.letra === 'g' ? 'm' : 'p';
      falta = medir();
    }
    if (falta > 0) { document.querySelector('.app').classList.add('folha-sem-boneco'); falta = medir(); }
    if (paginaRola()) {
      const r = document.querySelector('.base').getBoundingClientRect();
      window.scrollBy(0, r.height <= window.innerHeight ? r.bottom - window.innerHeight : r.top);
    } else painel.scrollTop = falta > 0 ? painel.scrollHeight : 0;
  }
  let encaixePendente = 0;
  window.addEventListener('resize', () => {
    clearTimeout(encaixePendente);
    encaixePendente = setTimeout(() => {
      medirColuna();
      if (ui && !ui.respondida) encaixar();
      else if (ui) {
        ui.alturaAberta = 0;   // a largura mudou: o gráfico mede de novo a altura dele
        const app = document.querySelector('.app');
        app.classList.remove('folha-justa', 'folha-sem-boneco');
        let falta = encaixar(true);
        if ((falta > 0 || window.innerHeight <= 700) && $('retorno').classList.contains('com-boneco')) { app.classList.add('folha-justa'); falta = encaixar(true); }
        if (falta > 0) { app.classList.add('folha-sem-boneco'); encaixar(true); }
      }
      else if (noFim) noFim.encaixar();
    }, 150);
  });
  // A pessoa trouxe o gráfico ou a foto para o palco, ou voltou ao mapa (botões do alto do palco, depois da
  // resposta): o palco cresce até a altura de que o gráfico ou a foto precisa e vem para a vista, inteiro se couber
  // na área (ou na página, em tela muito baixa). O resto da tela continua ao alcance, rolando
  function encaixarCobertura() {
    if (!ui) return;
    encaixar(ui.respondida);
    if (!coberturaAVista()) return;
    const palco = document.querySelector('.palco-mapa');
    if (typeof palco.scrollIntoView === 'function') palco.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  /* ============================================================ mapa limpo (início, aviso, fim) */
  // "enfeite": o mundo é só o desenho do palco (tela inicial, aviso de revisão), sem fichas por cima: fica inteiro e
  // centrado na moldura, com 8 px de folga em cima e embaixo (sem isso, o mapa guarda 40 px embaixo para as fichas e
  // encosta no alto)
  function mapaNeutro(enfeite) {
    pedidoMapa++;
    mapa.tirarPontos();
    limparMapaExtras();
    if (enfeite) mapa.reservar(8, 8);
    mapa.desenhar({});
    mapa.enquadrar(MUNDO, true);
    descreverMapa('Mapa do mundo.');
  }
  // "manterPalco": a tela seguinte pode usar o mesmo palco, e quem já está em cena continua nele
  function limparMapaExtras(manterPalco) {
    if (!manterPalco) tirarPalco();
    tirarVinheta();
    tirarFoto();
    tirarGrafico();
    tirarControles();
    mapa.reservar(0, 40);
    $('mapa-fichas').replaceChildren();
    $('mapa-controles').replaceChildren();
    $('mapa-rascunho').hidden = true;
  }

  /* ============================================================ tela inicial */
  function inicio(focar) {
    geracao++;
    parte = null; sessao = null; ui = null;
    topo('inicio');
    naRevisao('inicio', { trecho: unidade.unidade.pergunta });
    momento('trilha');
    alturaDoMapa('mundo');
    limparPainel();
    mapaNeutro(true);
    const c = $('conteudo');
    const cab = el('div', 'inicio-cabeca');
    const g = guia('neutro');
    if (g) cab.append(g);
    const txt = el('div', 'inicio-texto');
    txt.append(el('p', 'rotulo', 'A pergunta desta unidade'));
    const h1 = el('h1', 'pergunta', typeof unidade.unidade.pergunta === 'string' ? unidade.unidade.pergunta : 'Unidade sem pergunta');
    h1.tabIndex = -1;
    txt.append(h1);
    cab.append(txt);
    $('enunciado').append(cab);
    const partes = N.partes(unidade);
    if (!partes.length) { c.append(caixaCinza('Esta unidade ainda não tem nenhuma parte com telas.')); return; }
    c.append(el('h2', 'rotulo', 'Partes'));
    const ul = el('ul', 'partes');
    for (const p of partes) {
      const li = el('li');
      const b = botao('parte');
      b.append(el('span', 'parte-titulo', p.titulo), el('span', 'parte-sub', `${p.subtitulo} · ${p.telas.length} telas`));
      b.addEventListener('click', () => ir(p.id));
      li.append(b);
      ul.append(li);
    }
    c.append(ul);
    if (focar) h1.focus({ preventScroll: true });
  }

  /* ============================================================ partes */
  function abrirParte(p) {
    parte = p;
    sessao = N.criarSessao(p.telas);
    avisouRevisao = false;
    maxProgresso = 0;
    topo('parte');
    // as fotos da parte começam a carregar já, para estarem prontas quando a tela delas chegar
    for (const t of p.telas) { const im = N.imagemDaTela(t); if (im && creditos[im.id]) carregarFoto(im.id); }
    // e as expressões da Lia, se ela fala na parte: a troca de pose na resposta não pisca
    // e a arte do palco, e a turma nova
    for (const t of p.telas) { const pc = palcoDaTela(t); if (pc) camadaPalco.carregar(pc); }
    if (p.telas.some(t => ehObjeto(t) && t.quem === 'lia')) for (const e of new Set(Object.values(EXPRESSAO_LIA))) carregarLia(e);
    prepararTurma(p);
    aberturaDaParte();
  }

  // a abertura da parte: a ilustração dela no palco ("abertura" da parte: uma vinheta, sempre no estado de antes, ou o
  // palco de arte da cena), o nome da parte, a pergunta da unidade e uma fala só do Rumo. Sem ilustração, o mapa de
  // "unidade.abertura.mapa"; sem ele também, um fundo liso.
  // Não está na fila da sessão: não conta no progresso nem no placar, não volta na revisão e não toca som.
  function aberturaDaParte() {
    const minha = ++geracao;
    const { fala, objetivo } = falaDaAbertura();
    naRevisao('abertura', { trecho: fala });
    progresso(0);
    limparPainel();
    mapaNeutro();   // por baixo da ilustração, o mundo: é dele que a câmera parte para a primeira tela
    descreverMapa('');
    const ab = ehObjeto(unidade.unidade.abertura) ? unidade.unidade.abertura : {};
    const m = ehObjeto(ab.mapa) && N.temCamposDeMaquina(ab.mapa) ? ab.mapa : null;
    ui = { tela: { tipo: 'abertura', mapa: m || {} }, geracao: minha, respondida: false, resposta: null, personagem: null, revisao: false };
    const arte = N.aberturaDaParte(parte, dados);
    ui.palco = arte && camadaPalco ? arte.palco : null;
    ui.vinheta = arte && camadaVinheta ? arte.vinheta : null;
    const semArte = () => {
      alturaDoMapa(m ? 'baixo' : 'liso');
      momentoDoPalco(!m);
      if (m) mapaDaTela(ui.tela);
    };
    if (ui.palco || ui.vinheta) {
      alturaDoMapa('abertura');
      momento('pergunta');
      if (ui.palco) mostrarPalco({ quem: 'rumo' }, 'neutro', () => { semArte(); encaixar(); });
      else mostrarVinheta();
    } else semArte();

    const c = $('conteudo');
    const cab = el('div', 'abertura');
    // na cena o título é só "Cena": "abertura A" é nome de trabalho, e o subtítulo já diz qual abertura é
    const h1 = el('h1', 'abertura-titulo', parte.tipo === 'cena' ? 'Cena' : parte.titulo);
    h1.tabIndex = -1;
    cab.append(el('p', 'abertura-sub', parte.subtitulo), h1);
    if (typeof unidade.unidade.pergunta === 'string') {
      const p = el('p', 'abertura-pergunta');
      p.append(el('span', 'abertura-rotulo', 'A pergunta desta unidade'), soLeitor(': '), unidade.unidade.pergunta);
      cab.append(p);
    }
    $('enunciado').append(cab);
    if (fala) {
      const bloco = el('div', 'fala-bloco abertura-fala');
      // unidade "sem_guia": o balão fica sozinho, na largura toda (ele já estica), e o leitor de tela não diz "Rumo:"
      ui.personagem = guia('neutro');
      if (ui.personagem) bloco.append(ui.personagem);
      const balao = el('div', 'balao');
      const p = el('p', 'fala');
      if (nomeDoGuia()) p.append(soLeitor(`${nomeDoGuia()}: `));
      if (objetivo) p.append(el('span', 'abertura-rotulo', 'O que vamos investigar'), soLeitor(': '));
      p.append(fala);
      balao.append(p);
      bloco.append(balao);
      c.append(bloco);
    }
    // o palco sai antes da primeira tela da cena: os personagens entram nela como se a abertura não tivesse palco
    principal('Começar', () => { tirarPalco(); mostrarTela(); });
    encaixar();
    h1.focus({ preventScroll: true });
  }
  /* Quem guia a unidade (tela inicial, abertura das partes, aviso de revisão): o personagem de "unidade.turma.guia", o
   * Rumo ou, com "sem_guia": true, ninguém (LEIAME.md). O leitor de tela anuncia o nome antes da fala de abertura. */
  const turma = () => (T && ehObjeto(unidade.unidade.turma) && T.tem(unidade.unidade.turma.guia) ? unidade.unidade.turma : null);
  const semGuia = () => unidade.unidade.sem_guia === true || (unidade.unidade.turma != null && !turma());
  function guia(pose) {
    if (semGuia()) return null;
    return turma() ? T.boneco(turma().guia, { pose, classe: 'no-texto' }) : personagem('rumo', pose);
  }
  const nomeDoGuia = () => (semGuia() ? '' : turma() ? T.catalogo[turma().guia].nome : 'Rumo');
  // uma fala só: a primeira parte abre a unidade com a fala dela; as outras dizem o que a parte investiga. O que faltar
  // cede o lugar ao outro
  function falaDaAbertura() {
    const ab = unidade.unidade.abertura;
    const daUnidade = ehObjeto(ab) && typeof ab.fala === 'string' ? ab.fala.trim() : '';
    const primeira = N.partes(unidade)[0].id === parte.id;
    return daUnidade && (primeira || !parte.objetivo) ? { fala: daUnidade, objetivo: false } : { fala: parte.objetivo, objetivo: true };
  }
  function seguir() {
    sessao.avancar();
    mostrarTela();
  }

  function limparPainel() {
    noFim = null;
    tirarDaCena();
    if (camadaPalco) camadaPalco.cobrir(false);   // a cena de arte que um cartão do fim cobriu não fica escondida
    $('enunciado').replaceChildren();
    $('conteudo').replaceChildren();
    $('rodape').replaceChildren();
    const r = $('retorno');
    r.className = 'retorno';
    r.replaceChildren();
    document.querySelector('.base').classList.remove('com-retorno');
    document.querySelector('.app').classList.remove('com-retorno', 'respondida', 'justa', 'folha-justa', 'folha-sem-boneco');
    $('painel').scrollTop = 0;
    if (paginaRola()) window.scrollTo(0, 0);
  }

  function mostrarTela() {
    const minha = ++geracao;
    progresso(sessao.progresso());
    const it = sessao.atual;
    limparPainel();
    mapa.tirarPontos();
    limparMapaExtras(true);
    if (!it) { fimDaParte(); return; }
    if (sessao.ehPrimeiraRevisao && !avisouRevisao) { avisoDeRevisao(); return; }
    const tela = ehObjeto(it.tela) ? it.tela : {};
    // o número é o da tela na parte, não o da fila: a tela errada volta no fim com o mesmo número
    naRevisao('tela', { numero: parte.telas.indexOf(it.tela) + 1, total: parte.telas.length, tipo: tela.tipo, volta: it.revisao, trecho: textoDaTela(tela) });
    ui = { tela, geracao: minha, respondida: false, resposta: null, personagem: null, revisao: it.revisao };
    // foto e gráfico só em tela que toca de verdade (tipo conhecido e completo); com gráfico, a foto fica de fora.
    // "antes" e qualquer gráfico pedem o palco alto (o gráfico precisa de altura para ser lido)
    const tocaDeVerdade = !!TIPOS[tela.tipo] && N.jogavel(tela);
    const graficoInfo = tocaDeVerdade ? graficoDaTela(tela) : null;
    ui.grafico = graficoInfo;
    ui.palco = tocaDeVerdade ? palcoDaTela(tela) : null;
    ui.vinheta = tocaDeVerdade && !ui.palco ? vinhetaDaTela(tela) : null;
    const fotoInfo = tocaDeVerdade && !graficoInfo ? fotoDaTela(tela) : null;
    const fotoAntes = !!fotoInfo && fotoInfo.quando === 'antes';
    alturaDoMapa(MAPA_BAIXO.includes(tela.tipo) && N.jogavel(tela) && !fotoAntes && !graficoInfo && !ui.vinheta ? 'baixo' : 'alto');

    // fala e ação; selo de simulação e "Fonte" vão para o canto de baixo do mapa
    const c = $('conteudo');
    const bloco = el('div', 'fala-bloco');
    const pose = PERGUNTAM.includes(tela.tipo) && N.jogavel(tela) ? 'pensando' : 'neutro';
    if (ui.palco) mostrarPalco(tela, pose); else tirarPalco();
    if (ui.vinheta) mostrarVinheta();
    // o fundo da página: o do mapa, a não ser que a cena, a vinheta, a foto ou o gráfico cubram o mapa desde o começo
    momentoDoPalco(!!ui.palco || !!ui.vinheta || fotoAntes || (!!graficoInfo && graficoInfo.quando === 'antes'));
    porNaCena(turmaDaTela(tela).cena, turmaDaTela(tela).roupa, pose);
    ui.personagem = personagem(tela.quem, pose);
    if (ui.personagem) bloco.append(ui.personagem);
    const balao = el('div', 'balao');
    if (typeof tela.fala === 'string' && tela.fala.trim()) {
      const p = el('p', 'fala');
      if (tela.quem === 'rumo' || tela.quem === 'lia') p.append(soLeitor(tela.quem === 'rumo' ? 'Rumo: ' : 'Lia: '));
      p.append(tela.fala);
      p.tabIndex = -1;
      p.dataset.letra = letraDaFala(tela.fala);
      balao.append(p);
    }
    if ((typeof tela.acao === 'string' && tela.acao.trim()) || it.revisao) {
      const a = el('p', 'acao');
      // na volta da tela, o selo "Revendo" vem antes da dica, e a dica quebra a linha se não couber ao lado dele
      if (it.revisao) { a.classList.add('na-revisao'); a.append(el('span', 'revisao', 'Revendo'), ' '); }
      if (typeof tela.acao === 'string') { a.append(tela.acao); a.title = tela.acao; }
      balao.append(a);
    }
    bloco.append(balao);
    $('enunciado').append(bloco);
    fichasDaTela(tela);
    // "antes" cobre o palco já, no mesmo passo em que o mapa da tela é montado (o mapa não aparece antes da foto)
    if (fotoInfo) comecarFoto(fotoInfo);
    if (graficoInfo) comecarGrafico(graficoInfo);
    // os botões do palco entram já, invisíveis: o mapa coloca os nomes fora do lugar deles
    if (tocaDeVerdade) montarControles(tela, fotoInfo, graficoInfo);

    const tipo = tela.tipo;
    const desenho = TIPOS[tipo];
    if (!desenho) telaDesconhecida(tela, `O tocador ainda não conhece o tipo de tela "${tipo == null ? '(sem tipo)' : tipo}".`);
    else if (!N.jogavel(tela)) telaDesconhecida(tela, `Esta tela "${tipo}" está incompleta no arquivo da unidade e toca como rascunho.`);
    else desenho(tela);
    encaixar();

    const foco = $('enunciado').querySelector('[data-foco]') || $('enunciado').querySelector('.fala') || c.querySelector('button');
    if (foco) foco.focus({ preventScroll: true });
  }
  // A fala é o título da tela: 25 px quando é curta e menos quando é comprida, para o palco não sumir em 375 × 812
  // (unidade.css, .fala[data-letra]). Nada é cortado: só a letra diminui
  const letraDaFala = texto => { const n = texto.trim().length; return n <= 60 ? 'g' : n <= 105 ? 'm' : 'p'; };

  // o texto principal da tela: a fala ou, sem ela, o que a tela tiver
  const textoDaTela = tela => [tela.fala, tela.manchete, tela.frase, tela.acao].find(t => typeof t === 'string' && t.trim()) || '';

  function avisoDeRevisao() {
    avisouRevisao = true;
    naRevisao('revisao', { trecho: 'Vamos rever o que escapou.' });
    ui = null;
    if (seguirNoPalco('rumo', 'pensando')) { alturaDoMapa('alto'); momento('pergunta'); } else { alturaDoMapa('mundo'); momento('mapa'); mapaNeutro(true); }
    const bloco = el('div', 'fala-bloco');
    const g = guia('pensando');
    if (g) bloco.append(g);
    const balao = el('div', 'balao');
    const p = el('p', 'fala', 'Vamos rever o que escapou.');
    p.tabIndex = -1;
    p.dataset.letra = 'g';
    balao.append(p);
    bloco.append(balao);
    $('enunciado').append(bloco);
    principal('Continuar', () => mostrarTela());
    p.focus({ preventScroll: true });
  }

  /* O fim da parte, em dois passos no mesmo lugar (para o modo de revisão é um lugar só, "fim"; o som e o progresso
   * gravado entram uma vez, na chegada):
   *   1. a recapitulação: as descobertas do resumo voltam uma a uma, em cartões. A pessoa passa com "Continuar", no
   *      pé da tela, onde estava o "Continuar" da última pergunta (ou tocando no cartão), e pode ir direto ao fim com
   *      "Pular para o fim", no alto, ao lado do título dos cartões: longe do pé, para o toque dobrado no "Continuar"
   *      não cair nele. Pelo mesmo motivo, toque nenhum conta nos primeiros 400 ms da tela dos cartões nem nos
   *      300 ms depois de cada troca de cartão.
   *      O palco de cada cartão mostra o que a tela da descoberta mostrou (ver desenharDoCartao). O palco e o cartão
   *      têm o mesmo tamanho em todos os cartões.
   *   2. o fim de sempre: o placar, a lista das descobertas e os botões de seguir, com o palco de sempre (o mundo ou,
   *      na cena, quem está em cena).
   * Parte sem descoberta nenhuma vai direto ao segundo passo. */
  function fimDaParte() {
    ui = null;
    naRevisao('fim');
    progresso(1);
    momento('fim');
    alturaDoMapa('alto');
    if (seguirNoPalco(null, 'comemora')) camadaPalco.reagir('comemora'); else mapaNeutro();
    window.LabSom.tocar('fim');
    gravarFim();
    const c = $('conteudo');
    const bloco = el('div', 'fim-bloco');
    // quem dá os parabéns: a turma nova fica no palco (em tela baixa, pequena, ao lado do título: unidade.css)
    const quemFesteja = turma() ? turma().fim || turma().guia : null;
    if (quemFesteja) {
      porNaCena(quemFesteja, null, 'comemora');
    } else if (!semGuia() && !turma()) {
      const rumo = personagem('rumo', 'comemora');
      rumo.classList.add('grande', 'festa');
      bloco.append(rumo);
    }
    const txt = el('div', 'fim-texto');
    const h = el('h1', 'fim-titulo', parte.tipo === 'cena' ? 'Cena concluída!' : 'Lição concluída!');
    h.tabIndex = -1;
    txt.append(h);
    if (sessao.totalValendo) {
      const placar = el('p', 'fim-placar');
      placar.append(el('span', 'fim-numero', `${sessao.acertosDePrimeira} de ${sessao.totalValendo}`), el('span', 'fim-legenda', 'acertos de primeira'));
      txt.append(placar);
    }
    bloco.append(txt);
    if (quemFesteja) bloco.append(T.boneco(quemFesteja, { pose: 'comemora', classe: 'no-titulo' }));
    $('enunciado').append(bloco);
    const resumo = resumoDaParte(parte.telas);
    if (resumo.length) recapitular(resumo); else fecharFim(resumo, false);
    h.focus({ preventScroll: true });
  }

  // Quando a pessoa tocou, no relógio de performance.now(). É o instante do evento, e não o da hora em que o clique
  // foi atendido: o toque feito enquanto a tela ainda se montava é atendido depois, mas foi cedo. (Navegador antigo
  // dá o instante em outro relógio, o da data: aí vale a hora do atendimento.)
  const instanteDoToque = e => (e && e.timeStamp > 0 && e.timeStamp < 1e12 ? e.timeStamp : performance.now());

  // o primeiro passo do fim: um cartão por descoberta
  function recapitular(resumo) {
    const c = $('conteudo'), n = resumo.length;
    // a vinheta de cada descoberta, como a tela dela a mostrou (tela de cena com palco de arte não tem vinheta)
    const desenhos = resumo.map(r => (TIPOS[r.tela.tipo] && N.jogavel(r.tela) && !palcoDaTela(r.tela) ? vinhetaDaTela(r.tela) : null));
    const minimo = Math.max(MAPA_MINIMO, ...desenhos.filter(Boolean).map(minimoDaVinheta));
    const secao = el('section', 'recap');
    const cabeca = el('div', 'recap-cabeca');
    const conta = el('span', 'recap-conta');
    conta.setAttribute('aria-hidden', 'true');   // o cartão já diz "Descoberta 1 de 3" a quem ouve
    // o atalho fica no alto, ao lado do título: no pé da tela só o "Continuar", no lugar do "Continuar" da pergunta
    const pular = botao('recap-pular', 'Pular para o fim');
    cabeca.append(el('h2', 'rotulo', 'O que você descobriu'));
    if (n > 1) cabeca.append(pular);   // com um cartão só, não há o que pular
    // Todos os textos ocupam o mesmo lugar, e só o do cartão aparece: a caixa tem a altura do maior, e nem o cartão
    // nem o palco mudam de tamanho de um cartão para o outro
    const pilha = el('div', 'recap-pilha');
    for (const r of resumo) {
      const m = el('p', 'recap-medida', r.texto);
      m.setAttribute('aria-hidden', 'true');
      pilha.append(m);
    }
    const cartao = el('div', 'recap-cartao');
    cartao.setAttribute('aria-live', 'polite');
    cartao.setAttribute('aria-atomic', 'true');
    pilha.append(cartao);
    const pontos = el('div', 'recap-pontos');
    pontos.setAttribute('aria-hidden', 'true');
    if (n > 1) for (let i = 0; i < n; i++) pontos.append(el('span'));
    const pe = el('div', 'recap-pe');
    pe.append(pontos, conta);
    secao.append(cabeca, pilha);
    if (n > 1) secao.append(pe);
    c.append(secao);

    let atual = -1;
    // Toque dobrado: o segundo toque no "Continuar" da última pergunta chega com esta tela já montada, e dois toques
    // seguidos passariam dois cartões. Nos primeiros 400 ms da tela e nos 300 ms depois de cada troca, toque nenhum
    // conta (nem no botão, nem no atalho, nem no cartão). O prazo conta de quando o cartão vai para a tela
    let livre = Infinity;
    const vale = e => noFim === passo && instanteDoToque(e) >= livre;
    const fechar = e => { if (vale(e)) fecharFim(resumo, true); };
    function segurar(ms) {
      livre = performance.now() + ms;
      // o cartão ainda vai ser pintado: o prazo recomeça no quadro em que ele aparece (aba escondida não pinta, e
      // vale o prazo de cima)
      const k = atual;
      requestAnimationFrame(() => { if (noFim === passo && atual === k) livre = Math.max(livre, performance.now() + ms); });
    }
    function mostrar(k) {
      const primeiro = atual < 0;
      atual = k;
      if (n > 1) conta.textContent = `${k + 1} de ${n}`;
      const p = el('p', 'recap-texto');
      p.append(soLeitor(n > 1 ? `Descoberta ${k + 1} de ${n}: ` : 'Descoberta: '), resumo[k].texto);
      cartao.replaceChildren(p);
      [...pontos.children].forEach((s, i) => { s.classList.toggle('aceso', i <= k); s.classList.toggle('agora', i === k); });
      secao.dataset.desenho = desenharDoCartao(resumo[k].tela, desenhos[k]);
      // no último cartão, "Continuar" já leva ao fim: o atalho sai da vista sem mexer no tamanho do título
      pular.classList.toggle('some', k === n - 1);
      pular.disabled = k === n - 1;
      segurar(primeiro ? 400 : 300);
    }
    const avancar = e => { if (!vale(e)) return; if (atual < n - 1) mostrar(atual + 1); else fecharFim(resumo, true); };
    cartao.addEventListener('click', avancar);   // tocar no cartão também passa; o teclado e o leitor de tela usam o botão
    principal('Continuar', avancar);
    pular.addEventListener('click', fechar);
    const passo = { encaixar: () => encaixarFim(minimo, true) };
    noFim = passo;
    mapaDeCartao = false;
    mostrar(0);
    encaixarFim(minimo, false);
  }
  /* O palco do cartão mostra o que a tela da descoberta mostrou, como ficou com a resposta certa à vista. Pela ordem:
   *   'vinheta'       o desenho da tela, já no estado de depois (na cena de ordenar, o caminho montado na ordem certa);
   *   'palco'         a tela tocou na cena de arte: a cena fica, com quem está nela;
   *   'mapa-da-tela'  o mapa da tela (foco, rota, marcadores, número), com o "depois" dela, que toca de novo; no
   *                   "comparar", o último estado; no "tocar-no-mapa", o alvo marcado;
   *   'foto'          a tela não tem mapa de máquina, mas tem foto: a foto, com a legenda e o crédito;
   *   'mapa'          nada disso (a tela só tinha gráfico, ou mapa de rascunho): o palco do fim de sempre, o mundo (na
   *                   parte de cena, a cena de arte: devolve 'palco').
   * Na parte de cena, o desenho, o mapa ou a foto de um cartão cobrem a cena de arte sem desmontá-la: ela volta no
   * cartão seguinte que não tiver nada disso e no fim de sempre. */
  let mapaDeCartao = false;    // o mapa está com o desenho da tela de um cartão, e não com o mundo
  function mundoNoMapa() {
    if (!mapaDeCartao) return;
    mapaDeCartao = false;
    descreverMapa('Mapa do mundo.');
    mostrarNoMapa(MUNDO, camadaDe({}));
  }
  function desenharDoCartao(tela, vinheta) {
    const naCena = !!camadaPalco && camadaPalco.visivel();   // a cena de arte está montada (à vista ou coberta)
    const cobrirCena = sim => { if (naCena) camadaPalco.cobrir(sim); };
    tirarFoto();
    if (vinheta && camadaVinheta.mostrar(vinheta)) {
      cobrirCena(true);
      const cena = camadaVinheta.paradas(() => {});
      if (cena && Array.isArray(tela.certa)) cena.resultado('certo', tela.certa);
      camadaVinheta.responder();
      lerFundo(true);
      return 'vinheta';
    }
    tirarVinheta();
    const tocou = !!TIPOS[tela.tipo] && N.jogavel(tela);
    if (!(naCena && palcoDaTela(tela)) && tocou) {
      if (mapaDoCartao(tela)) {
        cobrirCena(true);
        lerFundo(true);
        return 'mapa-da-tela';
      }
      const info = graficoDaTela(tela) ? null : fotoDaTela(tela);
      if (info) {
        mundoNoMapa();
        cobrirCena(true);
        foto = { ...info, estado: 'espera', timers: [] };
        cobrir(foto, false);
        return 'foto';
      }
    }
    mundoNoMapa();
    cobrirCena(false);
    lerFundo(true);
    return naCena ? 'palco' : 'mapa';
  }
  // o mapa da tela, sem a tela: a base mais o que a resposta certa mostrou. Devolve false se a tela não tem mapa de máquina
  function mapaDoCartao(tela) {
    const m = ehObjeto(tela.mapa) ? tela.mapa : null;
    if (!mapaOk || !m || !N.temCamposDeMaquina(m)) return false;
    const lugar = N.resolverLugar(m.lugar, dados);
    const estados = tela.tipo === 'comparar' ? lista(m.estados).filter(ehObjeto) : [];
    const candidatos = tela.tipo === 'tocar-no-mapa' ? resolver(m.candidatos) : [];
    const depois = estados.length ? estados[estados.length - 1] : ehObjeto(m.depois) ? m.depois : null;
    let camada = camadaDe(m, !depois);
    let caixa = caixaDaCamada(m, lugar, estados.flatMap(citados).concat(candidatos)) || MUNDO;
    if (tela.tipo === 'tocar-no-mapa') {
      const alvo = N.resolverLugar(m.alvo, dados);
      if (alvo && !camada.marcar.some(x => x.id === alvo.id)) camada.marcar.push(alvo);
    }
    if (depois) {
      camada = combinar(camada, camadaDe(depois, true));
      if (Array.isArray(depois.caixa) || (Array.isArray(depois.foco) && depois.foco.length)) caixa = caixaDaCamada(depois, lugar) || caixa;
    }
    const texto = mapa.descrever(camada);
    descreverMapa(texto ? `Mapa. ${texto}` : 'Mapa.');
    mapaDeCartao = true;
    mostrarNoMapa(caixa, camada);
    return true;
  }

  // o segundo passo: a lista das descobertas e os botões de seguir. "veioDosCartoes": a pessoa acabou de tocar em
  // "Continuar" ou em "Pular para o fim", e os botões novos aparecem no mesmo lugar
  function fecharFim(resumo, veioDosCartoes) {
    const c = $('conteudo');
    const desde = performance.now();
    // um toque dobrado no último "Continuar" não vira um toque em "Próxima": os botões novos esperam um instante
    const depois = acao => e => { if (!veioDosCartoes || instanteDoToque(e) - desde > 400) acao(); };
    for (const r of c.querySelectorAll('.recap')) r.remove();
    $('rodape').replaceChildren();
    // o palco volta ao que o fim da parte mostrava antes dos cartões: o mundo ou, na cena, quem está em cena
    tirarVinheta();
    tirarFoto();
    // sem cena de arte, o palco do fim mostra só o mapa-múndi, de enfeite: inteiro e centrado na moldura (ver mapaNeutro)
    const soMundo = !(camadaPalco && camadaPalco.visivel()), vinhaDeCartao = mapaDeCartao;
    if (soMundo) mapa.reservar(8, 8);
    mundoNoMapa();
    if (soMundo && !vinhaDeCartao) mapa.enquadrar(MUNDO, true);
    if (camadaPalco) camadaPalco.cobrir(false);
    // com o mundo no palco (parte sem cena de arte), o palco fica só da altura do mapa-múndi: o resto é da lista
    alturaDoMapa(camadaPalco && camadaPalco.visivel() ? 'alto' : 'mundo');
    lerFundo(true);
    if (naCena && soMundo) festaNoPalco();
    let titulo = null;
    if (resumo.length) {
      titulo = el('h2', 'rotulo', 'O que você descobriu');
      titulo.tabIndex = -1;
      const ul = el('ul', 'resumo');
      for (const r of resumo) ul.append(el('li', null, r.texto));
      c.append(titulo, ul);
    }
    const partes = N.partes(unidade);
    const i = partes.findIndex(p => p.id === parte.id);
    const proxima = i >= 0 ? partes[i + 1] : null;
    const textoDeVoltar = 'Voltar ao começo da unidade';
    // vindo da trilha, quem oferece a parte seguinte é ela
    if (DA_TRILHA) principal('Continuar', depois(voltarATrilha));
    else if (proxima) {
      principal(`Próxima: ${proxima.titulo}`, depois(() => ir(proxima.id)));
      const voltar = botao('secundario', textoDeVoltar);
      voltar.addEventListener('click', depois(sair));
      $('rodape').append(voltar);
    } else principal(textoDeVoltar, depois(sair));
    noFim = { encaixar: () => encaixarFim(MAPA_MINIMO, true) };
    encaixarFim(MAPA_MINIMO, false);
    // quem veio dos cartões estava com o foco num botão que saiu: a leitura recomeça na lista
    if (veioDosCartoes && titulo) titulo.focus({ preventScroll: true });
  }
  // até três descobertas, cada uma com a tela de onde veio: as telas marcadas com "resumo": true; sem marca, as três
  // últimas telas que não são fala. Descoberta repetida entra uma vez, com a primeira tela que a trouxe
  function resumoDaParte(telas) {
    const com = t => ehObjeto(t) && typeof t.descoberta === 'string' && t.descoberta.trim();
    let escolhidas = telas.filter(t => com(t) && t.resumo === true);
    if (!escolhidas.length) escolhidas = telas.filter(t => com(t) && t.tipo !== 'fala').slice(-3);
    const vistas = new Set(), unicas = [];
    for (const t of escolhidas) {
      const texto = t.descoberta.trim();
      if (vistas.has(texto)) continue;
      vistas.add(texto);
      unicas.push({ texto, tela: t });
    }
    return unicas.slice(0, 3);
  }

  /* ============================================================ pedaços da tela */
  function personagem(quem, pose) {
    if (quem === 'rumo') {
      const d = el('div', 'personagem rumo');
      const img = el('img');
      img.src = POSE(pose);
      img.alt = '';
      img.width = 128; img.height = 128;
      d.append(img);
      d.dataset.pose = pose;
      return d;
    }
    if (quem === 'lia') {
      // caixa cinza até a arte carregar (ou para sempre, se o arquivo não existir); com a arte, a imagem no lugar
      const d = el('div', 'personagem lia caixa-cinza');
      d.setAttribute('aria-hidden', 'true');
      d.append(el('span', 'personagem-nome', 'Lia'), el('span', 'provisorio', 'arte provisória'));
      d.dataset.pose = pose;
      poseDaLia(d, pose);
      return d;
    }
    return null;
  }
  /* ---- a turma nova (turma.js): um personagem no lado esquerdo do palco, um na folha do retorno */
  // o que a tela diz: { cena, folha, roupa }. Sem dizer, ninguém na cena e o guia da unidade na folha
  function turmaDaTela(tela) {
    const t = turma(), da = t && ehObjeto(tela.turma) ? tela.turma : {};
    if (!t) return { cena: null, folha: null, roupa: null };
    return { cena: T.tem(da.cena) ? da.cena : null, folha: T.tem(da.folha) ? da.folha : t.guia, roupa: da.roupa || null };
  }
  function prepararTurma(p) {
    if (!turma()) return;
    for (const t of p.telas) { const x = turmaDaTela(ehObjeto(t) ? t : {}); for (const q of [x.cena, x.folha]) if (q) T.preparar(q, x.roupa); }
    T.preparar(turma().fim || turma().guia);
  }
  // O personagem da cena fica numa coluna só dele, à esquerda: o que estiver no palco (desenho, mapa) usa o resto da
  // largura e nada é coberto. Em tela baixa ele sai (unidade.css)
  let naCena = null;
  function porNaCena(quem, roupa, pose) {
    tirarDaCena();
    if (!quem) return;
    const palco = document.querySelector('.palco-mapa');
    naCena = T.boneco(quem, { pose, roupa, classe: 'na-cena', aoFalhar: tirarDaCena });
    if (!naCena || naCena.hidden) { naCena = null; return; }
    palco.insertBefore(naCena, $('mapa-controles'));
    palco.classList.add('com-boneco');
    medirColuna();
  }
  // a coluna tem a largura de cada um (unidade.css), que muda com a janela; em tela baixa ele está fora, e não há coluna
  function medirColuna() {
    const largura = naCena ? naCena.offsetWidth : 0, palco = document.querySelector('.palco-mapa');
    if (largura > 0) palco.style.setProperty('--coluna-boneco', `${largura}px`);
    else palco.style.removeProperty('--coluna-boneco');
  }
  function tirarDaCena() {
    if (naCena) naCena.remove();
    naCena = null;
    document.querySelector('.palco-mapa').classList.remove('com-boneco', 'em-festa');
  }
  // no fim da parte, quem festeja vai para o meio do palco, no lugar do mapa-múndi de enfeite
  function festaNoPalco() {
    const palco = document.querySelector('.palco-mapa');
    palco.classList.add('em-festa');
    palco.setAttribute('aria-label', 'Cena');
    T.trocar(naCena, 'comemora', 'vibra');
  }
  // na folha do retorno: quem explica. Se é a mesma pessoa que estava na cena, ela sai de lá: não aparece duas vezes
  function porNaFolha(r, tela) {
    const { folha, roupa } = turmaDaTela(tela);
    if (!folha) return;
    if (naCena && naCena.dataset.quem === folha) tirarDaCena();
    const b = T.boneco(folha, { pose: ui.pose || 'neutro', roupa, classe: 'na-folha', aoFalhar: () => r.classList.remove('com-boneco') });
    if (b.hidden) return;
    r.classList.add('com-boneco');
    r.prepend(b);
    if (ui.movimento) b.classList.add(ui.movimento);
  }

  // troca de pose com um movimento curto: pulo no acerto, balanço no erro (o CSS tira com redução de movimento)
  function trocarPose(pose, movimento) {
    if (ui) Object.assign(ui, { pose, movimento });   // a folha do retorno, que vem depois, usa a mesma pose
    if (naCena) T.trocar(naCena, pose, movimento);
    if (ui && ui.palco) camadaPalco.reagir(pose);   // no palco, quem falou reage junto com o busto do balão
    const p = ui && ui.personagem;
    if (!p) return;
    if (p.classList.contains('lia')) {
      // a Lia ainda na caixa cinza não se mexe; a expressão nova entra quando (e se) a imagem dela carregar
      p.dataset.pose = pose;
      poseDaLia(p, pose);
      if (!p.classList.contains('com-arte')) return;
    } else if (p.classList.contains('rumo')) {
      p.querySelector('img').src = POSE(pose);
      p.dataset.pose = pose;
    } else return;
    if (movimento) {
      p.classList.remove('pula', 'balanca', 'vibra');
      void p.offsetWidth;
      p.classList.add(movimento);
    }
  }
  // acerto: a última resposta da parte comemora, qualquer que seja o tipo da tela (e a conclusão, sempre)
  function festejarAcerto() {
    if (sessao.ehUltimaResposta || ui.tela.tipo === 'conclusao') trocarPose('comemora', 'vibra');
    else trocarPose('certo', 'pula');
  }
  function caixaCinza(texto) { return el('div', 'caixa-cinza', texto); }

  // Arte da Lia: cada expressão carrega uma vez só (num Image fora da tela) e guarda se deu certo. O <img> da tela só
  // recebe endereço que já carregou: sem a arte, nada de ícone de imagem quebrada nem erro; fica a caixa cinza.
  const artesLia = new Map();   // expressão -> { estado: 'carregando' | 'ok' | 'falhou', avisar: [] }
  function carregarLia(expr) {
    if (artesLia.has(expr)) return artesLia.get(expr);
    const a = { estado: 'carregando', avisar: [] };
    artesLia.set(expr, a);
    const img = new Image();
    const pronto = ok => {
      a.estado = ok && img.naturalWidth > 0 ? 'ok' : 'falhou';
      const avisar = a.avisar; a.avisar = [];
      for (const f of avisar) { try { f(); } catch { /* um aviso que falha não derruba os outros */ } }
    };
    img.onload = () => pronto(true);
    img.onerror = () => pronto(false);
    img.src = LIA(expr);
    return a;
  }
  // põe a expressão da pose na Lia "d" quando a imagem estiver pronta; se ela falhar, fica o que está (caixa ou a
  // expressão anterior). Só vale o último pedido: uma resposta rápida não é desfeita por uma imagem que chegou atrasada.
  let pedidoLia = 0;
  function poseDaLia(d, pose) {
    const expr = expressaoLia(pose);
    const meu = ++pedidoLia;
    d.dataset.pedido = String(meu);
    const a = carregarLia(expr);
    const aplicar = () => {
      if (a.estado !== 'ok' || d.dataset.pedido !== String(meu)) return;
      let img = d.querySelector('img');
      if (!img) {
        img = el('img');
        img.alt = '';
        img.width = 128; img.height = 128;
        // por garantia: se o <img> falhar mesmo depois do pré-carregamento, volta à expressão que já estava à vista
        // (e, sem nenhuma que valha, volta a caixa cinza: nada de ícone de imagem quebrada)
        img.onerror = () => {
          if (d.dataset.arte && img.getAttribute('src') !== d.dataset.arte) img.src = d.dataset.arte;
          else {
            // nenhuma expressão vale: volta a caixa cinza, em vez de deixar um espaço vazio
            delete d.dataset.arte;
            d.classList.remove('com-arte');
            d.classList.add('caixa-cinza');
            d.replaceChildren(el('span', 'personagem-nome', 'Lia'), el('span', 'provisorio', 'arte provisória'));
          }
        };
        img.onload = () => { img.style.visibility = ''; d.dataset.arte = img.getAttribute('src'); };
        d.classList.remove('caixa-cinza');
        d.classList.add('com-arte');
        d.replaceChildren(img);
      }
      img.src = LIA(expr);
    };
    if (a.estado === 'carregando') a.avisar.push(aplicar); else aplicar();
  }

  // simulações da tela: a da própria tela e as dos números do mapa (base, "depois" e estados)
  function simulacoesDaTela(tela) {
    const out = [];
    if (ehObjeto(tela.simulacao) && typeof tela.simulacao.premissa === 'string') out.push(tela.simulacao.premissa);
    const m = ehObjeto(tela.mapa) ? tela.mapa : {};
    for (const camada of [m, m.depois, ...lista(m.estados)]) {
      const n = ehObjeto(camada) && ehObjeto(camada.numero) ? camada.numero : null;
      if (n && ehObjeto(n.simulacao) && typeof n.simulacao.premissa === 'string') out.push(n.simulacao.premissa);
    }
    return [...new Set(out)];
  }
  function fichasDaTela(tela) {
    const fatos = lista(tela.fatos);
    const sims = simulacoesDaTela(tela);
    // o gráfico "antes" tem a linha da fonte dele; o "depois" ainda não está à vista: a tela ganha o "Fonte" de sempre
    const g = N.graficoDaTela(tela);
    const graficoDepois = !!g && g.quando === 'depois';
    const d = $('mapa-fichas');
    d.replaceChildren();
    if (!fatos.length && !sims.length && !graficoDepois) return;
    if (sims.length) {
      const s = el('span', 'selo-simulacao');
      const i = el('span', 'selo-icone', '≈');
      i.setAttribute('aria-hidden', 'true');
      s.append(i, 'simulação');
      d.append(s);
    }
    const b = botao('fonte', sims.length && !fatos.length && !g ? 'Premissa' : 'Fonte');
    b.setAttribute('aria-haspopup', 'dialog');
    b.addEventListener('click', () => abrirFolha(tela, b));
    d.append(b);
  }

  function principal(texto, acao, desabilitado) {
    const r = $('rodape');
    let b = r.querySelector('.primario');
    if (!b) { b = botao('primario'); r.prepend(b); }
    b.textContent = texto;
    b.disabled = !!desabilitado;
    b.onclick = e => { if (!b.disabled) acao(e); };   // o evento vai junto: quem ignora toque dobrado olha o instante dele
    return b;
  }

  // O retorno: uma folha branca que sobe do pé da tela, com o botão dentro. Cor, forma do ícone e palavra: o certo é
  // um círculo verde com ✓, o errado um quadrado vermelho com ✕, o resto um círculo de tinta com ★ (a cor nunca vale
  // sozinha). Se a tela tem fonte (o botão "Fonte" do palco), a folha ganha o link "De onde vem isso?", que abre a
  // mesma folha da fonte, e o botão do palco sai da vista (CSS, .app.com-retorno). Ao aparecer, o painel volta ao topo.
  function retorno(tipo, titulo, texto, nota) {
    const r = $('retorno');
    r.className = `retorno ${tipo}`;
    const icone = el('span', 'retorno-icone', tipo === 'certo' ? '✓' : tipo === 'errado' ? '✕' : '★');
    icone.setAttribute('aria-hidden', 'true');
    const cabeca = el('div', 'retorno-cabeca');
    cabeca.append(icone, el('strong', 'retorno-titulo', titulo));
    r.replaceChildren(cabeca);
    if (texto) r.append(el('p', null, texto));
    if (nota) r.append(el('p', 'retorno-nota', nota));
    const daFonte = $('mapa-fichas').querySelector('.fonte');
    const tela = ui && ui.tela;
    if (daFonte && tela) {
      const link = botao('retorno-fonte', 'De onde vem isso?');
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', () => abrirFolha(tela, link));
      r.append(link);
    }
    if (tela) porNaFolha(r, tela);
    document.querySelector('.base').classList.add('com-retorno');
    document.querySelector('.app').classList.toggle('com-retorno', !!daFonte && !!tela);
    document.querySelector('.app').classList.add('respondida');   // a dica de como responder sai da vista (CSS)
    $('painel').scrollTop = 0;
  }

  // confere a resposta: acerto; erro (volta no fim); erro de novo na revisão (mostra a certa e segue)
  function conferir(certo, mostrarCerta) {
    const t = ui.tela;
    ui.respondida = true;
    const r = sessao.registrar(certo);
    // "depois" só com a resposta certa à vista: quem errou e ainda vai rever a tela não vê a foto
    fotoNaResposta();
    graficoNaResposta(certo || r.mostrarCerta);
    if (ui.palco && (certo || r.mostrarCerta)) camadaPalco.responder();
    // a vinheta só passa ao "depois" com a resposta certa à vista; os botões do palco esperam o movimento dela
    const fimDaVinheta = ui.vinheta && (certo || r.mostrarCerta) ? camadaVinheta.responder() : null;
    controlesNaResposta(certo || r.mostrarCerta, fimDaVinheta);
    if (certo) {
      festejarAcerto();
      window.LabSom.tocar('certo');
      retorno('certo', 'Isso!', t.descoberta);
    } else {
      trocarPose('errado', 'balanca');
      window.LabSom.tocar('errado');
      if (r.mostrarCerta) {
        if (mostrarCerta) mostrarCerta();
        retorno('errado', 'Ainda não. A resposta certa está marcada.', t.descoberta, 'Vamos seguir.');
      } else retorno('errado', 'Ainda não.', t.se_errar, 'Esta volta no fim para você tentar de novo.');
    }
    principal('Continuar', seguir);
    aposResposta();
  }

  /* ============================================================ mapa da tela */
  const resolver = v => lista(v).map(n => N.resolverLugar(n, dados)).filter(Boolean);
  // pontos de rota: lugar com nome ou ponto de desenho [lng, lat] (só desenho: não ganha ponto nem nome)
  const resolverRota = v => lista(v).map(p => N.ehPontoDeDesenho(p) ? { tipo: 'ponto', desenho: true, lng: p[0], lat: p[1] } : N.resolverLugar(p, dados)).filter(Boolean);
  const rotasDe = m => (m.rota == null ? [] : Array.isArray(m.rota) ? m.rota : [m.rota]).filter(ehObjeto);
  function camadaDe(m, animar) {
    const vazia = { marcar: [], fechado: [], acender: [], apagar: [], rotas: [], numero: null, nomes: [] };
    if (!ehObjeto(m)) return vazia;
    const rotas = rotasDe(m).map(r => ({ pontos: resolverRota(r.pontos), estilo: r.estilo, animar: !!(animar && r.animar) }))
      .filter(r => r.pontos.length >= 2);
    let numero = null;
    if (ehObjeto(m.numero) && typeof m.numero.valor === 'number') {
      const l = N.resolverLugar(m.numero.lugar, dados);
      const sim = ehObjeto(m.numero.simulacao);
      if (l) numero = { lat: l.lat, lng: l.lng, valor: m.numero.valor, sufixo: typeof m.numero.sufixo === 'string' ? m.numero.sufixo : '', simulacao: sim };
    }
    const apagar = lista(m.apagar);
    return {
      marcar: resolver(m.marcar), fechado: resolver(m.fechado),
      acender: lista(m.acender).filter(a => dados.paises[a] && !apagar.includes(a)), apagar, rotas, numero,
      nomes: lista(m.nomes).map(n => N.resolverNome(n, dados)).filter(Boolean),
    };
  }
  function combinar(a, b) {
    const unico = l => { const vistos = new Set(); return l.filter(x => !vistos.has(x.id) && vistos.add(x.id)); };
    return {
      marcar: unico(a.marcar.concat(b.marcar)), fechado: unico(a.fechado.concat(b.fechado)),
      acender: [...new Set(a.acender.concat(b.acender))].filter(x => !b.apagar.includes(x)), apagar: b.apagar,
      rotas: a.rotas.concat(b.rotas), numero: b.numero || a.numero, nomes: unico(a.nomes.concat(b.nomes)),
    };
  }
  // tudo o que uma camada cita, para enquadrar (pontos de desenho entram: a linha inteira fica no quadro)
  function citados(m) {
    if (!ehObjeto(m)) return [];
    return resolver([].concat(lista(m.marcar), lista(m.fechado), lista(m.acender), lista(m.candidatos),
      ehObjeto(m.numero) && m.numero.lugar ? [m.numero.lugar] : []))
      .concat(rotasDe(m).flatMap(r => resolverRota(r.pontos)));
  }
  const estende = (c, it) => {
    if (!it || typeof it.lat !== 'number') return c;
    return [Math.min(c[0], it.lng - 2), Math.min(c[1], it.lat - 2), Math.max(c[2], it.lng + 2), Math.max(c[3], it.lat + 2)];
  };
  // enquadramento: "caixa" > "foco" > tudo o que a camada cita; o lugar da tela e os "extras" (candidatos) sempre entram
  function caixaDaCamada(m, lugar, extras) {
    const sempre = (lugar ? [lugar] : []).concat(extras || []);
    if (ehObjeto(m) && Array.isArray(m.caixa) && m.caixa.length === 4 && m.caixa.every(v => typeof v === 'number')) {
      return sempre.reduce(estende, m.caixa.slice());
    }
    if (ehObjeto(m) && Array.isArray(m.foco) && m.foco.length) return mapa.caixaDe(resolver(m.foco).concat(sempre));
    const tudo = citados(m).concat(sempre);
    return tudo.length ? mapa.caixaDe(tudo) : null;
  }
  function descreverMapa(texto) { $('mapa-descricao').textContent = texto; }
  function descreverCamada(camada) {
    const m = ui && ehObjeto(ui.tela.mapa) ? ui.tela.mapa : {};
    if (typeof m.descricao === 'string' && m.descricao.trim() && !ui.respondida) { descreverMapa(`Mapa: ${m.descricao}`); return; }
    const t = mapa.descrever(camada);
    descreverMapa(t ? `Mapa. ${t}` : 'Mapa.');
  }

  // desenha a camada: o que não se anima aparece já, durante o voo da câmera; rota que se desenha espera a câmera
  // (cada chamada invalida a anterior: trocar de estado no "comparar" no meio do voo não deixa o desenho velho voltar)
  let pedidoMapa = 0;
  function mostrarNoMapa(caixa, camada) {
    const meu = ++pedidoMapa;
    try {
      const parada = { ...camada, rotas: camada.rotas.filter(r => !r.animar) };
      const temAnimada = camada.rotas.some(r => r.animar);
      mapa.desenhar(temAnimada ? { ...parada, numero: null } : camada);
      return Promise.resolve(mapa.enquadrar(caixa || MUNDO, true)).then(() => {
        if (meu !== pedidoMapa) return;
        if (temAnimada) return mapa.desenhar(camada);
      }).catch(() => {});
    } catch { return Promise.resolve(); }
  }

  function mapaDaTela(tela, extras) {
    if (ui.palco) {
      // o palco de arte está por cima: o mapa fica como estava, fora da vista e da leitura
      pedidoMapa++;
      ui.lugar = null;
      ui.base = camadaDe({});
      ui.caixa = MUNDO;
      descreverMapa('');
      return Promise.resolve();
    }
    if (ui.vinheta) {
      // a vinheta está por cima, a tela toda: por baixo, o mapa fica como estava, fora da vista e da leitura
      pedidoMapa++;
      ui.lugar = null;
      ui.base = camadaDe({});
      ui.caixa = MUNDO;
      descreverMapa('');
      return Promise.resolve();
    }
    if (ehObjeto(tela.vinheta) && !ehObjeto(tela.mapa)) {
      // tela de vinheta sem a vinheta (vinhetas.js não carregou) e sem mapa: o mundo, sem a caixa de rascunho
      ui.lugar = null;
      ui.base = camadaDe({});
      ui.caixa = MUNDO;
      descreverMapa('Mapa do mundo.');
      return mostrarNoMapa(MUNDO, ui.base);
    }
    if (ui.grafico && ui.grafico.quando === 'antes') {
      // o gráfico ocupa o palco a tela toda: por baixo, o mundo sem nada (e fora da leitura, ver comecarGrafico)
      ui.lugar = null;
      ui.base = camadaDe({});
      ui.caixa = MUNDO;
      descreverMapa('Mapa.');
      return mostrarNoMapa(MUNDO, ui.base);
    }
    const m = ehObjeto(tela.mapa) ? tela.mapa : {};
    const lugar = N.resolverLugar(m.lugar, dados);
    ui.lugar = lugar;
    if (!N.temCamposDeMaquina(m)) {
      // rascunho: enquadra no lugar (ou no mundo), marca o lugar e mostra a caixa cinza com o que o mapa deveria mostrar
      const rascunho = $('mapa-rascunho');
      rascunho.replaceChildren(el('strong', null, 'Aqui o mapa mostra: '), typeof m.mostra === 'string' && m.mostra.trim() ? m.mostra : '(o roteiro não diz)');
      rascunho.setAttribute('aria-hidden', 'true');   // nota de roteiro: pode entregar a resposta
      rascunho.hidden = false;
      mapa.reservar(Math.ceil(rascunho.getBoundingClientRect().height) + 12, 40);
      const camada = camadaDe({});
      if (lugar && lugar.tipo === 'ponto' && tela.tipo !== 'tocar-no-mapa') camada.marcar.push(lugar);
      if (lugar && lugar.tipo === 'pais') camada.acender.push(lugar.id);
      ui.base = camada;
      // um ponto sozinho: enquadra uns 36° × 24° em volta, para dar contexto; país: o contorno dele
      ui.caixa = !lugar ? MUNDO : lugar.tipo === 'ponto' ? [lugar.lng - 18, lugar.lat - 12, lugar.lng + 18, lugar.lat + 12] : mapa.caixaDe([lugar]);
      descreverCamada(camada);
      return mostrarNoMapa(ui.caixa, camada);
    }
    const doComparar = tela.tipo === 'comparar' ? lista(m.estados).flatMap(citados) : [];
    ui.base = camadaDe(m, true);
    if (tela.tipo === 'tocar-no-mapa') {
      // os pontos de tocar ficam sem nome até a resposta (o validador também acusa)
      const cand = resolver(m.candidatos);
      const ids = new Set(cand.map(l => l.id)), textos = new Set(cand.map(l => N.normalizar(l.nome)));
      ui.base.nomes = ui.base.nomes.filter(n => !ids.has(n.id) && !textos.has(N.normalizar(n.texto)));
    }
    ui.caixa = caixaDaCamada(m, lugar, doComparar.concat(extras || [])) || MUNDO;
    descreverCamada(ui.base);
    return mostrarNoMapa(ui.caixa, ui.base);
  }
  // o que aparece depois do palpite ou do toque da animação
  function mostrarDepois(tela) {
    if (ui.palco) return camadaPalco.responder();
    if (ui.vinheta) return camadaVinheta.responder();
    const d = ehObjeto(tela.mapa) ? tela.mapa.depois : null;
    if (!ehObjeto(d)) return Promise.resolve();
    const base = { ...ui.base, rotas: ui.base.rotas.map(r => ({ ...r, animar: false })) };
    const camada = combinar(base, camadaDe(d, true));
    const caixa = (Array.isArray(d.caixa) || (Array.isArray(d.foco) && d.foco.length)) ? caixaDaCamada(d, ui.lugar) : ui.caixa;
    descreverCamada(camada);
    return mostrarNoMapa(caixa, camada);
  }

  /* ============================================================ tipos de tela */
  function grupoDeOpcoes(opcoes, rotulo, aoEscolher, classe) {
    const g = el('div', `opcoes${classe ? ` ${classe}` : ''}`);
    g.setAttribute('role', 'group');
    g.setAttribute('aria-label', rotulo);
    const bs = opcoes.map((t, i) => {
      const b = botao('opcao');
      b.append(el('span', 'opcao-texto', t));
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => {
        if (ui.respondida) return;
        for (const x of bs) x.setAttribute('aria-pressed', String(x === b));
        aoEscolher(i);
      });
      g.append(b);
      return b;
    });
    return { g, bs };
  }
  function marcarOpcao(b, tipo, rotulo) {
    b.classList.add(tipo);
    const i = el('span', 'opcao-icone', tipo === 'certo' ? '✓' : '✕');
    i.setAttribute('aria-hidden', 'true');
    b.prepend(i);
    b.append(soLeitor(` (${rotulo})`));
  }
  const travar = bs => bs.forEach(b => { b.disabled = true; });
  // depois de responder, só ficam à vista a opção escolhida e a certa (quando aparece)
  const esconderOutras = (bs, ficam) => bs.forEach((b, i) => { b.hidden = !ficam.includes(i); });
  // instrução de apoio: só quando a tela não traz "acao" (que já aparece no balão)
  const instrucao = (tela, texto) => typeof tela.acao === 'string' && tela.acao.trim() ? document.createDocumentFragment() : el('p', 'instrucao', texto);

  // o cartão do fato real da tela "aconteceu": etiqueta e data, a manchete e a fonte do primeiro fato
  function cartaoDoFato(tela) {
    const s = el('section', 'aconteceu');
    const texto = el('p', 'aconteceu-texto');
    const etiqueta = el('span', 'aconteceu-etiqueta');
    etiqueta.append(el('span', 'aconteceu-selo', 'Aconteceu'), soLeitor(', '), el('span', 'aconteceu-quando', tela.quando), soLeitor(': '));
    texto.append(etiqueta, el('span', 'aconteceu-manchete', tela.manchete));
    texto.tabIndex = -1;
    texto.dataset.foco = '';
    s.append(texto);
    const f = dados.fatos[lista(tela.fatos)[0]];
    if (f) {
      const fonte = ehObjeto(f.fonte) ? f.fonte : {};
      const ano = f.ano === 's/d' ? 'sem data' : f.ano;
      const b = botao('aconteceu-fonte', `Fonte: ${fonte.nome || 'sem nome'}${ano ? `, ${ano}` : ''}`);
      b.title = b.textContent;
      b.setAttribute('aria-haspopup', 'dialog');
      b.addEventListener('click', () => abrirFolha(tela, b));
      s.append(b);
    }
    return s;
  }

  const TIPOS = {
    'escolha'(tela, rolar) {
      mapaDaTela(tela);
      const { g, bs } = grupoDeOpcoes(tela.opcoes, 'Opções', i => {
        ui.resposta = i;
        botaoP.disabled = false;
        // tela comprida (aconteceu): a opção escolhida fica à vista, acima do rodapé fixo
        if (rolar && bs[i].scrollIntoView) bs[i].scrollIntoView({ block: 'nearest' });
      }, rolar ? 'opcoes-compactas' : '');
      $('conteudo').append(g);
      const botaoP = principal('Verificar', () => {
        const certo = N.conferirResposta(tela, ui.resposta);
        travar(bs);
        marcarOpcao(bs[ui.resposta], certo ? 'certo' : 'errado', certo ? 'certa' : 'sua escolha');
        esconderOutras(bs, [ui.resposta]);
        conferir(certo, () => { marcarOpcao(bs[tela.certa], 'certo', 'a resposta certa'); esconderOutras(bs, [ui.resposta, tela.certa]); });
      }, true);
    },

    // aconteceu: um fato real (cartão acima da fala) e uma pergunta de escolha sobre a consequência; conta erro como escolha
    'aconteceu'(tela) {
      $('enunciado').prepend(cartaoDoFato(tela));
      TIPOS.escolha(tela, true);
    },

    'palpite'(tela) {
      mapaDaTela(tela);
      // palpite "livre": a pergunta é sobre a própria pessoa e não tem resposta certa
      const livre = tela.livre === true;
      const { g, bs } = grupoDeOpcoes(tela.opcoes, livre ? 'Respostas' : 'Palpites', i => { ui.resposta = i; botaoP.disabled = false; });
      $('conteudo').append(g);
      const botaoP = principal(livre ? 'Responder' : 'Ver a resposta', () => {
        ui.respondida = true;
        travar(bs);
        if (livre) {
          bs[ui.resposta].classList.add('palpite'); bs[ui.resposta].append(soLeitor(' (sua resposta)'));
          esconderOutras(bs, [ui.resposta]);
          trocarPose('neutro');
          window.LabSom.tocar('revela');
          retorno('info', 'Aqui não tem resposta errada.', tela.descoberta);
          const fim = mostrarDepois(tela);
          fotoNaResposta();
          graficoNaResposta(true);
          controlesNaResposta(true, fim);
          principal('Continuar', seguir);
          aposResposta();
          return;
        }
        const acertou = ui.resposta === tela.certa;
        marcarOpcao(bs[tela.certa], 'certo', 'a resposta');
        if (!acertou) { bs[ui.resposta].classList.add('palpite'); bs[ui.resposta].append(soLeitor(' (seu palpite)')); }
        esconderOutras(bs, [ui.resposta, tela.certa]);
        if (acertou) festejarAcerto(); else trocarPose('neutro');
        window.LabSom.tocar(acertou ? 'certo' : 'revela');
        retorno('info', acertou ? 'Bom palpite!' : `A resposta: ${tela.opcoes[tela.certa]}`, tela.descoberta, acertou ? null : 'Palpite não conta como erro.');
        const fimDoMapa = mostrarDepois(tela);
        fotoNaResposta();
        graficoNaResposta(true);
        controlesNaResposta(true, fimDoMapa);   // "Rever" e a troca aparecem quando o movimento do mapa termina
        principal('Continuar', seguir);
        aposResposta();
      }, true);
    },

    'tocar-no-mapa'(tela) {
      // com gráfico de linha "antes", a pessoa toca num ponto da série
      if (N.graficoTocavel(tela)) {
        if (ui.grafico) tocarNoGrafico(tela);
        else telaDesconhecida(tela, 'Esta tela se responde num gráfico que não pôde ser desenhado e toca como rascunho.');
        return;
      }
      const m = tela.mapa;
      const resolvidos = m.candidatos.map(n => ({ n, l: N.resolverLugar(n, dados) })).filter(x => x.l);
      const alvo = N.resolverLugar(m.alvo, dados);
      // sem mapa, com menos de dois candidatos que existem ou com alvo que não existe, não dá para jogar
      if (!mapaOk || resolvidos.length < 2 || !alvo || !resolvidos.some(x => x.n === m.alvo)) {
        telaDesconhecida(tela, 'Esta tela de tocar no mapa não tem pontos que o tocador conheça (ou o mapa não carregou) e toca como rascunho.');
        return;
      }
      mapaDaTela(tela, resolvidos.map(x => x.l));
      const candidatos = resolvidos.map(x => ({ id: x.n, lat: x.l.lat, lng: x.l.lng }));
      const escolhido = el('p', 'escolhido');
      $('conteudo').append(instrucao(tela, 'Toque num dos pontos do mapa.'), escolhido);
      mapa.pontos(candidatos, id => {
        if (ui.respondida) return;
        ui.resposta = id;
        escolhido.textContent = `Escolhido: ponto ${candidatos.findIndex(c => c.id === id) + 1}.`;
        botaoP.disabled = false;
      });
      descreverCamada(ui.base);
      const botaoP = principal('Verificar', () => {
        const certo = N.conferirResposta(tela, ui.resposta);
        mapa.travarPontos();
        mapa.marcarPontos(ui.resposta, certo ? m.alvo : null, alvo.nome);
        conferir(certo, () => mapa.marcarPontos(null, m.alvo, alvo.nome));
      }, true);
    },

    // ordenar: uma lista só; tocar numa peça dá a ela o próximo número, tocar de novo tira (e as seguintes sobem).
    // Com a vinheta "caminho", as mesmas peças são paradas desenhadas no palco: tocar na parada vale o mesmo que tocar
    // na peça, e a cena acompanha a ordem (o fio de uma parada à outra) e a resposta. A lista continua sendo o caminho
    // do teclado e do leitor de tela.
    'ordenar'(tela) {
      mapaDaTela(tela);
      const n = tela.opcoes.length;
      let seq = [];
      const alternar = i => {
        if (ui.respondida) return;
        const k = seq.indexOf(i);
        if (k >= 0) seq.splice(k, 1); else seq.push(i);
        desenhar();
      };
      const cena = ui.vinheta && camadaVinheta.paradas ? camadaVinheta.paradas(alternar) : null;
      const caixa = el('div', 'sequencia');
      caixa.setAttribute('role', 'group');
      caixa.setAttribute('aria-label', 'Peças para pôr em ordem. Toque de novo numa peça para tirar o número.');
      // a cena precisa da altura do palco: com peças de texto curto, a lista fica em duas colunas
      if (cena && tela.opcoes.every(t => t.trim().length <= 22)) caixa.classList.add('com-cena');
      const pecas = tela.opcoes.map((t, i) => {
        const b = botao('peca');
        const num = el('span', 'vaga-num');
        num.setAttribute('aria-hidden', 'true');
        b.append(num, el('span', 'peca-texto', t));
        b.addEventListener('click', () => alternar(i));
        caixa.append(b);
        return b;
      });
      function desenhar() {
        if (cena && !ui.respondida) cena.ordem(seq);
        pecas.forEach((b, i) => {
          const k = seq.indexOf(i);
          b.querySelector('.vaga-num').textContent = k >= 0 ? String(k + 1) : '';
          b.classList.toggle('posta', k >= 0);
          b.setAttribute('aria-pressed', String(k >= 0));
          b.setAttribute('aria-label', `${tela.opcoes[i]}${k >= 0 ? `, posição ${k + 1}` : ', sem posição'}`);
          b.disabled = ui.respondida;
        });
        if (ui.respondida) {
          // depois de responder, as peças aparecem na ordem dada (ou na certa, quando ela é mostrada)
          for (const i of seq) caixa.append(pecas[i]);
        }
        botaoP.disabled = ui.respondida ? false : seq.length !== n;
      }
      $('conteudo').append(caixa);
      const botaoP = principal('Verificar', () => {
        const certo = N.conferirResposta(tela, seq.slice());
        ui.respondida = true;
        caixa.classList.add(certo ? 'certo' : 'errado');
        // a cena responde junto: no acerto, a carga percorre o caminho; no erro, o caminho montado não fecha, sem dizer
        // onde; quando a tela mostra a ordem certa, a cena refaz o caminho com ela
        if (cena) cena.resultado(certo ? 'certo' : 'errado', seq);
        conferir(certo, () => {
          seq = tela.certa.slice();
          caixa.classList.replace('errado', 'mostrada');
          if (cena) cena.resultado('mostrada', seq);
        });
        desenhar();
      }, true);
      desenhar();
    },

    // conclusão: as lacunas da frase são botões; a lacuna ativa mostra embaixo só as peças dela, em linha
    'conclusao'(tela) {
      mapaDaTela(tela);
      const pedacos = tela.frase.split(N.LACUNA);
      const resp = tela.opcoes.map(() => null);
      let ativa = 0;
      const frase = el('p', 'frase-lacunas');
      const lacunas = [];
      pedacos.forEach((t, i) => {
        frase.append(t);
        if (i < pedacos.length - 1) {
          const k = lacunas.length;
          const s = botao('lacuna', '______');
          s.dataset.vazia = 'true';
          s.addEventListener('click', () => { if (!ui.respondida) { ativa = k; desenhar(); } });
          lacunas.push(s);
          frase.append(s);
        }
      });
      const aviso = el('p', 'so-leitor');
      aviso.setAttribute('role', 'status');
      const grupos = tela.opcoes.map((op, i) => {
        const { g, bs } = grupoDeOpcoes(op, `Peças da lacuna ${i + 1}`, j => {
          resp[i] = j;
          const vazia = resp.findIndex(v => v == null);
          const focoNoGrupo = g.contains(document.activeElement);
          if (vazia >= 0) ativa = vazia;
          desenhar();
          aviso.textContent = `Lacuna ${i + 1}: ${op[j]}. ${vazia >= 0 ? `Agora a lacuna ${vazia + 1}.` : 'Frase completa.'}`;
          // o grupo de onde veio o toque some ao trocar de lacuna: o foco segue para as peças da lacuna seguinte
          if (focoNoGrupo && ativa !== i) grupos[ativa].bs[0].focus();
        }, 'opcoes-curtas');
        return { g, bs };
      });
      $('conteudo').append(frase, aviso, ...grupos.map(x => x.g));
      function desenhar() {
        lacunas.forEach((s, i) => {
          const op = tela.opcoes[i];
          s.textContent = resp[i] == null ? '______' : op[resp[i]];
          s.dataset.vazia = String(resp[i] == null);
          s.setAttribute('aria-pressed', String(i === ativa && !ui.respondida));
          s.setAttribute('aria-label', `Lacuna ${i + 1}: ${resp[i] == null ? 'vazia' : op[resp[i]]}`);
          s.disabled = ui.respondida;
        });
        grupos.forEach(({ g, bs }, i) => {
          g.hidden = ui.respondida || i !== ativa;
          bs.forEach((b, j) => b.setAttribute('aria-pressed', String(resp[i] === j)));
        });
        botaoP.disabled = ui.respondida ? false : resp.some(v => v == null);
        // as peças da lacuna ativa ficam à vista, acima do rodapé fixo, mesmo em tela baixa
        if (!ui.respondida && grupos[ativa].g.scrollIntoView) grupos[ativa].g.scrollIntoView({ block: 'nearest' });
      }
      const botaoP = principal('Verificar', () => {
        const certo = N.conferirResposta(tela, resp.slice());
        grupos.forEach(x => travar(x.bs));
        frase.classList.add(certo ? 'certo' : 'errado');
        ui.respondida = true;
        conferir(certo, () => { tela.certa.forEach((c, i) => { resp[i] = c; }); frase.classList.replace('errado', 'mostrada'); });
        desenhar();
      }, true);
      desenhar();
    },

    'animacao'(tela) {
      mapaDaTela(tela);
      $('conteudo').append(instrucao(tela, `Toque no botão de baixo e olhe ${ui.palco ? 'a cena' : 'o mapa'}.`));
      const rotulo = typeof tela.botao === 'string' && tela.botao.trim() ? tela.botao : ui.palco ? 'Ver na cena' : 'Ver no mapa';
      const b = principal(rotulo, () => {
        b.disabled = true;
        ui.respondida = true;
        trocarPose('neutro');
        window.LabSom.tocar('revela');
        const minha = geracao;
        const fim = mostrarDepois(tela);
        fotoNaResposta();   // "antes" sai já
        graficoNaResposta(true);
        controlesNaResposta(true, fim);   // "Rever" e a troca aparecem quando o movimento do mapa termina
        fim.then(() => {
          if (minha !== geracao) return;
          retorno('info', 'Descoberta', tela.descoberta);
          principal('Continuar', seguir).focus({ preventScroll: true });
          aposResposta();
        });
      });
    },

    // comparar: o seletor dos dois estados fica no alto do mapa (visível com a faixa de retorno aberta)
    'comparar'(tela) {
      mapa.reservar(64, 40);
      mapaDaTela(tela);
      const estados = tela.mapa.estados;
      const vistos = new Set();
      const seg = el('div', 'segmentado');
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', 'Comparar');
      const texto = el('p', 'estado-texto');
      texto.setAttribute('aria-live', 'polite');
      const bs = estados.map((e, i) => {
        const b = botao('segmento', e.rotulo);
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => mostrar(i));
        seg.append(b);
        return b;
      });
      $('mapa-controles').append(seg);
      mapa.reservar(64, 40);
      const aviso = el('p', 'instrucao', 'Veja os dois mapas (botões no alto do mapa) para seguir.');
      $('conteudo').append(texto, aviso);
      const botaoP = principal('Continuar', seguir, true);
      function mostrar(i) {
        bs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
        const e = estados[i];
        texto.textContent = typeof e.texto === 'string' ? e.texto : '';
        const camada = combinar(ui.base, camadaDe(e, true));
        const caixa = (Array.isArray(e.caixa) || (Array.isArray(e.foco) && e.foco.length)) ? caixaDaCamada(e, ui.lugar) : ui.caixa;
        descreverCamada(camada);
        mostrarNoMapa(caixa, camada);
        vistos.add(i);
        if (vistos.size === estados.length && botaoP.disabled) {
          botaoP.disabled = false;
          aviso.hidden = true;
          ui.respondida = true;
          retorno('info', 'Descoberta', tela.descoberta);
          aposResposta();
        }
      }
      // o primeiro estado já aparece (depois do desenho da base, que mapaDaTela começou)
      mostrar(0);
    },

    'fala'(tela) {
      mapaDaTela(tela);
      principal('Continuar', seguir);
    },
  };

  function telaDesconhecida(tela, motivo) {
    alturaDoMapa('alto');
    if (tela && ehObjeto(tela.mapa) && !(tela.tipo === 'tocar-no-mapa')) mapaDaTela(tela);
    else {
      ui.base = camadaDe({});
      const lugar = tela && ehObjeto(tela.mapa) ? N.resolverLugar(tela.mapa.lugar, dados) : null;
      ui.caixa = lugar && lugar.tipo === 'ponto' ? [lugar.lng - 18, lugar.lat - 12, lugar.lng + 18, lugar.lat + 12] : lugar ? mapa.caixaDe([lugar]) : MUNDO;
      descreverMapa('Mapa.');
      mostrarNoMapa(ui.caixa, ui.base);
    }
    $('conteudo').append(caixaCinza(motivo));
    principal('Continuar', seguir);
  }

  /* ============================================================ fotos
   * A foto da tela ("imagem", formato em LEIAME.md) é desenhada num canvas por cima do mapa, cortada para encher o
   * palco sem deformar (o ponto "foco" da imagem fica no centro, até onde a borda deixa). Canvas, e não <img> nem fundo
   * de CSS, porque o Samsung Internet com tema escuro repinta cores por conta própria; canvas ele não repinta. Por cima
   * da foto, em HTML: a legenda e o botão do crédito, numa faixa creme com letra escura. O selo "simulação" e "Fonte" continuam
   * por cima de tudo, no canto de baixo; a linha do crédito reserva a largura deles.
   *   "antes": o palco fica escuro desde o começo da tela, a foto aparece quando a imagem chega e sai na resposta.
   *            Depois, o botão "Ver a foto" do palco a traz de volta.
   *   "depois": a foto não entra sozinha: depois da resposta (na animação, depois que o movimento do mapa termina), e
   *             só com a resposta certa à vista, o palco ganha o botão "Ver a foto" (ver "botões do palco").
   * Enquanto a foto cobre o mapa, o mapa sai da leitura do leitor de tela (a descrição pode entregar a resposta). */
  const FOTO_ESMAECER = 300;   // entrada e saída (o CSS usa o mesmo tempo)
  const reduzirMovimento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const imagens = new Map();   // id -> { ficha, img, estado: 'carregando' | 'ok' | 'falhou', avisar: [] }
  let camadaFoto = null;       // { el, canvas, legenda, credito, aviso }
  let foto = null;             // a foto da tela em andamento: { id, quando, foco, zoom, im, estado: 'espera' | 'cobrindo' | 'fora', timers }

  function carregarFoto(id) {
    if (imagens.has(id)) return imagens.get(id);
    const ficha = creditos[id];
    const im = { ficha, img: null, estado: ficha ? 'carregando' : 'falhou', avisar: [] };
    imagens.set(id, im);
    if (!ficha) return im;
    const img = new Image();
    img.decoding = 'async';
    const pronto = ok => {
      im.estado = ok && img.naturalWidth > 0 ? 'ok' : 'falhou';
      if (im.estado === 'ok') im.img = img;
      const avisar = im.avisar; im.avisar = [];
      for (const f of avisar) f();
    };
    img.onload = () => pronto(true);
    img.onerror = () => pronto(false);
    img.src = `img/${ficha.arquivo}`;
    return im;
  }
  const quandoCarregar = (im, f) => { if (im.estado === 'carregando') im.avisar.push(f); else f(); };

  // a foto que a tela vai mostrar, ou null (sem "imagem", combinação que não vale, ficha que falta ou imagem que falhou)
  function fotoDaTela(tela) {
    const info = N.imagemDaTela(tela);
    if (!info || !camadaFoto || !creditos[info.id]) return null;
    const im = carregarFoto(info.id);
    return im.estado === 'falhou' ? null : { ...info, im };
  }

  function prepararFoto() {
    const palco = document.querySelector('.palco-mapa');
    if (!palco) return;
    const d = el('div', 'mapa-foto');
    d.hidden = true;
    const canvas = el('canvas', 'foto-canvas');
    if (!canvas.getContext || !canvas.getContext('2d')) return;   // sem canvas: as telas tocam só com o mapa
    canvas.setAttribute('role', 'img');
    const texto = el('div', 'foto-texto');
    const legenda = el('p', 'foto-legenda');
    legenda.setAttribute('aria-hidden', 'true');   // a legenda já é o nome do canvas: não ler duas vezes
    const linha = el('div', 'foto-linha');
    const credito = botao('foto-credito');
    credito.setAttribute('aria-haspopup', 'dialog');
    credito.addEventListener('click', () => { if (foto && foto.estado !== 'fora') abrirFolhaFoto(foto.im.ficha, credito); });
    linha.append(credito);
    texto.append(legenda, linha);
    d.append(canvas, texto);
    // aviso para o leitor de tela quando a foto entra depois da resposta (sem tirar o foco de onde está)
    const aviso = el('p', 'so-leitor');
    aviso.setAttribute('role', 'status');
    palco.insertBefore(d, $('mapa-controles'));
    palco.append(aviso);
    camadaFoto = { el: d, canvas, legenda, credito, aviso };
    if ('ResizeObserver' in window) new ResizeObserver(() => desenharFoto()).observe(d);
    else window.addEventListener('resize', () => desenharFoto());
  }

  // desenha a foto no canvas, cortada como "cover" em volta do foco (e aproximada pelo "zoom"), com a densidade de pixels da tela até 2
  function desenharFoto() {
    const c = camadaFoto;
    if (!c || !foto || c.el.hidden || foto.im.estado !== 'ok') return;
    // a linha do crédito deixa livre, à direita, o lugar do selo "simulação" e de "Fonte"
    const fichas = $('mapa-fichas');
    const reserva = fichas && fichas.childElementCount ? Math.ceil(fichas.getBoundingClientRect().width) + 14 : 0;
    c.el.style.setProperty('--fichas-largura', `${reserva}px`);
    const r = c.el.getBoundingClientRect();
    const w = Math.round(r.width), h = Math.round(r.height);
    const ctx = c.canvas.getContext('2d');
    if (!w || !h || !ctx) return;
    const e = Math.min(2, window.devicePixelRatio || 1);
    const cw = Math.round(w * e), ch = Math.round(h * e);
    if (c.canvas.width !== cw) c.canvas.width = cw;
    if (c.canvas.height !== ch) c.canvas.height = ch;
    const img = foto.im.img, iw = img.naturalWidth, ih = img.naturalHeight;
    const k = Math.max(w / iw, h / ih) * (foto.zoom || 1);   // escala que enche o palco, vezes o zoom da tela
    const sw = Math.min(iw, w / k), sh = Math.min(ih, h / k); // o pedaço da imagem que aparece
    const [fx, fy] = foto.foco;
    const sx = Math.max(0, Math.min(iw - sw, fx * iw - sw / 2));
    const sy = Math.max(0, Math.min(ih - sh, fy * ih - sh / 2));
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
  }

  // troca de tela: a foto sai na hora, sem esmaecer
  function tirarFoto() {
    if (foto) foto.timers.forEach(clearTimeout);
    foto = null;
    if (!camadaFoto) return;
    camadaFoto.el.hidden = true;
    camadaFoto.el.className = 'mapa-foto';
    camadaFoto.aviso.textContent = '';
    lerFundo(true);
  }

  // começo da tela: guarda a foto; "antes" cobre o palco já
  function comecarFoto(info) {
    foto = { ...info, estado: 'espera', timers: [] };
    if (info.quando === 'antes') cobrir(foto, false);
  }

  // põe a camada por cima do mapa. "antes" (esmaecer = false): aparece escura na hora e a foto clareia quando a imagem
  // chega. "depois" (esmaecer = true, imagem já carregada): a camada inteira esmaece de 0 a 1.
  function cobrir(fo, esmaecer) {
    const c = camadaFoto, ficha = fo.im.ficha;
    fo.estado = 'cobrindo';
    c.canvas.setAttribute('aria-label', typeof ficha.legenda === 'string' && ficha.legenda.trim() ? ficha.legenda : 'Foto');
    c.legenda.textContent = typeof ficha.legenda === 'string' ? ficha.legenda : '';
    c.credito.textContent = `Foto: ${ficha.credito_curto || ficha.credito || 'sem crédito'}`;
    // some de verdade por um instante (a foto da tela anterior pode estar à vista): a transição parte do zero
    c.el.hidden = true;
    void c.el.offsetWidth;
    c.el.className = esmaecer ? 'mapa-foto apagada' : 'mapa-foto';
    c.el.hidden = false;
    lerFundo(false);
    quandoCarregar(fo.im, () => {
      if (foto !== fo || fo.estado !== 'cobrindo') return;
      if (fo.im.estado !== 'ok') { descobrir(fo); return; }   // a imagem não veio: a tela segue só com o mapa
      desenharFoto();   // mede o palco: o canvas, ainda transparente, entra no estado de partida da transição
      c.el.classList.add('pronta');
      if (esmaecer) { void c.el.offsetWidth; c.el.classList.remove('apagada'); }
    });
  }

  // a foto sai esmaecendo e o mapa volta a ser lido
  function descobrir(fo) {
    if (foto !== fo || fo.estado === 'fora') return;
    fo.estado = 'fora';
    const c = camadaFoto;
    if (c.el.contains(document.activeElement)) {
      const p = $('rodape').querySelector('.primario');
      if (p) p.focus({ preventScroll: true });
    }
    lerFundo(true);
    c.el.classList.add('apagada');
    fo.timers.push(setTimeout(() => {
      if (foto !== fo || fo.estado !== 'fora') return;   // a pessoa trouxe a foto de volta no meio da saída
      c.el.hidden = true;
      c.el.className = 'mapa-foto';
    }, reduzirMovimento() ? 0 : FOTO_ESMAECER));
  }

  // a pessoa respondeu (ou tocou o botão da animação): "antes" sai já. "depois" fica esperando a pessoa pedir (o botão
  // "Ver a foto" aparece com os outros do palco, em controlesNaResposta)
  function fotoNaResposta() {
    const fo = foto;
    if (fo && fo.quando === 'antes' && fo.estado === 'cobrindo') descobrir(fo);
  }
  // a pessoa pediu a foto (botão do palco): entra esmaecendo e é anunciada em "status"
  function trazerFoto() {
    const fo = foto;
    if (!fo || fo.estado === 'cobrindo' || fo.im.estado !== 'ok') return;
    cobrir(fo, true);
    camadaFoto.aviso.textContent = `Foto: ${fo.im.ficha.legenda || ''}`;
  }

  function abrirFolhaFoto(ficha, origem) {
    const corpo = $('folha-corpo');
    const link = (texto, url) => {
      if (typeof url !== 'string' || !/^https:\/\//.test(url)) return null;
      const a = el('a', 'link', texto);
      a.href = url; a.target = '_blank'; a.rel = 'noopener';
      a.append(soLeitor(' (abre em nova aba)'));
      return a;
    };
    const art = el('article', 'fato foto-ficha');
    if (ficha.legenda) art.append(el('p', 'fato-frase', ficha.legenda));
    art.append(el('p', 'fato-fonte', `Crédito: ${ficha.credito || 'sem crédito'}`));
    if (ficha.licenca) {
      const p = el('p', 'fato-fonte', 'Licença: ');
      p.append(link(ficha.licenca, ficha.licenca_url) || ficha.licenca);
      art.append(p);
    }
    const pagina = link('Página de origem', ficha.pagina);
    if (pagina) art.append(pagina);
    if (ficha.alteracao) art.append(el('p', 'fato-lido', `Alteração: ${ficha.alteracao}`));
    corpo.replaceChildren(art);
    $('folha-titulo').textContent = 'Foto';
    voltarFoco = origem;
    $('folha').hidden = false;
    $('folha-fechar').focus({ preventScroll: true });
  }

  /* ============================================================ palco de arte (cena)
   * A tela de cena com "palco" (formato em LEIAME.md; desenho e movimento em palco.js) troca o mapa pelo palco, no
   * mesmo espaço. O palco passa de uma tela para a outra: quem já entrou em cena não entra de novo. No aviso da revisão
   * e no fim da parte, o palco da última tela continua à vista. */
  let camadaPalco = null;      // LabPalco.criar(...), só quando a unidade usa o palco

  function prepararPalco() {
    if (!dados.palco) return;
    const { erros } = N.problemasDoCatalogo(dados.palco);
    if (erros.length) { console.warn(`Palco: arte/palco.json com erro, a cena toca com o mapa. ${erros[0]}`); return; }
    camadaPalco = window.LabPalco.criar(document.querySelector('.palco-mapa'), { catalogo: dados.palco, antesDe: $('mapa-controles'), reduzir: reduzirMovimento });
  }
  const palcoDaTela = tela => (camadaPalco && parte && parte.tipo === 'cena' ? N.palcoDaTela(tela, dados.palco) : null);
  // quem o leitor de tela lê no alto da tela: o palco, a vinheta ou o mapa, e nenhum deles com a foto ou o gráfico por cima
  function lerFundo(aVista) {
    const noPalco = !!camadaPalco && camadaPalco.visivel() && !camadaPalco.coberta();
    const naVinheta = !!camadaVinheta && camadaVinheta.visivel();
    const ler = (e, sim) => { if (sim) e.removeAttribute('aria-hidden'); else e.setAttribute('aria-hidden', 'true'); };
    ler($('mapa'), aVista && !noPalco && !naVinheta);
    if (camadaPalco) ler(camadaPalco.el, aVista);
    if (camadaVinheta) ler(camadaVinheta.el, aVista);   // fora da vista, a vinheta também para de se mexer (unidade.css)
    // com a foto ou o gráfico por cima, o personagem da cena sai e a cobertura usa a largura toda (unidade.css)
    document.querySelector('.palco-mapa').classList.toggle('coberto', !aVista);
    document.querySelector('.palco-mapa').setAttribute('aria-label', noPalco ? 'Cena' : naVinheta ? 'Desenho' : 'Mapa');
  }
  // "semArte": o que fazer se nem o cenário nem o de reserva abrirem (sem ela, a tela segue com o mapa)
  // "pose": o momento da cena de arte (neutro, certo...). Não se chama "momento" para não esconder a função momento()
  function mostrarPalco(tela, pose, semArte) {
    const minha = geracao, da = ui;
    camadaPalco.mostrar(da.palco, {
      quem: tela.quem, momento: pose,
      aoFalhar: () => {
        if (minha !== geracao) return;
        da.palco = null;
        lerFundo(!coberturaAVista());
        if (semArte) { semArte(); return; }
        momento('mapa');   // sem a arte da cena, a tela segue com o mapa
        mapaDaTela(tela);
        if (controles) rotularTroca(controles);
      },
    });
    lerFundo(true);
  }
  const coberturaAVista = () => (!!foto && foto.estado === 'cobrindo') || (!!grafico && grafico.estado === 'cobrindo');
  function tirarPalco() {
    if (!camadaPalco || !camadaPalco.visivel()) return;
    camadaPalco.esconder();
    lerFundo(true);
  }
  // o palco da última tela continua (true), ou não havia palco (false)
  function seguirNoPalco(quem, pose) {
    if (!camadaPalco || !camadaPalco.visivel()) return false;
    camadaPalco.manter({ quem, momento: pose });
    return true;
  }

  /* ============================================================ vinhetas
   * A tela com "vinheta" (formato em LEIAME.md; desenho e movimento em vinhetas.js) troca o mapa por um desenho animado,
   * no mesmo espaço, a tela toda. Cada tela monta a sua: ao trocar de tela, a anterior sai inteira (nós e esperas). */
  let camadaVinheta = null;    // LabVinhetas.criar(...)

  function prepararVinheta() {
    if (!window.LabVinhetas) return;
    camadaVinheta = window.LabVinhetas.criar(document.querySelector('.palco-mapa'), {
      antesDe: $('mapa-controles'), reduzir: reduzirMovimento,
      // os rótulos do desenho não cobrem o que é HTML por cima dele: selo, "Fonte" e os botões do alto
      evitar: () => document.querySelectorAll('#mapa-fichas > *, #mapa-controles > *'),
    });
  }
  const vinhetaDaTela = tela => (camadaVinheta ? N.vinhetaDaTela(tela, dados.vinhetas) : null);
  function mostrarVinheta() {
    if (!camadaVinheta.mostrar(ui.vinheta)) { ui.vinheta = null; return; }
    lerFundo(!coberturaAVista());
  }
  function tirarVinheta() {
    if (!camadaVinheta || !camadaVinheta.visivel()) return;
    camadaVinheta.esconder();
    lerFundo(!coberturaAVista());
  }

  /* ============================================================ gráficos
   * O gráfico da tela ("grafico", formato em LEIAME.md; desenho em grafico.js) cobre o palco do mapa.
   *   "antes": aparece com a tela e fica até ela acabar; o mapa por baixo é o mundo vazio e sai da leitura. Na tela
   *            "tocar-no-mapa", os pontos tocáveis são os anos de "candidatos", e os destaques só aparecem com a
   *            resposta certa à vista (podem entregar o ponto).
   *   "depois": o mapa toca como sempre; o gráfico não entra sozinho: depois da resposta (na animação e no palpite,
   *             depois que o movimento do mapa termina), só com a resposta certa à vista, o palco ganha o botão "Ver o
   *             gráfico" (ver "botões do palco"). Ao entrar, é anunciado em "status".
   * Para o leitor de tela, os números do gráfico estão numa tabela fora da vista (grafico.js). */
  let camadaGrafico = null;    // LabGrafico.criar(...)
  let grafico = null;          // o gráfico da tela em andamento: { info, estado: 'espera' | 'cobrindo' | 'fora', timers }
  let avisoGrafico = null;

  function prepararGrafico() {
    const palco = document.querySelector('.palco-mapa');
    if (!palco || !window.LabGrafico) return;   // sem o script: as telas com gráfico tocam sem ele
    camadaGrafico = window.LabGrafico.criar(palco, { antesDe: $('mapa-controles'), aoTocarFonte: (g, b) => abrirFolhaGrafico(g, b) });
    if (!camadaGrafico) return;
    avisoGrafico = el('p', 'so-leitor');
    avisoGrafico.setAttribute('role', 'status');
    palco.append(avisoGrafico);
  }
  // o gráfico que a tela vai mostrar, ou null (sem "grafico", com erro, ou sem como desenhar)
  function graficoDaTela(tela) { return camadaGrafico ? N.graficoDaTela(tela) : null; }

  // troca de tela: o gráfico sai na hora
  function tirarGrafico() {
    if (grafico) grafico.timers.forEach(clearTimeout);
    grafico = null;
    if (!camadaGrafico) return;
    camadaGrafico.esconder();
    avisoGrafico.textContent = '';
    lerFundo(true);
  }
  // a linha da fonte do gráfico deixa livre, à direita, o lugar do selo "simulação" e de "Fonte"
  function reservaDasFichas() {
    const f = $('mapa-fichas');
    return f && f.childElementCount ? Math.ceil(f.getBoundingClientRect().width) + 14 : 10;
  }
  function comecarGrafico(info) {
    grafico = { info, estado: 'espera', timers: [] };
    if (info.quando === 'antes') cobrirComGrafico(grafico, { animar: true, esmaecer: false, revelar: !N.graficoTocavel(ui.tela) });
  }
  function cobrirComGrafico(gr, opcoes) {
    gr.estado = 'cobrindo';
    camadaGrafico.reservar(reservaDasFichas());
    // o foco não fica preso num ponto do mapa que some debaixo do gráfico
    if ($('mapa').contains(document.activeElement)) {
      const p = $('rodape').querySelector('.primario');
      if (p) p.focus({ preventScroll: true });
    }
    camadaGrafico.mostrar(gr.info, opcoes);
    lerFundo(false);
  }
  // a pessoa respondeu: "antes" mostra os destaques que esperavam a resposta certa; "depois" fica esperando a pessoa
  // pedir (o botão "Ver o gráfico" aparece com os outros do palco, em controlesNaResposta)
  function graficoNaResposta(certaAVista) {
    const gr = grafico;
    if (gr && camadaGrafico && gr.info.quando === 'antes' && certaAVista) camadaGrafico.revelar();
  }
  // a pessoa pediu o gráfico "depois" (botão do palco): entra esmaecendo, a linha se desenha (a barra cresce) de novo
  function trazerGrafico() {
    const gr = grafico;
    if (!gr || !camadaGrafico || gr.estado === 'cobrindo') return;
    cobrirComGrafico(gr, { animar: true, esmaecer: true });
    avisoGrafico.textContent = `Gráfico: ${gr.info.titulo}. Os números estão na tabela do gráfico.`;
  }
  // "Ver o mapa": o gráfico "depois" sai esmaecendo e o mapa volta a ser lido
  function recolherGrafico() {
    const gr = grafico;
    if (!gr || !camadaGrafico || gr.estado !== 'cobrindo') return;
    gr.estado = 'fora';
    camadaGrafico.esconder({ esmaecer: true });
    avisoGrafico.textContent = '';
    lerFundo(true);
  }

  // tocar-no-mapa com gráfico de linha: os pontos tocáveis são os anos de "candidatos"; a resposta é um ano
  function tocarNoGrafico(tela) {
    const g = ui.grafico;
    mapaDaTela(tela);
    const escolhido = el('p', 'escolhido');
    $('conteudo').append(instrucao(tela, 'Toque num dos pontos do gráfico.'), escolhido);
    camadaGrafico.pontos(g.candidatos, ano => {
      if (ui.respondida) return;
      ui.resposta = ano;
      escolhido.textContent = `Escolhido: ${ano}.`;
      botaoP.disabled = false;
    });
    const botaoP = principal('Verificar', () => {
      const certo = N.conferirResposta(tela, ui.resposta);
      camadaGrafico.travar();
      camadaGrafico.marcar(ui.resposta, certo ? g.alvo : null);
      conferir(certo, () => camadaGrafico.marcar(null, g.alvo));
    }, true);
  }

  // a fonte do gráfico, na folha: o que ele mostra, a nota, a parte por diferença e a fonte com o ano e o link
  function artigoDoGrafico(g) {
    const fmt = v => (window.LabGrafico ? window.LabGrafico.formatar(v, g.casas) : String(v));
    const art = el('article', 'fato');
    art.append(el('p', 'fato-frase', `Gráfico: ${g.titulo} (${g.unidade}).`));
    if (g.nota) art.append(el('p', 'fato-lido', g.nota));
    const dif = g.tipo === 'partes' ? g.partes.find(p => p.diferenca) : null;
    if (dif) art.append(el('p', 'fato-lido', `"${dif.nome}" (${fmt(dif.valor)}) não está na fonte: é o total, ${window.LabGrafico ? window.LabGrafico.formatar(g.total, g.casasTotal) : g.total}, menos a soma das outras partes.`));
    const ano = typeof g.fonte.ano === 'number' ? String(g.fonte.ano) : g.fonte.ano;
    art.append(el('p', 'fato-fonte', `Fonte: ${g.fonte.nome}${g.fonte.detalhe ? `, ${g.fonte.detalhe}` : ''} · ano do dado: ${ano}`));
    const a = el('a', 'link', 'Abrir a fonte');
    a.href = g.fonte.url; a.target = '_blank'; a.rel = 'noopener';
    a.append(soLeitor(' (abre em nova aba)'));
    art.append(a);
    if (g.fonte.lido_em) art.append(el('p', 'fato-lido', `Lida em ${dataBr(g.fonte.lido_em)}`));
    return art;
  }
  function abrirFolhaGrafico(g, origem) {
    $('folha-corpo').replaceChildren(artigoDoGrafico(g));
    $('folha-titulo').textContent = 'Fonte do gráfico';
    voltarFoco = origem;
    $('folha').hidden = false;
    $('folha-fechar').focus({ preventScroll: true });
  }

  /* ============================================================ botões do palco
   * Depois da resposta, no alto do mapa, à direita (por cima da foto e do gráfico):
   *   "Rever a rota" (ou "Rever no mapa", sem rota): o mapa volta ao começo da tela e o movimento toca de novo (a rota
   *     que se desenha, o número que sobe, a câmera que voa), quantas vezes a pessoa quiser. Vale em "palpite" e
   *     "animacao" com "mapa.depois", e na tela com foto "antes" cujo mapa se mexeu escondido debaixo dela (rota que se
   *     desenha ou número). Só redesenha o mapa: não conta erro, não muda placar, progresso nem o botão de baixo. Com a
   *     foto ou o gráfico por cima, eles saem primeiro.
   *   Troca, "Ver a foto" / "Ver o gráfico" e "Ver o mapa": a foto e o gráfico "depois" só cobrem o mapa quando a
   *     pessoa pede, e saem do mesmo jeito; a foto "antes", que sai na resposta, pode voltar. Só com a resposta certa à
   *     vista (foto e gráfico "depois") ou sempre (foto "antes"), e só com a imagem carregada.
   * Os botões entram com a tela, invisíveis, para os nomes do mapa já ficarem fora do lugar deles, e aparecem quando
   * o movimento do mapa depois da resposta termina (sem movimento, logo na resposta), anunciados em "status". */
  const REVER_PAUSA = 500;     // o mapa fica no começo da tela por este tempo antes de o movimento tocar de novo
  let controles = null;        // { cobre: 'foto' | 'grafico' | null, mov: { depois, rota } | null, rever, trocar, rotuloRever, revendo }
  let avisoControles = null;
  const esperar = ms => new Promise(r => setTimeout(r, ms));

  function prepararControles() {
    const palco = document.querySelector('.palco-mapa');
    if (!palco) return;
    avisoControles = el('p', 'so-leitor');
    avisoControles.setAttribute('role', 'status');
    palco.append(avisoControles);
  }
  // o que o mapa faz depois da resposta e dá para rever, ou null
  function movimentoDaTela(tela, fotoInfo, graficoInfo) {
    if (!mapaOk || ui.palco || ui.vinheta || (graficoInfo && graficoInfo.quando === 'antes')) return null;
    const m = ehObjeto(tela.mapa) ? tela.mapa : null;
    if (!m || !N.temCamposDeMaquina(m)) return null;
    const anima = c => rotasDe(c).some(r => r.animar);
    if ((tela.tipo === 'palpite' || tela.tipo === 'animacao') && N.temCamposDeMaquina(m.depois)) return { depois: true, rota: anima(m.depois) || anima(m) };
    // a foto "antes" escondeu a rota que se desenhou (ou o número que subiu) no começo da tela
    const escondido = !!fotoInfo && fotoInfo.quando === 'antes' && tela.tipo !== 'fala' && (anima(m) || ehObjeto(m.numero));
    return escondido ? { depois: false, rota: anima(m) } : null;
  }
  function montarControles(tela, fotoInfo, graficoInfo) {
    const cobre = tela.tipo === 'fala' ? null : fotoInfo ? 'foto' : graficoInfo && graficoInfo.quando === 'depois' ? 'grafico' : null;
    const mov = movimentoDaTela(tela, fotoInfo, graficoInfo);
    if (!cobre && !mov) return;
    const caixa = $('mapa-controles');
    caixa.classList.add('controles-palco');
    const c = { cobre, mov, rever: null, trocar: null, rotuloRever: '', revendo: false };
    if (mov) {
      c.rotuloRever = mov.rota ? 'Rever a rota' : 'Rever no mapa';
      c.rever = botao('palco-botao esperando');
      const icone = el('span', 'palco-botao-icone', '↻');
      icone.setAttribute('aria-hidden', 'true');
      c.rever.append(icone, c.rotuloRever);
      c.rever.addEventListener('click', () => reverMovimento(c));
      caixa.append(c.rever);
    }
    if (cobre) {
      c.trocar = botao('palco-botao esperando');
      c.trocar.addEventListener('click', () => trocarCobertura(c));
      caixa.append(c.trocar);
    }
    controles = c;
    rotularTroca(c);
    // com os botões no alto, o gráfico "depois" começa embaixo deles: os botões ficam numa linha só deles e o título
    // usa a largura toda do cartão (ao lado dos botões, sobrava para o título uma coluna de uma sílaba por linha)
    document.querySelector('.palco-mapa').classList.add('com-controles');
  }
  function tirarControles() {
    controles = null;
    $('mapa-controles').classList.remove('controles-palco');
    const palco = document.querySelector('.palco-mapa');
    if (palco) palco.classList.remove('com-controles');
    if (avisoControles) avisoControles.textContent = '';
  }
  // a foto ou o gráfico está por cima do mapa agora?
  function coberto(c) {
    return c.cobre === 'foto' ? !!foto && foto.estado === 'cobrindo' : !!grafico && grafico.estado === 'cobrindo';
  }
  function rotularTroca(c) {
    if (!c.trocar) return;
    const naFrente = coberto(c);
    c.trocar.textContent = naFrente ? (ui && ui.palco ? 'Ver a cena' : ui && ui.vinheta ? 'Ver o desenho' : 'Ver o mapa') : c.cobre === 'foto' ? 'Ver a foto' : 'Ver o gráfico';
    c.trocar.classList.toggle('chama', !naFrente);
  }
  function aparecer(b) {
    b.classList.remove('esperando');
    if (b.classList.contains('chama')) b.classList.add('chegou');
  }
  // a pessoa respondeu: os botões aparecem quando "fimDoMapa" (o movimento do mapa, quando há um) termina
  function controlesNaResposta(certaAVista, fimDoMapa) {
    const c = controles;
    if (!c) return;
    Promise.resolve(fimDoMapa).catch(() => {}).then(() => {
      if (controles !== c) return;
      const anunciar = nomes => { if (nomes.length && avisoControles) avisoControles.textContent = `No alto ${ui && ui.palco ? 'da cena' : ui && ui.vinheta ? 'do desenho' : 'do mapa'}: ${nomes.join(' e ')}.`; };
      const nomes = [];
      if (c.rever) { aparecer(c.rever); nomes.push(c.rotuloRever); }
      const podeTrocar = c.cobre === 'foto' ? !!foto && (foto.quando === 'antes' || certaAVista) : c.cobre === 'grafico' && !!grafico && certaAVista;
      if (!podeTrocar) { anunciar(nomes); return; }
      if (c.cobre === 'grafico') { rotularTroca(c); aparecer(c.trocar); nomes.push(c.trocar.textContent); anunciar(nomes); return; }
      // a foto só ganha o botão se a imagem chegou (as fotos da parte carregam quando ela abre: quase sempre já chegou)
      const fo = foto;
      quandoCarregar(fo.im, () => {
        if (controles !== c) return;
        if (foto === fo && fo.im.estado === 'ok') { rotularTroca(c); aparecer(c.trocar); nomes.push(c.trocar.textContent); }
        anunciar(nomes);
      });
    });
  }
  function trocarCobertura(c) {
    if (controles !== c) return;
    if (coberto(c)) tirarCobertura(c);
    else if (c.cobre === 'foto') trazerFoto();
    else trazerGrafico();
    rotularTroca(c);
    encaixarCobertura();
    c.trocar.classList.remove('chegou');
  }
  function tirarCobertura(c) {
    if (c.cobre === 'foto') { if (foto) descobrir(foto); if (camadaFoto) camadaFoto.aviso.textContent = ''; }
    else recolherGrafico();
    rotularTroca(c);
  }
  // o mapa volta ao começo da tela e o movimento toca de novo; o botão fica sem efeito até o movimento acabar
  function reverMovimento(c) {
    if (controles !== c || c.revendo || !ui) return;
    const minha = geracao, tela = ui.tela;
    c.revendo = true;
    c.rever.setAttribute('aria-disabled', 'true');
    if (c.trocar && coberto(c)) tirarCobertura(c);
    descreverCamada(ui.base);
    let fim = mostrarNoMapa(ui.caixa, ui.base);
    if (c.mov.depois) fim = fim.then(() => esperar(REVER_PAUSA)).then(() => (minha === geracao ? mostrarDepois(tela) : null));
    fim.catch(() => {}).then(() => {
      if (minha !== geracao || controles !== c) return;
      c.revendo = false;
      c.rever.removeAttribute('aria-disabled');
    });
  }

  /* ============================================================ folha da fonte */
  let voltarFoco = null;
  function prepararFolha() {
    const fundo = $('folha');
    $('folha-fechar').addEventListener('click', () => fecharFolha(true));
    fundo.addEventListener('click', ev => { if (ev.target === fundo) fecharFolha(true); });
    document.addEventListener('keydown', ev => {
      if (fundo.hidden) return;
      if (ev.key === 'Escape') { ev.preventDefault(); fecharFolha(true); }
      else if (ev.key === 'Tab') {
        const focaveis = [...fundo.querySelectorAll('a[href], button:not([disabled]), summary')];
        if (!focaveis.length) return;
        const primeiro = focaveis[0], ultimo = focaveis[focaveis.length - 1];
        if (ev.shiftKey && document.activeElement === primeiro) { ev.preventDefault(); ultimo.focus(); }
        else if (!ev.shiftKey && document.activeElement === ultimo) { ev.preventDefault(); primeiro.focus(); }
        else if (!fundo.contains(document.activeElement)) { ev.preventDefault(); primeiro.focus(); }
      }
    });
  }
  function abrirFolha(tela, origem) {
    const corpo = $('folha-corpo');
    corpo.replaceChildren();
    const sims = simulacoesDaTela(tela);
    for (const premissa of sims) {
      const s = el('section', 'folha-simulacao');
      const t = el('h3');
      const icone = el('span', 'selo-icone', '≈');
      icone.setAttribute('aria-hidden', 'true');
      t.append(icone, ' Simulação');
      s.append(t, el('p', null, premissa));
      corpo.append(s);
    }
    for (const id of lista(tela.fatos)) {
      const f = dados.fatos[id];
      const art = el('article', 'fato');
      if (!f) { art.append(el('p', null, `Fato "${id}" não encontrado em fatos.json.`)); corpo.append(art); continue; }
      art.append(el('p', 'fato-frase', f.frase));
      const fonte = ehObjeto(f.fonte) ? f.fonte : {};
      const ano = f.ano === 's/d' ? 'sem data' : f.ano;
      art.append(el('p', 'fato-fonte', `Fonte: ${fonte.nome || 'sem nome'}${ano ? ` · ano do dado: ${ano}` : ''}`));
      if (typeof fonte.url === 'string' && /^https:\/\//.test(fonte.url)) {
        const a = el('a', 'link', 'Abrir a fonte');
        a.href = fonte.url; a.target = '_blank'; a.rel = 'noopener';
        a.append(soLeitor(' (abre em nova aba)'));
        art.append(a);
      } else if (fonte.url) art.append(el('p', 'fato-lido', `Endereço: ${fonte.url}`));
      if (fonte.lido_em) art.append(el('p', 'fato-lido', `Lida em ${dataBr(fonte.lido_em)}`));
      if (f.obs) {
        const det = el('details', 'fato-obs');
        det.append(el('summary', null, 'Observação'), el('p', null, f.obs));
        art.append(det);
      }
      corpo.append(art);
    }
    const g = N.graficoDaTela(tela);
    if (g) corpo.append(artigoDoGrafico(g));
    $('folha-titulo').textContent = sims.length && !lista(tela.fatos).length && !g ? 'Premissa' : 'Fonte';
    voltarFoco = origem;
    $('folha').hidden = false;
    $('folha-fechar').focus({ preventScroll: true });
  }
  function fecharFolha(devolverFoco) {
    const fundo = $('folha');
    if (!fundo || fundo.hidden) return;
    fundo.hidden = true;
    if (devolverFoco && voltarFoco && voltarFoco.isConnected) voltarFoco.focus({ preventScroll: true });
    voltarFoco = null;
  }

  iniciar().catch(() => erroDeCarga('Algo deu errado ao abrir a unidade.'));
})();
