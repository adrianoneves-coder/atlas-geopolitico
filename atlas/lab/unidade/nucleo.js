/*
 * Laboratório · Tocador de unidades: o núcleo sem tela.
 *
 * Usado pelo tocador (unidade.js, no navegador) e pelo validador (validar-unidade.mjs, no Node), para os dois
 * entenderem o arquivo da unidade do mesmo jeito. O formato está em LEIAME.md.
 *
 * API: window.LabNucleo (ou globalThis.LabNucleo no Node)
 *   TIPOS, VALEM_PONTO, DISCIPLINAS, MAX_FALA, MAX_OBJETIVO, MAX_QUANDO, MAX_MANCHETE, LACUNA, CAMPOS_MAQUINA
 *   resolverLugar(nome, dados)   -> { tipo: 'ponto' | 'pais', id, nome, lat, lng } ou null
 *   ehPontoDeDesenho(v)          -> true para [lng, lat] (ponto de desenho de rota: não é dado, não ganha nome)
 *   temCamposDeMaquina(mapa)     -> true se a tela traz algum campo de máquina no mapa
 *   jogavel(tela)                -> true se a tela tem o que o tipo precisa para ser jogada
 *   valePonto(tela)              -> true se a tela conta acerto e erro (e volta no fim quando errada)
 *   imagemDaTela(tela)           -> { id, quando: 'antes' | 'depois', foco: [x, y], zoom } ou null (sem imagem, ou combinação que não vale)
 *   resolverNome(v, dados)       -> um item de "mapa.nomes": { id, texto, lat, lng, tipo: 'pais' | 'lugar' | 'mar' | 'regiao' } ou null
 *   partes(unidade)              -> [{ id, tipo: 'licao' | 'cena', titulo, subtitulo, objetivo, telas }]
 *   acharParte(unidade, id)      -> a parte pedida no endereço (l1, cena-A, cena-B, cena) ou null
 *   criarSessao(telas)           -> a fila de uma parte, com o erro voltando no fim (ver abaixo)
 *   conferirResposta(tela, resp) -> true | false
 *   validarUnidade(u, dados)     -> { erros: [], avisos: [] }
 *   dados = { fatos: { id: fato }, lugares: { chave: lugar }, paises: { A2: país }, imagens?: { id: ficha de img/creditos.json } }
 *   (com "imagens", o validador confere que o id da imagem existe; a ficha com arquivoExiste === false também é erro)
 */
(function (raiz) {
  'use strict';

  const TIPOS = ['tocar-no-mapa', 'escolha', 'aconteceu', 'ordenar', 'palpite', 'animacao', 'comparar', 'conclusao', 'fala'];
  const VALEM_PONTO = ['tocar-no-mapa', 'escolha', 'aconteceu', 'ordenar', 'conclusao'];
  const DISCIPLINAS = ['geografia', 'história', 'economia'];
  const QUEM = ['rumo', 'lia'];
  const MAX_FALA = 140;
  const MAX_OBJETIVO = 90;
  const MAX_QUANDO = 40;
  const MAX_MANCHETE = 90;
  const MAX_NOME = 40;
  const TIPOS_DE_NOME = ['mar', 'regiao'];
  const LACUNA = '___';
  const CAMPOS_MAQUINA = ['foco', 'caixa', 'marcar', 'acender', 'apagar', 'rota', 'fechado', 'alvo', 'candidatos', 'estados', 'depois', 'numero', 'nomes'];
  const NOME_ABERTURA = { A: 'descoberta', B: 'decisão' };
  // campo "imagem" da tela: onde cada "quando" vale ("comparar" não leva imagem; "fala" não tem resposta, só "antes")
  const IMAGEM_ANTES = ['escolha', 'aconteceu', 'palpite', 'ordenar', 'conclusao', 'animacao', 'fala'];
  const IMAGEM_DEPOIS = ['tocar-no-mapa', 'escolha', 'aconteceu', 'palpite', 'ordenar', 'conclusao', 'animacao'];
  const FOCO_PADRAO = [0.5, 0.5];

  const ehTexto = v => typeof v === 'string' && v.trim().length > 0;
  const ehLista = Array.isArray;
  const ehObjeto = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const ehInteiro = v => Number.isInteger(v);

  /* ------------------------------------------------------------ lugares */
  const normalizar = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const PREFIXO = /^(estreito|canal|cabo) (de|do|da|dos|das) /;
  const indices = new WeakMap();
  function indice(dados) {
    if (indices.has(dados)) return indices.get(dados);
    const idx = new Map();
    const por = (chave, item) => { const n = normalizar(chave); if (n && !idx.has(n)) idx.set(n, item); };
    for (const [chave, l] of Object.entries(dados.lugares || {})) {
      const item = { tipo: 'ponto', id: chave, nome: l.nome || chave, lat: l.lat, lng: l.lng };
      por(chave, item); por(l.nome, item); por(normalizar(l.nome).replace(PREFIXO, ''), item);
    }
    for (const [a2, p] of Object.entries(dados.paises || {})) por(p.nome, { tipo: 'pais', id: a2, nome: p.nome, lat: p.lat, lng: p.lng });
    indices.set(dados, idx);
    return idx;
  }
  function resolverLugar(nome, dados) {
    if (!ehTexto(nome) || !dados) return null;
    const t = nome.trim();
    if (/^[A-Z]{2}$/.test(t)) {
      const p = dados.paises && dados.paises[t];
      return p ? { tipo: 'pais', id: t, nome: p.nome, lat: p.lat, lng: p.lng } : null;
    }
    const idx = indice(dados), n = normalizar(t);
    return idx.get(n) || idx.get(n.replace(PREFIXO, '')) || null;
  }

  // ponto de desenho: [lng, lat] no mar, só para a linha da rota contornar a terra
  const ehPontoDeDesenho = v => ehLista(v) && v.length === 2 && v.every(x => typeof x === 'number' && isFinite(x))
    && v[0] >= -180 && v[0] <= 360 && v[1] >= -85 && v[1] <= 85;

  // um item de "mapa.nomes": um lugar (chave, nome ou código de país) ou um rótulo livre { texto, em: [lng, lat], tipo }.
  // A posição do rótulo livre é ponto de desenho (onde a letra fica), não dado.
  function resolverNome(v, dados) {
    if (typeof v === 'string') {
      const l = resolverLugar(v, dados);
      return l ? { id: l.id, texto: l.nome, lat: l.lat, lng: l.lng, tipo: l.tipo === 'pais' ? 'pais' : 'lugar' } : null;
    }
    if (ehObjeto(v) && ehTexto(v.texto) && ehPontoDeDesenho(v.em) && (v.tipo == null || TIPOS_DE_NOME.includes(v.tipo))) {
      const texto = v.texto.trim();
      return { id: `livre:${normalizar(texto)}`, texto, lat: v.em[1], lng: v.em[0], tipo: v.tipo || 'regiao' };
    }
    return null;
  }

  /* ------------------------------------------------------------ telas */
  const temCamposDeMaquina = mapa => ehObjeto(mapa) && CAMPOS_MAQUINA.some(c => mapa[c] != null);
  const ehPermutacao = (v, n) => ehLista(v) && v.length === n && v.every(ehInteiro) && new Set(v).size === n && v.every(i => i >= 0 && i < n);
  const contarLacunas = frase => ehTexto(frase) ? frase.split(LACUNA).length - 1 : 0;

  function jogavel(t) {
    if (!ehObjeto(t)) return false;
    const op = t.opcoes;
    switch (t.tipo) {
      case 'aconteceu':
        if (!ehTexto(t.quando) || !ehTexto(t.manchete)) return false;
        // segue como "escolha"
      case 'escolha':
      case 'palpite':
        return ehLista(op) && op.length >= 2 && op.length <= 4 && op.every(ehTexto) && ehInteiro(t.certa) && t.certa >= 0 && t.certa < op.length;
      case 'ordenar':
        return ehLista(op) && op.length >= 3 && op.length <= 4 && op.every(ehTexto) && ehPermutacao(t.certa, op.length);
      case 'conclusao':
        return ehLista(op) && op.length >= 1 && contarLacunas(t.frase) === op.length
          && op.every(g => ehLista(g) && g.length >= 2 && g.length <= 4 && g.every(ehTexto))
          && ehLista(t.certa) && t.certa.length === op.length && t.certa.every((c, i) => ehInteiro(c) && c >= 0 && c < op[i].length);
      case 'tocar-no-mapa':
        return ehObjeto(t.mapa) && ehTexto(t.mapa.alvo) && ehLista(t.mapa.candidatos) && t.mapa.candidatos.length >= 2
          && t.mapa.candidatos.length <= 4 && t.mapa.candidatos.includes(t.mapa.alvo);
      case 'comparar':
        return ehObjeto(t.mapa) && ehLista(t.mapa.estados) && t.mapa.estados.length === 2 && t.mapa.estados.every(e => ehObjeto(e) && ehTexto(e.rotulo));
      case 'animacao':
      case 'fala':
        return true;
      default:
        return false;
    }
  }
  const valePonto = t => !!t && VALEM_PONTO.includes(t.tipo) && jogavel(t);

  // "imagem": { "id", "quando": "antes" | "depois" (padrão "antes"), "foco": [x, y] de 0 a 1 (padrão [0.5, 0.5]), "zoom": de 1 a 3 (padrão 1) }.
  // Devolve a imagem que o tocador usa, ou null quando a combinação de tipo e "quando" não vale (a tela toca sem foto).
  const ehFoco = v => ehLista(v) && v.length === 2 && v.every(x => typeof x === 'number' && isFinite(x) && x >= 0 && x <= 1);
  const ehZoom = v => typeof v === 'number' && isFinite(v) && v >= 1 && v <= 3;
  function imagemDaTela(t) {
    if (!ehObjeto(t) || !ehObjeto(t.imagem) || !ehTexto(t.imagem.id)) return null;
    const quando = t.imagem.quando == null ? 'antes' : t.imagem.quando;
    const vale = quando === 'antes' ? IMAGEM_ANTES : quando === 'depois' ? IMAGEM_DEPOIS : [];
    if (!vale.includes(t.tipo)) return null;
    return { id: t.imagem.id.trim(), quando, foco: ehFoco(t.imagem.foco) ? t.imagem.foco.slice() : FOCO_PADRAO.slice(), zoom: ehZoom(t.imagem.zoom) ? t.imagem.zoom : 1 };
  }

  function conferirResposta(t, resp) {
    switch (t.tipo) {
      case 'escolha': case 'aconteceu': case 'palpite': return resp === t.certa;
      case 'tocar-no-mapa': return resp === t.mapa.alvo;
      case 'ordenar': return ehLista(resp) && resp.length === t.certa.length && resp.every((v, i) => v === t.certa[i]);
      case 'conclusao': return ehLista(resp) && resp.length === t.certa.length && resp.every((v, i) => v === t.certa[i]);
      default: return true;
    }
  }

  /* ------------------------------------------------------------ partes da unidade */
  function partes(u) {
    const out = [];
    const licoes = u && ehLista(u.licoes) ? u.licoes : [];
    licoes.forEach((l, i) => {
      if (!ehObjeto(l) || !ehLista(l.telas) || !l.telas.length) return;
      const disc = ehTexto(l.disciplina) ? l.disciplina : null;
      out.push({ id: ehTexto(l.id) ? l.id : `l${i + 1}`, tipo: 'licao', titulo: ehTexto(l.titulo) ? l.titulo : `Lição ${i + 1}`,
        subtitulo: [`Lição ${i + 1}`, disc].filter(Boolean).join(' · '), objetivo: ehTexto(l.objetivo) ? l.objetivo.trim() : null, telas: l.telas });
    });
    const cena = u && ehObjeto(u.cena) ? u.cena : {};
    const objetivoDaCena = ehTexto(cena.objetivo) ? cena.objetivo.trim() : null;
    const aberturas = ehObjeto(cena.aberturas) ? cena.aberturas : {};
    const telas = ehLista(cena.telas) ? cena.telas : [];
    const comAbertura = Object.keys(aberturas).filter(k => ehLista(aberturas[k]) && aberturas[k].length).sort();
    for (const k of comAbertura) {
      out.push({ id: `cena-${k}`, tipo: 'cena', titulo: `Cena · abertura ${k}`,
        subtitulo: NOME_ABERTURA[k] ? `com Rumo e Lia · ${NOME_ABERTURA[k]}` : 'com Rumo e Lia', objetivo: objetivoDaCena, telas: aberturas[k].concat(telas) });
    }
    if (!comAbertura.length && telas.length) out.push({ id: 'cena', tipo: 'cena', titulo: 'Cena', subtitulo: 'com Rumo e Lia', objetivo: objetivoDaCena, telas });
    return out;
  }
  function acharParte(u, id) {
    if (!ehTexto(id)) return null;
    const lista = partes(u);
    const achada = lista.find(p => p.id === id);
    if (achada) return achada;
    if (id === 'cena') {
      const telas = u && ehObjeto(u.cena) && ehLista(u.cena.telas) ? u.cena.telas : [];
      const objetivo = u && ehObjeto(u.cena) && ehTexto(u.cena.objetivo) ? u.cena.objetivo.trim() : null;
      if (telas.length) return { id: 'cena', tipo: 'cena', titulo: 'Cena', subtitulo: 'sem abertura', objetivo, telas };
      return lista.find(p => p.tipo === 'cena') || null;
    }
    return null;
  }

  /* ------------------------------------------------------------ sessão: a fila de uma parte
   * Cada tela entra uma vez. Tela que vale ponto e foi errada volta para o fim da fila (marcada como revisão), e
   * volta de novo enquanto for errada. Palpite não conta como erro. "Acertos de primeira" contam só a primeira
   * passada de cada tela que vale ponto. */
  function criarSessao(telas) {
    const fila = (ehLista(telas) ? telas : []).map((tela, i) => ({ tela, i, revisao: false }));
    const totalValendo = fila.filter(it => valePonto(it.tela)).length;
    let pos = 0, acertos = 0;
    const respondidas = new Set();
    return {
      get atual() { return fila[pos] || null; },
      get posicao() { return pos; },
      get total() { return fila.length; },
      get acertosDePrimeira() { return acertos; },
      get totalValendo() { return totalValendo; },
      // primeira revisão da fila (para o aviso "Vamos rever o que escapou")
      get ehPrimeiraRevisao() { const it = fila[pos]; return !!it && it.revisao && !fila.slice(0, pos).some(x => x.revisao); },
      // devolve { volta, mostrarCerta }: errar na primeira vez põe a tela no fim da fila; errar de novo na revisão
      // mostra a resposta certa e segue (não volta uma terceira vez)
      registrar(certo) {
        const it = fila[pos];
        if (!it || !valePonto(it.tela) || respondidas.has(pos)) return { volta: false, mostrarCerta: false };
        respondidas.add(pos);
        if (certo) { if (!it.revisao) acertos++; return { volta: false, mostrarCerta: false }; }
        if (it.revisao) return { volta: false, mostrarCerta: true };
        fila.push({ tela: it.tela, i: it.i, revisao: true });
        return { volta: true, mostrarCerta: false };
      },
      avancar() { if (pos < fila.length) pos++; return fila[pos] || null; },
      get fim() { return pos >= fila.length; },
      progresso() { return fila.length ? Math.min(1, pos / fila.length) : 1; },
    };
  }

  /* ------------------------------------------------------------ validação */
  function validarUnidade(u, dados) {
    const erros = [], avisos = [];
    const erro = (onde, m) => erros.push(`${onde}: ${m}`);
    const aviso = (onde, m) => avisos.push(`${onde}: ${m}`);
    const fatos = (dados && dados.fatos) || {};
    const paises = (dados && dados.paises) || {};

    if (!ehObjeto(u)) { erro('arquivo', 'não é um objeto JSON'); return { erros, avisos }; }
    if (!ehObjeto(u.unidade)) erro('unidade', 'falta o bloco "unidade"');
    else {
      if (!ehTexto(u.unidade.id)) erro('unidade.id', 'falta');
      else if (!/^[a-z0-9-]+$/.test(u.unidade.id)) erro('unidade.id', 'use só letras minúsculas sem acento, números e hífen');
      if (!ehTexto(u.unidade.pergunta)) erro('unidade.pergunta', 'falta');
      if (u.unidade.resposta_esperada != null && !ehTexto(u.unidade.resposta_esperada)) erro('unidade.resposta_esperada', 'tem de ser texto');
    }

    const nsCadeia = new Set();
    if (u.cadeia != null && !ehLista(u.cadeia)) erro('cadeia', 'tem de ser uma lista');
    (ehLista(u.cadeia) ? u.cadeia : []).forEach((c, i) => {
      const onde = `cadeia[${i}]`;
      if (!ehObjeto(c)) { erro(onde, 'tem de ser um objeto'); return; }
      if (!ehInteiro(c.n)) erro(onde, '"n" tem de ser um número inteiro'); else nsCadeia.add(c.n);
      if (!ehTexto(c.elo)) erro(onde, 'falta o "elo"');
      const fs = ehLista(c.fatos) ? c.fatos : [];
      if (c.fatos != null && !ehLista(c.fatos)) erro(onde, '"fatos" tem de ser uma lista');
      for (const id of fs) if (!fatos[id]) erro(onde, `fato que não existe em fatos.json: ${id}`);
      validarSimulacao(c.simulacao, onde);
      if (!fs.length && !(ehObjeto(c.simulacao) && ehTexto(c.simulacao.premissa))) erro(onde, 'o elo precisa de um fato ou de uma simulação com premissa');
    });

    function validarSimulacao(s, onde) {
      if (s == null) return;
      if (!ehObjeto(s) || !ehTexto(s.premissa)) erro(onde, '"simulacao" tem de ser null ou { "premissa": "..." }');
    }

    function conferirLugar(nome, onde, soPais) {
      if (soPais) {
        if (!(typeof nome === 'string' && /^[A-Z]{2}$/.test(nome) && paises[nome])) erro(onde, `código de país que não existe em lugares.json: ${JSON.stringify(nome)}`);
        return;
      }
      if (!resolverLugar(nome, dados)) erro(onde, `lugar que não existe em lugares.json nem é código de país: ${JSON.stringify(nome)}`);
    }
    function conferirListaDeLugares(v, onde, soPais) {
      if (v == null) return;
      if (!ehLista(v)) { erro(onde, 'tem de ser uma lista'); return; }
      v.forEach(n => conferirLugar(n, onde, soPais));
    }
    function conferirRota(r, onde) {
      if (r == null) return;
      const rotas = ehLista(r) ? r : [r];
      rotas.forEach((x, i) => {
        const o = ehLista(r) ? `${onde}[${i}]` : onde;
        if (!ehObjeto(x) || !ehLista(x.pontos) || x.pontos.length < 2) { erro(o, 'rota precisa de "pontos" com pelo menos dois lugares'); return; }
        x.pontos.forEach((n, k) => {
          if (ehLista(n)) {
            if (!ehPontoDeDesenho(n)) erro(o, `ponto de desenho tem de ser [longitude, latitude] em graus (veio ${JSON.stringify(n)})`);
            else if (k === 0 || k === x.pontos.length - 1) erro(o, 'a rota começa e termina num lugar com nome; ponto de desenho [lng, lat] só no meio');
          } else conferirLugar(n, o);
        });
        if (x.estilo != null && !['cheia', 'tracejada'].includes(x.estilo)) erro(o, '"estilo" é "cheia" ou "tracejada"');
        if (x.animar != null && typeof x.animar !== 'boolean') erro(o, '"animar" é true ou false');
      });
    }
    // "nomes": lugar (chave, nome ou código de país) ou rótulo livre { "texto", "em": [lng, lat], "tipo": "mar" | "regiao" }
    function conferirNomes(v, onde) {
      if (v == null) return;
      if (!ehLista(v)) { erro(onde, 'tem de ser uma lista'); return; }
      const vistos = new Set();
      v.forEach((n, i) => {
        const o = `${onde}[${i}]`;
        if (typeof n === 'string') conferirLugar(n, o);
        else if (ehObjeto(n)) {
          const extras = Object.keys(n).filter(k => !['texto', 'em', 'tipo'].includes(k));
          if (extras.length) erro(o, `campo que o rótulo livre não usa: ${extras.join(', ')} (use "texto", "em" e "tipo")`);
          if (!ehTexto(n.texto)) erro(o, 'rótulo livre precisa de "texto"');
          else if (n.texto.length > MAX_NOME) erro(o, `"texto" com ${n.texto.length} caracteres (máximo ${MAX_NOME})`);
          if (!ehPontoDeDesenho(n.em)) erro(o, `"em" tem de ser [longitude, latitude] em graus, com longitude de -180 a 360 e latitude de -85 a 85 (veio ${JSON.stringify(n.em)})`);
          if (n.tipo != null && !TIPOS_DE_NOME.includes(n.tipo)) erro(o, `"tipo" é "mar" ou "regiao" (veio ${JSON.stringify(n.tipo)})`);
        } else erro(o, 'cada nome é um lugar (texto) ou um rótulo livre { "texto", "em": [lng, lat], "tipo" }');
        const r = resolverNome(n, dados);
        if (r) { if (vistos.has(r.id)) aviso(o, `nome repetido: ${r.texto}`); vistos.add(r.id); }
      });
    }
    function conferirCamada(m, onde) {
      if (!ehObjeto(m)) return;
      conferirListaDeLugares(m.foco, `${onde}.foco`);
      if (m.caixa != null) {
        const c = m.caixa;
        const ok = ehLista(c) && c.length === 4 && c.every(v => typeof v === 'number' && isFinite(v))
          && c[0] < c[2] && c[1] < c[3] && c[1] >= -90 && c[3] <= 90 && c[0] >= -180 && c[2] <= 360;
        if (!ok) erro(`${onde}.caixa`, 'tem de ser [oeste, sul, leste, norte] em graus, com oeste < leste e sul < norte');
      }
      conferirListaDeLugares(m.marcar, `${onde}.marcar`);
      conferirListaDeLugares(m.fechado, `${onde}.fechado`);
      conferirListaDeLugares(m.acender, `${onde}.acender`, true);
      conferirListaDeLugares(m.apagar, `${onde}.apagar`, true);
      conferirRota(m.rota, `${onde}.rota`);
      conferirNomes(m.nomes, `${onde}.nomes`);
      if (m.numero != null) {
        const n = m.numero, o = `${onde}.numero`;
        if (!ehObjeto(n)) erro(o, 'tem de ser um objeto');
        else {
          conferirLugar(n.lugar, o);
          if (typeof n.valor !== 'number') erro(o, '"valor" tem de ser um número');
          const sim = n.simulacao != null;
          if (sim && n.fato != null) erro(o, 'o número vem de um "fato" ou de uma "simulacao", não dos dois');
          if (sim) { if (!ehObjeto(n.simulacao) || !ehTexto(n.simulacao.premissa)) erro(o, '"simulacao" do número tem de ser { "premissa": "..." }'); }
          else if (!ehTexto(n.fato) || !fatos[n.fato]) erro(o, `"fato" tem de ser um fato de fatos.json, ou o número leva "simulacao" (veio ${JSON.stringify(n.fato)})`);
          else if (fatos[n.fato].valor !== n.valor) erro(o, `o número (${n.valor}) não é o valor do fato ${n.fato} (${fatos[n.fato].valor})`);
          if (n.sufixo != null && typeof n.sufixo !== 'string') erro(o, '"sufixo" tem de ser texto');
        }
      }
    }

    function validarTela(t, onde, contexto) {
      if (!ehObjeto(t)) { erro(onde, 'tela tem de ser um objeto'); return; }
      if (!TIPOS.includes(t.tipo)) erro(onde, `tipo desconhecido: ${JSON.stringify(t.tipo)} (o tocador mostra uma caixa cinza)`);
      if (t.tipo === 'fala' && contexto !== 'cena') erro(onde, 'tela "fala" só vale na cena');
      if (t.quem != null && !QUEM.includes(t.quem)) erro(onde, `"quem" é "rumo", "lia" ou null (veio ${JSON.stringify(t.quem)})`);
      if (t.fala != null && typeof t.fala !== 'string') erro(onde, '"fala" tem de ser texto');
      if (typeof t.fala === 'string' && t.fala.length > MAX_FALA) erro(onde, `fala com ${t.fala.length} caracteres (máximo ${MAX_FALA})`);
      if (!ehTexto(t.fala)) aviso(onde, 'tela sem fala');
      if (!ehTexto(t.descoberta)) erro(onde, 'falta a "descoberta"');
      if (!ehObjeto(t.mapa) || !ehTexto(t.mapa.lugar)) erro(onde, 'falta "mapa.lugar"');
      else if (!resolverLugar(t.mapa.lugar, dados)) aviso(onde, `o tocador não conhece o lugar "${t.mapa.lugar}": enquadra pelos campos de máquina ou mostra o mundo`);
      if (ehObjeto(t.mapa) && t.mapa.descricao != null && !ehTexto(t.mapa.descricao)) erro(onde, '"mapa.descricao" tem de ser texto');
      if (ehObjeto(t.mapa) && !temCamposDeMaquina(t.mapa)) aviso(onde, 'mapa sem campos de máquina: toca como rascunho (caixa cinza com "mapa.mostra")');

      const fs = t.fatos == null ? [] : t.fatos;
      if (!ehLista(fs)) erro(onde, '"fatos" tem de ser uma lista');
      else for (const id of fs) if (!fatos[id]) erro(onde, `fato que não existe em fatos.json: ${id}`);
      validarSimulacao(t.simulacao, onde);
      const temSim = ehObjeto(t.simulacao) && ehTexto(t.simulacao.premissa);
      if (!(ehLista(fs) && fs.length) && !temSim) erro(onde, 'a tela precisa de pelo menos um fato ou de uma simulação com premissa');

      if (ehLista(t.opcoes) && t.opcoes.length > 4) erro(onde, `${t.opcoes.length} opções (máximo 4)`);
      if (VALEM_PONTO.includes(t.tipo) && !ehTexto(t.se_errar)) erro(onde, 'falta "se_errar"');
      if (TIPOS.includes(t.tipo) && !jogavel(t)) {
        const o = {
          'escolha': '"opcoes" com 2 a 4 textos e "certa" com o índice (começa em 0)',
          'aconteceu': '"quando", "manchete", "opcoes" com 2 a 4 textos e "certa" com o índice (começa em 0)',
          'palpite': '"opcoes" com 2 a 4 textos e "certa" com o índice da resposta (começa em 0)',
          'ordenar': '"opcoes" com 3 ou 4 peças e "certa" com os índices na ordem certa, como [2, 0, 1]',
          'conclusao': `"frase" com uma lacuna "${LACUNA}" por grupo, "opcoes" com um grupo de 2 a 4 peças por lacuna e "certa" com o índice certo de cada grupo`,
          'tocar-no-mapa': '"mapa.alvo" e "mapa.candidatos" (2 a 4 lugares, o alvo entre eles)',
          'comparar': '"mapa.estados" com dois estados, cada um com "rotulo"',
        }[t.tipo];
        erro(onde, `tela "${t.tipo}" incompleta: precisa de ${o}`);
      }
      if (t.tipo === 'aconteceu') {
        if (!ehTexto(t.quando)) erro(onde, 'falta "quando" (a data do fato, como "Março de 2021")');
        else if (t.quando.length > MAX_QUANDO) erro(onde, `"quando" com ${t.quando.length} caracteres (máximo ${MAX_QUANDO})`);
        if (!ehTexto(t.manchete)) erro(onde, 'falta "manchete" (a frase curta do fato)');
        else if (t.manchete.length > MAX_MANCHETE) erro(onde, `"manchete" com ${t.manchete.length} caracteres (máximo ${MAX_MANCHETE})`);
        if (!(ehLista(fs) && fs.length)) erro(onde, 'tela "aconteceu" precisa de pelo menos um fato em "fatos" (a manchete se apoia no primeiro; simulação não basta)');
      } else {
        if (t.quando != null) aviso(onde, '"quando" só é usado em "aconteceu"');
        if (t.manchete != null) aviso(onde, '"manchete" só é usado em "aconteceu"');
      }
      if (t.tipo === 'tocar-no-mapa' && ehObjeto(t.mapa) && ehLista(t.mapa.candidatos)) {
        // os pontos de tocar ficam sem nome até a resposta: nenhum candidato pode aparecer em "nomes"
        const cand = t.mapa.candidatos.map(c => resolverLugar(c, dados)).filter(Boolean);
        const ids = new Set(cand.map(c => c.id)), textos = new Set(cand.map(c => normalizar(c.nome)));
        const camadas = [['mapa', t.mapa], ['mapa.depois', t.mapa.depois]].concat((ehLista(t.mapa.estados) ? t.mapa.estados : []).map((e, i) => [`mapa.estados[${i}]`, e]));
        for (const [nome, c] of camadas) {
          if (!ehObjeto(c) || !ehLista(c.nomes)) continue;
          for (const n of c.nomes) {
            const r = resolverNome(n, dados);
            if (r && (ids.has(r.id) || textos.has(normalizar(r.texto)))) erro(`${onde}.${nome}.nomes`, `"${r.texto}" é candidato de tocar-no-mapa: os pontos ficam sem nome até a resposta`);
          }
        }
      }
      if (ehObjeto(t.mapa)) {
        conferirCamada(t.mapa, `${onde}.mapa`);
        if (t.mapa.alvo != null) conferirLugar(t.mapa.alvo, `${onde}.mapa.alvo`);
        conferirListaDeLugares(t.mapa.candidatos, `${onde}.mapa.candidatos`);
        if (t.mapa.depois != null) {
          if (!ehObjeto(t.mapa.depois)) erro(`${onde}.mapa.depois`, 'tem de ser um objeto');
          else conferirCamada(t.mapa.depois, `${onde}.mapa.depois`);
          if (!['palpite', 'animacao'].includes(t.tipo)) aviso(onde, '"mapa.depois" só é usado em "palpite" e "animacao"');
        }
        if (ehLista(t.mapa.estados)) t.mapa.estados.forEach((e, i) => conferirCamada(e, `${onde}.mapa.estados[${i}]`));
      }
      if (t.imagem != null) conferirImagem(t, `${onde}.imagem`);
    }

    // "imagem": id de img/creditos.json (conferido quando dados.imagens vem, como no validador), "quando", "foco" e "zoom"
    function conferirImagem(t, o) {
      const im = t.imagem;
      if (!ehObjeto(im)) { erro(o, 'tem de ser { "id": "...", "quando": "antes" | "depois", "foco": [x, y], "zoom": 1 }'); return; }
      const extras = Object.keys(im).filter(k => !['id', 'quando', 'foco', 'zoom'].includes(k));
      if (extras.length) aviso(o, `campo que a imagem não usa: ${extras.join(', ')} (use "id", "quando", "foco" e "zoom")`);
      if (!ehTexto(im.id)) erro(o, '"id" tem de ser o id de uma imagem de img/creditos.json');
      else if (dados && ehObjeto(dados.imagens)) {
        const ficha = dados.imagens[im.id.trim()];
        if (!ficha) erro(o, `imagem que não existe em img/creditos.json: ${JSON.stringify(im.id)}`);
        else if (ficha.arquivoExiste === false) erro(o, `o arquivo da imagem ${im.id} (${JSON.stringify(ficha.arquivo)}) não está em img/`);
      }
      const quando = im.quando == null ? 'antes' : im.quando;
      const quandoOk = quando === 'antes' || quando === 'depois';
      if (!quandoOk) erro(o, `"quando" é "antes" ou "depois" (veio ${JSON.stringify(im.quando)})`);
      if (im.foco != null && !ehFoco(im.foco)) erro(o, `"foco" tem de ser [x, y], dois números de 0 a 1 (veio ${JSON.stringify(im.foco)})`);
      if (im.zoom != null && !ehZoom(im.zoom)) erro(o, `"zoom" tem de ser um número de 1 a 3 (veio ${JSON.stringify(im.zoom)})`);
      if (!TIPOS.includes(t.tipo)) return;
      if (t.tipo === 'comparar') erro(o, 'tela "comparar" não leva imagem');
      else if (quandoOk && quando === 'antes' && !IMAGEM_ANTES.includes(t.tipo)) {
        erro(o, `imagem "antes" (o padrão) não vale em "${t.tipo}": a foto cobriria o mapa em que a pessoa responde (use "depois")`);
      } else if (quandoOk && quando === 'depois' && !IMAGEM_DEPOIS.includes(t.tipo)) {
        erro(o, `imagem "depois" não vale em "${t.tipo}": a tela não tem resposta (use "antes")`);
      }
    }

    function validarSequencia(telas, onde, contexto) {
      telas.forEach((t, i) => validarTela(t, `${onde}.telas[${i}]`, contexto));
    }
    function semFalasSeguidas(telas, onde) {
      for (let i = 1; i < telas.length; i++) {
        if (telas[i] && telas[i - 1] && telas[i].tipo === 'fala' && telas[i - 1].tipo === 'fala') erro(onde, `duas telas "fala" seguidas (${i - 1} e ${i})`);
      }
    }

    function conferirObjetivo(v, onde) {
      if (v == null) return;
      if (!ehTexto(v)) erro(onde, 'tem de ser texto');
      else if (v.length > MAX_OBJETIVO) erro(onde, `${v.length} caracteres (máximo ${MAX_OBJETIVO})`);
    }
    // abertura de cada parte: { "fala": "...", "mapa": { ...campos de máquina... } }, tudo opcional
    if (ehObjeto(u.unidade) && u.unidade.abertura != null) {
      const ab = u.unidade.abertura, onde = 'unidade.abertura';
      if (!ehObjeto(ab)) erro(onde, 'tem de ser um objeto { "fala": "...", "mapa": { ... } }');
      else {
        if (ab.fala != null && !ehTexto(ab.fala)) erro(`${onde}.fala`, 'tem de ser texto');
        else if (typeof ab.fala === 'string' && ab.fala.length > MAX_FALA) erro(`${onde}.fala`, `${ab.fala.length} caracteres (máximo ${MAX_FALA})`);
        if (ab.mapa != null) {
          if (!ehObjeto(ab.mapa)) erro(`${onde}.mapa`, 'tem de ser um objeto');
          else {
            if (ab.mapa.lugar != null && !resolverLugar(ab.mapa.lugar, dados)) aviso(`${onde}.mapa`, `o tocador não conhece o lugar "${ab.mapa.lugar}"`);
            for (const c of ['alvo', 'candidatos', 'estados', 'depois']) if (ab.mapa[c] != null) aviso(`${onde}.mapa`, `"${c}" não é usado na abertura`);
            conferirCamada(ab.mapa, `${onde}.mapa`);
          }
        }
      }
    }

    if (!ehLista(u.licoes)) erro('licoes', 'tem de ser uma lista');
    const idsLicao = new Set();
    (ehLista(u.licoes) ? u.licoes : []).forEach((l, i) => {
      const onde = `licoes[${i}]`;
      if (!ehObjeto(l)) { erro(onde, 'tem de ser um objeto'); return; }
      if (!ehTexto(l.id)) erro(onde, 'falta o "id"');
      else if (idsLicao.has(l.id)) erro(onde, `id repetido: ${l.id}`);
      else if (/^cena/.test(l.id)) erro(onde, 'o id de lição não pode começar com "cena"');
      else idsLicao.add(l.id);
      if (!ehTexto(l.titulo)) erro(onde, 'falta o "titulo"');
      conferirObjetivo(l.objetivo, `${onde}.objetivo`);
      if (!DISCIPLINAS.includes(l.disciplina)) erro(onde, `"disciplina" é uma de ${DISCIPLINAS.join(', ')} (veio ${JSON.stringify(l.disciplina)})`);
      if (l.elos != null) {
        if (!ehLista(l.elos)) erro(onde, '"elos" tem de ser uma lista');
        else for (const n of l.elos) if (!nsCadeia.has(n)) aviso(onde, `elo ${n} não está na "cadeia"`);
      }
      if (!ehLista(l.telas) || !l.telas.length) { erro(onde, 'a lição precisa de telas'); return; }
      validarSequencia(l.telas, onde, 'licao');
    });

    if (u.cena != null) {
      if (!ehObjeto(u.cena)) erro('cena', 'tem de ser um objeto');
      else {
        const ab = u.cena.aberturas == null ? {} : u.cena.aberturas;
        const telas = u.cena.telas == null ? [] : u.cena.telas;
        if (!ehObjeto(ab)) erro('cena.aberturas', 'tem de ser um objeto { "A": [...], "B": [...] }');
        conferirObjetivo(u.cena.objetivo, 'cena.objetivo');
        if (!ehLista(telas)) erro('cena.telas', 'tem de ser uma lista');
        if (ehObjeto(ab)) {
          for (const [k, lista] of Object.entries(ab)) {
            if (!/^[A-Z]$/.test(k)) erro('cena.aberturas', `abertura com nome inválido: ${k} (use uma letra maiúscula)`);
            if (!ehLista(lista)) { erro(`cena.aberturas.${k}`, 'tem de ser uma lista'); continue; }
            validarSequencia(lista, `cena.aberturas.${k}`, 'cena');
            if (ehLista(telas)) semFalasSeguidas(lista.concat(telas), `cena.aberturas.${k} + cena.telas`);
          }
        }
        if (ehLista(telas)) {
          validarSequencia(telas, 'cena', 'cena');
          semFalasSeguidas(telas, 'cena.telas');
        }
      }
    }
    if (!partes(u).length) erro('unidade', 'nenhuma parte com telas');
    return { erros, avisos };
  }

  raiz.LabNucleo = Object.freeze({
    TIPOS, VALEM_PONTO, DISCIPLINAS, MAX_FALA, MAX_OBJETIVO, MAX_QUANDO, MAX_MANCHETE, LACUNA, CAMPOS_MAQUINA, IMAGEM_ANTES, IMAGEM_DEPOIS,
    normalizar, resolverLugar, resolverNome, ehPontoDeDesenho, temCamposDeMaquina, jogavel, valePonto, imagemDaTela, conferirResposta,
    partes, acharParte, criarSessao, validarUnidade,
  });
})(typeof window !== 'undefined' ? window : globalThis);
