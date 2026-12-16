# C-36 · Medir o que o Atlas usa do UN Comtrade e do Energy Institute

A contagem usa a [revisão 33e08c1 da main](https://github.com/adrianoneves-coder/atlas-geopolitico/tree/33e08c11c65d76d5471de797360094b489bb6a61), cujo pacote foi gerado em 07/12/2026 e contém 173 países. Fontes externas lidas entre 15 e 16/12/2026, horário de Brasília. Os números medidos estão em [C-36-contagens.json](C-36-contagens.json). O levantamento subsidia a decisão do dono sobre uma eventual versão paga.

## Comtrade e Banco Mundial

As consultas WITS usam `https://wits.worldbank.org/API/V1/SDMX/V21/datasource/tradestats-trade/reporter/{declarante}/year/{ano}/partner/{parceiro}/product/{produto}/indicator/{indicador}?format=JSON`. Cada observação é um valor em milhares de dólares para declarante × parceiro × grupo de produto × lado × ano. `WLD` é o total contra o mundo. “Registro WITS original” neste relatório significa uma observação copiada tal como o WITS a fornece, ainda que a observação já seja um agregado do intermediário e que o Atlas converta unidade ou arredonde. A correspondência com os registros elementares da ONU ficou sem confirmação. [API WITS](https://wits.worldbank.org/witsapiintro.aspx) · [Coletor bilateral e WDI](https://github.com/adrianoneves-coder/atlas-geopolitico/blob/33e08c1/atlas/tools/build-data.mjs) · [Coletor de produtos](https://github.com/adrianoneves-coder/atlas-geopolitico/blob/33e08c1/atlas/tools/produtos.mjs)

| Pedido | Como a coleta escolhe a consulta | O que guarda | Pedidos reconstruídos | Observações baixadas, estimativa |
|---|---|---|---:|---:|
| `all/Total/XPRT-TRD-VL` | Tenta 2024, 2023, 2022 e 2021 por país, até a primeira resposta com linha válida | Uma linha numérica por parceiro, inclusive agregados e mundo quando presentes | 415 | 33.840 = 144 × 235 |
| `all/Total/MPRT-TRD-VL` | Mesmo declarante e ano selecionado na exportação | Uma linha numérica por parceiro, inclusive agregados e mundo quando presentes | 144 | 33.840 = 144 × 235 |
| `wld/all/XPRT-TRD-VL` | Mesmo declarante e ano selecionado na exportação | Todos os grupos numéricos retornados para o mundo. O perfil usa os 16 setores do coletor | 144 | 4.176 = 144 × 29 |
| `all/all/{XPRT-TRD-VL ou MPRT-TRD-VL}` | Um lote por declarante, lado e ano das setas, já deduplicado por lote | Até 16 setores e o total por parceiro. Outros agrupamentos e lacunas são descartados | 288 | 1.658.880 = 288 × 5.760 |
| **Total WITS** | Inclui lotes em que a mesma observação pode aparecer mais de uma vez | **1.019.664** observações guardadas estimadas, com repetições | **991** | **1.730.736** |

A partir de `ano.parc`, o script identificou 136 declarantes em 2023, cinco em 2022 e três em 2021. Os 29 restantes esgotam a busca. Das 415 consultas de exportação bilateral reconstruídas, 271 ficam vazias nessa reconstrução. Os números contam consultas lógicas, sem retentativas HTTP. Na consulta ampla, a projeção usa os 5.760 valores numéricos observados no caso de referência (equivalentes a 235 parceiros × 29 produtos × a ocupação da resposta). O cache desse tipo guardaria cerca de 947.808 valores, ou 288 lotes × 3.291 valores aceitos na amostra. As outras três famílias mantêm as linhas numéricas que o coletor bilateral extrai. Uma única exportação de grande porte é uma referência de escala. A densidade real varia por declarante, ano, parceiro e lado. As projeções somam respostas e incluem sobreposição entre famílias, como o total por parceiro que também vem em `all/all`. O volume real e a deduplicação da base de coleta ficaram sem medição nesta cópia. [Resposta de referência do WITS](https://wits.worldbank.org/API/V1/SDMX/V21/datasource/tradestats-trade/reporter/bra/year/2023/partner/all/product/all/indicator/XPRT-TRD-VL?format=JSON)

Foram feitas duas sondagens de dados ao WITS para entender o formato. A de exportação do Brasil em 2024 retornou `NoRecordsFound`. A de 2023 trouxe 235 parceiros, 29 códigos de produto, 5.760 observações numéricas e 3.291 observações aceitas pelo filtro da coleta de produtos. Uma sondagem de uma linha no WDI para `fuelx` esgotou o tempo. A coleta completa ficou fora da rodada. O comando `node codex/entregas/C-36-medir.mjs --cache` informa arquivos esperados, arquivos presentes e observações distintas nos arquivos locais lidos, inclusive quando o cache está incompleto. No cache do WITS, a chave é declarante × parceiro × produto × lado × ano. O comando mede o que foi preservado após o filtro do coletor. O volume bruto das respostas descartadas não fica no cache.

O WDI usa `https://api.worldbank.org/v2/country/all/indicator/{indicador}?format=json&mrnev=1&per_page=400&page={página}`. Pede o último valor não vazio por economia ou agregado por indicador, percorre as páginas e guarda identificador ISO, ano e valor. Para os dois percentuais de combustível, a estimativa de escala é de até 592 linhas WDI no total, ou cerca de 296 economias e agregados do catálogo × uma observação × dois indicadores. A mesma conta dá até 592 linhas para os dois totais de bens. As quantidades exatas de linhas válidas que voltaram e que foram guardadas dependem da resposta ou do cache. Os percentuais são indicadores agregados do WDI que citam Comtrade, WITS e estimativas do Banco Mundial. O Atlas baixa zero linhas elementares do Comtrade por essa API. Os totais de bens do WDI são da OMC. [Catálogo de economias WDI](https://api.worldbank.org/v2/country?format=json&per_page=1) · [Percentual exportado, TX.VAL.FUEL.ZS.UN](https://data.worldbank.org/indicator/TX.VAL.FUEL.ZS.UN) · [Percentual importado, TM.VAL.FUEL.ZS.UN](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/TM.VAL.FUEL.ZS.UN) · [Total exportado, TX.VAL.MRCH.CD.WT](https://data.worldbank.org/indicator/TX.VAL.MRCH.CD.WT) · [Total importado, TM.VAL.MRCH.CD.WT](https://data.worldbank.org/indicator/TM.VAL.MRCH.CD.WT)

### Valores no pacote distribuído

| Campo | Cópias de valores WITS no pacote | Cálculos e demais valores |
|---|---:|---|
| `prod` | 720 valores de setores exportados para o mundo | 720 percentuais. Valor do setor dividido pela soma dos setores positivos entre os 16 grupos, vezes 100. A soma antecede o corte dos cinco maiores |
| `parcExp` | 1.032 valores bilaterais | 864 percentuais. Exportação declarada para o parceiro dividida pela exportação declarada ao mundo, vezes 100, no mesmo ano |
| `parcImp` | 1.032 valores bilaterais e 854 declarações complementares em `x.v` | 168 percentuais no nível da rota e 854 em `x.pct`. Mesma fórmula de exportação, usando a declaração do exportador. No espelho, o valor principal pode vir do parceiro que declarou |
| `fluxos` | 70 valores bilaterais | 70 percentuais pela mesma fórmula de exportação |
| `produtos.d` | 10.122 valores de setores por declaração | 10.122 percentuais e 1.959 somas “Outros”. Cada percentual é setor dividido pelo total WITS da declaração quando esse total está a até 1% da soma setorial, ou pela soma setorial nos outros casos. “Outros” soma os setores positivos abaixo dos cinco maiores. A divisão só entra se a soma setorial estiver a até 2% do valor da rota |
| `comb.x`, `comb.m` | 0 cópias diretas | 140 estimativas de exportação e 141 de importação. Total de bens em US$ bi × percentual WDI de combustíveis ÷ 100, com diferença máxima de dois anos entre os insumos |
| `comb.xPct`, `comb.mPct` | 0 cópias diretas | 281 percentuais provenientes dos dois indicadores já calculados pelo WDI, arredondados a uma casa. O WDI incorpora estimativas próprias |
| `comb.saldo` | 0 cópias diretas | 140 saldos. Exportação estimada menos importação estimada, antes do arredondamento das parcelas. `ano.comb` acompanha o menor ano dos percentuais usados, inclusive onde só um lado está disponível |
| `exp`, `imp` | Até quatro totais mundo WITS possíveis, além dos valores identificados | Prioridade ao WDI/OMC. Na falta dele, usa o total mundial WITS de quem declara. Sem declaração, o código soma os fluxos espelho quando disponíveis. Há seis valores distribuídos em países com marca de espelho. A marca é por país. A origem por valor desses casos não está registrada no pacote |

São **13.830 ocorrências identificadas**, correspondentes a **13.609 observações WITS distintas identificadas**. As 2.988 ocorrências bilaterais representam 2.767 observações distintas. A deduplicação usa direção, lado declarante e ano, incluindo `x.v`. Exportação e importação para a mesma seta preservam declarações distintas. Os 720 setores nacionais são exportações ao mundo e os 10.122 setores das rotas são por parceiro. Até dois totais mundo WITS candidatos entram no saldo atual, nos dois lados da Palestina. O ano coincide com o da declaração WITS. Sem o cache WDI da fotografia, a coincidência não resolve a origem.

### Três cenários contra o limite de 100 mil

A orientação da ONU usa **menos de 100 mil registros originais na base de redistribuição** de um relatório ou painel pago. A regra conta a base toda, inclusive o que a tela não exibe. A ONU trata transformação substancial separadamente e cita agregações e indicadores analíticos como exemplos. Arredondamento e conversão de formato preservam o registro para essa contagem. [Orientação do UN Comtrade](https://uncomtrade.org/docs/re-dissemination-of-data/) · [Ficha da C-35, PR 102](https://github.com/adrianoneves-coder/atlas-geopolitico/blob/d687857b8c189a4aa21f7cc2a0b7ff16c4b19c1e/codex/entregas/C-35-licencas.json)

| Cenário | WITS original distribuído no recorte | Base que alimenta o recorte e comparação |
|---|---|---|
| Atlas inteiro | 13.609 observações distintas identificadas, mais até quatro totais mundo de origem indeterminada. A parte identificada fica abaixo de 100 mil | A coleta completa tem estimativa de 1.019.664 observações guardadas com repetições. Só os 288 lotes distintos de produtos projetam 947.808, acima de 100 mil nessa hipótese. A média real necessária para alcançar 100 mil nesses lotes é de cerca de 348 observações por lote. Falta medir a base e estabelecer qual armazenamento integra a redistribuição |
| Só o que o jogo usa, em pacote hipotético recortado | 700 valores WITS dos cinco setores dos 140 países elegíveis ao país do dia, mantendo as linhas usadas como insumo das pistas. A parte identificada fica abaixo de 100 mil | Estimativa de 4.060 observações das consultas de setores ao mundo, 140 × 29. Dessas consultas o cálculo usa até 2.240 linhas setoriais, 140 × 16. Os saldos usam 280 percentuais já agregados do WDI e até dois totais mundo WITS adicionais, pendentes de confirmação |
| Só a trilha 1, em pacote hipotético recortado da trilha vigente | 0 cópias diretas identificadas. A missão consome 140 saldos calculados | 280 percentuais agregados WDI como insumo e até dois totais mundo WITS, pendentes de confirmação. O uso direto estimado fica abaixo de 100 mil. A base elementar subjacente aos percentuais publicados pelo WDI não é entregue ao Atlas |

A pista mostra até três nomes e percentuais de setores por país. Os valores monetários dos cinco setores contam na base hipotética porque as linhas completas servem de insumo. O jogo publicado carrega `../js/data.js` inteiro, inclusive ao abrir a trilha. Portanto os dois recortes hipotéticos mantêm hoje a mesma base distribuída do Atlas inteiro. O recorte da trilha usa o roteiro em produção, `petroleo-1.json`. As propostas da C-34 ainda em PR e a missão local de demonstração ficam fora do cenário. [Entrada do jogo](https://github.com/adrianoneves-coder/atlas-geopolitico/blob/33e08c1/atlas/jogo/index.html) · [País do dia](https://github.com/adrianoneves-coder/atlas-geopolitico/blob/33e08c1/atlas/jogo/dia.js) · [Missão vigente](https://github.com/adrianoneves-coder/atlas-geopolitico/blob/33e08c1/atlas/jogo/missoes/petroleo-1.json)

## Energy Institute e outras fontes de energia

A unidade da contagem é um valor numérico distribuído por país, série e ano. Os anos, indicadores de valor antigo e nomes na matriz foram contados como metadados e não somados aos valores. `en.og` conta uma vez por país, mesmo usando insumos de dois anos. O coletor usa os nomes do CSV antigo do OWID. O catálogo mais novo documenta a migração para outra metodologia, outras colunas e a edição de 2026 do EI. O dicionário com as colunas antigas indica **EI 2025**, com dados que chegam a 2024. [Dicionário das colunas usadas](https://raw.githubusercontent.com/owid/energy-data/master/owid-energy-codebook.csv) · [Histórico de versões do OWID](https://ourworldindata.org/datasets/energy/owid-energy) · [Statistical Review 2025](https://www.energyinst.org/__data/assets/pdf_file/0007/1658077/Statistical-Review-of-World-Energy.pdf)

| Campo | Coluna do OWID e transformação no Atlas | Valores | Fonte e edição |
|---|---|---:|---|
| `en.oil.p` | `oil_production` em TWh ÷ 11,63 | 91 | 50 EI 2025, observados em 2024. 41 Shift Data Portal, série de 2019, observados em 2016 |
| `en.gas.p` | `gas_production` em TWh ÷ 11,63 | 83 | 48 EI 2025 e 35 Shift 2019, mesmos anos de observação |
| `en.coal.p` | `coal_production` em TWh ÷ 11,63 | 80 | 34 EI 2025 e 46 Shift 2019, mesmos anos de observação |
| `en.oil.c` | `oil_consumption` em TWh ÷ 11,63 | 77 | EI 2025, observados em 2024 |
| `en.gas.c` | `gas_consumption` em TWh ÷ 11,63 | 77 | EI 2025, observados em 2024 |
| `en.coal.c` | `coal_consumption` em TWh ÷ 11,63 | 77 | EI 2025, observados em 2024 |
| `en.oil.mundo`, `en.gas.mundo`, `en.coal.mundo` | Mesmas três colunas de produção, país dividido pelo mundo no mesmo ano, vezes 100 | 50, 48, 34 | EI 2025. Os denominadores mundiais são insumos e não saem separados |
| `en.og` | Soma de `oil_production` e `gas_production` dividida pela soma de `oil_consumption` e `gas_consumption`, depois da conversão e do arredondamento dos quatro insumos | 77 | 35 só EI 2025 e 42 EI 2025 combinado com Shift 2019 |
| `en.elec.twh` | `electricity_generation` | 171 | Ember 2026 (Global/Europe) ou EI 2025. Dos 171, 88 têm ano de observação de 2025 e foram atribuídos a Ember pelo ano |
| `en.elec.limpa` | `low_carbon_share_elec`. Se faltar, soma as parcelas calculadas das fontes que não são petróleo, gás ou carvão | 171 | Mesmo grupo de fontes e divisão por ano da geração total. O pacote não indica quando o coletor usou a soma |
| `en.elec.mix` | Cada coluna abaixo dividida por `electricity_generation`, vezes 100. Publica a parcela arredondada a partir de 0,5% | 785 | Ember 2026 (Global/Europe) ou EI 2025. São 506 parcelas atribuídas a Ember pelo ano de 2025 |
| `en.pc` | `energy_per_capita`, arredondado | 172 | O dicionário lista EIA, International Energy Data 2025, e EI 2025, com população OWID 2024. Não consegui identificar a origem de cada valor de energia. O dicionário lista os fornecedores por coluna e o pacote guarda só valor e ano |

| Fonte na matriz | Coluna OWID | Parcelas |
|---|---|---:|
| Carvão | `coal_electricity` | 72 |
| Gás natural | `gas_electricity` | 107 |
| Derivados de petróleo | `oil_electricity` | 132 |
| Nuclear | `nuclear_electricity` | 32 |
| Hidrelétrica | `hydro_electricity` | 137 |
| Eólica | `wind_electricity` | 85 |
| Solar | `solar_electricity` | 128 |
| Biomassa e outras renováveis | `other_renewable_electricity` | 92 |

`pAno` e `cAno` acompanham as colunas fósseis, `pVelho` sinaliza a produção anterior ao corte, `ogVelho` acompanha a razão com insumo antigo, `elec.ano` acompanha a matriz e `pcAno` acompanha a série por pessoa. Os nomes da matriz vêm da tabela do Atlas. Para 445 valores elétricos de 2022 a 2024, não consegui identificar a origem por célula. O dicionário admite Ember e EI nessas colunas. Mesmo onde o ano identifica Ember, não consegui identificar a edição global ou europeia por célula. [Dicionário OWID](https://raw.githubusercontent.com/owid/energy-data/master/owid-energy-codebook.csv) · [Ember](https://ember-energy.org/data/yearly-electricity-data/)

| Origem | Valores de energia distribuídos |
|---|---:|
| Só EI 2025 identificado, incluindo os cálculos do Atlas | 530, dos quais 363 de produção ou consumo, 132 parcelas mundiais e 35 razões |
| EI 2025 com Shift 2019 | 42 razões |
| Só Shift 2019 identificado | 122 |
| Ember 2026 inferido pelo ano de observação | 682 |
| Ember 2026 ou EI 2025, sem origem por célula | 445 |
| EIA 2025 ou EI 2025 com população OWID 2024, sem origem por célula | 172 |
| **Total** | **1.993** |

O dicionário não atribui à S&P nenhuma das colunas usadas. O relatório EI 2025 credita S&P em tabelas de preços, comércio de GNL e produção de biocombustíveis. O Atlas não busca essas tabelas diretamente e não foi possível descartar contribuições indiretas em indicadores compostos por célula. A edição 2025 exige autorização para reprodução extensa de tabelas ou gráficos e ressalva os dados oriundos da S&P. O guia de 2026 descreve reúso amplo com atribuição. Ficou sem confirmação o alcance desse guia sobre a edição de 2025 usada aqui, assim como o que seria considerado reprodução extensa para o conjunto de 530 valores atribuídos exclusivamente ao EI, os 42 derivados com Shift e os 617 de origem mista ou incerta que podem incluir EI. [EI 2025, termos e ressalva](https://www.energyinst.org/__data/assets/pdf_file/0007/1658077/Statistical-Review-of-World-Energy.pdf#page=75) · [EI 2026, guia](https://www.energyinst.org/__data/assets/pdf_file/0005/1848245/2609-SR-USER-GUIDE31c.pdf#page=16)

## Como conferir

1. Rode `node codex/entregas/C-36-medir.mjs`. Compare o JSON gerado com o versionado usando `git diff -- codex/entregas/C-36-contagens.json`.
2. Rode `node codex/entregas/C-36-medir.mjs --cache` em uma cópia que já tenha a coleta da mesma fotografia. Confira os arquivos faltantes antes de usar o total reportado. O comando não faz consultas nem grava arquivos.
3. Rode `node --check codex/entregas/C-36-medir.mjs` e `node atlas/tools/check-data.mjs`. O verificador terminou com “OK: nenhum erro” e avisou sobre a ausência do cache de cobertura. A entrega não altera a interface, portanto a validação desta rodada foi feita por script.
