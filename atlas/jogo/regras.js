/*
 * AtlasJogoRegras: as regras das missões do jogo. Módulo puro (sem tela, sem rede), usado pela página
 * (missao.js) e pelo verificador no Node (atlas/tools/check-missoes.mjs), para as duas pontas calcularem a
 * mesma resposta a partir de ATLAS (atlas/js/data.js). Script clássico (sem import), exposto no global e em
 * module.exports, como atlas/js/busca.js e estado.js.
 *
 * Nenhuma resposta e nenhum número de dado é escrito no roteiro: o roteiro traz a regra, e daqui sai a conta.
 *
 * ROTEIRO DE UMA MISSÃO (atlas/jogo/missoes/<id>.json)
 *
 *   { "id": "petroleo-1", "trilha": "petroleo", "ordem": 1, "titulo": "...", "resumo": "...",
 *     "passos": [ ...de 2 a 3 passos "historia" e de 4 a 6 desafios... ],
 *     "fim": { "aprendeu": "...", "ressalva": "...", "convite": "..." } }
 *   "demonstracao": true (opcional) marca o roteiro de demonstração: fora das trilhas, só em localhost, fora do
 *   progresso (missao.js).
 *   "modelo": true (opcional) marca a missão modelo: um formato novo em teste. Fica na lista "modelos" do
 *   index.json (não numa trilha), abre por #missao=<id> sempre e não conta para o progresso (contaParaProgresso).
 *   Um roteiro não pode ser "demonstracao" e "modelo" ao mesmo tempo.
 *
 *   Passo de história:
 *     { "tipo": "historia", "id": "quem-tem", "titulo": "Quem tem",            (titulo é opcional)
 *       "texto": ["Um parágrafo.", "Outro, com {total:en.og} e {conta:en.og>1}."],   (texto ou lista de parágrafos)
 *       "camera": { "pais": "JP" }  ou  { "lat": 25, "lng": 20, "altitude": 2.6 },     (opcional)
 *       "pintar": { "campo": "en.og", "op": ">", "valor": 1,                         (opcional)
 *                   "legenda": { "passa": "...", "naoPassa": "...", "semDado": "..." } } }
 *     "pintar" pinta em dois tons quem passa e quem não passa na regra; quem não tem o dado fica sem cor.
 *     As três legendas são obrigatórias: a cor nunca vale sem o texto.
 *
 *   Desafio "pais" (tocar no país):
 *     { "tipo": "pais", "id": "produz-mais", "enunciado": "...", "explicacao": "...",
 *       "regra": { "campo": "en.og", "op": ">", "valor": 1 },
 *       "pista": { "campo": "comb.saldo", "op": "<", "valor": 0, "legenda": "Em destaque: ..." } }   (pista é opcional)
 *     Regras: ">", "<", ">=", "<=" (com "valor"), "maior", "menor" (o extremo; empate vale para todos os
 *     empatados) e "maiores" (com "n": entre os n maiores). País sem o dado não é resposta errada: o jogo avisa
 *     e a pessoa tenta outro. "pista" destaca no globo quem passa numa regra e nunca pode esconder a resposta.
 *
 *   Desafio "ponto" (tocar no ponto):
 *     { "tipo": "ponto", "id": "saida-do-golfo", "enunciado": "...", "explicacao": "...",
 *       "marcadores": ["Suez", "Ormuz", "Malaca"], "certo": "Ormuz",
 *       "fontes": [{ "texto": "...", "url": "https://...", "lidoEm": "2026-12-15", "conferir": true }] }
 *     Os nomes são os de ATLAS.gargalos; os pontos aparecem sem nome. "fontes" é obrigatório aqui.
 *
 *   Desafio "maior" (maior ou menor):
 *     { "tipo": "maior", "id": "brasil-catar", "enunciado": "...", "explicacao": "...",
 *       "paises": ["BR", "QA"], "campo": "en.oil.p", "pede": "maior" }        ("pede": "maior" ou "menor")
 *     Recusado quando um dos dois não tem o dado (ou só tem dado antigo) ou quando a diferença é menor que
 *     10% do maior dos dois valores.
 *
 *   Desafio "rota" (ligar origem e destino):
 *     { "tipo": "rota", "id": "golfo-europa", "enunciado": "...", "explicacao": "...",
 *       "origem": "Golfo Pérsico", "destino": "portos da Europa",
 *       "pontos": ["Ormuz", "Malaca", "Bab el-Mandeb", "Suez", "Gibraltar"],      (oferecidos: de 3 em diante)
 *       "caminho": ["Ormuz", "Bab el-Mandeb", "Suez"],                            (a ordem certa: de 2 a 5)
 *       "fontes": [{ "texto": "...", "url": "https://...", "lidoEm": "2026-12-15" }] }
 *     Os nomes são os de ATLAS.gargalos. "caminho" é um subconjunto ordenado de "pontos", sem repetição, e
 *     "pontos" oferece pelo menos um ponto fora do caminho. A ordem é fato de geografia que não está nos dados:
 *     "fontes" é obrigatório. Origem e destino são texto (o jogo não inventa coordenada de porto). Certa só com
 *     a sequência exata (acertouRota).
 *
 *   Desafio "afirmacao" (certo ou errado no mapa):
 *     { "tipo": "afirmacao", "id": "brasil-catar", "afirmacao": "O Brasil produz mais petróleo do que o Catar.",
 *       "explicacao": "...", "regra": { ...uma das formas abaixo... },
 *       "pintar": { "campo": "en.oil.p", "op": ">", "valor": 50,
 *                   "legenda": { "passa": "...", "naoPassa": "...", "semDado": "..." } } }
 *     A resposta (certo ou errado) sai da regra, calculada nos dados; nunca é escrita no roteiro.
 *     Formas da regra (ops de limiar: >, <, >=, <=):
 *       país contra número       { "pais": "BR", "campo": "en.oil.p", "op": ">", "valor": 100 }
 *       país contra país         { "pais": "BR", "campo": "en.oil.p", "op": ">", "outro": "QA" }
 *       país contra outro campo  { "pais": "BR", "campo": "en.oil.p", "op": ">", "outroCampo": "en.oil.c" }
 *                                ("outro" e "outroCampo" juntos também valem; os dois campos precisam ter a
 *                                mesma unidade; os dois lados não podem ser o mesmo número)
 *       posição do país          { "pais": "CN", "campo": "comb.saldo", "op": "menor" }       (o menor valor)
 *                                { "pais": "BR", "campo": "en.oil.p", "op": "maiores", "n": 10 }  (entre os n maiores)
 *       contagem contra número   { "conta": { "campo": "comb.saldo", "op": "<", "valor": 0 }, "op": ">", "valor": 100 }
 *       contagem contra contagem { "conta": { "campo": "comb.saldo", "op": "<", "valor": 0 }, "op": ">",
 *                                  "outraConta": { "campo": "comb.saldo", "op": ">", "valor": 0 } }
 *     Recusado: forma desconhecida; país inexistente, campo desconhecido ou país sem o dado (a afirmação não
 *     pode ser decidida); comparação com os dois lados a menos de 10% um do outro (como no "maior").
 *     "pintar" (a pista, obrigatória) tem o formato do passo de história e o verificador confere que ela:
 *       - mostra os dois tons (alguém passa e alguém não passa);
 *       - pinta um dos campos de que a afirmação fala (não esconde o dado que decide);
 *       - não entrega a resposta: nas formas de um país (contra número ou posição), entre os países com o mesmo
 *         tom do país da afirmação há quem torne a afirmação certa e quem a torne errada; na forma país contra
 *         país com o mesmo campo, os dois países ficam com o mesmo tom. Nas formas de contagem, a pista pode
 *         pintar a própria condição: contar os países no globo é a tarefa.
 *     A afirmação e as legendas da pista não podem ter os marcadores {valor}, {razao} nem {conta}: um número
 *     ali decidiria a resposta antes da hora.
 *
 *   Lugares, linhas, mapinha e foto (opcionais; formato da missão modelo):
 *     "lugares"    [ "Malaca", { "nome": "Singapura", "lado": "cima" }, { "nome": "Canal Phillips", "so": "mapa" } ]
 *                  o que o passo marca no globo e no mapinha, com o nome escrito ao lado. Valem as chaves de
 *                  atlas/jogo/lugares.json (posição com fonte pública) e os nomes de ATLAS.gargalos. "lado"
 *                  (direita, esquerda, cima ou baixo; padrão direita) diz de que lado do ponto vai o nome.
 *                  "so": "mapa" deixa o lugar só no mapinha (detalhe que o contorno do globo não mostra); o passo
 *                  precisa ter mapinha. Em história, aparecem quando ela abre; em desafio, só junto com a
 *                  explicação, depois da resposta (antes, entregariam a resposta). Na explicação do desafio "ponto",
 *                  os nomes do desafio no globo dão lugar aos lugares, e o globo enquadra os lugares (altitude de
 *                  pelo menos 1,1); nos outros desafios a câmera continua onde o desafio a deixou.
 *     "linhas"     [ { "pontos": ["Ormuz", [24.2, 58.8], "Malaca"], "estilo": "cheia", "legenda": "rota por Malaca" } ]
 *                  rotas desenhadas no globo e no mapinha, na mesma hora que os lugares (no desafio "rota", elas
 *                  substituem na explicação a reta entre os pontos do caminho). Cada ponto é [lat, lng]
 *                  ou o nome de um lugar (acima); pelo menos dois pontos. "estilo": "cheia" ou "tracejada".
 *                  "legenda" (opcional, texto sem algarismo) entra na legenda e no texto alternativo do mapinha.
 *                  Linha é rota possível, não o caminho de cada navio: quem mostra diz isso em texto.
 *     "mapinha"    (história) e "mapinhaExplicacao" (desafio): o id de um mapa de atlas/jogo/mapas/ (gerado por
 *                  atlas/tools/recortar-mapa.mjs). O mapa sai com os lugares e as linhas do passo: no computador,
 *                  dentro do cartão; no celular em pé, no palco, por cima da parte do globo que fica acima da doca.
 *     "imagem"     (só história) { "arquivo": "img/lugares/x.jpg", "alt": "...", "legenda": "...",
 *                  "credito": "...", "url": "https://..." }: foto de perto, com legenda e crédito; url é a página
 *                  de origem da foto. Todos os campos são obrigatórios. No celular em pé, ela vai para o palco,
 *                  como o mapinha (com os dois no mesmo passo, a foto vai ao palco e o mapinha fica no cartão).
 *
 *   Em qualquer passo:
 *     "camera"     para onde o globo vai.
 *     "fontes"     fato que NÃO está nos dados do Atlas (geografia de um estreito, por exemplo) só entra com a
 *                  fonte: texto, url e lidoEm (AAAA-MM-DD). "conferir": true marca fonte que ainda falta
 *                  alguém abrir no navegador (vira aviso no verificador).
 *     "premissas"  o que o texto escrito à mão supõe dos dados, para o verificador avisar quando deixar de
 *                  valer: ["BR:en.oil.p > QA:en.oil.p", "JP:en.og < 0.1"]. Operadores: > < >= <=.
 *                  Não é a resposta do desafio (essa é sempre calculada): é a trava do texto.
 *
 * CAMPOS que um roteiro pode citar (ver CAMPOS abaixo): en.og, en.oil.p, en.oil.c, en.gas.p, en.gas.c e
 * comb.saldo. Produção marcada como antiga nos dados (pVelho) conta como "sem dado".
 *
 * MARCADORES DE TEXTO (em texto, enunciado, explicacao, legendas e fim). O texto do roteiro não pode ter
 * algarismo fora de marcador: número de dado vem sempre dos dados; o resto se escreve por extenso.
 * Exceção: no passo que traz "fontes" (fato de fonte pública, com endereço e data de leitura), o texto da
 * história e a explicação podem ter número escrito (ano, data, parte, dias): é fato da fonte, não dos dados.
 * O verificador não distingue os dois: num passo com fonte, número de dado continua tendo de vir de marcador,
 * e isso é conferido na leitura do roteiro, não por script.
 * Enunciado, afirmação, legendas, título e fim continuam sem algarismo.
 *
 *   {valor:PAIS:campo}     valor formatado, com unidade        {valor:BR:en.oil.p}  ->  182 Mtep
 *   {ano:PAIS:campo}       ano do dado                         {ano:CN:comb.saldo}  ->  2025
 *   {nome:PAIS}            nome do país (ou do ponto certo, em desafio "ponto")
 *   {razao:A:B:campo}      valor de A ÷ valor de B, uma casa   {razao:BR:QA:en.oil.p}  ->  2,4
 *   {conta:campo OP n}     quantos países passam               {conta:en.og>1}  ->  23
 *   {total:campo}          quantos países têm o dado           {total:en.og}  ->  77
 *
 *   PAIS é o código de duas letras (BR), ou:
 *     certo, errado        a resposta calculada do desafio. Só na explicação: "certo" quando há uma única
 *                          resposta certa; "errado" só em desafio "maior" (o outro país).
 *     maior(campo), menor(campo)   o país com o maior ou o menor valor do campo (sem empate).
 *
 * API
 *   preparar(roteiro, ATLAS, { hoje, lugares, mapas, imagens })  -> { problemas: [texto], avisos: [texto], missao }
 *                                missao pronta para tocar (textos resolvidos, respostas calculadas), ou null se
 *                                houver problema. hoje (AAAA-MM-DD, opcional): recusa fonte com data de leitura
 *                                depois dela. lugares: o conteúdo de lugares.json (sem ele, só os gargalos valem).
 *                                mapas e imagens (opcionais): ids de mapa e arquivos de imagem que existem; sem eles
 *                                (na página), só o formato é conferido.
 *   validarLugares(lugares, ATLAS) -> [problemas] do lugares.json
 *   contaParaProgresso(missao)   -> false para a demonstração e a missão modelo
 *   modeloDoIndice(indice, id)   -> a entrada de "modelos" do index.json com esse id, ou null
 *   validarMissao(roteiro, ATLAS) -> [problemas]
 *   validarIndice(indice, roteiros) -> [problemas]      roteiros: { id: roteiro } dos arquivos que existem;
 *                                sem roteiros (na página), confere só o formato do index. O index pode ter, ao
 *                                lado de "trilhas", a lista "modelos": [{ "id", "titulo", "resumo" }] das missões
 *                                modelo (roteiro com "modelo": true, título e resumo iguais aos do roteiro).
 *   avaliarRegra(regra, ATLAS)   -> { passam, naoPassam, semDado } (listas de códigos de país) ou null
 *   avaliarDesafio(passo, ATLAS) -> { certas, erradas, semDado } ou null
 *                                rota: certas é o caminho (na ordem), erradas os pontos fora dele, semDado os
 *                                nomes que não existem. afirmacao: certas ['certo'] ou ['errado'] (o botão certo).
 *   avaliarAfirmacao(regra, ATLAS) -> { problemas, verdadeira, numeros, decisao, campos, paises, forma }
 *                                decisao: linhas de texto com os números que decidem (com ano).
 *   acertouRota(passo, nomes)    -> true só com a sequência exata do caminho
 *   acertouAfirmacao(passo, 'certo' | 'errado') -> true se a escolha bate com a resposta calculada
 *   A missão de demonstração ("demonstracao": true no roteiro) não entra no index.json (validarIndice recusa)
 *   e a página só a abre em localhost.
 *   resolverTexto(texto, ATLAS, contexto) -> { texto, numeros, problemas }
 *   numeroDe(ATLAS, a2, campo)   -> { rotulo, valor, texto, frase, ano, obs, ... } ou { erro }
 *                                obs, quando existe, traz os anos por extenso e entra no lugar do ano na tela
 *   agruparNumeros(numeros, ATLAS) -> [{ campo, nome, unidade, fonte: { texto, url }, itens }]   ("de onde vem isso?")
 *   fonteDoCampo(ATLAS, campo), fonteDosMarcadores(ATLAS) -> { texto, url } tirados de ATLAS.meta.fontes, ou null
 *   vizinhas(indice, id) -> { trilha, missao, proxima } no index.json
 */
(function () {
  'use strict';

  const LIMITES = { historias: [2, 3], desafios: [4, 6] };
  const DIFERENCA_MINIMA = 0.10;   // desafio "maior": diferença mínima, em relação ao maior dos dois valores
  const OPS_LIMIAR = ['>', '<', '>=', '<='];
  const OPS_EXTREMO = ['maior', 'menor'];
  const OP_TEXTO = { '>': 'acima de', '<': 'abaixo de', '>=': 'a partir de', '<=': 'até' };
  const OPS_POSICAO = ['maior', 'menor', 'maiores'];
  const CAMINHO = [2, 5];        // desafio "rota": quantos pontos o caminho certo tem
  const TIPOS = ['historia', 'pais', 'ponto', 'maior', 'rota', 'afirmacao'];
  const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  const CHAVES = {
    missao: ['id', 'trilha', 'ordem', 'titulo', 'resumo', 'passos', 'fim', 'demonstracao', 'modelo'],
    fim: ['aprendeu', 'ressalva', 'convite'],
    historia: ['tipo', 'id', 'titulo', 'texto', 'camera', 'pintar', 'fontes', 'premissas', 'lugares', 'linhas', 'mapinha', 'imagem'],
    pais: ['tipo', 'id', 'enunciado', 'explicacao', 'regra', 'pista', 'camera', 'fontes', 'premissas'],
    ponto: ['tipo', 'id', 'enunciado', 'explicacao', 'marcadores', 'certo', 'camera', 'fontes', 'premissas'],
    maior: ['tipo', 'id', 'enunciado', 'explicacao', 'paises', 'campo', 'pede', 'camera', 'fontes', 'premissas'],
    rota: ['tipo', 'id', 'enunciado', 'explicacao', 'origem', 'destino', 'pontos', 'caminho', 'camera', 'fontes', 'premissas'],
    afirmacao: ['tipo', 'id', 'afirmacao', 'explicacao', 'regra', 'pintar', 'camera', 'fontes', 'premissas'],
  };
  // lugares, linhas e o mapinha da explicação valem em todo desafio
  for (const t of ['pais', 'ponto', 'maior', 'rota', 'afirmacao']) CHAVES[t].push('lugares', 'linhas', 'mapinhaExplicacao');
  const LADOS = ['direita', 'esquerda', 'cima', 'baixo'];
  const ESTILOS = ['cheia', 'tracejada'];
  const ARQUIVO_IMAGEM = /^img\/lugares\/[a-z0-9]+(?:-[a-z0-9]+)*\.(?:jpg|jpeg|png|webp)$/;
  const CHAVES_AFIRMACAO = ['pais', 'campo', 'op', 'valor', 'n', 'outro', 'outroCampo', 'conta', 'outraConta'];

  const num = v => typeof v === 'number' && Number.isFinite(v);
  const texto = s => typeof s === 'string' && s.trim() !== '';
  const objeto = o => !!o && typeof o === 'object' && !Array.isArray(o);
  const semMarcadores = s => s.replace(/\{[^{}]*\}/g, '');

  /* ------------------------------------------------------------ formatação (a mesma do Atlas, app.js) */
  const formatos = new Map();   // um formatador por número de casas (criar um a cada número é lento no celular)
  const nf = (v, d = 0) => {
    if (!formatos.has(d)) formatos.set(d, new Intl.NumberFormat('pt-BR', { maximumFractionDigits: d }));
    return formatos.get(d).format(v);
  };
  const mtep = v => `${nf(v, v < 10 ? 1 : 0)} Mtep`;
  const usd = bn => bn >= 1000 ? `US$ ${nf(bn / 1000, 2)} tri`
    : bn >= 1 ? `US$ ${nf(bn, bn < 10 ? 1 : 0)} bi`
    : `US$ ${nf(bn * 1000, bn < 0.01 ? 1 : 0)} mi`;
  const usdSinal = v => (v > 0 ? '+' : v < 0 ? '−' : '') + usd(Math.abs(v));
  // Produção ÷ consumo, dito para vir depois de "produz": "37% do que consome", "4,1 vezes o que consome".
  const ogFmt = v => v < 0.005 ? 'menos de 1% do que consome'
    : v < 1.05 ? `${nf(v * 100)}% do que consome`
    : `${nf(v, 1)} vezes o que consome`;

  /* ------------------------------------------------------------ campos que um roteiro pode citar */
  // A fonte de cada campo é achada em ATLAS.meta.fontes pelo começo do texto "o" (o que a fonte cobre).
  // Texto e endereço saem de lá, nunca daqui: se a fonte sumir dos dados, o verificador falha.
  const FONTE_ENERGIA = 'Produção e consumo de petróleo, gás e carvão';
  const FONTE_COMBUSTIVEIS = 'Combustíveis nas exportações e importações';
  const FONTE_MARCADORES = 'gargalos marítimos';   // trecho do texto da curadoria dos gargalos
  const UNIDADE_MTEP = 'Mtep: milhões de toneladas equivalentes de petróleo, por ano';

  function fossil(k, lado, nome, verbo, de) {
    const x = p => (p && p.en && p.en[k]) || null;
    return {
      nome, unidade: UNIDADE_MTEP, fonte: FONTE_ENERGIA,
      // produção antiga (pVelho) não vale: conta como "sem dado", como nas camadas do Atlas
      ler: p => { const e = x(p); return e && num(e[lado]) && !(lado === 'p' && e.pVelho) ? e[lado] : null; },
      ano: p => { const e = x(p); return e && num(e[`${lado}Ano`]) ? e[`${lado}Ano`] : null; },
      velho: p => { const e = x(p); return lado === 'p' && e && e.pVelho && num(e.p) ? e.pAno || true : null; },
      fmt: mtep,
      frase: v => `${verbo} ${mtep(v)} de ${de}`,
    };
  }
  const CAMPOS = Object.freeze({
    'en.og': Object.freeze({
      nome: 'Produção ÷ consumo de petróleo e gás',
      unidade: 'quanto o país produz para cada unidade que consome, com petróleo e gás somados',
      fonte: FONTE_ENERGIA,
      // O Atlas calcula a conta também com produção antiga (en.ogVelho) quando não há recente. No jogo isso
      // conta como "sem dado": um país que passou a produzir depois daquele ano apareceria do lado errado.
      ler: p => p && p.en && num(p.en.og) && !p.en.ogVelho ? p.en.og : null,
      // petróleo e gás somados: o ano mais recente dos dois (como apAno, em app.js)
      ano: p => {
        const anos = [p && p.en && p.en.oil, p && p.en && p.en.gas].map(x => x && (x.cAno || x.pAno)).filter(num);
        return anos.length ? Math.max(...anos) : null;
      },
      velho: p => {
        if (!(p && p.en && p.en.ogVelho && num(p.en.og))) return null;
        const anos = ['oil', 'gas'].map(k => p.en[k] && p.en[k].pVelho ? p.en[k].pAno : null).filter(num);
        return anos.length ? Math.min(...anos) : true;
      },
      fmt: ogFmt,
      frase: v => `produz ${ogFmt(v)}`,
    }),
    'en.oil.p': Object.freeze(fossil('oil', 'p', 'Produção de petróleo', 'produz', 'petróleo')),
    'en.oil.c': Object.freeze(fossil('oil', 'c', 'Consumo de petróleo', 'consome', 'petróleo')),
    'en.gas.p': Object.freeze(fossil('gas', 'p', 'Produção de gás natural', 'produz', 'gás natural')),
    'en.gas.c': Object.freeze(fossil('gas', 'c', 'Consumo de gás natural', 'consome', 'gás natural')),
    'comb.saldo': Object.freeze({
      nome: 'Saldo comercial de combustíveis',
      unidade: 'dólares por ano: exportações menos importações de combustíveis e produtos relacionados, como petróleo, gás e carvão (estimativa: a participação dos combustíveis no comércio, aplicada ao total de bens)',
      fonte: FONTE_COMBUSTIVEIS,
      ler: p => p && p.comb && num(p.comb.saldo) ? p.comb.saldo : null,
      ano: p => p && p.ano && num(p.ano.comb) ? p.ano.comb : null,
      velho: () => null,
      // A estimativa aplica a participação de um ano ao total de bens, que pode ser de outro: aí o texto diz os dois.
      obs: p => {
        const totais = [p.ano.exp, p.ano.imp].filter(num);
        if (!totais.length || totais.every(a => a === p.ano.comb)) return null;
        const min = Math.min(...totais), max = Math.max(...totais);
        return `participação de ${p.ano.comb} sobre o comércio de ${min === max ? min : min + ' a ' + max}`;
      },
      fmt: usdSinal,
      frase: v => `tem saldo de ${usdSinal(v)} em combustíveis`,
    }),
  });
  const temCampo = id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(CAMPOS, id);

  /* ------------------------------------------------------------ leitura dos dados */
  // Países válidos de ATLAS e o índice por código, guardados por lista de países (a lista não muda depois de carregada).
  const indices = new WeakMap();
  function indiceDe(ATLAS) {
    const bruto = objeto(ATLAS) && Array.isArray(ATLAS.paises) ? ATLAS.paises : null;
    if (!bruto) return { lista: [], porA2: new Map() };
    let i = indices.get(bruto);
    if (!i || i.n !== bruto.length) {
      const lista = bruto.filter(p => objeto(p) && texto(p.a2) && texto(p.nome));
      i = { n: bruto.length, lista, porA2: new Map(lista.map(p => [p.a2, p])) };
      indices.set(bruto, i);
    }
    return i;
  }
  const paisesDe = ATLAS => indiceDe(ATLAS).lista;
  const paisDe = (ATLAS, a2) => indiceDe(ATLAS).porA2.get(a2) || null;
  const gargalosDe = ATLAS => (objeto(ATLAS) && Array.isArray(ATLAS.gargalos) ? ATLAS.gargalos : []).filter(g => objeto(g) && texto(g.nome) && num(g.lat) && num(g.lng));
  const fontesDe = ATLAS => (objeto(ATLAS) && objeto(ATLAS.meta) && Array.isArray(ATLAS.meta.fontes) ? ATLAS.meta.fontes : []).filter(f => objeto(f) && texto(f.o) && texto(f.f));
  const comoFonte = f => f ? { texto: f.f, url: texto(f.u) && /^https?:\/\//.test(f.u) ? f.u : null } : null;

  function fonteDoCampo(ATLAS, campoId) {
    if (!temCampo(campoId)) return null;
    // o texto tem de bater inteiro e uma vez só: com duas entradas parecidas, a fonte errada apareceria sem aviso
    const achadas = fontesDe(ATLAS).filter(f => f.o === CAMPOS[campoId].fonte);
    return achadas.length === 1 ? comoFonte(achadas[0]) : null;
  }
  const fonteDosMarcadores = ATLAS => {
    const achadas = fontesDe(ATLAS).filter(f => f.o.includes(FONTE_MARCADORES));
    return achadas.length === 1 ? comoFonte(achadas[0]) : null;
  };

  /* ------------------------------------------------------------ lugares (lugares.json e gargalos) */
  const dataIso = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
  const urlValida = s => texto(s) && /^https?:\/\/[^\s/]+\.[^\s]+$/.test(s);
  // Problemas do lugares.json: { chave: { nome, lat, lng, fonte: { texto, url, lidoEm, licenca } } }.
  function validarLugares(lugares, ATLAS) {
    if (!objeto(lugares)) return ['lugares.json precisa ser um objeto { chave: lugar }'];
    const l = [], gargalos = new Set(gargalosDe(ATLAS).map(g => g.nome));
    for (const [chave, x] of Object.entries(lugares)) {
      const onde = `lugares.json, "${chave}"`;
      if (!texto(chave)) { l.push('lugares.json: chave vazia'); continue; }
      if (gargalos.has(chave)) l.push(`${onde}: o nome já é de um ponto de ATLAS.gargalos (use o ponto, não repita)`);
      if (!objeto(x)) { l.push(`${onde}: precisa ser um objeto com "nome", "lat", "lng" e "fonte"`); continue; }
      for (const k of Object.keys(x)) if (!['nome', 'lat', 'lng', 'fonte'].includes(k)) l.push(`${onde}: chave desconhecida: "${k}"`);
      if (!texto(x.nome)) l.push(`${onde}: falta o "nome" a mostrar`);
      if (!num(x.lat) || Math.abs(x.lat) > 90 || !num(x.lng) || Math.abs(x.lng) > 180) l.push(`${onde}: "lat" e "lng" precisam ser números válidos`);
      const f = x.fonte;
      if (!objeto(f)) { l.push(`${onde}: falta a "fonte" da posição`); continue; }
      for (const k of Object.keys(f)) if (!['texto', 'url', 'lidoEm', 'licenca'].includes(k)) l.push(`${onde}, fonte: chave desconhecida: "${k}"`);
      if (!texto(f.texto)) l.push(`${onde}, fonte: falta o "texto"`);
      if (!urlValida(f.url)) l.push(`${onde}, fonte: falta o endereço em "url"`);
      if (!dataIso(f.lidoEm)) l.push(`${onde}, fonte: falta a data de leitura em "lidoEm" (AAAA-MM-DD)`);
      if (!texto(f.licenca)) l.push(`${onde}, fonte: falta a "licenca"`);
    }
    return l;
  }
  // Lugares que um passo pode citar: os de lugares.json que passam na validação e os gargalos (com o nome curto).
  function lugaresConhecidos(ATLAS, lugares) {
    const m = new Map();
    for (const g of gargalosDe(ATLAS)) m.set(g.nome, { chave: g.nome, nome: g.nome, lat: g.lat, lng: g.lng, gargalo: true, fonte: null });
    if (objeto(lugares)) for (const [chave, x] of Object.entries(lugares)) {
      if (m.has(chave) || validarLugares({ [chave]: x }, ATLAS).length) continue;
      m.set(chave, { chave, nome: x.nome, lat: x.lat, lng: x.lng, gargalo: false, fonte: { texto: x.fonte.texto, url: x.fonte.url, lidoEm: x.fonte.lidoEm, licenca: x.fonte.licenca } });
    }
    return m;
  }
  const contaParaProgresso = missao => !!missao && missao.demonstracao !== true && missao.modelo !== true;

  // Países com e sem o dado do campo.
  function leitura(ATLAS, campoId) {
    const c = CAMPOS[campoId], com = [], sem = [];
    for (const p of paisesDe(ATLAS)) { const v = c.ler(p); if (v == null) sem.push(p); else com.push({ pais: p, v }); }
    return { com, sem };
  }
  // "2024" ou "2023 a 2025"; null se algum país da lista não tiver o ano.
  function anosDe(paises, campoId) {
    const anos = paises.map(p => CAMPOS[campoId].ano(p));
    if (!anos.length || anos.some(a => !num(a))) return null;
    const min = Math.min(...anos), max = Math.max(...anos);
    return min === max ? String(min) : `${min} a ${max}`;
  }

  /* Um número de um país, pronto para o texto e para "de onde vem isso?". Sem dado, dado antigo ou sem ano: { erro }. */
  function numeroDe(ATLAS, a2, campoId) {
    if (!temCampo(campoId)) return { erro: `campo desconhecido: ${campoId}` };
    const p = paisDe(ATLAS, a2);
    if (!p) return { erro: `país inexistente nos dados: ${a2}` };
    const c = CAMPOS[campoId], v = c.ler(p);
    if (v == null) {
      const velho = c.velho(p);
      return { erro: velho ? `${p.nome} só tem dado antigo de "${c.nome}"${num(velho) ? ` (de ${velho})` : ''}, que não vale` : `o Atlas não tem "${c.nome}" de ${p.nome}`, semDado: true };
    }
    const ano = c.ano(p);
    if (!num(ano)) return { erro: `"${c.nome}" de ${p.nome} está sem o ano do dado` };
    return { chave: `v|${campoId}|${p.a2}`, campo: campoId, a2: p.a2, rotulo: p.nome, valor: v, texto: c.fmt(v), frase: c.frase(v), ano: String(ano), obs: c.obs ? c.obs(p) : null };
  }

  /* ------------------------------------------------------------ regras */
  function problemasDaRegra(regra) {
    if (!objeto(regra)) return ['a regra precisa ser um objeto com "campo" e "op"'];
    const l = [];
    if (!temCampo(regra.campo)) l.push(`campo desconhecido: ${JSON.stringify(regra.campo)} (os campos aceitos são ${Object.keys(CAMPOS).join(', ')})`);
    if (OPS_LIMIAR.includes(regra.op)) { if (!num(regra.valor)) l.push(`a regra "${regra.op}" precisa de "valor" numérico`); }
    else if (regra.op === 'maiores') { if (!Number.isInteger(regra.n) || regra.n < 1) l.push('a regra "maiores" precisa de "n" inteiro, a partir de 1'); }
    else if (!OPS_EXTREMO.includes(regra.op)) l.push(`operação desconhecida: ${JSON.stringify(regra.op)} (valem >, <, >=, <=, maior, menor e maiores)`);
    return l;
  }
  const passaLimiar = (v, op, x) => op === '>' ? v > x : op === '<' ? v < x : op === '>=' ? v >= x : v <= x;

  function avaliarRegra(regra, ATLAS) {
    if (problemasDaRegra(regra).length) return null;
    const { com, sem } = leitura(ATLAS, regra.campo);
    let passa = () => false;
    if (OPS_LIMIAR.includes(regra.op)) passa = o => passaLimiar(o.v, regra.op, regra.valor);
    else if (com.length) {
      const vs = com.map(o => o.v);
      if (regra.op === 'maior') { const m = Math.max(...vs); passa = o => o.v === m; }
      else if (regra.op === 'menor') { const m = Math.min(...vs); passa = o => o.v === m; }
      else { const corte = vs.sort((a, b) => b - a)[Math.min(regra.n, vs.length) - 1]; passa = o => o.v >= corte; }
    }
    return {
      passam: com.filter(passa).map(o => o.pais.a2),
      naoPassam: com.filter(o => !passa(o)).map(o => o.pais.a2),
      semDado: sem.map(p => p.a2),
    };
  }

  // Registro de uma contagem, para "de onde vem isso?".
  function numeroDaConta(ATLAS, campoId, op, valor) {
    const { com } = leitura(ATLAS, campoId);
    const ano = anosDe(com.map(o => o.pais), campoId);
    if (!com.length) return { erro: `nenhum país tem "${CAMPOS[campoId].nome}"` };
    if (!ano) return { erro: `há país com "${CAMPOS[campoId].nome}" sem o ano do dado` };
    if (op == null) return { chave: `t|${campoId}`, campo: campoId, rotulo: 'Países com o dado', valor: com.length, texto: nf(com.length), ano, obs: null };
    const n = com.filter(o => passaLimiar(o.v, op, valor)).length;
    return { chave: `n|${campoId}|${op}|${valor}`, campo: campoId, rotulo: `Países com valor ${OP_TEXTO[op]} ${nf(valor, 2)}`, valor: n, texto: nf(n), ano, obs: null };
  }

  /* ------------------------------------------------------------ afirmação (certo ou errado no mapa) */
  // Limite escrito na regra, com a unidade do campo ("100 Mtep"); zero por extenso.
  const limiteDe = (campoId, v) => v === 0 ? 'zero' : CAMPOS[campoId].fmt(v);
  const linhaDoNumero = n => `${n.rotulo}: ${n.frase} (${n.obs || n.ano})`;
  // Os dois lados de uma comparação perto demais um do outro: a pergunta não é justa (a mesma régua do "maior").
  function pertoDemais(a, b) {
    const base = Math.max(Math.abs(a), Math.abs(b));
    return base ? Math.abs(a - b) / base < DIFERENCA_MINIMA : true;
  }
  // Uma contagem da regra: { campo, op (de limiar), valor }.
  function contaDaRegra(spec, nome, ATLAS, problemas) {
    if (!objeto(spec)) { problemas.push(`"${nome}" precisa ser um objeto com "campo", "op" e "valor"`); return null; }
    for (const k of Object.keys(spec)) if (!['campo', 'op', 'valor'].includes(k)) problemas.push(`"${nome}": chave desconhecida: "${k}"`);
    if (!temCampo(spec.campo)) { problemas.push(`"${nome}": campo desconhecido: ${JSON.stringify(spec.campo)} (os campos aceitos são ${Object.keys(CAMPOS).join(', ')})`); return null; }
    if (!OPS_LIMIAR.includes(spec.op) || !num(spec.valor)) { problemas.push(`"${nome}" precisa de "op" (>, <, >= ou <=) e "valor" numérico`); return null; }
    const n = numeroDaConta(ATLAS, spec.campo, spec.op, spec.valor);
    if (n.erro) { problemas.push(`"${nome}": ${n.erro}`); return null; }
    n.linha = `${CAMPOS[spec.campo].nome} ${OP_TEXTO[spec.op]} ${limiteDe(spec.campo, spec.valor)}: ${nf(n.valor)} ${n.valor === 1 ? 'país' : 'países'} (${n.ano})`;
    return n;
  }
  // Número de um país para a afirmação: sem ele, a afirmação não pode ser decidida.
  function ladoDoPais(ATLAS, a2, campoId, problemas) {
    if (typeof a2 !== 'string' || !paisDe(ATLAS, a2)) { problemas.push(`país inexistente nos dados: ${JSON.stringify(a2)}`); return null; }
    if (!temCampo(campoId)) { problemas.push(`campo desconhecido: ${JSON.stringify(campoId)} (os campos aceitos são ${Object.keys(CAMPOS).join(', ')})`); return null; }
    const n = numeroDe(ATLAS, a2, campoId);
    if (n.erro) { problemas.push(`a afirmação não pode ser decidida: ${n.erro}`); return null; }
    return n;
  }
  function formaDaAfirmacao(r) {
    const sem = (...ks) => ks.every(k => r[k] == null);
    if (r.pais != null && r.conta == null && sem('outraConta')) {
      if (OPS_LIMIAR.includes(r.op) && r.valor != null && sem('outro', 'outroCampo', 'n')) return 'pais-valor';
      if (OPS_LIMIAR.includes(r.op) && r.valor == null && sem('n') && (r.outro != null || r.outroCampo != null)) return 'pais-outro';
      if (OPS_POSICAO.includes(r.op) && sem('valor', 'outro', 'outroCampo') && (r.op === 'maiores') === (r.n != null)) return 'pais-posicao';
    }
    if (r.conta != null && sem('pais', 'campo', 'outro', 'outroCampo', 'n') && OPS_LIMIAR.includes(r.op)) {
      if (r.valor != null && r.outraConta == null) return 'conta-valor';
      if (r.valor == null && r.outraConta != null) return 'conta-conta';
    }
    return null;
  }

  /* Decide uma afirmação nos dados. verdadeira: true ou false (null se houver problema). decisao: as linhas
     de texto com os números que decidiram. campos e paises: o que a afirmação cita (para conferir a pista). */
  function avaliarAfirmacao(regra, ATLAS) {
    const problemas = [], numeros = [], decisao = [], campos = [], paises = [];
    const fora = () => ({ problemas, verdadeira: null, numeros: [], decisao: [], campos, paises, forma: null, condicao: null });
    if (!objeto(regra)) { problemas.push('a regra da afirmação precisa ser um objeto (as formas estão no cabeçalho de regras.js)'); return fora(); }
    for (const k of Object.keys(regra)) if (!CHAVES_AFIRMACAO.includes(k)) problemas.push(`"regra": chave desconhecida: "${k}"`);
    const forma = formaDaAfirmacao(regra);
    if (!forma) {
      problemas.push('forma de regra desconhecida: valem país contra número, país contra país ou outro campo, posição do país (maior, menor, maiores com "n"), contagem contra número e contagem contra contagem');
      return fora();
    }
    let verdadeira = null, condicao = null;
    if (forma.startsWith('pais')) {
      const a = ladoDoPais(ATLAS, regra.pais, regra.campo, problemas);
      if (!a) return fora();
      paises.push(a.a2); campos.push(regra.campo);
      numeros.push(a);
      decisao.push(linhaDoNumero(a));
      if (forma === 'pais-valor') {
        if (!num(regra.valor)) { problemas.push('"valor" precisa ser um número'); return fora(); }
        verdadeira = passaLimiar(a.valor, regra.op, regra.valor);
        decisao.push(`Limite da afirmação: ${OP_TEXTO[regra.op]} ${limiteDe(regra.campo, regra.valor)}`);
        if (pertoDemais(a.valor, regra.valor)) problemas.push(`o valor e o limite estão perto demais para a afirmação ser justa (${a.rotulo}: ${a.texto}; limite: ${limiteDe(regra.campo, regra.valor)}; o mínimo de diferença é ${nf(DIFERENCA_MINIMA * 100)}%)`);
        condicao = { campo: regra.campo, op: regra.op, valor: regra.valor };
      } else if (forma === 'pais-outro') {
        const outro = regra.outro == null ? regra.pais : regra.outro;
        const outroCampo = regra.outroCampo == null ? regra.campo : regra.outroCampo;
        if (outro === regra.pais && outroCampo === regra.campo) { problemas.push('os dois lados da comparação são o mesmo número: mude "outro" ou "outroCampo"'); return fora(); }
        const b = ladoDoPais(ATLAS, outro, outroCampo, problemas);
        if (!b) return fora();
        if (CAMPOS[outroCampo].unidade !== CAMPOS[regra.campo].unidade) { problemas.push(`os campos ${regra.campo} e ${outroCampo} têm unidades diferentes: não dá para comparar`); return fora(); }
        if (!paises.includes(b.a2)) paises.push(b.a2);
        if (!campos.includes(outroCampo)) campos.push(outroCampo);
        numeros.push(b);
        decisao.push(linhaDoNumero(b));
        verdadeira = passaLimiar(a.valor, regra.op, b.valor);
        if (pertoDemais(a.valor, b.valor)) problemas.push(`os dois lados estão perto demais para a afirmação ser justa (${a.rotulo}: ${a.texto}; ${b.rotulo}: ${b.texto}; o mínimo de diferença é ${nf(DIFERENCA_MINIMA * 100)}%)`);
        condicao = { outro, outroCampo };
      } else {   // posição
        const { com } = leitura(ATLAS, regra.campo);
        if (regra.op === 'maiores' && (!Number.isInteger(regra.n) || regra.n < 1 || regra.n >= com.length)) {
          problemas.push(`"maiores" precisa de "n" inteiro, de 1 até menos que os ${com.length} países com o dado`); return fora();
        }
        const r = avaliarRegra({ campo: regra.campo, op: regra.op, n: regra.n }, ATLAS);
        verdadeira = r.passam.includes(a.a2);
        const sentido = regra.op === 'menor' ? 1 : -1;
        const posicao = 1 + com.filter(o => sentido * (o.v - a.valor) < 0).length;
        decisao.push(`Posição: ${a.rotulo} em ${posicao}º lugar entre ${com.length} países com o dado, do ${regra.op === 'menor' ? 'menor' : 'maior'} para o ${regra.op === 'menor' ? 'maior' : 'menor'} valor`);
        if (regra.op !== 'maiores' && !r.passam.includes(a.a2) && r.passam.length) {
          const lider = numeroDe(ATLAS, r.passam[0], regra.campo);
          if (!lider.erro) { numeros.push(lider); decisao.push(`${regra.op === 'menor' ? 'O menor valor' : 'O maior valor'}: ${linhaDoNumero(lider)}`); }
        }
        condicao = { campo: regra.campo, op: regra.op, n: regra.n };
      }
    } else {
      const a = contaDaRegra(regra.conta, 'conta', ATLAS, problemas);
      if (!a) return fora();
      campos.push(regra.conta.campo);
      numeros.push(a);
      decisao.push(a.linha);
      if (forma === 'conta-valor') {
        if (!Number.isInteger(regra.valor) || regra.valor < 0) { problemas.push('na contagem, "valor" precisa ser um número inteiro de países, a partir de zero'); return fora(); }
        verdadeira = passaLimiar(a.valor, regra.op, regra.valor);
        decisao.push(`Limite da afirmação: ${OP_TEXTO[regra.op]} ${nf(regra.valor)} ${regra.valor === 1 ? 'país' : 'países'}`);
        if (pertoDemais(a.valor, regra.valor)) problemas.push(`a contagem e o limite estão perto demais para a afirmação ser justa (${nf(a.valor)} contra ${nf(regra.valor)}; o mínimo de diferença é ${nf(DIFERENCA_MINIMA * 100)}%)`);
      } else {
        const b = contaDaRegra(regra.outraConta, 'outraConta', ATLAS, problemas);
        if (!b) return fora();
        if (b.chave === a.chave) { problemas.push('"conta" e "outraConta" são a mesma contagem'); return fora(); }
        if (!campos.includes(regra.outraConta.campo)) campos.push(regra.outraConta.campo);
        numeros.push(b);
        decisao.push(b.linha);
        verdadeira = passaLimiar(a.valor, regra.op, b.valor);
        if (pertoDemais(a.valor, b.valor)) problemas.push(`as duas contagens estão perto demais para a afirmação ser justa (${nf(a.valor)} contra ${nf(b.valor)}; o mínimo de diferença é ${nf(DIFERENCA_MINIMA * 100)}%)`);
      }
    }
    if (problemas.length) return fora();
    return { problemas, verdadeira, numeros, decisao, campos, paises, forma, condicao };
  }

  const acertouRota = (passo, nomes) => !!passo && Array.isArray(passo.caminho) && Array.isArray(nomes)
    && nomes.length === passo.caminho.length && nomes.every((n, i) => n === passo.caminho[i]);
  const acertouAfirmacao = (passo, escolha) => !!passo && (escolha === 'certo' || escolha === 'errado') && escolha === passo.certo;

  /* Resposta de um desafio: certas, erradas e sem dado (códigos de país; nomes de marcador no "ponto").
     Devolve null quando o passo não tem o mínimo para a conta (a validação diz o que falta). */
  function avaliarDesafio(passo, ATLAS) {
    if (!objeto(passo)) return null;
    if (passo.tipo === 'pais') {
      const r = avaliarRegra(passo.regra, ATLAS);
      return r && { certas: r.passam, erradas: r.naoPassam, semDado: r.semDado };
    }
    if (passo.tipo === 'ponto') {
      if (!Array.isArray(passo.marcadores) || !texto(passo.certo)) return null;
      const existe = new Set(gargalosDe(ATLAS).map(g => g.nome));
      const lista = [...new Set(passo.marcadores.filter(texto))];
      return {
        certas: lista.filter(n => n === passo.certo && existe.has(n)),
        erradas: lista.filter(n => n !== passo.certo && existe.has(n)),
        semDado: lista.filter(n => !existe.has(n)),
      };
    }
    if (passo.tipo === 'maior') {
      if (!Array.isArray(passo.paises) || passo.paises.length !== 2 || !temCampo(passo.campo) || !OPS_EXTREMO.includes(passo.pede)) return null;
      const lados = passo.paises.map(a2 => ({ a2, n: numeroDe(ATLAS, a2, passo.campo) }));
      const semDado = lados.filter(l => l.n.erro).map(l => l.a2);
      if (semDado.length || lados[0].n.valor === lados[1].n.valor) return { certas: [], erradas: [], semDado };
      const maior = lados[0].n.valor > lados[1].n.valor ? 0 : 1, certo = passo.pede === 'maior' ? maior : 1 - maior;
      return { certas: [lados[certo].a2], erradas: [lados[1 - certo].a2], semDado: [] };
    }
    if (passo.tipo === 'rota') {
      if (!Array.isArray(passo.pontos) || !Array.isArray(passo.caminho)) return null;
      const existe = new Set(gargalosDe(ATLAS).map(g => g.nome));
      const pontos = [...new Set(passo.pontos.filter(texto))];
      const caminho = passo.caminho.filter(texto);
      return {
        certas: caminho.filter(n => existe.has(n) && pontos.includes(n)),
        erradas: pontos.filter(n => existe.has(n) && !caminho.includes(n)),
        semDado: pontos.filter(n => !existe.has(n)),
      };
    }
    if (passo.tipo === 'afirmacao') {
      const r = avaliarAfirmacao(passo.regra, ATLAS);
      if (r.verdadeira == null) return null;
      return r.verdadeira ? { certas: ['certo'], erradas: ['errado'], semDado: [] } : { certas: ['errado'], erradas: ['certo'], semDado: [] };
    }
    return null;
  }

  /* ------------------------------------------------------------ marcadores de texto */
  // PAIS de um marcador: código, "certo"/"errado" (resposta calculada) ou maior(campo)/menor(campo).
  function resolverPais(token, ATLAS, ctx) {
    if (/^[A-Z]{2}$/.test(token)) {
      const p = paisDe(ATLAS, token);
      return p ? { pais: p, numeros: [] } : { erro: `país inexistente nos dados: ${token}` };
    }
    if (token === 'certo' || token === 'errado') {
      if (ctx.semResposta) return { erro: `"${token}" entregaria a resposta: só vale na explicação` };
      const a2 = ctx[token];
      if (!a2) return { erro: token === 'certo' ? '"certo" só vale em desafio com uma única resposta certa' : '"errado" só vale em desafio do tipo "maior"' };
      const p = paisDe(ATLAS, a2);
      return p ? { pais: p, numeros: [] } : { erro: `país inexistente nos dados: ${a2}` };
    }
    const m = /^(maior|menor)\(([^()]*)\)$/.exec(token);
    if (m) {
      const campoId = m[2].trim();
      if (!temCampo(campoId)) return { erro: `campo desconhecido: ${campoId}` };
      const r = avaliarRegra({ campo: campoId, op: m[1] }, ATLAS);
      if (r.passam.length !== 1) return { erro: r.passam.length ? `há empate no ${m[1]} valor de "${CAMPOS[campoId].nome}"` : `nenhum país tem "${CAMPOS[campoId].nome}"` };
      const n = numeroDe(ATLAS, r.passam[0], campoId);
      return n.erro ? { erro: n.erro } : { pais: paisDe(ATLAS, r.passam[0]), numeros: [n] };
    }
    return { erro: `não sei que país é "${token}" (use o código de duas letras, certo, errado, maior(campo) ou menor(campo))` };
  }

  function resolverMarcador(dentro, ATLAS, ctx) {
    const [tipo, ...args] = dentro.split(':').map(s => s.trim());
    const falta = n => args.length !== n ? { erro: `"${tipo}" pede ${n} ${n === 1 ? 'parte' : 'partes'} depois do nome` } : null;
    if (tipo === 'valor' || tipo === 'ano') {
      const f = falta(2); if (f) return f;
      const rp = resolverPais(args[0], ATLAS, ctx); if (rp.erro) return rp;
      const n = numeroDe(ATLAS, rp.pais.a2, args[1]); if (n.erro) return n;
      return { texto: tipo === 'valor' ? n.texto : n.ano, numeros: [...rp.numeros, n] };
    }
    if (tipo === 'nome') {
      const f = falta(1); if (f) return f;
      if (args[0] === 'certo' && ctx.certoNome && !ctx.semResposta) return { texto: ctx.certoNome, numeros: [] };
      const rp = resolverPais(args[0], ATLAS, ctx); if (rp.erro) return rp;
      return { texto: rp.pais.nome, numeros: rp.numeros };
    }
    if (tipo === 'razao') {
      const f = falta(3); if (f) return f;
      const numeros = [], lados = [];
      for (const t of args.slice(0, 2)) {
        const rp = resolverPais(t, ATLAS, ctx); if (rp.erro) return rp;
        const n = numeroDe(ATLAS, rp.pais.a2, args[2]); if (n.erro) return n;
        numeros.push(...rp.numeros, n);
        lados.push(n);
      }
      if (!(lados[0].valor > 0) || !(lados[1].valor > 0)) return { erro: 'a razão só vale com os dois valores acima de zero' };
      return { texto: nf(lados[0].valor / lados[1].valor, 1), numeros };
    }
    if (tipo === 'conta') {
      const f = falta(1); if (f) return f;
      const m = /^([\w.]+)\s*(>=|<=|>|<)\s*(-?\d+(?:\.\d+)?)$/.exec(args[0]);
      if (!m) return { erro: 'a conta se escreve como campo, operador e número: {conta:en.og>1}' };
      if (!temCampo(m[1])) return { erro: `campo desconhecido: ${m[1]}` };
      const n = numeroDaConta(ATLAS, m[1], m[2], Number(m[3])); if (n.erro) return n;
      return { texto: n.texto, numeros: [n] };
    }
    if (tipo === 'total') {
      const f = falta(1); if (f) return f;
      if (!temCampo(args[0])) return { erro: `campo desconhecido: ${args[0]}` };
      const n = numeroDaConta(ATLAS, args[0]); if (n.erro) return n;
      return { texto: n.texto, numeros: [n] };
    }
    return { erro: `marcador desconhecido: "${tipo}" (valem valor, ano, nome, razao, conta e total)` };
  }

  /* Troca os marcadores {…} de um texto pelos números dos dados. numeros: o que foi usado, para a fonte. */
  function resolverTexto(txt, ATLAS, ctx = {}) {
    const numeros = [], problemas = [];
    const saida = String(txt ?? '').replace(/\{([^{}]*)\}/g, (tudo, dentro) => {
      const r = resolverMarcador(dentro.trim(), ATLAS, ctx);
      if (r.erro) { problemas.push(`o marcador ${tudo} não resolve: ${r.erro}`); return tudo; }
      numeros.push(...r.numeros);
      return r.texto;
    });
    if (/[{}]/.test(semMarcadores(String(txt ?? '')))) problemas.push('há uma chave { ou } solta no texto');
    return { texto: saida, numeros, problemas };
  }

  /* Junta os números por campo, sem repetir, com a unidade e a fonte de cada campo. */
  function agruparNumeros(numeros, ATLAS) {
    const grupos = new Map();
    for (const n of numeros || []) {
      if (!n || n.erro || !temCampo(n.campo)) continue;
      if (!grupos.has(n.campo)) grupos.set(n.campo, new Map());
      if (!grupos.get(n.campo).has(n.chave)) grupos.get(n.campo).set(n.chave, n);
    }
    return [...grupos].map(([campo, itens]) => ({
      campo, nome: CAMPOS[campo].nome, unidade: CAMPOS[campo].unidade, fonte: fonteDoCampo(ATLAS, campo),
      itens: [...itens.values()].map(n => ({ rotulo: n.rotulo, texto: n.texto, ano: n.ano, obs: n.obs || null })),
    }));
  }

  /* ------------------------------------------------------------ premissas do texto */
  const PREMISSA = /^([A-Z]{2}):([\w.]+)\s*(>=|<=|>|<)\s*(?:([A-Z]{2}):([\w.]+)|(-?\d+(?:\.\d+)?))$/;
  // Devolve o problema da premissa (texto), ou null quando ela vale nos dados.
  function problemaDaPremissa(premissa, ATLAS) {
    if (!texto(premissa)) return 'premissa vazia';
    const m = PREMISSA.exec(premissa.trim());
    if (!m) return `não entendi a premissa "${premissa}" (o formato é "BR:en.oil.p > QA:en.oil.p" ou "JP:en.og < 0.1")`;
    const a = numeroDe(ATLAS, m[1], m[2]);
    if (a.erro) return `premissa "${premissa}": ${a.erro}`;
    let b = null, x = Number(m[6]);
    if (m[4]) { b = numeroDe(ATLAS, m[4], m[5]); if (b.erro) return `premissa "${premissa}": ${b.erro}`; x = b.valor; }
    if (passaLimiar(a.valor, m[3], x)) return null;
    return `a premissa "${premissa}" não vale mais nos dados (${a.rotulo}: ${a.texto}${b ? `; ${b.rotulo}: ${b.texto}` : ''}): o texto do passo precisa ser revisto`;
  }

  /* ------------------------------------------------------------ validação e preparo de uma missão */
  const dataValida = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s)
    && Number.isFinite(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().startsWith(s);

  function preparar(roteiro, ATLAS, opcoes = {}) {
    // opcoes.hoje (AAAA-MM-DD): com ela, data de leitura no futuro é problema. Só o verificador passa a data:
    // na página, o relógio errado de um aparelho não pode derrubar a missão.
    const hoje = dataValida(opcoes.hoje) ? opcoes.hoje : null;
    const problemas = [], avisos = [];
    const sair = () => ({ problemas, avisos, missao: null });
    if (!objeto(roteiro)) { problemas.push('o roteiro não é um objeto'); return sair(); }
    if (!paisesDe(ATLAS).length) { problemas.push('os dados do Atlas não têm países'); return sair(); }
    const erro = (onde, msg) => problemas.push(onde ? `${onde}: ${msg}` : msg);
    const chaves = (o, tipo, onde) => {
      for (const k of Object.keys(o)) if (!CHAVES[tipo].includes(k)) erro(onde, `chave desconhecida: "${k}" (as aceitas são ${CHAVES[tipo].join(', ')})`);
    };

    // Texto do roteiro: obrigatório, sem algarismo fora de marcador, com todo marcador resolvido.
    // comFonte: o passo traz fonte externa, então o número escrito é fato da fonte (ver o cabeçalho).
    function txt(onde, nome, valor, ctx, numeros, comFonte = false) {
      if (!texto(valor)) { erro(onde, `"${nome}" ausente ou vazio`); return ''; }
      if (!comFonte && /\d/.test(semMarcadores(valor))) erro(onde, `"${nome}" tem número escrito à mão: número de dado vem de marcador (por exemplo {valor:BR:en.oil.p}); o resto se escreve por extenso`);
      const r = resolverTexto(valor, ATLAS, ctx);
      for (const m of r.problemas) erro(onde, `"${nome}": ${m}`);
      numeros.push(...r.numeros);
      return r.texto;
    }
    const temFonte = passo => Array.isArray(passo.fontes) && passo.fontes.length > 0;
    function cameraDe(c, onde) {
      if (c == null) return null;
      if (!objeto(c)) { erro(onde, '"camera" precisa ser { "pais": "BR" } ou { "lat": 0, "lng": 0 }'); return null; }
      const alt = c.altitude;
      if (alt != null && !(num(alt) && alt >= 0.3 && alt <= 5)) { erro(onde, '"camera.altitude" precisa ficar entre 0.3 e 5'); return null; }
      const extra = alt == null ? {} : { altitude: alt };
      if (c.pais != null) {
        if (!paisDe(ATLAS, c.pais)) { erro(onde, `"camera": país inexistente nos dados: ${JSON.stringify(c.pais)}`); return null; }
        return { pais: c.pais, ...extra };
      }
      if (num(c.lat) && num(c.lng) && Math.abs(c.lat) <= 90 && Math.abs(c.lng) <= 180) return { lat: c.lat, lng: c.lng, ...extra };
      erro(onde, '"camera" precisa de "pais" ou de "lat" e "lng" válidos');
      return null;
    }
    // Fato que não está nos dados: texto, endereço e data de leitura.
    function fontesDoPasso(lista, onde, obrigatorio) {
      if (lista == null) { if (obrigatorio) erro(onde, 'falta "fontes": este passo afirma algo que não está nos dados do Atlas'); return []; }
      if (!Array.isArray(lista) || !lista.length) { erro(onde, '"fontes" precisa ser uma lista com pelo menos uma fonte'); return []; }
      const boas = [];
      lista.forEach((f, i) => {
        const aqui = `${onde}, fonte ${i + 1}`;
        if (!objeto(f)) return erro(aqui, 'precisa ser um objeto com "texto", "url" e "lidoEm"');
        let ok = true;
        if (!texto(f.texto)) { erro(aqui, 'falta o "texto" (quem publica e o nome da página)'); ok = false; }
        if (!texto(f.url) || !/^https?:\/\/[^\s/]+\.[^\s]+$/.test(f.url)) { erro(aqui, 'falta o endereço em "url" (começando por http:// ou https://)'); ok = false; }
        if (!dataValida(f.lidoEm)) { erro(aqui, 'falta a data de leitura em "lidoEm" (AAAA-MM-DD)'); ok = false; }
        else if (hoje && f.lidoEm > hoje) { erro(aqui, `a data de leitura (${f.lidoEm}) está no futuro`); ok = false; }
        if (f.conferir != null && typeof f.conferir !== 'boolean') { erro(aqui, '"conferir" precisa ser true ou false'); ok = false; }
        for (const k of Object.keys(f)) if (!['texto', 'url', 'lidoEm', 'conferir'].includes(k)) { erro(aqui, `chave desconhecida: "${k}"`); ok = false; }
        if (!ok) return;
        if (f.conferir) avisos.push(`${aqui}: marcada com "conferir" (abrir ${f.url} no navegador e tirar a marca)`);
        boas.push({ texto: f.texto, url: f.url, lidoEm: f.lidoEm, conferir: !!f.conferir });
      });
      return boas;
    }
    function premissasDe(lista, onde) {
      if (lista == null) return;
      if (!Array.isArray(lista)) return erro(onde, '"premissas" precisa ser uma lista de textos');
      for (const p of lista) { const m = problemaDaPremissa(p, ATLAS); if (m) erro(onde, m); }
    }
    // Lugares, linhas, mapinha e foto (formato no cabeçalho).
    const conhecidos = lugaresConhecidos(ATLAS, opcoes.lugares);
    const mapas = Array.isArray(opcoes.mapas) ? opcoes.mapas : null;
    const imagens = Array.isArray(opcoes.imagens) ? opcoes.imagens : null;
    const naoExiste = nome => `lugar inexistente: ${JSON.stringify(nome)} (valem as chaves de lugares.json e os pontos de ATLAS.gargalos)`;
    function lugaresDe(lista, onde) {
      if (lista == null) return [];
      if (!Array.isArray(lista) || !lista.length) { erro(onde, '"lugares" precisa ser uma lista com pelo menos um lugar'); return []; }
      const vistos = new Set(), saida = [];
      lista.forEach((x, i) => {
        const item = typeof x === 'string' ? { nome: x } : x;
        const aqui = `"lugares", item ${i + 1}`;
        if (!objeto(item) || !texto(item.nome)) return erro(onde, `${aqui}: precisa ser o nome do lugar ou { "nome", "lado", "so" }`);
        for (const k of Object.keys(item)) if (!['nome', 'lado', 'so'].includes(k)) erro(onde, `${aqui}: chave desconhecida: "${k}"`);
        if (item.so != null && item.so !== 'mapa') erro(onde, `${aqui}: "so" só aceita "mapa" (ou fica de fora): ${JSON.stringify(item.so)}`);
        if (item.lado != null && !LADOS.includes(item.lado)) erro(onde, `${aqui}: "lado" desconhecido: ${JSON.stringify(item.lado)} (valem ${LADOS.join(', ')})`);
        const l = conhecidos.get(item.nome);
        if (!l) return erro(onde, `${aqui}: ${naoExiste(item.nome)}`);
        if (vistos.has(item.nome)) return erro(onde, `${aqui}: lugar repetido: ${JSON.stringify(item.nome)}`);
        vistos.add(item.nome);
        saida.push({ ...l, fonte: l.fonte && { ...l.fonte }, lado: LADOS.includes(item.lado) ? item.lado : 'direita', ...(item.so === 'mapa' ? { so: 'mapa' } : {}) });
      });
      return saida;
    }
    function linhasDe(lista, onde, numeros) {
      if (lista == null) return [];
      if (!Array.isArray(lista) || !lista.length) { erro(onde, '"linhas" precisa ser uma lista com pelo menos uma linha'); return []; }
      const saida = [];
      lista.forEach((x, i) => {
        const aqui = `"linhas", linha ${i + 1}`;
        if (!objeto(x)) return erro(onde, `${aqui}: precisa ser um objeto com "pontos" e "estilo"`);
        for (const k of Object.keys(x)) if (!['pontos', 'estilo', 'legenda'].includes(k)) erro(onde, `${aqui}: chave desconhecida: "${k}"`);
        let ok = true;
        if (!ESTILOS.includes(x.estilo)) { erro(onde, `${aqui}: estilo desconhecido: ${JSON.stringify(x.estilo)} (valem ${ESTILOS.join(' e ')})`); ok = false; }
        if (!Array.isArray(x.pontos) || x.pontos.length < 2) { erro(onde, `${aqui}: a linha precisa de pelo menos dois pontos`); return; }
        const pontos = x.pontos.map((p, k) => {
          if (typeof p === 'string') {
            const l = conhecidos.get(p);
            if (!l) { erro(onde, `${aqui}, ponto ${k + 1}: ${naoExiste(p)}`); return null; }
            return { lat: l.lat, lng: l.lng };
          }
          if (Array.isArray(p) && p.length === 2 && num(p[0]) && num(p[1]) && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180) return { lat: p[0], lng: p[1] };
          erro(onde, `${aqui}, ponto ${k + 1}: precisa ser [lat, lng] ou o nome de um lugar`);
          return null;
        });
        const legenda = x.legenda == null ? null : txt(onde, `${aqui}, legenda`, x.legenda, { semResposta: true }, numeros);
        if (ok && pontos.every(Boolean)) saida.push({ pontos, estilo: x.estilo, legenda });
      });
      return saida;
    }
    function mapinhaDe(id, onde, nome) {
      if (id == null) return null;
      if (!texto(id) || !ID.test(id)) { erro(onde, `"${nome}" precisa ser o id de um mapa de atlas/jogo/mapas/ (letras minúsculas, números e hífen)`); return null; }
      if (mapas && !mapas.includes(id)) { erro(onde, `"${nome}": mapa inexistente: ${JSON.stringify(id)} (os mapas saem de atlas/tools/recortar-mapa.mjs)`); return null; }
      return id;
    }
    function imagemDe(img, onde) {
      if (img == null) return null;
      if (!objeto(img)) { erro(onde, '"imagem" precisa ser um objeto com "arquivo", "alt", "legenda", "credito" e "url"'); return null; }
      let ok = true;
      for (const k of Object.keys(img)) if (!['arquivo', 'alt', 'legenda', 'credito', 'url'].includes(k)) { erro(onde, `"imagem": chave desconhecida: "${k}"`); ok = false; }
      if (!texto(img.arquivo) || !ARQUIVO_IMAGEM.test(img.arquivo)) { erro(onde, '"imagem": "arquivo" precisa ficar em img/lugares/ (jpg, png ou webp)'); ok = false; }
      else if (imagens && !imagens.includes(img.arquivo)) { erro(onde, `"imagem": arquivo inexistente: ${img.arquivo}`); ok = false; }
      if (!texto(img.alt)) { erro(onde, 'a imagem está sem o texto alternativo em "alt"'); ok = false; }
      if (!texto(img.legenda)) { erro(onde, 'a imagem está sem "legenda"'); ok = false; }
      if (!texto(img.credito)) { erro(onde, 'a imagem está sem o crédito em "credito"'); ok = false; }
      if (!urlValida(img.url)) { erro(onde, 'a imagem está sem a fonte: falta a página de origem em "url"'); ok = false; }
      return ok ? { arquivo: img.arquivo, alt: img.alt, legenda: img.legenda, credito: img.credito, url: img.url } : null;
    }
    // Regra de pintura (história: dois tons) ou de pista (desafio: destaque). Devolve quem passa e as legendas.
    function pinturaDe(spec, onde, nome, numeros) {
      if (!objeto(spec)) { erro(onde, `"${nome}" precisa ser um objeto com a regra e a legenda`); return null; }
      const { legenda, ...regra } = spec;
      const pr = problemasDaRegra(regra);
      for (const m of pr) erro(onde, `"${nome}": ${m}`);
      for (const k of Object.keys(regra)) if (!['campo', 'op', 'valor', 'n'].includes(k)) erro(onde, `"${nome}": chave desconhecida: "${k}"`);
      let leg;
      if (nome === 'pintar') {
        if (!objeto(legenda)) { erro(onde, '"pintar" precisa de "legenda" com "passa", "naoPassa" e "semDado": a cor não vale sem o texto'); leg = null; }
        else leg = { passa: txt(onde, 'pintar.legenda.passa', legenda.passa, { semResposta: true }, numeros), naoPassa: txt(onde, 'pintar.legenda.naoPassa', legenda.naoPassa, { semResposta: true }, numeros), semDado: txt(onde, 'pintar.legenda.semDado', legenda.semDado, { semResposta: true }, numeros) };
      } else leg = txt(onde, 'pista.legenda', legenda, { semResposta: true }, numeros);
      if (pr.length) return null;
      const r = avaliarRegra(regra, ATLAS);
      if (!r.passam.length) erro(onde, `"${nome}": nenhum país passa na regra, não há o que mostrar no globo`);
      if (OPS_LIMIAR.includes(regra.op)) {
        for (const n of [numeroDaConta(ATLAS, regra.campo, regra.op, regra.valor), numeroDaConta(ATLAS, regra.campo)]) {
          if (n.erro) erro(onde, `"${nome}": ${n.erro}`); else numeros.push(n);
        }
      } else for (const a2 of r.passam.slice(0, 5)) { const n = numeroDe(ATLAS, a2, regra.campo); if (n.erro) erro(onde, `"${nome}": ${n.erro}`); else numeros.push(n); }
      return { campo: regra.campo, passam: r.passam, naoPassam: r.naoPassam, legenda: leg };
    }

    /* ---- cabeçalho */
    chaves(roteiro, 'missao', '');
    for (const k of ['id', 'trilha']) if (!texto(roteiro[k]) || !ID.test(roteiro[k])) erro('', `"${k}" ausente ou fora do formato (letras minúsculas, números e hífen)`);
    if (!Number.isInteger(roteiro.ordem) || roteiro.ordem < 1) erro('', '"ordem" precisa ser um número inteiro, a partir de 1');
    if (roteiro.demonstracao != null && roteiro.demonstracao !== true) erro('', '"demonstracao" só aceita true (ou fica de fora)');
    if (roteiro.modelo != null && roteiro.modelo !== true) erro('', '"modelo" só aceita true (ou fica de fora)');
    if (roteiro.modelo === true && roteiro.demonstracao === true) erro('', 'o roteiro não pode ser "demonstracao" e "modelo" ao mesmo tempo');
    const numerosDoTopo = [];
    const titulo = txt('', 'titulo', roteiro.titulo, { semResposta: true }, numerosDoTopo);
    const resumo = txt('', 'resumo', roteiro.resumo, { semResposta: true }, numerosDoTopo);

    /* ---- passos */
    const passos = [];
    const ids = new Set();
    if (!Array.isArray(roteiro.passos) || !roteiro.passos.length) erro('', '"passos" ausente ou vazio');
    else roteiro.passos.forEach((passo, i) => {
      const tipo = objeto(passo) ? passo.tipo : undefined;
      const onde = `passo ${i + 1}${TIPOS.includes(tipo) ? ` (${tipo}${texto(passo.id) ? `, "${passo.id}"` : ''})` : ''}`;
      if (!objeto(passo)) return erro(onde, 'precisa ser um objeto');
      if (!TIPOS.includes(tipo)) return erro(onde, `tipo de passo desconhecido: ${JSON.stringify(tipo)} (valem ${TIPOS.join(', ')})`);
      chaves(passo, tipo, onde);
      if (!texto(passo.id) || !ID.test(passo.id)) erro(onde, '"id" ausente ou fora do formato (letras minúsculas, números e hífen)');
      else if (ids.has(passo.id)) erro(onde, `"id" repetido na missão: ${passo.id}`);
      else ids.add(passo.id);
      const numeros = [];
      const comum = { tipo, id: passo.id, camera: cameraDe(passo.camera, onde),
        lugares: lugaresDe(passo.lugares, onde), linhas: linhasDe(passo.linhas, onde, numeros) };
      if (tipo === 'historia') { comum.mapinha = mapinhaDe(passo.mapinha, onde, 'mapinha'); comum.imagem = imagemDe(passo.imagem, onde); }
      else comum.mapinha = mapinhaDe(passo.mapinhaExplicacao, onde, 'mapinhaExplicacao');
      // lugar "so": "mapa" precisa de um mapinha no passo (no globo ele não aparece)
      const soNoMapa = comum.lugares.filter(l => l.so === 'mapa').map(l => l.chave);
      if (soNoMapa.length && passo[tipo === 'historia' ? 'mapinha' : 'mapinhaExplicacao'] == null) erro(onde, `lugar só no mapa sem mapinha no passo: ${soNoMapa.join(', ')}`);
      premissasDe(passo.premissas, onde);

      if (tipo === 'historia') {
        const bruto = Array.isArray(passo.texto) ? passo.texto : [passo.texto];
        if (!bruto.length) erro(onde, '"texto" vazio');
        const paragrafos = bruto.map((t, k) => txt(onde, bruto.length > 1 ? `texto, parágrafo ${k + 1}` : 'texto', t, { semResposta: true }, numeros, temFonte(passo)));
        const tit = passo.titulo == null ? '' : txt(onde, 'titulo', passo.titulo, { semResposta: true }, numeros);
        const pintura = passo.pintar == null ? null : pinturaDe(passo.pintar, onde, 'pintar', numeros);
        passos.push({ ...comum, titulo: tit, paragrafos, pintura, numeros, fontes: fontesDoPasso(passo.fontes, onde, false) });
        return;
      }

      const enunciado = tipo === 'afirmacao'
        ? txt(onde, 'afirmacao', passo.afirmacao, { semResposta: true }, numeros)
        : txt(onde, 'enunciado', passo.enunciado, { semResposta: true }, numeros);
      const r = avaliarDesafio(passo, ATLAS);
      const ctx = {};
      const pronto = { ...comum, enunciado, certas: r ? r.certas : [], erradas: r ? r.erradas : [], semDado: r ? r.semDado : [] };

      if (tipo === 'pais') {
        const pr = problemasDaRegra(passo.regra);
        for (const m of pr) erro(onde, `"regra": ${m}`);
        if (objeto(passo.regra)) for (const k of Object.keys(passo.regra)) if (!['campo', 'op', 'valor', 'n'].includes(k)) erro(onde, `"regra": chave desconhecida: "${k}"`);
        if (r) {
          if (!r.certas.length) erro(onde, 'a regra não tem nenhuma resposta certa nos dados atuais');
          if (!r.erradas.length) erro(onde, 'a regra não tem nenhuma resposta errada nos dados atuais: todo país com o dado acertaria');
          if (r.certas.length === 1) ctx.certo = r.certas[0];
          pronto.campo = passo.regra.campo;
          if (OPS_LIMIAR.includes(passo.regra.op)) {
            for (const n of [numeroDaConta(ATLAS, pronto.campo, passo.regra.op, passo.regra.valor), numeroDaConta(ATLAS, pronto.campo)]) {
              if (n.erro) erro(onde, `"regra": ${n.erro}`); else numeros.push(n);
            }
          }
          if (r.certas.length <= 5) for (const a2 of r.certas) { const n = numeroDe(ATLAS, a2, pronto.campo); if (n.erro) erro(onde, `"regra": ${n.erro}`); else numeros.push(n); }
          // até três respostas certas para citar de exemplo, das mais distantes do corte para as mais próximas
          const sentido = ['<', '<=', 'menor'].includes(passo.regra.op) ? 1 : -1;
          pronto.exemplos = r.certas.map(a2 => numeroDe(ATLAS, a2, pronto.campo)).filter(n => !n.erro)
            .sort((a, b) => sentido * (a.valor - b.valor)).slice(0, 3).map(n => n.rotulo);
        }
        pronto.pista = passo.pista == null ? null : pinturaDe(passo.pista, onde, 'pista', numeros);
        if (pronto.pista && r) {
          const fora = r.certas.filter(a2 => !pronto.pista.passam.includes(a2));
          if (fora.length) erro(onde, `"pista": a pista esconde resposta certa (${fora.slice(0, 5).join(', ')}${fora.length > 5 ? '…' : ''})`);
        }
      } else if (tipo === 'ponto') {
        const lista = passo.marcadores;
        if (!Array.isArray(lista) || lista.length < 2 || !lista.every(texto)) erro(onde, '"marcadores" precisa ser uma lista com pelo menos dois nomes de ATLAS.gargalos');
        else {
          if (new Set(lista).size !== lista.length) erro(onde, '"marcadores" tem nome repetido');
          for (const n of r ? r.semDado : []) erro(onde, `marcador inexistente em ATLAS.gargalos: ${JSON.stringify(n)}`);
        }
        if (!texto(passo.certo)) erro(onde, 'falta "certo": o nome do marcador que responde ao desafio');
        else if (Array.isArray(lista) && !lista.includes(passo.certo)) erro(onde, `"certo" (${JSON.stringify(passo.certo)}) não está em "marcadores"`);
        if (r) {
          if (r.certas.length && !r.erradas.length) erro(onde, 'o desafio não tem nenhuma resposta errada: é preciso pelo menos um outro marcador que exista nos dados');
          const porNome = new Map(gargalosDe(ATLAS).map(g => [g.nome, g]));
          pronto.marcadores = [...r.certas, ...r.erradas].sort((a, b) => lista.indexOf(a) - lista.indexOf(b)).map(n => ({ nome: n, lat: porNome.get(n).lat, lng: porNome.get(n).lng }));
          pronto.certo = r.certas[0] || null;
          if (pronto.certo) ctx.certoNome = pronto.certo;
        }
        pronto.fonteDosMarcadores = fonteDosMarcadores(ATLAS);
        if (!pronto.fonteDosMarcadores) erro(onde, `a fonte dos marcadores não está em ATLAS.meta.fontes uma única vez (procurei "${FONTE_MARCADORES}")`);
      } else if (tipo === 'rota') {
        pronto.origem = txt(onde, 'origem', passo.origem, { semResposta: true }, numeros);
        pronto.destino = txt(onde, 'destino', passo.destino, { semResposta: true }, numeros);
        const pts = passo.pontos, cam = passo.caminho;
        const porNome = new Map(gargalosDe(ATLAS).map(g => [g.nome, g]));
        let bom = true;
        const pontosOk = Array.isArray(pts) && pts.length >= 3 && pts.every(texto);
        if (!pontosOk) { erro(onde, '"pontos" precisa ser uma lista com pelo menos três nomes de ATLAS.gargalos (o caminho e pelo menos um ponto fora dele)'); bom = false; }
        else {
          const repetidos = pts.filter((n, i) => pts.indexOf(n) !== i);
          if (repetidos.length) { erro(onde, `"pontos" tem nome repetido: ${JSON.stringify(repetidos[0])}`); bom = false; }
          for (const n of pts) if (!porNome.has(n)) { erro(onde, `ponto inexistente em ATLAS.gargalos: ${JSON.stringify(n)}`); bom = false; }
        }
        if (!Array.isArray(cam) || !cam.every(texto)) { erro(onde, '"caminho" precisa ser a lista, na ordem, dos pontos por onde a rota passa'); bom = false; }
        else {
          if (cam.length < CAMINHO[0] || cam.length > CAMINHO[1]) { erro(onde, `"caminho" tem ${cam.length} ponto(s); são de ${CAMINHO[0]} a ${CAMINHO[1]}`); bom = false; }
          const repetidos = cam.filter((n, i) => cam.indexOf(n) !== i);
          if (repetidos.length) { erro(onde, `"caminho" tem ponto repetido: ${JSON.stringify(repetidos[0])}`); bom = false; }
          if (Array.isArray(pts)) for (const n of cam) if (!pts.includes(n)) { erro(onde, `o ponto ${JSON.stringify(n)} do caminho não está em "pontos"`); bom = false; }
          if (pontosOk && new Set(pts).size < new Set(cam).size + 1) { erro(onde, '"pontos" precisa oferecer pelo menos um ponto fora do caminho, para haver escolha'); bom = false; }
        }
        if (bom) {
          pronto.pontos = pts.map(n => ({ nome: n, lat: porNome.get(n).lat, lng: porNome.get(n).lng }));
          pronto.caminho = cam.slice();
          pronto.fora = pts.filter(n => !cam.includes(n));
        }
        pronto.fonteDosMarcadores = fonteDosMarcadores(ATLAS);
        if (!pronto.fonteDosMarcadores) erro(onde, `a fonte dos marcadores não está em ATLAS.meta.fontes uma única vez (procurei "${FONTE_MARCADORES}")`);
      } else if (tipo === 'afirmacao') {
        const a = avaliarAfirmacao(passo.regra, ATLAS);
        for (const m of a.problemas) erro(onde, `"regra": ${m}`);
        // um número na afirmação ou na legenda decidiria a resposta antes da hora
        const legendas = objeto(passo.pintar) && objeto(passo.pintar.legenda) ? passo.pintar.legenda : {};
        for (const [nome, valor] of [['afirmacao', passo.afirmacao], ...['passa', 'naoPassa', 'semDado'].map(k => [`pintar.legenda.${k}`, legendas[k]])]) {
          if (typeof valor === 'string' && /\{\s*(valor|razao|conta)\s*:/.test(valor)) erro(onde, `"${nome}" não pode ter os marcadores {valor}, {razao} nem {conta}: o número decidiria a resposta antes da hora`);
          // o nome do primeiro ou do último colocado também entrega ("{nome:menor(campo)} é quem mais gasta")
          if (typeof valor === 'string' && /\{\s*nome\s*:\s*(maior|menor)\s*\(/.test(valor)) erro(onde, `"${nome}" não pode ter o marcador {nome:maior(...)} nem {nome:menor(...)}: o nome decidiria a resposta antes da hora`);
        }
        let pintura = null;
        if (passo.pintar == null) erro(onde, 'falta "pintar": a afirmação vem com a camada ligada como pista, com as três legendas');
        else pintura = pinturaDe(passo.pintar, onde, 'pintar', numeros);
        if (pintura && a.verdadeira != null) {
          if (!pintura.naoPassam.length) erro(onde, '"pintar": todo país com o dado passa na regra; a pista precisa mostrar os dois tons');
          if (!a.campos.includes(pintura.campo)) erro(onde, `"pintar": a pista pinta ${pintura.campo}, mas a afirmação fala de ${a.campos.join(' e ')}; ela precisa mostrar o dado que decide`);
          else {
            const tom = a2 => pintura.passam.includes(a2) ? 'passa' : pintura.naoPassam.includes(a2) ? 'naoPassa' : null;
            if (a.forma === 'pais-valor' || a.forma === 'pais-posicao') {
              const c = a.condicao;
              const vale = a.forma === 'pais-valor'
                ? (() => { const { com } = leitura(ATLAS, c.campo); const m = new Map(com.map(o => [o.pais.a2, o.v])); return a2 => passaLimiar(m.get(a2), c.op, c.valor); })()
                : (() => { const s = new Set(avaliarRegra(c, ATLAS).passam); return a2 => s.has(a2); })();
              const mesmoTom = (tom(a.paises[0]) === 'passa' ? pintura.passam : pintura.naoPassam).filter(x => leitura(ATLAS, c.campo).com.some(o => o.pais.a2 === x));
              if (pintura.campo === c.campo && new Set(mesmoTom.map(vale)).size < 2) erro(onde, '"pintar": a pista entrega a resposta: o tom do país da afirmação, sozinho, já diz se ela é certa ou errada');
            } else if (a.forma === 'pais-outro' && a.paises.length === 2 && a.condicao.outroCampo === passo.regra.campo && pintura.campo === passo.regra.campo) {
              if (tom(a.paises[0]) !== tom(a.paises[1])) erro(onde, '"pintar": a pista entrega a resposta: os dois países da afirmação ficam com tons diferentes');
            }
          }
        }
        if (a.verdadeira != null) {
          pronto.verdadeira = a.verdadeira;
          pronto.certo = a.verdadeira ? 'certo' : 'errado';
          pronto.decisao = a.decisao;
          pronto.paises = a.paises;
          numeros.push(...a.numeros);
        }
        pronto.pintura = pintura;
      } else {   // maior
        const ps = passo.paises;
        if (!Array.isArray(ps) || ps.length !== 2 || !ps.every(texto) || ps[0] === ps[1]) erro(onde, '"paises" precisa ter dois códigos de país diferentes');
        else for (const a2 of ps) if (!paisDe(ATLAS, a2)) erro(onde, `país inexistente nos dados: ${JSON.stringify(a2)}`);
        if (!temCampo(passo.campo)) erro(onde, `campo desconhecido: ${JSON.stringify(passo.campo)} (os campos aceitos são ${Object.keys(CAMPOS).join(', ')})`);
        if (!OPS_EXTREMO.includes(passo.pede)) erro(onde, '"pede" precisa ser "maior" ou "menor"');
        if (r) {
          pronto.campo = passo.campo;
          pronto.pede = passo.pede;
          const lados = ps.map(a2 => numeroDe(ATLAS, a2, passo.campo));
          for (const n of lados) if (n.erro && paisDe(ATLAS, ps[lados.indexOf(n)])) erro(onde, `comparação com dado antigo ou sem dado: ${n.erro}`);
          if (lados.every(n => !n.erro)) {
            const [a, b] = lados.map(n => n.valor), base = Math.max(Math.abs(a), Math.abs(b));
            const dif = base ? Math.abs(a - b) / base : 0;
            if (dif < DIFERENCA_MINIMA) erro(onde, `os dois valores estão perto demais para a pergunta ser justa (${lados[0].rotulo}: ${lados[0].texto}; ${lados[1].rotulo}: ${lados[1].texto}; diferença de ${nf(dif * 100, 1)}%, o mínimo é ${nf(DIFERENCA_MINIMA * 100)}%)`);
            pronto.lados = lados;
            numeros.push(...lados);
            if (r.certas.length === 1) { ctx.certo = r.certas[0]; ctx.errado = r.erradas[0]; pronto.certo = r.certas[0]; }
          }
        }
      }
      pronto.explicacao = txt(onde, 'explicacao', passo.explicacao, ctx, numeros, temFonte(passo));
      pronto.numeros = numeros;
      pronto.fontes = fontesDoPasso(passo.fontes, onde, tipo === 'ponto' || tipo === 'rota');
      passos.push(pronto);
    });

    const historias = passos.filter(p => p.tipo === 'historia').length, desafios = passos.length - historias;
    if (Array.isArray(roteiro.passos) && roteiro.passos.length) {
      if (historias < LIMITES.historias[0] || historias > LIMITES.historias[1]) erro('', `a missão tem ${historias} passo(s) de história; são de ${LIMITES.historias[0]} a ${LIMITES.historias[1]}`);
      if (desafios < LIMITES.desafios[0] || desafios > LIMITES.desafios[1]) erro('', `a missão tem ${desafios} desafio(s); são de ${LIMITES.desafios[0]} a ${LIMITES.desafios[1]}`);
    }

    /* ---- fim */
    let fim = null;
    if (!objeto(roteiro.fim)) erro('', 'a missão está sem "fim": ela precisa fechar com "aprendeu", "ressalva" e "convite"');
    else {
      chaves(roteiro.fim, 'fim', 'fim');
      const numeros = [];
      fim = { numeros };
      for (const k of CHAVES.fim) fim[k] = txt('fim', k, roteiro.fim[k], { semResposta: true }, numeros);
    }

    /* ---- todo número com fonte (o ano já foi exigido em cada número) */
    const usados = new Set([...numerosDoTopo, ...passos.flatMap(p => p.numeros || []), ...(fim ? fim.numeros : [])].map(n => n.campo));
    for (const campoId of usados) {
      if (!fonteDoCampo(ATLAS, campoId)) erro('', `a fonte do campo ${campoId} não está em ATLAS.meta.fontes uma única vez (procurei "${CAMPOS[campoId].fonte}")`);
    }

    if (problemas.length) return sair();
    return { problemas, avisos, missao: { id: roteiro.id, trilha: roteiro.trilha, ordem: roteiro.ordem, titulo, resumo, passos, fim, historias, desafios, demonstracao: roteiro.demonstracao === true, modelo: roteiro.modelo === true } };
  }

  const validarMissao = (roteiro, ATLAS, opcoes) => preparar(roteiro, ATLAS, opcoes).problemas;

  /* ------------------------------------------------------------ index.json (trilhas e ordem das missões) */
  // roteiros: { id: roteiro } com os arquivos de missão que existem na pasta. Sem ele (na página, que não vê a
  // pasta), só o formato do index é conferido.
  function validarIndice(indice, roteiros = null) {
    const l = [];
    if (!objeto(indice) || !Array.isArray(indice.trilhas) || !indice.trilhas.length) return ['index.json: falta a lista "trilhas"'];
    const trilhas = new Set(), missoes = new Set();
    indice.trilhas.forEach((t, i) => {
      const onde = `index.json, trilha ${i + 1}`;
      if (!objeto(t)) return l.push(`${onde}: precisa ser um objeto`);
      if (!texto(t.id) || !ID.test(t.id)) l.push(`${onde}: "id" ausente ou fora do formato`);
      else if (trilhas.has(t.id)) l.push(`${onde}: "id" repetido: ${t.id}`);
      else trilhas.add(t.id);
      if (!texto(t.titulo)) l.push(`${onde}: falta o "titulo"`);
      if (!Array.isArray(t.missoes) || !t.missoes.length) return l.push(`${onde}: falta a lista "missoes"`);
      t.missoes.forEach((m, k) => {
        const aqui = `${onde}, missão ${k + 1}`;
        if (!objeto(m)) return l.push(`${aqui}: precisa ser um objeto`);
        if (!texto(m.id) || !ID.test(m.id)) return l.push(`${aqui}: "id" ausente ou fora do formato`);
        if (missoes.has(m.id)) return l.push(`${aqui}: "id" repetido: ${m.id}`);
        missoes.add(m.id);
        if (!texto(m.titulo)) l.push(`${aqui}: falta o "titulo"`);
        if (m.pronta != null && typeof m.pronta !== 'boolean') l.push(`${aqui}: "pronta" precisa ser true ou false`);
        if (m.pronta === true && !texto(m.resumo)) l.push(`${aqui}: missão pronta precisa de "resumo"`);
        if (!roteiros) return;
        const existe = Object.prototype.hasOwnProperty.call(roteiros, m.id), r = existe ? roteiros[m.id] : null;
        if (m.pronta === true) {
          if (!existe) return l.push(`${aqui}: marcada como pronta, mas não há o roteiro ${m.id}.json`);
          if (!objeto(r)) return;   // roteiro ilegível: o problema já foi dito por quem leu o arquivo
          if (r.demonstracao === true) l.push(`${aqui}: o roteiro ${m.id}.json é de demonstração e não entra em trilha`);
          if (r.modelo === true) l.push(`${aqui}: o roteiro ${m.id}.json é de missão modelo: fica em "modelos", não em trilha`);
          if (r.id !== m.id) l.push(`${aqui}: o roteiro ${m.id}.json traz outro "id" (${JSON.stringify(r.id)})`);
          if (r.trilha !== t.id) l.push(`${aqui}: o roteiro diz trilha ${JSON.stringify(r.trilha)}, e o index, ${JSON.stringify(t.id)}`);
          if (r.ordem !== k + 1) l.push(`${aqui}: o roteiro diz ordem ${JSON.stringify(r.ordem)}, e a posição no index é ${k + 1}`);
          if (r.titulo !== m.titulo) l.push(`${aqui}: o título do index é diferente do título do roteiro`);
          if (texto(m.resumo) && r.resumo !== m.resumo) l.push(`${aqui}: o resumo do index é diferente do resumo do roteiro`);
        } else if (existe) l.push(`${aqui}: existe o roteiro ${m.id}.json, mas a missão não está marcada como pronta`);
      });
    });
    // missões modelo: fora das trilhas, numa lista própria
    const modelos = new Set();
    if (indice.modelos != null) {
      if (!Array.isArray(indice.modelos)) l.push('index.json: "modelos" precisa ser uma lista');
      else indice.modelos.forEach((m, k) => {
        const aqui = `index.json, modelo ${k + 1}`;
        if (!objeto(m)) return l.push(`${aqui}: precisa ser um objeto`);
        for (const c of Object.keys(m)) if (!['id', 'titulo', 'resumo'].includes(c)) l.push(`${aqui}: chave desconhecida: "${c}"`);
        if (!texto(m.id) || !ID.test(m.id)) return l.push(`${aqui}: "id" ausente ou fora do formato`);
        if (missoes.has(m.id) || modelos.has(m.id)) return l.push(`${aqui}: "id" repetido: ${m.id}`);
        modelos.add(m.id);
        if (!texto(m.titulo)) l.push(`${aqui}: falta o "titulo"`);
        if (!texto(m.resumo)) l.push(`${aqui}: falta o "resumo"`);
        if (!roteiros) return;
        if (!Object.prototype.hasOwnProperty.call(roteiros, m.id)) return l.push(`${aqui}: não há o roteiro ${m.id}.json`);
        const r = roteiros[m.id];
        if (!objeto(r)) return;
        if (r.modelo !== true) l.push(`${aqui}: o roteiro ${m.id}.json não está marcado com "modelo": true`);
        if (r.id !== m.id) l.push(`${aqui}: o roteiro ${m.id}.json traz outro "id" (${JSON.stringify(r.id)})`);
        if (r.titulo !== m.titulo) l.push(`${aqui}: o título do index é diferente do título do roteiro`);
        if (texto(m.resumo) && r.resumo !== m.resumo) l.push(`${aqui}: o resumo do index é diferente do resumo do roteiro`);
      });
    }
    // o roteiro de demonstração ("demonstracao": true) fica de fora das trilhas de propósito
    for (const id of Object.keys(roteiros || {})) {
      if (missoes.has(id) || modelos.has(id)) continue;
      const r = objeto(roteiros[id]) ? roteiros[id] : null;
      if (r && r.modelo === true) l.push(`index.json: o roteiro ${id}.json é de missão modelo e não está em "modelos"`);
      else if (!(r && r.demonstracao === true)) l.push(`index.json: o roteiro ${id}.json não está em nenhuma trilha`);
    }
    return l;
  }
  // A entrada de "modelos" com esse id, ou null.
  function modeloDoIndice(indice, id) {
    const lista = objeto(indice) && Array.isArray(indice.modelos) ? indice.modelos : [];
    return lista.find(m => objeto(m) && m.id === id) || null;
  }

  // Onde a missão está no index: a trilha, a entrada dela e a próxima da mesma trilha (ou null).
  function vizinhas(indice, id) {
    for (const t of objeto(indice) && Array.isArray(indice.trilhas) ? indice.trilhas : []) {
      const lista = objeto(t) && Array.isArray(t.missoes) ? t.missoes : [];
      const k = lista.findIndex(m => objeto(m) && m.id === id);
      if (k >= 0) return { trilha: t, missao: lista[k], proxima: lista[k + 1] || null };
    }
    return null;
  }

  const api = Object.freeze({
    CAMPOS, LIMITES, DIFERENCA_MINIMA, CAMINHO,
    preparar, validarMissao, validarIndice, vizinhas, modeloDoIndice, validarLugares, contaParaProgresso, LADOS, ESTILOS,
    avaliarRegra, avaliarDesafio, avaliarAfirmacao, acertouRota, acertouAfirmacao, problemasDaRegra, problemaDaPremissa,
    resolverTexto, numeroDe, agruparNumeros, fonteDoCampo, fonteDosMarcadores,
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof globalThis !== 'undefined') globalThis.AtlasJogoRegras = api;
})();
