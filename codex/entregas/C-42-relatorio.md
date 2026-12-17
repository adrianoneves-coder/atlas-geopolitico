# C-42 · Protótipos de animação para o mapa

Abra [Animações](../../atlas/lab/animacoes/index.html) pelo laboratório, dispare cada quadro e toque em **De novo** para repetir.

| Protótipo | O que observar | O que muda a cada quadro |
|---|---|---|
| Navios na rota | Dois navios saem e os outros formam fila dentro do Golfo. | Posição, rotação e opacidade dos navios e opacidade do bloqueio. |
| O fluxo que seca | A faixa entre Ormuz e Malaca afina. Os destaques dos destinos somem em sequência ilustrativa. | Opacidade e espessura da faixa. O próprio traço representa o volume. |
| O preço que sobe | O ponto percorre a alta no preço ilustrativo do barril. | Posição do ponto e máscara da linha por transformações. O texto muda quando o valor inteiro muda. |
| A onda da consequência | A câmera segue quatro passos e termina com o Brasil em destaque. | Transformação de um único mapa e opacidade dos destaques. Os textos e estados da cadeia mudam na troca de etapa. |
| A fala em cena | Lia e Rumo alternam o destaque e o balão. A transcrição aparece no fim. | Posição e opacidade do balão e escala e opacidade dos personagens. O texto muda a cada fala. |

A linha do barril mantém o ponto de partida visível enquanto o preço sobe. A cotação e a fila são simulações. Os dois trajetos leem os pontos da amostra de Ormuz, e as posições dos países e estreitos vêm dos dados do tocador.

## Desempenho

Chrome 159 em modo headless, Windows, Intel Core i5-10210U, escala de dispositivo de 1. Cada célula mostra a média e o equivalente em FPS do quadro mais demorado de uma execução completa. A medição usa os intervalos de `requestAnimationFrame` pelo relógio de `performance.now()`.

| Protótipo | 360 × 812 | 1280 × 720 |
|---|---:|---:|
| Navios na rota | 60,3 / 33,4 | 60,0 / 44,4 |
| O fluxo que seca | 58,4 / 8,1 | 60,1 / 54,3 |
| O preço que sobe | 60,0 / 34,7 | 60,0 / 49,3 |
| A onda da consequência | 58,3 / 7,0 | 59,9 / 26,5 |
| A fala em cena | 60,0 / 32,1 | 59,6 / 9,5 |

Os quadros isolados mais lentos apareceram em quatro protótipos, sobretudo na onda e no fluxo em 360 px. A medição no Android do dono ainda é necessária para entender os engasgos no aparelho.

## Para o tocador

Começaria por **Navios na rota**. A fila dá uma consequência visível ao gesto de fechar Ormuz. O tocador poderia aceitar em uma rota a posição da passagem e o ponto de saída ilustrativo, além de um estado para a passagem. Ao mudar esse estado, ele atualizaria a fila e mostraria uma descrição curta.

## Conferência

- Navegador com toque emulado em 360 px e teclado em 1280 px. Os cinco ciclos terminaram, repetiram e chegaram ao estado final com movimento reduzido. Sem rolagem horizontal nem erros no console no teste final.
- Sintaxe do JavaScript, `git diff --check` e `node atlas/tools/check-data.mjs` passaram. O verificador de dados avisou que o cache local de cobertura está ausente.
- Faltou testar em celular físico e com leitor de tela. A escolha dos movimentos e a integração ao tocador ficam para depois da avaliação.
