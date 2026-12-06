# C-13 · Conflitos em detalhe: série, partes e manchas

## Fontes e versões

Bases abertas e lidas em 05/12/2026. O UCDP e o ACNUR disponibilizam estes dados sob CC BY 4.0. As citações também estão no JSON. [Catálogo UCDP](https://ucdp.uu.se/downloads/) · [Licença](https://creativecommons.org/licenses/by/4.0/) · [Termos do ACNUR](https://refugeedata.unhcr.org/en/terms-and-conditions-of-use/)

| Fonte | Versão e bytes | Referência |
| --- | --- | --- |
| UCDP GED | 26.1 · 39.122.522 | Sundberg e Melander (2013), *Introducing the UCDP Georeferenced Event Dataset*. [CSV](https://ucdp.uu.se/downloads/ged/ged261-csv.zip) · [Manual](https://ucdp.uu.se/downloads/ged/ged261.pdf) |
| UCDP/PRIO Armed Conflict Dataset | 26.1 · 45.955 | Gleditsch et al. (2002), *Armed Conflict 1946–2001*. [CSV](https://ucdp.uu.se/downloads/ucdpprio/ucdp-prio-acd-261-csv.zip) · [Manual](https://ucdp.uu.se/downloads/ucdpprio/ucdp-prio-acd-261.pdf) |
| UCDP Non-State Conflict Dataset | 26.1 · 75.556 | Sundberg, Eck e Kreutz (2012), *Introducing the UCDP Non-State Conflict Dataset*. [CSV](https://ucdp.uu.se/downloads/nsos/ucdp-nonstate-261-csv.zip) · [Manual](https://ucdp.uu.se/downloads/nsos/ucdp-nonstate-261.pdf) |
| UCDP One-sided Violence Dataset | 26.1 · 28.884 | Eck e Hultman (2007), *Violence Against Civilians in War*. [CSV](https://ucdp.uu.se/downloads/nsos/ucdp-onesided-261-csv.zip) · [Manual](https://ucdp.uu.se/downloads/nsos/ucdp-onesided-261.pdf) |
| UCDP Candidate Events Dataset | 25.01.25.12 · 20.801.238<br>26.01.26.09 · 13.065.779<br>26.0.10 · 1.963.135 | Hegre, Croicu, Eck e Högbladh (2020), *Introducing the UCDP Candidate Events Dataset*. [Artigo](https://doi.org/10.1177/2053168020935257) · [Manual 1.5](https://ucdp.uu.se/downloads/candidateged/ucdp-candidate-codebook1.5.pdf) · [Arquivos dos candidatos](https://ucdp.uu.se/downloads/) |
| UNHCR Refugee Population Statistics Database | API v1 | [API](https://api.unhcr.org/docs/refugee-statistics.html) · [Metodologia](https://www.unhcr.org/refugee-statistics/methodology) |

Citação comum às bases anuais do UCDP. Davies, Pettersson e Öberg (2026), *Organized violence 1989–2025, and violent political protests*. O UCDP integra o DEMSCORE, financiado pelo Swedish Research Council. [Artigo](https://doi.org/10.1093/jopres/xjag046) · [Catálogo](https://ucdp.uu.se/downloads/)

## Recorte da coleta

A tabela da tarefa lista 17 recortes, todos com total móvel, civis, série anual e mensal, manchas e deslocados. Dezesseis têm alguma informação de partes nas bases anuais. A descrição inicial conta 16 conflitos armados e quatro tensões, enquanto a tabela nomeia 17 recortes. A entrega segue a tabela, com a violência unilateral do Irã em um registro extra.

A janela móvel vai de nov/2025 a out/2026. Outubro foi o último mês disponível no catálogo consultado. A edição acumulada 26.01.26.10 retornou HTTP 404, e o arquivo mensal oficial 26.0.10 cobriu outubro. O mês do evento vem da data de início. Os registros mais novos substituem os antigos pelo identificador da fonte, inclusive as revisões retroativas. [Catálogo atual](https://ucdp.uu.se/downloads/) · [Versões históricas](https://ucdp.uu.se/downloads/olddw.html)

A série anual usa o GED até 2025 e marca o ano corrente como preliminar. Na série mensal de 36 meses, os 12 meses finais usam os candidatos para somar o mesmo total móvel. Os meses sobrepostos de 2025 também guardam o número revisto do GED em `mortesGed`. As manchas usam células de 1 grau com pelo menos 10 mortes, até 40 por conflito. As estatísticas do ACNUR são totais nacionais dos países da curadoria e podem incluir deslocamentos por outras causas. As ocorrências do UCDP podem ficar em países adicionais.

- **Síria.** Aos códigos explícitos foram adicionados 302, 506, 711, 13604, 13809, 16732 e 16905, apenas para eventos na Síria (652). A parcela síria do 16905 tem cinco mortes e aparece também no total interestatal. A forma de mostrar essa sobreposição fica em aberto para a A-41.
- **Caxemira.** O nome exato `India: Kashmir` corresponde ao código 364. O código 522 é a série unilateral separada. A abrangência do rótulo Índia × Paquistão fica em aberto.
- **Nigéria e RD Congo.** As parcelas do código 506 usam os países do evento 475 e 490. A Síria tem a sua parcela própria. A lista de países do Lago Chade continua no recorte do ACNUR.
- **Israel × Hezbollah.** O código 426 soma 4.653 em low, 4.651 em best e 4.404 em high. O JSON conserva os valores de origem e marca a inconsistência.
- **Irã.** O código interestatal 16905 tem 3.859 mortes e 1.774 civis. O extra unilateral 709 tem 19.895 em cada estimativa e 5.458 no campo de civis. Esses números reproduzem os campos publicados.

## Quatro testes

As contagens abaixo usam a janela móvel. As partes vêm da linha mais recente de cada código nas bases anuais. As contagens do ACNUR estão na ordem refugiados / deslocados internos.

| Recorte | Mortes / civis | Partes, início e disputa | ACNUR | Três maiores células (lat/lng e mortes) |
| --- | ---: | --- | --- | --- |
| Rússia × Ucrânia | 91.231 / 3.549 | 13243 (2025) Government of Russia (Soviet Union) × Government of Ukraine · início 2014-03-18 · governo e território · Crimea · apoios Government of North Korea × — | UA (2026) 5.191.571 / 3.871.000<br>RU (2026) 100.275 / 0 | 49,5 / 32,5 · 81.791<br>48,5 / 37,5 · 3.135<br>47,5 / 36,5 · 649 |
| Sudão | 5.959 / 3.188 | 309 (2025) Government of Sudan × RSF / SFA / SPLM/A-North · início 1971-07-22 · governo<br>480 (2025) Government of Sudan × Civis<br>16712 (2025) SFA × Civis | SD (2026) 2.932.135 / 8.685.273 | 12,5 / 29,5 · 547<br>15,5 / 30,5 · 408<br>11,5 / 27,5 · 368 |
| Mianmar | 1.753 / 1.233 | 221 (2025) Government of Myanmar (Burma) × KNU · início 1948-12-31 · território · Karen<br>222 (2025) Government of Myanmar (Burma) × NUG / PSLF · início 1948-02-29 · governo<br>223 (2025) Government of Myanmar (Burma) × ULA · início 1948-01-31 · território · Arakan<br>488 (2025) Government of Myanmar (Burma) × Civis | MM (2026) 1.549.943 / 3.948.628 | 21,5 / 95,5 · 259<br>22,5 / 95,5 · 197<br>21,5 / 94,5 · 131 |
| Crime organizado na América Latina | 5.378 / 263 | 289 (2025) Government of Colombia × ELN / EMBF / FARC-EMC · início 1964-12-31 · governo<br>13737 (2025) Jalisco Cartel New Generation × Sinaloa Cartel · início 2015-12-31<br>13972 (2025) Comando Vermelho × PCC · início 2015-06-20<br>14532 (2025) Jalisco Cartel New Generation × Santa Rosa de Lima Cartel · início 2002-08-20<br>16082 (2025) Los Costenos × Los Pepes · início 2023-02-16<br>16339 (2025) FARC-EMC × EMBF · início 2024-08-22<br>16799 (2025) Jalisco Cartel New Generation, Sinaloa Cartel - Los Chapitos × Sinaloa Cartel - Los Mayos · início 2019-12-17 | MX (2026) 28.051 / 262.411<br>CO (2026) 79.726 / 7.149.587<br>EC (2026) 5.672 / 0<br>BR (2026) 5.612 / 0 | 24,5 / -107,5 · 587<br>10,5 / -74,5 · 451<br>19,5 / -99,5 · 226 |

Códigos confirmados nos candidatos, ausentes do GED na leitura: 22, 35, 49, 70, 107, 119, 150, 4294, 4378, 4409, 16732, 16905. Sem partes nas tabelas anuais: 22, 35, 49, 70, 107, 119, 150, 4294, 4378, 4409, 16732, 16905. Os códigos de ator não identificado foram mantidos quando estavam na lista da tarefa.

## Comparação com o Atlas

A base de comparação é a revisão 647d091, que agrega por país para a mesma janela. A tabela mostra as diferenças acima de 20%. A Palestina não tem total comparável no campo do Atlas. [Base do Atlas](https://github.com/adrianoneves-coder/atlas-geopolitico/blob/647d091/atlas/js/data.js)

| Recorte | País de referência | C-13 | Atlas | Diferença de recorte |
| --- | --- | ---: | ---: | --- |
| Israel × Hezbollah | LB | 4.651 | 10.165 | O Atlas soma todos os conflitos registrados no Líbano. |
| Irã × Israel e EUA | IR | 3.859 | 26.860 | O Atlas agrega violência no Irã, incluindo o código unilateral. A C-13 filtra o código interestatal. |
| Sahel central | ML | 4.745 | 1.864 | A comparação do Atlas usa Mali. A C-13 inclui Burkina Faso, Níger e eventos transfronteiriços. |
| Crime organizado na América Latina | MX | 5.378 | 3.320 | O Atlas compara com México. A C-13 inclui Colômbia, Equador e Brasil. |
| Caxemira | IN | 37 | 362 | O Atlas agrega toda a violência registrada na Índia. A C-13 filtra os eventos do código territorial. |

## Conferência e duração

- A coleta fria registrou 2.572 s (42 min 52 s), dos quais 2.541 s na etapa GED. Uma leitura direta separada baixou o mesmo ZIP em 44,0 s. A nova leitura dos candidatos para conferir a deduplicação levou 39,5 s com as demais fontes em cache. Os tamanhos principais estão na tabela. A duração no executor mensal do GitHub fica pendente.
- O GED foi agregado em memória. O cache guarda esse agregado e as contribuições mínimas dos candidatos, com o mês e a localização reduzida à célula. Os arquivos de origem ficaram fora do repositório.
- Rode `node codex/entregas/C-13-coletar.mjs --refresh` para preencher o cache. Depois rode `node codex/entregas/C-13-coletar.mjs --offline`, `node codex/entregas/C-13-validar.mjs` e `node atlas/tools/check-data.mjs`. Com cache completo, as coletas padrão e offline reproduziram os mesmos bytes. Se nenhuma das duas bases de eventos estiver disponível, a coleta termina com erro e preserva o arquivo existente.
- O revisor independente Codex (GPT-6.1 Sol) refez os totais móveis e anuais e conferiu as manchas de oito conflitos contra as fontes. Também verificou os códigos partilhados, o extra unilateral e os registros de partes. Os dois scripts passaram no teste de sintaxe.
- A A-41 decide como exibir os recortes sobrepostos e as estimativas fora de ordem e integra a coleta mensal ao produto.
