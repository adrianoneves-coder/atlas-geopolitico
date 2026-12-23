import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const ler = caminho => readFileSync(new URL(caminho, import.meta.url), 'utf8');
const lerJson = caminho => JSON.parse(ler(caminho));
const texto = valor => typeof valor === 'string' && valor.trim().length > 0;
const objeto = valor => valor !== null && typeof valor === 'object' && !Array.isArray(valor);
const tamanho = (valor, maximo) => texto(valor) && valor.length <= maximo;
const lista = (valor, minimo, maximo) =>
  Array.isArray(valor) && valor.length >= minimo && valor.length <= maximo;
const idValido = valor => texto(valor) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(valor);

const tiposFonte = ['oficial', 'governo estrangeiro', 'organismo internacional', 'empresa', 'imprensa'];
const tiposLeitura = ['página aberta', 'trecho de busca'];
const tiposUso = ['permitido', 'proibido', 'não diz', 'não conferido'];
const missoes = ['petroleo-2'];
const tiposTela = ['tocar-no-mapa', 'escolha', 'aconteceu', 'ordenar', 'palpite', 'animacao', 'comparar', 'conclusao', 'fala'];
const tiposSemOpcoes = ['tocar-no-mapa', 'animacao', 'comparar', 'fala'];

const erros = [];
function conferir(condicao, local, mensagem) {
  if (!condicao) erros.push(local + ': ' + mensagem);
  return Boolean(condicao);
}

function dataValida(valor) {
  if (!texto(valor) || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const data = new Date(valor);
  return Number.isFinite(data.getTime()) && data.toISOString().slice(0, 10) === valor;
}

function urlHttps(valor) {
  if (!texto(valor) || !valor.startsWith('https://') || /\s/.test(valor)) return false;
  try {
    const url = new URL(valor);
    return Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

function validarFonte(fonte, geradoEm, local) {
  if (!conferir(objeto(fonte), local, 'fonte precisa ser um objeto')) return;
  conferir(texto(fonte.nome), local, 'fonte.nome precisa ser texto');
  if (fonte.tipo === 'livro') {
    const l = fonte.livro;
    conferir(fonte.url === null && fonte.como_li === 'nota de leitura (extrato)', local, 'origem do livro inválida');
    conferir(texto(l?.titulo) && texto(l.autor) && Number.isInteger(l.edicao_ano) &&
      (texto(l.pagina) || Number.isInteger(l.pagina) && l.pagina > 0), local, 'referência de livro incompleta');
    return;
  }
  conferir(urlHttps(fonte.url), local, 'fonte.url precisa ser HTTPS');
  conferir(urlHttps(fonte.termos_url), local, 'fonte.termos_url precisa ser HTTPS');
  conferir(dataValida(fonte.lido_em) && fonte.lido_em <= geradoEm, local, 'fonte.lido_em inválida');
  conferir(tiposFonte.includes(fonte.tipo), local, 'fonte.tipo inválido');
  conferir(tiposLeitura.includes(fonte.como_li) || (fonte.nome.startsWith('IEA ') && /^página aberta pelo leitor web, .+/.test(fonte.como_li)), local, 'fonte.como_li inválido');
  conferir(tiposUso.includes(fonte.uso_comercial), local, 'fonte.uso_comercial inválido');
  if (fonte.trechos) conferir(fonte.trechos.every(t => tamanho(t, 300) && !t.includes('…')),
    local, 'trecho adicional inválido');
  conferir(tamanho(fonte.trecho, 300), local, 'fonte.trecho precisa ter de 1 a 300 caracteres');
}

function validarFicha(ficha, fatos) {
  if (!conferir(objeto(ficha), 'ficha', 'precisa ser um objeto')) return;
  conferir(dataValida(ficha.gerado_em), 'ficha', 'gerado_em inválida');
  conferir(lista(ficha.rotas, 0, 0), 'ficha', 'rotas precisa ser uma lista vazia nesta tarefa de fatos');
  if (!conferir(lista(ficha.fatos, 1, 20), 'ficha', 'esperados de 1 a 20 fatos')) return;
  for (const [indice, fato] of ficha.fatos.entries()) {
    const local = 'fatos[' + indice + ']';
    if (!conferir(objeto(fato), local, 'precisa ser um objeto')) continue;
    if (conferir(idValido(fato.id) && !Object.hasOwn(fatos, fato.id), local, 'id inválido ou repetido')) {
      fatos[fato.id] = fato;
    }
    conferir(missoes.includes(fato.missao), local, 'missao inválida');
    conferir(tamanho(fato.frase, 200), local, 'frase precisa ter de 1 a 200 caracteres');
    conferir(texto(fato.ano) && /^(?:\d{4}(?:-\d{4})?|s\/d)$/.test(fato.ano), local, 'ano inválido');
    if (fato.ano !== 's/d') {
      for (const ano of fato.ano.split('-')) conferir(fato.frase.includes(ano), local, 'ano ausente na frase: ' + ano);
    }
    if (fato.serie !== undefined) {
      const [inicio, fim] = fato.ano.split('-').map(Number);
      conferir(texto(fato.unidade) && lista(fato.serie, fim - inicio + 1, fim - inicio + 1) &&
        fato.serie.every((p, i) => p.ano === inicio + i && Number.isFinite(p.valor)),
        local, 'série anual incompleta ou fora de ordem');
    }
    if (fato.id === 'brent-anual') {
      conferir(fato.ano === '2010-2025' && lista(fato.serie, 16, 16) &&
        fato.valor === fato.serie.at(-1).valor, local, 'série do Brent incompleta');
    }
    if (fato.id === 'pagamentos-br') {
      conferir(lista(fato.distribuicao, 3, 3) && fato.distribuicao.every((p, i) =>
        p.ano === 2014 + i && Number.isFinite(p.royalties) && Number.isFinite(p.especial)),
        local, 'série de pagamentos inválida');
    }
    if (fato.complemento) {
      const c = fato.complemento;
      conferir(texto(c.nome) && urlHttps(c.url) && urlHttps(c.termos_url) && dataValida(c.lido_em) &&
        tamanho(c.trecho, 300) && tiposLeitura.includes(c.como_li), local, 'fonte complementar incompleta');
    }
    if (fato.livro) {
      const l = fato.livro;
      conferir(texto(l.titulo) && texto(l.autor) && Number.isInteger(l.edicao_ano) && texto(l.pagina) &&
        texto(l.ideia) && fato.obs.includes(l.titulo), local, 'referência complementar incompleta');
    }
    const qualitativo = fato.valor === null && fato.unidade === null;
    conferir(qualitativo || (Number.isFinite(fato.valor) && texto(fato.unidade)), local, 'valor e unidade precisam vir juntos');
    const obsValida = qualitativo || fato.ano === 's/d' ? texto(fato.obs) : typeof fato.obs === 'string';
    conferir(obsValida, local, 'obs precisa ser texto e explicar lacunas de data ou valor');
    if (fato.fonte?.tipo === 'livro') {
      const fim = Number(fato.ano?.split('-').at(-1));
      conferir(fim < 2015 || (qualitativo && fato.fonte.livro?.edicao_ano >= 2020),
        local, 'dado recente requer fonte pública');
    }
    validarFonte(fato.fonte, ficha.gerado_em, local);
  }
}

function validarApoio(item, fatos, local) {
  const ids = item.fatos;
  const comFatos = Array.isArray(ids) && ids.every(id => idValido(id) && Object.hasOwn(fatos, id));
  conferir(comFatos, local, 'fatos precisa listar IDs existentes');
  conferir(!comFatos || new Set(ids).size === ids.length, local, 'fatos repetidos');
  const comSimulacao = objeto(item.simulacao) && texto(item.simulacao.premissa);
  conferir(item.simulacao === null || comSimulacao, local, 'simulacao precisa ser nula ou ter premissa');
  conferir((comFatos && ids.length > 0) || comSimulacao, local, 'falta fato ou simulação com premissa');
}

function validarMapa(mapa, local) {
  if (!conferir(objeto(mapa), local, 'mapa precisa ser um objeto')) return;
  conferir(texto(mapa.lugar) && texto(mapa.mostra), local, 'mapa precisa ter lugar e mostra');
  conferir(Array.isArray(mapa.nomes), local, 'mapa.nomes precisa listar os rótulos');
  for (const nome of mapa.nomes ?? []) {
    conferir(texto(nome) || (texto(nome?.texto) && lista(nome.em, 2, 2) &&
      nome.em.every(Number.isFinite) && ['mar', 'regiao'].includes(nome.tipo)), local, 'rótulo inválido');
  }
}

// Valores da frase, do campo numérico e das séries. Datas e números no texto usam a escrita brasileira.
function numeros(s) {
  return (s.match(/\d+(?:\.\d{3})*(?:,\d+)?/g) ?? []).map(x => Number(x.replaceAll('.', '').replace(',', '.')));
}

function queda(inicial, final) {
  return Number((100 * (1 - final / inicial)).toFixed(1));
}

function validarNumeros(tela, fatos, local) {
  const aceitos = new Set();
  for (const id of tela.fatos) {
    const f = fatos[id];
    if (f.distribuicao) {
      for (const p of f.distribuicao) {
        aceitos.add(p.ano);
        for (const total of [p.royalties, p.especial]) aceitos.add(Number((total / 1e6).toFixed(2)));
      }
      aceitos.add(queda(f.distribuicao[0].royalties, f.distribuicao[2].royalties));
    } else if (f.serie) {
      for (const p of f.serie) {
        aceitos.add(p.ano);
        aceitos.add(p.valor);
        if (id === 'dolar-br') aceitos.add(Number(p.valor.toFixed(2)));
      }
    } else {
      for (const valor of numeros(f.frase)) aceitos.add(valor);
      if (Number.isFinite(f.valor)) aceitos.add(f.valor);
    }
  }
  if (tela.fatos.includes('brent-anual')) {
    const valor = ano => fatos['brent-anual'].serie.find(p => p.ano === ano).valor;
    aceitos.add(queda(valor(2014), valor(2015)));
    aceitos.add(queda(valor(2014), valor(2016)));
  }
  if (tela.simulacao) for (const v of numeros(tela.simulacao.premissa)) aceitos.add(v);
  for (const v of [...aceitos]) aceitos.add(Math.round(v));
  if (tela.fatos.includes('folga-novembro')) {
    for (const v of numeros(fatos['folga-novembro'].frase)) {
      if (v < 1) aceitos.add(Math.round(v * 1000));
    }
  }
  const campos = [tela.fala, tela.acao, tela.descoberta, tela.quando, tela.manchete, tela.frase, tela.botao,
    tela.se_errar, ...(tela.opcoes ?? []).flat(), ...(tela.mapa.estados ?? []).flatMap(e => [e.rotulo, e.texto])];
  if (tela.tipo === 'aconteceu') {
    const primeiro = fatos[tela.fatos[0]];
    for (const v of numeros(tela.quando + ' ' + tela.manchete)) {
      conferir(numeros(primeiro.frase).some(x => x === v || Math.round(x) === v), local, 'cartão fora do primeiro fato: ' + v);
    }
  }
  for (const v of numeros(campos.join(' '))) conferir(aceitos.has(v), local, 'número sem apoio: ' + v);
  const g = tela.grafico;
  if (!g) return;
  conferir(tela.fatos.includes(g.fato) && texto(g.titulo) && texto(g.unidade) &&
    ['antes', 'depois'].includes(g.quando), local, 'gráfico incompleto');
  for (const v of numeros(g.titulo + ' ' + g.unidade)) conferir(aceitos.has(v), local, 'escala sem fonte');
  const fonte = fatos[g.fato];
  conferir(g.fonte?.url === fonte.fonte.url && texto(g.fonte.nome) && g.fonte.ano &&
    !['comparar', 'animacao'].includes(tela.tipo), local, 'fonte ou tela do gráfico inválida');
  conferir(g.tipo === 'linha' && Array.isArray(fonte.serie) &&
    JSON.stringify(g.serie) === JSON.stringify(fonte.serie) && lista(g.destaques, 1, 3) &&
    g.destaques.every(p => texto(p.rotulo) && fonte.serie.some(d => d.ano === p.ano)),
    local, 'gráfico diferente da série ou destaque sem ano');
}

function validarSequencia(telas, local, fatos, emLicao) {
  conferir(!emLicao || telas.filter(t => t.tipo === 'aconteceu').length <= 2, local, 'mais de dois episódios');
  for (const [indice, tela] of telas.entries()) {
    const aqui = local + '[' + indice + ']';
    if (!conferir(objeto(tela), aqui, 'tela precisa ser um objeto')) continue;
    conferir(tiposTela.includes(tela.tipo), aqui, 'tipo de tela inválido');
    conferir(tela.quem === null || ['rumo', 'lia'].includes(tela.quem), aqui, 'quem inválido');
    conferir(tamanho(tela.fala, 140) || (tela.quem === null && tela.fala === null), aqui, 'fala inválida ou longa');
    conferir(texto(tela.acao) && texto(tela.descoberta), aqui, 'acao e descoberta precisam ser textos');
    conferir(tela.se_errar === null || texto(tela.se_errar), aqui, 'se_errar precisa ser texto ou nulo');
    if (tiposSemOpcoes.includes(tela.tipo)) {
      conferir(tela.opcoes === null && tela.certa === null, aqui, 'este tipo não usa opcoes nem certa');
    }
    if (tela.tipo === 'fala') {
      conferir(!emLicao && telas[indice - 1]?.tipo !== 'fala', aqui, 'fala só na cena e sem fala anterior');
    }
    if (tela.tipo === 'aconteceu') {
      conferir(tamanho(tela.quando, 40) && tamanho(tela.manchete, 90), aqui, 'cartão precisa de quando e manchete curta');
      conferir(Array.isArray(tela.fatos) && tela.fatos.length > 0 && tela.simulacao === null, aqui, 'cartão precisa de fato real');
    }
    if (tela.tipo === 'comparar') {
      conferir(lista(tela.mapa?.estados, 2, 2) && tela.mapa.estados.every(e => texto(e?.rotulo) && texto(e.texto)),
        aqui, 'esperados dois estados com rótulo e texto');
    }
    if (tela.tipo === 'conclusao') {
      conferir(texto(tela.frase) && lista(tela.opcoes, 1, 4) &&
        tela.opcoes.every(g => lista(g, 2, 4) && g.every(texto)), aqui, 'lacunas inválidas');
    } else if (!tiposSemOpcoes.includes(tela.tipo)) {
      conferir(lista(tela.opcoes, 2, 4) && tela.opcoes.every(texto), aqui, 'opções inválidas');
    }
    if ('botao' in tela) conferir(texto(tela.botao), aqui, 'botão inválido');
    if (tela.tipo === 'animacao') conferir(objeto(tela.mapa?.depois), aqui, 'falta efeito do toque');
    if (tela.tipo === 'fala') conferir(texto(tela.fala), aqui, 'fala vazia');
    if (tela.opcoes || tela.tipo === 'tocar-no-mapa') {
      conferir(tela.fala.trim().split(/\s+/).length <= 12 && !tela.fala.includes('\n'), aqui, 'pergunta longa');
      conferir((tela.opcoes ?? []).flat().every(s => s.trim().split(/\s+/).length <= 5), aqui, 'opção longa');
    }
    validarMapa(tela.mapa, aqui);
    validarApoio(tela, fatos, aqui);
    if (Array.isArray(tela.fatos) && tela.fatos.every(id => fatos[id])) validarNumeros(tela, fatos, aqui);
    if (emLicao && ['comparar', 'animacao'].includes(tela.tipo)) {
      const proxima = telas[indice + 1];
      conferir(proxima && !tiposSemOpcoes.includes(proxima.tipo) &&
        (proxima.fatos.some(id => tela.fatos.includes(id)) || (proxima.simulacao && tela.simulacao)),
      aqui, 'falta ação ligada à demonstração');
    }
  }
}

function validarRoteiro(dados, fatos) {
  if (!conferir(objeto(dados), 'quadros', 'precisa ser um objeto')) return;
  const { unidade, cadeia, licoes, cena } = dados;
  conferir(unidade?.id === 'petroleo-2-sobra-e-falta' && texto(unidade.pergunta) && texto(unidade.resposta_esperada), 'unidade', 'falta id, pergunta ou resposta esperada');
  conferir(tamanho(unidade?.abertura?.fala, 140), 'unidade.abertura', 'falta fala de até 140 caracteres');
  validarMapa(unidade?.abertura?.mapa, 'unidade.abertura');

  const elos = new Set();
  if (conferir(lista(cadeia, 4, 6), 'cadeia', 'esperados de quatro a seis elos')) {
    for (const [indice, elo] of cadeia.entries()) {
      const local = 'cadeia[' + indice + ']';
      if (!conferir(objeto(elo), local, 'elo precisa ser um objeto')) continue;
      conferir(elo.n === indice + 1 && texto(elo.elo), local, 'numeração ou descrição inválida');
      elos.add(elo.n);
      validarApoio(elo, fatos, local);
    }
  }

  const ids = new Set();
  const ensinados = new Set();
  if (conferir(lista(licoes, 4, 4), 'lições', 'esperadas quatro lições')) {
    for (const [indice, licao] of licoes.entries()) {
      const local = 'lições[' + indice + ']';
      if (!conferir(objeto(licao), local, 'lição precisa ser um objeto')) continue;
      conferir(licao.id === ['l1', 'l2', 'l3', 'brasil'][indice] && !ids.has(licao.id), local, 'id inválido ou repetido');
      ids.add(licao.id);
      conferir(texto(licao.titulo) && tamanho(licao.objetivo, 90), local, 'falta título ou objetivo curto');
      conferir(['geografia', 'história', 'economia'].includes(licao.disciplina), local, 'disciplina inválida');
      conferir(Number.isInteger(licao.duracao_segundos) && licao.duracao_segundos >= 60 &&
        licao.duracao_segundos <= 120, local, 'duração precisa ficar entre 60 e 120 segundos');
      const temElos = lista(licao.elos, 1, 2) && new Set(licao.elos).size === licao.elos.length;
      if (conferir(temElos && licao.elos.every(n => elos.has(n)), local, 'informe um ou dois elos da cadeia')) {
        for (const n of licao.elos) ensinados.add(n);
      }
      if (conferir(indice === 3 ? lista(licao.telas, 4, 6) : lista(licao.telas, 6, 9), local, 'quantidade de telas inválida')) {
        validarSequencia(licao.telas, local, fatos, true);
      }
    }
  }
  for (const n of elos) conferir(ensinados.has(n), 'cadeia', 'elo ' + n + ' não é ensinado');

  if (!conferir(objeto(cena), 'cena', 'precisa ser um objeto')) return;
  conferir(tamanho(cena.objetivo, 90), 'cena', 'falta objetivo curto');
  const temDesfecho = conferir(lista(cena.telas, 6, 10), 'cena.telas', 'esperadas de 6 a 10 telas');
  if (!conferir(objeto(cena.aberturas) && Object.keys(cena.aberturas).sort().join(',') === 'A,B',
    'cena.aberturas', 'esperadas as aberturas A e B')) return;
  conferir(lista(cena.aberturas.B, 0, 0), 'cena.B', 'deve estar vazia');
  if (temDesfecho && conferir(lista(cena.aberturas.A, 3, 5), 'cena.A', 'esperadas de 3 a 5 telas')) {
    validarSequencia([...cena.aberturas.A, ...cena.telas], 'cena', fatos, false);
  }
}

function validarControle(controle, ordem) {
  const enderecos = [...ordem.keys()];
  const cobradas = enderecos.filter(k => ['escolha', 'aconteceu', 'conclusao', 'ordenar', 'tocar-no-mapa'].includes(ordem.get(k).tipo));
  const faltantes = new Set(cobradas);
  conferir(Array.isArray(controle.perguntas), 'controle', 'perguntas inválidas');
  for (const { tela, responde_com: fontes } of controle.perguntas) {
    conferir(faltantes.delete(tela), tela, 'pergunta repetida ou inesperada');
    conferir(lista(fontes, 1, Infinity) && fontes.every(f =>
      f === 'unidade-anterior' || (ordem.has(f) && enderecos.indexOf(f) < enderecos.indexOf(tela))), tela, 'apoio ausente ou fora de ordem');
  }
  for (const k of faltantes) conferir(false, k, 'pergunta sem controle');
  const termos = new Set();
  conferir(lista(controle.palavras, 1, Infinity), 'controle', 'faltam palavras');
  for (const { palavra, definicao, explicacao, apresentada_em: onde } of controle.palavras) {
    conferir(texto(palavra) && texto(definicao) && ordem.has(onde), onde, 'palavra inválida');
    const termo = palavra.toLowerCase();
    conferir(!termos.has(termo), termo, 'palavra repetida');
    termos.add(termo);
    for (const [k, t] of ordem) {
      const antes = [t.fala, t.manchete, t.frase, ...(t.opcoes ?? []).flat()].join(' ').toLowerCase();
      if (k === onde) {
        const material = [t.fala, t.descoberta, ...(t.mapa.estados ?? []).flatMap(e => [e.rotulo, e.texto])].join(' ').toLowerCase();
        conferir(texto(explicacao) && explicacao.length >= 15 && material.includes(explicacao.toLowerCase()) &&
          !cobradas.includes(k), onde, 'falta explicação antes da pergunta: ' + termo);
        conferir(material.includes(termo), onde, 'não apresenta ' + termo);
        break;
      }
      conferir(![antes, t.descoberta, JSON.stringify(t.mapa.estados ?? [])].join(' ').toLowerCase().includes(termo), k, termo + ' antes de ' + onde);
    }
  }
  console.log(cobradas.length + ' perguntas com controle. ' + termos.size + ' palavras.');
}

// O livro confirmado fica em obs. A contagem principal cabe ao órgão que confirmou.
function validarMistura(telas, fatos, novos) {
  const ids = [...new Set(telas.flatMap(t => t.fatos))];
  const contagem = new Map();
  let recentes = 0, livros = 0;
  for (const id of ids) {
    const { fonte, ano, livro: referencia } = fatos[id];
    const livro = fonte.tipo === 'livro';
    const nome = livro ? fonte.livro.titulo : fonte.nome.split(/ — |,|\//)[0];
    contagem.set(nome, (contagem.get(nome) ?? 0) + 1);
    if (['oficial', 'governo estrangeiro', 'organismo internacional'].includes(fonte.tipo) &&
        Number(ano.split('-')[0]) >= 2024) recentes++;
    if (livro && fonte.livro.edicao_ano >= 2020) livros++;
    if (referencia?.edicao_ano >= 2020 && telas.some(t =>
      t.fatos.includes(id) && [t.fala, t.descoberta, t.manchete].some(s => s?.includes(referencia.ideia)))) livros++;
  }
  const eventos = telas.filter(t => t.tipo === 'aconteceu');
  const anos = eventos.map(t => Number(fatos[t.fatos[0]].ano.split('-')[0]));
  conferir(eventos.length >= 2 && anos.some(a => a > 0 && a < 2000) && anos.some(a => a >= 2020),
    'episódios', 'faltam cartões históricos ou recentes');
  conferir(recentes >= 3 && livros > 0, 'fontes', 'faltam dados públicos recentes ou livro de 2020 em diante');
  for (const [nome, n] of contagem) {
    console.log(nome + ' | ' + n + ' de ' + ids.length);
    conferir(n * 2 <= ids.length, nome, 'mais da metade dos fatos em tela');
  }
  const usados = ids.filter(id => novos.has(id)).length;
  console.log('Em tela: ' + usados + ' novos, ' + (ids.length - usados) + ' reaproveitados, ' +
    recentes + ' públicos desde 2024, ' + livros + ' com livro recente.');
}

function main() {
  const ficha = lerJson('./C-50-fatos.json');
  const dados = lerJson('./C-50-quadros.json');
  const controle = lerJson('./C-50-controle.json');
  const antigos = [34, 41, 43].flatMap(n => lerJson('./C-' + n + '-fatos.json').fatos);
  const fatos = Object.fromEntries(antigos.map(f => [f.id, f]));
  validarFicha(ficha, fatos);
  validarRoteiro(dados, fatos);
  if (!erros.length) {
    const base = '../../atlas/lab/unidade/';
    const ambiente = {};
    runInNewContext(ler(base + 'nucleo.js'), ambiente, { filename: 'nucleo.js' });
    const { lugares, paises } = lerJson(base + 'lugares.json');
    const revisao = ambiente.LabNucleo.validarUnidade(dados, { fatos, lugares, paises });
    erros.push(...revisao.erros);
    const ordem = new Map();
    const partes = [...dados.licoes, { id: 'cena-A', telas: dados.cena.aberturas.A },
      { id: 'cena', telas: dados.cena.telas }];
    for (const { id, telas } of partes) {
      telas.forEach((t, i) => ordem.set(id + '-' + (i + 1), t));
      console.log(id + ' (' + telas.length + ') | ' + tiposTela.map(tipo =>
        tipo + '=' + telas.filter(t => t.tipo === tipo).length).join(' '));
    }
    const escolhas = [...ordem.values()].filter(t => ['escolha', 'palpite', 'aconteceu'].includes(t.tipo));
    conferir(escolhas.filter(t => t.opcoes.length === 3).length * 3 >= escolhas.length * 2, 'opções',
      'ao menos dois terços das escolhas precisam de três opções');
    validarControle(controle, ordem);
    validarMistura([...ordem.values()], fatos, new Set(ficha.fatos.map(f => f.id)));
    console.log(ficha.fatos.length + ' novos no arquivo, ' +
      ficha.fatos.filter(f => f.fonte.tipo === 'livro').length + ' só pelo extrato, ' +
      ficha.fatos.filter(f => f.fonte.como_li === 'trecho de busca').length + ' só por busca.');
  }
  if (erros.length) {
    for (const erro of erros) console.error(erro);
    process.exitCode = 1;
  } else console.log('OK: nenhum erro');
}

try {
  main();
} catch (erro) {
  console.error('Falha ao validar a C-50: ' + erro.message);
  process.exitCode = 1;
}
