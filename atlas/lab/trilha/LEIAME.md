# Trilha: a tela inicial do jogo

`atlas/lab/trilha/` mostra a trilha do petróleo como um caminho de cima para baixo: cada unidade com a pergunta dela e as partes em ordem. Cada parada abre o [tocador](../unidade/LEIAME.md), que grava o resultado e traz a pessoa de volta.

| Arquivo | O que é |
|---|---|
| `trilha.json` | A ordem das unidades. É o único arquivo a mexer para pôr uma unidade no ar. |
| `trilha.js`, `trilha.css`, `index.html` | A tela. As cores, os botões e as fontes vêm de `../unidade/unidade.css`; a Bia, de `../unidade/turma.js`. |
| `progresso.js` | Lê e grava o progresso no aparelho. O tocador também o carrega. |

## Pôr uma unidade no ar

```json
{
  "id": "petroleo",
  "titulo": "Petróleo",
  "unidades": [
    { "id": "petroleo-u1-fable", "titulo": "Petróleo bruto e derivado", "pronta": true },
    { "id": "petroleo-u2-fable", "titulo": "Sobra e falta", "pronta": false }
  ]
}
```

- `id`: o nome do arquivo em `../unidade/unidades/`, sem `.json`.
- `titulo`: o título curto do bloco. A pergunta vem do arquivo da unidade (`unidade.pergunta`).
- `pronta`: `false` mostra "Em breve", sem link. Com `true`, a trilha lê o arquivo; se ele não existir ou não tiver parte com telas, continua "Em breve".

Passos: pôr o arquivo em `unidades/`, trocar `pronta` para `true` (ou acrescentar a linha) e trocar a versão `?v=` em `trilha/index.html` e em `unidade/index.html` (ver "Versão dos arquivos" no LEIAME do tocador).

As partes não se escrevem aqui: vêm de `LabNucleo.partesDaTrilha`, que o tocador também usa para saber qual é a próxima. São as lições, na ordem de `licoes`, e depois uma cena só. Se a unidade tem aberturas A e B, a trilha toca a primeira que existir, e a cena conta como feita por qualquer uma delas.

## Estados

- **Feita:** a pessoa chegou à tela de fim. Mostra os acertos de primeira e pode ser jogada de novo.
- **Liberada:** a primeira de todas, ou a que vem depois de uma feita, também de uma unidade para a seguinte. A primeira liberada por fazer pulsa e é a do botão "Continuar".
- **Fechada:** sem link, até a anterior ser feita.

Unidade "em breve" não segura a seguinte. Unidade pronta que não carregou (sem internet) segura, com o botão "Tentar de novo".

## Progresso

Fica no `localStorage` do navegador, sem conta e sem servidor, na chave `atlas-lab-trilha`:

```json
{ "versao": 1, "unidades": { "petroleo-u1-fable": { "l1": { "feita": true, "acertos": 2, "total": 3 } } } }
```

- `acertos` são os acertos de primeira; `total`, as telas que valem ponto. Palpite não conta.
- Jogar de novo só troca o placar se ele melhorar ou se o número de perguntas mudou.
- Conteúdo de outra `versao` conta como vazio. Ao mudar o formato, subir `VERSAO` em `progresso.js`.
- Trocar o `id` de uma unidade ou de uma parte faz a pessoa perder o progresso dela.
- "Recomeçar do zero" apaga só as unidades desta trilha, depois de confirmar.
- Se o navegador não deixa guardar, todas as partes ficam abertas, nada é guardado e a tela avisa.

O tocador grava qualquer unidade, venha ou não da trilha: uma parte jogada pelo endereço direto também aparece como feita.

## Ida e volta do tocador

A trilha abre `../unidade/?u=<id>&parte=<parte>&de=trilha`. Com `de=trilha`:

- o X volta à trilha;
- a tela de fim tem "Próxima: <nome>" e "Voltar à trilha"; na última parte da unidade, só "Voltar à trilha";
- a próxima parte toma o lugar da anterior no histórico, e o "voltar" do celular leva à trilha.

Sem `de=trilha`, o tocador funciona como antes, com a tela inicial da unidade.

## Modo de revisão

No fim da página, "Ligar o modo de revisão" (o mesmo que abrir com `?rev=1`; `?rev=0` desliga). Ligado, a trilha e o tocador ganham o botão "Anotar" no topo, e o fim da trilha mostra as anotações guardadas, com "Apagar" em cada uma (e "Editar" nas gerais), "Anotar algo geral", "Copiar retorno", "Apagar todas" (com confirmação) e "Desligar o modo de revisão".

O bloco e as anotações são de `../unidade/revisao.js`: a trilha só informa a tela (`contexto({ lugar: 'trilha' })`) e põe o bloco (`blocoDaTrilha()`) no fim da página. Ficam na chave `atlas-lab-revisao`, separada do progresso: "Recomeçar do zero" não apaga anotação. O formato está no [LEIAME do tocador](../unidade/LEIAME.md#modo-de-revisão).

## A Bia

A Bia recebe a pessoa, com um balão que muda conforme o progresso: no começo, no meio e quando está tudo feito (aí ela comemora). No pé da tela, ela fica em pé na frente do globo, em cima do botão "Continuar", como na tela 1 de `design/visual-novo`. Em tela de até 700 px de altura, essa cena sai para a lista caber, e a Bia e o balão vão para o cabeçalho, ao lado do título. O globo é enfeite: canvas com o contorno de `atlas/vendor/`, que chega depois da lista; sem o contorno, fica a bola roxa, e sem a imagem da Bia, só o balão.

A trilha mostra a Bia, mas as unidades do petróleo que ela abre ainda têm o Rumo e a Lia.

## Desenho

O traço do caminho e os botões redondos são `<canvas>`, porque o Samsung Internet com tema escuro repinta SVG. Visual claro, o mesmo do tocador (`../unidade/LEIAME.md`, "O visual"): fundo lilás, círculos de 72 px. A parada da vez é laranja, com anel branco e o triângulo de tocar; a feita é verde, com a marca; a que ainda não foi feita (aberta ou fechada) é lilás escuro, com o número dela em letra escura. O pontilhado do caminho é branco, e verde até onde a pessoa chegou. O pulso da parada da vez e a entrada das marcas somem com "reduzir movimento". A lista rola entre o topo e o botão "Continuar", que fica no pé, fora da área que rola (o mesmo arranjo do tocador).
