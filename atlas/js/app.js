/* Atlas Geopolítico — protótipo visual (sem backend).
   Os dados vêm de js/data.js, gerado por tools/build-data.mjs a partir de fontes públicas. */
(() => {
  'use strict';

  const D = window.ATLAS;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  D.paises.forEach(p => {
    p.ano = p.ano || {};
    if (p.gdppc == null && p.gdp != null && p.pop) p.gdppc = p.gdp * 1000 / p.pop;
    p.saldo = p.exp != null && p.imp != null ? p.exp - p.imp : null;
  });
  const byId = new Map(D.paises.map(p => [p.id, p]));
  const byA2 = new Map(D.paises.map(p => [p.a2, p]));

  /* ------------------------------------------------- nomes dos conflitos da UCDP
     A UCDP dá cada conflito em inglês, num de três formatos: "País: Government" ou "País: região" (luta armada pelo
     governo ou por um território), "A - B" (os dois lados) e "Government of País - Civilians" (ataques contra civis).
     Aqui só se trocam termos conhecidos e nomes de países. Sigla de grupo armado fica como está, e o que a tabela não
     cobre (nome próprio de grupo, etnia ou região) aparece como na fonte. */
  // nomes da UCDP que o Intl (inglês) escreve de outro jeito
  const UCDP_PAIS_ALIAS = { 'DR Congo': 'CD', 'Congo': 'CG', 'Ivory Coast': 'CI', 'United States of America': 'US', 'Palestine': 'PS',
    'Bosnia-Herzegovina': 'BA', 'Kingdom of eSwatini': 'SZ', 'Turkey': 'TR', 'Czech Republic': 'CZ', 'North Macedonia': 'MK', 'Myanmar': 'MM' };
  const semParentese = s => s.replace(/\s*\(.*?\)\s*/g, ' ').trim().toLowerCase();   // "Russia (Soviet Union)" -> "russia"
  const UCDP_PAIS = (() => {
    const m = new Map();
    let dn = null;
    try { dn = new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) { /* navegador sem Intl.DisplayNames: só a tabela */ }
    if (dn) for (const p of D.paises) { try { const n = dn.of(p.a2); if (n && n !== p.a2) m.set(semParentese(n), p); } catch (e) { /* código fora do padrão */ } }
    for (const [n, a2] of Object.entries(UCDP_PAIS_ALIAS)) if (byA2.has(a2)) m.set(semParentese(n), byA2.get(a2));
    return m;
  })();
  const paisUCDP = s => UCDP_PAIS.get(semParentese(s)) || null;
  // "Governo da Rússia", "do Irã", "dos Estados Unidos", "de Israel"
  const PREP_DO = new Set(['Afeganistão', 'Azerbaijão', 'Benin', 'Brasil', 'Brunei', 'Burundi', 'Butão', 'Camboja', 'Canadá', 'Catar', 'Cazaquistão',
    'Chade', 'Chile', 'Chipre', 'Congo', 'Djibuti', 'Egito', 'Equador', 'Gabão', 'Haiti', 'Iêmen', 'Irã', 'Iraque', 'Japão', 'Kuwait', 'Laos', 'Líbano',
    'Lesoto', 'Luxemburgo', 'Malaui', 'Mali', 'Marrocos', 'México', 'Montenegro', 'Nepal', 'Níger', 'Panamá', 'Paquistão', 'Paraguai', 'Peru',
    'Quênia', 'Quirguistão', 'Reino Unido', 'Saara Ocidental', 'Senegal', 'Sri Lanka', 'Sudão', 'Sudão do Sul', 'Suriname', 'Tadjiquistão',
    'Timor-Leste', 'Togo', 'Turcomenistão', 'Uruguai', 'Uzbequistão', 'Vanuatu', 'Vietnã', 'Zimbábue']);
  const PREP_DOS = new Set(['Estados Unidos', 'Emirados Árabes Unidos', 'Países Baixos', 'Territórios Franceses do Sul']);
  const PREP_DAS = new Set(['Filipinas', 'Bahamas', 'Ilhas Malvinas', 'Ilhas Salomão']);
  // sem artigo, embora a primeira palavra termine em "a"
  const PREP_DE = new Set(['Angola', 'Botsuana', 'Burkina Faso', 'Cuba', 'Gana', 'Omã', 'Ruanda', 'Trinidad e Tobago', 'Uganda'])
  const prepDe = n => PREP_DO.has(n) ? 'do' : PREP_DOS.has(n) ? 'dos' : PREP_DAS.has(n) ? 'das' : PREP_DE.has(n) ? 'de'
    : /a$/.test(n.split(/[\s-]/)[0]) || /^(Guiné|RD )/.test(n) ? 'da' : 'de';
  // atores e termos (um lado de "A - B")
  const UCDP_TERMO = {
    'Civilians': 'Civis', 'IS': 'Estado Islâmico', 'Islamic State': 'Estado Islâmico', 'Al-Shabaab': 'Al-Shabaab',
    'Forces of the Presidential Leadership Council': 'Forças do Conselho de Liderança Presidencial',
    'Puntland State of Somalia': 'Estado de Puntland (Somália)',
    'Jalisco Cartel New Generation': 'Cartel de Jalisco Nova Geração', 'Santa Rosa de Lima Cartel': 'Cartel de Santa Rosa de Lima',
    'Ambazonia insurgents': 'Insurgentes da Ambazônia', 'Farmers': 'Agricultores', 'Herders': 'Pastores',
    'Operation Dudula': 'Operação Dudula', 'Tren del Llano Band': 'Bando Tren del Llano',
    'Supporters of BNP': 'Apoiadores do BNP', 'Supporters of Jamaat-e-Islami': 'Apoiadores do Jamaat-e-Islami',
    'Supporters of Awami League': 'Apoiadores da Liga Awami',
    'Sinaloa Cartel': 'Cartel de Sinaloa', 'Kashmir insurgents': 'Insurgentes da Caxemira',
  };
  // atores com " - " no próprio nome (protegidos antes de separar os dois lados)
  const UCDP_COMPOSTO = { 'Sinaloa Cartel - Los Chapitos': 'Cartel de Sinaloa (Los Chapitos)', 'Sinaloa Cartel - Los Mayos': 'Cartel de Sinaloa (Los Mayos)',
    'SPLM/A - IO': 'SPLM/A-IO' };
  // o que vem depois de "País:" (governo ou território)
  const UCDP_REGIAO = { 'Government': 'governo', 'Islamic State': 'Estado Islâmico', 'Balochistan': 'Baluchistão', 'Oromiya': 'Oromia',
    'Kashmir': 'Caxemira', 'Southern Lebanon': 'Sul do Líbano', 'Rojava Kurdistan': 'Curdistão (Rojava)', 'Kurdistan': 'Curdistão',
    'Ambazonia': 'Ambazônia', 'West Papua': 'Papua Ocidental', 'Northeastern Province and Coast': 'Província Nordeste e Costa',
    'Amhara': 'Amhara', 'Arakan': 'Arakan', 'Karen': 'Karen', 'Azawad': 'Azawad', 'Patani': 'Patani', 'Suweida': 'Suweida',
    'Crimea': 'Crimeia', 'Golan Heights': 'Colinas de Golã', 'Durand line': 'Linha Durand' };
  const SIGLA = /^[A-Z0-9][A-Z0-9/-]*$/;
  // faltou(parte): chamado com cada pedaço que ficou como na fonte (só para conferir a cobertura da tabela).
  function nomeUCDP(nome, faltou = () => {}) {
    const n = String(nome).replace(/\s+/g, ' ').trim();
    const m = n.match(/^([^:]+): (.+)$/);
    if (m) {
      const p = paisUCDP(m[1]);
      if (!p) faltou(m[1]);
      const alvo = m[2] === 'Government' ? 'disputa pelo governo'
        : m[2].split('/').map(x => UCDP_REGIAO[x] || (paisUCDP(x) || {}).nome || (faltou(x), x)).join(' / ');
      return `${p ? p.nome : m[1]}: ${alvo}`;
    }
    const lado = s => {
      if (UCDP_COMPOSTO[s]) return UCDP_COMPOSTO[s];
      if (UCDP_TERMO[s]) return UCDP_TERMO[s];
      const p = paisUCDP(s);
      if (p) return p.nome;
      let g = s.match(/^Government of (.+)$/);
      if (g && (g = paisUCDP(g[1]))) return `Governo ${prepDe(g.nome)} ${g.nome}`;
      const t = s.match(/^(.+) tribe$/);
      if (t) return `Tribo ${t[1]}`;
      const pp = s.match(/^(.+?) \((.+)\)$/);   // "Farmers (Chad)"
      if (pp && UCDP_TERMO[pp[1]] && paisUCDP(pp[2])) return `${UCDP_TERMO[pp[1]]} (${paisUCDP(pp[2]).nome})`;
      if (!SIGLA.test(s)) faltou(s);
      return s;
    };
    // protege os atores compostos, separa os lados e, em cada lado, a lista "A, B"
    let s = n;
    const guardados = [];
    for (const k of Object.keys(UCDP_COMPOSTO)) if (s.includes(k)) { s = s.split(k).join(`\u0001${guardados.length}\u0001`); guardados.push(k); }
    const volta = x => x.replace(/\u0001(\d+)\u0001/g, (_, i) => guardados[i]);
    return s.split(/ - /).map(l => l.split(/, /).map(x => lado(volta(x).trim())).join(', ')).join(' × ');
  }

  /* ------------------------------------------------------------ formatação */
  const nf = (v, d = 0) => v.toLocaleString('pt-BR', { maximumFractionDigits: d });
  const usd = bn => bn == null ? '—'
    : bn >= 1000 ? `US$ ${nf(bn / 1000, 2)} tri`
    : bn >= 1 ? `US$ ${nf(bn, bn < 10 ? 1 : 0)} bi`
    : `US$ ${nf(bn * 1000, bn < 0.01 ? 1 : 0)} mi`;
  const usdPc = v => v == null ? '—' : `US$ ${nf(v >= 1000 ? Math.round(v / 100) * 100 : Math.round(v / 10) * 10)}`;
  const popFmt = m => m == null ? '—' : m >= 1000 ? `${nf(m / 1000, 2)} bi` : m >= 1 ? `${nf(m, m < 20 ? 1 : 0)} mi` : `${nf(m * 1000)} mil`;
  const signedUsd = v => v == null ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + usd(Math.abs(v));

  const polLabel = v => v < -0.6 ? 'Esquerda' : v < -0.2 ? 'Centro-esquerda' : v <= 0.2 ? 'Centro' : v <= 0.6 ? 'Centro-direita' : 'Direita';
  const alinLabel = (v, p) => p && p.a2 === 'US' ? 'Polo (EUA)' : p && p.a2 === 'CN' ? 'Polo (China)'
    : v < -0.6 ? 'Vota muito mais com a China' : v < -0.2 ? 'Vota mais com a China' : v <= 0.2 ? 'No meio' : v <= 0.6 ? 'Vota mais com os EUA' : 'Vota muito mais com os EUA';
  const STATUS = { good: '#0ca30c', warning: '#fab219', serious: '#ec835a', critical: '#d03b3b' };
  const riscoInfo = v => v < 40 ? { t: 'Baixo', c: STATUS.good } : v < 60 ? { t: 'Moderado', c: STATUS.warning }
    : v < 75 ? { t: 'Alto', c: STATUS.serious } : { t: 'Crítico', c: STATUS.critical };
  // qualidade do governo (WGI): nota de 0 a 100 em que mais alto é melhor; as faixas são do Atlas
  const govInfo = v => v >= 60 ? { t: 'Forte', c: STATUS.good } : v >= 40 ? { t: 'Médio', c: STATUS.warning }
    : v >= 25 ? { t: 'Fraco', c: STATUS.serious } : { t: 'Muito fraco', c: STATUS.critical };
  const GOV_Q = [['corr', 'Controle da corrupção'], ['lei', 'Estado de direito'], ['efic', 'Eficácia do governo']];

  /* ------------------------------------------------------------------ cores */
  const hex2rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const ramp = stops => t => {
    const x = clamp(t, 0, 1) * (stops.length - 1);
    const i = Math.min(Math.floor(x), stops.length - 2), f = x - i;
    const a = hex2rgb(stops[i]), b = hex2rgb(stops[i + 1]);
    return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(',')})`;
  };
  // Escalas do Escuro. Sequencial: um matiz só; no fundo escuro o valor baixo "recua" (escuro) e o alto brilha.
  const SEQ_BLUE = ['#0d366b', '#184f95', '#256abf', '#3987e5', '#6da7ec', '#9ec5f4', '#cde2fb'];
  const SEQ_RISK = ['#33170d', '#6e2a13', '#a8431c', '#d95926', '#ec835a', '#f5b093', '#fde0d2'];
  // Divergente: dois polos (vermelho ↔ azul) com meio neutro cinza. Cada lista vai do meio para a ponta.
  const DIV_NEG = ['#383835', '#8f3030', '#d03b3b', '#f08f8f'];
  const DIV_POS = ['#383835', '#1f559c', '#3987e5', '#9ec5f4'];

  /* Escalas do Verde clássico, no padrão dos mapas impressos: valor baixo claro e valor alto escuro, terra em verdes e
     tons de terra, nenhum azul (o azul é do mar). Cada lista vai do valor baixo ao alto (as divergentes, do meio à ponta).
     Como foram escolhidas: degraus tirados de um caminho em LCh com a mesma distância entre vizinhos, medida em ΔE 2000
     no pior caso entre visão normal, deuteranopia e protanopia simuladas (Machado et al. 2009, severidade 1, em RGB
     linear). Os números abaixo são esse pior caso; entre parênteses, o do Escuro, que é a régua das paletas atuais.
       seq (verdes): degraus 10,2 (8,5) · contra o oceano 31,5 (16,1) · contra "sem dado" 22,5 (13,3)
       risco (terrosos): degraus 10,1 (9,8) · oceano 31,9 (17,3) · sem dado 18,0 (18,0)
       divergente (marrom ↔ verde-azulado): degraus 15,9 (9,5) · oceano 13,6 (15,5) · sem dado 12,2 (13,2) ·
         mesmo degrau dos dois polos 13,6
       lista dos minerais: contra "fora da lista" 18,9 (31,1); "fora da lista" contra sem dado 19,0 e contra o oceano 18,9
       regime: entre si 13,6 · oceano 15,8 · sem dado 13,0. Religião fica igual: o pior contra o oceano é o
         Cristianismo, 16,9; contra o "sem dado", o Judaísmo, 12,1.
     "Sem dado" deixou de ser verde (confundia com a escala) e virou um cinza claro neutro, escolhido por busca como a cor
     mais distante de todas as escalas, das categorias e do oceano. O anel das guerras fica branco: é a cor mais visível
     sobre o oceano (43,3) e sobre quase todos os degraus. */
  const VERDE_SEQ = ['#f8fac3', '#c2db81', '#82b65a', '#529644', '#397b3a', '#1f5d2d', '#063d1d'];
  const VERDE_NEG = ['#f3eadc', '#d4ae72', '#a16c39', '#61381f'];
  const VERDE_POS = ['#f3eadc', '#62b29b', '#1d8375', '#005149'];

  /* Cores dos indicadores, que mudam com a aparência. seq e risco: rampas sequenciais; divNeg e divPos: os dois polos
     da divergente; lista: rampa das camadas de minerais e chips; fora: quem está fora dessa lista; regime: as quatro
     categorias de Regime político; anel: o anel lento das guerras. */
  const ESCALAS_ESCURO = { seq: SEQ_BLUE, risco: SEQ_RISK, divNeg: DIV_NEG, divPos: DIV_POS,
    lista: SEQ_BLUE.slice(2),   // sem os dois azuis mais escuros: o menor da lista não se confunde com o cinza de "fora"
    fora: DIV_NEG[0],           // cinza neutro da paleta divergente: distinto do "sem dados" e da rampa azul
    // Regime político: do mais fechado ao mais aberto, com tons dos dois polos da paleta divergente.
    regime: { 'Autocracia fechada': DIV_NEG[2], 'Autocracia eleitoral': DIV_NEG[3], 'Democracia eleitoral': DIV_POS[3], 'Democracia liberal': DIV_POS[2] },
    anel: DIV_NEG[3] };         // o anel é uma linha de 1 px: no vermelho claro ele aparece sobre o azul dos países
  const ESCALAS_VERDE = { seq: VERDE_SEQ, risco: ['#ffeece', '#f1c891', '#d79b61', '#bb7544', '#9e5b36', '#7a4028', '#4b271a'],
    divNeg: VERDE_NEG, divPos: VERDE_POS,
    lista: VERDE_SEQ.slice(2),  // sem os dois verdes mais claros, como no Escuro
    fora: '#888c8a',
    // os extremos nas pontas escuras dos polos e os do meio nos tons claros, como no Escuro
    regime: { 'Autocracia fechada': VERDE_NEG[3], 'Autocracia eleitoral': VERDE_NEG[1], 'Democracia eleitoral': VERDE_POS[1], 'Democracia liberal': VERDE_POS[3] },
    anel: '#ffffff' };

  /* Aparência do globo, escolhida por quem usa (seção "Aparência" do menu; no celular, telas Mais e Camadas) e guardada no aparelho.
     Troca o fundo, o céu, a atmosfera, o oceano, os contornos, a terra sem dado, a terra da camada Mapa e as escalas dos
     indicadores (globo, legenda, ranking, perfil e gráficos das Histórias). As cores de oceano e contorno do Verde foram
     escolhidas pela distância (ΔE 2000, com deuteranopia e protanopia simuladas) aos degraus das camadas.
     terra: cor da camada Mapa. No Escuro, cinza pedra quente (contraste de 2,6:1 com o oceano e 2,8:1 com o fundo,
     além da diferença de matiz com o azul-marinho do mar). */
  const ESCURO = { nome: 'Escuro', fundo: '#05070c', ceu: 'vendor/night-sky.png', atmosfera: '#4c8fe0', atmosferaAltura: 0.17,
    oceano: '#0a1220', oceanoBrilho: '#0b1a33', contorno: '#0a1220', lado: 'rgba(10,18,32,0.75)', semDado: '#1b2030',
    terra: '#5a5850', esmaecerPara: null, escalas: ESCALAS_ESCURO };   // esmaecerPara: cor-base do destaque de bloco (null = o oceano)
  const APARENCIAS = {
    escuro: ESCURO,
    // terra verde e oceano azul, com o céu estrelado e a atmosfera do Escuro
    verde: { ...ESCURO, nome: 'Verde clássico', oceano: '#2f6c86', oceanoBrilho: null, contorno: '#1b3a48', lado: 'rgba(27,58,72,0.8)',
      semDado: '#cdcbd2', terra: '#5a8062', esmaecerPara: '#18171e', escalas: ESCALAS_VERDE },
  };
  const CHAVE_APARENCIA = 'atlas.aparencia';
  const APARENCIA_PADRAO = 'escuro';   // padrão de quem nunca escolheu (e de quem apagou os dados do Atlas)
  let aparenciaId = APARENCIA_PADRAO;
  try {
    const salva = localStorage.getItem(CHAVE_APARENCIA);
    if (Object.hasOwn(APARENCIAS, salva)) aparenciaId = salva;
  } catch { /* sem acesso ao armazenamento: vale o padrão */ }
  let aparencia = APARENCIAS[aparenciaId];
  const corSemDado = () => aparencia.semDado;
  const escalas = () => aparencia.escalas;
  // Rampa de cada paleta, feita uma vez (a chave é a própria lista de cores).
  const rampas = new Map();
  const rampaDe = stops => { let r = rampas.get(stops); if (!r) rampas.set(stops, r = ramp(stops)); return r; };
  const div = t => t < 0 ? rampaDe(escalas().divNeg)(-t) : rampaDe(escalas().divPos)(t);
  // Divergente da ponta negativa à positiva, como na legenda.
  const divStops = (e = escalas()) => [...e.divNeg].reverse().concat(e.divPos.slice(1));
  // Cores que a página lê do CSS: o fundo (enquanto o globo carrega) e a régua divergente dos medidores do perfil.
  function aparenciaNaPagina() {
    const raiz = document.documentElement.style, e = escalas();
    raiz.setProperty('--bg', aparencia.fundo);
    raiz.setProperty('--escala-div', `linear-gradient(90deg, ${e.divNeg[3]}, ${e.divNeg[2]} 22%, ${e.divNeg[0]} 50%, ${e.divPos[2]} 78%, ${e.divPos[3]})`);
  }
  aparenciaNaPagina();
  // Categórico (validado para daltonismo: 3 matizes + 2 tons claros + neutros). Igual nas duas aparências.
  const REL_COR = {
    'Cristianismo': '#3987e5', 'Islã': '#199e70', 'Hinduísmo': '#d95926',
    'Budismo': '#f0d98c', 'Judaísmo': '#e3b4f0', 'Sem religião': '#6f6e69', 'Outras religiões': '#a8876a',
  };
  const CONF = {
    guerra:   { nome: 'Guerra', leg: 'Guerra (1.000+ mortes/ano)', cor: STATUS.critical },
    conflito: { nome: 'Violência organizada', leg: 'Violência organizada (100+ mortes/ano)', cor: STATUS.serious },
    tensao:   { nome: 'Tensão', leg: 'Tensão sem combate', cor: STATUS.warning },
  };
  // Faixa de intensidade (mortes no período, os mesmos cortes do build-data.mjs). Não é o tipo de violência da UCDP
  // (governo, entre grupos, contra civis), que vem na A-41. A tensão vem da curadoria, sem contagem.
  const CONF_FAIXA = { guerra: '1.000 mortes ou mais no período', conflito: 'de 100 a 999 mortes no período' };
  /* A lista ATLAS.conflitos (A-41) tem dois tipos de zona:
     - os conflitos da lista aprovada (com id): os recortes do UCDP, com série, partes, manchas e deslocados, e as tensões
       da curadoria. O link é o id (#conflito=sudao);
     - as outras zonas de violência, uma por país (sem id), com o painel simples. O link é o código do país (#conflito=SS).
     O país que um conflito representa (rep) não tem zona própria: o link antigo dele (#conflito=UA) abre o conflito. */
  const zonaId = c => c.id || c.a2;
  const ZONAS = new Map(D.conflitos.map(c => [zonaId(c), c]));
  const ZONA_DO_PAIS = new Map(D.conflitos.flatMap(c => (c.rep || []).map(a2 => [a2, c])));
  const zonaDoId = id => id ? ZONAS.get(id) || ZONAS.get(id.toLowerCase()) || ZONAS.get(id.toUpperCase()) || ZONA_DO_PAIS.get(id.toUpperCase()) || null : null;
  // Conflitos em detalhe: último mês da janela de 12 meses, versão e último ano fechado do GED, primeiro ano da série.
  const DET = D.meta.conflitosDet || { ate: '', gedVersao: '', gedAte: 0, serieIni: 0 };
  const mesBR = m => `${m.slice(5, 7)}/${m.slice(0, 4)}`;   // "2026-10" -> "10/2026"
  const mesMenos = (m, n) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 - n, 1)).toISOString().slice(0, 7);
  const periodoDet = () => DET.ate ? `${mesBR(mesMenos(DET.ate, 11))} a ${mesBR(DET.ate)}` : '';
  // Manchas: uma por célula de 1 grau com 10 mortes ou mais em 12 meses ([lat, lng, mortes, ...] no data.js).
  const MANCHAS = D.conflitos.flatMap((c, ordem) => {
    const l = [], m = c.manchas || [];
    for (let k = 0; k + 2 < m.length; k += 3) l.push({ c, ordem, lat: m[k], lng: m[k + 1], mortes: m[k + 2] });
    return l;
  });
  // Países de cada zona: os da curadoria, os que ela representa e os outros onde houve eventos (ou o país da zona).
  const PAISES_DA_ZONA = new Map(D.conflitos.map(c => [c, new Set(c.id ? [...(c.paises || []), ...(c.rep || []), ...(c.locais || [])] : [c.a2])]));
  const zonaTemPais = (c, a2) => !!a2 && PAISES_DA_ZONA.get(c).has(a2);
  const FLOW_OUT = [47, 197, 146], FLOW_IN = [144, 133, 233];

  /* ---------------------------------------------------------------- camadas */
  const nice = (v, up) => { const e = 10 ** Math.floor(Math.log10(v)); return (up ? Math.ceil(v / e) : Math.floor(v / e)) * e; };
  const extent = get => {
    const vs = D.paises.map(get).filter(v => v != null && v > 0);
    return vs.length ? [nice(Math.min(...vs), false), nice(Math.max(...vs), true)] : [1, 10];
  };
  const logScale = (get, fmt) => {
    const [min, max] = extent(get), l0 = Math.log10(min), l1 = Math.log10(max);
    return { t: v => (Math.log10(v) - l0) / (l1 - l0), ticks: [fmt(min), fmt(Math.sqrt(min * max)), fmt(max)] };
  };
  const maxAbs = get => Math.max(1, ...D.paises.map(get).filter(v => v != null).map(Math.abs));
  const symlog = max => v => Math.sign(v) * Math.log10(1 + Math.abs(v)) / Math.log10(1 + max);
  const usdShort = v => usd(v);

  /* Energia. Mtep = milhões de toneladas equivalentes de petróleo: põe petróleo, gás e carvão na mesma régua. */
  const mtep = v => `${nf(v, v < 10 ? 1 : 0)} Mtep`;
  // produção só entra em camada e comparador quando é recente (valor antigo fica só no perfil, com o ano à vista)
  const prodDe = k => p => p.en && p.en[k] && !p.en[k].pVelho && p.en[k].p > 0 ? p.en[k].p : null;
  const prodFmt = k => (v, p) => p && p.en[k].mundo != null ? `${mtep(v)} · ${nf(p.en[k].mundo, 1)}% do mundo` : mtep(v);
  const autoFmt = v => v < 0.005 ? 'importa praticamente tudo' : v < 0.95 ? `produz ${nf(v * 100)}% do que consome`
    : v < 1.05 ? 'produz o que consome' : `produz ${nf(v, 1)}× o que consome`;
  const limpaDe = p => p.en && p.en.elec ? p.en.elec.limpa : null;
  const combSaldo = p => p.comb ? p.comb.saldo : null;
  const pibPct = v => `${nf(v, v < 10 ? 1 : 0)}% do PIB`;
  const demFmt = v => `${nf(v, 2)} de 1`;

  /* Macro (inflação, juros, dívida, desemprego) */
  const pct1 = v => `${nf(v, Math.abs(v) < 10 ? 1 : 0)}%`;
  const inflFmt = v => `${pct1(v)} ao ano`;
  const jurosFmt = v => `${nf(v, 2)}% ao ano`;
  const desempFmt = v => `${nf(v, 1)}%`;   // % da força de trabalho (dito na nota do ranking e no "?")
  /* Escala em faixas (degraus de cor), para indicadores em que poucos países extremos (hiperinflação, juros de crise)
     achatariam uma escala contínua. Cada faixa pega um degrau da paleta: a primeira é "até X" e a última "acima de X".
     O t devolve a posição do degrau (0 a 1), então a cor sai da mesma rampa das outras camadas. */
  const faixas = (lims, un) => {
    const n = lims.length + 1, f = v => `${nf(v)}${un}`;
    const rotulos = [`até ${f(lims[0])}`, ...lims.slice(1).map((l, i) => `${nf(lims[i])} a ${f(l)}`), `acima de ${f(lims[n - 2])}`];
    return { faixas: lims, rotulos, t: v => lims.filter(l => v > l).length / (n - 1), ticks: [rotulos[0], rotulos[n - 1]] };
  };
  const corFaixa = (lay, i) => lay.ramp(i / (lay.rotulos.length - 1));

  const LAYERS = [
    { id: 'gdp', grupo: 'Economia', nome: 'PIB nominal', tipo: 'seq', escala: 'seq', get: p => p.gdp, fmt: usd, ...logScale(p => p.gdp, usdShort),
      log: true, nota: 'Banco Mundial' },
    { id: 'gdppc', grupo: 'Economia', nome: 'PIB per capita', tipo: 'seq', escala: 'seq', get: p => p.gdppc, fmt: usdPc, ...logScale(p => p.gdppc, usdPc),
      log: true, nota: 'Banco Mundial' },
    { id: 'mcap', grupo: 'Economia', nome: 'Valor da bolsa', tipo: 'seq', escala: 'seq', get: p => p.mcap, fmt: usd, ...logScale(p => p.mcap, usdShort),
      log: true, nota: 'valor de mercado das empresas listadas no país · Banco Mundial' },
    { id: 'saldo', grupo: 'Economia', nome: 'Balança comercial', tipo: 'div', get: p => p.saldo, t: symlog(maxAbs(p => p.saldo)), fmt: signedUsd,
      polos: ['Déficit', 'Equilíbrio', 'Superávit'], rk: ['Maiores déficits', 'Maiores superávits'], nota: 'exportações − importações de bens · Banco Mundial' },
    // Macro: escala em faixas. Inflação e juros têm poucos países muito acima do resto; a última faixa os reúne.
    { id: 'infl', grupo: 'Economia', nome: 'Inflação', tipo: 'seq', escala: 'seq', get: p => p.infl, fmt: inflFmt, ...faixas([1, 2, 3, 5, 10, 20], '%'),
      nota: 'alta média dos preços ao consumidor no ano, só dado realizado · FMI (WEO)' },
    { id: 'juros', grupo: 'Economia', nome: 'Taxa básica de juros', tipo: 'seq', escala: 'seq', get: p => p.juros, fmt: jurosFmt, ...faixas([2, 4, 6, 10, 15, 25], '%'),
      nota: 'taxa do banco central no fim do ano · BIS e FMI' },
    { id: 'divida', grupo: 'Economia', nome: 'Dívida pública (% do PIB)', tipo: 'seq', escala: 'seq', get: p => p.divida, fmt: pibPct, ...faixas([20, 40, 60, 80, 100, 150], '%'),
      nota: 'dívida bruta do governo geral, só dado realizado · FMI (WEO)' },
    { id: 'desemp', grupo: 'Economia', nome: 'Desemprego', tipo: 'seq', escala: 'seq', get: p => p.desemp, fmt: desempFmt, ...faixas([3, 4, 5, 7, 10, 15], '%'),
      nota: 'parcela da força de trabalho sem emprego, só dado realizado · FMI (WEO)' },
    { id: 'og', grupo: 'Energia', nome: 'Autossuficiência em petróleo e gás', tipo: 'div', get: p => p.en ? p.en.og : null,
      t: v => clamp(Math.log2(Math.max(v, 0.01)) / 2, -1, 1), fmt: autoFmt,   // extremos da escala: produz ¼ ou 4× do que consome
      // empate (vários países importam quase tudo): o maior consumidor aparece primeiro
      rkGet: p => p.en.og - ((p.en.oil.c || 0) + (p.en.gas.c || 0)) * 1e-7,
      polos: ['Importa', 'Equilíbrio', 'Exporta'], rk: ['Mais dependentes de importação', 'Maiores excedentes'],
      nota: 'produção ÷ consumo de petróleo e gás somados · Energy Institute' },
    { id: 'comb', grupo: 'Energia', nome: 'Saldo comercial de combustíveis', tipo: 'div', get: combSaldo, t: symlog(maxAbs(combSaldo)), fmt: signedUsd,
      polos: ['Importador', 'Equilíbrio', 'Exportador'], rk: ['Maiores importadores líquidos', 'Maiores exportadores líquidos'],
      nota: 'exportações − importações de petróleo, gás e carvão (estimativa) · Banco Mundial' },
    { id: 'oilp', grupo: 'Energia', nome: 'Produção de petróleo', tipo: 'seq', escala: 'seq', get: prodDe('oil'), fmt: prodFmt('oil'), ...logScale(prodDe('oil'), mtep),
      log: true, nota: 'só os produtores listados um a um pelo Energy Institute' },
    { id: 'gasp', grupo: 'Energia', nome: 'Produção de gás natural', tipo: 'seq', escala: 'seq', get: prodDe('gas'), fmt: prodFmt('gas'), ...logScale(prodDe('gas'), mtep),
      log: true, nota: 'só os produtores listados um a um pelo Energy Institute' },
    { id: 'limpa', grupo: 'Energia', nome: 'Eletricidade de baixo carbono', tipo: 'seq', escala: 'seq', get: limpaDe, t: v => v / 100,
      fmt: v => `${v}%`, ticks: ['0%', '50%', '100%'], nota: 'nuclear + renováveis na geração de eletricidade · Ember' },
    { id: 'rel', grupo: 'Sociedade e política', nome: 'Religião predominante', tipo: 'cat', cats: D.categoriasRel, cores: REL_COR, get: p => p.rel, fmt: (v, p) => p && p.relPct ? `${v} (${nf(p.relPct)}%)` : v,
      nota: 'maior grupo religioso em 2020 · Pew Research' },
    { id: 'pol', grupo: 'Sociedade e política', nome: 'Espectro político', tipo: 'div', get: p => p.pol, t: v => v, fmt: polLabel,
      polos: ['Esquerda', 'Centro', 'Direita'], rk: ['Mais à esquerda', 'Mais à direita'], nota: 'posição do partido no poder · pesquisas com especialistas (e Wikidata onde faltam)' },
    { id: 'alin', grupo: 'Sociedade e política', nome: 'Alinhamento EUA ↔ China', tipo: 'div', get: p => p.alin, t: v => v, fmt: alinLabel,
      polos: ['China', 'No meio', 'EUA'], rk: ['Votam mais com a China', 'Votam mais com os EUA'],
      rkGet: p => p.voto ? p.voto.eua - p.voto.china : p.alin * 200, rkFmt: p => p.voto ? `EUA ${p.voto.eua}% · China ${p.voto.china}%` : alinLabel(p.alin, p), nota: `com quem o país vota na Assembleia Geral da ONU (${D.meta.onu.ano})` },
    { id: 'regime', grupo: 'Sociedade e política', nome: 'Regime político', tipo: 'cat', cats: D.categoriasRegime || [], get cores() { return escalas().regime; }, get: p => p.regime, fmt: v => v,
      nota: 'classificação Regimes of the World · V-Dem' },
    { id: 'dem', grupo: 'Sociedade e política', nome: 'Índice de democracia eleitoral', tipo: 'seq', escala: 'seq', get: p => p.dem, t: v => v,
      fmt: demFmt, ticks: ['0 · menos', '0,5', '1 · mais'], nota: 'eleições livres e justas, voto amplo, liberdades de associação e expressão · V-Dem' },
    { id: 'risco', grupo: 'Sociedade e política', nome: 'Risco de tensão política', tipo: 'seq', escala: 'risco', get: p => p.risco, t: v => v / 100,
      fmt: v => `${v}/100`, ticks: ['0 · estável', '50', '100 · instável'], nota: 'estabilidade política invertida · Banco Mundial (WGI)' },
    { id: 'corr', grupo: 'Sociedade e política', nome: 'Controle da corrupção', tipo: 'seq', escala: 'seq', get: p => p.corr, t: v => v / 100,
      fmt: v => `${v}/100`, ticks: ['0 · pior', '50', '100 · melhor'], nota: 'percepção do uso do poder público para ganho privado, nota de 0 a 100 · Banco Mundial (WGI)' },
    { id: 'mil', grupo: 'Sociedade e política', nome: 'Gasto militar', tipo: 'seq', escala: 'seq', get: p => p.mil, fmt: usd, ...logScale(p => p.mil, usdShort),
      log: true, nota: 'gasto com defesa no ano, em dólares correntes · SIPRI, via Banco Mundial' },
    // a escala para em 6% do PIB: acima disso há poucos países (em guerra ou muito militarizados) e eles achatariam o resto
    { id: 'milpib', grupo: 'Sociedade e política', nome: 'Gasto militar (% do PIB)', tipo: 'seq', escala: 'seq', get: p => p.milPct, t: v => v / 6,
      fmt: pibPct, ticks: ['0%', '3%', '6% ou mais'], nota: 'gasto com defesa como parte da economia · SIPRI, via Banco Mundial' },
  ];

  /* Minerais críticos e chips (levantamento da C-10). A fonte só lista os maiores: a lista para ao chegar a 90% do mundo
     ou a 10 países. País fora dela não tem "zero" nem "sem dado": fica "fora da lista", com cor própria (foraLista).
     Uma camada por mineral e etapa (o link guarda camada=ref-litio); no painel, um botão por mineral e o seletor de etapa. */
  const MN = D.minerais || { series: [], semSerie: [], chips: null };
  const GRUPO_MN = 'Minerais críticos e chips';
  const ETAPA = { mineracao: 'mineração', refino: 'refino' };
  const foraLista = () => escalas().fora;   // a cor e a rampa da lista mudam com a aparência (ver ESCALAS_ESCURO)
  const siglas = s => s.fontes.map(f => f.sigla).join(' e ');
  const camadaLista = s => {
    const pct = new Map(s.paises.map(x => [x.a2, x.part * 100]));
    // posição com empate: quem tem a mesma participação divide a posição (3º, 3º, 3º)
    const pos = new Map(s.paises.map(x => [x.a2, 1 + s.paises.filter(y => y.part > x.part).length]));
    const empate = new Set(s.paises.filter(x => s.paises.some(y => y !== x && y.part === x.part)).map(x => x.a2));
    return { tipo: 'seq', escala: 'lista', get: p => pct.has(p.a2) ? pct.get(p.a2) : null, ...faixas([5, 10, 25, 50], '%'), lista: s, pos, empate };
  };
  const MN_LAYERS = MN.series.map(s => ({
    id: s.id, grupo: GRUPO_MN, nome: `${s.nome} · ${ETAPA[s.etapa]}`, mineral: s.mineral, mineralNome: s.nome, etapa: s.etapa,
    os: 'os', maiores: s.etapa === 'refino' ? 'maiores refinadores listados' : 'maiores produtores listados',
    um: s.etapa === 'refino' ? 'maior refinador listado' : 'maior produtor listado', oQue: 'a produção',
    fmt: v => `${nf(v, 1)}%`, conceito: 'minerais',
    nota: `participação ${s.etapa === 'refino' ? 'no refino' : 'na mineração'} mundial em ${s.ano} · ${siglas(s)}`, ...camadaLista(s),
  }));
  if (MN.chips && MN.chips.fabricacao) {
    const f = MN.chips.fabricacao;
    MN_LAYERS.push({ id: 'chips', grupo: GRUPO_MN, nome: 'Fabricação de chips', os: 'as', maiores: 'maiores economias listadas', um: 'maior economia listada', oQue: 'a capacidade',
      fmt: v => `${nf(v)}%`, conceito: 'chips', aprox: true,
      nota: `participação aproximada na capacidade mundial de fabricar wafers em ${f.ano} · ${siglas(f)}`, ...camadaLista(f) });
  }
  // o grupo entra depois de Energia
  LAYERS.splice(LAYERS.findIndex(l => l.grupo === 'Sociedade e política'), 0, ...MN_LAYERS);
  const camadaMineral = (mineral, etapa) => LAYERS.find(l => l.mineral === mineral && l.etapa === etapa);
  // texto de quem não está na lista: nunca "sem dado" nem 0%
  const foraTexto = lay => `fora d${lay.os} ${lay.maiores}`;

  /* Mapa sem indicador, no topo do menu: só a terra e o mar, na cor de terra da aparência escolhida.
     Entra no link como camada=mapa. É uma camada de categoria: sem ranking, e o painel do ranking pede um indicador. */
  LAYERS.unshift({ id: 'mapa', grupo: 'Mapa', nome: 'Mapa (sem indicador)', tipo: 'cat', mapa: true, cats: ['terra'],
    get cores() { return { terra: aparencia.terra }; },
    get: () => 'terra',
    fmt: (v, p) => (p && (REGIAO[p.regiao] || p.regiao)) || v,
    nota: 'só a terra e o mar, sem indicador' });
  // As cores da camada vêm da aparência escolhida: trocar a aparência troca stops e ramp de todas, sem refazer as camadas.
  LAYERS.forEach(L => { if (L.escala) Object.defineProperties(L, {
    stops: { get: () => escalas()[L.escala] },
    ramp: { get: () => rampaDe(escalas()[L.escala]) },
  }); });
  const layerById = Object.fromEntries(LAYERS.map(L => [L.id, L]));

  const OVERLAYS = [
    { id: 'conf', nome: 'Zonas de conflito', curto: 'Conflitos', sw: `<i class="swatch" style="background:${STATUS.critical}"></i>` },
    { id: 'flux', nome: 'Rotas de comércio', curto: 'Comércio', sw: '<i class="swatch line"></i>' },
    { id: 'garg', nome: 'Gargalos marítimos', curto: 'Gargalos', sw: '<i class="swatch ring"></i>' },
  ];

  /* Blocos e alianças (membros plenos, curadoria em data/manual.json) */
  const BLOCOS = (D.blocos || []).map(b => ({ ...b, set: new Set(b.membros) }));
  const blocoById = new Map(BLOCOS.map(b => [b.id, b]));
  const blocosDe = p => BLOCOS.filter(b => b.set.has(p.a2));

  // Celular (até 900 px). Declarado aqui, antes do estado, porque o padrão dos marcadores depende da largura.
  const mobile = matchMedia('(max-width: 900px)');
  // Padrão dos marcadores quando o link não diz quais mostrar: no celular só as zonas de conflito (o globo é pequeno), no computador todos.
  const marcadoresPadrao = () => Object.fromEntries(OVERLAYS.map(o => [o.id, !mobile.matches || o.id === 'conf']));

  const state = {
    bloco: null,        // id do bloco em destaque (os não membros ficam esmaecidos)
    layer: 'gdp',
    sel: null,          // { feat, p, nome }
    conflito: null,     // zona de conflito aberta no painel (zonaId); nunca junto com sel (link: conflito=)
    rota: null,         // rota de comércio aberta no painel: { de, para, setas }; nunca junto com sel nem conflito (link: rota=, setas=)
    hover: null,
    tab: 'perfil',
    cmp: null,          // a2 do país B
    show: marcadoresPadrao(),   // o applyHash da carga troca pelo do link (ou por nenhum, na visita sem estado)
    spin: false,                // o globo não começa girando (A-52): o botão Girar liga, ou a visão inicial guardada (A-58), sem pedido de menos movimento
    confLista: false,   // lista "Conflitos" aberta no painel das camadas (não entra no link)
    confCheio: null,    // celular: id do conflito com o cartão aberto por inteiro (link: detalhe=1)
    rkTodos: false,     // ranking expandido (não entra no link)
    rk: null,           // indicador escolhido no próprio ranking; null = o ranking segue a camada do globo (link: ranking=)
  };
  const L = () => layerById[state.layer];
  // Religião e regime (categorias) não têm ranking: só distribuição.
  const rankeavel = lay => lay.tipo !== 'cat';
  // Camada do ranking: a escolhida nele ou, sem escolha, a do globo.
  const RK = () => layerById[state.rk] || L();

  /* ------------------------------------------- favoritos e preferências (A-58)
     Só no aparelho, na chave atlas.prefs: { v: 1, paises: ["BR"], camadas: ["infl"], inicio: { camada, giro, marcadores } | null }.
     Nada disso vai para o link, para a rede ou para outro lugar. O tema continua sozinho em atlas.aparencia (não é migrado).
     Leitura e gravação passam pela mesma validação: só códigos de país do Atlas, ids de camada que existem (todas podem ser
     escolhidas no painel, minerais pela etapa), marcadores conhecidos, sem repetição e com limite de tamanho. Id que deixou
     de existir sai em silêncio (a lista limpa é regravada na próxima gravação). Tipo errado, JSON quebrado ou versão
     desconhecida: tudo é ignorado e aparece um aviso, mas a chave só é trocada quando a pessoa gravar algo ou apagar.
     Armazenamento negado ou cheio: tudo continua valendo na memória até o fim da visita, com aviso. */
  const CHAVE_PREFS = 'atlas.prefs', PREFS_V = 1, MAX_PAISES = 50, MAX_CAMADAS = 30;
  const prefs = { paises: [], camadas: [], inicio: null };
  let prefsAviso = null;   // null | 'invalidos' | 'bloqueado'
  const AVISO_PREFS = {
    invalidos: 'Dados guardados inválidos foram ignorados.',
    bloqueado: 'Este navegador não deixou guardar: favoritos e preferências valem só nesta visita.',
  };
  // Lista de ids: null se não for lista de textos (tipo errado); senão, só os válidos, sem repetição, até o limite.
  function idsValidos(v, valido, max) {
    if (v == null) return [];
    if (!Array.isArray(v) || v.some(x => typeof x !== 'string')) return null;
    const out = [];
    for (const x of v) if (valido(x) && !out.includes(x) && out.length < max) out.push(x);
    return out;
  }
  const paisValido = a2 => byA2.has(a2);
  const camadaValida = id => Object.hasOwn(layerById, id);
  const marcadorValido = id => OVERLAYS.some(o => o.id === id);
  // Devolve { paises, camadas, inicio } limpo, ou null quando o formato não serve.
  function validarPrefs(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o) || o.v !== PREFS_V) return null;
    const paises = idsValidos(o.paises, paisValido, MAX_PAISES), camadas = idsValidos(o.camadas, camadaValida, MAX_CAMADAS);
    if (!paises || !camadas) return null;
    let inicio = null;
    if (o.inicio != null) {
      const i = o.inicio;
      if (typeof i !== 'object' || Array.isArray(i) || typeof i.camada !== 'string' || typeof i.giro !== 'boolean') return null;
      const marcadores = idsValidos(i.marcadores, marcadorValido, OVERLAYS.length);
      if (!marcadores) return null;
      // camada extinta: a visão inicial guardada não tem mais como abrir, então sai inteira (em silêncio)
      if (camadaValida(i.camada)) inicio = { camada: i.camada, giro: i.giro, marcadores: OVERLAYS.filter(x => marcadores.includes(x.id)).map(x => x.id) };
    }
    return { paises, camadas, inicio };
  }
  function lerPrefs() {
    let txt;
    try { txt = localStorage.getItem(CHAVE_PREFS); } catch { prefsAviso = 'bloqueado'; return; }
    if (txt == null) return;
    let obj = null;
    try { obj = JSON.parse(txt); } catch { /* JSON quebrado: tratado como inválido abaixo */ }
    const ok = validarPrefs(obj);
    if (!ok) { prefsAviso = 'invalidos'; return; }
    Object.assign(prefs, ok);
  }
  lerPrefs();
  // Grava o estado da memória. Se o navegador negar (ou a cota estourar), o que está na memória continua valendo.
  function gravarPrefs() {
    Object.assign(prefs, validarPrefs({ v: PREFS_V, ...prefs }));
    try {
      localStorage.setItem(CHAVE_PREFS, JSON.stringify({ v: PREFS_V, paises: prefs.paises, camadas: prefs.camadas, inicio: prefs.inicio }));
      prefsAviso = null;   // gravou: os dados inválidos de antes foram substituídos
      return true;
    } catch { prefsAviso = 'bloqueado'; return false; }
  }

  const colorOfPais = p => corNaCamada(L(), p);
  function corNaCamada(lay, p) {
    if (!p) return corSemDado();
    const v = lay.get(p);
    if (v == null || Number.isNaN(v)) return lay.lista ? foraLista() : corSemDado();   // camada de lista: o país está no Atlas, só fora da lista
    if (lay.tipo === 'seq') return lay.ramp(lay.t(v));
    if (lay.tipo === 'div') return div(clamp(lay.t(v), -1, 1));
    return (lay.cores && lay.cores[v]) || corSemDado();
  }
  const fmtLayer = p => {
    const lay = L(), v = lay.get(p);
    return v == null ? (lay.lista ? foraTexto(lay) : 'sem dado') : lay.fmt(v, p);
  };
  const REGIAO = { 'South America': 'América do Sul', 'North America': 'América do Norte', 'Central America': 'América Central', 'Caribbean': 'Caribe',
    'Western Europe': 'Europa Ocidental', 'Northern Europe': 'Europa do Norte', 'Southern Europe': 'Europa do Sul', 'Eastern Europe': 'Europa Oriental',
    'Southeast Europe': 'Sudeste da Europa', 'Central Europe': 'Europa Central', 'Western Asia': 'Oriente Médio', 'Central Asia': 'Ásia Central',
    'Southern Asia': 'Sul da Ásia', 'South-Eastern Asia': 'Sudeste Asiático', 'Eastern Asia': 'Leste Asiático', 'Northern Africa': 'Norte da África',
    'Western Africa': 'África Ocidental', 'Middle Africa': 'África Central', 'Eastern Africa': 'África Oriental', 'Southern Africa': 'África Austral',
    'Australia and New Zealand': 'Oceania', 'Melanesia': 'Oceania', 'Polynesia': 'Oceania', 'Micronesia': 'Oceania' };
  const yr = (p, k) => p.ano[k] ? `<span class="yr">${p.ano[k]}</span>` : '';
  // botão "?" que abre a explicação do indicador (só existe para os que têm texto em D.conceitos)
  const CONCEITOS = D.conceitos || {};
  // camada da legenda -> explicação, quando o id da camada não é a chave.
  // As camadas de produção de petróleo e de gás ficam sem "?": o texto que existe ("fosseis") descreve as barras do perfil, não a camada.
  const CONCEITO_CAMADA = { saldo: 'comercio', limpa: 'elec', milpib: 'mil' };
  /* Ajudas sobre o desenho do próprio Atlas, no mesmo diálogo do "?" (não são indicador de fonte, então não ficam em
     data/conceitos.json): como ler as setas das rotas de comércio. Os números (60 rotas, 6 parceiros) saem do código e
     dos dados. */
  const AJUDA = {
    rotas: {
      titulo: 'Como ler as setas das rotas de comércio',
      corpo: () => {
        const f = fonteDe('Rotas de comércio, parceiros e setores exportados');
        return `<h3>A seta</h3>
          <p>Cada seta é o comércio de bens de um país para outro, num ano. A cor muda ao longo dela: sai na cor de quem exporta
            <i class="rota-sw out" aria-hidden="true"></i> e chega na cor de quem importa <i class="rota-sw in" aria-hidden="true"></i>.
            A espessura é proporcional ao valor, comparada só com as outras setas que estão no globo naquele momento.</p>
          <h3>Quais setas aparecem</h3>
          <p>Sem país selecionado, só as ${ROTAS_MUNDO} maiores rotas do mundo. Com um país selecionado, os ${PARC_MAX} maiores destinos
            das exportações dele e as ${PARC_MAX} maiores origens das importações.</p>
          <h3>Seta ausente</h3>
          <p>A falta de seta não quer dizer que um país não exporta para o outro. Quer dizer que o fluxo ficou abaixo do corte ou não foi
            declarado. Territórios que não são países do Atlas também ficam de fora.</p>
          <h3>Ao clicar ou tocar numa seta</h3>
          <p>Abre a rota: origem e destino, valor, ano, quem declarou, a parte da rota nas exportações da origem e o que passa nela
            (os maiores grupos de produtos, na mesma declaração e no mesmo ano do valor). Quando um país não declara seu comércio,
            vale o que o parceiro declara, com a marca "Espelho". No perfil do país, o valor de cada parceiro abre a mesma rota. A seta liga o centro aproximado de cada país: não é o trajeto de navio ou avião.</p>
          <p class="c-fonte">Fonte: ${f ? fonteLink(f) : 'UN Comtrade, via WITS (Banco Mundial)'} · só bens</p>`;
      },
    },
  };
  AJUDA.conflitos = {
    titulo: 'Como ler os conflitos no globo',
    corpo: () => {
      const f = fonteDe('Conflitos: mortes e mortes de civis em 12 meses, manchas e ano corrente'), a = fonteDe('Conflitos: refugiados e deslocados internos por país');
      const lista = D.conflitos.filter(c => c.id), outras = D.conflitos.length - lista.length;
      return `<h3>A lista</h3>
        <p>São ${lista.length} conflitos escolhidos pela curadoria do Atlas: ${lista.filter(c => c.m12).length} com os números da UCDP (Universidade de Uppsala)
          e ${lista.filter(c => !c.m12).length} tensões sem combate aberto, só com o texto da curadoria. Um conflito pode cobrir vários países, e um
          país pode estar em mais de um.</p>
        <h3>O marcador e as manchas</h3>
        <p>O disco maior fica onde houve mais mortes com lugar conhecido; nas guerras (1.000 mortes ou mais em 12 meses) sai dele um anel lento. As manchas
          pequenas mostram onde se lutou: cada uma é um quadrado de 1 grau do mapa com 10 mortes ou mais em 12 meses, maior e mais
          forte quanto mais mortes. Aparecem no máximo 40 por conflito. Só entram mortes com lugar conhecido até a província: as que a UCDP
          situa só no país ou numa região maior (como as estimativas do país inteiro na Ucrânia) contam no total, mas não viram mancha.
          ${mobile.matches ? 'Tocar' : 'Clicar'} no disco ou numa mancha abre o conflito.</p>
        <h3>Os números</h3>
        <p>Mortes e mortes de civis somam os últimos 12 meses${DET.ate ? ` (${periodoDet()})` : ''}, pela melhor estimativa da UCDP; a faixa mostra a
          estimativa baixa e a alta. A série por ano vem da base anual revista; o ano corrente é preliminar e pode mudar.
          Refugiados e deslocados são totais de cada país no ACNUR e podem incluir outras causas.</p>
        <h3>Outras zonas de violência</h3>
        <p>${outras} países com 100 mortes ou mais em 12 meses, em que a maior parte das mortes não vem de um conflito da lista. Aparecem como
          um ponto pequeno, com um painel simples, e o número inclui toda a violência no país. Um país pode estar aqui e também fazer parte
          de um conflito da lista.</p>
        <p class="c-fonte">Fontes: ${f ? fonteLink(f) : 'UCDP'}${a ? ` · ${fonteLink(a)}` : ''}</p>`;
    },
  };
  const q = k => {
    const c = CONCEITOS[k] || AJUDA[k];
    return c ? `<button type="button" class="q" data-q="${k}" aria-haspopup="dialog" aria-label="${AJUDA[k] && !CONCEITOS[k] ? '' : 'O que é: '}${esc(c.titulo)}">?</button>` : '';
  };

  /* ------------------------------------------------------------------ globo */
  let globe, features = [], featById = new Map(), arcMax = 1;
  const HOME = { lat: 12, lng: -35, altitude: 2.3 };
  // Tela em pé (celular): o campo de visão horizontal é estreito, então a câmera fica mais longe para o globo caber.
  const alt = (normal, celular) => mobile.matches ? celular : normal;
  const home = () => ({ ...HOME, altitude: alt(HOME.altitude, 3.9) });

  /* Bloco em destaque: o país de fora mantém um resto da cor da camada (28%), misturada com uma cor-base.
     No Escuro a base é o oceano. No Verde é um quase preto neutro (#18171e): misturar com o oceano faria o país de fora
     parecer mar, e misturar com o cinza de "sem dado" o faria parecer sem dado. Validado como as escalas (ΔE 2000, pior
     caso entre normal, deuteranopia e protanopia), com todas as cores das escalas e categorias do Verde esmaecidas:
     contra "sem dado" 41,1 (era 3,4), contra o oceano 11,3, e o mesmo país dentro e fora do bloco 11,1 (era 8,2).
     No Escuro, para comparar: 3,3, 3,6 e 10,9. */
  const esmaecer = (c, base) => {
    const rgb = c[0] === '#' ? hex2rgb(c) : c.match(/\d+/g).map(Number);
    return `rgb(${rgb.map((v, k) => Math.round(v * 0.28 + base[k] * 0.72)).join(',')})`;
  };
  const capColor = f => {
    if (manchaDe(f)) return capMancha(manchaDe(f));
    if (zonaDe(f)) return capZona(zonaDe(f));
    const p = byId.get(f.id), b = state.bloco && blocoById.get(state.bloco);
    // no Mapa, o território que não é país do Atlas (Kosovo, Somalilândia) também é terra
    const c = L().mapa ? aparencia.terra : colorOfPais(p);
    if (!(b && !(p && b.set.has(p.a2)))) return c;
    // na camada sem indicador a terra já é a cor de base: o país de fora do bloco escurece para o oceano, senão o bloco some
    return esmaecer(c, hex2rgb(!L().mapa && aparencia.esmaecerPara || aparencia.oceano));
  };
  // disco de zona de conflito: sem parede, só o tampo translúcido e o contorno da zona; o país segue a aparência
  // a mancha não tem parede nem contorno: só o tampo
  const sideColor = f => zonaDe(f) || manchaDe(f) ? null : aparencia.lado;
  const strokeColor = f => manchaDe(f) ? null : zonaDe(f) ? contornoZona(zonaDe(f)) : aparencia.contorno;
  const altitude = f => manchaDe(f) ? altMancha(manchaDe(f)) : zonaDe(f) ? altZona(f) : state.sel && state.sel.feat === f ? 0.035 : state.hover === f ? 0.018 : 0.006;

  /* Sem país selecionado: os maiores fluxos do mundo. Com país: os parceiros dele.
     Com uma rota aberta, as setas continuam as do país de onde ela foi aberta (state.rota.setas), e a própria rota
     sempre aparece, mesmo com as rotas desligadas nos marcadores. */
  const ROTAS_MUNDO = 60;   // setas da visão geral
  const PARC_MAX = Math.max(1, ...D.paises.map(p => Math.max((p.parcExp || []).length, (p.parcImp || []).length)));   // parceiros por sentido
  function paisDasSetas() {
    const p = state.sel ? state.sel.p : state.rota && state.rota.setas ? byA2.get(state.rota.setas) : null;
    return p && (p.parcExp || p.parcImp) ? p : null;
  }
  function arcsNow() {
    const r = rotaAberta();
    let arcs = [];
    if (state.show.flux) {
      const p = paisDasSetas(), ok = x => byA2.has(x.a2);
      arcs = p ? [
        ...(p.parcExp || []).filter(ok).map(x => ({ de: p.a2, para: x.a2, v: x.v, ano: x.ano, espelho: x.espelho })),
        ...(p.parcImp || []).filter(ok).map(x => ({ de: x.a2, para: p.a2, v: x.v, ano: x.ano, espelho: x.espelho })),
      ] : D.fluxos.filter(f => byA2.has(f.de) && byA2.has(f.para)).slice(0, ROTAS_MUNDO);
    }
    if (r && !arcs.some(a => mesmoArco(a, r))) arcs.push({ de: r.de, para: r.para, v: r.v, ano: r.ano, espelho: r.espelho });
    return arcs;
  }
  const mesmoArco = (a, b) => !!a && !!b && a.de === b.de && a.para === b.para;
  // ida e volta não se sobrepõem: a altura do arco muda com o sentido
  const escalaArco = f => f.de < f.para ? 0.3 : 0.18;

  /* Rota de comércio (A-38). state.rota = { de, para, setas }: setas é o país cujas setas estavam no globo quando a rota
     foi aberta (o valor da seta é o da lista dele); null na visão geral. Cada valor guarda o ano de quem declarou e,
     quando é a declaração do exportador, a parte da rota nas exportações dele (pct). Valor do importador traz em x a
     declaração do exportador para o mesmo par, quando ela existe: a parte sai sempre da declaração do exportador. */
  function rotaDados(de, para, setas = null) {
    const o = byA2.get(de), d = byA2.get(para);
    if (!o || !d || de === para) return null;
    const naExp = (o.parcExp || []).find(x => x.a2 === para);   // nas exportações da origem (espelho: valor do destino)
    const naImp = (d.parcImp || []).find(x => x.a2 === de);     // nas importações do destino (espelho: valor da origem)
    const iMundo = D.fluxos.findIndex(f => f.de === de && f.para === para);
    const noMundo = iMundo >= 0 ? D.fluxos[iMundo] : null;
    const dec = (r, doExportador) => r && { v: r.v, ano: r.ano, pct: r.pct, espelho: !!r.espelho, doExportador };
    const listas = { exp: dec(naExp, naExp && !naExp.espelho), imp: dec(naImp, naImp && !!naImp.espelho), mundo: dec(noMundo, noMundo && !noMundo.espelho) };
    const ordem = setas === de ? ['exp', 'imp', 'mundo'] : setas === para ? ['imp', 'exp', 'mundo'] : ['mundo', 'exp', 'imp'];
    const seta = ordem.map(k => listas[k]).find(Boolean);
    if (!seta) return null;
    // a declaração de cada lado: a da seta, quando é desse lado; senão a de outra lista (ou x, a do exportador guardada
    // junto da declaração do importador)
    const todas = [seta, ...Object.values(listas)].filter(Boolean);
    const doExp = todas.find(c => c.doExportador)
      || (naImp && naImp.x ? { v: naImp.x.v, ano: naImp.x.ano, pct: naImp.x.pct, espelho: false, doExportador: true } : null);
    const doImp = todas.find(c => !c.doExportador) || null;
    // posição entre as setas da visão geral (as que têm os dois países no Atlas)
    const desenhados = D.fluxos.filter(f => byA2.has(f.de) && byA2.has(f.para)).slice(0, ROTAS_MUNDO);
    const posMundo = desenhados.indexOf(noMundo) + 1;
    return { de, para, o, d, setas: setas === de || setas === para ? setas : null, seta, doExp, doImp,
      v: seta.v, ano: seta.ano, espelho: seta.espelho, naExp: !!naExp, naImp: !!naImp, posMundo };
  }
  const rotaAberta = () => state.rota ? rotaDados(state.rota.de, state.rota.para, state.rota.setas) : null;
  const idRota = r => r ? `${r.de}-${r.para}${r.setas ? '.' + r.setas : ''}` : null;

  /* Seta sob o ponto (x, y da tela, a partir do canto do globo), ou null. A curva é a mesma que o globe.gl desenha
     (three-globe): uma cúbica de Bézier entre as duas pontas, no chão, com os pontos de controle a 25% e 75% do arco de
     círculo máximo, na altura 1,5 × (distância ÷ 2 × escala). As pontas ficam de fora (até 12% de cada lado): ali a seta
     está sobre o país de origem ou de destino, e o clique continua sendo do país. O que está atrás do globo não conta. */
  const PONTA_ARCO = 0.12, AMOSTRAS_ARCO = 32;
  const vetorGeo = (lat, lng) => { const r = Math.PI / 180; return [Math.cos(lat * r) * Math.cos(lng * r), Math.cos(lat * r) * Math.sin(lng * r), Math.sin(lat * r)]; };
  function interpGeo(a, b, t) {
    const va = vetorGeo(a.lat, a.lng), vb = vetorGeo(b.lat, b.lng);
    const w = Math.acos(clamp(va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2], -1, 1));
    if (w < 1e-9) return { lat: a.lat, lng: a.lng };
    const s1 = Math.sin((1 - t) * w) / Math.sin(w), s2 = Math.sin(t * w) / Math.sin(w), v = va.map((x, i) => x * s1 + vb[i] * s2);
    return { lat: Math.asin(clamp(v[2], -1, 1)) * 180 / Math.PI, lng: Math.atan2(v[1], v[0]) * 180 / Math.PI };
  }
  function pontosDoArco(f) {
    const o = byA2.get(f.de), d = byA2.get(f.para);
    const h = grausEntre(o.lat, o.lng, d.lat, d.lng) * Math.PI / 180 / 2 * escalaArco(f) * 1.5;
    const ctl = [interpGeo(o, d, 0.25), interpGeo(o, d, 0.75)];
    const P = [globe.getCoords(o.lat, o.lng, 0), globe.getCoords(ctl[0].lat, ctl[0].lng, h), globe.getCoords(ctl[1].lat, ctl[1].lng, h), globe.getCoords(d.lat, d.lng, 0)];
    const cam = globe.camera().position, R = globe.getGlobeRadius();
    const pts = [];
    for (let i = 0; i <= AMOSTRAS_ARCO; i++) {
      const t = PONTA_ARCO + (1 - 2 * PONTA_ARCO) * i / AMOSTRAS_ARCO, u = 1 - t;
      const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      const B = { x: 0, y: 0, z: 0 };
      for (const c of ['x', 'y', 'z']) B[c] = k[0] * P[0][c] + k[1] * P[1][c] + k[2] * P[2][c] + k[3] * P[3][c];
      // escondido se a linha da câmera até o ponto passa por dentro da esfera antes de chegar nele
      const D3 = { x: B.x - cam.x, y: B.y - cam.y, z: B.z - cam.z };
      const dd = D3.x * D3.x + D3.y * D3.y + D3.z * D3.z, s = -(cam.x * D3.x + cam.y * D3.y + cam.z * D3.z) / dd;
      const perto = s > 0 && s < 1 && Math.hypot(cam.x + s * D3.x, cam.y + s * D3.y, cam.z + s * D3.z) < R * 0.999;
      if (perto) { pts.push(null); continue; }
      const g = globe.toGeoCoords(B);
      pts.push(globe.getScreenCoords(g.lat, g.lng, g.altitude));
    }
    return pts;
  }
  const distSegmento = (p, a, b) => {
    const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy;
    const t = l ? clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / l, 0, 1) : 0;
    return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
  };
  // Folga em px em volta do traço: o dedo precisa de mais que o mouse. O desenho da seta não muda.
  const FOLGA_ARCO = { mouse: 6, toque: 14 };
  function arcoNoPonto(x, y, toque) {
    if (!globe) return null;
    const arcs = globe.arcsData() || [], p = { x, y }, folga = toque ? FOLGA_ARCO.toque : FOLGA_ARCO.mouse;
    let melhor = null, menor = Infinity;
    for (const f of arcs) {
      const pts = pontosDoArco(f);
      for (let i = 1; i < pts.length; i++) {
        if (!pts[i - 1] || !pts[i]) continue;
        const dist = distSegmento(p, pts[i - 1], pts[i]);
        if (dist <= folga && dist < menor) { melhor = f; menor = dist; }
      }
    }
    return melhor;
  }
  // Seta em destaque: a que está sob o mouse ou, sem ela, a da rota aberta. As outras ficam mais apagadas.
  let arcoSob = null;
  const corArco = f => {
    const foco = arcoSob || state.rota, a = !foco ? 0.9 : mesmoArco(f, foco) ? 1 : 0.28;
    return [`rgba(${FLOW_OUT},${a})`, `rgba(${FLOW_IN},${a})`];
  };
  function pintarArcos() { if (globe) globe.arcColor(f => corArco(f)); }   // função nova: o globe.gl refaz as cores

  const tip = (titulo, linha, extra) =>
    `<div class="tip"><b>${esc(titulo)}</b>${linha ? `<span>${esc(linha)}</span>` : ''}${extra ? `<em>${esc(extra)}</em>` : ''}</div>`;
  const tipArco = f => tip(`${byA2.get(f.de).nome} → ${byA2.get(f.para).nome}`, `${usd(f.v)} em bens${f.ano ? ` (${f.ano})` : ''}`,
    `${f.espelho ? 'Valor de espelho, declarado pelo parceiro. ' : ''}Clique para ver a rota.`);
  const tipConf = c => c.manual && !c.m12 ? tip(c.nome, 'Tensão sem combate aberto (curadoria manual)', c.desc)
    : c.id ? tip(`${CONF[c.tipo].nome} — ${c.nome}`, `${nf(c.mortes)} mortes em 12 meses (UCDP)`, `${mobile.matches ? 'Toque' : 'Clique'} para ver o conflito.`)
    : tip(`${CONF[c.tipo].nome} — ${c.nome}`, `${nf(c.mortes)} mortes em 12 meses (UCDP)`, c.principais.map(x => nomeUCDP(x)).join(' · '));

  /* Zonas de conflito no globo (A-39 e A-41).
     - Cada conflito da lista tem um marcador (disco achatado no chão, do tamanho da intensidade, com um anel lento só nas
       guerras) na célula de mais mortes, e as manchas: um disco pequeno por célula de 1 grau com 10 mortes ou mais em
       12 meses, maior e mais forte quanto mais mortes. Só entram mortes com lugar conhecido até a província. Na visão geral as manchas são tênues; com um conflito aberto,
       as dele ficam fortes e as dos outros quase somem.
     - As outras zonas (por país) têm só um ponto pequeno, sem mancha e sem anel.
     Com "reduzir movimento", o anel não aparece. */
  // Raio do disco em graus, pela intensidade. No celular o globo é menor, então o disco cresce um pouco.
  const raioZona = c => (c.id ? 0.55 + c.int * 0.45 : 0.5) * (mobile.matches ? 1.35 : 1);
  // Raio da mancha em graus: de 0,2 (10 mortes) a 0,48 (6 mil ou mais), para caber na célula de 1 grau.
  const raioMancha = m => clamp(0.2 + 0.1 * Math.log10(m.mortes / 10), 0.2, 0.48);
  const faixaMancha = m => m.mortes >= 1000 ? 2 : m.mortes >= 100 ? 1 : 0;
  // Contorno do disco: um ponto a cada "passo" graus de direção, no sentido horário (o mesmo dos países do world-atlas).
  function circuloGeo(lat, lng, raio, passo = 10) {
    const r = Math.PI / 180, f1 = lat * r, l1 = lng * r, d = raio * r, anel = [];
    for (let b = 0; b <= 360; b += passo) {
      const t = b * r, f2 = Math.asin(Math.sin(f1) * Math.cos(d) + Math.cos(f1) * Math.sin(d) * Math.cos(t));
      const l2 = l1 + Math.atan2(Math.sin(t) * Math.sin(d) * Math.cos(f1), Math.cos(d) - Math.sin(f1) * Math.sin(f2));
      anel.push([l2 / r, f2 / r]);
    }
    return anel;
  }
  // Os discos e as manchas entram na camada de países (são polígonos achatados, sem parede); refeitos só quando a largura muda.
  let discos = null, discosCelular = null;
  function discosZonas() {
    if (!discos || discosCelular !== mobile.matches) {
      discosCelular = mobile.matches;
      // as manchas de um conflito viram até 3 desenhos (um por faixa de mortes), não um por mancha: o globo desenha
      // dezenas de polígonos no lugar de centenas. O clique continua por mancha (conflitoNoPonto).
      const grupos = new Map();
      for (const m of MANCHAS) {
        const faixa = faixaMancha(m), k = zonaId(m.c) + ':' + faixa;
        if (!grupos.has(k)) grupos.set(k, { type: 'Feature', id: 'mancha:' + k, properties: { mancha: { c: m.c, ordem: m.ordem, faixa } }, geometry: { type: 'MultiPolygon', coordinates: [] } });
        grupos.get(k).geometry.coordinates.push([circuloGeo(m.lat, m.lng, raioMancha(m), 30)]);
      }
      discos = [...grupos.values()]
        .concat(D.conflitos.map((c, i) => ({ type: 'Feature', id: 'zona:' + zonaId(c), properties: { zona: c, ordem: i },
          geometry: { type: 'Polygon', coordinates: [circuloGeo(c.lat, c.lng, raioZona(c))] } })));
    }
    return discos;
  }
  const zonaDe = f => f && f.properties && f.properties.zona;
  const manchaDe = f => f && f.properties && f.properties.mancha;
  const zonaAberta = () => zonaDoId(state.conflito);
  const ehZonaAberta = c => !!state.conflito && state.conflito === zonaId(c);
  const corZona = (c, a) => `rgba(${hex2rgb(CONF[c.tipo].cor)},${a})`;
  // Disco translúcido: o país embaixo continua legível. A zona aberta no painel fica mais forte e com contorno claro.
  // As outras zonas (por país) são mais discretas.
  const capZona = c => corZona(c, (c.tipo === 'tensao' ? 0.3 : c.id ? 0.55 : 0.4) + (ehZonaAberta(c) ? 0.25 : 0));
  const contornoZona = c => ehZonaAberta(c) ? '#f0efec' : CONF[c.tipo].cor;
  // Mancha: a opacidade cresce com as mortes da célula, em três faixas (de 10 a 99, de 100 a 999, 1.000 ou mais).
  const capMancha = m => {
    const f = [0.15, 0.5, 0.85][m.faixa];
    return corZona(m.c, ehZonaAberta(m.c) ? 0.6 + 0.3 * f : state.conflito ? 0.1 + 0.08 * f : 0.24 + 0.2 * f);
  };
  // Alturas: as manchas logo acima do país sob o mouse (0,018), cada conflito numa altura um pouco diferente, para as de
  // dois conflitos na mesma célula não piscarem; os marcadores acima delas e abaixo do anel (0,032).
  // No país selecionado (0,035), o marcador e as manchas dos conflitos dele sobem junto.
  const altZona = f => {
    const c = zonaDe(f), p = state.sel && state.sel.p;
    return p && zonaTemPais(c, p.a2) ? 0.04 : 0.025 + (f.properties.ordem % 8) * 0.0007;
  };
  const altMancha = m => {
    const p = state.sel && state.sel.p;
    return p && zonaTemPais(m.c, p.a2) ? 0.0375 : 0.019 + (m.ordem % 20) * 0.0002;
  };
  // amostra do marcador (legenda e painel da zona)
  const swZona = tipo => `<i class="zona-sw" style="--rgb:${hex2rgb(CONF[tipo].cor).join(',')}" aria-hidden="true"></i>`;

  async function initGlobe() {
    if (typeof Globe === 'undefined' || typeof topojson === 'undefined') throw new Error('Os arquivos do mapa em vendor/ não carregaram.');
    const world = await fetch('vendor/countries-110m.json').then(r => {
      if (!r.ok) throw new Error('Não consegui baixar o contorno dos países.');
      return r.json();
    });
    features = topojson.feature(world, world.objects.countries).features.filter(f => f.id !== '010');   // sem Antártida
    features.forEach(f => { if (f.id != null) featById.set(f.id, f); });

    globe = new Globe($('#globe'))
      .backgroundColor(aparencia.fundo)
      .backgroundImageUrl(aparencia.ceu)
      .showAtmosphere(true).atmosphereColor(aparencia.atmosfera).atmosphereAltitude(aparencia.atmosferaAltura)
      .width(innerWidth).height(innerHeight)
      // países (a cor do lado e do contorno é trocada em aparenciaNoGlobo)
      .polygonsData(features)
      .polygonCapColor(capColor)
      .polygonSideColor(sideColor)
      .polygonStrokeColor(strokeColor)
      .polygonAltitude(altitude)
      .polygonsTransitionDuration(220)
      .polygonLabel(f => {
        const p = byId.get(f.id);
        return p ? tip(p.nome, `${L().nome}: ${fmtLayer(p)}`) : tip(f.properties.name, null, 'sem dados');
      })
      .onPolygonHover(f => {
        // No celular não há ponteiro: realçar o país sob o dedo recalcularia a altura de todos os países a cada toque.
        if (mobile.matches) { if (state.hover) { state.hover = null; globe.polygonAltitude(altitude); } return; }
        state.hover = f;
        globe.polygonAltitude(altitude);
        document.body.style.cursor = f ? 'pointer' : '';
      })
      // O clique em país é tratado em ouvirToqueNoGlobo(): o do globe.gl usa o último país do "mouse por cima".
      // rotas de comércio. O clique, a dica e o destaque da seta sob o mouse saem do Atlas (arcoNoPonto), com folga em
      // volta do traço: a seta fica fora do "mouse por cima" do globe.gl (pointerEventsFilter, abaixo).
      .arcStartLat(f => byA2.get(f.de).lat).arcStartLng(f => byA2.get(f.de).lng)
      .arcEndLat(f => byA2.get(f.para).lat).arcEndLng(f => byA2.get(f.para).lng)
      .arcColor(corArco)
      .arcStroke(f => 0.16 + Math.sqrt(f.v / arcMax) * 0.75)
      .arcAltitudeAutoScale(escalaArco)
      .arcDashLength(0.55).arcDashGap(0.18)
      .arcDashAnimateTime(tempoDasRotas())
      .arcsTransitionDuration(0)
      // zonas de conflito. O clique nelas é tratado em ouvirToqueNoGlobo().
      // O anel das guerras sai do disco, abre em ~3,5 s e some; o próximo só vem uns 6 s depois.
      .ringLat('lat').ringLng('lng')
      .ringAltitude(0.032)
      // o anel é uma linha de 1 px, na cor de anel da aparência (escalas().anel); o globe.gl lê a cor a cada anel novo
      .ringColor(() => { const rgb = hex2rgb(escalas().anel); return t => `rgba(${rgb},${(1 - t * t) * 0.95})`; })   // some só no fim, já longe do disco
      .ringMaxRadius(c => raioZona(c) * 3.2)
      .ringPropagationSpeed(c => raioZona(c) * 3.2 / 3.5)
      .ringRepeatPeriod(c => 6000 + (D.conflitos.indexOf(c) % 5) * 350)   // períodos um pouco diferentes: os anéis não saem juntos
      // gargalos marítimos
      .labelLat('lat').labelLng('lng').labelText('nome')
      .labelSize(0.72).labelDotRadius(0.3).labelAltitude(0.045).labelResolution(2)
      .labelColor(() => 'rgba(240,239,236,0.9)')
      .labelLabel(g => tip('Gargalo marítimo', g.desc));

    materialDoOceano();
    const mat = globe.globeMaterial();
    if ('shininess' in mat) mat.shininess = 6;

    const ctl = globe.controls();
    ctl.autoRotate = state.spin; ctl.autoRotateSpeed = 0.35;
    ctl.minDistance = 130; ctl.maxDistance = alt(520, 700);
    ctl.addEventListener('start', stopSpin);

    globe.pointOfView(home(), 0);
    // A dica e a mãozinha das zonas e das setas saem de ouvirDicaZona(), com a mesma regra do clique; o disco e a seta
    // ficam fora do "mouse por cima" do globe.gl, que assim continua vendo o país que está embaixo deles.
    globe.pointerEventsFilter((obj, d) => !zonaDe(d) && !manchaDe(d) && obj.__globeObjType !== 'arc');
    ouvirDicaZona();
    ouvirToqueNoGlobo();
    addEventListener('resize', () => { globe.width(innerWidth).height(innerHeight); layoutGlobe(); });
    layoutGlobe();
    updateOverlays();
    $('#loading').remove();
  }

  /* ------------------------------------------------ toque e clique no globo
     O globe.gl entrega o clique com o último objeto do "mouse por cima", que só se atualiza a cada quadro:
     tocar direto num país pequeno abria outro país, ou nenhum. Aqui o Atlas acha o país pela posição do toque. */
  const TOLERANCIA_TOQUE = 10;   // px que o dedo pode tremer sem virar arrasto

  // Anéis com a longitude "desenrolada" (sem o salto de 360° na linha de 180°) e a caixa de cada polígono, calculados uma vez.
  const aneisDe = new WeakMap();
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
  // Teste do raio: quantas vezes uma linha horizontal saindo do ponto cruza o anel.
  function dentroDoAnel(x, y, anel) {
    let dentro = false;
    for (let i = 0, j = anel.length - 1; i < anel.length; j = i++) {
      const [xi, yi] = anel[i], [xj, yj] = anel[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) dentro = !dentro;
    }
    return dentro;
  }
  // País (feature do contorno) que contém a coordenada, ou null. Buracos (lagos, enclaves) ficam de fora.
  function paisEm(lat, lng) {
    for (const f of features) {
      for (const { rings, w, e, s, n } of aneis(f)) {
        if (lat < s || lat > n) continue;
        for (const x of [lng, lng + 360, lng - 360]) {
          if (x < w || x > e) continue;
          if (dentroDoAnel(x, lat, rings[0]) && !rings.slice(1).some(b => dentroDoAnel(x, lat, b))) return f;
        }
      }
    }
    return null;
  }
  // País sob o ponto (x, y) da tela, em px a partir do canto do globo; null fora do globo ou no mar.
  function paisNoPonto(x, y) {
    const c = globe && globe.toGlobeCoords(x, y);
    return c ? paisEm(c.lat, c.lng) : null;
  }
  // Distância em graus de arco entre duas coordenadas.
  function grausEntre(lat1, lng1, lat2, lng2) {
    const r = Math.PI / 180, a = Math.sin((lat2 - lat1) * r / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin((lng2 - lng1) * r / 2) ** 2;
    return 2 * Math.asin(Math.min(1, Math.sqrt(a))) / r;
  }
  /* Zona de conflito sob o ponto. pais: o país (contorno) sob o mesmo ponto, ou null no mar.
     No mar ou no próprio país da zona, vale o marcador inteiro, mais a folga do dedo. Dentro de outro país, o país vence:
     a zona só pega o miolo (o raio dos marcadores antigos), para o disco grande não roubar o clique nem a dica de um
     vizinho pequeno (Palestina, Ruanda, Coreia do Sul) nem de Taiwan sob o Estreito de Taiwan.
     O disco tem raio em graus. */
  const raioMiolo = c => c.id ? 0.36 + c.int * 0.1 : 0.3;   // o raio dos cilindros de antes, em graus
  function conflitoNoPonto(x, y, toque, pais) {
    if (!state.show.conf || !globe) return null;
    const p = pais && byId.get(pais.id);
    const proprio = z => !pais || (p && zonaTemPais(z, p.a2));
    let melhor = null, menor = Infinity;
    const c = globe.toGlobeCoords(x, y);
    if (!c) return null;
    for (const z of D.conflitos) {
      const d = grausEntre(c.lat, c.lng, z.lat, z.lng);
      const r = proprio(z) ? raioZona(z) + (toque ? 0.6 : 0.15) : raioMiolo(z);
      if (d <= r && d < menor) { melhor = z; menor = d; }
    }
    if (melhor) return melhor;
    // Sem marcador sob o ponto, valem as manchas: a mancha inteira (mais a folga do dedo) no mar ou num país do conflito;
    // dentro de outro país, só o miolo dela.
    for (const m of MANCHAS) {
      if (Math.abs(c.lat - m.lat) > 1) continue;
      const d = grausEntre(c.lat, c.lng, m.lat, m.lng), r0 = raioMancha(m);
      if (d <= (proprio(m.c) ? r0 + (toque ? 0.3 : 0.06) : r0 * 0.5) && d < menor) { melhor = m.c; menor = d; }
    }
    return melhor;
  }

  /* Painel da zona de conflito: separado do perfil do país (no computador, no painel da direita; no celular, no cartão
     sobre o globo). Fica no link como #conflito=UA (ou o nome da tensão sem país). */
  let zonaVoada = null;   // zona para onde a câmera já foi (o link aplicado de novo não refaz o voo)
  // Para onde a câmera vai: o marcador ou, no conflito com manchas, o meio delas, mais longe quanto mais espalhadas.
  function vistaZona(c) {
    const m = c.manchas || [];
    if (m.length < 6) return { lat: c.lat, lng: c.lng, altitude: alt(1.7, 2.6) };
    let s = c.lat, n = c.lat, w = c.lng, e = c.lng;
    for (let k = 0; k + 2 < m.length; k += 3) { s = Math.min(s, m[k]); n = Math.max(n, m[k]); w = Math.min(w, m[k + 1]); e = Math.max(e, m[k + 1]); }
    const lat = (s + n) / 2, ext = Math.max(n - s, (e - w) * Math.cos(lat * Math.PI / 180));
    return { lat, lng: (w + e) / 2, altitude: alt(clamp(1.2 + ext / 40, 1.5, 3), clamp(1.9 + ext / 30, 2.4, 4.2)) };
  }
  function voarZona(c) {
    if (!globe) return;   // link aberto antes do globo carregar: o applyHash do fim da carga faz o voo
    zonaVoada = zonaId(c);
    stopSpin();
    globe.pointOfView(vistaZona(c), 900);
  }
  // opts.substituir: troca a entrada do histórico (toque numa zona com o cartão já aberto)
  function abrirConflito(c, opts = {}) {
    cmpEscolhendo = null;
    state.sel = null;
    state.rota = null; rotaVoada = null;
    state.conflito = zonaId(c);
    if (state.confCheio !== state.conflito) state.confCheio = null;   // outro conflito abre no cartão curto
    if (mobile.matches && !ap && tela !== 'globo') mostrarTela('globo');
    voarZona(c);
    repaint(); updateArcs(); renderRight();
    syncHash(opts.substituir);
  }
  /* Painel da rota de comércio: separado do perfil do país e nunca junto com o da zona (no computador, no painel da
     direita; no celular, no cartão sobre o globo). Fica no link como #rota=BR-CN (e &setas=BR quando as setas no globo
     eram as do Brasil). opts.voar: a câmera vai até a rota (aberta pela lista do perfil ou pelo link); quem tocou na seta
     já está olhando para ela. */
  let rotaVoada = null;   // rota para onde a câmera já foi ou que foi aberta no próprio globo (o link aplicado de novo não refaz o voo)
  function voarRota(r) {
    if (!globe || !r) return;
    rotaVoada = idRota(r);
    stopSpin();
    const m = interpGeo(r.o, r.d, 0.5), dist = grausEntre(r.o.lat, r.o.lng, r.d.lat, r.d.lng);
    globe.pointOfView({ lat: m.lat, lng: m.lng, altitude: alt(clamp(1.1 + dist / 50, 1.6, 3), clamp(1.9 + dist / 40, 2.7, 4.2)) }, 900);
  }
  function abrirRota(de, para, setas, opts = {}) {
    const r = rotaDados(de, para, setas);
    if (!r) return;
    cmpEscolhendo = null;
    state.sel = null;
    state.conflito = null; state.confCheio = null; zonaVoada = null;
    state.rota = { de, para, setas: r.setas };
    rotaVoada = idRota(state.rota);
    if (mobile.matches && !ap && tela !== 'globo') mostrarTela('globo');
    if (opts.voar) voarRota(r);
    repaint(); updateArcs(); renderRight();
    syncHash(opts.substituir);
  }
  // "Ver o perfil do país": no celular abre a página do país, e o "voltar" dela devolve o cartão da zona (ou da rota).
  function abrirPaisDaZona(a2) {
    const p = byA2.get(a2);
    if (!p) return;
    select(featById.get(p.id) || { id: p.id, properties: { name: p.nome } });
  }
  // Centro da caixa do maior pedaço do polígono: para onde a câmera vai num território sem dados (que não tem lat/lng).
  function centroDe(f) {
    let maior = null, area = -1;
    for (const b of aneis(f)) { const a = (b.e - b.w) * (b.n - b.s); if (a > area) { area = a; maior = b; } }
    return maior && { lat: (maior.s + maior.n) / 2, lng: ((maior.w + maior.e) / 2 + 540) % 360 - 180 };
  }
  // Toque = pointerdown e pointerup do mesmo dedo, sem passar da tolerância e sem segundo dedo (pinça).
  function ouvirToqueNoGlobo() {
    const el = $('#globe');
    let ini = null;
    const dedos = new Set();
    el.addEventListener('pointerdown', e => {
      dedos.add(e.pointerId);
      ini = dedos.size === 1 && e.isPrimary && e.button === 0 && e.target.tagName === 'CANVAS' ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null;
    });
    const longe = e => Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > TOLERANCIA_TOQUE;
    // pointermove e pointerup vão para o documento: os controles do globo capturam o ponteiro
    document.addEventListener('pointermove', e => { if (ini && e.pointerId === ini.id && longe(e)) ini = null; });
    const soltar = e => {
      dedos.delete(e.pointerId);
      if (!ini || e.pointerId !== ini.id) return;
      const toque = !longe(e) && e.type === 'pointerup';
      ini = null;
      if (!toque || ap) return;
      const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const f = paisNoPonto(x, y);
      const conf = conflitoNoPonto(x, y, e.pointerType === 'touch', f);
      // No celular o toque abre o cartão curto. Trocar de país com o cartão aberto não cria entrada nova no
      // histórico: o "voltar" do navegador fecha o cartão em vez de passar por cada país tocado.
      const opts = { cartao: true, substituir: cartaoAberto() };
      if (conf) { abrirConflito(conf, opts); return; }
      // a seta vem depois da zona e antes do país: só conta perto do traço e longe das pontas (arcoNoPonto)
      const arco = arcoNoPonto(x, y, e.pointerType === 'touch');
      if (arco) { const p = paisDasSetas(); abrirRota(arco.de, arco.para, p && p.a2, opts); return; }
      if (f) select(f, opts);
    };
    document.addEventListener('pointerup', soltar);
    document.addEventListener('pointercancel', soltar);
  }
  // Dica e mãozinha das zonas e das setas (só com mouse): o disco e a seta não recebem o mouse, que vai ao país embaixo.
  // A regra é a do clique (zona, depois seta). Com a dica da zona ou da seta aberta, a do país some (classe sobre-zona).
  // A seta sob o mouse fica em destaque (as outras apagam um pouco).
  function ouvirDicaZona() {
    const el = $('#globe'), dica = document.createElement('div');
    dica.className = 'zona-dica'; dica.hidden = true;
    document.body.appendChild(dica);
    let quadro = 0, ultimo = null, atual = null;
    const destacar = a => { if (!mesmoArco(a, arcoSob) && (a || arcoSob)) { arcoSob = a || null; pintarArcos(); } };
    const esconder = () => { dica.hidden = true; atual = null; document.body.classList.remove('sobre-zona'); destacar(null); };
    el.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      ultimo = e;
      if (quadro) return;
      quadro = requestAnimationFrame(() => {
        quadro = 0;
        const r = el.getBoundingClientRect(), x = ultimo.clientX - r.left, y = ultimo.clientY - r.top;
        const livre = !ap && !ultimo.buttons;
        const z = livre && conflitoNoPonto(x, y, false, paisNoPonto(x, y));
        const a = livre && !z && arcoNoPonto(x, y, false);
        destacar(a);
        if (!z && !a) { esconder(); return; }
        const alvo = z || a;
        if (alvo !== atual) { dica.innerHTML = z ? tipConf(z) : tipArco(a); atual = alvo; }
        dica.hidden = false;
        document.body.classList.add('sobre-zona');
        dica.style.left = Math.min(ultimo.clientX + 14, innerWidth - dica.offsetWidth - 8) + 'px';
        dica.style.top = Math.min(ultimo.clientY + 14, innerHeight - dica.offsetHeight - 8) + 'px';
      });
    });
    el.addEventListener('pointerleave', esconder);
  }

  /* Pausa da animação das rotas (A-52): só na memória da página, fora do link e do armazenamento.
     Com o tempo 0 o globe.gl deixa de andar com os traços dos arcos que já estão no globo (não os redesenha);
     como é uma propriedade do globo, os arcos novos (outra camada, país, marcadores) também nascem parados.
     Com "reduzir movimento" as rotas já nascem paradas e o botão de pausa não aparece. */
  let rotasPausadas = false;
  const tempoDasRotas = () => reduceMotion || rotasPausadas ? 0 : 3200;
  function pausarRotas(v) {
    rotasPausadas = !!v;
    if (globe) globe.arcDashAnimateTime(tempoDasRotas());
    syncAtalhos();
  }
  // Atalhos dos marcadores (barra do topo no computador, tela Globo no celular): só o estado muda, os botões ficam
  // (o foco do teclado não se perde). O desenho é feito uma vez, no fim do arquivo.
  function syncAtalhos() {
    const box = $('#atalhos');
    if (!box) return;
    box.querySelectorAll('[data-atalho]').forEach(b => b.setAttribute('aria-pressed', String(!!state.show[b.dataset.atalho])));
    const pausa = $('#btn-rotas');
    if (pausa) {
      // só com arcos no globo (rotas ligadas ou uma rota aberta) e sem "reduzir movimento"
      const mostrar = !reduceMotion && (state.show.flux || !!state.rota);
      if (!mostrar && pausa === document.activeElement) box.querySelector('[data-atalho="flux"]')?.focus({ preventScroll: true });
      pausa.hidden = !mostrar;
      pausa.setAttribute('aria-pressed', String(rotasPausadas));
    }
  }
  function updateArcs() {
    syncAtalhos();
    if (!globe) return;
    const arcs = arcsNow();
    arcMax = Math.max(1e-9, ...arcs.map(a => a.v));
    globe.arcsData(arcs);
  }
  function updateOverlays() {
    if (!globe) return;
    const on = state.show;
    globe.polygonsData(on.conf ? features.concat(discosZonas()) : features);
    // só as guerras ganham o anel lento; com "reduzir movimento", nenhum
    globe.ringsData(on.conf && !reduceMotion ? D.conflitos.filter(c => c.tipo === 'guerra' && c.id) : []);
    globe.labelsData(on.garg ? D.gargalos : []);
    updateArcs();
  }
  function repaint() {
    if (!globe) return;
    globe.polygonCapColor(capColor).polygonAltitude(altitude).polygonStrokeColor(strokeColor);
  }

  /* ---------------------------------------------------------------- aparência */
  // Cor e brilho próprio do oceano. O brilho clareia o oceano do Escuro; no Verde o oceano fica só com a luz da cena.
  function materialDoOceano() {
    const mat = globe.globeMaterial();
    mat.color.set(aparencia.oceano);
    if (mat.emissive) { mat.emissive.set(aparencia.oceanoBrilho || '#000000'); mat.emissiveIntensity = aparencia.oceanoBrilho ? 0.55 : 1; }
  }
  // Leva a aparência ao globo já criado. Tudo aqui o globe.gl troca ao vivo; o céu e a atmosfera só são mexidos
  // quando mudam, porque trocar recarrega a imagem do céu e refaz a atmosfera.
  function aparenciaNoGlobo(antes) {
    const a = aparencia;
    if (a.fundo !== antes.fundo) globe.backgroundColor(a.fundo);
    if (a.ceu !== antes.ceu) globe.backgroundImageUrl(a.ceu);
    if (a.atmosfera !== antes.atmosfera || a.atmosferaAltura !== antes.atmosferaAltura) globe.atmosphereColor(a.atmosfera).atmosphereAltitude(a.atmosferaAltura);
    globe.polygonSideColor(f => sideColor(f)).polygonStrokeColor(f => strokeColor(f));   // função nova: o globe.gl repinta os polígonos
    materialDoOceano();
  }
  // Botões da seção Aparência: só o aria-pressed muda, para o foco ficar no botão
  function renderAparencia() {
    // dois grupos iguais: o do menu (tela Mais no celular) e o do topo de Camadas (só no celular)
    document.querySelectorAll('#aparencia, #aparencia-camadas').forEach(box => {
      if (!box.children.length) box.innerHTML = Object.entries(APARENCIAS).map(([id, a]) =>
        `<button type="button" data-aparencia="${id}" aria-pressed="false">${esc(a.nome)}</button>`).join('');
      box.querySelectorAll('[data-aparencia]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.aparencia === aparenciaId)));
    });
    // atalho no cabeçalho de Configurações: diz o tema atual e troca para o próximo sem abrir o grupo
    const atalho = $('#tema-atalho');
    if (atalho) {
      atalho.textContent = `Tema: ${aparencia.nome}`;
      const prox = APARENCIAS[proximaAparencia()];
      atalho.setAttribute('aria-label', `Tema: ${aparencia.nome}. Trocar para ${prox.nome}`);
      atalho.title = `Trocar para ${prox.nome}`;
    }
  }
  const proximaAparencia = () => { const ids = Object.keys(APARENCIAS); return ids[(ids.indexOf(aparenciaId) + 1) % ids.length]; };
  // Troca na hora e guarda no aparelho. Não entra no link (é preferência do aparelho, como antes).
  // Repinta tudo que usa as cores das camadas: globo, menu (faixas do celular), legenda, painel da direita (ranking,
  // perfil, comparador) e a faixa da história aberta.
  // guardar=false: só troca na tela (o "Apagar dados do Atlas" volta ao padrão sem gravar a chave de novo)
  function setAparencia(id, guardar = true) {
    if (!Object.hasOwn(APARENCIAS, id) || id === aparenciaId) return;
    const antes = aparencia;
    aparenciaId = id; aparencia = APARENCIAS[id];
    if (guardar) try { localStorage.setItem(CHAVE_APARENCIA, id); } catch { /* armazenamento bloqueado: vale só nesta visita */ }
    aparenciaNaPagina();
    if (globe) aparenciaNoGlobo(antes);
    renderAparencia(); renderLeft(); renderLegend(); repaint();
    // o painel é redesenhado no mesmo lugar: quem estava lendo o perfil não volta ao topo
    const box = $('#right'), y = box.scrollTop;
    renderRight();
    box.scrollTop = y;
    if (ap) apRender();
  }
  function stopSpin() { if (state.spin) setSpin(false); }
  function setSpin(v) {
    state.spin = v;
    if (globe) globe.controls().autoRotate = v;
    $('#btn-spin').setAttribute('aria-pressed', String(v));
  }

  /* ---------------------------------------------------------------- seleção */
  // opts.cartao: veio de um toque no globo. No celular abre o cartão curto na tela Globo em vez da página do país.
  function select(feat, opts = {}) {
    const cartao = mobile.matches && !!opts.cartao;
    cmpEscolhendo = null;
    state.conflito = null; state.confCheio = null; zonaVoada = null;   // país novo (ou nenhum) fecha o painel da zona
    state.rota = null; rotaVoada = null;       // e o da rota
    if (!feat) { state.sel = null; }
    else {
      const p = byId.get(feat.id);
      const anterior = state.sel && state.sel.p;
      if (p && state.cmp === p.a2) state.cmp = anterior && anterior !== p ? anterior.a2 : null;
      state.sel = { feat, p, nome: p ? p.nome : feat.properties.name };
      if (!p) state.tab = 'perfil';
      else if (mobile.matches && !restaurando && anterior !== p) state.tab = 'perfil';   // país novo no celular abre no Resumo
      const voo = p ? { lat: p.lat, lng: p.lng } : cartao ? centroDe(feat) : null;
      if (voo && opts.fly !== false && globe) { stopSpin(); globe.pointOfView({ ...voo, altitude: alt(1.9, 2.7) }, 900); }
    }
    repaint(); updateArcs();
    const abrirPais = mobile.matches && !restaurando && !ap && !!feat && !cartao;
    if (abrirPais) mostrarTela('pais');
    else if (mobile.matches && !restaurando && !ap && tela === 'pais') mostrarTela('globo');
    renderRight();
    syncHash(opts.substituir);
    if (abrirPais) $('#right [data-mobile-voltar]').focus({ preventScroll: true });
  }
  const selectA2 = (a2, opts) => { const p = byA2.get(a2); if (p) select(featById.get(p.id) || { id: p.id, properties: { name: p.nome } }, opts); };

  /* ------------------------------------------------------- painel esquerdo */
  // Cores da escala de cada camada, as mesmas da legenda: degradê nas numéricas, blocos nas categóricas e nas de faixas.
  const catsUsadas = lay => lay.cats.filter(c => D.paises.some(p => lay.get(p) === c));
  const degraus = cores => { const w = 100 / Math.max(1, cores.length); return `linear-gradient(90deg,${cores.map((c, i) => `${c} ${(i * w).toFixed(2)}% ${((i + 1) * w).toFixed(2)}%`).join(',')})`; };
  const fundoEscala = lay => {
    if (lay.faixas) return degraus(lay.rotulos.map((_, i) => corFaixa(lay, i)));   // faixas: degraus separados, não degradê
    if (lay.tipo === 'seq') return `linear-gradient(90deg,${lay.stops.join(',')})`;
    if (lay.tipo === 'div') return `linear-gradient(90deg,${divStops().join(',')})`;
    const cs = catsUsadas(lay), w = 100 / Math.max(1, cs.length);
    return `linear-gradient(90deg,${cs.map((c, i) => `${lay.cores[c]} ${(i * w).toFixed(2)}% ${((i + 1) * w).toFixed(2)}%`).join(',')})`;
  };

  /* Minerais: um botão por mineral e um seletor de etapa (mineração ou refino) acima deles. A etapa escolhida vale para o
     próximo mineral; com um mineral no mapa, trocar a etapa troca a camada. Ela acompanha a camada aberta (link, história). */
  let etapaPref = 'mineracao';
  function etapaHTML() {
    const atual = L(), etapa = atual.mineral ? atual.etapa : etapaPref;
    const falta = atual.mineral ? Object.keys(ETAPA).find(e => !camadaMineral(atual.mineral, e)) : null;
    const motivo = falta && (MN.semSerie.find(x => x.mineral === atual.mineral && x.etapa === falta) || {}).motivo;
    return `<div class="etapa-sel" role="radiogroup" aria-label="Etapa dos minerais"><span class="etapa-rot" aria-hidden="true">Etapa</span>${Object.entries(ETAPA).map(([e, nome]) =>
      `<button type="button" role="radio" aria-checked="${e === etapa}" data-etapa="${e}"${e === falta ? ' disabled' : ''}>${nome[0].toUpperCase()}${nome.slice(1)}</button>`).join('')}
      ${falta ? `<p class="etapa-nota">${esc(atual.mineralNome)}: sem série de ${ETAPA[falta]}${motivo ? ` (${esc(motivo)})` : ''}.</p>` : ''}</div>`;
  }

  /* Grupos recolhíveis do painel (A-50). Cabeçalho é um botão de abrir e fechar (aria-expanded), então clique, Enter e
     Espaço já funcionam. O que está aberto vive só na memória da página: não entra no link nem no armazenamento.
     Trocar de camada por qualquer caminho (clique, link, história, Voltar) abre o grupo dela. Só fecha sozinho o grupo
     que foi aberto sozinho e que o usuário não tocou, e só quando a troca não veio de um clique na lista (link, Voltar):
     assim o carregamento abre só o grupo da camada do link. O que o usuário abriu à mão nunca fecha sozinho.
     O Mapa (sem indicador) é uma opção só e fica fora dos grupos, no topo. Marcadores e Configurações estão no index.html. */
  const GRUPO_ID = { 'Economia': 'economia', 'Energia': 'energia', [GRUPO_MN]: 'minerais', 'Sociedade e política': 'sociedade' };
  const gruposAbertos = new Set(), abertosSozinhos = new Set();
  let camadaVista = null, rolarPendente = false, trocaPelaLista = false;
  const cabGrupo = (id, nome, extra, aberto) => `<h2 class="group-title grupo-cab"><button type="button" class="grupo-btn" data-grupo="${id}"
    aria-expanded="${aberto}" aria-controls="grupo-${id}"><span class="grupo-nome">${esc(nome)}</span><i class="grupo-seta" aria-hidden="true">▾</i><span class="grupo-atual${extra ? ' camada' : ''}">${extra}</span></button></h2>`;
  // No cabeçalho do grupo da camada atual: um sinal (●) e o nome dela, só visíveis com o grupo fechado (aberto, a linha
  // marcada na lista basta). O texto para leitor de tela fica nos dois estados.
  const marcaAtual = lay => `<span class="sr-only">camada atual: ${esc(lay.nome)}</span><span class="atual-vis" aria-hidden="true"><i class="marca">●</i>${esc(lay.nome)}</span>`;
  // Botão do painel que tinha o foco, para devolvê-lo depois do redesenho (o innerHTML troca os botões)
  const FOCO_FAV = ['data-fav-camada-atual', 'data-fav-abrir-pais', 'data-fav-tirar-pais', 'data-fav-abrir-camada', 'data-fav-tirar-camada'];
  function chaveDoFoco() {
    const a = document.activeElement;
    if (!a || !$('#left').contains(a) || !a.dataset) return null;
    if (a.hasAttribute('data-conf-lista')) return '[data-conf-lista]';
    for (const at of FOCO_FAV) if (a.hasAttribute(at)) { const v = a.getAttribute(at); return v ? `[${at}="${CSS.escape(v)}"]` : `[${at}]`; }
    for (const k of ['grupo', 'layer', 'mineral', 'etapa', 'overlay', 'conflito', 'q'])
      if (a.dataset[k] != null) return `[data-${k}="${CSS.escape(a.dataset[k])}"]`;
    return null;
  }
  /* Põe a camada atual à vista dentro do painel (só a rolagem do painel, nunca a da página). Prefere mostrar o
     cabeçalho do grupo junto. Com o painel escondido (tela de outro assunto no celular, apresentação), fica para depois. */
  function rolarAteCamada() {
    // a linha da camada atual (não o seletor de etapa, que também é um radio marcado)
    const box = $('#left'), atual = L();
    const el = box.querySelector(atual.mineral ? `#layers .row-opt[data-mineral="${CSS.escape(atual.mineral)}"]` : `#layers .row-opt[data-layer="${CSS.escape(atual.id)}"]`);
    if (!el) return;
    if (!box.clientHeight) { rolarPendente = true; return; }
    rolarPendente = false;
    const b = box.getBoundingClientRect(), r = el.getBoundingClientRect(), folga = 12;
    if (r.top >= b.top && r.bottom <= b.bottom) return;   // já está à vista, mesmo encostada na borda: não rola
    const sec = el.closest('.grupo'), topo = sec ? sec.getBoundingClientRect().top : r.top;
    let y = box.scrollTop + topo - b.top - folga;
    if (r.bottom - topo > b.height - 2 * folga) y = box.scrollTop + r.bottom - b.bottom + folga;   // grupo maior que o painel: alinha pela camada
    // sem animação: uma rolagem suave ainda em curso atropelaria a troca de camada seguinte
    box.scrollTo({ top: Math.max(0, y), behavior: 'auto' });
  }
  // Marcadores e Configurações: cabeçalhos fixos no HTML, só o estado muda
  function syncGrupoFixo(id, extra) {
    const b = $(`#left [data-grupo="${id}"]`), corpo = $('#grupo-' + id), aberto = gruposAbertos.has(id);
    if (!b || !corpo) return;
    b.setAttribute('aria-expanded', String(aberto));
    corpo.hidden = !aberto;
    if (extra != null) b.querySelector('.grupo-atual').innerHTML = extra;
  }

  function renderLeft() {
    const atual = L(), mineraisVistos = new Set(), foco = chaveDoFoco();
    if (atual.mineral) etapaPref = atual.etapa;
    const trocou = state.layer !== camadaVista, primeira = camadaVista === null, pelaLista = trocaPelaLista;
    trocaPelaLista = false;
    // Marcadores começa aberto no computador (as chaves ficam à vista, como antes); no celular, fechado com o resumo
    if (primeira && !mobile.matches) gruposAbertos.add('marcadores');
    // Favoritos começa aberto quando há o que mostrar (itens ou um aviso do armazenamento), nas duas larguras
    if (primeira && (totalFavoritos() || prefsAviso)) gruposAbertos.add('favoritos');
    // mexeu na lista (mesmo clicando na camada que já estava no mapa): o que está aberto passa a ser do usuário
    if (pelaLista) abertosSozinhos.clear();
    if (trocou) {
      camadaVista = state.layer;
      const novo = GRUPO_ID[atual.grupo];
      for (const g of abertosSozinhos) if (g !== novo) { gruposAbertos.delete(g); abertosSozinhos.delete(g); }
      if (novo && !gruposAbertos.has(novo)) { gruposAbertos.add(novo); abertosSozinhos.add(novo); }
    }
    let solto = '';
    const porGrupo = new Map();   // nome do grupo -> botões, na ordem de LAYERS
    for (const lay of LAYERS) {
      // a faixa de cores só aparece no celular (cartões); o nome continua sendo o texto do botão
      const faixa = `<i class="faixa" aria-hidden="true" style="background:${fundoEscala(lay)}"></i>`;
      let b;
      if (lay.mineral) {
        if (mineraisVistos.has(lay.mineral)) continue;
        mineraisVistos.add(lay.mineral);
        const etapas = LAYERS.filter(l => l.mineral === lay.mineral);
        const so = etapas.length === 1 ? ` <small class="so-etapa">só ${ETAPA[etapas[0].etapa]}</small>` : '';
        b = `<button type="button" class="row-opt" role="radio" aria-checked="${atual.mineral === lay.mineral}" data-mineral="${lay.mineral}"><i class="dot"></i><span class="nome">${esc(lay.mineralNome)}${so}</span>${faixa}</button>`;
      } else b = `<button type="button" class="row-opt" role="radio" aria-checked="${lay.id === state.layer}" data-layer="${lay.id}"><i class="dot"></i><span class="nome">${esc(lay.nome)}</span>${faixa}</button>`;
      if (GRUPO_ID[lay.grupo]) porGrupo.set(lay.grupo, (porGrupo.get(lay.grupo) || '') + b);
      else solto += b;
    }
    let html = solto ? `<div class="camadas-grade camadas-soltas">${solto}</div>` : '';
    html += favoritosHTML();   // antes de Economia
    for (const [nome, botoes] of porGrupo) {
      const id = GRUPO_ID[nome], aberto = gruposAbertos.has(id);
      html += `<section class="grupo">${cabGrupo(id, nome, atual.grupo === nome ? marcaAtual(atual) : '', aberto)}
        <div id="grupo-${id}" class="grupo-corpo camadas-grade"${aberto ? '' : ' hidden'}>${nome === GRUPO_MN ? etapaHTML() : ''}${botoes}</div></section>`;
    }
    $('#layers').innerHTML = html;
    // No celular a legenda sobre o globo só mostra a camada: a explicação das setas fica aqui, junto do botão que liga as rotas.
    $('#overlays').innerHTML = OVERLAYS.map(o =>
      `<button type="button" class="row-opt" role="checkbox" aria-checked="${state.show[o.id]}" data-overlay="${o.id}"><i class="box">✓</i>${esc(o.nome)}${o.sw}</button>`).join('')
      + (mobile.matches ? `<p class="ov-ajuda">Como ler as setas das rotas${q('rotas')}</p>` : '');
    $('#conf-lista').innerHTML = confListaHTML();
    syncGrupoFixo('marcadores', `${OVERLAYS.filter(o => state.show[o.id]).length} de ${OVERLAYS.length} ligados`);
    syncGrupoFixo('config');
    syncAtalhos();
    // o foco do teclado continua no mesmo botão depois do redesenho
    // (se o grupo dele fechou sozinho, o foco vai para o cabeçalho do grupo, para não se perder)
    if (foco) {
      const el = $('#left ' + foco);
      if (el && el !== document.activeElement) el.focus({ preventScroll: true });
      if (el && el !== document.activeElement) el.closest('.grupo')?.querySelector('.grupo-btn')?.focus({ preventScroll: true });
    }
    if (trocou) rolarAteCamada();
  }
  /* Lista "Conflitos": os 20 da lista aprovada por mortes em 12 meses (as tensões sem contagem no fim) e, depois, as outras
     zonas de violência por país. A ordem já vem do data.js. Cada linha abre o painel do conflito. */
  function confListaHTML() {
    const aberta = state.confLista;
    const botao = `<button type="button" class="row-opt conf-abrir" data-conf-lista aria-expanded="${aberta}"${aberta ? ' aria-controls="conf-itens"' : ''}>
      <span class="nome">${aberta ? 'Fechar a lista' : 'Ver a lista, por mortes'}</span><i class="conf-seta" aria-hidden="true">${aberta ? '▴' : '▾'}</i></button>`;
    if (!aberta) return botao;
    const linha = c => `<li><button type="button" class="conf-item" data-conflito="${esc(zonaId(c))}">${swZona(c.tipo)}<span class="nome">${esc(c.nome)}</span>
      <span class="num">${c.mortes != null ? nf(c.mortes) : 'tensão'}</span></button></li>`;
    const lista = D.conflitos.filter(c => c.id), outras = D.conflitos.filter(c => !c.id);
    return `${botao}<div id="conf-itens">
      <p class="conf-nota">Mortes em 12 meses${DET.ate ? ` (${periodoDet()})` : ''}, UCDP${q('conflitos')}</p>
      <ol class="conf-ol">${lista.map(linha).join('')}</ol>
      ${outras.length ? `<h3 class="conf-grupo">Outras zonas de violência</h3>
      <p class="conf-nota">Países em que a maior parte das mortes não vem de um conflito da lista. O número inclui toda a violência no país (${esc(D.meta.conflitosPeriodo)}).</p>
      <ol class="conf-ol">${outras.map(linha).join('')}</ol>` : ''}</div>`;
  }

  /* Grupo "Favoritos" (A-58), entre o Mapa e Economia: o botão de favoritar a camada atual (sempre presente), os países e
     as camadas guardados, cada um com um ✕ próprio, e o aviso do armazenamento. Sem bandeiras: a imagem viria de fora
     (flagcdn) já ao abrir a página, e a lista de favoritos não sai do navegador. Os botões usam data-fav-* (não
     data-layer), para não se confundirem com a lista de camadas (rolagem até a camada, foco). */
  const totalFavoritos = () => prefs.paises.length + prefs.camadas.length;
  const qtdItens = n => n === 0 ? 'nenhum item' : n === 1 ? '1 item' : `${n} itens`;
  let favNota = '';   // aviso de uma ação só (limite cheio); some na próxima mudança
  function favoritosHTML() {
    const aberto = gruposAbertos.has('favoritos'), lay = L(), fav = prefs.camadas.includes(lay.id);
    const extra = qtdItens(totalFavoritos()) + (prefsAviso === 'bloqueado' ? ' · só nesta visita' : '');
    // nome fixo: quem diz o estado é o aria-pressed (e a estrela cheia, para quem vê)
    const botao = `<button type="button" class="fav-camada-btn" data-fav-camada-atual aria-pressed="${fav}"
      title="${fav ? 'Tirar a camada atual dos favoritos' : 'Guardar a camada atual nos favoritos'}"><span class="fav-estrela" aria-hidden="true">${fav ? '★' : '☆'}</span>
      <span>Favoritar a camada atual (${esc(lay.nome)})</span></button>`;
    const item = (abrir, tirar, id, nome) => `<li><button type="button" class="fav-item" ${abrir}="${esc(id)}"><span class="nome">${esc(nome)}</span></button>
      <button type="button" class="fav-x" ${tirar}="${esc(id)}" aria-label="Remover ${esc(nome)} dos favoritos" title="Remover dos favoritos">✕</button></li>`;
    const paises = prefs.paises.map(a2 => byA2.get(a2)).filter(Boolean);
    const camadas = prefs.camadas.map(id => layerById[id]).filter(Boolean);
    let corpo = botao;
    if (paises.length) corpo += `<h3 class="group-title grupo-sub">Países</h3><ul class="fav-lista" aria-label="Países favoritos">${paises.map(p => item('data-fav-abrir-pais', 'data-fav-tirar-pais', p.a2, p.nome)).join('')}</ul>`;
    if (camadas.length) corpo += `<h3 class="group-title grupo-sub">Camadas</h3><ul class="fav-lista" aria-label="Camadas favoritas">${camadas.map(c => item('data-fav-abrir-camada', 'data-fav-tirar-camada', c.id, c.nome)).join('')}</ul>`;
    if (!paises.length && !camadas.length) corpo += '<p class="fav-vazio">Use ☆ no perfil de um país ou o botão acima para guardar a camada.</p>';
    if (favNota) corpo += `<p class="fav-aviso">${esc(favNota)}</p>`;
    if (prefsAviso) corpo += `<p class="fav-aviso">${esc(AVISO_PREFS[prefsAviso])}</p>`;
    return `<section class="grupo grupo-fav"><h2 class="group-title grupo-cab"><button type="button" class="grupo-btn" data-grupo="favoritos"
      aria-expanded="${aberto}" aria-controls="grupo-favoritos"><span class="grupo-nome">Favoritos</span><i class="grupo-seta" aria-hidden="true">▾</i><span class="grupo-atual">${esc(extra)}</span></button></h2>
      <div id="grupo-favoritos" class="grupo-corpo fav-corpo"${aberto ? '' : ' hidden'}>${corpo}</div></section>`;
  }
  // Estrela do país: no cabeçalho do perfil (computador) e da página do país (celular). O nome é fixo ("Favoritar
  // Brasil"); o estado vai no aria-pressed e na estrela cheia ou vazia. A dica do mouse diz o que o clique faz.
  const favPaisAttrs = p => {
    const fav = prefs.paises.includes(p.a2);
    return { fav, rotulo: `Favoritar ${p.nome}`, dica: fav ? 'Tirar dos favoritos' : 'Guardar nos favoritos' };
  };
  function favPaisHTML(p, cls) {
    const { fav, rotulo, dica } = favPaisAttrs(p);
    return `<button type="button" class="fav-btn ${cls}" data-fav-pais="${p.a2}" aria-pressed="${fav}" aria-label="${esc(rotulo)}" title="${dica}"><span aria-hidden="true">${fav ? '★' : '☆'}</span></button>`;
  }
  // Linha de aviso junto da estrela: quem favorita pelo perfil vê ali o limite cheio ou a gravação negada, sem ter de
  // abrir o grupo Favoritos (que no celular fica em outra tela).
  const FAV_PAIS_AVISO = '<p class="fav-pais-aviso" role="status" data-fav-aviso></p>';
  // Atualiza as estrelas já na tela (sem redesenhar o painel: o foco e a rolagem ficam onde estavam)
  function syncFavPais(a2) {
    const p = byA2.get(a2); if (!p) return;
    const { fav, dica } = favPaisAttrs(p);
    document.querySelectorAll(`[data-fav-pais="${CSS.escape(a2)}"]`).forEach(b => {
      b.setAttribute('aria-pressed', String(fav)); b.title = dica;
      b.firstElementChild.textContent = fav ? '★' : '☆';
    });
  }
  // Põe ou tira um id da lista; devolve false quando a lista está cheia.
  function alternarNaLista(lista, id, max) {
    const i = lista.indexOf(id);
    if (i >= 0) { lista.splice(i, 1); return true; }
    if (lista.length >= max) return false;
    lista.push(id); return true;
  }
  function alternarFavPais(a2) {
    if (!paisValido(a2)) return;
    favNota = alternarNaLista(prefs.paises, a2, MAX_PAISES) ? '' : `Limite de ${MAX_PAISES} países nos favoritos: remova um para guardar outro.`;
    if (!favNota) gravarPrefs();
    syncFavPais(a2); renderLeft(); renderPrefs();
    const aviso = favNota || (prefsAviso === 'bloqueado' ? AVISO_PREFS.bloqueado : '');
    document.querySelectorAll('[data-fav-aviso]').forEach(el => { if (el.textContent !== aviso) el.textContent = aviso; });
  }
  function alternarFavCamada(id) {
    if (!camadaValida(id)) return;
    favNota = alternarNaLista(prefs.camadas, id, MAX_CAMADAS) ? '' : `Limite de ${MAX_CAMADAS} camadas nos favoritos: remova uma para guardar outra.`;
    if (!favNota) gravarPrefs();
    renderLeft(); renderPrefs();
  }
  // ✕ da lista: o foco vai para o ✕ do item seguinte (ou do anterior, se era o último) ou, com a lista vazia, para o
  // botão de favoritar a camada.
  function tirarFavorito(b) {
    const xs = () => [...$('#left').querySelectorAll('[data-fav-tirar-pais],[data-fav-tirar-camada]')];
    const i = xs().indexOf(b);
    if (b.dataset.favTirarPais) { const a2 = b.dataset.favTirarPais; prefs.paises = prefs.paises.filter(x => x !== a2); gravarPrefs(); syncFavPais(a2); }
    else { const id = b.dataset.favTirarCamada; prefs.camadas = prefs.camadas.filter(x => x !== id); gravarPrefs(); }
    favNota = '';
    renderLeft(); renderPrefs();
    const novos = xs();
    (novos[i] || novos[i - 1] || $('#left [data-fav-camada-atual]'))?.focus({ preventScroll: true });
  }
  function acaoFavorito(b) {
    if (b.hasAttribute('data-fav-camada-atual')) alternarFavCamada(state.layer);
    else if (b.dataset.favAbrirPais) selectA2(b.dataset.favAbrirPais);   // como a busca: no celular abre a página do país
    else if (b.dataset.favAbrirCamada) {
      if (!camadaValida(b.dataset.favAbrirCamada)) return;
      if (mobile.matches) mostrarTela('globo');   // o mesmo caminho da lista de camadas
      trocaPelaLista = true;
      setLayer(b.dataset.favAbrirCamada);
    } else tirarFavorito(b);
  }

  /* Visão inicial preferida e "Apagar dados do Atlas" (A-58). Bloco fixo do index.html: no computador, dentro de
     Configurações; no celular, na tela Mais (logo abaixo da Aparência). Os botões não são redesenhados, só o texto muda. */
  const listaE = nomes => nomes.length <= 1 ? nomes.join('') : `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`;
  function resumoInicio(ini) {
    if (!ini) return 'padrão do Atlas';
    const mk = OVERLAYS.filter(o => ini.marcadores.includes(o.id)).map(o => o.curto);
    const giro = ini.giro ? (reduceMotion ? 'girando (não neste aparelho, que pede menos movimento)' : 'girando') : 'sem giro';
    return [layerById[ini.camada].nome, giro, mk.length ? listaE(mk) : 'sem marcadores'].join(' · ');
  }
  let prefsMsg = '', apagando = false;
  function renderPrefs() {
    const resumo = $('#prefs-resumo');
    if (!resumo) return;
    resumo.textContent = `Ao abrir: ${resumoInicio(prefs.inicio)}`;
    $('#prefs-padrao').hidden = !prefs.inicio;
    $('#prefs-apagar').hidden = apagando;
    $('#prefs-cancelar').hidden = !apagando;
    $('#prefs-confirmar').hidden = !apagando;
    const aviso = [prefsMsg, prefsAviso ? AVISO_PREFS[prefsAviso] : ''].filter(Boolean).join(' ');
    if ($('#prefs-aviso').textContent !== aviso) $('#prefs-aviso').textContent = aviso;
    $('#btn-inicio').title = prefs.inicio ? `Volta à visão inicial guardada (${resumoInicio(prefs.inicio)}), com nada aberto`
      : 'Volta ao começo: PIB nominal, sem marcadores, sem giro e nada aberto';
  }
  // A visão atual, igual à visão limpa do Atlas, não precisa ser guardada: fica o padrão.
  function usarVisaoAtual() {
    if (ap) return;
    const marcadores = OVERLAYS.filter(o => state.show[o.id]).map(o => o.id);
    // 4: com o aparelho pedindo menos movimento o globo nunca gira; o giro já guardado não se perde por isso
    const giro = reduceMotion ? !!(prefs.inicio && prefs.inicio.giro) : !!state.spin;
    const limpa = state.layer === LAYER_PADRAO && !giro && !marcadores.length;
    prefs.inicio = limpa ? null : { camada: state.layer, giro, marcadores };
    prefsMsg = gravarPrefs() ? (limpa ? 'A visão atual é a padrão do Atlas.' : 'Visão inicial guardada.') : '';
    apagando = false;
    renderPrefs(); renderLeft();
  }
  function voltarAoPadrao() {
    prefs.inicio = null;
    prefsMsg = gravarPrefs() ? 'O Atlas volta a abrir no padrão.' : '';
    apagando = false;
    renderPrefs(); renderLeft();
    $('#prefs-usar').focus({ preventScroll: true });   // o botão some: o foco não se perde
  }
  /* Apagar pede confirmação na própria página, em dois botões diferentes: o primeiro clique troca "Apagar" por
     "Cancelar" (que recebe o foco) e "Confirmar". O Enter segurado cai no Cancelar, e o Confirmar ignora cliques no
     primeiro instante depois de aparecer, para o segundo clique de um duplo clique não confirmar sem querer.
     Só as chaves do Atlas são apagadas (nunca localStorage.clear()). */
  let apagarArmadoEm = 0;
  const focarPrefs = id => { const b = $(id); b.hidden = false; b.focus({ preventScroll: true }); };   // antes de esconder o botão que tinha o foco
  function armarApagar() {
    apagando = true; prefsMsg = ''; apagarArmadoEm = performance.now();
    focarPrefs('#prefs-cancelar');
    renderPrefs();
  }
  function apagarDadosAtlas() {
    if (!apagando || performance.now() - apagarArmadoEm < 700) return;
    focarPrefs('#prefs-apagar');
    apagando = false;
    prefs.paises = []; prefs.camadas = []; prefs.inicio = null; favNota = '';
    let ok = true;
    try { localStorage.removeItem(CHAVE_PREFS); localStorage.removeItem(CHAVE_APARENCIA); } catch { ok = false; }
    prefsAviso = ok ? null : 'bloqueado';
    prefsMsg = ok ? 'Dados do Atlas apagados deste aparelho.' : '';
    document.querySelectorAll('[data-fav-pais]').forEach(b => syncFavPais(b.dataset.favPais));
    setAparencia(APARENCIA_PADRAO, false);   // o tema volta ao padrão na hora (sem gravar a chave de novo)
    renderLeft(); renderPrefs();
  }
  function cancelarApagar(focar) {
    if (!apagando) return;
    if (focar) focarPrefs('#prefs-apagar');
    apagando = false; renderPrefs();
  }

  /* ---------------------------------------------------------------- legenda */
  function renderLegend() {
    const lay = L();
    let scale;
    if (lay.lista) {
      // faixas da lista e, à parte, a cor de quem está fora dela (não é 0% nem "sem dados")
      scale = `<div class="lg-cats">${lay.rotulos.map((r, i) => `<span class="lg-item"><i style="background:${corFaixa(lay, i)}"></i>${esc(r)}</span>`).join('')}</div>
        <span class="lg-item"><i style="background:${foraLista()}"></i>${esc(mobile.matches ? 'fora da lista' : foraTexto(lay))}</span>`;
    } else if (lay.faixas) {
      // faixas: um quadrado por degrau, com o intervalo escrito (a última é "acima de X")
      scale = `<div class="lg-cats">${lay.rotulos.map((r, i) => `<span class="lg-item"><i style="background:${corFaixa(lay, i)}"></i>${esc(r)}</span>`).join('')}</div>`;
    } else if (lay.tipo === 'seq') {
      scale = `<div class="lg-scale"><div class="lg-bar" style="background:${fundoEscala(lay)}"></div>
        <div class="lg-ticks">${lay.ticks.map(t => `<span>${esc(t)}</span>`).join('')}</div></div>`;
    } else if (lay.tipo === 'div') {
      scale = `<div class="lg-scale"><div class="lg-bar" style="background:${fundoEscala(lay)}"></div>
        <div class="lg-ticks">${lay.polos.map(t => `<span>${esc(t)}</span>`).join('')}</div></div>`;
    } else {
      const usadas = catsUsadas(lay);
      scale = `<div class="lg-cats">${usadas.map(c => `<span class="lg-item"><i style="background:${lay.cores[c]}"></i>${esc(c)}</span>`).join('')}</div>`;
    }
    const log = lay.log ? ' <small style="font-weight:400;color:var(--muted)">(escala log)</small>'
      : lay.lista ? ` <small style="font-weight:400;color:var(--muted)">% do mundo${lay.aprox ? ' (aprox.)' : ''} · ${lay.lista.ano} · ${esc(siglas(lay.lista))}</small>` : '';
    // "sem dados" na cor da aparência escolhida; o Mapa não tem indicador, então não tem "sem dados"
    const semDados = lay.mapa ? ''
      : `<span class="lg-item"><i style="background:${corSemDado()};box-shadow:0 0 0 1px rgba(255,255,255,.18)"></i>sem dados</span>`;
    let html = `<div class="lg-block${lay.lista ? ' lg-lista' : ''}"><span class="lg-title">${esc(lay.nome)}${log}${q(lay.conceito || CONCEITO_CAMADA[lay.id] || lay.id)}</span>${scale}
      ${semDados}</div>`;
    if (state.show.conf) {
      html += `<span class="lg-sep"></span><div class="lg-block">${Object.keys(CONF).map(k =>
        `<span class="lg-item">${swZona(k)}${CONF[k].leg}</span>`).join('')}
        <span class="lg-item"><i class="mancha-sw" aria-hidden="true"></i>mancha: onde se lutou</span>${q('conflitos')}</div>`;
    }
    if (state.show.flux) {
      // o "?" explica a cor de cada ponta, a espessura, quais setas aparecem e que seta ausente não é "não exporta"
      html += `<span class="lg-sep"></span><div class="lg-block lg-rotas"><span class="lg-item">exporta
        <i style="width:44px;height:3px;border-radius:2px;background:linear-gradient(90deg,rgb(${FLOW_OUT}),rgb(${FLOW_IN}))"></i>importa</span>
        <span class="lg-item lg-nota">${mobile.matches ? 'toque' : 'clique'} numa seta</span>${q('rotas')}</div>`;
    }
    if (mobile.matches) html += '<button type="button" class="mobile-legenda-botao">Trocar camada ›</button>';
    const legenda = $('#legend');
    legenda.innerHTML = html;
    if (!mobile.matches) legenda.scrollTop = 0;
    focoDaLegenda();
  }
  // No computador, a legenda que não cabe na altura rola por dentro: só então ela vira parada do Tab (com nome), para
  // ser rolada pelo teclado. Cabendo inteira, ou no celular, não entra na ordem do Tab.
  function focoDaLegenda() {
    const legenda = $('#legend');
    if (!mobile.matches && legenda.scrollHeight > legenda.clientHeight + 1) {
      legenda.tabIndex = 0;
      legenda.setAttribute('aria-label', 'Legenda do mapa (role para ver tudo)');
    } else {
      legenda.removeAttribute('tabindex');
      legenda.removeAttribute('aria-label');
    }
  }

  /* ---------------------------------------------------------- painel direito */
  const comDado = lay => D.paises.filter(p => lay.get(p) != null);

  /* Ordem única de uma camada (só 'seq' e 'div'): a lista expandida e a posição no perfil usam esta mesma. */
  function ordemRanking(lay) {
    const list = comDado(lay);
    if (lay.tipo === 'seq') return [...list].sort((a, b) => lay.get(b) - lay.get(a));
    if (lay.tipo === 'div') { const key = lay.rkGet || lay.get; return [...list].sort((a, b) => key(a) - key(b)); }
    return [];
  }
  // Camada de lista (minerais, chips): posição entre os listados, com empate (texto sem escapar); quem não está nela fica "fora da lista".
  const posNaLista = (lay, a2) => lay.lista.paises.length === 1 ? `${lay.os === 'as' ? 'a' : 'o'} único ${lay.um.replace(/^maior /, '')}`
    : `${lay.pos.get(a2)}º${lay.empate.has(a2) ? ' (empate)' : ''} entre ${lay.os} ${lay.lista.paises.length} ${lay.maiores}`;
  /* A-55 · O indicador do globo em primeiro lugar: no perfil (destaqueHTML), no comparador (cmpCamada, dentro de compararHTML)
     e no cartão do celular. Valor, período, fonte e posição saem das funções abaixo, nunca de número novo.
     A posição é sempre a do ano fechado, o mesmo número do mapa e do ranking. O dado mais recente (p.rec) aparece à parte,
     rotulado, e nunca leva posição. Categoria, Mapa e dado ausente não têm "Nº de N"; lista de minerais só tem a posição
     entre os listados pela fonte. */
  const temValor = (lay, p) => { const v = lay.get(p); return v != null && !Number.isNaN(v); };
  // Fonte do número do país na camada, em texto curto (os links ficam em "Fontes" e em "Mais recente").
  const FONTE_JUROS = { BIS: 'BIS (Banco de Compensações Internacionais)', BCE: 'Banco Central Europeu, via BIS', FMI: 'FMI (Monetary and Financial Statistics)' };
  const FONTE_CAMADA = { alin: 'votos na Assembleia Geral da ONU (Bailey, Strezhnev e Voeten)', oilp: 'Energy Institute', gasp: 'Energy Institute' };
  function fonteCamada(lay, p) {
    if (lay.lista) return siglas(lay.lista);
    // PIB que faltava no Banco Mundial (Taiwan, Iêmen, Sudão do Sul): vem do FMI; o per capita desses países é conta do
    // Atlas (PIB do FMI ÷ população), feita na coleta. A população pode ser do Banco Mundial ou do FMI, por isso não é nomeada.
    if (p.serie && p.serie.gdp && p.serie.gdp.fmi) {
      if (lay.id === 'gdp') return 'FMI, WEO (via DBnomics)';
      if (lay.id === 'gdppc') return 'conta do Atlas: PIB do FMI, WEO (via DBnomics), dividido pela população';
    }
    if (['infl', 'divida', 'desemp'].includes(lay.id)) return fonteWEO();
    if (lay.id === 'juros') return FONTE_JUROS[p.jurosF] || 'BIS e FMI';
    if (lay.id === 'pol' && p.gov && p.gov.base) return p.gov.base;
    return FONTE_CAMADA[lay.id] || lay.nota.split(' · ').pop();
  }
  // Ano do dado do país na camada (o mesmo da apresentação, mais as camadas de energia que guardam o ano fora de p.ano).
  function anoCamada(lay, p) {
    if (lay.id === 'limpa') return p.en && p.en.elec ? p.en.elec.ano : null;
    if (lay.id === 'oilp' || lay.id === 'gasp') { const x = p.en && p.en[lay.id === 'oilp' ? 'oil' : 'gas']; return x ? x.pAno : null; }
    return apAno(lay, p);
  }
  // Dado mais recente da mesma medida da camada (inflação, juros, dívida, desemprego). Recorte diferente (rotulo) não entra:
  // não é o mesmo indicador, e fica só em "Mais recente".
  const REC_CAMADA = ['infl', 'juros', 'divida', 'desemp'];
  function recCamada(lay, p) {
    const r = REC_CAMADA.includes(lay.id) && p.rec && p.rec[lay.id];
    return r && !r.rotulo ? r : null;
  }
  const recValor = (k, r) => [REC[k].fmt(r), k === 'infl' ? 'em 12 meses' : '', recMarca(k, r.marca)].filter(Boolean).join(' ');
  // Valor do país na camada, em texto (sem escapar). Lista: a parte do mundo; categoria: a categoria (religião com a parcela).
  function valorCamada(lay, p) {
    const v = lay.get(p);
    if (lay.lista) return `${lay.aprox ? 'cerca de ' : ''}${lay.fmt(v)} ${lay.id === 'chips' ? 'da capacidade mundial' : 'do mundo'}`;
    return lay.fmt(v, p);
  }
  // Posição do país (texto sem escapar), só com dado: na lista, entre os listados; nas outras, na ordem do ranking.
  function posCamada(lay, p) {
    if (!temValor(lay, p)) return '';
    if (lay.lista) return posNaLista(lay, p.a2);
    if (!rankeavel(lay)) return '';
    const ord = ordemRanking(lay), i = ord.indexOf(p);
    if (i < 0) return '';
    return `${i + 1}º de ${ord.length}${lay.tipo === 'div' ? `, contando de «${lay.rk[0]}»` : ''}`;
  }
  // Por que o país não tem número na camada (sem escapar). Só diz o que os dados permitem dizer.
  function motivoSemDado(lay, p) {
    if (lay.id === 'pol') return semEspectro(p);
    if (lay.id === 'oilp' || lay.id === 'gasp') {
      const x = p.en && p.en[lay.id === 'oilp' ? 'oil' : 'gas'];
      if (x && x.p != null && x.pVelho) return `O último dado de produção é de ${x.pAno}, e o mapa só usa dado recente. Ele aparece no perfil, em Energia.`;
      if (x && x.p === 0) return 'A fonte registra produção zero, e o mapa só mostra os produtores.';
      return 'O Energy Institute não lista a produção deste país em separado.';
    }
    // inflação, dívida e desemprego: o Atlas descarta as projeções do WEO, então a ausência pode ser regra do Atlas, não da fonte
    if (['infl', 'divida', 'desemp'].includes(lay.id)) return `Sem dado realizado deste indicador para o país na fonte usada: ${fonteCamada(lay, p)}.`;
    return `O Atlas não tem este dado para o país. Fonte consultada: ${fonteCamada(lay, p)}.`;
  }
  // Linha do ranking quando ele mostra outro indicador (state.rk): a posição nele, sem tirar o lugar da camada do globo.
  // rkPos: só a posição no ranking escolhido (ou "sem dado" / "fora da lista"), para o comparador e o cartão do celular.
  const rkPos = (p, rk) => temValor(rk, p) ? posCamada(rk, p) : rk.lista ? foraTexto(rk) : 'sem dado';
  function rkLinhaTexto(p, rk) {
    if (!temValor(rk, p)) return `Ranking em ${rk.nome}: ${rkPos(p, rk)}`;
    const ano = anoCamada(rk, p);
    return `Ranking em ${rk.nome}: ${rkPos(p, rk)} · ${valorCamada(rk, p)}${ano ? ` (${ano})` : ''}`;
  }
  const rkOutro = () => RK() !== L() ? RK() : null;   // indicador do ranking, quando difere da camada do globo
  const qCamada = lay => q(lay.conceito || CONCEITO_CAMADA[lay.id] || lay.id);

  /* Perfil: bloco "No mapa", o primeiro do perfil (no celular, o primeiro da aba Resumo). Ordem de leitura: indicador,
     valor, período, posição, fonte. Com dado recente, o ano fechado (que dá a posição) vem antes e o recente depois, à parte. */
  function destaqueHTML(p) {
    const lay = L(), rk = RK() !== lay ? RK() : null;
    const linha = (cls, html) => `<p class="${cls}">${html}</p>`;
    let corpo = '';
    if (lay.mapa) {
      corpo = linha('dq-txt', 'O globo mostra só a terra e o mar. Escolha uma camada com indicador para ver aqui o valor do país, o ano, a fonte e a posição.');
    } else if (!temValor(lay, p)) {
      if (lay.lista) {
        const s = lay.lista, n = s.paises.length;
        corpo = linha('dq-val', `<b>${esc(cap(foraTexto(lay)))}</b> <span class="yr">${s.ano}</span>`)
          + linha('dq-txt', `A fonte lista ${n === 1 ? 'um só país' : `${n} países`} e não detalha ${esc(lay.oQue)} dos demais, o que não quer dizer zero.`)
          + linha('dq-fonte', `Fonte: ${esc(fonteCamada(lay, p))}`);
      } else {
        corpo = linha('dq-val', `<span class="muted">Sem dado em ${esc(lay.nome)}</span>`)
          + linha('dq-txt', esc(motivoSemDado(lay, p)));
      }
    } else if (lay.tipo === 'cat') {
      const ano = anoCamada(lay, p);
      corpo = linha('dq-val', `<i class="dq-sw" style="background:${lay.cores[lay.get(p)] || corSemDado()}" aria-hidden="true"></i><b>${esc(valorCamada(lay, p))}</b>${ano ? ` <span class="yr">${ano}</span>` : ''}`)
        + (lay.id === 'rel' && p.relDet ? linha('dq-txt', `Distribuição: ${esc(p.relDet)}`) : '')
        + linha('dq-fonte', `Fonte: ${esc(fonteCamada(lay, p))} · classificação por categoria, sem ranking`);
    } else {
      const ano = anoCamada(lay, p), r = recCamada(lay, p), pos = posCamada(lay, p);
      const rot = r ? '<span class="dq-rot">Ano fechado, base do mapa e do ranking:</span> ' : '';
      corpo = linha('dq-val', `${rot}<b>${esc(valorCamada(lay, p))}</b>${ano ? ` <span class="yr">${ano}</span>` : ''}`)
        + (pos ? linha('dq-pos', lay.lista ? `${esc(cap(pos))}, pela fonte` : `No ranking: ${esc(pos)}${r && ano ? `, pela base de ${ano}` : ''}`) : '')
        + linha('dq-fonte', `Fonte: ${esc(fonteCamada(lay, p))}`)
        + (r ? linha('dq-rec', `<span class="dq-rot">Mais recente, fora do mapa e do ranking:</span> <b>${esc(recValor(lay.id, r))}</b> <span class="yr">${esc(recPeriodo(r))}</span>
            · <a href="${esc(r.url)}" target="_blank" rel="noopener" title="${esc(r.fonte)}">${esc(r.orgao)}</a>`) : '');
    }
    const rkHTML = rk ? linha('dq-rk', esc(rkLinhaTexto(p, rk))) : '';
    return `<section class="destaque" aria-labelledby="dq-tit">
        <h3 id="dq-tit">${lay.mapa ? 'No mapa: sem indicador' : `No mapa: ${esc(lay.nome)}`}${lay.mapa ? '' : qCamada(lay)}</h3>
        ${corpo}${rkHTML}</section>`;
  }
  const rkToggle = (todos, n, topo) => `<button type="button" class="rk-toggle${topo ? ' topo' : ''}" data-rk-todos aria-expanded="${todos}">${todos ? 'Ver só os primeiros' : `Ver todos (${n})`}</button>`;

  /* Seletor do ranking: os indicadores com ranking, na ordem e nos grupos do menu de camadas (cada etapa de mineral é uma opção).
     Aberto numa camada de categoria (religião, regime), pede uma escolha. */
  function rkSeletorHTML(lay) {
    const grupos = [];
    for (const l of LAYERS) {
      if (!rankeavel(l)) continue;
      if (!grupos.length || grupos[grupos.length - 1].nome !== l.grupo) grupos.push({ nome: l.grupo, ops: [] });
      grupos[grupos.length - 1].ops.push(`<option value="${esc(l.id)}"${l === lay ? ' selected' : ''}>${esc(l.nome)}</option>`);
    }
    const pedir = rankeavel(lay) ? '' : '<option value="" selected disabled>Escolha um indicador</option>';
    return `<div class="rk-escolha"><label for="rk-escolha">Ranking de</label>
      <select id="rk-escolha">${pedir}${grupos.map(g => `<optgroup label="${esc(g.nome)}">${g.ops.join('')}</optgroup>`).join('')}</select></div>`;
  }

  function rankingHTML() {
    const lay = RK(), list = comDado(lay), todos = state.rkTodos;
    // camada Mapa, sem indicador: nada a ordenar nem distribuir, só o pedido de um indicador
    if (lay.mapa) return `<div class="rk-cab">${rkSeletorHTML(lay)}
      <div class="rk-pede">O globo está só com o mapa, sem indicador. Escolha acima um indicador para ver o ranking.</div></div>`;
    const cor = p => corNaCamada(lay, p);
    let body, topo = '';   // topo: botão "Ver só os primeiros", que fica no cabeçalho (fixo no celular)
    if (!list.length) body = '<div class="hint">Sem dados para esta camada.</div>';
    else if (lay.lista) {
      // lista curta (só os maiores): todos de uma vez, posição com empate e, no fim, o que a lista não diz
      const ord = ordemRanking(lay), max = lay.get(ord[0]), s = lay.lista;
      const soma = s.paises.reduce((t, x) => t + x.part, 0) * 100;
      const dataBR = iso => iso.split('-').reverse().join('/');
      const fontes = s.fontes.map(f => `<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.nome)}</a> · lida em ${esc(dataBR(f.lidaEm))}`).join('<br>');
      const notas = [s.medida || `Medida: ${s.unidade}.`, s.recorte, ...s.obs].filter(Boolean);
      body = `<div class="rk rk-seq">${ord.map(p => `<button type="button" class="rk-row" data-sel="${p.a2}">
        <span class="pos">${lay.pos.get(p.a2)}</span><span class="nm">${esc(p.nome)}</span>
        <span><span class="bar" style="display:block;width:${Math.max(0, lay.get(p) / max * 100).toFixed(1)}%;background:${escalas().seq[3]}"></span></span>
        <span class="num">${esc(lay.fmt(lay.get(p), p))}</span></button>`).join('')}</div>
        <div class="rk-fora"><i class="sw" style="background:${foraLista()}"></i><span>${s.paises.length === 1 ? 'O único listado tem' : `${lay.os === 'as' ? 'As' : 'Os'} ${s.paises.length} ${lay.os === 'as' ? 'listadas somam' : 'listados somam'}`} ${lay.aprox ? 'cerca de ' : ''}${nf(soma, lay.aprox ? 0 : 1)}% do mundo.
          Os demais países ficam fora da lista: a fonte não detalha ${lay.oQue} deles, o que não quer dizer zero.${lay.empate.size ? ' Participações iguais dividem a posição.' : ''}</span></div>
        ${notas.map(t => `<div class="sub2">${esc(t)}</div>`).join('')}
        <div class="sub2 rk-fonte">Fonte: ${fontes}</div>`;
    }
    else if (lay.tipo === 'seq') {
      const ord = ordemRanking(lay), top = todos ? ord : ord.slice(0, 10);
      const max = lay.get(ord[0]);
      const corBarra = lay.stops[3];
      if (todos) topo = rkToggle(true, list.length, true);
      body = `<div class="rk rk-seq${todos ? ' rk-all' : ''}">${top.map((p, i) => `<button type="button" class="rk-row" data-sel="${p.a2}">
        <span class="pos">${i + 1}</span><span class="nm">${esc(p.nome)}</span>
        <span><span class="bar" style="display:block;width:${Math.max(0, lay.get(p) / max * 100).toFixed(1)}%;background:${corBarra}"></span></span>
        <span class="num">${esc(lay.fmt(lay.get(p), p))}</span></button>`).join('')}</div>` + rkToggle(todos, list.length);
    } else if (lay.tipo === 'div') {
      const sorted = ordemRanking(lay);
      const fmt = p => lay.rkFmt ? lay.rkFmt(p) : lay.fmt(lay.get(p), p);
      if (todos) {
        topo = rkToggle(true, list.length, true);
        body = `<div class="rk-end">▲ ${esc(lay.rk[0])} (posição 1)</div><div class="rk rk-all">${sorted.map((p, i) => `<button type="button" class="rk-row" data-sel="${p.a2}">
          <span class="pos">${i + 1}</span><i class="sw" style="background:${cor(p)}"></i><span class="nm">${esc(p.nome)}<small>${esc(fmt(p))}</small></span></button>`).join('')}</div>
          <div class="rk-end">▼ ${esc(lay.rk[1])} (posição ${sorted.length})</div>` + rkToggle(true, list.length);
      } else {
        const col = (titulo, arr) => `<div><h4>${esc(titulo)}</h4><div class="rk">${arr.map(p => `<button type="button" class="rk-row" data-sel="${p.a2}">
          <i class="sw" style="background:${cor(p)}"></i><span class="nm">${esc(p.nome)}<small>${esc(fmt(p))}</small></span></button>`).join('')}</div></div>`;
        body = `<div class="rk-cols">${col(lay.rk[0], sorted.slice(0, 6))}${col(lay.rk[1], sorted.slice(-6).reverse())}</div>` + rkToggle(false, list.length);
      }
    } else {
      const cont = lay.cats.map(c => [c, list.filter(p => lay.get(p) === c).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
      const max = cont[0][1];
      body = `<div class="rk rk-cat">${cont.map(([c, n]) => `<div class="rk-row">
        <i class="sw" style="background:${lay.cores[c]}"></i><span class="nm">${esc(c)}</span>
        <span><span class="bar" style="display:block;width:${(n / max * 100).toFixed(1)}%;background:${lay.cores[c]}"></span></span>
        <span class="num">${n} ${n === 1 ? 'país' : 'países'}</span></div>`).join('')}</div>`;
    }
    const titulo = `${lay.tipo === 'cat' ? 'Distribuição' : 'Ranking'} — ${esc(lay.nome)}`;
    const sub = `${esc(lay.nota)} · ${lay.lista ? (list.length === 1 ? `1 ${esc(lay.um.replace(/^maior /, ""))} pela fonte` : `${list.length} ${esc(lay.maiores)} pela fonte`) : `${list.length} de ${D.paises.length} países`}`;
    const dica = '<div class="hint">Clique num país do globo (ou da lista) para abrir o perfil e comparar com outro.</div>';
    // Camada de categoria no globo: o cabeçalho só pede a escolha; a distribuição de hoje fica abaixo, sem posição.
    if (!rankeavel(lay)) {
      return `<div class="rk-cab">${rkSeletorHTML(lay)}
        <div class="rk-pede">${esc(lay.nome)} é uma classificação por categoria, sem ranking. Escolha acima um indicador para ver o ranking.</div></div>
        <div class="rk-title">${titulo}</div><div class="rk-sub">${sub}</div>${body}${dica}`;
    }
    // Ranking diferente da camada do globo: o aviso diz que o mapa não mudou.
    const globo = lay !== L() ? `<div class="rk-globo">O globo continua mostrando ${esc(L().nome)}.</div>` : '';
    return `<div class="rk-cab">${rkSeletorHTML(lay)}<div class="rk-title">${titulo}</div>
      <div class="rk-sub">${sub}</div>${globo}${topo}</div>
      ${body}${dica}`;
  }

  /* Painel do bloco: soma de PIB e população dos membros e a fatia do total dos países do Atlas com dado. */
  const anosDe = (ps, k) => {
    const a = ps.map(p => p.ano[k]).filter(Boolean);
    if (!a.length) return '';
    const lo = Math.min(...a), hi = Math.max(...a);
    return `<span class="yr">${lo === hi ? lo : `${lo}–${hi}`}</span>`;
  };
  function blocoHTML() {
    const b = state.bloco && blocoById.get(state.bloco);
    if (!b) return '';
    const membros = b.membros.map(a2 => byA2.get(a2)), fora = b.foraDoAtlas || [], total = membros.length + fora.length;
    const soma = (k, fmt, nome) => {
      const com = membros.filter(p => p[k] != null), sem = total - com.length;
      const mundo = D.paises.reduce((s, p) => s + (p[k] || 0), 0), v = com.reduce((s, p) => s + p[k], 0);
      const fatia = mundo ? v / mundo * 100 : 0;
      return `<div class="tile"><div class="k">${nome} ${anosDe(com, k)}</div><div class="v">${com.length ? fmt(v) : '—'}</div>
        <div class="bl-pct">${com.length ? `${nf(fatia, fatia < 10 ? 1 : 0)}% do mundo` : 'sem dado'}</div>
        ${sem ? `<div class="bl-sem">${sem} de ${total} membros sem dado</div>` : ''}</div>`;
    };
    const fontes = [b.fonte, ...(b.outrasFontes || [])].map(f => `<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.nome)}</a>`).join(' · ');
    const nomes = [...membros].sort((x, y) => x.nome.localeCompare(y.nome, 'pt-BR'));
    return `<div class="bloco-card">
      <div class="p-head"><div><h2>${esc(b.nome)}</h2><div class="sub">${total} ${total === 1 ? 'membro' : 'membros'}${b.nomeCompleto ? ` · ${esc(b.nomeCompleto)}` : ''}</div></div>
        <button type="button" class="p-close" data-bloco-limpar title="Tirar o destaque do bloco" aria-label="Tirar o destaque do bloco">✕</button></div>
      <div class="tiles bl-tiles">${soma('gdp', usd, 'PIB nominal')}${soma('pop', popFmt, 'População')}</div>
      <div class="sub2">«Mundo» é a soma dos ${D.paises.length} países do Atlas que têm o dado. Só membros plenos entram na soma.</div>
      ${b.nota ? `<div class="sub2 bl-nota">${esc(b.nota)}</div>` : ''}
      ${b.obs ? `<div class="sub2">${esc(b.obs)}</div>` : ''}
      <div class="sec"><h3>Membros no mapa</h3><div class="chips">${nomes.map(p => `<button type="button" data-sel="${p.a2}">${esc(p.nome)}</button>`).join('')}</div>
        ${fora.length ? `<div class="sub2">Fora do mapa do Atlas (sem dados): ${fora.map(esc).join(', ')}.</div>` : ''}</div>
      <div class="sub2 bl-fonte">Fonte: ${fontes} · conferido em ${esc(b.conferidoEm.split('-').reverse().join('/'))}</div>
      <button type="button" class="btn" data-bloco-limpar>Limpar destaque do bloco</button>
    </div>`;
  }

  const headHTML = (nome, a2, sub) => `<div class="p-head">
      ${a2 ? `<img src="https://flagcdn.com/w80/${a2.toLowerCase()}.png" alt="" onerror="this.remove()">` : ''}
      <div><h2>${esc(nome)}</h2><div class="sub">${esc(sub)}</div></div>
      ${a2 && byA2.has(a2) ? favPaisHTML(byA2.get(a2), 'fav-head') : ''}
      ${mobile.matches ? '' : '<button type="button" class="p-close" data-close title="Fechar (Esc)" aria-label="Fechar">✕</button>'}</div>${a2 && byA2.has(a2) ? FAV_PAIS_AVISO : ''}`;

  const semDado = (nome, extra = '') => `<div class="meter"><div class="meter-top"><span class="name">${esc(nome)}${extra}</span><span class="val muted">sem dado</span></div></div>`;
  const meterDiv = (nome, valTxt, v, polos, ano, extra = '') => v == null ? semDado(nome, extra) : `<div class="meter">
      <div class="meter-top"><span class="name">${esc(nome)} ${ano || ''}${extra}</span><span class="val">${esc(valTxt)}</span></div>
      <div class="track div"><span class="mark" style="left:${((v + 1) / 2 * 100).toFixed(1)}%"></span></div>
      <div class="poles"><span>${esc(polos[0])}</span><span>${esc(polos[1])}</span></div></div>`;

  /* Parceiros: os mesmos das setas do país no globo (todos os que o data.js guarda por sentido). O nome abre o país;
     o valor abre a rota (o mesmo painel do toque na seta). */
  const parceiros = (titulo, arr, cls, seta, p) => !arr || !arr.length ? '' : `<div class="sec"><h3>${esc(titulo)} ${arr[0].espelho ? '<span class="yr">declarado pelos parceiros</span>' : yr(p, 'parc')}${q('parceiros')}</h3><ul class="flows">${arr.slice(0, PARC_MAX).map(x => {
      const o = byA2.get(x.a2); if (!o) return '';
      const [de, para] = cls === 'out' ? [p, o] : [o, p];
      return `<li><span class="dir ${cls}">${seta}</span><button type="button" class="lnk" data-sel="${o.a2}">${esc(o.nome)}</button><button type="button" class="lnk num rota-lnk" data-rota="${de.a2}-${para.a2}" data-setas="${p.a2}" title="Ver a rota" aria-label="Ver a rota ${esc(de.nome)} para ${esc(para.nome)}: ${usd(x.v)}">${usd(x.v)} <span aria-hidden="true">›</span></button></li>`;
    }).join('')}</ul></div>`;
  const rotasNota = p => !(p.parcExp || p.parcImp) ? ''
    : `<p class="sub2 rotas-nota">${mobile.matches ? 'Toque' : 'Clique'} no valor para abrir a rota: quem declarou, o ano, a parte nas exportações da origem e o que passa nela. As mesmas rotas aparecem como setas no globo.${q('rotas')}</p>`;

  const FOSSEIS = [['oil', 'Petróleo'], ['gas', 'Gás natural'], ['coal', 'Carvão']];
  function energiaHTML(p) {
    const e = p.en, c = p.comb;
    let h = '';
    if (e) {
      // produção e consumo dos três combustíveis na mesma escala, para dar a noção de tamanho
      const maxE = Math.max(...FOSSEIS.flatMap(([k]) => e[k] ? [e[k].p || 0, e[k].c || 0] : [0]));
      const bar = (lbl, v, cor) => v == null ? '' : `<div class="hbar"><span class="lbl">${lbl}</span><span><span class="bar" style="display:block;width:${(v / maxE * 100).toFixed(1)}%;background:${cor}"></span></span><span class="num">${mtep(v)}</span></div>`;
      const fosseis = FOSSEIS.map(([k, nome]) => {
        const x = e[k];
        if (!x || !(Math.max(x.p || 0, x.c || 0) >= maxE * 0.01)) return '';   // combustível irrelevante para o país
        const sit = x.p != null && x.c > 0 ? autoFmt(x.p / x.c) : x.p != null ? 'sem dado de consumo' : 'sem dado de produção';
        const obs = [x.mundo >= 0.5 ? `${nf(x.mundo, 1)}% da produção mundial` : '',
          x.pVelho ? `produção de ${x.pAno}, último dado disponível` : ''].filter(Boolean).join(' · ');
        return `<div class="en-fuel"><div class="meter-top"><span class="name">${nome} <span class="yr">${x.cAno || x.pAno}</span></span><span class="val">${sit}</span></div>
          ${bar('Produção', x.p, 'var(--flow-out)')}${bar('Consumo', x.c, 'var(--flow-in)')}${obs ? `<div class="sub2">${obs}</div>` : ''}</div>`;
      }).join('');
      if (fosseis) h += `<div class="sec"><h3>Energia: petróleo, gás e carvão${q('fosseis')}</h3>${fosseis}
        ${e.pc ? `<div class="saldo">Energia consumida por pessoa: <b>${nf(e.pc)} kWh</b> por ano <span class="yr">${e.pcAno}</span>${q('pc')}</div>` : ''}</div>`;
    }
    if (c) {
      const partes = [c.xPct != null ? `<b>${nf(c.xPct, c.xPct < 10 ? 1 : 0)}%</b> das exportações` : '', c.mPct != null ? `<b>${nf(c.mPct, c.mPct < 10 ? 1 : 0)}%</b> das importações` : ''].filter(Boolean).join(' e ');
      h += `<div class="sec"><h3>Combustíveis no comércio exterior ${yr(p, 'comb')}${q('comb')}</h3>
        <div class="saldo">Petróleo, gás e carvão são ${partes} de bens.</div>
        ${c.saldo != null ? `<div class="saldo">Saldo estimado: <b>${signedUsd(c.saldo)}</b> (${c.saldo >= 0 ? 'exportador líquido' : 'importador líquido'})</div>` : ''}</div>`;
    }
    if (e && e.elec && e.elec.mix.length) {
      const top = e.elec.mix.slice(0, 5);
      h += `<div class="sec"><h3>De onde vem a eletricidade <span class="yr">${e.elec.ano}</span>${q('elec')}</h3>${top.map(x =>
        `<div class="hbar wide"><span class="lbl">${esc(x.nome)}</span><span><span class="bar" style="display:block;width:${Math.max(2, x.pct / top[0].pct * 100).toFixed(1)}%;background:var(--accent)"></span></span><span class="num">${nf(x.pct, x.pct < 10 ? 1 : 0)}%</span></div>`).join('')}
        <div class="saldo">Baixo carbono (nuclear + renováveis): <b>${e.elec.limpa}%</b></div></div>`;
    }
    return h;
  }

  /* Minerais críticos e chips: só as etapas em que o país está na lista dos maiores, com posição, participação, ano e fonte.
     A lógica abaixo de 10 nm é outra série (outro ano e outro recorte) e fica separada. País fora de tudo fica sem a seção. */
  function mineraisHTML(p) {
    const linha = (nome, valor, det, s) => `<div class="mn-linha"><span class="mn-nome">${nome}</span><span class="mn-v">${valor}</span>
      <small>${det}<span class="yr">${s.ano}</span> ${esc(siglas(s))}</small></div>`;
    const naLista = LAYERS.filter(l => l.lista && l.get(p) != null);
    const mins = naLista.filter(l => l.mineral).map(l => linha(esc(l.nome), `<b>${esc(l.fmt(l.get(p)))}</b> do mundo`, `${esc(posNaLista(l, p.a2))} · `, l.lista)).join('');
    const fab = naLista.find(l => l.id === 'chips');
    const av = MN.chips && MN.chips.avancados, xa = av && av.paises.find(x => x.a2 === p.a2);
    if (!mins && !fab && !xa) return '';
    let chips = '';
    if (fab) chips += linha(`Fabricação de chips${q('chips')}`, `<b>cerca de ${esc(fab.fmt(fab.get(p)))}</b> da capacidade`, `${esc(posNaLista(fab, p.a2))} · `, fab.lista);
    // a fonte registra zero para os EUA nesta série: aqui o 0% é dado, não ausência
    if (xa) chips += linha(`Lógica abaixo de 10 nm${fab ? '' : q('chips')}`, `<b>${nf(xa.part * 100)}%</b> da capacidade`, `série à parte, só de chips avançados${xa.part === 0 ? ' · a fonte registra zero' : ''} · `, av);
    return `<div class="sec mn"><h3>Minerais críticos e chips${q('minerais')}</h3>${mins}${chips ? `<div class="mn-chips">${chips}</div>` : ''}
      <div class="sub2">Só aparecem as etapas em que o país está entre os maiores listados pela fonte. Fora delas, a fonte não detalha o país, o que não quer dizer zero.</div></div>`;
  }

  // Por que um país não tem posição no espectro político, e de quando é a base usada quando tem.
  const semEspectro = p => !p.gov?.chefe ? 'Chefe de governo não confirmado no Atlas.'
    : p.gov.semPartido ? 'O governante não tem filiação partidária.'
    : !p.gov.partido ? 'Filiação partidária do governante não confirmada no Atlas.'
    : `O partido (${p.gov.partido}) não tem posição nas bases usadas.`;
  const fonteGovernoHTML = f => `<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.nome)}</a> · lida em ${esc(f.lidaEm.split('-').reverse().join('/'))}`;
  // o Global Party Survey já traz o ano no nome; nas outras bases a idade do dado é dita ao lado
  const idadeBase = base => /^Wikidata/.test(base || '') ? (D.meta.wikidataEm ? ` · classificação que constava no Wikidata em ${D.meta.wikidataEm.split('-').reverse().join('/')}` : '')
    : base === 'ParlGov' ? ' · posição única por partido, sem ano na base' : '';

  /* --------------------------------------------- séries históricas (perfil)
     Um gráfico de linha pequeno por indicador, em SVG escrito aqui (sem biblioteca), de 2000 até o ano do cartão.
     O último ponto é o mesmo número do cartão. Ano sem dado fica em branco na linha (nunca zero). O eixo vertical
     começa no zero, para não exagerar a variação. Inflação acima de 100% ao ano em algum ano: escala logarítmica,
     senão a hiperinflação (Zimbábue 2008, Venezuela 2018) achata todos os outros anos. */
  const SERIES = [
    { k: 'gdp', nome: 'PIB nominal', un: 'US$ correntes', fmt: usd, fonte: s => s.fmi ? 'FMI, WEO (via DBnomics)' : 'Banco Mundial (WDI)' },
    { k: 'gdppc', nome: 'PIB per capita', un: 'US$ correntes por pessoa', fmt: usdPc, fonte: () => 'Banco Mundial (WDI)' },
    { k: 'infl', nome: 'Inflação', un: '% ao ano', fmt: pct1, log: 100, fonte: () => fonteWEO() },
    { k: 'divida', nome: 'Dívida pública', un: '% do PIB', fmt: pct1, fonte: () => fonteWEO() },
    { k: 'desemp', nome: 'Desemprego', un: '% da força de trabalho', fmt: desempFmt, fonte: () => fonteWEO() },
    { k: 'milPct', nome: 'Gasto militar', un: '% do PIB', fmt: pct1, fonte: () => 'SIPRI, via Banco Mundial' },
  ];
  const SERIE_DEF = Object.fromEntries(SERIES.map(d => [d.k, d]));
  // a regra "só anos realizados" já está dita na fonte da seção Macroeconomia; aqui, só a edição
  const fonteWEO = () => `FMI, WEO${D.meta.weo ? ` (${D.meta.weo.edicao})` : ''}`;
  const SV_W = 100, SV_H = 40, SV_PAD = 3;   // caixa do SVG (esticada na largura do cartão; a linha não engrossa)
  // Posição de cada ponto na caixa do SVG (x de 0 a 100, y de cima para baixo); null nos anos sem dado.
  function serieGeo(s, d) {
    const vals = s.v.filter(v => v != null);
    const log = d.log != null && Math.max(...vals) > d.log;
    const t = v => log ? Math.sign(v) * Math.log10(1 + Math.abs(v)) : v;
    const lo = Math.min(0, ...vals.map(t)), hi = Math.max(0, ...vals.map(t)), span = hi - lo || 1;
    const n = s.v.length;
    const y = v => SV_PAD + (hi - t(v)) / span * (SV_H - 2 * SV_PAD);
    return { log, zero: y(0), pts: s.v.map((v, i) => v == null ? null : [n > 1 ? i / (n - 1) * SV_W : SV_W / 2, y(v)]) };
  }
  function serieHTML(p, d) {
    const s = p.serie && p.serie[d.k];
    if (!s) return '';
    const g = serieGeo(s, d), fim = s.ini + s.v.length - 1;
    let linha = '', solto = '';   // linha contínua por trechos; ano com dado entre dois sem dado vira um ponto
    g.pts.forEach((pt, i) => {
      if (!pt) return;
      const xy = `${pt[0].toFixed(2)} ${pt[1].toFixed(2)}`;
      const antes = g.pts[i - 1], depois = g.pts[i + 1];
      if (!antes && !depois) solto += `M${xy}h0.01`;
      else linha += `${antes ? 'L' : 'M'}${xy}`;
    });
    const temLacuna = s.v.includes(null);
    const rotulo = `${d.nome} de ${s.ini} a ${fim}: de ${d.fmt(s.v[0])} em ${s.ini} a ${d.fmt(s.v.at(-1))} em ${fim}${temLacuna ? ', com anos sem dado' : ''}${g.log ? ', em escala logarítmica' : ''}.`;
    const [ux, uy] = g.pts.at(-1);
    return `<figure class="serie" data-serie="${d.k}">
        <div class="serie-nome">${esc(d.nome)}</div>
        <div class="serie-un">${esc(d.un)}${g.log ? ' · escala logarítmica' : ''}</div>
        <div class="serie-val"><b>${esc(d.fmt(s.v.at(-1)))}</b> <span class="yr">${fim}</span></div>
        <div class="serie-plot" tabindex="0" role="img" aria-label="${esc(rotulo)}">
          <svg viewBox="0 0 ${SV_W} ${SV_H}" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path class="serie-zero" d="M0 ${g.zero.toFixed(2)}H${SV_W}" vector-effect="non-scaling-stroke"/>
            ${linha ? `<path class="serie-linha" d="${linha}" vector-effect="non-scaling-stroke"/>` : ''}
            ${solto ? `<path class="serie-solto" d="${solto}" vector-effect="non-scaling-stroke"/>` : ''}
          </svg>
          <span class="serie-guia" hidden></span>
          <span class="serie-ponto" style="left:${ux.toFixed(2)}%;top:${(uy / SV_H * 100).toFixed(2)}%"></span>
        </div>
        <div class="serie-anos" aria-hidden="true"><span>${s.ini}</span><span>${fim}</span></div>
        <figcaption class="serie-fonte">${esc(d.fonte(s))}</figcaption>
      </figure>`;
  }
  function seriesHTML(p) {
    const graficos = SERIES.map(d => serieHTML(p, d)).join('');
    if (!graficos) return '';
    const dica = mobile.matches ? 'Toque no gráfico ou arraste o dedo de lado para ver cada ano.' : 'Passe o mouse sobre o gráfico (ou use as setas do teclado) para ver cada ano.';
    return `<div class="sec series-sec"><h3>Evolução desde 2000</h3>
        <div class="series">${graficos}</div><div class="sr-only serie-aviso" aria-live="polite"></div>
        <div class="sub2">${dica} Só anos já encerrados, sem projeção; ano sem dado fica em branco na linha. O último ponto é o mesmo valor mostrado no perfil.</div></div>`;
  }
  // Mostra o ano i do gráfico (null = volta ao padrão: o último ano, sem a linha-guia).
  // aviso: só no teclado a leitura é anunciada; no arraste ela mudaria a cada pixel
  function serieMostrar(plot, i, aviso = false) {
    const fig = plot.closest('.serie'), d = fig && SERIE_DEF[fig.dataset.serie], p = state.sel && state.sel.p;
    const s = d && p && p.serie && p.serie[d.k];
    if (!s) return;
    const g = serieGeo(s, d), ult = s.v.length - 1, ativo = i != null;
    if (!ativo) i = ult;
    if (String(i) === plot.dataset.i && ativo === (plot.dataset.ativo === '1')) return;
    plot.dataset.i = i; plot.dataset.ativo = ativo ? '1' : '';
    const [x, y] = g.pts[i];
    const guia = plot.querySelector('.serie-guia'), ponto = plot.querySelector('.serie-ponto');
    guia.hidden = !ativo; guia.style.left = `${x.toFixed(2)}%`;
    ponto.style.left = `${x.toFixed(2)}%`; ponto.style.top = `${(y / SV_H * 100).toFixed(2)}%`;
    const val = fig.querySelector('.serie-val');
    // teclado: uma região só para leitor de tela anuncia o ano escolhido
    const avisoEl = aviso && fig.closest('.sec') && fig.closest('.sec').querySelector('.serie-aviso');
    if (avisoEl) avisoEl.textContent = `${d.nome || ''} ${s.ini + i}: ${d.fmt(s.v[i])}`;
    val.innerHTML = `<b>${esc(d.fmt(s.v[i]))}</b> <span class="yr">${s.ini + i}</span>`;
  }
  // Ano com dado mais perto da posição x (fração da largura, de 0 a 1).
  function serieIndice(plot, fx) {
    const fig = plot.closest('.serie'), p = state.sel && state.sel.p, s = p && p.serie && p.serie[fig.dataset.serie];
    if (!s) return null;
    const n = s.v.length, alvo = Math.round(clamp(fx, 0, 1) * (n - 1));
    for (let dist = 0; dist < n; dist++) for (const j of [alvo - dist, alvo + dist]) if (j >= 0 && j < n && s.v[j] != null) return j;
    return null;
  }
  const seriePlot = e => e.target.closest && e.target.closest('#right .serie-plot');
  const serieNoPonteiro = e => {
    const plot = seriePlot(e); if (!plot) return;
    const r = plot.getBoundingClientRect();
    const i = serieIndice(plot, (e.clientX - r.left) / r.width);
    if (i != null) serieMostrar(plot, i);
  };
  // O toque só arrasta na horizontal (touch-action: pan-y no CSS): a rolagem vertical continua com o navegador.
  $('#right').addEventListener('pointerdown', serieNoPonteiro);
  $('#right').addEventListener('pointermove', serieNoPonteiro);
  // Mouse que sai do gráfico, ou toque que virou rolagem: volta ao último ano. Toque que termina deixa o ano à vista.
  $('#right').addEventListener('pointerout', e => {
    const plot = seriePlot(e);
    if (plot && e.pointerType === 'mouse' && !plot.contains(e.relatedTarget)) serieMostrar(plot, null);
  });
  $('#right').addEventListener('pointercancel', e => { const plot = seriePlot(e); if (plot) serieMostrar(plot, null); });
  $('#right').addEventListener('focusout', e => { const plot = seriePlot(e); if (plot) serieMostrar(plot, null); });
  // Teclado: setas andam entre os anos com dado; Home e End vão ao primeiro e ao último.
  $('#right').addEventListener('keydown', e => {
    const plot = seriePlot(e);
    if (!plot || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const p = state.sel && state.sel.p, s = p && p.serie && p.serie[plot.closest('.serie').dataset.serie];
    if (!s) return;
    e.preventDefault();
    const n = s.v.length, passo = e.key === 'ArrowLeft' || e.key === 'End' ? -1 : 1;
    let i = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : Number(plot.dataset.i ?? n - 1) + passo;
    while (i >= 0 && i < n && s.v[i] == null) i += e.key === 'Home' ? 1 : passo;
    if (i >= 0 && i < n) serieMostrar(plot, i, true);
  });

  /* ------------------------------------------------ mais recente (A-35)
     O último dado divulgado de cada indicador, só no perfil (p.rec, hoje Brasil, EUA, China e União Europeia).
     O mapa, o ranking e o comparador continuam com o ano fechado (p.infl, p.juros etc.) e nunca leem p.rec.
     Uma linha por indicador: rótulo e valor; período e órgão (link para a página da fonte); recorte, se houver. */
  const MES_ABR = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const recMes = s => `${MES_ABR[Number(s.slice(5, 7)) - 1]}/${s.slice(0, 4)}`;
  const recTri = s => `${s.slice(-1)}º tri`;
  const recPeriodo = r => r.tipoPeriodo === 'decisão' ? `decisão de ${r.periodo.split('-').reverse().join('/')}`
    : r.tipoPeriodo === 'trimestre' ? `${recTri(r.periodo)}/${r.periodo.slice(0, 4)}`
    : r.tipoPeriodo === 'trimestre móvel' ? `trimestre até ${recMes(r.periodo)}`
    : recMes(r.periodo);
  const REC = {
    juros: { nome: () => 'Juros básicos', fmt: r => r.min != null ? `${nf(r.min, 2)}% a ${nf(r.valor, 2)}% ao ano` : `${nf(r.valor, 2)}% ao ano` },
    infl: { nome: () => 'Inflação em 12 meses', fmt: r => `${nf(r.valor, 2)}%` },
    desemp: { nome: () => 'Desemprego', fmt: r => `${nf(r.valor, 1)}%` },
    // o PIB recente é crescimento real, não o PIB nominal do cartão: o rótulo diz a base da comparação
    pib: { nome: r => `PIB: crescimento real sobre o ${recTri(r.periodo)} de ${Number(r.periodo.slice(0, 4)) - 1}`, fmt: r => `${nf(r.valor, 2)}%` },
    divida: { nome: () => 'Dívida pública', fmt: r => `${nf(r.valor, 1)}% do PIB` },
  };
  // marca da fonte: e = prévia (inflação do Eurostat no fim do mês) ou estimativa; p = provisório
  const recMarca = (k, m) => [...(m || '')].map(c => c === 'e' ? (k === 'infl' ? 'prévia' : 'estimativa') : c === 'p' ? 'provisório' : '').filter(Boolean).map(t => `(${t})`).join(' ');
  function recenteHTML(p) {
    const ks = Object.keys(REC).filter(k => p.rec && p.rec[k]);
    if (!ks.length) return '';
    // cada valor guarda a própria data de leitura: no cabeçalho vai a do país (ou o intervalo), e a linha lida antes ganha a sua
    const br = d => d.split('-').reverse().join('/');
    const datas = ks.map(k => p.rec[k].lidoEm).filter(Boolean).sort();
    const lido = datas.at(-1), desde = datas[0];
    const linhas = ks.map(k => {
      const r = p.rec[k], marca = recMarca(k, r.marca);
      return `<li class="rec-linha">
          <div class="rec-top"><span class="rec-rot">${esc(r.rotulo || REC[k].nome(r))}</span>
            <span class="rec-val"><b>${esc(REC[k].fmt(r))}</b>${marca ? ` <span class="rec-marca">${esc(marca)}</span>` : ''}</span></div>
          <div class="rec-meta">${esc(recPeriodo(r))} · <a href="${esc(r.url)}" target="_blank" rel="noopener" title="${esc(r.fonte)}">${esc(r.orgao)}</a>${r.lidoEm && r.lidoEm !== lido ? ` · lido em ${esc(br(r.lidoEm))}` : ''}</div>
          ${r.obs ? `<small class="rec-obs">${esc(r.obs)}</small>` : ''}
        </li>`;
    }).join('');
    return `<div class="rec">
        <h4 class="rec-tit">Mais recente${q('rec')}</h4>
        <div class="rec-sub">Último dado divulgado${!lido ? '' : desde !== lido ? `, lido entre ${esc(br(desde))} e ${esc(br(lido))}` : `, lido em ${esc(br(lido))}`}. O mapa e o ranking usam o ano fechado.</div>
        <ul class="rec-lista">${linhas}</ul></div>`;
  }

  function perfilHTML(p, porAba = false) {
    const tile = (k, v, key, rec) => rec
      ? `<div class="tile"><div class="k">${k} <span class="k-sel"><span class="yr">${esc(rec.selo)}</span>${q('rec')}</span></div><div class="v">${v}${rec.marca ? ` <span class="rec-marca">${esc(rec.marca)}</span>` : ''}</div>${rec.fechado ? `<div class="fech">${esc(rec.fechado)}</div>` : ''}</div>`
      : `<div class="tile"><div class="k">${k} ${yr(p, key)}${q(key)}</div><div class="v">${v}</div></div>`;
    const maxT = Math.max(p.exp || 0, p.imp || 0) || 1;
    const hbar = (lbl, v, cor) => v == null ? '' : `<div class="hbar"><span class="lbl">${lbl}</span><span><span class="bar" style="display:block;width:${(v / maxT * 100).toFixed(1)}%;background:${cor}"></span></span><span class="num">${usd(v)}</span></div>`;

    let pol = '';
    if (p.gov && (p.gov.chefe || p.gov.partido)) {
      const g = p.gov;
      const obs = g.partidoManual ? 'partido de sustentação (curadoria manual)' : g.exPartido ? 'partido anterior do governante' : '';
      const partido = g.partido || (g.semPartido ? 'sem partido' : '');
      pol += `<div class="gov">${esc(g.chefe || g.partido)}${g.chefe && partido ? ` <small>· ${esc(partido)}</small>` : ''}${q('gov')}
        <small class="cargo">${esc(g.cargo || '')}${obs ? ` · ${obs}` : ''}</small>
        ${g.fonte ? `<small class="cargo">${fonteGovernoHTML(g.fonte)}</small>` : ''}
        ${g.fontePartido ? `<small class="cargo">Filiação · ${fonteGovernoHTML(g.fontePartido)}</small>` : ''}
        ${g.poderDeFato ? `<small class="poder">Poder de fato · ${esc(g.poderDeFato.descricao)}</small>
          <small class="cargo">${fonteGovernoHTML(g.poderDeFato.fonte)}</small>` : ''}</div>`;
    }
    if (!p.regime) pol += semDado('Regime político', q('regime'));
    else pol += `<div class="kv regime"><i style="background:${escalas().regime[p.regime]}"></i><span>Regime político: <b>${esc(p.regime)}</b> ${yr(p, 'regime')}${q('regime')}</span></div>`;
    if (p.dem == null) pol += semDado('Índice de democracia eleitoral', q('dem'));
    else pol += `<div class="meter"><div class="meter-top"><span class="name">Índice de democracia eleitoral ${yr(p, 'dem')}${q('dem')}</span>
          <span class="val">${esc(demFmt(p.dem))}</span></div>
        <div class="track"><span class="fill" style="width:${(p.dem * 100).toFixed(0)}%;background:${escalas().seq[3]}"></span></div></div>`;   // a cor do meio da escala da camada (no Escuro, o mesmo azul de destaque)
    pol += meterDiv('Espectro político', p.pol == null ? '' : polLabel(p.pol), p.pol, ['Esquerda', 'Direita'], '', q('pol'));
    if (p.pol == null) pol += `<div class="sub2 porque">${esc(semEspectro(p))}</div>`;
    if (p.pol != null) {
      // as duas dimensões que compõem o índice, quando a fonte é uma pesquisa com especialistas
      const mini = (nome, v, neg, pos) => v == null ? '' : `<div class="mini"><span>${nome}</span>
        <div class="track sm div"><span class="mark" style="left:${((v + 1) / 2 * 100).toFixed(1)}%"></span></div>
        <span class="mini-v">${v < -0.2 ? neg : v > 0.2 ? pos : 'meio-termo'}</span></div>`;
      pol += `<div class="pol-det">${mini('Economia', p.gov.eco, 'mais Estado', 'mais mercado')}${mini('Costumes', p.gov.soc, 'liberal', 'conservador')}
        <div class="sub2">Fonte da posição do partido: ${esc(p.gov.base || '—')}${p.gov.n ? ` (${p.gov.n} especialistas no país)` : ''}${esc(idadeBase(p.gov.base))}${p.gov.eco != null || p.gov.soc != null ? q('dim') : ''}</div></div>`;
    }
    pol += meterDiv('Votos na ONU', p.alin == null ? '' : alinLabel(p.alin, p), p.alin, ['China', 'EUA'], yr(p, 'alin'), q('alin'));
    if (p.voto) pol += `<div class="sub2 voto">Votou igual aos EUA em <b>${p.voto.eua}%</b> das vezes e igual à China em <b>${p.voto.china}%</b>.</div>`;
    if (p.risco == null) pol += semDado('Risco de tensão política', q('risco'));
    else {
      const r = riscoInfo(p.risco);
      pol += `<div class="meter"><div class="meter-top"><span class="name">Risco de tensão política ${yr(p, 'risco')}${q('risco')}</span>
          <span class="val"><i style="background:${r.c}"></i>${r.t} · ${p.risco}/100</span></div>
        <div class="track"><span class="fill" style="width:${p.risco}%;background:${r.c}"></span></div></div>`;
    }
    for (const [k, nome] of GOV_Q) {
      if (p[k] == null) { pol += semDado(nome, q(k)); continue; }
      const g = govInfo(p[k]);
      pol += `<div class="meter"><div class="meter-top"><span class="name">${nome} ${yr(p, k)}${q(k)}</span>
          <span class="val"><i style="background:${g.c}"></i>${g.t} · ${p[k]}/100</span></div>
        <div class="track"><span class="fill" style="width:${p[k]}%;background:${g.c}"></span></div></div>`;
    }

    const conf = p.conf ? `<div class="sec"><h3>Violência organizada <span class="yr">${esc(D.meta.conflitosPeriodo)}</span>${q('conf')}</h3>
        <div class="kv"><i style="background:${p.conf.mortes >= 1000 ? STATUS.critical : STATUS.serious};border-radius:50%"></i>
        <span><b>${nf(p.conf.mortes)}</b> mortes em ${nf(p.conf.eventos)} eventos registrados</span></div>
        ${p.conf.principais.length ? `<div class="sub2">${p.conf.principais.map(x => esc(nomeUCDP(x))).join(' · ')}</div>` : ''}</div>` : '';

    let mil = '';
    if (p.mil != null || p.milPct != null) {
      // os dois números vêm de indicadores separados: se os anos forem diferentes, o do percentual aparece ao lado dele
      const anoPct = p.mil != null && p.ano.milPct !== p.ano.mil ? ` ${yr(p, 'milPct')}` : '';
      const pctTxt = p.milPct != null ? `<b>${pibPct(p.milPct)}</b>${anoPct}` : '';
      const txt = p.mil === 0 ? 'A fonte registra <b>gasto militar zero</b> no ano.'
        : p.mil != null ? `<b>${usd(p.mil)}</b> no ano${pctTxt ? `, o equivalente a ${pctTxt}` : ''}.`
        : `${pctTxt}.`;
      mil = `<div class="sec"><h3>Gasto militar ${yr(p, p.mil != null ? 'mil' : 'milPct')}${q('mil')}</h3>
        <div class="saldo">${txt}</div><div class="sub2">Fonte: SIPRI, via Banco Mundial</div></div>`;
    }

    const rel = p.rel ? `<div class="sec"><h3>Religião predominante ${yr(p, 'rel')}${q('rel')}</h3>
        <div class="kv"><i style="background:${REL_COR[p.rel]}"></i><span>${esc(p.rel)}</span></div>
        ${p.relDet ? `<div class="sub2">${esc(p.relDet)}</div>` : ''}</div>` : '';

    const bls = blocosDe(p);
    const blocos = bls.length ? `<div class="sec"><h3>Blocos e alianças</h3>
        <div class="chips">${bls.map(b => `<span>${esc(b.nome)}</span>`).join('')}</div></div>` : '';

    const emp = p.emp && p.emp.length ? `<div class="sec"><h3>Principais empresas <span class="yr">curadoria manual</span></h3>
        <div class="chips">${p.emp.map(e => `<span>${esc(e)}</span>`).join('')}</div></div>` : '';

    const trade = p.exp == null && p.imp == null ? '' : `<div class="sec"><h3>Comércio exterior de bens ${yr(p, 'exp')}${q('comercio')}</h3>
        ${hbar('Exportações', p.exp, 'var(--flow-out)')}${hbar('Importações', p.imp, 'var(--flow-in)')}
        ${p.saldo != null ? `<div class="saldo">Saldo: <b>${signedUsd(p.saldo)}</b> (${p.saldo >= 0 ? 'superávit' : 'déficit'})</div>` : ''}
        ${p.espelho ? '<div class="sub2">total estimado pela soma do que os parceiros declaram</div>' : ''}</div>`;

    const prod = p.prod && p.prod.length ? `<div class="sec"><h3>O que mais exporta ${yr(p, 'parc')}${q('prod')}</h3>${p.prod.map(x =>
        `<div class="hbar wide"><span class="lbl" title="${esc(x.nome)}">${esc(x.nome)}</span><span><span class="bar" style="display:block;width:${Math.max(2, x.pct / p.prod[0].pct * 100).toFixed(1)}%;background:var(--flow-out)"></span></span><span class="num">${x.pct}%</span></div>`).join('')}</div>` : '';

    const numeros = `<div class="tiles">
        ${tile('PIB nominal', usd(p.gdp), 'gdp')}${tile('PIB per capita', usdPc(p.gdppc), 'gdppc')}
        ${tile('Valor da bolsa', usd(p.mcap), 'mcap')}${tile('População', popFmt(p.pop), 'pop')}
      </div>`;
    // Inflação, juros, dívida e desemprego: mesmos cartões dos números acima, com a fonte de cada um logo abaixo
    // A-36: com dado recente do mesmo recorte (sem `rotulo`), o cartão mostra o último dado divulgado e, menor, o ano fechado
    let trocou = false;
    const macroT = (nome, k, fmt) => {
      const r = p.rec && p.rec[k];
      if (!r || r.rotulo) return tile(nome, p[k] == null ? '—' : esc(fmt(p[k])), k);
      trocou = true;
      // selo curto: trimestre ("3º tri/2026"), trimestre móvel da PNAD ("ago–out/2026") ou mês
      const m = Number(r.periodo.slice(5, 7));
      const selo = r.tipoPeriodo === 'trimestre' ? `${recTri(r.periodo)}/${r.periodo.slice(0, 4)}`
        : r.tipoPeriodo === 'trimestre móvel' ? `${MES_ABR[(m + 9) % 12]}–${recMes(r.periodo)}` : recMes(r.periodo);
      // a inflação recente é acumulada em 12 meses, não a do mês do selo
      const marca = [k === 'infl' ? 'em 12 meses' : '', recMarca(k, r.marca)].filter(Boolean).join(' ');
      return tile(nome, esc(REC[k].fmt(r)), k, { selo, marca,
        fechado: p[k] != null && p.ano[k] ? `${p.ano[k]}: ${fmt(p[k])}` : '' });
    };
    const fonteJuros = { BIS: 'Juros: taxa no fim do ano, do BIS (Banco de Compensações Internacionais).', BCE: 'Juros: taxa do Banco Central Europeu no fim do ano, que vale para toda a zona do euro (via BIS).',
      FMI: 'Juros: taxa no fim do ano, do FMI (Monetary and Financial Statistics).' }[p.jurosF];
    const fontesMacro = [
      ['infl', 'divida', 'desemp'].some(k => p[k] != null) ? `Inflação, dívida e desemprego: FMI, World Economic Outlook${D.meta.weo ? ` (${esc(D.meta.weo.edicao)})` : ''}, só anos com dado realizado.` : '',
      p.juros != null && fonteJuros ? esc(fonteJuros) : ''].filter(Boolean);
    const tilesMacro = [macroT('Inflação', 'infl', inflFmt), macroT('Taxa básica de juros', 'juros', jurosFmt),
      macroT('Dívida pública', 'divida', pibPct), macroT('Desemprego', 'desemp', desempFmt)].join('');
    if (trocou) fontesMacro.push('Nos cartões com mês ou trimestre no selo, o número grande é o último dado divulgado (fontes em "Mais recente"); a linha menor, com o ano, é o ano fechado das fontes acima, o mesmo do mapa, do ranking e do comparador.');
    const macro = `<div class="sec"><h3>Macroeconomia</h3><div class="tiles">
        ${tilesMacro}
      </div><div class="sub2">${fontesMacro.join(' ') || 'As fontes do Atlas não trazem estes indicadores para este país.'}</div>${recenteHTML(p)}</div>`;
    const series = seriesHTML(p);   // evolução desde 2000 dos números acima
    const politica = `<div class="sec"><h3>Política</h3>${pol}</div>`, energia = energiaHTML(p), minerais = mineraisHTML(p);
    const exporta = parceiros('Para onde exporta', p.parcExp, 'out', '→', p), importa = parceiros('De onde importa', p.parcImp, 'in', '←', p) + rotasNota(p);
    const nota = `<p class="note">Dados públicos, coletados em ${esc(D.meta.geradoEm.split('-').reverse().join('/'))}. O ano de cada número aparece ao lado. Veja "Fontes".</p>`;
    // celular: as mesmas seções, soltas, para a página do país distribuir pelas abas (paisCelularHTML)
    const destaque = destaqueHTML(p);   // A-55: a camada do globo vem primeiro
    if (porAba) return { destaque, numeros, macro, series, blocos, emp, politica, conf, mil, energia, rel, trade, prod, minerais, exporta, importa, nota };

    return `
      ${destaque}
      ${numeros}
      ${macro}
      ${series}
      ${blocos}
      ${politica}
      ${conf}${mil}${energia}${rel}${emp}${trade}${prod}${minerais}
      ${exporta}
      ${importa}
      <div class="acoes">
        <button type="button" class="btn" data-tab="comparar">Comparar com outro país</button>
        <button type="button" class="btn" data-cartao>Gerar cartão</button>
        <p class="cartao-msg" data-cartao-msg role="status" hidden></p>
      </div>
      ${nota}`;
  }

  function compararHTML(a) {
    if (!state.cmp || state.cmp === a.a2 || !byA2.has(state.cmp)) state.cmp = a.a2 === 'US' ? 'CN' : 'US';
    const b = byA2.get(state.cmp);
    // Celular: sem lista de 172 opções. Ao tocar em "Trocar país", a aba mostra uma busca embutida (cmpBuscaHTML).
    if (mobile.matches && cmpEscolhendo === a.a2) return cmpBuscaHTML(a);
    const opts = D.paises.filter(p => p !== a).map(p => `<option value="${p.a2}"${p === b ? ' selected' : ''}>${esc(p.nome)}</option>`).join('');
    const metr = [
      ['PIB nominal', p => p.gdp, usd], ['PIB per capita', p => p.gdppc, usdPc], ['Valor da bolsa', p => p.mcap, usd],
      ['População', p => p.pop, popFmt], ['Exportações', p => p.exp, usd], ['Importações', p => p.imp, usd],
      // indicadores macro: cada valor leva o ano e a fonte, porque os países podem estar em anos diferentes
      ['Inflação', p => p.infl, pct1, p => `${p.ano.infl} · FMI`],
      ['Taxa básica de juros', p => p.juros, v => `${nf(v, 2)}%`, p => `${p.ano.juros} · ${p.jurosF}`],
      ['Dívida pública (% do PIB)', p => p.divida, pct1, p => `${p.ano.divida} · FMI`],
      ['Desemprego', p => p.desemp, desempFmt, p => `${p.ano.desemp} · FMI`],
      ['Índice de democracia eleitoral', p => p.dem, v => nf(v, 2)],
      ['Risco de tensão política', p => p.risco, v => `${v}/100`],
      ...GOV_Q.map(([k, nome]) => [nome, p => p[k], v => `${v}/100`]),
      ['Gasto militar', p => p.mil, usd], ['Gasto militar (% do PIB)', p => p.milPct, v => `${nf(v, v < 10 ? 1 : 0)}%`],
      ['Produção de petróleo', prodDe('oil'), mtep], ['Produção de gás natural', prodDe('gas'), mtep],
      ['Combustíveis nas exportações', p => p.comb ? p.comb.xPct : null, v => `${nf(v, v < 10 ? 1 : 0)}%`],
      ['Eletricidade de baixo carbono', limpaDe, v => `${v}%`],
    ];
    const line = (cls, v, max, fmt, nota) => `<div class="cmp-line ${cls}"><span>${v == null ? '' : `<span class="bar ${cls}" style="display:block;width:${Math.max(0, v / max * 100).toFixed(1)}%"></span>`}</span><span class="num">${v == null ? '—' : esc(fmt(v))}${v != null && nota ? `<small class="cmp-nota">${esc(nota)}</small>` : ''}</span></div>`;
    const lay = L();   // A-55: a camada do globo vem primeiro (cmpCamada) e sai da lista de baixo, sem repetir
    const rows = metr.filter(([nome]) => nome !== lay.nome).map(([nome, get, fmt, nota]) => {
      const va = get(a), vb = get(b), max = Math.max(va || 0, vb || 0) || 1;
      return `<div class="cmp-row"><div class="lbl">${esc(nome)}</div>${line('a', va, max, fmt, nota && va != null && nota(a))}${line('b', vb, max, fmt, nota && vb != null && nota(b))}</div>`;
    }).join('');
    const mark = (cls, v) => v == null ? '' : `<span class="mark ${cls}" style="left:${((v + 1) / 2 * 100).toFixed(1)}%"></span>`;
    const duo = (nome, key, polos, lab) => `<div class="meter">
      <div class="meter-top"><span class="name">${esc(nome)}</span></div>
      <div class="track">${mark('a', a[key])}${mark('b', b[key])}</div>
      <div class="poles"><span>${esc(polos[0])}</span><span>${esc(polos[1])}</span></div>
      <div class="duo-vals"><span><i style="background:var(--series-a)"></i>${a[key] == null ? 'sem dado' : esc(lab(a[key], a))}</span><span><i style="background:var(--series-b)"></i>${b[key] == null ? 'sem dado' : esc(lab(b[key], b))}</span></div></div>`;
    const regLine = (p, cor) => `<div class="kv" style="margin-top:4px"><i style="background:${cor};border-radius:50%"></i><span>${p.regime ? `${esc(p.regime)} ${yr(p, 'regime')}` : '<small>sem dado</small>'}</span></div>`;
    const relLine = (p, cor) => `<div class="kv" style="margin-top:4px"><i style="background:${cor};border-radius:50%"></i><span>${p.rel ? `${esc(p.rel)} <small>· ${esc(p.relDet || '')}</small>` : '<small>sem dado</small>'}</span></div>`;
    /* A-55: bloco da camada do globo, o primeiro da comparação. Cada país com valor, período, fonte e posição (os anos e as
       fontes podem diferir entre os dois). Barras só na escala em sequência; sem vencedor nem diferença calculada.
       Categoria e lista dizem a categoria ou a situação de cada um; Mapa sem indicador não tem bloco. */
    const DUO = { pol: ['Esquerda', 'Direita'], alin: ['China', 'EUA'] };   // os polos do medidor, como em duo()
    // ranking em outro indicador (state.rk): uma linha só, com a posição dos dois países
    const rk = rkOutro();
    const rkCmp = rk ? `<p class="sub2 cmp-rk">${esc(`Ranking em ${rk.nome}: ${a.nome} ${rkPos(a, rk)} · ${b.nome} ${rkPos(b, rk)}`)}</p>` : '';
    function cmpCamada() {
      if (lay.mapa) return rkCmp;   // Mapa sem indicador: sem bloco da camada, só a linha do ranking
      const barras = lay.tipo === 'seq';
      const max = Math.max(...[a, b].map(p => temValor(lay, p) ? lay.get(p) : 0), 0) || 1;
      const pais = (p, cls) => {
        const tem = temValor(lay, p), ano = tem ? anoCamada(lay, p) : lay.lista ? lay.lista.ano : null, pos = posCamada(lay, p);
        // sem dado (fora das listas): só o motivo, que já diz a fonte
        const meta = !tem && !lay.lista ? '' : [ano ? `${ano}${recCamada(lay, p) ? ', ano fechado' : ''}` : '', fonteCamada(lay, p),
          pos ? (lay.lista ? pos : `ranking: ${pos}`) : ''].filter(Boolean).join(' · ');
        const val = tem ? `<b>${esc(valorCamada(lay, p))}</b>`
          : `<span class="muted">${esc(lay.lista ? foraTexto(lay) : 'sem dado')}</span>`;
        const barra = barras && tem ? `<span class="cmp-cam-trilho" aria-hidden="true"><span class="bar ${cls}" style="width:${Math.max(0, lay.get(p) / max * 100).toFixed(1)}%"></span></span>` : '';
        return `<li class="cmp-cam-pais"><div class="cmp-cam-top"><i style="background:var(--series-${cls})" aria-hidden="true"></i>
            <span class="cmp-cam-nome">${esc(p.nome)}</span><span class="cmp-cam-v">${val}</span></div>${barra}
          ${meta ? `<small class="cmp-cam-meta">${esc(meta)}</small>` : ''}
          ${lay.id === 'rel' && p.relDet ? `<small class="cmp-cam-meta">Distribuição: ${esc(p.relDet)}</small>` : ''}
          ${!tem && !lay.lista ? `<small class="cmp-cam-meta">${esc(motivoSemDado(lay, p))}</small>` : ''}</li>`;
      };
      const d = DUO[lay.id];
      const trilho = d ? `<div class="track" aria-hidden="true">${mark('a', a[lay.id])}${mark('b', b[lay.id])}</div>
        <div class="poles" aria-hidden="true"><span>${esc(d[0])}</span><span>${esc(d[1])}</span></div>` : '';
      const fora = lay.lista ? `<p class="sub2">A fonte só lista os maiores e não detalha ${esc(lay.oQue)} dos demais países, o que não quer dizer zero.</p>` : '';
      const semRk = lay.tipo === 'cat' ? '<p class="sub2">Classificação por categoria, sem ranking.</p>' : '';
      return `<section class="sec cmp-camada" aria-labelledby="cmp-cam-tit"><h3 id="cmp-cam-tit">No mapa: ${esc(lay.nome)}${qCamada(lay)}</h3>
        ${trilho}<ul class="cmp-cam-lista">${pais(a, 'a')}${pais(b, 'b')}</ul>${fora}${semRk}${rkCmp}</section>`;
    }
    const cel = mobile.matches;
    const pick = cel
      ? `<div class="cmp-pick cmp-pick-cel">
        <div class="who"><i style="background:var(--series-a)"></i><span>${esc(a.nome)}</span></div>
        <span class="vs">vs</span>
        <div class="who"><i style="background:var(--series-b)"></i><span>${esc(b.nome)}</span></div>
        <button type="button" class="btn cmp-trocar" data-cmp-trocar>Trocar país</button>
      </div>`
      : `<div class="cmp-pick">
        <div class="who"><i style="background:var(--series-a)"></i><span>${esc(a.nome)}</span></div>
        <span class="vs">vs</span>
        <div class="who"><i style="background:var(--series-b)"></i><select id="cmp-b" aria-label="País para comparar">${opts}</select></div>
      </div>`;
    return `
      ${pick}
      ${cmpCamada()}
      <div class="cmp-tabela">${rows}</div>
      <div class="sec"><h3>Política</h3>
        ${lay.id === 'pol' ? '' : duo('Espectro político', 'pol', ['Esquerda', 'Direita'], polLabel)}
        ${lay.id === 'alin' ? '' : duo('Votos na ONU', 'alin', ['China', 'EUA'], alinLabel)}
      </div>
      ${lay.id === 'regime' ? '' : `<div class="sec"><h3>Regime político</h3>${regLine(a, 'var(--series-a)')}${regLine(b, 'var(--series-b)')}</div>`}
      ${lay.id === 'rel' ? '' : `<div class="sec"><h3>Religião predominante</h3>${relLine(a, 'var(--series-a)')}${relLine(b, 'var(--series-b)')}</div>`}
      <p class="note">${cel ? 'O traço (—) indica que as fontes não trazem o dado para o país.' : 'Barras na mesma escala dentro de cada indicador.'}</p>`;
  }

  // Celular: busca embutida na aba Comparar para escolher o segundo país (no lugar do <select> de 172 opções).
  // Sem digitar, lista todos em ordem alfabética; digitando, usa a mesma busca da tela Buscar. Escolher só troca state.cmp.
  let cmpEscolhendo = null;   // celular, aba Comparar: código do país A enquanto a busca do segundo país está aberta
  let cmpRolagem = 0;         // rolagem da aba antes de abrir a busca (volta ao cancelar ou escolher)
  let medidorFixo = null;     // celular: observa a altura do cabeçalho da página do país (variável --mp-fixo-alto)
  function cmpItensHTML(texto, a) {
    const q = texto.trim();
    const itens = q ? sugerir(q).filter(s => s.p !== a) : BUSCA.filter(it => it.p !== a).map(it => ({ p: it.p, ini: -1 }));
    if (!itens.length) return '<li class="cmp-busca-vazia">Nenhum país encontrado</li>';
    return itens.map(s => `<li><button type="button" data-cmp-escolher="${s.p.a2}">
      <img src="https://flagcdn.com/w80/${s.p.a2.toLowerCase()}.png" alt="" loading="lazy" onerror="this.remove()">
      <span>${q ? nomeDestacado(s) : esc(s.p.nome)}</span></button></li>`).join('');
  }
  function cmpBuscaHTML(a) {
    return `<div class="cmp-busca-top">
        <input type="search" id="cmp-busca-campo" placeholder="Buscar país para comparar com ${esc(a.nome)}" aria-label="Buscar país para comparar com ${esc(a.nome)}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go">
        <button type="button" class="btn" data-cmp-cancelar>Cancelar</button>
      </div>
      <ul class="cmp-busca-lista" id="cmp-busca-lista" aria-label="Países">${cmpItensHTML('', a)}</ul>`;
  }
  function cmpFecharBusca(escolhido) {
    cmpEscolhendo = null;
    if (escolhido) state.cmp = escolhido;
    renderRight();
    $('#right').scrollTop = cmpRolagem;
    if (escolhido) syncHash();
    $('#right [data-cmp-trocar]')?.focus({ preventScroll: true });
  }
  $('#right').addEventListener('click', e => {
    if (!mobile.matches) return;
    if (e.target.closest('[data-cmp-trocar]')) {
      if (!(state.sel && state.sel.p)) return;
      cmpRolagem = $('#right').scrollTop; cmpEscolhendo = state.sel.p.a2; renderRight();
      $('#cmp-busca-campo')?.focus();
    } else if (e.target.closest('[data-cmp-cancelar]')) cmpFecharBusca(null);
    else {
      const b = e.target.closest('[data-cmp-escolher]');
      if (b && byA2.has(b.dataset.cmpEscolher)) cmpFecharBusca(b.dataset.cmpEscolher);
    }
  });
  $('#right').addEventListener('input', e => {
    if (e.target.id !== 'cmp-busca-campo' || !(state.sel && state.sel.p)) return;
    $('#cmp-busca-lista').innerHTML = cmpItensHTML(e.target.value, state.sel.p);
  });
  $('#right').addEventListener('keydown', e => {
    if (!e.target.closest('.cmp-busca-top, .cmp-busca-lista')) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cmpFecharBusca(null); }   // não passa para o Esc global (voltar)
    else if (e.key === 'Enter' && e.target.id === 'cmp-busca-campo') {
      const primeiro = $('#cmp-busca-lista [data-cmp-escolher]');
      if (primeiro) { e.preventDefault(); cmpFecharBusca(primeiro.dataset.cmpEscolher); }
    }
  });

  /* Conteúdo do painel da zona de conflito. cartao: versão curta, no cartão do celular (o "?" e as notas ficam de fora).
     Só mostra o que está no data.js. Conflito da lista com números: conflitoHTML. Tensão sem contagem e zona por país:
     o painel simples, com o tipo, as mortes e os eventos (UCDP) ou o texto da curadoria, com período e fonte. */
  const fonteDe = o => D.meta.fontes.find(f => f.o === o) || null;
  const fonteLink = f => !f ? '' : f.u ? `<a href="${esc(f.u)}" target="_blank" rel="noopener">${esc(f.f)}</a>` : esc(f.f);
  /* Contexto da curadoria (A-42): a ficha de data/conflitos.json (c.ctx), em paráfrase das leituras do dono. Os números do
     painel continuam vindo da UCDP e do ACNUR; a ficha traz o contexto: causa, raízes, situação (com o autor e o ano da
     leitura), quem está envolvido segundo as leituras, recursos e rotas, e liga o conflito ao que o Atlas já mostra: o
     gargalo no globo (liga os gargalos e leva a câmera até ele) e a camada do mineral. Não repete as partes da UCDP, que
     o painel do conflito já mostra: as partes da ficha dizem quem é cada ator e o que quer, segundo as leituras. */
  const GARGALO = new Map(D.gargalos.map(g => [g.nome, g]));
  const nomeGargalo = g => g.desc.split(' — ')[0];   // "Estreito de Ormuz — ~20% do petróleo..." -> "Estreito de Ormuz"
  const noPais = n => `${{ do: 'no', da: 'na', dos: 'nos', das: 'nas' }[prepDe(n)] || 'em'} ${n}`;
  const desdeTxt = d => /^anos /.test(d) ? `desde os ${d}` : `desde ${d}`;
  // conflito que abre por inteiro no cartão do celular: o da lista com números ou com ficha de contexto (as tensões)
  const temCheio = z => !!z && (!!z.m12 || !!z.ctx);
  function contextoHTML(c) {
    const x = c.ctx;
    if (!x) return '';
    if (x.emPreparacao) {
      return `<div class="sec ctx"><h3>Contexto</h3>
        <p class="zona-curadoria"><span class="zona-marca">Contexto em preparação</span><span>A curadoria do Atlas ainda não tem leitura de referência para este conflito.</span></p></div>`;
    }
    const bloco = (rot, txt, extra = '') => txt ? `<h4 class="ctx-rot">${rot}${extra}</h4><p class="ctx-p">${esc(txt)}</p>` : '';
    const sit = x.situacao.map(s => {
      const p = s.pais && byA2.get(s.pais);
      return bloco(`Situação${p ? ` ${esc(noPais(p.nome))}` : ''} segundo ${esc(s.fonte)} (${esc(s.data)})`, s.texto);
    }).join('');
    const partes = x.partes.length ? `<h4 class="ctx-rot">Quem está envolvido, segundo as leituras</h4>
        <ul class="zona-partes conf-partes ctx-partes">${x.partes.map(p => `<li><b>${esc(p.nome)}</b><span>${esc(p.papel)}</span></li>`).join('')}</ul>` : '';
    const recursos = x.recursos.length ? `<h4 class="ctx-rot">Recursos e rotas</h4><p class="ctx-p">${esc(cap(x.recursos.join('; ')))}.</p>` : '';
    const links = [
      ...x.gargalos.map(n => GARGALO.get(n)).filter(Boolean).map(g =>
        `<button type="button" data-ctx-garg="${esc(g.nome)}" title="Mostra os gargalos marítimos no globo e leva a câmera até ${esc(nomeGargalo(g))}"><span class="muted">Gargalo</span> ${esc(nomeGargalo(g))}</button>`),
      ...x.minerais.map(m => LAYERS.find(l => l.mineral === m)).filter(Boolean).map(l =>
        `<button type="button" data-ctx-mineral="${esc(l.mineral)}" aria-pressed="${L().mineral === l.mineral}" title="Pinta o globo pela participação de cada país em ${esc(l.mineralNome.toLowerCase())}"><span class="muted">Mineral</span> ${esc(l.mineralNome)}</button>`),
    ];
    const ligados = links.length ? `<h4 class="ctx-rot">No Atlas</h4><div class="chips ctx-links">${links.join('')}</div>` : '';
    return `<div class="sec ctx"><h3>Contexto</h3>
        ${bloco('Causa', x.causa)}${bloco('Raízes', x.raizes.texto, x.raizes.desde ? ` <span class="yr">${esc(desdeTxt(x.raizes.desde))}</span>` : '')}${sit}${partes}${recursos}${ligados}
        ${x.lacuna ? `<p class="note">${esc(x.lacuna)}</p>` : ''}
        <p class="zona-fonte">Paráfrase da curadoria do Atlas a partir das leituras em “Para ler”.${c.m12 ? ' Os números deste painel vêm da UCDP e do ACNUR, não das leituras.' : ''}</p></div>`;
  }
  function leiturasHTML(c) {
    const l = (c.ctx && c.ctx.leituras) || [];
    if (!l.length) return '';
    return `<div class="sec"><h3>Para ler</h3><ul class="conf-desl ctx-leituras">${l.map(x => `<li><b>${x.url
      ? `<a href="${esc(x.url)}" target="_blank" rel="noopener"><cite>${esc(x.titulo)}</cite></a>` : `<cite>${esc(x.titulo)}</cite>`} <span class="yr">${x.ano}</span></b>
      <span>${esc(x.autor)}${x.capitulo ? ` · ${esc(x.capitulo)}` : ''}</span></li>`).join('')}</ul></div>`;
  }
  // Link da ficha para um gargalo: liga os gargalos no globo (o marcador que já existe) e leva a câmera até ele. O painel do
  // conflito fica aberto; no celular, o cartão aberto por inteiro recolhe, para o globo aparecer. Fica no link (sem=, detalhe=).
  function verGargalo(nome) {
    const g = GARGALO.get(nome);
    if (!g) return;
    if (mobile.matches && state.confCheio) { state.confCheio = null; renderCartao(); layoutGlobe(); $('#mobile-cartao [data-conf-cheio]')?.focus({ preventScroll: true }); }
    if (!state.show.garg) { state.show.garg = true; renderLeft(); renderLegend(); updateOverlays(); }
    if (globe) { stopSpin(); globe.pointOfView({ lat: g.lat, lng: g.lng, altitude: alt(1.6, 2.4) }, 900); }
    syncHash();
  }
  // Link da ficha para um mineral: pinta o globo pela camada dele (a etapa escolhida no menu ou a única que ele tem), como o
  // botão do mineral no menu das camadas. O painel do conflito fica aberto, na mesma rolagem. Fica no link (camada=).
  function verMineral(m) {
    const lay = camadaMineral(m, etapaPref) || LAYERS.find(l => l.mineral === m);
    if (!lay) return;
    const box = $('#right'), y = box.scrollTop;
    if (mobile.matches && state.confCheio) state.confCheio = null;
    setLayer(lay.id);
    if (!mobile.matches) box.scrollTop = y;
    (mobile.matches ? $('#mobile-cartao [data-conf-cheio]') : $(`#right [data-ctx-mineral="${m}"]`))?.focus({ preventScroll: true });
  }
  /* Painel de um conflito da lista com números (A-41). Só o que está no data.js, cada número com período ou ano e fonte.
     modo: 'painel' (computador), 'cartao' (celular, curto) ou 'cheio' (celular, o cartão aberto por inteiro). */
  const INCOMP = { 1: 'Disputa por território', 2: 'Disputa pelo governo', 3: 'Disputa pelo governo e por território' };
  // tipo do conflito no Armed Conflict Dataset: 2 entre Estados, 3 um Estado contra um grupo armado, 4 o mesmo com tropas de outros Estados
  const TIPO_ACD = { 2: 'entre Estados', 3: 'Estado contra grupo armado', 4: 'Estado contra grupo armado, com tropas de outros países' };
  const TIPO_VIOLENCIA = { 1: 'Combate com um governo', 2: 'Entre grupos armados, sem o Estado', 3: 'Violência contra civis' };
  // Data da UCDP pela precisão que a base informa: dia exato, mês ou só o ano.
  const dataUCDP = (d, prec) => prec === 1 ? d.split('-').reverse().join('/') : prec === 2 || prec === 3 ? `${d.slice(5, 7)}/${d.slice(0, 4)}` : d.slice(0, 4);
  const terUCDP = t => t.split('/').map(x => UCDP_REGIAO[x] || (paisUCDP(x) || {}).nome || x).join(' / ');
  const ladosUCDP = l => (l || []).map(x => esc(nomeUCDP(x))).join(', ');
  // Barras verticais, uma por ano, do primeiro ano com mortes (no mínimo os últimos 10) ao ano corrente. Os anos
  // preliminares vão mais claros. Cor: a do meio da escala da aparência atual, como no ranking.
  function barrasAnos(c) {
    const fechados = DET.gedAte - DET.serieIni + 1, v = c.anual, n = v.length;
    const primeiro = v.findIndex(x => x > 0);
    const ini = Math.max(0, Math.min(primeiro < 0 ? n : primeiro, n - 10)), k = n - ini;
    const W = 360, base = 100, topo = 16, passo = W / k, larg = Math.max(2, passo - 2), n1 = x => x.toFixed(1);
    const max = Math.max(1, ...v.slice(ini)), iMax = v.indexOf(max, ini), cor = escalas().seq[3], ano = i => DET.serieIni + i;
    let corpo = '', rotulos = '';
    const cada = k > 22 ? 10 : 5;
    for (let i = ini; i < n; i++) {
      const h = v[i] > 0 ? Math.max(1.5, v[i] / max * (base - topo)) : 0, x = (i - ini) * passo, prel = i >= fechados;
      corpo += `<rect class="ag-col${prel ? ' prel' : ''}" x="${n1(x + (passo - larg) / 2)}" y="${n1(base - h)}" width="${n1(larg)}" height="${n1(h)}" rx="1" fill="${cor}"><title>${ano(i)}${prel ? ' (preliminar)' : ''}: ${nf(v[i])} mortes</title></rect>`;
      // rótulos do eixo: o primeiro e o último ano e os anos redondos que não ficam colados neles
      const ponta = i === ini || i === n - 1;
      if (ponta || (ano(i) % cada === 0 && i - ini >= 3 && n - 1 - i >= 3)) {
        rotulos += `<text x="${n1(i === ini ? 0 : i === n - 1 ? W : x + passo / 2)}" y="${base + 15}" text-anchor="${i === ini ? 'start' : i === n - 1 ? 'end' : 'middle'}">${ano(i)}</text>`;
      }
    }
    if (iMax >= 0 && v[iMax] > 0) {
      const xm = clamp((iMax - ini) * passo + passo / 2, 26, W - 26);
      rotulos += `<text class="ag-val" x="${n1(xm)}" y="11" text-anchor="middle">${nf(max)}</text>`;
    }
    const lido = `Mortes por ano em ${c.nome}, de ${ano(ini)} a ${ano(n - 1)}: ${v.slice(ini).map((x, j) => `${ano(ini + j)}, ${nf(x)}`).join('; ')}.`;
    return { ini: ano(ini), fim: ano(n - 1), max, anoMax: iMax >= 0 && v[iMax] > 0 ? ano(iMax) : null,
      svg: `<svg class="ag ag-anos" viewBox="0 0 ${W} ${base + 20}" role="img" aria-label="${esc(lido)}">${corpo}<path class="ag-eixo" d="M0 ${base + 0.5}H${W}"/>${rotulos}</svg>` };
  }
  function conflitoHTML(c, modo) {
    const tipo = CONF[c.tipo], cartao = modo !== 'painel';
    const [best, low, high] = c.m12, periodo = periodoDet();
    const fCand = fonteDe('Conflitos: mortes e mortes de civis em 12 meses, manchas e ano corrente'), fGed = D.meta.fontes.find(f => f.o.startsWith('Conflitos: mortes por ano')),
      fPartes = fonteDe('Conflitos: partes, apoios, início e o que se disputa'), fAcnur = fonteDe('Conflitos: refugiados e deslocados internos por país');
    // abaixo de 100 mortes não há faixa de intensidade: o painel diz só isso
    const rotTipo = c.manual ? `Tensão${best < 100 ? ', com menos de 100 mortes no período' : ''}` : best < 100 ? 'Menos de 100 mortes no período' : `Intensidade: ${esc(tipo.nome.toLowerCase())}`;
    const fonteCurta = (f, rotulo) => f && f.u ? `<a href="${esc(f.u)}" target="_blank" rel="noopener">${rotulo}</a>` : rotulo;
    const paises = (c.paises || []).map(a2 => byA2.get(a2)).filter(Boolean);
    const curadoria = c.manual ? `<p class="zona-desc">${esc(c.desc)}</p>
      <p class="zona-curadoria"><span class="zona-marca">Curadoria manual</span><span>Texto da curadoria do Atlas. Os números abaixo são da UCDP.</span></p>` : '';
    if (modo === 'cartao') {
      return `<div class="mc-head"><div class="mc-nome"><h2>${esc(c.nome)}</h2><div class="sub zona-tipo">${swZona(c.tipo)}${rotTipo}</div></div>
          <button type="button" class="mc-fechar" data-mc-fechar title="Fechar (Esc)" aria-label="Fechar o conflito: ${esc(c.nome)}">✕</button></div>
        ${c.manual ? `<p class="mc-linha">${esc(c.desc)}</p>` : ''}
        <p class="mc-linha"><b>${nf(best)}</b> mortes em 12 meses, <b>${nf(c.civis)}</b> de civis</p>
        <p class="zona-fonte">${periodo} · UCDP (Uppsala), dados preliminares</p>
        <button type="button" class="btn mc-perfil" data-conf-cheio="1" aria-expanded="false">Ver tudo: contexto, série, partes e deslocados</button>`;
    }
    const head = cartao
      ? `<div class="mc-head conf-cheio"><div class="mc-nome"><h2>${esc(c.nome)}</h2><div class="sub zona-tipo">${swZona(c.tipo)}${rotTipo}</div></div>
          <button type="button" class="mc-fechar" data-mc-fechar title="Fechar (Esc)" aria-label="Fechar o conflito: ${esc(c.nome)}">✕</button></div>`
      : `<div class="p-head"><div><h2>${esc(c.nome)}</h2><div class="sub">${c.manual ? 'Tensão' : 'Conflito armado'}</div></div>
          <button type="button" class="p-close" data-close title="Fechar (Esc)" aria-label="Fechar">✕</button></div>
        <p class="zona-tipo">${swZona(c.tipo)}<span><b>${rotTipo}</b>${c.manual || best < 100 ? '' : ` (${CONF_FAIXA[c.tipo]})`}</span></p>`;

    /* --- últimos 12 meses. A faixa só aparece com as três estimativas em ordem (no Hezbollah a baixa passa da melhor). */
    const faixa = low <= best && best <= high && low < high;
    const u = c.unilateral, ator = u && u.ator ? nomeUCDP(u.ator) : '';
    const doze = `<div class="sec"><h3>Últimos 12 meses <span class="yr">${periodo}</span>${q('conf')}</h3>
        <div class="tiles"><div class="tile"><div class="k">Mortes</div><div class="v">${nf(best)}</div>${faixa ? `<div class="fech" title="Da estimativa baixa à alta da UCDP">de ${nf(low)} a ${nf(high)}</div>` : ''}</div>
          <div class="tile"><div class="k">Mortes de civis</div><div class="v">${nf(c.civis)}</div></div></div>
        ${(c.sobre || []).map(([id, n]) => { const o = ZONAS.get(id); return o ? `<p class="note">Das ${nf(best)} mortes deste conflito, ${nf(n)} também contam no conflito ${esc(o.nome)}.</p>` : ''; }).join('')}
        <p class="zona-fonte">${periodo} · ${fonteCurta(fCand, 'UCDP (Uppsala)')}, dados preliminares</p>
        ${c.nota ? `<p class="note">${esc(c.nota)}</p>` : ''}
        ${u ? `<div class="conf-aparte"><b>Violência do governo contra civis</b>
          <span><b>${nf(u.m12[0])}</b> mortes${ator ? ` · ${esc(ator)} contra civis` : ''}</span>
          <small>Contada à parte: não entra nas mortes do conflito, nas manchas nem na ordem da lista. ${periodo} · ${fonteCurta(fCand, 'UCDP (Uppsala)')}, dados preliminares</small></div>` : ''}</div>`;

    /* --- série por ano */
    const g = barrasAnos(c), fechados = DET.gedAte - DET.serieIni + 1, prel = c.anual.slice(fechados).map((x, j) => [DET.gedAte + 1 + j, x]);
    const serie = `<div class="sec"><h3>Mortes por ano <span class="yr">${g.ini} a ${g.fim}</span></h3>
        ${g.svg}
        <p class="sub2">${g.anoMax != null ? `Ano com mais mortes: <b>${g.anoMax}</b>, com ${nf(g.max)}.` : ''}${prel.map(([a, x], j) => ` ${a}${j === prel.length - 1 ? `, até ${mesBR(DET.ate)}` : ''}: <b>${nf(x)}</b> (preliminar).`).join('')}</p>
        <p class="zona-fonte">${g.ini} a ${DET.gedAte} · ${fonteCurta(fGed, 'UCDP GED')} · ${DET.gedAte + 1} em diante: preliminar (barra clara)</p>
        ${c.notaSerie ? `<p class="note">${esc(c.notaSerie)}</p>` : ''}</div>`;

    /* --- partes: uma linha por registro da UCDP (cada código do conflito) */
    const anoPartes = Math.max(0, ...(c.partes || []).map(p => p.ano));   // o ano vai uma vez, na linha da fonte; na parte, só se for outro
    const itens = (c.partes || []).map(p => {
      const titulo = p.v === 3 ? `${ladosUCDP(p.a)} contra civis` : `${ladosUCDP(p.a)} × ${ladosUCDP(p.b)}`;
      const det = [p.v === 1 ? esc(INCOMP[p.inc] || '') + (p.ter ? `: ${esc(terUCDP(p.ter))}` : '') : TIPO_VIOLENCIA[p.v]];
      if (p.v === 1 && TIPO_ACD[p.tipo]) det.push(TIPO_ACD[p.tipo]);
      if (p.ini) det.push(`início em ${dataUCDP(p.ini, p.pi)}`);
      if (p.ep && p.ep !== p.ini) det.push(`episódio atual desde ${dataUCDP(p.ep, p.pe)}`);
      const apoios = [[p.a, p.aa], [p.b, p.ab]].filter(([, s]) => s && s.length)
        .map(([quem, s]) => `<span>Apoio com tropas, do lado de ${ladosUCDP(quem)}: ${ladosUCDP(s)}</span>`).join('');
      return `<li><b>${titulo}</b><span>${det.filter(Boolean).join(' · ')}</span>${apoios}${p.ano !== anoPartes ? `<small>Situação em ${p.ano}</small>` : ''}</li>`;
    });
    const semNome = (c.semPartes || []).filter(s => /XXX\d/.test(s[2]));
    for (const s of (c.semPartes || []).filter(x => !semNome.includes(x))) {
      itens.push(`<li><b>${esc(nomeUCDP(s[2]))}</b><span>${TIPO_VIOLENCIA[s[1]]}</span><small>Ainda sem partes e início na base anual da UCDP</small></li>`);
    }
    const partes = itens.length || semNome.length ? `<div class="sec"><h3>Partes e o que se disputa</h3>
        ${itens.length ? `<ul class="zona-partes conf-partes">${itens.join('')}</ul>` : ''}
        ${semNome.length ? `<p class="sub2">${itens.length ? 'Entram também' : 'Entram'} ${semNome.length === 1 ? 'um registro' : `${semNome.length} registros`} em que a UCDP não identifica o grupo armado.</p>` : ''}
        <p class="zona-fonte">${anoPartes ? `Situação em ${anoPartes} · ` : ''}${fonteCurta(fPartes, 'UCDP (Uppsala)')}</p></div>` : '';

    /* --- refugiados e deslocados: totais de cada país, sem somar */
    const num = x => x == null ? 'sem dado' : x === 0 ? '0 na base do ACNUR' : nf(x);
    const desl = (c.desl || []).length ? `<div class="sec"><h3>Refugiados e deslocados, por país</h3>
        <ul class="conf-desl">${c.desl.map(([a2, ano, ref, idp]) => `<li><b>${esc((byA2.get(a2) || {}).nome || a2)} <span class="yr">${ano}</span></b>
          <span>Refugiados: <b>${num(ref)}</b> · Deslocados internos: <b>${num(idp)}</b></span>${a2 === 'PS' ? '<small>O ACNUR não inclui os refugiados registrados na UNRWA nem os deslocados internos de Gaza.</small>' : ''}</li>`).join('')}</ul>
        <p class="zona-fonte">Totais de cada país, por qualquer causa · ${fonteCurta(fAcnur, 'ACNUR')}</p></div>` : '';

    const perfis = paises.map(p => `<button type="button" class="btn${cartao ? ' mc-perfil' : ''}" data-zona-pais="${p.a2}">Ver o perfil do país: ${esc(p.nome)}</button>`).join('');
    const acoes = cartao ? `<div class="zona-acoes">${perfis}<button type="button" class="btn btn-sec mc-perfil" data-conf-cheio="0" aria-expanded="true">Recolher</button></div>`
      : `<div class="zona-acoes">${perfis}<button type="button" class="btn btn-sec" data-close>Voltar ao globo</button></div>`;
    return head + curadoria + doze + contextoHTML(c) + serie + partes + desl + leiturasHTML(c) + acoes;
  }
  function zonaHTML(c, cartao) {
    // conflito da lista com números: painel completo (no celular, o cartão curto ou aberto por inteiro)
    if (c.id && c.m12) return conflitoHTML(c, !cartao ? 'painel' : state.confCheio === c.id ? 'cheio' : 'cartao');
    const p = c.a2 && byA2.get(c.a2), tipo = CONF[c.tipo];
    // tensão com ficha de contexto (A-42): no celular, o cartão curto tem o botão que o abre por inteiro, com o contexto
    const cheio = cartao && !!c.ctx && state.confCheio === zonaId(c);
    const flag = p ? `<img src="https://flagcdn.com/w80/${p.a2.toLowerCase()}.png" alt="" onerror="this.remove()">` : '';
    const intensidade = esc(tipo.nome.toLowerCase());
    let head;
    if (cartao) {
      // cartão: o tipo vai na linha de baixo do nome, para caber nos 240 px
      const sub = `${swZona(c.tipo)}${c.manual ? 'Tensão sem combate aberto' : `Intensidade: ${intensidade}`}`;
      head = `<div class="mc-head${cheio ? ' conf-cheio' : ''}">${flag}<div class="mc-nome"><h2>${esc(c.nome)}</h2><div class="sub zona-tipo">${sub}</div></div>
        <button type="button" class="mc-fechar" data-mc-fechar title="Fechar (Esc)" aria-label="Fechar a zona de conflito: ${esc(c.nome)}">✕</button></div>`;
    } else {
      head = `<div class="p-head">${flag}<div><h2>${esc(c.nome)}</h2><div class="sub">${c.manual ? 'Tensão sem combate aberto' : 'Zona de conflito'}</div></div>
        <button type="button" class="p-close" data-close title="Fechar (Esc)" aria-label="Fechar">✕</button></div>
        <p class="zona-tipo">${swZona(c.tipo)}${c.manual ? '<b>Tensão sem combate aberto</b>'
          : `<span><b>Intensidade: ${intensidade}</b> (${CONF_FAIXA[c.tipo]})</span>`}</p>`;
    }
    let corpo;
    if (c.manual) {
      const f = fonteDe('Empresas, tensões sem combate e gargalos marítimos');
      // no cartão curto da tensão com ficha, a marca da curadoria fica para o cartão aberto: o botão do contexto cabe nos 240 px
      corpo = `<p class="zona-desc">${esc(c.desc)}</p>${cartao && !cheio && c.ctx ? ''
        : `<p class="zona-curadoria"><span class="zona-marca">Curadoria manual</span><span>Texto da curadoria do Atlas, sem contagem de mortes.${f ? ` Fonte: ${fonteLink(f)}.` : ''}</span></p>`}`;
    } else {
      const eventos = p && p.conf ? p.conf.eventos : null, f = fonteDe('Zonas de conflito');
      const nomes = (c.principais || []).map(x => ({ ucdp: x, pt: nomeUCDP(x) }));
      const periodo = `${esc(D.meta.conflitosPeriodo)} (12 meses)`;
      if (cartao) {
        corpo = `<p class="mc-linha"><b>${nf(c.mortes)}</b> mortes${eventos != null ? ` em <b>${nf(eventos)}</b> eventos` : ''}</p>
          <p class="zona-fonte">${periodo} · UCDP (Uppsala), dados preliminares</p>
          ${nomes.length ? `<p class="mc-linha zona-partes-linha">Partes: ${nomes.map(n => esc(n.pt)).join(' · ')}</p>` : ''}`;
      } else {
        corpo = `<div class="sec"><h3>Últimos 12 meses <span class="yr">${esc(D.meta.conflitosPeriodo)}</span>${q('conf')}</h3>
            <div class="tiles"><div class="tile"><div class="k">Mortes</div><div class="v">${nf(c.mortes)}</div></div>
              ${eventos != null ? `<div class="tile"><div class="k">Eventos registrados</div><div class="v">${nf(eventos)}</div></div>` : ''}</div>
            <p class="zona-fonte">Período: ${periodo}. Fonte: ${fonteLink(f)}. Dados preliminares, publicados todo mês.</p></div>
          ${nomes.length ? `<div class="sec"><h3>Principais partes</h3><ul class="zona-partes">${nomes.map(n => `<li title="Na UCDP: ${esc(n.ucdp)}">${esc(n.pt)}</li>`).join('')}</ul>
            <p class="note">Os conflitos com mais mortes no período, com os nomes da UCDP em português. Sigla e nome próprio de grupo ficam como na fonte.</p></div>` : ''}`;
      }
    }
    const perfil = p ? `<button type="button" class="btn${cartao ? ' mc-perfil' : ''}" data-zona-pais="${p.a2}">Ver o perfil do país: ${esc(p.nome)}</button>` : '';
    const ctx = !cartao || cheio ? contextoHTML(c) + leiturasHTML(c) : '';
    const verCtx = cartao && !cheio && c.ctx ? '<button type="button" class="btn mc-perfil" data-conf-cheio="1" aria-expanded="false">Ver contexto e leituras</button>' : '';
    const acoes = cheio ? `<div class="zona-acoes">${perfil}<button type="button" class="btn btn-sec mc-perfil" data-conf-cheio="0" aria-expanded="true">Recolher</button></div>`
      : cartao ? verCtx + perfil
      : `<div class="zona-acoes">${perfil}<button type="button" class="btn btn-sec" data-close>Voltar ao globo</button></div>`;
    return head + corpo + ctx + acoes;
  }

  /* Conteúdo do painel da rota. cartao: versão curta, no cartão do celular. Só o que está no data.js: valor em bens, ano
     e quem declarou (exportador, importador ou espelho), a parte nas exportações da origem (sempre pela declaração do
     exportador, no ano dela) e por que a seta aparece. O que passa na rota (os grupos de produtos), em prodHTML. */
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const oPais = n => { const a = { do: 'o', da: 'a', dos: 'os', das: 'as' }[prepDe(n)]; return a ? `${a} ${n}` : n; };   // "o Brasil", "Angola"
  const doPais = n => `${prepDe(n)} ${n}`;                                                                                  // "do Brasil", "de Angola"
  const peloPais = n => `${{ do: 'pelo', da: 'pela', dos: 'pelos', das: 'pelas' }[prepDe(n)] || 'por'} ${n}`;            // "pelo Brasil", "por Angola"
  const pctTxt = v => v < 0.1 ? 'menos de 0,1%' : `${nf(v, v < 10 ? 1 : 0)}%`;
  // verbo no plural para "os Estados Unidos", "as Filipinas": vb(n, 'declara') -> 'declaram'
  const vb = (n, verbo) => ['dos', 'das'].includes(prepDe(n)) ? verbo + 'm' : verbo;
  const flagImg = a2 => `<img src="https://flagcdn.com/w80/${a2.toLowerCase()}.png" alt="" onerror="this.remove()">`;
  function rotaTextos(r) {
    const o = r.o.nome, d = r.d.nome, ex = r.doExp;
    const quem = r.seta.doExportador ? `declarado ${peloPais(o)}, que ${vb(o, 'exporta')}` : `declarado ${peloPais(d)}, que ${vb(d, 'importa')}`;
    // espelho: o país da lista não declara, e o valor é o do parceiro
    const espelho = !r.espelho ? '' : r.seta.doExportador
      ? `Valor de espelho: ${oPais(d)} não ${vb(d, 'declara')} seu comércio ao WITS, então vale o que ${oPais(o)} ${vb(o, 'declara')} ter vendido.`
      : `Valor de espelho: ${oPais(o)} não ${vb(o, 'declara')} seu comércio ao WITS, então vale o que ${oPais(d)} ${vb(d, 'declara')} ter comprado.`;
    // a parte nas exportações da origem sai da declaração do exportador, com o total dele no mesmo arquivo e no mesmo ano
    let parte = null, nota = '', semParte = '', semParteCurto = '';
    if (ex && ex.pct != null) {
      parte = ex.pct;
      nota = ex === r.seta
        ? `O valor desta rota dividido pelo total que ${oPais(o)} ${vb(o, 'declara')} ter exportado para o mundo em ${ex.ano}.`
        : `Pela declaração ${doPais(o)}, que dá ${usd(ex.v)} para esta rota em ${ex.ano}, dividida pelo total que ${oPais(o)} ${vb(o, 'declara')} ter exportado para o mundo no mesmo ano.`;
    } else if (!r.o.ano.parc) {
      semParte = `${cap(oPais(o))} não ${vb(o, 'declara')} seu comércio ao WITS nos anos que o Atlas consulta. Sem o total das exportações ${doPais(o)} na mesma fonte e no mesmo ano, a parte não é calculada.`;
      semParteCurto = `${o} não ${vb(o, 'declara')} ao WITS`;
    } else if (!ex) {
      semParte = `A declaração ${doPais(o)} ao WITS não traz exportações para ${oPais(d)}. Sem ela, a parte não é calculada.`;
      semParteCurto = `${o} não ${vb(o, 'declara')} esta rota`;
    } else {
      semParte = `O total das exportações ${doPais(o)} não está no arquivo do WITS. Sem ele, a parte não é calculada.`;
      semParteCurto = 'falta o total na fonte';
    }
    // a outra declaração do mesmo par, quando existe: cada país registra o seu lado, com regras e prazos próprios.
    // Com a seta do importador, a do exportador já aparece na nota da parte (quando há parte).
    const outra = r.seta.doExportador ? r.doImp : ex && ex.pct == null ? ex : null;
    const outraTxt = !outra || outra === r.seta ? ''
      : outra.doExportador ? `${cap(oPais(o))} ${vb(o, 'declara')} ${usd(outra.v)} (${outra.ano}) para a mesma rota.`
      : `${cap(oPais(d))} ${vb(d, 'declara')} ${usd(outra.v)} (${outra.ano}) para a mesma rota.`;
    return { quem, espelho, parte, nota, semParte, semParteCurto, outraTxt };
  }
  /* O que passa na rota (A-40, pesquisa C-12): os cinco maiores grupos de produtos e "Outros", na mesma declaração e
     no mesmo ano do valor da seta (no espelho, a do parceiro que declarou). D.produtos.d["BRCNx"] = [grupo, valor, parte,
     ... (até 5 grupos), valor de Outros, só quando há] (x: declarado pelo exportador; m: pelo importador), ou o motivo de
     não haver a divisão. Valor em US$ bi; parte em centésimos de ponto (4165 = 41,65%), calculada na coleta
     (tools/produtos.mjs). */
  const PROD = D.produtos || null;
  const PROD_MOTIVO = {
    sem: ['O WITS não traz a divisão por produto para essa declaração.', 'o WITS não traz a divisão'],
    dif: ['A soma por produto que o WITS publica para essa declaração difere do valor da rota em mais de 2%, por isso a divisão não aparece.', 'a soma por produto não fecha com o valor'],
    falha: ['A consulta ao WITS falhou na última atualização dos dados. A divisão por produto volta na próxima.', 'a consulta ao WITS falhou'],
  };
  function rotaProdutos(r) {
    if (!PROD) return null;
    const doExp = r.seta.doExportador, x = PROD.d[r.de + r.para + (doExp ? 'x' : 'm')];
    if (!Array.isArray(x)) { const m = PROD_MOTIVO[x] || PROD_MOTIVO.sem; return { motivo: m[0], motivoCurto: m[1] }; }
    const grupos = [];
    for (let i = 0; i + 2 < x.length; i += 3) grupos.push({ nome: PROD.grupos[x[i]], v: x[i + 1], pct: x[i + 2] / 100 });
    // "Outros" (o valor que sobra no fim, só quando existe): a parte é 100% menos a dos grupos
    if (x.length % 3 === 1) grupos.push({ nome: 'Outros', v: x.at(-1), pct: Math.max(0, 100 - grupos.reduce((n, g) => n + g.pct, 0)), outros: true });
    const rep = doExp ? r.o : r.d, par = doExp ? r.d : r.o, w = a3 => PROD.wits[a3] || a3;
    const link = PROD.link.replace('{rep}', w(rep.a3)).replace('{ano}', r.ano).replace('{fluxo}', doExp ? 'Export' : 'Import').replace('{par}', w(par.a3));
    // reexportação: Hong Kong, Países Baixos e Singapura contam no total exportado os bens que só passam por eles
    const reexp = doExp && PROD.reexp[r.de] ? { url: PROD.reexp[r.de],
      txt: `Nas exportações ${doPais(r.o.nome)} entram as reexportações, bens que chegam de outros países e saem de novo. O WITS não separa essa parte.` } : null;
    return { grupos, link, reexp };
  }
  function prodHTML(r, t, cartao) {
    const pr = rotaProdutos(r);
    if (!pr) return '';
    if (pr.motivo) return cartao
      ? `<p class="mc-linha">O que passa: <span class="muted">sem divisão por produto (${esc(pr.motivoCurto)})</span></p>`
      : `<div class="sec"><h3>O que passa nesta rota</h3><p class="sub2"><span class="muted">Sem divisão por produto.</span> ${esc(pr.motivo)}</p></div>`;
    const cor = escalas().seq[3];   // a cor do meio da escala da camada, como no ranking e no perfil
    const linhas = pr.grupos.map(g => `<div class="meter${g.outros ? ' prod-outros' : ''}"><div class="meter-top"><span class="name">${esc(g.nome)}</span><span class="val">${usd(g.v)}<span class="muted">· ${pctTxt(g.pct)}</span></span></div>
        <div class="track sm"><span class="fill" style="width:${Math.max(0.6, g.pct).toFixed(1)}%;background:${cor}"></span></div></div>`).join('');
    const reexp = pr.reexp ? `<p class="zona-fonte">${esc(pr.reexp.txt)} <a href="${esc(pr.reexp.url)}" target="_blank" rel="noopener">Como ${esc(oPais(r.o.nome))} ${vb(r.o.nome, 'mede')}</a></p>` : '';
    const fonte = `<p class="zona-fonte">${r.ano} · ${esc(t.quem)} · <a href="${esc(pr.link)}" target="_blank" rel="noopener">UN Comtrade, via WITS (Banco Mundial)</a></p>`;
    if (cartao) return `<div class="rota-prod"><p class="rota-prod-tit">O que passa nesta rota</p>${linhas}</div>${reexp}`;   // no cartão, o ano e quem declarou já estão na primeira linha, e a fonte, no fim
    return `<div class="sec rota-prod"><h3>O que passa nesta rota <span class="yr">${r.ano}</span></h3>
        <p class="sub2 rota-prod-nota">Os maiores grupos de produtos, com o valor e a parte de cada um no total da rota.</p>${linhas}${reexp}${fonte}</div>`;
  }
  function rotaHTML(r, cartao) {
    const o = r.o.nome, d = r.d.nome, t = rotaTextos(r), f = fonteDe('Rotas de comércio, parceiros e setores exportados');
    const marca = r.espelho ? ' <span class="rota-marca">Espelho</span>' : '';
    const sub = `<i class="rota-sw linha" aria-hidden="true"></i>Rota de comércio · só bens`;
    if (cartao) {
      const exAno = r.doExp && r.doExp !== r.seta ? ` (declaração ${doPais(o)}, ${r.doExp.ano})` : '';
      return `<div class="mc-head"><div class="mc-nome"><h2>${esc(o)} → ${esc(d)}</h2><div class="sub rota-sub">${sub}${q('rotas')}</div></div>
          <button type="button" class="mc-fechar" data-mc-fechar title="Fechar (Esc)" aria-label="Fechar a rota: ${esc(o)} para ${esc(d)}">✕</button></div>
        <p class="mc-linha"><b>${usd(r.v)}</b> <span class="yr">${r.ano}</span>${marca} · ${esc(t.quem)}</p>
        <p class="mc-linha">${t.parte != null ? `<b>${pctTxt(t.parte)}</b> das exportações ${esc(doPais(o))}${esc(exAno)}`
          : `Parte nas exportações ${esc(doPais(o))}: <span class="muted">sem número (${esc(t.semParteCurto)})</span>`}</p>
        <div class="mc-bloco">${prodHTML(r, t, true)}
          ${t.espelho ? `<p class="zona-fonte">${esc(t.espelho)}</p>` : ''}
          <p class="zona-fonte">${f ? esc(f.f) : 'UN Comtrade, via WITS (Banco Mundial)'}</p></div>
        <div class="rota-perfis">${[r.o, r.d].map(p => `<button type="button" class="btn mc-perfil" data-rota-pais="${p.a2}" aria-label="Ver o perfil do país: ${esc(p.nome)}">Perfil: ${esc(p.nome)}</button>`).join('')}</div>`;
    }
    const ponta = (p, cls, papel) => `<div class="rota-ponta">${flagImg(p.a2)}<span><small><i class="rota-sw ${cls}" aria-hidden="true"></i>${papel}</small><b>${esc(p.nome)}</b></span></div>`;
    const motivos = [
      r.naExp ? `Entre os ${PARC_MAX} maiores destinos das exportações ${doPais(o)}.` : '',
      r.naImp ? `Entre as ${PARC_MAX} maiores origens das importações ${doPais(d)}.` : '',
      r.posMundo ? `${r.posMundo}ª das ${ROTAS_MUNDO} maiores rotas do mundo, que aparecem sem país selecionado.` : '',
    ].filter(Boolean);
    const parte = t.parte != null
      ? `<div class="meter"><div class="meter-top"><span class="name">de tudo o que ${esc(oPais(o))} ${vb(o, 'exporta')} em bens</span><span class="val">${pctTxt(t.parte)}</span></div>
          <div class="track"><span class="fill" style="width:${Math.max(0.6, t.parte).toFixed(1)}%;background:var(--flow-out)"></span></div></div>
          <div class="sub2">${esc(t.nota)}</div>`
      : `<p class="sub2"><span class="muted">Sem número.</span> ${esc(t.semParte)}</p>`;
    return `<div class="p-head"><div><h2>${esc(o)} → ${esc(d)}</h2><div class="sub rota-sub">${sub}</div></div>
        <button type="button" class="p-close" data-close title="Fechar (Esc)" aria-label="Fechar">✕</button></div>
      <div class="rota-pontas">${ponta(r.o, 'out', 'Origem · exporta')}<span class="rota-seta" aria-hidden="true">→</span>${ponta(r.d, 'in', 'Destino · importa')}</div>
      <p class="rota-frase">Bens que ${esc(oPais(o))} ${vb(o, 'vende')} ${esc('para ' + oPais(d))}: exportação ${esc(doPais(o))} e importação ${esc(doPais(d))}.</p>
      <div class="sec"><h3>Valor em bens <span class="yr">${r.ano}</span>${q('rotas')}</h3>
        <div class="rota-valor"><b>${usd(r.v)}</b>${marca}</div>
        <div class="sub2">${esc(cap(t.quem))}.</div>
        ${t.espelho ? `<div class="sub2">${esc(t.espelho)}</div>` : ''}
        ${t.outraTxt ? `<div class="sub2">${esc(t.outraTxt)} Cada país registra o comércio do seu lado, com regras e prazos próprios, e os dois valores podem diferir.</div>` : ''}</div>
      ${prodHTML(r, t, false)}
      <div class="sec"><h3>Parte nas exportações ${esc(doPais(o))}${t.parte != null ? ` <span class="yr">${r.doExp.ano}</span>` : ''}</h3>${parte}</div>
      ${motivos.length ? `<div class="sec"><h3>Por que esta seta aparece</h3><ul class="rota-motivos">${motivos.map(m => `<li>${esc(m)}</li>`).join('')}</ul></div>` : ''}
      <p class="zona-fonte">Fonte: ${f ? fonteLink(f) : 'UN Comtrade, via WITS (Banco Mundial)'}. Só bens, sem serviços. A seta liga o centro aproximado de cada país: não é o trajeto de navio ou avião.</p>
      <div class="zona-acoes">${[r.o, r.d].map(p => `<button type="button" class="btn" data-rota-pais="${p.a2}">Ver o perfil do país: ${esc(p.nome)}</button>`).join('')}
        <button type="button" class="btn btn-sec" data-close>Voltar ao globo</button></div>`;
  }

  function rightHTML() {
    const zona = zonaAberta();
    if (zona) return `<section class="zona-painel" aria-label="Zona de conflito: ${esc(zona.nome)}">${zonaHTML(zona, false)}</section>`;
    const rota = rotaAberta();
    if (rota) return `<section class="rota-painel" aria-label="Rota de comércio: ${esc(rota.o.nome)} para ${esc(rota.d.nome)}">${rotaHTML(rota, false)}</section>`;
    if (!state.sel) return blocoHTML() + rankingHTML();
    const { p, nome } = state.sel;
    if (!p) {
      return headHTML(nome, null, 'sem dados') +
        '<div class="hint">Este território não tem código ISO próprio no mapa, então as fontes não trazem dados para ele.</div>';
    }
    return headHTML(nome, p.a2, REGIAO[p.regiao] || p.regiao || '') +
      `<div class="tabs" role="tablist">
        <button type="button" role="tab" aria-selected="${state.tab !== 'comparar'}" data-tab="perfil">Perfil</button>
        <button type="button" role="tab" aria-selected="${state.tab === 'comparar'}" data-tab="comparar">Comparar</button>
      </div>` + (state.tab === 'comparar' ? compararHTML(p) : perfilHTML(p));
  }
  let rkRolagem = null;   // celular: rolagem do ranking guardada ao abrir um país (null = abrir no topo)
  function renderRight() {
    const box = $('#right');
    const eraRanking = !!box.querySelector('#mobile-ranking'), y = box.scrollTop;
    if (!mobile.matches) { rkRolagem = null; box.innerHTML = rightHTML(); }
    else if (tela === 'ranking') {
      box.innerHTML = `<section id="mobile-ranking" aria-label="Ranking">${blocoHTML()}${rankingHTML()}</section>`;
      // redesenhar o próprio ranking (camada, lista) mantém onde estava; voltar do país devolve a posição guardada
      box.scrollTop = eraRanking ? y : rkRolagem ?? 0;
    }
    else if (tela === 'pais' && state.sel) {
      if (eraRanking) rkRolagem = y;
      box.innerHTML = paisCelularHTML(); mostrarAbaAtiva();
    }
    else { rkRolagem = null; box.replaceChildren(); }
    if ((state.sel && state.sel.p) || state.conflito || state.rota) box.scrollTop = 0;
    renderCartao();
    layoutGlobe();
  }

  /* Cartão do país (celular): o resultado de tocar num país na tela Globo. Fica logo acima da barra de abas.
     O CSS só o mostra na tela Globo e fora da apresentação; aqui ele só é preenchido ou escondido. */
  // O cartão mostra o país tocado, a zona de conflito tocada ou a rota tocada (nunca duas delas juntas).
  const cartaoAberto = () => mobile.matches && tela === 'globo' && (!!state.sel || !!zonaAberta() || !!rotaAberta()) && !ap;
  function cartaoHTML() {
    const zona = zonaAberta();
    if (zona) return zonaHTML(zona, true);
    const rota = rotaAberta();
    if (rota) return rotaHTML(rota, true);
    const { p, nome } = state.sel;
    const fechar = `<button type="button" class="mc-fechar" data-mc-fechar title="Fechar (Esc)" aria-label="Fechar o resumo de ${esc(nome)}">✕</button>`;
    if (!p) {
      return `<div class="mc-head"><div class="mc-nome"><h2>${esc(nome)}</h2><div class="sub">sem dados</div></div>${fechar}</div>
        <p class="mc-linha">Este território não tem código ISO próprio no mapa, então as fontes não trazem dados para ele.</p>`;
    }
    // A-55: a primeira linha é a camada do globo, com valor, ano, posição e fonte juntos (as mesmas regras do perfil).
    // Com dado recente, o cartão mostra só o ano fechado, dito como tal: é ele que dá a posição. Mapa sem indicador: sem a linha.
    const lay = L(), ano = temValor(lay, p) ? anoCamada(lay, p) : null, pos = posCamada(lay, p);
    const fonte = `<small class="mc-fonte">${esc(fonteCamada(lay, p).replace(/ \(.*\)$/, ''))}</small>`;
    const rotulo = `${esc(lay.nome)}${ano ? ` <span class="yr">${ano}</span>` : ''}${ano && recCamada(lay, p) ? ' <small>(ano fechado)</small>' : ''}`;
    const valor = lay.mapa ? ''
      : !temValor(lay, p) ? `<span class="muted">${lay.lista ? `${esc(lay.nome)} <span class="yr">${lay.lista.ano}</span>: ${esc(foraTexto(lay))}` : `Sem dado em ${esc(lay.nome)}`}</span>`
      : `${rotulo}: <b>${esc(valorCamada(lay, p))}</b>${pos ? ` · ${esc(pos)}` : ''} · ${fonte}`;
    return `<div class="mc-head">
        <img src="https://flagcdn.com/w80/${p.a2.toLowerCase()}.png" alt="" onerror="this.remove()">
        <div class="mc-nome"><h2>${esc(nome)}</h2><div class="sub">${esc(REGIAO[p.regiao] || p.regiao || '')}</div></div>${fechar}</div>
      ${valor ? `<p class="mc-linha">${valor}</p>` : ''}
      ${rkOutro() ? `<p class="mc-linha mc-rk">${esc(`Ranking em ${rkOutro().nome}: ${rkPos(p, rkOutro())}`)}</p>` : ''}
      <p class="mc-linha">População: <b>${popFmt(p.pop)}</b>${p.pop != null ? yr(p, 'pop') : ''}</p>
      <button type="button" class="btn mc-perfil" data-mc-perfil>Ver o perfil completo</button>`;
  }
  function renderCartao() {
    const box = $('#mobile-cartao');
    if (!box) return;
    const zona = zonaAberta(), rota = !zona && rotaAberta(), mostrar = mobile.matches && (!!state.sel || !!zona || !!rota);
    if (mostrar) box.innerHTML = cartaoHTML();
    else box.replaceChildren();
    box.hidden = !mostrar;
    box.setAttribute('aria-label', zona ? 'Zona de conflito' : rota ? 'Rota de comércio' : 'Resumo do país');
  }
  // "Ver o perfil completo": a página do país, com o cartão como origem do "voltar".
  function abrirPerfil() {
    if (!state.sel || !state.sel.p) return;
    mostrarTela('pais');
    renderRight();
    syncHash();
    $('#right [data-mobile-voltar]')?.focus({ preventScroll: true });
  }
  // Conflito no cartão: abre por inteiro (série, partes, deslocados) ou recolhe. Fica no link (detalhe=1), sem entrada nova no histórico.
  function abrirCartaoCheio(abrir) {
    const z = zonaDoId(state.conflito);
    state.confCheio = abrir && temCheio(z) ? state.conflito : null;
    renderCartao();
    const box = $('#mobile-cartao');
    box.scrollTop = 0;
    layoutGlobe();
    syncHash(true);
    box.querySelector(abrir ? '.mc-fechar' : '[data-conf-cheio]')?.focus({ preventScroll: true });
  }
  // Fechar (botão ✕ ou Esc): desfaz a seleção e devolve o globo à visão geral.
  // O botão some com o cartão: se o foco estava nele (ou em lugar nenhum), vai para a aba atual da barra de baixo.
  function fecharCartao() {
    const ativo = document.activeElement;
    const focar = !ativo || ativo === document.body || !!$('#mobile-cartao')?.contains(ativo);
    select(null);
    if (globe) globe.pointOfView(home(), 900);
    if (focar) $('#mobile-nav [aria-current]')?.focus({ preventScroll: true });
  }

  /* ------------------------------------------------- celular (até 900 px) */
  const abasCelular = [
    ['globo', 'Globo', '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>'],
    ['camadas', 'Camadas', '<path d="m3 9 9-5 9 5-9 5zM3 13l9 5 9-5M3 17l9 5 9-5"/>'],
    ['ranking', 'Ranking', '<path d="M4 20h16M6 16v-5m6 5V4m6 12V8"/>'],
    ['buscar', 'Buscar', '<circle cx="10" cy="10" r="6"/><path d="m14.5 14.5 5 5"/>'],
    ['mais', 'Mais', '<path d="M5 6h14M5 12h14M5 18h14"/>'],
  ];
  const telasPrincipais = new Set(abasCelular.map(([id]) => id));
  const voltarHTML = '<header class="mobile-voltar"><button type="button" class="chip-btn" data-mobile-voltar>← Voltar</button></header>';
  let tela = 'globo', abaAtual = 'globo', offsetX = 0, offsetY = 0, fontesDesktopAbertas = false, historiasDesktopAbertas = false;
  // telas que abrem a partir de Mais, com botão de voltar
  const telasDeMais = new Set(['fontes', 'historias']);
  let globoPausado = false;

  function prepararCelular() {
    if (!$('#mobile-nav')) {
      document.body.insertAdjacentHTML('beforeend',
        `<section id="mobile-buscar" class="panel" aria-labelledby="mobile-buscar-titulo">
          <h2 id="mobile-buscar-titulo">Buscar país</h2>
        </section>
        <section id="mobile-cartao" class="panel" role="region" aria-label="Resumo do país" hidden></section>
        <nav id="mobile-nav" aria-label="Telas do Atlas">${abasCelular.map(([id, nome, icone]) =>
          `<button type="button" data-mobile-tela="${id}">
            <svg viewBox="0 0 24 24" aria-hidden="true">${icone}</svg>${nome}
          </button>`).join('')}</nav>`);
      $('#left').insertAdjacentHTML('afterbegin', `<h2 class="mobile-titulo">Camadas</h2>
        <div id="aparencia-camadas-box">
          <h2 id="aparencia-camadas-t" class="group-title">Aparência</h2>
          <div id="aparencia-camadas" class="etapa-sel" role="group" aria-labelledby="aparencia-camadas-t"></div>
        </div>`);
      renderAparencia();
      $('#topbar').insertAdjacentHTML('afterbegin', '<h2 class="mobile-titulo">Mais</h2>');
      $('#mobile-cartao').addEventListener('click', e => {
        const zp = e.target.closest('[data-zona-pais],[data-rota-pais]'), lk = e.target.closest('[data-ctx-garg],[data-ctx-mineral]');
        if (lk) { if (lk.dataset.ctxGarg) verGargalo(lk.dataset.ctxGarg); else verMineral(lk.dataset.ctxMineral); }
        else if (zp) abrirPaisDaZona(zp.dataset.zonaPais || zp.dataset.rotaPais);
        else if (e.target.closest('[data-conf-cheio]')) abrirCartaoCheio(e.target.closest('[data-conf-cheio]').dataset.confCheio === '1');
        else if (e.target.closest('[data-mc-perfil]')) abrirPerfil();
        else if (e.target.closest('[data-mc-fechar]')) fecharCartao();
      });
      const observarGlobo = new ResizeObserver(layoutGlobe);
      observarGlobo.observe($('#legend'));
      observarGlobo.observe($('#mobile-nav'));
      observarGlobo.observe($('#mobile-cartao'));
      observarGlobo.observe($('#atalhos'));   // a pausa das rotas aparece e some: a altura dos atalhos muda
    }
    fontesDesktopAbertas = !$('#fontes').hidden;
    historiasDesktopAbertas = !$('#historias').hidden;
    $('#btn-fontes').removeAttribute('aria-pressed');
    $('#btn-historias').removeAttribute('aria-pressed');
    $('#mobile-buscar').append(campo.closest('.search'), lista);
    lista.removeAttribute('style');
    // Aparência: no celular fica na tela Mais, com as outras preferências de exibição (Girar); a cópia do topo de Camadas é criada acima
    $('#topbar').append($('#aparencia-box'));
    $('#topbar').append($('#prefs-box'));   // visão inicial guardada e "Apagar dados", logo abaixo (A-58)
    // atalhos dos marcadores: no celular ficam sobre o globo, logo abaixo da legenda (a barra do topo vira a tela Mais)
    $('#legend').after($('#atalhos'));
  }

  /* Põe a página no arranjo da largura atual (celular ou computador), só quando ele mudou.
     O evento "change" do matchMedia só chega na próxima pintura (e nunca com a aba em segundo plano), mas mobile.matches
     já vale antes disso: quem depende das peças do celular (applyHash, mostrarTela) chama esta função primeiro.
     Não chama applyHash (quem chama é ajustarLargura), então pode ser usada dentro dele sem recursão. */
  let arranjo = 'computador';   // o HTML da página já vem no arranjo do computador
  function sincronizarLargura() {
    const alvo = mobile.matches ? 'celular' : 'computador';
    if (alvo === arranjo) return false;
    arranjo = alvo;
    if (alvo === 'celular') prepararCelular();
    else {
      $('#left .brand').after(campo.closest('.search'));
      $('#left').after(lista);
      $('#grupo-config').append($('#aparencia-box'));   // de volta ao grupo Configurações
      $('#grupo-config').append($('#prefs-box'));       // e, depois dela, a visão inicial guardada
      $('#topbar').append($('#atalhos'));   // de volta à barra do topo, depois de Visão inicial
      delete document.body.dataset.tela;
      if (rolarPendente) rolarAteCamada();
      $('#fontes').hidden = !fontesDesktopAbertas;
      $('#btn-fontes').setAttribute('aria-pressed', String(fontesDesktopAbertas));
      $('#historias').hidden = !historiasDesktopAbertas;
      $('#btn-historias').setAttribute('aria-pressed', String(historiasDesktopAbertas));
    }
    fecharLista();
    renderFontes();
    renderHistorias();
    return true;
  }

  // Ouvinte da troca de largura: arruma a página (se ninguém arrumou antes) e reaplica o link na largura nova.
  function ajustarLargura() {
    sincronizarLargura();
    if (!ap) applyHash();
    else if (mobile.matches) {
      const q = new URLSearchParams(location.hash.slice(1));
      mostrarTela(telaDoLink(q, !!ap.antes.sel?.p), history.state?.atlasVolta?.tela || 'globo');
    }
    layoutGlobe();
    focoDaLegenda();   // ao cruzar 900 px a legenda troca de regras sem ser redesenhada
  }

  function mostrarTela(destino, origem = abaAtual) {
    sincronizarLargura();   // a barra de baixo pode ainda não existir se a largura acabou de cruzar 900 px
    if (tela === 'buscar' && destino !== tela) { fecharLista(); campo.blur(); }
    if (destino === 'pais' && tela !== 'pais' && !restaurando) state.tab = 'perfil';   // a página do país abre no Resumo
    tela = destino;
    abaAtual = telasPrincipais.has(destino) ? destino : telasDeMais.has(destino) ? 'mais' : origem;
    document.body.dataset.tela = tela;
    if (tela === 'camadas' && rolarPendente) rolarAteCamada();   // camada trocada com a tela escondida: põe à vista
    $('#fontes').hidden = tela !== 'fontes';
    $('#historias').hidden = tela !== 'historias';
    if (tela === 'historias') prepararHistorias();
    $('#mobile-nav').querySelectorAll('button').forEach(b => {
      if (b.dataset.mobileTela === abaAtual) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
  }

  function irTela(destino, substituir = false) {
    if (destino === tela) return;
    mostrarTela(destino);
    if (state.sel || state.conflito || state.rota) select(null, { substituir });
    else { renderRight(); syncHash(substituir); }
    if (telasDeMais.has(destino)) $(`#${destino} [data-mobile-voltar]`).focus({ preventScroll: true });
  }

  function voltarTela() {
    const volta = history.state?.atlasVolta;
    const focarAba = () => $('#mobile-nav [aria-current]')?.focus({ preventScroll: true });
    if (volta) {
      addEventListener('popstate', focarAba, { once: true });
      history.go(-volta.passos);
    } else {
      irTela(abaAtual, true);   // link direto: a entrada anterior pode ser outro site
      focarAba();
    }
  }

  function telaDoLink(q, pais) {
    const pedido = q.get('tela');
    if (telasPrincipais.has(pedido) || telasDeMais.has(pedido)) return pedido;
    return pais || q.has('territorio') ? 'pais' : 'globo';
  }

  function dadosDaTela() {
    if (telasPrincipais.has(tela)) return null;
    const q = new URLSearchParams(location.hash.slice(1));
    const anterior = telaDoLink(q, byA2.has((q.get('pais') || '').toUpperCase()));
    const volta = history.state?.atlasVolta;
    if (anterior === tela && !volta) return null;   // um link direto segue sem origem
    return { atlasVolta: { tela: abaAtual, passos: anterior === tela ? volta.passos + 1 : 1 } };
  }

  // Centraliza o globo na faixa livre entre a legenda e a barra (ou o cartão do país), ou acima da apresentação.
  // Celular: os atalhos dos marcadores ficam logo abaixo da legenda, que muda de altura com a camada.
  function posAtalhos() {
    const box = $('#atalhos');
    if (!box) return;
    if (!mobile.matches) { box.style.top = ''; return; }
    const lg = $('#legend').getBoundingClientRect();
    if (lg.height) box.style.top = Math.round(lg.bottom + 6) + 'px';
  }
  function layoutGlobe() {
    posAtalhos();
    if (!globe) return;
    // Painéis em tela cheia cobrem o mapa. Poupa renderização até voltar ou apresentar.
    if (mobile.matches && tela !== 'globo' && !ap) {
      if (!globoPausado) { globe.pauseAnimation(); globoPausado = true; }
      return;
    }
    let x = 0, y = 0;
    if (ap) y = Math.round($('#apres').getBoundingClientRect().top / 2 - innerHeight / 2);
    else if (mobile.matches) {
      // a faixa livre começa embaixo dos atalhos (que ficam embaixo da legenda)
      const at = $('#atalhos').getBoundingClientRect();
      const topo = at.height ? at.bottom : $('#legend').getBoundingClientRect().bottom;
      const cartao = $('#mobile-cartao');
      const base = (cartao && cartao.offsetHeight ? cartao : $('#mobile-nav'))?.getBoundingClientRect().top ?? innerHeight;
      y = Math.round((topo + base) / 2 - innerHeight / 2);
    } else {
      const esquerda = $('#left').getBoundingClientRect().right;
      const direita = $('#right').getBoundingClientRect();
      const margem = direita.width ? innerWidth - direita.left : 0;
      const estilo = document.documentElement.style;
      estilo.setProperty('--limite-esq', esquerda + 'px');
      estilo.setProperty('--limite-dir', margem + 'px');
      x = Math.round((esquerda - margem) / 2);
      focoDaLegenda();   // o espaço entre os painéis mudou: a legenda pode ter passado a rolar, ou deixado de rolar
    }
    if (x !== offsetX || y !== offsetY) {
      offsetX = x;
      offsetY = y;
      globe.globeOffset([x, y]);
    }
    if (globoPausado) { globe.resumeAnimation(); globoPausado = false; }
  }

  /* ----------------------------------------------------------------- fontes */
  function renderFontes() {
    $('#fontes').innerHTML = `${mobile.matches ? voltarHTML : ''}<h2>Fontes dos dados</h2>
      <p class="sub">Coletados em ${esc(D.meta.geradoEm.split('-').reverse().join('/'))}. Conflitos: ${esc(D.meta.conflitosPeriodo)}.</p>
      <ul>${D.meta.fontes.map(f => `<li><b>${esc(f.o)}</b><span>${f.u ? `<a href="${esc(f.u)}" target="_blank" rel="noopener">${esc(f.f)}</a>` : esc(f.f)}</span>${
        f.cit ? `<small class="f-cit">${f.cit.map(esc).join(' · ')}${f.lic ? ` · Licença: ${esc(f.lic)}` : ''}</small>` : ''}${
        f.o.startsWith('Conflitos: partes') ? `<small class="f-cit">Cada conflito da lista reúne um ou mais registros da UCDP. Códigos: ${
          D.conflitos.filter(c => c.ucdp).map(c => `${esc(c.nome)}, ${c.ucdp.concat((c.unilateral || {}).ucdp || []).join(', ')}`).join('; ')}. Nomes de países e termos conhecidos vão em português; sigla e nome próprio de grupo ficam como na fonte.</small>` : ''}</li>`).join('')}</ul>`;
  }

  /* ------------------------------------------------------ cartão para redes */
  /* PNG 1080 × 1350 (retrato 4:5) desenhado num canvas fora do DOM. No celular a imagem
     aparece reduzida a ~35%: por isso nenhum texto tem menos de 30 px. */
  const CARD = { w: 1080, h: 1350, m: 72, top: 64 };
  const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  function carregarBandeira(a2) {
    return new Promise(res => {
      const img = new Image();
      const t = setTimeout(() => res(null), 8000);   // CDN lenta não trava o botão: segue sem bandeira
      img.crossOrigin = 'anonymous';   // antes do src: sem isso o canvas fica "contaminado" e o toBlob falha
      img.onload = () => { clearTimeout(t); res(img); };
      img.onerror = () => { clearTimeout(t); res(null); };
      img.src = `https://flagcdn.com/w640/${a2.toLowerCase()}.png`;
    });
  }

  // Fundo do cartão (img/fundo-cartao.png, mesma origem: não contamina o canvas). Carrega uma vez só;
  // se falhar, devolve null e o cartão mantém o degradê.
  let fundoCartao = null;
  function carregarFundo() {
    if (!fundoCartao) fundoCartao = new Promise(res => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => { fundoCartao = null; res(null); };   // tenta de novo no próximo cartão
      img.src = 'img/fundo-cartao.png';
    });
    return fundoCartao;
  }

  // Quebra o texto em linhas que cabem em maxW, medidas com a fonte atual do contexto.
  function quebrar(ctx, txt, maxW) {
    const linhas = []; let atual = '';
    txt.split(/\s+/).forEach(w => {
      const t = atual ? `${atual} ${w}` : w;
      if (atual && ctx.measureText(t).width > maxW) { linhas.push(atual); atual = w; } else atual = t;
    });
    if (atual) linhas.push(atual);
    return linhas;
  }

  // Só as fontes dos indicadores que aparecem com dado no cartão.
  function fontesCartao(p) {
    const de = ini => (D.meta.fontes.find(f => f.o.startsWith(ini)) || {}).f;
    const econ = [p.gdp, p.gdppc, p.mcap, p.pop].some(v => v != null);
    return [...new Set([econ && de('PIB, PIB per capita'), econ && p.fmi && de('PIB de Taiwan'),
      p.pol != null && de('Espectro político'), p.alin != null && de('Alinhamento')].filter(Boolean))];
  }
  // Até 3 linhas: nome completo das fontes; se não couber, só o nome antes do travessão; por fim, corta com reticências.
  function linhasFonte(ctx, nomes, maxW) {
    if (!nomes.length) return [];
    const txt = lista => `Fonte${lista.length > 1 ? 's' : ''}: ${lista.join(' · ')}`;
    let l = quebrar(ctx, txt(nomes), maxW);
    if (l.length <= 3) return l;
    l = quebrar(ctx, txt(nomes.map(f => f.split(' — ')[0])), maxW);
    if (l.length <= 3) return l;
    l = l.slice(0, 3);
    let u = l[2];
    while (u && ctx.measureText(`${u}…`).width > maxW) u = u.slice(0, -1);
    l[2] = `${u.trimEnd()}…`;
    return l;
  }

  function desenharCartao(p, flag, fundo) {
    const { w: W, h: H, m: M, top: T } = CARD, CW = W - 2 * M;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    const C = { text: css('--text'), text2: css('--text-2'), muted: css('--muted'), accent: css('--accent'), solid: css('--panel-solid'), bg: css('--bg'), ocean: css('--ocean') };
    const fam = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';
    const fonte = (px, peso = 400) => { ctx.font = `${peso} ${px}px ${fam}`; };
    const larg = (t, px, peso) => { fonte(px, peso); return ctx.measureText(t).width; };
    const texto = (t, x, y, px, cor, peso = 400, alin = 'left') => { fonte(px, peso); ctx.fillStyle = cor; ctx.textAlign = alin; ctx.fillText(t, x, y); };
    const caixa = (x, y, w, h, r) => {
      ctx.beginPath(); ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    };
    ctx.textBaseline = 'top';

    /* --- medidas primeiro, para distribuir o espaço que sobrar entre os blocos */
    const headH = flag ? 88 : 44;
    const flagW = flag ? Math.min(176, Math.round(headH * flag.naturalWidth / flag.naturalHeight)) : 0;

    // nome: o maior tamanho (mín. 84 px) que cabe em uma linha; senão, em duas; senão, 84 px com quantas precisar
    let nomePx = 84, nomeL = null;
    for (const [px, max] of [[104, 1], [96, 1], [88, 1], [84, 1], [96, 2], [88, 2], [84, 2]]) {
      fonte(px, 700);
      const l = quebrar(ctx, p.nome, CW);
      if (l.length <= max) { nomePx = px; nomeL = l; break; }
    }
    if (!nomeL) { fonte(84, 700); nomeL = quebrar(ctx, p.nome, CW); }
    const nomeLH = Math.round(nomePx * 1.08), nomeH = nomeL.length * nomeLH;

    const TILE_H = 184, TILE_GAP = 20, tilesH = TILE_H * 2 + TILE_GAP;

    const polVal = p.pol == null ? null : polLabel(p.pol);
    const alinVal = p.alin == null ? null : alinLabel(p.alin, p);
    const onuTit = `Votos na ONU${p.ano.alin ? ` · ${p.ano.alin}` : ''}`;
    // título e valor na mesma linha quando cabem; senão o valor desce
    const naLinha = (tit, val) => larg(tit, 32) + 32 + larg(val || 'sem dado', 36, 700) <= CW;
    const ROW = 48, BAR = 36;
    const espH = (naLinha('Espectro político', polVal) ? ROW : ROW * 2) + 14 + BAR;
    let onuH = (naLinha(onuTit, alinVal) ? ROW : ROW * 2) + 14 + BAR;
    const frase = p.voto ? `Votou igual aos EUA em ${p.voto.eua}% das vezes e igual à China em ${p.voto.china}%.` : '';
    fonte(30);
    const fraseL = frase ? quebrar(ctx, frase, CW) : [];
    if (fraseL.length) onuH += 18 + fraseL.length * 40;

    fonte(30);
    const fonteL = linhasFonte(ctx, fontesCartao(p), CW);
    const rodH = 28 + fonteL.length * 40 + 8 + 40;
    const rodY = H - T - rodH;

    const fixo = headH + 20 + nomeH + tilesH + espH + onuH;
    const gap = clamp((rodY - T - fixo) / 4, 14, 64);

    /* --- fundo: imagem escura (ou, sem ela, o azul-escuro do app), com um brilho discreto no alto */
    if (fundo && fundo.naturalWidth) {
      const k = Math.max(W / fundo.naturalWidth, H / fundo.naturalHeight);   // cobre o cartão inteiro (cover)
      const fw = fundo.naturalWidth * k, fh = fundo.naturalHeight * k;
      ctx.drawImage(fundo, (W - fw) / 2, (H - fh) / 2, fw, fh);
    } else {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, C.ocean); bg.addColorStop(1, C.bg);
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    }
    const glow = ctx.createRadialGradient(W * 0.85, 0, 0, W * 0.85, 0, 760);
    glow.addColorStop(0, 'rgba(57,135,229,.20)'); glow.addColorStop(1, 'rgba(57,135,229,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);

    /* --- cabeçalho: bandeira, região e nome */
    let y = T;
    const regiao = REGIAO[p.regiao] || p.regiao || '';
    if (flag) {
      ctx.save(); caixa(M, y, flagW, headH, 10); ctx.clip();
      ctx.drawImage(flag, M, y, flagW, headH); ctx.restore();
      caixa(M, y, flagW, headH, 10); ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2; ctx.stroke();
    }
    if (regiao) texto(regiao, M + (flag ? flagW + 28 : 0), y + (headH - 36) / 2, 34, C.text2);
    y += headH + 20;
    nomeL.forEach((l, i) => texto(l, M, y + i * nomeLH, nomePx, C.text, 700));
    y += nomeH + gap;

    /* --- os 4 números principais */
    const tile = (x, y0, w, rot, v, fmt, ano) => {
      caixa(x, y0, w, TILE_H, 20);
      ctx.fillStyle = 'rgba(255,255,255,.055)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.lineWidth = 2; ctx.stroke();
      const xi = x + 24, wi = w - 48;
      texto(rot, xi, y0 + 22, 32, C.text2);
      if (v == null) { texto('sem dado', xi, y0 + 74, 44, C.muted, 600); return; }
      // "US$" menor ao lado do número: assim valores como "US$ 30,51 tri" cabem com 64 px
      const s = fmt(v), pre = s.startsWith('US$ ') ? 'US$' : '', num = pre ? s.slice(4) : s;
      const preW = pre ? larg(pre, 36, 700) + 12 : 0;
      let px = 64;
      while (px > 52 && preW + larg(num, px, 700) > wi) px -= 2;
      ctx.textBaseline = 'alphabetic';
      const base = y0 + 124;
      if (pre) texto(pre, xi, base, 36, C.text2, 700);
      texto(num, xi + preW, base, px, C.text, 700);
      ctx.textBaseline = 'top';
      if (ano) texto(String(ano), xi, y0 + 140, 30, C.muted);
    };
    const tw = (CW - TILE_GAP) / 2, x2 = M + tw + TILE_GAP;
    tile(M, y, tw, 'PIB nominal', p.gdp, usd, p.ano.gdp);
    tile(x2, y, tw, 'PIB per capita', p.gdppc, usdPc, p.ano.gdppc);
    tile(M, y + TILE_H + TILE_GAP, tw, 'Valor da bolsa', p.mcap, usd, p.ano.mcap);
    tile(x2, y + TILE_H + TILE_GAP, tw, 'População', p.pop, popFmt, p.ano.pop);
    y += tilesH + gap;

    /* --- medidores divergentes (rampa vermelho ↔ azul da legenda do Escuro: o cartão tem fundo escuro em qualquer aparência) */
    const poloW = Math.max(...['Esquerda', 'Direita', 'China', 'EUA'].map(t => larg(t, 30))) + 24;
    const cabec = (tit, val) => {
      texto(tit, M, y + 6, 32, C.text2);
      const vy = naLinha(tit, val) ? y + 4 : y + ROW + 4;
      if (val) texto(val, M + CW, vy, 36, C.text, 700, 'right');
      else texto('sem dado', M + CW, vy, 36, C.muted, 600, 'right');
      y = vy + ROW - 4 + 14;
    };
    const barra = (v, polos) => {
      texto(polos[0], M, y + 3, 30, C.text2);
      texto(polos[1], M + CW, y + 3, 30, C.text2, 400, 'right');
      const x0 = M + poloW, bw = CW - 2 * poloW, by = y + 10, bh = 16;
      const g = ctx.createLinearGradient(x0, 0, x0 + bw, 0);
      const stops = divStops(ESCALAS_ESCURO);
      stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
      ctx.globalAlpha = v == null ? 0.3 : 1;   // sem dado: barra apagada e sem marca, para o layout não mudar
      caixa(x0, by, bw, bh, bh / 2); ctx.fillStyle = g; ctx.fill();
      ctx.globalAlpha = 1;
      if (v != null) {
        const mx = x0 + (v + 1) / 2 * bw, my = by + bh / 2;
        ctx.beginPath(); ctx.arc(mx, my, 19, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fill();
        ctx.beginPath(); ctx.arc(mx, my, 17, 0, Math.PI * 2); ctx.fillStyle = C.solid; ctx.fill();
        ctx.beginPath(); ctx.arc(mx, my, 10, 0, Math.PI * 2); ctx.fillStyle = C.text; ctx.fill();
      }
      y += BAR;
    };
    cabec('Espectro político', polVal);
    barra(p.pol, ['Esquerda', 'Direita']);
    y += gap;
    cabec(onuTit, alinVal);
    barra(p.alin, ['China', 'EUA']);
    if (fraseL.length) { y += 18; fraseL.forEach((l, i) => texto(l, M, y + i * 40, 30, C.text2)); }

    /* --- rodapé: fonte, data da coleta e assinatura */
    ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(M, rodY, CW, 2);
    fonteL.forEach((l, i) => texto(l, M, rodY + 28 + i * 40, 30, C.text2));
    const ly = rodY + 28 + fonteL.length * 40 + 8;
    texto(`Dados coletados em ${D.meta.geradoEm.split('-').reverse().join('/')}`, M, ly, 30, C.text2);
    const assW = larg('Atlas Geopolítico', 32, 700);
    texto('Atlas Geopolítico', M + CW, ly - 1, 32, C.text, 700, 'right');
    ctx.beginPath(); ctx.arc(M + CW - assW - 20, ly + 17, 8, 0, Math.PI * 2); ctx.fillStyle = C.accent; ctx.fill();
    return cv;
  }

  // Devolve o canvas pronto para exportar (o botão usa esta mesma função; no console: __atlas.cartao('BR')).
  async function cartao(a2) {
    const p = byA2.get(String(a2 || '').toUpperCase());
    if (!p) throw new Error(`Cartão: país sem dados (${a2})`);
    if (document.fonts) await document.fonts.ready;
    const [flag, fundo] = await Promise.all([carregarBandeira(p.a2), carregarFundo()]);
    let cv = desenharCartao(p, flag, fundo);
    if (flag) {
      // se a CDN não mandou CORS, a bandeira contamina o canvas e a exportação falharia: refaz sem ela
      try { cv.getContext('2d').getImageData(0, 0, 1, 1); } catch (e) { cv = desenharCartao(p, null, fundo); }
    }
    return cv;
  }

  // No celular, tenta a folha de compartilhar do sistema; senão (ou em tela larga) baixa o arquivo.
  // Cancelar a folha (AbortError) não é erro. Qualquer outro erro do share cai no download.
  // Obs.: o share vem depois de awaits; o Chrome mantém o gesto por alguns segundos, o Safari pode recusar
  // (NotAllowedError) e então cai no download. A media query é relida a cada chamada (testável no console).
  async function entregarCartao(blob, nome, titulo) {
    const arquivo = new File([blob], nome, { type: 'image/png' });
    if (matchMedia(mobile.media).matches && navigator.share && navigator.canShare && navigator.canShare({ files: [arquivo] })) {
      try {
        await navigator.share({ files: [arquivo], title: titulo });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), { href: url, download: nome });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);   // revogar na hora pode cancelar o download em alguns navegadores
  }

  async function baixarCartao(b) {
    const p = state.sel && state.sel.p;
    if (!p || b.disabled) return;
    const msg = b.parentElement.querySelector('[data-cartao-msg]');
    const rotulo = b.textContent;
    b.disabled = true; b.textContent = 'Gerando…';
    if (msg) msg.hidden = true;
    try {
      const cv = await cartao(p.a2);
      const blob = await new Promise((res, rej) => cv.toBlob(bl => bl ? res(bl) : rej(new Error('Cartão: PNG vazio')), 'image/png'));
      await entregarCartao(blob, `atlas-${slug(p.nome)}.png`, `Atlas Geopolítico · ${p.nome}`);
    } catch (err) {
      console.error(err);
      if (msg) { msg.textContent = 'Não foi possível gerar o cartão. Tente de novo.'; msg.hidden = false; }
    } finally {
      b.disabled = false; b.textContent = rotulo;
    }
  }

  /* ------------------------------------------- página do país no celular
     Cabeçalho fixo (voltar, bandeira, nome, região) e abas; a camada do globo, com a posição, abre a aba Resumo (A-55). As seções são as mesmas do
     perfil do computador (perfilHTML), só distribuídas. A aba aberta fica em state.tab e no link (aba=). */
  const ABAS_PAIS = [['perfil', 'Resumo'], ['politica', 'Política'], ['energia', 'Energia'], ['comercio', 'Comércio'], ['sociedade', 'Sociedade'], ['comparar', 'Comparar']];
  const abaPaisValida = id => ABAS_PAIS.some(([k]) => k === id);
  const vazioAba = txt => `<div class="hint">${txt}</div>`;

  function paisCelularHTML() {
    const { p, nome } = state.sel;
    if (!p) return `<section id="mobile-pais" aria-label="Perfil do país">${voltarHTML}${rightHTML()}</section>`;
    const aba = abaPaisValida(state.tab) ? state.tab : 'perfil';
    const s = perfilHTML(p, true);
    let corpo;
    if (aba === 'comparar') corpo = compararHTML(p);
    else if (aba === 'perfil') {
      corpo = `${s.destaque}${s.numeros}${s.macro}
        <div class="mp-acoes">
          <button type="button" class="btn" data-mp-aba="comparar">Comparar</button>
          <button type="button" class="btn" data-cartao>Cartão</button>
          <button type="button" class="btn" data-enviar>Enviar</button>
          <p class="cartao-msg" data-cartao-msg role="status" hidden></p>
          <p class="cartao-msg envio-msg" data-enviar-msg role="status" hidden></p>
        </div>${s.series}${s.blocos}${s.emp}${s.nota}`;
    } else {
      const secoes = {
        politica: s.politica,
        energia: s.energia || vazioAba('As fontes do Atlas não trazem dados de energia para este país.'),
        // minerais e chips ficam no Comércio: falam da posição do país nas cadeias de suprimento, ao lado do que ele exporta
        comercio: s.trade + s.prod + s.minerais + s.exporta + s.importa || vazioAba('As fontes do Atlas não trazem dados de comércio exterior para este país.'),
        sociedade: s.rel + s.conf + s.mil || vazioAba('Sem dados de religião, violência organizada ou gasto militar para este país.'),
      };
      corpo = secoes[aba] + s.nota;
    }
    const abas = ABAS_PAIS.map(([k, rot]) => `<button type="button" role="tab" id="mp-aba-${k}" aria-controls="mp-painel"
        aria-selected="${k === aba}" tabindex="${k === aba ? 0 : -1}" data-mp-aba="${k}">${rot}</button>`).join('');
    return `<section id="mobile-pais" aria-label="Perfil do país">
      <div class="mp-fixo">
        <header class="mp-head">
          <button type="button" class="mp-voltar" data-mobile-voltar aria-label="Voltar" title="Voltar">←</button>
          <img src="https://flagcdn.com/w80/${p.a2.toLowerCase()}.png" alt="" onerror="this.remove()">
          <div class="mp-nome"><h2>${esc(nome)}</h2><div class="sub">${esc(REGIAO[p.regiao] || p.regiao || '')}</div></div>
          ${favPaisHTML(p, 'fav-mp')}
        </header>
        ${FAV_PAIS_AVISO}
        <div class="mp-abas" role="tablist" aria-label="Seções do país">${abas}</div>
      </div>
      <div class="mp-painel" id="mp-painel" role="tabpanel" aria-labelledby="mp-aba-${aba}" tabindex="0">${corpo}</div>
    </section>`;
  }

  // Depois de redesenhar: a aba aberta fica visível na fileira, que rola para o lado.
  function mostrarAbaAtiva() {
    const barra = $('#right .mp-abas'), b = barra && barra.querySelector('[aria-selected="true"]');
    if (b) barra.scrollLeft = b.offsetLeft - (barra.clientWidth - b.offsetWidth) / 2;
    // A altura do cabeçalho fixo vira variável CSS: o cabeçalho do comparador (.cmp-pick) fica preso logo abaixo dele.
    const fixo = $('#right .mp-fixo');
    if (medidorFixo) { medidorFixo.disconnect(); medidorFixo = null; }
    if (fixo) {
      const medir = () => { const h = fixo.offsetHeight; if (h) $('#right').style.setProperty('--mp-fixo-alto', h + 'px'); };
      medir();
      if (window.ResizeObserver) { medidorFixo = new ResizeObserver(medir); medidorFixo.observe(fixo); }
    }
  }

  // Troca de aba: entra no link e no histórico como as outras mudanças; o redesenho volta a rolagem ao topo.
  function trocarAbaPais(id, focar) {
    if (!abaPaisValida(id)) return;
    if (id !== state.tab) { state.tab = id; cmpEscolhendo = null; renderRight(); syncHash(); }
    if (focar) $(`#mp-aba-${id}`)?.focus({ preventScroll: true });
  }

  // Enviar: folha de compartilhar do sistema; sem ela, copia o link e avisa.
  async function enviarLink(b) {
    const p = state.sel && state.sel.p;
    if (!p) return;
    const url = location.href, msg = b.parentElement.querySelector('[data-enviar-msg]');
    const avisar = txt => {
      if (!msg) return;
      msg.hidden = false; msg.textContent = txt;
      clearTimeout(enviarLink.t); enviarLink.t = setTimeout(() => { msg.hidden = true; }, 5000);
    };
    if (msg) msg.hidden = true;
    if (navigator.share) {
      try { await navigator.share({ title: `Atlas Geopolítico · ${p.nome}`, url }); return; } catch (err) {
        if (err && err.name === 'AbortError') return;   // a pessoa fechou a folha: não é erro
      }
    }
    let copiou = false;
    try { await navigator.clipboard.writeText(url); copiou = true; } catch (e) {
      // sem a API (página fora de https): o jeito antigo, por um campo temporário
      const t = Object.assign(document.createElement('textarea'), { value: url });
      t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      try { copiou = document.execCommand('copy'); } catch (e2) { copiou = false; }
      t.remove();
      b.focus({ preventScroll: true });
    }
    avisar(copiou ? 'Link copiado. É só colar onde quiser enviar.' : 'Não deu para copiar. O link do país está na barra de endereço.');
  }

  $('#right').addEventListener('click', e => {
    const b = e.target.closest('[data-mp-aba],[data-enviar]');
    if (!b) return;
    if (b.hasAttribute('data-enviar')) enviarLink(b);
    else trocarAbaPais(b.dataset.mpAba, true);   // o botão some no redesenho: o foco vai para a aba aberta
  });
  // Setas, Home e End andam entre as abas; Enter ou espaço abre (ativação manual: não enche o histórico).
  $('#right').addEventListener('keydown', e => {
    const t = e.target.closest && e.target.closest('.mp-abas [role="tab"]');
    if (!t || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const abas = [...t.parentElement.children], i = abas.indexOf(t), n = abas.length;
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + n) % n;
    e.preventDefault();
    abas[j].focus();
    abas[j].scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });

  /* ------------------------------------------------------ link compartilhável */
  /* O que está na tela fica no #hash da URL, para o link abrir igual em outro lugar.
     Só entra o que foge do padrão (menos os marcadores, que sempre entram): #pais=BR&camada=og&aba=comparar&vs=AR&sem=flux,garg */
  const LAYER_PADRAO = 'gdp';
  let restaurando = false, entradaFeita = false;

  function hashNow(telaDoDesktop = null, territorioDesktop = null) {
    const q = [], p = state.sel && state.sel.p;
    if (p) q.push('pais=' + p.a2);
    else if (state.conflito) {   // painel da zona (no celular, o cartão sobre o globo; detalhe=1: o cartão aberto por inteiro)
      q.push('conflito=' + encodeURIComponent(state.conflito));
      if (mobile.matches && state.confCheio === state.conflito && temCheio(zonaDoId(state.conflito))) q.push('detalhe=1');
    }
    else if (state.rota) {   // painel da rota (no celular, o cartão sobre o globo); setas: de que país eram as setas no globo
      q.push(`rota=${state.rota.de}-${state.rota.para}`);
      if (state.rota.setas) q.push('setas=' + state.rota.setas);
    }
    if (state.layer !== LAYER_PADRAO) q.push('camada=' + state.layer);
    if (state.rk) q.push('ranking=' + state.rk);   // só quando o ranking foi trocado nele mesmo (difere da camada)
    if (state.bloco) q.push('bloco=' + state.bloco);
    if (p && state.tab !== 'perfil' && (mobile.matches || state.tab === 'comparar')) { q.push('aba=' + state.tab); if (state.tab === 'comparar' && state.cmp) q.push('vs=' + state.cmp); }
    const sem = OVERLAYS.filter(o => !state.show[o.id]).map(o => o.id);
    const fim = [];
    const rota = mobile.matches ? tela : telaDoDesktop;
    const territorio = mobile.matches ? state.sel && !p && state.sel.nome : territorioDesktop;
    // Com país, "tela=globo" é o cartão do país: sem ela, #pais=BR continua abrindo a página do país.
    if (rota && (rota !== 'globo' || p || territorio)) fim.push('tela=' + rota);
    if ((rota === 'pais' || rota === 'globo') && territorio) fim.push('territorio=' + encodeURIComponent(territorio));
    // Visão limpa (A-52: camada padrão, nada aberto, nenhum marcador; no celular, a tela Globo sem cartão): endereço sem #.
    // É o que a visita sem estado abre, então o link vale igual nas duas larguras.
    if (!q.length && !fim.length && sem.length === OVERLAYS.length) return '';
    // Fora dela, o padrão dos marcadores dos links antigos depende da largura (celular: só conflitos; computador: todos),
    // então o link sempre diz quais valem ("nenhum" = todos ligados): assim ele abre igual nos dois aparelhos.
    q.push('sem=' + (sem.length ? sem.join(',') : 'nenhum'), ...fim);
    return '#' + q.join('&');
  }
  const urlDe = h => h || location.pathname + location.search;
  // Cada mudança vira uma entrada no histórico: voltar/avançar do navegador desfazem e refazem.
  function syncHash(substituir = false) {
    if (restaurando || ap) return;   // os passos da apresentação não entram no link nem no histórico
    const h = hashNow();
    if (h === location.hash) return;
    if (substituir) history.replaceState(history.state, '', urlDe(h));   // mantém os dados da tela do celular
    else history.pushState(mobile.matches ? dadosDaTela() : null, '', urlDe(h));
  }
  // Rota do link: os dois códigos têm de ser países do Atlas com essa rota nos dados; setas só vale se for uma das pontas.
  function rotaDoLink(q) {
    const m = /^([a-z]{2})-([a-z]{2})$/i.exec(q.get('rota') || '');
    if (!m) return null;
    const de = m[1].toUpperCase(), para = m[2].toUpperCase(), r = rotaDados(de, para, (q.get('setas') || '').toUpperCase() || null);
    return r ? { de, para, setas: r.setas } : null;
  }
  // Lê o hash e põe a tela nesse estado. Valor desconhecido é ignorado (cai no padrão).
  function applyHash() {
    sincronizarLargura();   // tudo abaixo lê mobile.matches: as peças da largura atual têm de estar no lugar
    const q = new URLSearchParams(location.hash.slice(1));
    const pais = byA2.get((q.get('pais') || '').toUpperCase());
    const territorio = mobile.matches && q.get('territorio');
    // O polígono de um território sem dados só pode ser encontrado depois de carregar o mapa.
    const aguardaMapa = territorio && !features.length && !$('#loading')?.classList.contains('err');
    const featTerritorio = territorio && features.find(f => !byId.has(f.id) && f.properties.name === territorio);
    const destino = telaDoLink(q, !!pais);
    // No celular o país vale na página dele (tela=pais) e no cartão sobre o globo (tela=globo).
    const abrirPais = !mobile.matches || destino === 'pais' || destino === 'globo';
    const p = abrirPais ? pais : null;
    // zona de conflito do link: só sem país e, no celular, na tela Globo (é o cartão sobre o globo)
    const zonaPedida = !pais && !territorio && (!mobile.matches || destino === 'globo') ? zonaDoId(q.get('conflito')) : null;
    // rota do link (#rota=BR-CN, com &setas=BR opcional): mesma regra da zona; com as duas no link, vale a zona
    const rotaPedida = !pais && !territorio && (!mobile.matches || destino === 'globo') ? rotaDoLink(q) : null;
    const cartaoAntes = cartaoAberto();
    const vs = (q.get('vs') || '').toUpperCase();
    const camada = q.get('camada');
    // Com "sem" no link (mesmo "nenhum"), vale ao pé da letra em qualquer largura (valor desconhecido na lista é ignorado).
    // Sem ele: endereço sem estado nenhum é a visão limpa (A-52, nenhum marcador); link antigo com estado vale o padrão da largura.
    const sem = q.has('sem') ? q.get('sem').split(',') : null;
    const semEstado = ![...q.keys()].length;
    // A-58: só a primeira entrada sem estado usa a visão inicial guardada. Link com qualquer estado vale como está, e
    // nada aqui grava preferência. Depois da entrada (Voltar até um endereço limpo, troca de largura) vale a visão limpa.
    const inicio = semEstado && !entradaFeita ? prefs.inicio : null;
    entradaFeita = true;
    const padrao = inicio ? Object.fromEntries(OVERLAYS.map(o => [o.id, inicio.marcadores.includes(o.id)]))
      : semEstado ? Object.fromEntries(OVERLAYS.map(o => [o.id, false])) : marcadoresPadrao();
    // história do link: abre por cima do estado acima quando o globo estiver pronto
    const historia = NOME_ROTEIRO.test(q.get('historia') || '') ? q.get('historia') : null;
    restaurando = true;
    cmpEscolhendo = null;
    try {
      state.layer = inicio ? inicio.camada : Object.hasOwn(layerById, camada) ? camada : LAYER_PADRAO;
      // giro guardado: nunca com o aparelho pedindo menos movimento (a preferência fica guardada)
      if (inicio && inicio.giro && !reduceMotion) setSpin(true);
      state.rk = rkValido(q.get('ranking'));
      state.bloco = blocoById.has(q.get('bloco')) ? q.get('bloco') : null;
      $('#bloco').value = state.bloco || '';
      OVERLAYS.forEach(o => { state.show[o.id] = sem ? !sem.includes(o.id) : padrao[o.id]; });
      // aba= das abas do celular (resumo é o padrão, sem parâmetro); no computador, qualquer uma fora "comparar" mostra o perfil
      state.tab = p && abaPaisValida(q.get('aba')) ? q.get('aba') : 'perfil';
      if (mobile.matches) {
        const rota = destino === 'pais' && !p && !featTerritorio && !aguardaMapa ? 'globo' : destino;
        mostrarTela(rota, history.state?.atlasVolta?.tela || 'globo');
      }
      if (p) {
        // seleciona de novo também quando o globo acabou de carregar e a seleção ainda não aponta para o polígono real
        const feat = featById.get(p.id);
        if (!state.sel || state.sel.p !== p || (feat && state.sel.feat !== feat)) selectA2(p.a2);
        state.cmp = byA2.has(vs) && vs !== p.a2 ? vs : null;
      } else if (abrirPais && featTerritorio) select(featTerritorio);
      else if (state.sel) select(null);
      // depois do select, que fecha a zona; com as zonas desligadas no link, o painel não abre
      const zona = zonaPedida && state.show.conf ? zonaPedida : null;
      state.conflito = zona ? zonaId(zona) : null;
      state.confCheio = zona && temCheio(zona) && mobile.matches && q.get('detalhe') === '1' ? zonaId(zona) : null;
      if (!zona) zonaVoada = null;
      state.rota = !zona && rotaPedida ? rotaPedida : null;
      if (!state.rota) rotaVoada = null;
      renderLeft(); renderLegend(); renderRight(); repaint(); updateOverlays();
    } finally { restaurando = false; }
    // link com zona (ao carregar, ou voltar e avançar do navegador): a câmera vai até ela uma vez
    if (state.conflito && globe && zonaVoada !== state.conflito) voarZona(zonaAberta());
    if (state.rota && globe && rotaVoada !== idRota(state.rota)) voarRota(rotaAberta());
    // "Voltar" do navegador a partir do cartão: fecha o cartão como o botão de fechar, na visão geral.
    if (cartaoAntes && !state.sel && !state.conflito && !state.rota && tela === 'globo' && globe) globe.pointOfView(home(), 900);
    if (aguardaMapa) return;
    // No computador, preserva a rota recebida de um celular, sem aplicá-la aos painéis.
    const rotaDesktop = q.has('tela') ? destino : null;
    let h = hashNow(rotaDesktop, q.get('territorio'));
    if (historia) h = comHistoria(h, historia);
    if (h !== location.hash) history.replaceState(history.state, '', urlDe(h));
    if (historia && globe && !ap && !apCarregando) {
      apresentar(historia).then(ok => {
        // história que não abriu (nome errado, arquivo faltando): sai do link
        if (!ok && !ap && !apCarregando && /(^#|&)historia=/.test(location.hash)) history.replaceState(history.state, '', urlDe(semHistoria(location.hash)));
      });
    }
  }

  /* ---------------------------------------------------------------- eventos */
  function setLayer(id) {
    state.layer = id;
    state.rk = null;   // trocar a camada do globo leva o ranking junto
    renderLeft(); renderLegend(); renderRight(); repaint();
    syncHash();
  }

  /* Ranking escolhido no próprio ranking: não repinta o globo nem mexe nas camadas. Igual à camada do globo vira null
     (segue o globo). Só indicadores com ranking; o que não for vira null. */
  function rkValido(id) { return Object.hasOwn(layerById, id) && rankeavel(layerById[id]) && id !== state.layer ? id : null; }
  function setRanking(id) {
    if (!Object.hasOwn(layerById, id) || !rankeavel(layerById[id])) return;
    state.rk = rkValido(id);
    renderRight();
    $('#right').scrollTop = 0;   // lista nova começa do primeiro
    $('#rk-escolha')?.focus({ preventScroll: true });   // o painel foi redesenhado: o foco volta ao seletor
    syncHash(true);   // substitui: as setas no seletor fechado não viram uma entrada do histórico por tecla
  }

  // Bloco em destaque (null = nenhum): pinta o globo de novo e mostra a soma no painel direito
  // fecharPais: ao escolher um bloco, o painel dele aparece no lugar do perfil aberto
  function setBloco(id, fecharPais = false) {
    state.bloco = blocoById.has(id) ? id : null;
    $('#bloco').value = state.bloco || '';
    if (fecharPais && state.bloco && (state.sel || state.conflito || state.rota)) { select(null); return; }   // select repinta, redesenha e grava o link
    repaint(); renderRight();
    syncHash();
  }
  $('#bloco').innerHTML = '<option value="">Nenhum</option>' + BLOCOS.map(b => `<option value="${esc(b.id)}">${esc(b.nome)}</option>`).join('');
  $('#bloco').addEventListener('change', e => {
    if (mobile.matches) mostrarTela('globo');
    setBloco(e.target.value, true);
  });

  $('#left').addEventListener('click', e => {
    const g = e.target.closest('[data-grupo]');
    if (g) {   // abre ou fecha o grupo; o foco fica no cabeçalho (renderLeft devolve)
      if (gruposAbertos.has(g.dataset.grupo)) gruposAbertos.delete(g.dataset.grupo); else gruposAbertos.add(g.dataset.grupo);
      abertosSozinhos.delete(g.dataset.grupo);   // tocado pelo usuário: não fecha mais sozinho
      renderLeft();
      return;
    }
    if (e.target.closest('#tema-atalho')) { setAparencia(proximaAparencia()); return; }
    const f = e.target.closest('[data-fav-camada-atual],[data-fav-abrir-pais],[data-fav-tirar-pais],[data-fav-abrir-camada],[data-fav-tirar-camada]');
    if (f) { acaoFavorito(f); return; }
    const b = e.target.closest('[data-layer],[data-overlay],[data-mineral],[data-etapa],[data-conf-lista],[data-conflito]');
    if (!b || b.disabled) return;
    if (b.hasAttribute('data-conf-lista')) {
      state.confLista = !state.confLista;
      renderLeft();
      $('#left [data-conf-lista]')?.focus({ preventScroll: true });   // o painel foi redesenhado: o foco volta ao botão
      return;
    }
    if (b.dataset.conflito) {
      // a linha da lista abre o painel do conflito; com as zonas desligadas, liga de novo (sem elas o painel não abre)
      const zona = zonaDoId(b.dataset.conflito);
      if (!zona) return;
      if (!state.show.conf) { state.show.conf = true; renderLeft(); renderLegend(); updateOverlays(); }
      abrirConflito(zona);
      return;
    }
    // mineral: a camada da etapa escolhida (ou a única que ele tem)
    const alvo = b.dataset.mineral ? (camadaMineral(b.dataset.mineral, etapaPref) || LAYERS.find(l => l.mineral === b.dataset.mineral)).id
      : b.dataset.layer;
    if (alvo) {
      if (mobile.matches) mostrarTela('globo');
      trocaPelaLista = true;
      setLayer(alvo);
    } else if (b.dataset.etapa) {
      // com um mineral no mapa, a etapa troca a camada; sem ele, só fica guardada para o próximo mineral
      etapaPref = b.dataset.etapa;
      const outra = L().mineral && camadaMineral(L().mineral, etapaPref);
      if (outra && outra.id !== state.layer) {
        if (mobile.matches) mostrarTela('globo');
        trocaPelaLista = true;
        setLayer(outra.id);
      } else { trocaPelaLista = true; renderLeft(); }
      if (!mobile.matches) $(`#left [data-etapa="${etapaPref}"]`)?.focus();   // o painel foi redesenhado: o foco volta ao botão
    } else alternarMarcador(b.dataset.overlay);
  });
  // Liga ou desliga um marcador sem mexer na camada. Um caminho só para a chave do grupo Marcadores e para os atalhos.
  function alternarMarcador(id) {
    if (!OVERLAYS.some(o => o.id === id)) return;
    state.show[id] = !state.show[id];
    // desligar as zonas fecha o painel da zona aberta
    if (!state.show.conf && state.conflito) { state.conflito = null; state.confCheio = null; zonaVoada = null; repaint(); renderRight(); }
    renderLeft(); renderLegend(); updateOverlays();
    syncHash();
  }
  // ✓ e borda/fundo marcam o ligado (não só a cor); o sinal de cada marcador é o mesmo das chaves do grupo Marcadores
  $('#atalhos').innerHTML = OVERLAYS.map(o => `<button type="button" class="atalho" data-atalho="${o.id}" aria-pressed="${!!state.show[o.id]}">`
      + `<i class="atalho-marca" aria-hidden="true">✓</i>${esc(o.curto)}${o.sw}</button>`).join('')
    + '<button type="button" id="btn-rotas" class="atalho atalho-pausa" aria-pressed="false" title="Para o movimento das setas das rotas; os traços continuam no globo" hidden>'
    + '<i class="atalho-marca" aria-hidden="true">✓</i>Pausar rotas</button>';
  $('#atalhos').addEventListener('click', e => {
    const b = e.target.closest('[data-atalho]');
    if (b) alternarMarcador(b.dataset.atalho);
    else if (e.target.closest('#btn-rotas')) pausarRotas(!rotasPausadas);
  });
  $('#legend').addEventListener('click', () => {
    if (mobile.matches) irTela('camadas');
  });
  document.addEventListener('click', e => {
    if (!mobile.matches) return;
    const aba = e.target.closest('[data-mobile-tela]');
    if (aba) irTela(aba.dataset.mobileTela);
    else if (e.target.closest('[data-mobile-voltar]')) voltarTela();
  });
  $('#right').addEventListener('click', e => {
    const b = e.target.closest('[data-sel],[data-tab],[data-close],[data-rk-todos],[data-cartao],[data-bloco-limpar],[data-zona-pais],[data-rota],[data-rota-pais],[data-ctx-garg],[data-ctx-mineral]');
    if (!b) return;
    if (b.dataset.ctxGarg) verGargalo(b.dataset.ctxGarg);
    else if (b.dataset.ctxMineral) verMineral(b.dataset.ctxMineral);
    else if (b.dataset.zonaPais || b.dataset.rotaPais) abrirPaisDaZona(b.dataset.zonaPais || b.dataset.rotaPais);
    else if (b.dataset.rota) { const [de, para] = b.dataset.rota.split('-'); abrirRota(de, para, b.dataset.setas, { voar: true }); }
    else if (b.hasAttribute('data-bloco-limpar')) setBloco(null);
    else if (b.hasAttribute('data-cartao')) baixarCartao(b);
    else if (b.hasAttribute('data-rk-todos')) {
      // o painel é redesenhado inteiro: devolve o foco ao botão para o teclado e o leitor de tela não se perderem
      state.rkTodos = !state.rkTodos; renderRight();
      const novo = $('#right [data-rk-todos]'); if (novo) novo.focus();
    }
    else if (b.dataset.sel) selectA2(b.dataset.sel);
    else if (b.dataset.tab) { state.tab = b.dataset.tab; renderRight(); syncHash(); }
    else select(null);
  });
  // estrela do país (cabeçalho do perfil e da página do país)
  $('#right').addEventListener('click', e => {
    const b = e.target.closest('[data-fav-pais]');
    if (b) alternarFavPais(b.dataset.favPais);
  });
  $('#right').addEventListener('change', e => {
    if (e.target.id === 'cmp-b') { state.cmp = e.target.value; renderRight(); syncHash(); }
    else if (e.target.id === 'rk-escolha') setRanking(e.target.value);
  });

  /* ------------------------------------------------------------------ busca */
  const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const norm = s => fold(s).trim();
  // Nome sem acento, letra a letra, guardando a posição no nome original (para destacar o trecho certo).
  const BUSCA = D.paises.map(p => {
    let n = ''; const pos = [];
    for (let i = 0; i < p.nome.length; i++) { const c = fold(p.nome[i]); n += c; for (let k = 0; k < c.length; k++) pos.push(i); }
    return { p, n, pos, a2: p.a2.toLowerCase(), a3: (p.a3 || '').toLowerCase() };
  }).sort((x, y) => x.p.nome.localeCompare(y.p.nome, 'pt-BR'));
  const inicioPalavra = (n, q) => { for (let i = n.indexOf(q); i >= 0; i = n.indexOf(q, i + 1)) if (i === 0 || !/[a-z0-9]/.test(n[i - 1])) return i; return -1; };

  // Ordem: código exato, começo do nome, começo de palavra, trecho em qualquer lugar (só com 2+ letras).
  function sugerir(texto) {
    const q = norm(texto), grupos = [[], [], [], []];
    if (!q) return [];
    for (const it of BUSCA) {
      const w = inicioPalavra(it.n, q), t = it.n.indexOf(q);
      const g = q === it.a2 || q === it.a3 ? 0 : t === 0 ? 1 : w > 0 ? 2 : t > 0 && q.length > 1 ? 3 : -1;
      if (g >= 0) grupos[g].push({ p: it.p, ini: w >= 0 ? w : t, it, q });
    }
    return grupos.flat().slice(0, 8);
  }
  function nomeDestacado({ p, ini, it, q }) {
    if (ini < 0) return esc(p.nome);
    const a = it.pos[ini], b = it.pos[ini + q.length - 1] + 1;
    return `${esc(p.nome.slice(0, a))}<mark>${esc(p.nome.slice(a, b))}</mark>${esc(p.nome.slice(b))}`;
  }

  const campo = $('#search'), lista = $('#search-list');
  let sugs = [], ativa = -1;

  function posLista() {
    if (mobile.matches) return;   // as sugestões fazem parte da rolagem da tela Buscar
    const r = campo.getBoundingClientRect();
    const top = r.bottom + 6;
    const vv = window.visualViewport, alto = vv ? vv.offsetTop + vv.height : innerHeight;
    Object.assign(lista.style, {
      top: top + 'px', left: r.left + 'px',
      width: Math.max(r.width, 300) + 'px',
      maxHeight: Math.max(120, alto - top - 10) + 'px',
    });
  }
  function marcarAtiva(i) {
    ativa = i;
    lista.querySelectorAll('[role="option"]').forEach((li, k) => li.setAttribute('aria-selected', String(k === i)));
    const li = i >= 0 ? lista.children[i] : null;
    if (li) { campo.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); }
    else campo.removeAttribute('aria-activedescendant');
  }
  function fecharLista() {
    lista.hidden = true; sugs = []; ativa = -1;
    campo.setAttribute('aria-expanded', 'false');
    campo.removeAttribute('aria-activedescendant');
  }
  function abrirLista() {
    if (!campo.value.trim()) { fecharLista(); return; }
    sugs = sugerir(campo.value); ativa = -1;
    lista.innerHTML = sugs.length ? sugs.map(s =>
      `<li role="option" id="sug-${s.p.a2}" aria-selected="false" data-a2="${s.p.a2}">
        <img src="https://flagcdn.com/w80/${s.p.a2.toLowerCase()}.png" alt="" onerror="this.remove()">
        <span class="sug-nome">${nomeDestacado(s)}</span><small>${esc(s.p.a3 || '')}</small></li>`).join('')
      : '<li role="option" aria-disabled="true" aria-selected="false" class="sug-vazia">Nenhum país encontrado</li>';
    lista.hidden = false;
    campo.setAttribute('aria-expanded', 'true');
    campo.removeAttribute('aria-activedescendant');
    posLista();
  }
  function escolher(a2) {
    const p = byA2.get(a2); if (!p) return;
    fecharLista();
    campo.value = '';   // o nome já aparece no perfil; deixá-lo aqui ficaria errado quando a seleção muda por outro caminho
    selectA2(a2);
    if (mobile.matches) campo.blur();   // recolhe o teclado virtual
  }

  campo.addEventListener('input', abrirLista);
  campo.addEventListener('blur', fecharLista);
  campo.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (lista.hidden) { abrirLista(); if (lista.hidden) return; }
      if (!sugs.length) return;
      const n = sugs.length, passo = e.key === 'ArrowDown' ? 1 : -1;
      marcarAtiva(ativa < 0 ? (passo > 0 ? 0 : n - 1) : (ativa + passo + n) % n);
    } else if (e.key === 'Enter') {
      const s = lista.hidden ? sugerir(campo.value) : sugs;
      const alvo = s[ativa >= 0 ? ativa : 0];
      if (alvo) { e.preventDefault(); escolher(alvo.p.a2); }
    } else if (e.key === 'Escape' && !lista.hidden) {
      e.preventDefault(); e.stopPropagation();   // só fecha a lista: não apaga o texto nem passa para o Esc global
      fecharLista();
    }
  });
  // sem isso o campo perde o foco (e a lista some) antes do clique ou toque chegar à sugestão
  lista.addEventListener('mousedown', e => e.preventDefault());
  lista.addEventListener('click', e => {
    const li = e.target.closest('[data-a2]');
    if (li) escolher(li.dataset.a2);
  });
  // no iPhone tocar no globo nem sempre tira o foco do campo
  document.addEventListener('pointerdown', e => {
    if (!lista.hidden && e.target !== campo && !lista.contains(e.target)) fecharLista();
  });
  const reposLista = () => { if (!lista.hidden) posLista(); };
  addEventListener('resize', reposLista);
  $('#left').addEventListener('scroll', reposLista);
  if (window.visualViewport) visualViewport.addEventListener('resize', reposLista);

  $('#btn-spin').addEventListener('click', () => setSpin(!state.spin));
  document.addEventListener('click', e => {
    if (!e.target.closest('#aparencia, #aparencia-camadas')) return;
    const b = e.target.closest('[data-aparencia]');
    if (b) setAparencia(b.dataset.aparencia);
  });
  // "Visão geral": só fecha o que está aberto (país, zona, rota) e afasta a câmera; camada e marcadores ficam.
  $('#btn-reset').addEventListener('click', () => {
    if (mobile.matches) mostrarTela('globo');
    select(null);
    if (globe) globe.pointOfView(home(), 900);
  });
  /* "Visão inicial" (A-52): a visão da visita sem estado. PIB nominal, nenhum marcador, sem giro, sem país, zona, rota ou
     bloco, ranking seguindo a camada, câmera na posição inicial; no celular, a tela Globo. Uma entrada só no histórico
     (Voltar desfaz). Não toca no armazenamento do aparelho (tema) nem na pausa das rotas. */
  // A-58: com uma visão inicial guardada, vai a ela (camada, marcadores e giro guardados; o resto fecha igual). Não grava
  // nem apaga nada do armazenamento. O giro guardado não liga com o aparelho pedindo menos movimento.
  function visaoInicial() {
    if (ap) return;
    const ini = prefs.inicio;
    cmpEscolhendo = null;
    restaurando = true;   // um syncHash só, no fim
    try {
      state.layer = ini ? ini.camada : LAYER_PADRAO; state.rk = null; state.rkTodos = false;
      state.bloco = null; $('#bloco').value = '';
      OVERLAYS.forEach(o => { state.show[o.id] = !!ini && ini.marcadores.includes(o.id); });
      state.tab = 'perfil'; state.cmp = null;
      if (mobile.matches) mostrarTela('globo');
      select(null);   // fecha país, território, zona e rota
      state.conflito = null; state.confCheio = null; zonaVoada = null;
      state.rota = null; rotaVoada = null;
      state.confLista = false;   // a lista de conflitos do painel recolhe junto
      renderLeft(); renderLegend(); renderRight(); repaint(); updateOverlays();
    } finally { restaurando = false; }
    // "nada aberto" vale também para Fontes e Histórias (no celular elas são telas, e a tela já voltou para o Globo)
    if (!mobile.matches) {
      $('#fontes').hidden = true; $('#btn-fontes').setAttribute('aria-pressed', 'false');
      alternarHistorias(false);
    }
    setSpin(!!ini && ini.giro && !reduceMotion);
    if (globe) globe.pointOfView(home(), 900);
    syncHash();
  }
  $('#btn-inicio').addEventListener('click', () => {
    const doMais = mobile.matches && $('#topbar').contains(document.activeElement);
    visaoInicial();
    // no celular o botão fica na tela Mais, que some: o foco vai para a aba Globo
    if (doMais) $('#mobile-nav [aria-current]')?.focus({ preventScroll: true });
  });
  // A-58: visão inicial preferida e apagar os dados do Atlas (os botões mudam de lugar com a largura, os ouvintes vão junto)
  $('#prefs-usar').addEventListener('click', usarVisaoAtual);
  $('#prefs-padrao').addEventListener('click', voltarAoPadrao);
  $('#prefs-apagar').addEventListener('click', armarApagar);
  $('#prefs-confirmar').addEventListener('click', apagarDadosAtlas);
  $('#prefs-cancelar').addEventListener('click', () => cancelarApagar(true));
  // A confirmação não fica armada quando a pessoa sai do bloco: foco que vai para outro elemento (Tab) ou toque/clique
  // fora dele. Foco que some sem destino não conta: há navegador que não dá foco ao botão clicado, e o toque no
  // "Confirmar" tiraria o foco do "Cancelar" e esconderia o botão antes de o clique chegar.
  $('#prefs-box').addEventListener('focusout', e => { if (e.relatedTarget && !$('#prefs-box').contains(e.relatedTarget)) cancelarApagar(false); });
  addEventListener('pointerdown', e => { if (apagando && !$('#prefs-box').contains(e.target)) cancelarApagar(false); }, true);
  $('#btn-fontes').addEventListener('click', e => {
    if (mobile.matches) { irTela('fontes'); return; }
    const box = $('#fontes'); box.hidden = !box.hidden;
    e.currentTarget.setAttribute('aria-pressed', String(!box.hidden));
    if (!box.hidden) alternarHistorias(false);   // as duas listas abrem no mesmo lugar
  });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (mobile.matches) {
      if (tela === 'pais' || telasDeMais.has(tela)) voltarTela();
      else if (cartaoAberto()) fecharCartao();
      return;
    }
    if (!$('#historias').hidden) alternarHistorias(false);
    else if (!$('#fontes').hidden) { $('#fontes').hidden = true; $('#btn-fontes').setAttribute('aria-pressed', 'false'); }
    else if (state.sel || state.conflito || state.rota) select(null);
  });

  /* ------------------------------------------------------- modo apresentação
     Roteiro (história) em data/roteiros/<nome>.json: { titulo, resumo, passos: [{ pais, camada, texto, duracao, marcadores }] }.
     pais: código de duas letras ou null (visão geral). texto aceita {pais} e {valor} (do país do passo) e {pais:XX} e {valor:XX}
     (de outro país, na camada do passo), trocados pelos dados do Atlas: o roteiro nunca traz número escrito à mão.
     marcadores (opcional): lista dos marcadores ligados a partir desse passo (ex.: ["garg"]); sem ela, valem os de antes da história.
     grafico (opcional): { paises: ["US", "CN", ...] } desenha um gráfico de barras pequeno com o dado da camada do passo (até 6 países; o país
     do passo fica em destaque). Em camada de categorias (regime, religião) a lista não é usada: o gráfico conta os países de cada
     categoria, e basta "grafico": {}. País desconhecido na lista é ignorado com aviso. Os valores saem do data.js, nunca do roteiro.
     A fonte e o ano do dado ficam na linha pequena sob o nome da camada, não na frase.
     A lista de histórias, na ordem em que aparecem, fica em data/roteiros/index.json: { historias: [nomes] }.
     Só a abertura da história entra no link (#...&historia=<nome>); os passos não mexem no link nem no histórico. */
  let ap = null;            // apresentação em curso: { nome, passos, i, antes, timer, inicio, restante, pausado, fim }
  let apCarregando = false;
  const NOME_ROTEIRO = /^[\w-]+$/;
  const roteiros = new Map();   // nome -> roteiro já baixado
  // ano do dado de cada camada (só as que guardam o ano por país em p.ano)
  const ANO_CAMADA = { gdp: 'gdp', gdppc: 'gdppc', mcap: 'mcap', saldo: 'exp', comb: 'comb', rel: 'rel', alin: 'alin', risco: 'risco', mil: 'mil', milpib: 'milPct', regime: 'regime', dem: 'dem', corr: 'corr',
    infl: 'infl', juros: 'juros', divida: 'divida', desemp: 'desemp' };
  const AG_MAX = 6;   // países por gráfico: mais que isso não cabe na faixa do celular
  const apBox = $('#apres'), apMsg = $('#apres-msg');
  let apMsgTimer = 0;

  function apAviso(txt) {
    apMsg.textContent = txt; apMsg.hidden = false;
    clearTimeout(apMsgTimer);
    apMsgTimer = setTimeout(() => { apMsg.hidden = true; }, 6000);
  }

  // Confere o roteiro. Passo com país ou camada desconhecidos é pulado com aviso no console (quieto: sem aviso, para a lista).
  const MARCA = /\{(pais|valor)(?::([A-Za-z]{2}))?\}/g;
  function apPassos(rot, quieto = false) {
    if (!rot || typeof rot !== 'object' || !Array.isArray(rot.passos)) return null;
    const avisar = m => { if (!quieto) console.warn(m); };
    const ok = [];
    let marcadores = null;   // valem do passo em que aparecem em diante
    rot.passos.forEach((s, n) => {
      const pais = s && s.pais != null ? String(s.pais).toUpperCase() : null;
      if (!s || typeof s !== 'object') { avisar(`Roteiro: passo ${n + 1} inválido, pulado.`); return; }
      if (Array.isArray(s.marcadores)) {
        marcadores = s.marcadores.filter(id => OVERLAYS.some(o => o.id === id));
        if (marcadores.length !== s.marcadores.length) avisar(`Roteiro: passo ${n + 1} tem marcador desconhecido, ignorado.`);
      }
      if (pais && !byA2.has(pais)) { avisar(`Roteiro: passo ${n + 1} tem país desconhecido (${s.pais}), pulado.`); return; }
      if (!layerById[s.camada]) { avisar(`Roteiro: passo ${n + 1} tem camada desconhecida (${s.camada}), pulado.`); return; }
      const texto = typeof s.texto === 'string' ? s.texto : '';
      for (const [, , cod] of texto.matchAll(MARCA)) if (cod && !byA2.has(cod.toUpperCase())) avisar(`Roteiro: passo ${n + 1} cita país desconhecido (${cod}).`);
      const d = Number(s.duracao);
      let grafico = null;
      if (s.grafico != null) {
        const g = s.grafico, lista = g && typeof g === 'object' && g.paises != null ? g.paises : [];
        if (!g || typeof g !== 'object' || Array.isArray(g) || !Array.isArray(lista)) avisar(`Roteiro: passo ${n + 1} tem gráfico inválido, ignorado.`);
        else {
          const cods = [...new Set(lista.map(c => String(c).toUpperCase()))], paises = cods.filter(c => byA2.has(c));
          if (paises.length !== lista.length) avisar(`Roteiro: passo ${n + 1} tem país desconhecido ou repetido no gráfico, ignorado.`);
          if (paises.length > AG_MAX) avisar(`Roteiro: passo ${n + 1} tem mais de ${AG_MAX} países no gráfico; os últimos ficam de fora.`);
          grafico = { paises: paises.slice(0, AG_MAX) };
        }
      }
      ok.push({ pais, camada: s.camada, texto, duracao: Math.max(2, Number.isFinite(d) ? d : 6), marcadores, grafico });
    });
    return ok.length ? ok : null;
  }

  function apTexto(s) {
    const lay = layerById[s.camada];
    return s.texto.replace(MARCA, (_, campo, cod) => {
      const p = cod ? byA2.get(cod.toUpperCase()) : s.pais ? byA2.get(s.pais) : null;
      if (!p) return '';
      if (campo === 'pais') return p.nome;
      const v = lay.get(p);
      return v == null || Number.isNaN(v) ? (lay.lista ? foraTexto(lay) : 'sem dado') : lay.fmt(v, p);
    });
  }

  // régua de cores da camada, com os rótulos das pontas (a mesma escala da legenda)
  function apEscala(lay) {
    if (lay.tipo === 'cat') {
      const usadas = lay.cats.filter(c => D.paises.some(p => lay.get(p) === c));
      return `<div class="ap-cats">${usadas.map(c => `<span><i style="background:${lay.cores[c]}"></i>${esc(c)}</span>`).join('')}</div>`;
    }
    const pontas = lay.tipo === 'seq' ? [lay.ticks[0], lay.ticks[lay.ticks.length - 1]] : [lay.polos[0], lay.polos[2]];
    return `<div class="ap-escala"><div class="ap-bar" style="background:${fundoEscala(lay)}"></div>
      <div class="ap-ticks"><span>${esc(pontas[0])}</span><span>${esc(pontas[1])}</span></div></div>`;
  }

  // Ano do dado de um país na camada (null quando a camada não guarda o ano).
  function apAno(lay, p) {
    if (lay.lista) return lay.lista.ano;
    if (!p) return null;
    if (lay.id === 'og') {   // petróleo e gás somados: o ano mais recente dos dois
      const anos = [p.en && p.en.oil, p.en && p.en.gas].map(x => x && (x.cAno || x.pAno)).filter(Boolean);
      return anos.length ? Math.max(...anos) : null;
    }
    const k = ANO_CAMADA[lay.id];
    return (k && p.ano[k]) || null;
  }
  const apTemValor = (lay, p) => { const v = lay.get(p); return v != null && !Number.isNaN(v); };

  /* Gráfico do passo, em SVG escrito aqui (sem biblioteca). A caixa tem AG_W unidades de largura e escala inteira com a faixa,
     então as medidas abaixo estão em unidades da caixa. A largura do texto é estimada (AG_CH por letra): nome comprido é cortado.
     Cores: as da própria camada (as mesmas do globo). */
  const AG_W = 360, AG_CH = 7.2, AG_LIN = 20;
  const agCorta = (t, n) => t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t;
  const agN = v => v.toFixed(1);

  // Barras horizontais a partir do zero. linhas: [{ nome, v, rot, cor, dest }].
  function agBarras(linhas, titulo) {
    const wVal = Math.max(...linhas.map(l => l.rot.length)) * AG_CH + 8;
    const maxNome = Math.max(8, Math.floor((AG_W - wVal - 64) / AG_CH) - 1);   // sobram pelo menos 64 unidades para as barras
    linhas = linhas.map(l => ({ ...l, curto: agCorta(l.nome, maxNome) }));
    const wNome = Math.max(...linhas.map(l => l.curto.length)) * AG_CH + 8;
    const x0 = wNome, x1 = AG_W - wVal, vs = linhas.map(l => l.v);
    const lo = Math.min(0, ...vs), hi = Math.max(0, ...vs), span = hi - lo || 1;
    const X = v => x0 + (v - lo) / span * (x1 - x0), zero = X(0), h = linhas.length * AG_LIN;
    const corpo = linhas.map((l, i) => {
      const y = i * AG_LIN, w = Math.max(2, Math.abs(X(l.v) - zero)), x = l.v < 0 ? zero - w : zero;
      return `<g class="${l.dest ? 'ag-dest' : ''}"><text class="ag-nome" x="${agN(x0 - 8)}" y="${y + 14}" text-anchor="end">${esc(l.curto)}</text>
        <rect class="ag-barra${l.v < 0 ? ' neg' : ''}" x="${agN(x)}" y="${y + 4}" width="${agN(w)}" height="12" rx="2" fill="${l.cor}"/>
        <text class="ag-val" x="${AG_W}" y="${y + 14}" text-anchor="end">${esc(l.rot)}</text></g>`;
    }).join('');
    const eixo = lo < 0 ? `<path class="ag-eixo" d="M${agN(zero)} 1V${h - 1}"/>` : '';
    const rotulo = `${titulo}: ${linhas.map(l => `${l.nome}, ${l.rot}`).join('; ')}.`;
    return `<svg class="ag ag-barras" viewBox="0 0 ${AG_W} ${h}" role="img" aria-label="${esc(rotulo)}">${corpo}${eixo}</svg>`;
  }

  // Teto de linhas nas categorias: ficam as maiores, e a do país do passo entra sempre; a ordem das categorias não muda.
  function agTeto(linhas) {
    if (linhas.length <= AG_MAX) return linhas;
    const ficam = [...linhas].sort((x, y) => (y.dest - x.dest) || (y.v - x.v)).slice(0, AG_MAX);
    return linhas.filter(l => ficam.includes(l));
  }

  // Monta o gráfico do passo: { html, anos (dos dados desenhados), legenda (true quando o gráfico já serve de legenda das cores) } ou null.
  function apGrafico(s) {
    if (!s.grafico) return null;
    const lay = layerById[s.camada], p = s.pais ? byA2.get(s.pais) : null;
    if (lay.tipo === 'cat') {   // quantos países em cada categoria; em destaque, a do país do passo
      const com = D.paises.filter(q => apTemValor(lay, q));
      const linhas = catsUsadas(lay).map(c => { const n = com.filter(q => lay.get(q) === c).length;
        return { nome: c, v: n, rot: `${nf(n)} ${n === 1 ? 'país' : 'países'}`, cor: lay.cores[c], dest: !!p && lay.get(p) === c }; });
      if (linhas.length < 2) return null;
      // com categorias cortadas pelo teto, a régua completa continua na faixa
      return { html: agBarras(agTeto(linhas), `${lay.nome}, países por categoria`), anos: com.map(q => apAno(lay, q)), legenda: linhas.length <= AG_MAX };
    }
    // o país do passo entra mesmo fora da lista; país sem dado na camada fica de fora
    const cods = p && !s.grafico.paises.includes(p.a2) ? [p.a2, ...s.grafico.paises].slice(0, AG_MAX) : s.grafico.paises;
    const paises = cods.map(c => byA2.get(c)).filter(q => apTemValor(lay, q));
    if (paises.length < 2) return null;
    const linhas = paises.map(q => ({ nome: q.nome, v: lay.get(q), rot: lay.fmt(lay.get(q), q), cor: corNaCamada(lay, q), dest: q === p }))
      .sort((x, y) => y.v - x.v);
    return { html: agBarras(linhas, lay.nome), anos: paises.map(q => apAno(lay, q)), legenda: false };
  }

  function apRender() {
    const s = ap.passos[ap.i], lay = layerById[s.camada], p = s.pais ? byA2.get(s.pais) : null;
    const g = apGrafico(s);
    // ano(s) do que está na tela: o país do passo, os citados no texto com {valor:XX} e os do gráfico
    const citados = [...s.texto.matchAll(MARCA)].filter(m => m[1] === 'valor' && m[2]).map(m => byA2.get(m[2].toUpperCase())).filter(Boolean);
    const anos = [p, ...citados].filter(q => q && apTemValor(lay, q)).map(q => apAno(lay, q)).concat(g ? g.anos : []).filter(Boolean);
    const de = Math.min(...anos), ate = Math.max(...anos);
    const ano = lay.lista ? ` · ${lay.lista.ano}` : anos.length ? ` · ${de === ate ? ate : `${de}–${ate}`}` : '';
    $('.ap-texto', apBox).textContent = apTexto(s);
    const gBox = $('.ap-grafico', apBox);
    gBox.innerHTML = g ? g.html : '';
    gBox.hidden = !g;
    $('.ap-camada', apBox).innerHTML = `<div class="ap-nome">${esc(lay.nome)}<small>${esc(lay.nota.split(' · ').pop())}${ano}</small></div>${g && g.legenda ? '' : apEscala(lay)}`;
    $('.ap-cont', apBox).textContent = `${ap.i + 1} / ${ap.passos.length}`;
    $('.ap-estado', apBox).textContent = ap.pausado ? 'Pausado' : '';
    $('[data-ap="prev"]', apBox).disabled = ap.i === 0;
    $('[data-ap="next"]', apBox).disabled = ap.i === ap.passos.length - 1;
    layoutGlobe();   // a altura da faixa muda com o texto
  }

  // Barra de progresso: parte de "feito" (0 a 1) e, se estiver correndo, anima até o fim no tempo que falta.
  function apBarra(feito, ms) {
    const b = $('.ap-prog i', apBox);
    b.style.transition = 'none';
    b.style.transform = `scaleX(${feito})`;
    if (ms > 0 && !reduceMotion) {
      void b.offsetWidth;   // fixa o ponto de partida antes de ligar a transição
      b.style.transition = `transform ${ms}ms linear`;
      b.style.transform = 'scaleX(1)';
    }
  }
  function apCorrer() {
    clearTimeout(ap.timer);
    ap.inicio = performance.now();
    const total = ap.passos[ap.i].duracao * 1000;
    apBarra(1 - ap.restante / total, ap.restante);
    ap.timer = setTimeout(() => {
      if (ap.i < ap.passos.length - 1) apIr(ap.i + 1);
      else { ap.fim = true; ap.restante = 0; }   // último passo: fica nele até o Esc
    }, ap.restante);
  }

  function apIr(i) {
    ap.i = clamp(i, 0, ap.passos.length - 1);
    ap.fim = false;
    const s = ap.passos[ap.i];
    ap.restante = s.duracao * 1000;
    state.layer = s.camada; state.rk = null; state.tab = 'perfil';   // na história o ranking segue a camada do passo
    // marcadores do passo (os de antes da história, se o roteiro não disser)
    state.show = s.marcadores ? Object.fromEntries(OVERLAYS.map(o => [o.id, s.marcadores.includes(o.id)])) : { ...ap.antes.show };
    updateOverlays();
    if (s.pais) selectA2(s.pais);   // select já para a rotação e voa até o país
    else { select(null); globe.pointOfView(home(), 900); }
    apRender();
    if (ap.pausado) { clearTimeout(ap.timer); apBarra(0, 0); }
    else apCorrer();
  }

  function apPausa() {
    if (ap.fim) return;
    if (ap.pausado) { ap.pausado = false; apCorrer(); }
    else {
      clearTimeout(ap.timer);
      ap.restante = Math.max(0, ap.restante - (performance.now() - ap.inicio));
      ap.pausado = true;
      apBarra(1 - ap.restante / (ap.passos[ap.i].duracao * 1000), 0);
    }
    $('.ap-estado', apBox).textContent = ap.pausado ? 'Pausado' : '';
  }

  // Baixa o roteiro uma vez (a lista de histórias e a apresentação usam o mesmo).
  async function lerRoteiro(nome) {
    if (roteiros.has(nome)) return roteiros.get(nome);
    const r = await fetch(`data/roteiros/${nome}.json`, { cache: 'no-cache' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const rot = await r.json();
    roteiros.set(nome, rot);
    return rot;
  }

  // O link da história é o link de antes com historia=<nome> no fim.
  // A visão limpa não tem # (hashNow); com a história, ela vira sem=<todos>, para o link da história não cair no padrão
  // dos links antigos (marcadores da largura). Ao tirar a história, volta a ser o endereço sem #.
  const SEM_TODOS = 'sem=' + OVERLAYS.map(o => o.id).join(',');
  const semHistoria = h => { const q = h.replace(/^#/, '').split('&').filter(x => x && !x.startsWith('historia=')); return q.length && !(q.length === 1 && q[0] === SEM_TODOS) ? '#' + q.join('&') : ''; };
  const comHistoria = (h, nome) => `#${semHistoria(h).slice(1) || SEM_TODOS}&historia=${nome}`;

  async function apresentar(nome) {
    if (ap || apCarregando) return false;
    if (!globe) { apAviso('O globo ainda não carregou. Tente de novo em instantes.'); return false; }
    if (!NOME_ROTEIRO.test(String(nome))) { apAviso('Nome de história inválido.'); return false; }
    apCarregando = true;
    let rot;
    try { rot = await lerRoteiro(nome); } catch (err) {
      console.error('História:', err);
      apAviso('Não consegui carregar esta história.');
      return false;
    } finally { apCarregando = false; }
    const passos = apPassos(rot);
    if (!passos) { apAviso('A história é inválida ou não tem passos válidos.'); return false; }

    // como estava antes, para voltar igual ao sair
    const antes = { bloco: state.bloco, layer: state.layer, sel: state.sel, conflito: state.conflito, confCheio: state.confCheio, rota: state.rota, tab: state.tab, cmp: state.cmp, show: { ...state.show }, spin: state.spin,
      rkTodos: state.rkTodos, rk: state.rk, pov: globe.pointOfView(), hash: semHistoria(location.hash), foco: document.activeElement };
    fecharLista(); campo.blur(); apMsg.hidden = true;
    if (!apBox.firstChild) {
      apBox.innerHTML = `<div class="ap-texto" aria-live="polite"></div>
        <div class="ap-grafico" hidden></div>
        <div class="ap-linha"><div class="ap-camada"></div>
          <div class="ap-ctl"><span class="ap-estado"></span>
            <button type="button" class="ap-btn" data-ap="prev" aria-label="Passo anterior">‹</button>
            <span class="ap-cont"></span>
            <button type="button" class="ap-btn" data-ap="next" aria-label="Próximo passo">›</button>
            <button type="button" class="ap-btn" data-ap="sair" aria-label="Sair da apresentação (Esc)">✕</button></div></div>
        <div class="ap-prog" aria-hidden="true"><i></i></div>`;
    }
    const titulo = typeof rot.titulo === 'string' ? rot.titulo : '';
    ap = { nome, titulo, passos, i: 0, antes, timer: 0, inicio: 0, restante: 0, pausado: false, fim: false };
    apBox.setAttribute('aria-label', titulo ? `História: ${titulo}` : 'Apresentação');
    apBox.hidden = false;
    document.body.classList.add('apresentando');
    state.bloco = null;   // o roteiro mostra a camada sem destaque de bloco (volta ao sair)
    setSpin(false);
    apIr(0);
    // a abertura da história entra no link sem criar entrada no histórico (voltar do navegador sai dela, como antes)
    const h = comHistoria(antes.hash, nome);
    if (location.hash !== h) history.replaceState(history.state, '', urlDe(h));
    return true;
  }

  // Sai da apresentação. restaurar=false quando o próprio link mudou (voltar do navegador): o hash novo é que vale.
  function apSair(restaurar = true) {
    if (!ap) return;
    const a = ap.antes;
    clearTimeout(ap.timer);
    apBox.hidden = true;
    document.body.classList.remove('apresentando');
    restaurando = true;   // nada de entrada nova no histórico enquanto restaura
    ap = null;
    try {
      if (restaurar) {
        state.layer = a.layer; state.rk = a.rk; state.show = a.show; state.rkTodos = a.rkTodos; state.bloco = a.bloco;
        select(a.sel ? a.sel.feat : null, { fly: false });
        state.conflito = a.conflito; state.confCheio = a.conflito ? a.confCheio : null; zonaVoada = a.conflito;   // a zona aberta antes da história volta, sem voo (a câmera volta abaixo)
        state.rota = a.rota; rotaVoada = idRota(a.rota);       // a rota também
        state.tab = a.tab; state.cmp = a.cmp;
        renderLeft(); renderLegend(); renderRight(); repaint(); updateOverlays();
        globe.pointOfView(a.pov, 900);
      }
      setSpin(a.spin);
    } finally { restaurando = false; }
    if (restaurar && location.hash !== a.hash) history.replaceState(history.state, '', urlDe(a.hash));
    layoutGlobe();
    if (rolarPendente) rolarAteCamada();   // o painel volta a aparecer: põe a camada atual à vista
    if (a.foco && a.foco.isConnected && a.foco !== document.body) a.foco.focus();
  }

  apBox.addEventListener('mousedown', e => { if (e.target.closest('[data-ap]')) e.preventDefault(); });   // clique não deixa foco no botão
  apBox.addEventListener('click', e => {
    const b = e.target.closest('[data-ap]');
    if (!b || !ap) return;
    if (b.dataset.ap === 'sair') apSair();
    else apIr(ap.i + (b.dataset.ap === 'next' ? 1 : -1));
  });
  const emCampo = el => el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
  // captura: roda antes dos outros atalhos; durante a apresentação as teclas dela não chegam a mais nada
  addEventListener('keydown', e => {
    if (!ap) {
      if ((e.key === 'p' || e.key === 'P') && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat && !emCampo(e.target) && $('#conceito').hidden) {
        e.preventDefault();
        if (mobile.matches) irTela('historias');
        else alternarHistorias($('#historias').hidden, true);
      }
      return;
    }
    const k = e.key;
    if (k !== 'Escape' && k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== ' ' && k !== 'Spacebar') return;
    e.preventDefault(); e.stopPropagation();
    if (k === 'Escape') apSair();
    else if (k === 'ArrowRight') apIr(ap.i + 1);
    else if (k === 'ArrowLeft') apIr(ap.i - 1);
    else if (!e.repeat) apPausa();
  }, true);
  addEventListener('keyup', e => { if (ap && (e.key === ' ' || e.key === 'Spacebar')) { e.preventDefault(); e.stopPropagation(); } }, true);
  // voltar/avançar do navegador durante a apresentação: sai dela e deixa o link novo valer.
  // Roda antes do applyHash: uma entrada do histórico que guardou historia= (avançar depois de voltar) não reabre a história sozinha;
  // só o link aberto ao carregar a página abre a história.
  addEventListener('popstate', () => {
    if (ap) apSair(false);
    if (/(^#|&)historia=/.test(location.hash)) history.replaceState(history.state, '', urlDe(semHistoria(location.hash)));
  });

  /* -------------------------------------------------------------- histórias
     Lista das histórias guiadas: no computador abre sob a barra de cima (como as Fontes); no celular, como tela a partir de Mais.
     Título e resumo vêm de cada roteiro; a ordem, do índice. Escolher uma história abre o modo apresentação nela. */
  let hiLista = null, hiErro = false, hiCarga = null;   // hiLista: [{ nome, titulo, resumo, passos, segundos }]

  function carregarHistorias() {
    if (hiLista) return Promise.resolve();
    if (!hiCarga) {
      hiErro = false;
      hiCarga = (async () => {
        const r = await fetch('data/roteiros/index.json', { cache: 'no-cache' });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const idx = await r.json();
        const nomes = (Array.isArray(idx && idx.historias) ? idx.historias : []).filter(n => typeof n === 'string' && NOME_ROTEIRO.test(n));
        const itens = await Promise.all(nomes.map(async nome => {
          try {
            const rot = await lerRoteiro(nome), passos = apPassos(rot, true);
            if (!passos) { console.warn(`História "${nome}" sem passos válidos, fora da lista.`); return null; }
            return { nome, titulo: typeof rot.titulo === 'string' && rot.titulo ? rot.titulo : nome, resumo: typeof rot.resumo === 'string' ? rot.resumo : '',
              passos: passos.length, segundos: passos.reduce((t, s) => t + s.duracao, 0) };
          } catch (err) { console.warn(`História "${nome}" não carregou:`, err); return null; }
        }));
        hiLista = itens.filter(Boolean);
      })().catch(err => { console.error('Lista de histórias:', err); hiErro = true; }).finally(() => { hiCarga = null; });
    }
    return hiCarga;
  }

  function hiCorpoHTML() {
    if (hiErro) return '<p class="hint">Não consegui carregar a lista de histórias. Tente abrir de novo em instantes.</p>';
    if (!hiLista) return '<p class="hi-carregando">Carregando…</p>';
    if (!hiLista.length) return '<p class="hint">Nenhuma história disponível.</p>';
    return `<ul class="hi-lista">${hiLista.map(h => `<li><button type="button" class="hi-item" data-historia="${esc(h.nome)}">
        <b>${esc(h.titulo)}</b>${h.resumo ? `<span>${esc(h.resumo)}</span>` : ''}
        <small>${h.passos} passos · cerca de ${Math.max(1, Math.round(h.segundos / 60))} min</small></button></li>`).join('')}</ul>`;
  }
  function renderHistorias() {
    const ajuda = mobile.matches ? 'Os botões da faixa de baixo voltam, avançam e saem.' : 'As setas voltam e avançam, o espaço pausa e o Esc sai.';
    $('#historias').innerHTML = `${mobile.matches ? voltarHTML : ''}<h2 id="historias-t">Histórias</h2>
      <p class="sub">O globo anda sozinho, passo a passo, com os números do Atlas. ${ajuda}</p>
      <div class="hi-corpo">${hiCorpoHTML()}</div>`;
  }
  // Carrega a lista (uma vez) e a mostra; focar: põe o foco na primeira história (aberta pela tecla P).
  function prepararHistorias(focar = false) {
    const carga = carregarHistorias(), corpo = $('#historias .hi-corpo');
    if (corpo && !hiLista) corpo.innerHTML = hiCorpoHTML();   // "Carregando…" até a resposta
    carga.then(() => {
      const c = $('#historias .hi-corpo');
      if (c) c.innerHTML = hiCorpoHTML();
      if (focar && !$('#historias').hidden) $('#historias [data-historia]')?.focus();
    });
  }
  // Computador: abre ou fecha a lista sob a barra de cima (fecha as Fontes, que abrem no mesmo lugar).
  function alternarHistorias(abrir, focar = false) {
    const box = $('#historias');
    if (!abrir && box.contains(document.activeElement)) $('#btn-historias').focus();   // o foco não some com a lista
    box.hidden = !abrir;
    $('#btn-historias').setAttribute('aria-pressed', String(abrir));
    if (abrir) {
      $('#fontes').hidden = true; $('#btn-fontes').setAttribute('aria-pressed', 'false');
      prepararHistorias(focar);
    }
  }
  $('#btn-historias').addEventListener('click', () => {
    if (mobile.matches) irTela('historias');
    else alternarHistorias($('#historias').hidden);
  });
  $('#historias').addEventListener('click', e => {
    const b = e.target.closest('[data-historia]');
    if (b) apresentar(b.dataset.historia);
  });

  /* ----------------------------------------------- explicação dos indicadores */
  /* O "?" abre um diálogo com o que o indicador mede, como ler, os limites e a fonte.
     Os cliques são tratados na fase de captura para não acionar a legenda nem o painel que estão por baixo. */
  let quemAbriu = null;
  const dataBR = iso => iso.split('-').reverse().join('/');
  function abrirConceito(k, botao) {
    const c = CONCEITOS[k], a = !c && AJUDA[k]; if (!c && !a) return;
    quemAbriu = botao || null;
    const box = $('#conceito');
    const cabeca = `<div class="c-head"><h2 id="conceito-t">${esc((c || a).titulo)}</h2>
        <button type="button" class="p-close" data-fecha-conceito aria-label="Fechar explicação">✕</button></div>`;
    if (a) box.innerHTML = cabeca + a.corpo();
    else box.innerHTML = `${cabeca}
      <h3>O que mede</h3><p>${esc(c.oQueMede)}</p>
      <h3>Como ler</h3><p>${esc(c.comoLer)}</p>
      <h3>Limites</h3><p>${esc(c.limites)}</p>
      <p class="c-fonte">Fonte: <a href="${esc(c.fonte.url)}" target="_blank" rel="noopener">${esc(c.fonte.nome)}</a> · conferido em ${esc(dataBR(c.conferidoEm))}</p>`;
    box.hidden = false; $('#conceito-fundo').hidden = false;
    box.scrollTop = 0;
    box.querySelector('[data-fecha-conceito]').focus();
  }
  function fecharConceito() {
    if ($('#conceito').hidden) return;
    $('#conceito').hidden = true; $('#conceito-fundo').hidden = true;
    // o painel pode ter sido redesenhado: só devolve o foco se o botão ainda estiver na página
    if (quemAbriu && document.contains(quemAbriu)) quemAbriu.focus();
    quemAbriu = null;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-q]');
    if (b) {
      e.stopPropagation(); e.preventDefault();
      abrirConceito(b.dataset.q, b);
    } else if (!$('#conceito').hidden && (e.target.closest('[data-fecha-conceito]') || !e.target.closest('#conceito'))) {
      e.stopPropagation(); e.preventDefault();
      fecharConceito();
    }
  }, true);
  addEventListener('keydown', e => {
    if ($('#conceito').hidden) return;
    if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); fecharConceito(); return; }
    if (e.key !== 'Tab') return;
    // diálogo modal: o Tab circula só entre o que é focável dentro dele
    const f = [...$('#conceito').querySelectorAll('button, a[href]')], i = f.indexOf(document.activeElement);
    e.preventDefault();
    f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
  }, true);

  /* ------------------------------------------------------------------- boot */
  renderAparencia();
  renderPrefs();
  sincronizarLargura();   // no celular, monta a barra de baixo, o cartão e a tela Buscar
  renderFontes();
  renderHistorias();
  applyHash();   // camada, marcadores, país e tela do link já valem para a primeira pintura
  mobile.addEventListener('change', ajustarLargura);
  const observarPaineis = new ResizeObserver(() => {
    if (!mobile.matches && !ap) layoutGlobe();
  });
  observarPaineis.observe($('#left'));
  observarPaineis.observe($('#right'));
  $('#btn-spin').setAttribute('aria-pressed', String(state.spin));
  // Computador: a barra do topo pode ocupar duas linhas (atalhos dos marcadores); Fontes e Histórias abrem logo abaixo dela.
  const medirTopo = () => {
    if (mobile.matches) return;
    const b = $('#topbar').getBoundingClientRect().bottom;
    if (b) document.documentElement.style.setProperty('--topbar-base', Math.round(b + 8) + 'px');
  };
  new ResizeObserver(medirTopo).observe($('#topbar'));
  mobile.addEventListener('change', medirTopo);
  initGlobe().catch(err => {
    console.error(err);
    const el = $('#loading');
    el.classList.add('err');
    // o globo vem da pasta vendor/: o que impede a carga é a página aberta direto do arquivo ou a pasta faltando
    const dica = location.protocol === 'file:' ? 'Aberto direto do arquivo, o navegador bloqueia os dados do mapa: use o atalho abrir-atlas.cmd.'
      : 'Confira se a pasta vendor/ está junto do Atlas.';
    el.textContent = `${err.message || 'Erro ao carregar o mapa.'} ${dica}`;
  }).then(applyHash);   // com o globo pronto: destaca o país do link e voa até ele
  addEventListener('popstate', applyHash);

  window.__atlas = { state, select: selectA2, setLayer, setRanking, apresentar, cartao, entregarCartao, paisNoPonto, paisEm, abrirRota, arcoNoPonto,
    abrirConflito: id => { const z = zonaDoId(id); if (z) abrirConflito(z); return !!z; }, zonaHTML: (id, cartao) => zonaHTML(zonaDoId(id), !!cartao) };   // atalho para depurar no console
})();
