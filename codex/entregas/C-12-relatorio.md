# C-12 · O que passa em cada rota de comércio

## Fonte e recorte

O WITS do Banco Mundial fornece os totais e os grupos do UN Comtrade por declarante, parceiro e ano. As consultas de exportação e importação devolveram os 16 setores baseados no Sistema Harmonizado 1988/92, junto de outras classificações que se sobrepõem. O coletor usa os 16 setores e converte milhares para bilhões de US$. A base do Atlas usada para a lista foi a revisão `ce8a5e2`. Foram consultados apenas os anos das setas dessa revisão. Fontes lidas em 05/12/2026. [API WITS](https://wits.worldbank.org/witsapiintro.aspx) · [Setores WITS](https://wits.worldbank.org/Product-Metadata.aspx?lang=en) · [Metadados de comércio](https://wits.worldbank.org/CountryProfile/Metadata/en/Indicator/Trade) · [Base do Atlas](https://github.com/adrianoneves-coder/atlas-geopolitico/blob/ce8a5e2/atlas/js/data.js)

A prévia do UN Comtrade possibilita consultas sem chave, com limite de 500 linhas na interface. A API com limite ampliado requer conta e chave. O BACI publica arquivos CSV compactados sob licença Etalab 2.0, com valores harmonizados por fluxo. O próprio Banco Mundial documenta os arquivos da edição 202601. O portal do CEPII retornou HTTP 403 nesta leitura. O WITS já usa o mesmo recorte das setas e devolve setores prontos para os dois lados da declaração. Fontes lidas em 05/12/2026. [Prévia Comtrade](https://comtradeplus.un.org/en/trade-statistics?cmd=01) · [Acesso Comtrade](https://comtradeplus.un.org/TradeFlow?CommodityCodes=ALL) · [BACI no catálogo do Banco Mundial](https://reproducibility.worldbank.org/catalog/713)

O resultado reúne os cinco maiores setores por declaração, calcula as participações e agrega os demais setores em “Outros”. A política atual do UN Comtrade permite visualização pública gratuita e trata agregação e cálculo de participação como exemplos de transformação. O arquivo contém esse resultado e a referência da fonte, enquanto as respostas de coleta ficam no cache local. Política lida em 05/12/2026. [Política de reutilização do UN Comtrade](https://uncomtrade.org/docs/re-dissemination-of-data/)


**Cobertura.** 1.913 pares direcionais em 2021, 2022, 2023. 1.913 têm pelo menos uma declaração com grupos. 0 ficaram sem grupos em todas as visões. São 2.083 declarações distintas, das quais 2.083 com grupos, 0 sem grupos e 336 espelhos.

**Tempo medido da coleta do zero.** 453,9 s (7 min 34 s) para 288 consultas, com limite de duas chamadas simultâneas.

## Cinco pares do teste

As partes abaixo usam o total em precisão de origem. Valores da coluna Atlas em bilhões de US$. Consultas lidas em 05/12/2026.

| Rota | Declaração | Ano | Atlas | Grupos e participação | Fonte |
| --- | --- | ---: | ---: | --- | --- |
| Afeganistão → Paquistão | PK, importação (espelho) | 2023 | 0,691 | Produtos vegetais 40,76%, Combustíveis minerais 33,23%, Têxteis e vestuário 19,69%, Minerais 3,69%, Metais comuns 1,23%, Outros 1,4% | [WITS](https://wits.worldbank.org/API/V1/SDMX/V21/datasource/tradestats-trade/reporter/pak/year/2023/partner/all/product/all/indicator/MPRT-TRD-VL?format=JSON) |
| Brasil → China | BR, exportação | 2023 | 104 | Produtos vegetais 41,65%, Minerais 20,59%, Combustíveis minerais 19,27%, Produtos animais 7,98%, Madeira e papel 3,84%, Outros 6,68% | [WITS](https://wits.worldbank.org/API/V1/SDMX/V21/datasource/tradestats-trade/reporter/bra/year/2023/partner/all/product/all/indicator/XPRT-TRD-VL?format=JSON) |
| China → EUA | CN, exportação | 2023 | 501 | Máquinas e equipamentos elétricos 42,65%, Artigos diversos 19,35%, Têxteis e vestuário 9,06%, Metais comuns 5,63%, Plásticos e borracha 5,31%, Outros 18% | [WITS](https://wits.worldbank.org/API/V1/SDMX/V21/datasource/tradestats-trade/reporter/chn/year/2023/partner/all/product/all/indicator/XPRT-TRD-VL?format=JSON) |
| China → EUA | US, importação | 2023 | 448 | Máquinas e equipamentos elétricos 47,48%, Artigos diversos 18,04%, Têxteis e vestuário 6,42%, Metais comuns 5,47%, Plásticos e borracha 5,25%, Outros 17,34% | [WITS](https://wits.worldbank.org/API/V1/SDMX/V21/datasource/tradestats-trade/reporter/usa/year/2023/partner/all/product/all/indicator/MPRT-TRD-VL?format=JSON) |
| Alemanha → França | DE, exportação | 2023 | 130 | Máquinas e equipamentos elétricos 23,85%, Equipamentos de transporte 20,74%, Produtos químicos 11,68%, Metais comuns 8,89%, Artigos diversos 8,82%, Outros 26,02% | [WITS](https://wits.worldbank.org/API/V1/SDMX/V21/datasource/tradestats-trade/reporter/deu/year/2023/partner/all/product/all/indicator/XPRT-TRD-VL?format=JSON) |
| Alemanha → França | FR, importação | 2023 | 120 | Equipamentos de transporte 22,64%, Máquinas e equipamentos elétricos 22,63%, Produtos químicos 12,48%, Metais comuns 8,8%, Plásticos e borracha 7,44%, Outros 26,01% | [WITS](https://wits.worldbank.org/API/V1/SDMX/V21/datasource/tradestats-trade/reporter/fra/year/2023/partner/all/product/all/indicator/MPRT-TRD-VL?format=JSON) |
| Nigéria → Índia | NG, exportação | 2023 | 5,45 | Combustíveis minerais 93,55%, Produtos vegetais 5,44%, Metais comuns 0,57%, Couros e peles 0,31%, Plásticos e borracha 0,05%, Outros 0,08% | [WITS](https://wits.worldbank.org/API/V1/SDMX/V21/datasource/tradestats-trade/reporter/nga/year/2023/partner/all/product/all/indicator/XPRT-TRD-VL?format=JSON) |

## Total e soma dos setores

Nenhuma declaração com grupos ficou fora da tolerância de 2% em relação ao total do Atlas.

## Declarações, lacunas e integração

- O mesmo sentido pode aparecer em vários lugares no Atlas com totais diferentes. Quando todas as visões usam a mesma declaração, o registro fica direto em `pares`. Quando há valores declarados por lados diferentes, `declaracoes` guarda cada variante com `visoes`, `declarante`, `lado`, `ano` e `total`. A A-40 deve usar a visão da seta. A decisão sobre como explicar a diferença ao leitor fica para a integração.
- O espelho usa o lado e o ano de quem realmente declarou. Os metadados do WITS indicam exportação FOB e importação CIF. Uma seta ausente fica fora do levantamento.
- O catálogo setorial do WITS não discrimina um grupo separado de mercadoria confidencial. “Artigos diversos” conserva o setor publicado. Uma diferença entre setores e total permanece identificada em `observacao`, sem redistribuição. Em coletas futuras, `basePct` registra a base das participações. Se só a soma dos setores permitir fechar 100%, `pctTotalAtlas` também informa a participação sobre o total exibido.
- As exportações declaradas por Hong Kong, Países Baixos e Singapura têm observação sobre reexportações. As metodologias nacionais incluem esses bens no total e a consulta WITS por setor não isola a parcela. Fontes lidas em 05/12/2026. [Hong Kong](https://www.censtatd.gov.hk/en/data/stat_report/product/B8XX0025/att/B8XX00252024XXXXE0100.pdf#page=77) · [Países Baixos](https://www.cbs.nl/en-gb/background/2005/47/exports) · [Singapura](https://www.singstat.gov.sg/find-data/explore-data-themes/trade-investment/merchandise-trade/our-data-explained)

## Como conferir

1. Rode `node codex/entregas/C-12-coletar.mjs --refresh` para preencher o cache e gerar os dados. Com o cache preenchido, `node codex/entregas/C-12-coletar.mjs --offline` reproduz o arquivo sem rede. Com esse cache completo, a execução padrão e a offline produziram o mesmo hash. Sem atualização explícita, o coletor aborta antes de gravar se faltarem respostas válidas para mais de 2% dos lotes, tolerando ao menos um lote.
2. Rode `node codex/entregas/C-12-validar.mjs`, `node atlas/tools/check-data.mjs` e `node --check` nos dois arquivos de script da tarefa.
3. Para conferir os lados da declaração, abra as consultas da tabela. O Codex conferiu onze declarações diretamente no WITS e, em revisão por outro modelo (GPT-6.1 Sol), verificou os grupos das 2.083 declarações contra o cache, o ano, o sentido, o espelho e a reprodução offline. A orquestradora Claude fez uma conferência independente da composição no WITS nas duas declarações China → EUA, no espelho Afeganistão → Paquistão e nas rotas África do Sul → China e Chile → China. A conferência foi registrada em 05/12/2026. A dúvida sobre percentuais foi tratada registrando a base da divisão.
4. A execução mensal no GitHub e a apresentação no painel da rota ficam para a A-40.
