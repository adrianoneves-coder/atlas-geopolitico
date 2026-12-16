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
  gargalos: [{ nome: 'Um', lat: 1, lng: 1 }, { nome: 'Dois', lat: 2, lng: 2 }, { nome: 'Tres', lat: 3, lng: 3 }],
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
  quebrado('tipo de passo', r => { r.passos[1].tipo = 'ordenar'; }, /passo 2: tipo de passo desconhecido: "ordenar" \(valem historia, pais, ponto, maior\)/);
  quebrado('sem fim', r => { delete r.fim; }, /a missão está sem "fim"/);
  quebrado('fim pela metade', r => { delete r.fim.ressalva; }, /fim: "ressalva" ausente ou vazio/);
  // número escrito à mão no texto
  quebrado('número à mão', r => { passo(r, 'meio').texto = 'Gama consome 60 Mtep.'; }, /passo 4 .*número escrito à mão/);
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

console.log('OK: missões do jogo (campos e dado antigo, regras, respostas dos três desafios, marcadores de texto, roteiro são, roteiros quebrados, index, verificador pela pasta e pela linha de comando)');
