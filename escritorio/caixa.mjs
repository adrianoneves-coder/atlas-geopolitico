#!/usr/bin/env node
/* ============================================================================
   Caixa de pedidos do escritório de agentes
   ----------------------------------------------------------------------------
   Um agente pede algo a outro (uma revisão, uma pesquisa, uma resposta) por um
   arquivo de pedido. Os pedidos ficam no git deste computador, numa referência
   que não é branch (refs/escritorio/caixa): toda cópia de trabalho do projeto
   enxerga a mesma caixa, e ela nunca vai para o GitHub num `git push` comum.

   Uso (de qualquer pasta do projeto):
     node escritorio/caixa.mjs listar [--vez claude|codex|dono] [--todos]
     node escritorio/caixa.mjs ler P-0001
     node escritorio/caixa.mjs novo --de claude --para codex --tipo revisão \
          --titulo "Revisar o PR 30" [--sobre "PR 30 (A-15)"] --texto "..."
     node escritorio/caixa.mjs responder P-0001 --de codex --texto "..." \
          [--fechar] [--para-dono] [--vez claude|codex]   (--vez: só o dono)
     node escritorio/caixa.mjs json            (todos os pedidos, para o painel)
   Em --texto, "-" lê o texto da entrada padrão.

   As regras (quem pode responder, os dois freios, o que um pedido não pode
   pedir) estão em escritorio/README.md. Sem dependências: Node 18+ e git.
   ========================================================================== */
import { execFileSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const REF = 'refs/escritorio/caixa';
export const AGENTES = ['claude', 'codex', 'dono'];
export const TIPOS = ['revisão', 'pergunta', 'pesquisa', 'imagem', 'entrega', 'teste'];
// Segundo freio: depois de tantas respostas sem fechar, a vez passa para o dono (duas idas e voltas).
export const MAX_RESPOSTAS = 4;
const CAMPOS = ['id', 'titulo', 'de', 'para', 'tipo', 'sobre', 'vez', 'situacao', 'respostas', 'criado', 'atualizado'];

class Recusa extends Error {}
const recusa = (msg) => { throw new Recusa(msg); };

const git = (pasta, args, entrada) =>
  execFileSync('git', ['-C', pasta, ...args], { encoding: 'utf8', input: entrada ?? '', stdio: ['pipe', 'pipe', 'pipe'] }).replace(/\n$/, '');
const topo = (pasta) => { try { return git(pasta, ['rev-parse', '-q', '--verify', `${REF}^{commit}`]); } catch { return null; } };
const arquivos = (pasta, commit) => (commit ? git(pasta, ['ls-tree', '--name-only', commit]).split('\n').filter((n) => /^P-\d{4,}\.md$/.test(n)).sort() : []);

/* Texto do arquivo -> pedido. O cabeçalho é "chave: valor", uma por linha, entre duas linhas "---". */
export function lerPedido(texto) {
  const linhas = String(texto).replace(/\r\n/g, '\n').split('\n');
  if (linhas[0] !== '---') return null;
  const fim = linhas.indexOf('---', 1);
  if (fim < 0) return null;
  const p = {};
  for (const l of linhas.slice(1, fim)) { const m = l.match(/^([a-z_]+):\s*(.*)$/); if (m) p[m[1]] = m[2]; }
  p.respostas = Number(p.respostas) || 0;
  p.corpo = linhas.slice(fim + 1).join('\n').replace(/^\n+/, '');
  // cada mensagem começa em "## Pedido (quem, quando)" ou "## Resposta (quem, quando)"
  p.mensagens = [];
  for (const parte of p.corpo.split(/^(?=## (?:Pedido|Resposta) \()/m)) {
    const m = parte.match(/^## (Pedido|Resposta) \(([a-z]+), ([^)]+)\)\n([\s\S]*)$/);
    // o texto de cada mensagem está gravado como citação ("> " em toda linha); aqui a marca sai
    if (m) p.mensagens.push({ tipo: m[1], de: m[2], quando: m[3], texto: m[4].split('\n').map((l) => l.replace(/^> ?/, '')).join('\n').trim() });
  }
  return p.id ? p : null;
}
const escreverPedido = (p) => `---\n${CAMPOS.map((c) => `${c}: ${p[c] ?? ''}`).join('\n')}\n---\n${p.corpo.replace(/\n*$/, '\n')}`;

/* Todos os pedidos da caixa, do mais antigo para o mais novo. Sem caixa (ou fora de um repositório git), lista vazia. */
export function lerCaixa(pasta = process.cwd()) {
  let commit; try { commit = topo(pasta); } catch { return []; }
  return arquivos(pasta, commit).map((n) => lerPedido(git(pasta, ['show', `${commit}:${n}`]))).filter(Boolean);
}

/* Grava um arquivo na caixa sem mexer na pasta de trabalho nem no índice de ninguém: cria o blob, a árvore e o commit
   e só então move a referência, exigindo que ela ainda esteja onde foi lida. Se outro agente gravou no meio, refaz.
   `monta(nomes, ler)` recebe os arquivos que existem e devolve { nome, conteudo, mensagem }. */
function gravar(pasta, monta) {
  let ultimo = '';
  for (let tentativa = 0; tentativa < 5; tentativa++) {
    const pai = topo(pasta);
    const nomes = arquivos(pasta, pai);
    const { nome, conteudo, mensagem } = monta(nomes, (n) => git(pasta, ['show', `${pai}:${n}`]));
    const blob = git(pasta, ['hash-object', '-w', '--stdin'], conteudo);
    const entradas = pai ? git(pasta, ['ls-tree', pai]).split('\n').filter((l) => l && !l.endsWith(`\t${nome}`)) : [];
    entradas.push(`100644 blob ${blob}\t${nome}`);
    const arvore = git(pasta, ['mktree'], entradas.join('\n') + '\n');
    const commit = git(pasta, ['commit-tree', arvore, ...(pai ? ['-p', pai] : []), '-m', mensagem]);
    try { git(pasta, ['update-ref', REF, commit, pai ?? '']); return nome; }
    catch (e) { ultimo = String(e.stderr || e.message).trim(); /* a caixa mudou enquanto isso: tenta de novo */ }
  }
  throw new Error(`Não consegui gravar na caixa depois de cinco tentativas. O git disse: ${ultimo}`);
}

const agora = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z');
const umaLinha = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
// O texto de uma mensagem é gravado como citação: toda linha começa com "> ". Assim nenhuma linha do texto começa na
// coluna zero, e só este script escreve os títulos "## Pedido (...)" e "## Resposta (...)", que dizem quem falou.
// Todo caractere que o JavaScript trata como fim de linha vira quebra de linha antes, para também ganhar a marca.
const corpoSeguro = (s) => String(s ?? '').replace(/\r\n?|[\u2028\u2029\u0085]/g, '\n').trim().split('\n').map((l) => (l ? `> ${l}` : '>')).join('\n');
const exige = (valor, lista, nome) => (lista.includes(valor) ? valor : recusa(`${nome} tem de ser um destes: ${lista.join(', ')}. Veio: ${valor ?? '(nada)'}.`));

export function novoPedido(pasta, { de, para, tipo, titulo, sobre, texto }) {
  exige(de, AGENTES, '--de'); exige(para, AGENTES, '--para'); exige(tipo, TIPOS, '--tipo');
  if (de === para) recusa('Um pedido vai de um agente para outro: --de e --para são iguais.');
  if (!umaLinha(titulo)) recusa('Falta --titulo.');
  if (!String(texto ?? '').trim()) recusa('Falta --texto: o pedido precisa dizer o que é para fazer e quando está pronto.');
  let id;
  gravar(pasta, (nomes) => {
    id = 'P-' + String(nomes.reduce((n, a) => Math.max(n, Number(a.slice(2, -3))), 0) + 1).padStart(4, '0');
    const quando = agora();
    const p = { id, titulo: umaLinha(titulo), de, para, tipo, sobre: umaLinha(sobre), vez: para, situacao: 'aberto', respostas: 0, criado: quando, atualizado: quando,
      corpo: `## Pedido (${de}, ${quando})\n${corpoSeguro(texto)}\n` };
    return { nome: `${id}.md`, conteudo: escreverPedido(p), mensagem: `${id}: pedido de ${de} para ${para}` };
  });
  return id;
}

export function responder(pasta, id, { de, texto, fechar = false, paraDono = false, vez }) {
  exige(de, AGENTES, '--de');
  if (!/^P-\d{4,}$/.test(String(id))) recusa(`O pedido se chama P- e quatro dígitos, como P-0001. Veio: ${id}.`);
  if (vez != null && de !== 'dono') recusa('Só o dono escolhe de quem é a vez (--vez). Os agentes passam a vez respondendo.');
  if (vez != null) exige(vez, AGENTES.filter((a) => a !== 'dono'), '--vez');
  if (!String(texto ?? '').trim()) recusa('Falta --texto.');
  let p;
  gravar(pasta, (nomes, ler) => {
    if (!nomes.includes(`${id}.md`)) recusa(`Não existe o pedido ${id}.`);
    p = lerPedido(ler(`${id}.md`));
    if (!p) recusa(`O arquivo do pedido ${id} está ilegível.`);
    if (p.situacao === 'fechado') recusa(`O pedido ${id} já está fechado. Se o assunto continua, abra um pedido novo e cite este.`);
    if (p.vez !== de) recusa(`Não é a vez de ${de} no pedido ${id}: a vez é de ${p.vez}.`);
    const quando = agora();
    p.respostas += 1;
    p.atualizado = quando;
    p.corpo = `${p.corpo.replace(/\n*$/, '\n')}\n## Resposta (${de}, ${quando})\n${corpoSeguro(texto)}\n`;
    // a vez volta para o outro lado da conversa; quem é de fora dela (o dono, chamado pelo freio) devolve para quem pediu
    const outro = de === p.para ? p.de : de === p.de ? p.para : p.de;
    if (fechar) { p.situacao = 'fechado'; p.vez = '-'; }
    // o dono decidiu: a contagem do freio recomeça, e ele pode dizer com --vez quem age agora
    else if (de === 'dono') { p.respostas = 0; p.vez = vez ?? outro; }
    else if (paraDono || p.respostas >= MAX_RESPOSTAS) p.vez = 'dono';
    else p.vez = outro;
    return { nome: `${id}.md`, conteudo: escreverPedido(p), mensagem: `${id}: resposta de ${de}${fechar ? ' (fechado)' : `, vez de ${p.vez}`}` };
  });
  return p;
}

/* ---- linha de comando ---- */
function opcoes(args) {
  const o = { _: [] };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (!a.startsWith('--')) { o._.push(a); continue; }
    const chave = a.slice(2).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    if (['fechar', 'paraDono', 'todos'].includes(chave)) o[chave] = true; else o[chave] = args[++i];
  }
  if (o.texto === '-') o.texto = readFileSync(0, 'utf8');
  return o;
}
const resumo = (p) => `${p.id}  ${p.situacao === 'fechado' ? 'fechado     ' : `vez: ${p.vez}`.padEnd(12)}  ${p.de} → ${p.para}  ${p.tipo}  ${p.titulo}`;

function principal([comando, ...resto]) {
  const o = opcoes(resto), pasta = process.cwd();
  if (comando === 'listar') {
    if (o.vez) exige(o.vez, AGENTES, '--vez');
    const lista = lerCaixa(pasta).filter((p) => (o.todos || p.situacao !== 'fechado') && (!o.vez || p.vez === o.vez));
    console.log(lista.length ? lista.map(resumo).join('\n') : 'Nenhum pedido.');
  } else if (comando === 'ler') {
    const p = lerCaixa(pasta).find((x) => x.id === o._[0]);
    if (!p) recusa(`Não existe o pedido ${o._[0] ?? '(sem número)'}.`);
    console.log(`${resumo(p)}\n${p.sobre ? `sobre: ${p.sobre}\n` : ''}\n${p.corpo}`);
  } else if (comando === 'novo') {
    console.log(`Criado: ${novoPedido(pasta, o)}`);
  } else if (comando === 'responder') {
    const p = responder(pasta, o._[0], o);
    console.log(p.situacao === 'fechado' ? `${p.id} fechado.` : `${p.id}: resposta gravada. Agora a vez é de ${p.vez}.`);
  } else if (comando === 'json') {
    console.log(JSON.stringify(lerCaixa(pasta), null, 1));
  } else {
    recusa('Comandos: listar, ler, novo, responder, json. Veja o começo de escritorio/caixa.mjs.');
  }
}

// Só roda como comando quando chamado direto; importado (pelo painel), só oferece as funções.
// A comparação é pelo caminho real, para valer também quando o script é chamado por um link ou junção.
const real = (c) => { try { return realpathSync(c).toLowerCase(); } catch { return String(c).toLowerCase(); } };
if (process.argv[1] && real(process.argv[1]) === real(fileURLToPath(import.meta.url))) {
  try { principal(process.argv.slice(2)); }
  catch (e) { console.error(e instanceof Recusa ? e.message : `Erro na caixa: ${e.message}`); process.exit(e instanceof Recusa ? 2 : 1); }
}
