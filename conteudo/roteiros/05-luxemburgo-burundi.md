# Luxemburgo x Burundi: 600 vezes mais PIB por pessoa

- **Gancho (3 segundos):** "Num país, o PIB por pessoa passa de 147 mil dólares. No outro, fica em 230."
- **Camada e país para mostrar:** https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=LU&camada=gdppc&aba=comparar&vs=BI
- **Duração-alvo:** 45 a 60 segundos.

## Roteiro
1. [0–5 s] "Num país, o PIB por pessoa passa de 147 mil dólares. No outro, fica em 230." · Globo na camada "PIB per capita", com a Europa clara e a África escura.
2. [5–15 s] "O primeiro é Luxemburgo: 147.300 dólares por habitante. É o maior do mapa." · Perfil de Luxemburgo, bloco "PIB per capita".
3. [15–25 s] "O segundo é o Burundi, na África Oriental: 230 dólares. É o menor entre os 168 países com dado." · Aba Comparar, barras dos dois países.
4. [25–40 s] "Dividindo um pelo outro, dá mais de 600 vezes. Exatamente, 629." · Barras lado a lado; texto "629×" na edição.
5. [40–52 s] "E o tamanho? Luxemburgo tem 687 mil habitantes. O Burundi, 14,4 milhões. O Brasil fica no meio do caminho: 10.700 dólares por pessoa." · Mostrar a linha "População" no comparador; depois clicar no Brasil.
6. [52–60 s] "PIB per capita é média. Ajuda a ver distância entre países, não a vida de cada um. Link na descrição." · Globo inteiro na camada.

## Números usados
| Número | Valor | Ano | Fonte | Onde está no data.js |
|---|---|---|---|---|
| PIB per capita de Luxemburgo | US$ 147.300 | 2025 | Banco Mundial (WDI) | `paises[a2=LU].gdppc` |
| PIB per capita do Burundi | US$ 230 | 2025 | Banco Mundial (WDI) | `paises[a2=BI].gdppc` |
| Razão entre os dois | 629,3 vezes | 2025 | cálculo sobre data.js | `paises[a2=LU].gdppc ÷ paises[a2=BI].gdppc` |
| Países com PIB per capita no mapa | 168 | 2025 | cálculo sobre data.js | contagem de `paises[].gdppc` |
| População de Luxemburgo | 687 mil | 2025 | Banco Mundial (WDI) | `paises[a2=LU].pop` |
| População do Burundi | 14,4 mi | 2025 | Banco Mundial (WDI) | `paises[a2=BI].pop` |
| PIB per capita do Brasil | US$ 10.700 | 2025 | Banco Mundial (WDI) | `paises[a2=BR].gdppc` |

## Legenda para o post
Luxemburgo tem o maior PIB per capita do mapa: US$ 147.300. O Burundi, o menor: US$ 230. A distância passa de 600 vezes. O Brasil fica em US$ 10.700.
#economia #pibpercapita #desigualdade #geopolitica #atlasgeopolitico

## Cuidados
- PIB per capita é o PIB dividido pela população. Não é salário, não é renda das famílias e não mostra como a renda se distribui dentro do país.
- Em país muito pequeno, a média pode ser puxada por poucos setores. O dado não diz quanto do PIB fica com quem mora lá.
- Valores em dólares correntes, sem ajuste pelo custo de vida (paridade de poder de compra). Com esse ajuste a distância mudaria; o Atlas não traz esse número.
- "Maior" e "menor" valem para os 168 países com dado no Atlas, não para todos os territórios do mundo.
