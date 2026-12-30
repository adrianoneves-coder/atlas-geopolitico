#!/usr/bin/env node
/* Confere atlas/lab/catalogo.json (formato em atlas/lab/LEIAME.md): cada linha bem formada, todo endereço existente, e
   nada do laboratório de fora: unidades, partes, cenas de vinhetas.js, protótipos e imagens de arte/ e img/.
   Uso:  node atlas/lab/testar-catalogo.mjs            confere
         node atlas/lab/testar-catalogo.mjs --faltam   escreve as linhas que faltam, prontas para revisar e colar */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const LAB = path.join(RAIZ, 'atlas/lab');
const REPO = 'https://github.com/adrianoneves-coder/atlas-geopolitico/blob/main/';
const lerJson = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const ehArquivo = p => fs.existsSync(p) && fs.statSync(p).isFile();

const caixa = {};
for (const f of ['nucleo.js', 'pecas.js', 'vinhetas.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(LAB, 'unidade', f), 'utf8'), caixa, { filename: f });
}
const N = caixa.LabNucleo, cenas = [...caixa.LabVinhetas.nomes];

const catalogo = lerJson(path.join(LAB, 'catalogo.json'));
assert.equal(catalogo.versao, 1, 'catalogo.json: "versao" tem de ser 1');
assert.ok(Array.isArray(catalogo.itens), 'catalogo.json: "itens" tem de ser uma lista');
const { itens } = catalogo;

const TIPOS = ['unidade', 'parte', 'tela', 'cena', 'prototipo', 'imagem', 'desenho'];
const SITUACOES = ['aprovado', 'em avaliação', 'sem avaliação', 'refazer', 'aposentado'];
const CAMPOS = ['id', 'tipo', 'grupo', 'nome', 'resumo', 'endereco', 'arquivos', 'onde', 'situacao', 'frase', 'data', 'via', 'nota', 'novo'];
const ehTexto = v => typeof v === 'string' && v.trim().length > 0;
const ehData = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);

/* ---- o que existe no laboratório */
const unidades = new Map(), partes = new Map();   // id -> nome do arquivo; "unidade/parte" -> título
for (const f of fs.readdirSync(path.join(LAB, 'unidade/unidades')).filter(x => x.endsWith('.json'))) {
  const u = lerJson(path.join(LAB, 'unidade/unidades', f)), id = f.replace(/\.json$/, '');
  unidades.set(id, u.unidade.pergunta);
  for (const p of N.partes(u)) partes.set(`${id}/${p.id}`, { titulo: p.titulo, objetivo: p.objetivo });
}
const listar = pasta => fs.readdirSync(path.join(LAB, pasta), { withFileTypes: true }).flatMap(d => (d.isDirectory() ? listar(`${pasta}/${d.name}`) : [`${pasta}/${d.name}`]));
const imagens = [...listar('unidade/arte'), ...listar('unidade/img')].filter(f => /\.(png|webp|jpe?g|gif|avif|svg)$/i.test(f));
const paginas = fs.readdirSync(path.join(LAB, 'animacoes')).filter(f => f.endsWith('.html')).map(f => (f === 'index.html' ? 'animacoes/' : `animacoes/${f}`));

/* ---- cada linha */
const erros = [], ids = new Set();
const jornadas = new Set(JSON.parse(fs.readFileSync(path.join(LAB, 'trilha', 'trilha.json'), 'utf8')).jornadas.map(j => j.id));
function enderecoExiste(e) {
  if (e.startsWith('#cena/')) return cenas.includes(e.slice(6));
  if (e.startsWith(REPO)) return ehArquivo(path.join(RAIZ, decodeURIComponent(e.slice(REPO.length))));
  if (/^[a-z]+:|^\/|^#/i.test(e)) return false;
  // as telas do aplicativo moram todas em trilha/, uma por "#"
  const tela = /^trilha\/#(?:entrada|(?:aprender|progresso)\/([a-z0-9-]+)|fim\/([a-z0-9-]+))$/.exec(e);
  if (tela) return (!tela[1] || jornadas.has(tela[1])) && (!tela[2] || unidades.has(tela[2]));
  if (e.includes('#')) return false;
  const [caminho, busca] = e.split('?'), p = path.join(LAB, caminho), q = new URLSearchParams(busca || '');
  if (!(caminho.endsWith('/') ? ehArquivo(path.join(p, 'index.html')) : ehArquivo(p))) return false;
  if (q.has('parte')) return partes.has(`${q.get('u')}/${q.get('parte')}`);
  return !q.has('u') || unidades.has(q.get('u'));
}
for (const [n, i] of itens.entries()) {
  const erro = t => erros.push(`${(i && i.id) || `linha ${n + 1}`}: ${t}`);
  if (!i || typeof i !== 'object') { erro('não é um objeto'); continue; }
  if (!ehTexto(i.id)) erro('sem "id"'); else if (ids.has(i.id)) erro('"id" repetido');
  ids.add(i.id);
  for (const k of Object.keys(i)) if (!CAMPOS.includes(k)) erro(`campo que não existe: "${k}"`);
  if (!TIPOS.includes(i.tipo)) erro(`"tipo" que não existe: ${i.tipo}`);
  if (!ehTexto(i.nome)) erro('sem "nome"');
  if (!SITUACOES.includes(i.situacao)) erro(`"situacao" que não existe: ${i.situacao}`);
  // só a palavra do dono muda uma situação: sem frase, "sem avaliação"; com frase, outra
  if (i.situacao === 'sem avaliação') { for (const k of ['frase', 'data', 'via']) if (i[k] != null) erro(`"sem avaliação" não leva "${k}" (use "nota")`); }
  else if (!ehTexto(i.frase) || !ehData(i.data)) erro(`"${i.situacao}" precisa da frase do dono ("frase") e do dia ("data", AAAA-MM-DD)`);
  if (i.novo && (!ehData(i.novo.data) || !ehTexto(i.novo.mudou))) erro('"novo" precisa de "data" e "mudou"');
  if (!ehTexto(i.endereco)) erro('sem "endereco"'); else if (!enderecoExiste(i.endereco)) erro(`endereço que não existe: ${i.endereco}`);
  if (i.tipo === 'unidade' && i.id !== new URLSearchParams(String(i.endereco).split('?')[1]).get('u')) erro('o "id" da unidade é o do endereço');
  if (i.tipo === 'parte' && (!partes.has(i.id) || !i.endereco.endsWith(`?u=${i.id.replace('/', '&parte=')}`))) erro('o "id" da parte é "unidade/parte", como no endereço');
  if (i.tipo === 'cena' && i.endereco !== `#${i.id}`) erro('o endereço da cena é "#" e o "id"');
  if (['unidade', 'tela', 'imagem', 'desenho'].includes(i.tipo) && !ehTexto(i.grupo)) erro('sem "grupo"');
  if (i.tipo === 'imagem') {
    if (!Array.isArray(i.arquivos) || !i.arquivos.length) erro('imagem sem "arquivos"');
    else for (const a of i.arquivos) {
      const p = path.join(LAB, String(a.arquivo));
      if (!ehArquivo(p)) erro(`arquivo que não existe: ${a.arquivo}`);
      else if (fs.statSync(p).size !== a.bytes) erro(`${a.arquivo} tem ${fs.statSync(p).size} bytes, e o catálogo diz ${a.bytes}`);
    }
  } else if (i.arquivos) erro('só imagem leva "arquivos"');
}

for (const [k, v] of Object.entries(catalogo.avisos || {})) if (!['jogo', 'animacoes', 'imagens'].includes(k) || !ehTexto(v)) erros.push(`avisos.${k}: a área é "jogo", "animacoes" ou "imagens", e o aviso é um texto`);

/* ---- o que falta */
const noCatalogo = new Set(itens.filter(i => Array.isArray(i.arquivos)).flatMap(i => i.arquivos.map(a => a.arquivo)));
const enderecos = new Set(itens.map(i => i.endereco));
const S = 'sem avaliação', faltam = [];
const maiuscula = s => s.charAt(0).toUpperCase() + s.slice(1);
for (const [id, pergunta] of unidades) if (!ids.has(id)) faltam.push({ id, tipo: 'unidade', grupo: 'antigo', nome: id, resumo: pergunta, endereco: `unidade/?u=${id}`, situacao: S });
for (const [id, p] of partes) if (!ids.has(id)) faltam.push({ id, tipo: 'parte', nome: p.titulo, resumo: p.objetivo || '', endereco: `unidade/?u=${id.replace('/', '&parte=')}`, situacao: S });
for (const c of cenas) if (!ids.has(`cena/${c}`)) faltam.push({ id: `cena/${c}`, tipo: 'cena', nome: maiuscula(c.replace(/-/g, ' ')), endereco: `#cena/${c}`, situacao: S });
for (const e of paginas) if (!enderecos.has(e)) faltam.push({ id: `prototipo/${path.basename(e, '.html')}`, tipo: 'prototipo', nome: maiuscula(path.basename(e, '.html')), endereco: e, situacao: S });
// "x-360.png", "x-128.png" e "x-celular.webp" são a versão leve de "x": uma linha só, com a leve na frente
const familias = new Map();
for (const f of imagens.filter(x => !noCatalogo.has(x))) {
  const chave = f.replace(/(-360|-128|-celular)?\.\w+$/, '');
  familias.set(chave, [...(familias.get(chave) || []), f]);
}
for (const [chave, arquivos] of familias) {
  arquivos.sort((a, b) => fs.statSync(path.join(LAB, a)).size - fs.statSync(path.join(LAB, b)).size);
  const pasta = path.basename(path.dirname(chave)), nome = path.basename(chave), [quem, ...resto] = nome.split('-');
  faltam.push({
    id: `imagem/${pasta}/${nome}`, tipo: 'imagem', grupo: pasta, nome: resto.length ? `${maiuscula(quem)} · ${resto.join(' ')}` : maiuscula(quem),
    endereco: arquivos[0], arquivos: arquivos.map(arquivo => ({ arquivo, bytes: fs.statSync(path.join(LAB, arquivo)).size })), onde: '', situacao: S,
  });
}

if (process.argv.includes('--faltam')) {
  for (const f of faltam) console.log(`    ${JSON.stringify(f)},`);
  console.error(faltam.length ? `${faltam.length} linha(s) para revisar (nome, grupo, onde) e colar em "itens".` : 'Não falta nada.');
} else {
  for (const f of faltam) erros.push(`falta no catálogo: ${f.tipo} ${f.id} (${f.endereco})`);
  if (faltam.length) erros.push('as linhas que faltam, prontas para colar: node atlas/lab/testar-catalogo.mjs --faltam');
  assert.equal(erros.length, 0, `\n${erros.join('\n')}\n`);
  const conta = SITUACOES.map(s => `${itens.filter(i => i.situacao === s).length} ${s}`).join(', ');
  console.log(`Catálogo do laboratório: ${itens.length} linhas (${conta}). OK.`);
}
