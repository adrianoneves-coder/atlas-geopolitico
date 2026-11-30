# A China compra mais do Brasil que os 4 seguintes somados

- **Gancho (3 segundos):** "Quem mais compra do Brasil não é o vizinho nem os Estados Unidos."
- **Camada e país para mostrar:** https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=BR
- **Duração-alvo:** 45 a 60 segundos.

## Roteiro
1. [0–5 s] "Quem mais compra do Brasil não é o vizinho nem os Estados Unidos." · Globo com o Brasil selecionado e as rotas de comércio saindo dele.
2. [5–15 s] "É a China. O Brasil vendeu 104 bilhões de dólares para lá." · Perfil do Brasil, seção "Para onde exporta", com a China no topo.
3. [15–30 s] "Agora soma os quatro seguintes da lista: Estados Unidos, 38 bilhões. Argentina, 17. Países Baixos, 12. México, 8,6. Dá 75 bilhões. Menos que a China sozinha." · Passar pela lista de cima para baixo; somar na edição.
4. [30–42 s] "E o que sai daqui? O maior grupo é de produtos vegetais, como grãos, soja e café: 24% do que o Brasil exporta." · Rolar até "O que mais exporta".
5. [42–52 s] "O caminho de volta também é grande: o Brasil comprou 56 bilhões de dólares da China." · Seção "De onde importa".
6. [52–60 s] "As setas no globo mostram esse fluxo. Abre o link e vê os parceiros do seu país." · Globo com as rotas.

## Números usados
| Número | Valor | Ano | Fonte | Onde está no data.js |
|---|---|---|---|---|
| Exportações do Brasil para a China | US$ 104 bi | 2023 | UN Comtrade, via WITS | `paises[a2=BR].parcExp[0].v` |
| Exportações do Brasil para Estados Unidos | US$ 38 bi | 2023 | UN Comtrade, via WITS | `paises[a2=BR].parcExp[1].v` |
| Exportações do Brasil para Argentina | US$ 17 bi | 2023 | UN Comtrade, via WITS | `paises[a2=BR].parcExp[2].v` |
| Exportações do Brasil para Países Baixos | US$ 12 bi | 2023 | UN Comtrade, via WITS | `paises[a2=BR].parcExp[3].v` |
| Exportações do Brasil para México | US$ 8,6 bi | 2023 | UN Comtrade, via WITS | `paises[a2=BR].parcExp[4].v` |
| Soma dos 4 destinos seguintes | US$ 75 bi | 2023 | cálculo sobre data.js | soma de `paises[a2=BR].parcExp[1..4].v` |
| Maior grupo exportado: produtos vegetais (grãos, soja, café) | 24% | 2023 | UN Comtrade, via WITS | `paises[a2=BR].prod[0].pct` |
| Importações do Brasil vindas da China | US$ 56 bi | 2023 | UN Comtrade, via WITS | `paises[a2=BR].parcImp[0].v` |

## Legenda para o post
O Brasil vendeu US$ 104 bilhões para a China. Estados Unidos, Argentina, Países Baixos e México, somados, ficam em US$ 75 bilhões. E da China vieram US$ 56 bilhões em compras.
#comercio #brasil #china #exportacao #atlasgeopolitico

## Cuidados
- Os parceiros são de 2023, enquanto o total de exportações do Brasil no Atlas é de 2025. Não dividir um pelo outro para tirar "parcela da China": os anos não batem.
- O destino registrado no comércio pode ser um porto de passagem. O dado não diz onde o produto é consumido (vale para todos os parceiros, inclusive os Países Baixos).
- O dado mostra para onde o Brasil vende, não quem "depende" de quem. Evitar conclusões de dependência ou de lado político.
