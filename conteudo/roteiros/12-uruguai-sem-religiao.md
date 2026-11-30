# O vizinho do Brasil onde a maioria não tem religião

- **Gancho (3 segundos):** "Só um país das Américas tem 'sem religião' como o maior grupo. E ele faz fronteira com o Brasil."
- **Camada e país para mostrar:** https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=UY&camada=rel&aba=comparar&vs=BR
- **Duração-alvo:** 45 a 60 segundos.

## Roteiro
1. [0–5 s] "Só um país das Américas tem 'sem religião' como o maior grupo. E ele faz fronteira com o Brasil." · Globo na camada "Religião predominante", com as Américas quase todas na cor do cristianismo.
2. [5–15 s] "É o Uruguai. Lá, 52% das pessoas se declaram sem religião. Os cristãos são 44%." · Perfil do Uruguai, seção "Religião predominante".
3. [15–28 s] "Do outro lado da fronteira, o retrato muda: no Brasil, 81% são cristãos e 13% sem religião." · Aba Comparar, as duas linhas de religião.
4. [28–42 s] "No mundo, 'sem religião' é o maior grupo em 9 países do mapa: China, Coreia do Norte, Coreia do Sul, Japão, Nova Zelândia, Países Baixos, Tchéquia, Vietnã e o Uruguai." · Clicar em cada um, ou mostrar o globo com a cor cinza em destaque.
5. [42–52 s] "Para comparar: o cristianismo é o maior grupo em 101 países do mapa." · Painel da camada com a contagem por religião.
6. [52–60 s] "Os dados são de 2020, do Pew Research Center. Link na descrição." · Globo inteiro na camada.

## Números usados
| Número | Valor | Ano | Fonte | Onde está no data.js |
|---|---|---|---|---|
| Uruguai: sem religião | 52% | 2020 | Pew Research Center, via OWID | `paises[a2=UY].relPct` (52,4) |
| Uruguai: cristãos | 44% | 2020 | Pew Research Center, via OWID | `paises[a2=UY].relDet` ("sem religião 52% · cristãos 44% · outras religiões 2,5%") |
| Brasil: cristãos e sem religião | 81% e 13% | 2020 | Pew Research Center, via OWID | `paises[a2=BR].relDet` ("cristãos 81% · sem religião 13% · outras religiões 5,7%") |
| Países onde "sem religião" é o maior grupo | 9 | 2020 | cálculo sobre data.js | contagem de `paises[].rel === "Sem religião"` |
| Países onde o cristianismo é o maior grupo | 101 | 2020 | cálculo sobre data.js | contagem de `paises[].rel === "Cristianismo"` |

## Legenda para o post
No Uruguai, 52% das pessoas se declaram sem religião, o maior grupo do país. É o único caso nas Américas. No Brasil, 81% são cristãos.
#religiao #uruguai #brasil #sociedade #atlasgeopolitico

## Cuidados
- "Sem religião" é uma categoria de pesquisa. Não quer dizer que todos sejam ateus.
- Os dados são de 2020. Nada aqui diz se o número está subindo ou caindo.
- O vídeo descreve, não compara qual situação é melhor. Sem juízo sobre religiões ou sobre quem não tem religião.
- "Único nas Américas" vale para os países que o Atlas mostra; três territórios do mapa não têm dado de religião.
