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
   tipo "mar" ou "regiao") sem nenhum candidato de tocar-no-mapa.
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
const dados = {
  fatos: Object.fromEntries((fatosJson.fatos || []).map(f => [f.id, f])),
  lugares: lugaresJson.lugares || {},
  paises: lugaresJson.paises || {},
};

const { erros, avisos } = N.validarUnidade(unidade, dados);
for (const a of avisos) console.log(`AVISO ${a}`);
for (const e of erros) console.log(`ERRO  ${e}`);
const partes = N.partes(unidade);
console.log(`${nomeCurto}: ${partes.length} parte(s), ${partes.reduce((s, p) => s + p.telas.length, 0)} tela(s) ao todo`);
if (erros.length) { console.log(`${erros.length} erro(s).`); process.exit(1); }
console.log('OK: nenhum erro');
