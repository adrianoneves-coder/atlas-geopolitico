# Noruega: vende petróleo, mas a luz vem da água

- **Gancho (3 segundos):** "Esse país produz 15 vezes o petróleo e o gás que consome."
- **Camada e país para mostrar:** https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=NO&camada=og
- **Duração-alvo:** 45 a 60 segundos.

## Roteiro
1. [0–5 s] "Esse país produz 15 vezes o petróleo e o gás que consome." · Globo na camada "Autossuficiência em petróleo e gás", zoom no norte da Europa.
2. [5–15 s] "É a Noruega. 5,6 milhões de habitantes, e a conta dá 15,1 vezes. É o maior excedente do mapa." · Perfil da Noruega aberto, mostrando "produz 15,1× o que consome".
3. [15–25 s] "Para ter ideia: o segundo da lista, o Catar, produz 4,1 vezes o que consome." · Abrir o ranking da camada, lado "Maiores excedentes".
4. [25–35 s] "Petróleo, gás e carvão são 62% de tudo o que a Noruega exporta em bens." · Rolar até "Combustíveis no comércio exterior".
5. [35–50 s] "Agora a virada: a eletricidade de lá é 99% de baixo carbono. Só a água, nas hidrelétricas, responde por 90%." · Rolar até "De onde vem a eletricidade"; destacar a barra da hidrelétrica.
6. [50–60 s] "Exporta combustível e acende a luz com água. Os dois números estão no Atlas, link na descrição." · Trocar para a camada "Eletricidade de baixo carbono" com a Noruega selecionada.

## Números usados
| Número | Valor | Ano | Fonte | Onde está no data.js |
|---|---|---|---|---|
| Petróleo e gás na Noruega: produção ÷ consumo | produz 15,1× o que consome | 2024 | Energy Institute, via OWID | `paises[a2=NO].en.og` |
| Posição da Noruega nos excedentes de petróleo e gás | 1º de 77 | 2024 | cálculo sobre data.js | ordem decrescente de `paises[].en.og` |
| 2º maior excedente: Catar | produz 4,1× o que consome | 2024 | Energy Institute, via OWID | `paises[a2=QA].en.og` |
| População da Noruega | 5,6 mi | 2025 | Banco Mundial (WDI) | `paises[a2=NO].pop` |
| Combustíveis nas exportações de bens da Noruega | 62% | 2025 | Banco Mundial (WDI), a partir do UN Comtrade | `paises[a2=NO].comb.xPct` |
| Eletricidade de baixo carbono na Noruega | 99% | 2025 | Ember, via OWID | `paises[a2=NO].en.elec.limpa` |
| Hidrelétrica na eletricidade da Noruega | 90% | 2025 | Ember, via OWID | `paises[a2=NO].en.elec.mix[0].pct` |

## Legenda para o post
A Noruega produz 15,1 vezes o petróleo e o gás que consome, o maior excedente do mapa. Combustíveis são 62% das exportações de bens. Mesmo assim, 99% da eletricidade do país é de baixo carbono, 90% só de hidrelétricas.
#energia #petroleo #noruega #geopolitica #atlasgeopolitico

## Cuidados
- A razão de 15,1 compara produção e consumo de petróleo e gás somados, em Mtep (2024). Não é o volume exportado.
- Eletricidade não é toda a energia: o consumo de petróleo e gás dentro do país continua existindo (é o "1" da razão).
- Os anos são diferentes: 2024 na energia fóssil, 2025 na eletricidade e no comércio.
- O dado não mostra que o dinheiro do petróleo paga a eletricidade limpa, nem o contrário. São dois fatos lado a lado, não causa e efeito.
