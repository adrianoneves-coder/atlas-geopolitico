#!/usr/bin/env node
/* ============================================================================
   Atlas · Jogo — verificador das missões
   ----------------------------------------------------------------------------
   Uso:   node atlas/tools/check-missoes.mjs                (confere atlas/jogo/missoes/)
          node atlas/tools/check-missoes.mjs <pasta>        (confere outra pasta de roteiros)
          node atlas/tools/check-missoes.mjs --respostas    (mostra também a resposta calculada de cada desafio)
   Confere todos os roteiros contra os dados atuais (atlas/js/data.js), com as mesmas
   regras que a página usa (atlas/jogo/regras.js): formato, países e marcadores citados,
   pelo menos uma resposta certa e uma errada por desafio, fonte e ano em todo dado,
   marcadores de texto que resolvem e premissas do texto que continuam valendo.
   Vale também para as missões modelo (lista "modelos" do index.json) e confere os lugares
   (atlas/jogo/lugares.json), os mapinhas (atlas/jogo/mapas/) e as fotos (atlas/jogo/img/lugares/) citados.
   Termina com código 1 se houver algum problema. check-data.mjs chama conferirMissoes().
   Sem dependências: só Node 18+.
   ========================================================================== */
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';
import regras from '../jogo/regras.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
export const PASTA_MISSOES = path.join(AQUI, '..', 'jogo', 'missoes');
const NOME_ROTEIRO = /^[a-z0-9]+(?:-[a-z0-9]+)*\.json$/;

/* Confere a pasta de roteiros contra ATLAS.
   Devolve { erros, avisos, missoes (quantas passaram), desafios, respostas (linhas de texto, para conferência) }. */
export async function conferirMissoes(ATLAS, pasta = PASTA_MISSOES) {
  const erros = [], avisos = [], respostas = [];
  const amanha = new Date(Date.now() + 864e5).toISOString().slice(0, 10);   // data de leitura no futuro é erro (folga de um dia, pelo fuso)
  let missoes = 0, desafios = 0;
  let nomes;
  try { nomes = (await fs.readdir(pasta)).filter(n => n.endsWith('.json')).sort(); }
  catch (e) { return { erros: [`missões: não consegui ler a pasta ${pasta} (${e.code || e.message})`], avisos, missoes, desafios, respostas }; }

  const ler = async nome => {
    try { return { json: JSON.parse(await fs.readFile(path.join(pasta, nome), 'utf8')) }; }
    catch (e) { return { erro: e instanceof SyntaxError ? `JSON quebrado (${e.message})` : `não consegui ler (${e.code || e.message})` }; }
  };

  // Ao lado da pasta de roteiros: lugares.json (posições com fonte), mapas/ (mapinhas) e img/lugares/ (fotos).
  // Faltar um deles não é erro aqui: o roteiro que citar o que falta é que falha.
  const jogo = path.dirname(pasta);
  let lugares = null;
  try { lugares = JSON.parse(await fs.readFile(path.join(jogo, 'lugares.json'), 'utf8')); }
  catch (e) { if (e.code !== 'ENOENT') erros.push(`lugares.json: ${e instanceof SyntaxError ? `JSON quebrado (${e.message})` : `não consegui ler (${e.code || e.message})`}`); }
  if (lugares != null) for (const p of regras.validarLugares(lugares, ATLAS)) erros.push(p);
  const mapas = [];
  try {
    for (const n of (await fs.readdir(path.join(jogo, 'mapas'))).filter(n => NOME_ROTEIRO.test(n)).sort()) {
      try {
        const m = JSON.parse(await fs.readFile(path.join(jogo, 'mapas', n), 'utf8'));
        if (m && m.id === n.slice(0, -5) && Array.isArray(m.caixa) && Array.isArray(m.terra)) mapas.push(m.id);
        else erros.push(`mapa ${n}: fora do formato (id igual ao nome do arquivo, "caixa" e "terra")`);
      } catch (e) { erros.push(`mapa ${n}: JSON quebrado (${e.message})`); }
    }
  } catch (e) { if (e.code !== 'ENOENT') erros.push(`mapas: não consegui ler a pasta (${e.code || e.message})`); }
  let imagens = [];
  try { imagens = (await fs.readdir(path.join(jogo, 'img', 'lugares'))).map(n => `img/lugares/${n}`); }
  catch (e) { if (e.code !== 'ENOENT') erros.push(`img/lugares: não consegui ler a pasta (${e.code || e.message})`); }
  const opcoes = { hoje: amanha, lugares, mapas, imagens };

  const roteiros = {};
  for (const nome of nomes.filter(n => n !== 'index.json')) {
    const id = nome.slice(0, -5);
    if (!NOME_ROTEIRO.test(nome)) { erros.push(`missão ${nome}: nome de arquivo fora do formato (letras minúsculas, números e hífen)`); continue; }
    const r = await ler(nome);
    if (r.erro) { erros.push(`missão ${nome}: ${r.erro}`); roteiros[id] = null; continue; }
    roteiros[id] = r.json;
    const { problemas, avisos: notas, missao } = regras.preparar(r.json, ATLAS, opcoes);
    for (const p of problemas) erros.push(`missão ${id}: ${p}`);
    for (const a of notas) avisos.push(`missão ${id}: ${a}`);
    if (r.json && r.json.id !== undefined && r.json.id !== id) erros.push(`missão ${nome}: o "id" do roteiro (${JSON.stringify(r.json.id)}) é diferente do nome do arquivo`);
    if (!missao) continue;
    missoes++;
    desafios += missao.desafios;
    respostas.push(...linhasDeResposta(missao, ATLAS));
  }

  if (!nomes.includes('index.json')) erros.push('missões: falta o index.json (as trilhas e a ordem das missões)');
  else {
    const r = await ler('index.json');
    if (r.erro) erros.push(`missões, index.json: ${r.erro}`);
    else for (const p of regras.validarIndice(r.json, roteiros)) erros.push(`missões, ${p}`);
  }
  return { erros, avisos, missoes, desafios, respostas };
}

// A resposta calculada de cada desafio, em texto, para conferir contra o Atlas.
function linhasDeResposta(missao, ATLAS) {
  const nome = a2 => (ATLAS.paises.find(p => p.a2 === a2) || {}).nome || a2;
  const n = (a2, campo) => { const x = regras.numeroDe(ATLAS, a2, campo); return x.erro ? x.erro : `${x.rotulo}: ${x.texto} (${x.obs || x.ano})`; };
  const l = [`${missao.id} · ${missao.titulo} (${missao.historias} histórias, ${missao.desafios} desafios${missao.demonstracao ? ', demonstração fora das trilhas' : ''}${missao.modelo ? ', missão modelo fora das trilhas' : ''})`];
  missao.passos.forEach((p, i) => {
    const cab = `  ${i + 1}. ${p.tipo} "${p.id}"`;
    if (p.tipo === 'historia') {
      l.push(`${cab}: ${p.paragrafos.join(' ')}`);
      if (p.pintura) l.push(`     pintura (${p.pintura.campo}): ${p.pintura.passam.length} passam, ${p.pintura.naoPassam.length} não passam`);
    } else if (p.tipo === 'pais') {
      l.push(`${cab}: ${p.enunciado}`);
      l.push(`     ${p.certas.length} certa(s), ${p.erradas.length} errada(s), ${p.semDado.length} sem dado`);
      const mostra = [...p.certas].sort((a, b) => regras.numeroDe(ATLAS, b, p.campo).valor - regras.numeroDe(ATLAS, a, p.campo).valor);
      l.push(`     certas: ${mostra.map(a2 => n(a2, p.campo)).join(' · ')}`);
      if (p.pista) l.push(`     pista: ${p.pista.passam.length} países em destaque`);
    } else if (p.tipo === 'maior') {
      l.push(`${cab}: ${p.enunciado}`);
      l.push(`     ${p.lados.map(x => `${x.rotulo}: ${x.texto} (${x.ano})`).join(' · ')}  ->  certa: ${nome(p.certo)}`);
    } else if (p.tipo === 'rota') {
      l.push(`${cab}: ${p.enunciado} (de ${p.origem} para ${p.destino})`);
      l.push(`     pontos: ${p.pontos.map(m => m.nome).join(', ')}  ->  caminho: ${p.caminho.join(' > ')}; fora: ${p.fora.join(', ')}`);
    } else if (p.tipo === 'afirmacao') {
      l.push(`${cab}: ${p.enunciado}`);
      l.push(`     ${p.verdadeira ? 'CERTA' : 'ERRADA'}: ${p.decisao.join(' · ')}`);
      l.push(`     pista (${p.pintura.campo}): ${p.pintura.passam.length} passam, ${p.pintura.naoPassam.length} não passam`);
    } else {
      l.push(`${cab}: ${p.enunciado}`);
      l.push(`     pontos: ${p.marcadores.map(m => m.nome).join(', ')}  ->  certo: ${p.certo}`);
    }
    if (p.explicacao) l.push(`     explicação: ${p.explicacao}`);
    if (p.lugares && p.lugares.length) l.push(`     lugares: ${p.lugares.map(x => `${x.nome} (${x.lat}, ${x.lng})${x.so === 'mapa' ? ', só no mapa' : ''}`).join(' · ')}`);
    if (p.linhas && p.linhas.length) l.push(`     linhas: ${p.linhas.map(x => `${x.estilo}${x.legenda ? ` "${x.legenda}"` : ''}, ${x.pontos.length} pontos`).join(' · ')}`);
    if (p.mapinha) l.push(`     mapinha: ${p.mapinha}`);
    if (p.imagem) l.push(`     imagem: ${p.imagem.arquivo} · ${p.imagem.credito} · ${p.imagem.url}`);
    for (const f of p.fontes || []) l.push(`     fonte de fora dos dados: ${f.texto} · ${f.url} · lido em ${f.lidoEm}${f.conferir ? ' · A CONFERIR' : ''}`);
  });
  l.push(`  fim: ${missao.fim.aprendeu} | ${missao.fim.ressalva} | ${missao.fim.convite}`);
  return l;
}

/* ------------------------------------------------------------ linha de comando */
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const comRespostas = args.includes('--respostas');
  const pasta = args.find(a => !a.startsWith('--'));
  const DATA = path.join(AQUI, '..', 'js', 'data.js');
  let ATLAS;
  try {
    const sandbox = { window: {} };
    vm.runInNewContext(await fs.readFile(DATA, 'utf8'), sandbox, { filename: DATA });
    ATLAS = sandbox.window.ATLAS;
    if (!ATLAS || typeof ATLAS !== 'object') throw new Error('data.js não define window.ATLAS');
  } catch (e) {
    console.error(`ERRO  não consegui ler os dados do Atlas: ${e.message}`);
    process.exit(1);
  }
  const r = await conferirMissoes(ATLAS, pasta ? path.resolve(pasta) : PASTA_MISSOES);
  if (comRespostas && r.respostas.length) console.log(`${r.respostas.join('\n')}\n`);
  if (r.avisos.length) console.log(`${r.avisos.map(a => `AVISO ${a}`).join('\n')}\n`);
  if (r.erros.length) {
    console.error(r.erros.map(e => `ERRO  ${e}`).join('\n'));
    console.error(`\nFALHOU: ${r.erros.length} problema(s) nas missões.`);
    process.exit(1);
  }
  console.log(`OK: ${r.missoes} ${r.missoes === 1 ? 'missão' : 'missões'} (${r.desafios} desafios), respostas calculadas nos dados de ${ATLAS.meta && ATLAS.meta.geradoEm || '?'}.`);
}
