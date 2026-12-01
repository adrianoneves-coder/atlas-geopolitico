# Do Uruguai à Venezuela: a estabilidade na América do Sul

- **Gancho (3 segundos):** "Na mesma América do Sul, a nota de risco político vai de 24 a 80."
- **Camada e país para mostrar:** https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=BR&camada=risco
- **Duração-alvo:** 45 a 60 segundos.

## Roteiro
1. [0–5 s] "Na mesma América do Sul, a nota de risco político vai de 24 a 80." · Globo na camada "Risco de tensão política", focado no continente.
2. [5–15 s] "É um índice de 0 a 100. Quanto mais alto, mais instável o país é avaliado. Vem de um indicador do Banco Mundial." · Legenda da camada, de "0 · estável" a "100 · instável".
3. [15–27 s] "O mais estável do continente é o Uruguai: 24, risco baixo. Chile e Argentina vêm empatados, com 47." · Clicar no Uruguai, depois no Chile e na Argentina.
4. [27–40 s] "O Brasil marca 58. Ainda é 'moderado', mas perto da faixa de cima. No mundo, é o 64º de 169, contando do mais instável." · Perfil do Brasil com a posição no topo.
5. [40–52 s] "Mais acima vêm a Colômbia, com 69, risco alto, e a Venezuela, com 80, a nota mais alta do continente." · Clicar na Colômbia e na Venezuela.
6. [52–60 s] "Doze países, uma régua só. Veja o seu no link da descrição." · Globo com a América do Sul inteira.

## Números usados
| Número | Valor | Ano | Fonte | Onde está no data.js |
|---|---|---|---|---|
| Risco de tensão política: Uruguai | 24/100 (Baixo) | 2025 | Banco Mundial (WGI) | `paises[a2=UY].risco` |
| Risco de tensão política: Chile | 47/100 (Moderado) | 2025 | Banco Mundial (WGI) | `paises[a2=CL].risco` |
| Risco de tensão política: Argentina | 47/100 (Moderado) | 2025 | Banco Mundial (WGI) | `paises[a2=AR].risco` |
| Risco de tensão política: Brasil | 58/100 (Moderado) | 2025 | Banco Mundial (WGI) | `paises[a2=BR].risco` |
| Posição do Brasil no ranking mundial (do mais instável) | 64º de 169 | 2025 | cálculo sobre data.js | ordem decrescente de `paises[].risco` |
| Risco de tensão política: Colômbia | 69/100 (Alto) | 2025 | Banco Mundial (WGI) | `paises[a2=CO].risco` |
| Risco de tensão política: Venezuela | 80/100 (Crítico) | 2025 | Banco Mundial (WGI) | `paises[a2=VE].risco` |
| Países sul-americanos com o índice | 12 | 2025 | cálculo sobre data.js | `paises[regiao=South America].risco` |

## Legenda para o post
O índice de risco de tensão política vai de 24 no Uruguai a 80 na Venezuela. O Brasil marca 58, ainda na faixa moderada. Chile e Argentina empatam em 47.
#politica #americadosul #brasil #geopolitica #atlasgeopolitico

## Cuidados
- O índice é o indicador de estabilidade política do Banco Mundial (WGI), invertido pelo Atlas para a escala de 0 a 100. É uma estimativa feita a partir de pesquisas e avaliações, não uma medição direta.
- Não é risco para turista, nota de crédito nem previsão de crise.
- As faixas "baixo", "moderado", "alto" e "crítico" são cortes do próprio Atlas, não do Banco Mundial.
- O dado não explica por que um país está mais alto que outro. Não atribuir a nota a um governo ou a um partido.
- As Ilhas Malvinas aparecem no Atlas na América do Sul, mas sem esse índice; por isso são 12 países com nota.
