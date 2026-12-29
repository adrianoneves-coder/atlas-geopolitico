# Telas do aplicativo

Desenho de referência das primeiras telas do jogo em formato de aplicativo (tarefa A-128), as telas 1 a 7 e `pc-1` a `pc-3` aprovadas pelo dono em 2026-12-28. É desenho, não é o jogo. Usa a paleta, as fontes e as medidas de [`../visual-novo/LEIAME.md`](../visual-novo/LEIAME.md) e os personagens de `../../personagens/`.

![Telas do celular](todas-as-telas.png)

![Telas do computador](telas-do-computador.png)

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
| `8-fim-da-unidade` | Depois da última parte: a turma comemora, a pergunta da unidade aparece respondida e o placar soma as quatro partes. |
| `pc-1-entrada`, `pc-2-aprender`, `pc-6-progresso`, `pc-7-fim-da-unidade` | As mesmas telas em 1280 × 800. |
| `pc-3-pergunta`, `pc-4-resposta-certa`, `pc-5-resposta-errada` | A lição em 1280 × 800, antes e depois de responder. |

## Medidas e regras

- **Barra de navegação:** 84 px, branca, cantos de cima em 26 px. Três itens com ícone e nome: Aprender, Progresso, Globo. O atual tem a pílula escura de 64 × 34 px atrás do ícone, ícone branco e nome mais grosso, então não depende só da cor. Não aparece na entrada nem durante a lição.
- **Paradas da trilha:** círculo de 60 px. Feita: `#1c7c4a` com ✓. Próxima: `#ef6a3a` com o triângulo e anel branco de 6 px. Fechada: `#b9a9ec` com número escuro e "Abre depois da Nª parte". Verde e laranja ficam parecidos para quem não distingue vermelho e verde: o símbolo e o texto são obrigatórios.
- **Unidade fechada:** cartão branco de 68 px, ícone próprio, "em breve" escrito e cadeado. Não é botão.
- **Folha de trocar jornada:** a escolhida tem borda escura de 4 px e ✓.
- **Tela baixa (até 700 px):** a Bia e o balão somem da tela Aprender, os círculos passam para 46 px e os cartões para 58 px.
- **1280 px:** a barra vira coluna de 200 px à esquerda. Aprender usa duas colunas: a unidade atual e as próximas. Na lição, a cena ocupa a metade esquerda e a pergunta, a direita; o retorno é uma folha branca de 322 px embaixo da pergunta e não cobre as opções. Pergunta, opções e botão ficam no mesmo lugar antes e depois da resposta.
- **Uni sobre rosa:** a roupa e uma faixa do chifre dela são do rosa do fundo. Atrás dela vai sempre o amarelo `#fedd2c`, da ponta do chifre ao pé.
- **Fim da unidade:** o botão é "Voltar para a trilha" enquanto a próxima unidade estiver em breve. Quando ela existir, vira "Começar a unidade 2", com "Voltar para a trilha" como segunda opção. Sem barra de navegação.
- **Rosto no retorno:** Bia `acertou` ou `errou`; na cena, a Tuca `pensando` quando a pessoa acerta e `errou` quando a pessoa erra junto com ela.

## De onde vêm os números

"2 de 4 partes" e "5 de 7 acertos de primeira" são exemplo, no formato que `atlas/lab/trilha/progresso.js` já guarda (`feita`, `acertos`, `total`). Na unidade 1 a primeira parte vale 4 acertos e as outras três valem 3 cada, 13 no total, porque palpite não conta (contado com `valePonto`, de `atlas/lab/unidade/nucleo.js`). Nada de sequência de dias, pontos ou comparação com outras pessoas: o aparelho não guarda isso.

## Conferido

- Texto e botões dentro da tela, sem cortar, em 375 × 812 e 360 × 640.
- Contraste do texto sobre o fundo: 4,5:1 ou mais nos pares novos.

## Falta

- Ver num celular de verdade.
- Roupas de época. As expressões já estão em `../../personagens/expressoes/`.
- Em 1280 px: o Progresso vazio, a folha de trocar jornada e as perguntas de mapa e de ordenar.
