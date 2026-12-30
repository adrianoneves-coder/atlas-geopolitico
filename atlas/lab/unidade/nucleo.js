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
 *   problemasDoGrafico(tela)     -> { erros, avisos } do campo "grafico" (formato e combinação com o tipo da tela)
 *   graficoDaTela(tela)          -> o gráfico normalizado (linha ou partes), ou null (sem gráfico ou com erro)
 *   graficoTocavel(tela)         -> true para "tocar-no-mapa" que se responde num ponto do gráfico de linha
 *   problemasDoCatalogo(cat)     -> { erros, arquivos } de arte/palco.json: o que está errado nele e os arquivos que ele usa
 *   problemasDoPalco(tela, cat)  -> { erros, avisos } do campo "palco" (cat = arte/palco.json, o catálogo de cenários, poses e peças)
 *   palcoDaTela(tela, cat)       -> o palco normalizado { cenario, personagens, pecas, descricao }, ou null (sem palco ou com erro)
 *   problemasDaVinheta(tela, cat) -> { erros, avisos } do campo "vinheta" (cat = LabVinhetas.catalogo, de vinhetas.js)
 *   vinhetaDaTela(tela, cat)     -> a vinheta normalizada { nome, descricao, p: os parâmetros }, ou null (sem vinheta ou com erro);
 *                                   na vinheta de paradas ("caminho"), p.nomes traz o nome de cada parada ("rotulos" ou as opções)
 *   problemasDaAbertura(ab, tipo, dados) -> { erros, avisos } do campo "abertura" da parte (tipo = 'licao' | 'cena')
 *   aberturaDaParte(parte, dados) -> a ilustração da abertura { vinheta, palco }, um dos dois (o outro null), ou null
 *   resolverNome(v, dados)       -> um item de "mapa.nomes": { id, texto, lat, lng, tipo: 'pais' | 'lugar' | 'mar' | 'regiao' } ou null
 *   partes(unidade)              -> [{ id, tipo: 'licao' | 'cena', titulo, subtitulo, objetivo, abertura, telas }]
 *   partesDaTrilha(unidade)      -> as partes que a trilha toca, na ordem: as lições e uma cena só (a primeira abertura)
 *   acharParte(unidade, id)      -> a parte pedida no endereço (l1, cena-A, cena-B, cena) ou null
 *   criarSessao(telas)           -> a fila de uma parte, com o erro voltando no fim (ver abaixo)
 *   conferirResposta(tela, resp) -> true | false
 *   validarUnidade(u, dados)     -> { erros: [], avisos: [] }
 *   dados = { fatos: { id: fato }, lugares: { chave: lugar }, paises: { A2: país }, imagens?: { id: ficha de img/creditos.json }, palco?: arte/palco.json,
 *             vinhetas?: LabVinhetas.catalogo }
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
  // campo "grafico" da tela (linha ou partes): onde cada "quando" vale. "antes" ocupa o palco do mapa a tela toda; em
  // "tocar-no-mapa", só a linha com "alvo" e "candidatos" (a pessoa toca num ponto da série). "depois" entra por cima
  // do mapa depois da resposta, como a foto. "comparar" não leva gráfico.
  const TIPOS_GRAFICO = ['linha', 'partes'];
  const GRAFICO_ANTES = ['tocar-no-mapa', 'escolha', 'aconteceu', 'palpite', 'ordenar', 'conclusao', 'fala'];
  const GRAFICO_DEPOIS = ['tocar-no-mapa', 'escolha', 'aconteceu', 'palpite', 'ordenar', 'conclusao', 'animacao'];
  const MAX_TITULO_GRAFICO = 60;
  const MAX_UNIDADE_GRAFICO = 50;
  const MAX_NOTA_GRAFICO = 140;
  const MAX_ROTULO_DESTAQUE = 24;
  const MAX_NOME_PARTE = 30;
  const MAX_PARTES = 6;
  const MAX_DESTAQUES = 3;
  const MIN_SERIE = 2, MAX_SERIE = 60;
  // dois pontos tocáveis da linha ficam a pelo menos 1/5 da largura do traçado um do outro: num celular de 320 px
  // (traçado de uns 260 px), são uns 52 px, e cada um tem os 44 px de toque sem cobrir o vizinho
  const SEPARACAO_TOQUE = 1 / 5;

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
        // palpite "livre": pergunta sobre a própria pessoa, sem resposta certa ("certa" fica de fora ou é null)
        if (t.tipo === 'palpite' && t.livre === true) return ehLista(op) && op.length >= 2 && op.length <= 4 && op.every(ehTexto) && t.certa == null;
        return ehLista(op) && op.length >= 2 && op.length <= 4 && op.every(ehTexto) && ehInteiro(t.certa) && t.certa >= 0 && t.certa < op.length;
      case 'ordenar':
        return ehLista(op) && op.length >= 3 && op.length <= 4 && op.every(ehTexto) && ehPermutacao(t.certa, op.length);
      case 'conclusao':
        return ehLista(op) && op.length >= 1 && contarLacunas(t.frase) === op.length
          && op.every(g => ehLista(g) && g.length >= 2 && g.length <= 4 && g.every(ehTexto))
          && ehLista(t.certa) && t.certa.length === op.length && t.certa.every((c, i) => ehInteiro(c) && c >= 0 && c < op[i].length);
      case 'tocar-no-mapa':
        // com gráfico de linha "antes", a pessoa toca num ponto da série (grafico.alvo e grafico.candidatos)
        if (graficoTocavel(t)) return true;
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

  /* ------------------------------------------------------------ gráfico da tela
   * "grafico": { "tipo": "linha" | "partes", "quando": "antes" | "depois" (padrão "antes"), "titulo", "unidade",
   *   "nota"?, "fonte": { "nome", "detalhe"?, "ano", "url", "lido_em"? }, e
   *   linha:  "serie": [{ "ano", "valor" }] (anos inteiros em ordem crescente), "destaques"?: [{ "ano", "rotulo"? }]
   *           (até 3), e só em "tocar-no-mapa" com "antes": "alvo" (um ano) e "candidatos" (2 a 4 anos da série)
   *   partes: "partes": [{ "nome", "valor" } | { "nome", "diferenca": true }] (2 a 6), "total"? (o todo; obrigatório
   *           com uma parte por diferença, que o tocador calcula: total menos a soma das outras)
   * problemasDoGrafico(t) -> { erros, avisos }: o que está errado no campo (e na combinação com o tipo da tela).
   * graficoDaTela(t)      -> o gráfico pronto para desenhar (com "casas", as casas decimais dos números, e o valor da
   *                          parte por diferença já calculado) ou null (sem gráfico, ou com algum erro). */
  const ehAno = v => ehInteiro(v) && v >= 1800 && v <= 2200;
  const ehNumero = v => typeof v === 'number' && isFinite(v);
  const casasDe = v => { const s = String(v); const i = s.indexOf('.'); return i < 0 || /e/i.test(s) ? 0 : s.length - i - 1; };
  const textoAte = (v, max) => ehTexto(v) && v.trim().length <= max;
  function problemasDoGrafico(t) {
    const erros = [], avisos = [];
    const g = ehObjeto(t) ? t.grafico : null;
    if (!ehObjeto(g)) { erros.push('tem de ser { "tipo": "linha" | "partes", "quando", "titulo", "unidade", "fonte", ... }'); return { erros, avisos }; }
    const conhecidos = ['tipo', 'quando', 'titulo', 'unidade', 'nota', 'fonte'].concat(g.tipo === 'linha' ? ['serie', 'destaques', 'alvo', 'candidatos'] : g.tipo === 'partes' ? ['partes', 'total'] : []);
    const extras = Object.keys(g).filter(k => !conhecidos.includes(k));
    if (extras.length) avisos.push(`campo que o gráfico "${g.tipo}" não usa: ${extras.join(', ')}`);
    if (!TIPOS_GRAFICO.includes(g.tipo)) erros.push(`"tipo" é "linha" ou "partes" (veio ${JSON.stringify(g.tipo)})`);
    const quando = g.quando == null ? 'antes' : g.quando;
    const quandoOk = quando === 'antes' || quando === 'depois';
    if (!quandoOk) erros.push(`"quando" é "antes" ou "depois" (veio ${JSON.stringify(g.quando)})`);
    if (!ehTexto(g.titulo)) erros.push('falta o "titulo" (curto, até 60 caracteres)');
    else if (g.titulo.trim().length > MAX_TITULO_GRAFICO) erros.push(`"titulo" com ${g.titulo.trim().length} caracteres (máximo ${MAX_TITULO_GRAFICO})`);
    if (!ehTexto(g.unidade)) erros.push('falta a "unidade" (como "dólares por barril")');
    else if (g.unidade.trim().length > MAX_UNIDADE_GRAFICO) erros.push(`"unidade" com ${g.unidade.trim().length} caracteres (máximo ${MAX_UNIDADE_GRAFICO})`);
    if (g.nota != null && !textoAte(g.nota, MAX_NOTA_GRAFICO)) erros.push(`"nota" tem de ser texto de até ${MAX_NOTA_GRAFICO} caracteres`);
    // fonte: obrigatória, com nome, ano e endereço
    const f = g.fonte;
    if (!ehObjeto(f)) erros.push('falta a "fonte": { "nome", "ano", "url" } (todo número mostrado leva fonte e ano)');
    else {
      if (!ehTexto(f.nome)) erros.push('"fonte.nome" falta');
      else if (f.nome.trim().length > 40) erros.push(`"fonte.nome" com ${f.nome.trim().length} caracteres (máximo 40; o nome longo vai em "fonte.detalhe")`);
      if (f.detalhe != null && !textoAte(f.detalhe, 120)) erros.push('"fonte.detalhe" tem de ser texto de até 120 caracteres');
      if (!(ehAno(f.ano) || textoAte(f.ano, 20))) erros.push(`"fonte.ano" é o ano do dado: um ano (2025) ou um texto curto ("2010 a 2025") (veio ${JSON.stringify(f.ano)})`);
      if (!(typeof f.url === 'string' && /^https:\/\/\S+$/.test(f.url))) erros.push(`"fonte.url" tem de ser um endereço https:// (veio ${JSON.stringify(f.url)})`);
      if (f.lido_em != null && !(typeof f.lido_em === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f.lido_em))) erros.push('"fonte.lido_em" é a data da leitura, AAAA-MM-DD');
    }
    if (g.tipo === 'linha') {
      const s = g.serie;
      let anosOk = false;
      if (!ehLista(s) || s.length < MIN_SERIE || s.length > MAX_SERIE) erros.push(`"serie" tem de ser uma lista de ${MIN_SERIE} a ${MAX_SERIE} pontos { "ano", "valor" }`);
      else {
        let ok = true;
        s.forEach((p, i) => {
          if (!ehObjeto(p) || !ehAno(p.ano) || !ehNumero(p.valor)) { ok = false; erros.push(`"serie[${i}]" tem de ser { "ano": inteiro, "valor": número } (veio ${JSON.stringify(p)})`); }
        });
        if (ok) {
          for (let i = 1; i < s.length; i++) {
            if (s[i].ano <= s[i - 1].ano) { ok = false; erros.push(`"serie": os anos vão em ordem crescente, sem repetir (${s[i - 1].ano} vem antes de ${s[i].ano})`); break; }
          }
        }
        anosOk = ok;
      }
      const anos = anosOk ? s.map(p => p.ano) : [];
      if (g.destaques != null) {
        if (!ehLista(g.destaques) || g.destaques.length > MAX_DESTAQUES) erros.push(`"destaques" tem de ser uma lista de até ${MAX_DESTAQUES} { "ano", "rotulo" }`);
        else {
          const vistos = new Set();
          g.destaques.forEach((d, i) => {
            const o = `"destaques[${i}]"`;
            if (!ehObjeto(d) || !ehAno(d.ano)) { erros.push(`${o} tem de ser { "ano", "rotulo" } com um ano da série`); return; }
            if (anosOk && !anos.includes(d.ano)) erros.push(`${o}: o ano ${d.ano} não está na série`);
            if (vistos.has(d.ano)) erros.push(`${o}: ano repetido (${d.ano})`);
            vistos.add(d.ano);
            if (d.rotulo != null && !textoAte(d.rotulo, MAX_ROTULO_DESTAQUE)) erros.push(`${o}: "rotulo" tem de ser texto de até ${MAX_ROTULO_DESTAQUE} caracteres (o número o tocador escreve sozinho)`);
            else if (typeof d.rotulo === 'string' && /\d/.test(d.rotulo)) erros.push(`${o}: "rotulo" sem número (o ano e o valor o tocador escreve sozinho, da série)`);
          });
        }
      }
      const temToque = g.alvo != null || g.candidatos != null;
      if (temToque) {
        const c = g.candidatos;
        if (!ehLista(c) || c.length < 2 || c.length > 4 || !c.every(ehAno) || new Set(c).size !== c.length) erros.push('"candidatos" tem de ser uma lista de 2 a 4 anos diferentes da série');
        else {
          if (anosOk) {
            for (const a of c) if (!anos.includes(a)) erros.push(`"candidatos": o ano ${a} não está na série`);
            const vao = anos[anos.length - 1] - anos[0];
            const ord = c.slice().sort((a, b) => a - b);
            for (let i = 1; i < ord.length; i++) {
              if (vao > 0 && (ord[i] - ord[i - 1]) / vao < SEPARACAO_TOQUE) {
                erros.push(`"candidatos": ${ord[i - 1]} e ${ord[i]} ficam perto demais para tocar no celular (deixe pelo menos ${Math.ceil(vao * SEPARACAO_TOQUE)} anos entre dois candidatos)`);
              }
            }
          }
          if (!c.includes(g.alvo)) erros.push(`"alvo" tem de ser um dos "candidatos" (veio ${JSON.stringify(g.alvo)})`);
        }
      }
      if (ehObjeto(t) && TIPOS.includes(t.tipo) && quandoOk) {
        if (t.tipo === 'tocar-no-mapa' && quando === 'antes' && !temToque) erros.push('gráfico "antes" em "tocar-no-mapa" precisa de "alvo" e "candidatos": a pessoa responde tocando num ponto da série');
        if (temToque && !(t.tipo === 'tocar-no-mapa' && quando === 'antes')) erros.push('"alvo" e "candidatos" do gráfico só valem em "tocar-no-mapa" com "quando": "antes"');
      }
    } else if (g.tipo === 'partes') {
      const ps = g.partes;
      const total = g.total;
      if (total != null && !(ehNumero(total) && total > 0)) erros.push('"total" tem de ser um número maior que zero');
      if (!ehLista(ps) || ps.length < 2 || ps.length > MAX_PARTES) erros.push(`"partes" tem de ser uma lista de 2 a ${MAX_PARTES} { "nome", "valor" }`);
      else {
        let soma = 0, porDiferenca = 0, ok = true;
        const nomes = new Set();
        ps.forEach((p, i) => {
          const o = `"partes[${i}]"`;
          if (!ehObjeto(p)) { ok = false; erros.push(`${o} tem de ser { "nome", "valor" }`); return; }
          if (!ehTexto(p.nome)) erros.push(`${o}: falta o "nome"`);
          else if (p.nome.trim().length > MAX_NOME_PARTE) erros.push(`${o}: "nome" com ${p.nome.trim().length} caracteres (máximo ${MAX_NOME_PARTE})`);
          else if (nomes.has(normalizar(p.nome))) erros.push(`${o}: nome repetido (${p.nome})`);
          else nomes.add(normalizar(p.nome));
          if (p.diferenca === true) {
            porDiferenca++;
            if (p.valor != null) erros.push(`${o}: parte por diferença não leva "valor" (o tocador calcula: "total" menos a soma das outras)`);
          } else {
            if (p.diferenca != null) erros.push(`${o}: "diferenca" é true ou fica de fora`);
            if (!(ehNumero(p.valor) && p.valor > 0)) { ok = false; erros.push(`${o}: "valor" tem de ser um número maior que zero`); }
            else soma += p.valor;
          }
        });
        if (porDiferenca > 1) erros.push('só uma parte pode ser calculada por diferença');
        if (porDiferenca && total == null) erros.push('parte por diferença precisa de "total" (o todo de onde se tira a diferença)');
        if (ok && ehNumero(total) && total > 0) {
          const casas = Math.max(casasDe(total), ...ps.filter(p => ehObjeto(p) && ehNumero(p.valor)).map(p => casasDe(p.valor)));
          const resto = Math.round((total - soma) * 10 ** casas) / 10 ** casas;
          if (resto < 0) erros.push(`a soma das partes (${soma}) passa do "total" (${total})`);
          else if (porDiferenca && resto <= 0) erros.push(`a parte por diferença ficaria em ${resto}: o "total" (${total}) tem de passar da soma das outras (${soma})`);
        }
      }
    }
    if (ehObjeto(t) && TIPOS.includes(t.tipo) && quandoOk && TIPOS_GRAFICO.includes(g.tipo)) {
      if (t.tipo === 'comparar') erros.push('tela "comparar" não leva gráfico');
      else if (quando === 'antes' && !GRAFICO_ANTES.includes(t.tipo)) erros.push(`gráfico "antes" não vale em "${t.tipo}": ele cobriria o mapa que se mexe (use "depois")`);
      else if (quando === 'antes' && t.tipo === 'tocar-no-mapa' && g.tipo !== 'linha') erros.push('em "tocar-no-mapa", o gráfico "antes" é só o de linha (a pessoa toca num ponto da série)');
      else if (quando === 'depois' && !GRAFICO_DEPOIS.includes(t.tipo)) erros.push(`gráfico "depois" não vale em "${t.tipo}": a tela não tem resposta (use "antes")`);
    }
    return { erros, avisos };
  }
  function graficoDaTela(t) {
    if (!ehObjeto(t) || t.grafico == null) return null;
    if (problemasDoGrafico(t).erros.length) return null;
    const g = t.grafico, f = g.fonte;
    const out = {
      tipo: g.tipo, quando: g.quando == null ? 'antes' : g.quando, titulo: g.titulo.trim(), unidade: g.unidade.trim(),
      nota: ehTexto(g.nota) ? g.nota.trim() : null,
      fonte: { nome: f.nome.trim(), detalhe: ehTexto(f.detalhe) ? f.detalhe.trim() : null, ano: typeof f.ano === 'string' ? f.ano.trim() : f.ano, url: f.url, lido_em: f.lido_em || null },
    };
    if (g.tipo === 'linha') {
      out.serie = g.serie.map(p => ({ ano: p.ano, valor: p.valor }));
      out.casas = Math.max(...out.serie.map(p => casasDe(p.valor)));
      out.destaques = (ehLista(g.destaques) ? g.destaques : []).map(d => ({ ano: d.ano, valor: out.serie.find(p => p.ano === d.ano).valor, rotulo: ehTexto(d.rotulo) ? d.rotulo.trim() : null }));
      out.alvo = g.alvo != null ? g.alvo : null;
      out.candidatos = ehLista(g.candidatos) ? g.candidatos.slice() : null;
    } else {
      const total = ehNumero(g.total) ? g.total : null;
      const medidas = g.partes.filter(p => p.diferenca !== true);
      out.casas = Math.max(total == null ? 0 : casasDe(total), ...medidas.map(p => casasDe(p.valor)));
      const soma = medidas.reduce((s, p) => s + p.valor, 0);
      const k = 10 ** out.casas;
      out.total = total;
      out.casasTotal = total == null ? 0 : casasDe(total);   // o total escrito como no arquivo (100, não 100,0)
      out.partes = g.partes.map(p => p.diferenca === true
        ? { nome: p.nome.trim(), valor: Math.round((total - soma) * k) / k, diferenca: true }
        : { nome: p.nome.trim(), valor: p.valor, diferenca: false });
    }
    return out;
  }
  // a tela "tocar-no-mapa" que se responde no gráfico de linha (e não no mapa)
  function graficoTocavel(t) {
    if (!ehObjeto(t) || t.tipo !== 'tocar-no-mapa' || !ehObjeto(t.grafico)) return false;
    const g = graficoDaTela(t);
    return !!g && g.quando === 'antes' && g.alvo != null;
  }

  /* ------------------------------------------------------------ palco de arte da tela (só na cena)
   * "palco": { "cenario", "personagens"?: [{ "quem", "x"?, "pose"? }],
   *   "pecas"?: [{ "peca", "para", "de"?, "quando"?: "inicio" | "certo", "duracao"? (ms), "espelhar"? }], "descricao"? }
   * "para" e "de" são { "x", "y" } de 0 a 100 (% do palco; y é a base da peça) ou "esquerda" / "direita" (fora do palco).
   * O catálogo (arte/palco.json) diz que cenários, poses e peças existem. Não vale nas telas que se respondem no mapa
   * nem com gráfico "antes", que cobriria o palco. */
  const ABERTURA = 'abertura';   // o "tipo" com que a ilustração da abertura passa pelas mesmas regras das telas
  const PALCO_NAO = ['tocar-no-mapa', 'comparar'];
  const FORA = ['esquerda', 'direita'];
  const ehPct = v => ehNumero(v) && v >= 0 && v <= 100;
  const ehPosicao = v => ehObjeto(v) && ehPct(v.x) && ehPct(v.y) && Object.keys(v).length === 2;
  const temPosicaoDePalco = v => ehPosicao(v) || FORA.includes(v);
  const tem = (o, k) => ehObjeto(o) && typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
  // o catálogo inteiro, sem lançar exceção com nada que venha no arquivo
  function problemasDoCatalogo(cat) {
    const erros = [], arquivos = new Map();   // arquivo -> onde aparece
    if (!ehObjeto(cat)) return { erros: ['não é um objeto JSON'], arquivos: [] };
    const arq = (nome, onde, fim) => {
      if (!ehTexto(nome) || !new RegExp(`^[a-z0-9-]+\\.${fim}$`).test(nome)) { erros.push(`${onde}: tem de ser um arquivo .${fim} (veio ${JSON.stringify(nome)})`); return; }
      if (arquivos.has(nome)) erros.push(`${onde}: arquivo repetido, já usado em ${arquivos.get(nome)}: ${nome}`);
      else arquivos.set(nome, onde);
    };
    const pct = (o, campo, onde) => { if (!(ehPct(o[campo]) && o[campo] > 0)) erros.push(`${onde}: "${campo}" tem de ser um número maior que 0, até 100 (veio ${JSON.stringify(o[campo])})`); };
    const cada = (grupo, onde, f) => {
      if (!ehObjeto(grupo) || !Object.keys(grupo).length) { erros.push(`${onde}: falta, ou está vazio`); return; }
      for (const [k, v] of Object.entries(grupo)) {
        if (!ehObjeto(v)) erros.push(`${onde}.${k}: tem de ser um objeto`);
        else f(v, `${onde}.${k}`, k);
      }
    };
    const nome = (o, onde) => { if (!ehTexto(o.nome)) erros.push(`${onde}: falta o "nome"`); };
    cada(cat.cenarios, 'cenarios', (c, o, k) => {
      nome(c, o);
      arq(c.arquivo, `${o}.arquivo`, 'webp'); arq(c.celular, `${o}.celular`, 'webp');
      for (const campo of ['borda', 'chao', 'escala']) pct(c, campo, o);
      if (c.reserva != null && (!tem(cat.cenarios, c.reserva) || c.reserva === k)) erros.push(`${o}: "reserva" tem de ser outro cenário do catálogo (veio ${JSON.stringify(c.reserva)})`);
    });
    cada(cat.personagens, 'personagens', (p, o) => {
      nome(p, o);
      if (!ehPct(p.x)) erros.push(`${o}: "x" tem de ser um número de 0 a 100 (veio ${JSON.stringify(p.x)})`);
      cada(p.poses, `${o}.poses`, (pose, op) => { arq(pose.arquivo, `${op}.arquivo`, 'png'); pct(pose, 'pe', op); });
      if (!tem(p.poses, p.base)) erros.push(`${o}: "base" aponta para pose que não existe: ${JSON.stringify(p.base)}`);
      if (p.momentos != null && !ehObjeto(p.momentos)) erros.push(`${o}.momentos: tem de ser um objeto`);
      for (const [m, pose] of Object.entries(ehObjeto(p.momentos) ? p.momentos : {})) {
        if (!['neutro', 'pensando', 'certo', 'errado', 'comemora'].includes(m)) erros.push(`${o}.momentos: momento que o tocador não usa: ${m}`);
        if (!tem(p.poses, pose)) erros.push(`${o}.momentos.${m}: aponta para pose que não existe: ${JSON.stringify(pose)}`);
      }
    });
    cada(cat.pecas, 'pecas', (p, o) => {
      nome(p, o); pct(p, 'largura', o);
      // ou a arte é um arquivo (com o "pe" dele), ou é desenhada por código (pecas.js, que sabe onde fica a base)
      if ((p.arquivo == null) === (p.desenho == null)) erros.push(`${o}: tem de ter "arquivo" ou "desenho", um dos dois`);
      if (p.arquivo != null) { arq(p.arquivo, `${o}.arquivo`, 'png'); pct(p, 'pe', o); }
      if (p.desenho != null) {
        if (!ehTexto(p.desenho)) erros.push(`${o}: "desenho" tem de ser o nome de um desenho de pecas.js (veio ${JSON.stringify(p.desenho)})`);
        if (p.pe != null) erros.push(`${o}: "pe" só vale com "arquivo" (no desenho, a base vem de pecas.js)`);
      }
      if (p.movimento != null && !['boia', 'roda'].includes(p.movimento)) erros.push(`${o}: "movimento" é "boia" ou "roda" (veio ${JSON.stringify(p.movimento)})`);
    });
    if (cat.faltam != null && !ehLista(cat.faltam)) erros.push('faltam: tem de ser uma lista de arquivos');
    const vistos = new Set();
    for (const f of ehLista(cat.faltam) ? cat.faltam : []) {
      if (!arquivos.has(f)) erros.push(`faltam: arquivo que o catálogo não usa: ${JSON.stringify(f)}`);
      if (vistos.has(f)) erros.push(`faltam: arquivo repetido: ${JSON.stringify(f)}`);
      vistos.add(f);
    }
    return { erros, arquivos: [...arquivos.keys()] };
  }
  function problemasDoPalco(t, cat) {
    const erros = [], avisos = [], p = t.palco;
    const sobra = (o, campos, onde) => { const x = Object.keys(o).filter(k => !campos.includes(k)); if (x.length) avisos.push(`${onde}campo que o palco não usa: ${x.join(', ')} (use ${campos.map(c => `"${c}"`).join(', ')})`); };
    if (!ehObjeto(p)) { erros.push('tem de ser { "cenario": "...", "personagens": [...], "pecas": [...] }'); return { erros, avisos }; }
    if (!ehObjeto(cat)) { erros.push('não achei o catálogo do palco (arte/palco.json)'); return { erros, avisos }; }
    sobra(p, ['cenario', 'personagens', 'pecas', 'descricao'], '');
    if (!tem(cat.cenarios, p.cenario)) erros.push(`"cenario" que não existe em arte/palco.json: ${JSON.stringify(p.cenario)}`);
    if (p.descricao != null && !ehTexto(p.descricao)) erros.push('"descricao" tem de ser texto');
    if (PALCO_NAO.includes(t.tipo)) erros.push(`palco não vale em "${t.tipo}": a pessoa responde no mapa`);
    if (ehObjeto(t.grafico) && (t.grafico.quando == null || t.grafico.quando === 'antes')) erros.push('com gráfico "antes", o palco não aparece: tire um dos dois');

    if (p.personagens != null && !ehLista(p.personagens)) erros.push('"personagens" tem de ser uma lista');
    const vistos = new Set();
    (ehLista(p.personagens) ? p.personagens : []).forEach((a, i) => {
      const o = `personagens[${i}]: `;
      if (!ehObjeto(a)) { erros.push(`${o}tem de ser { "quem": "lia" | "rumo", "x": 40, "pose": "..." }`); return; }
      sobra(a, ['quem', 'x', 'pose'], o);
      if (!QUEM.includes(a.quem) || !tem(cat.personagens, a.quem)) { erros.push(`${o}"quem" é "rumo" ou "lia" (veio ${JSON.stringify(a.quem)})`); return; }
      if (vistos.has(a.quem)) erros.push(`${o}${a.quem} aparece duas vezes`);
      vistos.add(a.quem);
      if (a.x != null && !ehPct(a.x)) erros.push(`${o}"x" tem de ser um número de 0 a 100 (veio ${JSON.stringify(a.x)})`);
      if (a.pose != null && !tem(cat.personagens[a.quem].poses, a.pose)) erros.push(`${o}pose que não existe em arte/palco.json: ${JSON.stringify(a.pose)}`);
    });
    if (QUEM.includes(t.quem) && !vistos.has(t.quem)) avisos.push(`quem fala (${t.quem}) não está em "personagens"`);

    if (p.pecas != null && !ehLista(p.pecas)) erros.push('"pecas" tem de ser uma lista');
    (ehLista(p.pecas) ? p.pecas : []).forEach((q, i) => {
      const o = `pecas[${i}]: `;
      if (!ehObjeto(q)) { erros.push(`${o}tem de ser { "peca": "...", "para": { "x": 50, "y": 50 } }`); return; }
      sobra(q, ['peca', 'para', 'de', 'quando', 'duracao', 'espelhar'], o);
      if (!tem(cat.pecas, q.peca)) erros.push(`${o}peça que não existe em arte/palco.json: ${JSON.stringify(q.peca)}`);
      for (const c of ['para', 'de']) {
        if ((c === 'para' || q[c] != null) && !temPosicaoDePalco(q[c])) erros.push(`${o}"${c}" é { "x", "y" } com números de 0 a 100, "esquerda" ou "direita" (veio ${JSON.stringify(q[c])})`);
      }
      if (FORA.includes(q.para) && !ehPosicao(q.de)) erros.push(`${o}peça que sai do palco precisa de "de" com { "x", "y" }`);
      if (q.quando != null && !['inicio', 'certo'].includes(q.quando)) erros.push(`${o}"quando" é "inicio" ou "certo" (veio ${JSON.stringify(q.quando)})`);
      if (q.quando === 'certo' && (t.tipo === 'fala' || t.tipo === ABERTURA)) erros.push(`${o}"quando": "certo" não vale em "${t.tipo}" (não há resposta)`);
      if (q.duracao != null && !(ehNumero(q.duracao) && q.duracao >= 200 && q.duracao <= 10000)) erros.push(`${o}"duracao" é em milissegundos, de 200 a 10000 (veio ${JSON.stringify(q.duracao)})`);
      if (q.espelhar != null && typeof q.espelhar !== 'boolean') erros.push(`${o}"espelhar" é true ou false`);
      if (q.de == null && (q.quando != null || q.duracao != null)) avisos.push(`${o}"quando" e "duracao" só valem com "de"`);
    });
    return { erros, avisos };
  }
  function palcoDaTela(t, cat) {
    if (!ehObjeto(t) || t.palco == null || problemasDoPalco(t, cat).erros.length) return null;
    const vezes = {};
    return {
      cenario: t.palco.cenario,
      descricao: ehTexto(t.palco.descricao) ? t.palco.descricao.trim() : null,
      personagens: (t.palco.personagens || []).map(a => ({ quem: a.quem, x: a.x == null ? cat.personagens[a.quem].x : a.x, pose: a.pose || null })),
      // a mesma peça pode aparecer mais de uma vez; a "chave" (nome e ordem) diz qual é qual de uma tela para a outra
      pecas: (t.palco.pecas || []).map(q => {
        vezes[q.peca] = (vezes[q.peca] || 0) + 1;
        return { chave: `${q.peca}#${vezes[q.peca]}`, peca: q.peca, para: q.para, de: q.de == null ? null : q.de, quando: q.quando || 'inicio', duracao: q.duracao || null, espelhar: q.espelhar === true };
      }),
    };
  }

  /* ------------------------------------------------------------ a vinheta da tela
   * "vinheta": { "nome": "...", "descricao"?: "...", ...parâmetros } põe no palco, no lugar do mapa, um desenho animado
   * do catálogo de vinhetas.js. O catálogo diz os parâmetros de cada nome ("campos"):
   *   texto { max }   numero { min, max, inteiro }   textos { min, max, cada }   numeros { n, min, max }
   *   indice { de }   indices { de }   (posições, a partir de 0, da lista "de")   logico (true ou false);
   *   paradas { valem }   (uma por opção da tela, na ordem de "opcoes", sem repetir: os desenhos da cena de ordenar)
   *   nomes { de, cada, padrao }   (um texto por item da lista "de"; sem o campo, valem os textos de "padrao", da tela)
   *   parada { de }   (um dos itens da lista "de");
   *   "obrigatorio" em qualquer um, "exige" (os outros campos que têm de vir junto) e "aviso_sem" ({ campo, texto }:
   *   o aviso de quando o campo vem sem aquele outro).
   * A vinheta pode dizer também "so_em", os tipos de tela em que ela vale (a de paradas, só em "ordenar"), e "toca":
   * a pessoa toca no desenho, e por isso foto "antes" por cima dele é erro.
   * Fora "conclusao": nela o painel muda de tamanho depois da resposta (as peças somem), e o palco da vinheta, que
   * cede altura nessa hora, mediria o painel antes da mudança. */
  const VINHETA_VALE = ['escolha', 'aconteceu', 'ordenar', 'palpite'];
  const VINHETA_FIXOS = ['nome', 'descricao'];
  function problemasDaVinheta(t, cat) {
    const erros = [], avisos = [], v = t.vinheta;
    if (!ehObjeto(v)) { erros.push('tem de ser { "nome": "..." } (mais os parâmetros da vinheta)'); return { erros, avisos }; }
    if (!ehObjeto(cat)) { erros.push('não achei o catálogo das vinhetas (vinhetas.js)'); return { erros, avisos }; }
    if (!ehTexto(v.nome) || !tem(cat, v.nome)) { erros.push(`"nome" que não existe em vinhetas.js: ${JSON.stringify(v.nome)} (valem: ${Object.keys(cat).join(', ')})`); return { erros, avisos }; }
    if (!VINHETA_VALE.includes(t.tipo) && t.tipo !== ABERTURA) erros.push(`vinheta não vale em "${t.tipo}" (vale em: ${VINHETA_VALE.join(', ')})`);
    else if (ehLista(cat[v.nome].so_em) && !cat[v.nome].so_em.includes(t.tipo)) {
      erros.push(`a vinheta "${v.nome}" só vale em ${cat[v.nome].so_em.map(s => `"${s}"`).join(', ')}${t.tipo === ABERTURA ? ' (não na abertura da parte)' : ` (a tela é "${t.tipo}")`}`);
      return { erros, avisos };
    }
    if (t.palco != null) erros.push('tela com "palco" não leva "vinheta" (os dois ocupam o lugar do mapa)');
    if (cat[v.nome].toca && ehObjeto(t.imagem) && (t.imagem.quando == null || t.imagem.quando === 'antes')) erros.push(`a vinheta "${v.nome}" é para tocar: a foto "antes" cobriria o desenho. Tire a foto ou use "quando": "depois"`);
    if (ehObjeto(t.grafico) && (t.grafico.quando == null || t.grafico.quando === 'antes')) erros.push('com gráfico "antes", a vinheta não aparece: tire um dos dois');
    if (v.descricao != null && !ehTexto(v.descricao)) erros.push('"descricao" tem de ser texto');
    const campos = cat[v.nome].campos || {};
    const sobra = Object.keys(v).filter(k => !VINHETA_FIXOS.includes(k) && !tem(campos, k));
    if (sobra.length) avisos.push(`campo que a vinheta "${v.nome}" não usa: ${sobra.join(', ')}${Object.keys(campos).length ? ` (use ${Object.keys(campos).map(c => `"${c}"`).join(', ')})` : ' (ela não tem parâmetros)'}`);
    const lista = k => (ehLista(v[k]) ? v[k] : []);
    const ehIndice = (x, de) => Number.isInteger(x) && x >= 0 && x < lista(de).length;
    for (const [k, c] of Object.entries(campos)) {
      const x = v[k], veio = ` (veio ${JSON.stringify(x)})`;
      if (x == null) {
        if (c.obrigatorio) erros.push(`a vinheta "${v.nome}" precisa de "${k}"`);
        // sem o campo, o nome de cada item vem dos textos da tela (as opções): eles têm de caber
        if (c.tipo === 'nomes' && c.padrao && ehLista(t[c.padrao])) {
          for (const s of t[c.padrao]) if (ehTexto(s) && s.trim().length > c.cada) erros.push(`"${s.trim()}" tem ${s.trim().length} caracteres e não cabe ao lado do desenho (máximo ${c.cada}): passe "${k}", com um nome curto por item de "${c.de}"`);
        }
        continue;
      }
      for (const outro of c.exige || []) if (v[outro] == null) erros.push(`"${k}" precisa vir com "${outro}"`);
      if (c.aviso_sem && v[c.aviso_sem.campo] == null) avisos.push(`"${k}" sem "${c.aviso_sem.campo}": ${c.aviso_sem.texto}`);
      if (c.tipo === 'paradas') {
        if (!ehLista(x) || !x.length || !x.every(s => typeof s === 'string' && c.valem.includes(s))) erros.push(`"${k}" tem de ser uma lista de paradas que o tocador sabe desenhar (${c.valem.join(', ')})${veio}`);
        else {
          if (new Set(x).size !== x.length) erros.push(`"${k}" repete uma parada: cada desenho aparece uma vez só${veio}`);
          if (ehLista(t.opcoes) && x.length !== t.opcoes.length) erros.push(`"${k}" tem ${x.length} parada(s) e a tela tem ${t.opcoes.length} opções: é uma parada por opção, na mesma ordem`);
          // as paradas aparecem na cena na ordem das opções: se essa já é a ordem certa (ou o contrário dela), a cena entrega a resposta
          const n = x.length, cr = t.certa;
          if (ehLista(cr) && cr.length === n && n > 1 && (cr.every((i, j) => i === j) || cr.every((i, j) => i === n - 1 - j))) avisos.push('as paradas aparecem na cena na ordem das opções, e "certa" está nessa ordem (ou de trás para a frente): embaralhe as opções');
        }
      } else if (c.tipo === 'nomes') {
        if (!ehLista(x) || x.length !== lista(c.de).length || !x.every(ehTexto)) erros.push(`"${k}" tem de ser uma lista com um texto por item de "${c.de}"${veio}`);
        else {
          for (const s of x) if (s.trim().length > c.cada) erros.push(`"${k}": "${s.trim()}" tem ${s.trim().length} caracteres (máximo ${c.cada})`);
          if (new Set(x.map(s => s.trim().toLowerCase())).size !== x.length) erros.push(`"${k}" repete um nome: cada item de "${c.de}" tem o seu${veio}`);
        }
      } else if (c.tipo === 'parada') {
        if (typeof x !== 'string' || !lista(c.de).includes(x)) erros.push(`"${k}" tem de ser um dos itens de "${c.de}"${veio}`);
      } else if (c.tipo === 'texto') {
        if (!ehTexto(x)) erros.push(`"${k}" tem de ser texto${veio}`);
        else if (x.trim().length > c.max) erros.push(`"${k}" com ${x.trim().length} caracteres (máximo ${c.max})`);
      } else if (c.tipo === 'numero') {
        if (!ehNumero(x) || x < c.min || x > c.max || (c.inteiro && !Number.isInteger(x))) erros.push(`"${k}" tem de ser um número${c.inteiro ? ' inteiro' : ''} de ${c.min} a ${c.max}${veio}`);
      } else if (c.tipo === 'textos') {
        if (!ehLista(x) || x.length < c.min || x.length > c.max || !x.every(ehTexto)) erros.push(`"${k}" tem de ser uma lista de ${c.min === c.max ? c.min : `${c.min} a ${c.max}`} textos${veio}`);
        else for (const s of x) if (s.trim().length > c.cada) erros.push(`"${k}": "${s.trim()}" tem ${s.trim().length} caracteres (máximo ${c.cada})`);
      } else if (c.tipo === 'numeros') {
        if (!ehLista(x) || x.length !== c.n || !x.every(n => ehNumero(n) && n >= c.min && n <= c.max)) erros.push(`"${k}" tem de ser uma lista de ${c.n} números de ${c.min} a ${c.max}${veio}`);
      } else if (c.tipo === 'indice') {
        if (!ehIndice(x, c.de)) erros.push(`"${k}" tem de ser a posição (a partir de 0) de um item de "${c.de}"${veio}`);
      } else if (c.tipo === 'logico') {
        if (typeof x !== 'boolean') erros.push(`"${k}" tem de ser true ou false${veio}`);
      } else if (c.tipo === 'indices') {
        if (!ehLista(x) || !x.every(i => ehIndice(i, c.de)) || new Set(x).size !== x.length) erros.push(`"${k}" tem de ser uma lista de posições (a partir de 0) de "${c.de}", sem repetir${veio}`);
      }
    }
    return { erros, avisos };
  }
  function vinhetaDaTela(t, cat) {
    if (!ehObjeto(t) || t.vinheta == null || problemasDaVinheta(t, cat).erros.length) return null;
    const v = t.vinheta, p = {};
    const campos = cat[v.nome].campos || {};
    for (const k of Object.keys(campos)) if (v[k] != null) p[k] = typeof v[k] === 'string' ? v[k].trim() : ehLista(v[k]) ? v[k].map(x => (typeof x === 'string' ? x.trim() : x)) : v[k];
    // o nome de cada parada: o campo de nomes ou, sem ele, os textos da tela (as opções)
    for (const [k, c] of Object.entries(campos)) if (c.tipo === 'nomes') p.nomes = p[k] || (c.padrao && ehLista(t[c.padrao]) ? t[c.padrao].map(s => String(s).trim()) : null);
    return { nome: v.nome, descricao: ehTexto(v.descricao) ? v.descricao.trim() : null, p };
  }

  /* ------------------------------------------------------------ a abertura da parte
   * "abertura": { "vinheta": { ... } } na lição ou na cena, ou { "palco": { ... } } só na cena: a ilustração da tela de
   * abertura, com as regras dos campos de mesmo nome das telas. Não há resposta: a vinheta fica no estado de antes. */
  function problemasDaAbertura(ab, tipo, dados) {
    const erros = [], avisos = [], d = dados || {};
    if (!ehObjeto(ab)) return { erros: ['tem de ser { "vinheta": { "nome": "..." } } ou, na cena, { "palco": { ... } }'], avisos };
    const sobra = Object.keys(ab).filter(k => !['vinheta', 'palco'].includes(k));
    if (sobra.length) avisos.push(`campo que a abertura não usa: ${sobra.join(', ')} (use "vinheta" ou "palco")`);
    if ((ab.vinheta == null) === (ab.palco == null)) { erros.push('leva "vinheta" ou "palco", um dos dois'); return { erros, avisos }; }
    if (ab.palco != null && tipo !== 'cena') { erros.push('o palco só vale na abertura da cena'); return { erros, avisos }; }
    const tela = { tipo: ABERTURA, vinheta: ab.vinheta, palco: ab.palco };
    const p = ab.vinheta != null ? problemasDaVinheta(tela, d.vinhetas) : problemasDoPalco(tela, d.palco);
    return { erros: erros.concat(p.erros), avisos: avisos.concat(p.avisos) };
  }
  function aberturaDaParte(parte, dados) {
    const ab = parte.abertura;
    if (ab == null || problemasDaAbertura(ab, parte.tipo, dados).erros.length) return null;
    const tela = { tipo: ABERTURA, vinheta: ab.vinheta, palco: ab.palco };
    return { vinheta: vinhetaDaTela(tela, dados.vinhetas), palco: palcoDaTela(tela, dados.palco) };
  }

  function conferirResposta(t, resp) {
    switch (t.tipo) {
      case 'palpite': if (t.livre === true) return true;   // sem resposta certa: toda resposta vale
        // segue como "escolha"
      case 'escolha': case 'aconteceu': return resp === t.certa;
      case 'tocar-no-mapa': return graficoTocavel(t) ? resp === t.grafico.alvo : resp === t.mapa.alvo;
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
        subtitulo: [`Lição ${i + 1}`, disc].filter(Boolean).join(' · '), objetivo: ehTexto(l.objetivo) ? l.objetivo.trim() : null, abertura: l.abertura, telas: l.telas });
    });
    const cena = u && ehObjeto(u.cena) ? u.cena : {};
    const objetivoDaCena = ehTexto(cena.objetivo) ? cena.objetivo.trim() : null;
    const aberturas = ehObjeto(cena.aberturas) ? cena.aberturas : {};
    const telas = ehLista(cena.telas) ? cena.telas : [];
    const comAbertura = Object.keys(aberturas).filter(k => ehLista(aberturas[k]) && aberturas[k].length).sort();
    for (const k of comAbertura) {
      out.push({ id: `cena-${k}`, tipo: 'cena', titulo: `Cena · abertura ${k}`,
        subtitulo: NOME_ABERTURA[k] ? `com Rumo e Lia · ${NOME_ABERTURA[k]}` : 'com Rumo e Lia', objetivo: objetivoDaCena, abertura: cena.abertura, telas: aberturas[k].concat(telas) });
    }
    if (!comAbertura.length && telas.length) out.push({ id: 'cena', tipo: 'cena', titulo: 'Cena', subtitulo: 'com Rumo e Lia', objetivo: objetivoDaCena, abertura: cena.abertura, telas });
    return out;
  }
  // a trilha (atlas/lab/trilha/) e o tocador vindo dela usam esta lista: aberturas A e B são alternativas da mesma
  // cena, e a pessoa joga uma só, chamada apenas de "Cena"
  function partesDaTrilha(u) {
    const todas = partes(u), cena = todas.find(p => p.tipo === 'cena');
    return todas.filter(p => p.tipo !== 'cena').concat(cena ? [{ ...cena, titulo: 'Cena', subtitulo: 'com Rumo e Lia' }] : []);
  }
  function acharParte(u, id) {
    if (!ehTexto(id)) return null;
    const lista = partes(u);
    const achada = lista.find(p => p.id === id);
    if (achada) return achada;
    if (id === 'cena') {
      const telas = u && ehObjeto(u.cena) && ehLista(u.cena.telas) ? u.cena.telas : [];
      const objetivo = u && ehObjeto(u.cena) && ehTexto(u.cena.objetivo) ? u.cena.objetivo.trim() : null;
      if (telas.length) return { id: 'cena', tipo: 'cena', titulo: 'Cena', subtitulo: 'sem abertura', objetivo, abertura: u.cena.abertura, telas };
      return lista.find(p => p.tipo === 'cena') || null;
    }
    return null;
  }

  /* ------------------------------------------------------------ sessão: a fila de uma parte
   * Cada tela entra uma vez. Tela que vale ponto e foi errada volta para o fim da fila (marcada como revisão), e
   * volta de novo enquanto for errada. Palpite não conta como erro. "Acertos de primeira" contam só a primeira
   * passada de cada tela que vale ponto. */
  const seResponde = t => ehObjeto(t) && (t.tipo === 'palpite' || VALEM_PONTO.includes(t.tipo)) && jogavel(t);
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
      // true quando não resta, depois da tela atual, outra que se responda: acertar esta fecha a parte
      get ehUltimaResposta() { return pos < fila.length && !fila.slice(pos + 1).some(it => seResponde(it.tela)); },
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

    const daTurma = (dados && dados.turma) || {};
    function conferirQuem(q, onde) {
      if (!tem(daTurma, q)) erro(onde, `personagem que não existe em turma.js: ${JSON.stringify(q)} (há ${Object.keys(daTurma).join(', ')})`);
    }
    // "turma" da tela: { "cena"?, "folha"?, "roupa"? }
    function conferirTurma(t, onde) {
      if (t.turma == null) return;
      const o = `${onde}.turma`, x = t.turma;
      if (!ehObjeto(u.unidade) || !ehObjeto(u.unidade.turma)) { erro(o, 'só vale em unidade com "unidade.turma"'); return; }
      if (!ehObjeto(x)) { erro(o, 'tem de ser { "cena", "folha", "roupa" }'); return; }
      const sobram = Object.keys(x).filter(k => !['cena', 'folha', 'roupa'].includes(k));
      if (sobram.length) erro(o, `campo que não existe: ${sobram.join(', ')} (use "cena", "folha" e "roupa")`);
      for (const k of ['cena', 'folha']) if (x[k] != null) {
        conferirQuem(x[k], `${o}.${k}`);
        if (tem(daTurma, x[k]) && !daTurma[x[k]].expressoes.includes('errou')) aviso(`${o}.${k}`, `"${x[k]}" não tem o rosto de erro: fica com o da festa mesmo quando a pessoa erra`);
      }
      if (x.roupa == null) return;
      if (!Object.values(daTurma).some(p => p.roupas.includes(x.roupa))) erro(`${o}.roupa`, `roupa que não existe em turma.js: ${JSON.stringify(x.roupa)}`);
      else if (![x.cena, x.folha || u.unidade.turma.guia].some(q => tem(daTurma, q) && daTurma[q].roupas.includes(x.roupa))) aviso(`${o}.roupa`, `ninguém desta tela tem a roupa "${x.roupa}": aparecem com a de sempre`);
    }

    if (!ehObjeto(u)) { erro('arquivo', 'não é um objeto JSON'); return { erros, avisos }; }
    if (!ehObjeto(u.unidade)) erro('unidade', 'falta o bloco "unidade"');
    else {
      if (!ehTexto(u.unidade.id)) erro('unidade.id', 'falta');
      else if (!/^[a-z0-9-]+$/.test(u.unidade.id)) erro('unidade.id', 'use só letras minúsculas sem acento, números e hífen');
      if (!ehTexto(u.unidade.pergunta)) erro('unidade.pergunta', 'falta');
      if (u.unidade.resposta_esperada != null && !ehTexto(u.unidade.resposta_esperada)) erro('unidade.resposta_esperada', 'tem de ser texto');
      // "sem_guia": a unidade não mostra o Rumo na tela inicial, na abertura das partes, no aviso de revisão nem no fim
      if (u.unidade.sem_guia != null && u.unidade.sem_guia !== true) erro('unidade.sem_guia', 'só vale true; para o guia aparecer, tire o campo');
      if (u.unidade.sem_guia === true) {
        const todas = [];
        for (const l of ehLista(u.licoes) ? u.licoes : []) if (ehObjeto(l) && ehLista(l.telas)) todas.push(...l.telas);
        if (ehObjeto(u.cena)) { if (ehLista(u.cena.telas)) todas.push(...u.cena.telas); for (const a of Object.values(ehObjeto(u.cena.aberturas) ? u.cena.aberturas : {})) if (ehLista(a)) todas.push(...a); }
        if (todas.some(t => ehObjeto(t) && t.quem != null)) erro('unidade.sem_guia', 'com "sem_guia", nenhuma tela pode ter "quem": a unidade não usa o Rumo nem a Lia');
        // nem palco com personagem, em tela nenhuma nem nas aberturas: o palco desenharia o Rumo ou a Lia
        const temPersonagem = v => ehLista(v) ? v.some(temPersonagem) : ehObjeto(v) && Object.entries(v).some(([k, x]) => (k === 'personagens' && ehLista(x) && x.length > 0) || temPersonagem(x));
        if (temPersonagem(u)) erro('unidade.sem_guia', 'com "sem_guia", nenhum palco pode ter "personagens"');
        if (u.unidade.turma != null) erro('unidade.sem_guia', 'não vale junto com "turma": a unidade com a turma tem guia');
      }
      // "turma": a unidade usa os personagens novos (turma.js) no lugar do Rumo e da Lia
      if (u.unidade.turma != null) {
        const t = u.unidade.turma, o = 'unidade.turma';
        if (!ehObjeto(t)) erro(o, 'tem de ser { "guia": "bia", "fim": "uni" }');
        else {
          const sobram = Object.keys(t).filter(k => !['guia', 'fim'].includes(k));
          if (sobram.length) erro(o, `campo que não existe: ${sobram.join(', ')} (use "guia" e "fim")`);
          conferirQuem(t.guia, `${o}.guia`);
          if (t.fim != null) conferirQuem(t.fim, `${o}.fim`);
        }
      }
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
      if (t.quem != null && ehObjeto(u.unidade) && u.unidade.turma != null) erro(onde, 'em unidade com "turma", "quem" (Rumo e Lia) é null: use "turma" da tela');
      conferirTurma(t, onde);
      if (t.fala != null && typeof t.fala !== 'string') erro(onde, '"fala" tem de ser texto');
      if (typeof t.fala === 'string' && t.fala.length > MAX_FALA) erro(onde, `fala com ${t.fala.length} caracteres (máximo ${MAX_FALA})`);
      if (!ehTexto(t.fala)) aviso(onde, 'tela sem fala');
      if (!ehTexto(t.descoberta)) erro(onde, 'falta a "descoberta"');
      // gráfico "antes" ocupa o palco a tela toda: o mapa fica opcional (e, se vier, não aparece)
      // (vale a intenção do arquivo: um gráfico com erro já é acusado abaixo, sem somar a falta do mapa)
      const grafCobre = ehObjeto(t.grafico) && (t.grafico.quando == null || t.grafico.quando === 'antes');
      // a vinheta também fica no lugar do mapa a tela toda
      if (grafCobre) {
        if (t.mapa != null) aviso(onde, 'com gráfico "antes", o mapa não aparece: o campo "mapa" pode sair');
      } else if (ehObjeto(t.vinheta)) {
        if (t.mapa != null) aviso(onde, 'com vinheta, o mapa não aparece: o campo "mapa" pode sair');
      } else {
        if (!ehObjeto(t.mapa) || !ehTexto(t.mapa.lugar)) erro(onde, 'falta "mapa.lugar"');
        else if (!resolverLugar(t.mapa.lugar, dados)) aviso(onde, `o tocador não conhece o lugar "${t.mapa.lugar}": enquadra pelos campos de máquina ou mostra o mundo`);
        if (ehObjeto(t.mapa) && !temCamposDeMaquina(t.mapa)) aviso(onde, 'mapa sem campos de máquina: toca como rascunho (caixa cinza com "mapa.mostra")');
      }
      if (ehObjeto(t.mapa) && t.mapa.descricao != null && !ehTexto(t.mapa.descricao)) erro(onde, '"mapa.descricao" tem de ser texto');

      const fs = t.fatos == null ? [] : t.fatos;
      if (!ehLista(fs)) erro(onde, '"fatos" tem de ser uma lista');
      else for (const id of fs) if (!fatos[id]) erro(onde, `fato que não existe em fatos.json: ${id}`);
      validarSimulacao(t.simulacao, onde);
      const temSim = ehObjeto(t.simulacao) && ehTexto(t.simulacao.premissa);
      // a fonte do gráfico vale como fonte da tela (os números da tela vêm dele)
      const temFonteGrafico = ehObjeto(t.grafico) && ehObjeto(t.grafico.fonte) && ehTexto(t.grafico.fonte.nome);
      if (!(ehLista(fs) && fs.length) && !temSim && !temFonteGrafico) erro(onde, 'a tela precisa de pelo menos um fato, uma simulação com premissa ou um gráfico com fonte');
      if (t.grafico != null) {
        const pg = problemasDoGrafico(t);
        for (const m of pg.erros) erro(`${onde}.grafico`, m);
        for (const m of pg.avisos) aviso(`${onde}.grafico`, m);
        if (t.imagem != null) erro(onde, 'tela com "grafico" não leva "imagem" (os dois ocupam o palco do mapa)');
      }

      if (ehLista(t.opcoes) && t.opcoes.length > 4) erro(onde, `${t.opcoes.length} opções (máximo 4)`);
      if (VALEM_PONTO.includes(t.tipo) && !ehTexto(t.se_errar)) erro(onde, 'falta "se_errar"');
      if (t.livre != null) {
        if (t.livre !== true) erro(onde, `"livre" é true ou fica de fora (veio ${JSON.stringify(t.livre)})`);
        else if (t.tipo !== 'palpite') erro(onde, '"livre" (pergunta sem resposta certa) só vale em "palpite"');
        else if (t.certa != null) erro(onde, 'palpite com "livre" não tem resposta certa: tire "certa" (ou deixe null)');
      }
      if (TIPOS.includes(t.tipo) && !jogavel(t)) {
        const o = {
          'escolha': '"opcoes" com 2 a 4 textos e "certa" com o índice (começa em 0)',
          'aconteceu': '"quando", "manchete", "opcoes" com 2 a 4 textos e "certa" com o índice (começa em 0)',
          'palpite': '"opcoes" com 2 a 4 textos e "certa" com o índice da resposta (começa em 0); com "livre": true, sem "certa"',
          'ordenar': '"opcoes" com 3 ou 4 peças e "certa" com os índices na ordem certa, como [2, 0, 1]',
          'conclusao': `"frase" com uma lacuna "${LACUNA}" por grupo, "opcoes" com um grupo de 2 a 4 peças por lacuna e "certa" com o índice certo de cada grupo`,
          'tocar-no-mapa': '"mapa.alvo" e "mapa.candidatos" (2 a 4 lugares, o alvo entre eles), ou um gráfico de linha "antes" com "alvo" e "candidatos" sem erro',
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
      if (t.tipo === 'tocar-no-mapa' && !graficoTocavel(t) && ehObjeto(t.mapa) && ehLista(t.mapa.candidatos)) {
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
      if (t.palco != null) {
        if (contexto !== 'cena') erro(`${onde}.palco`, 'o palco só vale nas telas da cena');
        conferirPalco(t, `${onde}.palco`);
      }
      if (t.vinheta != null) {
        const pv = problemasDaVinheta(t, dados && dados.vinhetas);
        for (const m of pv.erros) erro(`${onde}.vinheta`, m);
        for (const m of pv.avisos) aviso(`${onde}.vinheta`, m);
      }
    }
    function conferirPalco(t, o) {
      const pp = problemasDoPalco(t, dados && dados.palco);
      for (const m of pp.erros) erro(o, m);
      for (const m of pp.avisos) aviso(o, m);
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
      // a mesma vinheta em duas telas seguidas cansa: é aviso
      const nomeDaVinheta = t => (ehObjeto(t) && ehObjeto(t.vinheta) && ehTexto(t.vinheta.nome) ? t.vinheta.nome : null);
      for (let i = 1; i < telas.length; i++) {
        const n = nomeDaVinheta(telas[i]);
        if (n && n === nomeDaVinheta(telas[i - 1])) aviso(`${onde}.telas[${i}]`, `a mesma vinheta ("${n}") da tela anterior`);
      }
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
    // "abertura" da parte: a ilustração da tela de abertura dela
    // "primeiras": a primeira tela de cada caminho da parte (a cena tem um por abertura)
    function conferirAbertura(ab, tipo, primeiras, onde) {
      if (ab == null) return;
      const pa = problemasDaAbertura(ab, tipo, dados);
      for (const m of pa.erros) erro(onde, m);
      for (const m of pa.avisos) aviso(onde, m);
      const nomes = (ehLista(primeiras) ? primeiras : []).filter(t => ehObjeto(t) && ehObjeto(t.vinheta)).map(t => t.vinheta.nome);
      if (ehObjeto(ab) && ehObjeto(ab.vinheta) && nomes.includes(ab.vinheta.nome)) aviso(onde, `a mesma vinheta ("${ab.vinheta.nome}") da primeira tela`);
    }
    // abertura da unidade, para todas as partes: { "fala": "...", "mapa": { ...campos de máquina... } }, tudo opcional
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
      conferirAbertura(l.abertura, 'licao', ehLista(l.telas) ? [l.telas[0]] : [], `${onde}.abertura`);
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
        const caminhos = ehObjeto(ab) ? Object.values(ab).filter(l => ehLista(l) && l.length).map(l => l[0]) : [];
        conferirAbertura(u.cena.abertura, 'cena', caminhos.length ? caminhos : ehLista(telas) ? [telas[0]] : [], 'cena.abertura');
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
    TIPOS_GRAFICO, GRAFICO_ANTES, GRAFICO_DEPOIS,
    normalizar, resolverLugar, resolverNome, ehPontoDeDesenho, temCamposDeMaquina, jogavel, valePonto, imagemDaTela, conferirResposta,
    problemasDoGrafico, graficoDaTela, graficoTocavel, problemasDoCatalogo, problemasDoPalco, palcoDaTela, problemasDaVinheta, vinhetaDaTela,
    problemasDaAbertura, aberturaDaParte, partes, partesDaTrilha, acharParte, criarSessao, validarUnidade,
  });
})(typeof window !== 'undefined' ? window : globalThis);
