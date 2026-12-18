# Tocador de unidades: o formato do arquivo

O tocador (`atlas/lab/unidade/`) lê uma unidade de `unidades/<id>.json` e toca no celular. Trocar o conteúdo não exige mexer em código. Abrir: `unidade/?u=<id>`; direto numa parte: `&parte=l1`, `&parte=cena-A`, `&parte=cena-B` ou `&parte=cena`. Sem `u`, abre a amostra (`ormuz-amostra`).

Conferir antes de entregar: `node atlas/lab/unidade/validar-unidade.mjs atlas/lab/unidade/unidades/<id>.json` (termina com "OK: nenhum erro").

## Estrutura

```json
{
  "unidade": { "id": "ormuz-brasil", "pergunta": "...", "resposta_esperada": "...", "abertura": { "fala": "...", "mapa": { } } },
  "cadeia": [ { "n": 1, "elo": "...", "fatos": ["ormuz-saida-do-golfo"], "simulacao": null } ],
  "licoes": [ { "id": "l1", "titulo": "...", "objetivo": "...", "elos": [1, 2], "disciplina": "geografia", "telas": [ ] } ],
  "cena": { "objetivo": "...", "aberturas": { "A": [ ], "B": [ ] }, "telas": [ ] }
}
```

- `disciplina`: `geografia`, `história` ou `economia`. O `id` da lição não começa com "cena".
- A cena toca como "abertura A + `cena.telas`" e "abertura B + `cena.telas`". Abertura vazia não aparece na lista.
- `objetivo` (opcional, na lição e na cena, até 90 caracteres): o que a parte investiga, em uma frase. Aparece na tela de abertura da parte.

## A tela de abertura de cada parte

Toda parte (lição, `cena-A`, `cena-B`, `cena`) começa por uma tela de abertura, antes da primeira tela: a pergunta da unidade (`unidade.pergunta`) como título, o nome da parte e o `objetivo` (se houver), a fala do Rumo em `unidade.abertura.fala` (se houver, até 140 caracteres), o mapa de `unidade.abertura.mapa` e o botão "Começar". Sem `abertura.mapa` (ou sem campos de máquina nele), o mapa mostra o mundo.

`unidade.abertura` é opcional, e tudo dentro dela também: sem ela e sem `objetivo`, a abertura mostra só a pergunta e o nome da parte. A abertura não conta na barra de progresso nem no placar, não volta na revisão do fim e não toca som. O mapa da abertura usa os campos de máquina de sempre (`foco`, `caixa`, `marcar`, `acender`, `fechado`, `rota`, `numero`, `nomes`); `alvo`, `candidatos`, `estados` e `depois` não são usados ali.

## A tela

| Campo | O que é |
|---|---|
| `tipo` | um dos nove da tabela abaixo |
| `quem` | `rumo`, `lia` ou `null`. Rumo aparece com as poses; Lia, por ora, numa caixa cinza |
| `fala` | até 140 caracteres |
| `acao` | o que a pessoa faz, em uma frase curta; aparece em letra menor embaixo da fala, numa linha só (o excesso é cortado com reticências) |
| `mapa` | `{ "lugar": "...", "mostra": "..." }` mais os campos de máquina (abaixo). `mostra` é nota de roteiro: aparece só na caixa cinza do rascunho e nunca é lida em voz alta, porque pode entregar a resposta. `descricao` (opcional) é o texto que o leitor de tela lê sobre o mapa antes da resposta; sem ela, o tocador gera uma descrição neutra (o que está em destaque, marcado ou fechado, rotas, número e quantos pontos há para tocar) |
| `opcoes`, `certa` | depende do tipo (abaixo). Índices começam em 0 |
| `se_errar` | o que a tela diz a quem errou (obrigatório nos tipos que contam erro) |
| `descoberta` | uma frase: o que a pessoa sabe depois da tela. Aparece no acerto e na revelação |
| `fatos` | `id`s de `fatos.json`. A tela ganha o botão "Fonte" (frase, fonte, ano e link) |
| `simulacao` | `null` ou `{ "premissa": "..." }`. A tela ganha o selo "simulação" no canto do mapa e a premissa na folha |
| `resumo` | opcional, `true`: a descoberta entra no resumo do fim da parte (até 3). Sem nenhuma marcada, entram as 3 últimas |
| `botao` | só em `animacao`: o texto do botão que dispara (padrão "Ver no mapa") |
| `frase` | só em `conclusao`: a frase com uma lacuna `___` (três sublinhados) por grupo de peças |
| `quando` | só em `aconteceu`: a data do fato, até 40 caracteres (como "Março de 2021") |
| `manchete` | só em `aconteceu`: o fato numa frase curta, até 90 caracteres. Se apoia no primeiro fato de `fatos`: não diga nada além do que ele sustenta, com os mesmos números e anos |

Toda tela precisa de `mapa.lugar`, `descoberta` e pelo menos um fato ou uma simulação com premissa.

| Tipo | Precisa de | Conta erro? |
|---|---|---|
| `tocar-no-mapa` | `mapa.alvo` e `mapa.candidatos` (2 a 4 lugares, o alvo entre eles). Os pontos aparecem como "Ponto 1, 2..." sem nome | sim |
| `escolha` | `opcoes` (2 a 4 textos) e `certa` (índice) | sim |
| `aconteceu` | `quando`, `manchete`, `opcoes` (2 a 4 textos), `certa` (índice) e pelo menos um fato em `fatos` (simulação não basta). No painel, acima da fala, um cartão de fato real: a etiqueta "Aconteceu" com `quando`, a `manchete` e a linha "Fonte: <fonte>, <ano>" do primeiro fato (tocar nela abre a folha da fonte). Depois, a fala (a pergunta sobre a consequência) e as opções, como em `escolha` | sim |
| `ordenar` | `opcoes` (3 ou 4 peças, na ordem em que aparecem) e `certa` (os índices na ordem certa, como `[1, 3, 0, 2]`) | sim |
| `conclusao` | `frase` com lacunas, `opcoes` (um grupo de 2 a 4 peças por lacuna) e `certa` (o índice certo de cada grupo, como `[1, 1]`). Na tela, cada lacuna da frase é um botão; embaixo aparecem só as peças da lacuna ativa, e ao escolher a ativa passa para a próxima vazia | sim |
| `palpite` | `opcoes` e `certa`. Depois do chute, mostra a resposta e o que estiver em `mapa.depois` | não |
| `animacao` | nada além do mapa. O botão de baixo dispara `mapa.depois` | não |
| `comparar` | `mapa.estados` com dois estados; só libera "Continuar" depois de ver os dois | não |
| `fala` | nada. Só na cena, nunca duas seguidas | não |

Tela que conta erro e foi errada não mostra a resposta: mostra `se_errar` e volta no fim da parte. Se for errada de novo na revisão, o tocador mostra a resposta certa e segue (não há terceira vez). O placar conta só os acertos de primeira.

Tela de tipo desconhecido ou incompleta toca como caixa cinza com "Continuar". `tocar-no-mapa` com menos de dois candidatos conhecidos, ou com alvo que o tocador não conhece, também (e sem mapa, ela não tem como ser jogada).

## Campos de máquina do mapa

Sem nenhum deles, a tela toca como rascunho: o mapa enquadra `mapa.lugar` (se o tocador conhecer; senão, o mundo), marca o lugar e mostra uma caixa cinza "Aqui o mapa mostra: ..." com o texto de `mapa.mostra`.

Um **lugar** é a chave ou o nome de um lugar de `lugares.json` (sem diferença de acento e maiúscula; "Estreito de Ormuz" e "Ormuz" valem) ou o código de duas letras de um país (`"KW"`). Lugar que não está em `lugares.json` não pode ser usado: a posição tem de existir no repositório (gargalos de `atlas/data/manual.json`, `atlas/jogo/lugares.json` ou os países de `atlas/js/data.js`). Hoje: Ormuz, Malaca, Suez, Bab el-Mandeb, Panama, Bosforo, Gibraltar, Boa Esperanca, Sunda, Lombok, Singapura, Estreito de Singapura, Canal Phillips e os 173 países do Atlas (o Bahrein não está: ele aparece desenhado de perto, com o contorno detalhado, mas não tem posição em `lugares.json` e não pode ser citado numa tela). A posição de um país (onde vai o nome, o número e o ponto) é o centro do maior pedaço do contorno dele em `atlas/vendor/countries-110m.json`, calculado por `gerar-dados.mjs`; o campo `centro` de cada país em `lugares.json` diz de onde veio (`contorno`, ou `data.js` se o país não tiver contorno).

| Campo | Formato | O que faz |
|---|---|---|
| `foco` | `["KW", "Ormuz"]` | enquadra esses lugares (país entra pelo contorno) |
| `caixa` | `[oeste, sul, leste, norte]` em graus | enquadra a caixa; vence o `foco` |
| `marcar` | `["Ormuz"]` | ponto com o nome |
| `acender` | `["KW", "QA"]` (só países) | pinta o país de amarelo, com o nome |
| `apagar` | `["KW"]` (só países) | tira o destaque (útil num estado de `comparar`) |
| `fechado` | `["Ormuz"]` | "x" vermelho e o nome com "(fechado)" |
| `rota` | `{ "pontos": ["KW", [49.6, 28.6], "Ormuz"], "estilo": "cheia" \| "tracejada", "animar": true }` ou uma lista delas | linha suave pelos pontos; com `animar`, se desenha. Começa e termina num lugar com nome; no meio, aceita pontos de desenho (abaixo). Todo mapa com rota mostra "trajeto ilustrativo" no canto |
| `numero` | `{ "lugar": "Ormuz", "valor": 25, "sufixo": "%", "fato": "ormuz-parte-do-petroleo" }` | número que sobe de 0 ao valor, ao lado do lugar. O `valor` tem de ser igual ao do fato. Número que não é medido leva `"simulacao": { "premissa": "..." }` no lugar de `fato`: aparece com "≈" e o selo "simulação", e a premissa vai para a folha |
| `alvo`, `candidatos` | lugares | `tocar-no-mapa` |
| `nomes` | `["SA", "Bab el-Mandeb", { "texto": "Golfo Pérsico", "em": [50.3, 27.6], "tipo": "mar" }]` | nomes de fundo, em letra pequena: um lugar (chave, nome ou código de país) leva o nome dele (passagem ganha um ponto pequeno); um rótulo livre `{ "texto", "em": [longitude, latitude], "tipo": "mar" \| "regiao" }` serve para mares e regiões (padrão `"regiao"`; texto até 40 caracteres). Nome de mar sai em itálico azulado. A posição `em` de um rótulo livre é ponto de desenho (onde a letra fica), não dado. Vale também dentro de `estados` e de `depois`, somando-se. Não entra no enquadramento |
| `estados` | `[{ "rotulo": "Estreito aberto", "texto": "...", ...campos acima }, { ... }]` | `comparar`: cada estado soma os seus campos aos de fora |
| `depois` | `{ ...campos acima }` | `palpite` e `animacao`: o que aparece depois do chute ou do toque |

Sem `foco` nem `caixa`, o tocador enquadra tudo o que a tela cita (pontos de desenho incluídos). O lugar da tela (`mapa.lugar`) e os candidatos de `tocar-no-mapa` sempre entram no enquadramento.

**Pontos de desenho.** Um ponto `[longitude, latitude]` em graus, no meio de `rota.pontos`, só dobra a linha: não ganha bolinha nem nome. Ponto de desenho não é dado: serve para a linha não cruzar a terra; lugar com nome continua tendo de existir em `lugares.json`.

**Rótulos do mapa.** Todos os rótulos passam por uma colocação só, por prioridade: número, nome de lugar fechado, nome de lugar marcado, nome de país aceso e, por último, `nomes`. Cada um testa posições em volta do seu ponto (direita, esquerda, acima, abaixo e diagonais; o número, acima e abaixo antes dos lados; país e mar, centrado antes) e fica na primeira que cabe no quadro sem cobrir rótulo ou ponto já colocado (inclusive os pontos de `tocar-no-mapa` e o número ou nome deles), a nota "trajeto ilustrativo", o selo "simulação", o botão "Fonte" e os botões do `comparar`; entre as que cabem, prefere a que não passa por cima de rota. Um nome de `nomes` que não cabe some. Os outros nunca somem: sem posição livre, ficam na de menor sobreposição, empurrados para dentro do quadro. Lugar que já tem nome por `marcar`, `acender` ou `fechado` não ganha um segundo em `nomes`. A colocação roda quando o conteúdo muda e quando a câmera para; durante o voo, os rótulos só acompanham o ponto. Em mapa com menos de 360 px de largura, o número usa letra menor; em mapa com menos de 480 px (todo celular em pé), o lugar fechado usa a forma curta do nome quando `lugares.json` tem uma (a chave, se ela aparece dentro do nome: "Ormuz (fechado)").

**Nomes e `tocar-no-mapa`.** Os candidatos ficam sem nome até a resposta: um candidato em `nomes` (em qualquer camada da tela) é erro no validador, e o tocador o tira de `nomes` mesmo assim. A pergunta não deve usar um nome que o mapa ainda não mostrou.

**Altura do mapa.** Nas telas respondidas no painel (`escolha`, `aconteceu`, `palpite`, `ordenar`, `conclusao`) e na abertura da parte, o mapa fica mais baixo, para as opções caberem no celular sem rolar; nas outras, mais alto. Se mesmo assim o conteúdo da tela não couber no painel, o mapa cede a altura que falta (até o mínimo de 120 px) antes da resposta; depois da resposta ele não muda mais, para não pular. O enquadramento (e a colocação dos rótulos) se refaz quando a altura muda. O selo "simulação" e o botão "Fonte" ficam no canto de baixo do mapa; no `comparar`, os dois botões de estado ficam no alto do mapa.

## Como o mapa é desenhado

Todo o desenho do mapa (oceano, terra, país aceso, contornos, rotas, lugar fechado, pontos, nomes com halo, número e a nota "trajeto ilustrativo") sai de `<canvas>`, não de SVG. Motivo: o Samsung Internet com tema escuro repinta por conta própria as cores escuras de forma e de texto dentro de SVG (a terra fica cinza-claro, o halo escuro dos nomes fica branco) e ignora `color-scheme: dark`; canvas ele não repinta (teste em `atlas/lab/cores/`, variante D). São duas telas de canvas, uma sobre a outra: a de baixo com oceano e países, a de cima com o resto. As cores vêm das variáveis de `unidade.css`, lidas uma vez quando o mapa é criado. O canvas usa a densidade de pixels da tela até 2 e se redesenha quando o mapa muda de tamanho; fora do voo da câmera, da rota que se desenha, do número que sobe e do país que acende, ele não redesenha nada.

Por cima do canvas ficam só os pontos de `tocar-no-mapa` (botões de verdade), o selo "simulação", o botão "Fonte", os botões do `comparar` e a caixa do rascunho, em HTML. Nesse HTML, cor escura só em fundo: letra, borda e sombra são claras, porque o mesmo navegador repinta letra, borda e sombra escuras. O leitor de tela lê o mapa pela descrição que o tocador escreve (a de `mapa.descricao` ou a gerada), que é o nome acessível do canvas.

## Os dois contornos do mapa

O mapa abre com o contorno leve (`atlas/vendor/countries-110m.json`). Depois que a primeira tela aparece, o tocador busca o contorno detalhado (`atlas/lab/vendor/countries-50m.json`, origem e licença em `atlas/lab/vendor/LEIAME.md`) e o monta aos poucos, sem travar a tela. Com a economia de dados do navegador ligada, ou se a busca falhar, o tocador segue só com o leve, sem aviso.

Vista de perto (altura do mapa até 17° de latitude, como as telas do Golfo) usa o contorno detalhado: o Golfo Pérsico deixa de ficar quadrado e o Bahrein, o Kosovo e outros países pequenos aparecem como terra. Vista mais aberta (Suez + Golfo, Ormuz–Malaca, o mundo) continua no leve, que pesa menos no celular. Só um dos dois aparece por vez. Enquanto a câmera voa de uma vista aberta para uma de perto (ou o contrário), vale o leve; o detalhado entra quando ela para. Nomes, pontos, números, rotas, o enquadramento e a lista de países que podem ser citados continuam vindo de `lugares.json` e do contorno leve: o detalhado só muda o desenho da terra. País aceso fica aceso nos dois.

## Dados de apoio

`fatos.json` e `lugares.json` são gerados por `node atlas/lab/unidade/gerar-dados.mjs` (copia `codex/entregas/C-34-fatos.json` e, quando existir, `C-41-fatos.json`). Não editar à mão: fato ou lugar novo entra na fonte e o script roda de novo.

## Versão dos arquivos

Ao mudar CSS ou JavaScript do laboratório (tocador e `animacoes/`), trocar o valor de `v` nos endereços desses arquivos nas páginas (hoje `?v=2026-12-18b`, também no texto "versão ..." do rodapé), porque o site guarda os arquivos por dez minutos e o celular pode guardar por mais.
