// Teste das regras do país do dia (atlas/jogo/dia.js), com dados de teste e com o data.js real.
// Roda com: node atlas/tools/testar-jogo-dia.mjs
// As datas fixas com país esperado usam os dados de teste: com o data.js real, o país de cada data muda quando a
// atualização mensal muda a lista de elegíveis (ver o cabeçalho de dia.js). Para o data.js real, o teste confere
// as propriedades (ciclo sem repetição, seis pistas, nenhum nome nas pistas, mínimo de elegíveis) e mostra o país
// de três datas, para a conferência no navegador.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import dia from '../jogo/dia.js';
import estadoMod from '../jogo/estado.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const MINIMO_ELEGIVEIS = 100;   // abaixo disso, o ciclo fica curto demais: o teste falha e pede para olhar os dados

const {
  dataDe, diasEntre, elegiveis, motivosDeFora, paisDaData, ciclo, pistas, faixaDe, distanciaKm, direcao,
  tentativa, explicacao, validarEstado, textoResultado, contorno, FAIXAS_POP, FAIXAS_RENDA, EPOCA, TENTATIVAS,
} = dia;

/* ------------------------------------------------------------ dados de teste */
const prod = (...setores) => setores.map(([nome, pct]) => ({ nome, v: pct, pct }));
const pais = (a2, nome, lat, lng, extra = {}) => ({
  id: String(100 + a2.charCodeAt(0) * 3 + a2.charCodeAt(1)), a2, nome, lat, lng, regiao: 'South America',
  pop: 12.5, gdppc: 8000, regime: 'Democracia eleitoral',
  prod: prod(['Minérios', 40], ['Metais', 20], ['Produtos animais', 10]),
  ano: { pop: 2025, gdppc: 2025, regime: 2025, parc: 2023 }, ...extra,
});
const ATLAS = {
  meta: { fontes: [
    { o: 'Rotas de comércio, parceiros e setores exportados', f: 'Fonte de comércio do teste', u: 'https://exemplo.org/comercio' },
    { o: 'Regime político e índice de democracia eleitoral', f: 'Fonte de regime do teste', u: 'https://exemplo.org/regime' },
    { o: 'PIB, PIB per capita, população, valor da bolsa, exportações e importações', f: 'Fonte de economia do teste', u: 'https://exemplo.org/eco' },
    { o: 'Blocos e alianças (membros)', f: 'Curadoria do teste', u: null },
  ] },
  categoriasRegime: ['Autocracia fechada', 'Autocracia eleitoral', 'Democracia eleitoral', 'Democracia liberal'],
  blocos: [
    { id: 'b1', nome: 'Bloco Um', membros: ['AA', 'BB'], conferidoEm: '2026-12-02', fonte: { nome: 'Site do Bloco Um', url: 'https://exemplo.org/b1' } },
    { id: 'b2', nome: 'Bloco Dois', membros: ['CC'] },
  ],
  paises: [
    pais('AA', 'Alfa', -10, -55),
    pais('BB', 'Beta', -34, -64, { regiao: 'Western Europe', pop: 0.4, gdppc: 60000, regime: 'Democracia liberal' }),
    pais('CC', 'Gama', 35, 105, { regiao: 'Eastern Asia', pop: 1400, gdppc: 12000, regime: 'Autocracia fechada' }),
    pais('DD', 'Delta', 9, 8, { regiao: 'Western Africa', pop: 220, gdppc: 900, regime: 'Autocracia eleitoral' }),
    pais('EE', 'Épsilon', 60, 100, { regiao: 'Eastern Europe', pop: 145, gdppc: 14000 }),
    pais('FF', 'Zeta', 24, 54, { regiao: 'Western Asia', pop: 10, gdppc: 50000 }),
    pais('GG', 'Eta', -25, 135, { regiao: 'Australia and New Zealand', pop: 27, gdppc: 65000 }),
    pais('HH', 'Teta', 46, 2, { regiao: 'Western Europe', pop: 68, gdppc: 45000 }),
    // de fora, cada um por um motivo
    pais('II', 'Iota', 0, 0, { prod: [] }),
    pais('JJ', 'Capa', 0, 0, { regime: 'Monarquia' }),
    pais('KK', 'Lambda', 0, 0, { pop: null }),
    pais('LL', 'Mi', 0, 0, { regiao: 'Antarctic' }),
    pais('MM', 'Ni', 0, 0, { prodVelho: true }),
    pais('NN', 'Csi', 0, 0, { ano: { pop: 2025, regime: 2025, parc: 2023 } }),   // renda sem ano
  ],
};

const semAcento = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const contemNome = (texto, nome) => new RegExp(`(^|[^a-z])${semAcento(nome).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z])`).test(semAcento(texto));

// 1. Data de Brasília: 23h59 e 0h00, inclusive quando em UTC já é outro dia.
{
  const t = s => Date.parse(s);
  assert.equal(dataDe(t('2026-12-15T23:59:59-03:00')), '2026-12-15');
  assert.equal(dataDe(t('2026-12-16T00:00:00-03:00')), '2026-12-16');
  assert.equal(dataDe(t('2026-12-16T02:59:59Z')), '2026-12-15', '23h59 em Brasília, já dia 16 em UTC');
  assert.equal(dataDe(t('2026-12-16T03:00:00Z')), '2026-12-16', '0h00 em Brasília');
  assert.equal(dataDe(t('2026-12-15T23:30:00Z')), '2026-12-15', '20h30 em Brasília');
  assert.equal(dataDe(new Date('2027-01-01T02:00:00Z')), '2026-12-31', 'virada do ano em UTC, ainda 31/12 em Brasília');
  assert.notEqual(paisDaData(dataDe(t('2026-12-16T02:59:59Z')), ATLAS).a2, paisDaData(dataDe(t('2026-12-16T03:00:00Z')), ATLAS).a2,
    '23h59 e 0h00 dão países diferentes');
  assert.throws(() => dataDe('ontem'), TypeError);
  assert.equal(diasEntre('2026-12-31', '2027-01-01'), 1);
  assert.equal(diasEntre(EPOCA, EPOCA), 0);
  assert.throws(() => diasEntre(EPOCA, '2026-02-30'), RangeError);
}

// 2. Elegíveis e motivos.
{
  assert.deepEqual(elegiveis(ATLAS).map(p => p.a2), ['AA', 'BB', 'CC', 'DD', 'EE', 'FF', 'GG', 'HH']);
  const m = motivosDeFora(ATLAS);
  assert.equal(m.total, 14);
  assert.equal(m.elegiveis, 8);
  assert.deepEqual(Object.values(m.fora).flat().sort(), ['II', 'JJ', 'KK', 'LL', 'MM', 'NN']);
  assert.deepEqual(m.fora['pista marcada como dado antigo'], ['MM']);
  assert.equal(pistas(ATLAS, 'II'), null, 'país de fora não tem pistas');
  assert.equal(paisDaData('2026-12-15', { paises: [] }), null);
}

// 3. Três datas fixas (dados de teste): o país esperado. Muda só se a regra da escolha mudar.
{
  const esperado = { '2026-12-01': 'DD', '2026-12-15': 'CC', '2027-07-04': 'BB' };
  for (const [data, a2] of Object.entries(esperado)) assert.equal(paisDaData(data, ATLAS).a2, a2, `país de ${data}`);
  // o mesmo em "dois aparelhos": a conta não depende de nada além da data e dos dados
  const outraCopia = JSON.parse(JSON.stringify(ATLAS));
  for (const data of Object.keys(esperado)) assert.equal(paisDaData(data, outraCopia).a2, esperado[data]);
}

// 4. Ciclo: ninguém repete dentro dele, nenhum dia repete o anterior, ordem que não é a alfabética.
function conferirCiclos(A, ciclos) {
  const n = elegiveis(A).length, base = Date.UTC(2026, 11, 1);
  let anterior = null;
  for (let c = -1; c < ciclos; c++) {
    const vistos = new Set();
    for (let k = 0; k < n; k++) {
      const data = new Date(base + (c * n + k) * 864e5).toISOString().slice(0, 10);
      const a2 = paisDaData(data, A).a2;
      assert.ok(!vistos.has(a2), `${a2} repetido no ciclo ${c}`);
      vistos.add(a2);
      assert.notEqual(a2, anterior, `${data}: mesmo país do dia anterior`);
      anterior = a2;
    }
    assert.equal(vistos.size, n, `ciclo ${c} com todos os elegíveis`);
  }
}
conferirCiclos(ATLAS, 30);
{
  const c = ciclo('2026-12-01', ATLAS);
  assert.equal(c.posicao, 0);
  assert.notDeepEqual(c.ordem, elegiveis(ATLAS).map(p => p.a2), 'ordem embaralhada, não alfabética');
}

// 5. Pistas: seis, na ordem pedida, sem o nome; faixas em vez do número exato.
function conferirPistas(A) {
  for (const p of elegiveis(A)) {
    const ps = pistas(A, p.a2);
    assert.equal(ps.length, 6, `${p.a2}: seis pistas`);
    assert.deepEqual(ps.map(x => x.id), ['exporta', 'regime', 'faixas', 'regiao', 'contorno', 'bandeira']);
    for (const x of ps) {
      const tudo = [x.titulo, ...x.linhas, x.alt || ''].join(' ');
      for (const outro of A.paises) {
        // nenhuma pista traz o nome do país do dia; nem o de outro país (seria pista falsa ou dica demais)
        assert.ok(!contemNome(tudo, outro.nome), `${p.a2}, pista ${x.id}: contém o nome "${outro.nome}"`);
      }
      if (x.id !== 'contorno' && x.id !== 'bandeira') assert.ok(x.linhas.length >= 1, `${p.a2}, pista ${x.id} vazia`);
    }
    const faixas = ps[2].linhas.join(' ');
    // a renda exata não aparece (salvo quando ela cai bem num limite de faixa, que é escrito de qualquer jeito)
    if (!FAIXAS_RENDA.some(f => f.de === p.gdppc)) {
      assert.ok(!faixas.includes(String(p.gdppc)) && !faixas.includes(new Intl.NumberFormat('pt-BR').format(p.gdppc)), `${p.a2}: renda exata na pista`);
    }
    assert.match(ps[5].bandeira, /^https:\/\/flagcdn\.com\/w320\/[a-z]{2}\.png$/);
    assert.equal(ps[4].mapaId, p.id);
  }
}
conferirPistas(ATLAS);
{
  const ps = pistas(ATLAS, 'AA');
  assert.deepEqual(ps[0].linhas, ['Minérios: 40% das exportações de bens', 'Metais: 20% das exportações de bens', 'Produtos animais: 10% das exportações de bens', 'Comércio de 2023.']);
  assert.deepEqual(ps[1].linhas, ['Regime: Democracia eleitoral (2025).', 'Blocos: Bloco Um.']);
  assert.deepEqual(ps[2].linhas, ['População: entre 5 milhões e 20 milhões de habitantes (2025).', 'PIB por pessoa: entre US$ 3.000 e US$ 10.000 por ano (2025).']);
  assert.deepEqual(ps[3].linhas, ['América do Sul.']);
  assert.match(pistas(ATLAS, 'DD')[1].linhas[1], /^Blocos: nenhum dos 2 que o Atlas acompanha \(Bloco Um e Bloco Dois\)\.$/);
  assert.deepEqual(pistas(ATLAS, 'GG')[3].linhas, ['Oceania.']);
  // faixas: contínuas, sem buraco, com os limites certos
  for (const fx of [FAIXAS_POP, FAIXAS_RENDA]) {
    assert.equal(fx[0].de, 0);
    assert.equal(fx[fx.length - 1].ate, Infinity);
    for (let i = 1; i < fx.length; i++) assert.equal(fx[i].de, fx[i - 1].ate);
  }
  assert.equal(faixaDe(FAIXAS_POP, 0.99).ate, 1);
  assert.equal(faixaDe(FAIXAS_POP, 1).de, 1, 'o limite de baixo é da faixa');
  assert.equal(faixaDe(FAIXAS_POP, 300).de, 300);
  assert.equal(faixaDe(FAIXAS_RENDA, 50000).de, 50000);
  assert.equal(faixaDe(FAIXAS_RENDA, 999.9).de, 0);
  assert.equal(faixaDe(FAIXAS_RENDA, null), null);
}

// 6. Distância e direção de pares conhecidos.
{
  const londres = { lat: 51.5074, lng: -0.1278 }, paris = { lat: 48.8566, lng: 2.3522 }, ny = { lat: 40.7128, lng: -74.006 };
  const perto = (v, alvo, folga) => assert.ok(Math.abs(v - alvo) <= folga, `${v} km, esperado ${alvo} ± ${folga}`);
  perto(distanciaKm(londres, paris), 344, 2);
  perto(distanciaKm(ny, londres), 5570, 10);
  assert.equal(distanciaKm({ lat: 0, lng: 0 }, { lat: 0, lng: 1 }), 111);
  assert.equal(distanciaKm(paris, paris), 0);
  assert.equal(distanciaKm({ lat: 0, lng: 179 }, { lat: 0, lng: -179 }), 222, 'pela linha de 180°, não pela volta longa');
  assert.equal(direcao(londres, paris).nome, 'sudeste');
  assert.equal(direcao(paris, londres).nome, 'noroeste');
  assert.equal(direcao(ny, londres).nome, 'nordeste');
  assert.equal(direcao({ lat: 0, lng: 0 }, { lat: 10, lng: 0 }).nome, 'norte');
  assert.equal(direcao({ lat: 0, lng: 0 }, { lat: 0, lng: 10 }).nome, 'leste');
  assert.equal(direcao({ lat: 0, lng: 0 }, { lat: -10, lng: 0 }).nome, 'sul');
  assert.equal(direcao({ lat: 0, lng: 0 }, { lat: 0, lng: -10 }).nome, 'oeste');
  assert.equal(direcao({ lat: 0, lng: 0 }, { lat: -10, lng: -10 }).nome, 'sudoeste');
  assert.deepEqual(direcao({ lat: 0, lng: 179 }, { lat: 0, lng: -179 }), { nome: 'leste', seta: '→', graus: 90 });
  assert.equal(direcao(paris, paris), null);
  const t = tentativa(ATLAS, 'AA', 'BB');
  assert.equal(t.certo, false);
  assert.equal(t.km, distanciaKm(ATLAS.paises[1], ATLAS.paises[0]));
  assert.equal(t.direcao.nome, 'norte');   // de Beta (-34, -64) para Alfa (-10, -55): quase reto para cima
  assert.deepEqual(tentativa(ATLAS, 'AA', 'AA'), { a2: 'AA', nome: 'Alfa', certo: true, km: 0, direcao: null });
  assert.equal(tentativa(ATLAS, 'AA', 'ZZ'), null);
}

// 7. Explicação do fim: números com ano e fonte.
{
  const ex = explicacao(ATLAS, 'AA');
  assert.equal(ex.frase, 'Alfa fica na América do Sul.');
  assert.equal(explicacao(ATLAS, 'FF').frase, 'Zeta fica no Oriente Médio.');
  assert.ok(ex.fatos.some(f => f === 'População: 12,5 milhões de habitantes (2025).'));
  assert.ok(ex.fatos.some(f => f === 'PIB por pessoa: US$ 8.000 por ano (2025).'));
  for (const g of ex.fontes) assert.ok(g.fontes.length >= 1, `"${g.titulo}" sem fonte`);
  assert.equal(ex.fontes[0].fontes[0].texto, 'Fonte de economia do teste');
  assert.equal(ex.fontes[3].fontes[0].url, 'https://exemplo.org/b1');
  assert.equal(explicacao(ATLAS, 'BB').fatos.find(f => f.startsWith('População')), 'População: 400 mil habitantes (2025).');
}

// 8. Seção 'dia' do estado: validação e gravação no estado do jogo.
{
  const ok = { data: '2026-12-15', pais: 'AA', tentativas: [], desfecho: null };
  assert.equal(validarEstado(null), null);
  assert.deepEqual(validarEstado(ok), ok);
  assert.deepEqual(validarEstado({ ...ok, tentativas: ['BB', 'CC'] }), { ...ok, tentativas: ['BB', 'CC'] });
  assert.deepEqual(validarEstado({ ...ok, tentativas: ['BB', 'AA'], desfecho: 'acertou' }).desfecho, 'acertou');
  const seis = ['BB', 'CC', 'DD', 'EE', 'FF', 'GG'];
  assert.deepEqual(validarEstado({ ...ok, tentativas: seis, desfecho: 'errou' }).tentativas, seis);
  const ruins = [
    undefined, 42, 'texto', [], {},
    { ...ok, data: '15/12/2026' }, { ...ok, data: '2026-02-30' }, { ...ok, pais: 'br' }, { ...ok, pais: 'BRA' },
    { ...ok, tentativas: 'BB' }, { ...ok, tentativas: ['BB', 'BB'] }, { ...ok, tentativas: ['bb'] },
    { ...ok, tentativas: [...seis, 'HH'] },
    { ...ok, tentativas: ['AA'] },                                   // acertou sem desfecho
    { ...ok, tentativas: ['AA', 'BB'], desfecho: 'acertou' },          // a certa não é a última
    { ...ok, tentativas: ['BB'], desfecho: 'acertou' },
    { ...ok, tentativas: ['BB'], desfecho: 'errou' },                  // errou antes de seis
    { ...ok, tentativas: seis, desfecho: null },                       // seis sem desfecho
    { ...ok, desfecho: 'empate' },
  ];
  for (const r of ruins) assert.equal(validarEstado(r), undefined, JSON.stringify(r));

  const dados = new Map();
  const arm = { getItem: k => dados.get(k) ?? null, setItem: (k, v) => dados.set(k, String(v)), removeItem: k => dados.delete(k) };
  const e = estadoMod.criar({ armazenamento: arm });
  e.registrar('dia', validarEstado, null);
  assert.equal(e.ler('dia'), null);
  assert.equal(e.gravar('dia', { ...ok, tentativas: ['BB'] }), true);
  const de_novo = estadoMod.criar({ armazenamento: arm });   // "recarregar a página"
  de_novo.registrar('dia', validarEstado, null);
  assert.deepEqual(de_novo.ler('dia'), { ...ok, tentativas: ['BB'] });
  const avisos = [], silenciar = console.warn;
  console.warn = m => avisos.push(m);
  assert.equal(de_novo.gravar('dia', { ...ok, tentativas: ['AA'] }), false, 'estado incoerente não é gravado');
  console.warn = silenciar;
  // gravação negada: false, e o valor vale na memória (o jogo não trava)
  const negado = estadoMod.criar({ armazenamento: { getItem: () => null, setItem() { throw new Error('QuotaExceededError'); }, removeItem() {} } });
  negado.registrar('dia', validarEstado, null);
  assert.equal(negado.gravar('dia', ok), false);
  assert.equal(negado.aviso(), 'bloqueado');
  assert.deepEqual(negado.ler('dia'), ok);
  // seção guardada com defeito: ignorada, com aviso
  const quebrado = estadoMod.criar({ armazenamento: { getItem: () => JSON.stringify({ v: 1, dia: { data: 'x' } }), setItem() {}, removeItem() {} } });
  quebrado.registrar('dia', validarEstado, null);
  assert.equal(quebrado.ler('dia'), null);
  assert.equal(quebrado.aviso(), 'invalidos');
}

// 9. Texto para compartilhar: tentativas sem nome de país.
{
  const ts = ['BB', 'CC', 'AA'].map(a2 => tentativa(ATLAS, 'AA', a2));
  const txt = textoResultado({ data: '2026-12-15', tentativas: ts, acertou: true, url: 'https://exemplo.org/jogo/#dia' });
  const linhas = txt.split('\n');
  assert.equal(linhas[0], 'Atlas · Jogo · País do dia 15/12/2026');
  assert.equal(linhas[1], 'Acertei na 3ª de 6 tentativas.');
  assert.match(linhas[2], /^1\. ✗ [\d.]+ km [↑↗→↘↓↙←↖] (norte|nordeste|leste|sudeste|sul|sudoeste|oeste|noroeste)$/);
  assert.equal(linhas[4], '3. ✓ acertou');
  assert.equal(linhas[5], 'https://exemplo.org/jogo/#dia');
  for (const p of ATLAS.paises) assert.ok(!contemNome(txt, p.nome), `texto com o nome ${p.nome}`);
  const errou = textoResultado({ data: '2026-12-15', tentativas: Array(TENTATIVAS).fill(tentativa(ATLAS, 'AA', 'BB')), acertou: false });
  assert.equal(errou.split('\n')[1], 'Não acertei em 6 tentativas.');
}

// 10. Contorno: só os pedaços perto do maior, dentro da caixa, com a volta da linha de 180°.
{
  const quadrado = (x, y, l) => [[[x, y], [x + l, y], [x + l, y + l], [x, y + l], [x, y]]];
  const f = { geometry: { type: 'MultiPolygon', coordinates: [quadrado(10, 10, 10), quadrado(22, 12, 2), quadrado(100, 50, 3)] } };
  const aneis = contorno(f, { tamanho: 100 });
  assert.equal(aneis.length, 2, 'o pedaço longe (a 80 graus) fica de fora');
  for (const a of aneis) for (const [x, y] of a) assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100);
  const cruzando = { geometry: { type: 'MultiPolygon', coordinates: [quadrado(170, 60, 9), quadrado(-179, 62, 3)] } };
  assert.equal(contorno(cruzando).length, 2, 'pedaço do outro lado da linha de 180° entra');
  assert.deepEqual(contorno(null), []);
}

/* ------------------------------------------------------------ data.js real */
{
  const ctx = { window: {} };
  runInNewContext(readFileSync(path.join(AQUI, '..', 'js', 'data.js'), 'utf8'), ctx);
  const REAL = ctx.window.ATLAS;
  const el = elegiveis(REAL);
  const m = motivosDeFora(REAL);
  assert.ok(el.length >= MINIMO_ELEGIVEIS,
    `Só ${el.length} países têm as seis pistas do país do dia (mínimo: ${MINIMO_ELEGIVEIS}). Veja os motivos abaixo e o que mudou nos dados.\n` +
    Object.entries(m.fora).map(([k, v]) => `  ${k}: ${v.length} (${v.join(' ')})`).join('\n'));
  conferirPistas(REAL);
  conferirCiclos(REAL, 3);
  // contorno de todo elegível, no mapa que o globo carrega
  const topojson = require('../vendor/topojson-client.min.js');
  const mundo = JSON.parse(readFileSync(path.join(AQUI, '..', 'vendor', 'countries-110m.json'), 'utf8'));
  const porId = new Map(topojson.feature(mundo, mundo.objects.countries).features.map(f => [String(f.id), f]));
  for (const p of el) {
    const aneis = contorno(porId.get(p.id), { tamanho: 100 });
    assert.ok(aneis.length > 0, `${p.a2}: sem contorno no mapa`);
    for (const a of aneis) for (const [x, y] of a) assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100, `${p.a2}: contorno fora da caixa`);
    const ex = explicacao(REAL, p.a2);
    for (const g of ex.fontes) assert.ok(g.fontes.length >= 1, `${p.a2}: "${g.titulo}" sem fonte nos dados`);
  }
  console.log(`data.js real: ${el.length} de ${m.total} países elegíveis.`);
  for (const [k, v] of Object.entries(m.fora)) console.log(`  fora, ${k}: ${v.length} (${v.join(' ')})`);
  for (const data of ['2026-12-15', '2026-12-16', '2027-01-01']) {
    const p = paisDaData(data, REAL);
    console.log(`  ${data}: ${p.a2} (${p.nome})`);
  }
}

console.log('país do dia: ok');
