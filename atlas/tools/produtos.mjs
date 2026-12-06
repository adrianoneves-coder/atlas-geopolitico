/* ============================================================================
   Atlas Geopolítico — o que passa em cada rota de comércio (A-40)
   ----------------------------------------------------------------------------
   Porta para o gerador a coleta da pesquisa C-12 (codex/entregas/C-12-*.mjs e o relatório).
   Chamado por build-data.mjs; sem --refresh reaproveita o cache em data/cache/produtos/.

   Fonte: WITS (Banco Mundial), que redistribui o UN Comtrade. Uma consulta por declarante, ano e lado
   (exportação ou importação) traz todos os parceiros nos 16 setores do Sistema Harmonizado.

   Regras (as do relatório da C-12):
   - Cada seta usa uma declaração: a do exportador ou a do importador (no espelho, a do parceiro que declarou).
     Os grupos vêm dessa mesma declaração, no ano dela. Chave no data.js: origem + destino + x (declarado pelo
     exportador) ou m (pelo importador), como "BRCNx".
   - Os cinco maiores setores e o resto somado em "Outros": [setor, valor, parte, ... (até 5 setores), valor de Outros].
     Valor em US$ bilhões, 3 algarismos; parte em centésimos de ponto percentual (4165 = 41,65%), sobre o total do WITS
     para o par quando a soma dos setores fica a 1% dele, senão sobre a soma (a base da C-12). "Outros" só aparece com
     valor; a parte dele é 100% menos a dos cinco (na coleta de 06/12/2026, até 0,02 ponto da conta exata).
   - A soma dos setores tem de bater com o valor da rota (tolerância de 2%). Se não bate, a divisão não entra e a
     rota fica com o motivo "dif". Sem divisão no WITS: "sem". Consulta que falhou sem coleta anterior: "falha".
   - Falha de rede não apaga dado bom: cada consulta que falha fica com a resposta anterior do cache. Se faltarem
     respostas para mais de 2% das consultas (no mínimo uma é tolerada), a coleta para e o data.js não é gerado.
     Resposta 200 sem nenhum parceiro conta como falha. Passados 25 min baixando (ORCAMENTO_MS), as consultas que
     faltam ficam com o cache ou contam como falha, e entram na mesma regra.
   - Hong Kong, Países Baixos e Singapura contam as reexportações no total exportado, e o WITS não separa essa
     parte: o painel avisa quando a declaração é a exportação de um deles.
   Sem dependências: só Node 18+.
   ========================================================================== */
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

const API = 'https://wits.worldbank.org/API/V1/SDMX/V21/datasource/tradestats-trade';
const UA = 'atlas-data-builder/0.1 (prototipo pessoal, uso nao comercial)';
export const WITS_ALIAS = { TWN: 'OAS', ROU: 'ROM', COD: 'ZAR', TLS: 'TMP', SRB: 'SER', MNE: 'MNT', SDN: 'SUD' };   // códigos próprios do WITS
const wits = a3 => WITS_ALIAS[a3] || a3;

// Os 16 setores do WITS, na ordem do código. O índice é o que vai para o data.js. Nomes: codex/entregas/C-12-grupos.json.
export const GRUPOS = [
  ['01-05_Animal', 'Produtos animais'],
  ['06-15_Vegetable', 'Produtos vegetais'],
  ['16-24_FoodProd', 'Alimentos, bebidas e tabaco'],
  ['25-26_Minerals', 'Minerais'],
  ['27-27_Fuels', 'Combustíveis minerais'],
  ['28-38_Chemicals', 'Produtos químicos'],
  ['39-40_PlastiRub', 'Plásticos e borracha'],
  ['41-43_HidesSkin', 'Couros e peles'],
  ['44-49_Wood', 'Madeira e papel'],
  ['50-63_TextCloth', 'Têxteis e vestuário'],
  ['64-67_Footwear', 'Calçados e acessórios'],
  ['68-71_StoneGlas', 'Pedra, vidro e joias'],
  ['72-83_Metals', 'Metais comuns'],
  ['84-85_MachElec', 'Máquinas e equipamentos elétricos'],
  ['86-89_Transport', 'Equipamentos de transporte'],
  ['90-99_Miscellan', 'Artigos diversos'],
];
const IDX = new Map(GRUPOS.map(([c], i) => [c, i]));
// Metodologia de cada país sobre as reexportações (lidas pela C-12 em 05/12/2026)
export const REEXPORTA = {
  HK: 'https://www.censtatd.gov.hk/en/data/stat_report/product/B8XX0025/att/B8XX00252024XXXXE0100.pdf#page=77',
  NL: 'https://www.cbs.nl/en-gb/background/2005/47/exports',
  SG: 'https://www.singstat.gov.sg/find-data/explore-data-themes/trade-investment/merchandise-trade/our-data-explained',
};
// Página do WITS com os grupos de um declarante, ano, lado e parceiro (o app troca {rep} {ano} {fluxo} {par})
export const LINK_WITS = 'https://wits.worldbank.org/CountryProfile/en/Country/{rep}/Year/{ano}/TradeFlow/{fluxo}/Partner/{par}/Product/all-groups';
export const FONTE_PRODUTOS = {
  o: 'Rotas de comércio: o que passa em cada rota (grupos de produtos)',
  f: 'UN Comtrade, via WITS (Banco Mundial): os 16 setores do Sistema Harmonizado, na mesma declaração e no mesmo ano do valor da rota',
  u: 'https://wits.worldbank.org/witsapiintro.aspx',
};
export const TOLERANCIA = 0.02;                                   // soma dos setores × valor da rota
export const MOTIVOS = ['sem', 'dif', 'falha'];                   // rota sem divisão por produto (ver o cabeçalho)
export const ORCAMENTO_MS = 25 * 60 * 1000;                      // tempo máximo baixando (a coleta do zero mediu 6,5 min)
const falhaMax = n => Math.max(1, Math.floor(n * 0.02));          // consultas sem resposta toleradas
const sig = v => Number(v.toPrecision(3));
const hoje = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const esperar = ms => new Promise(r => setTimeout(r, ms));

/* Declarações usadas pelas setas: as listas de parceiros de cada país e os maiores fluxos, no formato do data.js.
   Exportação de quem declara e importação de quem não declara (espelho) são valores do exportador. */
export function declaracoes(paises, fluxos) {
  const byA2 = new Map(paises.map(p => [p.a2, p]));
  const dec = new Map();
  const add = (de, para, doExp, r) => {
    const o = byA2.get(de), d = byA2.get(para);
    if (!o || !d || de === para) return;
    const k = de + para + (doExp ? 'x' : 'm');
    if (!dec.has(k)) dec.set(k, { k, de, para, doExp, ano: r.ano, vs: [] });
    dec.get(k).vs.push(r.v);
    if (r.ano !== dec.get(k).ano) dec.get(k).anoDiferente = true;
    dec.get(k).rep = doExp ? o : d;
    dec.get(k).par = doExp ? d : o;
  };
  for (const p of paises) {
    for (const x of p.parcExp || []) add(p.a2, x.a2, !x.espelho, x);
    for (const x of p.parcImp || []) add(x.a2, p.a2, !!x.espelho, x);
  }
  for (const f of fluxos) add(f.de, f.para, !f.espelho, f);
  return dec;
}

/* Uma resposta do WITS: { linhas: { PARCEIRO: [16 setores..., total] } } em milhares de US$ (null = sem o setor). */
function lerSDMX(j, ano) {
  const est = j.structure?.dimensions, dims = est?.series, series = j.dataSets?.[0]?.series;
  if (!dims || !series) throw new Error('resposta do WITS sem parceiros');
  const iP = dims.findIndex(d => d.id === 'PARTNER'), iC = dims.findIndex(d => d.id === 'PRODUCTCODE');
  if (iP < 0 || iC < 0) throw new Error('formato SDMX não reconhecido');
  const anos = [...dims, ...(est.observation || [])].find(d => d.id === 'TIME_PERIOD');
  if (anos && (anos.values.length !== 1 || Number(anos.values[0].id) !== ano)) throw new Error('o WITS respondeu outro ano');
  const linhas = {};
  for (const [chave, s] of Object.entries(series)) {
    const k = chave.split(':').map(Number);
    const par = dims[iP].values[k[iP]]?.id, cod = dims[iC].values[k[iC]]?.id;
    const i = cod === 'Total' ? GRUPOS.length : IDX.get(cod);
    if (!par || i == null) continue;
    const obs = Object.values(s.observations || {});
    if (obs.length !== 1 || !Number.isFinite(obs[0][0]) || obs[0][0] < 0) continue;
    (linhas[par] ||= Array(GRUPOS.length + 1).fill(null))[i] = obs[0][0];
  }
  // resposta 200 sem nenhum parceiro (objeto vazio ou de erro): falha, nunca dado; não vai para o cache
  if (!Object.keys(linhas).length) throw new Error('resposta do WITS sem parceiros');
  return { linhas };
}

async function baixar(url, ano) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(90000) });
      if (r.status === 400 || r.status === 404) return { semDados: `HTTP ${r.status}` };
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return lerSDMX(await r.json(), ano);
    } catch (e) {
      if (i === 2) throw e;
      await esperar(3000 * (i + 1));
    }
  }
}

async function lerCache(arq) {
  try {
    const c = JSON.parse(await fs.readFile(arq, 'utf8'));
    return c && ((c.linhas && Object.keys(c.linhas).length) || c.semDados) ? c : null;   // sem parceiro nenhum não vale
  } catch { return null; }
}

/* Coleta e monta D.produtos. refresh: baixa tudo de novo (mantendo a resposta anterior de quem falhar). */
export async function coletarProdutos({ paises, fluxos, refresh = false, cacheDir, log = console.log, orcamentoMs = ORCAMENTO_MS }) {
  const inicio = Date.now();
  const dec = declaracoes(paises, fluxos);
  const lotes = new Map();
  for (const d of dec.values()) {
    if (d.ano == null) continue;
    const rep = wits(d.rep.a3), ind = d.doExp ? 'XPRT-TRD-VL' : 'MPRT-TRD-VL';
    const id = `${rep}-${d.ano}-${ind}`;
    if (!lotes.has(id)) lotes.set(id, { id, ano: d.ano, url: `${API}/reporter/${rep.toLowerCase()}/year/${d.ano}/partner/all/product/all/indicator/${ind}?format=JSON` });
  }
  await fs.mkdir(cacheDir, { recursive: true });
  const conta = { lotes: lotes.size, cache: 0, rede: 0, semDados: 0, falhas: 0 }, quedas = [];
  const leituras = new Map(), fila = [...lotes.values()];
  async function ler(l) {
    const arq = path.join(cacheDir, l.id + '.json'), antigo = await lerCache(arq);
    if (antigo && !refresh) { conta.cache++; return antigo; }
    let novo;
    try {
      // passado o orçamento de tempo, não baixa mais: fica o cache ou conta como falha (e entra na regra dos 2%)
      if (Date.now() - inicio > orcamentoMs) throw new Error('orçamento de tempo da coleta esgotado');
      novo = await baixar(l.url, l.ano);
    }
    catch (e) {
      // fora do ar: melhor a resposta anterior do que nenhuma
      if (antigo) { quedas.push({ arquivo: `produtos/${l.id}.json`, erro: e.message }); conta.cache++; return antigo; }
      conta.falhas++;
      return { falha: e.message };
    }
    // "sem dados" onde antes havia dados é mais provável falha do serviço do que dado apagado: fica o anterior
    if (novo.semDados && antigo && antigo.linhas) { quedas.push({ arquivo: `produtos/${l.id}.json`, erro: novo.semDados }); conta.cache++; return antigo; }
    conta.rede++;
    const registro = { lidoEm: hoje(), ...novo };
    const temp = arq + '.' + randomUUID();
    await fs.writeFile(temp, JSON.stringify(registro));
    await fs.rename(temp, arq);
    return registro;
  }
  async function trabalhar() {
    for (let l; (l = fila.shift()); ) {
      leituras.set(l.id, await ler(l));
      if (leituras.size % 25 === 0) log(`  WITS produtos: ${leituras.size}/${lotes.size} consultas`);
    }
  }
  await Promise.all([trabalhar(), trabalhar()]);   // duas consultas simultâneas, como na medição da C-12
  if (conta.falhas > falhaMax(lotes.size)) {
    throw new Error(`produtos das rotas: ${conta.falhas} de ${lotes.size} consultas ao WITS falharam sem coleta anterior no cache (o limite é ${falhaMax(lotes.size)}); data.js não foi gerado`);
  }

  const d = {}, motivos = { sem: 0, dif: 0, falha: 0 };
  for (const x of [...dec.values()].sort((a, b) => a.k.localeCompare(b.k))) {
    const l = x.ano == null ? null : leituras.get(`${wits(x.rep.a3)}-${x.ano}-${x.doExp ? 'XPRT' : 'MPRT'}-TRD-VL`);
    let r;
    if (!l) r = 'sem';
    else if (l.falha) r = 'falha';
    else {
      const linha = l.linhas?.[wits(x.par.a3)];
      const setores = (linha || []).slice(0, GRUPOS.length).map((v, i) => [i, v > 0 ? v / 1e6 : 0]).filter(([, v]) => v > 0)
        .sort(([a, va], [b, vb]) => vb - va || a - b);
      const soma = setores.reduce((n, [, v]) => n + v, 0);
      if (!soma) r = 'sem';
      else if (x.vs.some(v => Math.abs(soma - v) > v * TOLERANCIA)) r = 'dif';
      else {
        // base da parte (regra da C-12): o total do WITS para o par, quando a soma dos setores fica a 1% dele; senão, a soma
        const total = linha[GRUPOS.length] > 0 ? linha[GRUPOS.length] / 1e6 : null;
        const base = total && Math.abs(soma / total - 1) <= 0.01 ? total : soma;
        const outros = sig(setores.slice(5).reduce((n, [, v]) => n + v, 0));
        r = [...setores.slice(0, 5).flatMap(([i, v]) => [i, sig(v), Math.round(v / base * 1e4)]), ...(outros > 0 ? [outros] : [])];
      }
    }
    if (typeof r === 'string') motivos[r]++;
    d[x.k] = r;
  }
  const lidos = [...leituras.values()].map(l => l.lidoEm).filter(Boolean).sort();
  const segundos = (Date.now() - inicio) / 1000;
  log(`WITS produtos: ${dec.size} declarações das setas, ${lotes.size} consultas (${conta.rede} da rede, ${conta.cache} do cache, ${conta.falhas} falharam) em ${segundos.toFixed(1)} s; sem divisão: ${motivos.sem} sem dados no WITS, ${motivos.dif} com soma fora de ${TOLERANCIA * 100}%, ${motivos.falha} por falha`);
  const anoDiferente = [...dec.values()].filter(x => x.anoDiferente).map(x => x.k);
  if (anoDiferente.length) log(`  AVISO: declarações com anos diferentes entre as listas: ${anoDiferente.join(' ')}`);
  return {
    produtos: { grupos: GRUPOS.map(([, nome]) => nome), reexp: REEXPORTA, link: LINK_WITS, wits: WITS_ALIAS, d },
    quedas, conta, motivos, segundos, lidoEm: lidos.at(-1) || null,
  };
}

/* Texto do campo no data.js: uma declaração por linha, para o diff da atualização mensal ficar legível. */
export function produtosJS(P) {
  const { d, ...resto } = P;
  return JSON.stringify(resto).slice(0, -1) + ',"d":{\n' +
    Object.entries(d).map(([k, v]) => '    ' + JSON.stringify(k) + ':' + JSON.stringify(v)).join(',\n') + '\n  }}';
}
