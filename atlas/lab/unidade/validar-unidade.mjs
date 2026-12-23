#!/usr/bin/env node
/* ============================================================================
   Laboratório · Tocador de unidades — validador do arquivo de uma unidade
   ----------------------------------------------------------------------------
   Uso:   node atlas/lab/unidade/validar-unidade.mjs [arquivo.json]
          (sem arquivo: atlas/lab/unidade/unidades/ormuz-amostra.json)

   Confere o formato descrito em LEIAME.md com as mesmas regras que o tocador
   usa (nucleo.js): tipos de tela e disciplina permitidos; falas de até 140
   caracteres; no máximo 4 opções; "fala" só na cena e nunca duas seguidas;
   toda tela com mapa.lugar e descoberta; toda tela com um fato ou uma
   simulação com premissa; todo fato existindo em fatos.json; todo lugar dos
   campos de máquina existindo em lugares.json ou sendo código de país;
   "aconteceu" com quando (até 40), manchete (até 90) e pelo menos um fato;
   unidade.abertura (fala até 140, mapa); objetivo da lição e da cena (até
   90); mapa.nomes (lugar conhecido ou rótulo livre com texto, [lng, lat] e
   tipo "mar" ou "regiao") sem nenhum candidato de tocar-no-mapa; "imagem"
   (id de img/creditos.json com o .jpg na pasta img/, "quando" "antes" ou
   "depois" no tipo de tela em que vale, "foco" com dois números de 0 a 1);
   "grafico" (linha ou partes: título, unidade, fonte com nome, ano e https,
   anos da série em ordem, até 3 destaques, alvo e candidatos só em
   tocar-no-mapa "antes", até 6 partes, parte por diferença com total, e o
   tipo de tela em que cada "quando" vale; a fonte do gráfico vale como a
   fonte da tela, e com gráfico "antes" o mapa é opcional);
   "palco" (só na cena: cenário, personagens, poses e peças do catálogo
   arte/palco.json, posições de 0 a 100). Arte do catálogo que a unidade usa
   e que ainda não está em arte/ é aviso, não erro.
   Termina com "OK: nenhum erro" ou lista os erros e sai com código 1.
   Avisos não derrubam. Sem dependências: só Node 18+.
   ========================================================================== */
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const arquivo = process.argv[2] ? path.resolve(process.argv[2]) : path.join(AQUI, 'unidades', 'ormuz-amostra.json');
const nomeCurto = path.basename(arquivo);

const lerJson = async p => JSON.parse(await fs.readFile(p, 'utf8'));
const caixa = {};
vm.runInNewContext(await fs.readFile(path.join(AQUI, 'nucleo.js'), 'utf8'), caixa, { filename: 'nucleo.js' });
const N = caixa.LabNucleo;

let unidade;
try { unidade = await lerJson(arquivo); }
catch (e) { console.error(`ERRO  não consegui ler ${nomeCurto}: ${e.message}`); process.exit(1); }

const fatosJson = await lerJson(path.join(AQUI, 'fatos.json'));
const lugaresJson = await lerJson(path.join(AQUI, 'lugares.json'));
// fichas das fotos (img/creditos.json), com a marca de que o arquivo .jpg está na pasta
const PASTA_IMG = path.join(AQUI, 'img');
let creditosJson = { imagens: [] };
try { creditosJson = await lerJson(path.join(PASTA_IMG, 'creditos.json')); }
catch (e) { console.log(`AVISO não consegui ler img/creditos.json (${e.message}): toda "imagem" das telas vai ser acusada`); }
const imagens = {};
for (const f of Array.isArray(creditosJson.imagens) ? creditosJson.imagens : []) {
  if (!f || typeof f.id !== 'string') continue;
  const arquivoOk = typeof f.arquivo === 'string' && /^[a-z0-9-]+\.jpg$/.test(f.arquivo);
  let existe = false;
  if (arquivoOk) { try { existe = (await fs.stat(path.join(PASTA_IMG, f.arquivo))).isFile(); } catch { existe = false; } }
  imagens[f.id] = { ...f, arquivoExiste: existe };
}

// catálogo do palco das cenas; sem ele, todo "palco" é acusado
const PASTA_ARTE = path.join(AQUI, 'arte');
let palco = null;
try { palco = await lerJson(path.join(PASTA_ARTE, 'palco.json')); }
catch (e) { console.log(`AVISO não consegui ler arte/palco.json (${e.message})`); }

const dados = {
  fatos: Object.fromEntries((fatosJson.fatos || []).map(f => [f.id, f])),
  lugares: lugaresJson.lugares || {},
  paises: lugaresJson.paises || {},
  imagens,
  palco,
};

const { erros, avisos } = N.validarUnidade(unidade, dados);
// arte que a unidade cita e que ainda não chegou: o tocador segue sem a peça, com a pose-base ou com o cenário de reserva
const citada = new Set();
for (const t of N.partes(unidade).filter(p => p.tipo === 'cena').flatMap(p => p.telas)) {
  const p = N.palcoDaTela(t, palco);
  if (!p) continue;
  const c = palco.cenarios[p.cenario];
  citada.add(c.arquivo).add(c.celular);
  for (const q of p.pecas) citada.add(palco.pecas[q.peca].arquivo);
  for (const a of p.personagens) {
    const f = palco.personagens[a.quem];
    for (const pose of [f.base, a.pose, ...Object.values(f.momentos || {})]) if (pose) citada.add(f.poses[pose].arquivo);
  }
}
for (const a of citada) await fs.access(path.join(PASTA_ARTE, a)).catch(() => avisos.push(`arte do palco que ainda não está na pasta: arte/${a}`));
for (const a of avisos) console.log(`AVISO ${a}`);
for (const e of erros) console.log(`ERRO  ${e}`);
const partes = N.partes(unidade);
console.log(`${nomeCurto}: ${partes.length} parte(s), ${partes.reduce((s, p) => s + p.telas.length, 0)} tela(s) ao todo`);
if (erros.length) { console.log(`${erros.length} erro(s).`); process.exit(1); }
console.log('OK: nenhum erro');
