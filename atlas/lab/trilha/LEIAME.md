# O aplicativo: as telas do jogo fora da lição

`atlas/lab/trilha/` é a porta de entrada do jogo: a Entrada, a tela Aprender (a trilha), o Progresso, o fim da unidade e a barra de navegação. A jornada do dinheiro vem primeiro; a do petróleo é a segunda, na folha "Escolha a jornada". Cada parte abre o [tocador](../unidade/LEIAME.md), que grava o resultado e traz a pessoa de volta. O desenho de referência está em `design/app/`.

| Arquivo | O que é |
|---|---|
| `trilha.json` | As jornadas e a ordem das unidades. É o único arquivo a mexer para pôr uma unidade no ar. |
| `regras.js` | As contas, sem tela: qual é a parte da vez, o placar, quando aparece o fim da unidade, o que a Bia diz. Testado por `atlas/lab/trilha/testar-trilha.mjs`. |
| `trilha.js`, `trilha.css`, `index.html` | As telas. As cores de base, os botões e as fontes vêm de `../unidade/unidade.css`; os personagens, de `../unidade/turma.js`. |
| `desenho.js` | Os ícones e o globo, em canvas. |
| `progresso.js` | Lê e grava o progresso no aparelho. O tocador também o carrega. |

## Telas e endereços

| Tela | Endereço | Quando |
|---|---|---|
| Entrada | sem nada, ou `#entrada` | Só na primeira visita. `#entrada` mostra de novo. |
| Aprender | `#aprender/<jornada>` ou `#aprender/<unidade>` | A tela inicial. Sem jornada, a última aberta. |
| Progresso | `#progresso/<jornada>` | Partes feitas e acertos de primeira daquela jornada. Outra jornada com progresso aparece numa linha, que leva até ela. |
| Fim da unidade | `#fim/<unidade>` | Depois da última parte. Sem a unidade completa, cai em Aprender. |

A barra (Aprender, Progresso, Globo) não aparece na Entrada nem no fim da unidade. "Globo" abre o Atlas (`../../`).

## Pôr uma unidade no ar

```json
{ "id": "dinheiro-u2", "titulo": "Quem decide o preço?", "icone": "etiqueta", "pronta": true,
  "fim": { "titulo": "Você sabe quem decide o preço!", "resposta": "A resposta da pergunta da unidade, em uma frase." } }
```

- `id`: o nome do arquivo em `../unidade/unidades/`, sem `.json`.
- `icone`: um dos desenhos de várias cores de `desenho.js` (`CORES`).
- `pronta`: `false` mostra a unidade fechada, com "em breve". Com `true`, a tela lê o arquivo; se ele não existir ou não tiver parte com telas, continua "em breve".
- `fim`: o que a tela de fim diz. `resposta` responde à `unidade.pergunta` do arquivo, que aparece em cima dela. Sem `titulo`, a tela diz "Parabéns!".
- Na jornada, `do` completa a frase "O progresso da jornada ... será apagado".

Passos: pôr o arquivo em `unidades/`, trocar `pronta` para `true`, escrever o `fim` e trocar a versão `?v=` em `trilha/index.html` e em `unidade/index.html` (ver "Versão dos arquivos" no LEIAME do tocador).

As partes não se escrevem aqui: vêm de `LabNucleo.partesDaTrilha`. São as lições, na ordem de `licoes`, e depois uma cena só. Se a unidade tem aberturas A e B, a trilha toca a primeira que existir, e a cena conta como feita por qualquer uma delas.

## Estados das partes

- **Feita:** a pessoa chegou à tela de fim. Círculo verde com ✓ e os acertos de primeira. Pode ser jogada de novo.
- **Da vez:** a primeira por fazer, também de uma unidade para a seguinte. Círculo laranja com anel branco e o triângulo, "Comece aqui" ou "Continue aqui". É a do botão grande.
- **Fechada:** sem link, com o número e "Abre depois da Nª parte".

Unidade "em breve" não segura a seguinte. Unidade pronta que não carregou (sem internet) segura, com o botão "Tentar de novo". A tela Aprender mostra uma unidade por vez; na lista de baixo (ao lado, no computador), a unidade que já abriu é um link que troca a trilha para ela.

## Progresso

Fica no `localStorage` do navegador, sem conta e sem servidor, na chave `atlas-lab-trilha`:

```json
{ "versao": 1, "unidades": { "petroleo-u1-fable": { "l1": { "feita": true, "acertos": 2, "total": 3 } } } }
```

- `acertos` são os acertos de primeira; `total`, as telas que valem ponto. Palpite não conta.
- Jogar de novo só troca o placar se ele melhorar ou se o número de perguntas mudou.
- Conteúdo de outra `versao` conta como vazio. Ao mudar o formato, subir `VERSAO` em `progresso.js`.
- Trocar o `id` de uma unidade ou de uma parte faz a pessoa perder o progresso dela.
- "Recomeçar do zero", no Progresso, apaga só a jornada aberta, depois de confirmar.
- Se o navegador não deixa guardar, todas as partes ficam abertas, nada é guardado e a tela avisa. O fim da unidade não aparece, porque não há como saber o que já foi feito.

Aprender e Progresso mostram o placar que o aparelho guardou. No fim da unidade, o total é o que as telas da unidade valem hoje (`LabNucleo.valePonto`), contado do arquivo. Se uma lição for refeita com outro número de perguntas, os dois podem diferir para quem jogou a versão antiga, até ela jogar de novo.

Outra chave, `atlas-lab-app`, guarda se a Entrada já passou e a última jornada aberta: `{ "versao": 1, "entrou": true, "jornada": "dinheiro" }`.

O tocador grava qualquer unidade, venha ou não da trilha: uma parte jogada pelo endereço direto também aparece como feita.

## Ida e volta do tocador

A trilha abre `../unidade/?u=<id>&parte=<parte>&de=trilha`. Com `de=trilha`:

- o X volta para a tela Aprender;
- a tela de fim da parte tem um botão só, "Continuar", que também volta para Aprender, com a parte feita e a seguinte em destaque;
- ao chegar ao fim da parte, o tocador deixa um recado no `sessionStorage`, em `atlas-lab-volta`: `{ "unidade", "parte", "nova" }`. A trilha o lê uma vez, em qualquer volta (botão, X ou "voltar" do celular), e abre o fim da unidade quando a parte fechou a unidade ou quando a última foi jogada de novo.

Sem `de=trilha`, o tocador funciona como antes, com a tela inicial da unidade.

## Modo de revisão

No fim da tela Aprender, "Ligar o modo de revisão" (o mesmo que abrir com `?rev=1`; `?rev=0` desliga). Ligado, as telas do aplicativo e o tocador ganham o botão "Anotar", e o fim da tela Aprender mostra as anotações guardadas, com "Apagar" em cada uma (e "Editar" nas gerais), "Anotar algo geral", "Copiar retorno", "Apagar todas" (com confirmação) e "Desligar o modo de revisão".

O bloco e as anotações são de `../unidade/revisao.js`: aqui só se informa a tela (`contexto`) e se põe o bloco (`blocoDaTrilha()`) no fim da lista. O `<header class="topo">` é sempre o mesmo elemento, porque é nele que o "Anotar" mora. As anotações ficam na chave `atlas-lab-revisao`, separada do progresso. O formato está no [LEIAME do tocador](../unidade/LEIAME.md#modo-de-revisão).

## Desenho

- **Três formatos:** celular; tela baixa (até 700 px de altura: círculos de 46 px, cartões de 58 px, sem a Bia na tela Aprender); computador (a partir de 1100 px de largura: a barra vira coluna de 200 px e as telas ganham duas colunas). Entre 560 e 1100 px vale o do celular, com a coluna de 520 px no centro.
- **Ícones, sinais e globo são `<canvas>`,** porque o Samsung Internet com tema escuro repinta SVG. O globo é enfeite: o contorno de `atlas/vendor/` chega depois da tela; sem ele, fica a bola. Sem as imagens dos personagens, a tela funciona igual.
- **Barra:** 84 px mais a folga de baixo do aparelho (`safe-area-inset-bottom`). O item atual tem a pílula escura, o ícone branco e o nome mais grosso.
- **A Uni só tem o rosto da festa** em `../unidade/arte/turma/`: é com ele que ela aparece na Entrada e no Progresso.
- O pulso da parada da vez, a chegada da Bia e o confete somem com "reduzir movimento".
