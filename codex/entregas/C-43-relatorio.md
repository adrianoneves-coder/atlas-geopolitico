# C-43 · Do barril ao diesel

## O modelo em poucas linhas

- A base é a semana de 22 a 28/02/2026. A ANP publicou a composição dessa semana; o diesel S10 custava R$ 6,09/L, como no roteiro de Ormuz, e a parcela mineral era R$ 2,97/L.
- O Brent sobe em dólares. O câmbio transforma essa variação em reais. Um real forte pode compensar uma alta pequena do barril.
- Só a parcela mineral acompanha essa variação no exercício. As demais parcelas permanecem nos valores da base.
- A política de preços depende de decisões de empresas e de governo. A simulação sempre mostra três hipóteses: todo o choque, metade ou nenhum repasse.
- A exportação de petróleo bruto pode trazer mais dólares ao Brasil, enquanto as importações de diesel, outros derivados e bruto ficam mais caras.
- Se o diesel encarecer, quem abastece sente o custo e pode haver pressão no frete e no preço dos alimentos. A conta não prevê a inflação.

## Premissas e fontes

**Fatos.** Valores lidos em 17/12/2026. Cada entrada abaixo tem sua ficha e endereço em C-43-fatos.json ou C-34-fatos.json. O complemento P-0033 usa a janela da C-41 (PR 119), com Brent semanal para manter a mesma metodologia dos três episódios.

- **ANP, fevereiro de 2026:** na composição de R$ 6,09/L, R$ 2,97 são do diesel A já ponderado pela mistura, R$ 0,82 do biodiesel, R$ 1,17 do ICMS, R$ 0,32 dos tributos federais e R$ 0,81 da distribuição e revenda. O quadro soma R$ 6,09. A nota 8 identifica a mistura de 85% diesel A e 15% biodiesel. As notas 9 e 10 descrevem tributos com valores por litro (PIS/Pasep e Cofins por componente e ICMS ad rem). O modelo mantém os tributos da base por litro. [Síntese Semanal 09/2026, p. 6 e notas finais](https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/arq-sintese-semanal/2026/sintese-precos-09.pdf#page=7)
- **EIA e BCB:** Brent médio de US$ 71,36/barril na semana encerrada em 27/02/2026 e PTAX de venda de R$ 5,1495 naquele dia. [EIA, série semanal](https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?f=W&n=PET&s=RBRTE) · [BCB, série 1](https://api.bcb.gov.br/dados/serie/bcdata.sgs.1/dados?formato=json&dataInicial=27/02/2026&dataFinal=27/03/2026)
- **ANP, volumes de 2024:** 637,3 milhões de barris de bruto exportados e 103,2 milhões importados. Reutilizamos da C-34 os 34,4 milhões de m³ de derivados importados, dos quais cerca de 14,3 milhões são diesel. Para outros derivados, subtraímos a parcela do diesel do total. [Anuário 2025, seção 2.16 e 2.17](https://www.gov.br/anp/pt-br/centrais-de-conteudo/publicacoes/anuario-estatistico/arquivos-anuario-estatistico-2025/secao-2/secao-2_revsci.pdf#page=17)
- **ANP, conversão:** 6,2898 barris por m³ de líquido, conversão volumétrica. [Metodologia de preço de referência de petróleo de julho/2024](https://www.gov.br/anp/pt-br/assuntos/royalties-e-outras-participacoes/arq-royalties/prp/mc/2024/metodologia-calculo-petroleo-07.pdf#page=2)
- **EPE, 2024:** a importação bruta na série de diesel total equivale a 18,6% do consumo total, calculada como 12.819 / 68.761 mil m³. É uma razão entre fluxos, não rastreamento dos litros consumidos. [BEN 2025, tabela 2.19](https://www.epe.gov.br/sites-pt/publicacoes-dados-abertos/publicacoes/PublicacoesArquivos/publicacao-885/topico-771/Relat%C3%B3rio%20Final_BEN%202025.pdf#page=54)
- **IBGE/CNT, 2015:** 61,1% da matriz de transporte de cargas era rodoviária. É um ponto de referência histórico. [Brasil em Números 2016, gráfico 15.1](https://www.ibge.gov.br/biblioteca/visualizacao/periodicos/2/bn_2016_n24_art16.pdf#page=14)
- **IBGE, agosto de 2024:** alimentação e bebidas pesavam 21,27% no IPCA e combustíveis de veículos 6,22%. Os pesos dão contexto à cesta das famílias. [SIDRA, tabela 7060, peso mensal](https://api.sidra.ibge.gov.br/values/t/7060/n1/1/v/66/p/202408/c315/7170,7656/d/v66%202)

**Suposições.** Todas estão registradas com justificativa nas premissas do JSON.

- Dólar igual, 10% mais caro ou 10% mais barato em reais. Variações redondas para comparar as escolhas.
- Repasse de 100%, 50% ou 0%. São três hipóteses de sensibilidade, sem escolher uma como provável.
- Mantemos preço e fração do biodiesel, distribuição e revenda, tributos por litro e os demais custos. Isolamos a pressão externa na parcela de diesel mineral.
- A soma das parcelas da ANP e o preço observado na base de fevereiro de 2026 coincidem. O modelo preservaria eventual resíduo de arredondamento, que nesta base vale zero.
- A parcela mineral reage proporcionalmente à variação do Brent convertido em reais. O diesel refinado tem cotação própria e o fator é uma aproximação.
- Para o comércio, aplicamos a mesma diferença em US$/barril de Brent a cada barril de bruto e derivado. Uma aproximação da ordem de grandeza, pois os produtos têm preços diferentes.
- Mantemos os volumes anuais de 2024 e supomos que o choque dure um ano inteiro. As contas em dólares independem do câmbio brasileiro e do repasse na bomba.
- Na comparação histórica, usamos a proporção mineral de fevereiro de 2026. Ela é observada no episódio de Ormuz e aproximada para os episódios de 2022 e 2023, sem calibrar a conta aos preços finais.

## Resultados para o tocador

**SIMULAÇÃO.** Preço final do diesel S10 em R$/litro. Base de R$ 6,09. Cada linha contém as três hipóteses de repasse, portanto a tabela abaixo reúne todas as 27 combinações.

| Alta Brent | Dólar em R$ | Todo | Metade | Nenhum |
|---:|---|---:|---:|---:|
| 10% | igual | 6,39 | 6,24 | 6,09 |
| 10% | +10% | 6,71 | 6,40 | 6,09 |
| 10% | −10% | 6,06 | 6,08 | 6,09 |
| 25% | igual | 6,83 | 6,46 | 6,09 |
| 25% | +10% | 7,20 | 6,65 | 6,09 |
| 25% | −10% | 6,46 | 6,28 | 6,09 |
| 50% | igual | 7,58 | 6,83 | 6,09 |
| 50% | +10% | 8,02 | 7,06 | 6,09 |
| 50% | −10% | 7,13 | 6,61 | 6,09 |

Exemplo (Brent +25%, dólar +10%, repasse total): o barril em reais aumenta por um fator de 1,25 × 1,10 = 1,375. A parcela mineral cresce 37,5% de R$ 2,97, cerca de R$ 1,11. O litro final sobe de R$ 6,09 a R$ 7,20; no repasse parcial chega a R$ 6,65, e sem repasse permanece R$ 6,09. Se o dólar ficar 10% mais barato e o Brent subir 10%, o fator será 0,99, que permite uma pequena queda no preço interno, caso haja repasse.

**SIMULAÇÃO.** Acréscimos em bilhões de US$ por ano, mantendo os volumes. Esses resultados são os mesmos para os três câmbios e os três repasses. Despesas e receitas são fluxos brutos separados.

| Alta | Bruto vendido | Bruto comprado | Diesel comprado | Outros derivados comprados |
|---:|---:|---:|---:|---:|
| 10% | +4,5 | +0,7 | +0,6 | +0,9 |
| 25% | +11,4 | +1,8 | +1,6 | +2,3 |
| 50% | +22,7 | +3,7 | +3,2 | +4,5 |

No cenário de +25%, a diferença é US$ 17,84 por barril. Aproximadamente 637,3 milhões de barris exportados × US$ 17,84 ≈ US$ 11,4 bilhões a mais de receita anual bruta. O diesel importado corresponde a cerca de 89,9 milhões de barris de volume (14,3 × 6,2898) e acrescenta cerca de US$ 1,6 bilhão ao gasto bruto anual. O modelo registra também os outros derivados e o bruto importado. Contas internas preservam a precisão das entradas. Apresentação de valores por litro e barril em centavos, dólar com quatro casas, comércio e variações percentuais com uma casa. Valores expostos podem diferir na última casa.

## Régua histórica

Comparação das semanas encerradas nas sextas-feiras no Brent e no câmbio com as semanas de revenda encerradas no sábado seguinte na ANP. Rodamos a mesma conta de sensibilidade com as variações efetivamente observadas do Brent e da PTAX, aplicando a proporção mineral da base ao preço inicial histórico. Essa substituição é explícita e não muda as três opções do jogo.

### 25/02 a 25/03/2022 · Invasão em grande escala da Ucrânia pela Rússia

- Brent: US$ 99,36 → 123,60 (+24,4%). PTAX: R$ 5,1394 → 4,7782 (−7,0%).
- Diesel S10 observado: R$ 5,651 (20–26/02) → R$ 6,674 (20–26/03), alta de 18,1%.
- **Simulação:** repasse total R$ 6,08 (+7,6%); parcial R$ 5,87 (+3,8%); nenhum R$ 5,65. O observado supera a simulação total por cerca de R$ 0,59/L.
- O real se valorizou e amorteceria parte do choque. A ANP registra reajuste do diesel A em 11/03 (24,8% na média dos pontos de entrega da Petrobras) e desoneração federal do diesel pela LC 192 no mesmo mês. A simulação não reflete esses movimentos de política de preço e tributação, nem o prêmio do diesel refinado sobre o bruto.

Fontes lidas em 17/12/2026: [EIA, série semanal](https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?f=W&n=PET&s=RBRTE), [BCB, PTAX](https://api.bcb.gov.br/dados/serie/bcdata.sgs.1/dados?formato=json&dataInicial=25/02/2022&dataFinal=25/03/2022), [ANP nº 8/2022, p. 8](https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/arq-sintese-semanal/2022/fevereiro/sintese-de-precos-n-08-semana-20-a-26-02-22.pdf#page=8), [ANP nº 12/2022, p. 6](https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/arq-sintese-semanal/2022/marco/sintese-precos-n12.pdf#page=6), [EIA, contexto do choque](https://www.eia.gov/TodayinEnergy/detail.php?id=55020).

### 23/06 a 22/09/2023 · Alta do barril no terceiro trimestre

- Brent: US$ 75,26 → 94,86 (+26,0%). PTAX: R$ 4,7799 → 4,9131 (+2,8%).
- Diesel S10 observado: R$ 5,05 (18–24/06) → R$ 6,22 (17–23/09), alta de 23,2%.
- **Simulação:** repasse total R$ 5,78 (+14,4%), parcial R$ 5,41 (+7,2%), nenhum R$ 5,05. O observado supera a simulação total por R$ 0,44/L.
- O dólar mais caro amplificou o choque em reais. A Petrobras anunciou alta de R$ 0,78/L do diesel A a partir de 16/08. Mudanças de tributos, mistura, transporte, preço internacional do produto refinado e composição daquele período também podem explicar diferenças. A conta não mede quanto cada um contribuiu.

Fontes lidas em 17/12/2026: [EIA, série semanal](https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?f=W&n=PET&s=RBRTE), [BCB, PTAX](https://api.bcb.gov.br/dados/serie/bcdata.sgs.1/dados?formato=json&dataInicial=23/06/2023&dataFinal=22/09/2023), [ANP nº 25/2023](https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/arq-sintese-semanal/2023/junho/sintese-precos-n25.pdf#page=6), [ANP nº 38/2023](https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/arq-sintese-semanal/2023/Setembro/sintese-precos-n38.pdf#page=6), [Petrobras, comunicado de 15/08/2023](https://agencia.petrobras.com.br/w/petrobras-reajusta-precos-de-gasolina-e-diesel-para-as-distribuidoras).

### 27/02 a 27/03/2026 · Crise de Ormuz

- Brent médio semanal: US$ 71,36 → 111,24 (+55,9%). PTAX: R$ 5,1495 → 5,2376 (+1,7%). O roteiro usa o Brent diário de US$ 71,32 em 27/02; aqui usamos a média semanal para comparar os três episódios com a mesma metodologia.
- Diesel S10 observado: R$ 6,09 (22–28/02) → R$ 7,57 (22–28/03), alta de 24,3%.
- **Simulação:** repasse total R$ 7,83 (+28,6%); parcial R$ 6,96 (+14,3%); nenhum R$ 6,09. O observado fica R$ 0,26/L abaixo do repasse total e R$ 0,61/L acima do parcial.
- A Nota 13/2026 do MME registra a MP 1.340 de 12/03, que autorizou subvenção ao diesel rodoviário, a redução de PIS/Pasep e Cofins pelo Decreto 12.875 do mesmo dia e a instituição da Sala de Situação para monitoramento em 23/03. A ANP publica tributos federais de R$ 0,32/L em fevereiro e R$ 0,02/L em março. A conta conserva os tributos de fevereiro e usa o Brent como aproximação da cotação do refinado. A diferença observada reúne vários fatores e não mede o efeito isolado de cada medida.

Fontes lidas em 17/12/2026: [EIA, série semanal](https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?f=W&n=PET&s=RBRTE), [EIA, série diária usada no roteiro](https://www.eia.gov/dnav/pet/hist/rbrteD.htm), [BCB, PTAX](https://api.bcb.gov.br/dados/serie/bcdata.sgs.1/dados?formato=json&dataInicial=27/02/2026&dataFinal=27/03/2026), [ANP nº 09/2026](https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/arq-sintese-semanal/2026/sintese-precos-09.pdf#page=7), [ANP nº 13/2026](https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/arq-sintese-semanal/2026/sintese-precos-13.pdf#page=7), [MME, Nota Informativa 13/2026, p. 1 e 2](https://www.gov.br/mme/pt-br/assuntos/secretarias/petroleo-gas-natural-e-biocombustiveis/abastecimento-de-combustiveis/sala-de-monitoramento-do-abastecimento-marco-de-2026/documentos/nota-informativa-no-132026-dcdp-snpgb.pdf#page=2).

## Limites e dúvidas

- Em 2022 e 2023 o observado supera até o repasse total; em 2026 fica entre o total e o parcial. O modelo pode errar para baixo quando o diesel refinado sobe mais que o bruto, ou para cima quando subsídios e tributos amortecem o choque. A variação do refinado, estoques nacionais, tributação, decisões de preço, mistura, frete e defasagem temporal podem mudar a resposta. O repasse total é um extremo deste exercício.
- O modelo não calcula o saldo comercial completo, receitas tributárias, PIB ou bem-estar. Os volumes e os diferenciais de qualidade dos produtos podem mudar.
- A pressão sobre o custo rodoviário e o preço de alimentos é apenas direcional. Os pesos do IPCA são fatos sobre aquela cesta e não permitem calcular a inflação da unidade.
- Não confirmamos a proporção exata de litros de diesel consumidos que vieram de fora. A EPE apresenta 12,819 milhões de m³ de importação em 2024, enquanto a ANP estima cerca de 14,3 milhões na ficha de comércio da C-34. Mantivemos a razão de consumo dentro do próprio BEN e o comércio com os dados da ANP, sem reconciliar a diferença de recorte.
- O valor da matriz rodoviária de 2015 tem data explícita. Não foi confirmado um retrato mais recente na mesma metodologia.

## Dados e conferência

- Validador: 15 fatos novos (14 de fontes oficiais brasileiras, um de governo estrangeiro), todos de páginas abertas ou consultas diretas de dados, zero somente por trecho de busca. 14 com termos registrados como permitidos para reúso e um com termos não conferidos (EPE/BEN). A licença do BCB é ODbL. Os números históricos estão nas observações da régua, com fontes e datas independentes. Nenhum dado foi preenchido com uma estimativa sem identificar a conta ou a suposição.
- O validador registrou 27 premissas, 27 combinações e três episódios. Reutilizamos dois fatos numéricos da C-34. As contagens são do script.
- Rode em Node 18+ e verifique que o JSON continua igual após duas gerações.

    node codex/entregas/C-43-modelo.mjs
    node codex/entregas/C-43-modelo.mjs
    node codex/entregas/C-43-validar.mjs
    node --check codex/entregas/C-43-modelo.mjs
    node --check codex/entregas/C-43-validar.mjs
    node atlas/tools/check-data.mjs

Os comandos de sintaxe e validação passaram. O check-data terminou com OK: nenhum erro e um aviso de cache local de cobertura ausente.

## Três ideias de tela

1. **O barril e o dólar.** A pessoa arrasta a alta do barril e escolhe o câmbio. Vê a cotação em reais e uma barra da composição do diesel. As parcelas que respondem ao choque mudam nas três hipóteses, com o selo simulação.
2. **O Brasil em duas direções.** A pessoa troca a alta do barril. Vê setas do bruto exportado e do diesel e outros derivados importados, em dólares por ano, e por que as duas contas podem crescer juntas.
3. **O que aconteceu antes.** A pessoa escolhe um dos três episódios. Vê a barra observada ao lado das três simuladas e identifica quando o modelo subestima ou superestima o preço real.
