/*
 * Atlas · Jogo (atlas/jogo/): abas, globo e escolha de país com confirmação.
 * Lê window.ATLAS (../js/data.js), AtlasBusca (../js/busca.js) e AtlasJogoEstado (estado.js).
 *
 * API para os desafios e as missões: window.AtlasJogo
 *
 *   AtlasJogo.pronto                      Promise que resolve quando o globo carregou (rejeita se o mapa falhar).
 *   AtlasJogo.estado                      instância de AtlasJogoEstado (chave 'atlas.jogo'); ver estado.js.
 *   AtlasJogo.paises                      { lista, porA2(a2), buscar(texto, limite) } com os países de data.js.
 *
 *   AtlasJogo.globo.pedirPais({ aoConfirmar, aoCancelar, umaVez = true })
 *     Liga o modo de escolha: tocar num país (ou escolher na busca) mostra o nome com "Confirmar" e "Cancelar".
 *     aoConfirmar(pais) recebe o objeto de ATLAS.paises. aoCancelar() é chamado quando a pessoa cancela uma
 *     escolha (o modo continua ligado). Com umaVez, o modo desliga sozinho ao confirmar.
 *     Devolve a função que desliga o modo. Só um pedido por vez: um pedido novo substitui o anterior.
 *       const parar = AtlasJogo.globo.pedirPais({ aoConfirmar: p => console.log(p.a2) });
 *
 *   AtlasJogo.globo.mostrarMarcadores(lista, { aoTocar, confirmar = true, nomes = true, cor, teclado = true })
 *     lista no formato de ATLAS.gargalos: [{ nome, lat, lng, desc? }]. Com aoTocar, os pontos ficam tocáveis
 *     (com folga) e ganham uma lista de botões para o teclado (teclado: false quando quem chama já mostra a
 *     sua própria lista, como o desafio de rota). confirmar: pede confirmação antes de chamar
 *     aoTocar(marcador). nomes: false esconde o nome no globo e na confirmação ("Ponto 1", "Ponto 2"...),
 *     para desafio em que o nome é a resposta. cor(marcador) devolve 'certo', 'errado', 'destaque' ou null
 *     (a cor comum); como na pintura, quem usa a cor diz o mesmo em texto. Devolve a função que tira os marcadores.
 *       AtlasJogo.globo.mostrarMarcadores(ATLAS.gargalos, { aoTocar: m => console.log(m.nome) });
 *
 *   AtlasJogo.globo.irPara({ pais: 'QA' } | { lat, lng }, { altitude, duracao })
 *     Leva a câmera. Com redução de movimento, troca sem voar. Devolve false se o alvo não existe.
 *       AtlasJogo.globo.irPara({ pais: 'QA' }); AtlasJogo.globo.irPara({ lat: 26.5, lng: 56.4 }, { altitude: 1.2 });
 *
 *   AtlasJogo.globo.enquadrar(['BR', 'QA'], { duracao })
 *     Leva a câmera para onde os países da lista aparecem juntos na parte livre da tela. Devolve false, sem
 *     mover nada, quando eles ficam longe demais um do outro (Japão e Brasil, por exemplo). A lista também
 *     aceita coordenadas ({ lat, lng }), para enquadrar marcadores.
 *
 *   AtlasJogo.globo.linhas([{ pontos: [{ lat, lng }, ...], estado, estilo }])
 *     Desenha linhas no globo ligando os pontos na ordem (pelo arco mais curto entre um e outro). estado:
 *     'certo', 'errado', 'destaque' ou null (a cor dos marcadores). Sem estilo, a linha corre tracejada (sem
 *     redução de movimento) ou fica contínua e parada (com ela). estilo 'cheia': contínua e parada; 'tracejada':
 *     tracejada e parada. Lista vazia (ou null) tira as linhas. A linha liga pontos: não é o traçado real de uma
 *     rota, e quem a mostra diz isso em texto.
 *
 *   AtlasJogo.globo.lugares([{ nome, lat, lng, lado }])
 *     Marca lugares no globo: um ponto com o nome escrito ao lado, sempre visível (texto da página, com acento).
 *     lado: 'direita' (padrão), 'esquerda', 'cima' ou 'baixo'. Não são tocáveis. Lista vazia (ou null) tira.
 *
 *   AtlasJogo.globo.pintar(regra)
 *     regra(pais) devolve 'certo', 'errado', 'destaque', null (cor neutra) ou uma cor CSS. null tira a pintura.
 *     As cores dos estados vêm das variáveis --cor-* de jogo.css. Certo e errado nunca valem só pela cor:
 *     quem pinta mostra também texto e ícone.
 *       AtlasJogo.globo.pintar(p => p.a2 === 'BR' ? 'certo' : null);
 *
 *   AtlasJogo.globo.limpar()              tira pintura, marcadores, linhas, lugares, escolha em aberto, o pedido de país e a faixa
 *     de resposta, sem chamar nenhuma função de retorno (nem aoCancelar, nem aoSair).
 *
 *   AtlasJogo.telas.ir('hoje' | 'trilhas' | 'passaporte')   troca a aba (pelo endereço).
 *   AtlasJogo.telas.ir('missao', 'petroleo-1')               abre a tela de missão (endereço #missao=petroleo-1).
 *   AtlasJogo.telas.ir('dia')                                abre a tela do país do dia (endereço #dia; pais-do-dia.js).
 *   AtlasJogo.telas.ir('revisao')                            abre a revisão do dia (endereço #revisao), na tela de
 *     missão: atual() devolve 'missao' e rota() { tela: 'missao', missao: null, revisao: true }.
 *   AtlasJogo.telas.ir('hoje', null, { substituir: true })   troca de tela sem deixar a anterior no histórico do
 *     navegador (para sair de um endereço que não abre, sem prender o botão de voltar).
 *   AtlasJogo.telas.ir('trilha', 'petroleo')                 abre o fim da trilha (endereço #trilha=petroleo; fim-de-trilha.js).
 *   AtlasJogo.telas.atual()                                  tela atual: a aba, 'missao', 'dia' ou 'trilha'.
 *   AtlasJogo.telas.rota()                                   { tela, missao, trilha }: missao e trilha são o id do endereço, ou null.
 *   AtlasJogo.telas.aoMudar(fn)                              fn({ tela, missao }) a cada troca de tela (clique,
 *     voltar e avançar do navegador). Devolve como parar de ouvir. A tela de missão é do motor (missao.js).
 *   AtlasJogo.telas.modoResposta(ligado, enunciado, { aoSair, nota, dica })
 *     Resposta no globo: o painel da aba encolhe para uma faixa com o enunciado (e "Sair", se houver aoSair).
 *     nota (texto ou lista) aparece antes do enunciado (um aviso sobre a última tentativa, por exemplo) e
 *     dica (texto ou lista), depois dele (a legenda de uma pista, por exemplo). Chamar de novo troca os textos.
 *       AtlasJogo.telas.modoResposta(true, 'Toque no Catar.', { aoSair: () => AtlasJogo.telas.modoResposta(false) });
 *   AtlasJogo.telas.anunciar(texto)                          diz o texto uma vez para o leitor de tela.
 *
 * Depuração no console: window.__jogo.
 *
 * Toque: o país sob o dedo vale; no mar, vale o contorno mais próximo até FOLGA_DEDO px. País sem contorno no
 * mapa ou pequeno demais (maior pedaço com menos de AREA_PEQUENA graus²) ganha um ponto no globo, tocável até
 * FOLGA_DEDO px do centro. Os países pequenos perto do toque aparecem em "Ou:" para trocar.
 */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const D = window.ATLAS;
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
  const celular = matchMedia('(max-width: 900px)');
  const deitado = matchMedia('(max-width: 900px) and (max-height: 520px)');   // celular deitado: doca em coluna
  const semMovimento = () => reduzir.matches;

  const ABAS = ['hoje', 'trilhas', 'passaporte'];
  const TITULOS = { hoje: 'Hoje', trilhas: 'Trilhas', passaporte: 'Passaporte', missao: 'Missão', dia: 'País do dia', trilha: 'Fim da trilha' };
  const TELAS = ['dia'];        // telas com endereço próprio que não são abas (a missão tem o dela, com o id)
  const ROTA_MISSAO = /^missao=([a-z0-9]+(?:-[a-z0-9]+)*)$/;   // endereço de uma missão: #missao=petroleo-1
  const ROTA_TRILHA = /^trilha=([a-z0-9]+(?:-[a-z0-9]+)*)$/;       // fim de uma trilha: #trilha=petroleo
  const ROTA_REVISAO = 'revisao';                              // revisão do dia (missao.js), na tela de missão
  const TREMOR = 10;            // px que o dedo pode tremer sem virar arrasto
  const FOLGA_DEDO = 24;        // px: folga do toque com o dedo (país no mar, pontos de país pequeno)
  const FOLGA_MOUSE = 14;       // px: folga do clique com mouse ou caneta
  const FOLGA_MARCADOR_DEDO = 28, FOLGA_MARCADOR_MOUSE = 16;
  const RAIO_PONTO_PX = 10;     // ponto de país pequeno a até 10 px do toque vence o país grande embaixo
  const PASSO_PX = 6;           // passo dos anéis de busca do contorno mais próximo
  const AREA_PEQUENA = 4;       // graus² (com o cosseno da latitude) do maior pedaço do contorno
  const MAX_OUTROS = 3;
  const ALT_PONTO = 0.012;      // altura dos pontos de país pequeno
  const ALT_MARCADOR = 0.045;
  const ALT_LINHA = 0.02;       // altura das linhas de rota (acima dos países pintados)
  const ALT_LUGAR = 0.022;      // altura dos lugares marcados (acima das linhas)
  const LADOS = ['direita', 'esquerda', 'cima', 'baixo'];

  const AVISOS = {
    invalidos: 'Parte do progresso guardado neste aparelho estava com defeito e foi deixada de lado. O jogo segue normalmente; só essa parte recomeça do zero.',
    bloqueado: 'Este navegador não deixou guardar o progresso neste aparelho. Dá para jogar normalmente, mas sequência, carimbos e revisão valem só até fechar a página.',
  };

  /* ------------------------------------------------------------ estado no aparelho */
  function armazenamentoLocal() { try { return window.localStorage; } catch { return null; } }
  // janela: outra aba que grava ou apaga a chave faz esta reler o estado (ver estado.js)
  const estado = window.AtlasJogoEstado.criar({ armazenamento: armazenamentoLocal(), janela: window });
  function mostrarAviso(a) { const el = $('#aviso-estado'); const t = a ? AVISOS[a] || '' : ''; if (el.textContent !== t) el.textContent = t; }
  estado.aoMudarAviso(mostrarAviso);
  mostrarAviso(estado.aviso());

  /* ------------------------------------------------------------ países e busca */
  const textoValido = s => typeof s === 'string' && s.trim() !== '';
  const paises = (D && Array.isArray(D.paises) ? D.paises : []).filter(p => p && textoValido(p.a2) && textoValido(p.nome));
  const porA2 = new Map(paises.map(p => [p.a2, p]));
  const porId = new Map(paises.filter(p => p.id != null).map(p => [String(p.id), p]));
  const indice = window.AtlasBusca.indexar(paises.map(p => ({
    tipo: 'pais', id: p.a2, nome: p.nome, aliases: [p.a2, p.a3].filter(textoValido),
  })));
  const buscarPaises = (texto, limite = 8) => window.AtlasBusca.buscar(indice, String(texto ?? ''), limite).map(r => porA2.get(r.id));
  // País de ATLAS.paises a partir do código de duas letras ou de um objeto com a2.
  const paisDe = x => typeof x === 'string' ? porA2.get(x) || null : x && typeof x.a2 === 'string' ? porA2.get(x.a2) || null : null;

  /* ------------------------------------------------------------ geometria (mesma ideia de app.js) */
  const aneisDe = new WeakMap();
  // Anéis com a longitude "desenrolada" (sem o salto na linha de 180°) e a caixa de cada pedaço.
  function aneis(f) {
    let polis = aneisDe.get(f);
    if (polis) return polis;
    const g = f.geometry;
    const brutos = !g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    polis = brutos.map(poli => {
      let w = 180, e = -180, s = 90, n = -90;
      const rings = poli.map(anel => {
        let antes = null, ajuste = 0;
        return anel.map(([lng, lat]) => {
          if (antes !== null) { const d = lng - antes; if (d > 180) ajuste -= 360; else if (d < -180) ajuste += 360; }
          antes = lng;
          const x = lng + ajuste;
          w = Math.min(w, x); e = Math.max(e, x); s = Math.min(s, lat); n = Math.max(n, lat);
          return [x, lat];
        });
      });
      return { rings, w, e, s, n };
    });
    aneisDe.set(f, polis);
    return polis;
  }
  function dentroDoAnel(x, y, anel) {
    let dentro = false;
    for (let i = 0, j = anel.length - 1; i < anel.length; j = i++) {
      const [xi, yi] = anel[i], [xj, yj] = anel[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) dentro = !dentro;
    }
    return dentro;
  }
  // País do jogo cujo contorno contém a coordenada (buracos ficam de fora), ou null.
  function paisNasCoords(lat, lng) {
    for (const i of comContorno) {
      for (const { rings, w, e, s, n } of aneis(i.feature)) {
        if (lat < s || lat > n) continue;
        for (const x of [lng, lng + 360, lng - 360]) {
          if (x < w || x > e) continue;
          if (dentroDoAnel(x, lat, rings[0]) && !rings.slice(1).some(b => dentroDoAnel(x, lat, b))) return i.pais;
        }
      }
    }
    return null;
  }
  function grausEntre(lat1, lng1, lat2, lng2) {
    const r = Math.PI / 180, a = Math.sin((lat2 - lat1) * r / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin((lng2 - lng1) * r / 2) ** 2;
    return 2 * Math.asin(Math.min(1, Math.sqrt(a))) / r;
  }
  const areaDe = b => (b.e - b.w) * (b.n - b.s) * Math.cos((b.s + b.n) / 2 * Math.PI / 180);
  function maiorPedaco(f) {
    let maior = null;
    for (const b of aneis(f)) if (!maior || areaDe(b) > areaDe(maior)) maior = b;
    return maior;
  }

  /* ------------------------------------------------------------ globo */
  let globo = null;
  let features = [];
  const info = new Map();      // a2 -> { pais, feature, centro: {lat, lng} | null, pequeno }
  let comContorno = [];        // infos com contorno no mapa
  let pequenos = [];           // infos com ponto tocável (sem contorno ou pequenos demais)
  const cores = {};

  function lerCores() {
    const cs = getComputedStyle(document.documentElement);
    const v = (nome, reserva) => cs.getPropertyValue(nome).trim() || reserva;
    Object.assign(cores, {
      fundo: v('--globo-fundo', '#05070c'), oceano: v('--globo-oceano', '#0a1220'), oceanoBrilho: v('--globo-oceano-brilho', '#0b1a33'),
      atmosfera: v('--globo-atmosfera', '#4c8fe0'), contorno: v('--globo-contorno', '#0a1220'), lado: v('--globo-lado', 'rgba(10,18,32,0.75)'),
      marcador: v('--globo-marcador', 'rgba(240,239,236,0.9)'),
      terra: v('--cor-terra', '#5a5850'), ponto: v('--cor-ponto', '#c3c2b7'), fora: v('--cor-fora', '#1b2030'), selecao: v('--cor-selecao', '#f0efec'),
      certo: v('--cor-certo', '#3987e5'), errado: v('--cor-errado', '#d95926'), destaque: v('--cor-destaque', '#fab219'),
    });
  }

  function montarInfos() {
    const porFeature = new Map();
    for (const f of features) { const p = f.id != null && porId.get(String(f.id)); if (p) porFeature.set(p.a2, f); }
    for (const p of paises) {
      const f = porFeature.get(p.a2) || null;
      const b = f && maiorPedaco(f);
      let centro = null;
      if (b) centro = { lat: (b.s + b.n) / 2, lng: ((b.w + b.e) / 2 + 540) % 360 - 180 };
      else if (Number.isFinite(p.lat) && Number.isFinite(p.lng)) centro = { lat: p.lat, lng: p.lng };
      info.set(p.a2, { pais: p, feature: f, centro, pequeno: !b || areaDe(b) < AREA_PEQUENA });
    }
    comContorno = [...info.values()].filter(i => i.feature);
    pequenos = [...info.values()].filter(i => i.pequeno && i.centro);
  }
  const infoDe = x => { const p = paisDe(x); return p ? info.get(p.a2) || null : null; };
  const paisDaFeature = f => f && f.id != null ? porId.get(String(f.id)) || null : null;

  // Pintura: seleção em aberto, depois a regra; sem regra, a terra neutra.
  let regraPintura = null;
  function estadoPintado(p) {
    if (!regraPintura || !p) return null;
    try { return regraPintura(p) ?? null; } catch (e) { console.error(e); return null; }
  }
  function corDoPais(p) {
    if (!p) return cores.fora;
    if (escolha && escolha.tipo === 'pais' && escolha.pais === p) return cores.selecao;
    const r = estadoPintado(p);
    if (r === 'certo' || r === 'errado' || r === 'destaque') return cores[r];
    if (typeof r === 'string' && window.CSS && CSS.supports('color', r)) return r;
    return cores.terra;
  }
  const selecionado = p => !!(p && escolha && escolha.tipo === 'pais' && escolha.pais === p);
  const corDoPoligono = f => corDoPais(paisDaFeature(f));
  const alturaDoPoligono = f => { const p = paisDaFeature(f); return selecionado(p) ? 0.03 : estadoPintado(p) ? 0.012 : 0.006; };
  const corDoContorno = f => selecionado(paisDaFeature(f)) ? cores.selecao : cores.contorno;
  const marcadorEscolhido = m => !!(escolha && escolha.tipo === 'marcador' && escolha.marcador === m);
  // Estado pedido para o marcador ('certo', 'errado', 'destaque') por quem chamou mostrarMarcadores, ou null.
  function estadoDoMarcador(m) {
    if (!marcadores || !marcadores.cor) return null;
    let r = null;
    try { r = marcadores.cor(m); } catch (e) { console.error(e); }
    return r === 'certo' || r === 'errado' || r === 'destaque' ? r : null;
  }

  function repintar() {
    if (!globo) return;
    globo.polygonCapColor(corDoPoligono).polygonAltitude(alturaDoPoligono).polygonStrokeColor(corDoContorno)
      .pointColor(i => { const c = corDoPais(i.pais); return c === cores.terra ? cores.ponto : c; }).pointAltitude(i => selecionado(i.pais) ? 0.035 : ALT_PONTO)
      .pointRadius(i => selecionado(i.pais) ? 0.6 : 0.42)
      .labelColor(m => marcadorEscolhido(m) ? cores.destaque : cores[estadoDoMarcador(m)] || cores.marcador)
      .labelDotRadius(m => marcadorEscolhido(m) ? 0.8 : estadoDoMarcador(m) || (marcadores && marcadores.aoTocar) ? 0.55 : 0.35);
    atualizarPontos();
  }
  // Os pontos dos países pequenos só aparecem quando há um país para tocar ou quando o país está pintado.
  // Fora disso somem: num desafio de tocar no ponto, eles se confundiam com os marcadores.
  let pontosAgora = '';
  function atualizarPontos() {
    if (!globo) return;
    const lista = pequenos.filter(i => pedido || selecionado(i.pais) || corDoPais(i.pais) !== cores.terra);
    const chave = lista.map(i => i.pais.a2).join(' ');
    if (chave === pontosAgora) return;
    pontosAgora = chave;
    globo.pointsData(lista);
  }

  async function iniciarGlobo() {
    if (!D || !paises.length) throw new Error('Os dados do Atlas não carregaram.');
    if (typeof Globe === 'undefined' || typeof topojson === 'undefined') throw new Error('Os arquivos do mapa não carregaram.');
    const mundo = await fetch('../vendor/countries-110m.json').then(r => {
      if (!r.ok) throw new Error('Não deu para baixar o contorno dos países.');
      return r.json();
    });
    features = topojson.feature(mundo, mundo.objects.countries).features.filter(f => f.id !== '010');   // sem Antártida
    montarInfos();
    lerCores();

    globo = new Globe($('#globo'), { animateIn: !semMovimento() })
      .backgroundColor(cores.fundo)
      .backgroundImageUrl('../vendor/night-sky.png')
      .showAtmosphere(true).atmosphereColor(cores.atmosfera).atmosphereAltitude(0.17)
      .width(innerWidth).height(innerHeight)
      .polygonsData(features)
      .polygonSideColor(() => cores.lado)
      .polygonsTransitionDuration(semMovimento() ? 0 : 200)
      // sem dica com o nome ao passar o mouse: ela daria a resposta dos desafios
      .polygonLabel(() => '')
      .onPolygonHover(f => {
        if (celular.matches) return;
        document.body.style.cursor = f && pedido && paisDaFeature(f) ? 'pointer' : '';
      })
      .pointsData([])
      .pointLat(i => i.centro.lat).pointLng(i => i.centro.lng)
      .pointsMerge(false).pointsTransitionDuration(0).pointResolution(16)
      .pointLabel(() => '')
      .labelsData(marcadores ? marcadores.lista : [])
      .labelLat('lat').labelLng('lng')
      .labelText(m => marcadores && !marcadores.nomes ? '' : m.nome)
      .labelSize(0.72).labelAltitude(ALT_MARCADOR).labelResolution(2)
      .labelLabel(() => '')
      .pathsData([])
      .pathPoints('pontos').pathPointLat('lat').pathPointLng('lng').pathPointAlt(ALT_LINHA)
      .pathColor(l => cores[l.estado] || cores.marcador)
      .pathStroke(3).pathResolution(2).pathTransitionDuration(0)
      .pathLabel(() => '')
      .htmlElementsData([])
      .htmlLat('lat').htmlLng('lng').htmlAltitude(ALT_LUGAR).htmlTransitionDuration(0)
      .htmlElement(elementoDoLugar);
    desenharLinhas();
    desenharLugares();
    repintar();

    const mat = globo.globeMaterial();
    if (mat.color) mat.color.set(cores.oceano);
    if (mat.emissive) { mat.emissive.set(cores.oceanoBrilho); mat.emissiveIntensity = 0.55; }
    if ('shininess' in mat) mat.shininess = 6;

    const ctl = globo.controls();
    ctl.autoRotate = false;   // o globo nunca gira sozinho (decisão do projeto), com ou sem redução de movimento
    ctl.minDistance = 120; ctl.maxDistance = 700;
    globo.pointOfView(vistaPendente || { lat: 12, lng: -30, altitude: celular.matches ? 2.7 : 2.3 }, 0);
    vistaPendente = null;

    ouvirToque();
    addEventListener('resize', agendarPosicao);
    posicionarGlobo();
    repintar();
    $('#carregando').remove();
  }

  // O globo fica centrado na parte livre da tela: acima da folha (celular) ou à direita da coluna (computador).
  // A faixa de confirmação não conta: o globo não pula quando ela aparece.
  function posicionarGlobo() {
    if (!globo) return;
    globo.width(innerWidth).height(innerHeight);
    let x = 0, y = 0;
    if (deitado.matches) {
      x = Math.round($('#doca').getBoundingClientRect().right / 2);
      y = Math.round($('#topo').getBoundingClientRect().top / 2 - innerHeight / 2);
    } else if (celular.matches) {
      const partes = ['#missao-faixa', '#resposta', '#painel'].map(s => $(s)).filter(el => !el.hidden && el.offsetHeight);
      const base = partes.length ? Math.min(...partes.map(el => el.getBoundingClientRect().top)) : $('#topo').getBoundingClientRect().top;
      y = Math.round(base / 2 - innerHeight / 2);
    } else {
      x = Math.round($('#doca').getBoundingClientRect().right / 2);
      y = Math.round($('#topo').getBoundingClientRect().bottom / 2);
    }
    globo.globeOffset([x, y]);
  }
  let quadroPosicao = 0;
  function agendarPosicao() {
    if (quadroPosicao) return;
    quadroPosicao = requestAnimationFrame(() => { quadroPosicao = 0; posicionarGlobo(); });
  }

  /* ------------------------------------------------------------ toque no globo */
  // Ponto (lat, lng) na metade do globo que está de frente para a câmera?
  function naFrente(lat, lng) {
    const v = globo.pointOfView();
    const horizonte = Math.acos(1 / (1 + Math.max(0.01, v.altitude))) * 180 / Math.PI;
    return grausEntre(v.lat, v.lng, lat, lng) < horizonte - 1;
  }
  function distanciaNaTela(lat, lng, alt, x, y) {
    if (!naFrente(lat, lng)) return null;
    const s = globo.getScreenCoords(lat, lng, alt);
    return s ? Math.hypot(s.x - x, s.y - y) : null;
  }
  // Contorno de país mais próximo do ponto da tela, procurado em anéis até a folga.
  function contornoMaisPerto(x, y, folga) {
    for (let r = PASSO_PX; r <= folga; r += PASSO_PX) {
      const n = Math.max(8, Math.round(2 * Math.PI * r / PASSO_PX));
      for (let k = 0; k < n; k++) {
        const a = 2 * Math.PI * k / n;
        const c = globo.toGlobeCoords(x + r * Math.cos(a), y + r * Math.sin(a));
        const p = c && paisNasCoords(c.lat, c.lng);
        if (p) return { pais: p, d: r };
      }
    }
    return null;
  }
  // Países perto do ponto da tela, do mais provável ao menos provável. Vazio: longe de tudo.
  function paisesPerto(x, y, dedo) {
    if (!globo) return [];
    const folga = dedo ? FOLGA_DEDO : FOLGA_MOUSE;
    const dist = new Map();
    const por = (p, d) => { if (p && !(dist.get(p.a2) <= d)) dist.set(p.a2, d); };
    const c = globo.toGlobeCoords(x, y);
    const sob = c && paisNasCoords(c.lat, c.lng);
    // dentro de um contorno: ele vale, salvo um ponto de país pequeno bem embaixo do dedo
    if (sob) por(sob, RAIO_PONTO_PX - 0.5);
    for (const i of pequenos) {
      const d = distanciaNaTela(i.centro.lat, i.centro.lng, ALT_PONTO, x, y);
      if (d != null && d <= folga) por(i.pais, d);
    }
    if (!sob) { const m = contornoMaisPerto(x, y, folga); if (m) por(m.pais, m.d); }
    return [...dist].sort((a, b) => a[1] - b[1]).map(([a2]) => porA2.get(a2));
  }
  function marcadoresPerto(x, y, dedo) {
    if (!globo || !marcadores) return [];
    const folga = dedo ? FOLGA_MARCADOR_DEDO : FOLGA_MARCADOR_MOUSE;
    return marcadores.lista
      .map(m => ({ m, d: distanciaNaTela(m.lat, m.lng, ALT_MARCADOR, x, y) }))
      .filter(o => o.d != null && o.d <= folga)
      .sort((a, b) => a.d - b.d).map(o => o.m);
  }
  function tocou(x, y, dedo) {
    if (marcadores && marcadores.aoTocar) {
      const ms = marcadoresPerto(x, y, dedo);
      if (ms.length) { escolherMarcador(ms[0], ms.slice(1, 1 + MAX_OUTROS), 'toque'); return; }
    }
    if (!pedido) return;
    const ps = paisesPerto(x, y, dedo);
    if (!ps.length) return;   // longe de tudo: não seleciona nada
    oferecer({ tipo: 'pais', pais: ps[0] }, ps.slice(1, 1 + MAX_OUTROS).map(p => ({ tipo: 'pais', pais: p })), 'toque');
  }
  // Toque = pointerdown e pointerup do mesmo dedo, sem passar do tremor e sem segundo dedo (pinça).
  function ouvirToque() {
    const el = $('#globo');
    let ini = null;
    const dedos = new Set();
    el.addEventListener('pointerdown', e => {
      dedos.add(e.pointerId);
      ini = dedos.size === 1 && e.isPrimary && e.button === 0 && e.target.tagName === 'CANVAS' ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null;
    });
    const longe = e => Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > TREMOR;
    document.addEventListener('pointermove', e => { if (ini && e.pointerId === ini.id && longe(e)) ini = null; });
    const soltar = e => {
      dedos.delete(e.pointerId);
      if (!ini || e.pointerId !== ini.id) return;
      const toque = !longe(e) && e.type === 'pointerup';
      ini = null;
      if (!toque) return;
      const r = el.getBoundingClientRect();
      tocou(e.clientX - r.left, e.clientY - r.top, e.pointerType === 'touch');
    };
    document.addEventListener('pointerup', soltar);
    document.addEventListener('pointercancel', soltar);
  }

  /* ------------------------------------------------------------ escolha com confirmação */
  let escolha = null;          // { tipo: 'pais', pais } | { tipo: 'marcador', marcador }
  let voltarFocoPara = null;   // de onde veio a escolha feita pelo teclado (campo da busca ou botão do ponto)
  let outros = [];             // alternativas perto do toque, no mesmo formato
  let pedido = null;           // { aoConfirmar, aoCancelar, umaVez }
  let marcadores = null;       // { lista, aoTocar, confirmar, nomes }

  const nomeDoMarcador = m => marcadores && !marcadores.nomes ? `Ponto ${marcadores.lista.indexOf(m) + 1}` : m.nome;
  const nomeDe = it => it.tipo === 'pais' ? it.pais.nome : nomeDoMarcador(it.marcador);
  function anunciar(texto) {
    const el = $('#anuncio');
    el.textContent = '';
    if (texto) requestAnimationFrame(() => { el.textContent = texto; });
  }

  function oferecer(item, alternativas, origem) {
    escolha = item;
    outros = alternativas;
    mostrarEscolha();
    repintar();
    const perto = outros.length ? ` Perto daqui: ${outros.map(nomeDe).join(', ')}.` : '';
    anunciar(`${nomeDe(item)}. Confirme ou cancele.${perto}`);
    if (origem === 'teclado') {
      const de = document.activeElement;
      voltarFocoPara = de && de !== document.body && !$('#escolha').contains(de) ? de : voltarFocoPara;
      $('#escolha-ok').focus({ preventScroll: true });
    } else voltarFocoPara = null;
  }
  function escolherMarcador(m, alternativas, origem) {
    if (!marcadores.confirmar) { marcadores.aoTocar(m); return; }
    oferecer({ tipo: 'marcador', marcador: m }, alternativas.map(x => ({ tipo: 'marcador', marcador: x })), origem);
  }

  function mostrarEscolha() {
    const box = $('#escolha');
    if (!escolha) {
      const tinhaFoco = box.contains(document.activeElement);
      box.hidden = true;
      if (tinhaFoco) devolverFoco();
      return;
    }
    $('#escolha-nome').textContent = nomeDe(escolha);
    const lista = $('#escolha-outros .escolha-lista');
    lista.replaceChildren(...outros.map((it, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = nomeDe(it);
      b.addEventListener('click', () => trocarPara(i));
      return b;
    }));
    $('#escolha-outros').hidden = !outros.length;
    box.hidden = false;
  }
  // Troca a escolha por uma das alternativas; a de antes vira alternativa.
  function trocarPara(i) {
    const novo = outros[i];
    if (!novo) return;
    const resto = [escolha, ...outros.filter((_, k) => k !== i)];
    oferecer(novo, resto, 'teclado');
    if (novo.tipo === 'pais') irPara({ pais: novo.pais });
  }
  function limparEscolha() {
    if (!escolha) return;
    escolha = null; outros = [];
    mostrarEscolha();
    repintar();
  }
  function confirmar() {
    const it = escolha;
    if (!it) return;
    limparEscolha();
    if (it.tipo === 'pais' && pedido) {
      const p = pedido;
      if (p.umaVez) desligarPedido(p); else fecharBusca(true);
      if (p.aoConfirmar) p.aoConfirmar(it.pais);
    } else if (it.tipo === 'marcador' && marcadores && marcadores.aoTocar) {
      marcadores.aoTocar(it.marcador);
    }
  }
  function cancelar() {
    const it = escolha;
    if (!it) return;
    const de = voltarFocoPara;
    const noTeclado = $('#escolha').contains(document.activeElement);
    voltarFocoPara = null;
    limparEscolha();
    // quem escolheu pelo teclado volta para a busca ou para o botão do ponto, sem ter de procurar de novo
    if (noTeclado && de && de.isConnected && !de.hidden && de.offsetParent !== null) de.focus({ preventScroll: true });
    anunciar('Escolha cancelada.');
    if (it.tipo === 'pais' && pedido && pedido.aoCancelar) pedido.aoCancelar();
  }
  // Para onde vai o foco quando o que estava focado some: a faixa de resposta ou o título da aba.
  function devolverFoco() {
    const resp = $('#resposta');
    if (!resp.hidden) { resp.focus({ preventScroll: true }); return; }
    const t = $(`#t-${abaAtual()}`);
    if (t && !$('#painel').hidden) t.focus({ preventScroll: true });
  }

  function pedirPais({ aoConfirmar, aoCancelar, umaVez = true } = {}) {
    if (aoConfirmar != null && typeof aoConfirmar !== 'function') throw new TypeError('aoConfirmar precisa ser uma função.');
    if (aoCancelar != null && typeof aoCancelar !== 'function') throw new TypeError('aoCancelar precisa ser uma função.');
    if (pedido) desligarPedido(pedido);
    const p = { aoConfirmar, aoCancelar, umaVez: !!umaVez };
    pedido = p;
    atualizarPontos();
    atualizarFerramentas();
    return () => desligarPedido(p);
  }
  function desligarPedido(p) {
    if (!p || pedido !== p) return;
    pedido = null;
    if (escolha && escolha.tipo === 'pais') limparEscolha();
    fecharBusca(true);
    atualizarPontos();
    atualizarFerramentas();
  }

  function mostrarMarcadores(lista, { aoTocar, confirmar: comConfirmacao = true, nomes = true, cor, teclado = true } = {}) {
    if (lista == null || (Array.isArray(lista) && !lista.length)) { tirarMarcadores(); return () => {}; }
    if (!Array.isArray(lista) || !lista.every(m => m && textoValido(m.nome) && Number.isFinite(m.lat) && Number.isFinite(m.lng))) {
      throw new TypeError('Marcadores precisam de nome, lat e lng.');
    }
    if (aoTocar != null && typeof aoTocar !== 'function') throw new TypeError('aoTocar precisa ser uma função.');
    if (cor != null && typeof cor !== 'function') throw new TypeError('cor precisa ser uma função.');
    if (escolha && escolha.tipo === 'marcador') limparEscolha();
    const atual = { lista: lista.slice(), aoTocar: aoTocar || null, confirmar: !!comConfirmacao, nomes: !!nomes, cor: cor || null, teclado: !!teclado };
    marcadores = atual;
    if (globo) globo.labelsData(atual.lista).labelText(m => atual.nomes ? m.nome : '');
    repintar();
    // lista de botões equivalente, para o teclado e o leitor de tela
    $('#marcadores .marcadores-lista').replaceChildren(...(atual.aoTocar && atual.teclado ? atual.lista.map(m => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = nomeDoMarcador(m);
      b.addEventListener('click', () => { irPara({ lat: m.lat, lng: m.lng }); escolherMarcador(m, [], 'teclado'); });
      return b;
    }) : []));
    atualizarFerramentas();
    return () => { if (marcadores === atual) tirarMarcadores(); };
  }
  function tirarMarcadores() {
    marcadores = null;
    if (escolha && escolha.tipo === 'marcador') limparEscolha();
    if (globo) globo.labelsData([]);
    $('#marcadores .marcadores-lista').replaceChildren();
    atualizarFerramentas();
  }

  let vistaPendente = null;   // irPara antes do globo carregar
  function irPara(alvo, { altitude, duracao = 900 } = {}) {
    let vista;
    if (alvo && alvo.pais != null) {
      const i = infoDe(alvo.pais);
      const p = paisDe(alvo.pais);
      const centro = i ? i.centro : p && Number.isFinite(p.lat) && Number.isFinite(p.lng) ? { lat: p.lat, lng: p.lng } : null;
      if (!centro) return false;
      vista = { ...centro, altitude: altitude ?? (i && i.pequeno ? (celular.matches ? 1.1 : 0.9) : (celular.matches ? 2 : 1.7)) };
    } else if (alvo && Number.isFinite(alvo.lat) && Number.isFinite(alvo.lng)) {
      vista = { lat: alvo.lat, lng: alvo.lng, altitude: altitude ?? (celular.matches ? 1.6 : 1.3) };
    } else return false;
    if (!globo) { vistaPendente = vista; return true; }
    globo.pointOfView(vista, semMovimento() ? 0 : Math.max(0, duracao));
    return true;
  }

  // Parte da tela que o globo tem só para ele: acima da folha (celular) ou à direita da coluna (computador).
  function areaLivre() {
    if (deitado.matches) return { largura: innerWidth - $('#doca').getBoundingClientRect().right, altura: $('#topo').getBoundingClientRect().top };
    if (celular.matches) {
      const partes = ['#missao-faixa', '#resposta', '#painel'].map(s => $(s)).filter(el => !el.hidden && el.offsetHeight);
      const base = partes.length ? Math.min(...partes.map(el => el.getBoundingClientRect().top)) : $('#topo').getBoundingClientRect().top;
      return { largura: innerWidth, altura: base };
    }
    return { largura: innerWidth - $('#doca').getBoundingClientRect().right, altura: innerHeight - $('#topo').getBoundingClientRect().bottom };
  }
  // Leva a câmera para onde os países da lista aparecem juntos. Devolve false, sem mover nada, quando eles
  // ficam longe demais um do outro para caberem na mesma face do globo.
  function enquadrar(lista, { duracao = 900 } = {}) {
    const rad = Math.PI / 180;
    const coordenada = a => a && typeof a === 'object' && a.a2 == null && Number.isFinite(a.lat) && Number.isFinite(a.lng);
    const vetores = (Array.isArray(lista) ? lista : []).map(a => { if (coordenada(a)) return a; const i = infoDe(a); return i && i.centro; }).filter(Boolean)
      .map(c => [Math.cos(c.lat * rad) * Math.cos(c.lng * rad), Math.cos(c.lat * rad) * Math.sin(c.lng * rad), Math.sin(c.lat * rad)]);
    if (vetores.length < 2) return false;
    const soma = vetores.reduce((s, v) => [s[0] + v[0], s[1] + v[1], s[2] + v[2]], [0, 0, 0]);
    const tamanho = Math.hypot(soma[0], soma[1], soma[2]);
    if (tamanho < 1e-6) return false;
    const meio = soma.map(x => x / tamanho);
    const abertura = Math.max(...vetores.map(v => Math.acos(Math.max(-1, Math.min(1, v[0] * meio[0] + v[1] * meio[1] + v[2] * meio[2])))));
    if (abertura > 62 * rad) return false;
    // a câmera do globo abre 50 graus na vertical; os centros ficam a no máximo 40% da menor medida livre
    const livre = areaLivre();
    const meia = Math.max(60, 0.4 * Math.min(livre.largura, livre.altura));
    const foco = (innerHeight / 2) / Math.tan(25 * rad);
    const distancia = Math.max(Math.cos(abertura) + Math.sin(abertura) * foco / meia, 1.15 / Math.cos(abertura));
    const altitude = Math.min(6, Math.max(celular.matches ? 2 : 1.7, distancia - 1));
    return irPara({ lat: Math.asin(meio[2]) / rad, lng: Math.atan2(meio[1], meio[0]) / rad }, { altitude, duracao });
  }

  /* ------------------------------------------------------------ linhas (rota) */
  let linhasAgora = [];
  // Tracejado que corre sem redução de movimento; contínuo e parado com ela (lido a cada desenho).
  function desenharLinhas() {
    if (!globo) return;
    const parado = semMovimento();
    // com estilo, a linha fica parada: cheia (contínua) ou tracejada (desvio)
    const traco = l => l.estilo === 'cheia' ? 1 : l.estilo === 'tracejada' ? 0.025 : parado ? 1 : 0.06;
    const vao = l => l.estilo === 'cheia' ? 0 : l.estilo === 'tracejada' ? 0.018 : parado ? 0 : 0.025;
    globo.pathDashLength(traco).pathDashGap(vao).pathDashAnimateTime(l => l.estilo || parado ? 0 : 6000)
      .pathsData(linhasAgora);
  }
  function linhas(lista) {
    if (lista != null && !Array.isArray(lista)) throw new TypeError('Informe uma lista de linhas.');
    const ponto = p => p && Number.isFinite(p.lat) && Number.isFinite(p.lng);
    linhasAgora = (lista || []).filter(l => l && Array.isArray(l.pontos) && l.pontos.length >= 2 && l.pontos.every(ponto))
      .map(l => ({ pontos: l.pontos.map(p => ({ lat: p.lat, lng: p.lng })), estado: ['certo', 'errado', 'destaque'].includes(l.estado) ? l.estado : null,
        estilo: ['cheia', 'tracejada'].includes(l.estilo) ? l.estilo : null }));
    desenharLinhas();
  }

  /* ------------------------------------------------------------ lugares (ponto e nome sempre à vista) */
  let lugaresAgora = [];
  // Elemento da página preso ao globo: o nome é texto de verdade (acento, tamanho legível no celular).
  function elementoDoLugar(l) {
    const caixa = document.createElement('div');
    caixa.className = `lugar-globo ${l.lado}`;
    caixa.setAttribute('aria-hidden', 'true');   // o painel diz os mesmos nomes em texto
    const ponto = document.createElement('span');
    ponto.className = 'ponto';
    const nome = document.createElement('span');
    nome.className = 'nome';
    nome.textContent = l.nome;
    caixa.append(ponto, nome);
    return caixa;
  }
  function desenharLugares() {
    if (globo) globo.htmlElementsData(lugaresAgora);
  }
  function lugares(lista) {
    if (lista != null && !Array.isArray(lista)) throw new TypeError('Informe uma lista de lugares.');
    lugaresAgora = (lista || []).filter(l => l && textoValido(l.nome) && Number.isFinite(l.lat) && Number.isFinite(l.lng))
      .map(l => ({ nome: l.nome, lat: l.lat, lng: l.lng, lado: LADOS.includes(l.lado) ? l.lado : 'direita' }));
    desenharLugares();
  }

  function pintar(regra) {
    if (regra != null && typeof regra !== 'function') throw new TypeError('A regra precisa ser uma função.');
    regraPintura = regra || null;
    repintar();
  }
  function limpar() {
    regraPintura = null;
    pedido = null;
    fecharBusca(true);
    tirarMarcadores();
    linhas([]);
    lugares([]);
    limparEscolha();
    repintar();
    if (resposta) modoResposta(false); else atualizarFerramentas();
    repintar();
  }

  /* ------------------------------------------------------------ busca por nome */
  let fecharBusca = () => {};
  function configurarBusca() {
    const campo = $('#busca-campo'), lista = $('#busca-lista');
    let achados = [], ativo = -1;
    function marcarAtivo(i) {
      ativo = i;
      [...lista.querySelectorAll('[role="option"]')].forEach((li, k) => li.setAttribute('aria-selected', String(k === ativo)));
      const li = ativo >= 0 && $(`#busca-op-${ativo}`);
      if (li) { campo.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); }
      else campo.removeAttribute('aria-activedescendant');
    }
    function fechar(limparTexto) {
      lista.hidden = true;
      campo.setAttribute('aria-expanded', 'false');
      marcarAtivo(-1);
      if (limparTexto) { campo.value = ''; achados = []; }
    }
    fecharBusca = fechar;
    function trecho(texto, ini, fim) {
      const frag = document.createDocumentFragment();
      const mark = document.createElement('mark');
      mark.textContent = texto.slice(ini, fim);
      frag.append(texto.slice(0, ini), mark, texto.slice(fim));
      return frag;
    }
    function desenhar() {
      const t = campo.value;
      achados = t.trim() ? window.AtlasBusca.buscar(indice, t, 8) : [];
      lista.replaceChildren();
      if (!t.trim()) { fechar(false); return; }
      if (!achados.length) {
        const li = document.createElement('li');
        li.className = 'vazio';
        li.setAttribute('role', 'option');
        li.setAttribute('aria-disabled', 'true');
        li.textContent = 'Nenhum país com esse nome.';
        lista.append(li);
      }
      achados.forEach((r, i) => {
        const li = document.createElement('li');
        li.id = `busca-op-${i}`;
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', 'false');
        const c = r.casamento;
        if (c.campo === 'nome') li.append(trecho(r.nome, c.inicio, c.fim));
        else {
          const alias = document.createElement('span');
          alias.className = 'alias';
          alias.append('(', trecho(c.texto, c.inicio, c.fim), ')');
          li.append(r.nome, ' ', alias);
        }
        li.addEventListener('pointerdown', e => e.preventDefault());   // o campo não perde o foco
        li.addEventListener('click', () => escolher(i));
        lista.append(li);
      });
      lista.hidden = false;
      campo.setAttribute('aria-expanded', 'true');
      marcarAtivo(-1);
      anunciar(achados.length ? `${achados.length} ${achados.length === 1 ? 'país encontrado' : 'países encontrados'}.` : 'Nenhum país com esse nome.');
    }
    function escolher(i) {
      const p = achados[i] && porA2.get(achados[i].id);
      if (!p) return;
      fechar(false);
      campo.value = p.nome;
      oferecer({ tipo: 'pais', pais: p }, [], 'teclado');
      irPara({ pais: p });
    }
    campo.addEventListener('input', desenhar);
    campo.addEventListener('blur', () => fechar(false));
    campo.addEventListener('keydown', e => {
      const aberta = !lista.hidden;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!aberta) { desenhar(); if (lista.hidden) return; }
        if (!achados.length) return;
        const n = achados.length, passo = e.key === 'ArrowDown' ? 1 : -1;
        marcarAtivo(ativo < 0 ? (passo > 0 ? 0 : n - 1) : (ativo + passo + n) % n);
      } else if (e.key === 'Enter') {
        if (aberta && achados.length) { e.preventDefault(); escolher(ativo >= 0 ? ativo : 0); }
      } else if (e.key === 'Escape') {
        if (aberta) { e.preventDefault(); e.stopPropagation(); fechar(false); }
        else if (campo.value) { e.preventDefault(); e.stopPropagation(); campo.value = ''; }
      }
    });
  }

  /* ------------------------------------------------------------ telas e abas */
  let resposta = null;   // { aoSair } com o modo resposta ligado
  // Tela do endereço: uma das abas, ou a tela de missão (#missao=<id>, ou #revisao para a revisão do dia, que
  // usa a mesma tela). Endereço desconhecido cai em Hoje.
  function rota() {
    const h = location.hash.slice(1);
    if (h === ROTA_REVISAO) return { tela: 'missao', missao: null, revisao: true };
    const m = ROTA_MISSAO.exec(h), tr = ROTA_TRILHA.exec(h);
    if (tr) return { tela: 'trilha', missao: null, trilha: tr[1] };
    return m ? { tela: 'missao', missao: m[1] } : { tela: ABAS.includes(h) || TELAS.includes(h) ? h : 'hoje', missao: null };
  }
  const abaAtual = () => rota().tela;
  const ouvintesDeTela = new Set();
  function aoMudarTela(fn) {
    if (typeof fn !== 'function') throw new TypeError('Informe uma função.');
    ouvintesDeTela.add(fn);
    return () => ouvintesDeTela.delete(fn);
  }

  function mostrarAba(focar) {
    const aba = abaAtual();
    if (resposta) sairResposta();
    document.querySelectorAll('#painel [data-tela]').forEach(s => { s.hidden = s.dataset.tela !== aba; });
    document.querySelectorAll('#abas [data-aba]').forEach(a => {
      if (a.dataset.aba === aba) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.title = aba === 'hoje' ? 'Atlas · Jogo' : `${TITULOS[aba]} · Atlas · Jogo`;
    if (focar) $(`#t-${aba}`).focus({ preventScroll: true });
    agendarPosicao();
    const r = rota();
    for (const fn of ouvintesDeTela) { try { fn(r); } catch (e) { console.error(e); } }
  }
  function irParaAba(aba, id, { substituir = false } = {}) {
    // o hashchange desenha a tela; voltar e avançar do navegador também
    const mudar = h => { if (substituir) location.replace(`#${h}`); else location.hash = h; };
    if (aba === 'revisao') { if (location.hash.slice(1) !== ROTA_REVISAO) mudar(ROTA_REVISAO); return; }
    if (aba === 'missao') {
      if (typeof id !== 'string' || !ROTA_MISSAO.test(`missao=${id}`)) throw new RangeError('Missão sem identificador válido.');
      mudar(`missao=${id}`);
      return;
    }
    if (aba === 'trilha') {
      if (typeof id !== 'string' || !ROTA_TRILHA.test(`trilha=${id}`)) throw new RangeError('Trilha sem identificador válido.');
      mudar(`trilha=${id}`);
      return;
    }
    if (!ABAS.includes(aba) && !TELAS.includes(aba)) throw new RangeError(`Aba desconhecida: ${aba}.`);
    if (abaAtual() === aba && location.hash) return;
    mudar(aba);
  }

  function atualizarFerramentas() {
    const tocaveis = !!(marcadores && marcadores.aoTocar);
    $('#busca').hidden = !pedido;
    $('#marcadores').hidden = !(tocaveis && marcadores.teclado);
    const resp = $('#resposta');
    const mostrar = !!(resposta || pedido);
    if (!mostrar && resp.contains(document.activeElement)) { resp.hidden = true; devolverFoco(); }
    resp.hidden = !mostrar;
    if (!globo) return;
    agendarPosicao();
  }
  // Linhas de texto (uma por parágrafo) num bloco da faixa de resposta; devolve as linhas mostradas.
  function linhasEm(seletor, valor) {
    const linhas = (valor == null ? [] : Array.isArray(valor) ? valor : [valor]).map(t => String(t ?? '').trim()).filter(Boolean);
    $(seletor).replaceChildren(...linhas.map(t => { const p = document.createElement('p'); p.textContent = t; return p; }));
    return linhas;
  }
  function modoResposta(ligado, enunciado = '', { aoSair, nota, dica } = {}) {
    if (aoSair != null && typeof aoSair !== 'function') throw new TypeError('aoSair precisa ser uma função.');
    const painel = $('#painel');
    const focoNoPainel = painel.contains(document.activeElement);
    resposta = ligado ? { aoSair: aoSair || null } : null;
    $('#resposta-texto').textContent = ligado ? String(enunciado ?? '') : '';
    const notas = linhasEm('#resposta-nota', ligado ? nota : null);
    const dicas = linhasEm('#resposta-dica', ligado ? dica : null);
    $('#resposta-sair').hidden = !(ligado && aoSair);
    painel.hidden = !!ligado;
    atualizarFerramentas();
    if (ligado) {
      if (focoNoPainel || document.activeElement === document.body) $('#resposta').focus({ preventScroll: true });
      const dito = [...notas, String(enunciado ?? '').trim(), ...dicas].filter(Boolean).join(' ');
      if (dito) anunciar(dito);
    } else if ($('#resposta').contains(document.activeElement) || document.activeElement === document.body) {
      devolverFoco();
    }
    agendarPosicao();
  }
  function sairResposta() {
    const r = resposta;
    if (!r) return;
    if (r.aoSair) r.aoSair();
    if (resposta === r) modoResposta(false);
  }

  /* ------------------------------------------------------------ início */
  $('#resposta').tabIndex = -1;
  $('#escolha-ok').addEventListener('click', confirmar);
  $('#escolha-nao').addEventListener('click', cancelar);
  $('#resposta-sair').addEventListener('click', sairResposta);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && escolha && !e.defaultPrevented) { e.preventDefault(); cancelar(); }
  });
  // Tocar na aba que já está aberta, com o modo resposta ligado, volta ao painel da aba.
  $('#abas').addEventListener('click', e => {
    const a = e.target.closest('[data-aba]');
    if (a && a.dataset.aba === abaAtual() && resposta) { e.preventDefault(); sairResposta(); }
  });
  addEventListener('hashchange', () => mostrarAba(!!(document.activeElement && document.activeElement.closest('#abas'))));
  const aoMudarLargura = () => agendarPosicao();
  if (celular.addEventListener) celular.addEventListener('change', aoMudarLargura);
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(agendarPosicao);
    ['#painel', '#resposta', '#missao-faixa', '#topo'].forEach(s => ro.observe($(s)));
  }
  configurarBusca();
  mostrarAba(false);

  const pronto = iniciarGlobo().catch(err => {
    console.error(err);
    const el = $('#carregando');
    if (el) { el.textContent = 'Não deu para carregar o mapa. Recarregue a página.'; el.classList.add('erro'); }
    throw err;
  });
  pronto.catch(() => {});   // o erro já foi mostrado; quem esperar por "pronto" ainda recebe a rejeição

  const globoApi = Object.freeze({ pedirPais, mostrarMarcadores, irPara, enquadrar, pintar, linhas, lugares, limpar });
  const telas = Object.freeze({ ir: irParaAba, atual: abaAtual, rota, aoMudar: aoMudarTela, modoResposta, anunciar });
  window.AtlasJogo = Object.freeze({
    pronto, estado, globo: globoApi, telas,
    paises: Object.freeze({ lista: paises, porA2: a2 => porA2.get(a2) || null, buscar: buscarPaises }),
  });
  window.__jogo = {
    estado, globo: globoApi, telas,
    get escolha() { return escolha; },
    get pequenos() { return pequenos.map(i => i.pais.a2); },
    get semContorno() { return [...info.values()].filter(i => !i.feature).map(i => i.pais.a2); },
    paisesPerto: (x, y, dedo = true) => paisesPerto(x, y, dedo).map(p => p.a2),
    globe: () => globo,
  };
})();
