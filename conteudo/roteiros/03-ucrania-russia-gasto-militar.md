# Ucrânia põe 40% do PIB na defesa. E a Rússia?

- **Gancho (3 segundos):** "De cada 100 dólares que a economia da Ucrânia produz, 40 vão para a defesa."
- **Camada e país para mostrar:** https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=UA&camada=milpib&aba=comparar&vs=RU
- **Duração-alvo:** 45 a 60 segundos.

## Roteiro
1. [0–5 s] "De cada 100 dólares que a economia da Ucrânia produz, 40 vão para a defesa." · Globo na camada "Gasto militar (% do PIB)", com a Ucrânia em destaque.
2. [5–15 s] "São 40% do PIB. Ninguém no mapa chega perto. O segundo da lista, a Argélia, está em 8,8%." · Ranking da camada, com a Ucrânia no topo e a Argélia logo abaixo.
3. [15–30 s] "Em dinheiro: 84 bilhões de dólares, num PIB de 214 bilhões." · Aba Comparar aberta, linhas "Gasto militar" e "PIB nominal".
4. [30–45 s] "A Rússia gasta mais em dólares: 190 bilhões. Mas a economia russa é de 2,56 trilhões. Então o peso é 7,5% do PIB." · Mesma tela, apontando as barras da Rússia.
5. [45–55 s] "Para comparar: o Brasil gasta 1,1% do PIB. E o mapa de conflitos marca a guerra entre os dois com 94.099 mortes registradas no período." · Clicar no Brasil rapidamente; depois voltar à Ucrânia com a camada de conflitos ligada.
6. [55–60 s] "Mesmo assunto, duas réguas. Link na descrição." · Globo com os dois países.

## Números usados
| Número | Valor | Ano | Fonte | Onde está no data.js |
|---|---|---|---|---|
| Gasto militar da Ucrânia (% do PIB) | 40% do PIB | 2025 | SIPRI, via Banco Mundial | `paises[a2=UA].milPct` (39,56) |
| Gasto militar da Ucrânia (US$) | US$ 84 bi | 2025 | SIPRI, via Banco Mundial | `paises[a2=UA].mil` |
| PIB da Ucrânia | US$ 214 bi | 2025 | Banco Mundial (WDI) | `paises[a2=UA].gdp` |
| 2º maior gasto militar em % do PIB: Argélia | 8,8% do PIB | 2025 | SIPRI, via Banco Mundial | `paises[a2=DZ].milPct` |
| Gasto militar da Rússia (US$) | US$ 190 bi | 2025 | SIPRI, via Banco Mundial | `paises[a2=RU].mil` |
| PIB da Rússia | US$ 2,56 tri | 2025 | Banco Mundial (WDI) | `paises[a2=RU].gdp` |
| Gasto militar da Rússia (% do PIB) | 7,5% do PIB | 2025 | SIPRI, via Banco Mundial | `paises[a2=RU].milPct` |
| Gasto militar do Brasil (% do PIB) | 1,1% do PIB | 2025 | SIPRI, via Banco Mundial | `paises[a2=BR].milPct` |
| Mortes em violência organizada na Ucrânia | 94.099 | 11/2025 a 10/2026 | UCDP (Uppsala) | `paises[a2=UA].conf.mortes` |

## Legenda para o post
A Ucrânia gasta o equivalente a 40% do PIB com defesa. A Rússia gasta mais em dólares (US$ 190 bi contra US$ 84 bi), mas isso pesa 7,5% de uma economia bem maior. Duas réguas, duas leituras.
#defesa #ucrania #russia #geopolitica #atlasgeopolitico

## Cuidados
- Gasto militar em % do PIB mede peso na economia, não poder militar. Ajuda externa recebida em armas pode não aparecer nesse número.
- O PIB da Ucrânia em 2025 é de um país em guerra. A razão muda muito se o PIB cair ou subir.
- As 94.099 mortes são do período 11/2025 a 10/2026, contadas pelo UCDP só em eventos de violência organizada; o período não é o mesmo ano do gasto (2025).
- Os dados mostram gasto alto e guerra ao mesmo tempo. Não usar o vídeo para dizer quanto do gasto "é por causa" da guerra: o dado não separa isso.
- Sem juízo sobre os dois governos. Mostrar números, não lados.
