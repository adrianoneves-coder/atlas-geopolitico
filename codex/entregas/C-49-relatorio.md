# C-49 · Unidade 1 da trilha do petróleo

O barril da notícia é o que você põe no tanque? Não. A notícia fala do preço do bruto. A gasolina e o diesel são derivados obtidos pelo refino.

## Cadeia

1. O barril mede volume. A manchete fala do preço dessa medida de petróleo bruto. (barril-litros, conversao-volume, brent-fevereiro-2026, brent-marco-2026)
2. O óleo sai do poço e vai para a refinaria, onde o calor ajuda a separar suas partes. (luz-drake, separar-bruto)
3. O refino dá vários derivados. Gasolina, diesel e querosene têm usos diferentes. (produtos-tanque, luz-drake)
4. O tipo de óleo e a refinaria influem no que sai de cada barril. (projeto-refinaria, rendimento-eua, produtos-tanque, oleo-e-processo)
5. Por isso, vender bruto e precisar comprar diesel de fora são coisas compatíveis. O Brasil fez as duas em 2024. (brasil-exporta-bruto, brasil-diesel-importacao-consumo, brasil-refino-diesel-demanda, ben-diesel-consumo, ben-diesel-producao)

A próxima unidade explica as altas e quedas do barril. O caminho até o preço do diesel no Brasil fica para a unidade 8.

## Palavras e conferência

- l1-1 · barril
- l1-2 · petróleo bruto
- l1-5 · refinaria
- l1-5 · refino
- l2-2 · derivado
- l2-2 · gasolina
- l2-2 · diesel
- l2-4 · querosene

Compare cada pergunta com as telas listadas no controle. As durações são estimativas. O texto começa pela manchete e a primeira ação dispensa conhecimento de mercado. A contagem usa identificadores distintos nas telas, sem repetir a cadeia. Quando um livro é confirmado, o órgão conta uma vez e a contribuição do livro aparece em separado.

~~~text
l1 (7) | tocar-no-mapa=0 escolha=1 aconteceu=1 ordenar=1 palpite=1 animacao=1 comparar=1 conclusao=1 fala=0
l2 (6) | tocar-no-mapa=0 escolha=2 aconteceu=1 ordenar=0 palpite=0 animacao=0 comparar=2 conclusao=1 fala=0
l3 (7) | tocar-no-mapa=0 escolha=3 aconteceu=1 ordenar=0 palpite=0 animacao=0 comparar=3 conclusao=0 fala=0
brasil (6) | tocar-no-mapa=0 escolha=3 aconteceu=1 ordenar=0 palpite=0 animacao=0 comparar=2 conclusao=0 fala=0
cena-A (3) | tocar-no-mapa=0 escolha=1 aconteceu=0 ordenar=0 palpite=1 animacao=0 comparar=0 conclusao=0 fala=1
cena (7) | tocar-no-mapa=0 escolha=6 aconteceu=0 ordenar=0 palpite=0 animacao=0 comparar=0 conclusao=1 fala=0
24 perguntas com controle. 8 palavras.
SGB | 1 de 28
ANP | 7 de 28
EIA | 10 de 28
IEA | 2 de 28
EPE | 8 de 28
Em tela: 20 novos, 8 reaproveitados, 18 públicos desde 2024, 1 com livro recente.
20 novos no arquivo, 0 só pelo extrato, 0 só por busca.
OK: nenhum erro
~~~

## Fontes e limites

Revisei os 18 trechos originais e abri as duas fontes adicionais. Os trechos reproduzem recortes literais, com […] nas omissões. Nas tabelas, a coluna e a linha são indicadas na fonte ou na observação. A data da página do SGB não é o ano da medida do barril. O dado de produção de 2025 vem do comunicado da ANP.

- O leitor web abriu o texto da página 66 do PDF público da IEA, sem login. Quase 91% é a parcela da energia dos transportes em 2022. Ficou como contexto na lição 2, sem pergunta sobre caminhões. Ano mundial mais recente **não confirmado** nos relatórios de eficiência consultados. O episódio de 2020 usa a queda no tráfego de passageiros, distinta da queda no combustível.
- Em l3-2, a EIA informa rendimentos por 100 de entrada. O diesel aparece junto com outros combustíveis, incluindo [óleo de aquecimento](https://www.eia.gov/energyexplained/heating-oil/) (20/12/2026). Diesel isolado **não confirmado** na tabela. A diferença para os demais produtos fica só na observação do fato. O volume cresce no processo. Não usar pizza com 100 como soma das saídas.
- Em l3-4, a mesma entrada rendeu quantidades distintas de querosene em 2020 e 2025. A tabela não identifica a causa. Em l3-6 e l3-7, a ideia de *The New Map* (2020, pp. 59–60) orienta a decisão sobre uma refinaria sem as etapas adicionais. A EIA confirma o projeto das refinarias e o processamento adicional. O validador busca a ideia na própria tela. *The Prize* (1991, pp. 10 e 26) orienta o episódio de 1859, confirmado pela EIA. Não consultei os livros integrais. Sem divergência numérica para o mesmo recorte. A história brasileira do refino aguarda o livro do Brasil.
- Em brasil-5 e brasil-6, só há diesel total com biodiesel, BEN 2025, tabela 2.19. Produção 57.985 e consumo total 68.761 milhões de litros. As importações brutas de 12.819 equivalem a 18,6% do consumo total. A diferença entre produção e consumo não mede as importações. Excluí o recorte do MME. Gasolina e querosene usam as colunas próprias de produção e consumo final do anexo X. Um milhar de metros cúbicos equivale a um milhão de litros.

A EIA permite reúso com crédito. As publicações consultadas da IEA indicam CC BY 4.0. O SGB reserva direitos. A ANP publica dados abertos. O decreto de dados abertos não confirma sozinho a licença do BEN.

### O que o roteiro pede e o tocador ainda não tem

- **Barril que se divide**, l3-2. O toque alterna os produtos e mantém a entrada fixa. As abas atuais dão os valores, mas não mostram os tamanhos juntos. Proposta para A-106 em `grafico` com `tipo` partes, `titulo`, `unidade`, `ano`, `fato`, `quando`, `partes` com nome e valor e `nota`. Exibir barras na mesma escala por 100 de entrada, sem normalizar os três produtos como se fossem o todo. Ler cada nome e valor e respeitar movimento reduzido. A versão atual usa comparar.
- Desenhos adicionais em l1-6 e l2-1 (poço e torre), l2-2, l2-3 e l2-6 (carro, caminhão, bomba e jato), l2-4 e l2-5 (lamparina e recipiente de 1859, jato atual), l3-1, l3-5 a l3-7 (avião, recipientes, balança, torre e equipamento).
- Na abertura da cena e no desfecho, faltam pista e refinaria vistas do cais, tanques, amostras, pedido na prancheta e carro no posto. Poses propostas com Lia preocupada, conferindo a conta e sorrindo, Rumo apontando, examinando amostras e revendo o pedido. Usar poses existentes quando servirem. Sem foto histórica ou som novo.
- Só com mapa e texto já funcionam l1-1 a l1-5, l1-7, l3-3, l3-4 e todo o Brasil. As demais têm alternativa textual no toque, nas abas ou nas escolhas. Nenhuma exige baixar foto. A cena é simulada e a tempestade não descreve um evento real.

A validação cruza números legíveis com os fatos ligados, exige a explicação anotada no controle e testa a ideia do livro. A relação causal e a adequação de cada alternativa dependem da leitura editorial.

### Inventário · consulta em 20/12/2026 (UTC)

Origem | Fato | Fonte | Ano
---|---|---|---
Reuso | brasil-petroleo-china | [ANP, Anuário Estatístico 2025, seção 2, itens 2.16 e 2.17](https://www.gov.br/anp/pt-br/centrais-de-conteudo/publicacoes/anuario-estatistico/arquivos-anuario-estatistico-2025/secao-2/secao-2_revsci.pdf#page=17) | 2024
Reuso | brasil-refino-diesel-demanda | [EPE/MME, PDE 2036, Caderno de Refino e Infraestrutura de Abastecimento (p. 35)](https://www.gov.br/mme/pt-br/assuntos/secretarias/sntep/publicacoes/plano-decenal-de-expansao-de-energia/pde-2036/cadernos/pde-2036_caderno-de-refino-e-infraestrutura-de-abastecimento.pdf/%40%40download/file#page=35) | 2025
Reuso | brent-fevereiro-2026 | [EIA — Europe Brent Spot Price FOB](https://www.eia.gov/dnav/pet/hist/rbrteD.htm) | 2026
Reuso | brent-marco-2026 | [EIA — Europe Brent Spot Price FOB](https://www.eia.gov/dnav/pet/hist/rbrteD.htm) | 2026
Reuso | brasil-exporta-bruto | [ANP, Anuário Estatístico 2025, seção 2, item 2.16](https://www.gov.br/anp/pt-br/centrais-de-conteudo/publicacoes/anuario-estatistico/arquivos-anuario-estatistico-2025/secao-2/secao-2_revsci.pdf#page=17) | 2024
Reuso | brasil-importa-bruto | [ANP, Anuário Estatístico 2025, seção 2, item 2.16](https://www.gov.br/anp/pt-br/centrais-de-conteudo/publicacoes/anuario-estatistico/arquivos-anuario-estatistico-2025/secao-2/secao-2_revsci.pdf#page=17) | 2024
Reuso | brasil-diesel-importacao-consumo | [EPE, BEN 2025, tabela 2.19](https://www.epe.gov.br/sites-pt/publicacoes-dados-abertos/publicacoes/PublicacoesArquivos/publicacao-885/topico-771/Relat%C3%B3rio%20Final_BEN%202025.pdf#page=54) | 2024
Reuso | conversao-volume | [ANP, Metodologia de cálculo do preço de referência de petróleo, julho de 2024](https://www.gov.br/anp/pt-br/assuntos/royalties-e-outras-participacoes/arq-royalties/prp/mc/2024/metodologia-calculo-petroleo-07.pdf#page=2) | 2024
Novo | barril-litros | [SGB — Petróleo](https://sgb.gov.br/petroleo) | s/d
Novo | luz-drake | [EIA — History of gasoline](https://www.eia.gov/energyexplained/gasoline/history-of-gasoline.php) | 1859
Novo | separar-bruto | [EIA — The refining process](https://www.eia.gov/energyexplained/oil-and-petroleum-products/refining-crude-oil-the-refining-process.php) | s/d
Novo | produtos-tanque | [EIA — Refining crude oil](https://www.eia.gov/energyexplained/oil-and-petroleum-products/refining-crude-oil.php) | s/d
Novo | projeto-refinaria | [EIA — Recent U.S. imports of oil tend to be heavier than domestic production](https://www.eia.gov/Todayinenergy/detail.php?id=26132) | 2016
Novo | rendimento-eua | [EIA — U.S. Refinery Yield](https://www.eia.gov/dnav/pet/pet_pnp_pct_dc_nus_pct_a.htm) | 2020-2025
Novo | transporte-mundo | [IEA — Energy Efficiency 2024, p. 66](https://www.iea.org/files/f304f2ba-e9a2-4e6d-b529-fb67cd13f646/EnergyEfficiency2024.pdf#page=66) | 2022
Novo | bruto-br-2025 | [ANP — Dados consolidados de 2025](https://www.gov.br/anp/pt-br/canais_atendimento/imprensa/noticias-comunicados/anp-divulga-dados-consolidados-do-setor-regulado-em-2025) | 2025
Novo | br-origem | [ANP — Anuário 2025, 2.16](https://www.gov.br/anp/pt-br/centrais-de-conteudo/publicacoes/anuario-estatistico/arquivos-anuario-estatistico-2025/secao-2/secao-2_revsci.pdf#page=16) | 2024
Novo | br-refinarias | [ANP — Anuário 2025, 2.9](https://www.gov.br/anp/pt-br/centrais-de-conteudo/publicacoes/anuario-estatistico/arquivos-anuario-estatistico-2025/secao-2/secao-2_revsci.pdf#page=12) | 2024
Novo | ben-gasolina-producao | [EPE — BEN 2025, anexo X, unidades comerciais](https://www.epe.gov.br/sites-pt/publicacoes-dados-abertos/publicacoes/PublicacoesArquivos/publicacao-885/topico-771/Relat%C3%B3rio%20Final_BEN%202025.pdf#page=309) | 2024
Novo | ben-gasolina-consumo | [EPE — BEN 2025, anexo X, unidades comerciais](https://www.epe.gov.br/sites-pt/publicacoes-dados-abertos/publicacoes/PublicacoesArquivos/publicacao-885/topico-771/Relat%C3%B3rio%20Final_BEN%202025.pdf#page=309) | 2024
Novo | ben-diesel-producao | [EPE — BEN 2025, tabela 2.19](https://www.epe.gov.br/sites-pt/publicacoes-dados-abertos/publicacoes/PublicacoesArquivos/publicacao-885/topico-771/Relat%C3%B3rio%20Final_BEN%202025.pdf#page=54) | 2024
Novo | ben-diesel-consumo | [EPE — BEN 2025, tabela 2.19](https://www.epe.gov.br/sites-pt/publicacoes-dados-abertos/publicacoes/PublicacoesArquivos/publicacao-885/topico-771/Relat%C3%B3rio%20Final_BEN%202025.pdf#page=54) | 2024
Novo | ben-querosene-producao | [EPE — BEN 2025, anexo X, unidades comerciais](https://www.epe.gov.br/sites-pt/publicacoes-dados-abertos/publicacoes/PublicacoesArquivos/publicacao-885/topico-771/Relat%C3%B3rio%20Final_BEN%202025.pdf#page=309) | 2024
Novo | ben-querosene-consumo | [EPE — BEN 2025, anexo X, unidades comerciais](https://www.epe.gov.br/sites-pt/publicacoes-dados-abertos/publicacoes/PublicacoesArquivos/publicacao-885/topico-771/Relat%C3%B3rio%20Final_BEN%202025.pdf#page=309) | 2024
Novo | gasolina-carro | [EIA — Use of gasoline](https://www.eia.gov/energyexplained/gasoline/use-of-gasoline.php) | s/d
Novo | diesel-caminhao | [EIA — Use of diesel](https://www.eia.gov/energyexplained/diesel-fuel/use-of-diesel.php) | s/d
Novo | voos-pandemia | [IEA — Global Energy Review 2021, Oil](https://www.iea.org/reports/global-energy-review-2021/oil) | 2020
Novo | oleo-e-processo | [EIA — Refining crude oil, inputs and outputs](https://www.eia.gov/energyexplained/oil-and-petroleum-products/refining-crude-oil-inputs-and-outputs.php) | 2024

## Como reproduzir

Rode `node --check codex/entregas/C-49-validar.mjs`, `node codex/entregas/C-49-validar.mjs` e `node atlas/tools/check-data.mjs`. Passaram. O último avisou que faltava o cache local para comparar a cobertura. Em memória, o validador recusou referência futura, palavra antecipada, concentração de fonte, fato ausente, opção inválida, pergunta sem controle, número sem apoio e explicação ausente.

O validador da entrega usa o núcleo do tocador com os quatro catálogos. O comando abaixo usa o catálogo atual do laboratório e aponta somente fatos ausentes. A integração e o teste no celular ficam para a montagem.

<details>
<summary>Saída de <code>node atlas/lab/unidade/validar-unidade.mjs codex/entregas/C-49-quadros.json</code></summary>

~~~text
ERRO  cadeia[0]: fato que não existe em fatos.json: barril-litros
ERRO  cadeia[0]: fato que não existe em fatos.json: conversao-volume
ERRO  cadeia[1]: fato que não existe em fatos.json: luz-drake
ERRO  cadeia[1]: fato que não existe em fatos.json: separar-bruto
ERRO  cadeia[2]: fato que não existe em fatos.json: produtos-tanque
ERRO  cadeia[2]: fato que não existe em fatos.json: luz-drake
ERRO  cadeia[3]: fato que não existe em fatos.json: projeto-refinaria
ERRO  cadeia[3]: fato que não existe em fatos.json: rendimento-eua
ERRO  cadeia[3]: fato que não existe em fatos.json: produtos-tanque
ERRO  cadeia[3]: fato que não existe em fatos.json: oleo-e-processo
ERRO  cadeia[4]: fato que não existe em fatos.json: brasil-exporta-bruto
ERRO  cadeia[4]: fato que não existe em fatos.json: brasil-diesel-importacao-consumo
ERRO  cadeia[4]: fato que não existe em fatos.json: ben-diesel-consumo
ERRO  cadeia[4]: fato que não existe em fatos.json: ben-diesel-producao
ERRO  licoes[0].telas[0]: fato que não existe em fatos.json: barril-litros
ERRO  licoes[0].telas[0]: fato que não existe em fatos.json: conversao-volume
ERRO  licoes[0].telas[2]: fato que não existe em fatos.json: barril-litros
ERRO  licoes[0].telas[2]: fato que não existe em fatos.json: conversao-volume
ERRO  licoes[0].telas[3]: fato que não existe em fatos.json: luz-drake
ERRO  licoes[0].telas[4]: fato que não existe em fatos.json: separar-bruto
ERRO  licoes[0].telas[4]: fato que não existe em fatos.json: br-refinarias
ERRO  licoes[0].telas[5]: fato que não existe em fatos.json: separar-bruto
ERRO  licoes[0].telas[5]: fato que não existe em fatos.json: luz-drake
ERRO  licoes[0].telas[6]: fato que não existe em fatos.json: barril-litros
ERRO  licoes[0].telas[6]: fato que não existe em fatos.json: conversao-volume
ERRO  licoes[1].telas[0]: fato que não existe em fatos.json: separar-bruto
ERRO  licoes[1].telas[1]: fato que não existe em fatos.json: produtos-tanque
ERRO  licoes[1].telas[1]: fato que não existe em fatos.json: gasolina-carro
ERRO  licoes[1].telas[1]: fato que não existe em fatos.json: diesel-caminhao
ERRO  licoes[1].telas[1]: fato que não existe em fatos.json: transporte-mundo
ERRO  licoes[1].telas[2]: fato que não existe em fatos.json: produtos-tanque
ERRO  licoes[1].telas[3]: fato que não existe em fatos.json: luz-drake
ERRO  licoes[1].telas[3]: fato que não existe em fatos.json: produtos-tanque
ERRO  licoes[1].telas[4]: fato que não existe em fatos.json: luz-drake
ERRO  licoes[1].telas[4]: fato que não existe em fatos.json: produtos-tanque
ERRO  licoes[1].telas[5]: fato que não existe em fatos.json: produtos-tanque
ERRO  licoes[1].telas[5]: fato que não existe em fatos.json: luz-drake
ERRO  licoes[1].telas[5]: fato que não existe em fatos.json: gasolina-carro
ERRO  licoes[1].telas[5]: fato que não existe em fatos.json: diesel-caminhao
ERRO  licoes[2].telas[0]: fato que não existe em fatos.json: voos-pandemia
ERRO  licoes[2].telas[0]: fato que não existe em fatos.json: produtos-tanque
ERRO  licoes[2].telas[1]: fato que não existe em fatos.json: rendimento-eua
ERRO  licoes[2].telas[1]: fato que não existe em fatos.json: produtos-tanque
ERRO  licoes[2].telas[2]: fato que não existe em fatos.json: rendimento-eua
ERRO  licoes[2].telas[2]: fato que não existe em fatos.json: produtos-tanque
ERRO  licoes[2].telas[3]: fato que não existe em fatos.json: rendimento-eua
ERRO  licoes[2].telas[4]: fato que não existe em fatos.json: rendimento-eua
ERRO  licoes[2].telas[5]: fato que não existe em fatos.json: projeto-refinaria
ERRO  licoes[2].telas[5]: fato que não existe em fatos.json: oleo-e-processo
ERRO  licoes[2].telas[6]: fato que não existe em fatos.json: projeto-refinaria
ERRO  licoes[2].telas[6]: fato que não existe em fatos.json: oleo-e-processo
ERRO  licoes[3].telas[0]: fato que não existe em fatos.json: bruto-br-2025
ERRO  licoes[3].telas[0]: fato que não existe em fatos.json: rendimento-eua
ERRO  licoes[3].telas[1]: fato que não existe em fatos.json: br-origem
ERRO  licoes[3].telas[1]: fato que não existe em fatos.json: brasil-exporta-bruto
ERRO  licoes[3].telas[1]: fato que não existe em fatos.json: brasil-importa-bruto
ERRO  licoes[3].telas[2]: fato que não existe em fatos.json: ben-gasolina-producao
ERRO  licoes[3].telas[2]: fato que não existe em fatos.json: ben-gasolina-consumo
ERRO  licoes[3].telas[2]: fato que não existe em fatos.json: ben-querosene-producao
ERRO  licoes[3].telas[2]: fato que não existe em fatos.json: ben-querosene-consumo
ERRO  licoes[3].telas[3]: fato que não existe em fatos.json: ben-gasolina-producao
ERRO  licoes[3].telas[3]: fato que não existe em fatos.json: ben-gasolina-consumo
ERRO  licoes[3].telas[3]: fato que não existe em fatos.json: ben-querosene-producao
ERRO  licoes[3].telas[3]: fato que não existe em fatos.json: ben-querosene-consumo
ERRO  licoes[3].telas[4]: fato que não existe em fatos.json: ben-diesel-producao
ERRO  licoes[3].telas[4]: fato que não existe em fatos.json: ben-diesel-consumo
ERRO  licoes[3].telas[4]: fato que não existe em fatos.json: brasil-diesel-importacao-consumo
ERRO  licoes[3].telas[5]: fato que não existe em fatos.json: brasil-diesel-importacao-consumo
ERRO  licoes[3].telas[5]: fato que não existe em fatos.json: brasil-exporta-bruto
ERRO  cena.aberturas.A.telas[0]: fato que não existe em fatos.json: produtos-tanque
ERRO  cena.aberturas.A.telas[1]: fato que não existe em fatos.json: produtos-tanque
ERRO  cena.aberturas.A.telas[2]: fato que não existe em fatos.json: separar-bruto
ERRO  cena.aberturas.A.telas[2]: fato que não existe em fatos.json: produtos-tanque
ERRO  cena.telas[0]: fato que não existe em fatos.json: produtos-tanque
ERRO  cena.telas[1]: fato que não existe em fatos.json: projeto-refinaria
ERRO  cena.telas[1]: fato que não existe em fatos.json: oleo-e-processo
ERRO  cena.telas[2]: fato que não existe em fatos.json: rendimento-eua
ERRO  cena.telas[3]: fato que não existe em fatos.json: rendimento-eua
ERRO  cena.telas[3]: fato que não existe em fatos.json: projeto-refinaria
ERRO  cena.telas[3]: fato que não existe em fatos.json: oleo-e-processo
ERRO  cena.telas[4]: fato que não existe em fatos.json: produtos-tanque
ERRO  cena.telas[5]: fato que não existe em fatos.json: produtos-tanque
ERRO  cena.telas[6]: fato que não existe em fatos.json: produtos-tanque
C-49-quadros.json: 5 parte(s), 36 tela(s) ao todo
83 erro(s).
~~~

</details>
