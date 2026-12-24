#!/usr/bin/env node
/* Tira do BACKLOG.md os itens de "## Feito" e os põe no começo de "## Feito" do HISTORICO.md, sem mudar uma letra.
   O backlog é lido a cada tarefa: só fica nele o que ainda pede trabalho.
   Uso: node tools/arquivar-feitos.mjs           (na pasta do projeto)
        node tools/arquivar-feitos.mjs --ver     (só diz o que faria)
   Sem item novo em "Feito", não grava nada. Id que já está no histórico para tudo, em vez de duplicar ou escolher. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const AVISO = '_(os itens entregues ficam no `HISTORICO.md`; `node tools/arquivar-feitos.mjs` leva os novos para lá)_';
const CABECALHO = '# Histórico do Atlas\n\nO que já foi entregue, do mais novo para o mais antigo. Só para consulta: a fila e a meta atual estão no `BACKLOG.md`.\nO formato é o do backlog, porque `tools/painel.mjs` lê os dois.\n\n## Feito\n';
const ids = texto => [...texto.matchAll(/^### (\S+) · /gm)].map(m => m[1]);

/* Devolve { backlog, historico, movidos }. "historico" pode vir vazio (primeira vez). */
export function arquivar(backlog, historico) {
  const crlf = backlog.includes('\r\n');
  const b = backlog.replace(/\r\n/g, '\n'), h = (historico || CABECALHO).replace(/\r\n/g, '\n');
  const ini = /^## Feito[ \t]*$/m.exec(b);
  if (!ini) throw new Error('BACKLOG.md sem a seção "## Feito".');
  const corpo = ini.index + ini[0].length;
  const resto = b.slice(corpo).search(/^## /m);
  const fim = resto < 0 ? b.length : corpo + resto;
  // o aviso sai da seção inteira: o item novo costuma entrar logo abaixo do título, acima dele
  const secao = b.slice(corpo, fim).split('\n').filter(l => l.trim() !== AVISO).join('\n'), k = secao.search(/^### /m);
  if (k < 0) return { backlog, historico, movidos: [] };
  const solto = secao.slice(0, k).trim();   // texto entre o título e o primeiro item fica no backlog
  const itens = secao.slice(k).trim(), movidos = ids(itens);
  const jaTem = new Set(ids(h));
  const repetidos = movidos.filter((id, i) => jaTem.has(id) || movidos.indexOf(id) !== i);
  if (repetidos.length) throw new Error(`id repetido: ${[...new Set(repetidos)].join(', ')}. Nada foi gravado.`);
  const alvo = /^## Feito[ \t]*$/m.exec(h);
  if (!alvo) throw new Error('HISTORICO.md sem a seção "## Feito".');
  const p = alvo.index + alvo[0].length, antigos = h.slice(p).trim();
  const novoB = `${b.slice(0, corpo)}\n\n${solto ? solto + '\n\n' : ''}${AVISO}\n${fim < b.length ? '\n' + b.slice(fim) : ''}`;
  const novoH = `${h.slice(0, p)}\n\n${itens}\n${antigos ? '\n' + antigos + '\n' : ''}`;
  const sai = s => crlf ? s.replace(/\n/g, '\r\n') : s;
  return { backlog: sai(novoB), historico: sai(novoH), movidos };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const B = path.join(raiz, 'BACKLOG.md'), H = path.join(raiz, 'HISTORICO.md');
  try {
    const r = arquivar(fs.readFileSync(B, 'utf8'), fs.existsSync(H) ? fs.readFileSync(H, 'utf8') : '');
    if (!r.movidos.length) console.log('Nenhum item em "Feito": nada a arquivar.');
    else {
      // o histórico primeiro: se a segunda gravação falhar, o item sobra nos dois, mas não se perde
      if (!process.argv.includes('--ver')) { fs.writeFileSync(H, r.historico); fs.writeFileSync(B, r.backlog); }
      console.log(`${process.argv.includes('--ver') ? 'Iriam' : 'Foram'} para o HISTORICO.md: ${r.movidos.length} itens (${r.movidos.slice(0, 6).join(', ')}${r.movidos.length > 6 ? '…' : ''})`);
    }
  } catch (e) { console.error(e.message); process.exit(1); }
}
