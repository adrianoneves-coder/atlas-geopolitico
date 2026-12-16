// Teste das regras das missões (atlas/jogo/regras.js) e do verificador (atlas/tools/check-missoes.mjs).
// Roda com: node atlas/tools/testar-jogo-missoes.mjs
// Os dados e os roteiros são montados aqui dentro, para o teste não depender do data.js do mês: a conferência
// das missões de verdade contra os dados de verdade é do check-missoes.mjs (chamado pelo check-data.mjs).
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { createRequire } from 'node:module';
import regras from '../jogo/regras.js';
import { conferirMissoes, PASTA_MISSOES } from './check-missoes.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const copia = o => JSON.parse(JSON.stringify(o));

/* ------------------------------------------------------------ dados de teste */
// Seis países: dois que sobram, um perto do primeiro, um que compra, um com produção antiga, um sem dado.
const fossil = (p, c, velho) => ({ c, cAno: 2024, p, pAno: velho ? 2016 : 2024, ...(velho ? { pVelho: true } : {}) });
const pais = (a2, nome, en, saldo, anoComb = 2025) => ({ a2, nome, lat: 0, lng: 0, ...(en ? { en } : {}), ...(saldo == null ? {} : { comb: { saldo } }), ano: saldo == null ? {} : { comb: anoComb } });
const ATLAS = {
  meta: {
    geradoEm: '2026-01-01',
    fontes: [
      { o: 'Produção e consumo de petróleo, gás e carvão', f: 'Fonte de energia do teste', u: 'https://exemplo.org/energia' },
      { o: 'Combustíveis nas exportações e importações', f: 'Fonte de combustíveis do teste', u: 'https://exemplo.org/combustiveis' },
      { o: 'Empresas, tensões sem combate e gargalos marítimos', f: 'Curadoria do teste', u: null },
    ],
  },
  paises: [
    pais('AA', 'Alfa', { og: 2, oil: fossil(100, 40), gas: fossil(20, 20) }, 50),
    pais('BB', 'Beta', { og: 0.5, oil: fossil(30, 80), gas: fossil(10, 0) }, -20, 2023),
    pais('CC', 'Gama', { og: 0.01, ogVelho: true, oil: fossil(1, 60, true), gas: fossil(0.5, 30, true) }, -90),
    pais('DD', 'Delta', { og: 1.5, oil: fossil(95, 50), gas: fossil(40, 40) }, 10),
    pais('EE', 'Épsilon', null, null),
    pais('FF', 'Zeta', { og: 3, oil: fossil(210, 60), gas: fossil(30, 20) }, 80),
  ],
  gargalos: [{ nome: 'Um', lat: 1, lng: 1 }, { nome: 'Dois', lat: 2, lng: 2 }, { nome: 'Tres', lat: 3, lng: 3 }, { nome: 'Quatro', lat: 4, lng: 4 }],
};
const FONTE_DE_FORA = { texto: 'Página de teste', url: 'https://exemplo.org/estreito', lidoEm: '2026-01-02' };
const HOJE = { hoje: '2026-12-31' };

// Roteiro são: 2 histórias e 4 desafios, com os três tipos.
const BASE = {
  id: 'teste-1', trilha: 'teste', ordem: 1, titulo: 'Missão de teste', resumo: 'Um resumo.',
  passos: [
    { tipo: 'historia', id: 'abre', texto: ['Dos {total:en.og} países com dado, {conta:en.og>1} sobram.'],
      camera: { lat: 10, lng: 20, altitude: 2.5 },
      pintar: { campo: 'en.og', op: '>', valor: 1, legenda: { passa: 'Sobra', naoPassa: 'Falta', semDado: 'Sem dado' } } },
    { tipo: 'pais', id: 'sobra', enunciado: 'Toque num país que sobra.', regra: { campo: 'en.og', op: '>', valor: 1 },
      explicacao: 'São {conta:en.og>1}. A maior folga é de {nome:maior(en.og)}: {valor:maior(en.og):en.og}.' },
    { tipo: 'maior', id: 'alfa-beta', enunciado: 'Quem produz mais?', paises: ['AA', 'BB'], campo: 'en.oil.p', pede: 'maior',
      explicacao: '{nome:certo} produz {valor:certo:en.oil.p}; {nome:errado}, {valor:errado:en.oil.p}. A razão é {razao:AA:BB:en.oil.p}.',
      premissas: ['AA:en.oil.p > BB:en.oil.p', 'BB:en.og < 1'] },
    { tipo: 'historia', id: 'meio', titulo: 'Quem precisa', texto: 'Gama consome {valor:CC:en.oil.c} e Beta produz {valor:BB:en.og}.', camera: { pais: 'CC' } },
    { tipo: 'pais', id: 'compra', enunciado: 'Toque em quem mais compra.', regra: { campo: 'comb.saldo', op: 'menor' },
      pista: { campo: 'comb.saldo', op: '<', valor: 0, legenda: 'Em destaque: quem compra mais do que vende.' },
      explicacao: '{nome:certo}: {valor:certo:comb.saldo} ({ano:certo:comb.saldo}).' },
    { tipo: 'ponto', id: 'passagem', enunciado: 'Toque na passagem.', marcadores: ['Um', 'Dois', 'Tres'], certo: 'Dois',
      explicacao: 'É {nome:certo}.', fontes: [FONTE_DE_FORA] },
  ],
  fim: { aprendeu: 'Só {conta:en.og>1} sobram.', ressalva: 'O mapa não mostra tudo.', convite: 'Depois vem outra.' },
};
const problemasDe = (roteiro, atlas = ATLAS) => regras.validarMissao(roteiro, atlas, HOJE);
// Roteiro quebrado de propósito: muda a cópia da base e espera uma mensagem que diga o que e onde.
function quebrado(nome, mudar, esperado, atlas = ATLAS) {
  const r = copia(BASE);
  const dados = mudar(r, atlas) || atlas;
  const problemas = problemasDe(r, dados);
  assert.ok(problemas.some(p => esperado.test(p)), `${nome}: esperava ${esperado}, veio:\n  ${problemas.join('\n  ') || '(nenhum problema)'}`);
  return problemas;
}
const passo = (r, id) => r.passos.find(p => p.id === id);

/* ------------------------------------------------------------ 1. campos e dado antigo */
{
  const n = (a2, campo) => regras.numeroDe(ATLAS, a2, campo);
  assert.equal(n('AA', 'en.oil.p').valor, 100);
  assert.equal(n('AA', 'en.oil.p').texto, '100 Mtep');
  assert.equal(n('AA', 'en.oil.p').ano, '2024');
  assert.equal(n('BB', 'comb.saldo').texto, '−US$ 20 bi');
  assert.equal(n('BB', 'comb.saldo').ano, '2023');
  assert.equal(n('AA', 'comb.saldo').texto, '+US$ 50 bi');
  // a participação de um ano aplicada ao total de outro aparece por extenso; com os anos iguais, só o ano
  const obsDoSaldo = regras.CAMPOS['comb.saldo'].obs;
  assert.equal(obsDoSaldo({ ano: { comb: 2023, exp: 2025, imp: 2025 } }), 'participação de 2023 sobre o comércio de 2025');
  assert.equal(obsDoSaldo({ ano: { comb: 2023, exp: 2024, imp: 2025 } }), 'participação de 2023 sobre o comércio de 2024 a 2025');
  assert.equal(obsDoSaldo({ ano: { comb: 2025, exp: 2025, imp: 2025 } }), null);
  assert.equal(obsDoSaldo({ ano: { comb: 2025 } }), null);
  assert.equal(n('BB', 'comb.saldo').obs, null);
  assert.equal(n('AA', 'en.og').texto, '2 vezes o que consome');
  assert.equal(n('BB', 'en.og').texto, '50% do que consome');
  // produção antiga (pVelho) conta como "sem dado"; o consumo do mesmo país vale
  assert.match(n('CC', 'en.oil.p').erro, /dado antigo.*2016/);
  assert.equal(n('CC', 'en.oil.p').semDado, true);
  assert.equal(n('CC', 'en.oil.c').texto, '60 Mtep');
  // a conta de produção ÷ consumo feita com produção antiga (ogVelho) também conta como "sem dado"
  assert.match(n('CC', 'en.og').erro, /dado antigo.*2016/);
  assert.equal(n('CC', 'en.og').semDado, true);
  assert.match(n('EE', 'en.og').erro, /não tem/);
  assert.match(n('ZZ', 'en.og').erro, /país inexistente/);
  assert.match(n('AA', 'pib').erro, /campo desconhecido/);
  // fonte tirada de meta.fontes, nunca redigitada
  assert.deepEqual(regras.fonteDoCampo(ATLAS, 'en.oil.c'), { texto: 'Fonte de energia do teste', url: 'https://exemplo.org/energia' });
  // duas entradas com o mesmo texto, ou uma que só começa igual: não há como saber qual é a certa
  const comFontes = fontes => ({ ...ATLAS, meta: { ...ATLAS.meta, fontes } });
  assert.equal(regras.fonteDoCampo(comFontes([...ATLAS.meta.fontes, ATLAS.meta.fontes[0]]), 'en.oil.c'), null);
  assert.equal(regras.fonteDoCampo(comFontes(ATLAS.meta.fontes.map((f, i) => i ? f : { ...f, o: f.o + ' (série antiga)' })), 'en.oil.c'), null);
  assert.deepEqual(regras.fonteDoCampo(ATLAS, 'comb.saldo'), { texto: 'Fonte de combustíveis do teste', url: 'https://exemplo.org/combustiveis' });
  assert.deepEqual(regras.fonteDosMarcadores(ATLAS), { texto: 'Curadoria do teste', url: null });
  assert.equal(regras.fonteDoCampo({ ...ATLAS, meta: { fontes: [] } }, 'en.og'), null);
}

/* ------------------------------------------------------------ 2. regras */
{
  const r = regra => regras.avaliarRegra(regra, ATLAS);
  assert.deepEqual(r({ campo: 'en.og', op: '>', valor: 1 }), { passam: ['AA', 'DD', 'FF'], naoPassam: ['BB'], semDado: ['CC', 'EE'] });
  assert.deepEqual(r({ campo: 'en.og', op: '<', valor: 1 }).passam, ['BB']);
  assert.deepEqual(r({ campo: 'en.og', op: '>=', valor: 1.5 }).passam, ['AA', 'DD', 'FF']);
  assert.deepEqual(r({ campo: 'en.og', op: '<=', valor: 0.5 }).passam, ['BB']);
  assert.deepEqual(r({ campo: 'en.og', op: 'maior' }).passam, ['FF']);
  assert.deepEqual(r({ campo: 'comb.saldo', op: 'menor' }).passam, ['CC']);
  assert.deepEqual(r({ campo: 'en.oil.p', op: 'maiores', n: 2 }).passam, ['AA', 'FF']);
  // produção antiga fica em "sem dado", não em "errada"
  assert.deepEqual(r({ campo: 'en.oil.p', op: '>', valor: 50 }), { passam: ['AA', 'DD', 'FF'], naoPassam: ['BB'], semDado: ['CC', 'EE'] });
  assert.equal(r({ campo: 'pib', op: '>', valor: 1 }), null);
  assert.equal(r({ campo: 'en.og', op: 'perto' }), null);
  assert.equal(r({ campo: 'en.og', op: '>' }), null);
  assert.equal(r({ campo: 'en.og', op: 'maiores', n: 0 }), null);
  // empate no extremo: os empatados passam juntos
  const empate = copia(ATLAS);
  empate.paises[0].en.og = 3;
  assert.deepEqual(regras.avaliarRegra({ campo: 'en.og', op: 'maior' }, empate).passam, ['AA', 'FF']);
}

/* ------------------------------------------------------------ 3. resposta de cada tipo de desafio */
{
  const d = id => regras.avaliarDesafio(passo(BASE, id), ATLAS);
  assert.deepEqual(d('sobra'), { certas: ['AA', 'DD', 'FF'], erradas: ['BB'], semDado: ['CC', 'EE'] });
  assert.deepEqual(d('alfa-beta'), { certas: ['AA'], erradas: ['BB'], semDado: [] });
  assert.deepEqual(d('compra'), { certas: ['CC'], erradas: ['AA', 'BB', 'DD', 'FF'], semDado: ['EE'] });
  assert.deepEqual(d('passagem'), { certas: ['Dois'], erradas: ['Um', 'Tres'], semDado: [] });
  assert.deepEqual(regras.avaliarDesafio({ ...passo(BASE, 'alfa-beta'), pede: 'menor' }, ATLAS).certas, ['BB']);
  assert.deepEqual(regras.avaliarDesafio({ ...passo(BASE, 'alfa-beta'), paises: ['AA', 'CC'] }, ATLAS), { certas: [], erradas: [], semDado: ['CC'] });
  assert.equal(regras.avaliarDesafio({ tipo: 'outro' }, ATLAS), null);
}

/* ------------------------------------------------------------ 4. marcadores de texto */
{
  const t = (texto, ctx) => regras.resolverTexto(texto, ATLAS, ctx);
  assert.equal(t('{valor:AA:en.oil.p} em {ano:AA:en.oil.p}').texto, '100 Mtep em 2024');
  assert.equal(t('{nome:BB}').texto, 'Beta');
  assert.equal(t('{razao:AA:BB:en.oil.p}').texto, '3,3');
  assert.equal(t('{conta:en.og>1} de {total:en.og}').texto, '3 de 4');   // Gama (produção antiga) fica fora da conta
  assert.equal(t('{conta:en.og<0.1}').texto, '0');   // só Gama ficaria abaixo, e Gama não conta
  assert.equal(t('{conta: comb.saldo <= 0 }').texto, '2');
  assert.equal(t('{nome:maior(en.og)} e {nome:menor(comb.saldo)}').texto, 'Zeta e Gama');
  assert.equal(t('{valor:menor(comb.saldo):en.oil.c}').texto, '60 Mtep');
  assert.equal(t('{nome:certo} e {nome:errado}', { certo: 'AA', errado: 'BB' }).texto, 'Alfa e Beta');
  assert.equal(t('{nome:certo}', { certoNome: 'Dois' }).texto, 'Dois');
  // o que o texto usou fica registrado, com o ano, para "de onde vem isso?"
  const usados = t('{valor:AA:en.oil.p} {conta:comb.saldo<0} {total:comb.saldo}').numeros;
  assert.deepEqual(usados.map(n => [n.campo, n.rotulo, n.texto, n.ano]), [
    ['en.oil.p', 'Alfa', '100 Mtep', '2024'],
    ['comb.saldo', 'Países com valor abaixo de 0', '2', '2023 a 2025'],
    ['comb.saldo', 'Países com o dado', '5', '2023 a 2025'],
  ]);
  const grupos = regras.agruparNumeros([...usados, ...usados], ATLAS);
  assert.deepEqual(grupos.map(g => [g.campo, g.itens.length, g.fonte.url]), [['en.oil.p', 1, 'https://exemplo.org/energia'], ['comb.saldo', 2, 'https://exemplo.org/combustiveis']]);
  assert.match(grupos[0].unidade, /Mtep/);
  // marcador que não resolve: o texto fica como veio e o problema diz por quê
  const ruim = (texto, esperado, ctx) => { const r = t(texto, ctx); assert.equal(r.problemas.length > 0, true, texto); assert.match(r.problemas.join(' | '), esperado); };
  ruim('{valor:ZZ:en.og}', /país inexistente/);
  ruim('{valor:EE:en.og}', /não tem/);
  ruim('{valor:CC:en.oil.p}', /dado antigo/);
  ruim('{razao:AA:CC:en.oil.p}', /dado antigo/);
  ruim('{valor:AA:pib}', /campo desconhecido/);
  ruim('{quanto:AA}', /marcador desconhecido/);
  ruim('{valor:AA}', /pede 2 partes/);
  ruim('{conta:en.og}', /campo, operador e número/);
  ruim('{nome:certo}', /única resposta certa/);
  ruim('{nome:errado}', /"maior"/);
  ruim('{nome:certo}', /entregaria a resposta/, { certo: 'AA', semResposta: true });
  ruim('sobrou uma { chave', /chave \{ ou \} solta/);
  assert.equal(t('{valor:ZZ:en.og}').texto, '{valor:ZZ:en.og}');
}

/* ------------------------------------------------------------ 5. roteiro são, preparado para tocar */
{
  const { problemas, avisos, missao } = regras.preparar(copia(BASE), ATLAS, HOJE);
  assert.deepEqual(problemas, []);
  assert.deepEqual(avisos, []);
  assert.equal(missao.historias, 2);
  assert.equal(missao.desafios, 4);
  const p = id => missao.passos.find(x => x.id === id);
  assert.deepEqual(p('abre').paragrafos, ['Dos 4 países com dado, 3 sobram.']);
  assert.deepEqual(p('abre').pintura.passam, ['AA', 'DD', 'FF']);
  assert.deepEqual(p('abre').pintura.naoPassam, ['BB']);
  assert.equal(p('abre').pintura.legenda.semDado, 'Sem dado');
  assert.deepEqual(p('abre').camera, { lat: 10, lng: 20, altitude: 2.5 });
  assert.deepEqual(p('sobra').certas, ['AA', 'DD', 'FF']);
  assert.deepEqual(p('sobra').exemplos, ['Zeta', 'Alfa', 'Delta']);
  assert.equal(p('sobra').explicacao, 'São 3. A maior folga é de Zeta: 3 vezes o que consome.');
  assert.equal(p('alfa-beta').certo, 'AA');
  assert.deepEqual(p('alfa-beta').lados.map(l => [l.rotulo, l.texto, l.ano]), [['Alfa', '100 Mtep', '2024'], ['Beta', '30 Mtep', '2024']]);
  assert.equal(p('alfa-beta').explicacao, 'Alfa produz 100 Mtep; Beta, 30 Mtep. A razão é 3,3.');
  assert.equal(p('meio').paragrafos[0], 'Gama consome 60 Mtep e Beta produz 50% do que consome.');
  assert.deepEqual(p('compra').certas, ['CC']);
  assert.deepEqual(p('compra').pista.passam, ['BB', 'CC']);
  assert.equal(p('compra').explicacao, 'Gama: −US$ 90 bi (2025).');
  assert.equal(p('passagem').certo, 'Dois');
  assert.deepEqual(p('passagem').marcadores, [{ nome: 'Um', lat: 1, lng: 1 }, { nome: 'Dois', lat: 2, lng: 2 }, { nome: 'Tres', lat: 3, lng: 3 }]);
  assert.equal(p('passagem').explicacao, 'É Dois.');
  assert.deepEqual(p('passagem').fontes, [{ ...FONTE_DE_FORA, conferir: false }]);
  assert.equal(missao.fim.aprendeu, 'Só 3 sobram.');
  // todo número dos textos e das respostas tem campo, ano e fonte
  for (const x of [...missao.passos, missao.fim]) {
    for (const g of regras.agruparNumeros(x.numeros, ATLAS)) {
      assert.ok(g.fonte && g.fonte.texto, `fonte de ${g.campo}`);
      for (const i of g.itens) assert.match(i.ano, /^\d{4}( a \d{4})?$/, `ano de ${i.rotulo}`);
    }
  }
  // fonte marcada com "conferir" vira aviso, não erro
  const comMarca = copia(BASE);
  passo(comMarca, 'passagem').fontes[0].conferir = true;
  const r = regras.preparar(comMarca, ATLAS, HOJE);
  assert.deepEqual(r.problemas, []);
  assert.equal(r.avisos.length, 1);
  assert.match(r.avisos[0], /conferir.*exemplo\.org\/estreito/);
}

/* ------------------------------------------------------------ 6. roteiros quebrados de propósito */
{
  // país inexistente
  quebrado('país na comparação', r => { passo(r, 'alfa-beta').paises = ['AA', 'ZZ']; }, /passo 3 \(maior, "alfa-beta"\): país inexistente nos dados: "ZZ"/);
  quebrado('país na câmera', r => { passo(r, 'meio').camera = { pais: 'ZZ' }; }, /passo 4 .*"camera": país inexistente nos dados: "ZZ"/);
  quebrado('país no texto', r => { passo(r, 'meio').texto = 'Veja {nome:ZZ}.'; }, /passo 4 .*\{nome:ZZ\} não resolve: país inexistente/);
  // marcador de mapa inexistente
  quebrado('marcador do mapa', r => { passo(r, 'passagem').marcadores = ['Um', 'Dois', 'Atlantida']; }, /passo 6 \(ponto, "passagem"\): marcador inexistente em ATLAS\.gargalos: "Atlantida"/);
  quebrado('certo fora da lista', r => { passo(r, 'passagem').certo = 'Quatro'; }, /"certo" \("Quatro"\) não está em "marcadores"/);
  quebrado('ponto sem errada', r => { passo(r, 'passagem').marcadores = ['Dois', 'Atlantida']; }, /nenhuma resposta errada/);
  quebrado('ponto com um marcador', r => { passo(r, 'passagem').marcadores = ['Dois']; }, /pelo menos dois nomes/);
  // campo desconhecido
  quebrado('campo na regra', r => { passo(r, 'sobra').regra.campo = 'pib'; }, /passo 2 \(pais, "sobra"\): "regra": campo desconhecido: "pib"/);
  quebrado('campo na comparação', r => { passo(r, 'alfa-beta').campo = 'pib'; }, /passo 3 .*campo desconhecido: "pib"/);
  quebrado('operação da regra', r => { passo(r, 'sobra').regra.op = 'perto de'; }, /operação desconhecida: "perto de"/);
  // regra sem resposta certa e regra sem resposta errada
  quebrado('sem certa', r => { passo(r, 'sobra').regra.valor = 100; passo(r, 'sobra').explicacao = 'Ninguém.'; }, /passo 2 .*nenhuma resposta certa nos dados atuais/);
  quebrado('sem errada', r => { passo(r, 'sobra').regra.valor = -1; passo(r, 'sobra').explicacao = 'Todos.'; }, /passo 2 .*nenhuma resposta errada nos dados atuais/);
  // marcador de texto que não resolve
  quebrado('marcador sem dado', r => { passo(r, 'sobra').explicacao = 'Épsilon tem {valor:EE:en.og}.'; }, /passo 2 .*"explicacao": o marcador \{valor:EE:en\.og\} não resolve: o Atlas não tem/);
  quebrado('marcador desconhecido', r => { r.fim.aprendeu = 'São {quantos:en.og}.'; }, /fim: "aprendeu": o marcador \{quantos:en\.og\} não resolve: marcador desconhecido/);
  quebrado('certo com várias respostas', r => { passo(r, 'sobra').explicacao = 'É {nome:certo}.'; }, /passo 2 .*única resposta certa/);
  quebrado('resposta no enunciado', r => { passo(r, 'compra').enunciado = 'Toque em {nome:certo}.'; }, /passo 5 .*"enunciado".*entregaria a resposta/);
  // comparação com dado antigo, sem dado e com valores perto demais
  quebrado('comparação com dado antigo', r => { passo(r, 'alfa-beta').paises = ['AA', 'CC']; passo(r, 'alfa-beta').explicacao = 'Fim.'; }, /passo 3 .*comparação com dado antigo ou sem dado: Gama só tem dado antigo/);
  quebrado('comparação sem dado', r => { passo(r, 'alfa-beta').paises = ['AA', 'EE']; passo(r, 'alfa-beta').explicacao = 'Fim.'; }, /passo 3 .*comparação com dado antigo ou sem dado: o Atlas não tem "Produção de petróleo" de Épsilon/);
  quebrado('comparação perto demais', r => { passo(r, 'alfa-beta').paises = ['AA', 'DD']; passo(r, 'alfa-beta').explicacao = 'Fim.'; passo(r, 'alfa-beta').premissas = []; },
    /passo 3 .*perto demais.*Alfa: 100 Mtep; Delta: 95 Mtep; diferença de 5%, o mínimo é 10%/);
  quebrado('pede', r => { passo(r, 'alfa-beta').pede = 'igual'; }, /"pede" precisa ser "maior" ou "menor"/);
  quebrado('dois países iguais', r => { passo(r, 'alfa-beta').paises = ['AA', 'AA']; }, /dois códigos de país diferentes/);
  // tipo de passo desconhecido e missão sem fim
  quebrado('tipo de passo', r => { r.passos[1].tipo = 'ordenar'; }, /passo 2: tipo de passo desconhecido: "ordenar" \(valem historia, pais, ponto, maior, rota, afirmacao\)/);
  quebrado('sem fim', r => { delete r.fim; }, /a missão está sem "fim"/);
  quebrado('fim pela metade', r => { delete r.fim.ressalva; }, /fim: "ressalva" ausente ou vazio/);
  // número escrito à mão no texto
  quebrado('número à mão', r => { passo(r, 'meio').texto = 'Gama consome 60 Mtep.'; }, /passo 4 .*número escrito à mão/);
  // com fonte externa no passo, a história e a explicação podem ter número escrito (ano, data, parte)
  {
    const fonte = [{ texto: 'Órgão: página', url: 'https://exemplo.org/pagina', lidoEm: '2026-12-15' }];
    const r = copia(BASE);
    passo(r, 'meio').texto = 'Em 2021, a passagem ficou bloqueada por 6 dias.';
    passo(r, 'meio').fontes = fonte;
    passo(r, 'passagem').explicacao = 'Ficou fechada de 1967 a 1975.';
    assert.deepEqual(problemasDe(r, ATLAS).filter(p => /número escrito à mão/.test(p)), [], 'passo com fonte aceita número escrito');
  }
  quebrado('número à mão no enunciado, mesmo com fonte', r => { passo(r, 'passagem').enunciado = 'Toque na passagem de 2021.'; }, /passo 6 .*"enunciado" tem número escrito à mão/);
  quebrado('número à mão no fim', r => { r.fim.aprendeu = 'Em 2021 foi assim.'; }, /fim: "aprendeu" tem número escrito à mão/);
  quebrado('número à mão na explicação de passo sem fonte', r => { delete passo(r, 'alfa-beta').fontes; passo(r, 'alfa-beta').explicacao = 'Alfa produz 100 Mtep.'; }, /"explicacao" tem número escrito à mão/);
  // fato de fora dos dados sem fonte completa
  quebrado('ponto sem fontes', r => { delete passo(r, 'passagem').fontes; }, /passo 6 .*falta "fontes"/);
  quebrado('fonte sem data', r => { delete passo(r, 'passagem').fontes[0].lidoEm; }, /passo 6 .*fonte 1: falta a data de leitura/);
  quebrado('fonte com data impossível', r => { passo(r, 'passagem').fontes[0].lidoEm = '2026-02-30'; }, /fonte 1: falta a data de leitura/);
  quebrado('fonte lida no futuro', r => { passo(r, 'passagem').fontes[0].lidoEm = '2027-01-15'; }, /fonte 1: a data de leitura \(2027-01-15\) está no futuro/);
  quebrado('fonte sem endereço', r => { passo(r, 'passagem').fontes[0].url = 'eia.gov'; }, /fonte 1: falta o endereço/);
  quebrado('fonte sem texto', r => { passo(r, 'passagem').fontes[0].texto = ' '; }, /fonte 1: falta o "texto"/);
  // premissa do texto que deixou de valer
  quebrado('premissa falsa', r => { passo(r, 'alfa-beta').premissas = ['BB:en.oil.p > AA:en.oil.p']; }, /passo 3 .*premissa "BB:en\.oil\.p > AA:en\.oil\.p" não vale mais nos dados \(Beta: 30 Mtep; Alfa: 100 Mtep\)/);
  quebrado('premissa ilegível', r => { passo(r, 'alfa-beta').premissas = ['o Alfa produz muito']; }, /não entendi a premissa/);
  // dado que muda e derruba a premissa (a atualização mensal)
  quebrado('dado mudou', (r, atlas) => { const novo = copia(atlas); novo.paises[1].en.oil.p = 500; return novo; }, /premissa "AA:en\.oil\.p > BB:en\.oil\.p" não vale mais/);
  // fonte do campo sumiu dos dados; dado sem ano
  quebrado('fonte sumiu', (r, atlas) => { const novo = copia(atlas); novo.meta.fontes.shift(); return novo; }, /a fonte do campo en\.og não está em ATLAS\.meta\.fontes uma única vez/);
  quebrado('fonte dos marcadores sumiu', (r, atlas) => { const novo = copia(atlas); novo.meta.fontes.pop(); return novo; }, /a fonte dos marcadores não está em ATLAS\.meta\.fontes uma única vez/);
  quebrado('dado sem ano', (r, atlas) => { const novo = copia(atlas); delete novo.paises[2].ano.comb; return novo; }, /sem o ano do dado/);
  // pintura e pista
  quebrado('pintura sem legenda', r => { delete passo(r, 'abre').pintar.legenda.semDado; }, /passo 1 .*"pintar\.legenda\.semDado" ausente/);
  quebrado('pintura sem ninguém', r => { passo(r, 'abre').pintar.valor = 100; }, /"pintar": nenhum país passa na regra/);
  quebrado('pista que esconde a resposta', r => { passo(r, 'compra').pista.op = '>'; }, /passo 5 .*"pista": a pista esconde resposta certa \(CC\)/);
  // formato
  quebrado('id repetido', r => { passo(r, 'meio').id = 'abre'; }, /passo 4 .*"id" repetido na missão: abre/);
  quebrado('chave desconhecida', r => { passo(r, 'sobra').explicaçao = 'x'; }, /passo 2 .*chave desconhecida: "explicaçao"/);
  quebrado('sem enunciado', r => { delete passo(r, 'sobra').enunciado; }, /passo 2 .*"enunciado" ausente ou vazio/);
  quebrado('poucas histórias', r => { r.passos.splice(3, 1); }, /a missão tem 1 passo\(s\) de história; são de 2 a 3/);
  quebrado('poucos desafios', r => { r.passos.splice(1, 1); }, /a missão tem 3 desafio\(s\); são de 4 a 6/);
  quebrado('sem passos', r => { r.passos = []; }, /"passos" ausente ou vazio/);
  quebrado('ordem', r => { r.ordem = 'primeira'; }, /"ordem" precisa ser um número inteiro/);
  assert.deepEqual(regras.validarMissao(null, ATLAS), ['o roteiro não é um objeto']);
  assert.deepEqual(regras.validarMissao(copia(BASE), {}), ['os dados do Atlas não têm países']);
  assert.equal(regras.preparar({ ...copia(BASE), fim: undefined }, ATLAS, HOJE).missao, null, 'roteiro com problema não é tocado');
}

/* ------------------------------------------------------------ 7. index.json */
{
  const indice = { trilhas: [{ id: 'teste', titulo: 'Trilha de teste', missoes: [
    { id: 'teste-1', titulo: 'Missão de teste', resumo: 'Um resumo.', pronta: true },
    { id: 'teste-2', titulo: 'A segunda' },
  ] }] };
  assert.deepEqual(regras.validarIndice(indice, { 'teste-1': BASE }), []);
  assert.deepEqual(regras.validarIndice(indice), [], 'na página, só o formato');
  const ruim = (mudar, roteiros, esperado) => { const i = copia(indice); mudar(i); assert.match(regras.validarIndice(i, roteiros).join(' | '), esperado); };
  ruim(() => {}, {}, /marcada como pronta, mas não há o roteiro teste-1\.json/);
  ruim(() => {}, { 'teste-1': BASE, 'teste-9': BASE }, /o roteiro teste-9\.json não está em nenhuma trilha/);
  ruim(() => {}, { 'teste-1': BASE, 'teste-2': BASE }, /existe o roteiro teste-2\.json, mas a missão não está marcada como pronta/);
  ruim(i => { i.trilhas[0].missoes[0].titulo = 'Outro nome'; }, { 'teste-1': BASE }, /título do index é diferente/);
  ruim(i => { i.trilhas[0].missoes.reverse(); }, { 'teste-1': BASE }, /o roteiro diz ordem 1, e a posição no index é 2/);
  ruim(i => { i.trilhas[0].id = 'outra'; }, { 'teste-1': BASE }, /o roteiro diz trilha "teste", e o index, "outra"/);
  ruim(i => { i.trilhas[0].missoes[1].id = 'teste-1'; }, { 'teste-1': BASE }, /"id" repetido: teste-1/);
  ruim(i => { delete i.trilhas[0].missoes[0].resumo; }, { 'teste-1': BASE }, /missão pronta precisa de "resumo"/);
  assert.deepEqual(regras.validarIndice({}), ['index.json: falta a lista "trilhas"']);
  const v = regras.vizinhas(indice, 'teste-1');
  assert.equal(v.trilha.id, 'teste');
  assert.equal(v.proxima.id, 'teste-2');
  assert.equal(regras.vizinhas(indice, 'teste-2').proxima, null);
  assert.equal(regras.vizinhas(indice, 'nenhuma'), null);
}

/* ------------------------------------------------------------ 7b. rota e afirmação */
// Roteiro são com os dois tipos novos: 2 histórias, uma rota e quatro afirmações (uma de cada forma).
const LEG = { passa: 'Passa', naoPassa: 'Não passa', semDado: 'Sem dado' };
const BASE2 = {
  id: 'teste-2', trilha: 'teste', ordem: 2, titulo: 'Rota e afirmação', resumo: 'Os dois tipos novos.',
  passos: [
    { tipo: 'historia', id: 'abre', texto: 'Começa aqui.' },
    { tipo: 'rota', id: 'caminho', enunciado: 'Leve o navio de cá para lá, na ordem.', origem: 'Cá', destino: 'Lá',
      pontos: ['Um', 'Dois', 'Tres', 'Quatro'], caminho: ['Tres', 'Um'], fontes: [FONTE_DE_FORA],
      explicacao: 'Passa por Tres e depois por Um.' },
    { tipo: 'afirmacao', id: 'af-pais', afirmacao: 'Alfa produz mais petróleo do que Zeta.',
      regra: { pais: 'AA', campo: 'en.oil.p', op: '>', outro: 'FF' },
      pintar: { campo: 'en.oil.p', op: '>', valor: 50, legenda: LEG },
      explicacao: '{nome:AA}: {valor:AA:en.oil.p}; {nome:FF}: {valor:FF:en.oil.p}.' },
    { tipo: 'historia', id: 'meio', texto: 'Agora o saldo.' },
    { tipo: 'afirmacao', id: 'af-conta', afirmacao: 'Mais países vendem do que compram.',
      regra: { conta: { campo: 'comb.saldo', op: '>', valor: 0 }, op: '>', outraConta: { campo: 'comb.saldo', op: '<', valor: 0 } },
      pintar: { campo: 'comb.saldo', op: '>', valor: 0, legenda: LEG },
      explicacao: 'Vendem {conta:comb.saldo>0}; compram {conta:comb.saldo<0}.' },
    { tipo: 'afirmacao', id: 'af-posicao', afirmacao: 'Gama é quem mais compra.',
      regra: { pais: 'CC', campo: 'comb.saldo', op: 'menor' },
      pintar: { campo: 'comb.saldo', op: '<', valor: 0, legenda: LEG },
      explicacao: 'É {nome:menor(comb.saldo)}.' },
    { tipo: 'afirmacao', id: 'af-valor', afirmacao: 'Alfa consome menos de sessenta Mtep de petróleo.',
      regra: { pais: 'AA', campo: 'en.oil.c', op: '<', valor: 60 },
      pintar: { campo: 'en.oil.c', op: '>', valor: 70, legenda: LEG },
      explicacao: 'Alfa consome {valor:AA:en.oil.c}.' },
  ],
  fim: { aprendeu: 'Rota e afirmação.', ressalva: 'É um teste.', convite: 'Fim.' },
};
const problemasDe2 = (roteiro, atlas = ATLAS) => regras.validarMissao(roteiro, atlas, HOJE);
function quebrado2(nome, mudar, esperado, atlas = ATLAS) {
  const r = copia(BASE2);
  const dados = mudar(r, atlas) || atlas;
  const problemas = problemasDe2(r, dados);
  assert.ok(problemas.some(p => esperado.test(p)), `${nome}: esperava ${esperado}, veio:\n  ${problemas.join('\n  ') || '(nenhum problema)'}`);
  return problemas;
}
{
  // roteiro são, preparado
  const { problemas, avisos, missao } = regras.preparar(copia(BASE2), ATLAS, HOJE);
  assert.deepEqual(problemas, []);
  assert.deepEqual(avisos, []);
  assert.equal(missao.desafios, 5);
  assert.equal(missao.demonstracao, false);
  const p = id => missao.passos.find(x => x.id === id);
  const rota = p('caminho');
  assert.equal(rota.origem, 'Cá');
  assert.equal(rota.destino, 'Lá');
  assert.deepEqual(rota.caminho, ['Tres', 'Um']);
  assert.deepEqual(rota.fora, ['Dois', 'Quatro']);
  assert.deepEqual(rota.pontos.map(m => [m.nome, m.lat, m.lng]), [['Um', 1, 1], ['Dois', 2, 2], ['Tres', 3, 3], ['Quatro', 4, 4]]);
  assert.deepEqual(rota.fontes, [{ ...FONTE_DE_FORA, conferir: false }]);
  assert.deepEqual(rota.fonteDosMarcadores, { texto: 'Curadoria do teste', url: null });
  // afirmações: a resposta sai dos dados
  assert.equal(p('af-pais').verdadeira, false);
  assert.equal(p('af-pais').certo, 'errado');
  assert.deepEqual(p('af-pais').decisao, ['Alfa: produz 100 Mtep de petróleo (2024)', 'Zeta: produz 210 Mtep de petróleo (2024)']);
  assert.deepEqual(p('af-pais').paises, ['AA', 'FF']);
  assert.equal(p('af-conta').verdadeira, true);
  assert.deepEqual(p('af-conta').decisao, [
    'Saldo comercial de combustíveis acima de zero: 3 países (2023 a 2025)',
    'Saldo comercial de combustíveis abaixo de zero: 2 países (2023 a 2025)',
  ]);
  assert.equal(p('af-posicao').verdadeira, true);
  assert.equal(p('af-posicao').decisao[1], 'Posição: Gama em 1º lugar entre 5 países com o dado, do menor para o maior valor');
  assert.equal(p('af-valor').verdadeira, true);
  assert.deepEqual(p('af-valor').decisao, ['Alfa: consome 40 Mtep de petróleo (2024)', 'Limite da afirmação: abaixo de 60 Mtep']);
  assert.equal(p('af-valor').enunciado, 'Alfa consome menos de sessenta Mtep de petróleo.');
  assert.deepEqual(p('af-valor').pintura.passam, ['BB']);
  // os números que decidiram vão para "de onde vem isso?", com fonte e ano
  for (const id of ['af-pais', 'af-conta', 'af-posicao', 'af-valor']) {
    const grupos = regras.agruparNumeros(p(id).numeros, ATLAS);
    assert.ok(grupos.length, `${id}: há números com fonte`);
    for (const g of grupos) { assert.ok(g.fonte && g.fonte.texto); for (const i of g.itens) assert.match(i.ano, /^\d{4}( a \d{4})?$/); }
  }

  // avaliarDesafio dos dois tipos
  assert.deepEqual(regras.avaliarDesafio(passo(BASE2, 'caminho'), ATLAS), { certas: ['Tres', 'Um'], erradas: ['Dois', 'Quatro'], semDado: [] });
  assert.deepEqual(regras.avaliarDesafio(passo(BASE2, 'af-pais'), ATLAS), { certas: ['errado'], erradas: ['certo'], semDado: [] });
  assert.deepEqual(regras.avaliarDesafio(passo(BASE2, 'af-conta'), ATLAS), { certas: ['certo'], erradas: ['errado'], semDado: [] });
  assert.equal(regras.avaliarDesafio({ tipo: 'afirmacao', regra: { pais: 'EE', campo: 'en.og', op: '>', valor: 1 } }, ATLAS), null);

  // acerto e erro da rota: só a sequência exata
  assert.equal(regras.acertouRota(rota, ['Tres', 'Um']), true);
  assert.equal(regras.acertouRota(rota, ['Um', 'Tres']), false, 'ordem trocada');
  assert.equal(regras.acertouRota(rota, ['Tres']), false, 'caminho pela metade');
  assert.equal(regras.acertouRota(rota, ['Tres', 'Um', 'Dois']), false, 'ponto a mais');
  assert.equal(regras.acertouRota(rota, ['Tres', 'Dois']), false, 'ponto fora do caminho');
  assert.equal(regras.acertouRota(rota, []), false);
  assert.equal(regras.acertouRota(rota, null), false);
  // acerto e erro da afirmação
  assert.equal(regras.acertouAfirmacao(p('af-pais'), 'errado'), true);
  assert.equal(regras.acertouAfirmacao(p('af-pais'), 'certo'), false);
  assert.equal(regras.acertouAfirmacao(p('af-conta'), 'certo'), true);
  assert.equal(regras.acertouAfirmacao(p('af-conta'), 'errado'), false);
  assert.equal(regras.acertouAfirmacao(p('af-conta'), 'talvez'), false);

  // cada forma da regra, certa e errada
  const af = regra => regras.avaliarAfirmacao(regra, ATLAS);
  assert.equal(af({ pais: 'FF', campo: 'en.oil.p', op: '>', outro: 'AA' }).verdadeira, true);
  assert.equal(af({ pais: 'AA', campo: 'en.oil.p', op: '>', outroCampo: 'en.oil.c' }).verdadeira, true);
  assert.equal(af({ pais: 'BB', campo: 'en.oil.p', op: '>', outroCampo: 'en.oil.c' }).verdadeira, false);
  assert.equal(af({ pais: 'BB', campo: 'en.oil.c', op: '>', outro: 'AA', outroCampo: 'en.oil.p' }).verdadeira, false);
  assert.equal(af({ pais: 'AA', campo: 'en.oil.p', op: '>=', valor: 50 }).verdadeira, true);
  assert.equal(af({ pais: 'BB', campo: 'en.oil.p', op: '>=', valor: 50 }).verdadeira, false);
  assert.equal(af({ pais: 'FF', campo: 'en.og', op: 'maior' }).verdadeira, true);
  assert.equal(af({ pais: 'AA', campo: 'en.og', op: 'maior' }).verdadeira, false);
  assert.match(af({ pais: 'AA', campo: 'en.og', op: 'maior' }).decisao.join(' | '), /O maior valor: Zeta: produz 3 vezes o que consome/);
  assert.equal(af({ pais: 'AA', campo: 'en.oil.p', op: 'maiores', n: 2 }).verdadeira, true);
  assert.equal(af({ pais: 'DD', campo: 'en.oil.p', op: 'maiores', n: 2 }).verdadeira, false);
  assert.equal(af({ conta: { campo: 'comb.saldo', op: '<', valor: 0 }, op: '<', valor: 4 }).verdadeira, true);
  assert.equal(af({ conta: { campo: 'comb.saldo', op: '<', valor: 0 }, op: '>', valor: 4 }).verdadeira, false);
  assert.equal(af({ conta: { campo: 'comb.saldo', op: '<', valor: 0 }, op: '>', outraConta: { campo: 'comb.saldo', op: '>', valor: 0 } }).verdadeira, false);
  // sem dado, forma desconhecida: não decide
  assert.equal(af({ pais: 'EE', campo: 'en.og', op: '>', valor: 1 }).verdadeira, null);
  assert.equal(af({ pais: 'AA', campo: 'en.og', op: 'perto' }).verdadeira, null);
  assert.equal(af(null).verdadeira, null);
}
{
  // rota quebrada
  quebrado2('rota: ponto inexistente', r => { passo(r, 'caminho').pontos = ['Um', 'Dois', 'Tres', 'Atlantida']; }, /passo 2 \(rota, "caminho"\): ponto inexistente em ATLAS\.gargalos: "Atlantida"/);
  quebrado2('rota: ponto repetido no caminho', r => { passo(r, 'caminho').caminho = ['Tres', 'Um', 'Tres']; }, /"caminho" tem ponto repetido: "Tres"/);
  quebrado2('rota: caminho fora da lista', r => { passo(r, 'caminho').pontos = ['Um', 'Dois', 'Quatro']; }, /o ponto "Tres" do caminho não está em "pontos"/);
  quebrado2('rota: caminho curto', r => { passo(r, 'caminho').caminho = ['Tres']; }, /"caminho" tem 1 ponto\(s\); são de 2 a 5/);
  quebrado2('rota: caminho longo', r => { passo(r, 'caminho').caminho = ['Um', 'Dois', 'Tres', 'Quatro', 'Um', 'Dois']; }, /"caminho" tem 6 ponto\(s\); são de 2 a 5/);
  quebrado2('rota: sem ponto fora do caminho', r => { passo(r, 'caminho').pontos = ['Um', 'Dois', 'Tres']; passo(r, 'caminho').caminho = ['Tres', 'Um', 'Dois']; }, /pelo menos um ponto fora do caminho/);
  quebrado2('rota: poucos pontos', r => { passo(r, 'caminho').pontos = ['Tres', 'Um']; }, /"pontos" precisa ser uma lista com pelo menos três nomes/);
  quebrado2('rota: ponto repetido na lista', r => { passo(r, 'caminho').pontos = ['Um', 'Dois', 'Tres', 'Um']; }, /"pontos" tem nome repetido: "Um"/);
  quebrado2('rota: sem caminho', r => { delete passo(r, 'caminho').caminho; }, /"caminho" precisa ser a lista, na ordem/);
  quebrado2('rota: sem fonte', r => { delete passo(r, 'caminho').fontes; }, /passo 2 \(rota, "caminho"\): falta "fontes"/);
  quebrado2('rota: fonte sem endereço', r => { passo(r, 'caminho').fontes[0].url = 'eia.gov'; }, /passo 2 .*fonte 1: falta o endereço/);
  quebrado2('rota: fonte sem data', r => { delete passo(r, 'caminho').fontes[0].lidoEm; }, /passo 2 .*fonte 1: falta a data de leitura/);
  quebrado2('rota: sem origem', r => { delete passo(r, 'caminho').origem; }, /passo 2 .*"origem" ausente ou vazio/);
  quebrado2('rota: sem destino', r => { passo(r, 'caminho').destino = ' '; }, /passo 2 .*"destino" ausente ou vazio/);
  quebrado2('rota: chave desconhecida', r => { passo(r, 'caminho').certo = 'Tres'; }, /passo 2 .*chave desconhecida: "certo"/);
  quebrado2('rota: fonte dos marcadores sumiu', (r, atlas) => { const novo = copia(atlas); novo.meta.fontes.pop(); return novo; }, /passo 2 .*a fonte dos marcadores não está em ATLAS\.meta\.fontes/);

  // afirmação quebrada
  quebrado2('afirmação: campo inexistente', r => { passo(r, 'af-pais').regra.campo = 'pib'; }, /passo 3 \(afirmacao, "af-pais"\): "regra": campo desconhecido: "pib"/);
  quebrado2('afirmação: país inexistente', r => { passo(r, 'af-pais').regra.outro = 'ZZ'; }, /passo 3 .*"regra": país inexistente nos dados: "ZZ"/);
  quebrado2('afirmação: país sem dado', r => { passo(r, 'af-pais').regra.outro = 'EE'; }, /passo 3 .*"regra": a afirmação não pode ser decidida: o Atlas não tem "Produção de petróleo" de Épsilon/);
  quebrado2('afirmação: dado antigo', r => { passo(r, 'af-pais').regra.outro = 'CC'; }, /passo 3 .*a afirmação não pode ser decidida: Gama só tem dado antigo/);
  quebrado2('afirmação: país da posição sem dado', r => { passo(r, 'af-posicao').regra.pais = 'EE'; }, /passo 6 .*a afirmação não pode ser decidida: o Atlas não tem "Saldo comercial de combustíveis" de Épsilon/);
  quebrado2('afirmação: campo da contagem', r => { passo(r, 'af-conta').regra.conta.campo = 'pib'; }, /passo 5 .*"conta": campo desconhecido: "pib"/);
  quebrado2('afirmação: forma desconhecida (operação)', r => { passo(r, 'af-pais').regra = { pais: 'AA', campo: 'en.oil.p', op: 'perto' }; }, /passo 3 .*forma de regra desconhecida/);
  quebrado2('afirmação: forma desconhecida (país e contagem)', r => { passo(r, 'af-conta').regra.pais = 'AA'; }, /passo 5 .*forma de regra desconhecida/);
  quebrado2('afirmação: forma desconhecida (valor e outro)', r => { passo(r, 'af-pais').regra.valor = 10; }, /passo 3 .*forma de regra desconhecida/);
  quebrado2('afirmação: sem regra', r => { delete passo(r, 'af-pais').regra; }, /passo 3 .*"regra": a regra da afirmação precisa ser um objeto/);
  quebrado2('afirmação: chave da regra', r => { passo(r, 'af-pais').regra.ano = 2024; }, /passo 3 .*"regra": chave desconhecida: "ano"/);
  quebrado2('afirmação: mesmo número dos dois lados', r => { passo(r, 'af-pais').regra = { pais: 'AA', campo: 'en.oil.p', op: '>', outro: 'AA' }; }, /os dois lados da comparação são o mesmo número/);
  quebrado2('afirmação: unidades diferentes', r => { passo(r, 'af-pais').regra = { pais: 'AA', campo: 'en.oil.p', op: '>', outroCampo: 'comb.saldo' }; }, /unidades diferentes/);
  quebrado2('afirmação: perto demais', r => { passo(r, 'af-pais').regra.outro = 'DD'; passo(r, 'af-pais').explicacao = 'Fim.'; }, /perto demais para a afirmação ser justa \(Alfa: 100 Mtep; Delta: 95 Mtep/);
  quebrado2('afirmação: contagem perto do limite', r => { passo(r, 'af-conta').regra = { conta: { campo: 'comb.saldo', op: '>', valor: 0 }, op: '>', valor: 3 }; }, /a contagem e o limite estão perto demais/);
  quebrado2('afirmação: contagem com limite quebrado', r => { passo(r, 'af-conta').regra = { conta: { campo: 'comb.saldo', op: '>', valor: 0 }, op: '>', valor: 1.5 }; }, /"valor" precisa ser um número inteiro de países/);
  quebrado2('afirmação: maiores com n demais', r => { passo(r, 'af-posicao').regra = { pais: 'CC', campo: 'comb.saldo', op: 'maiores', n: 9 }; }, /"maiores" precisa de "n" inteiro/);
  quebrado2('afirmação: sem a afirmação', r => { delete passo(r, 'af-pais').afirmacao; }, /passo 3 .*"afirmacao" ausente ou vazio/);
  quebrado2('afirmação: número no texto', r => { passo(r, 'af-pais').afirmacao = 'Alfa produz {valor:AA:en.oil.p}.'; }, /passo 3 .*"afirmacao" não pode ter os marcadores \{valor\}/);
  quebrado2('afirmação: nome do primeiro colocado no texto', r => { passo(r, 'af-pais').afirmacao = '{nome:maior(en.oil.p)} é quem mais produz.'; }, /passo 3 .*"afirmacao" não pode ter o marcador \{nome:maior/);
  quebrado2('afirmação: nome do último colocado na legenda', r => { passo(r, 'af-pais').pintar.legenda.passa = 'Como {nome:menor(en.oil.p)}'; }, /passo 3 .*"pintar\.legenda\.passa" não pode ter o marcador \{nome:maior/);
  quebrado2('afirmação: número na legenda', r => { passo(r, 'af-conta').pintar.legenda = { ...LEG, passa: 'São {conta:comb.saldo>0}' }; }, /passo 5 .*"pintar\.legenda\.passa" não pode ter os marcadores/);
  // a pista
  quebrado2('pista: ausente', r => { delete passo(r, 'af-pais').pintar; }, /passo 3 .*falta "pintar"/);
  quebrado2('pista: sem legenda', r => { delete passo(r, 'af-pais').pintar.legenda.semDado; }, /passo 3 .*"pintar\.legenda\.semDado" ausente/);
  quebrado2('pista: sem nenhuma legenda', r => { delete passo(r, 'af-pais').pintar.legenda; }, /passo 3 .*"pintar" precisa de "legenda"/);
  quebrado2('pista: outro campo', r => { passo(r, 'af-pais').pintar.campo = 'en.og'; passo(r, 'af-pais').pintar.valor = 1; }, /passo 3 .*a pista pinta en\.og, mas a afirmação fala de en\.oil\.p/);
  quebrado2('pista: um tom só', r => { passo(r, 'af-pais').pintar.valor = 10; }, /passo 3 .*a pista precisa mostrar os dois tons/);
  quebrado2('pista: países em tons diferentes', r => { passo(r, 'af-pais').pintar.valor = 150; }, /passo 3 .*a pista entrega a resposta: os dois países da afirmação ficam com tons diferentes/);
  quebrado2('pista: a própria condição', r => { passo(r, 'af-valor').pintar = { campo: 'en.oil.c', op: '<', valor: 60, legenda: LEG }; }, /passo 7 .*a pista entrega a resposta: o tom do país da afirmação, sozinho/);
  quebrado2('pista: posição entregue', r => { passo(r, 'af-posicao').pintar = { campo: 'comb.saldo', op: 'menor', legenda: LEG }; }, /passo 6 .*a pista entrega a resposta/);
  quebrado2('pista: regra quebrada', r => { passo(r, 'af-pais').pintar.op = 'quase'; }, /passo 3 .*"pintar": operação desconhecida/);

  // demonstração: só true; fora do index; no index, recusada
  quebrado2('demonstração com valor errado', r => { r.demonstracao = 'sim'; }, /"demonstracao" só aceita true/);
  const demo = { ...copia(BASE2), id: 'demo-1', demonstracao: true };
  assert.equal(regras.preparar(demo, ATLAS, HOJE).missao.demonstracao, true);
  const indice = { trilhas: [{ id: 'teste', titulo: 'Trilha de teste', missoes: [{ id: 'teste-1', titulo: 'Missão de teste', resumo: 'Um resumo.', pronta: true }] }] };
  assert.deepEqual(regras.validarIndice(indice, { 'teste-1': BASE, 'demo-1': demo }), [], 'a demonstração fica fora das trilhas sem erro');
  assert.match(regras.validarIndice(indice, { 'teste-1': BASE, 'teste-9': { ...demo, demonstracao: undefined } }).join(' | '), /teste-9\.json não está em nenhuma trilha/);
  const comDemo = copia(indice);
  comDemo.trilhas[0].missoes.push({ id: 'demo-1', titulo: demo.titulo, resumo: demo.resumo, pronta: true });
  assert.match(regras.validarIndice(comDemo, { 'teste-1': BASE, 'demo-1': demo }).join(' | '), /o roteiro demo-1\.json é de demonstração e não entra em trilha/);
}

/* ------------------------------------------------------------ 8. o verificador, numa pasta de roteiros */
const tmp = await mkdtemp(path.join(os.tmpdir(), 'atlas-missoes-'));
try {
  const escrever = (pasta, nome, conteudo) => writeFile(path.join(pasta, nome), typeof conteudo === 'string' ? conteudo : JSON.stringify(conteudo));
  const indice = { trilhas: [{ id: 'teste', titulo: 'Trilha de teste', missoes: [{ id: 'teste-1', titulo: 'Missão de teste', resumo: 'Um resumo.', pronta: true }] }] };

  // pasta sã
  const boa = path.join(tmp, 'boa');
  await mkdir(boa);
  await escrever(boa, 'index.json', indice);
  await escrever(boa, 'teste-1.json', BASE);
  let r = await conferirMissoes(ATLAS, boa);
  assert.deepEqual(r.erros, []);
  assert.equal(r.missoes, 1);
  assert.equal(r.desafios, 4);
  assert.ok(r.respostas.some(l => /Alfa: 100 Mtep \(2024\) · Beta: 30 Mtep \(2024\)\s+->\s+certa: Alfa/.test(l)), 'as respostas calculadas saem no relatório');

  // pasta com a demonstração (fora do index) dos dois tipos novos: passa; com a rota sem fonte, falha
  const comDemo = path.join(tmp, 'com-demo');
  await mkdir(comDemo);
  await escrever(comDemo, 'index.json', indice);
  await escrever(comDemo, 'teste-1.json', BASE);
  const demo = { ...copia(BASE2), id: 'demo-1', demonstracao: true };
  await escrever(comDemo, 'demo-1.json', demo);
  r = await conferirMissoes(ATLAS, comDemo);
  assert.deepEqual(r.erros, []);
  assert.equal(r.missoes, 2);
  assert.ok(r.respostas.some(l => /caminho: Tres > Um; fora: Dois, Quatro/.test(l)), 'a rota sai no relatório');
  assert.ok(r.respostas.some(l => /ERRADA: Alfa: produz 100 Mtep de petróleo \(2024\) · Zeta: produz 210 Mtep/.test(l)), 'a afirmação sai no relatório');
  delete demo.passos[1].fontes;
  demo.passos[2].regra.outro = 'EE';
  await escrever(comDemo, 'demo-1.json', demo);
  const tudoDemo = (await conferirMissoes(ATLAS, comDemo)).erros.join('\n');
  assert.match(tudoDemo, /missão demo-1: passo 2 \(rota, "caminho"\): falta "fontes"/);
  assert.match(tudoDemo, /missão demo-1: passo 3 \(afirmacao, "af-pais"\): "regra": a afirmação não pode ser decidida/);

  // pasta quebrada: um roteiro com defeito, um JSON que não abre, um arquivo fora do index
  const ruim = path.join(tmp, 'ruim');
  await mkdir(ruim);
  const semFim = copia(BASE);
  delete semFim.fim;
  passo(semFim, 'passagem').certo = 'Atlantida';
  await escrever(ruim, 'index.json', indice);
  await escrever(ruim, 'teste-1.json', semFim);
  await escrever(ruim, 'teste-2.json', '{ "id": "teste-2", ');
  await escrever(ruim, 'teste-3.json', { ...copia(BASE), id: 'outro-nome' });
  r = await conferirMissoes(ATLAS, ruim);
  const tudo = r.erros.join('\n');
  assert.match(tudo, /missão teste-1: a missão está sem "fim"/);
  assert.match(tudo, /missão teste-1: passo 6 \(ponto, "passagem"\): "certo" \("Atlantida"\) não está em "marcadores"/);
  assert.match(tudo, /missão teste-2\.json: JSON quebrado/);
  assert.match(tudo, /missão teste-3\.json: o "id" do roteiro \("outro-nome"\) é diferente do nome do arquivo/);
  assert.match(tudo, /o roteiro teste-3\.json não está em nenhuma trilha/);
  assert.equal(r.missoes, 1, 'só o roteiro são conta (teste-3 é válido, mas está fora do index: o erro é do index)');

  // pasta sem index e pasta que não existe
  const semIndice = path.join(tmp, 'sem-indice');
  await mkdir(semIndice);
  await escrever(semIndice, 'teste-1.json', BASE);
  assert.match((await conferirMissoes(ATLAS, semIndice)).erros.join('\n'), /falta o index\.json/);
  assert.match((await conferirMissoes(ATLAS, path.join(tmp, 'nao-existe'))).erros.join('\n'), /não consegui ler a pasta/);

  // pela linha de comando, com os dados de verdade: a pasta quebrada derruba o verificador com mensagem clara
  const rodar = args => new Promise(res => execFile(process.execPath, [path.join(AQUI, 'check-missoes.mjs'), ...args], (e, out, err) => res({ codigo: e?.code ?? 0, texto: out + err })));
  const saida = await rodar([ruim]);
  assert.equal(saida.codigo, 1, saida.texto);
  assert.match(saida.texto, /ERRO {2}missão teste-1: a missão está sem "fim"/);
  assert.match(saida.texto, /ERRO {2}missão teste-2\.json: JSON quebrado/);
  assert.match(saida.texto, /FALHOU: \d+ problema\(s\) nas missões\./);
  assert.doesNotMatch(saida.texto, /TypeError|ReferenceError|at file:/, 'falha com mensagem, não com exceção');

  // a missão 1 de verdade com um defeito plantado (cópia em pasta temporária; a pasta do jogo não muda)
  const plantada = path.join(tmp, 'plantada');
  await mkdir(plantada);
  await escrever(plantada, 'index.json', await readFile(path.join(PASTA_MISSOES, 'index.json'), 'utf8'));
  const m1 = JSON.parse(await readFile(path.join(PASTA_MISSOES, 'petroleo-1.json'), 'utf8'));
  m1.passos.find(p => p.tipo === 'ponto').marcadores.push('Atlantida');
  m1.passos.find(p => p.tipo === 'maior').paises[1] = 'ZZ';
  await escrever(plantada, 'petroleo-1.json', m1);
  const saida2 = await rodar([plantada]);
  assert.equal(saida2.codigo, 1, saida2.texto);
  assert.match(saida2.texto, /missão petroleo-1: passo \d+ \(ponto, "[^"]+"\): marcador inexistente em ATLAS\.gargalos: "Atlantida"/);
  assert.match(saida2.texto, /missão petroleo-1: passo \d+ \(maior, "[^"]+"\): país inexistente nos dados: "ZZ"/);
} finally {
  await rm(tmp, { recursive: true, force: true });
}

/* ------------------------------------------------------------ 9. script clássico no navegador */
{
  const contexto = {};
  runInNewContext(readFileSync(new URL('../jogo/regras.js', import.meta.url), 'utf8'), contexto);
  assert.equal(typeof contexto.AtlasJogoRegras.preparar, 'function');
  assert.deepEqual(Object.keys(contexto.AtlasJogoRegras.CAMPOS), ['en.og', 'en.oil.p', 'en.oil.c', 'en.gas.p', 'en.gas.c', 'comb.saldo']);
}

/* ------------------------------------------------------------ 10. a trilha 1 de verdade (formato, sem os dados do mês) */
// As respostas contra os dados do mês são do check-missoes.mjs; aqui, o que não depende deles.
{
  const ler = nome => JSON.parse(readFileSync(path.join(PASTA_MISSOES, nome), 'utf8'));
  const indice = ler('index.json');
  const trilha = indice.trilhas.find(t => t.id === 'petroleo');
  assert.deepEqual(trilha.missoes.map(m => m.id), ['petroleo-1', 'petroleo-2', 'petroleo-3', 'petroleo-4', 'petroleo-5'], 'as cinco missões, na ordem');
  assert.ok(trilha.missoes.every(m => m.pronta === true), 'as cinco estão prontas');
  assert.ok(!indice.trilhas.some(t => t.missoes.some(m => m.id === 'demo-tipos')), 'a demonstração continua fora do índice');
  const roteiros = Object.fromEntries(trilha.missoes.map(m => [m.id, ler(`${m.id}.json`)]));
  const tipos = new Set();
  for (const [id, r] of Object.entries(roteiros)) {
    const historias = r.passos.filter(p => p.tipo === 'historia').length, desafios = r.passos.length - historias;
    assert.ok(historias >= 2 && historias <= 3, `${id}: de 2 a 3 histórias`);
    assert.ok(desafios >= 4 && desafios <= 6, `${id}: de 4 a 6 desafios`);
    for (const p of r.passos) tipos.add(p.tipo);
    if (id === 'petroleo-1') continue;
    // a ressalva da trilha, no fim de cada missão nova
    // missão com rota desenhada fala da linha; as outras dizem só que o mapa não mostra o caminho de cada carga
    const temRota = r.passos.some(p => p.tipo === 'rota');
    assert.match(r.fim.ressalva, temRota
      ? /O mapa mostra quem produz e quem consome\. A linha desenhada é uma rota possível, não o caminho de cada carga\./
      : /O mapa mostra quem produz e quem consome, não o caminho de cada carga\./, `${id}: ressalva da trilha`);
    // toda fonte de fora dos dados com endereço e data de leitura
    for (const p of r.passos) for (const f of p.fontes || []) {
      assert.match(f.url, /^https:\/\//, `${id}/${p.id}: endereço da fonte`);
      assert.match(f.lidoEm, /^\d{4}-\d{2}-\d{2}$/, `${id}/${p.id}: data de leitura`);
    }
  }
  assert.deepEqual([...tipos].filter(t => t !== 'historia').sort(), ['afirmacao', 'maior', 'pais', 'ponto', 'rota'], 'a trilha usa os cinco tipos de desafio');
  assert.equal(roteiros['petroleo-3'].passos.filter(p => p.tipo === 'rota').length, 1, 'missão 3: uma rota só (as duas da proposta tinham a mesma resposta)');
  // fatos que ficam fora da tela (fonte que não abriu na conferência ou uso comercial não confirmado)
  const textos = Object.entries(roteiros).filter(([id]) => id !== 'petroleo-1').map(([, r]) => JSON.stringify([r.passos.map(p => [p.texto, p.explicacao, p.enunciado, p.afirmacao]), r.fim]));
  for (const t of textos) {
    assert.doesNotMatch(t, /Bahrein|quil[ôo]metros de largura.*Ormuz|milhas/i, 'largura de Ormuz, dependência do Bahrein e distâncias de Sunda e Lombok ficam fora');
    assert.doesNotMatch(t, /iea\.org|pemsea\.org/, 'fontes que não abriram ou sem uso comercial confirmado ficam fora');
  }
  // as fontes copiadas da ficha do Codex (C-34): mesmo endereço e mesma data de leitura
  const ficha = path.join(AQUI, '..', '..', 'codex', 'entregas', 'C-34-fatos.json');
  let fatos = null;
  try { fatos = JSON.parse(readFileSync(ficha, 'utf8')); } catch { /* ficha fora desta cópia: o resto do teste vale */ }
  if (fatos) {
    const daFicha = new Map([...fatos.fatos, ...fatos.rotas].map(f => [f.fonte.url, f.fonte.lido_em]));
    for (const m of [...fatos.fatos, ...fatos.rotas]) for (const u of (m.obs || '').match(/https:\/\/\S+?(?=[\s)]|$)/g) || []) if (!daFicha.has(u)) daFicha.set(u, '2026-12-15');
    for (const [id, r] of Object.entries(roteiros)) {
      if (id === 'petroleo-1') continue;
      for (const p of r.passos) for (const f of p.fontes || []) {
        assert.ok(daFicha.has(f.url), `${id}/${p.id}: fonte fora da ficha C-34: ${f.url}`);
        assert.equal(f.lidoEm, daFicha.get(f.url), `${id}/${p.id}: data de leitura diferente da ficha`);
      }
    }
  }
}

/* ------------------------------------------------------------ 11. missão modelo: lugares, linhas, mapinha e foto */
const LUGARES = {
  'Lugar A': { nome: 'Lugar de teste A', lat: 1.5, lng: 1.5, fonte: { texto: 'Fonte do lugar', url: 'https://exemplo.org/lugar', lidoEm: '2026-01-02', licenca: 'CC0' } },
};
const OPCOES = { ...HOJE, lugares: LUGARES, mapas: ['mapa-teste'], imagens: ['img/lugares/foto-teste.jpg'] };
const IMAGEM = { arquivo: 'img/lugares/foto-teste.jpg', alt: 'Uma foto.', legenda: 'A legenda.', credito: 'Quem fez', url: 'https://exemplo.org/foto' };
// BASE com os campos novos numa história e num desafio
function comCamposNovos() {
  const r = copia(BASE);
  Object.assign(passo(r, 'abre'), {
    lugares: ['Um', { nome: 'Lugar A', lado: 'cima' }],
    linhas: [{ pontos: ['Um', [1.2, 1.3], 'Lugar A'], estilo: 'cheia', legenda: 'rota de teste' }, { pontos: [[0, 0], 'Dois'], estilo: 'tracejada' }],
    mapinha: 'mapa-teste', imagem: { ...IMAGEM },
  });
  Object.assign(passo(r, 'passagem'), { lugares: ['Dois', { nome: 'Lugar A', so: 'mapa' }], linhas: [{ pontos: ['Um', 'Dois'], estilo: 'cheia' }], mapinhaExplicacao: 'mapa-teste' });
  return r;
}
function quebrado3(nome, mudar, esperado, opcoes = OPCOES) {
  const r = comCamposNovos();
  mudar(r);
  const problemas = regras.validarMissao(r, ATLAS, opcoes);
  assert.ok(problemas.some(p => esperado.test(p)), `${nome}: esperava ${esperado}, veio:\n  ${problemas.join('\n  ') || '(nenhum problema)'}`);
}
{
  // roteiro são com os campos novos
  const { problemas, missao } = regras.preparar(comCamposNovos(), ATLAS, OPCOES);
  assert.deepEqual(problemas, []);
  const h = missao.passos.find(p => p.id === 'abre'), d = missao.passos.find(p => p.id === 'passagem');
  assert.deepEqual(h.lugares.map(l => [l.chave, l.nome, l.lat, l.lng, l.lado, l.gargalo]), [['Um', 'Um', 1, 1, 'direita', true], ['Lugar A', 'Lugar de teste A', 1.5, 1.5, 'cima', false]]);
  assert.equal(h.lugares[1].fonte.url, 'https://exemplo.org/lugar', 'o lugar leva a fonte da posição');
  assert.deepEqual(h.linhas[0].pontos, [{ lat: 1, lng: 1 }, { lat: 1.2, lng: 1.3 }, { lat: 1.5, lng: 1.5 }], 'nome de lugar vira a posição dele');
  assert.equal(h.linhas[0].legenda, 'rota de teste');
  assert.equal(h.linhas[1].estilo, 'tracejada');
  assert.equal(h.mapinha, 'mapa-teste');
  assert.deepEqual(h.imagem, IMAGEM);
  assert.equal(d.mapinha, 'mapa-teste', 'o mapinha da explicação');
  assert.deepEqual(d.lugares.map(l => l.chave), ['Dois', 'Lugar A']);
  assert.deepEqual(d.lugares.map(l => l.so || null), [null, 'mapa'], '"so": "mapa" passa adiante; sem ele, o lugar vai também ao globo');
  // missões sem os campos novos continuam iguais (listas vazias, sem mapinha)
  const velho = regras.preparar(copia(BASE), ATLAS, HOJE).missao.passos[0];
  assert.deepEqual([velho.lugares, velho.linhas, velho.mapinha, velho.imagem], [[], [], null, null]);
  // sem lugares.json, só os gargalos valem; sem a lista de mapas e de imagens (na página), só o formato
  assert.match(regras.validarMissao(comCamposNovos(), ATLAS, HOJE).join(' | '), /lugar inexistente: "Lugar A"/);
  assert.deepEqual(regras.validarMissao(comCamposNovos(), ATLAS, { ...HOJE, lugares: LUGARES }), []);

  quebrado3('lugar que não existe', r => { passo(r, 'abre').lugares.push('Atlantida'); }, /passo 1 .*"lugares", item 3: lugar inexistente: "Atlantida"/);
  quebrado3('lugar repetido', r => { passo(r, 'abre').lugares.push('Um'); }, /lugar repetido: "Um"/);
  quebrado3('lado desconhecido', r => { passo(r, 'abre').lugares[1].lado = 'acima'; }, /"lado" desconhecido: "acima"/);
  quebrado3('"so" com outro valor', r => { passo(r, 'abre').lugares[1].so = 'globo'; }, /"so" só aceita "mapa"/);
  quebrado3('lugar só no mapa sem mapinha', r => { delete passo(r, 'passagem').mapinhaExplicacao; }, /passo 6 .*lugar só no mapa sem mapinha no passo: Lugar A/);
  quebrado3('lugar só no mapa numa história sem mapinha', r => { const h = passo(r, 'abre'); delete h.mapinha; h.lugares[1].so = 'mapa'; }, /passo 1 .*lugar só no mapa sem mapinha no passo: Lugar A/);
  quebrado3('lugares vazio', r => { passo(r, 'abre').lugares = []; }, /"lugares" precisa ser uma lista com pelo menos um lugar/);
  quebrado3('mapa que não existe', r => { passo(r, 'abre').mapinha = 'outro-mapa'; }, /"mapinha": mapa inexistente: "outro-mapa"/);
  quebrado3('mapa da explicação que não existe', r => { passo(r, 'passagem').mapinhaExplicacao = 'outro-mapa'; }, /passo 6 .*"mapinhaExplicacao": mapa inexistente/);
  quebrado3('mapa fora do formato', r => { passo(r, 'abre').mapinha = 'Mapa Grande'; }, /"mapinha" precisa ser o id de um mapa/);
  quebrado3('mapinha da história num desafio', r => { passo(r, 'passagem').mapinha = 'mapa-teste'; }, /passo 6 .*chave desconhecida: "mapinha"/);
  quebrado3('foto num desafio', r => { passo(r, 'passagem').imagem = { ...IMAGEM }; }, /passo 6 .*chave desconhecida: "imagem"/);
  quebrado3('imagem sem legenda', r => { delete passo(r, 'abre').imagem.legenda; }, /a imagem está sem "legenda"/);
  quebrado3('imagem sem crédito', r => { passo(r, 'abre').imagem.credito = ' '; }, /a imagem está sem o crédito/);
  quebrado3('imagem sem fonte', r => { delete passo(r, 'abre').imagem.url; }, /a imagem está sem a fonte/);
  quebrado3('imagem sem texto alternativo', r => { delete passo(r, 'abre').imagem.alt; }, /sem o texto alternativo/);
  quebrado3('imagem que não existe', r => { passo(r, 'abre').imagem.arquivo = 'img/lugares/outra.jpg'; }, /"imagem": arquivo inexistente: img\/lugares\/outra\.jpg/);
  quebrado3('imagem fora da pasta', r => { passo(r, 'abre').imagem.arquivo = '../segredo.jpg'; }, /"arquivo" precisa ficar em img\/lugares\//);
  quebrado3('linha com um ponto só', r => { passo(r, 'abre').linhas[0].pontos = ['Um']; }, /"linhas", linha 1: a linha precisa de pelo menos dois pontos/);
  quebrado3('linha com estilo desconhecido', r => { passo(r, 'abre').linhas[0].estilo = 'pontilhada'; }, /"linhas", linha 1: estilo desconhecido: "pontilhada"/);
  quebrado3('linha sem estilo', r => { delete passo(r, 'abre').linhas[1].estilo; }, /"linhas", linha 2: estilo desconhecido/);
  quebrado3('linha com lugar que não existe', r => { passo(r, 'abre').linhas[0].pontos.push('Atlantida'); }, /linha 1, ponto 4: lugar inexistente: "Atlantida"/);
  quebrado3('linha com coordenada quebrada', r => { passo(r, 'abre').linhas[0].pontos[1] = [95, 10]; }, /linha 1, ponto 2: precisa ser \[lat, lng\]/);
  quebrado3('legenda da linha com número', r => { passo(r, 'abre').linhas[0].legenda = 'rota 2'; }, /legenda" tem número escrito à mão/);

  // lugares.json
  assert.deepEqual(regras.validarLugares(LUGARES, ATLAS), []);
  const semFonte = copia(LUGARES); delete semFonte['Lugar A'].fonte.url;
  assert.match(regras.validarLugares(semFonte, ATLAS).join(' | '), /"Lugar A", fonte: falta o endereço em "url"/);
  assert.match(regras.validarLugares({ Um: LUGARES['Lugar A'] }, ATLAS).join(' | '), /já é de um ponto de ATLAS\.gargalos/);
  assert.match(regras.validarLugares({ X: { ...LUGARES['Lugar A'], lat: 'norte' } }, ATLAS).join(' | '), /"lat" e "lng" precisam ser números válidos/);
  // lugar com defeito no arquivo não vale nos roteiros
  assert.match(regras.validarMissao(comCamposNovos(), ATLAS, { ...OPCOES, lugares: semFonte }).join(' | '), /lugar inexistente: "Lugar A"/);
}
{
  // a missão modelo: fora da trilha e do progresso
  const modelo = { ...comCamposNovos(), id: 'modelo-1', modelo: true };
  const pm = regras.preparar(modelo, ATLAS, OPCOES);
  assert.deepEqual(pm.problemas, []);
  assert.equal(pm.missao.modelo, true);
  assert.equal(regras.contaParaProgresso(pm.missao), false, 'a missão modelo não conta para o progresso');
  assert.equal(regras.contaParaProgresso(regras.preparar({ ...copia(BASE2), id: 'demo-1', demonstracao: true }, ATLAS, HOJE).missao), false, 'a demonstração também não');
  assert.equal(regras.contaParaProgresso(regras.preparar(copia(BASE), ATLAS, HOJE).missao), true, 'missão de trilha conta');
  quebrado3('modelo com valor errado', r => { r.modelo = 'sim'; }, /"modelo" só aceita true/);
  quebrado3('modelo e demonstração juntos', r => { r.modelo = true; r.demonstracao = true; }, /não pode ser "demonstracao" e "modelo"/);

  const trilha = { id: 'teste', titulo: 'Trilha de teste', missoes: [{ id: 'teste-1', titulo: 'Missão de teste', resumo: 'Um resumo.', pronta: true }] };
  const indice = { trilhas: [trilha], modelos: [{ id: 'modelo-1', titulo: modelo.titulo, resumo: modelo.resumo }] };
  assert.deepEqual(regras.validarIndice(indice, { 'teste-1': BASE, 'modelo-1': modelo }), [], 'a missão modelo fica em "modelos" sem erro');
  assert.deepEqual(regras.validarIndice(indice), [], 'na página, só o formato');
  assert.equal(regras.modeloDoIndice(indice, 'modelo-1').id, 'modelo-1');
  assert.equal(regras.modeloDoIndice(indice, 'teste-1'), null);
  assert.equal(regras.vizinhas(indice, 'modelo-1'), null, 'a missão modelo não está em trilha nenhuma');
  const ruim = (mudar, roteiros, esperado) => { const i = copia(indice); mudar(i); assert.match(regras.validarIndice(i, roteiros).join(' | '), esperado); };
  ruim(i => { delete i.modelos; }, { 'teste-1': BASE, 'modelo-1': modelo }, /o roteiro modelo-1\.json é de missão modelo e não está em "modelos"/);
  ruim(i => { i.trilhas[0].missoes.push({ id: 'modelo-1', titulo: modelo.titulo, resumo: modelo.resumo, pronta: true }); i.modelos = []; }, { 'teste-1': BASE, 'modelo-1': modelo }, /é de missão modelo: fica em "modelos", não em trilha/);
  ruim(() => {}, { 'teste-1': BASE, 'modelo-1': { ...modelo, modelo: undefined } }, /não está marcado com "modelo": true/);
  ruim(i => { i.modelos[0].titulo = 'Outro'; }, { 'teste-1': BASE, 'modelo-1': modelo }, /modelo 1: o título do index é diferente/);
  ruim(i => { i.modelos.push({ id: 'teste-1', titulo: 'x', resumo: 'y' }); }, { 'teste-1': BASE, 'modelo-1': modelo }, /modelo 2: "id" repetido: teste-1/);
  ruim(() => {}, { 'teste-1': BASE }, /modelo 1: não há o roteiro modelo-1\.json/);
  ruim(i => { i.modelos = {}; }, null, /"modelos" precisa ser uma lista/);

  // o progresso só olha as trilhas: a próxima missão de Hoje e a trilha concluída ignoram a missão modelo
  const progresso = (await import('../jogo/progresso.js')).default;
  const px = progresso.proximaMissao(indice, new Set(['teste-1']));
  assert.equal(px.proxima, null, 'com a trilha feita, a missão modelo não vira "próxima"');
  assert.equal(px.primeira.missao.id, 'teste-1');
  assert.equal(progresso.trilhaConcluida(trilha, ['teste-1']), true, 'a trilha se conclui sem a missão modelo');
}
{
  // a missão modelo de verdade: mesmos textos, números, fontes, regras e premissas da missão 3, mais os campos novos
  const ler = nome => JSON.parse(readFileSync(path.join(PASTA_MISSOES, nome), 'utf8'));
  const indice = ler('index.json');
  assert.deepEqual(indice.modelos.map(m => m.id), ['modelo-malaca']);
  assert.ok(!indice.trilhas.some(t => t.missoes.some(m => m.id === 'modelo-malaca')), 'fora das trilhas');
  const m3 = ler('petroleo-3.json'), mm = ler('modelo-malaca.json');
  assert.equal(mm.modelo, true);
  assert.deepEqual(mm.fim, m3.fim, 'o fim é o da missão 3');
  const NOVOS = ['lugares', 'linhas', 'mapinha', 'mapinhaExplicacao', 'imagem', 'camera'];
  const semNovos = p => Object.fromEntries(Object.entries(p).filter(([k]) => !NOVOS.includes(k)));
  for (const p of m3.passos) {
    const q = mm.passos.find(x => x.id === p.id);
    assert.ok(q, `o passo ${p.id} da missão 3 está na missão modelo`);
    assert.deepEqual(semNovos(q), semNovos(p), `${p.id}: mesmos textos, números, fontes, regras e premissas`);
  }
  const novos = mm.passos.filter(p => !m3.passos.some(x => x.id === p.id));
  assert.deepEqual(novos.map(p => p.id), ['de-perto'], 'só uma história nova');
  assert.equal(mm.passos.indexOf(novos[0]), mm.passos.findIndex(p => p.tipo === 'ponto') + 1, 'logo depois do desafio do ponto');
  assert.equal(novos[0].imagem.arquivo, 'img/lugares/singapura-noite.jpg');
  assert.match(novos[0].fontes[0].url, /^https:\/\/science\.nasa\.gov\//);
  // Malaca, Singapura, Sunda e Lombok aparecem; as posições novas são as de lugares.json (Wikidata)
  const lugares = JSON.parse(readFileSync(path.join(PASTA_MISSOES, '..', 'lugares.json'), 'utf8'));
  for (const [k, l] of Object.entries(lugares)) assert.match(l.fonte.url, /^https:\/\/www\.wikidata\.org\/wiki\/Q\d+$/, `${k}: posição do Wikidata`);
  const marcados = new Set(mm.passos.flatMap(p => (p.lugares || []).map(l => typeof l === 'string' ? l : l.nome)));
  for (const k of ['Malaca', 'Singapura', 'Sunda', 'Lombok']) assert.ok(marcados.has(k), `${k} é marcado no globo`);
  const desvios = mm.passos.find(p => p.id === 'outros-caminhos');
  assert.deepEqual(desvios.linhas.map(l => l.estilo), ['cheia', 'tracejada', 'tracejada'], 'Malaca cheia, os dois desvios tracejados');
  assert.ok(desvios.linhas[1].pontos.includes('Sunda') && desvios.linhas[2].pontos.includes('Lombok'), 'os desvios passam por Sunda e por Lombok');
  assert.deepEqual(desvios.linhas.map(l => l.legenda), ['rota possível por Malaca', 'desvio possível por Sunda', 'desvio possível por Lombok']);
  const fim = desvios.linhas.map(l => JSON.stringify(l.pontos[l.pontos.length - 1]));
  assert.ok(fim.every(f => f === fim[0]), `as três linhas terminam no mesmo ponto: ${fim.join(' ')}`);
  const [latFim, lngFim] = JSON.parse(fim[0]);
  assert.ok(latFim > 4 && latFim < 15 && lngFim > 106 && lngFim < 116, 'o ponto de chegada fica no mar do Sul da China');
  const nomes = p => (p.lugares || []).map(l => typeof l === 'string' ? { nome: l } : l);
  const so = id => nomes(mm.passos.find(p => p.id === id));
  // a primeira história não entrega a resposta do desafio seguinte: só Ormuz, a linha para antes de Sumatra
  const abre = mm.passos.find(p => p.id === 'para-onde-vai');
  assert.deepEqual(so('para-onde-vai').map(l => l.nome), ['Ormuz'], 'a primeira história marca só Ormuz');
  assert.equal(abre.mapinha, undefined, 'a primeira história não tem mapinha');
  assert.equal(abre.linhas.length, 1);
  const pontosAbre = abre.linhas[0].pontos;
  assert.ok(!pontosAbre.includes('Malaca') && !pontosAbre.includes('Estreito de Singapura'), 'a linha não passa por Malaca');
  assert.ok(pontosAbre.slice(1).every(p => Array.isArray(p) && p[1] < 94), 'a linha termina em mar aberto, antes de Sumatra');
  // ao sul do Sri Lanka e da ponta da Índia: entre 78 e 83 graus leste, a linha fica a 5 graus de latitude ou menos
  const ptsAbre = pontosAbre.map(p => Array.isArray(p) ? p : [26.5, 56.4]);
  for (let k = 0; k < ptsAbre.length - 1; k++) {
    const [a, b] = [ptsAbre[k], ptsAbre[k + 1]];
    for (let t = 0; t <= 100; t++) {
      const lat = a[0] + (b[0] - a[0]) * t / 100, lng = a[1] + (b[1] - a[1]) * t / 100;
      if (lng >= 78 && lng <= 83) assert.ok(lat <= 5, `a linha passa ao sul do Sri Lanka (${lat.toFixed(2)}, ${lng.toFixed(2)})`);
    }
  }
  // explicação do ponto: Malaca e Singapura no globo e no mapa, o canal Phillips só no mapa
  assert.deepEqual(so('ao-lado-de-singapura').map(l => [l.nome, l.so || 'globo e mapa']), [['Malaca', 'globo e mapa'], ['Singapura', 'globo e mapa'], ['Canal Phillips', 'mapa']]);
  assert.deepEqual(so('de-perto').map(l => l.nome), ['Singapura'], '"De perto" marca só Singapura no globo');
  assert.match(mm.passos.find(p => p.id === 'de-perto').texto.join(' '), /portos iluminam a costa e barcos pontilham o estreito de Singapura/);
  // explicação da rota: a linha pelo mar no globo, sem mapinha
  const rota = mm.passos.find(p => p.id === 'golfo-china');
  assert.equal(rota.mapinhaExplicacao, undefined, 'a explicação da rota não tem mapinha');
  assert.ok(rota.linhas.length === 1 && rota.linhas[0].estilo === 'cheia' && rota.linhas[0].pontos.includes('Malaca'), 'a rota pelo mar passa por Malaca, em linha cheia');
  // "Quem consome mais" marca Malaca; a afirmação do Japão, nada
  assert.deepEqual(so('china-japao').map(l => l.nome), ['Malaca']);
  assert.equal(mm.passos.find(p => p.id === 'japao-vende').lugares, undefined);
  // os mapas usados são os dois que existem
  assert.deepEqual([...new Set(mm.passos.map(p => p.mapinha || p.mapinhaExplicacao).filter(Boolean))].sort(), ['malaca-desvios', 'malaca-singapura']);
}
{
  // o recorte dos mapas: os dois existem, cabem no limite, vêm da fonte registrada, e os estreitos ficam abertos
  const { MAPAS, LIMITE_BYTES, PASTA_MAPAS, ORIGEM, gerar } = await import('./recortar-mapa.mjs');
  const mapas = {};
  for (const { id, caixa } of MAPAS) {
    const arquivo = path.join(PASTA_MAPAS, `${id}.json`);
    const texto = readFileSync(arquivo, 'utf8');
    assert.ok(Buffer.byteLength(texto) <= LIMITE_BYTES, `${id}: até ${LIMITE_BYTES} bytes`);
    const m = JSON.parse(texto);
    assert.equal(m.id, id);
    assert.deepEqual(m.caixa, caixa);
    assert.equal(m.fonte.sha256, ORIGEM.sha256);
    assert.ok(m.terra.length > 0 && m.terra.every(a => a.length >= 3 && a.every(([x, y]) => x >= caixa[0] && x <= caixa[2] && y >= caixa[1] && y <= caixa[3])), `${id}: anéis dentro da caixa`);
    mapas[id] = m;
  }
  assert.deepEqual(MAPAS.map(m => m.id).sort(), ['malaca-desvios', 'malaca-singapura'], 'só os mapas que a missão usa');
  // proporção pensada para o palco do celular: largura sobre altura entre 1,1 e 1,2, já com o cosseno
  for (const { id, caixa } of MAPAS) {
    const razao = (caixa[2] - caixa[0]) * Math.cos((caixa[1] + caixa[3]) / 2 * Math.PI / 180) / (caixa[3] - caixa[1]);
    assert.ok(razao >= 1.1 && razao <= 1.2, `${id}: largura sobre altura ${razao.toFixed(3)}`);
  }
  const dentro = (x, y, a) => { let d = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) { const [xi, yi] = a[i], [xj, yj] = a[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d; } return d; };
  const naCaixa = (m, lat, lng) => lng >= m.caixa[0] && lng <= m.caixa[2] && lat >= m.caixa[1] && lat <= m.caixa[3];
  const terra = (m, lat, lng) => m.terra.reduce((d, a) => dentro(lng, lat, a) ? !d : d, false);
  // em água e entre dois pedaços de terra: numa mesma direção, há terra dos dois lados, a menos de um grau
  function entreTerras(m, lat, lng) {
    for (let g = 0; g < 180; g += 5) {
      const dx = Math.cos(g * Math.PI / 180), dy = Math.sin(g * Math.PI / 180);
      const acha = s => { for (let t = 0.01; t <= 1; t += 0.01) if (terra(m, lat + s * dy * t, lng + s * dx * t)) return true; return false; };
      if (acha(1) && acha(-1)) return true;
    }
    return false;
  }
  const lugares = JSON.parse(readFileSync(path.join(PASTA_MISSOES, '..', 'lugares.json'), 'utf8'));
  for (const k of ['Sunda', 'Lombok']) {
    const { lat, lng } = lugares[k];
    for (const id of ['malaca-desvios']) {
      assert.ok(naCaixa(mapas[id], lat, lng), `${k} cabe em ${id}`);
      assert.equal(terra(mapas[id], lat, lng), false, `${k} cai em água em ${id}`);
      assert.ok(entreTerras(mapas[id], lat, lng), `${k} fica entre dois pedaços de terra em ${id}`);
    }
  }
  // as linhas da missão modelo: nenhum ponto de passagem e nenhum trecho reto entre dois pontos cai em terra
  const mm = JSON.parse(readFileSync(path.join(PASTA_MISSOES, 'modelo-malaca.json'), 'utf8'));
  const D = { ...ATLAS, gargalos: [{ nome: 'Ormuz', lat: 26.5, lng: 56.4 }, { nome: 'Malaca', lat: 2.5, lng: 101.3 }] };
  const posicao = p => typeof p === 'string' ? (lugares[p] || D.gargalos.find(g => g.nome === p)) : { lat: p[0], lng: p[1] };
  const ordem = ['malaca-singapura', 'malaca-desvios'];   // o mais detalhado primeiro
  // fora das caixas dos mapas, a terra do Natural Earth 1:50m inteiro (só com o contorno no cache)
  let terraToda = null;
  try {
    const topo = JSON.parse(readFileSync(path.join(AQUI, '..', 'data', 'cache', 'natural-earth', 'land-50m.json'), 'utf8'));
    const topojson = createRequire(import.meta.url)(path.join(AQUI, '..', 'vendor', 'topojson-client.min.js'));
    const fc = topojson.feature(topo, topo.objects.land);
    const geos = (fc.features || [fc]).map(f => f.geometry);
    terraToda = geos.flatMap(g => g.type === 'Polygon' ? g.coordinates : g.type === 'MultiPolygon' ? g.coordinates.flat() : [])
      .map(a => ({ a, b: [Math.min(...a.map(p => p[0])), Math.min(...a.map(p => p[1])), Math.max(...a.map(p => p[0])), Math.max(...a.map(p => p[1]))] }));
  } catch { console.log('aviso: sem o contorno no cache, as linhas fora das caixas dos mapas não foram conferidas contra a terra'); }
  const emTerraToda = (lat, lng) => !!terraToda && terraToda.reduce((d, { a, b }) => lng >= b[0] && lng <= b[2] && lat >= b[1] && lat <= b[3] && dentro(lng, lat, a) ? !d : d, false);
  const emTerra = (lat, lng) => { const m = ordem.map(id => mapas[id]).find(x => naCaixa(x, lat, lng)); return m ? terra(m, lat, lng) : emTerraToda(lat, lng); };
  // o que cada mapinha mostra cabe na caixa dele: lugares (também os só do mapa) e linhas
  for (const p of mm.passos) {
    const id = p.mapinha || p.mapinhaExplicacao;
    if (!id) continue;
    for (const l of (p.lugares || [])) { const q = posicao(typeof l === 'string' ? l : l.nome); assert.ok(naCaixa(mapas[id], q.lat, q.lng), `${p.id}: o lugar ${typeof l === 'string' ? l : l.nome} cabe em ${id}`); }
    for (const l of (p.linhas || [])) for (const q of l.pontos.map(posicao)) assert.ok(naCaixa(mapas[id], q.lat, q.lng), `${p.id}: a linha cabe em ${id}`);
  }
  for (const p of mm.passos) for (const [i, l] of (p.linhas || []).entries()) {
    const pts = l.pontos.map(posicao);
    assert.ok(pts.every(Boolean), `${p.id}, linha ${i + 1}: todo ponto tem posição`);
    for (const [k, q] of pts.entries()) if (Array.isArray(l.pontos[k])) assert.equal(emTerra(q.lat, q.lng), false, `${p.id}, linha ${i + 1}: o ponto ${k + 1} cai em terra`);
    for (let k = 0; k < pts.length - 1; k++) {
      const [a, b] = [pts[k], pts[k + 1]], n = Math.ceil(Math.hypot(b.lat - a.lat, b.lng - a.lng) / 0.01);
      for (let t = 0; t <= n; t++) assert.equal(emTerra(a.lat + (b.lat - a.lat) * t / n, a.lng + (b.lng - a.lng) * t / n), false, `${p.id}, linha ${i + 1}: o trecho ${k + 1} cruza terra`);
    }
  }
  // as posições dos gargalos usadas acima são as dos dados (o teste não inventa posição)
  const dados = path.join(AQUI, '..', 'js', 'data.js');
  let ATLAS_REAL = null;
  try { const s = { window: {} }; runInNewContext(readFileSync(dados, 'utf8'), s); ATLAS_REAL = s.window.ATLAS; } catch { /* sem data.js: o resto vale */ }
  if (ATLAS_REAL) for (const g of D.gargalos) assert.deepEqual(ATLAS_REAL.gargalos.find(x => x.nome === g.nome) && [ATLAS_REAL.gargalos.find(x => x.nome === g.nome).lat, ATLAS_REAL.gargalos.find(x => x.nome === g.nome).lng], [g.lat, g.lng], `${g.nome}: posição dos dados`);
  // rodar de novo dá o mesmo arquivo, byte a byte (só com o contorno no cache: o teste não baixa nada)
  let cache = true;
  try { readFileSync(path.join(AQUI, '..', 'data', 'cache', 'natural-earth', 'land-50m.json')); } catch { cache = false; }
  // (o git deste computador pode trocar o fim de linha na cópia de trabalho: a comparação ignora \r)
  if (cache) for (const f of await gerar({ gravar: false })) assert.equal(f.texto, readFileSync(path.join(PASTA_MAPAS, `${f.id}.json`), 'utf8').replace(/\r\n/g, '\n'), `${f.id}: o recorte de novo dá o mesmo arquivo`);
  else console.log('aviso: sem o contorno no cache, o teste não refez o recorte (node atlas/tools/recortar-mapa.mjs baixa e confere)');
}
{
  // a escala do mapinha (mapinha.js, no navegador): projeção com o cosseno do centro e um número redondo de quilômetros
  const contexto = { window: {}, addEventListener() {}, Intl };
  runInNewContext(readFileSync(new URL('../jogo/mapinha.js', import.meta.url), 'utf8'), contexto);
  const M = contexto.window.AtlasJogoMapinha;
  const md = M.medidas([93, -10, 121, 7], 320);
  assert.equal(md.largura, 320);
  assert.ok(Math.abs(md.x(121) - 320) < 1e-9 && md.x(93) === 0 && md.y(7) === 0);
  assert.equal(md.altura, Math.round(17 * 320 / (28 * Math.cos(-1.5 * Math.PI / 180))));
  const { MAPAS } = await import('./recortar-mapa.mjs');
  for (const caixa of [...MAPAS.map(m => m.caixa), [93, -10, 121, 7]]) {
    const e = M.escala(M.medidas(caixa).kmPorPx);
    assert.match(String(e.km), /^[125]0*$/, `escala redonda: ${e.km} km`);
    assert.ok(e.px > 30 && e.px <= 80, `barra de escala de tamanho razoável: ${e.px} px`);
  }
}
{
  // o som: escolha guardada na seção "som", padrão ligado, valor inválido cai no padrão
  const { default: Estado } = await import('../jogo/estado.js');
  const guardado = new Map();
  const armazenamento = { getItem: k => guardado.has(k) ? guardado.get(k) : null, setItem: (k, v) => guardado.set(k, v), removeItem: k => guardado.delete(k) };
  const carregar = () => {
    const estado = Estado.criar({ armazenamento });
    const doc = { addEventListener() {}, getElementById: () => null };
    const contexto = { window: { AtlasJogo: { estado } }, document: doc, console };
    runInNewContext(readFileSync(new URL('../jogo/som.js', import.meta.url), 'utf8'), contexto);
    return { som: contexto.window.AtlasJogoSom, estado };
  };
  let { som } = carregar();
  assert.equal(som.ligado(), true, 'padrão: ligado');
  som.tocar('certo');   // sem Web Audio (no Node): calado, sem erro
  assert.equal(som.alternar(), false);
  assert.equal(JSON.parse(guardado.get('atlas.jogo')).som.ligado, false, 'a escolha fica no aparelho');
  ({ som } = carregar());
  assert.equal(som.ligado(), false, 'a escolha vale na próxima visita');
  guardado.set('atlas.jogo', JSON.stringify({ v: 1, som: { ligado: 'talvez' } }));
  const outra = carregar();
  assert.equal(outra.som.ligado(), true, 'valor inválido cai no padrão');
  assert.equal(outra.estado.aviso(), 'invalidos');
}

console.log('OK: missões do jogo (campos e dado antigo, regras, respostas dos cinco desafios, marcadores de texto, roteiro são, roteiros quebrados, rota e afirmação, demonstração, index, verificador pela pasta e pela linha de comando, formato da trilha 1, missão modelo com lugares (também só no mapa), linhas, mapinha e foto, recorte dos mapas e proporção do palco, escala do mapinha e som)');
