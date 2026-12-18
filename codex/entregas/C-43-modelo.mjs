import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const ler = nome => JSON.parse(readFileSync(new URL(nome, import.meta.url), 'utf8'));
const fatos = [...ler('./C-34-fatos.json').fatos, ...ler('./C-43-fatos.json').fatos];
const fatoPorId = new Map(fatos.map(fato => [fato.id, fato]));
const fato = (id, fatoId, texto) => ({
  id, texto, tipo: 'fato', fato_id: fatoId, valor: fatoPorId.get(fatoId).valor
});
const suposicao = (id, texto, valor, porque) => ({ id, texto, tipo: 'suposicao', valor, porque });

export const premissas = [
  fato('bomba', 'diesel-preco-base', 'Um litro de diesel S10 custava R$ 6,09 na semana de referência.'),
  fato('parcela-a', 'diesel-parcela-a', 'A parte de petróleo no litro custava R$ 2,97.'),
  fato('biodiesel', 'diesel-parcela-biodiesel', 'O biodiesel representava R$ 0,82 por litro.'),
  fato('icms', 'diesel-parcela-icms', 'O ICMS era cobrado por litro: R$ 1,17 na composição.'),
  fato('federal', 'diesel-parcela-federal', 'Os tributos federais eram cobrados por litro: R$ 0,32 na composição.'),
  fato('distribuicao', 'diesel-parcela-distribuicao', 'Distribuir e vender o combustível representava R$ 0,81 por litro.'),
  fato('brent', 'brent-base', 'O barril de Brent custava US$ 71,36 na semana de referência.'),
  fato('ptax', 'cambio-base', 'O dólar valia R$ 5,1495 no último dia útil daquela semana.'),
  fato('exporta-bruto', 'brasil-exporta-bruto', 'O Brasil exportou 637,3 milhões de barris de petróleo em 2024.'),
  fato('importa-bruto', 'brasil-importa-bruto', 'O Brasil importou 103,2 milhões de barris de petróleo em 2024.'),
  fato('importa-diesel', 'brasil-importa-diesel', 'O Brasil importou cerca de 14,3 milhões de m³ de diesel em 2024.'),
  fato('importa-derivados', 'brasil-importa-derivados', 'As importações de derivados somaram 34,4 milhões de m³ em 2024.'),
  fato('importacao-consumo', 'brasil-diesel-importacao-consumo', 'No BEN 2025, a importação bruta equivalia a 18,6% do consumo total de diesel em 2024.'),
  fato('rodovia', 'brasil-cargas-rodovia', 'Em 2015, o transporte rodoviário concentrava 61,1% da matriz de cargas.'),
  fato('ipca-alimento', 'ipca-alimentacao', 'Alimentação e bebidas pesavam 21,27% no IPCA de agosto de 2024.'),
  fato('ipca-combustivel', 'ipca-combustiveis', 'Combustíveis de veículos pesavam 6,22% no IPCA do mesmo mês.'),
  fato('conversao', 'conversao-volume', 'Cada metro cúbico equivale a cerca de 6,2898 barris em volume.'),
  suposicao('cambio-variacao', 'O real mais fraco aumenta o preço do dólar em 10%; o mais forte reduz em 10%.', 0.1,
    'Variações redondas para comparar três situações, sem previsão cambial.'),
  suposicao('repasse-total', 'No repasse total, toda a variação internacional em reais chega à parcela do diesel A.', 1,
    'Um extremo didático para mostrar o efeito máximo sob estas hipóteses.'),
  suposicao('repasse-parcial', 'No repasse parcial, metade da variação internacional em reais chega à parcela do diesel A.', 0.5,
    'Metade é um cenário ilustrativo entre os extremos, não uma estimativa observada.'),
  suposicao('repasse-nenhum', 'Sem repasse, a parcela do diesel A na bomba fica igual.', 0,
    'O outro extremo mostra que a cotação não determina automaticamente o preço interno.'),
  suposicao('outras-parcelas', 'Nesta conta, mistura, preço do biodiesel, distribuição, tributos por litro e outros custos ficam constantes.', true,
    'Isola o choque de petróleo e câmbio na parcela de origem mineral. Não representa novas medidas de governo nem mudanças dos demais custos.'),
  suposicao('diferenca-centavos', 'Preservamos a diferença entre o preço na bomba e a soma das parcelas, quando houver.', true,
    'Na base de fevereiro de 2026, a soma das parcelas da ANP é R$ 6,09, igual ao total observado. O resíduo é zero.'),
  suposicao('cotacao-proporcional', 'A parte mineral acompanha a variação percentual do Brent em reais antes do repasse.', 1,
    'Usamos o Brent como referência didática. O diesel refinado tem cotação própria e pode variar mais ou menos.'),
  suposicao('variacao-externa', 'Cada barril de bruto ou de derivado comercializado muda de preço em dólares pelo mesmo valor que o Brent.', 1,
    'Sem modelar os preços próprios e diferenciais dos vários derivados, usa-se o mesmo choque em US$/barril de volume apenas para ilustrar a ordem de grandeza.'),
  suposicao('volumes-fixos', 'O Brasil mantém por um ano os volumes anuais de 2024 e o choque de preço.', true,
    'Permite comparar a receita e o dispêndio externos em dólares por ano sem estimar reação de produção ou consumo.'),
  suposicao('regua-proporcao', 'Para comparar o passado, aproximamos a parcela mineral de cada preço inicial pela proporção observada em fevereiro de 2026.', true,
    'A composição inicial de 2026 é observada; usamos sua proporção nos episódios de 2022 e 2023 como aproximação. A régua não ajusta o modelo aos resultados observados.')
];

const valores = Object.fromEntries(premissas.map(p => [p.id, p.valor]));
const opcoesCambio = {
  igual: 0,
  'real-mais-fraco': valores['cambio-variacao'],
  'real-mais-forte': -valores['cambio-variacao']
};
const opcoesRepasse = {
  total: valores['repasse-total'],
  parcial: valores['repasse-parcial'],
  nenhum: valores['repasse-nenhum']
};

const arredondar = (valor, casas = 2) => {
  const unidade = 10 ** casas;
  const resultado = Math.sign(valor) * Math.round(Math.abs(valor) * unidade + 1e-9) / unidade;
  return resultado === 0 ? 0 : resultado;
};

// As parcelas estão em R$/litro de diesel B, já ponderadas pela mistura.
const composicao = {
  diesel_a: valores['parcela-a'],
  biodiesel: valores.biodiesel,
  icms: valores.icms,
  federal: valores.federal,
  distribuicao_revenda: valores.distribuicao
};
composicao.residuo = arredondar(valores.bomba - Object.values(composicao).reduce((a, b) => a + b, 0));

function impactoNoLitro(altaPct, variacaoCambio, precoInicial, parcelaMineral, brentInicial, cambioInicial) {
  const brentNovo = brentInicial * (1 + altaPct / 100);
  const cambioNovo = cambioInicial * (1 + variacaoCambio);
  const fator = (brentNovo * cambioNovo) / (brentInicial * cambioInicial);
  const choque = parcelaMineral * (fator - 1) * valores['cotacao-proporcional'];
  return {
    cotacao: {
      brent_inicial_usd: arredondar(brentInicial),
      brent_novo_usd: arredondar(brentNovo),
      cambio_inicial_brl_usd: arredondar(cambioInicial, 4),
      cambio_novo_brl_usd: arredondar(cambioNovo, 4),
      barril_inicial_brl: arredondar(brentInicial * cambioInicial),
      barril_novo_brl: arredondar(brentNovo * cambioNovo),
      variacao_barril_brl_pct: arredondar((fator - 1) * 100, 1)
    },
    choque_parcela_a_brl_l: arredondar(choque),
    repasses: Object.entries(opcoesRepasse).map(([repasse, fracao]) => {
      const variacao = choque * fracao;
      const precoFinal = precoInicial + variacao;
      return {
        repasse, fracao, parcela_a_inicial_brl_l: arredondar(parcelaMineral),
        variacao_parcela_a_brl_l: arredondar(variacao),
        parcela_a_final_brl_l: arredondar(parcelaMineral + variacao),
        demais_parcelas_brl_l: arredondar(precoInicial - parcelaMineral),
        diesel_inicial_brl_l: arredondar(precoInicial),
        diesel_final_brl_l: arredondar(precoFinal),
        diesel_variacao_brl_l: arredondar(variacao),
        diesel_variacao_pct: arredondar(100 * variacao / precoInicial, 1)
      };
    })
  };
}

function impactoNoComercio(altaPct) {
  const choque = valores.brent * altaPct / 100 * valores['variacao-externa'];
  const dieselBarris = valores['importa-diesel'] * valores.conversao;
  const outrosBarris = (valores['importa-derivados'] - valores['importa-diesel']) * valores.conversao;
  const linhas = [
    ['exportacao_bruto', valores['exporta-bruto']],
    ['importacao_bruto', valores['importa-bruto']],
    ['importacao_diesel', dieselBarris],
    ['importacao_outros_derivados', outrosBarris]
  ];
  const fluxos = Object.fromEntries(linhas.map(([id, volume]) => [id, {
    volume_milhoes_barris_ano: arredondar(volume, 1),
    acrescimo_bilhoes_usd_ano: arredondar(volume * choque / 1000, 1)
  }]));
  return {
    acrescimo_usd_barril: arredondar(choque),
    ...fluxos,
    importacao_derivados_total_bilhoes_usd_ano: arredondar((dieselBarris + outrosBarris) * choque / 1000, 1)
  };
}

function leituraDoCenario(altaPct, variacaoLitro) {
  const comercio = altaPct > 0
    ? 'O Brasil pode receber mais pelo petróleo que exporta e gastar mais importando bruto e derivados'
    : 'Os fluxos comerciais em dólares ficam iguais nesta conta';
  const pessoas = variacaoLitro > 0
    ? 'quem usa diesel enfrenta maior custo e pode haver pressão sobre frete e alimentos.'
    : variacaoLitro < 0
      ? 'quem usa diesel enfrenta menor custo e a pressão sobre o frete pode aliviar.'
      : 'o preço na bomba fica igual e esta conta não gera pressão adicional do diesel sobre o frete.';
  return comercio + '. ' + pessoas[0].toUpperCase() + pessoas.slice(1);
}

// Interface do jogo: alta de 0 a 100 e uma das três opções de câmbio.
// Devolve sempre as três hipóteses de repasse, sem indicar qual acontecerá.
export function simular(altaPct, cambio) {
  if (!Number.isFinite(altaPct) || altaPct < 0 || altaPct > 100) {
    throw new RangeError('A alta do barril precisa estar entre 0 e 100.');
  }
  if (!Object.hasOwn(opcoesCambio, cambio)) throw new RangeError('Opção de câmbio inválida.');
  const resultado = impactoNoLitro(altaPct, opcoesCambio[cambio], valores.bomba,
    valores['parcela-a'], valores.brent, valores.ptax);
  return {
    selo: 'simulação',
    alta_barril_pct: altaPct,
    cambio,
    ...resultado,
    repasses: resultado.repasses.map(item => ({
      ...item, leitura: leituraDoCenario(altaPct, item.diesel_variacao_brl_l)
    })),
    comercio: impactoNoComercio(altaPct)
  };
}

const urlBrent = 'https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?f=W&n=PET&s=RBRTE';
const urlPtax = 'https://api.bcb.gov.br/dados/serie/bcdata.sgs.1/dados?formato=json';
const episodios = [
  {
    titulo: 'Invasão em grande escala da Ucrânia pela Rússia',
    inicio: '2022-02-25', fim: '2022-03-25',
    brent: [99.36, 123.60], ptax: [5.1394, 4.7782], diesel: [5.651, 6.674],
    fontes: {
      brent: urlBrent,
      ptax: urlPtax + '&dataInicial=25/02/2022&dataFinal=25/03/2022',
      diesel_inicio: 'https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/arq-sintese-semanal/2022/fevereiro/sintese-de-precos-n-08-semana-20-a-26-02-22.pdf#page=8',
      diesel_fim: 'https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/arq-sintese-semanal/2022/marco/sintese-precos-n12.pdf#page=6',
      contexto: 'https://www.eia.gov/TodayinEnergy/detail.php?id=55020'
    },
    contexto: 'A ANP registra reajuste de diesel A em 11/03/2022 e zeragem do PIS/Cofins pela LC 192/2022 no mesmo mês. O câmbio também mudou.'
  },
  {
    titulo: 'Alta do Brent no terceiro trimestre de 2023',
    inicio: '2023-06-23', fim: '2023-09-22',
    brent: [75.26, 94.86], ptax: [4.7799, 4.9131], diesel: [5.05, 6.22],
    fontes: {
      brent: urlBrent,
      ptax: urlPtax + '&dataInicial=23/06/2023&dataFinal=22/09/2023',
      diesel_inicio: 'https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/arq-sintese-semanal/2023/junho/sintese-precos-n25.pdf#page=6',
      diesel_fim: 'https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/arq-sintese-semanal/2023/Setembro/sintese-precos-n38.pdf#page=6',
      contexto: 'https://agencia.petrobras.com.br/w/petrobras-reajusta-precos-de-gasolina-e-diesel-para-as-distribuidoras'
    },
    contexto: 'A Petrobras anunciou reajuste do diesel A de R$ 0,78/L a partir de 16/08/2023. A variação no preço do diesel pode diferir da do bruto.'
  },
  {
    titulo: 'Crise de Ormuz em 2026',
    inicio: '2026-02-27', fim: '2026-03-27',
    brent: [71.36, 111.24], ptax: [5.1495, 5.2376], diesel: [6.09, 7.57],
    fontes: {
      brent: urlBrent,
      ptax: urlPtax + '&dataInicial=27/02/2026&dataFinal=27/03/2026',
      diesel_inicio: 'https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/arq-sintese-semanal/2026/sintese-precos-09.pdf#page=7',
      diesel_fim: 'https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/arq-sintese-semanal/2026/sintese-precos-13.pdf#page=7',
      contexto: 'https://www.gov.br/mme/pt-br/assuntos/secretarias/petroleo-gas-natural-e-biocombustiveis/abastecimento-de-combustiveis/sala-de-monitoramento-do-abastecimento-marco-de-2026/documentos/nota-informativa-no-132026-dcdp-snpgb.pdf#page=2'
    },
    contexto: 'O MME registra a MP 1.340 de 12/03/2026, que autorizou a subvenção ao diesel rodoviário, e o Decreto 12.875 da mesma data, que reduziu PIS/Pasep e Cofins. Em 23/03 foi instituída a Sala de Situação para monitorar o abastecimento. A composição da ANP mostra tributos federais de R$ 0,32/L em fevereiro e R$ 0,02/L em março. A cotação do refinado e as demais parcelas também variaram; a conta não isola o efeito de cada medida.'
  }
];

function compararEpisodio(episodio) {
  const [b0, b1] = episodio.brent;
  const [c0, c1] = episodio.ptax;
  const [d0, d1] = episodio.diesel;
  const alta = 100 * (b1 / b0 - 1);
  const cambio = c1 / c0 - 1;
  const parteMineral = d0 * valores['parcela-a'] / valores.bomba;
  const resultado = impactoNoLitro(alta, cambio, d0, parteMineral, b0, c0);
  return {
    ...episodio, lido_em: '2026-12-17',
    selo: 'simulação com entradas históricas',
    janela: 'Brent: semana encerrada na sexta-feira; PTAX: sexta-feira; diesel ANP: semana encerrada no sábado seguinte.',
    alta_barril_pct: arredondar(alta, 1),
    variacao_ptax_pct: arredondar(cambio * 100, 1),
    diesel_observado_variacao_pct: arredondar(100 * (d1 / d0 - 1), 1),
    repasses: resultado.repasses.map(repasse => ({
      repasse: repasse.repasse, diesel_final_brl_l: repasse.diesel_final_brl_l,
      diesel_variacao_pct: repasse.diesel_variacao_pct,
      diferenca_observado_menos_simulado_brl_l: arredondar(d1 - repasse.diesel_final_brl_l)
    }))
  };
}

export function gerarModelo() {
  const altas = [10, 25, 50];
  const combinacoes = [];
  for (const alta of altas) {
    for (const cambio of Object.keys(opcoesCambio)) {
      const resultado = simular(alta, cambio);
      for (const repasse of resultado.repasses) {
        combinacoes.push({
          selo: resultado.selo, alta_barril_pct: alta, cambio,
          ...resultado.cotacao, choque_parcela_a_brl_l: resultado.choque_parcela_a_brl_l,
          ...repasse, comercio: resultado.comercio
        });
      }
    }
  }
  return {
    selo: 'simulação',
    base: 'Brasil, semana 22–28/02/2026; comércio exterior: 2024.',
    premissas,
    opcoes: { alta_barril_pct: { minimo: 0, maximo: 100, tabela: altas }, cambio: opcoesCambio, repasse: opcoesRepasse },
    composicao_brl_l: composicao,
    contas: [
      '1. Brent novo = Brent inicial × (1 + alta/100); dólar novo = dólar inicial × (1 + variação do câmbio).',
      '2. Cotação em reais = Brent em dólares × dólar em reais; fator = cotação nova / cotação inicial.',
      '3. Choque da parcela mineral = parcela A inicial × (fator − 1); variação na bomba = choque × fração de repasse.',
      '4. Diesel final = diesel inicial + variação na bomba. Biodiesel, tributos fixos por litro, distribuição e resíduo permanecem constantes neste cenário.',
      '5. Comércio = volume em milhões de barris × alta em US$/barril ÷ 1000, em bilhões de dólares por ano. Derivados: converter m³ em barris; outros = total menos diesel.',
      '6. Câmbio e repasse afetam o cenário em reais no Brasil. Os fluxos externos são em dólares e dependem somente do choque externo sob volume fixo.'
    ],
    arredondamento: 'Contas com valores de entrada sem arredondamento intermediário. Apresentação: litros e barril em duas casas; câmbio em quatro; porcentagens, milhões de barris e US$ bilhões em uma. Valores expostos arredondados podem diferir na última casa.',
    limites: 'Apenas sensibilidade. Não calcula saldo comercial completo, arrecadação, PIB, frete ou IPCA. O efeito em alimentos depende do transporte e de outras respostas de preços.',
    combinacoes,
    regua: episodios.map(compararEpisodio)
  };
}

export function serializarModelo() {
  return JSON.stringify(gerarModelo(), null, 2) + '\n';
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arquivo = new URL('./C-43-modelo.json', import.meta.url);
  const conteudo = serializarModelo();
  let anterior = '';
  try { anterior = readFileSync(arquivo, 'utf8').replace(/\r\n/g, '\n'); }
  catch (erro) { if (erro.code !== 'ENOENT') throw erro; }
  if (conteudo !== anterior) writeFileSync(arquivo, conteudo, 'utf8');
  console.log('Modelo: ' + gerarModelo().combinacoes.length + ' combinações; ' + gerarModelo().regua.length + ' episódios.');
}
