# Brasil: a 2ª eletricidade mais limpa entre os gigantes

- **Gancho (3 segundos):** "Dos dez países que mais geram eletricidade no mundo, só um é mais limpo que o Brasil."
- **Camada e país para mostrar:** https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=BR&camada=limpa
- **Duração-alvo:** 45 a 60 segundos.

## Roteiro
1. [0–5 s] "Dos dez países que mais geram eletricidade no mundo, só um é mais limpo que o Brasil." · Globo na camada "Eletricidade de baixo carbono", girando até a América do Sul.
2. [5–15 s] "No Brasil, 89% da eletricidade vem de fontes de baixo carbono. Isso quer dizer renováveis mais nuclear." · Perfil do Brasil aberto; destacar a linha "Baixo carbono (nuclear + renováveis): 89%".
3. [15–30 s] "A água ainda é a base: 52% vem de hidrelétricas. Mas o vento já dá 16%, e o sol, 12%." · Rolar até "De onde vem a eletricidade" e passar pelas três barras.
4. [30–45 s] "Entre os grandes, só a França passa o Brasil, com 95%, a maior parte nuclear: 69%. Os Estados Unidos ficam em 43%. A China, em 42%. A Índia, em 27%." · Clicar em França, Estados Unidos, China e Índia no globo, mostrando o número de cada um.
5. [45–55 s] "E tem mais: o Brasil produz 1,3 vez o petróleo e o gás que consome. Então limpo na tomada não quer dizer longe do petróleo." · Trocar para a camada "Autossuficiência em petróleo e gás" com o Brasil selecionado.
6. [55–60 s] "Abre o link na descrição e compara o seu país." · Voltar para a camada de baixo carbono, globo inteiro.

## Números usados
| Número | Valor | Ano | Fonte | Onde está no data.js |
|---|---|---|---|---|
| Eletricidade de baixo carbono no Brasil | 89% | 2025 | Ember, via OWID | `paises[a2=BR].en.elec.limpa` |
| Hidrelétrica na eletricidade do Brasil | 52% | 2025 | Ember, via OWID | `paises[a2=BR].en.elec.mix[0].pct` (51,8) |
| Eólica na eletricidade do Brasil | 16% | 2025 | Ember, via OWID | `paises[a2=BR].en.elec.mix[1].pct` (15,7) |
| Solar na eletricidade do Brasil | 12% | 2025 | Ember, via OWID | `paises[a2=BR].en.elec.mix[2].pct` (11,8) |
| Posição do Brasil entre os 10 que mais geram eletricidade | 2º de 10 | 2025 | cálculo sobre data.js | 10 maiores por `paises[].en.elec.twh` (CN, US, IN, RU, JP, BR, CA, KR, FR, DE), ordenados por `en.elec.limpa` |
| Eletricidade de baixo carbono na França | 95% | 2025 | Ember, via OWID | `paises[a2=FR].en.elec.limpa` |
| Nuclear na eletricidade da França | 69% | 2025 | Ember, via OWID | `paises[a2=FR].en.elec.mix[0].pct` (68,8) |
| Eletricidade de baixo carbono nos EUA | 43% | 2025 | Ember, via OWID | `paises[a2=US].en.elec.limpa` |
| Eletricidade de baixo carbono na China | 42% | 2025 | Ember, via OWID | `paises[a2=CN].en.elec.limpa` |
| Eletricidade de baixo carbono na Índia | 27% | 2025 | Ember, via OWID | `paises[a2=IN].en.elec.limpa` |
| Petróleo e gás no Brasil: produção ÷ consumo | produz 1,3× o que consome | 2024 | Energy Institute, via OWID | `paises[a2=BR].en.og` |

## Legenda para o post
Dos dez países que mais geram eletricidade, só a França tem uma parcela de baixo carbono maior que a do Brasil (95% contra 89%). Água, vento e sol puxam a conta. Mas o Brasil também produz mais petróleo e gás do que consome.
#energia #eletricidade #brasil #geopolitica #atlasgeopolitico

## Cuidados
- É só a **eletricidade**, não toda a energia do país. Carro, caminhão e indústria queimam combustível que não entra nessa conta.
- "Baixo carbono" soma renováveis e nuclear. Não é o mesmo que "renovável".
- O recorte "dez maiores" é feito pela geração total em TWh, número que está no data.js mas não aparece na tela do Atlas.
- A autossuficiência em petróleo e gás (2024) e a eletricidade (2025) são de anos diferentes.
- Os dados não dizem por que a matriz é assim. Não atribuir o resultado a uma política ou a um governo.
