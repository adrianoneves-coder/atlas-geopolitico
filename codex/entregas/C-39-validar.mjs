import { readFileSync } from 'node:fs';

const ler = relativo => JSON.parse(readFileSync(new URL(relativo, import.meta.url), 'utf8'));
const lugares = ler('./C-39-lugares.json').lugares;
const imagens = ler('./C-39-imagens.json').lugares;
const manual = ler('../../atlas/data/manual.json').gargalos;

const classes = new Set(['livre', 'livre com condição', 'proibido sem licença', 'não diz', 'não conferido']);
const erros = [];
const texto = valor => typeof valor === 'string' && valor.trim().length > 0;
const url = valor => texto(valor) && /^https?:\/\/\S+$/.test(valor);
const data = valor => texto(valor) && /^\d{4}-\d{2}-\d{2}$/.test(valor);
const numero = valor => Number.isFinite(valor);
const inteiro = valor => Number.isInteger(valor) && valor > 0;
const coordenada = (lat, lng) => numero(lat) && numero(lng) &&
  Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
const tem = (condicao, mensagem) => { if (!condicao) erros.push(mensagem); };
const rad = valor => valor * Math.PI / 180;

function distancia(a, b) {
  const d = Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return Math.round(6371 * 2 * Math.asin(Math.sqrt(d)) * 10) / 10;
}

// A extração independe da pesquisa. A cada revisão detecta novos nomes no roteiro.
const extraidos = new Map();
for (let numero = 1; numero <= 5; numero++) {
  const missao = ler('../../atlas/jogo/missoes/petroleo-' + numero + '.json');
  for (const passo of missao.passos) {
    for (const campo of ['marcadores', 'pontos', 'caminho', 'origem', 'destino']) {
      const nomes = passo[campo] === undefined ? [] : [passo[campo]].flat();
      for (const nome of nomes) {
        tem(texto(nome), 'nome inválido na missão ' + numero + ': ' + campo);
        if (!extraidos.has(nome)) extraidos.set(nome, new Set());
        extraidos.get(nome).add(numero + ':' + campo);
      }
    }
  }
}

const ids = new Set();
const aliases = new Set();
for (const lugar of lugares) {
  const id = lugar.id;
  tem(texto(id) && !ids.has(id), 'chave inválida ou duplicada: ' + id);
  ids.add(id);
  tem(texto(lugar.nome) && typeof lugar.area === 'boolean' && texto(lugar.obs), id + ': nome, área ou observação inválidos');
  tem(Array.isArray(lugar.extraidos) && Array.isArray(lugar.textos), id + ': origens inválidas');
  for (const nome of lugar.extraidos || []) {
    tem(texto(nome) && !aliases.has(nome), id + ': alias de extração inválido ou repetido ' + nome);
    aliases.add(nome);
  }
  for (const nome of lugar.textos || []) tem(texto(nome), id + ': referência textual inválida');
  tem(lugar.extraidos.length + lugar.textos.length > 0, id + ': sem indicação no roteiro');
  tem(url(lugar.fonte?.url) && data(lugar.fonte?.lido_em) && texto(lugar.fonte?.licenca) &&
    texto(lugar.fonte?.metodo), id + ': fonte inválida');

  if (lugar.lat === null || lugar.lng === null) {
    tem(lugar.lat === null && lugar.lng === null && texto(lugar.motivo_posicao), id + ': posição incompleta sem motivo');
  } else {
    tem(coordenada(lugar.lat, lugar.lng) && lugar.motivo_posicao === null, id + ': posição inválida');
  }
  if (lugar.marcador_jogo === null) {
    tem(texto(lugar.motivo_marcador), id + ': motivo do marcador ausente');
  } else {
    const marcador = manual.find(m => m.nome === lugar.marcador_jogo?.nome);
    tem(marcador && coordenada(lugar.marcador_jogo.lat, lugar.marcador_jogo.lng) &&
      marcador.lat === lugar.marcador_jogo.lat && marcador.lng === lugar.marcador_jogo.lng, id + ': ponto do jogo não confere');
    tem(numero(lugar.marcador_jogo.distancia_km) &&
      distancia(lugar.marcador_jogo, lugar) === lugar.marcador_jogo.distancia_km, id + ': distância não confere');
  }
}
for (const nome of extraidos.keys()) tem(aliases.has(nome), 'lugar extraído ausente: ' + nome);
for (const nome of aliases) tem(extraidos.has(nome), 'alias sem referência na extração: ' + nome);
for (const marcador of manual) {
  if (extraidos.has(marcador.nome)) {
    tem(lugares.some(l => l.marcador_jogo?.nome === marcador.nome), 'marcador sem posição do jogo: ' + marcador.nome);
  }
}

const grupos = new Set();
for (const grupo of imagens) {
  const id = grupo.lugar;
  tem(ids.has(id) && !grupos.has(id), 'grupo de imagens inválido ou repetido: ' + id);
  grupos.add(id);
  tem(Array.isArray(grupo.candidatas) && grupo.candidatas.length <= 3, id + ': lista de candidatas inválida');
  tem(grupo.candidatas.length ? grupo.motivo_sem_candidata === null : texto(grupo.motivo_sem_candidata),
    id + ': falta motivo da lista vazia');
  const arquivos = new Set();
  for (const img of grupo.candidatas) {
    tem(img.lugar === id, id + ': referência da candidata incorreta');
    tem(url(img.pagina) && url(img.arquivo) && url(img.licenca_url) && data(img.lido_em), id + ': fonte de imagem inválida');
    tem(!arquivos.has(img.arquivo), id + ': arquivo duplicado');
    arquivos.add(img.arquivo);
    for (const campo of ['titulo','credito','licenca','mostra','motivo_nota','observacao','tamanho_fonte']) {
      tem(texto(img[campo]), id + ': campo inválido ' + campo);
    }
    tem(classes.has(img.classe) && ['livre', 'livre com condição'].includes(img.classe), id + ': licença inelegível');
    tem(inteiro(img.largura) && inteiro(img.altura), id + ': dimensões inválidas');
    tem(img.bytes === null ? texto(img.motivo_bytes) : inteiro(img.bytes) && img.motivo_bytes === null, id + ': tamanho inválido');
    tem(img.data_foto === null ? texto(img.motivo_data) :
      /^\d{4}(-\d{2})?(-\d{2})?$/.test(img.data_foto) && img.motivo_data === null, id + ': data inválida');
    tem(img.rotulos === null ? texto(img.motivo_rotulos) : texto(img.rotulos) && img.motivo_rotulos === null,
      id + ': rótulos inválidos');
    tem([1, 2, 3].includes(img.nota), id + ': nota inválida');
  }
}
for (const id of ids) tem(grupos.has(id), 'sem grupo de imagem: ' + id);

if (erros.length) {
  console.error(erros.join('\n'));
  process.exitCode = 1;
} else {
  const comPosicao = lugares.filter(l => l.lat !== null).length;
  const livres = imagens.filter(g => g.candidatas.some(i => i.classe === 'livre')).length;
  const apenasCondicao = imagens.filter(g => g.candidatas.length > 0 && g.candidatas.every(i => i.classe === 'livre com condição')).length;
  const semImagem = imagens.filter(g => g.candidatas.length === 0).length;
  const totalCandidatas = imagens.reduce((soma, grupo) => soma + grupo.candidatas.length, 0);
  console.log('Nomes extraídos por script:', extraidos.size);
  console.log('Lugares:', lugares.length, '| com posição:', comPosicao, '| sem posição:', lugares.length - comPosicao);
  console.log('Candidatas:', totalCandidatas, '| lugares com livre:', livres,
    '| só com condição:', apenasCondicao, '| sem candidata:', semImagem);
  console.log('| Marcador | Distância (km) |');
  console.log('|---|---:|');
  for (const lugar of lugares.filter(l => l.marcador_jogo).sort((a,b) => b.marcador_jogo.distancia_km-a.marcador_jogo.distancia_km)) {
    console.log('| ' + lugar.nome + ' | ' + lugar.marcador_jogo.distancia_km.toFixed(1).replace('.', ',') + ' |');
  }
  console.log('OK: nenhum erro');
}
