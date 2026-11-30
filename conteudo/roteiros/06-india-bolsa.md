# A bolsa da Índia vale 2,7 vezes o PIB do país

- **Gancho (3 segundos):** "As empresas na bolsa da Índia valem mais de 10 trilhões de dólares."
- **Camada e país para mostrar:** https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=IN&camada=mcap&aba=comparar&vs=BR
- **Duração-alvo:** 45 a 60 segundos.

## Roteiro
1. [0–5 s] "As empresas na bolsa da Índia valem mais de 10 trilhões de dólares." · Globo na camada "Valor da bolsa", com a Índia em destaque.
2. [5–15 s] "São 10,56 trilhões. É a terceira maior bolsa do mapa, atrás só dos Estados Unidos e da China." · Ranking da camada com as três primeiras posições.
3. [15–28 s] "Agora o PIB da Índia: 3,96 trilhões. A bolsa vale 2,7 vezes a economia do ano." · Aba Comparar: linhas "Valor da bolsa" e "PIB nominal" da Índia.
4. [28–45 s] "E o Brasil? A bolsa brasileira vale 871 bilhões de dólares, para um PIB de 2,28 trilhões. Ou seja, 38% do PIB." · Mesma tela, barras do Brasil.
5. [45–55 s] "Bolsa grande em relação ao PIB quer dizer que as empresas listadas lá valem muito em comparação com o que o país produz num ano. Não quer dizer que a economia é maior." · Voltar para o globo na camada.
6. [55–60 s] "Compare o seu país no Atlas. Link na descrição." · Globo inteiro.

## Números usados
| Número | Valor | Ano | Fonte | Onde está no data.js |
|---|---|---|---|---|
| Valor da bolsa da Índia | US$ 10,56 tri | 2025 | Banco Mundial (WDI) | `paises[a2=IN].mcap` |
| Posição da Índia no valor da bolsa | 3º de 71 (atrás de Estados Unidos e China) | 2025 | cálculo sobre data.js | ordem decrescente de `paises[].mcap` |
| PIB da Índia | US$ 3,96 tri | 2025 | Banco Mundial (WDI) | `paises[a2=IN].gdp` |
| Bolsa ÷ PIB na Índia | 2,7 vezes | 2025 | cálculo sobre data.js | `paises[a2=IN].mcap ÷ paises[a2=IN].gdp` |
| Valor da bolsa do Brasil | US$ 871 bi | 2025 | Banco Mundial (WDI) | `paises[a2=BR].mcap` |
| PIB do Brasil | US$ 2,28 tri | 2025 | Banco Mundial (WDI) | `paises[a2=BR].gdp` |
| Bolsa ÷ PIB no Brasil | 38% | 2025 | cálculo sobre data.js | `paises[a2=BR].mcap ÷ paises[a2=BR].gdp` |

## Legenda para o post
A bolsa da Índia vale US$ 10,56 trilhões, 2,7 vezes o PIB do país. É a 3ª maior do mapa. No Brasil, a bolsa vale US$ 871 bilhões, ou 38% do PIB.
#economia #bolsa #india #brasil #atlasgeopolitico

## Cuidados
- Valor da bolsa é um estoque (quanto valem as empresas hoje). PIB é um fluxo (o que o país produz no ano). A razão é um indicador comum, mas não diz que "a bolsa é maior que a economia".
- O valor de mercado muda todo dia com o preço das ações. O número do Atlas é o do ano indicado.
- Só 71 países têm esse dado no Atlas, e os anos variam entre países (para alguns o último valor é antigo). Os quatro números deste vídeo são de 2025.
- O dado não explica por que a bolsa indiana vale tanto. Evitar afirmar causa.
