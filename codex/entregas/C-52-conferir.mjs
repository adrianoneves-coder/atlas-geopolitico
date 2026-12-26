import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

const pasta = new URL('../../atlas/lab/unidade/arte/', import.meta.url);
const assinaturaPng = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function paeth(a, b, c) {
  const p = a + b - c;
  const da = Math.abs(p - a);
  const db = Math.abs(p - b);
  const dc = Math.abs(p - c);
  if (da <= db && da <= dc) return a;
  if (db <= dc) return b;
  return c;
}

function png(dados, exigirTransparencia = true) {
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
  // Para contar alfa 0 e 255, basta desfazer o filtro sobre o canal alfa.
  let anterior = new Uint8Array(largura);
  let transparentes = 0;
  let opacos = 0;
  const cantos = [];
  for (let y = 0; y < altura; y++) {
    const linha = new Uint8Array(largura);
    const filtro = linhas[y * passo];
    for (let x = 0; x < largura; x++) {
      const esquerda = x === 0 ? 0 : linha[x - 1];
      const acima = anterior[x];
      const superiorEsquerdo = x === 0 ? 0 : anterior[x - 1];
      let ajuste;
      switch (filtro) {
        case 0: ajuste = 0; break;
        case 1: ajuste = esquerda; break;
        case 2: ajuste = acima; break;
        case 3: ajuste = Math.floor((esquerda + acima) / 2); break;
        case 4: ajuste = paeth(esquerda, acima, superiorEsquerdo); break;
        default: throw new Error('filtro PNG inválido');
      }
      const alfa = (linhas[y * passo + 4 + 4 * x] + ajuste) & 255;
      linha[x] = alfa;
      if (alfa === 0) transparentes++;
      if (alfa === 255) opacos++;
      if ((x === 0 || x === largura - 1) && (y === 0 || y === altura - 1)) cantos.push(alfa);
    }
    anterior = linha;
  }
  if (exigirTransparencia && (!transparentes || !opacos || cantos.some(alfa => alfa !== 0))) {
    throw new Error('esperados pixels transparentes, pixels opacos e quatro cantos transparentes');
  }
  return { largura, altura, transparentes };
}

function webp(dados) {
  if (dados.length < 30 || dados.toString('ascii', 0, 4) !== 'RIFF' ||
      dados.toString('ascii', 8, 12) !== 'WEBP' ||
      dados.readUInt32LE(4) + 8 !== dados.length) {
    throw new Error('contêiner WebP inválido');
  }
  const tipo = dados.toString('ascii', 12, 16);
  const tamanho = dados.readUInt32LE(16);
  if (20 + tamanho > dados.length) throw new Error('chunk WebP truncado');
  // A exportação foi feita em VP8 (com perdas, sem alfa).
  if (tipo !== 'VP8 ' || tamanho < 10 || dados.readUIntLE(23, 3) !== 0x2a019d) {
    throw new Error('quadro VP8 inválido ou formato diferente da exportação');
  }
  return {
    largura: dados.readUInt16LE(26) & 0x3fff,
    altura: dados.readUInt16LE(28) & 0x3fff,
  };
}

const erros = [];
console.log('| Arquivo | Dimensões (px) | kB decimais | Pixels com alfa 0 |');
console.log('|---|---:|---:|---:|');
const fundos = ['cais-vazio', 'refinaria', 'patio-caminhoes'];
const arquivos = [
  ...fundos.flatMap(nome => [
    [nome + '.webp', 1280, 960, 250000, webp, pasta],
    [nome + '-celular.webp', 750, 680, 250000, webp, pasta],
  ]),
  ...['a','b'].map(id => ['navio-tanque-' + id + '.png', 1024, 512, 500000, png, pasta]),
  ['caminhao-tanque.png', 768, 384, 300000, png, pasta],
  ...['apontando', 'surpreso'].flatMap(pose => [
    ['rumo-' + pose + '.png', 512, 512, 300000, png, pasta],
    ['rumo-' + pose + '-128.png', 128, 128, 40000, png, pasta],
  ]),
  ...['apontando', 'surpreso', 'comemorando', 'pensando'].map(pose =>
    ['rumo-corpo-' + pose + '.png', 512, 768, 400000, png, pasta]),
  ...['apontando', 'sinalizando', 'anotando', 'preocupada', 'comemorando'].map(pose =>
    ['lia-corpo-' + pose + '.png', 512, 768, 400000, png, pasta]),
  ...['cais', 'refinaria', 'patio'].map(nome =>
    ['C-52-montagem-' + nome + '.webp', 750, 680, 250000, webp, import.meta.url]),
  ['C-52-tira-poses.png', 480, 240, Infinity, dados => png(dados, false), import.meta.url],
];
for (const [nome, largura, altura, limite, ler, base] of arquivos) {
  try {
    const dados = readFileSync(new URL(nome, base));
    const info = ler(dados);
    if (info.largura !== largura || info.altura !== altura) {
      throw new Error('dimensões ' + info.largura + ' × ' + info.altura + ', esperadas ' + largura + ' × ' + altura);
    }
    if (dados.length >= limite) throw new Error(dados.length + ' bytes, limite menor que ' + limite);
    const kb = (dados.length / 1000).toFixed(3).replace('.', ',');
    console.log('| ' + nome + ' | ' + largura + ' × ' + altura + ' | ' + kb + ' | ' + (info.transparentes ?? '—') + ' |');
  } catch (erro) {
    erros.push(nome + ': ' + erro.message);
  }
}

if (erros.length) {
  for (const erro of erros) console.error(erro);
  process.exitCode = 1;
} else {
  console.log('OK: nenhum erro');
}
