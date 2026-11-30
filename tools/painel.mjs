#!/usr/bin/env node
/* ============================================================================
   Central de Projetos — gera os dados do painel de acompanhamento
   ----------------------------------------------------------------------------
   Uso:   node tools/painel.mjs
   Lê o BACKLOG.md e o histórico do git de cada projeto listado em PROJETOS e
   escreve em painel/:
     tarefas.json   uma linha por tarefa, com a situação atual
     entregas.json  uma linha por funcionalidade aprovada, com o que mudou
   Os dois arquivos são enviados para a Central de Projetos (página no claude.ai).
   Sem dependências: só Node 18+ e git.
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

const git = (pasta, ...args) => execFileSync('git', ['-C', pasta, ...args], { encoding: 'utf8' }).trim();

/* Lê os itens "### ID · Nome" de cada seção "## Seção" do backlog. */
function lerBacklog(texto) {
  const itens = [];
  let secao = null, item = null, ordem = 0;
  for (const linha of texto.replace(/\r\n/g, '\n').split('\n')) {
    const s = linha.match(/^## (.+)$/);
    if (s) { secao = s[1].trim(); item = null; ordem = 0; continue; }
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
    if (linha.trim() && !linha.startsWith('- ')) item.texto.push(linha.trim());
  }
  return itens;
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

const limpa = s => (s || '').replace(/`/g, '').replace(/\s+/g, ' ').trim();

const tarefas = [], entregas = [];
for (const proj of PROJETOS) {
  const itens = lerBacklog(await fs.readFile(path.join(proj.pasta, 'BACKLOG.md'), 'utf8'));
  const merges = lerMerges(proj.pasta);
  for (const it of itens) {
    const c = it.campos, chave = `${proj.nome} · ${it.id}`;
    const resumo = limpa(c['O que faz'] || it.texto[0]);
    tarefas.push({
      chave, projeto: proj.nome, id: it.id, titulo: it.titulo, situacao: it.situacao,
      ordem: it.situacao === 'Na fila' ? it.ordem : null,
      porte: c['Porte'] || null, modelo: c['Modelo'] || c['Feito por'] || null,
      depende: c['Depende de'] || null, criterios: it.criterios || null, resumo,
    });
    if (it.situacao === 'Entregue') {
      const m = merges.get(it.id) || {};
      entregas.push({
        chave, projeto: proj.nome, id: it.id, titulo: it.titulo, resumo,
        aprovada_em: c['Aprovada em'] || m.data || null, feito_por: c['Feito por'] || null,
        commit: m.commit || null, arquivos: m.arquivos ?? null, linhas_mais: m.mais ?? null, linhas_menos: m.menos ?? null,
      });
    }
  }
}
entregas.sort((a, b) => (b.aprovada_em || '').localeCompare(a.aprovada_em || '') || b.id.localeCompare(a.id));

await fs.mkdir(SAIDA, { recursive: true });
await fs.writeFile(path.join(SAIDA, 'tarefas.json'), JSON.stringify(tarefas, null, 1) + '\n');
await fs.writeFile(path.join(SAIDA, 'entregas.json'), JSON.stringify(entregas, null, 1) + '\n');

const conta = s => tarefas.filter(t => t.situacao === s).length;
console.log(`painel/tarefas.json   ${tarefas.length} tarefas (${conta('Entregue')} entregues, ${conta('Aguardando validação')} aguardando, ${conta('Na fila')} na fila, ${conta('Bloqueada')} bloqueadas)`);
console.log(`painel/entregas.json  ${entregas.length} entregas`);
