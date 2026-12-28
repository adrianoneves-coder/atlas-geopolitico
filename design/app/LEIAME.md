# Telas do aplicativo

Desenho de referência das primeiras telas do jogo em formato de aplicativo (tarefa A-128), aprovadas pelo dono em 2026-12-28. É desenho, não é o jogo. Usa a paleta, as fontes e as medidas de [`../visual-novo/LEIAME.md`](../visual-novo/LEIAME.md) e os personagens de `../../personagens/`.

![Todas as telas](todas-as-telas.png)

`telas.html` gera as imagens de `telas/`. Abrir por um servidor na raiz do repositório.

## Telas

| Imagem | O que mostra |
|---|---|
| `1-entrada` | Só na primeira visita: nome, uma frase, aviso "Sem conta" e "Começar". Sem barra de navegação. |
| `2-aprender-primeira-vez` | A tela inicial com a parte 1 em destaque. |
| `3-aprender-parte-feita` | A volta depois de duas partes: feitas com ✓ e placar, a próxima em destaque, "Continuar". |
| `4-aprender-proximas-unidades` | A mesma tela rolada para baixo: a unidade 1 encolhe e aparecem as unidades 2 a 7, fechadas. |
| `5-trocar-de-jornada` | Folha que abre ao tocar em "Dinheiro ⌄": Dinheiro ou Petróleo. |
| `6-progresso-vazio` | Progresso antes da primeira parte. |
| `7-progresso` | Partes feitas, acertos de primeira e a lista da unidade. |
| `pc-1-entrada`, `pc-2-aprender`, `pc-3-pergunta` | Como as telas ficam em 1280 × 800. |

## Medidas e regras

- **Barra de navegação:** 84 px, branca, cantos de cima em 26 px. Três itens com ícone e nome: Aprender, Progresso, Globo. O atual tem a pílula escura de 64 × 34 px atrás do ícone, ícone branco e nome mais grosso, então não depende só da cor. Não aparece na entrada nem durante a lição.
- **Paradas da trilha:** círculo de 60 px. Feita: `#1c7c4a` com ✓. Próxima: `#ef6a3a` com o triângulo e anel branco de 6 px. Fechada: `#b9a9ec` com número escuro e "Abre depois da Nª parte". Verde e laranja ficam parecidos para quem não distingue vermelho e verde: o símbolo e o texto são obrigatórios.
- **Unidade fechada:** cartão branco de 68 px, ícone próprio, "em breve" escrito e cadeado. Não é botão.
- **Folha de trocar jornada:** a escolhida tem borda escura de 4 px e ✓.
- **Tela baixa (até 700 px):** a Bia e o balão somem da tela Aprender, os círculos passam para 46 px e os cartões para 58 px.
- **1280 px:** a barra vira coluna de 200 px à esquerda. Aprender usa duas colunas: a unidade atual e as próximas. Na lição, a cena ocupa a metade esquerda e a pergunta, a direita; o retorno abre na metade direita, por cima das opções.

## De onde vêm os números

"2 de 4 partes" e "5 de 6 acertos de primeira" são exemplo, no formato que `atlas/lab/trilha/progresso.js` já guarda (`feita`, `acertos`, `total`). Na unidade 1 a primeira parte vale 4 acertos e a segunda, 2, porque palpite não conta. Nada de sequência de dias, pontos ou comparação com outras pessoas: o aparelho não guarda isso.

## Conferido

- Texto e botões dentro da tela, sem cortar, em 375 × 812 e 360 × 640.
- Contraste do texto sobre o fundo: 4,5:1 ou mais nos pares novos.

## Falta

- Ver num celular de verdade.
- Roupas de época. As expressões já estão em `../../personagens/expressoes/`.
- Progresso em 1280 px, o retorno em 1280 px e a tela de quando a unidade inteira termina.
