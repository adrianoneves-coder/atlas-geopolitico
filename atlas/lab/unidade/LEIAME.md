# Tocador de unidades: o formato do arquivo

O tocador (`atlas/lab/unidade/`) lê uma unidade de `unidades/<id>.json` e toca no celular. Trocar o conteúdo não exige mexer em código. Abrir: `unidade/?u=<id>`; direto numa parte: `&parte=l1`, `&parte=cena-A`, `&parte=cena-B` ou `&parte=cena`. Sem `u`, abre a amostra (`ormuz-amostra`). Com `&de=trilha`, o tocador veio da trilha (ver [`../trilha/LEIAME.md`](../trilha/LEIAME.md)): sair e terminar levam de volta a ela, que oferece a parte seguinte ou, na última, o fim da unidade.

Conferir antes de entregar: `node atlas/lab/unidade/validar-unidade.mjs atlas/lab/unidade/unidades/<id>.json` (termina com "OK: nenhum erro").

Unidades de hoje: `ormuz-amostra` (a amostra antiga), `ormuz-fotos` (sete telas soltas com fotos), `amostra-graficos` (cinco telas com o gráfico de linha e o de partes, com números da EIA) e `ormuz-brasil`, a unidade do roteiro aprovado (`codex/entregas/C-41-quadros.json`). Por ora, `ormuz-brasil` tem só a lição 1 ("A saída do Golfo"), com as 8 telas na ordem do roteiro e sem mudança de texto, mais a `imagem` nas telas 1, 3 e 6; a cena está vazia (só o `objetivo`) e não aparece na lista. `petroleo-u1-fable` é a unidade 1 da trilha do petróleo, completa (A-109): lições `l1`, `l2` e `l3`, a parte `brasil` ("E no Brasil?") e a cena com a abertura A (`cena-A`). `petroleo-u2-fable` é a unidade 2 ("Sobra e falta", A-110), com as mesmas cinco partes e a cena no palco de arte. `petroleo-u3-fable` é a unidade 3 da mesma trilha, "Quem tem e quem precisa" (A-111), com as mesmas cinco partes e a cena no palco de arte. Uma amostra de roteiro (A-107): `perguntas-refeitas` (parte `refeitas`: as telas 4, 5 e 6 de `ormuz-fotos` com as mesmas fotos e fatos e perguntas novas; `ormuz-fotos` fica como estava, para comparar). `dinheiro-u1` é a unidade 1 da jornada do dinheiro, "O que é dinheiro?" (A-124): lições `l1`, `l2` e `l3` e a parte `brasil` ("E no Brasil?"), com 22 telas, 20 delas com cenas desenhadas (abaixo, as linhas do catálogo a partir de `jeitos-de-pagar`) e duas com mapa. A lição 3 (o preço do cartão-postal, Alemanha, 1920 a 1923), a parte `brasil` e a tela 6 da lição 1 foram refeitas na A-132. Não tem parte de cena (`cena` só com o `objetivo`) nem o Rumo e a Lia: `quem` é sempre `null` nas telas, e quem aparece são os cinco personagens novos, pelo campo `turma` (abaixo, "A turma").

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
- `objetivo` (opcional, na lição e na cena, até 90 caracteres): o que a parte investiga, em uma frase. É a fala da tela de abertura, menos na primeira parte da unidade (abaixo).
- `abertura` (opcional, na lição e na cena; na cena vale para todas as aberturas, A e B): a ilustração da tela de abertura da parte (abaixo). Não confundir com `unidade.abertura` (a fala e o mapa da unidade) nem com `cena.aberturas` (as telas).
- `unidade.sem_guia` (opcional, só `true`): a unidade não mostra o Rumo. Somem a figura dele na tela inicial da unidade, na tela de abertura de cada parte, no aviso "Vamos rever o que escapou" e na tela do fim, e o leitor de tela deixa de dizer "Rumo:" antes da fala de abertura; o texto ocupa a largura toda, sem o espaço da figura. Com o campo, nenhuma tela pode ter `quem` nem palco com `personagens` (erro no validador): é para unidade que não usa o Rumo nem a Lia. Sem o campo, nada muda. Hoje nenhuma unidade usa.
- `unidade.turma` (opcional): a unidade usa os personagens novos no lugar do Rumo e da Lia (abaixo, "A turma"). Não vale junto com `sem_guia`.

## A turma

Bia (a capivara que explica), Tuca (o tucano que chuta), Cara (a cachorra), Piter (o gato) e Uni (a unicórnio da festa). Quem aparece, onde e com que roupa é dado da unidade; o que existe de cada um (nome, rostos e roupas) está no catálogo de `turma.js`.

```json
"unidade": { "id": "dinheiro-u1", "turma": { "guia": "bia", "fim": "uni" } }
"telas": [ { "tipo": "escolha", "quem": null, "turma": { "cena": "tuca", "roupa": "mesopotamia" } } ]
```

| Campo | O que faz |
|---|---|
| `unidade.turma.guia` | obrigatório: quem aparece na tela inicial da unidade, na abertura das partes, no aviso de revisão e na folha do retorno |
| `unidade.turma.fim` | opcional: quem festeja na tela do fim (sem o campo, quem guia) |
| `turma.cena` (da tela) | opcional: quem fica no palco, numa coluna só dele à esquerda do desenho ou do mapa. Sem o campo, ninguém: é o caso da tela que precisa da largura toda (caminho de ordenar, gráfico, mapa de tocar) |
| `turma.folha` (da tela) | opcional: quem fica na folha do retorno (sem o campo, quem guia) |
| `turma.roupa` (da tela) | opcional: `mesopotamia`, `lidia`, `atenas`, `rio-1808` ou `alemanha-1923`, para a tela que conta aquele episódio. Vale para quem está na cena e na folha; quem não tem a roupa aparece com a de sempre |

**Regras.**

- Quem fala é quem aparece: o palpite errado é do Tuca, a explicação é da Bia. O nome de quem fala está no texto; a figura é decorativa (`aria-hidden`) e nenhuma informação fica só nela.
- A roupa de época é ilustração: não prova o que se vestia no dia a dia, e nenhum texto deve dizer isso.
- **O personagem não cobre nada.** O desenho, o mapa e os botões do palco começam depois da coluna dele. Com foto ou gráfico por cima do palco, ele sai. Se quem está na cena é o mesmo da folha, ele passa para a folha e o desenho volta à largura toda.
- **Rosto.** `neutro` na abertura e depois de um palpite que não bateu (palpite não tem erro), `pensando` na pergunta e no palpite, `acertou` e `errou` na resposta. Uni só tem o da festa. Com roupa de época há um rosto só, e a reação é o movimento. Os movimentos somem com "reduzir movimento".
- **Quando falta altura,** o personagem cede antes do texto: na folha fica só o rosto, num círculo ao lado do título (`folha-justa`), e sai se a tela ainda rolar (`folha-sem-boneco`). Em tela de até 700 px de altura, a coluna da cena não aparece, a folha já vem com o rosto e a Uni passa para o lado do título do fim.
- Arquivo que não carrega: a roupa cai para o rosto comum, o rosto cai para o neutro e, sem ele, a figura some, sem ícone quebrado e sem buraco.

As imagens são PNG: `arte/turma/<quem>-<rosto>.png` e `arte/epoca/<quem>-<roupa>-360.png` (ver `arte/LEIAME.md`). Personagem, rosto ou roupa nova: pôr o arquivo e acrescentar em `catalogo`. O validador recusa quem não existe e avisa se faltar o arquivo ou se ninguém da tela tiver a roupa.

## O visual

Fundo claro, uma cor cheia por momento, opções e folhas brancas, letra grande e pesada (a do sistema, no peso maior), cantos de 20 px, sem contorno preto. As cores e as medidas vêm do começo de `unidade.css`; a trilha (`../trilha/`) e a lista do laboratório (`../index.html`) usam as mesmas.

**A tela, de cima para baixo:** o progresso, o enunciado (a `fala`, em letra de título, direto sobre o fundo, sem balão), o palco (a cena, o mapa, a foto ou o gráfico), as opções e o botão. A letra do enunciado depende do comprimento da fala: 25 px até 60 caracteres, 22 px até 105 e 20 px daí em diante. A dica de como responder (`acao`, ou "Escolha uma." quando a tela não traz `acao`) fica pequena, embaixo do enunciado ou em cima das opções, e sai da vista depois da resposta.

**Quando a tela não cabe.** O enunciado, o palco e as opções ficam numa área só (`#painel`), entre o topo e o pé (o botão e, depois da resposta, a folha do retorno). O palco ocupa o que sobra dessa área e é ele que encolhe em tela baixa, até o mínimo dele (ver "Altura do mapa"). Se nem assim a tela couber antes da resposta, cede o que custa menos, um passo por vez (`encaixar`, em `unidade.js`): a letra do enunciado desce um degrau, até os 20 px; o cartão "Aconteceu" fica justo (manchete um ponto menor e, quando o palco já tem o botão "Fonte", que abre a mesma folha, sem a linha da fonte); a vinheta sem pontos de tocar cede até 150 px. Nada é cortado.

**A regra: em nenhum tamanho e em nenhum estado uma opção, o botão ou a explicação fica sem alcance.** Se a tela ainda não couber, a área inteira (enunciado, palco e opções) rola junto, e o pé fica parado embaixo dela. Em tela de até 520 px de altura (celular deitado, janela pequena) não sobra altura para essa área: a página inteira rola, o palco fica no mínimo, o botão acompanha o pé da janela e a folha do retorno entra depois das opções (o bloco `@media (max-height: 520px)` de `unidade.css`). Nesse modo, a página guarda uma folga embaixo (`scroll-padding-bottom`) para a opção que recebe o foco do teclado rolar até ficar acima do pé, e não atrás dele.

**Medidas** (375 × 812): margens de 20 px (22 px no enunciado); barra de progresso de 14 px; opção de 54 px, canto de 19 px, letra de 18 px e sombra seca de 4 px; botão de 56 px, canto de 20 px, letra de 18 px no peso maior; texto comum de 16 px. Em tela de até 700 px de altura (celular pequeno, ou com a barra do navegador à vista) as medidas descem um degrau, para a tela caber sem rolar: enunciado de 22, 20 e 18 px, opção de 48 px, botão de 50 px e folgas menores (o bloco `@media (max-height: 700px)` de `unidade.css`). Nenhum alvo de toque fica abaixo de 44 px.

**O momento** (`body[data-momento]`, que `unidade.js` escreve a cada tela):

| Momento | Fundo | Quando |
|---|---|---|
| `trilha` | lilás `#e4dbff` | a trilha, a lista e a tela inicial da unidade |
| `pergunta` | amarelo `#ffd84a`, com o palco laranja `#ef6a3a` de alto curvo | tela com vinheta, cena de arte, foto ou gráfico no palco desde o começo |
| `mapa` | azul-claro `#8bcef8` | tela com o mapa no palco (mar `#23527b`, terra `#a8e06a`, país marcado em laranja `#ef6a3a` com um alfinete escuro) |
| `fim` | rosa `#f9abcb`, com o palco amarelo `#fedd2c` (o chão) | o fim da parte: os cartões e a lista das descobertas |

A cor é a do que o palco mostra quando a tela abre e não muda no meio da tela. Texto e botão principal: `#231b33`. Certo `#1c7c4a` e errado `#b3261e` só aparecem como letra sobre branco ou como fundo de letra branca.

**O palco.** O que vai nele é uma moldura de cantos de 20 px, a 20 px das bordas. O desenho que pinta cenário próprio fica como moldura sobre o laranja; a cena `inteira` (as da A-132, abaixo) leva o cenário até a borda do palco, por trás do personagem; o que não tem cenário (`nota-de-papel`, `cem-moedas`, `saldo-no-celular`, `caminho`) pinta o próprio laranja e fica solto na área da cena.

**O retorno.** Depois da resposta, uma folha branca sobe do pé da tela (cantos de cima de 32 px) com o sinal, o título, a explicação, o link "De onde vem isso?" (abre a mesma folha do botão "Fonte", que sai do palco enquanto a folha está aberta) e o botão. Só ficam à vista a opção escolhida e a certa. Com a folha aberta, o palco cede de novo, seja o que for que esteja nele (mapa, foto e cena de arte até 120 px; vinheta até 150 px; o gráfico não cede abaixo da altura de que precisa para aparecer inteiro, ver "Altura" em "Gráfico"). Se ainda faltar altura, um passo por vez: o cartão "Aconteceu" recolhe e fica só a manchete (a fonte continua no link da folha); as folgas apertam (menos laranja em cima e embaixo do desenho, menos espaço entre o enunciado, o palco e as opções, opções de 50 px); a letra do enunciado desce um degrau, até os 20 px. Se mesmo assim a área rolar, ela desce até o fim, para a opção escolhida e a certa ficarem à vista logo acima da folha; o resto volta rolando. Em tela muito baixa, é a folha que vem para a vista (`aposResposta`, em `unidade.js`).

**Os ícones do topo.** O xis de sair e o alto-falante do som são desenhados em canvas (`desenharIcones`, em `unidade.js`), não em SVG, pelo mesmo motivo do mapa. O som tem dois desenhos: com as ondas (ligado) e com um xis (desligado). Nenhuma das três páginas tem SVG.

**A cor nunca vale sozinha.** Certo é um círculo verde com ✓ e a palavra; errado, um quadrado vermelho com ✕ e a palavra. Opção escolhida: fundo escuro com letra branca. Palpite: borda tracejada. País marcado no mapa: laranja, com o alfinete e o nome. Ponto de tocar: miolo amarelo com anel escuro; escolhido, cresce e inverte. No gráfico de tocar, o ano escolhido vai, no eixo, numa pílula escura com letra branca. Nos cartões do fim, o traço do cartão à vista é mais largo, os dos já vistos são cheios e os dos que faltam são brancos com contorno escuro. Na trilha: a parada da vez tem anel branco e o triângulo, a feita tem a marca, a que falta tem o número.

**Contraste medido** (WCAG; texto 4,5:1, texto grande, ícone e borda de controle 3:1). Os piores casos de cada grupo:

| Par | Contraste |
|---|---|
| texto `#231b33` sobre lilás, amarelo, rosa, azul | 12,4 · 11,9 · 9,2 · 9,6 |
| texto de apoio sobre o fundo do momento (`--sobre-2`: `#4f4563` no lilás, no amarelo e no azul, `#453a57` no rosa) | 6,7 · 6,4 · 5,2 · 5,9 |
| moldura do mapa: mar `#23527b` contra o azul do fundo | 4,8 |
| texto de apoio `#5a4f6e` sobre branco e sobre creme | 7,6 · 6,7 |
| link da fonte `#5b5270` sobre branco | 7,3 |
| verde e vermelho sobre branco (título do retorno) e branco sobre eles (sinal) | 5,2 · 6,5 |
| chamada `#9c3412` sobre lilás (trilha) | 5,5 |
| número `#231b33` na parada não feita `#b9a9ec` (trilha) | 7,8 |
| triângulo branco na parada da vez, laranja (ícone) | 3,1 |
| anel de foco, em dois tons: o escuro `#231b33` sobre o laranja (o pior dos fundos claros) e o branco sobre o mar (onde o escuro daria só 2,0) | 5,3 · 8,2 |
| traço de cartão que falta: contorno `#231b33` sobre o rosa (o branco sozinho daria 1,8) | 9,2 |
| barra de progresso sobre o trilho (branco a 60%) no azul | 13,3 |
| mapa: terra contra mar; nome de mar `#cfe6ff` sobre o mar; nome escuro sobre a terra | 5,3 · 6,4 · 10,6 |
| gráfico: linha `#23527b` sobre creme; valor escuro dentro da parte mais escura | 7,2 · 7,8 |

O laranja do país marcado contra a terra dá só 2,0:1 (e, para quem não distingue vermelho de verde, as duas cores ficam próximas): por isso o alfinete escuro e o nome. Verde e vermelho também se aproximam nesse caso: por isso a forma do sinal e a palavra. Cor nova passa pela mesma conta antes de entrar.

O marcador de arte que falta ainda se chama "caixa cinza" neste arquivo e no código (`caixa-cinza`); no visual claro ele é branco, com borda tracejada.

**Página clara declarada.** As três páginas levam `<meta name="color-scheme" content="only light">` e `color-scheme: only light` no CSS, para o navegador não escurecer a página por conta própria. Cor de dado (mapa, gráfico, foto, cena, círculos da trilha) continua só em canvas.

## A tela de abertura de cada parte

Toda parte (lição, `cena-A`, `cena-B`, `cena`) começa por uma tela de abertura, antes da primeira tela. De cima para baixo: a ilustração, o tipo da parte em letra pequena, o título da parte (grande), a pergunta da unidade (`unidade.pergunta`, em segundo plano), uma fala só do Rumo (em unidade com `sem_guia`, a mesma fala sem a figura e sem o nome dele) e o botão "Começar". O leitor de tela lê na mesma ordem: título, pergunta e fala; o foco começa no título, e a ilustração leva o texto alternativo dela.

**A ilustração** é o campo `abertura` da parte, com um dos dois:

```json
"abertura": { "vinheta": { "nome": "cavalo-de-pau" } }
"abertura": { "palco": { "cenario": "porto", "personagens": [{ "quem": "lia" }, { "quem": "rumo" }] } }
```

- `vinheta`: uma do catálogo (abaixo, "A vinheta da tela"), com os mesmos parâmetros. Fica sempre no estado de antes da resposta.
- `palco`: só na cena, no formato de "O palco de arte da cena". `"quando": "certo"` não vale (não há resposta). Ao tocar "Começar" o palco sai, e os personagens entram na primeira tela como sempre. Se o cenário não abrir, a abertura segue sem ilustração.

Ao escolher: ligada ao assunto da parte, sem entregar a resposta de nenhuma pergunta dela, sem parâmetro que afirme número ou fato que a parte não diz, e de preferência diferente da primeira tela da parte (o validador avisa se for a mesma vinheta) e das outras partes da unidade.

**A fala**: na primeira parte da unidade, `unidade.abertura.fala` (até 140 caracteres), que apresenta a unidade; nas outras, o `objetivo` da parte, com o rótulo "O que vamos investigar". Se faltar uma, vale a outra; sem as duas, não há fala.

**Sem ilustração** (unidades antigas, ou campo com erro), aparece o mapa de `unidade.abertura.mapa`; sem campos de máquina nele, uma faixa lisa, nunca o mapa-múndi vazio. `unidade.abertura` é opcional, e tudo dentro dela também. O mapa da abertura usa os campos de máquina de sempre (`foco`, `caixa`, `marcar`, `acender`, `fechado`, `rota`, `numero`, `nomes`); `alvo`, `candidatos`, `estados` e `depois` não são usados ali.

A ilustração ocupa o que sobra da tela entre o título e a fala, e cede altura quando o texto não cabe. A abertura não conta na barra de progresso nem no placar, não volta na revisão do fim e não toca som.

## A tela

| Campo | O que é |
|---|---|
| `tipo` | um dos nove da tabela abaixo |
| `quem` | `rumo`, `lia` ou `null`. Rumo e Lia aparecem com as poses; a Lia, sem os arquivos da arte, numa caixa cinza (abaixo, "A arte da Lia") |
| `fala` | até 140 caracteres |
| `acao` | o que a pessoa faz, em uma frase curta; aparece em letra menor embaixo da fala, numa linha só (o excesso é cortado com reticências). Quando a tela volta depois de um erro, o selo "Revendo" vem antes da dica, na mesma linha, e a dica aparece inteira, sem corte: só quebra a linha se não couber ao lado do selo |
| `mapa` | `{ "lugar": "...", "mostra": "..." }` mais os campos de máquina (abaixo). `mostra` é nota de roteiro: aparece só na caixa cinza do rascunho e nunca é lida em voz alta, porque pode entregar a resposta. `descricao` (opcional) é o texto que o leitor de tela lê sobre o mapa antes da resposta; sem ela, o tocador gera uma descrição neutra (o que está em destaque, marcado ou fechado, rotas, número e quantos pontos há para tocar) |
| `opcoes`, `certa` | depende do tipo (abaixo). Índices começam em 0 |
| `se_errar` | o que a tela diz a quem errou (obrigatório nos tipos que contam erro) |
| `descoberta` | uma frase: o que a pessoa sabe depois da tela. Aparece no acerto e na revelação |
| `fatos` | `id`s de `fatos.json`. A tela ganha o botão "Fonte" (frase, fonte, ano e link) |
| `simulacao` | `null` ou `{ "premissa": "..." }`. A tela ganha o selo "simulação" no canto do mapa e a premissa na folha |
| `resumo` | opcional, `true`: a descoberta entra no resumo do fim da parte (até 3). Sem nenhuma marcada, entram as 3 últimas telas que não são `fala`. São as mesmas descobertas que voltam em cartões na recapitulação (abaixo, "O fim da parte") |
| `botao` | só em `animacao`: o texto do botão que dispara (padrão "Ver no mapa") |
| `frase` | só em `conclusao`: a frase com uma lacuna `___` (três sublinhados) por grupo de peças |
| `quando` | só em `aconteceu`: a data do fato, até 40 caracteres (como "Março de 2021") |
| `manchete` | só em `aconteceu`: o fato numa frase curta, até 90 caracteres. Se apoia no primeiro fato de `fatos`: não diga nada além do que ele sustenta, com os mesmos números e anos |
| `imagem` | opcional: `{ "id": "ormuz-terra", "quando": "antes" \| "depois", "foco": [0.5, 0.5], "zoom": 1 }`. Uma foto real de `img/creditos.json` por cima do mapa, com legenda e crédito (abaixo, "A foto da tela") |
| `grafico` | opcional: um gráfico de linha (ano e valor) ou de partes (um todo dividido), com unidade e fonte, no lugar do mapa (`"antes"`) ou por cima dele depois da resposta (`"depois"`). Abaixo, "O gráfico da tela". Tela com `grafico` não leva `imagem` |
| `palco` | opcional, só na cena (`cena.aberturas` e `cena.telas`): troca o mapa por um cenário com os personagens de corpo inteiro e peças que se movem. Abaixo, "O palco de arte da cena" |
| `vinheta` | opcional: `{ "nome": "barril", ... }`. Troca o mapa por um desenho animado sobre petróleo, feito por código e escolhido pelo nome. Abaixo, "A vinheta da tela". Tela com `vinheta` não precisa de `mapa` |

Toda tela precisa de `mapa.lugar` (menos a de gráfico `"antes"` e a de `vinheta`, em que o mapa não aparece), `descoberta` e pelo menos um fato, uma simulação com premissa ou um gráfico com fonte.

| Tipo | Precisa de | Conta erro? |
|---|---|---|
| `tocar-no-mapa` | `mapa.alvo` e `mapa.candidatos` (2 a 4 lugares, o alvo entre eles). Os pontos aparecem como "Ponto 1, 2..." sem nome. Ou, no lugar do mapa, um gráfico de linha `"antes"` com `alvo` e `candidatos` (anos): a pessoa toca num ponto da série (abaixo, "O gráfico da tela") | sim |
| `escolha` | `opcoes` (2 a 4 textos) e `certa` (índice) | sim |
| `aconteceu` | `quando`, `manchete`, `opcoes` (2 a 4 textos), `certa` (índice) e pelo menos um fato em `fatos` (simulação não basta). No painel, acima da fala, um cartão de fato real: a etiqueta "Aconteceu" com `quando`, a `manchete` e a linha "Fonte: <fonte>, <ano>" do primeiro fato (tocar nela abre a folha da fonte). Depois, a fala (a pergunta sobre a consequência) e as opções, como em `escolha` | sim |
| `ordenar` | `opcoes` (3 ou 4 peças, na ordem em que aparecem) e `certa` (os índices na ordem certa, como `[1, 3, 0, 2]`). Com a vinheta `caminho`, as peças viram paradas desenhadas no palco, que a pessoa toca (abaixo, "A cena de ordenar") | sim |
| `conclusao` | `frase` com lacunas, `opcoes` (um grupo de 2 a 4 peças por lacuna) e `certa` (o índice certo de cada grupo, como `[1, 1]`). Na tela, cada lacuna da frase é um botão; embaixo aparecem só as peças da lacuna ativa, e ao escolher a ativa passa para a próxima vazia | sim |
| `palpite` | `opcoes` e `certa`. Depois do chute, mostra a resposta e o que estiver em `mapa.depois`. Com `"livre": true`, é uma pergunta sobre a própria pessoa, sem resposta certa (abaixo, "Palpite livre") | não |
| `animacao` | nada além do mapa. O botão de baixo dispara `mapa.depois` | não |
| `comparar` | `mapa.estados` com dois estados; só libera "Continuar" depois de ver os dois | não |
| `fala` | nada. Só na cena, nunca duas seguidas | não |

**Palpite livre.** `"livre": true`, só em `palpite`: a pergunta é sobre quem joga ("como você pagou a sua última compra?") e nenhuma opção é a certa. Leva `opcoes` (2 a 4) e não leva `certa` (com `certa`, erro no validador; `"livre": false` também é erro: o campo ou é `true` ou não aparece). O botão de baixo diz "Responder". Depois do toque, a opção escolhida fica marcada como "sua resposta", as outras somem, o cartão abre com "Aqui não tem resposta errada." e a `descoberta`, e o estado de depois da vinheta ou do mapa entra como em qualquer palpite. Não conta acerto nem erro e não volta na revisão. A tela continua precisando de fato, simulação ou gráfico com fonte, e a `descoberta` deve trazer o dado que dá sentido à pergunta.

O fim de toda parte comemora: quem fala faz a pose `comemora`, com um pulo maior (a da Lia usa a mesma expressão do acerto, `satisfeita`), ao acertar a última tela que se responde (de qualquer tipo, palpite inclusive, e também quando ela é uma revisão); a tela de fim traz o Rumo comemorando. Ao chegar à tela de fim, o tocador guarda no aparelho os acertos de primeira (formato em `../trilha/LEIAME.md`), com ou sem `&de=trilha`.

**O fim da parte** tem dois passos, em toda parte de toda unidade, sem campo novo no arquivo:

1. **A recapitulação.** As descobertas do resumo (as do campo `resumo`, até 3) voltam uma de cada vez, cada uma num cartão, embaixo do Rumo e do placar. O texto é o da `descoberta`, sem mudança. O palco de cada cartão mostra o que a tela da descoberta mostrou, como ficou com a resposta certa à vista. Pela ordem: se a tela tem `vinheta`, o desenho dela, já no estado de depois da resposta (na `caminho`, com o caminho montado na ordem certa); se é tela de cena com `palco`, o cenário com quem está em cena; se tem `mapa` com campos de máquina, o mapa dela (foco, rota, marcadores, número), com o `depois`, que toca de novo (no `comparar`, o último estado; no `tocar-no-mapa`, o alvo marcado); se não tem esse mapa mas tem `imagem`, a foto, com a legenda e o crédito. Só quando a tela não tem nada disso (mapa de rascunho, ou só `grafico`) o palco fica como no fim de sempre: o mapa-múndi ou, na cena, o cenário. Na cena, o desenho, o mapa ou a foto de um cartão cobrem o cenário sem desmontá-lo: ele volta, com quem estava em cena, no cartão seguinte que não tiver nada disso e no segundo passo. A pessoa passa com "Continuar", que fica sozinho no pé da tela, no lugar do "Continuar" da última pergunta, ou tocando no cartão. "Pular para o fim" leva direto ao segundo passo e fica no alto, ao lado do título dos cartões, com alvo de 48 px: longe do pé, para um toque dobrado no "Continuar" não cair nele (no último cartão ele some, porque "Continuar" já faz isso; com uma descoberta só, não aparece, nem o "1 de 1"). Pelo mesmo motivo, "Continuar", "Pular para o fim" e o cartão ignoram toques nos primeiros 0,4 s da tela dos cartões e nos 0,3 s depois de cada troca de cartão. O palco e o cartão têm o mesmo tamanho em todos os cartões (a caixa tem a altura do texto mais longo), e o palco cede altura como sempre quando o conteúdo não cabe (até 170 px com desenho, 200 px com a `caminho`, 120 px sem desenho). Se nem assim couber, o Rumo do fim encolhe e o placar fica numa linha só; em tela com menos de 700 px de altura, ele e o cartão já vêm menores.
2. **O fim de sempre.** O placar, a lista "O que você descobriu" com as mesmas descobertas e os botões "Próxima: ..." e "Voltar ...". O desenho, o mapa ou a foto do último cartão saem do palco, que volta ao mapa-múndi (de enfeite: inteiro e centrado na moldura) ou, na cena, ao cenário com quem está em cena. Os botões novos ignoram toques por 0,4 s, para um toque dobrado no último "Continuar" não pular para a próxima parte.

Parte sem descoberta nenhuma vai direto ao segundo passo. Para o leitor de tela, a ordem é: o palco (o desenho, com o texto alternativo de depois; o mapa, com a descrição dele; ou a foto, com a legenda), o título, o placar, "O que você descobriu", o atalho "Pular para o fim" e o cartão, anunciado a cada troca como "Descoberta 1 de 3: ..."; depois, "Continuar". A ordem do Tab é a mesma: "Pular para o fim" vem antes de "Continuar". Ao passar para o segundo passo, o foco vai para o título da lista. Com redução de movimento, os cartões e os desenhos aparecem prontos, sem transição. Para o modo de revisão, os dois passos são um lugar só (`fim`).

Tela que conta erro e foi errada não mostra a resposta: mostra `se_errar` e volta no fim da parte. Se for errada de novo na revisão, o tocador mostra a resposta certa e segue (não há terceira vez). O placar conta só os acertos de primeira.

Tela de tipo desconhecido ou incompleta toca como caixa cinza com "Continuar". `tocar-no-mapa` com menos de dois candidatos conhecidos, ou com alvo que o tocador não conhece, também (e sem mapa, ela não tem como ser jogada).

## A foto da tela

`imagem.id` é o `id` de uma imagem de `img/creditos.json` (fichas e regras de uso em `img/LEIAME.md`). A foto cobre o palco do mapa, com a `legenda` (até duas linhas) e o botão "Foto: <credito_curto>" embaixo; o botão abre a folha com a legenda, o crédito completo, a licença com link, a página de origem e a alteração feita na imagem. O selo "simulação" e o botão "Fonte" continuam no canto de baixo, por cima da foto.

| `quando` | O que acontece | Vale em |
|---|---|---|
| `"antes"` (padrão) | a foto cobre o mapa desde o começo da tela e sai quando a pessoa responde (na `animacao`, quando toca o botão), revelando o mapa como ele fica depois da resposta. Depois, o botão "Ver a foto" traz a foto de volta (abaixo, "Os botões do palco"). Na `fala` não há resposta: a foto fica a tela toda. A tela usa o palco alto (que ainda cede altura se o conteúdo não couber, como sempre) | `escolha`, `aconteceu`, `palpite`, `ordenar`, `conclusao`, `animacao`, `fala` |
| `"depois"` | o mapa toca como sempre e a foto não entra sozinha: depois da resposta (na `animacao`, depois de o movimento do mapa terminar), o palco ganha o botão "Ver a foto", e a foto só cobre o mapa quando a pessoa toca nele. Em tela que conta erro, o botão só aparece quando a resposta certa aparece (acerto, ou revelação na revisão): quem errou e ainda vai rever a tela não vê a foto, que pode entregar a resposta | `tocar-no-mapa`, `escolha`, `aconteceu`, `palpite`, `ordenar`, `conclusao`, `animacao` |

`"antes"` em `tocar-no-mapa` (a foto cobriria os pontos), `"depois"` em `fala` (não há resposta) e qualquer `imagem` em `comparar` são erro no validador; o tocador ignora a imagem nesses casos e a tela toca como sempre.

`foco` (opcional, padrão `[0.5, 0.5]`): o ponto da imagem, de 0 a 1 na largura e na altura (0 é a esquerda e o alto), que fica no centro quando a foto é cortada para encher o palco. O corte é do tipo "cover": a foto não deforma, e só se corta na direção em que sobra. O foco só pesa nessa direção, e a borda da imagem nunca entra no palco: palco mais estreito que a foto corta os lados (e o `foco` em y não muda nada); palco mais largo corta em cima e embaixo.

`zoom` (opcional, de 1 a 3, padrão 1): aproxima a foto além do corte que enche o palco, em volta do `foco`. Com zoom, o corte acontece nas duas direções e o `foco` pesa em x e em y. Serve para deixar de fora um pedaço da foto que atrapalha: na amostra, a foto do posto leva `zoom` 1,45 e `foco` em `[0.5, 0.7]` para a placa com os preços de 2011 (no alto da imagem) não aparecer, em qualquer tamanho de palco. Zoom alto perde nitidez: as fotos têm 1280 px de largura.

As fotos da parte começam a carregar quando a parte abre. Sem `img/creditos.json`, com um `id` que não está nele ou com a imagem que não carrega, a tela toca só com o mapa, sem aviso. Com `"antes"` e a imagem ainda a caminho, o palco fica na cor da cena (laranja) até ela chegar (o mapa não aparece por baixo antes da foto).

O validador confere `imagem`: `id` texto que existe em `img/creditos.json`, com o arquivo `.jpg` na pasta `img/`; `quando` `"antes"` ou `"depois"`; `foco` com dois números de 0 a 1; `zoom` número de 1 a 3; e as combinações acima.

## O gráfico da tela

`grafico` põe um gráfico desenhado em canvas no palco do mapa. São dois tipos: `linha` (uma série de ano e valor, como o preço médio do barril ano a ano) e `partes` (um todo dividido em até seis partes, como o que sai de 100 barris numa refinaria). Os números vêm do próprio campo, com a fonte nele: o gráfico não usa `fatos.json`, e a fonte do gráfico vale como a fonte da tela.

Linha (com a pergunta respondida tocando num ponto, numa tela `tocar-no-mapa`):

```json
"grafico": {
  "tipo": "linha",
  "quando": "antes",
  "titulo": "Petróleo Brent: preço médio do ano",
  "unidade": "dólares por barril",
  "nota": "Dólares de cada ano, sem correção pela inflação.",
  "serie": [{ "ano": 2010, "valor": 79.61 }, { "ano": 2011, "valor": 111.26 }, "...", { "ano": 2025, "valor": 69.14 }],
  "destaques": [{ "ano": 2012, "rotulo": "o mais caro" }],
  "alvo": 2020,
  "candidatos": [2010, 2016, 2020],
  "fonte": { "nome": "EIA (EUA)", "detalhe": "série Europe Brent Spot Price FOB, média de cada ano", "ano": "2010 a 2025", "url": "https://www.eia.gov/...", "lido_em": "2026-12-20" }
}
```

Partes (com uma parte calculada por diferença):

```json
"grafico": {
  "tipo": "partes",
  "quando": "depois",
  "titulo": "O que sai de 100 barris nas refinarias dos EUA",
  "unidade": "barris de produto a cada 100 de petróleo, em 2025",
  "nota": "O resto é a diferença até 100. No refino o volume cresce: somados, os produtos passam de 100 barris.",
  "total": 100,
  "partes": [
    { "nome": "gasolina", "valor": 45.9 },
    { "nome": "destilados (grupo do diesel)", "valor": 30.0 },
    { "nome": "querosene de aviação", "valor": 11.0 },
    { "nome": "o resto, até 100", "diferenca": true }
  ],
  "fonte": { "nome": "EIA (EUA)", "detalhe": "tabela U.S. Refinery Yield, dado anual", "ano": 2025, "url": "https://www.eia.gov/...", "lido_em": "2026-12-20" }
}
```

| Campo | O que é |
|---|---|
| `tipo` | `"linha"` ou `"partes"` |
| `quando` | `"antes"` (padrão) ou `"depois"` (tabela abaixo) |
| `titulo` | o que o gráfico mostra, até 60 caracteres. Aparece no alto do gráfico |
| `unidade` | a unidade dos números, até 50 caracteres ("dólares por barril"). Aparece embaixo do título |
| `nota` | opcional, até 140 caracteres: o que a pessoa precisa saber para ler os números (inflação, parte por diferença). Aparece embaixo da unidade, em até duas linhas, e inteira na folha da fonte |
| `fonte` | obrigatória: `nome` (até 40 caracteres; aparece na linha "Fonte: <nome>, <ano>" embaixo do gráfico), `ano` (o ano do dado: um ano, como `2025`, ou um texto curto, como `"2010 a 2025"`), `url` (`https://`), `detalhe` (opcional, até 120 caracteres: o nome da série ou da tabela, só na folha) e `lido_em` (opcional, `AAAA-MM-DD`) |
| `serie` | só na linha: 2 a 60 pontos `{ "ano", "valor" }`, com os anos inteiros em ordem crescente, sem repetir |
| `destaques` | só na linha, opcional: até 3 `{ "ano", "rotulo" }`, com anos da série. O ponto fica amarelo, com a caixa "ano: valor" (o número o tocador escreve, da série) e o `rotulo` em cima, se houver (até 24 caracteres, sem algarismo: o validador recusa). Em `tocar-no-mapa`, os destaques só aparecem com a resposta certa à vista |
| `alvo`, `candidatos` | só na linha, só em `tocar-no-mapa` com `"antes"`: os anos tocáveis (2 a 4, da série) e o certo entre eles. Dois candidatos ficam a pelo menos 1/5 do intervalo de anos um do outro (uns 52 px num celular de 320 px), para cada ponto ter 44 px de toque sem cobrir o vizinho; os pontos entram no Tab em ordem de ano |
| `partes` | só em partes: 2 a 6 `{ "nome", "valor" }` (nome até 30 caracteres, sem repetir; valor maior que zero), na ordem da barra. Uma delas pode ser `{ "nome", "diferenca": true }`, sem valor |
| `total` | só em partes, opcional: o todo. Com ele, a barra vai de 0 ao total (marcados embaixo dela); sem ele, a barra é a soma das partes. Obrigatório com uma parte por diferença, cujo valor o tocador calcula (o total menos a soma das outras) e mostra com listras e "(diferença)" |

Os números aparecem com as casas decimais do arquivo (`30.0` ao lado de `45.9` vira "30,0"; o total, como está escrito). A soma das partes não pode passar do total; se ficar abaixo e não houver parte por diferença, o que falta fica tracejado, sem cor.

| `quando` | O que acontece | Vale em |
|---|---|---|
| `"antes"` (padrão) | o gráfico ocupa o palco do mapa a tela toda; o mapa não aparece (o campo `mapa` pode sair da tela). A linha se desenha da esquerda para a direita e a barra cresce. Em `tocar-no-mapa`, só o gráfico de linha, com `alvo` e `candidatos` | `tocar-no-mapa`, `escolha`, `aconteceu`, `palpite`, `ordenar`, `conclusao`, `fala` |
| `"depois"` | o mapa toca como sempre; o gráfico não entra sozinho: depois da resposta (no `palpite` e na `animacao`, depois de o movimento do mapa terminar), o palco ganha o botão "Ver o gráfico", como a foto (acima, "Os botões do palco"): em tela que conta erro, só quando a resposta certa aparece. A tela mostra o botão "Fonte" no canto do mapa, que abre a fonte do gráfico | `tocar-no-mapa`, `escolha`, `aconteceu`, `palpite`, `ordenar`, `conclusao`, `animacao` |

`"antes"` em `animacao` (o gráfico cobriria o mapa que se mexe), `"depois"` em `fala` (não há resposta), gráfico de partes `"antes"` em `tocar-no-mapa` e qualquer gráfico em `comparar` são erro no validador; o tocador ignora o gráfico com erro e a tela toca como se ele não existisse.

**Tocar num ponto da série.** Na tela `tocar-no-mapa` com gráfico de linha `"antes"`, os `candidatos` viram pontos tocáveis no lugar dos pontos da série, iguais aos do mapa (botões de 44 px, com foco de teclado). O ano não fica escrito ao lado de cada ponto, por cima da linha: os anos dos candidatos entram sempre no eixo, em letra mais forte e com a marca mais longa (os outros anos do eixo só entram onde não encostam neles). Ao tocar num ponto, o ano dele aparece junto do ponto (embaixo, num vale da linha; em cima, num pico), o ano do eixo vai para uma pílula escura com letra branca e uma guia tracejada liga o ponto ao eixo. A resposta é o ano tocado; a certa é `alvo`. Depois de conferir, o certo ganha "✓ ano" e a escolha errada, "✕ ano", do mesmo jeito. Os nomes para o leitor de tela continuam "Ponto de 2016". A tela não precisa de `mapa`.

**Altura.** Tela com gráfico usa o palco alto. Se o conteúdo da tela não couber, o palco cede altura como sempre, mas nunca abaixo do que o gráfico precisa para aparecer inteiro, antes ou depois da resposta. Essa altura não é um número fixo: o gráfico a calcula (`altura()`, em `grafico.js`) somando o cabeçalho como ele ficou na tela (título, unidade e nota), o desenho com a altura mínima legível e a linha da fonte. Na `linha`, o desenho mínimo é de 150 px (170 px quando a pessoa toca nos pontos). Nas `partes`, é a barra de 32 px (com a escala "0 … total" embaixo, quando a tela dá o total) e a legenda com todos os nomes por extenso: uma coluna com letra de 13 px, uma coluna com letra de 12 px ou duas colunas, com o nome quebrando em mais de uma linha quando não cabe na largura; vale o jeito mais baixo em que nenhuma palavra é cortada. Se essa altura não couber no que sobra da tela, a área rola. O gráfico não é espremido até perder desenho ou nome: o corte seria dentro do canvas, e rolar não o traria de volta. Sobrando altura, a barra das partes engorda (40 px) e as linhas da legenda se afastam.

O gráfico `"depois"` só pede essa altura quando a pessoa toca em "Ver o gráfico": antes disso, vale o mínimo do que está no palco. No toque, o palco cresce até a altura do gráfico e a área rola até ele ficar à vista; as opções marcadas continuam ao alcance, rolando. O palco que cresceu fica desse tamanho até a tela acabar (não encolhe de novo em "Ver o mapa", para a tela não ficar pulando). A foto segue a mesma regra depois da resposta: ao tocar em "Ver a foto", o palco fica com a altura da legenda mais uma faixa de 150 px de imagem, para os botões do alto não cobrirem a legenda.

**Como o gráfico é desenhado.** O desenho (eixos, linha, pontos, destaques, barra e legenda das partes) sai de `<canvas>`, pelo mesmo motivo do mapa e da foto: o Samsung Internet com tema escuro repinta as cores de SVG. Título, unidade, nota, a linha da fonte e os pontos tocáveis são HTML. O gráfico fica sobre o creme (`--creme`), com letra e eixos escuros. As cores são as do tocador (`unidade.css`): a linha na cor do mar (`--graf-linha`), os destaques em amarelo com anel escuro (a caixa do destaque é escura, com letra clara) e as partes, na ordem, em azul, amarelo, verde, salmão, branco e lilás (`--graf-1` a `--graf-6`), separadas por um fio escuro e com contorno escuro; a parte por diferença leva listras sobre cinza claro. Cor nunca vale sozinha: o valor vai dentro da parte quando cabe, e a legenda dá nome e valor de cada uma. O canvas usa a densidade de pixels da tela até 2 e se redesenha quando muda de tamanho. Com redução de movimento, o gráfico aparece pronto, sem a linha se desenhar nem a barra crescer.

**Leitor de tela.** O canvas não é lido; os mesmos números vão numa tabela fora da vista (ano e valor, ou parte e valor, com o total e a parte por diferença explicada), com o título, a unidade, a nota e a fonte na legenda da tabela. Enquanto o gráfico cobre o palco, o mapa sai da leitura. O gráfico que entra depois da resposta é anunciado numa região de status. A linha da fonte é um botão que abre a folha da fonte (o que o gráfico mostra, a nota, a parte por diferença, a fonte com o ano, o link e a data da leitura).

O validador confere `grafico`: os tipos e os limites acima, a fonte com nome, ano e endereço `https://`, os anos da série em ordem, os destaques e candidatos com anos da série, a parte por diferença com `total`, a soma das partes até o total e as combinações com o tipo da tela.

## O palco de arte da cena

`palco` põe, no espaço do mapa, um cenário com a Lia e o Rumo de corpo inteiro e peças (navio, caminhão). O que existe está no catálogo `arte/palco.json`. O campo `mapa` continua obrigatório: a tela volta a ele se nenhum cenário abrir. Tela sem `palco` toca com o mapa, como sempre.

```json
"palco": {
  "cenario": "cais-vazio",
  "personagens": [{ "quem": "lia", "pose": "sinalizando" }, { "quem": "rumo", "x": 67 }],
  "pecas": [
    { "peca": "navio-tanque-a", "para": { "x": 82, "y": 46 }, "espelhar": true },
    { "peca": "navio-tanque-b", "de": { "x": 18, "y": 46 }, "para": { "x": 18, "y": 51 }, "quando": "certo", "duracao": 2500 },
    { "peca": "caminhao-tanque", "de": "esquerda", "para": { "x": 15, "y": 66 } }
  ]
}
```

| Campo | O que é |
|---|---|
| `cenario` | um cenário do catálogo: `porto`, `cais-vazio`, `refinaria`, `patio-caminhoes` |
| `personagens` | opcional: quem está em cena, uma vez cada. `quem` (`lia` ou `rumo`); `x` (opcional, 0 a 100: o meio do personagem; padrão 40 para a Lia e 67 para o Rumo, que se olham); `pose` (opcional, uma pose do catálogo; sem ela, a pose vem do momento da tela). Os pés ficam no chão do cenário |
| `pecas` | opcional: objetos do catálogo (`navio-tanque-a`, `navio-tanque-b`, `caminhao-tanque`). A mesma peça pode aparecer mais de uma vez |
| `pecas[].para` | obrigatório: o lugar final, `{ "x", "y" }` de 0 a 100 (o meio e a base da peça), ou `"esquerda"` / `"direita"` (sai do palco; precisa de `de` com `x` e `y`) |
| `pecas[].de` | opcional: de onde a peça parte, no mesmo formato. Sem `de`, a peça já está no lugar |
| `pecas[].quando` | `"inicio"` (padrão: anda quando a tela começa) ou `"certo"` (espera em `de` e anda quando a resposta certa aparece; no `palpite` e na `animacao`, quando a pessoa responde ou toca o botão). `"certo"` não vale em `fala` |
| `pecas[].duracao` | milissegundos, de 200 a 10000 (padrão 2500) |
| `pecas[].espelhar` | `true` vira a peça para o outro lado. Navio e caminhão olham para a direita: quem vem da direita leva `true`, em todas as telas em que aparece |
| `descricao` | opcional: o texto alternativo do palco. Sem ela, o tocador diz o cenário, quem está em cena e as peças que apareceram. Não pode entregar a resposta |

**Posições.** São % do palco. A borda do cais fica em 54 e o chão em 78 (`borda` e `chao` do catálogo): o cenário é cortado em volta da borda, e palco baixo perde céu e chão, não o cais. Navio no mar fica com `y` 46 (esperando) e 51 (encostado: mais que isso, passa por cima da faixa amarela do cais); caminhão no chão, em 66. Quanto maior o `y`, mais à frente a peça é desenhada (os personagens estão em 78). `x` é o meio da peça: para ela caber inteira, fica entre metade da `largura` e 100 menos metade (navio de 18 a 82, caminhão de 14 a 86). Nesses extremos as peças ficam ao lado da Lia e do Rumo, que passam na frente do que encostar neles.

**Palco baixo.** Os pés ficam sempre acima da faixa do selo "simulação" e do botão "Fonte" (46 px no pé do palco): o chão é o menor entre 78% da altura e a altura menos 54 px (os 46 mais 8 de folga para o passo à frente e o recuo). Abaixo de uns 245 px de altura vale o segundo, e a cena inteira (cenário, peças e personagens) sobe a diferença. O quadro do personagem também não passa do chão dividido por 1,08, para a cabeça não sair pelo alto nem no pulo, e as peças encolhem na mesma proporção.

**Movimento.** O personagem entra deslizando de fora na primeira vez em que aparece, e fica respirando, com um balanço leve. O navio balança na água, chegando ou parado; o caminhão treme e gira as rodas enquanto anda. Peça que ainda está a caminho quando a pessoa passa de tela continua no mesmo ritmo. Nada disso segura a resposta. Quem está no palco continua nele de uma tela para a outra; quem não é citado na tela seguinte sai na hora. Quem fala (`quem` da tela) dá um passo à frente e o outro recua. No acerto, quem perguntou pula; no erro, recua; na última resposta da parte e na tela de fim, os dois comemoram. O aviso da revisão e a tela de fim mantêm o palco da última tela. Com redução de movimento, tudo aparece no lugar final.

**Poses.** `momentos`, no catálogo, diz a pose de quem fala em `pensando` (tela com pergunta), `certo`, `errado` e `comemora`; o que não estiver lá usa a pose `base`. A `pose` da tela vence no começo dela, e a reação à resposta vence depois.

**Peça desenhada por código.** No catálogo, a peça tem `desenho` (o nome de um desenho de `pecas.js`) ou `arquivo` (um PNG de `arte/`, com o `pe` dele), nunca os dois. Hoje `navio-tanque-a` (casco vermelho), `navio-tanque-b` (casco azul) e `caminhao-tanque` são desenhos, em canvas, na densidade da tela; a base deles vem de `pecas.js`. `movimento` (opcional) vale para os dois casos: `"boia"` balança e `"roda"` treme enquanto anda (as rodas só giram no desenho, em que são partes separadas). Quando a imagem de uma peça chegar, trocar no catálogo `"desenho": "..."` por `"arquivo": "....png", "pe": 100` e conferir a `largura`; nenhuma unidade muda, desde que a imagem olhe para a direita.

**Arte que falta.** `faltam`, no catálogo, lista os arquivos que ainda não estão na pasta. O tocador nem os pede ao servidor (um arquivo não achado sairia em vermelho no console): cenário em falta usa o `reserva` dele (`cais-vazio` usa `porto`), pose em falta usa a pose-base (o pulo e o recuo acontecem do mesmo jeito) e peça em falta não aparece. Sem cenário nenhum, a tela toca com o mapa. Arquivo fora da lista que não abre tem o mesmo efeito e deixa um aviso no console.

**Quando a arte chegar** (pode ser em lotes):

1. Pôr os arquivos em `arte/`, com os nomes do catálogo.
2. Tirar esses nomes de `faltam`, em `arte/palco.json`. Os que ainda não chegaram continuam na lista.
3. Conferir `borda`, `chao`, `pe` e `largura` das entradas novas com o relatório de quem fez a arte.
4. Trocar o `?v=` das duas páginas (abaixo, "Versão dos arquivos").
5. Rodar o validador numa unidade: ele avisa se um arquivo está na pasta e em `faltam`, ou em nenhum dos dois.

**Catálogo.** Cenário: `nome` (entra no texto alternativo), `arquivo`, `celular` (o recorte para palco de até 480 px), `borda` e `chao` (% da altura), `escala` (altura do quadro do personagem em % da altura do cenário) e `reserva`. O validador confere o catálogo inteiro: medidas, poses de `momentos` e de `base`, arquivo repetido. Personagem: `nome`, `x`, `base`, `poses` (`arquivo` e `pe`, a altura dos pés na imagem em %) e `momentos`. Peça: `nome`, `arquivo`, `largura` (% da largura do palco), `movimento` (opcional) e `desenho`, ou `arquivo` com `pe` (a base do objeto na imagem em %, para descontar margem transparente). O validador recusa `desenho` que não existe em `pecas.js`.

**Onde não vale.** Em lição, em `tocar-no-mapa` e `comparar` (a pessoa responde no mapa) e com gráfico `"antes"`: erro no validador, e o tocador ignora o palco. Com `imagem` ou com gráfico `"depois"`, a foto e o gráfico cobrem o palco como cobrem o mapa, e o botão de volta diz "Ver a cena".

**Como é desenhado.** Com `<img>` e, nas peças desenhadas por código, canvas pintado uma vez por tamanho (`pecas.js`), movidos por `transform` do CSS (`palco.js`): não há laço de animação em JavaScript, e o navegador para o movimento sozinho quando a aba não está à vista. Nada de SVG, pelo mesmo motivo do mapa.

## A vinheta da tela

`vinheta` põe no palco, no lugar do mapa e a tela toda, um desenho animado feito por código (`vinhetas.js`): um barril que enche, a torre da refinaria, o poço de 1859. Serve à tela em que a pergunta não é sobre lugar, país nem rota, e em que o mapa só repetiria um país aceso. O mapa continua onde a pergunta é de lugar.

```json
"vinheta": { "nome": "barril", "cheio": 46, "rotulo": "gasolina", "depois": "diesel e outros derivados" }
```

| Campo | O que é |
|---|---|
| `nome` | obrigatório: uma vinheta do catálogo abaixo. Nome que não existe é erro no validador |
| `descricao` | opcional: o texto alternativo de antes da resposta, no lugar do que o tocador monta sozinho. Não pode entregar a resposta |
| os parâmetros | os da vinheta escolhida (tabela abaixo): rótulos curtos e números que já estão na tela |

**Antes e depois da resposta.** A vinheta tem dois estados. O que entregaria a resposta só entra no desenho com a resposta certa à vista: em `palpite`, na revelação; nos tipos que contam erro, no acerto ou quando a tela mostra a certa. Quem errou e ainda vai rever a tela continua vendo o estado de antes. Na tabela, "depois" marca o que só aparece nessa hora; o resto está no desenho desde o começo. Ao escolher os parâmetros, conferir se o que aparece antes não responde a pergunta.

| `nome` | O desenho | Parâmetros | Só depois da resposta |
|---|---|---|---|
| `barril` | um barril de aço com uma janela, enchendo por uma torneira | `cheio` (inteiro de 10 a 90: a parte do barril que enche, em %; sem ele, enche inteiro, de petróleo), `rotulo` (o nome da parte cheia, até 24 caracteres), `depois` (até 30) | com `cheio`, o resto do barril enche de outra cor e ganha o rótulo `depois` (antes, um "?"); sem `cheio`, a marca de altura com o rótulo `depois` (como "159 litros") |
| `cem-barris` | cem barris numa estante, dez fileiras de dez | `acesos` (obrigatório, inteiro de 1 a 99), `rotulo` (até 30) | os `acesos` acendem, fileira por fileira, e o rótulo troca "100 barris" por `rotulo` |
| `torre` | a torre de uma refinaria: o forno, o petróleo bruto entrando, uma saída em cima e até duas no meio, na mesma altura, uma de cada lado (ver "A ordem das saídas da torre") | `rotulos` (obrigatório, 1 a 3 textos de até 24: o primeiro é o da saída de cima; os outros dois, os das saídas do meio, sem ordem entre eles), `antes` (as posições, a partir de 0, das saídas que já aparecem com nome), `destaque` (a posição da saída realçada), `saidas_depois` (`true`: antes da resposta a torre aparece sem saída nenhuma, para a tela em que o número de saídas já entregaria a resposta; com ele, `antes` é ignorado) | o nome, as gotas e o pote enchendo de cada saída que não está em `antes` (antes, um "?"); o realce de `destaque`; com `saidas_depois`, as saídas inteiras |
| `caminhao-e-aviao` | um caminhão-tanque na estrada e um avião subindo | `rotulos` (2 textos: o do caminhão e o do avião), `depois` (até 30) | um barril com uma seta para cada um e o rótulo `depois` |
| `barris-em-fila` | um galpão com duas fileiras de barris, para comparar duas quantidades | `rotulos` (obrigatório, 2 textos), `barris` (obrigatório, 2 números de 0,2 a 6: quantos barris em cada fileira; fração vira um barril cortado), `legendas` (2 textos de até 30, ao lado de cada rótulo: a quantidade de verdade, quando o barril do desenho não vale um barril), `escala` (até 40, em letra miúda no pé do desenho: quanto vale cada barril, como "1 barril = 1 milhão de barris por dia"; usar sempre que houver `legendas`) | a fileira de baixo inteira e a legenda dela (antes, um barril tracejado com "?") |
| `poco-1859` | um poço de 1859 ao entardecer: torre de madeira, casa de máquinas, viga que sobe e desce, barris de madeira | nenhum | um lampião aceso no poste e a janela da casa iluminada |
| `lampiao` | um lampião a querosene aceso sobre a mesa, à noite, com a torre do poço na janela | nenhum | nada |
| `cavalo-de-pau` | uma bomba de poço (cavalo de pau) subindo e descendo num campo, com outra ao fundo | nenhum | nada |
| `navio-tanque` | um navio-tanque navegando | `rotulo` (a carga, até 24) | nada |
| `aviao` | um avião de passageiros decolando | nenhum | nada |
| `tanques` | os tanques de uma refinaria, com canos, vapor e uma tocha acesa | nenhum | nada |
| `bomba-de-posto` | uma ou duas bombas de um posto de combustível | `rotulos` (1 ou 2 textos: um por bomba) | nada |
| `manchete-e-posto` | uma capa, pensada para a abertura da parte: a primeira página de um jornal flutuando sobre uma rua ao anoitecer, com um barril sob a luz de um poste, a bomba de um posto e, entre os dois, uma linha pontilhada e um ponto de interrogação. O desenho não afirma número, preço nem ligação entre o barril e a bomba. **Desenha e descreve uma alta**: a figura do jornal é sempre uma seta para cima, e o texto alternativo diz "uma seta para cima". Não há campo para trocar o sentido, então a manchete tem de falar de alta (como "O petróleo subiu"); para uma queda, é outra vinheta | `manchete` (obrigatório, até 24 caracteres: o que o jornal diz, numa linha; tem de falar de alta) | nada |
| `recorde-e-gasolina` | um leitor comemora, de braço erguido, atrás de um jornal aberto, com um balão de fala; ao lado, um barril e a bomba de um posto, sem nome, com uma linha pontilhada que vai direto do barril para a bomba (a ideia do leitor) | `manchete` (obrigatório, até 30 caracteres, em até três linhas no jornal), `balao` (o que o leitor diz, até 24; sem ele, não há balão), `rotulos` (obrigatório, 3 textos de até 24: o do barril, o do que falta entre os dois e o da bomba) | uma refinaria entra entre o barril e a bomba, com o nome em destaque; a linha passa por ela, escura até ali e amarela dali em diante; o barril e a bomba ganham os nomes, na faixa de chão embaixo deles (o do barril centrado nele, o da bomba do canto esquerdo dela para a direita: em palco baixo um não encosta no outro nem sobe para cima do desenho) |
| `caminho` | só em `ordenar`: as opções da tela como paradas desenhadas num tabuleiro, que a pessoa toca na ordem (abaixo, "A cena de ordenar") | `paradas` (obrigatório: um desenho por opção, na ordem de `opcoes`), `rotulos`, `carga`, `vira`, `vira_em`, `sem_gota` | o caminho na ordem certa, com a carga viajando por ele, e o que a carga é, embaixo do nome da primeira parada e da parada de `vira_em` |
| `leve-e-pesado` | uma balança de dois pratos com dois copos iguais, cheios até a mesma marca, pendendo para o segundo. Mostra só a densidade (o mesmo volume pesa mais); os dois líquidos têm a mesma cor, porque cor e jeito de escorrer não estão nos fatos da unidade | `rotulos` (2 textos: o do copo mais leve e o do mais pesado; sem eles, "leve" e "pesado") | nada |
| `jeitos-de-pagar` | três jeitos de pagar num balcão: um celular com um código na tela e ondas de sinal, um cartão e uma nota com duas moedas | `rotulos` (3 textos de até 24: o do celular, o do cartão e o do dinheiro; sem eles, não há nomes) | nada |
| `banca-de-troca` | uma banca de feira com três coisas à mostra, sempre nesta ordem: um maço de folhas secas, um jarro de água e um monte de areia | `rotulos` (obrigatório, 3 textos de até 24, na ordem do desenho), `aceita` (qual dos três vale como dinheiro, contando do zero) | uma moeda aparece em cima da coisa de `aceita` |
| `de-mao-em-mao` | três pessoas numa feira, cada uma atrás do seu caixote (peixes, pães e potes) e com uma das mãos erguida; a primeira tem uma concha na mão | `depois` (até 30) | a concha passa de mão em mão, por dois arcos pontilhados, e as três ficam com uma concha na mão, com o texto de `depois` |
| `nota-de-papel` | uma mão erguendo uma nota de papel | `valor` (o número impresso na nota, até 5 caracteres; sem ele, a nota não tem número), `depois` (até 30) | a estampa some e fica só o papel em branco, com o texto de `depois` |
| `tablete-de-argila` | um tablete de argila com marcas em cunha, um estilete escrevendo nele e dois sacos de grãos ao lado | `depois` (até 30) | o estilete sai, o tablete fica todo escrito e aparece o texto de `depois` |
| `balanca-de-metal` | uma balança de dois pratos, em equilíbrio: pedaços de metal claro num prato e um peso em forma de pato no outro. Não mostra quanto pesa, que metal é nem o que está gravado no peso | `rotulos` (2 textos de até 24: o do metal e o do peso) | nada |
| `cunhagem` | uma oficina à luz de uma fornalha: um martelo, com o cunho na ponta, sobe e desce sobre um pedaço de metal dourado, em cima de uma bigorna, soltando faíscas | `depois` (até 30) | o martelo continua batendo, e ao lado aparece a moeda pronta, grande, com o selo (a cabeça de um leão) e o texto de `depois` |
| `cem-moedas` | cem moedas iguais numa bandeja, em dez fileiras de dez | `fisicas` (obrigatório, inteiro de 1 a 99: quantas continuam moeda), `rotulo` (até 30, só depois) | as outras moedas viram quadradinhos de zeros e uns, e sobram `fisicas` moedas na última fileira, com o texto de `rotulo` |
| `saldo-no-celular` | um celular com um saldo na tela (barras, sem número), moedas caindo para dentro dele e, ao lado, o contorno pontilhado de uma nota e de uma moeda | `depois` (até 30) | o texto de `depois` |
| `algema-da-divida` | uma argola de ferro presa por uma corrente à parede de pedra, uma tocha acesa e um tablete com a dívida anotada | `depois` (até 30) | a argola se abre, o tablete ganha um risco por cima e aparece o texto de `depois` |
| `moedas-na-mesa` | cinco moedas claras em fila e, embaixo, um tablete com cinco riscos (a conta) | `depois` (até 30) | as cinco moedas continuam do mesmo tamanho, mas ficam opacas, cada uma com uma seta para baixo (valem menos; o desenho não diz que encolheram), o tablete continua com os cinco riscos e aparece o texto de `depois` |
| `selo-postal` | um cartão-postal grande, com linhas escritas, carimbo e selo de flor | `rotulo` (o preço de antes, até 24), `depois` (o preço de depois, até 30), `cifras` (2 textos de até 16: o número da etiqueta pequena, antes, e o da etiqueta grande, depois) | uma etiqueta amarela com a segunda cifra cai em cima do cartão, e o texto de `rotulo` dá lugar ao de `depois` |
| `prensa-de-notas` | uma máquina azul com um rolo de papel, uma roda grande girando e a luz verde acesa, que solta notas num monte no chão | `depois` (até 30) | a roda freia e para, as notas deixam de cair e a luz fica vermelha, com o texto de `depois` |
| `mercadorias-da-colonia` | um balcão num cais, com o sol e um veleiro ao fundo, e três mercadorias, sempre nesta ordem: um rolo de pano, um pão de açúcar e um rolo de fumo | `rotulos` (obrigatório, 3 textos de até 24, na ordem do desenho), `depois` (até 30) | moedas de metal caem ao lado das mercadorias, que continuam no lugar, e o texto de `depois` |
| `caixa-eletronico` | um caixa eletrônico e uma fila de três pessoas | `valor` (o número da nota que sai, até 5 caracteres), `depois` (até 30) | uma nota grande, com o `valor`, aparece ao lado do caixa, e o texto de `depois` fica em cima, no meio, acima do caixa |
| `barraca-com-placa` | uma barraca de frutas debaixo de um toldo listrado, com o vendedor atrás do balcão; no balcão, um caixote de frutas, um pote de vidro com moedas e uma plaquinha com um código quadriculado; um celular vai e vem perto da plaquinha | `depois` (até 30) | um sinal de certo na frente do balcão, embaixo da plaquinha (longe do botão "Ver o gráfico"), e o texto de `depois` em cima, no meio |
| `corte-de-zeros` | uma etiqueta de preço pendurada, com o número 1.000, e outras cheias de zeros ao fundo (a tesoura não aparece antes: ela entregaria a resposta) | `depois` (até 30) | uma tesoura corta a etiqueta, os três zeros caem, fica só o 1, e aparece o texto de `depois` |
| `peixe-sal-areia` | um balcão ao sol com três coisas, sempre nesta ordem: um peixe fresco, uma barra de sal amarrada e um monte de areia | `rotulos` (obrigatório, 3 textos de até 24, na ordem do desenho), `depois` (até 30) | o peixe estraga, a areia cresce e transborda, e o sal, igual, ganha uma moeda em cima, com o texto de `depois` |
| `correio-antigo` | uma rua antiga ao pôr do sol, com uma caixa de correio e um cartão-postal a caminho dela (feita para abertura) | nenhum | nada muda |
| `mesmo-cartao` | dois cartões-postais iguais, com um sinal de igual, uma nota de 1 marco embaixo do primeiro e um lugar vazio com "?" embaixo do segundo | `rotulos` (obrigatório, 2 textos de até 24: os anos), `depois` (até 30) | no lugar vazio, a mesma nota encolhe até ficar bem pequena, com o texto de `depois` |
| `cofre-do-governo` | um prédio de governo, uma pilha de envelopes e um cofre aberto e vazio, com uma teia e uma moeda | `rotulo` (o nome dos envelopes, até 24), `depois` (até 30) | notas novas caem do alto e enchem o cofre, com o texto de `depois` |
| `salario-que-derrete` | um envelope cheio de notas numa mesa, uma janela de manhã e um relógio às oito | `rotulo` (até 24), `depois` (até 30) | o relógio vai às quatro da tarde, a luz muda e as notas derretem e escorrem, com o texto de `depois` |
| `do-pano-ao-celular` | uma paisagem de um porto antigo a uma cidade de hoje: um rolo de pano se desenrola, vira uma estrada com moedas e chega a um celular (feita para abertura) | nenhum | nada muda |
| `falta-de-moeda` | um baú grande e aberto, com uma moeda só dentro, na frente de morros e do mar | `depois` (até 30) | bilhetes de papel sobem e enchem o baú, com o texto de `depois` |
| `troca-pelo-real` | uma nota antiga, uma seta e uma moeda de 1; embaixo da nota, uma sacola de compras, e embaixo da moeda, um contorno com "?" | `rotulos` (obrigatório, 2 textos de até 24: o nome da nota e o da moeda), `valor` (o número da nota, até 5), `depois` (até 30) | uma sacola igual aparece embaixo da moeda, com um sinal de igual e o texto de `depois` |
| `pix-entre-celulares` | dois celulares com o saldo de cada conta e um "?" no meio | `rotulos` (obrigatório, 2 textos de até 24: de quem é cada conta), `antes` e `agora` (obrigatórios, 2 números de até 6 cada: os saldos), `valor` (até 5), `depois` (até 30) | os dois números mudam, com o que saiu e o que entrou, e o texto de `depois`; nada passa de um celular para o outro |

### A cena de ordenar (`caminho`)

Na tela `ordenar`, a vinheta `caminho` desenha as próprias opções: cada uma vira uma parada, num medalhão redondo com um desenho animado e o nome. A pessoa toca nas paradas na ordem, e a cena responde a cada toque.

```json
"vinheta": { "nome": "caminho", "paradas": ["navio", "posto", "poco", "refinaria"], "carga": "petróleo bruto", "vira": "diesel", "vira_em": "refinaria" },
"opcoes": ["Navio", "Posto", "Poço", "Refinaria"],
"certa": [2, 3, 0, 1]
```

| Campo | O que é |
|---|---|
| `paradas` | obrigatório: o desenho de cada opção, na mesma ordem de `opcoes` (a primeira parada é a da primeira opção). Um por opção, sem repetir. Valem: `poco` (bomba de poço subindo e descendo), `refinaria` (torre, forno e tocha acesa), `navio` (navio-tanque no mar), `posto` (bomba de combustível sob a cobertura), `caminhao` (caminhão-tanque na estrada), `tanque` (tanque de armazenamento), `porto` (guindaste e contêineres no cais) e, para o dinheiro, `grao` (saco de grãos com espigas), `moeda` (moeda de metal com selo, que brilha), `nota` (nota de papel, balançando de leve) e `tela` (celular com um número na tela) |
| `rotulos` | opcional: o nome escrito junto de cada parada, um por parada, até 20 caracteres, sem repetir. Sem ele, vale o texto da opção, que então tem de caber em 20 caracteres (senão, erro no validador) |
| `carga` | opcional, até 20: o que sai da primeira parada do caminho certo (como "petróleo bruto"). Aparece embaixo do nome dela, só com a resposta certa à vista. Sem `vira`, o validador avisa: a gota que viaja sai amarela, a cor de derivado |
| `vira` e `vira_em` | opcionais, sempre juntos e com `carga`: no que a carga se transforma (até 14) e em qual das `paradas` da tela. Com a resposta certa à vista, essa parada ganha "vira diesel" embaixo do nome, e a gota que viaja troca de cor ali: escura até ela, amarela dali em diante |
| `sem_gota` | opcional, `true`: para caminho em que nada líquido viaja (a ordem das formas do dinheiro, por exemplo). Com a resposta certa à vista, o que vai de uma parada à outra é uma bolha clara, não a gota, e a última parada não se enche de líquido; as setas, os números e as faíscas do fim continuam. Usar sem `carga` e sem `vira`, que falam da gota (o validador não barra a mistura) |

**Onde cada parada fica.** Nas pontas de um losango (quatro opções: esquerda, embaixo, em cima, direita) ou de um triângulo (três), pela ordem de `opcoes`, que já vem embaralhada no arquivo. Não há fila da esquerda para a direita, e nem a posição nem o texto alternativo dizem a ordem. Se `certa` for a própria ordem das opções, ou ela de trás para a frente, o validador avisa: embaralhar as opções.

**O que a pessoa faz.** Tocar numa parada vale o mesmo que tocar na peça dela na lista: ela ganha o próximo número; tocar de novo tira, e as seguintes sobem. A lista de peças continua na tela (em duas colunas, quando todas as opções têm até 22 caracteres, para a cena ficar com a altura) e as duas andam juntas. O alvo do toque é o medalhão inteiro, nunca menor que 44 px; tocar no nome também vale. O alvo do medalhão fica por cima dos nomes: se um nome encostar num medalhão, o toque ali é do medalhão. Teclado e leitor de tela usam a lista: o alvo da cena não recebe foco.

**Os nomes.** Cada nome tem no máximo 160 px de largura e quebra a linha. O das paradas dos lados não passa do medalhão vizinho: anda para o lado de fora do palco. Nenhum nome vai para cima de um medalhão, e o desenho encolhe o que for preciso para o nome de cima caber no palco. Por isso o limite de 20 caracteres, menor que o dos outros rótulos.

**Como a cena responde.**

| Momento | O que se vê |
|---|---|
| Antes do toque | as paradas com o movimento de cada desenho; as que ainda não têm número pulsam de leve, uma de cada vez |
| Parada posta | o medalhão ganha um anel azul e o número, com um estalo; o trecho que vem da parada anterior se desenha, com uma bolha clara correndo por ele até a ponta, que é uma seta. Tirar uma parada desfaz os trechos dela |
| Acerto | o caminho se refaz em verde, trecho a trecho, com a carga viajando (gota escura até `vira_em`, amarela depois; sem `vira`, amarela o caminho todo); cada parada pula quando a carga sai dela, e a última enche e solta faíscas |
| Erro (a tela ainda volta) | o caminho que a pessoa montou fica laranja e tracejado, pisca e esmaece; as paradas balançam uma vez. A cena não diz qual trecho está errado, nem o que a carga é |
| A tela mostra a certa (segundo erro) | primeiro o caminho que a pessoa montou, laranja e tracejado, por 900 ms; depois a cena refaz o caminho na ordem certa, em verde tracejado, com a carga viajando e a última parada enchendo, sem as faíscas. Com redução de movimento, sem a espera |

A cor nunca vale sozinha: o que não fechou e o que a tela mostrou ficam tracejados, como na lista de peças. Com redução de movimento, cada estado aparece pronto: os trechos inteiros, sem bolha nem gota. Em palco baixo (medalhão com menos de 50 px), ou quando com ela um nome ficaria em cima de outro, a linha do que a carga é não aparece embaixo dos nomes; o texto alternativo e a descoberta continuam dizendo.

**Texto alternativo.** Acompanha o que a pessoa faz: antes, a lista das paradas "fora de ordem" e o caminho posto até ali ("Caminho até agora: 1, Poço; 2, Navio."); no erro, que o caminho posto não fecha; com a resposta certa à vista, a ordem certa e o que vai pelo caminho.

**Limites.** O catálogo tem só as onze paradas da tabela: parada nova é um desenho novo em `PARADAS`, em `vinhetas.js` (o fundo parado e as partes que se mexem, num quadrado de 80 × 80), e o validador passa a aceitá-la sozinho. Um desenho não pode aparecer duas vezes na mesma tela. A cor da carga é fixa (escura antes de `vira_em`, amarela depois): caminho só de petróleo bruto, sem `vira`, mostraria a gota amarela. Quando o caminho usa as duas diagonais do losango, os trechos se cruzam no meio. Com `imagem` de `"quando": "antes"`, erro no validador: a foto cobriria a cena que se toca (com `"depois"`, vale). Nomes muito largos para o número de letras (vinte letras maiúsculas largas, por exemplo) ainda podem encostar um no outro em palco baixo, mas não num medalhão. Em `ordenar` sem esta vinheta, nada muda.

**Nenhum dado novo.** A vinheta só mostra número e nome que a tela já traz (na fala, nas opções ou na descoberta, com a fonte que a tela já tem). O validador confere a forma dos parâmetros, não o valor: quem escreve a tela confere os números contra os fatos dela, como faz com a fala. O desenho também afirma coisas (o que está em cima, o que é maior, o que pesa mais): o que ele afirma precisa de fonte como o texto, e o que não tem fonte fica fora ou igual dos dois lados. No texto alternativo de `barris-em-fila`, com `legendas` vale a legenda, não a conta dos barris desenhados.

**A ordem das saídas da torre.** A torre mostra a gasolina saindo no alto e o querosene e o diesel no meio, na mesma altura, sem um acima do outro. Vem de duas páginas da EIA (agência de energia dos Estados Unidos), lidas em 2026-12-24: [Refining crude oil: the refining process](https://www.eia.gov/energyexplained/oil-and-petroleum-products/refining-crude-oil-the-refining-process.php), que põe as frações mais leves, gasolina entre elas, no topo da torre de destilação, e os líquidos de peso médio, querosene e destilados entre eles, no meio; e [Today in Energy, nota 6970](https://www.eia.gov/todayinenergy/detail.php?id=6970), que lista querosene de aviação, querosene e destilados (diesel entre eles) juntos, como produtos da faixa do meio. Nenhuma das duas dá ordem entre querosene e diesel, e o desenho não dá. Por isso o primeiro texto de `rotulos` tem de ser o de um derivado da faixa de cima, e os outros dois, da faixa do meio: derivado de outra faixa não cabe nesta vinheta sem mudar o desenho, e a faixa dele precisa de fonte.

**Onde vale.** Em `escolha`, `aconteceu`, `ordenar` e `palpite`, na lição ou na cena, e na abertura da parte (acima, "A tela de abertura de cada parte"). Em `tocar-no-mapa`, `comparar` e `animacao` (a tela é do mapa), em `fala`, em `conclusao` (o painel dela muda de tamanho depois da resposta, e o palco da vinheta cederia altura pela medida errada), com `palco` e com gráfico `"antes"`: erro no validador. A vinheta `caminho` vale só em `ordenar`, e não na abertura. Com `imagem` ou com gráfico `"depois"`, a foto e o gráfico cobrem a vinheta como cobrem o mapa, e o botão de volta diz "Ver o desenho"; coberta, a vinheta fica parada, e o que acontece uma vez só (o barril enchendo) espera ela aparecer. Com `vinheta`, o campo `mapa` pode sair (se ficar, o validador avisa que ele não aparece). Duas telas seguidas não devem repetir a mesma vinheta (o validador avisa).

**Altura.** Tela com vinheta usa o palco alto e cede até 170 px quando o conteúdo não cabe (o desenho encolhe inteiro); se a tela também tem gráfico `"antes"`, vale a altura de que ele precisa (ver "Altura" em "Gráfico"). A vinheta `caminho`, em que a pessoa toca, cede só até 200 px. Se ainda faltar altura antes da resposta, a vinheta sem pontos de tocar cede até 150 px. Depois da resposta, com a folha do retorno aberta, toda vinheta cede até 150 px (o desenho só muda de tamanho; abaixo disso os rótulos não teriam onde ficar). O que ainda não couber, rola (ver "O visual").

**Como é desenhada.** Formas chapadas com contorno, nas cores de `pecas.js` e do cenário do porto. Tudo em canvas, nada de SVG: um canvas de fundo do tamanho do palco (céu, chão) e uma parte por canvas, pintada uma vez por tamanho na densidade da tela e movida por `transform` e `opacity` do CSS (classes `vin-...` em `unidade.css`). Não há laço de animação em JavaScript, e o navegador para o movimento sozinho com a aba escondida (isso vale também para o caminho da cena de ordenar: o trecho se revela por uma janela que desliza e a carga anda por dois `transform` somados). A cena é desenhada numa caixa de 320 × 240 que cresce até caber no palco, encostada na faixa do selo "simulação" e do botão "Fonte"; o fundo pinta o resto. Os rótulos são HTML, fichas brancas com letra escura; a letra deles não encolhe com o desenho, só passa de 13 para até 11 px em palco baixo. A manchete e o balão de `manchete-e-posto` e de `recorde-e-gasolina` são a exceção: estão escritos no próprio desenho (no jornal e no balão) e encolhem com ele, por isso têm limite curto e precisam estar também na fala da tela ou da abertura; o texto alternativo repete os dois. Por isso, a cada medida, a camada põe cada rótulo de volta dentro do palco, afasta o que encostar em outro ou num botão do palco ("Fonte", o selo, "Ver a foto") e, se houver rótulo acima do desenho, encolhe o desenho até 12% para ele caber. As partes são repintadas quando o palco muda de tamanho e quando a densidade da tela muda (zoom do navegador, janela que troca de monitor). Navio e caminhão são os de `pecas.js`. Ao trocar de tela, a vinheta anterior sai inteira.

**Leitor de tela e movimento.** O canvas não é lido: a camada tem `role="img"` e um texto alternativo ("Desenho: ..."), que muda quando a vinheta passa ao estado de depois; o de antes não diz o que só aparece depois. O mapa, por baixo, fica fora da leitura. Com redução de movimento, o desenho fica parado no quadro completo, e o que entra depois da resposta entra sem transição. Na cena de ordenar, o texto alternativo acompanha também a ordem que a pessoa vai pondo (acima, "A cena de ordenar").

**Vinheta nova.** Entra em `CENAS`, em `vinhetas.js`: o que é, os parâmetros (`campos`, que o validador lê dali), o texto alternativo de antes e de depois e as partes, com `quando: "depois"` no que só pode aparecer com a resposta. Depois, uma linha na tabela acima. Com `inteira: true` no que `montar` devolve, o `fundo` pinta o palco todo na tela de pergunta (por trás do personagem, até a borda), e não só a moldura: vale para a cena que tem paisagem ou parede, porque o céu dela é o mesmo laranja do palco.

## Campos de máquina do mapa

Sem nenhum deles, a tela toca como rascunho: o mapa enquadra `mapa.lugar` (se o tocador conhecer; senão, o mundo), marca o lugar e mostra uma caixa cinza "Aqui o mapa mostra: ..." com o texto de `mapa.mostra`.

Um **lugar** é a chave ou o nome de um lugar de `lugares.json` (sem diferença de acento e maiúscula; "Estreito de Ormuz" e "Ormuz" valem) ou o código de duas letras de um país (`"KW"`). Lugar que não está em `lugares.json` não pode ser usado: a posição tem de existir no repositório (gargalos de `atlas/data/manual.json`, `atlas/jogo/lugares.json` ou os países de `atlas/js/data.js`). Hoje: Ormuz, Malaca, Suez, Bab el-Mandeb, Panama, Bosforo, Gibraltar, Boa Esperanca, Sunda, Lombok, Singapura, Estreito de Singapura, Canal Phillips e os 173 países do Atlas (o Bahrein não está: ele aparece desenhado de perto, com o contorno detalhado, mas não tem posição em `lugares.json` e não pode ser citado numa tela). A posição de um país (onde vai o nome, o número e o ponto) é o centro do maior pedaço do contorno dele em `atlas/vendor/countries-110m.json`, calculado por `gerar-dados.mjs`; o campo `centro` de cada país em `lugares.json` diz de onde veio (`contorno`, ou `data.js` se o país não tiver contorno).

| Campo | Formato | O que faz |
|---|---|---|
| `foco` | `["KW", "Ormuz"]` | enquadra esses lugares (país entra pelo contorno) |
| `caixa` | `[oeste, sul, leste, norte]` em graus | enquadra a caixa; vence o `foco` |
| `marcar` | `["Ormuz"]` | ponto com o nome |
| `acender` | `["KW", "QA"]` (só países) | pinta o país de laranja, com um alfinete escuro e o nome |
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

**Altura do mapa.** O palco fica entre o enunciado e as opções e ocupa o que sobra da tela; se o conteúdo não couber, é ele que cede (até o mínimo de 120 px no mapa, na foto e na cena de arte, 170 px na vinheta ou o `minimo` dela no catálogo; com gráfico, até a altura de que ele precisa para aparecer inteiro). Quando a folha do retorno sobe, o palco cede de novo (120 px no mapa, na foto e na cena de arte, 150 px na vinheta; o gráfico continua com a altura dele, e a foto que a pessoa abre em "Ver a foto" fica com a legenda mais 150 px de imagem); se a tela ainda não couber, a área rola (ver "O visual"). Nas telas que só mostram o mapa-múndi (tela inicial, aviso de revisão, lista do fim), o palco fica da altura do mapa, que é só enfeite: aparece inteiro e centrado na moldura, com 8 px de folga em cima e embaixo. Na lista do fim, se ela não couber, esse mapa fica mais baixo (sempre inteiro) e, abaixo de 72 px, sai (fica a faixa amarela do chão). O enquadramento (e a colocação dos rótulos) se refaz quando a altura muda. O selo "simulação" e o botão "Fonte" ficam no canto de baixo do mapa; no `comparar`, os dois botões de estado ficam no alto do mapa.

## Como o mapa é desenhado

Todo o desenho do mapa (oceano, terra, país aceso, contornos, rotas, lugar fechado, pontos, nomes com halo, número e a nota "trajeto ilustrativo") sai de `<canvas>`, não de SVG. Motivo: o Samsung Internet com tema escuro repinta por conta própria as cores escuras de forma e de texto dentro de SVG (a terra fica cinza-claro, o halo escuro dos nomes fica branco) e ignora `color-scheme: dark`; canvas ele não repinta (teste em `atlas/lab/cores/`, variante D). São duas telas de canvas, uma sobre a outra: a de baixo com oceano e países, a de cima com o resto. As cores vêm das variáveis de `unidade.css`, lidas uma vez quando o mapa é criado. O canvas usa a densidade de pixels da tela até 2 e se redesenha quando o mapa muda de tamanho; fora do voo da câmera, da rota que se desenha, do número que sobe e do país que acende, ele não redesenha nada.

Por cima do canvas ficam só os pontos de `tocar-no-mapa` (botões de verdade), o selo "simulação", o botão "Fonte", os botões do `comparar` e a caixa do rascunho, em HTML. Esse HTML são fichas brancas com letra escura (visual claro, com a página declarada clara: ver "O visual"). O leitor de tela lê o mapa pela descrição que o tocador escreve (a de `mapa.descricao` ou a gerada), que é o nome acessível do canvas.

## Como a foto é desenhada

A foto da tela também sai de `<canvas>` (com `drawImage` e o corte calculado pelo tocador), não de `<img>` nem de fundo de CSS, pelo mesmo motivo do mapa: o Samsung Internet com tema escuro repinta cores por conta própria, e só canvas sai garantido. O canvas usa a densidade de pixels da tela até 2 e se redesenha quando o palco muda de tamanho (o palco muda de altura durante a tela). A camada da foto fica entre o mapa e o selo "simulação" e "Fonte"; a linha do crédito deixa livre, à direita, a largura deles. A legenda e o botão do crédito são HTML sobre uma faixa creme, com letra escura e o crédito sublinhado, sem sombra. A foto entra e sai com um esmaecimento de 300 ms (na hora, com redução de movimento).

Leitor de tela: o canvas da foto tem `role="img"` e a legenda como nome. Enquanto a foto cobre o palco, o mapa sai da leitura (a descrição dele pode entregar a resposta ou falar do que não está à vista); quando a foto sai, o mapa volta a ser descrito. A foto que a pessoa pede depois da resposta é anunciada ("Foto: " e a legenda) numa região de status, sem tirar o foco do botão.

## Os botões do palco

Depois da resposta, o palco pode ganhar até dois botões no alto, à direita, por cima do mapa, da foto e do gráfico. Eles aparecem quando o movimento do mapa depois da resposta termina (a rota que se desenha, o número que sobe; sem movimento, logo na resposta) e são anunciados numa região de status ("No alto do mapa: ..."). Não há campo novo: o tocador decide pela tela.

| Botão | Quando aparece | O que faz |
|---|---|---|
| "↻ Rever a rota" ("↻ Rever no mapa" sem rota que se desenha) | `palpite` e `animacao` com `mapa.depois`; e tela com foto `"antes"` cujo mapa tem rota que se desenha ou `numero`, porque esse movimento aconteceu escondido debaixo da foto | o mapa volta ao começo da tela e o movimento toca de novo, quantas vezes a pessoa quiser (enquanto toca, o botão fica sem efeito). Com a foto ou o gráfico à vista, eles saem antes. Não conta erro, não muda placar, progresso nem o botão de baixo |
| "Ver a foto" / "Ver o gráfico" e "Ver o mapa" | tela com foto (`"antes"` ou `"depois"`) ou com gráfico `"depois"`, e só com a imagem carregada. Com `"depois"`, só com a resposta certa à vista | troca o que cobre o palco: a foto ou o gráfico entram esmaecendo (a linha se desenha de novo, a barra cresce de novo) e o botão passa a "Ver o mapa" ("Ver a cena" no palco de arte, "Ver o desenho" na tela de vinheta); tocar de novo volta ao mapa |

"Ver a foto" e "Ver o gráfico" levam borda e letra azuis e pulsam três vezes ao aparecer, para a pessoa notar que há o que ver; "Ver o mapa" e "Rever" são como o botão "Fonte". Os botões entram com a tela, invisíveis, para os nomes do mapa já serem colocados fora do lugar deles (os rótulos não mudam de lugar quando eles aparecem). No gráfico, eles ficam numa linha própria no alto do cartão, e o cabeçalho começa abaixo dela: o título usa a largura inteira do cartão, com um botão ou com dois. Tela sem foto, sem gráfico `"depois"` e sem movimento depois da resposta não tem botão no palco. Na tela de vinheta não há "Rever", e o botão da troca espera o movimento da vinheta depois da resposta.

## A arte da Lia

A Lia usa `arte/lia-<expressão>-128.png` (128 × 128, PNG com transparência), mostrada com 68 px, como o Rumo (120 px com `.grande`). Cada pose do tocador vira uma expressão dela:

| Pose | Expressão |
|---|---|
| `neutro` | `neutra` |
| `pensando` | `investigando` |
| `certo` | `satisfeita` |
| `errado` | `preocupada` |
| `comemora` | `satisfeita` |

As expressões começam a carregar quando abre uma parte com alguma tela da Lia. Enquanto a imagem não chegou, ou se o arquivo não existe, a tela mostra a caixa cinza "Lia · arte provisória"; quando a imagem chega, ela toma o lugar da caixa (a largura desliza de 88 para 68 px). Na resposta, a Lia com arte troca de expressão e pula ou balança, como o Rumo; se a expressão nova não carregar, fica a anterior. A imagem é `<img>` decorativo (`alt=""`): o leitor de tela já lê "Lia: " antes da fala.

## Os dois contornos do mapa

O mapa abre com o contorno leve (`atlas/vendor/countries-110m.json`). Depois que a primeira tela aparece, o tocador busca o contorno detalhado (`atlas/lab/vendor/countries-50m.json`, origem e licença em `atlas/lab/vendor/LEIAME.md`) e o monta aos poucos, sem travar a tela. Com a economia de dados do navegador ligada, ou se a busca falhar, o tocador segue só com o leve, sem aviso.

Vista de perto (altura do mapa até 17° de latitude, como as telas do Golfo) usa o contorno detalhado: o Golfo Pérsico deixa de ficar quadrado e o Bahrein, o Kosovo e outros países pequenos aparecem como terra. Vista mais aberta (Suez + Golfo, Ormuz–Malaca, o mundo) continua no leve, que pesa menos no celular. Só um dos dois aparece por vez. Enquanto a câmera voa de uma vista aberta para uma de perto (ou o contrário), vale o leve; o detalhado entra quando ela para. Nomes, pontos, números, rotas, o enquadramento e a lista de países que podem ser citados continuam vindo de `lugares.json` e do contorno leve: o detalhado só muda o desenho da terra. País aceso fica aceso nos dois.

## Dados de apoio

`fatos.json` e `lugares.json` são gerados por `node atlas/lab/unidade/gerar-dados.mjs` (copia `codex/entregas/C-34-fatos.json`, `C-41-fatos.json` quando existir e, por último, `fatos-lab.json`, desta pasta). Não editar à mão: fato ou lugar novo entra na fonte e o script roda de novo. `fatos-lab.json` guarda os fatos que o laboratório usa e que ainda não estão em `codex/entregas/` na `main`, no formato dos arquivos do Codex (fonte, endereço, data da leitura e o trecho lido); quando o arquivo do Codex com o mesmo fato entrar no gerador, o fato sai de `fatos-lab.json`, porque `id` repetido faz o gerador parar.

## Modo de revisão

Serve para anotar o retorno em cada tela, jogando, e copiar tudo para colar num chat. Fica em `revisao.js` (`window.LabRevisao`), carregado pelo tocador e pela trilha. Nada sai do aparelho.

- **Ligar:** `?rev=1` no endereço do tocador ou da trilha, ou o botão no fim da tela Aprender. **Desligar:** `?rev=0` ou o botão da trilha. A escolha fica guardada e o `rev` sai do endereço. Desligar não apaga as anotações.
- **Desligado**, o tocador fica igual: nenhum botão. Se o navegador não deixa guardar, o modo não liga e nada aparece.
- **Ligado**, o topo ganha "Anotar" (com um "1" ao lado quando a tela já tem anotação). A folha diz de que tela se trata e guarda um tipo ("Pergunta ruim", "Texto", "Imagem ou cena", "Mapa ou gráfico", "Defeito" ou "Gostei"), um texto de até 500 caracteres, ou os dois. É uma anotação por tela: abrir de novo edita. A tela que volta depois do erro é a mesma tela. A chave da anotação leva um resumo do texto da tela: se a unidade for reescrita, a anotação antiga continua na lista da trilha, mas não aparece na tela que passou a ocupar aquela posição.
- **"Copiar retorno"** monta o texto com a versão dos arquivos, as anotações gerais e as de cada tela. Se a cópia falhar, o texto aparece para copiar à mão.

O que fica guardado, na chave `atlas-lab-revisao` do `localStorage`:

```json
{
  "versao": 1,
  "ligado": true,
  "notas": [
    { "id": "geral/mb1x2k9f3a", "tipo": "Imagem ou cena", "texto": "as cenas estão paradas", "onde": null },
    {
      "id": "tela/petroleo-u2-fable/l1/3/1k2j9x", "tipo": "Pergunta ruim", "texto": "dá para responder sem ler",
      "onde": {
        "lugar": "tela", "unidade": "petroleo-u2-fable", "trecho": "...",
        "parte": { "id": "l1", "tipo": "licao", "titulo": "Um ano na vida do barril", "subtitulo": "Lição 1 · economia" },
        "numero": 3, "total": 8, "tipo": "escolha", "volta": false
      }
    }
  ]
}
```

As notas ficam na ordem em que foram criadas. Conteúdo estragado ou de outra `versao` conta como vazio; ao mudar o formato, subir `VERSAO` em `revisao.js`.

O tocador informa a tela aberta com `LabRevisao.contexto({...})`, no formato de `onde`, a cada mudança. `lugar` é `inicio` (tela inicial da unidade), `abertura`, `tela`, `revisao` (o aviso antes de rever os erros) ou `fim` (os cartões da recapitulação e a tela de fim: um lugar só, informado uma vez, na chegada); o aplicativo (`../trilha/`) informa `entrada`, `trilha` (a tela Aprender), `progresso` ou `fim-da-unidade` (com a `unidade`). `numero` é a posição da tela na parte, não na fila da sessão; `volta` diz se ela voltou por causa de um erro; `trecho` é o começo da fala, cortado em 90 caracteres. Tela nova no tocador precisa informar o contexto também, senão o botão anota a anterior.

## Versão dos arquivos

Ao mudar CSS ou JavaScript do laboratório (tocador e `animacoes/`), trocar o valor de `v` nos endereços desses arquivos nas páginas que os usam (e no texto "versão ..." da página), porque o site guarda os arquivos por dez minutos e o celular pode guardar por mais. Cada página leva a versão dos seus próprios arquivos: hoje o tocador (`unidade/index.html`) e a trilha (`trilha/index.html`) estão em `?v=2026-12-29d`, sempre a mesma nas duas, e as páginas de `animacoes/` em `?v=2026-12-18b`.

O valor é a data do dia com uma letra (`2026-12-29d`). O tocador e a trilha leem o `v` do endereço do próprio script e o repetem ao buscar os arquivos de dados (`unidades/<id>.json`, `fatos.json`, `lugares.json`, `img/creditos.json`, `arte/palco.json` e `trilha.json`). Por isso **mudança só de conteúdo também pede versão nova**: sem ela, o celular pode mostrar o texto velho. Basta trocar nas duas páginas; não há versão escrita dentro do JavaScript.
