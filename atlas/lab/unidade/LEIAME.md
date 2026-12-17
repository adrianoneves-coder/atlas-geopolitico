# Tocador de unidades: o formato do arquivo

O tocador (`atlas/lab/unidade/`) lê uma unidade de `unidades/<id>.json` e toca no celular. Trocar o conteúdo não exige mexer em código. Abrir: `unidade/?u=<id>`; direto numa parte: `&parte=l1`, `&parte=cena-A`, `&parte=cena-B` ou `&parte=cena`. Sem `u`, abre a amostra (`ormuz-amostra`).

Conferir antes de entregar: `node atlas/lab/unidade/validar-unidade.mjs atlas/lab/unidade/unidades/<id>.json` (termina com "OK: nenhum erro").

## Estrutura

```json
{
  "unidade": { "id": "ormuz-brasil", "pergunta": "...", "resposta_esperada": "..." },
  "cadeia": [ { "n": 1, "elo": "...", "fatos": ["ormuz-saida-do-golfo"], "simulacao": null } ],
  "licoes": [ { "id": "l1", "titulo": "...", "elos": [1, 2], "disciplina": "geografia", "telas": [ ] } ],
  "cena": { "aberturas": { "A": [ ], "B": [ ] }, "telas": [ ] }
}
```

- `disciplina`: `geografia`, `história` ou `economia`. O `id` da lição não começa com "cena".
- A cena toca como "abertura A + `cena.telas`" e "abertura B + `cena.telas`". Abertura vazia não aparece na lista.

## A tela

| Campo | O que é |
|---|---|
| `tipo` | um dos oito da tabela abaixo |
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

Toda tela precisa de `mapa.lugar`, `descoberta` e pelo menos um fato ou uma simulação com premissa.

| Tipo | Precisa de | Conta erro? |
|---|---|---|
| `tocar-no-mapa` | `mapa.alvo` e `mapa.candidatos` (2 a 4 lugares, o alvo entre eles). Os pontos aparecem como "Ponto 1, 2..." sem nome | sim |
| `escolha` | `opcoes` (2 a 4 textos) e `certa` (índice) | sim |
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

Um **lugar** é a chave ou o nome de um lugar de `lugares.json` (sem diferença de acento e maiúscula; "Estreito de Ormuz" e "Ormuz" valem) ou o código de duas letras de um país (`"KW"`). Lugar que não está em `lugares.json` não pode ser usado: a posição tem de existir no repositório (gargalos de `atlas/data/manual.json`, `atlas/jogo/lugares.json` ou os países de `atlas/js/data.js`). Hoje: Ormuz, Malaca, Suez, Bab el-Mandeb, Panama, Bosforo, Gibraltar, Boa Esperanca, Sunda, Lombok, Singapura, Estreito de Singapura, Canal Phillips e os 173 países do Atlas (o Bahrein não está: é pequeno demais para o contorno). A posição de um país (onde vai o nome, o número e o ponto) é o centro do maior pedaço do contorno dele em `atlas/vendor/countries-110m.json`, calculado por `gerar-dados.mjs`; o campo `centro` de cada país em `lugares.json` diz de onde veio (`contorno`, ou `data.js` se o país não tiver contorno).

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
| `estados` | `[{ "rotulo": "Estreito aberto", "texto": "...", ...campos acima }, { ... }]` | `comparar`: cada estado soma os seus campos aos de fora |
| `depois` | `{ ...campos acima }` | `palpite` e `animacao`: o que aparece depois do chute ou do toque |

Sem `foco` nem `caixa`, o tocador enquadra tudo o que a tela cita (pontos de desenho incluídos). O lugar da tela (`mapa.lugar`) e os candidatos de `tocar-no-mapa` sempre entram no enquadramento.

**Pontos de desenho.** Um ponto `[longitude, latitude]` em graus, no meio de `rota.pontos`, só dobra a linha: não ganha bolinha nem nome. Ponto de desenho não é dado: serve para a linha não cruzar a terra; lugar com nome continua tendo de existir em `lugares.json`.

**Altura do mapa.** Nas telas respondidas no painel (`escolha`, `palpite`, `ordenar`, `conclusao`) o mapa fica mais baixo, para as opções caberem no celular sem rolar; nas outras, mais alto. O enquadramento se refaz quando a altura muda. O selo "simulação" e o botão "Fonte" ficam no canto de baixo do mapa; no `comparar`, os dois botões de estado ficam no alto do mapa.

## Dados de apoio

`fatos.json` e `lugares.json` são gerados por `node atlas/lab/unidade/gerar-dados.mjs` (copia `codex/entregas/C-34-fatos.json` e, quando existir, `C-41-fatos.json`). Não editar à mão: fato ou lugar novo entra na fonte e o script roda de novo.
