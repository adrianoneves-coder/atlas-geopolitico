import { readFileSync } from 'node:fs';

const ler = nome => JSON.parse(readFileSync(new URL(nome, import.meta.url), 'utf8'));
const quadros = ler('C-41-quadros.json');
const plano = ler('C-46-plano-visual.json');
const imagens = ler('C-46-imagens.json');
const tipos = ['mapa', 'animacao', 'foto', 'satelite', 'grafico', 'numero', 'documento', 'personagem'];
const tiposImagem = ['foto', 'satelite'];
const permitidas = ['livre', 'livre com condição'];
const erros = [];
const afirmar = (condicao, mensagem) => { if (!condicao) erros.push(mensagem); };
const texto = valor => typeof valor === 'string' && valor.trim().length > 0;
const url = valor => typeof valor === 'string' && /^https:\/\/[^\s]+$/u.test(valor);
const data = valor => typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/u.test(valor) && !Number.isNaN(Date.parse(valor));
const chave = tela => tela.bloco + '-' + tela.tela;
const palavra = valor => valor.trim().split(/\s+/u).length;
const blocos = [
  ...quadros.licoes.map(({ id, telas }) => ({ id, telas })),
  ...Object.entries(quadros.cena.aberturas).map(([id, telas]) => ({ id: 'cena-' + id, telas })),
  { id: 'desfecho', telas: quadros.cena.telas }
];
const esperadas = blocos.flatMap(({ id, telas }) =>
  telas.map((original, indice) => ({ bloco: id, tela: indice + 1, original }))
);
const fatos = new Map([
  ...ler('C-41-fatos.json').fatos,
  ...ler('C-43-fatos.json').fatos,
  ...plano.fatos_novos
].map(fato => [fato.id, fato]));
const imagensPorId = new Map(imagens.imagens.map(imagem => [imagem.id, imagem]));
const candidatasPorTela = new Map(imagens.telas.map(tela => [chave(tela), tela]));
const telaComImagem = tela => tiposImagem.includes(tela.tipo) || tiposImagem.includes(tela.apoio);
const falta = (tela, motivo) => !texto(tela.excecao) && afirmar(false, chave(tela) + ': ' + motivo);

function conferirFato(id, lugar, valor) {
  const fato = fatos.get(id);
  afirmar(!!fato, lugar + ': fato inexistente ' + id);
  if (fato && valor !== undefined) {
    afirmar(Number.isFinite(valor) && fato.valor === valor, lugar + ': valor diverge do fato ' + id);
  }
}

afirmar(plano.telas.length === 46 && esperadas.length === 46, 'Quantidade de telas diferente de 46');
afirmar(new Set(plano.telas.map(chave)).size === plano.telas.length, 'Tela duplicada');
afirmar(imagensPorId.size === imagens.imagens.length, 'Imagem duplicada');
afirmar(candidatasPorTela.size === imagens.telas.length, 'Lista de candidatas duplicada');

for (const fato of plano.fatos_novos) {
  afirmar(texto(fato.id) && texto(fato.frase) && Number.isFinite(fato.valor) && texto(fato.unidade) &&
    Number.isInteger(fato.ano) && texto(fato.fonte?.nome) && url(fato.fonte?.url) &&
    data(fato.fonte?.lido_em) && texto(fato.fonte?.como_li), 'Fato novo incompleto: ' + fato.id);
}

for (const [indice, tela] of plano.telas.entries()) {
  const id = chave(tela);
  const esperado = esperadas[indice];
  afirmar(esperado && id === chave(esperado), id + ': ordem ou identificador incorreto');
  afirmar(tipos.includes(tela.tipo), id + ': tipo principal inválido');
  afirmar(!Object.hasOwn(tela, 'apoio') || (tipos.includes(tela.apoio) && tela.apoio !== tela.tipo), id + ': apoio inválido');
  afirmar(texto(tela.resumo) && palavra(tela.resumo) <= 12, id + ': resumo deve ter até 12 palavras');
  afirmar(texto(tela.aparece) && texto(tela.motivo), id + ': falta o que aparece ou o motivo');
  if (esperado?.original.tipo === 'tocar-no-mapa') afirmar(tela.tipo === 'mapa', id + ': precisa do mapa para toque');
  if (tela.tipo === 'numero') {
    const n = tela.numero;
    afirmar(n && texto(n.unidade) && Number.isInteger(n.ano) && texto(n.fonte), id + ': número incompleto');
    if (n) conferirFato(n.fato_id, id, n.valor);
  }
  if (tela.tipo === 'grafico') {
    const g = tela.grafico;
    afirmar(g && ['linha', 'barras', 'barra empilhada'].includes(g.tipo) && texto(g.unidade) &&
      texto(g.destaque) && texto(g.aprendizado) && g.pontos?.length > 0, id + ': gráfico incompleto');
    for (const p of g?.pontos ?? []) {
      afirmar(texto(p.rotulo), id + ': ponto sem rótulo');
      conferirFato(p.fato_id, id, p.valor);
    }
  }
  if (tela.tipo === 'documento') {
    const d = tela.documento;
    afirmar(d && texto(d.orgao) && texto(d.titulo) && url(d.url) && texto(d.data) &&
      data(d.lido_em) && texto(d.citacao) && palavra(d.citacao) <= 15, id + ': documento incompleto ou citação longa');
    if (d) conferirFato(d.fato_id, id);
  }
  if (tela.tipo === 'personagem') {
    const p = tela.personagem;
    afirmar(p && [p.quem, p.expressao, p.cenario, p.acao].every(texto), id + ': personagem incompleto');
  }
  if (tela.tipo === 'animacao' || tela.apoio === 'animacao') {
    const a = tela.animacao;
    afirmar(a && texto(a.movimento) && a.selo === 'simulação' && texto(a.premissa), id + ': animação sem premissa ou selo');
  }
  if (esperado?.original.simulacao) {
    afirmar(!['numero', 'grafico'].includes(tela.tipo), id + ': simulação não pode ser gráfico ou número real principal');
    afirmar(tela.simulacao?.selo === 'simulação' && tela.simulacao.premissa === esperado.original.simulacao.premissa,
      id + ': premissa da simulação do roteiro ausente ou alterada');
  }
  afirmar(telaComImagem(tela) === candidatasPorTela.has(id), id + ': cobertura da ficha de imagens divergente');
}

for (const { id } of blocos) {
  const telas = plano.telas.filter(tela => tela.bloco === id);
  for (let i = 2; i < telas.length; i++) {
    if (telas[i].tipo === telas[i - 1].tipo && telas[i].tipo === telas[i - 2].tipo) {
      falta(telas[i], 'mais de duas telas seguidas do mesmo tipo');
    }
  }
  if (id.startsWith('l') && (new Set(telas.map(tela => tela.tipo)).size < 4 ||
      !telas.some(tela => tiposImagem.includes(tela.tipo)))) {
    afirmar(telas.some(tela => texto(tela.excecao)), id + ': falta variedade ou foto/satélite principal');
  }
}
const mapas = plano.telas.filter(tela => tela.tipo === 'mapa');
afirmar(mapas.length / esperadas.length <= 0.4, 'Mapas acima de 40%');

for (const tela of imagens.telas) {
  const id = chave(tela);
  afirmar(plano.telas.some(t => chave(t) === id && telaComImagem(t)), id + ': ficha de imagem fora do plano');
  afirmar(Array.isArray(tela.candidatas) && tela.candidatas.length <= 3 &&
    new Set(tela.candidatas).size === tela.candidatas.length, id + ': até três candidatas distintas');
  if (!tela.candidatas.length) afirmar(texto(tela.motivo), id + ': lista vazia sem motivo');
  for (const candidata of tela.candidatas) {
    const imagem = imagensPorId.get(candidata);
    const visual = plano.telas.find(t => chave(t) === id);
    afirmar(imagem && [visual?.tipo, visual?.apoio].includes(imagem.tipo), id + ': candidata inexistente ou tipo incompatível ' + candidata);
  }
}
for (const imagem of imagens.imagens) {
  const id = imagem.id;
  afirmar(texto(id) && tiposImagem.includes(imagem.tipo) && url(imagem.pagina) && url(imagem.arquivo) &&
    texto(imagem.titulo) && texto(imagem.credito) && texto(imagem.licenca) && url(imagem.licenca_url) &&
    permitidas.includes(imagem.classe) && data(imagem.lido_em), id + ': identificação ou licença incompleta');
  afirmar(texto(imagem.legenda) && texto(imagem.mostra) && texto(imagem.rotulos) &&
    imagem.rosto_identificavel === false && [1, 2, 3].includes(imagem.nota) && texto(imagem.motivo_nota),
    id + ': descrição, rosto ou avaliação inválida');
  afirmar(typeof imagem.episodio_2026 === 'boolean' && (texto(imagem.data_foto) ||
    (imagem.data_foto === null && texto(imagem.motivos_nulos?.data_foto))), id + ': data/episódio incompleto');
  for (const campo of ['largura', 'altura', 'bytes']) {
    afirmar((Number.isInteger(imagem[campo]) && imagem[campo] > 0) ||
      (imagem[campo] === null && texto(imagem.motivos_nulos?.[campo])), id + ': dimensão/tamanho incompleto ' + campo);
  }
  afirmar(texto(imagem.como_conferiu) && texto(imagem.tamanho_fonte), id + ': falta modo de conferência');
  afirmar(imagens.telas.some(tela => tela.candidatas.includes(id)), id + ': imagem sem tela');
}

function conferirNulos(objeto, caminho = '') {
  for (const [campo, valor] of Object.entries(objeto)) {
    if (valor === null) afirmar(texto(objeto.motivos_nulos?.[campo]), caminho + '.' + campo + ': nulo sem motivo');
    else if (typeof valor === 'object') conferirNulos(valor, caminho + '.' + campo);
  }
}
conferirNulos(plano, 'plano');
conferirNulos(imagens, 'imagens');

if (erros.length) {
  console.error(erros.join('\n'));
  process.exitCode = 1;
} else console.log('OK: nenhum erro');
