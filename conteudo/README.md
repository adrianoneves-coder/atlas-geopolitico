# Roteiros de conteúdo

Doze roteiros de vídeo curto (45 a 60 segundos) tirados dos dados do Atlas Geopolítico. Cada um traz o gancho, o roteiro com tempos, o link do Atlas já no estado certo, a tabela dos números usados (com o caminho de cada um em `atlas/js/data.js`), a legenda do post e os cuidados de leitura.

Todos os números vêm do `data.js` gerado em 30/11/2026 e podem ser recalculados com:

```
node codex/entregas/C-05-analise.mjs
```

Se o `data.js` for regenerado, rode o script de novo antes de gravar: ele avisa quando um número mudou de dono (por exemplo, se outro país passar a liderar um ranking) e confere se cada link ainda abre no estado descrito.

## Índice

| Nº | Título | Tema | Link do Atlas |
|---|---|---|---|
| 01 | [Brasil: a 2ª eletricidade mais limpa entre os gigantes](roteiros/01-brasil-eletricidade-limpa.md) | Energia | [#pais=BR&camada=limpa](https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=BR&camada=limpa) |
| 02 | [Noruega: vende petróleo, mas a luz vem da água](roteiros/02-noruega-petroleo-e-agua.md) | Energia | [#pais=NO&camada=og](https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=NO&camada=og) |
| 03 | [Ucrânia põe 40% do PIB na defesa. E a Rússia?](roteiros/03-ucrania-russia-gasto-militar.md) | Defesa | [#pais=UA&camada=milpib&aba=comparar&vs=RU](https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=UA&camada=milpib&aba=comparar&vs=RU) |
| 04 | [O gasto militar dos EUA passa o dos 6 seguintes somados](roteiros/04-eua-gasto-militar.md) | Defesa | [#pais=US&camada=mil](https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=US&camada=mil) |
| 05 | [Luxemburgo x Burundi: 600 vezes mais PIB por pessoa](roteiros/05-luxemburgo-burundi.md) | Economia | [#pais=LU&camada=gdppc&aba=comparar&vs=BI](https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=LU&camada=gdppc&aba=comparar&vs=BI) |
| 06 | [A bolsa da Índia vale 2,7 vezes o PIB do país](roteiros/06-india-bolsa.md) | Economia | [#pais=IN&camada=mcap&aba=comparar&vs=BR](https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=IN&camada=mcap&aba=comparar&vs=BR) |
| 07 | [O maior superávit e o maior déficit do mundo](roteiros/07-china-eua-saldo.md) | Economia | [#pais=CN&camada=saldo&aba=comparar&vs=US](https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=CN&camada=saldo&aba=comparar&vs=US) |
| 08 | [A China compra mais do Brasil que os 4 seguintes somados](roteiros/08-brasil-china-exportacoes.md) | Comércio | [#pais=BR](https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=BR) |
| 09 | [Brasil vota mais com a China; Argentina, com os EUA](roteiros/09-brasil-argentina-onu.md) | Política | [#pais=BR&camada=alin&aba=comparar&vs=AR](https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=BR&camada=alin&aba=comparar&vs=AR) |
| 10 | [Do Uruguai à Venezuela: a estabilidade na América do Sul](roteiros/10-america-do-sul-risco.md) | Política | [#pais=BR&camada=risco](https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=BR&camada=risco) |
| 11 | [Por que o México aparece como guerra no mapa](roteiros/11-mexico-conflitos.md) | Conflitos | [#pais=MX](https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=MX) |
| 12 | [O vizinho do Brasil onde a maioria não tem religião](roteiros/12-uruguai-sem-religiao.md) | Sociedade | [#pais=UY&camada=rel&aba=comparar&vs=BR](https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=UY&camada=rel&aba=comparar&vs=BR) |

Temas: energia 2, defesa 2, economia 3, política 2, comércio 1, conflitos 1, sociedade 1. O Brasil está no próprio link em 6 roteiros (01, 06, 08, 09, 10 e 12) e entra como comparação no texto de outros 5 (03, 04, 05, 07 e 11).

## Antes de gravar

- Abra o link e confira se o número na tela é o mesmo do roteiro. O Atlas arredonda do mesmo jeito que o script.
- Leia a seção "Cuidados" do roteiro: é o que o dado não permite dizer.
- O site só mostra o que está na `main`. Se os dados forem atualizados, rode o script antes.
