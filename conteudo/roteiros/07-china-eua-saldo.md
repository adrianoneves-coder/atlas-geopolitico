# O maior superávit e o maior déficit do mundo

- **Gancho (3 segundos):** "Um país vendeu ao mundo 1,19 trilhão de dólares a mais do que comprou. Outro comprou 1,32 trilhão a mais."
- **Camada e país para mostrar:** https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=CN&camada=saldo&aba=comparar&vs=US
- **Duração-alvo:** 45 a 60 segundos.

## Roteiro
1. [0–5 s] "Um país vendeu 1,19 trilhão de dólares a mais do que comprou. Outro comprou 1,32 trilhão a mais." · Globo na camada "Balança comercial": China em azul forte, EUA em vermelho forte.
2. [5–20 s] "A China exportou 3,77 trilhões em bens e importou 2,58 trilhões. Sobra um superávit de 1,19 trilhão. O maior do mapa." · Perfil da China, seção "Comércio exterior de bens".
3. [20–35 s] "Os Estados Unidos fazem o caminho inverso: exportaram 2,19 trilhões e importaram 3,51 trilhões. Déficit de 1,32 trilhão. O maior do mapa." · Aba Comparar com as linhas de exportação e importação.
4. [35–45 s] "Para ter escala: o segundo maior superávit, o da Alemanha, é de 221 bilhões. O da China é mais de cinco vezes isso." · Ranking da camada, lado "Maiores superávits".
5. [45–55 s] "E o Brasil? Superávit de 55 bilhões de dólares em bens." · Clicar no Brasil.
6. [55–60 s] "Déficit não é prejuízo e superávit não é lucro. É só a diferença entre o que entra e o que sai. Link na descrição." · Globo inteiro.

## Números usados
| Número | Valor | Ano | Fonte | Onde está no data.js |
|---|---|---|---|---|
| Saldo comercial de bens da China | +US$ 1,19 tri | 2025 | Banco Mundial (WDI) | `paises[a2=CN].exp − paises[a2=CN].imp` |
| Exportações de bens da China | US$ 3,77 tri | 2025 | Banco Mundial (WDI) | `paises[a2=CN].exp` |
| Importações de bens da China | US$ 2,58 tri | 2025 | Banco Mundial (WDI) | `paises[a2=CN].imp` |
| Saldo comercial de bens dos EUA | −US$ 1,32 tri | 2025 | Banco Mundial (WDI) | `paises[a2=US].exp − paises[a2=US].imp` |
| Exportações de bens dos EUA | US$ 2,19 tri | 2025 | Banco Mundial (WDI) | `paises[a2=US].exp` |
| Importações de bens dos EUA | US$ 3,51 tri | 2025 | Banco Mundial (WDI) | `paises[a2=US].imp` |
| 2º maior superávit: Alemanha | +US$ 221 bi | 2025 | Banco Mundial (WDI) | `paises[a2=DE].exp − paises[a2=DE].imp` |
| Superávit da China ÷ superávit da Alemanha | 5,4 vezes | 2025 | cálculo sobre data.js | saldo de CN ÷ saldo de DE |
| Saldo comercial de bens do Brasil | +US$ 55 bi | 2025 | Banco Mundial (WDI) | `paises[a2=BR].exp − paises[a2=BR].imp` |

## Legenda para o post
A China teve o maior superávit em bens do mapa: US$ 1,19 trilhão. Os EUA, o maior déficit: US$ 1,32 trilhão. O Brasil fechou com superávit de US$ 55 bilhões.
#comercio #china #eua #economia #atlasgeopolitico

## Cuidados
- É só comércio de **bens**. Serviços (tecnologia, finanças, turismo) ficam de fora e podem mudar bastante o quadro.
- O saldo é calculado pelo Atlas: exportações menos importações, as duas do Banco Mundial.
- Déficit não é "perder" e superávit não é "ganhar". O dado não diz se o resultado é bom ou ruim para o país.
- "Mais de cinco vezes" vem da razão de 5,4 entre os dois superávits.
- O vídeo não deve sugerir que o déficit americano é "por causa" da China: o saldo é com o mundo inteiro, não entre os dois.
