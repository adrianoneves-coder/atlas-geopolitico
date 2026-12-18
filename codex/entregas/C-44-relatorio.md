# C-44 · Nomes do mapa em português

Pesquisa em 17/12/2026, horário de Brasília. Dados do contorno detalhado já na main (world-atlas 2.0.2).

## Resultado

- 241 geometrias: 192 países membros da ONU, 2 observadores, 36 territórios, 8 disputados e 3 sem classe aplicável.
- 173 têm correspondência ISO de duas letras no Atlas; 14 nomes divergem.
- 37 águas e 21 regiões, em longitude, latitude; 15 regiões marcadas como convenção.
- 112 referências no bloco de fontes, com endereço, data de leitura, tipo e condição comercial.
- 10 formas curtas confirmadas. As restantes ficam nulas com motivo.

### Fonte dos nomes

| Fonte | Territórios | Águas | Regiões |
|---|---:|---:|---:|
| Diário da Câmara, acordo relativo a Sint Maarten | 2 | 0 | 0 |
| Escola Superior de Defesa, Golfo da Guiné | 0 | 1 | 1 |
| FUNAG / Itamaraty | 16 | 0 | 2 |
| História Geral da África, edição MEC | 0 | 0 | 1 |
| IBGE | 192 | 0 | 12 |
| IPEA, nota 9 (recorte do Itamaraty) | 0 | 0 | 1 |
| MAPA e MRE, notícia do Azerbaijão | 0 | 0 | 1 |
| MCTI, referência ao estreito | 0 | 1 | 0 |
| MME, relatório de estoques de combustíveis, p. 26 do PDF (folha 18), texto corrido | 0 | 2 | 0 |
| Ministério da Agricultura, nomes de territórios do Caribe | 2 | 0 | 0 |
| Ministério da Defesa, missões de paz | 0 | 0 | 1 |
| Ministério do Esporte, notícia de Macau | 0 | 1 | 0 |
| SME Goiânia, Geografia | 0 | 0 | 1 |
| Secretaria da Educação de São Paulo, mapa da Ásia | 0 | 1 | 0 |
| Secretaria de Planejamento do RS, nota técnica | 0 | 1 | 0 |
| Tratado da Antártida, art. IV, Itamaraty | 1 | 0 | 1 |
| Universidade de Pernambuco, mapa de passagens | 0 | 4 | 0 |
| Wikidata | 28 | 26 | 0 |

Entre as três listas, 54 nomes vieram somente do Wikidata. Em 19 registros, o Wikidata publica apenas a variante genérica pt, identificada como tal. A API retornou 429 em uma consulta complementar; não houve tentativa de contornar o limite. O único item que depende de trecho de busca é a composição do Golfo da Guiné (o Ministério de Gana não abriu). Os demais nomes e coordenadas foram lidos em páginas abertas ou nas respostas das APIs de dados.

### Diferenças de nome no Atlas

| Código | Atlas | Fonte desta entrega |
|---|---|---|
| US | Estados Unidos | Estados Unidos da América |
| SZ | Essuatíni | Eswatini |
| KR | Coreia do Sul | República da Coreia |
| RU | Rússia | Rússia (Federação Russa) |
| PG | Papua-Nova Guiné | Papua Nova Guiné |
| KP | Coreia do Norte | República Popular Democrática da Coreia |
| NE | Níger | Niger |
| MW | Malaui | Malauí |
| TF | Territórios Franceses do Sul | Terras Austrais e Antárticas Francesas |
| DJ | Djibuti | Djibouti |
| CZ | Tchéquia | República Tcheca |
| CD | RD Congo | República Democrática do Congo |
| CG | Congo | República do Congo |
| BY | Bielorrússia | Belarus |

As divergências seguem a prioridade do IBGE. A forma breve alternativa, quando respaldada pelo Manual da FUNAG (por exemplo, Coreia do Norte, Coreia do Sul, RDC e EUA), está no campo curto. Se a abreviação não cabe ou não tem referência brasileira documentada, o campo é nulo.

## Territórios e casos pendentes

- O script cruzou as geometrias por código numérico e nome inglês, os códigos do M49 e os nomes do IBGE. A classificação dos membros vem do registro federal de países; dos observadores, da Biblioteca da ONU; das dependências e disputas, dos atributos administrativos do Natural Earth. Tuvalu (TV) tem registro no IBGE, mas não aparece como geometria no contorno.
- O contorno tem cinco geometrias sem id e uma repetição do 036: Australia e Ashmore and Cartier Is. A chave composta (id, ingles) preserva ambas. Seis geometrias ficam sem ISO alpha-2 próprio, inclusive a segunda 036. O campo codigo é o identificador distinto para referências. Kosovo usa XK apenas como código prático do Eurostat, sem atribuição oficial ISO. Os demais sem ISO usam o nome inglês.
- Antártida, Ilhas Cook e Niue ficam com classe nula. O Tratado Antártico congela as reivindicações enquanto vigora. Cook e Niue são Estados autogovernados em livre associação com a Nova Zelândia segundo seu governo. As quatro classes exigidas não cobrem essas situações. O dono precisa decidir a classe pedagógica antes da integração. O validador só permite essas três exceções documentadas.
- Taiwan (TW), Kosovo, Somalilândia, Chipre do Norte, Saara Ocidental, geleira de Siachen, Malvinas e Território Britânico do Oceano Índico ficam na classe cartográfica disputado. A classificação segue o Natural Earth e não resolve questões de soberania. O estatuto atual de Chagos merece conferência específica antes de integração.
- São Martinho aparece duas vezes, em geometrias de dependências francesa e neerlandesa. O nome em português consta em fontes brasileiras. O qualificador entre parênteses é de exibição, para evitar duplicidade.
- Pontos dos territórios: centroide planar do maior polígono em graus, conforme o cálculo do gerador do tocador. Para anel que cruza ±180°, somam-se 360° às longitudes negativas e o centro volta ao intervalo usual. Um centroide de forma côncava pode ficar fora da terra.

## Águas

| Nome | Classe | Ponto (lon, lat) | Caixa aproximada (O, S, L, N) | Ponto no Atlas |
|---|---|---|---|---|
| Oceano Ártico | oceano | -3.239, 79.1386 | -180, 71.2084, 179.9999, 90 | — |
| Oceano Atlântico | oceano | -30, 0 | -81.5206, -60.5335, 19.6349, 68.4372 | — |
| Oceano Pacífico | oceano | -160, 0 | -180, -60.5335, 179.9999, 58.2385 | — |
| Oceano Índico | oceano | 80, -20 | 19.6158, -60.5335, 166.0664, 10.431 | — |
| Oceano Antártico | oceano | 90, -65 | -180, -72.2593, 179.9999, -60.5335 | — |
| Mar Mediterrâneo | mar | 17, 38 | -2.0911, 30.8304, 36.1883, 43.8267 | — |
| Mar Vermelho | mar | 38, 22 | 33.8282, 12.4614, 43.4892, 28.1306 | — |
| Mar Arábico | mar | 64, 16 | 51.0319, -0.6805, 74.3459, 25.6017 | — |
| Golfo Pérsico | golfo | 52, 26 | 47.7225, 23.9713, 57.2036, 30.5097 | — |
| Golfo de Omã | golfo | 58, 25 | 56.2976, 22.4616, 61.4057, 26.2785 | — |
| Golfo de Áden | golfo | 48, 12 | 42.5219, 10.4304, 51.2674, 15.2094 | — |
| Mar Negro | mar | 34.26, 43.41 | 27.4845, 40.9247, 41.763, 47.2128 | — |
| Mar Cáspio | mar | 50.5, 42 | 46.7071, 36.6147, 54.0238, 47.1102 | — |
| Mar do Sul da China | mar | 113, 12 | 102.3489, -3.2194, 122.2662, 23.7596 | — |
| Mar da China Oriental | mar | 125, 30 | 119.1394, 23.6538, 130.8541, 33.2735 | — |
| Mar do Japão | mar | 135, 40 | 128.313, 34.2754, 142.2078, 51.9102 | — |
| Baía de Bengala | golfo | 88, 15 | 79.6932, 5.5219, 95.2353, 23.5914 | — |
| Mar do Norte | mar | 3.6825, 56.459 | -4.1348, 50.9064, 9.7839, 60.6944 | — |
| Mar Báltico | mar | 20, 58 | 12.0564, 53.9248, 23.4814, 59.8223 | — |
| Mar do Caribe | mar | -75, 15 | -88.349, 8.4937, -59.2089, 22.6891 | — |
| Golfo do México | golfo | -90, 25 | -97.8576, 20.8, -79.8956, 30.6944 | — |
| Golfo da Guiné | golfo | 4, 1 | -7.5278, -0.7085, 10.0014, 5.8098 | — |
| Canal de Moçambique | estreito | 41, -18 | 32.5904, -26.5731, 49.2566, -10.6589 | — |
| Mar de Andamão | mar | 96, 10 | 92.2, 5.569, 98.876, 16.5122 | — |
| Estreito de Ormuz | estreito | 56.5, 26.6 | 56.0, 26.1, 57.0, 27.1 | 56.4, 26.5 |
| Estreito de Malaca | estreito | 101.037, 2.833 | 95.4507, 0.6858, 103.5046, 8.3445 | 101.3, 2.5 |
| Canal de Suez | canal | 32.3442, 30.705 | 31.8442, 30.205, 32.8442, 31.205 | 32.4, 30.4 |
| Bab el-Mandeb | estreito | 43.3333, 12.5833 | 43.0046, 12.1838, 43.9301, 13.2287 | 43.4, 12.6 |
| Canal do Panamá | canal | -79.75, 9.12 | -80.25, 8.62, -79.25, 9.62 | -79.7, 9.1 |
| Bósforo | estreito | 29.08, 41.17 (ajustado) | 28.9577, 41.0052, 29.1329, 41.2153 | 29.1, 41.1 |
| Estreito de Gibraltar | estreito | -5.5161, 35.9739 | -6.035, 35.7786, -5.2837, 36.1898 | -5.6, 35.95 |
| Estreito de Taiwan | estreito | 119.9283, 24.8111 | 117.4333, 23.0543, 121.0851, 25.2709 | — |
| Estreito da Dinamarca | estreito | -24, 67 | -30.9926, 64.8716, -21.764, 68.4255 | — |
| Canal da Mancha | estreito | -2, 50 | -6.5705, 48.4188, 1.712, 51.1646 | — |
| Estreito de Bering | estreito | -168.9769, 65.75 | -169.4769, 65.25, -168.4769, 66.25 | — |
| Estreito de Magalhães | estreito | -71, -54 | -74.6346, -54.1379, -68.6963, -52.2054 | — |
| Passagem de Drake | estreito | -62.9094, -58.5803 | -68.0486, -66.6974, -59.6203, -55.6972 | — |

- O ponto P625 foi preferido. O Bósforo caía em terra no contorno e foi deslocado para um ponto em água, preservando a coordenada original. Para o Ártico foi usada a segunda coordenada publicada, fora do polo. Foram verificadas interseções com os polígonos de terra, com normalização de longitude no antimeridiano.
- Suez e Panamá são canais artificiais que o contorno administrativo 50m não recorta. Mantêm a posição P625, identificada como não verificável como água nessa malha. A integração deve decidir como exibir esses dois pontos.
- As caixas vêm da extensão dos polígonos Natural Earth. São aproximadas, podem incluir terra e, no antimeridiano, são conservadoras. Para Ormuz, Suez, Panamá e Bering não se encontrou polígono específico: a caixa é uma janela editorial centrada no ponto (±0,5°), sem pretensão de medir a extensão.
- A revisão das referências identificou que o texto corrido do MME confirma Golfo Pérsico e Mar Negro na folha 18, página 26 do PDF. Mar Mediterrâneo, Mar Vermelho, Mar Arábico, Golfo de Omã e Mar Cáspio foram redirecionados aos respectivos rótulos pt-BR do Wikidata (Q4918, Q23406, Q58705, Q79948 e Q5484), lidos na consulta de dados estruturados.
- Golfo Pérsico é a forma do MME. O Itamaraty também registra Golfo Arábico em publicação para os Emirados; a variante é usada em países árabes. O jogo usa Golfo Pérsico.
- Cabo da Boa Esperança, o oitavo gargalo do manual, é um cabo terrestre e não pertence a nenhuma classe de água solicitada. Manual do Atlas: 18,6° E, 34,6° S. [Wikidata Q4092](https://www.wikidata.org/wiki/Q4092), lido em 17/12/2026: Cabo da Boa Esperança, 18°28′19″ E, 34°21′29″ S. Segue no manual do Atlas.

## Regiões

| Região | Códigos representados | Ponto | Convenção |
|---|---:|---|---|
| África | 58 | 15, 0 | M49 / área |
| América | 52 | -64.97, 15.13 | M49 / área |
| Ásia | 50 | 108, 35 | M49 / área |
| Europa | 49 | 15.5, 53.5 | M49 / área |
| Oceania | 24 | 166, -21 | M49 / área |
| Antártida | 1 | 0, -90 | M49 / área |
| América do Norte | 5 | -105, 47 | Sim |
| América do Sul | 14 | -59, -21 | Sim |
| Sudeste Asiático | 11 | 105.1, 12 | Sim |
| Leste Europeu | 10 | 25.09, 48.94 | Sim |
| Ásia Central | 5 | 63.9, 45.3 | Sim |
| América Central | 8 | -87.67, 14.28 | Sim |
| Caribe | 25 | -73, 15 | Sim |
| Norte da África | 7 | 9.55, 27.03 | Sim |
| Leste da Ásia | 7 | 114.14, 36.62 | Sim |
| Oriente Médio | 14 | 45, 28 | Sim |
| Chifre da África | 4 | 41.08, 10.18 | Sim |
| Sahel | 10 | -2.65, 13.91 | Sim |
| Cáucaso | 3 | 44.93, 40.34 | Sim |
| Bálcãs | 6 | 20.42, 42.68 | Sim |
| Golfo da Guiné | 9 | 4, 1 | Sim |

- M49 onde existe. O arquivo conserva somente códigos com geometria no contorno; obs lista as áreas ausentes. Taiwan e Kosovo não têm linha própria no quadro M49; continuam disponíveis individualmente.
- As seis convenções sem divisão M49 são Oriente Médio (recorte do Itamaraty citado pelo IPEA, sem Turquia; ITC/ONU inclui Turquia), Chifre da África (quatro países, Banco Mundial), Sahel (dez países, plano da ONU), Cáucaso (Cáucaso do Sul, Banco Mundial), Bálcãs (Bálcãs Ocidentais, Conselho da UE) e Golfo da Guiné (nove países da comissão, trecho de busca). São recortes para roteiro. As outras sub-regiões usam M49 e também são sinalizadas como convenções por variarem entre fontes.
- O ponto de rótulo vem de P625 quando disponível ou da mediana dos centros dos territórios do recorte. Nenhuma posição é apresentada como medição de centro oficial.

## Fontes e reutilização

- [Serviço de Dados IBGE](https://servicodados.ibge.gov.br/api/v1/paises) e [localidades](https://servicodados.ibge.gov.br/api/v1/localidades/paises): respostas JSON abertas; licença comercial específica da API não confirmada. [M49](https://unstats.un.org/unsd/methodology/m49/overview/): quadro em inglês aberto e lido; condições específicas de redistribuição da tabela não confirmadas.
- [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/): domínio público, uso comercial permitido. [World Atlas](https://github.com/topojson/world-atlas/blob/master/README.md): derivado de Natural Earth; pacote ISC. [Wikidata](https://www.wikidata.org/wiki/Wikidata:Licensing): dados estruturados sob CC0.
- Demais textos institucionais são referências factuais para nomes ou composições. Onde os termos comerciais específicos não foram encontrados, o campo uso_comercial registra isso. Os endereços e datas estão em fontes.

## Como conferir

1. node codex/entregas/C-44-validar.mjs — estrutura, fontes, classes com exceções justificadas, coordenadas, identidades de todas as geometrias, nomes únicos, comparação com o Atlas e composição das regiões.
2. node --check codex/entregas/C-44-validar.mjs e node atlas/tools/check-data.mjs.
3. Conferir por amostragem o IBGE (Bahrein, Brasil, Coreias), as páginas P625 de Ormuz e Bósforo, M49 (Sudeste Asiático) e a nota 9 do IPEA (Oriente Médio). As posições em 375 px e a integração no tocador ficam na tarefa seguinte. Nenhum arquivo do aplicativo foi alterado.
