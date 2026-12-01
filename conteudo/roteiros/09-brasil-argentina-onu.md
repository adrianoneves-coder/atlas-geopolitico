# Brasil vota mais com a China; Argentina, com os EUA

- **Gancho (3 segundos):** "Vizinhos, parceiros, rivais no futebol. E na ONU votam de jeitos bem diferentes."
- **Camada e país para mostrar:** https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=BR&camada=alin&aba=comparar&vs=AR
- **Duração-alvo:** 45 a 60 segundos.

## Roteiro
1. [0–5 s] "Vizinhos, parceiros, rivais no futebol. E na ONU votam de jeitos bem diferentes." · Globo na camada "Alinhamento EUA ↔ China", focado na América do Sul.
2. [5–15 s] "Esse mapa mostra com quem cada país votou igual na Assembleia Geral da ONU em 2024: com os Estados Unidos ou com a China." · Legenda da camada, polos "China" e "EUA".
3. [15–28 s] "O Brasil votou igual à China em 79% das vezes. Igual aos Estados Unidos, em 37%. No Atlas, isso aparece como 'vota muito mais com a China'." · Perfil do Brasil, bloco "Votos na ONU".
4. [28–42 s] "A Argentina fez quase o espelho: 78% igual aos Estados Unidos e 43% igual à China. 'Vota mais com os EUA'." · Aba Comparar, os dois marcadores na régua.
5. [42–52 s] "Repara: os dois números de cada país não somam 100. Cada um é medido à parte, contra os EUA e contra a China. A régua mostra para que lado o país pende." · Destacar os marcadores na régua.
6. [52–60 s] "É um retrato de um ano de votos, não de amizade. Link na descrição." · Globo inteiro na camada.

## Números usados
| Número | Valor | Ano | Fonte | Onde está no data.js |
|---|---|---|---|---|
| Votos do Brasil iguais aos da China | 79% | 2024 | Bailey, Strezhnev e Voeten (votos na ONU) | `paises[a2=BR].voto.china` |
| Votos do Brasil iguais aos dos EUA | 37% | 2024 | Bailey, Strezhnev e Voeten (votos na ONU) | `paises[a2=BR].voto.eua` |
| Classificação do Brasil | Vota muito mais com a China | 2024 | Bailey, Strezhnev e Voeten (votos na ONU) | `paises[a2=BR].alin` (−0,71) |
| Votos da Argentina iguais aos dos EUA | 78% | 2024 | Bailey, Strezhnev e Voeten (votos na ONU) | `paises[a2=AR].voto.eua` |
| Votos da Argentina iguais aos da China | 43% | 2024 | Bailey, Strezhnev e Voeten (votos na ONU) | `paises[a2=AR].voto.china` |
| Classificação da Argentina | Vota mais com os EUA | 2024 | Bailey, Strezhnev e Voeten (votos na ONU) | `paises[a2=AR].alin` (0,59) |
| Ano das votações | 2024 | 2024 | Bailey, Strezhnev e Voeten (votos na ONU) | `meta.onu.ano` |

## Legenda para o post
Na Assembleia Geral da ONU em 2024, o Brasil votou igual à China em 79% das vezes e igual aos EUA em 37%. A Argentina fez quase o contrário: 78% com os EUA e 43% com a China.
#onu #brasil #argentina #geopolitica #atlasgeopolitico

## Cuidados
- Concordância de votos não é aliança, acordo comercial nem simpatia entre governos. É só a frequência com que o voto foi igual.
- Os números são de um único ano (2024). Governos mudam e o padrão de voto pode mudar junto. Não generalizar para "sempre".
- A Assembleia Geral vota muitos temas diferentes, e a base não separa por assunto. O dado não diz em que temas os dois países divergem.
- Sem juízo sobre qual lado é "certo". O vídeo descreve, não recomenda.
- O data.js não traz quantas votações houve nem em quantas EUA e China votaram igual. Não fazer contas com as duas porcentagens além de mostrá-las.
