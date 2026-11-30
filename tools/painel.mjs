#!/usr/bin/env node
/* ============================================================================
   Central de Projetos — gera os dados do painel de acompanhamento
   ----------------------------------------------------------------------------
   Uso:   node tools/painel.mjs
   Lê o BACKLOG.md, o histórico do git e os pull requests abertos de cada projeto
   listado em PROJETOS e escreve em painel/:
     tarefas.json     uma linha por tarefa, com a situação atual
     entregas.json    uma linha por funcionalidade aprovada, com o que mudou
     pendencias.json  uma linha por coisa que espera o dono: PR para aprovar ou
                      pergunta para responder
   Os três arquivos são enviados para a Central de Projetos (página no claude.ai).
   Sem dependências: só Node 18+ e git. Com o GitHub CLI (gh) instalado, cada
   pendência ganha a situação da verificação automática do PR.
   ========================================================================== */
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SAIDA = path.join(RAIZ, 'painel');

// Para acompanhar outro projeto, acrescente uma linha com a pasta dele (precisa ter BACKLOG.md no mesmo formato).
const PROJETOS = [
  { nome: 'Atlas Geopolítico', pasta: RAIZ },
];

const SECOES = {
  'Aguardando validação': 'Aguardando validação',
  'Prontas': 'Na fila',
  'Bloqueadas': 'Bloqueada',
  'Feito': 'Entregue',
};
const SECAO_CODEX = 'Com o Codex';

const git = (pasta, ...args) => execFileSync('git', ['-C', pasta, ...args], { encoding: 'utf8' }).trim();

// GitHub CLI: no PATH ou no lugar padrão do Windows. Sem ele (ou sem login), devolve null e o painel sai sem os PRs.
function gh(pasta, ...args) {
  for (const exe of ['gh', 'C:\\Program Files\\GitHub CLI\\gh.exe']) {
    try { return execFileSync(exe, args, { cwd: pasta, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); }
    catch (e) { if (e.code !== 'ENOENT') return null; }
  }
  return null;
}

/* Lê os itens "### ID · Nome" de cada seção "## Seção" do backlog e as linhas da seção do Codex. */
function lerBacklog(texto) {
  const itens = [], codex = [];
  let secao = null, item = null, ordem = 0;
  for (const linha of texto.replace(/\r\n/g, '\n').split('\n')) {
    const s = linha.match(/^## (.+)$/);
    if (s) { secao = s[1].trim(); item = null; ordem = 0; continue; }
    if (secao === SECAO_CODEX) {
      // "- C-01 · Título — `codex/arquivo.md` — situação"
      const c = linha.match(/^- ([A-Z]+-\d+) · (.+?) — `([^`]+)` — (.+)$/);
      if (c) codex.push({ id: c[1], titulo: c[2].trim(), arquivo: c[3].trim(), situacao: c[4].trim(), ordem: ++ordem });
      continue;
    }
    const h = linha.match(/^### (\S+) · (.+)$/);
    if (h) {
      item = SECOES[secao] ? { id: h[1], titulo: h[2].trim(), situacao: SECOES[secao], ordem: ++ordem, campos: {}, texto: [], criterios: 0 } : null;
      if (item) itens.push(item);
      continue;
    }
    if (!item) continue;
    if (/^- \[[ x]\]/.test(linha)) {
      const d = linha.match(/Depende de ([A-Z]+-\d+)/);
      if (d) item.campos['Depende de'] = d[1]; else item.criterios++;   // a dependência não é critério de aceite
      continue;
    }
    // "- **Rótulo:** valor", com um ou mais pares na mesma linha separados por " · "
    const pares = [...linha.matchAll(/\*\*([^*:]+):\*\*\s*([^·]*?)(?=\s*·\s*\*\*|$)/g)];
    if (linha.startsWith('- **') && pares.length) { for (const [, k, v] of pares) item.campos[k.trim()] = v.trim(); continue; }
    if (linha.trim() && !linha.startsWith('- ') && !linha.startsWith('  ')) item.texto.push(linha.trim());
  }
  return { itens, codex };
}

/* Merges de tarefas aprovadas na main: "Merge A-03: ...". Devolve id -> {commit, data, arquivos, mais, menos}. */
function lerMerges(pasta) {
  const merges = new Map();
  let saida = '';
  try { saida = git(pasta, 'log', '--merges', '--first-parent', '--format=%h|%cI|%s'); } catch { return merges; }
  for (const linha of saida.split('\n').filter(Boolean)) {
    const [commit, data, ...resto] = linha.split('|');
    // "Merge A-03: ..." (pelo chat) ou "Merge pull request #7 from dono/loop/a-03-slug" (pelo app do GitHub)
    const assunto = resto.join('|');
    const m = assunto.match(/^Merge ([A-Z]+-\d+):/) || assunto.match(/^Merge pull request #\d+ from \S*loop\/([a-z]+-\d+)/);
    if (m) m[1] = m[1].toUpperCase();
    if (!m || merges.has(m[1])) continue;
    const stat = git(pasta, 'diff', '--shortstat', `${commit}^1`, commit);
    const n = re => Number((stat.match(re) || [0, 0])[1]);
    merges.set(m[1], { commit, data: data.slice(0, 10), arquivos: n(/(\d+) files? changed/), mais: n(/(\d+) insertions?/), menos: n(/(\d+) deletions?/) });
  }
  return merges;
}

/* Endereço do repositório no GitHub (https://github.com/dono/repo), ou null. */
function repoUrl(pasta) {
  try {
    const u = git(pasta, 'remote', 'get-url', 'origin').replace(/\.git$/, '');
    return /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/.test(u) ? u : null;
  } catch { return null; }
}

/* Pull requests abertos, com o resumo da verificação automática: "verde", "vermelha", "rodando" ou null (sem verificação). */
function lerPRs(pasta) {
  const saida = gh(pasta, 'pr', 'list', '--state', 'open', '--limit', '50', '--json', 'number,title,url,headRefName,statusCheckRollup');
  if (!saida) return null;
  let lista; try { lista = JSON.parse(saida); } catch { return null; }
  return lista.map(pr => {
    const checks = pr.statusCheckRollup || [];
    const ruim = c => ['FAILURE', 'TIMED_OUT', 'CANCELLED', 'ACTION_REQUIRED', 'ERROR'].includes(c.conclusion || c.state);
    const feito = c => c.status === 'COMPLETED' || ['SUCCESS', 'FAILURE', 'ERROR'].includes(c.state);
    const verificacao = !checks.length ? null : checks.some(ruim) ? 'vermelha' : checks.every(feito) ? 'verde' : 'rodando';
    return { numero: pr.number, titulo: pr.title, url: pr.url, branch: pr.headRefName, verificacao };
  }).sort((a, b) => a.numero - b.numero);
}

const limpa = s => (s || '').replace(/`/g, '').replace(/\s+/g, ' ').trim();
const https = u => /^https:\/\/\S+$/.test(u || '') ? u : null;
// "Opus 5.5 (implementação), Fable 5.2 (revisão)" -> "Opus 5.5": quem implementou é o primeiro nome
const implementador = s => (s || '').split(',')[0].replace(/\s*\(.*$/, '').trim() || null;

const tarefas = [], entregas = [], pendencias = [];
let semPRs = false;
for (const proj of PROJETOS) {
  const { itens, codex } = lerBacklog(await fs.readFile(path.join(proj.pasta, 'BACKLOG.md'), 'utf8'));
  const merges = lerMerges(proj.pasta);
  const repo = repoUrl(proj.pasta);
  const prs = lerPRs(proj.pasta);
  if (!prs) semPRs = true;
  const prPorUrl = new Map((prs || []).map(p => [p.url, p]));
  const usados = new Set();
  const pend = [];   // [prioridade, linha]: primeiro o que dá para aprovar, depois as perguntas

  for (const it of itens) {
    const c = it.campos, chave = `${proj.nome} · ${it.id}`;
    const resumo = limpa(c['O que faz'] || it.texto[0]);
    const pr = https(c['PR']);
    tarefas.push({
      chave, projeto: proj.nome, id: it.id, titulo: it.titulo, situacao: it.situacao,
      ordem: it.situacao === 'Na fila' ? it.ordem : null,
      porte: c['Porte'] || null, modelo: c['Modelo'] || implementador(c['Feito por']),
      depende: c['Depende de'] || null, criterios: it.criterios || null, resumo, link: pr,
    });
    if (it.situacao === 'Entregue') {
      const m = merges.get(it.id) || {};
      entregas.push({
        chave, projeto: proj.nome, id: it.id, titulo: it.titulo, resumo,
        aprovada_em: c['Aprovada em'] || m.data || null, feito_por: c['Feito por'] || null,
        commit: m.commit || null, arquivos: m.arquivos ?? null, linhas_mais: m.mais ?? null, linhas_menos: m.menos ?? null,
      });
    }
    if (it.situacao === 'Aguardando validação') {
      const aberto = pr && prPorUrl.get(pr);
      if (aberto) usados.add(aberto.url);
      pend.push([1, {
        chave, projeto: proj.nome, tipo: 'Aprovar tarefa', id: it.id, titulo: it.titulo, detalhe: resumo,
        como_testar: limpa(c['Como testar']) || null, acao: `Responda "aprova ${it.id}" na sessão do Claude.`,
        link: pr, verificacao: aberto ? aberto.verificacao : null,
      }]);
    }
    if (it.situacao === 'Bloqueada') {
      pend.push([3, {
        chave, projeto: proj.nome, tipo: 'Responder pergunta', id: it.id, titulo: it.titulo, detalhe: limpa(c['Bloqueada']) || resumo,
        como_testar: null, acao: 'Responda na sessão do Claude.', link: null, verificacao: null,
      }]);
    }
  }
  // PRs abertos que não são de uma tarefa em validação: mudanças de fluxo e entregas do Codex
  for (const pr of prs || []) {
    if (usados.has(pr.url)) continue;
    pend.push([2, {
      chave: `${proj.nome} · PR ${pr.numero}`, projeto: proj.nome, tipo: 'Aprovar mudança', id: `PR ${pr.numero}`, titulo: pr.titulo, detalhe: null,
      como_testar: null, acao: `Responda "aprova o PR ${pr.numero}" na sessão do Claude.`, link: https(pr.url), verificacao: pr.verificacao,
    }]);
  }
  pend.sort((a, b) => a[0] - b[0]).forEach(([, linha]) => pendencias.push({ ...linha, ordem: pendencias.length + 1 }));

  // tarefas do outro agente (Codex): entram na contagem do projeto, fora da fila do loop
  for (const x of codex) {
    tarefas.push({
      chave: `${proj.nome} · ${x.id}`, projeto: proj.nome, id: x.id, titulo: x.titulo, situacao: SECAO_CODEX, ordem: x.ordem,
      porte: null, modelo: 'Codex', depende: null, criterios: null, resumo: x.situacao,
      link: repo ? `${repo}/blob/main/${x.arquivo}` : null,
    });
  }
}
entregas.sort((a, b) => (b.aprovada_em || '').localeCompare(a.aprovada_em || '') || b.id.localeCompare(a.id));

await fs.mkdir(SAIDA, { recursive: true });
const grava = (nome, linhas) => fs.writeFile(path.join(SAIDA, nome), JSON.stringify(linhas, null, 1) + '\n');
await grava('tarefas.json', tarefas);
await grava('entregas.json', entregas);
await grava('pendencias.json', pendencias);

const conta = s => tarefas.filter(t => t.situacao === s).length;
console.log(`painel/tarefas.json     ${tarefas.length} tarefas (${conta('Entregue')} entregues, ${conta('Aguardando validação')} aguardando, ${conta('Na fila')} na fila, ${conta('Bloqueada')} bloqueadas, ${conta(SECAO_CODEX)} com o Codex)`);
console.log(`painel/entregas.json    ${entregas.length} entregas`);
console.log(`painel/pendencias.json  ${pendencias.length} pendências${semPRs ? ' (sem os PRs: o GitHub CLI não respondeu)' : ''}`);
