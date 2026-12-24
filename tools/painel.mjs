#!/usr/bin/env node
/* ============================================================================
   Central de Projetos — gera os dados do painel de acompanhamento
   ----------------------------------------------------------------------------
   Uso:   node tools/painel.mjs
   Lê o BACKLOG.md, o HISTORICO.md, o histórico do git e os pull requests abertos de cada projeto
   listado em PROJETOS e escreve em painel/:
     tarefas.json     uma linha por tarefa, com a situação atual (também em palavras
                      simples), o que ela espera para começar e, se estiver
                      travada, o motivo
     etapas.json      uma linha por etapa do produto (tools/painel-etapas.json),
                      com a situação (feita, atual, depois) e, quando a etapa tem
                      meta no backlog, quantas tarefas dela já foram entregues
     testar.json      uma linha por endereço onde o dono testa o que já aprovou;
                      o que depende de um arquivo só entra quando ele está na main
     entregas.json    uma linha por entrega aprovada, com o que mudou
     pendencias.json  uma linha por coisa que espera o dono: PR para aprovar (com o
                      que muda, como conferir, quem fez e o que não foi testado,
                      tirados do corpo do PR), pergunta para responder ou pedido
                      da caixa do escritório em que a vez é do dono
     conversa.json    uma linha por mensagem trocada na caixa de pedidos
     agora-codex.json o que o Codex está fazendo, pelos sinais que ele deixa
                      (pull request em rascunho, branch enviada, pedidos na vez
                      dele); o Claude grava isso na faixa "Agora" da Central
   Os arquivos são enviados para a Central de Projetos (página no claude.ai).
   Sem dependências: só Node 18+ e git. Com o GitHub CLI (gh) instalado, cada
   pendência ganha a situação da verificação automática do PR.
   ========================================================================== */
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { lerCaixa } from '../escritorio/caixa.mjs';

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
// A situação de cada tarefa em palavras de quem usa o produto (a página não escreve palavra que não venha do dado).
const ESTADO_SIMPLES = {
  'Aguardando validação': 'pronta, esperando você aprovar',
  'Na fila': 'na fila',
  'Bloqueada': 'travada',
  'Com o Codex': 'com o Codex',
  'Entregue': 'feita',
};
// As etapas do produto e os endereços de teste: curadoria à mão, combinada com o dono.
const ETAPAS = path.join(RAIZ, 'tools', 'painel-etapas.json');
const ROTULO_ETAPA = { feita: 'feita', atual: 'agora', depois: 'depois' };

/* Lê e confere tools/painel-etapas.json. Qualquer erro encerra o script com a mensagem do que está errado. */
async function lerEtapas() {
  const falha = msg => { console.error(`tools/painel-etapas.json: ${msg}`); process.exit(1); };
  let cur;
  try { cur = JSON.parse(await fs.readFile(ETAPAS, 'utf8')); } catch (e) { falha(`não consegui ler o arquivo (${e.message}).`); }
  const texto = v => typeof v === 'string' && v.trim() !== '';
  if (!cur || typeof cur !== 'object') falha('o arquivo tem de ser um objeto.');
  // data de verdade, não só no formato: 2026-13-45 não passa
  const dataValida = s => { if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return false; const d = new Date(s + 'T00:00:00Z'); return !isNaN(d) && d.toISOString().slice(0, 10) === s; };
  if (!dataValida(cur.decidido_em)) falha('"decidido_em" tem de ser uma data AAAA-MM-DD.');
  if (!Array.isArray(cur.etapas) || !cur.etapas.length) falha('"etapas" tem de ser uma lista com pelo menos uma etapa.');
  let aberta = null;
  cur.etapas.forEach((e, i) => {
    const onde = `etapa ${i + 1}`;
    if (!e || typeof e !== 'object') falha(`${onde}: tem de ser um objeto.`);
    if (e.n !== i + 1) falha(`${onde}: "n" tem de ser ${i + 1} (as etapas vão de 1 a ${cur.etapas.length}, em ordem).`);
    for (const c of ['nome', 'para_que', 'termina_quando']) if (!texto(e[c])) falha(`${onde}: falta "${c}".`);
    if (e.meta !== null && !texto(e.meta)) falha(`${onde}: "meta" tem de ser um texto ou null.`);
    if (e.concluida_em !== null && !dataValida(e.concluida_em)) falha(`${onde}: "concluida_em" tem de ser uma data AAAA-MM-DD ou null.`);
    // só pode haver uma etapa atual: depois da primeira etapa aberta, nenhuma pode estar concluída
    if (e.concluida_em === null && aberta === null) aberta = e.n;
    else if (e.concluida_em !== null && aberta !== null) falha(`${onde}: está concluída, mas a etapa ${aberta} não está. As etapas terminam em ordem.`);
  });
  if (!Array.isArray(cur.testar)) falha('"testar" tem de ser uma lista.');
  cur.testar.forEach((t, i) => {
    const onde = `testar ${i + 1}`;
    if (!t || typeof t !== 'object') falha(`${onde}: tem de ser um objeto.`);
    for (const c of ['nome', 'link', 'nota']) if (!texto(t[c])) falha(`${onde}: falta "${c}".`);
    if (!/^https:\/\/\S+$/.test(t.link)) falha(`${onde}: o link "${t.link}" não começa com https://.`);
    if (t.existe_se !== undefined && !texto(t.existe_se)) falha(`${onde}: "existe_se" tem de ser o caminho de um arquivo.`);
    // a página acha cada endereço pelo nome: dois iguais confundem as marcas
    if (cur.testar.findIndex(x => x && x.nome === t.nome) !== i) falha(`${onde}: o nome "${t.nome}" está repetido.`);
  });
  return cur;
}
const curadoria = await lerEtapas();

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
      item = SECOES[secao] ? { id: h[1], titulo: h[2].trim(), situacao: SECOES[secao], ordem: ++ordem, campos: {}, deps: [], texto: [], criterios: 0 } : null;
      if (item) itens.push(item);
      continue;
    }
    if (!item) continue;
    if (/^- \[[ x]\]/.test(linha)) {
      const d = linha.match(/Depende de ([A-Z]+-\d+)/);
      if (d) item.deps.push(d[1]); else item.criterios++;   // a dependência não é critério de aceite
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
  const saida = gh(pasta, 'pr', 'list', '--state', 'open', '--limit', '50', '--json', 'number,title,url,headRefName,headRefOid,isCrossRepository,statusCheckRollup,body,isDraft');
  if (!saida) return null;
  let lista; try { lista = JSON.parse(saida); } catch { return null; }
  return lista.map(pr => {
    const checks = pr.statusCheckRollup || [];
    const ruim = c => ['FAILURE', 'TIMED_OUT', 'CANCELLED', 'ACTION_REQUIRED', 'ERROR'].includes(c.conclusion || c.state);
    const feito = c => c.status === 'COMPLETED' || ['SUCCESS', 'FAILURE', 'ERROR'].includes(c.state);
    const verificacao = !checks.length ? null : checks.some(ruim) ? 'vermelha' : checks.every(feito) ? 'verde' : 'rodando';
    return { numero: pr.number, titulo: pr.title, url: pr.url, branch: pr.headRefName, rascunho: !!pr.isDraft, fork: !!pr.isCrossRepository, commit: pr.headRefOid || null, verificacao, ...lerCorpo(pr.body) };
  }).sort((a, b) => a.numero - b.numero);
}

const limpa = s => (s || '').replace(/`/g, '').replace(/\s+/g, ' ').trim();
// Texto de PR para o cartão: sem marcação de Markdown, numa linha só e com tamanho limitado.
const semMarca = s => limpa((s || '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*\*/g, ''));
const corta = (s, n) => s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '') + '…';

/* Corpo de um pull request -> o que o cartão de aprovação mostra. As seções são as que docs/regras/loop.md e o AGENTS.md
   pedem ("## O que faz", "## Como testar", "## Não testado", "## Quem fez"); a linha "**O que muda:**" abre o corpo.
   O que não existir no corpo volta como null. */
function lerCorpo(corpo) {
  const secoes = new Map();
  let atual = '', bloco = false;
  for (const linha of String(corpo || '').replace(/\r\n/g, '\n').split('\n')) {
    if (/^\s*```/.test(linha)) { bloco = !bloco; continue; }   // bloco de código não entra no cartão
    if (bloco || /Generated with \[Claude Code\]/.test(linha)) continue;
    if (/^#{3,}\s/.test(linha)) continue;   // subtítulo dentro de uma seção: os itens continuam sendo dela
    const h = linha.match(/^##\s+(.+?):?\s*$/);
    if (h) { atual = h[1].toLowerCase(); continue; }
    if (!secoes.has(atual)) secoes.set(atual, []);
    secoes.get(atual).push(linha);
  }
  const secao = (...nomes) => { for (const n of nomes) if (secoes.has(n)) return secoes.get(n); return []; };
  // só os itens do primeiro nível: subitem recuado não vira passo próprio
  const itens = linhas => linhas.map(l => l.match(/^ ?(?:[-*]|\d+\.)\s+(?:\[[ x]\]\s*)?(.+)$/)).filter(Boolean).map(m => semMarca(m[1]));
  const paragrafo = linhas => { const i = linhas.findIndex(l => l.trim()); if (i < 0) return ''; const f = linhas.slice(i).findIndex(l => !l.trim()); return semMarca(linhas.slice(i, f < 0 ? undefined : i + f).join(' ')); };

  const todas = [...secoes.values()].flat();
  const muda = todas.map(l => l.match(/^\*\*O que muda:?\*\*:?\s*(.+)$/)).find(Boolean);
  const faz = paragrafo(secao('o que faz', 'o que muda'));
  const testar = secao('como testar', 'como conferir');
  const passos = itens(testar);
  const naoTestado = itens(secao('não testado', 'não verificado'));
  const quem = secao('quem fez');
  const feito = [], revisado = [];
  // "Implementação: X" e "Revisão: Y", um por linha ou os dois na mesma, separados por " · ".
  // Só é rótulo o que vem antes dos dois-pontos se for curto e sem número ("Sonnet 5.5 implementou: ..." não é).
  for (const q of itens(quem).flatMap(i => i.split(/\s+·\s+/))) {
    const m = q.match(/^([^:\d]{1,100}):\s*(.+)$/);
    if (m && /revis/i.test(m[1])) revisado.push(m[2]); else feito.push(m ? m[2] : q);
  }
  if (!feito.length && !revisado.length && paragrafo(quem)) feito.push(paragrafo(quem));
  return {
    o_que_muda: muda ? semMarca(muda[1]).replace(/^./, c => c.toUpperCase()) : faz ? corta((faz.match(/^.*?[.!?](?=\s|$)/) || [faz])[0], 280) : null,
    como_testar: passos.length ? corta(passos.map((p, i) => `${i + 1}. ${p}`).join(' '), 600) : paragrafo(testar) ? corta(paragrafo(testar), 600) : null,
    nao_testado: naoTestado.length ? corta(naoTestado.join(' · '), 400) : null,
    feito_por: feito.length ? corta(feito.join(', '), 160) : null,
    revisado_por: revisado.length ? corta(revisado.join(', '), 160) : null,
  };
}

/* Linha do Codex no backlog -> andamento. "feita": o PR já foi mesclado; "parada": não anda sem alguém agir;
   "em validação": PR aberto; "na fila": o resto. */
function andamentoCodex(situacao) {
  const s = situacao.toLowerCase();
  // A ordem importa: "parada: espera o PR 20 ser mesclado" é parada, e "PR 22 aberto (o PR 20 já foi mesclado)" está em validação.
  // Só conta como feita a linha que diz "PR N mesclado".
  const andamento = /^parada/.test(s) ? 'parada' : /pr( \d+)? aberto|aguardando/.test(s) ? 'em validação' : /pr \d+ mesclad/.test(s) ? 'feita' : 'na fila';
  const feita = andamento === 'feita';
  const data = feita ? (situacao.match(/mesclad\w* em (\d{4}-\d{2}-\d{2})/) || [])[1] || null : null;
  return { andamento, data, feito_por: !feita ? null : /feita pelo claude/.test(s) ? 'Claude' : 'Codex' };
}
const https = u => /^https:\/\/\S+$/.test(u || '') ? u : null;
// "Opus 5.5 (implementação), Fable 5.2 (revisão)" -> "Opus 5.5": quem implementou é o primeiro nome
const implementador = s => (s || '').split(',')[0].replace(/\s*\(.*$/, '').trim() || null;

/* O Codex não alcança a Central. O que ele está fazendo se deduz dos sinais que deixa no GitHub e na caixa.
   Devolve o documento que vai para a faixa "Agora" (coleção data/escritorio/agora, documento "codex"). */
function agoraCodex(pasta, prs, pedidos, tarefasCodex, entregue) {
  const idDe = branch => ((branch.match(/^codex\/(c-\d+)/i) || [])[1] || '').toUpperCase() || null;
  const tituloDe = id => (tarefasCodex.find(t => t.id === id) || {}).titulo || null;
  const dataDoCommit = sha => { const d = sha ? gh(pasta, 'api', `repos/{owner}/{repo}/commits/${sha}`, '--jq', '.commit.committer.date') : null; return /^\d{4}-/.test(d || '') ? d : null; };
  const base = { agente: 'Codex' };
  // sem o GitHub CLI não dá para saber de PR nenhum: melhor dizer isso do que chutar
  if (!prs) return { ...base, situacao: 'sem informação', motivo: 'Não consegui consultar o GitHub nesta atualização do painel.' };
  // só conta PR de branch codex/ deste repositório: num repositório público, qualquer um abre PR de um fork com esse nome
  const dele = prs.filter(p => p.branch.startsWith('codex/') && !p.fork);
  const abertos = dele.filter(p => !p.rascunho);
  // Em andamento: PR em rascunho, ou branch enviada sem PR de tarefa que ainda não foi entregue.
  // Não é "trabalhando": cada execução do Codex termina, e a tarefa fica no meio até a próxima.
  let andamento = null;
  const rascunho = dele.find(p => p.rascunho);
  if (rascunho) {
    const id = idDe(rascunho.branch);
    andamento = { tarefa: id, titulo: tituloDe(id) || rascunho.titulo, frase: `PR ${rascunho.numero} em rascunho`, sinal: dataDoCommit(rascunho.commit) };
  } else {
    let remotas = [];
    try { remotas = git(pasta, 'ls-remote', '--heads', 'origin', 'codex/c-*').split('\n').filter(Boolean).map(l => l.split('\t')); } catch { /* sem rede */ }
    const solta = remotas.find(([, ref]) => !dele.some(p => `refs/heads/${p.branch}` === ref) && !entregue(idDe(ref.replace('refs/heads/', ''))));
    if (solta) { const id = idDe(solta[1].replace('refs/heads/', '')); andamento = { tarefa: id, titulo: tituloDe(id), frase: 'branch enviada, ainda sem pull request', sinal: dataDoCommit(solta[0]) }; }
  }
  const tambem = andamento ? ` Em andamento: ${andamento.tarefa || 'uma tarefa'} (${andamento.frase}).` : '';
  if (abertos.length) return { ...base, situacao: 'esperando você', motivo: `${abertos.map(p => `PR ${p.numero}`).join(', ')} aberto${abertos.length > 1 ? 's' : ''} para você aprovar.${tambem}` };
  if (andamento) return { ...base, situacao: 'em andamento', tarefa: andamento.tarefa, titulo: andamento.titulo,
    motivo: `Tarefa no meio: ${andamento.frase}. A próxima execução dele continua daqui. O último sinal é o último commit.`, sinal: andamento.sinal };
  const naVez = pedidos.filter(p => p.situacao === 'aberto' && p.vez === 'codex');
  if (naVez.length) return { ...base, situacao: 'parado', motivo: `${naVez.length === 1 ? 'Um pedido espera' : `${naVez.length} pedidos esperam`} a próxima execução dele: ${naVez.map(p => p.id).join(', ')}.` };
  return { ...base, situacao: 'parado', motivo: 'Sem tarefa em andamento e sem pedido na vez dele.' };
}

const tarefas = [], entregas = [], pendencias = [], conversa = [];
let codexAgora = null;
let semPRs = false;
for (const proj of PROJETOS) {
  const { itens, codex } = lerBacklog(await fs.readFile(path.join(proj.pasta, 'BACKLOG.md'), 'utf8'));
  // o que já foi entregue sai do backlog para o HISTORICO.md (tools/arquivar-feitos.mjs), no mesmo formato
  const historico = path.join(proj.pasta, 'HISTORICO.md');
  if (existsSync(historico)) itens.push(...lerBacklog(await fs.readFile(historico, 'utf8')).itens);
  const merges = lerMerges(proj.pasta);
  const repo = repoUrl(proj.pasta);
  const prs = lerPRs(proj.pasta);
  if (!prs) semPRs = true;
  const prPorUrl = new Map((prs || []).map(p => [p.url, p]));
  const usados = new Set();
  const pend = [];   // [prioridade, linha]: primeiro o que dá para aprovar, depois as perguntas

  // Estado de cada tarefa, para dizer o que cada item da fila espera e o que está travado.
  const cdx = new Map(codex.map(x => [x.id, andamentoCodex(x.situacao)]));
  const estado = new Map(itens.map(it => [it.id, it.situacao]));
  for (const [id, a] of cdx) estado.set(id, a.andamento === 'feita' ? 'Entregue' : a.andamento === 'parada' ? 'Parada' : SECAO_CODEX);
  const faltam = it => it.deps.filter(d => estado.get(d) !== 'Entregue');
  const porId = new Map(itens.map(it => [it.id, it]));
  // Uma tarefa está travada se espera, direta ou indiretamente, algo bloqueado ou parado. Devolve o id que trava, ou null.
  const trava = (id, vistos = new Set()) => {
    if (vistos.has(id)) return null;
    vistos.add(id);
    if (estado.get(id) === 'Bloqueada' || estado.get(id) === 'Parada') return id;
    const it = porId.get(id);
    for (const d of it ? faltam(it) : []) { const t = trava(d, vistos); if (t) return t; }
    return null;
  };
  const nomeDep = d => d + (cdx.has(d) ? ', do Codex' : estado.get(d) === 'Aguardando validação' ? ', que está com você para aprovar' : '');
  const lista = ds => ds.length === 1 ? `a ${nomeDep(ds[0])}` : ds.slice(0, -1).map(nomeDep).join('; ') + ' e ' + nomeDep(ds.at(-1));
  const motivoTrava = it => {
    const t = trava(it.id), f = faltam(it);
    if (!t) return null;
    const porque = estado.get(t) === 'Bloqueada' ? 'bloqueada' : 'parada';
    return `Travada: espera ${lista(f)}. ${f.includes(t) && f.length === 1 ? 'Ela' : `A ${t}`} está ${porque}.`;
  };

  for (const it of itens) {
    const c = it.campos, chave = `${proj.nome} · ${it.id}`;
    const resumo = limpa(c['O que faz'] || it.texto[0]);
    const pr = https(c['PR']);
    tarefas.push({
      chave, projeto: proj.nome, id: it.id, titulo: it.titulo, situacao: it.situacao, estado_simples: ESTADO_SIMPLES[it.situacao] || null,
      ordem: it.situacao === 'Na fila' ? it.ordem : null,
      porte: c['Porte'] || null, modelo: c['Modelo'] || implementador(c['Feito por']), meta: c['Meta'] || null,
      depende: it.deps.join(', ') || null, criterios: it.criterios || null, resumo, link: pr,
      quem: 'Claude',
      espera: it.situacao !== 'Na fila' ? null : faltam(it).length ? `espera ${lista(faltam(it))}` : 'pronta para começar',
      aberto: it.situacao === 'Bloqueada' ? (limpa(c['Bloqueada']) || 'Bloqueada, sem motivo anotado.') : it.situacao === 'Na fila' ? motivoTrava(it) : null,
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
      const a = aberto || {};
      pend.push([1, {
        chave, projeto: proj.nome, tipo: 'Aprovar tarefa', id: it.id, titulo: it.titulo, detalhe: resumo,
        o_que_muda: a.o_que_muda || resumo || null,
        como_testar: limpa(c['Como testar']) || a.como_testar || null,
        feito_por: a.feito_por || c['Feito por'] || null, revisado_por: a.revisado_por || null, nao_testado: a.nao_testado || null,
        acao: `Responda "aprova ${it.id}" na sessão do Claude.`,
        link: pr, verificacao: aberto ? aberto.verificacao : null,
      }]);
    }
    if (it.situacao === 'Bloqueada') {
      pend.push([3, {
        chave, projeto: proj.nome, tipo: 'Responder pergunta', id: it.id, titulo: it.titulo, detalhe: limpa(c['Bloqueada']) || resumo,
        o_que_muda: null, como_testar: null, feito_por: null, revisado_por: null, nao_testado: null,
        acao: 'Responda na sessão do Claude.', link: null, verificacao: null,
      }]);
    }
  }
  // PRs abertos que não são de uma tarefa em validação: mudanças de fluxo e entregas do Codex
  for (const pr of prs || []) {
    if (usados.has(pr.url) || pr.rascunho) continue;   // rascunho é tarefa em andamento, ainda não é para aprovar
    pend.push([2, {
      chave: `${proj.nome} · PR ${pr.numero}`, projeto: proj.nome, tipo: 'Aprovar mudança', id: `PR ${pr.numero}`, titulo: pr.titulo, detalhe: null,
      o_que_muda: pr.o_que_muda, como_testar: pr.como_testar, feito_por: pr.feito_por, revisado_por: pr.revisado_por, nao_testado: pr.nao_testado,
      acao: `Responda "aprova o PR ${pr.numero}" na sessão do Claude.`, link: https(pr.url), verificacao: pr.verificacao,
    }]);
  }
  // pedidos da caixa do escritório (escritorio/README.md) em que a vez é do dono: mostra a última mensagem
  const pedidos = lerCaixa(proj.pasta);
  for (const p of pedidos.filter(x => x.situacao === 'aberto' && x.vez === 'dono')) {
    const ultima = p.mensagens.at(-1);
    pend.push([3, {
      chave: `${proj.nome} · ${p.id}`, projeto: proj.nome, tipo: 'Responder pedido', id: p.id, titulo: p.titulo,
      detalhe: ultima ? corta(limpa(`${ultima.de}: ${ultima.texto}`), 600) : null,
      o_que_muda: null, como_testar: null, feito_por: null, revisado_por: null, nao_testado: null,
      acao: 'Responda na sessão do Claude.', link: null, verificacao: null,
    }]);
  }
  // A conversa da caixa: uma linha por mensagem. Entram todos os pedidos abertos e, até completar 20, os fechados
  // mexidos por último. O texto mantém as quebras de linha (uma lista de achados continua lista) e é cortado em 1500 caracteres.
  const recentes = pedidos.slice().sort((a, b) => String(b.atualizado).localeCompare(String(a.atualizado)));
  const emAberto = recentes.filter(p => p.situacao !== 'fechado');
  const naConversa = [...emAberto, ...recentes.filter(p => p.situacao === 'fechado').slice(0, Math.max(0, 20 - emAberto.length))];
  const textoDaMensagem = s => String(s || '').replace(/`/g, '').replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  for (const p of naConversa) {
    // pedido cujas mensagens não deu para ler (arquivo mexido à mão) aparece mesmo assim, para não sumir da vista do dono
    const mensagens = p.mensagens.length ? p.mensagens : [{ de: p.de, quando: p.criado, texto: `Não consegui ler as mensagens deste pedido. Para ver o arquivo: node escritorio/caixa.mjs ler ${p.id}` }];
    mensagens.forEach((m, i) => {
      const inteiro = textoDaMensagem(m.texto);
      conversa.push({
        chave: `${proj.nome} · ${p.id} · ${i + 1}`, projeto: proj.nome, pedido: p.id, titulo: p.titulo, tipo: p.tipo,
        pedido_de: p.de, pedido_para: p.para, situacao: p.situacao, vez: p.situacao === 'fechado' ? null : p.vez, atualizado: p.atualizado,
        n: i + 1, de: m.de, quando: m.quando, texto: corta(inteiro, 1500), cortado: inteiro.length > 1500,
      });
    });
  }
  const entregue = id => !!id && (cdx.get(id)?.andamento === 'feita' || existsSync(path.join(proj.pasta, 'codex', 'entregas', `${id}-relatorio.md`)));
  if (!codexAgora) codexAgora = agoraCodex(proj.pasta, prs, pedidos, codex, entregue);
  pend.sort((a, b) => a[0] - b[0]).forEach(([, linha]) => pendencias.push({ ...linha, ordem: pendencias.length + 1 }));

  // tarefas do outro agente (Codex): entram na contagem do projeto, fora da fila do loop.
  // A que já teve o PR mesclado conta como entregue; as outras seguem "Com o Codex".
  // tarefa do Codex de que depende um item da meta entra na meta também (ex.: a C-10, da A-31);
  // sem item que dependa dela, vale a meta escrita na própria linha (ex.: "(era a A-49, porte P, meta 1.3)")
  const metaDe = new Map();
  for (const it of itens) if (it.campos['Meta']) for (const d of it.deps) if (!metaDe.has(d)) metaDe.set(d, it.campos['Meta']);
  for (const x of codex) {
    const a = cdx.get(x.id), chave = `${proj.nome} · ${x.id}`, feita = a.andamento === 'feita';
    tarefas.push({
      chave, projeto: proj.nome, id: x.id, titulo: x.titulo, situacao: feita ? 'Entregue' : SECAO_CODEX, estado_simples: ESTADO_SIMPLES[feita ? 'Entregue' : SECAO_CODEX],
      ordem: feita ? null : x.ordem,
      // em "Quem faz o quê", a tarefa do Codex que o Claude fez não conta para o Codex nem se mistura com os modelos das A-xx
      porte: null, modelo: a.feito_por === 'Claude' ? 'Claude, em tarefa do Codex' : 'Codex', meta: metaDe.get(x.id) || (x.titulo.match(/\bmeta (\d+\.\d+)\b/) || [])[1] || null, depende: null, criterios: null, resumo: x.situacao,
      link: repo ? `${repo}/blob/main/${x.arquivo}` : null,
      quem: 'Codex', espera: feita ? null : x.situacao,
      aberto: a.andamento === 'parada' ? x.situacao.replace(/^parada:\s*/i, 'Parada: ').replace(/\.?$/, '.') : null,
    });
    if (feita) {
      const m = merges.get(x.id) || {};
      entregas.push({
        chave, projeto: proj.nome, id: x.id, titulo: x.titulo, resumo: null,
        aprovada_em: a.data || m.data || null, feito_por: a.feito_por,
        commit: m.commit || null, arquivos: m.arquivos ?? null, linhas_mais: m.mais ?? null, linhas_menos: m.menos ?? null,
      });
    }
  }
}
entregas.sort((a, b) => (b.aprovada_em || '').localeCompare(a.aprovada_em || '') || b.id.localeCompare(a.id));

// Etapas do produto: a atual é a primeira sem data de conclusão. Uma etapa só termina quando o dono diz,
// por isso a situação vem da curadoria, não das tarefas; as tarefas da meta só dão a contagem.
const doAtlas = tarefas.filter(t => t.projeto === PROJETOS[0].nome);
const atual = (curadoria.etapas.find(e => e.concluida_em === null) || {}).n ?? null;
const etapas = curadoria.etapas.map(e => {
  const situacao = e.concluida_em ? 'feita' : e.n === atual ? 'atual' : 'depois';
  const daMeta = e.meta ? doAtlas.filter(t => t.meta === e.meta) : [];
  return {
    n: e.n, nome: e.nome, para_que: e.para_que, termina_quando: e.termina_quando, situacao, rotulo: ROTULO_ETAPA[situacao],
    meta: e.meta, feitas: daMeta.length ? daMeta.filter(t => t.situacao === 'Entregue').length : null, total: daMeta.length || null,
    concluida_em: e.concluida_em,
  };
});
// Onde testar: o endereço publicado só mostra o que está na main. O que depende de um arquivo só entra quando ele já está lá.
const gitOk = (...args) => { try { execFileSync('git', ['-C', RAIZ, ...args], { stdio: 'ignore' }); return true; } catch { return false; } };
const refMain = gitOk('rev-parse', '--verify', '--quiet', 'main^{commit}') ? 'main' : 'HEAD';
const naMain = caminho => gitOk('cat-file', '-e', `${refMain}:${caminho}`);
const testar = curadoria.testar.filter(t => !t.existe_se || naMain(t.existe_se)).map(t => ({ nome: t.nome, link: t.link, nota: t.nota }));
const foraDeTestar = curadoria.testar.length - testar.length;

// A caixa de pedidos do escritório fica só neste computador. Se ela aparecer no GitHub, alguém a enviou por engano.
let caixaNoGitHub = false;
for (const proj of PROJETOS) { try { if (git(proj.pasta, 'ls-remote', 'origin', 'refs/escritorio/*')) caixaNoGitHub = true; } catch { /* sem rede ou sem remoto: não dá para saber */ } }

await fs.mkdir(SAIDA, { recursive: true });
const grava = (nome, linhas) => fs.writeFile(path.join(SAIDA, nome), JSON.stringify(linhas, null, 1) + '\n');
await grava('tarefas.json', tarefas);
await grava('entregas.json', entregas);
await grava('pendencias.json', pendencias);
await grava('conversa.json', conversa);
await grava('agora-codex.json', codexAgora);
await grava('etapas.json', etapas);
await grava('testar.json', testar);

const conta = s => tarefas.filter(t => t.situacao === s).length;
console.log(`painel/tarefas.json     ${tarefas.length} tarefas (${conta('Entregue')} entregues, ${conta('Aguardando validação')} aguardando, ${conta('Na fila')} na fila, ${conta('Bloqueada')} bloqueadas, ${conta(SECAO_CODEX)} com o Codex, ${tarefas.filter(t => t.aberto).length} em aberto)`);
console.log(`painel/entregas.json    ${entregas.length} entregas`);
console.log(`painel/conversa.json    ${conversa.length} mensagens em ${new Set(conversa.map(c => c.pedido)).size} pedidos`);
console.log(`painel/agora-codex.json Codex: ${codexAgora.situacao}${codexAgora.tarefa ? ` (${codexAgora.tarefa})` : ''}`);
console.log(`painel/pendencias.json  ${pendencias.length} pendências${semPRs ? ' (sem os PRs: o GitHub CLI não respondeu)' : ''}`);
const etapaAtual = etapas.find(e => e.situacao === 'atual');
console.log(`painel/etapas.json      ${etapas.length} etapas, ${etapaAtual ? `atual: ${etapaAtual.n} (${etapaAtual.nome})${etapaAtual.total != null ? `, ${etapaAtual.feitas} de ${etapaAtual.total} tarefas entregues` : ''}` : 'todas feitas'}`);
console.log(`painel/testar.json      ${testar.length} endereços${foraDeTestar ? ` (${foraDeTestar} fora: o arquivo ainda não está na ${refMain})` : ''}`);
if (caixaNoGitHub) console.log('ATENÇÃO: a caixa de pedidos (refs/escritorio/caixa) está no GitHub. Ela devia ficar só neste computador: avise o dono antes de qualquer outra coisa.');
