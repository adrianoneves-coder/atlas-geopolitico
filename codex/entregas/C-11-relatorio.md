# C-11 · Dados mais recentes de Brasil, EUA, China e Europa

Retrato de 05/12/2026 com 149 valores entre 150 observações de países. O agregado da zona do euro tem cinco valores adicionais. O catálogo documenta as fontes e os critérios de leitura. O coletor usa Node e guarda as respostas em `atlas/data/cache/recentes/`. A A-35 pode ligar os indicadores aos perfis usando o código do país e as referências do catálogo.

## Brasil, EUA, China e zona do euro

As fontes vinculadas nas tabelas foram consultadas em 05/12/2026. A última coluna vem da base do Atlas na `main`, lida na mesma data. O PIB recente mede crescimento real sobre o mesmo trimestre do ano anterior. O anual do Atlas mede o tamanho nominal da economia em dólares. Para inflação, dívida e desemprego, a definição e a janela também podem mudar. A base de países do Atlas não tem um agregado anual da zona do euro.

| Local | Indicador | Mais recente | Período | Fonte recente | Atlas (2025) |
| --- | --- | ---: | --- | --- | ---: |
| Brasil | Juros | 13,75% | 04/11/2026 | [BCB · Copom e SGS 432](https://www.bcb.gov.br/controleinflacao/historicotaxasjuros) | 15% |
| Brasil | Inflação | 4,63% | out/2026 | [IBGE · IPCA](https://sidra.ibge.gov.br/tabela/7060) | 5% |
| Brasil | Desemprego | 5,1% | trimestre móvel até out/2026 | [IBGE · PNAD Contínua](https://sidra.ibge.gov.br/tabela/6381) | 6% |
| Brasil | PIB | 1,1% | 3º tri/2026 | [IBGE · Contas Nacionais Trimestrais](https://sidra.ibge.gov.br/tabela/5932) | US$ 2.280 bi |
| Brasil | Dívida | 83,70% do PIB | out/2026 | [BCB · SGS 13762](https://dadosabertos.bcb.gov.br/dataset/13762-divida-bruta-do-governo-geral--pib---metodologia-utilizada-a-partir-de-2008) | 93,3% do PIB |
| EUA | Juros | 4% (faixa de 3,75% a 4%) | 28/10/2026 | [Fed · FOMC](https://www.federalreserve.gov/newsevents/pressreleases/monetary20261028a.htm) | 3,63% |
| EUA | Inflação | 3,74% | set/2026 | [BLS · CPI-U via FRED](https://fred.stlouisfed.org/series/CPIAUCNS) | 2,7% |
| EUA | Desemprego | 4,0% | nov/2026 | [BLS · desemprego via FRED](https://fred.stlouisfed.org/series/UNRATE) | 4,3% |
| EUA | PIB | 2,29% | 3º tri/2026 | [BEA · PIB real via FRED](https://fred.stlouisfed.org/series/GDPC1) | US$ 30.770 bi |
| EUA | Dívida federal | 121,19% do PIB | 2º tri/2026 | [Fed de St. Louis · Tesouro e BEA](https://fred.stlouisfed.org/series/GFDEGDQ188S) | 124,4% do PIB |
| China | Juros | 3% | 20/11/2026 | [PBOC/CFETS · LPR de um ano](https://www.chinamoney.com.cn/ags/ms/cm-u-bk-currency/LprHis?showLatest=Y) | 3% |
| China | Inflação | 0,7% | out/2026 | [NBS · CPI](https://www.stats.gov.cn/english/PressRelease/202611/t20261111_1965808.html) | 0% |
| China | Desemprego urbano | 5,1% | out/2026 | [NBS · pesquisa urbana](https://www.stats.gov.cn/english/PressRelease/202611/t20261116_1965843.html) | 5,1% |
| China | PIB | 4,5% | 3º tri/2026 | [NBS · PIB trimestral](https://www.stats.gov.cn/english/PressRelease/202610/t20261021_1965671.html) | US$ 19.500 bi |
| China | Crédito ao governo geral | 101,1% do PIB | 1º tri/2026 | [BIS · crédito ao governo geral](https://data.bis.org/topics/TOTAL_CREDIT/BIS%2CWS_TC%2C2.0/Q.CN.G.A.N.770.A) | 98,6% do PIB |
| Zona do euro | Juros | 2,50% | 29/10/2026 | [BCE · facilidade de depósito](https://www.ecb.europa.eu/press/pr/date/2026/html/ecb.mp261029~9a493adf17.en.html) | — |
| Zona do euro | Inflação | 3,7% (prévia) | nov/2026 | [Eurostat · HICP](https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_minr/default/table) | — |
| Zona do euro | Desemprego | 6,6% | out/2026 | [Eurostat · desemprego mensal](https://ec.europa.eu/eurostat/databrowser/view/une_rt_m/default/table) | — |
| Zona do euro | PIB | 1,3% | 3º tri/2026 | [Eurostat · PIB real com ajuste sazonal e de calendário](https://ec.europa.eu/eurostat/databrowser/view/namq_10_gdp/default/table) | — |
| Zona do euro | Dívida | 88,8% do PIB | 2º tri/2026 | [Eurostat · dívida pública trimestral](https://ec.europa.eu/eurostat/databrowser/view/gov_10q_ggdebt/default/table) | — |

## Cobertura na União Europeia

| Indicador | Países com valor | Lacuna |
| --- | ---: | --- |
| Juros | 26/27 | Polônia |
| Inflação | 27/27 | — |
| Desemprego | 27/27 | — |
| PIB | 27/27 | — |
| Dívida | 27/27 | — |

O validador calcula essas contagens a partir do JSON. A decisão registrada no P-0008 mantém Malta na coleta e permite somente o código `MT` fora da base do Atlas. A exceção perde efeito assim que o país entrar na base. A composição do agregado e o uso da taxa do BCE para os membros do euro foram conferidos no portal da União Europeia, lido em 05/12/2026. [Países da UE](https://european-union.europa.eu/principles-countries-history/eu-countries_en)

## Defasagem e critérios de leitura

- **Brasil.** A meta é anunciada pelo Copom. A taxa efetiva anualizada depende das operações do dia útil. Em 04/12/2026, a meta era 13,75% e a efetiva 13,65%. IPCA, PNAD e dívida saem após o mês de referência. O PIB sai após o trimestre. [Histórico do Copom](https://www.bcb.gov.br/controleinflacao/historicotaxasjuros) · [SGS 1178](https://api.bcb.gov.br/dados/serie/bcdata.sgs.1178/dados/ultimos/20?formato=json)
- **EUA.** O Fed publica a faixa no dia da decisão. CPI-U e desemprego saem no mês seguinte. O PIB é publicado após o trimestre e passa por revisões. A razão da dívida depende do saldo federal e do PIB nominal. A dívida federal bruta inclui dívida em poder do público e títulos em contas do próprio governo. O BLS ficou sem a base de outubro de 2025 para o CPI-U de outubro de 2026. O coletor recua para setembro. [Nota do BLS](https://www.bls.gov/cpi/notices/2026/12m-changes-202610.htm) · [PIB do BEA](https://www.bea.gov/news/2026/gdp-second-estimate-and-corporate-profits-3rd-quarter-2026/)
- **China.** A LPR tem divulgação mensal e corresponde ao instrumento da série `CN` do BIS. Desde 02/11/2026, a recompra reversa de sete dias é leiloada a preços múltiplos. A taxa de 1,25% citada no relatório do banco central era da operação de um dia na mudança do regime. O NBS divulga os dados mensais no mês seguinte e o PIB após o trimestre. A pesquisa de desemprego cobre a área urbana. A série trimestral do BIS para crédito ao governo geral chegou ao primeiro trimestre na data da leitura. A tabela pública do Ministério das Finanças consultada cobre a dívida central. [Metodologia BIS](https://www.bis.org/pages/statistics/cbpol-doc.pdf) · [Relatório do PBOC](https://cif.mofcom.gov.cn/cif/html/upload/20261123141508627_2026%E5%B9%B4%E7%AC%AC%E4%B8%89%E5%AD%A3%E5%BA%A6%E4%B8%AD%E5%9B%BD%E8%B4%A7%E5%B8%81%E6%94%BF%E7%AD%96%E6%89%A7%E8%A1%8C%E6%8A%A5%E5%91%8A.pdf) · [Ministério das Finanças](https://yss.mof.gov.cn/2026zyczys/202603/t20260324_3986006.htm)
- **UE.** Os bancos centrais divulgam as taxas conforme seus calendários. A série `XM` do BIS usa a facilidade de depósito do BCE. O Eurostat publica a prévia de inflação no fim do mês para parte das geografias e completa a divulgação no mês seguinte. O último desemprego costuma sair no mês seguinte. O PIB e a dívida saem após o trimestre, com publicação mais tardia para dívida. As marcas da fonte, como `e` para estimativa e `p` para provisório, acompanham os valores já medidos ou estimados para períodos encerrados. Os países usam PIB sem ajuste sazonal. O agregado do euro usa PIB com ajuste sazonal e de calendário, como na divulgação do Eurostat. [Calendário do Eurostat](https://ec.europa.eu/eurostat/web/main/news/euro-indicators/release-calendar) · [Divulgação do PIB da zona do euro](https://ec.europa.eu/eurostat/en/web/products-euro-indicators/w/2-30102026-ap)

## Bloqueios e limites

- **Polônia.** O site do banco central devolveu uma página de proteção anti-robô. O BIS ofereceu a observação diária da taxa, sem a data da reunião que a decidiu. O indicador ficou `null` com o motivo. [Banco central da Polônia](https://nbp.pl/en/monetary-policy/mpc-decisions/interest-rates/) · [Série diária do BIS](https://stats.bis.org/api/v2/data/dataflow/BIS/WS_CBPOL/1.0/D.PL?lastNObservations=1&format=csv)
- Os CSVs do FRED deram acesso sem chave aos dados dos EUA. Na China, o coletor leu os comunicados públicos do NBS e a série do CFETS. Zero valores vieram de trechos de busca.
- Reino Unido, Suíça, Noruega e comércio exterior ficaram fora desta entrega. A coleta cobriu os países e indicadores obrigatórios antes da integração A-35.
- Os trechos que leem comunicados dependem da estrutura das páginas. Uma alteração de formato pode gerar `null` com motivo até o leitor ser atualizado.

## Como conferir

1. Rode `node codex/entregas/C-11-coletar.mjs --refresh` para coletar e armazenar as respostas. Com o cache preenchido, `node codex/entregas/C-11-coletar.mjs --offline` reproduz o retrato sem rede. A data registrada acompanha a resposta em cache.
2. Rode `node codex/entregas/C-11-validar.mjs` para conferir cobertura, faixas, códigos de país, datas e referências às fontes.
3. Rode `node atlas/tools/check-data.mjs` para conferir a base do Atlas.

A revisão independente do Codex (GPT‑6.1 Sol) conferiu a meta Selic, a faixa do Fed, os indicadores de inflação, desemprego e PIB da China e a taxa de depósito do BCE diretamente nas fontes. A revisão encontrou uma falha de data em valores nulos reproduzidos do cache. A correção preserva a data da resposta que foi lida.
