/*
 * AtlasJogoDia: as regras do país do dia. Módulo puro (sem tela, sem rede, sem relógio próprio), usado pela
 * página (pais-do-dia.js) e pelo teste no Node (atlas/tools/testar-jogo-dia.mjs). Script clássico (sem import),
 * exposto no global e em module.exports, como regras.js e estado.js.
 *
 * Toda função que depende de "agora" recebe o instante por parâmetro: o relógio fica com quem chama, e o teste
 * (ou a conferência no navegador, com o relógio simulado de pais-do-dia.js) escolhe a hora que quiser.
 *
 * DATA DO JOGO
 *   O dia é o do calendário de Brasília (fuso America/Sao_Paulo, pelo Intl do próprio navegador). Às 23h59 de
 *   Brasília ainda é o mesmo dia, mesmo quando em UTC já é o seguinte; à 0h00 de Brasília começa o dia novo.
 *
 * QUEM PODE SER O PAÍS DO DIA (elegiveis)
 *   Só os países com as seis pistas nos dados de ATLAS (atlas/js/data.js):
 *     1. o que mais exporta     p.prod (setores, com a parte de cada um) e o ano p.ano.parc
 *     2. regime e blocos        p.regime (um dos rótulos de ATLAS.categoriasRegime) e o ano p.ano.regime;
 *                               os blocos saem de ATLAS.blocos (não ter bloco também é pista)
 *     3. população e renda      p.pop (milhões) e p.gdppc (US$ por pessoa), com p.ano.pop e p.ano.gdppc
 *     4. região do mundo        p.regiao, com tradução em REGIAO (a mesma de atlas/js/app.js)
 *     5. contorno               p.id, o código do país no mapa (atlas/vendor/countries-110m.json)
 *     6. bandeira               p.a2 (endereço em flagcdn.com, como na página do Atlas)
 *   e com p.lat e p.lng (o centro, para a distância). Campo de pista marcado como antigo nos dados (uma chave
 *   "<campo>Velho" verdadeira no país, como pVelho em energia) também tira o país da lista.
 *   motivosDeFora(ATLAS) conta quem ficou de fora e por quê.
 *
 * ESCOLHA DO PAÍS DE UMA DATA (paisDaData)
 *   Determinística: só a data e a lista de elegíveis. Os elegíveis vão em ordem de código (a2) e são
 *   embaralhados com uma semente fixa (SEMENTE) mais o número do ciclo. Um ciclo tem tantos dias quantos são os
 *   elegíveis, e ninguém se repete dentro dele. O dia 0 é EPOCA. Na virada de um ciclo para o outro, se o
 *   primeiro do ciclo novo for o último do anterior, os dois primeiros trocam de lugar (nada de dois dias
 *   seguidos com o mesmo país).
 *   Quando uma atualização dos dados muda a lista de elegíveis (um país ganha ou perde uma pista), o tamanho do
 *   ciclo e o embaralhamento mudam, e os países dos dias seguintes (às vezes o do próprio dia) mudam também.
 *   Os dias que já passaram não são guardados em lugar nenhum, então nada "volta". Quem já começou o jogo do dia
 *   continua com o país que está guardado no aparelho (pais-do-dia.js), desde que ele ainda seja elegível.
 *
 * FAIXAS (pista 3): o número exato não aparece, só a faixa. Cada faixa vale de "de" (inclusive) até "ate"
 *   (exclusive). São faixas do jogo, redondas, e não a classificação de renda do Banco Mundial (que usa outra
 *   medida, a renda nacional bruta).
 *     População (milhões de habitantes): menos de 1 · 1 a 5 · 5 a 20 · 20 a 50 · 50 a 100 · 100 a 300 · 300 ou mais
 *     PIB por pessoa (US$ por ano): menos de 1.000 · 1.000 a 3.000 · 3.000 a 10.000 · 10.000 a 25.000 ·
 *                                   25.000 a 50.000 · 50.000 ou mais
 *
 * DISTÂNCIA E DIREÇÃO: círculo máximo entre os centros (p.lat, p.lng), raio da Terra de 6.371 km, arredondada
 *   em km. A direção é o rumo inicial do país tentado para o país certo, em oito pontos (norte, nordeste...).
 *
 * API
 *   dataDe(instante)                 'AAAA-MM-DD' no horário de Brasília (instante: Date ou milissegundos)
 *   diasEntre(a, b)                  dias de calendário de a até b (datas 'AAAA-MM-DD')
 *   elegiveis(ATLAS)                 [países] com as seis pistas, em ordem de a2
 *   motivosDeFora(ATLAS)             { total, elegiveis, fora: { motivo: [a2] } }
 *   paisDaData(data, ATLAS)          país (objeto de ATLAS.paises) do dia 'AAAA-MM-DD', ou null sem elegíveis
 *   ciclo(data, ATLAS)               { ciclo, posicao, tamanho, ordem: [a2] } (para o teste e a depuração)
 *   pistas(ATLAS, a2)                [6 pistas] { id, titulo, linhas: [texto], alt?, mapaId?, bandeira? } ou null
 *   faixaDe(faixas, valor)           { de, ate, texto } da faixa do valor
 *   distanciaKm(a, b)                km arredondados entre { lat, lng } e { lat, lng }
 *   direcao(de, para)                { nome: 'nordeste', seta: '↗', graus: 45 } ou null (mesmo ponto)
 *   tentativa(ATLAS, alvo, a2)       { a2, nome, certo, km, direcao }
 *   explicacao(ATLAS, a2)            { frase, fatos: [texto], fontes: [{ titulo, itens, fonte, ano }] }
 *   validarEstado(valor)             seção 'dia' do estado no aparelho, limpa, ou undefined (ver ESTADO)
 *   textoResultado({ data, tentativas, acertou, url })   texto para compartilhar, sem o nome de nenhum país
 *   contorno(feature, { tamanho })   anéis do contorno em coordenadas de 0 a tamanho, para desenhar (SVG)
 *
 * ESTADO (seção 'dia' de atlas.jogo): null (ninguém jogou) ou
 *   { data: 'AAAA-MM-DD', pais: 'XX', tentativas: ['YY', ...], desfecho: null | 'acertou' | 'errou' }
 *   tentativas: códigos de país sem repetir, no máximo seis. 'acertou': a última é o país certo. 'errou': seis
 *   tentativas, nenhuma certa. null: menos de seis, nenhuma certa.
 */
(function () {
  'use strict';

  const FUSO = 'America/Sao_Paulo';
  const EPOCA = '2026-12-01';              // dia 0 da sequência
  const SEMENTE = 'atlas-pais-do-dia-1';   // trocar a semente troca a ordem inteira: não mexer sem motivo
  const TENTATIVAS = 6;
  const RAIO_KM = 6371;
  const MAX_SETORES = 3;                   // setores mostrados na pista 1

  const REGIAO = {
    'South America': 'América do Sul', 'North America': 'América do Norte', 'Central America': 'América Central', 'Caribbean': 'Caribe',
    'Western Europe': 'Europa Ocidental', 'Northern Europe': 'Europa do Norte', 'Southern Europe': 'Europa do Sul', 'Eastern Europe': 'Europa Oriental',
    'Southeast Europe': 'Sudeste da Europa', 'Central Europe': 'Europa Central', 'Western Asia': 'Oriente Médio', 'Central Asia': 'Ásia Central',
    'Southern Asia': 'Sul da Ásia', 'South-Eastern Asia': 'Sudeste Asiático', 'Eastern Asia': 'Leste Asiático', 'Northern Africa': 'Norte da África',
    'Western Africa': 'África Ocidental', 'Middle Africa': 'África Central', 'Eastern Africa': 'África Oriental', 'Southern Africa': 'África Austral',
    'Australia and New Zealand': 'Oceania', 'Melanesia': 'Oceania', 'Polynesia': 'Oceania', 'Micronesia': 'Oceania',
  };

  // População em milhões de habitantes; renda em US$ por pessoa por ano. "ate" é exclusivo.
  const FAIXAS_POP = Object.freeze([
    { de: 0, ate: 1, texto: 'menos de 1 milhão de habitantes' },
    { de: 1, ate: 5, texto: 'entre 1 milhão e 5 milhões de habitantes' },
    { de: 5, ate: 20, texto: 'entre 5 milhões e 20 milhões de habitantes' },
    { de: 20, ate: 50, texto: 'entre 20 milhões e 50 milhões de habitantes' },
    { de: 50, ate: 100, texto: 'entre 50 milhões e 100 milhões de habitantes' },
    { de: 100, ate: 300, texto: 'entre 100 milhões e 300 milhões de habitantes' },
    { de: 300, ate: Infinity, texto: '300 milhões de habitantes ou mais' },
  ]);
  const FAIXAS_RENDA = Object.freeze([
    { de: 0, ate: 1000, texto: 'menos de US$ 1.000 por ano' },
    { de: 1000, ate: 3000, texto: 'entre US$ 1.000 e US$ 3.000 por ano' },
    { de: 3000, ate: 10000, texto: 'entre US$ 3.000 e US$ 10.000 por ano' },
    { de: 10000, ate: 25000, texto: 'entre US$ 10.000 e US$ 25.000 por ano' },
    { de: 25000, ate: 50000, texto: 'entre US$ 25.000 e US$ 50.000 por ano' },
    { de: 50000, ate: Infinity, texto: 'US$ 50.000 por ano ou mais' },
  ]);

  const DIRECOES = [
    { nome: 'norte', seta: '↑' }, { nome: 'nordeste', seta: '↗' }, { nome: 'leste', seta: '→' }, { nome: 'sudeste', seta: '↘' },
    { nome: 'sul', seta: '↓' }, { nome: 'sudoeste', seta: '↙' }, { nome: 'oeste', seta: '←' }, { nome: 'noroeste', seta: '↖' },
  ];

  // Origens em ATLAS.meta.fontes (campo "o") de cada dado usado.
  const ORIGEM = {
    exporta: 'Rotas de comércio, parceiros e setores exportados',
    regime: 'Regime político e índice de democracia eleitoral',
    blocos: 'Blocos e alianças (membros)',
    economia: 'PIB, PIB per capita, população, valor da bolsa, exportações e importações',
    lacunas: 'PIB de Taiwan e outras lacunas',
  };
  // O que não está em ATLAS.meta.fontes: de onde vêm a região, o centro, o contorno e a bandeira
  // (atlas/tools/build-data.mjs e atlas/vendor/LEIAME.md).
  const FONTE_REGIAO = { texto: 'Pacote world-countries (mledoze/countries), a mesma base de região e centro de cada país do Atlas', url: 'https://github.com/mledoze/countries' };
  const FONTE_CONTORNO = { texto: 'Natural Earth, escala 1:110 milhões, via world-atlas 2.0.2 (cópia em atlas/vendor)', url: 'https://github.com/topojson/world-atlas' };
  const FONTE_BANDEIRA = { texto: 'Flagpedia (flagcdn.com)', url: 'https://flagcdn.com/' };

  const num = v => typeof v === 'number' && Number.isFinite(v);
  const texto = s => typeof s === 'string' && s.trim() !== '';
  const objeto = o => !!o && typeof o === 'object' && !Array.isArray(o);
  const DATA = /^(\d{4})-(\d{2})-(\d{2})$/;
  const A2 = /^[A-Z]{2}$/;

  const formatos = new Map();
  const nf = (v, d = 0) => {
    const k = d;
    if (!formatos.has(k)) formatos.set(k, new Intl.NumberFormat('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }));
    return formatos.get(k).format(v);
  };
  const lista = nomes => nomes.length <= 1 ? nomes.join('') : `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`;
  const dataBR = iso => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;

  /* ------------------------------------------------------------ datas */
  let fmtData = null;
  function dataDe(instante) {
    const ms = instante instanceof Date ? instante.getTime() : instante;
    if (!num(ms)) throw new TypeError('Instante inválido.');
    if (!fmtData) fmtData = new Intl.DateTimeFormat('en-CA', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit' });
    const partes = Object.fromEntries(fmtData.formatToParts(new Date(ms)).map(p => [p.type, p.value]));
    return `${partes.year}-${partes.month}-${partes.day}`;
  }
  function utcDe(data) {
    const m = DATA.exec(String(data));
    if (!m) throw new TypeError(`Data inválida: ${data}.`);
    const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    if (dataDeUtc(t) !== data) throw new RangeError(`Data inexistente: ${data}.`);
    return t;
  }
  const dataDeUtc = t => new Date(t).toISOString().slice(0, 10);
  const dataValida = s => { try { utcDe(s); return true; } catch { return false; } };
  const diasEntre = (a, b) => Math.round((utcDe(b) - utcDe(a)) / 864e5);

  /* ------------------------------------------------------------ elegíveis */
  const paisesDe = ATLAS => (objeto(ATLAS) && Array.isArray(ATLAS.paises) ? ATLAS.paises : []).filter(p => objeto(p) && texto(p.a2) && texto(p.nome));
  const blocosDe = ATLAS => (objeto(ATLAS) && Array.isArray(ATLAS.blocos) ? ATLAS.blocos : []).filter(b => objeto(b) && texto(b.nome) && Array.isArray(b.membros));
  const anoDe = (p, k) => objeto(p.ano) && num(p.ano[k]) ? p.ano[k] : null;
  const velho = (p, ...campos) => campos.some(c => p[`${c}Velho`] === true);

  // Motivo de o país ficar de fora, ou null quando ele tem as seis pistas.
  function motivo(p, ATLAS) {
    if (!A2.test(p.a2)) return 'código de país fora do padrão (sem bandeira)';
    if (!num(p.lat) || !num(p.lng)) return 'sem o centro (latitude e longitude)';
    if (!Array.isArray(p.prod) || !p.prod.some(s => objeto(s) && texto(s.nome) && num(s.pct)) || anoDe(p, 'parc') == null) return 'sem os setores exportados';
    const regimes = objeto(ATLAS) && Array.isArray(ATLAS.categoriasRegime) ? ATLAS.categoriasRegime : [];
    if (!regimes.includes(p.regime) || anoDe(p, 'regime') == null) return 'sem o regime político';
    if (!num(p.pop) || p.pop <= 0 || anoDe(p, 'pop') == null) return 'sem a população';
    if (!num(p.gdppc) || p.gdppc <= 0 || anoDe(p, 'gdppc') == null) return 'sem o PIB por pessoa';
    if (!Object.prototype.hasOwnProperty.call(REGIAO, p.regiao)) return 'sem região do mundo (ou região sem tradução)';
    if (!texto(p.id)) return 'sem o código do mapa (sem contorno)';
    if (velho(p, 'prod', 'parc', 'regime', 'pop', 'gdppc', 'regiao')) return 'pista marcada como dado antigo';
    return null;
  }
  const cacheElegiveis = new WeakMap();
  function elegiveis(ATLAS) {
    if (objeto(ATLAS) && cacheElegiveis.has(ATLAS)) return cacheElegiveis.get(ATLAS);
    const l = paisesDe(ATLAS).filter(p => motivo(p, ATLAS) == null).sort((a, b) => a.a2 < b.a2 ? -1 : a.a2 > b.a2 ? 1 : 0);
    if (objeto(ATLAS)) cacheElegiveis.set(ATLAS, l);
    return l;
  }
  function motivosDeFora(ATLAS) {
    const fora = {};
    const todos = paisesDe(ATLAS);
    for (const p of todos) {
      const m = motivo(p, ATLAS);
      if (m) (fora[m] = fora[m] || []).push(p.a2);
    }
    return { total: todos.length, elegiveis: elegiveis(ATLAS).length, fora };
  }

  /* ------------------------------------------------------------ escolha do dia */
  // FNV-1a de 32 bits e mulberry32: pequenos, determinísticos e iguais em qualquer navegador.
  function hash32(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }
  function aleatorio(semente) {
    let a = semente >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function embaralhado(codigos, c) {
    const l = codigos.slice();
    const r = aleatorio(hash32(`${SEMENTE}:${c}`));
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l;
  }
  const cacheOrdem = new Map();   // "lista|ciclo" -> ordem
  function ordemDoCiclo(codigos, c) {
    const chave = `${codigos.join(',')}|${c}`;
    if (cacheOrdem.has(chave)) return cacheOrdem.get(chave);
    const l = embaralhado(codigos, c);
    // o primeiro do ciclo não repete o último do ciclo anterior (só a troca dos dois primeiros: o último não muda)
    if (l.length > 2 && l[0] === embaralhado(codigos, c - 1)[l.length - 1]) [l[0], l[1]] = [l[1], l[0]];
    if (cacheOrdem.size > 50) cacheOrdem.clear();
    cacheOrdem.set(chave, l);
    return l;
  }
  function ciclo(data, ATLAS) {
    const codigos = elegiveis(ATLAS).map(p => p.a2);
    const n = diasEntre(EPOCA, data), tamanho = codigos.length;
    if (!tamanho) return null;
    const c = Math.floor(n / tamanho), posicao = n - c * tamanho;
    return { ciclo: c, posicao, tamanho, ordem: ordemDoCiclo(codigos, c) };
  }
  function paisDaData(data, ATLAS) {
    const c = ciclo(data, ATLAS);
    if (!c) return null;
    const a2 = c.ordem[c.posicao];
    return elegiveis(ATLAS).find(p => p.a2 === a2) || null;
  }

  /* ------------------------------------------------------------ pistas */
  function faixaDe(faixas, valor) {
    if (!num(valor)) return null;
    return faixas.find(f => valor >= f.de && valor < f.ate) || null;
  }
  const paisPorA2 = (ATLAS, a2) => paisesDe(ATLAS).find(p => p.a2 === a2) || null;
  const blocosDoPais = (ATLAS, a2) => blocosDe(ATLAS).filter(b => b.membros.includes(a2));
  const setores = p => p.prod.filter(s => objeto(s) && texto(s.nome) && num(s.pct)).slice(0, MAX_SETORES);

  function pistas(ATLAS, a2) {
    const p = paisPorA2(ATLAS, a2);
    if (!p || motivo(p, ATLAS)) return null;
    const blocos = blocosDoPais(ATLAS, a2), todos = blocosDe(ATLAS);
    const pop = faixaDe(FAIXAS_POP, p.pop), renda = faixaDe(FAIXAS_RENDA, p.gdppc);
    return [
      { id: 'exporta', titulo: 'O que mais exporta',
        linhas: [...setores(p).map(s => `${s.nome}: ${nf(s.pct)}% das exportações de bens`), `Comércio de ${anoDe(p, 'parc')}.`] },
      { id: 'regime', titulo: 'Regime político e blocos',
        linhas: [`Regime: ${p.regime} (${anoDe(p, 'regime')}).`,
          blocos.length ? `Blocos: ${lista(blocos.map(b => b.nome))}.`
            : `Blocos: nenhum dos ${todos.length} que o Atlas acompanha (${lista(todos.map(b => b.nome))}).`] },
      { id: 'faixas', titulo: 'População e renda por pessoa',
        linhas: [`População: ${pop.texto} (${anoDe(p, 'pop')}).`, `PIB por pessoa: ${renda.texto} (${anoDe(p, 'gdppc')}).`] },
      { id: 'regiao', titulo: 'Região do mundo', linhas: [`${REGIAO[p.regiao]}.`] },
      { id: 'contorno', titulo: 'Contorno', linhas: [], mapaId: p.id,
        alt: 'Contorno do país do dia, sem a posição no mapa. O norte fica para cima.' },
      { id: 'bandeira', titulo: 'Bandeira', linhas: [], bandeira: `https://flagcdn.com/w320/${p.a2.toLowerCase()}.png`,
        alt: 'Bandeira do país do dia.' },
    ];
  }

  /* ------------------------------------------------------------ distância e direção */
  const rad = Math.PI / 180;
  function distanciaKm(a, b) {
    const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
    return Math.round(2 * RAIO_KM * Math.asin(Math.min(1, Math.sqrt(h))));
  }
  function direcao(de, para) {
    if (de.lat === para.lat && de.lng === para.lng) return null;
    const f1 = de.lat * rad, f2 = para.lat * rad, dl = (para.lng - de.lng) * rad;
    const y = Math.sin(dl) * Math.cos(f2), x = Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl);
    const graus = (Math.atan2(y, x) / rad + 360) % 360;
    const k = Math.round(graus / 45) % 8;
    return { ...DIRECOES[k], graus: k * 45 };
  }
  function tentativa(ATLAS, alvo, a2) {
    const certo = paisPorA2(ATLAS, alvo), p = paisPorA2(ATLAS, a2);
    if (!certo || !p) return null;
    if (a2 === alvo) return { a2, nome: p.nome, certo: true, km: 0, direcao: null };
    const temCentro = num(p.lat) && num(p.lng);
    return { a2, nome: p.nome, certo: false, km: temCentro ? distanciaKm(p, certo) : null, direcao: temCentro ? direcao(p, certo) : null };
  }

  /* ------------------------------------------------------------ explicação do fim */
  function fonteDe(ATLAS, origem) {
    const f = (objeto(ATLAS) && objeto(ATLAS.meta) && Array.isArray(ATLAS.meta.fontes) ? ATLAS.meta.fontes : []).find(x => objeto(x) && x.o === origem && texto(x.f));
    return f ? { texto: f.f, url: texto(f.u) && /^https?:\/\//.test(f.u) ? f.u : null } : null;
  }
  // milhões com até uma casa (a precisão do dado): 212,8 milhões; abaixo de 1 milhão, em mil
  const ate1 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
  const habitantes = m => m >= 1 ? `${ate1.format(m)} ${m < 2 ? 'milhão' : 'milhões'} de habitantes` : `${nf(m * 1000, 0)} mil habitantes`;
  const dolares = v => `US$ ${nf(v, 0)}`;
  const REGIOES_NO = new Set(['Oriente Médio', 'Caribe', 'Sul da Ásia', 'Sudeste Asiático', 'Leste Asiático', 'Norte da África', 'Sudeste da Europa']);
  const emRegiao = r => `${REGIOES_NO.has(r) ? 'no' : 'na'} ${r}`;

  function explicacao(ATLAS, a2) {
    const p = paisPorA2(ATLAS, a2);
    if (!p || motivo(p, ATLAS)) return null;
    const blocos = blocosDoPais(ATLAS, a2), s = setores(p);
    const anoPop = anoDe(p, 'pop'), anoRenda = anoDe(p, 'gdppc'), anoReg = anoDe(p, 'regime'), anoParc = anoDe(p, 'parc');
    const frase = `${p.nome} fica ${emRegiao(REGIAO[p.regiao])}.`;
    const fatos = [
      `População: ${habitantes(p.pop)} (${anoPop}).`,
      `PIB por pessoa: ${dolares(p.gdppc)} por ano (${anoRenda}).`,
      `Regime político: ${p.regime} (${anoReg}).`,
      `Setor que mais pesa nas exportações de bens: ${s[0].nome}, com ${nf(s[0].pct)}% (${anoParc}).`,
      blocos.length ? `Faz parte de: ${lista(blocos.map(b => b.nome))}.` : `Não faz parte de nenhum dos blocos que o Atlas acompanha.`,
    ];
    const economia = [fonteDe(ATLAS, ORIGEM.economia), p.fmi ? fonteDe(ATLAS, ORIGEM.lacunas) : null].filter(Boolean);
    const fontes = [
      { titulo: 'População e PIB por pessoa', itens: [`População: ${habitantes(p.pop)} (${anoPop})`, `PIB por pessoa: ${dolares(p.gdppc)} (${anoRenda})`], fontes: economia },
      { titulo: 'Setores exportados', itens: s.map(x => `${x.nome}: ${nf(x.pct)}% das exportações de bens (${anoParc})`), fontes: [fonteDe(ATLAS, ORIGEM.exporta)].filter(Boolean) },
      { titulo: 'Regime político', itens: [`${p.regime} (${anoReg})`], fontes: [fonteDe(ATLAS, ORIGEM.regime)].filter(Boolean) },
      { titulo: 'Blocos e alianças',
        itens: blocos.length ? blocos.map(b => `${b.nome}${texto(b.conferidoEm) ? `: lista de membros conferida em ${dataBR(b.conferidoEm)}` : ''}`) : ['Nenhum dos blocos que o Atlas acompanha'],
        fontes: blocos.length ? blocos.map(b => objeto(b.fonte) && texto(b.fonte.nome) ? { texto: b.fonte.nome, url: texto(b.fonte.url) ? b.fonte.url : null } : null).filter(Boolean)
          : [fonteDe(ATLAS, ORIGEM.blocos)].filter(Boolean) },
      { titulo: 'Região, centro e distâncias', itens: [`Região: ${REGIAO[p.regiao]}`, 'As distâncias são em linha reta (círculo máximo) entre os centros dos países.'], fontes: [FONTE_REGIAO] },
      { titulo: 'Contorno', itens: [], fontes: [FONTE_CONTORNO] },
      { titulo: 'Bandeira', itens: [], fontes: [FONTE_BANDEIRA] },
    ];
    return { frase, fatos, fontes };
  }

  /* ------------------------------------------------------------ estado no aparelho */
  function validarEstado(v) {
    if (v === null) return null;
    if (!objeto(v)) return undefined;
    const { data, pais, tentativas, desfecho } = v;
    if (!dataValida(data) || typeof pais !== 'string' || !A2.test(pais)) return undefined;
    if (!Array.isArray(tentativas) || tentativas.length > TENTATIVAS || !tentativas.every(t => typeof t === 'string' && A2.test(t))) return undefined;
    if (new Set(tentativas).size !== tentativas.length) return undefined;
    const certa = tentativas.indexOf(pais);
    if (desfecho === 'acertou') { if (certa < 0 || certa !== tentativas.length - 1) return undefined; }
    else if (desfecho === 'errou') { if (certa >= 0 || tentativas.length !== TENTATIVAS) return undefined; }
    else if (desfecho === null) { if (certa >= 0 || tentativas.length >= TENTATIVAS) return undefined; }
    else return undefined;
    return { data, pais, tentativas: tentativas.slice(), desfecho };
  }

  /* ------------------------------------------------------------ resultado para compartilhar */
  // tentativas: [{ certo, km, direcao }] (o formato de tentativa()); nada de nome de país.
  function textoResultado({ data, tentativas, acertou, url }) {
    const n = tentativas.length;
    const linhas = [`Atlas · Jogo · País do dia ${dataBR(data)}`,
      acertou ? `Acertei na ${n}ª de ${TENTATIVAS} tentativas.` : `Não acertei em ${TENTATIVAS} tentativas.`];
    tentativas.forEach((t, i) => {
      linhas.push(t.certo ? `${i + 1}. ✓ acertou` : `${i + 1}. ✗ ${t.km == null ? 'sem distância' : `${nf(t.km)} km`}${t.direcao ? ` ${t.direcao.seta} ${t.direcao.nome}` : ''}`);
    });
    if (texto(url)) linhas.push(url);
    return linhas.join('\n');
  }

  /* ------------------------------------------------------------ contorno */
  // Anéis do contorno (GeoJSON Polygon ou MultiPolygon), com a longitude "desenrolada" na linha de 180°, só os
  // pedaços perto do maior (até PERTO graus do centro dele: sem o Alasca e o Havaí dos EUA nem a Guiana da França), numa
  // projeção simples (longitude encolhida pelo cosseno da latitude do centro), cabendo em tamanho × tamanho.
  const PERTO = 30;
  function contorno(feature, { tamanho = 100, margem = 4 } = {}) {
    const g = feature && feature.geometry;
    const brutos = !g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    const pedacos = brutos.map(poli => {
      let w = Infinity, e = -Infinity, s = Infinity, n = -Infinity;
      const aneis = poli.map(anel => {
        let antes = null, ajuste = 0;
        return anel.map(([lng, lat]) => {
          if (antes !== null) { const d = lng - antes; if (d > 180) ajuste -= 360; else if (d < -180) ajuste += 360; }
          antes = lng;
          const x = lng + ajuste;
          w = Math.min(w, x); e = Math.max(e, x); s = Math.min(s, lat); n = Math.max(n, lat);
          return [x, lat];
        });
      });
      const area = (e - w) * (n - s) * Math.cos((s + n) / 2 * rad);
      return { aneis, w, e, s, n, area, lat: (s + n) / 2, lng: (w + e) / 2 };
    }).filter(b => b.aneis.length && Number.isFinite(b.area));
    if (!pedacos.length) return [];
    const maior = pedacos.reduce((a, b) => b.area > a.area ? b : a);
    // pedaço do outro lado da linha de 180° volta para perto do maior
    const usados = pedacos.map(b => {
      const desloc = Math.round((maior.lng - b.lng) / 360) * 360;
      return desloc ? { ...b, aneis: b.aneis.map(a => a.map(([x, y]) => [x + desloc, y])), w: b.w + desloc, e: b.e + desloc, lng: b.lng + desloc } : b;
    }).filter(b => b === maior || Math.hypot((b.lng - maior.lng) * Math.cos(maior.lat * rad), b.lat - maior.lat) <= PERTO);
    const cx = Math.cos(maior.lat * rad);
    const w = Math.min(...usados.map(b => b.w)), e = Math.max(...usados.map(b => b.e));
    const s = Math.min(...usados.map(b => b.s)), n = Math.max(...usados.map(b => b.n));
    const larg = Math.max(1e-6, (e - w) * cx), alt = Math.max(1e-6, n - s);
    const escala = (tamanho - 2 * margem) / Math.max(larg, alt);
    const ox = (tamanho - larg * escala) / 2, oy = (tamanho - alt * escala) / 2;
    const r = v => Math.round(v * 10) / 10;
    return usados.flatMap(b => b.aneis.map(a => a.map(([x, y]) => [r(ox + (x - w) * cx * escala), r(oy + (n - y) * escala)])));
  }

  const api = Object.freeze({
    FUSO, EPOCA, SEMENTE, TENTATIVAS, REGIAO, FAIXAS_POP, FAIXAS_RENDA, DIRECOES,
    FONTE_REGIAO, FONTE_CONTORNO, FONTE_BANDEIRA,
    dataDe, diasEntre, dataValida, elegiveis, motivosDeFora, paisDaData, ciclo, pistas, faixaDe,
    distanciaKm, direcao, tentativa, explicacao, validarEstado, textoResultado, contorno, dataBR,
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof globalThis !== 'undefined') globalThis.AtlasJogoDia = api;
})();
