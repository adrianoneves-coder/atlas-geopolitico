# O gasto militar dos EUA passa o dos 6 seguintes somados

- **Gancho (3 segundos):** "Some o gasto militar de China, Rússia, Alemanha, Índia, Reino Unido e Ucrânia. Ainda não chega no dos Estados Unidos."
- **Camada e país para mostrar:** https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=US&camada=mil
- **Duração-alvo:** 45 a 60 segundos.

## Roteiro
1. [0–5 s] "Some o gasto militar dos seis países seguintes do ranking. Ainda não chega no dos Estados Unidos." · Globo na camada "Gasto militar", com os EUA bem claros.
2. [5–15 s] "Os Estados Unidos gastaram 954 bilhões de dólares com defesa." · Perfil dos EUA, seção "Gasto militar".
3. [15–30 s] "O segundo é a China, com 336 bilhões. Depois vem a Rússia, com 190." · Ranking da camada: primeiras posições.
4. [30–45 s] "Somando os seis seguintes, China, Rússia, Alemanha, Índia, Reino Unido e Ucrânia, dá 905 bilhões. Menos que os 954 americanos. Só quando entra o sétimo, a Arábia Saudita, a soma passa: 988 bilhões." · Ranking com as posições 2 a 8 em destaque.
5. [45–55 s] "Pesa 3,1% do PIB americano. E o Brasil? 24 bilhões de dólares, 21º lugar entre 149 países com dado." · Clicar no Brasil no globo; mostrar a posição no topo do perfil.
6. [55–60 s] "O ranking completo está no Atlas. Link na descrição." · Globo inteiro na camada.

## Números usados
| Número | Valor | Ano | Fonte | Onde está no data.js |
|---|---|---|---|---|
| Gasto militar dos EUA | US$ 954 bi | 2025 | SIPRI, via Banco Mundial | `paises[a2=US].mil` |
| Gasto militar da China (2º) | US$ 336 bi | 2025 | SIPRI, via Banco Mundial | `paises[a2=CN].mil` |
| Gasto militar da Rússia (3º) | US$ 190 bi | 2025 | SIPRI, via Banco Mundial | `paises[a2=RU].mil` |
| Soma dos 6 seguintes (China, Rússia, Alemanha, Índia, Reino Unido, Ucrânia) | US$ 905 bi | 2025 | cálculo sobre data.js | soma de `paises[a2=CN|RU|DE|IN|GB|UA].mil` |
| Soma dos 7 seguintes (inclui Arábia Saudita) | US$ 988 bi | 2025 | cálculo sobre data.js | soma anterior + `paises[a2=SA].mil` |
| Gasto militar dos EUA (% do PIB) | 3,1% do PIB | 2025 | SIPRI, via Banco Mundial | `paises[a2=US].milPct` |
| Gasto militar do Brasil | US$ 24 bi | 2025 | SIPRI, via Banco Mundial | `paises[a2=BR].mil` |
| Posição do Brasil em gasto militar | 21º de 149 | 2025 | cálculo sobre data.js | ordem decrescente de `paises[].mil` |

## Legenda para o post
Os Estados Unidos gastaram US$ 954 bilhões com defesa. Os seis países seguintes, somados, chegam a US$ 905 bilhões. O Brasil aparece em 21º, com US$ 24 bilhões.
#defesa #eua #gastomilitar #geopolitica #atlasgeopolitico

## Cuidados
- Valores em dólares correntes. Não corrigem diferença de preços entre países: um soldado ou um tanque não custam o mesmo em todo lugar.
- Gasto não é capacidade. O dado não diz quem é "mais forte".
- A soma depende de quem tem dado: 149 países têm o valor em dólares. País sem dado não entra no ranking.
- Todos os sete países da soma têm o gasto de 2025, então a comparação é no mesmo ano.
