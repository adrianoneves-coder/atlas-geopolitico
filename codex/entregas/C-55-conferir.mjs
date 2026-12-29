import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

const pasta = new URL('../../atlas/lab/unidade/arte/epoca/', import.meta.url);
const assinaturaPng = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

// Leitor RGBA adaptado do conferidor da C-52.
function paeth(a, b, c) {
  const p = a + b - c;
  const da = Math.abs(p - a);
  const db = Math.abs(p - b);
  const dc = Math.abs(p - c);
  if (da <= db && da <= dc) return a;
  if (db <= dc) return b;
  return c;
}

function png(dados) {
  if (!dados.subarray(0, 8).equals(assinaturaPng) ||
      dados.toString('ascii', 12, 16) !== 'IHDR') {
    throw new Error('assinatura PNG inválida');
  }
  const largura = dados.readUInt32BE(16);
  const altura = dados.readUInt32BE(20);
  if (dados[24] !== 8 ||
      dados[25] !== 6 || dados[28] !== 0) {
    throw new Error('esperado PNG RGBA 8 bits, sem entrelaçamento');
  }

  const partes = [];
  let fim = false;
  for (let pos = 8; pos + 12 <= dados.length;) {
    const tamanho = dados.readUInt32BE(pos);
    const tipo = dados.toString('ascii', pos + 4, pos + 8);
    if (pos + tamanho + 12 > dados.length) throw new Error('chunk PNG truncado');
    if (tipo === 'IDAT') partes.push(dados.subarray(pos + 8, pos + 8 + tamanho));
    if (tipo === 'IEND') fim = true;
    pos += tamanho + 12;
  }
  if (!fim || partes.length === 0) throw new Error('PNG incompleto');

  const linhas = inflateSync(Buffer.concat(partes));
  const passo = largura * 4 + 1;
  if (linhas.length !== passo * altura) throw new Error('dados PNG incompletos');
  // Cada canal RGBA depende do mesmo canal no pixel à esquerda e na linha anterior.
  const pixels = Buffer.alloc(largura * altura * 4);
  let transparentes = 0;
  let opacos = 0;
  const cantos = [];
  for (let y = 0; y < altura; y++) {
    const filtro = linhas[y * passo];
    if (filtro > 4) throw new Error('filtro PNG inválido');
    for (let i = 0; i < largura * 4; i++) {
      const p = y * largura * 4 + i;
      const a = i >= 4 ? pixels[p - 4] : 0;
      const b = y ? pixels[p - largura * 4] : 0;
      const c = i >= 4 && y ? pixels[p - largura * 4 - 4] : 0;
      const ajuste = filtro === 0 ? 0 : filtro === 1 ? a : filtro === 2 ? b :
        filtro === 3 ? (a + b) >> 1 : paeth(a, b, c);
      pixels[p] = linhas[y * passo + i + 1] + ajuste;
      if (i % 4 !== 3) continue;
      const alfa = pixels[p];
      if (!alfa) transparentes++;
      if (alfa === 255) opacos++;
      if ((i === 3 || i === largura * 4 - 1) && (y === 0 || y === altura - 1)) cantos.push(alfa);
    }
  }
  if (!transparentes || !opacos || cantos.some(alfa => alfa !== 0)) {
    throw new Error('esperados pixels transparentes, pixels opacos e quatro cantos transparentes');
  }
  return { largura, altura, cantos, pixels };
}

const epocas = ['mesopotamia', 'lidia', 'atenas', 'rio-1808', 'alemanha-1923'];
const lotes = [
  ['bia', 'tuca'].flatMap(nome => epocas.map(epoca => nome + '-' + epoca)),
  ['cara-lidia', 'piter-alemanha-1923', 'uni-atenas'],
];

function verificar(arquivo, lado) {
  const dados = readFileSync(new URL(arquivo, pasta));
  const { largura, altura, cantos, pixels } = png(dados);
  if (largura !== lado || altura !== lado) throw new Error('dimensões incorretas');
  if (dados.length >= (lado === 1024 ? 400000 : 80000)) throw new Error('PNG acima do limite');
  let topo = lado, base = 0, patas = 0;
  for (let y = 0; y < lado; y++) {
    for (let x = 0; x < lado; x++) {
      if (pixels[(y * lado + x) * 4 + 3] < 128) continue;
      topo = Math.min(topo, y);
      base = y + 1;
      // A cauda do Piter fica à esquerda e desce além das patas.
      if (!arquivo.startsWith('piter-') || x >= lado / 2) patas = base;
    }
  }
  const grande = lado === 1024;
  const apoio = arquivo.startsWith('piter-') ? (grande ? 674 : 237) : base;
  if (topo !== (grande ? 52 : 18) || base !== (grande ? 972 : 342) || patas !== apoio) {
    throw new Error('altura ou linha de apoio mudou');
  }
  const kb = (dados.length / 1000).toFixed(3).replace('.', ',');
  console.log(`| ${arquivo} | ${lado} × ${lado} | ${kb} | ${cantos.join(' ')} | ${patas} |`);
}

for (const [indice, lote] of lotes.entries()) {
  console.log(`\n### Lote ${indice + 1}\n`);
  console.log('| Arquivo | px | kB | Alfa nos cantos | Apoio em px |');
  console.log('|---|---:|---:|---|---:|');
  for (const nome of lote) {
    for (const lado of [1024, 360]) {
      const arquivo = nome + (lado === 360 ? '-360.png' : '.png');
      try {
        verificar(arquivo, lado);
      } catch (erro) {
        console.error(arquivo, erro.message);
        process.exitCode = 1;
      }
    }
  }
}
if (!process.exitCode) console.log('\nOK: nenhum erro');
