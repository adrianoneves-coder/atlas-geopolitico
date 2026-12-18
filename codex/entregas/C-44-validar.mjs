import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = resolve(aqui, '../..');
const ler = p => JSON.parse(readFileSync(p, 'utf8'));
const erros = [];
const verificar = (ok, detalhe) => { if (!ok) erros.push(detalhe); };
const texto = x => typeof x === 'string' && x.trim().length > 0;
const codigoISO = x => typeof x === 'string' && /^[A-Z]{2}$/.test(x);
const numero = (x, min, max) => Number.isFinite(x) && x >= min && x <= max;
const ponto = x => Array.isArray(x) && x.length === 2 &&
  numero(x[0], -180, 180) && numero(x[1], -90, 90);
const booleano = x => typeof x === 'boolean';
const chave = (id, ingles) => JSON.stringify([id, ingles]);

try {
  const dados = ler(resolve(aqui, 'C-44-nomes.json'));
  const topo = ler(resolve(raiz, 'atlas/lab/vendor/countries-50m.json'));
  const contexto = { window: {} };
  vm.runInNewContext(readFileSync(resolve(raiz, 'atlas/js/data.js'), 'utf8'), contexto);
  const atlas = new Map(contexto.window.ATLAS.paises.map(p => [p.a2, p.nome]));
  const esperados = new Set(topo.objects.countries.geometries.map(g =>
    chave(g.id ?? null, g.properties.name)));
  const { fontes, territorios, aguas, regioes } = dados;

  verificar(fontes && typeof fontes === 'object' && !Array.isArray(fontes), 'fontes: objeto esperado');
  for (const [id, f] of Object.entries(fontes)) {
    verificar(texto(f.tipo), id + ': tipo da fonte');
    verificar(texto(f.uso_comercial), id + ': condições de uso comercial');
    verificar(typeof f.lido_em === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f.lido_em) &&
      Number.isFinite(Date.parse(f.lido_em)), id + ': data de leitura');
    let urlValida = false;
    try { urlValida = new URL(f.url).protocol === 'https:'; } catch {}
    verificar(urlValida, id + ': endereço HTTPS');
  }

  function fonte(id, contexto) {
    verificar(texto(id) && Object.hasOwn(fontes, id), contexto + ': referência de fonte inválida');
  }

  function comuns(lista, nomeLista) {
    if (!Array.isArray(lista)) throw new Error(nomeLista + ': lista esperada');
    const nomes = new Set();
    for (const i of lista) {
      const local = nomeLista + '/' + i.nome;
      verificar(texto(i.nome), local + ': nome');
      const normalizado = texto(i.nome) ? i.nome.toLocaleLowerCase('pt-BR').normalize('NFC') : '';
      verificar(!nomes.has(normalizado), local + ': nome repetido');
      nomes.add(normalizado);
      verificar(ponto(i.ponto), local + ': ponto fora do intervalo');
      fonte(i.fonte_nome, local + '/nome');
      fonte(i.origem_ponto, local + '/ponto');
      verificar(texto(i.obs), local + ': observações ausentes');
      verificar(i.curto === null || (texto(i.curto) && i.curto.length <= 16), local + ': nome curto');
      if (i.curto !== null) fonte(i.fonte_curto, local + '/curto');
      else verificar(/forma curta/i.test(i.obs), local + ': motivo do nome curto nulo');
      for (const [campo, valor] of Object.entries(i)) {
        if (valor === null) verificar(texto(i.obs), local + ': nulo sem motivo em ' + campo);
      }
    }
  }

  comuns(territorios, 'territorios');
  comuns(aguas, 'aguas');
  comuns(regioes, 'regioes');
  const codigos = new Set();
  const geometrias = new Set();
  const ids = new Map();
  const classes = new Set(['pais', 'observador', 'territorio', 'disputado']);
  // Situações que o esquema da tarefa não cobre; estão descritas no relatório.
  const semClasse = new Set(['CK', 'NU', 'AQ']);
  for (const t of territorios) {
    const local = t.ingles;
    verificar(texto(t.ingles), 'Nome inglês vazio');
    verificar(t.id === null || (typeof t.id === 'string' && /^\d{3}$/.test(t.id)), local + ': id');
    const k = chave(t.id, t.ingles);
    verificar(esperados.has(k) && !geometrias.has(k), local + ': geometria inesperada ou repetida');
    geometrias.add(k);
    if (t.id !== null) ids.set(t.id, (ids.get(t.id) || 0) + 1);
    verificar(texto(t.codigo) && !codigos.has(t.codigo), local + ': código de referência repetido');
    codigos.add(t.codigo);
    verificar(t.iso2 === null || codigoISO(t.iso2), local + ': código ISO');
    verificar(t.iso2 === null || t.codigo === t.iso2, local + ': código ISO inconsistente');
    if (t.iso2 === null) verificar(/ISO/i.test(t.obs), local + ': ISO nulo sem explicação');
    if (t.id === null) verificar(/contorno não fornece id/i.test(t.obs), local + ': id nulo sem explicação');
    fonte(t.fonte_codigo, local + '/código');
    fonte(t.fonte_classe, local + '/classe');
    verificar(classes.has(t.classe) ||
      (t.classe === null && semClasse.has(t.iso2) && /classe pendente/i.test(t.obs)),
    local + ': classe inválida');
    verificar(t.classe === 'territorio' ? codigoISO(t.vinculo) : t.vinculo === null,
      local + ': vínculo da dependência');
    const nomeAtlas = atlas.get(t.iso2) ?? null;
    const mesmo = nomeAtlas === null ? null : nomeAtlas === t.nome;
    verificar(booleano(t.no_atlas) && t.no_atlas === (nomeAtlas !== null) &&
      t.nome_atlas === nomeAtlas && t.nome_igual_atlas === mesmo, local + ': comparação com Atlas incorreta');
  }
  for (const t of territorios) {
    if (t.vinculo !== null) verificar(codigos.has(t.vinculo), t.nome + ': país do vínculo desconhecido');
  }
  for (const k of esperados) verificar(geometrias.has(k), 'Geometria faltante: ' + k);
  verificar(territorios.length === esperados.size, 'Quantidade incompatível com o contorno');
  // O world-atlas 2.0.2 tem dois 036. A chave composta preserva ambos, sem inventar id.
  for (const [id, qtd] of ids) verificar(qtd === 1 || (id === '036' && qtd === 2 &&
    geometrias.has(chave('036', 'Australia')) && geometrias.has(chave('036', 'Ashmore and Cartier Is.'))),
  'id numérico repetido sem correspondência no contorno: ' + id);

  const classesAgua = new Set(['oceano', 'mar', 'golfo', 'estreito', 'canal']);
  const nomesAgua = new Set(aguas.map(x => x.nome));
  const minimas = [
    'Oceano Ártico', 'Oceano Atlântico', 'Oceano Pacífico', 'Oceano Índico', 'Oceano Antártico',
    'Mar Mediterrâneo', 'Mar Vermelho', 'Mar Arábico', 'Golfo Pérsico', 'Golfo de Omã', 'Golfo de Áden',
    'Mar Negro', 'Mar Cáspio', 'Mar do Sul da China', 'Mar da China Oriental', 'Mar do Japão', 'Baía de Bengala',
    'Mar do Norte', 'Mar Báltico', 'Mar do Caribe', 'Golfo do México', 'Golfo da Guiné',
    'Canal de Moçambique', 'Mar de Andamão', 'Estreito de Ormuz', 'Estreito de Malaca', 'Canal de Suez',
    'Bab el-Mandeb', 'Canal do Panamá', 'Bósforo', 'Estreito de Gibraltar', 'Estreito de Taiwan',
    'Estreito da Dinamarca', 'Canal da Mancha', 'Estreito de Bering', 'Estreito de Magalhães', 'Passagem de Drake',
  ];
  for (const nome of minimas) verificar(nomesAgua.has(nome), 'Água obrigatória ausente: ' + nome);
  for (const a of aguas) {
    verificar(classesAgua.has(a.classe), a.nome + ': classe inválida');
    verificar(ponto(a.ponto_fonte), a.nome + ': ponto publicado');
    fonte(a.fonte_ponto, a.nome + '/ponto publicado');
    fonte(a.origem_caixa, a.nome + '/caixa');
    verificar(booleano(a.ajustado), a.nome + ': indicador de ajuste');
    verificar(a.ponto_atlas === null || ponto(a.ponto_atlas), a.nome + ': posição do Atlas');
    verificar(Array.isArray(a.caixa) && a.caixa.length === 4 && ponto(a.caixa.slice(0, 2)) &&
      ponto(a.caixa.slice(2)) && a.caixa[0] <= a.ponto[0] && a.ponto[0] <= a.caixa[2] &&
      a.caixa[1] <= a.ponto[1] && a.ponto[1] <= a.caixa[3], a.nome + ': caixa não contém o ponto');
  }
  const regioesNecessarias = ['África', 'América', 'Ásia', 'Europa', 'Oceania', 'Antártida', 'Oriente Médio',
    'Sudeste Asiático', 'Chifre da África', 'Leste Europeu', 'Sahel', 'Cáucaso', 'Bálcãs', 'Ásia Central',
    'América Central', 'Caribe', 'Golfo da Guiné'];
  for (const nome of regioesNecessarias) verificar(regioes.some(r => r.nome === nome), 'Região ausente: ' + nome);
  for (const r of regioes) {
    verificar(booleano(r.convencao), r.nome + ': flag de convenção');
    fonte(r.fonte_composicao, r.nome + '/composição');
    verificar(Array.isArray(r.paises) && r.paises.length > 0, r.nome + ': composição vazia');
    const vistos = new Set();
    for (const c of r.paises) {
      verificar(codigos.has(c) && !vistos.has(c), r.nome + ': código inexistente ou repetido: ' + c);
      vistos.add(c);
    }
  }

  console.log(territorios.length + ' territórios, ' + aguas.length + ' águas, ' + regioes.length + ' regiões');
} catch (erro) {
  erros.push(erro.message);
}
if (erros.length) {
  erros.forEach(erro => console.error(erro));
  process.exitCode = 1;
} else {
  console.log('OK: nenhum erro');
}

