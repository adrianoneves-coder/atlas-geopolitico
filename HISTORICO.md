# Histórico do Atlas

O que já foi entregue, do mais novo para o mais antigo. Só para consulta: a fila e a meta atual estão no `BACKLOG.md`.
O formato é o do backlog, porque `tools/painel.mjs` lê os dois.

## Feito

### A-132 · Jornada do dinheiro, unidade 1: refazer a lição 3 e "E no Brasil?"
- **Porte:** G · **Modelo:** Opus 5.6; revisão Sonnet · **Meta:** Jogo 2
- **Feito por:** Opus 5.6 (`dev-m`); revisão Sonnet (seis pontos a corrigir e alguns detalhes), corrigida pela orquestradora. PR 178 mesclado em 2026-12-29 pela exceção do laboratório.
- **Depende de:** A-126 (as duas mexem em `dinheiro-u1.json`).
- Retorno do dono em 2026-12-29, jogando a versão `2026-12-28d`:
  - Lição 3, fim: "achei essa lição ruim, ficou muito desconexo os temas com os fatos históricos, n gostei.... vamos precisar rever".
  - Lição 3, tela 1: "texto ficou escuro" (letra escura sobre o azul das telas de mapa).
  - "E no Brasil?", abertura: "imagem ruim, podemos fazer algo melhor, mais sofisticado e bonito, mas mantendo nossa identidade visual".
  - "E no Brasil?", tela 4 (de cada 100 pessoas, quantas usam mais o Pix): marcada "Pergunta ruim". Fim: "ruim kkk, ruim".
  - Lição 1, tela 6 (pôr na ordem): marcada "Pergunta ruim".
- **Leitura da orquestradora:** a lição 3 junta três países, três épocas e três assuntos (dívida, falta de moeda, dinheiro demais) sem uma história que os ligue; a do Brasil repete o defeito e ainda pede para chutar número.
- [x] A lição 3 conta uma história só, do começo ao fim, em que cada tela puxa a seguinte.
- [x] "E no Brasil?" também conta uma história só, sem pergunta de chutar porcentagem.
- [x] A tela 6 da lição 1 deixa de ser uma lista para ordenar datas.
- [x] A abertura de "E no Brasil?" ganha cena nova, no desenho do jogo.
- [x] O texto sobre o azul das telas de mapa fica mais leve de ler, com contraste de 4,5 ou mais.
- [x] O roteiro novo passa pelo dono antes de virar tela. À pergunta "Monto a lição 3 e a do Brasil com esse roteiro novo?", ele respondeu em 2026-12-29: "Monta assim".
- **Roteiro aprovado. Lição 3, só a Alemanha de 1920 a 1923, pelo preço do cartão-postal:** (1) em 1920 o cartão custa 5 centavos; e em 1923? (2) o cartão é o mesmo: o que mudou? O dinheiro passou a valer menos; (3) o governo assume salários de grevistas e falta dinheiro: de onde ele tira? Dinheiro novo do banco central; (4) você recebe o salário de manhã: guarda ou gasta logo? (5) como parou? O banco central deixou de bancar o governo.
- **"E no Brasil?", do pano ao Pix, em ordem:** (1) colônia, pano e açúcar valem como dinheiro; (2) 1808, falta moeda, com a cena do baú (`falta-de-moeda`, que sai da A-129 e vem para cá); (3) 1986 a 1994, os preços se enchem de zeros: o governo corta zeros e troca a moeda; (4) 1994, 2.750 cruzeiros reais viram 1 real: você ficou mais pobre? Não; (5) quando você faz um Pix, o que viaja? Nada: muda o número nas duas contas.
- **Lição 1, tela 6:** qual serviria melhor de dinheiro: peixe fresco, sal ou areia?
- **A confirmar em fonte pública antes de entrar:** a tela 4 da lição 3, a do Pix e a do sal. O que não se confirmar é trocado e contado ao dono.
- Fatos conferidos em fonte pública, com o ano. Só mexe em `atlas/lab/`.
- **Como ficou:** versão `2026-12-29d`; nove cenas novas e quatro redesenhadas; sete fatos novos. Mudou em relação ao roteiro aprovado, por causa da revisão: no Pix, a resposta é "só números", e não "nada viaja" (nenhuma fonte diz que nada vai de um banco ao outro); na tela dos zeros, as opções são trocar a moeda, usar o dólar ou voltar à moeda de ouro (a antiga entregava a resposta); no Rio de 1808, os bilhetes "ajudam" quando falta moeda, em vez de entrar no lugar dela.
- **Não testado:** celular de verdade, Samsung Internet, Safari, Firefox e leitor de tela.

### A-128 · Jogo em formato de aplicativo: primeiras telas
- **Porte:** G · **Modelo:** Opus 5.6; revisão Sonnet · **Meta:** Jogo 2
- **Feito por:** Opus 5.6 (`dev-m`); revisão Sonnet (dois defeitos e três detalhes), corrigida pela orquestradora. PR 177 mesclado em 2026-12-29 pela exceção do laboratório.
- **Depende de:** A-126 (os personagens).
- **Passou à frente da A-130 em 2026-12-29**, por decisão da orquestradora: a trilha do jogo só mostra o petróleo, e a jornada do dinheiro ainda não tem entrada própria. Segundo a sessão de design, o dono escreveu no chat dela no mesmo dia: "lembra que temos que focar na nova trilha ? ela tem que ser implementada".
- Pedido do dono em 2026-12-28, no chat: "ja vai organizando em formato de app, montar as primeira telas, bota pra F ai... roda em loop, vai gerando telas, animacoes... quero animacoes que estejam com nosso desgin, mas que sejam mais sofisticadas, podemos passar dps tarefas para o codex gerar os personagens com roupinhas tematicas, quando realizamos referencias historicas".
- **O desenho está na `main`:** `design/app/`, com o fim da unidade e as telas de computador (PRs 169 e 172). A unidade 1 vale 13 acertos: 4, 3, 3 e 3.
- **Desenho de referência (proposta):** a sessão de design publicou as telas em `design/app/`, na branch `claude/cool-wright-umr98z` (commit `3f3fd23`, 2026-12-28): entrada, Aprender, folha de trocar jornada, Progresso, barra de navegação e a versão em 1280 px. Segundo o relato da sessão de design (2026-12-28), o dono respondeu no chat dela "Seguir com essas telas", sem pedir mudança nas três escolhas que ela listou; a orquestradora não viu essa conversa. As escolhas eram: o nome "Atlas" e a frase da entrada, os nomes das três abas (Aprender, Progresso, Globo) e o petróleo dentro da folha de trocar jornada. A pasta `design/app/` ainda não está na `main` (sem PR aberto); lê-se pela branch. Sem desenho ainda: Progresso e retorno em 1280 px e o fim da unidade inteira.
- Hoje o jogo é uma lista de endereços no laboratório mais a trilha do petróleo. Esta tarefa dá a ele cara de aplicativo, no visual novo, com a jornada do dinheiro na frente.
- [x] **Entrada**, na primeira visita: o nome, uma frase sobre o que se aprende e o botão "Começar". Não pede conta nem dado nenhum.
- [x] **Aprender**, a tela inicial: a jornada do dinheiro como trilha, com a unidade 1 e suas quatro partes na ordem, o progresso guardado no aparelho e a próxima parte em destaque. As unidades 2 a 7 aparecem fechadas, com os títulos do direcional e "em breve". A trilha do petróleo continua acessível como segunda jornada.
- [x] **Progresso:** partes concluídas e acertos de primeira, lidos do que o aparelho já guarda. Sem número inventado e sem comparação com outras pessoas.
- [x] **Barra de navegação** fixa embaixo: Aprender, Progresso e Globo (abre o Atlas). Alvo de toque de 44 px, nome escrito em cada item, item atual marcado sem depender só da cor.
- [x] Ao terminar uma parte, o tocador volta para a tela Aprender, que mostra a parte como feita e oferece a próxima.
- [x] Sem conta, sem servidor, sem dependência nova, sem imagem nova. Personagens com a arte que a A-126 trouxe para `atlas/lab/`.
- [x] Sem rolagem horizontal; em 375 × 812 e 1280 × 800 a entrada e a barra cabem sem rolar; console sem erros; teclado e leitor de tela com nomes nos controles; versão do laboratório trocada.
- Só mexe em `atlas/lab/`.
- Para o dono decidir ao ver: os nomes e a quantidade de abas; se a trilha do petróleo continua aparecendo; nome do aplicativo na entrada.
- **Como ficou:** Entrada, Aprender, Progresso, fim da unidade e barra em `atlas/lab/trilha/`, versão `2026-12-29c`; as quatro telas entraram no catálogo.
- **Não testado:** celular de verdade, Samsung Internet, Safari e leitor de tela.
- **Falta:** a lição em duas colunas no computador (telas `pc-3` a `pc-5` do desenho) não foi feita, porque muda o cálculo de altura do palco; o "voltar" do celular pode repetir a trilha uma vez quando a lição foi aberta pelo Progresso; o teste `atlas/lab/trilha/testar-trilha.mjs` roda à mão, como o do catálogo.

### A-130 · Laboratório: catálogo do que está aprovado, em avaliação e aposentado
- **Porte:** M · **Modelo:** Opus 5.6; revisão Sonnet · **Meta:** Jogo 2
- **Feito por:** Opus 5.6 (`dev-m`); revisão Sonnet (um defeito que quebrava a entrada com cena nova e quatro correções), corrigida pela orquestradora. PR 176 mesclado em 2026-12-29 pela exceção do laboratório.
- **Depende de:** A-127 (as duas mexem na página inicial do laboratório).
- Pedido do dono em 2026-12-28, no chat: "a parte de lab já tá muito pouluida, devemos sempre ter uma catolagação ali do que foi jogado fora, do que n vamis usar mais, animações que vamos avaliar, unidades que são aprovadas, unidades que n servem mais... sla algo desse tipo, pq a gente vai catologando as animaçies e telas que vao compor o roteiro é claro".
- Para que serve, nas palavras dele, na mesma conversa: "pra facilitar meu fluxo de aprovacao e feedback do que foi desenvokvido". Por isso a página abre no que espera a avaliação dele.
- Hoje a página do laboratório é uma lista corrida de 27 endereços (unidades, amostras antigas, protótipos de animação, cores), sem dizer o que vale. Esta tarefa troca a lista por um catálogo.
- [x] Um arquivo `atlas/lab/catalogo.json` com uma linha por coisa do laboratório: unidade, parte, cena animada, protótipo ou tela. Cada linha tem o tipo, o nome, o endereço, a **situação** e de onde ela veio (a frase do dono, com a data, ou "sem avaliação").
- [x] **Situações:** "aprovado", "em avaliação", "sem avaliação" e "aposentado" (não será mais usado). Só a palavra do dono no chat muda uma situação; a carga inicial sai do `BACKLOG.md` e do `HISTORICO.md`, e o que não tiver frase dele entra como "sem avaliação". Nada é adivinhado.
- [x] **O que é novo aparece primeiro:** cada entrega mesclada entra no topo, em "Para você avaliar", com a data, uma linha do que mudou e o endereço para abrir; sai de lá quando ele marcar.
- [x] A página do laboratório passa a ler o catálogo: primeiro o que está em avaliação, depois o aprovado, depois o que ainda não foi avaliado; o aposentado fica recolhido no fim. Filtro por tipo (unidades, animações, telas).
- [x] **Galeria de animações:** cada cena em canvas do tocador aparece sozinha, com o nome, a unidade em que é usada e os dois estados (antes e depois da resposta), para o dono avaliar uma por uma sem jogar a lição inteira.
- [x] **Retorno pelo catálogo:** em cada linha, o dono marca "aprovo", "não serve" ou "ver depois" e escreve uma nota; a marcação fica no aparelho e o botão "Copiar retorno" monta o texto para ele colar no chat. A orquestradora grava no catálogo o que ele mandar.
- [x] Nada é apagado nesta tarefa: item aposentado continua abrindo pelo endereço. Tirar arquivo do repositório é decisão do dono, item por item.
- [x] Validação: um teste confere que todo endereço listado existe e que toda unidade e toda cena do tocador estão no catálogo; o `LEIAME.md` explica como registrar um item novo. Tarefa que criar unidade, cena ou tela passa a incluir a linha no catálogo.
- [x] 375 px e 1280 px sem rolagem horizontal; console sem erros; versão do laboratório trocada.
- Só mexe em `atlas/lab/`.
- **Como ficou:** 155 linhas em `atlas/lab/catalogo.json`; abas Avaliar, Jogo, Animações e Imagens; situação a mais, "refazer"; versão `2026-12-29b`. As roupas de época estão como aprovadas pela frase "Gostei das roupas", dita no chat da sessão de design (relato dela) e pelo PR 171, mesclado pelo dono.
- **Não testado:** celular de verdade, Samsung Internet, leitor de tela, Safari e Firefox.
- **Falta:** o teste `atlas/lab/testar-catalogo.mjs` roda à mão; pô-lo na verificação automática mexe fora de `atlas/lab/` e pede PR com o ok do dono.

### A-126 · Tocador: os cinco personagens novos nas telas do jogo
- **Porte:** G · **Modelo:** Opus 5.6; revisão Sonnet · **Meta:** Jogo 2
- **Feito por:** Opus 5.6 (`dev-m`, interrompido três vezes por quedas do aplicativo); revisão Sonnet, com três defeitos a corrigir e cinco detalhes, corrigidos pela orquestradora na mesma branch. PR 175 mesclado em 2026-12-29 pela exceção do laboratório.
- **Depende de:** A-127 (mexe nos mesmos arquivos do tocador).
- Estava bloqueada pelo PR 164. Em 2026-12-28 a sessão de design relatou que o dono escreveu no chat dela "aprova o 164 e desenha as primeiras telas do app"; o PR aparece no GitHub mesclado pela conta dele (commit `31e6614`), só com `personagens/` e `design/visual-novo/`. Os nomes já estavam fechados: Bia (capivara), Cara (cachorra), Tuca (tucano), Piter (gato) e Uni (unicórnio).
- O lugar de cada um segue `design/visual-novo/LEIAME.md`: Bia na trilha e na folha de retorno, Tuca na cena da pergunta, Cara nas telas de mapa, Uni no fim da parte, Piter na dica.
- [x] A arte vem de `personagens/` sem ser redesenhada: uma imagem leve de cada personagem de frente, copiada para dentro de `atlas/lab/`, em PNG e não em SVG (no Samsung Internet do dono o SVG sai com a cor errada). O tamanho de cada arquivo fica listado no relato. `personagens/` e `design/` não mudam.
- [x] Na unidade 1 do dinheiro, as quatro partes mostram os personagens nos lugares do desenho, e a unidade deixa de ser "sem guia". Quem fala numa tela é quem aparece nela.
- [x] Na trilha, a Bia aparece como na tela 1 do desenho.
- [x] Em tela baixa (360 × 640), o personagem da cena sai para o texto caber, como o desenho prevê.
- [x] Piter só entra se o tocador já tiver a dica; se não tiver, fica listado como "não feito", sem criar função nova.
- [x] Expressões (neutro, acertou, errou, pensando): usar as de `personagens/expressoes/`, na `main` desde 2026-12-28 (PR 169). Nada de expressão desenhada por conta própria.
- [x] **Roupa de época:** na tela que conta um episódio da Mesopotâmia, da Lídia, de Atenas, do Rio de 1808 ou da Alemanha de 1923, o personagem aparece com a roupa de lá (`atlas/lab/unidade/arte/epoca/`, C-55, PR 171), se ela existir para ele; nas outras telas, a roupa de sempre. Nenhum texto trata a roupa como a do dia a dia da época. Para o Piter de perto, usar a arte de `personagens/expressoes/`.
- [x] As unidades do petróleo continuam abrindo sem erro. O que fazer com o Rumo e a Lia nelas (o desenho e o nome nos textos) fica listado para o dono, sem mudar texto de lição.
- [x] Cada imagem tem texto alternativo ou fica marcada como decorativa; nada de informação só no desenho.
- [x] Sem rolagem em 375 × 812 e em 1280 × 800 na unidade do dinheiro inteira; console sem erros; `validar-unidade.mjs` e `check-data` passam; versão do laboratório trocada.
- Só mexe em `atlas/lab/`.
- **Como ficou:** 17 imagens de 7 a 14 kB; versão `2026-12-29a`. Piter entrou em três cenas (lição 1, tela 3; lição 2, tela 5; Brasil, tela 5) porque os desenhos do PR 173, aprovados pelo dono em 2026-12-29, o mostram lá, embora o tocador ainda não tenha a dica.
- **Não testado:** celular de verdade, Samsung Internet, leitor de tela e celular deitado.
- **Fica para depois:** o petróleo continua com o Rumo e a Lia.

### A-127 · Visual novo no tocador e na trilha: fundo claro e cor cheia por momento
- **Porte:** G · **Modelo:** Fable 5.2; revisão Opus e Sonnet · **Meta:** Jogo 2
- **Feito por:** Fable 5.2 (`dev-m` com o modelo trocado); revisão Opus e Sonnet na primeira rodada (três defeitos altos: erro quando a arte não carregava, tela deitada sem como responder, opção certa atrás da folha) e Opus na segunda (um alto: o gráfico sumia em "Ver o gráfico"); tudo corrigido na mesma branch. A correção final dos gráficos foi conferida no navegador pela orquestradora (Opus 5.6). PR 174 mesclado em 2026-12-29 pela exceção do laboratório.
- O dono viu a unidade 1 do dinheiro no visual escuro e disse, em 2026-12-27: "fiquei preocupado com as cores... lembre do mood bord e o que nossa cmo passou". À pergunta "Você confirma a paleta que a sessão de design te mostrou, para eu aplicar no jogo?", respondeu: "Confirmo, aplica".
- A sessão de design publicou as telas de referência e as medidas em `design/visual-novo/` (PR 164, na `main` desde 2026-12-28). A aplicação segue esse desenho: de cima para baixo, progresso, pergunta, cena, opções e botão; retorno numa folha branca que sobe de baixo. Os personagens das telas de referência ficam de fora até a A-126. Era a ideia "Visual novo no tocador" (antiga A-125).
- **Paleta:** uma cor cheia de fundo por momento: trilha lilás `#e4dbff`; pergunta amarelo `#ffd84a`, com a área da cena em laranja `#ef6a3a`; tela de mapa azul `#43b0f1`, mar `#23527b`, terra `#a8e06a`; fim e comemoração rosa `#f9abcb`. Texto e botão principal `#231b33`; opções em branco; destaque `#fedd2c`; certo `#1c7c4a`; errado `#b3261e`. Letra grande e pesada, cantos de 20 px, sem contorno preto.
- [x] Tocador (`atlas/lab/unidade/`), trilha (`atlas/lab/trilha/`) e lista do laboratório no visual novo, em todas as unidades. Nenhum texto, fato, ordem de tela ou regra de jogo muda.
- [x] **Contraste medido e listado no relato:** todo texto com pelo menos 4,5 para 1 contra o fundo em que aparece (3 para 1 em texto grande, ícone e borda de controle). Onde a paleta não alcançar, ajusta-se o tom e o relato diz qual cor mudou.
- [x] **Daltonismo:** certo e errado continuam distinguíveis sem a cor (sinal e texto) e as cores de estado são conferidas em simulação de protanopia, deuteranopia e tritanopia.
- [x] As cenas em canvas continuam legíveis: cena que pinta o próprio cenário fica como está, emoldurada no visual novo; o que usava o fundo escuro genérico passa para a cor nova. Gráficos e mapas legíveis no fundo claro, com os nomes sem um cobrir o outro.
- [x] A página se declara clara (`color-scheme`), para o navegador do celular não escurecer por conta própria; cor de dado continua só em canvas.
- [x] Sem fonte baixada, sem dependência nova, sem imagem nova.
- [x] Sem rolagem em 375 × 812 e em 1280 × 800 na unidade do dinheiro inteira e numa lição do petróleo; console sem erros; `validar-unidade.mjs` e `check-data` passam; versão do laboratório trocada.
- Só mexe em `atlas/lab/`. Nada em `design/`, `personagens/` nem no globo.
- **Como ficou:** contraste de 67 pares medido, nenhum abaixo do mínimo; versão `2026-12-28d`. A unidade do dinheiro foi jogada inteira em 375 × 812; as dez lições com gráfico, em 375 × 812 e 360 × 640. Uma área só rola quando a tela não cabe, e o gráfico aparece sempre inteiro.
- **Não testado:** celular de verdade, Samsung Internet com tema escuro, leitor de tela e o movimento da folha.
- **Em aberto com o dono, sem pressa:** celular deitado com cena e opções lado a lado; em 360 × 640, a tela que rola depois da resposta; a lição fechada da trilha sem cadeado, como na referência.

### A-124 · Jornada do dinheiro, unidade 1: "O que é dinheiro?" (roteiro jogável)
- **Porte:** G · **Modelo:** Fable 5.2; revisão Opus e Sonnet · **Meta:** Jogo 2
- **Feito por:** Fable 5.2 (`dev-m` com o modelo trocado); revisão Opus (`revisor`), quatro defeitos médios e onze baixos; revisão Sonnet (`revisor` com o modelo trocado), cinco altos, onze médios e seis baixos; todos corrigidos pelo implementador na mesma branch, menos a cena repetida entre a abertura e uma tela da mesma parte, que ficou para o dono decidir; segunda rodada do Sonnet com seis achados baixos, corrigidos pela orquestradora (Fable 5.2), e um alto que não procedia (o ano do artigo do FMI: a página citada traz "Published: July 15, 2018", conferido de novo); conferência no navegador pela orquestradora em 375 × 812 e 1280 × 800, antes e depois das correções. Os seis ajustes finais da orquestradora não passaram por outro modelo: são cinco textos e uma regra a mais no validador. PR 167 mesclado em 2026-12-27 (só mexe em `atlas/lab/`).
- O dono mandou começar em 2026-12-27, no chat: "Começa a A-124".
- **O que faz:** o laboratório ganha a unidade `dinheiro-u1`, com a pergunta "Por que um pedaço de papel vale alguma coisa?", em quatro partes e 23 telas. Lição 1, o que pode ser dinheiro (última compra, tabaco, a nota que ninguém aceita, a Lídia no mapa, ordenar grão, moeda, nota e Pix). Lição 2, do grão ao número na tela (cevada na Mesopotâmia, tablete, pesos com o nome do rei, o selo da moeda, 4 de cada 100 libras em nota ou moeda, confiança). Lição 3, dinheiro de menos e dinheiro de mais (dívida em Atenas e Sólon, os bilhetes do Banco do Brasil em 1810, a Alemanha de 1923). "E no Brasil?" (mercadorias da colônia, gráfico das notas em circulação de 1994 a 2025, a cédula de R$ 200, o Pix, as cinco trocas de moeda).
- [x] Unidade nova em `atlas/lab/unidade/unidades/dinheiro-u1.json`, jogável no tocador de hoje, com quatro entradas na lista do laboratório. Na tela da trilha do petróleo só mudou a versão.
- [x] **Começa do básico:** cada parte abre com perguntas de arriscar (a primeira da lição 1 é sobre a pessoa e não tem resposta errada).
- [x] **Resposta curta:** opções com até 25 caracteres, uma linha em 375 px; nenhuma conta.
- [x] **Fatos com fonte e ano:** 29 fatos novos, cada um lido em fonte pública na execução, com endereço, data da leitura e o trecho que sustenta a tela. O gráfico do Brasil (32 anos) bate com os dados abertos do Banco Central, conferido pela orquestradora e pelas duas revisões. Página sem data aparece como "consultado em 2026".
- [x] **Fontes misturadas:** Banco Central do Brasil (9), British Museum (5), Plutarco (4), FMI (3), Bundesbank (3), BCE (2), Banco da Inglaterra, Encyclopedia Virginia e a expedição de Sardis. Os livros deram o roteiro; nenhum número veio deles.
- [x] Nada dos "Cuidados" das notas entrou.
- [x] O palpite errado é da Tuca e quem explica é a Bia, só pelo nome ("o tucano Tuca", "a capivara Bia" na primeira vez de cada parte). O Rumo não aparece nesta unidade: campo novo `sem_guia`, que só ela usa.
- [x] Cada tela tem recurso próprio: 18 cenas em canvas (17 novas), quatro mapas e um gráfico de linha. Sem foto nova e sem imagem gerada.
- [x] A tela de ordenar com cena aparece uma vez.
- [x] Sem rolagem em 375 × 812 e em 1280 × 800, console sem erros; `validar-unidade.mjs` nas 9 unidades, `check-data` e os testes passam; versão `2026-12-28a`; verificação automática verde.
- No tocador, além da unidade: palpite com `"livre": true` (sem resposta certa, fora do placar e da revisão), paradas novas do `caminho` (`grao`, `moeda`, `nota`, `tela`) e `sem_gota`.
- Ficou de fora por falta de fonte aberta: sal como dinheiro e a origem de "salário" (estava na sequência da sessão de design); tabaco "desde 1607 por duzentos anos"; R$ 218 bilhões em circulação no fim de 2018 (a soma dos dados abertos do Banco Central dá R$ 264,96 bilhões); "faltou moeda em Atenas".
- Para o dono decidir: (1) Tuca e Bia só pelo nome, então a unidade fica sem personagem desenhado até a A-126; (2) as quatro aberturas repetem a cena de uma tela da mesma parte; (3) a folha "Fonte" escreve "ano do dado: consultado em 2026" e "obra do séc. II d.C."; (4) a última forma do dinheiro ficou "Pix".
- Em aberto: em 375 × 667 (menor que o critério) a tela do Pix rola 2 px antes da resposta; duas descobertas vão um passo além da fonte ("o que as pessoas aceitam não muda de um dia para o outro" e "papel circulando no lugar da moeda que faltava"); segundo o revisor, uma versão anterior do texto do FMI saiu na revista em 2012, com redação um pouco diferente.
- Não testado: celular de verdade e Samsung Internet; leitor de tela, teclado e movimento reduzido na prática; ritmo das animações a olho; os PDFs (British Museum, Bundesbank, Banco Central) foram lidos só na implementação.
- **Como testar:** abrir `lab/unidade/?u=dinheiro-u1&parte=l1` no celular e jogar as quatro partes (as outras estão na lista do laboratório).
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/167

### A-123 · Direcional do jogo no repositório
- **Porte:** P · **Modelo:** Fable 5.2 · **Meta:** Jogo 2
- **Feito por:** Fable 5.2 (orquestradora). Sem revisão por outro modelo: são só textos, sem código.
- Pedido do dono em 2026-12-27: comunicar o direcional novo e os personagens novos ao Codex e ao `CLAUDE.md`.
- **O que faz:** cria `docs/direcional.md` (para quem é o jogo, o que se ensina e em que ordem, como tratar as fontes, visual e os cinco personagens) e `docs/jornada-dinheiro.md` (o que os dois livros dão, a ordem das sete unidades e o material da unidade 1), para as sessões da nuvem e o Codex lerem o mesmo que a orquestradora. O `CLAUDE.md` ganha duas linhas que apontam para ele, sem mudar regra. O `AGENTS.md` ganha a regra 10: o Codex lê o direcional antes de tarefa do jogo e não gera arte de personagem aposentado.
- [x] O direcional está escrito sem dado pessoal, sem caminho da máquina e sem nome de terceiros.
- [x] O `CLAUDE.md` só ganhou as duas linhas; a regra 9 do `AGENTS.md` continua a mesma.
- [x] `check-data` passa e a verificação automática do PR está verde.
- [x] O Codex foi avisado pela caixa (P-0054).
- Não testado: nada roda; o navegador não se aplica.
- Aprovado pelo dono no chat em 2026-12-27 ("Aprova o PR 166") e mesclado pela orquestradora.
- **Como testar:** ler `docs/direcional.md` no PR e conferir se diz o que foi decidido.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/166

### A-122 · Lição 1: abertura composta, desenho próprio da tela 8 e recapitulação animada
- **Porte:** G · **Modelo:** Fable 5.2; revisão Opus 5.5 e Sonnet 5.5 · **Meta:** Jogo 2
- **Feito por:** Fable 5.2 (`dev-m` com o modelo trocado); revisão Opus 5.5 (`revisor`), um defeito médio e três baixos; revisão Sonnet 5.5 (`revisor` com o modelo trocado), um médio e três baixos; todos corrigidos pelo implementador na mesma branch, menos a rolagem de 10 px da tela 8 em 360 × 640, que já existia; segunda rodada do Sonnet sem achados; conferência no navegador pela Fable 5.2 (orquestradora), antes e depois das correções. PR 165 mesclado em 2026-12-27 (só mexe em `atlas/lab/`).
- Retorno do dono em 2026-12-24 sobre a lição 1 da unidade 1 (versão `2026-12-24c`), com "Começa já" para os quatro ajustes (o primeiro foi a A-121). Abertura: "capa ruim animacao to basic, n ficou legal.... precisamos repensar isso". Tela 8: "entendi o conceito kkk, mas achei ruim... sla imagem/animacao n ta legal". Fim da parte: "achei legal essas recapitulacoes, mas precisamos pensar em talvez uma recapitulacao mais animada no final... pra pessoa revisionar ali rapidamente".
- **O que faz:** a lição 1 abre com um jornal de manchete "O petróleo subiu", um barril sob o poste e a bomba do posto, com um ponto de interrogação entre os dois. Na tela 8, um leitor comemora atrás do jornal ("vai sobrar gasolina!") e, depois da resposta, a refinaria entra entre o barril e a bomba. No fim de cada parte, em todas as unidades, cada descoberta volta num cartão, um por vez, com o desenho, o mapa ou a foto da tela dela; depois vem a lista de sempre.
- [x] **Abertura da lição 1:** vinheta `manchete-e-posto`, sem número nem fato novo, com movimento só por CSS.
- [x] **Tela 8:** vinheta `recorde-e-gasolina`. Antes da resposta e no primeiro erro nada muda nem indica a certa; no acerto e no segundo erro a refinaria entra com os nomes "petróleo bruto", "refinaria" e "gasolina", sem um cobrir o outro (medido de 320 × 640 a 1280 × 800).
- [x] **Fim da parte:** cartões nas 21 partes das 8 unidades (60 cartões: 39 com o mapa da tela, 10 com a vinheta, 9 com a cena de arte, 2 com o mundo neutro, em telas que só têm gráfico). "Continuar" passa, "Pular para o fim" fica na linha do título; toque dobrado não pula cartão nem a recapitulação. O texto das descobertas não mudou.
- [x] Na unidade 1 mudaram só o campo `abertura` da lição 1 e o campo `vinheta` da tela 8. O cavalo de pau continua nas outras telas.
- [x] Só canvas, movimento por `transform` e `opacity`, nenhuma animação com redução de movimento, texto alternativo que não entrega a resposta, "petróleo bruto" por extenso.
- [x] Sem rolagem em 375 × 812 e em 1280 × 800 na abertura, na tela 8 e no fim da parte; console sem erros. Em 360 × 640 os cartões não rolam.
- [x] Na volta de revisão, em 375 px, a dica aparece inteira ao lado do selo "Revendo".
- [x] `LEIAME.md` atualizado; `validar-unidade.mjs` nas 8 unidades, `check-data` e sintaxe passam; versão `2026-12-26a`; verificação automática verde.
- Para o dono decidir: (1) a lista das descobertas ainda aparece depois dos cartões, repetindo o que eles mostraram; (2) não dá para voltar ao cartão anterior; (3) o toque no próprio cartão também avança; (4) em tela com foto e mapa, o cartão mostra o mapa; (5) o leitor da tela 8 fica em primeiro plano, com o corpo cortado pela base do desenho.
- Em aberto: em 360 × 640 a lista final rola em 15 das 21 partes (já rolava antes) e a tela 8 respondida rola 10 px (igual à versão anterior); em 375 × 812, tela revista e já respondida em que a dica quebra em duas linhas rola 18 px a mais (essas telas já rolavam); cartão de tela que só tem gráfico mostra o mapa-múndi neutro; `manchete-e-posto` só desenha alta.
- Não testado: celular de verdade e Samsung Internet; leitor de tela; o cartão com foto, que nenhuma unidade atual aciona (rodou só com unidade de teste fora do repositório).
- **Como testar:** abrir `lab/unidade/?u=petroleo-u1-fable&parte=l1` no celular, ver a abertura, jogar até a tela 8, errar de propósito, acertar na volta e passar os cartões do fim.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/165

### A-121 · Tocador: tela de ordenar com cena
- **Porte:** G · **Modelo:** Fable 5.2; revisão Opus 5.5 e Sonnet 5.5 · **Meta:** Jogo 2
- **Feito por:** Fable 5.2 (`dev-m` com o modelo trocado); revisão Opus 5.5 (`revisor`), um defeito médio e três baixos; revisão Sonnet 5.5 (`revisor` com o modelo trocado), dois médios e três baixos; todos corrigidos pelo implementador na mesma branch; conferência no navegador pela Fable 5.2 (orquestradora), antes e depois das correções. PR 162 mesclado em 2026-12-26 (só mexe em `atlas/lab/`).
- Retorno do dono em 2026-12-24 sobre a tela 6 da lição 1: "isso aqui precisa ficar mais interativo, as opcoes tem que aparecer precisam ser representadas na tela ... nesse tipo de pergunta a imagem precisa conversa com as opcoes". Mandou fazer com "Começa já".
- **O que faz:** na pergunta de pôr o caminho do diesel em ordem, as quatro paradas (poço, refinaria, navio e posto) aparecem desenhadas e com nome. Tocar numa parada vale como tocar na peça da lista: ela ganha o número e o trecho desde a anterior se desenha. No acerto o caminho fica verde, a carga viaja e o posto enche; no erro o caminho fica laranja e tracejado, sem dizer onde falhou.
- [x] Paradas em losango pela ordem das opções: a posição não entrega a resposta. Sete desenhos disponíveis (poço, refinaria, navio, posto, caminhão, tanque, porto).
- [x] Cena e lista em sincronia, inclusive tirando uma parada do meio; teclado e leitor de tela seguem pela lista.
- [x] Acerto, primeiro erro e segundo erro (o erro fica 900 ms à vista antes de a ordem certa aparecer).
- [x] Vale para qualquer tela de ordenar que declare a cena (campo `vinheta` com `"nome": "caminho"`, documentado no `LEIAME.md`); as outras sete telas de ordenar ficaram como estavam. Na unidade 1 só mudou o campo `vinheta` da tela 6.
- [x] Só canvas, movimento por CSS, estados prontos com redução de movimento, alvo de toque de 44 px ou mais.
- [x] Validador das 8 unidades, sintaxe e `check-data` passam; versão `2026-12-25a`; 375 × 812 e 1280 × 800 sem rolagem e com o console sem mensagens; verificação automática verde.
- Para o dono decidir: depois da resposta a cena escreve "petróleo bruto" sob o poço e "vira diesel" sob a refinaria (texto novo, que ele não viu); a lista de peças continua embaixo da cena que se toca.
- Em aberto: em 360 × 640 o painel rola cerca de 100 px depois da resposta; nome de parada com 20 letras largas pode encostar em outro nome em palco baixo; na volta de revisão, em 375 px, a dica "Toque na ordem do caminho." aparece cortada ao lado do selo "Revendo" (já era assim).
- Não testado: celular de verdade e Samsung Internet; leitor de tela e teclado com uma pessoa; caminhão, tanque, porto e a cena de três paradas numa tela de unidade.
- **Como testar:** abrir `lab/unidade/?u=petroleo-u1-fable&parte=l1` no celular, jogar até a tela 6, errar a ordem de propósito e acertar na volta.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/162

### A-120 · Coleta mensal: juros de Brasil, Estados Unidos e Suécia
- **Porte:** M · **Modelo:** Opus 5.5; revisão Sonnet 5.5
- **Feito por:** Opus 5.5 (`dev-m`), com dois ajustes da orquestradora (Fable 5.2) depois da revisão; revisão Sonnet 5.5 (`revisor`), nenhum defeito alto ou médio, dois pontos baixos corrigidos e um registrado no PR. PR 159 mesclado em 2026-12-24 ("Aprova A-120")
- Pedido do dono em 2026-12-24: "Sim, corrige a coleta de juros". Origem: o PR 154 (dados de 23/12) deixava Brasil, Estados Unidos e Suécia sem o cartão de juros.
- **O que faz:** a coleta do "dado mais recente" volta a trazer os três. Brasil: a meta Selic é pedida do início da vigência até a leitura, porque a série do Banco Central traz datas futuras; a taxa efetiva virou complemento opcional. Estados Unidos: o comunicado de alta ou corte ("by 1/4 percentage point to ...") passa a ser lido. Suécia: a ata é reconhecida como "Meeting held on", e sem ata vale a data do comunicado, com a observação dizendo isso. Não muda nenhum número do Atlas.
- Conferido contra as fontes em 2026-12-24, com o cache numa pasta temporária: Brasil 13,75% (decisão de 09/12/2026), Estados Unidos 4 a 4,25% (09/12/2026), Suécia 2% (reunião de 15/12/2026); 148 valores, contra 145 da versão anterior nas mesmas respostas.
- Depois ("Fecha e dispara", dono, 2026-12-24): o PR 154 foi fechado sem mesclar e a tarefa "Atualizar dados" rodou; o PR 161, com os três países, foi mesclado pelo dono em 2026-12-25. Conferido no `data.js` da `main`: Brasil 13,75% (09/12), Estados Unidos 4 a 4,25% (09/12), Suécia 2% (15/12).
- Não testado: a coleta completa e a tarefa mensal do GitHub; a Suécia sem ata na página de verdade; o perfil no navegador (a interface não mudou). Polônia segue sem juros (anti-robô do NBP) e a dívida da China falhou em 24/12 (BIS fora do ar), sem relação com esta mudança.
- **Como testar:** `node atlas/tools/testar-recentes.mjs` e `node atlas/tools/check-data.mjs`; depois do merge, conferir os três países no pedido de dados novo.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/159

### A-119 · Unidade 1: perguntas de número dosadas e cena reescrita
- **Porte:** M · **Modelo:** Fable 5.2 ("Fable escreve"); revisão Opus 5.5 · **Meta:** Jogo 2
- **Feito por:** Fable 5.2 (`dev-m` com o modelo trocado); revisão Opus (`revisor`), três defeitos médios e cinco menores, todos corrigidos pela orquestradora no texto; conferência no navegador pela Fable 5.2 (orquestradora). PR 158 mesclado em 2026-12-24 (só mexe em `atlas/lab/`).
- Retorno do dono em 2026-12-24: marcou como pergunta ruim "Para cada barril comprado, vendeu quantos?" e "Quanto de derivados as refinarias fizeram?"; "n acho perguntas de chutar numero ruim, mas devemos dosar"; sobre a cena, "recursos visuais pobres, roteiro ruim... Mas a ideia boa, execucao n foi legal".
- [x] As duas perguntas marcadas viraram comparação (lição 3 tela 4: "o que foi maior: a compra ou a venda?"; "E no Brasil?" tela 1: "as refinarias fizeram tudo isso de derivados?"). Outras quatro telas mudaram para a dosagem valer: lição 1 tela 3 e lição 2 telas 3, 6 e 7. Perguntas com número nas opções: eram 8, ficaram 3 (lição 1 telas 1 e 5; lição 2 tela 4). O molde "quantos barris" aparece uma vez.
- [x] Regras de 2026-12-19 conferidas tela por tela pela revisão, com cada número contra a ficha. Nenhum fato novo.
- [x] Cena refeita como um dia no cais: seis telas (eram oito), uma de ação e cinco decisões, nenhuma só de fala; cada tela mexe um navio ou um caminhão.
- [x] `unidade`, `cadeia`, aberturas e as telas não listadas idênticas à versão anterior, por script; a última tela da cena responde a pergunta da unidade.
- [x] Validador das 8 unidades, `check-data` e sintaxe passam; versão `2026-12-24c`; cena inteira em 375 × 812 com um erro de propósito e primeiras telas em 1280 × 800; console sem mensagens.
- Para o dono decidir: a regra "uma pergunta de número a cada três telas" vale contando só pergunta com número nas opções. Se comparação de quantidade ou o toque no ano do gráfico (lição 2 tela 6) contarem, a lição 1 (telas 1, 3, 5) e a lição 2 (telas 3, 4, 6, 7) passam do limite.
- Em aberto: o cenário do cais tem um navio pintado no fundo, à vista a cena toda, e as poses "apontando" e "sinalizando" não existem; as duas coisas dependem de imagem gerada (C-52, parada). O objetivo da cena ("decidir qual navio encosta primeiro") ficou como estava, embora a cena agora seja o dia inteiro. A ficha `brasil-carga-rodovia-2017` deixou de ser usada nesta unidade. "E no Brasil?" tela 1 rola 9 px depois da resposta em 375 × 812; a tela 4 da mesma parte, não alterada, rola 40 px (relato de quem implementou).
- Não testado: celular de verdade e Samsung Internet; leitor de tela; "reduzir movimento"; as lições em 1280 px; a entrada pela trilha; a lição 3 tela 4 só pela captura de quem implementou.
- **Como testar:** jogar a unidade 1 inteira no celular, com o modo de revisão ligado (`lab/trilha/?rev=1`).
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/158

### A-118 · Tocador: abertura da parte mais limpa
- **Porte:** M · **Modelo:** Opus 5.5 (`dev-m`); revisão Sonnet 5.5 · **Meta:** Jogo 2
- **Feito por:** Opus (`dev-m`); revisão Sonnet (`revisor` com o modelo trocado), sem defeito grave, dois pontos corrigidos pela orquestradora; conferência no navegador pela Fable 5.2 (orquestradora). PR 157 mesclado em 2026-12-24 (só mexe em `atlas/lab/`).
- Retorno do dono em 2026-12-24, na abertura da lição 1 da unidade 1: "N gostei dessa primeira tela, acho que ficou poluida, sem um desgin bonito".
- [x] A abertura mostra uma coisa principal por vez: a ilustração do assunto e o título, a pergunta da unidade em segundo plano e uma só fala. Sem o mapa-múndi vazio e sem o cartão.
- [x] Vale para lição, "E no Brasil?" e cena nas três unidades (15 partes), pelo campo novo `abertura` de cada parte (`vinheta` na lição; `palco` na cena). Fora desse campo, os três arquivos de unidade são idênticos à versão anterior.
- [x] Cabe sem rolagem em 375 × 667 e em 360 × 640; funciona em 1280 px; a ordem de leitura é título, pergunta e fala, com o foco no título.
- [x] Validador das 8 unidades, `check-data` e sintaxe passam; versão `2026-12-24b`; `LEIAME.md` atualizado.
- Ilustrações: unidade 1, bomba de poço, barril, navio-tanque, bomba de posto; unidade 2, barril, tanques, bomba de poço, bomba de posto; unidade 3, bomba de poço, caminhão e avião, tanques, navio-tanque; nas cenas, o cenário do porto com Lia e Rumo. Nenhuma repete a vinheta da primeira tela da própria parte nem entrega resposta (tabela das 15 partes feita pela revisão).
- Fala única: a primeira lição de cada unidade usa a fala de abertura da unidade; as outras partes usam o objetivo, com o rótulo "O que vamos investigar". Na cena, o título grande é só "Cena".
- O que deixou de aparecer: o objetivo da lição 1 de cada unidade (na unidade 1 ele entregava a resposta da pergunta da unidade); a fala de abertura da unidade fora da primeira lição; o mapa de abertura da unidade 3 (Estados Unidos e China acesos).
- Em aberto: as três cenas abrem com o mesmo cenário do porto, porque a arte do `cais-vazio` não existe (C-52, parada); em 320 × 568 a abertura mais longa rola 76 px; nas unidades antigas sem o campo, a faixa lisa mantém o rótulo "Mapa" para leitor de tela.
- Não testado: celular de verdade e Samsung Internet com tema escuro; leitor de tela real.
- **Como testar:** abrir qualquer lição pela trilha (`lab/trilha/`), no celular.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/157

### A-117 · Unidade 1: um recurso visual próprio em cada tela de lição
- **Porte:** G · **Modelo:** Fable 5.2 (`dev-m` com o modelo trocado); revisão Opus 5.5 · **Meta:** Jogo 2
- **Feito por:** Fable 5.2 (`dev-m` com o modelo trocado); revisão Opus 5.5 (`revisor`), 7 pontos corrigidos antes do PR; conferência no navegador pela Fable 5.2 (orquestradora). Segunda revisão do Codex não pedida: o Codex está fora do fluxo. PR 156 mesclado em 2026-12-24 (só mexe em `atlas/lab/`).
- Retorno do dono em 2026-12-24, pelo modo de revisão (14 anotações da unidade 1): "repetindo imagem so da mapa, ruim demais", "precisamos de mais recursos visuais, coisas variadas que remetem o petroleo", "sem efeitos, sem nada legal passando". Das 29 telas de lição da unidade 1, 19 mostravam só o mapa.
- [x] O tocador aceita, na tela de lição, uma vinheta no lugar do mapa: desenho animado em canvas, escolhido de um catálogo de 13 (`barril`, `cem-barris`, `torre`, `caminhao-e-aviao`, `barris-em-fila`, `poco-1859`, `lampiao`, `cavalo-de-pau`, `aviao`, `tanques`, `navio-tanque`, `bomba-de-posto`, `leve-e-pesado`). Cada uma tem o estado de antes e o de depois da resposta certa. O validador recusa nome que não existe, parâmetro fora da faixa e tipo de tela que não aceita vinheta.
- [x] Nas quatro partes de lição da unidade 1, 24 das 29 telas têm vinheta. O mapa ficou em 5 (lição 1 tela 5, lição 3 telas 2 e 3, Brasil telas 3 e 4), que perguntam sobre lugar ou rota. Duas telas seguidas não repetem a mesma vinheta.
- [x] A tela de 1859 mostra o poço de madeira ao entardecer e, depois da resposta, o lampião aceso; a seguinte mostra o lampião a querosene na mesa.
- [x] A vinheta não entrega a resposta (conferido tela por tela no estado de antes, pela revisão e pela orquestradora), tem texto alternativo e fica parada com "reduzir movimento" (este último conferido pelo implementador e pela leitura do código).
- [x] Nenhum texto de pergunta mudou: comparação por script com a versão anterior, fora dos campos `mapa` e `vinheta`, dá arquivo idêntico.
- [x] Sem SVG, sem dependência nova, sem imagem gerada; validador das 8 unidades, `check-data` e sintaxe passam; versão `2026-12-24a`; `LEIAME.md` atualizado.
- Fatos dos desenhos: os números são os do texto da tela. A posição das saídas da torre (gasolina no alto; querosene e diesel no meio, na mesma altura) vem de duas páginas da EIA lidas em 2026-12-24, registradas no `LEIAME.md`; as páginas não dizem qual dos dois sai acima do outro, e o desenho não afirma isso. A vinheta de leve e pesado virou uma balança (só a densidade, que é o que os fatos da unidade dizem); cor e velocidade de escoamento saíram por falta de fonte.
- Conferido pela orquestradora: as quatro partes jogadas inteiras em 375 × 812, tela por tela, antes e depois da resposta; lição 1 em 1280 × 800 com erro de propósito e a volta da tela no fim; lição 2 em 360 × 640; lição 1 da unidade 2 inteira, sem mudança; console sem erro em todas.
- Em aberto: em celular de tela baixa (360 × 640) algumas telas pedem rolagem mesmo com o desenho no piso de 170 px (a pior é a de ordenar da lição 1 depois da resposta); `cavalo-de-pau` aparece em três telas e `aviao` em duas da mesma lição (nunca seguidas).
- Não testado: celular de verdade e Samsung Internet com tema escuro; leitor de tela real; suavidade do movimento a olho; repintura ao trocar o zoom do navegador.
- **Como testar:** `lab/unidade/?u=petroleo-u1-fable&parte=l1` no celular (e `parte=l2`, `l3`, `brasil`): cada tela tem uma ilustração que muda depois da resposta.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/156

### A-116 · Jogo: navios e caminhões desenhados em código e cenas com movimento contínuo
- **Porte:** M · **Modelo:** Opus 5.5 (`dev-m`); revisão Sonnet 5.5 · **Meta:** Jogo 2
- **Feito por:** Opus (`dev-m`); revisão Sonnet (`revisor` com o modelo trocado), um defeito e um ponto menor corrigidos pela orquestradora; conferência no navegador pela Fable 5.2 (orquestradora). PR 155 mesclado em 2026-12-24 (só mexe em `atlas/lab/`).
- Pedido do dono em 2026-12-23: "codex por enquanto fora, vamos precisa trabalhar aqui, inclusive gerar animaçoes". As cenas das unidades 1, 2 e 3 pediam navios e caminhão no palco (A-114), mas a arte da C-52 não chegou e as peças não apareciam.
- [x] As peças `navio-tanque-a`, `navio-tanque-b` e `caminhao-tanque` aparecem nas cenas, desenhadas em canvas por código; os dois navios se distinguem pela cor do casco (vermelho e azul). Quando o arquivo de arte chegar, o catálogo troca `desenho` por `arquivo` e nenhuma unidade muda.
- [x] Movimento contínuo: o navio chega, encosta e balança; o caminhão entra rodando e para; os personagens respiram. O tempo e a ordem das telas não mudaram.
- [x] Com "reduzir movimento", as peças aparecem já no lugar e nada balança (conferido pelo implementador num Chrome sem janela).
- [x] As peças não cobrem os personagens, o selo "simulação" nem o botão "Fonte", em 375 px e em 1280 px. O critério dizia "nenhuma tela mostra peça que o texto não cita"; valeu a leitura "que a cena não cita": peça citada numa tela continua em cena nas seguintes. Nenhum texto das unidades mudou.
- [x] O texto alternativo diz o cenário, quem está em cena e as peças, sem anunciar antes da resposta a peça que só entra com o acerto; o modo de revisão continua funcionando nas cenas.
- [x] Sem SVG, sem dependência nova; validador das unidades, `check-data` e sintaxe passam; versão `2026-12-23h`; `LEIAME.md` do tocador e da arte atualizados.
- Entregue: `pecas.js` (desenho das três peças em canvas), campos `desenho` e `movimento` no catálogo `arte/palco.json`, campo `espelhar` nas peças das unidades, posições dos navios e caminhões ajustadas nas três cenas.
- Conferido pela orquestradora: cena da unidade 1 inteira em 375 px, com um erro de propósito e a volta no fim; cenas das unidades 2 e 3 inteiras em 375 px por script (texto alternativo antes e depois de cada resposta, peças fora do selo e do botão "Fonte"); cena da unidade 1 em 1280 px; console sem erro.
- Em aberto: o cenário `cais-vazio` não existe e cai no porto, que tem um navio pintado ao fundo (o navio vermelho aparece na frente dele); poses novas dos personagens e cenários novos dependem de imagem gerada (C-52, parada). O dono disse em 2026-12-24 que não gostou das cenas ("recursos visuais pobres, roteiro ruim... Mas a ideia boa"): o roteiro é a A-119.
- Não testado: celular de verdade e Samsung Internet com tema escuro; a suavidade do movimento a olho (só quadros parados e posições); leitor de tela real.
- **Como testar:** `lab/unidade/?u=petroleo-u1-fable&parte=cena-A` no celular: os navios e o caminhão aparecem e se movem.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/155

### A-115 · Jogo: modo de revisão, para anotar o retorno em cada tela
- **Porte:** M · **Modelo:** Opus 5.5; revisão Sonnet 5.5 · **Meta:** Jogo 2
- **Feito por:** Opus 5.5 (`dev-m`); revisão Sonnet 5.5 (`revisor` com o modelo trocado), sem defeito, duas melhorias aplicadas pela orquestradora; conferência no navegador pela Fable 5.2 (orquestradora). PR 153 mesclado em 2026-12-23 (só mexe em `atlas/lab/`).
- Pedido do dono em 2026-12-23: "tenho alguns feedbacks, como posso estruturar melhor pra vc e mostrar quais telas n curti e oq temis que ajustar ?"; à proposta de um botão de anotar em cada tela, respondeu "Cria o botão". Hoje o jogo não mostra qual tela está aberta, e o retorno depende de captura de tela.
- [x] O modo de revisão se liga pelo endereço (`?rev=1`) e por um botão na tela inicial da trilha, e fica guardado no aparelho. Desligado, o jogo fica igual ao de hoje.
- [x] Com o modo ligado, toda tela do tocador (abertura, telas, revisão do erro e fim da parte) e a tela inicial da trilha têm o botão "Anotar". A folha mostra de que tela se trata, deixa escolher o tipo (pergunta, texto, imagem ou cena, mapa ou gráfico, defeito, gostei) e escrever uma linha.
- [x] A anotação fica guardada no aparelho, sobrevive a fechar o navegador e pode ser editada ou apagada. Dá para anotar algo geral, sem tela.
- [x] "Copiar retorno" junta todas as anotações num texto pronto para colar no chat, com unidade, parte, número e tipo da tela e o começo do texto dela. Se a cópia falhar, o texto aparece para copiar à mão. Há como apagar tudo, com confirmação.
- [x] Nada de SVG novo, sem dependência nova, interface em português do Brasil; nada sai do aparelho.
- [x] As unidades tocam como antes; validador das unidades, `check-data` e sintaxe passam; versão dos arquivos do laboratório trocada.
- [x] Funciona em 375 px e 1280 px, com teclado, sem erro no console.
- Entregue: `atlas/lab/unidade/revisao.js` (botão "Anotar", folha de anotação, armazenamento no aparelho na chave `atlas-lab-revisao`, texto de saída); o tocador e a trilha informam a tela aberta; bloco "Modo de revisão" no fim da trilha (lista, anotar algo geral, copiar, apagar todas, desligar); versão `2026-12-23g`.
- Conferido pela orquestradora: em 375 px, modo desligado sem nenhum elemento novo no tocador; ligado pelo botão da trilha e por `?rev=1`, desligado por `?rev=0`; uma lição jogada inteira com erros (oito telas, aviso de revisão, três voltas do erro e fim com o nome certo); cena vinda da trilha; guardar, reabrir para editar, Esc com o foco de volta ao botão; teclas "2" e Enter com a folha aberta não respondem a pergunta por baixo; cópia que dá certo e cópia negada (texto selecionado no campo); "Apagar todas" com confirmação; em 1280 px, a folha centrada; sem rolagem lateral e sem erro no console.
- Em aberto: Cancelar e Esc descartam o texto digitado sem avisar; com o armazenamento do navegador cheio, o modo some até liberar espaço; não dá para tirar o tipo depois de escolhido sem cancelar.
- Não testado: celular de verdade; Samsung Internet com tema escuro; o teclado do Android por cima da folha; o botão "voltar" do celular com a folha aberta; leitor de tela.
- **Como testar:** `lab/trilha/?rev=1` no celular: entrar numa lição, tocar em "Anotar", guardar, voltar à trilha e tocar em "Copiar retorno".
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/153

### A-110 · Trilha do petróleo: unidade 2 completa, escrita pelo Fable (Sobra e falta)
- **Porte:** G · **Modelo:** Fable 5.2 (sessão própria, a pedido do dono) · **Meta:** Jogo 2 · **Depende de:** A-112 na `main` (decisão do dono em 2026-12-22: "Corrigir a unidade 1 antes"; em 2026-12-23 ele dispensou esperar o aceite dele nessa madrugada: "n espere o meu okay para avanaçar")
- **Feito por:** Fable 5.2 (`dev-m` com o modelo trocado), três voltas (a segunda parou uma vez no limite de uso e foi retomada); revisão Opus (`revisor`), duas leituras completas com números conferidos nas fontes (a primeira reprovou 27 das 39 telas; a segunda aprovou 19, pediu ajuste em 9 e reescrita em 12, feitos na terceira volta); conferência no navegador pela Fable 5.2 (orquestradora). Sem segunda revisão do Codex: o dono não quer o Codex em revisão de código (2026-12-23, mudança de regra no PR 148). PR 152 mesclado em 2026-12-23 (só mexe em `atlas/lab/`).
- Decisão do dono em 2026-12-21, depois de três voltas de revisão dos roteiros do Codex: à pergunta "Quem escreve as perguntas das unidades 1 a 3?", respondeu "Fable escreve". O Codex fica com a pesquisa e os fatos; o Fable escreve as telas em cima deles. Só mexe em `atlas/lab/`.
- [x] Unidade jogável no laboratório: três lições de 6 a 9 telas, a parte "E no Brasil?" de 4 a 6, a abertura da cena de 3 a 5 e a cena de 6 a 10 telas, que termina com a pessoa respondendo a pergunta da unidade.
- [x] Perguntas pelas regras do pedido P-0045: uma linha, opções curtas e do mesmo tipo, ligadas ao que está na tela, palpite antes do fato, nada de "subiu ou caiu", um número por tela.
- [ ] Todo número de tela com fonte e ano à vista; cada fonte usada foi aberta no navegador, sem baixar arquivo; simulação com selo e premissa. **Em parte:** fonte e ano à vista e simulação com selo, sim; as fontes em página comum foram lidas duas vezes por leitura automática (quem escreveu e quem revisou), não no navegador pela orquestradora, e as de PDF não foram abertas.
- [x] Palavra nova apresentada antes de ser cobrada; a cadeia de causa da unidade aparece inteira, um elo por vez.
- [x] Validador das unidades, `check-data` e sintaxe passam; versão dos arquivos do laboratório trocada.
- [x] Funciona em 375 px e 1280 px, sem erro no console.
- [x] O PR lista cada pergunta com as opções e a certa, para o dono ler no celular.
- Vale aqui o retorno do dono de 2026-12-22 sobre a unidade 1 (ver A-112): "petróleo bruto" por extenso, nada de pergunta que se responde lendo a barra, palpite como base, foto sem repetir e do assunto da tela.
- Entregue: `petroleo-u2-fable`, 40 telas ("Um ano na vida do barril" 8, "O que sobra e o que falta" 8, "Quem mexe na torneira?" 8, "E no Brasil?" 5, cena 3 + 8), com a cena no palco de arte; 34 fatos novos em `fatos-lab.json` (82 fichas no arquivo, 133 no gerado), com os casos de 2014 a 2015, do barril abaixo de zero em abril de 2020 e da Líbia em 2011; a unidade entrou na tela inicial da trilha (`pronta: true`), entre a 1 e a 3. Versão `2026-12-23f`.
- Conferido pela orquestradora: as cinco partes jogadas até o fim em 375 × 812, com um erro de propósito em cada (a tela volta no fim e o placar bate); lições 2 e 3 e a cena em 1280 px; a tela de tocar no mapa (Suez, Ormuz, Bab el-Mandeb), o ordenar e as telas de notícia; a opção que ficava abaixo da dobra na lição 3 agora cabe; a tela inicial da trilha com as unidades 1, 2 e 3; sem rolagem lateral, nenhum arquivo com erro de carga, console sem erro.
- Em aberto: 25 dos 43 fatos em tela são da EIA (a especificação pedia no máximo metade) e nenhum vem de livro; só três telas têm foto; os navios e as poses novas da cena dependem da C-52; dez fichas têm o mesmo identificador de fichas do PR 139 (C-50) e precisam ser juntadas quando ele entrar; na lição 3 a tela diz que a Arábia Saudita "não quis" cortar em 2014, e a EIA diz que cortou menos que antes; discurso de diretor do banco central dos Estados Unidos e blog do Banco Mundial entram como fonte, atribuídos ao autor (o dono pode dizer se servem).
- Não testado: fontes em PDF (consumo mundial de 2015 e quatro fichas antigas da parte do Brasil); a terceira volta de texto não teve nova leitura completa por outro modelo; a suavidade do movimento do palco; Samsung Internet com tema escuro e celular de verdade.
- **Como testar:** `lab/trilha/` no celular e tocar nas partes da unidade 2, ou `lab/unidade/?u=petroleo-u2-fable&parte=l1` (`l2`, `l3`, `brasil`, `cena-A`), errando uma pergunta de propósito.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/152

### A-111 · Trilha do petróleo: unidade 3 completa, escrita pelo Fable (Quem tem e quem precisa)
- **Porte:** G · **Modelo:** Fable 5.2 (sessão própria, a pedido do dono) · **Meta:** Jogo 2 · **Depende de:** A-112 na `main` (em 2026-12-23 o dono pediu para avançar na madrugada sem esperar o aceite; escrita em paralelo com a A-110, por agente do Fable dentro da sessão da orquestradora, porque o aplicativo não abre sessão nova sem o dono pedir)
- **Feito por:** Fable 5.2 (`dev-m` com o modelo trocado), três voltas; revisão Opus (`revisor`), duas leituras completas com números conferidos nas fontes (a primeira reprovou 22 das 41 telas; a segunda aprovou 30 e pediu ajuste em 11, feitos na terceira volta); conferência no navegador pela Fable 5.2 (orquestradora). Sem segunda revisão do Codex: o dono não quer o Codex em revisão de código (2026-12-23, mudança de regra no PR 148). PR 151 mesclado em 2026-12-23 (só mexe em `atlas/lab/`).
- Decisão do dono em 2026-12-21, depois de três voltas de revisão dos roteiros do Codex: à pergunta "Quem escreve as perguntas das unidades 1 a 3?", respondeu "Fable escreve". O Codex fica com a pesquisa e os fatos; o Fable escreve as telas em cima deles. Só mexe em `atlas/lab/`.
- [x] Unidade jogável no laboratório: três lições de 6 a 9 telas, a parte "E no Brasil?" de 4 a 6, a abertura da cena de 3 a 5 e a cena de 6 a 10 telas, que termina com a pessoa respondendo a pergunta da unidade.
- [x] Perguntas pelas regras do pedido P-0045: uma linha, opções curtas e do mesmo tipo, ligadas ao que está na tela, palpite antes do fato, nada de "subiu ou caiu", um número por tela.
- [ ] Todo número de tela com fonte e ano à vista; cada fonte usada foi aberta no navegador, sem baixar arquivo; simulação com selo e premissa. **Em parte:** fonte e ano à vista e simulação com selo, sim; as fontes foram lidas duas vezes por leitura automática (quem escreveu e quem revisou), não no navegador pela orquestradora, e as de PDF não foram abertas.
- [x] Palavra nova apresentada antes de ser cobrada; a cadeia de causa da unidade aparece inteira, um elo por vez.
- [x] Validador das unidades, `check-data` e sintaxe passam; versão dos arquivos do laboratório trocada.
- [x] Funciona em 375 px e 1280 px, sem erro no console.
- [x] O PR lista cada pergunta com as opções e a certa, para o dono ler no celular.
- Vale aqui o retorno do dono de 2026-12-22 sobre a unidade 1 (ver A-112): "petróleo bruto" por extenso, nada de pergunta que se responde lendo a barra, palpite como base, foto sem repetir e do assunto da tela.
- Entregue: `petroleo-u3-fable`, 41 telas ("Quem tem" 8, "Quem precisa" 9, "O mapa muda" 8, "E no Brasil?" 6, cena 3 + 7), com a cena no palco de arte; 32 fatos novos em `fatos-lab.json`, entre eles a série de compras e vendas de petróleo bruto do Brasil de 2000 a 2025 (ANP), no lugar da frase "exportador desde 2006"; a unidade entrou na tela inicial da trilha (`pronta: true`). Versão `2026-12-23e`.
- Conferido pela orquestradora: as cinco partes jogadas até o fim em 375 × 812, com um erro de propósito em cada (a tela volta no fim e o placar bate); lição 2 e cena em 1280 px; as quatro telas de tocar no mapa, o comparar e os dois ordenar; a tela inicial da trilha com as cinco partes; sem rolagem lateral, nenhum arquivo com erro de carga, console sem erro.
- Em aberto: 25 dos 39 fatos em tela são da EIA (a especificação pedia no máximo metade) e nenhum vem de livro; só duas telas têm foto (faltam umas quinze); os navios e as poses novas da cena dependem da C-52; nove fichas têm o mesmo identificador de fichas do PR 141 (C-51) e precisam ser juntadas quando ele entrar; `img/creditos.json` não lista as telas desta unidade.
- Não testado: fontes em PDF (os 44% da China nas vendas do Brasil e a origem do petróleo que o Brasil compra, fichas da unidade 1); os fatos que a segunda leitura não reconferiu (produção da China, produção, refino e pré-sal do Brasil, 23% do diesel, 63,4% do Canadá, 76% por mar, embargo de 1973, datas do pré-sal); a terceira volta de texto não teve nova leitura completa por outro modelo; a suavidade do movimento do palco; Samsung Internet com tema escuro e celular de verdade.
- **Como testar:** `lab/trilha/` no celular e tocar nas partes da unidade 3, ou `lab/unidade/?u=petroleo-u3-fable&parte=l1` (`l2`, `l3`, `brasil`, `cena-A`), errando uma pergunta de propósito.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/151

### A-114 · Jogo: cena com cenário de arte, personagens no palco e movimento
- **Porte:** M · **Modelo:** Opus 5.5 (sessão própria, a pedido do dono); revisão Sonnet 5.5 · **Meta:** Jogo 2 · **Depende de:** A-113 na `main`
- **Feito por:** Opus (`dev-m`), duas voltas; revisão Sonnet (`revisor` com o modelo trocado), seis pontos corrigidos; conferência no navegador pela Fable 5.2 (orquestradora). PR 150 mesclado em 2026-12-23 (só mexe em `atlas/lab/`).
- Retorno do dono em 2026-12-22: "as cenas precisam ficar mais animadas e interessantes". A cena de hoje mostra um mapa parado; o cais e os navios só existem no texto. Este item faz o palco com a arte que já existe (`porto.webp`, `lia-corpo.png`, `rumo-corpo.png`, os bustos) e deixa pronto o encaixe da arte da C-52 (cenários, navios, poses, quadros), sem depender dela. Só mexe em `atlas/lab/`.
- [x] Tela de cena pode ter um palco de arte no lugar do mapa: cenário ao fundo, a Lia e o Rumo de corpo inteiro no chão do cenário, na escala do relatório da C-48, tudo em canvas ou imagem.
- [x] Movimento em código: o personagem entra, quem fala se destaca, a expressão muda com acerto e erro, e uma peça (um navio, quando a arte existir) pode atravessar o palco a pedido da tela.
- [x] Campos novos da unidade descritos no `LEIAME.md` e conferidos pelo validador; tela sem esses campos toca como hoje.
- [x] A cena da unidade 1 usa o palco de arte.
- [x] Respeita "reduzir movimento" do aparelho; nada de SVG novo; sem dependência nova.
- [x] Validador das unidades, `check-data` e sintaxe passam; versão dos arquivos do laboratório trocada; funciona em 375 px e 1280 px, sem erro no console.
- Entregue: campo `palco` nas telas de cena (cenário, personagens de corpo inteiro e peças que se movem), desenhado com imagens e movido por CSS (`palco.js`); catálogo de cenários, poses e peças em `arte/palco.json`, com a lista `faltam` dos arquivos da C-52 que ainda não chegaram (arquivo da lista não é pedido; quando chegar, tirar o nome da lista e trocar a versão); validador confere o campo e o catálogo; a cena da unidade 1 usa o palco nas oito telas. Versão `2026-12-23d`.
- Conferido pela orquestradora: a cena da unidade 1 inteira em 375 × 812, 375 × 667 e 1280 px, com um erro de propósito (a tela volta no fim); os pés dos personagens ficam acima do selo "simulação" e do botão "Fonte"; a lição 3 jogada inteira com o mapa de sempre; sem rolagem lateral, nenhum arquivo com erro de carga, console sem erro.
- Em aberto: navio, caminhão, cais vazio e as poses novas dependem da C-52 (hoje aparece o porto com as poses-base, e o acerto e o erro só aparecem como pulo e recuo); as posições das peças e as medidas das poses novas são estimativas até a arte chegar; conferir com a C-52 qual casco é o do navio do diesel; as poses novas podem somar cerca de 3 MB.
- Não testado: a suavidade do movimento (o painel de teste desenhava um quadro por segundo; conferido só o estado final de cada tela); Samsung Internet com tema escuro; leitor de tela real.
- **Como testar:** `lab/unidade/?u=petroleo-u1-fable&parte=cena-A` no celular, errando uma pergunta de propósito.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/150

### A-113 · Jogo: tela inicial da trilha, com progresso
- **Porte:** M · **Modelo:** Opus 5.5 (sessão própria, a pedido do dono); revisão Sonnet 5.5 · **Meta:** Jogo 2
- **Feito por:** Opus (sessão própria, a pedido do dono); revisão Sonnet (`revisor` com o modelo trocado), quatro pontos corrigidos; conferência no navegador pela Fable 5.2 (orquestradora). PR 146 mesclado em 2026-12-23 (só mexe em `atlas/lab/`).
- Pedido do dono em 2026-12-23: "bota pra f roda em loop o máximo coisa que vc consegui avançar, principalmente das aplicações [...] claro que devemos corrigir a unidade 1, primeiro, mas n espere o meu okay para avanaçar nessa madrugada, quero acorda com uma aplicação funcional". Imagem e animação nova ficam com o Codex; roteiro, material didático, movimento em código e negócio, com o Claude. Hoje cada parte de cada unidade é um endereço solto na página do laboratório; falta a tela que junta tudo e faz o jogo parecer um aplicativo. Só mexe em `atlas/lab/`.
- [x] Página nova `atlas/lab/trilha/`: a trilha do petróleo como um caminho de cima para baixo, unidade por unidade, com as partes de cada uma na ordem (lições, "E no Brasil?", cena). A lista sai de um arquivo de dados, sem código novo por unidade.
- [x] Progresso guardado no aparelho: parte feita, acertos de primeira, parte seguinte liberada; a primeira parte começa liberada. Há como recomeçar do zero.
- [x] Do fim de uma parte, a pessoa segue para a próxima ou volta à trilha, e a trilha mostra a parte como feita. Unidade que ainda não existe aparece como "em breve".
- [x] O fim de toda parte comemora (hoje a pose de comemoração só sai em tela de completar frase, que não existe mais).
- [x] Nada de SVG novo (canvas ou imagem), por causa do Samsung Internet; sem dependência nova; interface em português do Brasil.
- [x] As unidades que já existem tocam como antes pelo endereço direto; validador das unidades, `check-data` e sintaxe passam; versão dos arquivos do laboratório trocada.
- [x] Funciona em 375 px e 1280 px, com teclado, sem erro no console.
- Entregue: `atlas/lab/trilha/` (a trilha do petróleo como caminho, com o Rumo no topo, paradas feitas, liberadas e fechadas, botão "Continuar" fixo e "Recomeçar do zero"); a lista de unidades em `trilha.json` (unidades 2, 3 e 4 como "Em breve"; pôr uma no ar é trocar `pronta` para `true`); progresso no aparelho (`localStorage`, chave `atlas-lab-trilha`); o tocador grava o resultado, volta à trilha pelo X e pelo fim da parte, e comemora no fim de toda parte; os JSON passam a ser buscados com o `?v=` da versão (`2026-12-23c`).
- Conferido pela orquestradora: em 375 px, trilha zerada, lição 1 jogada inteira vinda da trilha (placar 4 de 4 gravado, lição marcada como feita, lição 2 liberada), "Voltar à trilha", X no meio da lição 2 voltando à trilha, apagar o progresso; em 1280 px, a trilha com uma lição feita; `ormuz-brasil` pelo endereço direto tocando como antes; sem rolagem lateral e sem erro no console.
- Em aberto: o som volta ligado a cada lição (a escolha não é guardada); a Lia não tem expressão própria de comemoração; no fim da lição 2 o resumo fica parcialmente atrás dos botões em 375 px (dá para rolar); a tela é só código, sem arte (a arte é a C-53).
- Não testado: Samsung Internet com tema escuro; leitor de tela real; "reduzir movimento" ligado.
- **Como testar:** `lab/trilha/` no celular: Continuar, jogar a lição, voltar.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/146

### A-112 · Trilha do petróleo: ajustes da unidade 1 pelo retorno do dono
- **Porte:** M · **Modelo:** Fable 5.2 nas perguntas (decisão do dono de 2026-12-21: "Fable escreve"); revisão Opus 5.5 · **Meta:** Jogo 2
- **Feito por:** Fable 5.2 (`dev-m` com o modelo trocado), três voltas; revisão Opus 5.5 (`revisor`), duas leituras (a primeira devolveu 27 pontos; a segunda deu "pronto com ajustes pequenos", todos feitos); os achados de fato do Codex sobre a versão anterior (P-0049) entraram; conferência no navegador pela Fable 5.2 (orquestradora). PR 149 mesclado em 2026-12-23 (só mexe em `atlas/lab/`).
- Retorno do dono em 2026-12-22, depois de jogar a unidade 1 no celular: "Cara concordo que as fotos tão repetindo muito, algumas perguntas estão ruim... não curti essa de responder olhando as barras, a ideia de palpites é interessante... além disso, fica muito bruto bruto... petróleo bruto nao é melhor ? Sentir uma melhoria, mas acho que vamos demandar pro gpt mais animações ou imagens, principalmente dos personagens... as cenas precisam ficar mais animadas e interessantes". Mandou capturas de quatro telas, sem comentar cada uma: lição 1 tela 4, lição 3 tela 1, lição 2 tela 8 e lição 3 tela 7. Só mexe em `atlas/lab/`. Não roda junto com a A-110, porque as duas mexem na página do laboratório e na versão dos arquivos.
- [x] "Petróleo bruto" por extenso em toda a unidade 1 (falas, opções, títulos, descobertas e cartões do laboratório); "bruto" sozinho não aparece como substantivo.
- [x] Nenhuma tela pede para ler ou fazer conta em cima da barra (hoje: lição 1 tela 4, lição 2 tela 3, lição 3 tela 6, "E no Brasil?" tela 4 e cena tela 1): viram palpite com o gráfico como revelação, ou outra pergunta.
- [x] Nenhuma foto repetida dentro da unidade, usando só as fotos que já estão em `img/`; a imagem da tela é do assunto da tela. A lista das fotos que faltam fica no PR.
- [x] Os pontos em aberto da A-109 corrigidos: a tela 3 da lição 3 (respondida pela tela 2) e "metros cúbicos" na lição 2.
- [x] Os números das telas continuam os mesmos fatos, com fonte e ano; validador das unidades, `check-data` e sintaxe passam; versão dos arquivos do laboratório trocada.
- [x] Funciona em 375 px e 1280 px, sem erro no console; o PR lista as perguntas que mudaram, antes e depois.
- [x] As cinco telas "Feche a lição" de completar a frase saem: cada parte fecha com uma situação nova para aplicar a ideia. Resposta do dono no questionário de 2026-12-22 (sessão "Melhorias e novo jogo"), à pergunta "As telas 'Feche a lição', de completar a frase, ficam como?": "Trocar por um caso novo". A cena continua terminando com a pessoa respondendo a pergunta da unidade.
- Ordem decidida pelo dono no mesmo questionário, à pergunta "A unidade 2 começa quando?": "Corrigir a unidade 1 antes". A unidade 2 (A-110) espera este item e o dono aprovar o padrão.
- Entregue: lição 1 com 8 telas, lição 2 com 8, lição 3 "Nem todo petróleo é igual" com 7, "E no Brasil?" com 6 e a cena com abertura de 3 e 5 telas; fechos por caso novo (uma notícia, um aparelho inventado, uma decisão, um país imaginado); seis gráficos, todos só depois da resposta; cinco fotos, uma vez cada; fato novo `refinarias-ajuste-2020` (EIA, 28/8/2020), aberto no navegador pela orquestradora em 2026-12-23. Versão `2026-12-22a`.
- Conferido pela orquestradora: as cinco partes jogadas em 375 px, com um erro de propósito em cada (a dica aparece e a tela volta no fim); primeira tela da lição 3 e a página do laboratório em 1280 px; sem rolagem lateral e sem erro no console; resumos do fim de cada parte lidos (frases que se sustentam sozinhas).
- Em aberto: cinco telas ficam com o mapa-múndi sem destaque por falta de foto do assunto (lista no PR); a comparação de diesel e gasolina no Brasil (lição 2, tela 7) só diz "mais diesel", porque as bases diferem (o Codex indicou os números das refinarias no anexo do BEN; a página 308 mostra 48.918 de diesel, a da gasolina não foi aberta); quando a pessoa erra a primeira tela do caso da lição 3, ela volta depois da segunda.
- Não testado: Samsung Internet com tema escuro. Falta o dono jogar e dizer se o padrão serve.
- **Como testar:** `lab/unidade/?u=petroleo-u1-fable&parte=l1`, `parte=l2`, `parte=l3`, `parte=brasil` e `parte=cena-A`.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/149

### A-109 · Trilha do petróleo: unidade 1 completa, escrita pelo Fable (O que sobe quando o petróleo sobe)
- **Porte:** G · **Modelo:** Fable 5.2 (sessão própria, a pedido do dono) · **Meta:** Jogo 2
- **Feito por:** Fable 5.2 (sessão própria, a pedido do dono); revisão Opus 5.5 (`revisor`), pergunta por pergunta, com seis grupos de achados corrigidos; segunda revisão pedida ao Codex pela caixa (P-0049, sem resposta ainda); conferência no navegador pela Fable 5.2 (orquestradora). PR 144 mesclado em 2026-12-22 (só mexe em `atlas/lab/`).
- Decisão do dono em 2026-12-21, depois de três voltas de revisão dos roteiros do Codex: à pergunta "Quem escreve as perguntas das unidades 1 a 3?", respondeu "Fable escreve". O Codex fica com a pesquisa e os fatos; o Fable escreve as telas em cima deles. Só mexe em `atlas/lab/`.
- [x] Unidade jogável no laboratório: três lições de 6 a 9 telas, a parte "E no Brasil?" de 4 a 6, a abertura da cena de 3 a 5 e a cena de 6 a 10 telas, que termina com a pessoa respondendo a pergunta da unidade.
- [x] Perguntas pelas regras do pedido P-0045: uma linha, opções curtas e do mesmo tipo, ligadas ao que está na tela, palpite antes do fato, nada de "subiu ou caiu", um número por tela.
- [x] Todo número de tela com fonte e ano à vista; cada fonte usada foi aberta no navegador, sem baixar arquivo; simulação com selo e premissa.
- [x] Palavra nova apresentada antes de ser cobrada; a cadeia de causa da unidade aparece inteira, um elo por vez.
- [x] Validador das unidades, `check-data` e sintaxe passam; versão dos arquivos do laboratório trocada.
- [x] Funciona em 375 px e 1280 px, sem erro no console.
- [x] O PR lista cada pergunta com as opções e a certa, para o dono ler no celular.
- Entregue: lição 2 "Um barril, vários produtos" (8 telas: do lampião de 1859 ao querosene de avião de 2020), lição 3 "Nem todo bruto é igual" (7 telas: bruto leve e pesado, e por que quem tem bruto compra bruto), "E no Brasil?" (6 telas: sobra bruto, falta parte do diesel) e a cena "dois navios e um cais" (abertura de 3 telas e cena de 6). A lição 1 ficou como estava. A cadeia de causa passou de quatro para seis elos. Dez fatos novos em `fatos-lab.json`; versão `2026-12-21a`.
- Conferido pela orquestradora: as lições 2 e 3, a parte do Brasil e a cena jogadas em 375 px, com três respostas erradas de propósito (a tela volta no fim); primeira tela da lição 3 e a página do laboratório em 1280 px; sem rolagem lateral e sem erro no console. Dois números reabertos na fonte: 90% do bruto importado pelos Estados Unidos em 2015 era mais pesado (EIA) e 2,2 milhões de barris de derivados por dia no Brasil em 2025 (ANP).
- Em aberto: a lição 1 tem três telas que contam erro (a regra pede quatro); na lição 3, a tela 3 se responde com o que a tela 2 acabou de dizer; uma resposta da lição 2 fala em "metros cúbicos"; a gasolina do BEN entrou pela tabela 2.23 (31.949 mil m³) e a C-49 traz 31.902 de outro anexo; `querosene-pandemia-2020` e `refino-br-2025` foram levantados fora da C-49 e esperam a reconferência do Codex; o fato da IEA sobre voos na pandemia foi descartado porque a página pede verificação anti-robô.
- Não testado: Samsung Internet com tema escuro; as telas reescritas depois da revisão não voltaram ao revisor; a lição 1 não foi jogada de novo pela orquestradora (não mudou).
- **Como testar:** `lab/unidade/?u=petroleo-u1-fable&parte=l1`, `parte=l2`, `parte=l3`, `parte=brasil` e `parte=cena-A`.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/144

### A-108 · Tocador: rever a rota, foto que não some e anos fora do gráfico
- **Porte:** M · **Modelo:** Opus 5.5 (sessão própria, a pedido do dono) · **Meta:** Jogo 2
- **Feito por:** Opus 5.5 (sessão própria, a pedido do dono); revisão Sonnet 5.5 (`revisor`), quatro achados, três corrigidos; conferência no navegador pela Fable 5.2 (orquestradora). PR 143 mesclado em 2026-12-20 (só mexe em `atlas/lab/`).
- Retorno do dono em 2026-12-20, jogando as amostras: "n gostei dos anos ali no gráfico"; "as imagens trocam muito rápidas para o mapa, talvez um botão pra rever a rota ou animação seria interessante". À pergunta sobre quem faz, respondeu "Passa pro Opus". Só mexe em `atlas/lab/`.
- [x] Gráfico de linha com pontos de resposta: os rótulos de ano saem de cima da linha; o ano aparece no ponto que a pessoa tocou, e os anos do eixo continuam legíveis.
- [x] Tela de animação: depois que a rota ou a animação passa, há um botão para rever, quantas vezes a pessoa quiser, sem contar erro nem mudar o placar.
- [x] Tela com foto e mapa: a foto não some sozinha antes de a pessoa agir, e dá para voltar a ela depois de ver o mapa.
- [x] Nada de SVG: tudo em canvas ou imagem, por causa do Samsung Internet.
- [x] As unidades que já existem tocam como antes; validador das unidades, `check-data` e sintaxe passam; versão dos arquivos do laboratório trocada.
- [x] Funciona em 375 px e 1280 px, com teclado e leitor de tela (rótulos acessíveis), sem erro no console.
- Entregue: os anos dos pontos de resposta vão para o eixo, em negrito, e o ano aparece junto do ponto tocado; botão "Rever a rota" (ou "Rever no mapa") depois que o mapa para; a foto e o gráfico "depois" só cobrem o mapa quando a pessoa toca "Ver a foto" ou "Ver o gráfico", e dá para voltar. Sem campo novo de unidade.
- Em aberto (não acontece em nenhuma unidade de hoje): tela com gráfico "depois" e rota depois da resposta deixa o título do gráfico estreito a 375 px.
- Não testado: Samsung Internet com tema escuro; leitor de tela real.
- **Como testar:** `lab/unidade/?u=amostra-graficos&parte=l1` (tela 1) e `lab/unidade/?u=ormuz-fotos&parte=fotos` (telas 1 a 3).
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/143

### A-107 · Roteiro pelo Fable: lição 1 da unidade 1 e perguntas refeitas
- **Porte:** G · **Modelo:** Fable 5.2 (sessão própria, a pedido do dono) · **Meta:** Jogo 2
- **Feito por:** Fable 5.2 (sessão própria, a pedido do dono); revisão Opus 5.5 (`revisor`), onze achados, dez corrigidos; segunda revisão pedida ao Codex pela caixa (P-0047), ainda sem resposta; conferência no navegador pela Fable 5.2 (orquestradora). PR 142 mesclado em 2026-12-20 (só mexe em `atlas/lab/`).
- Pedido do dono em 2026-12-20, depois de jogar as telas de fotos e a amostra de gráficos: "passa algumas tarefas de roteiro pro Fable, vamos ver oq ele entrega, como fica, pq alguns do codex n ficou bom". É uma amostra para comparar com os roteiros do Codex (C-49 e C-50, que seguem com ele). Só mexe em `atlas/lab/`.
- [x] Lição 1 da unidade 1 da trilha do petróleo ("O que sobe quando o petróleo sobe"), de 6 a 9 telas, jogável no laboratório, para quem chega sem saber nada.
- [x] As três perguntas que o dono criticou nas telas de fotos (refinarias, rodovias, alta do diesel) refeitas com as mesmas fotos e os mesmos fatos, jogáveis ao lado das antigas.
- [x] Todo número de tela com fonte e ano à vista; fonte nova aberta no navegador, sem baixar arquivo.
- [x] Perguntas curtas, opções curtas e do mesmo tipo, pergunta ligada ao que está na tela; nenhuma que se responda só com "subiu" ou "caiu".
- [x] Validador das unidades, `check-data` e sintaxe passam; versão dos arquivos do laboratório trocada.
- [x] Funciona em 375 px e 1280 px, sem erro no console.
- [x] O PR lista cada pergunta com as opções e a certa, para o dono ler no celular.
- Entregue: lição "O petróleo da notícia" (sete telas, quatro palpites) e três perguntas refeitas. Os cinco fatos novos ficam em `atlas/lab/unidade/fatos-lab.json`, com os mesmos identificadores da C-49: quando os fatos da C-49 entrarem no gerador, os repetidos saem desse arquivo.
- Não testado: Samsung Internet com tema escuro; a opinião do dono sobre as perguntas, que é o objetivo da amostra.
- **Como testar:** `lab/unidade/?u=petroleo-u1-fable&parte=l1` e `lab/unidade/?u=perguntas-refeitas&parte=refeitas` (as antigas estão em `?u=ormuz-fotos&parte=fotos`, telas 4 a 6).
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/142

### A-106 · Tocador: gráfico de linha e gráfico de partes
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 2
- **Feito por:** Opus 5.5 (sessão própria, a pedido do dono); revisão Sonnet 5.5 (`revisor`); conferência no navegador pela Fable 5.2 (orquestradora). PR 140 mesclado em 2026-12-20 (só mexe em `atlas/lab/`).
Pedido do dono em 2026-12-20 ("Passa pro Opus", à pergunta "passo ao Opus a tela de gráfico e de número grande do tocador?"). O número grande sobre o mapa o tocador já tem (campo `numero`); o que falta é gráfico. Os roteiros das unidades 1 e 2 (C-49 e C-50) precisam de dois: o barril que se divide em produtos e a linha do preço ao longo dos anos. Fica em `atlas/lab/`. A tela ganha um campo opcional `grafico`, desenhado em canvas (o Samsung Internet repinta SVG), no lugar do mapa ou por cima dele.
- [x] Gráfico de linha: série de ano e valor, com unidade, título curto, até três pontos destacados com rótulo, e fonte com ano.
- [x] Gráfico de partes: um todo dividido em até seis partes com nome e valor, com unidade e fonte com ano.
- [x] O gráfico pode entrar antes ou depois da resposta (como a foto) e, na linha, a pessoa pode responder tocando num ponto da série.
- [x] Leitor de tela recebe os mesmos números em texto; movimento reduzido desenha sem animação.
- [x] Cores das paletas já usadas no tocador; legível em 375 px, sem rolagem horizontal; nenhum texto escuro em SVG.
- [x] `validar-unidade.mjs` confere o campo novo; `LEIAME.md` do tocador documenta; a versão (`?v=`) muda.
- [x] Unidade de amostra com um gráfico de cada tipo, só com números conferidos na fonte (preço médio anual do Brent, EIA, 2010 a 2025; rendimento do refino nos EUA, EIA, 2025), e cartão no índice do laboratório.
- [x] As unidades que já existem tocam como antes; 375 px e 1280 px; console sem erros; `check-data` passa.
- [ ] Cores certas no Samsung Internet com tema escuro: falta o dono abrir no aparelho (versão 2026-12-20a).
- Não testado: leitor de tela real, celular de 320 px no aparelho. Na conferência da orquestradora a amostra foi jogada com um erro de propósito até a tela errada voltar; o placar final foi visto só pela sessão que implementou.
- **Como testar:** laboratório, cartão "Tocador com gráficos", ou `lab/unidade/?u=amostra-graficos&parte=l1`.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/140

### A-98 · Piloto: lição curta e abertura da cena de Ormuz
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 2
- **Feito por:** Opus 5.5 (`dev-m`) na lição 1, com correção da Fable 5.2 (orquestradora); revisão Sonnet 5.5 (`revisor`). PR 135 mesclado em 2026-12-18 (só mexe em `atlas/lab/`).
- **Encerrado em parte, por decisão do dono (2026-12-20).** À pergunta sobre o que falta deste item, respondeu: "ormuz fica para unidade 4, tem coisas ali que vamos precisar ajustar, mas eu curti muito as animações etc... estamos evoluindo". A lição 1 fica publicada como está. A abertura da cena, o número grande da tela 4 e o gráfico da tela 7 não foram feitos e passam para a unidade 4 (ver "Ideias").
O que o dono joga no momento 3 do plano: uma lição curta de 90 segundos e a abertura da cena, 45 segundos, com o roteiro que ele aprovou no momento 1 e a arte da Lia que ele escolheu no momento 2. Fica em `atlas/lab/`.
- [x] Depende de A-97 na main (PR 115 mesclado em 2026-12-16).
- [x] Depende de C-41 na main, com o roteiro aprovado pelo dono (momento 1): PR 119 mesclado em 2026-12-18.
- [x] A arte da Lia e as expressões do Rumo escolhidas pelo dono estão na main (C-47 entregou os três traços e o dono escolheu o traço 1 em 2026-12-18: "Aprova, traço 1"; a arte final é a C-48). A arte final entrou na main em 2026-12-20 (PR 133, C-48, aprovado pelo dono: "Aprova o 133") e a Lia aparece desenhada na lição publicada; o tocador já usa a arte da Lia quando os arquivos existirem (PR 135).
- [x] O plano visual da C-46, com as imagens que o dono escolher, está na main: a lição não pode ser só mapa (retorno de 2026-12-18). O plano entrou na main em 2026-12-18 (PR 127). O dono autorizou o download ("Pode baixar") e as sete imagens de nota mais alta entraram em `atlas/lab/unidade/img/` (A-104, PR 129), e o tocador já sabe mostrá-las (A-105, PR 130, amostra em `?u=ormuz-fotos&parte=fotos`). A lição 1 está montada na ordem do roteiro, com as três fotos dela (PR 135, mesclado em 2026-12-18, pedido do dono: "Monta a lição 1"; `?u=ormuz-brasil&parte=l1`). Faltam o número grande da tela 4 e o gráfico da tela 7, que o tocador ainda não desenha.
- [ ] A lição e a abertura da cena seguem o roteiro aprovado, tela por tela. Lição 1 feita (PR 135: oito telas iguais às do roteiro, conferidas por script; implementação Opus 5.5, revisão Sonnet 5.5). A abertura da cena não foi feita: passou para a unidade 4.
- [x] Som de acerto e de erro, com botão de silenciar. Vale para a lição 1.
- [x] Funciona em 375 px e em 1280 px, com o console sem erros. Vale para a lição 1 (PR 135) e para a Lia com a arte final, conferida no site publicado em 375 px em 2026-12-20.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/135

### A-105 · Tocador: fotos reais com legenda e crédito
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 2
- **Feito por:** Opus 5.5 (`dev-m`); zoom da foto e unidade de amostra, Fable 5.2 (orquestradora); revisão Sonnet 5.5 (`revisor`). PR 130 mesclado em 2026-12-18 (só mexe em `atlas/lab/`).
O dono pediu a amostra em 2026-12-18 ("Faz a amostra"). Campo novo `imagem` na tela (`id`, `quando` "antes" ou "depois", `foco` e `zoom`): a foto é desenhada em canvas por cima do mapa, com legenda e botão de crédito que abre autor, licença, página de origem e alteração. Amostra `unidade/?u=ormuz-fotos&parte=fotos`: sete telas do roteiro aprovado, uma por foto, fora da ordem da lição.
- [x] As sete telas tocam até o fim, com a foto certa no momento certo.
- [x] Legenda e crédito sobre a foto; a folha mostra crédito completo, licença com link, página de origem e alteração.
- [x] Tela errada não mostra a foto que entra depois da resposta; imagem que não carrega deixa a tela só com o mapa.
- [x] A foto do posto foi aproximada (`zoom` 1,45) para a placa com os preços de 2011 ficar de fora.
- [x] O roteiro aprovado (`codex/entregas/C-41-quadros.json`, 54 telas) valida no tocador: `fatos.json` regenerado com os fatos da C-41.
- [x] A amostra antiga toca como antes; 375 px e 1280 px sem rolagem horizontal; console sem erros; validador e `check-data` passam.
- [ ] Cores e fotos certas no Samsung Internet com tema escuro: falta o dono abrir no aparelho (versão 2026-12-18c).
- Não testado: leitor de tela, movimento reduzido, fluidez no celular.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/130

### A-104 · Imagens reais da unidade de Ormuz
- **Porte:** P · **Modelo:** Fable 5.2 · **Meta:** Jogo 2
- **Feito por:** Fable 5.2 (orquestradora), com as fichas da C-46 do Codex; revisão Opus 5.5 (`revisor`). PR 129 mesclado em 2026-12-18 (só mexe em `atlas/lab/`).
As sete fotos e imagens de satélite que o plano visual da C-46 pede, baixadas com a autorização do dono ("Pode baixar", 2026-12-18), reduzidas para no máximo 1280 px e guardadas em `atlas/lab/unidade/img/` com `creditos.json` (legenda, crédito, licença, origem e SHA-256) e `LEIAME.md` (regras de uso).
- [x] As sete autorizadas e só elas: Ormuz (MODIS, 2020), petroleiro no Iraque (2009), Singapura à noite (2024), sul da África (2019), refinaria de Cubatão (2014), BR-135 (2012) e posto em Bananal (2011).
- [x] Download com o número de bytes igual ao da ficha da C-46 nas sete.
- [x] JPEG válido, no máximo 1280 px, proporção mantida, sem metadados; 1,1 MB no total.
- [x] Legenda, crédito, licença, endereço e data iguais aos da ficha, conferidos por script.
- [x] As sete carregam no navegador com as medidas do `creditos.json`; console sem erros; `check-data` passa.
- Fica para a montagem (A-98): enquadramento em 375 px e 1280 px; link do crédito do petroleiro para a página conferida em dvidshub.net (o texto de atribuição do DVIDS escreve dvidshub.site); a foto do posto só com a legenda à vista (preços de 2011 na placa).

### A-103 · Laboratório: animações desenhadas em canvas e versão nos arquivos
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 2
O dono reabriu o laboratório depois da A-102 e disse, em 2026-12-18: "ainda tá do mesmo jeito, da mesma tela que eu mandei". As telas que ele tinha mandado são das páginas de animação, que ainda desenhavam em SVG, e o site deixa o navegador guardar os arquivos por dez minutos ou mais sem nada dizer qual versão abriu.
- [x] Nas cinco páginas de animação todo o desenho sai de canvas; nenhum SVG nas páginas.
- [x] No Chrome cada animação fica igual à de antes (comparadas com a versão publicada, no fim e no meio do movimento).
- [x] Medição de quadros por segundo, textos de estado, "De novo" e a lista de passos da onda continuam funcionando.
- [x] Na onda, o nome "Ormuz" não fica mais debaixo do selo "Simulação".
- [x] As páginas do laboratório carregam CSS e JavaScript com a versão no endereço e mostram "versão 2026-12-18b" (no tocador, só na tela inicial).
- [x] Em 360 e 1280 px, sem rolagem nova, console sem erros, 60 quadros por segundo no computador nas cinco.
- [x] Cores certas no Samsung Internet com tema escuro: o dono confirmou no aparelho em 2026-12-18 ("Ficou certo", à pergunta sobre as animações com a versão 2026-12-18b no alto).
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/128
- **Resumo:** As cinco animações passam a ser desenhadas do jeito que o navegador da Samsung não repinta, e cada página do laboratório mostra qual versão abriu.
- **Como testar:** Abrir https://adrianoneves-coder.github.io/atlas-geopolitico/lab/ no celular, tocar em "Protótipos de animação" e conferir no alto "versão 2026-12-18b"; abrir a onda, o fluxo e os navios e olhar a terra escura e os nomes legíveis.
- **Feito por:** Claude Opus 5.5 (dev-m); a orquestradora (Claude Fable 5.2) refez a pintura da terra, que deixava a onda em 41 quadros por segundo, e moveu o texto de versão para o alto; revisão de Claude Sonnet 5.5 (revisor), sem defeito que impeça.
- **Não testado:** o Samsung Internet e a fluidez no celular; movimento reduzido no navegador. Os botões principais têm letra escura sobre fundo claro em HTML, caso que o teste de cores não cobriu.
- **Mesclado:** PR 128 em 2026-12-18 pela orquestradora, sem esperar o dono, porque só mexe em `atlas/lab/` (regra "Laboratório" do plano aprovado).

### A-102 · Laboratório: mapa do tocador desenhado em canvas
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 2
O dono mandou a captura da página de teste (A-101) no Samsung Internet 31 com tema escuro, em 2026-12-18: só o desenho em canvas sai com as cores certas; SVG com cores sólidas, SVG "só escuro" e SVG como imagem saem errados; o degradê salva o contorno do nome e deixa a terra quase preta; nome em HTML com fundo escuro sai certo; e não dá para detectar o problema por código. O mapa do tocador troca as duas camadas de SVG por dois canvas.
- [x] Todo o desenho do mapa (oceano, terra, país aceso, contornos, rotas, lugar fechado, pontos, nomes, número, notas) sai de canvas; nenhum SVG pinta o mapa.
- [x] No Chrome as telas da amostra ficam iguais às de antes: seis telas comparadas com a versão publicada.
- [x] Voo de câmera, troca entre contorno leve e detalhado, rota animada, país aceso, lugar fechado, número e nomes de fundo continuam funcionando; a lição roda até a revisão final.
- [x] Pontos de tocar continuam botões HTML, alinhados com o desenho, inclusive depois de redimensionar.
- [x] Funciona em 300, 360 e 1280 px, com o console sem erros.
- [ ] Cores certas no Samsung Internet com tema escuro: só o dono confirma, no aparelho.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/126
- **Resumo:** O mapa do tocador passa a ser desenhado de um jeito que o navegador da Samsung com tema escuro não repinta. No computador a aparência é a mesma de antes.
- **Como testar:** Abrir https://adrianoneves-coder.github.io/atlas-geopolitico/lab/ no celular, tocar em "Tocador de unidades" e jogar "A porta do Golfo". Conferir a terra escura, os nomes legíveis e dizer se ficou mais leve ou mais travado.
- **Feito por:** Claude Opus 5.5 (dev-m), com um ajuste da orquestradora (Claude Fable 5.2); revisão de Claude Sonnet 5.5 (revisor), sem defeito que impeça, com um ajuste de acessibilidade aplicado.
- **Não testado:** o Samsung Internet e a fluidez no celular. Telas de densidade 3 usam densidade 2 (letras um pouco menos nítidas). As páginas de `atlas/lab/animacoes/` continuam em SVG e continuam erradas nesse navegador: a correção vem quando cada movimento for para o tocador (ver "Ideias").
- **Mesclado:** PR 126 em 2026-12-18 pela orquestradora, sem esperar o dono, porque só mexe em `atlas/lab/` (regra "Laboratório" do plano aprovado).

### A-101 · Laboratório: teste de cores para o Android
- **Porte:** P · **Modelo:** Sonnet 5.5 · **Meta:** Jogo 2
O dono testou as animações no celular (retorno de 2026-12-18, com três capturas): "Ficou zuado o design e as cores no Android". No Samsung Internet com tema escuro, a terra do mapa sai cinza-clara e os nomes viram um borrão branco, o mesmo defeito que ele tinha visto nas letras do mapa do tocador. As páginas já se declaram escuras; o navegador repinta mesmo assim as cores escuras das formas e dos textos do SVG, e deixa certos os selos em HTML. Não há esse navegador no computador de desenvolvimento: esta página serve para ele mandar uma captura e mostrar qual técnica escapa.
- [x] `atlas/lab/cores/` desenha o mesmo pedaço de mapa de seis jeitos: SVG de hoje (controle), SVG "só escuro", SVG com as cores escuras por degradê, canvas, SVG como imagem e nome em HTML.
- [x] Página única, sem dependência e sem rede; mostra só o nome e a versão do navegador.
- [x] Cabe sem rolar em 360 × 640 px; em 1280 px fica numa coluna de 520 px. Console sem erros.
- [x] Entrada "Teste de cores" na página do laboratório.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/124
- **Resumo:** O laboratório ganha uma página que desenha o mesmo mapa de seis jeitos, para achar qual aparece com as cores certas no navegador da Samsung com tema escuro.
- **Como testar:** Abrir https://adrianoneves-coder.github.io/atlas-geopolitico/lab/cores/ no celular e mandar uma captura da tela inteira. Certo é: terra azul-escura, nome com letras claras e contorno escuro.
- **Feito por:** Claude Sonnet 5.5 (dev-p), com dois ajustes da orquestradora (Claude Fable 5.2); revisão de Claude Opus 5.5 (revisor), sem defeito que impeça.
- **Não testado:** o Samsung Internet, que é o objetivo. A linha "Escurecimento forçado" pode dizer "sem sinal pelo estilo" com o problema acontecendo; quem decide é a aparência das seis variantes.
- **Mesclado:** PR 124 em 2026-12-18 pela orquestradora, sem esperar o dono, porque só mexe em `atlas/lab/` (regra "Laboratório" do plano aprovado). A correção do tocador e das animações é o próximo passo, com a técnica que a captura dele mostrar.

### A-100 · Laboratório: contorno detalhado dos países no mapa
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 2
O dono achou que o desenho do mapa pode melhorar (retorno de 2026-12-16) e autorizou baixar o contorno mais detalhado ("Pode baixar", à pergunta sobre o arquivo `countries-50m.json` do world-atlas 2.0.2, cerca de 0,75 MB). O arquivo fica em `atlas/lab/vendor/`, só para o laboratório. Como ele tem dez vezes mais pontos que o atual, entra só de perto, para não pesar no celular.
- [x] De perto, o mapa usa o contorno detalhado (o Golfo Pérsico deixa de ficar quadrado e o Bahrein aparece); no mapa do mundo, continua o leve. A troca não deixa buraco nem faz país piscar.
- [x] País aceso, lugar fechado, rotas, nomes e pontos de tocar continuam nos mesmos lugares.
- [x] O contorno detalhado carrega depois que a primeira tela já apareceu; se não carregar, o tocador segue com o leve, sem erro.
- [x] `atlas/lab/vendor/LEIAME.md` registra pacote, versão, licença, origem, data, tamanho e SHA-256 do arquivo.
- [x] Funciona em 360 px e em 1280 px, com o console sem erros.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/118
- **Resumo:** No laboratório, o mapa usa um contorno mais detalhado quando a câmera está de perto: o Golfo Pérsico ganhou o litoral de verdade e o Bahrein aparece. No mapa do mundo e nas vistas abertas continua o contorno leve.
- **Como testar:** Abrir https://adrianoneves-coder.github.io/atlas-geopolitico/lab/ no celular, tocar em "Tocador de unidades" e jogar "A porta do Golfo". Olhar o litoral do Golfo na primeira pergunta e o Bahrein, ao lado do Catar, na tela "Estreito aberto / Estreito fechado".
- **Feito por:** Claude Opus 5.5 (dev-m), com ajustes da orquestradora (Claude Fable 5.2); revisão de Claude Sonnet 5.5 (revisor), que pediu o limiar mais baixo (de 25° para 17°, com folga para não ficar trocando), o contorno leve durante o voo da câmera e a montagem um polígono por vez; conferência no navegador em 300, 360 e 1280 px de largura.
- **Não testado:** celular de verdade (a fluidez no Android só se confirma no aparelho do dono). Em 300 px de largura a tela do estreito desenha até 15 mil pontos, mais que o mapa do mundo (uns 10 mil): se pesar, o limiar é uma constante. O Bahrein tem uns 4 px de largura em 360 px.
- **Mesclado:** PR 118 em 2026-12-16 pela orquestradora, sem esperar o dono, porque só mexe em atlas/lab/ (regra "Laboratório" do plano aprovado). O download do arquivo foi autorizado por ele ("Pode baixar").

### A-99 · Laboratório: abertura da unidade, nomes no mapa e tela de fato real
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 2
Ajustes do tocador pedidos pelo dono em 2026-12-16, depois de jogar a amostra (retorno no topo deste arquivo). Fica em `atlas/lab/`; o roteiro de verdade continua sendo o da C-41.
- [x] Cada parte começa com uma tela de abertura: a pergunta da unidade, o nome da lição e o que ela investiga, com o mapa e o botão "Começar". Não conta no progresso nem no placar.
- [x] O mapa aceita nomes (`mapa.nomes`): países, passagens e mares, sem um nome cobrir outro nem cobrir um ponto de tocar. Os pontos candidatos de `tocar-no-mapa` continuam sem nome até a resposta.
- [x] Tipo de tela novo, `aconteceu`: cartão de fato real com a data, uma frase curta e a fonte, seguido de uma pergunta de escolha sobre a consequência. O erro volta no fim, como nas outras.
- [x] A amostra de Ormuz usa os três: abre com a pergunta da unidade, mostra nomes em todas as telas, a primeira pergunta não usa nome que o mapa ainda não mostrou ("Golfo Pérsico" por extenso) e há pelo menos uma tela `aconteceu` com fato que já tem fonte.
- [x] `validar-unidade.mjs` e o `LEIAME.md` do tocador cobrem os campos novos, e a amostra valida com "OK: nenhum erro".
- [x] Funciona em 375 px e em 1280 px, com o console sem erros.
- [x] Acréscimo (defeito visto pelo dono num Android em 2026-12-16): em 360 px de largura os nomes do mapa ficavam uns por cima dos outros e o mapa travava. Todos os rótulos passam por uma colocação só, sem sobreposição; o mapa cede altura quando o conteúdo não cabe; países fora da vista não são desenhados durante o movimento.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/116
- **Resumo:** Cada lição do laboratório abre com a pergunta da unidade e o que ela investiga, o mapa ganhou nomes de países e mares, há a tela "Aconteceu" (fato real com data e fonte, seguido de pergunta) e os nomes do mapa não se atropelam mais no celular.
- **Como testar:** Abrir https://adrianoneves-coder.github.io/atlas-geopolitico/lab/ no celular, tocar em "Tocador de unidades" e jogar "A porta do Golfo". Conferir a abertura, os nomes no mapa, "Ormuz (fechado)" ao lado do "x", o cartão "Aconteceu · Março de 2021" e "89% para a Ásia" sem encostar em "Estreito de Malaca".
- **Feito por:** Claude Opus 5.5 (dev-m), com ajustes da orquestradora (Claude Fable 5.2); revisão de Claude Sonnet 5.5 (revisor); conferência no navegador em 300, 360, 375 e 1280 px de largura.
- **Não testado:** celular de verdade (a fluidez no Android só se confirma no aparelho do dono); animações em movimento, fora uma amostragem do voo da câmera; leitor de tela e som. Em 300 px de largura a abertura e a tela "Aconteceu" ainda rolam um pouco.
- **Mesclado:** PR 116 em 2026-12-16 pela orquestradora, sem esperar o dono, porque só mexe em atlas/lab/ (regra "Laboratório" do plano aprovado).

### A-97 · Laboratório: motor da unidade com caixas cinzas
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 2
Primeira peça do plano aprovado em 2026-12-16. Um tocador de unidades em `atlas/lab/`, separado do jogo que está no ar: a unidade inteira (lições, cena, falas, exercícios) vem de um arquivo de dados, para o Codex escrever unidades novas sem mexer em código. A arte ainda não existe: caixas cinzas no lugar dos personagens e do cenário. Não altera `atlas/jogo/`, `atlas/js/` nem `atlas/css/`.
- [x] `atlas/lab/index.html` lista os protótipos, diz que é um laboratório, pede aos buscadores para não indexar e não tem link a partir do Atlas nem do jogo.
- [x] `atlas/lab/unidade/` toca uma unidade descrita num arquivo JSON; trocar o conteúdo não exige mexer em código.
- [x] Tipos de tela: fala de personagem (até 140 caracteres), tocar no mapa, escolha (2 a 4 opções), ordenar, palpite com revelação, animação no mapa, comparar dois estados e conclusão. Nas lições, nenhuma tela é só de leitura.
- [x] Toda fala e toda pergunta têm no mapa o lugar de que falam.
- [x] O que a pessoa errou volta no fim da lição.
- [x] Unidade de amostra sobre Ormuz: uma lição curta e a abertura de uma cena, só com fatos de `codex/entregas/C-34-fatos.json`, com fonte e ano ao alcance de um toque.
- [x] Número simulado aparece com o selo "simulação" e a premissa.
- [x] Um arquivo curto explica o formato do JSON da unidade, para o Codex escrever no mesmo formato.
- [x] Funciona com toque e com teclado, em 375 px e em 1280 px, com o console sem erros.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/115
- **Resumo:** Laboratório separado do jogo que está no ar, com um tocador de unidades no formato novo (lições curtas de exercícios no mapa e cena com personagens) lido de um arquivo de dados, e uma amostra sobre Ormuz.
- **Como testar:** Abrir https://adrianoneves-coder.github.io/atlas-geopolitico/lab/ no celular, tocar em "Tocador de unidades" e jogar "A porta do Golfo" e "Cena · abertura B". O conteúdo é amostra para provar o motor; o roteiro de verdade é o da C-41.
- **Feito por:** Claude Opus 5.5 (dev-m), com ajustes da orquestradora (Claude Fable 5.2); revisão de Claude Sonnet 5.5 (revisor), duas passadas; conferência no navegador pela orquestradora (375 × 812, 375 × 667 e 1280 × 720)
- **Não testado:** celular de verdade; as animações em movimento (conferido só o estado final de cada tela); leitor de tela e som.
- **Mesclado:** PR 115 em 2026-12-16 pela orquestradora, sem esperar o dono, porque só mexe em `atlas/lab/` (plano aprovado em 2026-12-16). O dono avalia jogando.

### A-96 · Central de Projetos por etapas
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 2
O dono não consegue acompanhar o projeto pela Central. Refazer o topo da página em volta das cinco etapas combinadas em 2026-12-16.
- [x] O topo mostra as cinco etapas, qual é a atual e o que falta nela, em linguagem de quem usa o produto.
- [x] Logo abaixo: o que o dono decide agora (PR para aprovar, pergunta para responder) e onde testar (o jogo publicado, o Atlas e, quando houver, o endereço da missão modelo).
- [x] O que existe hoje (fila, entregas, conversa entre os agentes) continua na página, abaixo, recolhido.
- [x] Dá para ler no celular, em 375 px, sem rolar de lado.
- [x] Antes de mudar a página, a versão publicada foi lida, porque o texto pode ter sido editado por lá.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/112
- **Resumo:** O topo da Central passa a mostrar as cinco etapas até vender, a atual e o que falta nela; logo abaixo, o que o dono decide agora e onde testar; o resto fica recolhido no fim.
- **Como testar:** Pelas capturas enviadas no chat. A página nova só é publicada na Central depois da aprovação; aí é abrir https://claude.ai/artifact/QTa3fJL7KrDSa7aFZvAc4t no celular.
- **Feito por:** Claude Opus 5.5 (dev-m), com ajustes da orquestradora (Claude Fable 5.2); revisão de Claude Sonnet 5.5 (revisor); conferência numa prévia local pela orquestradora (375 × 812 e 1280 × 720)
- **Aprovada em:** 2026-12-16
- **Mesclado:** PR 112 mesclado em 2026-12-16 pelo dono, no GitHub

### A-95 · Jogo: missão modelo (o caminho até a Ásia refeito)
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 2
Uma missão de exemplo, aberta por endereço próprio e fora da trilha, para o dono jogar e dizer se o formato serve. É a missão 3 com o que ele pediu depois de jogar a etapa 1. As cinco missões da trilha não mudam.
- [x] Som de acerto, de erro e de fim de missão, feito no próprio navegador (sem arquivo de áudio), com botão de silenciar à vista e a escolha guardada no aparelho.
- [x] Toda história e toda explicação da missão modelo marcam no globo o lugar de que falam, com o nome escrito ao lado: Malaca, Singapura, Sunda e Lombok aparecem no lugar certo. As posições vêm de fonte pública, registrada no arquivo.
- [x] O cartão da história e o da explicação trazem um mapinha da região, com contorno de verdade, os lugares nomeados e as rotas (a de Malaca cheia, os desvios por Sunda e Lombok tracejados). Tocar no mapinha amplia.
- [x] Uma história mostra o estreito de perto, com uma foto de uso livre, legenda em português e o crédito da imagem.
- [x] Nenhum fato novo: os textos e os números são os da missão 3, já conferidos nas fontes. O verificador das missões continua passando.
- [x] A missão modelo abre por endereço próprio, não aparece na trilha, não conta para a sequência nem para o passaporte, e as missões 1 a 5 jogam como antes (com som).
- [x] Conferido em 375 × 812 e em 1280 × 720, por toque e por teclado. A página atual do Atlas continua igual.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/111
- **Resumo:** Missão de exemplo fora da trilha, com som, lugares nomeados no globo, mapinha detalhado na explicação e uma foto de perto de Singapura (NASA); as cinco missões da trilha não mudam.
- **Como testar:** Depois do merge, abrir https://adrianoneves-coder.github.io/atlas-geopolitico/jogo/#missao=modelo-malaca no celular e jogar os sete passos (ou Trilhas, seção "Em teste"). Antes do merge, pelas capturas enviadas no chat e pelo PR.
- **Feito por:** Claude Opus 5.5 (dev-m), em duas rodadas, com ajustes de estilo da orquestradora (Claude Fable 5.2); revisão de Claude Sonnet 5.5 (revisor); conferência no navegador pela orquestradora (375 × 812 e 1280 × 720)
- **Aprovada em:** 2026-12-16
- **Mesclado:** PR 111 mesclado em 2026-12-16, aprovado pelo dono no chat ("Aprova A-95")

### A-93 · Jogo: fim de trilha
- **Porte:** P · **Modelo:** Sonnet 5.5 · **Meta:** Jogo 1
A tela que aparece ao terminar a missão 5, com as próximas trilhas fechadas e o botão "Quero a próxima trilha".
- [x] Depende de A-92 na main.
- [x] Depende de A-90 na main.
- [x] Terminar a missão 5 abre a conclusão da trilha, com o que a pessoa fez e as próximas trilhas (Guerra Fria, China, Brasil no mundo) mostradas como fechadas e em preparo.
- [x] "Quero a próxima trilha" diz a verdade: as próximas trilhas ainda não existem e não estão à venda. O toque fica guardado só no aparelho e nada é enviado. Nenhuma tela de pagamento ou de cadastro.
- [x] Conferido em 375 × 812 e em 1280 × 720, por toque e por teclado.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/108
- **Resumo:** Tela de conclusão da trilha depois da missão 5: o que a pessoa fez, as próximas trilhas (Guerra Fria, China, Brasil no mundo) fechadas e em preparo, e o botão "Quero a próxima trilha", guardado só no aparelho. Nenhum pedido de rede, pagamento ou cadastro.
- **Como testar:** No preview: com as quatro primeiras missões feitas, jogar a missão 5 e tocar em "Ver a conclusão da trilha"; ou abrir /jogo/#trilha=petroleo. `node atlas/tools/testar-jogo-fim-de-trilha.mjs` roda os testes.
- **Feito por:** Claude Sonnet 5.5 (dev-p), com ajustes da orquestradora (Claude Fable 5.2); revisão do Claude Opus 5.5 (revisor): nenhum defeito que bloqueasse, dois casos de borda corrigidos
- **Mesclado:** PR 108 mesclado em 2026-12-16 pela orquestradora (exceção do jogo)

### A-92 · Jogo: trilha 1 completa, missões 2 a 5
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 1
As quatro missões que faltam em "Petróleo e gargalos": A porta do Golfo, O caminho até a Ásia, O atalho e a volta, E o Brasil?
- [x] Depende de A-91 na main.
- [x] Depende de C-34 na main.
- [x] Cada missão tem 2 ou 3 passos de história e 4 a 6 desafios, e a trilha usa os cinco tipos de desafio. A ressalva da trilha aparece: o mapa mostra quem produz e quem consome, não o caminho de cada carga.
- [x] Fato que não está nos dados (rota de navio, parte do petróleo que passa num estreito, fechamento de canal) só entra com fonte pública aberta, registrada no roteiro com endereço e data de leitura. A orquestradora abre cada uma no navegador antes de mesclar. Sem fonte, a frase sai.
- [x] O verificador das missões passa. A aba Trilhas mostra as cinco missões na ordem, com feita, próxima e fechada.
- [x] As quatro missões jogadas do começo ao fim em 375 × 812, e a trilha inteira conferida em 1280 × 720.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/107
- **Resumo:** A trilha Petróleo e gargalos fica completa: missões 2 a 5 (A porta do Golfo, O caminho até a Ásia, O atalho e a volta, E o Brasil?), com as respostas calculadas nos dados e os fatos externos com fonte aberta. Trilhas mostra as cinco como concluída, próxima ou fechada.
- **Como testar:** No preview: /jogo/#trilhas com o progresso apagado; jogar as missões na ordem (as respostas certas estão no PR 107). `node atlas/tools/check-missoes.mjs --respostas` mostra a resposta calculada de cada desafio.
- **Feito por:** Claude Opus 5.5 (dev-m), com ajustes da orquestradora (Claude Fable 5.2), que abriu todas as fontes no navegador; revisão do Claude Sonnet 5.5 (revisor): nenhum defeito que bloqueasse, seis pontos menores corrigidos
- **Mesclado:** PR 107 mesclado em 2026-12-16 pela orquestradora (exceção do jogo)

### A-94 · Jogo: guia, visual definitivo e abertura
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 1
Aplicar na página do jogo o guia de estilo e o personagem-guia da C-32 e ligar a abertura da C-33 à primeira visita.
- **Decisão do dono (2026-12-15):** o guia é o tucano Rumo ("tucano rumo, manda bala ai"). As imagens já estão em `atlas/jogo/img/`.
- [x] Depende de C-32 na main.
- [x] Depende de C-33 na main.
- [x] Depende de A-88 na main.
- [x] A página usa a paleta e os componentes do guia de estilo, com o contraste conferido. O guia aparece nas explicações dos desafios e no fim da missão.
- [x] Primeira visita: a abertura toca, dá para pular, e em seguida vem a missão 1, sem cadastro e sem tela de escolha. Na segunda visita ela não repete. Com redução de movimento, vem a versão parada. Som desligado até a pessoa ligar.
- [x] Conferido em 375 × 812 e em 1280 × 720, sem erro no console, com a missão 1 e o país do dia funcionando como antes.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/101
- **Resumo:** O jogo ganha o visual do guia de estilo e o guia Rumo: abertura na primeira visita (dá para pular, depois vem a missão 1, não repete), Rumo no resultado dos desafios e no fim da missão. A marca da primeira visita fica na chave atlas.jogo.
- **Como testar:** No preview: /jogo/ em janela anônima (ou depois de "Apagar meu progresso"): a abertura toca e leva à missão 1; voltar e recarregar não a reabrem. Jogar a missão 1 errando um desafio mostra o Rumo no acerto, no erro e no fim.
- **Feito por:** Claude Opus 5.5 (dev-m), com ajustes da orquestradora (Claude Fable 5.2); revisão do Claude Sonnet 5.5 (revisor): nenhum defeito que bloqueasse, dois casos de borda corrigidos
- **Mesclado:** PR 101 mesclado em 2026-12-15 pela orquestradora (exceção do jogo)

### A-91 · Jogo: ligar origem e destino e certo ou errado no mapa
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 1
Os dois tipos de desafio que faltam, no motor da A-88.
- [x] Depende de A-88 na main.
- [x] Ligar origem e destino: a pessoa toca os pontos na ordem do caminho, o jogo desenha a linha, dá para desfazer o último ponto, e ordem errada mostra a explicação. A sequência certa é um fato de geografia registrado no roteiro com fonte pública, endereço e data de leitura.
- [x] Certo ou errado no mapa: uma afirmação, com a camada ligada como pista, e a resposta calculada dos dados.
- [x] O verificador das missões cobre os dois tipos, com um roteiro quebrado de teste para cada um.
- [x] Os dois tipos jogados em 375 × 812 e em 1280 × 720, por toque e por teclado, com acerto e erro em texto e ícone.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/99
- **Resumo:** O motor de missão ganha os dois tipos de desafio que faltavam: ligar origem e destino (pontos tocados na ordem, linha no globo, desfazer, fonte obrigatória) e certo ou errado no mapa (frase decidida pelos dados, com camada de pista). O verificador cobre os dois. Nenhuma missão publicada muda.
- **Como testar:** No preview: /jogo/#missao=demo-tipos (roteiro de demonstração, só em localhost). Rota certa: Ormuz, Bab el-Mandeb, Suez. Afirmações: Errado, Certo, Errado. `node atlas/tools/testar-jogo-missoes.mjs` roda os testes.
- **Feito por:** Claude Opus 5.5 (dev-m), com ajustes da orquestradora (Claude Fable 5.2); revisão do Claude Sonnet 5.5 (revisor): nenhum defeito que bloqueasse, três pontos menores tratados
- **Mesclado:** PR 99 mesclado em 2026-12-15 pela orquestradora (exceção do jogo)

### A-90 · Jogo: sequência, passaporte e revisão
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 1
O progresso de quem joga, guardado no aparelho: dias seguidos, carimbos por país e os erros que voltam.
- [x] Depende de A-88 na main.
- [x] Depende de A-89 na main.
- [x] Sequência: dias seguidos com o país do dia ou uma missão feita, mostrada em Hoje. Com o relógio simulado: o dia seguinte soma, pular um dia zera, duas atividades no mesmo dia contam uma.
- [x] Passaporte: o país ganha carimbo quando a pessoa acerta o país do dia ou um número de desafios sobre ele, e a tela diz qual é esse número. A aba Passaporte mostra os carimbos por região, com a contagem.
- [x] Revisão: desafio errado volta no fim da missão e de novo no dia seguinte, em Hoje, e sai da lista quando a pessoa acerta.
- [x] A tela diz que tudo fica só neste aparelho. "Apagar meu progresso" pede confirmação em dois passos e remove só a chave `atlas.jogo`. Dado inválido e gravação negada dão aviso, sem quebrar.
- [x] Fechar e reabrir o navegador mantém sequência, passaporte e revisão, e Hoje mostra a próxima missão a fazer.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/96
- **Resumo:** O jogo passa a guardar o progresso no aparelho: dias seguidos em Hoje, carimbo por país no Passaporte (país do dia ou 2 desafios acertados de primeira), revisão dos erros a partir do dia seguinte, próxima missão em Hoje e "Apagar meu progresso" em dois passos. Duas abas abertas não se sobrescrevem mais.
- **Como testar:** No preview, com o relógio simulado (só em localhost): /jogo/?relogio=2026-12-15T12:00:00-03:00#hoje, jogar o país do dia e a missão 1 errando um desafio; depois ?relogio=2026-12-16T12:00:00-03:00#hoje para ver o aviso da sequência e o cartão Revisão; ?relogio=2026-12-19... zera. Aba Passaporte: carimbos por região e "Apagar meu progresso". `node atlas/tools/testar-jogo-progresso.mjs` roda os testes.
- **Feito por:** Claude Opus 5.5 (dev-m), com correções da orquestradora (Claude Fable 5.2); revisão do Claude Sonnet 5.5 (revisor): nenhum defeito que bloqueasse, dois menores sobre duas abas abertas, corrigidos
- **Mesclado:** PR 96 mesclado em 2026-12-15 pela orquestradora (exceção do jogo)

### A-89 · Jogo: país do dia
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 1
Um país por dia, igual para todos, com seis pistas tiradas dos dados, resposta no globo ou pela busca e imagem do resultado para compartilhar. Fica na aba Hoje.
- [x] Depende de A-87 na main.
- [x] O país sai da data no horário de Brasília, sem servidor: o mesmo em dois aparelhos, muda à meia-noite, e só entram países que têm as seis pistas nos dados. Conferir três datas fixas e a virada do dia com o relógio simulado.
- [x] Seis pistas, da mais difícil à mais fácil: o que mais exporta; regime político e blocos; faixa de população e de renda por pessoa; região do mundo; contorno do país; bandeira. Bandeira que não carrega não trava o jogo: a pista avisa e o jogo segue.
- [x] Responder tocando no globo (com confirmação) ou pela busca. A cada erro abre a pista seguinte e o jogo diz a distância e a direção até o país certo. São seis tentativas.
- [x] No fim: explicação curta do país, com os números e a fonte a um toque, link para o perfil em Explorar e uma imagem do resultado que mostra as tentativas sem revelar a resposta, para compartilhar ou baixar.
- [x] Recarregar no meio do dia mantém as tentativas; abrir de novo no mesmo dia mostra o resultado, não um jogo novo. Tudo em 375 × 812 e em 1280 × 720, por toque e por teclado.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/95
- **Resumo:** A aba Hoje do jogo ganha o país do dia: um país por dia pela data de Brasília, seis pistas tiradas dos dados, seis tentativas no globo ou pela busca, distância e direção a cada erro e imagem do resultado para compartilhar sem revelar a resposta. Entram 140 dos 173 países.
- **Como testar:** Abrir atlas/jogo/ e tocar em "Jogar" no cartão País do dia; errar algumas vezes, recarregar no meio e terminar; baixar a imagem. Relógio simulado só em localhost: /jogo/?relogio=2026-12-16T23:59:45-03:00#dia. `node atlas/tools/testar-jogo-dia.mjs` roda os testes.
- **Feito por:** Claude Opus 5.5 (dev-m), com correções da orquestradora (Claude Fable 5.2); revisão do Claude Sonnet 5.5 (revisor): um defeito que bloqueava (um "0" solto nas pistas de contorno e bandeira) e três menores, todos corrigidos
- **Mesclado:** PR 95 mesclado em 2026-12-15 pela orquestradora (exceção do jogo)

### A-88 · Jogo: motor de missão, três desafios e a missão 1
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** Jogo 1
Formato de roteiro em `atlas/jogo/missoes/` (passos de história e desafios, cada desafio com a regra da resposta), o motor que toca a missão no globo e os três primeiros tipos de desafio: tocar no país, tocar no ponto e maior ou menor. Missão 1 da trilha 1, "Quem tem e quem precisa". Verificador `atlas/tools/check-missoes.mjs`, chamado pelo `check-data.mjs`.
- [x] Depende de A-87 na main.
- [x] Jogar a missão 1 do começo ao fim em 375 × 812 e em 1280 × 720, por toque e por teclado: 2 ou 3 passos de história e 4 a 6 desafios, cerca de 3 minutos. Acerto e erro aparecem com texto e ícone, não só com cor. Errar mostra a explicação e o desafio volta no fim. A missão fecha com o que a pessoa aprendeu, uma ressalva e o convite para a próxima.
- [x] Toda resposta é calculada em `data.js` a partir da regra do roteiro; nenhuma é digitada. "De onde vem isso?" mostra a fonte e o ano de cada número usado no desafio. Texto com número usa o valor atual dos dados.
- [x] `node atlas/tools/check-missoes.mjs` confere o formato, os países e os marcadores citados, exige pelo menos uma resposta certa e uma errada por desafio e fonte com ano em todo dado, e falha com mensagem clara num roteiro quebrado de teste. `check-data.mjs` passa a chamá-lo.
- [x] Sair no meio e voltar não quebra a página; roteiro que não carrega mostra aviso e volta para Hoje. `data.js` e a página atual não mudam.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/94
- **Resumo:** O jogo ganha a primeira missão, "Quem tem e quem precisa": duas telas de história e cinco desafios no globo (tocar no país, tocar no ponto e comparar dois países), com explicação, fonte de cada número e revisão dos erros no fim.
- **Como testar:** Abrir atlas/jogo/ e tocar em "Começar"; jogar até o fim errando uma ou duas vezes; abrir "De onde vem isso?"; repetir só com o teclado; sair no meio e usar voltar e avançar. `node atlas/tools/check-missoes.mjs --respostas` imprime as respostas calculadas.
- **Feito por:** Claude Fable 5.2 (dev-m, com o modelo trocado), com correções da orquestradora; revisão do Claude Opus 5.5 (revisor): a missão foi reescrita com dado recente (saldo de combustíveis) porque a conta "produz mais do que consome" usava produção de 2016 em 42 países. Segunda passada do Opus sem defeito que bloqueie (corrigida a trava de toque duplo). Revisão do Codex (P-0021): três achados corrigidos (os dois anos do saldo quando a participação e o total são de anos diferentes, o nome da categoria da fonte e o caso de saldo zero).
- **Mesclado:** PR 94 mesclado em 2026-12-15 pela orquestradora (exceção do jogo, com a revisão do Codex respondida)

### A-87 · Jogo: página separada com abas e globo
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 1
Criar `atlas/jogo/` (página, estilos e código próprios) com o mesmo globo e os dados de `data.js`, seguindo o contrato de `docs/jogo-etapa-1.md`. Quatro abas: Hoje, Trilhas, Passaporte e Explorar. Tocar num país mostra o nome e pede confirmação: é a base de todos os desafios. Inclui o módulo que lê e grava o estado do jogo no aparelho (chave `atlas.jogo`).
- [x] Abrir `atlas/jogo/` em 1280 × 720 e em 375 × 812: globo com os países, barra de abas (embaixo no celular), sem rolagem lateral e sem erro no console. Hoje, Trilhas e Passaporte trocam de tela sem recarregar e a aba fica no endereço; Explorar abre a página atual do Atlas.
- [x] Tocar ou clicar num país destaca o país e mostra o nome com "Confirmar" e "Cancelar". País pequeno (Catar, Singapura, Bahrein) é selecionável no celular: o toque pega o país mais próximo dentro de uma folga, e a busca por nome, com o módulo `AtlasBusca`, chega ao mesmo resultado. O teclado alcança tudo o que o toque alcança.
- [x] O código deixa pronto para os próximos itens: selecionar país com confirmação, mostrar e tocar marcadores (os gargalos de `data.js`), levar a câmera a um país ou ponto e pintar países por uma regra. Com redução de movimento, a câmera troca sem voar e nada gira sozinho.
- [x] O estado do jogo fica numa chave só, `atlas.jogo`, com JSON versionado e validado na leitura e na gravação: dado inválido é ignorado com aviso, e gravação negada não quebra a página.
- [x] Enquanto o conteúdo não chega, cada aba diz o que vai ter ali, sem botão que não funciona. `atlas/index.html`, `atlas/js/app.js`, `atlas/css/styles.css` e `atlas/js/data.js` não mudam, e a página atual abre igual.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/91
- **Resumo:** Nasce a página do jogo, separada do Atlas: o mesmo globo, as abas Hoje, Trilhas, Passaporte e Explorar, e a escolha de país por toque (com folga e confirmação) ou pela busca. Ainda sem missão nem país do dia.
- **Como testar:** Abrir atlas/jogo/ no computador e no celular; trocar de aba; em Hoje, "Experimentar o globo", tocar num país grande e num pequeno (Catar, Kuwait, Luxemburgo), trocar pelo "Ou:", cancelar e confirmar; repetir pela busca, só com o teclado.
- **Feito por:** Claude Opus 5.5 (dev-m), com correções pós-revisão da orquestradora (Claude Fable 5.2); revisão do Claude Sonnet 5.5 (revisor). O critério citava Singapura e Bahrein, que não estão nos dados do Atlas: a conferência usou outros países pequenos
- **Mesclado:** PR 91 mesclado em 2026-12-14 pela orquestradora (exceção temporária do plano 1.3 a 2.0)

### A-58 · Favoritos e preferências locais
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.3
Guardar apenas IDs validados e preferências no dispositivo. Incluir favoritos de país e camada, escolha inicial, giro e marcadores. Migrar sem apagar atlas.aparencia.
- [x] Depende de A-50 na main.
- [x] Depende de A-52 na main.
- [x] Favoritar, remover, recarregar e redefinir apenas dados do Atlas. Proibir duplicatas, descartar IDs extintos e manter acesso aos controles quando a lista estiver vazia.
- [x] Um link explícito não altera as preferências salvas. Dados locais inválidos, cota excedida ou armazenamento negado mantêm a sessão utilizável e informam a limitação.
- [x] Nenhuma informação sai do navegador. Testar primeira visita, retorno, link compartilhado, modo sem armazenamento e redução de movimento.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/84
- **Resumo:** Dá para guardar países e indicadores favoritos e escolher como o Atlas abre (indicador, marcadores e giro); tudo fica só no aparelho, e um botão apaga esses dados.
- **Como testar:** Abrir um país e clicar na ☆; abrir o grupo Favoritos e favoritar a camada atual; recarregar. Em Configurações → Neste aparelho (tela Mais no celular), "Usar a visão atual ao abrir" e abrir o endereço sem #. Abrir um link com estado e ver que nada guardado muda. "Apagar dados do Atlas neste aparelho" → Confirmar.
- **Feito por:** Claude Opus 5.5 (dev-m), com correções pós-revisão da orquestradora (Claude Fable 5.2); revisão do Claude Sonnet 5.5 (revisor), duas passadas
- **Mesclado:** PR 84 mesclado em 2026-12-14 pela orquestradora (exceção temporária do plano 1.3 a 2.0)

### A-55 · Indicador escolhido em primeiro lugar
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.3
Em perfilHTML, compararHTML, cartaoHTML e paisCelularHTML, começar com a camada atual. Mostrar posição e valor no mesmo contexto. Se o ranking tiver outra métrica, exibir também seu nome sem substituir a camada.
- [x] Em inflação, Brasil e EUA, a primeira comparação é inflação, com período e fonte por país. Ao voltar ao PIB, o destaque acompanha a troca sem duplicar linha.
- [x] No perfil, a taxa recente e a base usada no ranking ficam identificadas separadamente. Não usar valor mensal para justificar posição anual.
- [x] Para religião, lista de minerais, mapa sem indicador e dado ausente, mostrar distribuição, situação da lista ou resumo conforme o caso, sem classificação artificial.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/83
- **Resumo:** O perfil, o comparador e o cartão do país começam pelo indicador que está no mapa, com valor, ano, fonte e posição juntos, e deixam claro quando o número mais recente não é o que ordena o ranking.
- **Como testar:** Escolher Inflação e abrir o Brasil (bloco "No mapa" com a base anual e o dado recente separados); aba Comparar com os EUA e trocar para PIB nominal; Religião, Lítio · mineração, Mapa (sem indicador) e Cuba em Inflação; no celular, tocar num país no globo.
- **Feito por:** Claude Opus 5.5 (dev-m); revisão do Claude Sonnet 5.5 (revisor)
- **Mesclado:** PR 83 mesclado em 2026-12-14 pela orquestradora (exceção temporária do plano 1.3 a 2.0)

### A-52 · Entrada limpa com controle de movimento
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.3
Na visita sem estado, manter PIB nominal e iniciar sem giro ou marcadores ligados. Oferecer atalhos visíveis para Conflitos, Comércio e Gargalos e ação para restaurar a visão inicial.
- [x] Ativar e desativar cada marcador sem alterar a camada. Rotas têm pausa de animação sem remover o desenho. Redução de movimento vale no primeiro quadro.
- [x] Links com sem=nenhum exibem todos. Links com exclusões respeitam a lista. Preservar o comportamento anterior dos links legados com estado sem o parâmetro `sem` e a abertura de rotas, conflitos e histórias.
- [x] Restaurar a visão limpa sem apagar favorito ou tema. Comparar cargas novas no desktop e no celular.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/82
- **Resumo:** O Atlas abre limpo (PIB nominal, globo parado, nenhum marcador) e ganha atalhos sempre à vista para Conflitos, Comércio e Gargalos, um botão para pausar a animação das rotas e outro para voltar à visão inicial.
- **Como testar:** Abrir o Atlas sem nada no endereço, no computador e no celular; ligar e desligar os atalhos e usar "Pausar rotas"; abrir `#sem=nenhum`, `#sem=flux,garg` e `#pais=BR`; abrir um país, trocar a camada e clicar em "Visão inicial".
- **Feito por:** Claude Opus 5.5 (dev-m), com ajuste final da orquestradora; revisão do Claude Sonnet 5.5 (revisor)
- **Mesclado:** PR 82 mesclado em 2026-12-14 pela orquestradora (exceção temporária do plano 1.3 a 2.0)

### A-50 · Navegação por assuntos e atalhos de camada
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.3
Em renderLeft, agrupar Economia, Energia, Minerais e chips, Sociedade e política e Marcadores. Manter busca no topo e seleção legível. Preservar blocos e etapas de mineração e refino.
- [x] Cada grupo recolhe e expande por clique, Enter e Espaço, com aria-expanded. A camada atual mantém indicação mesmo com grupo fechado.
- [x] Um link para camada fora da primeira dobra abre o grupo correto e permite localizá-la sem percorrer todos os grupos.
- [x] Aparência fica em Configurações com acesso direto ao tema. Preservar o atalho visível no celular e a preferência atual.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/81
- **Resumo:** O painel de camadas passa a ser organizado por assuntos que abrem e fecham; um link para qualquer camada abre o assunto certo com ela à vista, e a Aparência foi para Configurações com um atalho de tema.
- **Como testar:** Abrir o Atlas em tela larga e abrir e fechar os assuntos (clique, Enter ou Espaço); abrir com `#camada=regime` e ver só Sociedade e política aberto, com a camada à vista; clicar em "Tema: Escuro" no pé do painel; no celular, abrir com `#camada=regime&tela=camadas`.
- **Feito por:** Claude Opus 5.5 (dev-m), com ajustes finais da orquestradora; revisão do Claude Sonnet 5.5 (revisor) em duas passadas
- **Mesclado:** PR 81 mesclado em 2026-12-14 pela orquestradora (exceção temporária do plano 1.3 a 2.0)

### A-61 · Navegação confiável ao mudar a largura
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.3
Reproduzir a falha registrada em Ideias. Conferir prepararCelular, ajustarLargura, mostrarTela e applyHash. Inicializar a navegação antes de consumi-la, sem duplicar eventos.
- [x] Abrir em 1280, estreitar a 375 e navegar para #pais=LB. Perfil e abas funcionam sem TypeError.
- [x] Repetir no sentido inverso, em abertura direta e ao cruzar 900 px várias vezes. Existe uma única barra móvel, sem perda do país.
- [x] Fechar cartão por teclado, confirmar retorno de foco e testar Voltar. Se a falha já tiver sido corrigida, documentar a evidência e evitar patch redundante.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/80
- **Resumo:** a página monta as peças da largura atual (barra de abas, cartão, busca) antes de usá-las, uma vez só, no carregamento e ao ler um link; antes, estreitar a janela e abrir um link em seguida dava erro. Fechar o cartão pelo ✕ ou por Esc devolve o foco à aba atual da barra de baixo.
- **Como testar:** abrir em janela larga, estreitar para a largura de celular e trocar o endereço para `#pais=LB` (abre o Líbano, sem erro); alargar e estreitar várias vezes (uma barra só, país mantido); no celular, fechar o cartão de um país com Esc (foco na aba Globo).
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão, sem achados); a orquestradora reproduziu a falha na `main` e conferiu em 1280, 375, 900, 901 e 844 × 390 px. Não testado em aparelho físico.
- **Mesclado:** PR 80 mesclado em 2026-12-14 pela orquestradora (exceção temporária do plano 1.3 a 2.0)

### A-48 · Tarefa mensal não abre PR de dados duplicado
- **Porte:** P · **Modelo:** Opus 5.5
Correção pedida pelo dono em 2026-12-07 e feita numa sessão em Opus 5.5, por decisão dele. O defeito foi achado pelo Codex na revisão do PR 58 (P-0011): a tarefa `atualizar-dados.yml` só olhava os 100 PRs e issues abertos mais recentes.
- [x] A busca por pedido de dados aberto não depende mais do limite de 100: lê todas as páginas.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/78
- **Resumo:** a atualização do dia 23 procura um pedido de dados aberto em todas as páginas da API do GitHub, com os mesmos filtros de antes (branch `dados/` deste repositório; issue aberta pela própria tarefa). Não foi vista rodando no GitHub Actions: a tarefa só roda no dia 23.
- **Como testar:** ler o passo "Já há um pedido de dados aberto?" no PR; conferir o resumo desse passo no Actions na execução de 23/12/2026.
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão); a orquestradora leu o diff do workflow
- **Aprovado:** PR 78 mesclado em 2026-12-10

### A-47 · Mortes em conflitos por país sem contagem dobrada
- **Porte:** M · **Modelo:** Opus 5.5
Correção pedida pelo dono em 2026-12-07 e feita numa sessão em Opus 5.5, por decisão dele. O defeito foi achado na A-41: o número de mortes por país somava os arquivos mensais de candidatos do UCDP inteiros.
- [x] Tanzânia e Líbano batem com a base do UCDP (conta independente sobre os arquivos brutos, com mais cinco países no PR).
- [x] A fonte e o período continuam visíveis na interface.
- [x] `node atlas/tools/check-data.mjs` passa.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/77
- **Resumo:** cada evento do UCDP conta uma vez só e só dentro dos 12 meses mostrados, com a mesma deduplicação dos 20 conflitos; o Líbano cai de 10.165 para 4.687 mortes e a Tanzânia, de 201 para 1 (sai do perfil e da lista). O número muda em 44 países; Equador, Brasil e Rússia sobem, porque revisões de meses já publicados passam a entrar. A lista dos 20 conflitos não muda.
- **Como testar:** perfil do Líbano, aba Sociedade: "4.687 mortes em 590 eventos registrados"; perfil da Tanzânia sem a seção de violência organizada; camada "Zonas de conflito" → "Ver a lista, por mortes" → "Outras zonas de violência" sem a Tanzânia.
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão); a orquestradora rodou o verificador e conferiu no navegador em 1280 e 375 px (Líbano, Tanzânia e Brasil)
- **Aprovado:** PR 77 mesclado em 2026-12-10

### A-46 · Coleta dos dados recentes mais robusta
- **Porte:** M · **Modelo:** Opus 5.5
Correção pedida pelo dono em 2026-12-07 e feita numa sessão em Opus 5.5, por decisão dele. São três defeitos de `atlas/tools/recentes.mjs` achados pelo Codex nas revisões dos PRs 56 e 58 (P-0010 e P-0011), depois do merge.
- [x] Resposta fora do formato (página de indisponibilidade com status 200, HTML no lugar do CSV) não substitui o cache bom.
- [x] Data bem formada mas inexistente (mês 13) vira erro com país e indicador, em vez de derrubar o verificador.
- [x] A idade do "Mais recente" conta da data da geração; cada indicador guarda a sua data de leitura e o perfil a mostra quando difere das outras.
- [x] `node atlas/tools/check-data.mjs` passa e o perfil de Brasil, EUA, China e Europa continua com os dados.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/76
- **Resumo:** o "Mais recente" do perfil não perde número quando uma fonte devolve página de manutenção, não deixa passar por novo um valor lido há muito tempo e mostra a data de leitura de cada número; o `data.js` não muda. Coleta real com `--refresh` não foi rodada: a próxima é a do dia 23.
- **Como testar:** `node atlas/tools/testar-recentes.mjs` (12 casos, sem rede, todos "ok"); no perfil do Brasil, bloco "Mais recente" com "lido em 05/12/2026".
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão); a orquestradora rodou o teste e o verificador e conferiu no navegador em 1280 px (Brasil, EUA, China e Alemanha)
- **Aprovado:** PR 76 mesclado em 2026-12-10

### A-42 · Conflitos: contexto dos livros no painel
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.2
O dono aprovou, na sessão de curadoria de 2026-12-05, as fontes, a lista de 20 conflitos e os campos de cada ficha. As notas tiradas de 9 livros estão no vault do Obsidian dele (`Geopolitica/Conflitos`), fora do repositório; 13 dos 20 conflitos têm nota. A proposta de formato está na pasta de notas compartilhadas das sessões (`conflitos-formato.md`, seção 4.1).
- [x] Depende de A-39 (PR mesclado na main).
- [x] Arquivo novo `atlas/data/conflitos.json`, editado à mão como o `conceitos.json`, com uma ficha por conflito da lista: nome, tipo, países, códigos do UCDP, partes, raízes (com "desde"), causa, situação com data, recursos, gargalos e minerais ligados (pelos nomes que o Atlas já usa) e leituras (autor, título, ano e capítulo).
- [x] Os textos de causa, raízes e situação são paráfrase própria, de duas ou três frases, a partir das notas do vault. Nenhum trecho de livro entra no repositório. Conflito sem nota fica com o texto vazio e a marca "contexto em preparação", sem preencher de memória.
- [x] `build-data.mjs` leva as fichas para o `data.js` e o verificador confere os campos obrigatórios e os nomes de gargalos e minerais.
- [x] O painel do conflito mostra o contexto, as leituras e os links para os gargalos e minerais ligados.
- [x] Antes do PR, um revisor de outro modelo confere por amostragem as fichas contra as notas do vault.
- [x] Funciona em 1280 e 375 px, sem erro no console.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/75
- **Resumo:** ficha de contexto para os 20 conflitos (causa, raízes, situação segundo o autor e o ano, quem está envolvido, recursos, o que a leitura não cobre) e "Para ler", com botões para gargalos e minerais ligados; Caxemira em preparação.
- **Como testar:** `#conflito=russia-ucrania`, `#conflito=iemen` (botão Bab el-Mandeb), `#conflito=rdc-leste` (botão Cobalto), `#conflito=caxemira`; no celular, Estreito de Taiwan e "Ver contexto e leituras".
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão, duas passadas)
- **Aprovado:** PR 75 mesclado em 2026-12-07

### A-41 · Conflitos: série, partes e manchas no painel
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.2
Leva o resultado da C-13 para o painel do conflito da A-39 e para o globo. A unidade passa a ser a lista de 20 conflitos aprovada pelo dono na sessão de curadoria (16 com combate e 4 tensões), não mais um conflito por país.
- [x] Depende de C-13 (PR mesclado na main).
- [x] Depende de A-39 (PR mesclado na main).
- [x] A coleta da C-13 entra em `build-data.mjs`, com as fontes (UCDP e ACNUR) e as citações em `meta.fontes`, e roda na atualização mensal (A-37) sem passar do tempo da tarefa.
- [x] O painel mostra mortes e mortes de civis em 12 meses, a série por ano (com o ano corrente como preliminar), o início, o que se disputa, as partes com os apoios, e refugiados e deslocados por país, cada número com ano e fonte.
- [x] O globo mostra as manchas de cada conflito (onde se luta) no lugar do ponto único, sem poluir a visão geral, com a animação escolhida na A-39.
- [x] Uma lista "Conflitos", ordenada por mortes, abre o painel de cada um.
- [x] Funciona em 1280 e 375 px, sem erro no console.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/74
- **Resumo:** 20 conflitos (17 com combate e 3 tensões) com painel próprio (mortes e civis em 12 meses, série desde 1989, partes e apoios, disputa, refugiados e deslocados por país), manchas no globo onde se luta e lista por mortes; outras zonas ficam discretas; a violência do governo do Irã contra civis em linha à parte (decisões do dono em 2026-12-06).
- **Como testar:** `#conflito=russia-ucrania`, `#conflito=ira-israel-eua`, `#conflito=sahel` no Verde; lista em "Conflitos" no painel esquerdo (no celular, em Camadas).
- **Feito por:** Fable 5.2 (implementação), Opus 5.5 (revisão, duas passadas); revisão do Codex pedida em P-0015
- **Aprovado:** PR 74 mesclado em 2026-12-07

### A-40 · Rotas: o que passa em cada seta
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.2
Leva o resultado da C-12 para o painel da rota da A-38.
- [x] Depende de C-12 (PR mesclado na main).
- [x] Depende de A-38 (PR mesclado na main).
- [x] A coleta da C-12 entra em `build-data.mjs`, com a fonte em `meta.fontes`, e roda na atualização mensal (A-37) sem passar do tempo da tarefa.
- [x] O painel da rota mostra os cinco maiores grupos de produtos com valor e parte do total, mais "outros", com o ano e a fonte.
- [x] Par sem produto mostra o motivo, sem esconder o valor total.
- [x] O verificador dos dados confere que a soma dos grupos bate com o total do par.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/73
- **Resumo:** o painel da rota mostra os cinco maiores grupos de produtos (valor e parte) mais Outros, com ano e fonte (WITS/UN Comtrade); coleta no gerador com teto de 25 min e proteção do cache; o verificador confere a soma.
- **Como testar:** `#rota=BR-CN` e `#rota=CN-US`; no celular, tocar numa seta.
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão)
- **Aprovado:** PR 73 mesclado em 2026-12-06

### A-45 · Verde clássico de verdade: escalas que mudam com a aparência
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.2
Em 2026-12-06 o dono viu o Verde clássico (A-33) no ar com o PIB aberto e disse que "não tem nada de verde": só o oceano e a terra sem dado mudam, e os países continuam na escala azul do indicador, azul sobre azul. Ele pediu: "pode mudar as escalas de acordo com a cor que a gente escolher, só tem que ficar no padrão dos mapas clássicos, e mudando de acordo com as camadas... só pra ter uma outra opção de cor".
- [x] No Verde clássico, cada tipo de escala ganha uma paleta no padrão dos mapas clássicos (oceano azul, terra em verdes e tons de terra): as sequenciais de um matiz (PIB, PIB per capita, gasto militar e afins) em verdes, do claro ao escuro; as de risco ou intensidade em tons terrosos; as divergentes com dois polos que não sejam azul (por exemplo, marrom ↔ verde-azulado). As categóricas (religião, regime) podem ficar como estão, se tiverem contraste com o oceano novo. O Escuro não muda.
- [x] Tudo que usa a cor da camada acompanha a aparência: globo, legenda, ranking, perfil, comparador e os gráficos das Histórias. Trocar a aparência repinta na hora, sem recarregar.
- [x] As paletas novas passam pelo mesmo critério das atuais: degraus distinguíveis com deuteranopia e protanopia simuladas, e contraste com o oceano e com a cor de "sem dado".
- [x] Funciona em 1280 e 375 px, sem erro no console. O PR traz capturas do Verde com PIB, uma camada divergente (Balança comercial) e uma de risco, ao lado do Escuro.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/72
- **Resumo:** no Verde clássico as escalas das camadas passam a verdes (uma cor), tons de terra (risco) e marrom ↔ verde-azulado (dois polos), sobre o oceano azul; "sem dado" virou cinza claro; o Escuro não muda. Validado para daltonismo.
- **Como testar:** escolher Verde clássico e ver PIB, Balança comercial e Risco; destacar a OTAN; voltar ao Escuro.
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão)
- **Aprovado:** PR 72 mesclado em 2026-12-06

### A-43 · Histórias: texto fluido e gráficos
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.2
Pedido do dono em 2026-12-06: as histórias guiadas (A-30) estão ruins. O texto cita a fonte no meio da frase ("Na classificação do V-Dem: …"), está cheio de ressalvas e não flui; ele quer algo informativo e fluido, "talvez gráficos ou algo do tipo". Hoje são três roteiros em `atlas/data/roteiros/` (gargalos do petróleo, gasto militar, democracia).
- [x] Duas propostas de passo da história, lado a lado no PR, para o dono escolher: o texto e um gráfico pequeno feito com o dado do próprio Atlas (por exemplo, barras comparando os países citados, ou a série histórica da A-29 de um país). Gráfico em SVG puro, com as paletas de `app.js`, sem biblioteca nova. Só a escolhida fica no código.
- [x] Os três roteiros reescritos: frases curtas e encadeadas, que contam um fato por passo e puxam o próximo. Nome da fonte e ano saem da frase e ficam numa linha discreta do passo (ou no fim da história). No máximo uma ressalva por história, curta, no último passo, e só se mudar a leitura do dado.
- [x] Todo número continua vindo do `data.js` (os marcadores `{valor}`), com fonte e ano visíveis. Nenhum dado inventado; texto sem número solto que não venha do Atlas.
- [x] Funciona em 1280 e 375 px, com "reduzir movimento" respeitado, e o controle (voltar, pausar, avançar) continua igual.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/71
- **Resumo:** três histórias reescritas em frases curtas, com fonte e ano numa linha discreta e uma ressalva só no fim; cada passo ganhou um gráfico pequeno com os países citados. Gráfico de barras, escolhido pelo dono em 2026-12-06 (a linha no tempo saiu no commit 9c1439c). Revisão do Codex pedida (P-0014).
- **Como testar:** `#historia=gasto-militar`, `#historia=democracia` e `#historia=gargalos-petroleo`, ou pelo botão Histórias.
- **Feito por:** Fable 5.2 (implementação), Opus 5.5 (revisão), Codex (segunda revisão, pedida)
- **Aprovado:** PR 71 mesclado em 2026-12-06

### A-44 · Aparência: fácil de achar no celular
- **Porte:** P · **Modelo:** Sonnet 5.5 · **Meta:** 1.2
Em 2026-12-06 o dono não achou o seletor de cores (A-33): no celular ele só aparece dentro da aba "Mais".
- [x] No celular, o seletor "Aparência" aparece também no topo da tela "Camadas", onde ficam as escolhas do que o mapa mostra. Continua na tela "Mais".
- [x] No computador nada muda (menu da esquerda, abaixo de "Blocos e alianças").
- [x] Funciona em 375 px, sem erro no console.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/70
- **Resumo:** no celular, o seletor "Aparência" (Escuro / Verde clássico) aparece também no topo da tela Camadas, em sincronia com o da tela Mais; no computador nada muda.
- **Como testar:** no celular, aba Camadas, tocar em "Verde clássico" e conferir o globo e a aba Mais.
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão)
- **Aprovado:** PR 70 mesclado em 2026-12-06

### A-38 · Rotas: tocar na seta e entender o fluxo
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.2
Pedido do dono em 2026-12-05: as setas de comércio "podem ser melhor exploradas, melhor explicadas", e ele quer clicar numa seta e entender o que está sendo exportado ou importado. Este item usa o dado que já existe; os produtos entram na A-40.
- [x] Depende de A-34 (PR mesclado na main).
- [x] Tocar ou clicar numa seta abre um painel da rota: origem → destino, sentido, valor em bens, ano, fonte e a parte que esse fluxo tem nas exportações do país de origem. Valor de espelho aparece marcado.
- [x] A legenda explica o que é a seta (cor de saída e de chegada, espessura proporcional ao valor) e o critério de quais setas aparecem, com base no que a A-34 concluir.
- [x] Seta ausente nunca é apresentada como "não exporta".
- [x] No celular dá para acertar a seta com o dedo; se não der, há uma lista das rotas do país no perfil que abre o mesmo painel.
- [x] Funciona em 1280 e 375 px, sem erro no console.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/68
- **Resumo:** tocar na seta abre o painel da rota (valor em bens, ano, quem declarou, parte nas exportações da origem e por que a seta aparece); "?" na legenda explica as setas; valores da lista de parceiros no perfil abrem a rota. Cada rota ganhou ano, participação (sobre o total WLD do mesmo declarante e ano) e a declaração do exportador.
- **Como testar:** abrir `#rota=CN-US` e `#rota=BR-CN`; parar o giro e clicar numa seta; no celular, aba Comércio do Brasil, tocar no valor de um parceiro.
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão)
- **Aprovado:** PR 68 mesclado em 2026-12-06

### A-39 · Conflitos: marcador, animação e painel do conflito
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.2
Pedido do dono em 2026-12-05: os conflitos estão "muito simples" e "a animação está ruim". Este item usa só o dado que o Atlas já tem (UCDP: tipo, mortes e eventos em 12 meses, díades); a série e os focos vêm na A-41.
- [x] Duas propostas de marcador e animação para as zonas de conflito, no lugar dos anéis que pulsam hoje. A intensidade continua legível, o movimento é calmo e respeita "reduzir movimento". O PR mostra as duas e o dono escolhe; só a escolhida fica no código.
- [x] Tocar ou clicar numa zona abre um painel do conflito, separado do perfil do país: nome, tipo de violência, mortes e eventos em 12 meses com o período e a fonte, e as partes em português.
- [x] As tensões sem combate aberto (curadoria manual) abrem o mesmo painel, com o texto delas e a marca de curadoria.
- [x] O painel leva ao perfil do país e volta para o globo; no celular ele segue o padrão de cartão das outras telas.
- [x] Funciona em 1280 e 375 px, sem erro no console.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/65
- **Resumo:** painel próprio do conflito (mortes e eventos em 12 meses, partes em português, fonte; tensões com a marca de curadoria) e o marcador novo: disco no chão com anel lento só nas guerras (proposta 1, escolhida pelo dono em 2026-12-05; a 2 saiu do código).
- **Como testar:** clicar na Ucrânia, no Sudão e no Estreito de Taiwan, ou abrir `#conflito=UA`, `#conflito=estreito-de-taiwan`; no celular, o cartão leva ao perfil e volta.
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão); remoção da proposta 2 por Sonnet 5.5, revisada pelo Opus 5.5
- **Aprovado:** PR 65 mesclado em 2026-12-06

### A-33 · Cores: seletor de aparência (Escuro e Verde clássico)
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.2
Pedido do dono em 2026-12-05: "vamos pensar em possibilidades antes de tomar decisões... talvez o verde padrão dos mapas seria o ideal mesmo". É um experimento para ele escolher, não a mudança final. Substitui a versão anterior da A-33 (paleta só em Controle da corrupção).
- [x] Três ou quatro opções completas de aparência do globo, cada uma com terra, oceano, contorno de costa e fundo. Uma delas é o verde clássico dos mapas (terra verde, oceano azul). As outras exploram cores por continente e um visual mais neutro, para o indicador aparecer melhor.
- [x] Para cada opção, como fica uma camada sequencial (Controle da corrupção) e uma divergente (saldo comercial), com a legenda. A cor do indicador não pode se confundir com a do oceano nem com a da terra sem dado.
- [x] As opções ficam atrás de um parâmetro de endereço (por exemplo, `?visual=2`), para o dono abrir cada uma no navegador e no celular. Sem o parâmetro, o Atlas continua como hoje.
- [x] Cada opção passa na conferência de daltonismo (deuteranopia e protanopia simuladas) e dá para ler a faixa numa captura de tela do celular.
- [x] O PR traz capturas de cada opção em 1280 e 375 px, com rotas e conflitos ligados, e uma tabela curta de prós e contras. O dono escolhe; aplicar a escolhida e apagar as outras vira item próprio.
- [x] Decisão do dono em 2026-12-05: quem usa escolhe a aparência num seletor, entre "Escuro" (a de hoje, padrão) e "Verde clássico" (a opção 4); a escolha fica no aparelho, e as outras opções e o `?visual=` saem. Feito no mesmo PR, no lugar do item próprio.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/63
- **Resumo:** seletor "Aparência" (Escuro, padrão, e Verde clássico), guardado no aparelho, e a camada "Mapa (sem indicador)" sempre disponível.
- **Como testar:** no menu da esquerda (no celular, aba "Mais"), trocar a aparência e ver o globo mudar na hora; recarregar e ver a escolha mantida; ligar a camada "Mapa (sem indicador)" nas duas.
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão), nas duas etapas
- **Aprovado:** PR 63 mesclado em 2026-12-06

### A-34 · Rotas: auditoria da África e o que cada seta significa
- **Porte:** P · **Modelo:** Sonnet 5.5 · **Meta:** 1.2
É só diagnóstico, sem mudar o desenho das rotas. Uma primeira leitura do `data.js` já mostra o motivo principal: sem país selecionado, o globo desenha só os 60 maiores fluxos bilaterais do mundo. O menor deles é de US$ 62,8 bi, e a maior exportação bilateral de um país africano é de US$ 18,4 bi, então a África nunca aparece nessa visão. Com um país selecionado, os 50 países africanos têm parceiros; 13 deles só pelo que os parceiros declaram (espelho).
- [x] Para 6 países africanos (pelo menos 2 deles com espelho), comparar o dado bruto do WITS em cache, os parceiros no `data.js` e o que o globo desenha. Separar ausência de dado, corte de cobertura, limiar de visualização e erro de desenho.
- [x] Registrar o resultado numa nota em `docs/` dentro do PR: fonte, filtros (seis maiores parceiros por sentido, os 70 maiores fluxos do mundo e 60 deles desenhados) e anos.
- [x] Propor de uma a três opções para a visão geral (por exemplo, os maiores fluxos de cada região), com o efeito no número de setas. Nenhuma é implementada aqui.
- [x] Dizer o que um toque na rota pode mostrar com o dado que existe: origem → destino, sentido, valor, ano e fonte. Produto ou setor só com dado bilateral que sustente a associação. Seta ausente nunca vira "não exporta".
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/62
- **Resumo:** nota em `docs/rotas-auditoria.md`: a África some da visão geral por limiar (o 60º fluxo é de US$ 62,8 bi e o maior africano, de US$ 18,4 bi), quatro falhas de informação na seta e três opções para a visão geral.
- **Como testar:** ler a nota; o resumo do topo tem as conclusões.
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão)
- **Aprovado:** PR 62 mesclado em 2026-12-05

### A-37 · Atualização automática mensal dos dados
- **Porte:** G · **Modelo:** Opus 5.5
Pedido do dono em 2026-12-05 ("segue com a atualização automática mensal dos dados"), saído da ideia de 2026-12-05. Uma vez por mês, uma tarefa do GitHub roda a coleta completa e abre um PR com os números novos para o dono aprovar. Nada entra na `main` sem o merge dele.
- [x] Tarefa do GitHub (`.github/workflows/`) agendada uma vez por mês e também disparável à mão; roda `build-data.mjs --refresh` com o cache guardado entre execuções.
- [x] Antes de abrir o PR, a própria tarefa roda a sintaxe e o `check-data.mjs`; com falha, não abre PR e o erro fica no log.
- [x] Sem mudança nos dados, não abre PR.
- [x] O PR traz, em português e sem termo de código, o que mudou: quantos valores mudaram por indicador, os do Brasil, EUA, China e Alemanha, os períodos novos do "Mais recente" e as fontes que falharam e ficaram com o dado anterior.
- [x] Nunca grava na `main`, nunca mescla sozinha e não abre um segundo PR de dados enquanto houver um aberto.
- [x] Sem chave de API, sem serviço pago e sem dependência nova; permissões mínimas no arquivo da tarefa.
- [x] Se o GitHub não deixar a tarefa abrir PR (configuração do repositório), ela abre uma issue com o link da comparação e o PR explica o ajuste que o dono precisa ligar.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/58
- **Resumo:** tarefa do GitHub que, todo dia 23, roda a coleta completa, confere e abre um PR com o resumo do que mudou; nunca grava na main nem mescla. Precisa do dono ligar "Allow GitHub Actions to create and approve pull requests" para abrir PR em vez de issue.
- **Como testar:** depois do merge, Actions → Atualizar dados → Run workflow, e ver o PR (ou a issue) aberto.
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão), Codex (segunda revisão pedida em P-0011)

### A-36 · Perfil: o dado mais recente no cartão principal
- **Porte:** P · **Modelo:** Sonnet 5.5
- **Aprovada em:** 2026-12-05
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão, correções e conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/57
- **O que faz:** os cartões de inflação, juros, dívida e desemprego mostram o último dado divulgado, com o mês no selo, e o ano fechado embaixo; dívida do Brasil e desemprego da Dinamarca ficam no ano fechado por serem de outra metodologia.

### A-35 · Dados mais recentes no perfil (Brasil, EUA, China e Europa)
- **Porte:** G · **Modelo:** Opus 5.5 · **Meta:** 1.1
- **Aprovada em:** 2026-12-05
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão), Opus 5.5 (conferência das fontes e no navegador); segunda revisão do Codex pedida em P-0010, sem resposta até o merge (o que ela apontar vai para Ideias)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/56
- **O que faz:** bloco "Mais recente" no perfil de 29 países (Brasil, EUA, China e 26 da UE) com juros, inflação, desemprego, PIB e dívida, cada um com período e link da fonte; coleta da C-11 dentro do build-data.mjs, com cache; mapa, ranking e comparador seguem no ano fechado.

### A-32 · Ranking: escolher o indicador no próprio ranking
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.1
- **Aprovada em:** 2026-12-05
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão), Opus 5.5 (conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/54
- **O que faz:** seletor "Ranking de" no topo do ranking (aba Ranking no celular, painel da direita no computador); trocar o ranking não repinta o globo, trocar a camada leva o ranking junto; Religião e Regime pedem uma escolha; a escolha fica no link e sobrevive à troca de aba.

### A-31 · Minerais críticos e semicondutores
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.0
- **Aprovada em:** 2026-12-05
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão), Opus 5.5 (conferência das fontes e no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/52
- **O que faz:** grupo "Minerais críticos e chips" nas camadas (lítio, cobalto, níquel, cobre, grafita, terras raras e gálio, com seletor Mineração/Refino, mais fabricação de chips), país fora da lista da fonte em cinza próprio, e seção no perfil com as etapas em que o país está entre os maiores. Dados da C-10 conferidos por amostragem (tabela no PR).

### A-29 · Série histórica no perfil
- **Porte:** G · **Modelo:** Opus 5.5 · **Meta:** 1.0
- **Aprovada em:** 2026-12-05
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão), Opus 5.5 (conferência no navegador); revisão do Codex pedida pela caixa (P-0007), sem resposta até o merge: o que proceder vai para Ideias
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/51
- **O que faz:** seção "Evolução desde 2000" no perfil, com gráficos pequenos de PIB, PIB per capita, inflação, dívida, desemprego e gasto militar (% do PIB); ano e valor no mouse, no dedo e no teclado; só anos realizados, último ponto igual ao cartão.

### A-28 · Indicadores macro
- **Porte:** G · **Modelo:** Opus 5.5 · **Meta:** 1.0
- **Aprovada em:** 2026-12-03
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão), Opus 5.5 (conferência no navegador), Codex (segunda revisão: três achados, corrigidos no PR)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/48
- **O que faz:** quatro camadas novas no grupo Economia (inflação, taxa básica de juros, dívida pública e desemprego), com seção "Macroeconomia" no perfil, linhas no comparador e "?" de cada uma; FMI WEO só com ano realizado, juros do BIS/BCE/FMI. As três decisões do PR (desemprego do FMI, juros de dezembro, limites das faixas) ficaram como propostas.

### A-30 · Histórias guiadas
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.0
- **Aprovada em:** 2026-12-03
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão), Opus 5.5 (conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/49
- **O que faz:** botão "Histórias" (barra de cima no computador, Mais no celular) com três histórias guiadas (gargalos do petróleo, gasto militar, democracia), valores do data.js e link `#historia=<nome>`.

### A-24 · Celular: letra e toque mínimos
- **Porte:** P · **Modelo:** Sonnet 5.5 · **Meta:** 1.0
- **Aprovada em:** 2026-12-03
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão), Opus 5.5 (conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/47
- **O que faz:** no celular, nenhum texto fica abaixo de 12 px, as explicações ficam em 15 px e todo botão, aba e link de fonte tem área de toque de 44 px; no computador nada muda.

### A-26 · Celular: marcadores no globo pequeno
- **Aprovada em:** 2026-12-02
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão), Sonnet 5.5 (conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/44
- **O que faz:** no celular o globo abre só com as zonas de conflito ligadas; rotas de comércio e gargalos se ligam na tela Camadas. No computador os três continuam ligados.

### A-22 · Celular: ranking em tela inteira
- **Aprovada em:** 2026-12-02
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão), Sonnet 5.5 (conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/43
- **O que faz:** no celular, a tela Ranking usa a tela toda: cabeçalho fixo com camada, fonte e contagem, linhas de 48 px sem nome cortado e o voltar devolve a rolagem.

### A-23 · Celular: comparador em tabela
- **Aprovada em:** 2026-12-02
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão), Sonnet 5.5 (conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/45
- **O que faz:** no celular, o comparador vira uma tabela de uma linha por indicador, com cabeçalho fixo dos dois países e "Trocar país" abrindo uma busca no lugar da lista de 172 países.

### A-21 · Celular: página do país com abas
- **Aprovada em:** 2026-12-02
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão e conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/42
- **O que faz:** no celular, a página do país ganha abas (Resumo, Política, Energia, Comércio, Sociedade, Comparar) com cabeçalho fixo, e o link guarda a aba aberta.

### A-20 · Celular: cartão do país sobre o globo
- **Aprovada em:** 2026-12-02
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão e conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/41
- **O que faz:** no celular, tocar num país mostra um cartão curto acima da barra, sem tirar o globo da tela; o perfil completo fica em "Ver o perfil completo".

### A-19 · Celular: tela de camadas em cartões
- **Aprovada em:** 2026-12-02
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão e conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/39
- **O que faz:** no celular, a tela Camadas vira cartões em duas colunas com a faixa de cores da escala de cada camada, e os marcadores ganham chaves de ligar e desligar.

### A-27 · Toque no país abre na primeira vez
- **Aprovada em:** 2026-12-02
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão e conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/38
- **O que faz:** tocar ou clicar num país do globo abre esse país na primeira vez, inclusive os pequenos, e o que abre é o país sob o dedo, não o último do mouse.

### A-17 · Ícone e imagem de compartilhamento
- **Aprovada em:** 2026-12-02
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão), Sonnet 5.5 (conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/36
- **O que faz:** o Atlas ganha ícone na aba e na tela inicial, o link colado em redes mostra uma imagem com o título e o cartão de país usa um fundo com textura.

### A-06 · Blocos e alianças
- **Aprovada em:** 2026-12-02
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão e conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/31
- **O que faz:** seletor de bloco (OTAN, UE, BRICS, G7, G20, OPEP+, Mercosul, ASEAN) que destaca os membros no globo e mostra a soma de PIB e população e a fatia do mundo; o perfil do país lista os blocos dele.

### A-25 · Cartão pelo compartilhar do aparelho
- **Aprovada em:** 2026-12-02
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão), Sonnet 5.5 (conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/30
- **O que faz:** no celular, "Gerar cartão" abre a folha de compartilhar do aparelho com a imagem do país; no computador continua baixando o arquivo.

### A-16 · Explicações dos demais indicadores
- **Aprovada em:** 2026-11-30
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão), Fable 5.2 (conferência das fontes, correções e conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/17
- **O que faz:** o botão "?" passa a existir também em economia, comércio, energia, conflitos, religião e gasto militar, no perfil e na legenda, com os 15 textos da C-03 conferidos.

### A-13 · Corrupção e Estado de direito
- **Aprovada em:** 2026-11-30
- **Feito por:** Fable 5.2 (implementação e conferência no navegador), Opus 5.5 (revisão)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/15
- **O que faz:** controle da corrupção, Estado de direito e eficácia do governo (nota de 0 a 100 do Banco Mundial) aparecem no perfil e no comparador, e a corrupção ganha uma camada com ranking.

### A-10 · Funcionar sem internet
- **Aprovada em:** 2026-11-30
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão), Fable 5.2 (conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/10
- **O que faz:** as bibliotecas, o contorno dos países e a imagem de fundo ficam em `atlas/vendor/`, e o Atlas abre e funciona sem rede; só as bandeiras continuam vindo de fora.

### A-12 · Regime político e democracia
- **Aprovada em:** 2026-11-30
- **Feito por:** Fable 5.2 (implementação e conferência no navegador), Opus 5.5 (revisão)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/9
- **O que faz:** duas camadas novas dizem se o país é democracia ou autocracia (regime em quatro categorias e índice de democracia eleitoral, do V-Dem, em 163 países); os dois também aparecem no perfil e no comparador.

### A-09 · Modo apresentação
- **Aprovada em:** 2026-11-30
- **Feito por:** Opus 5.5 (implementação), Fable 5.2 (revisão)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/7
- **O que faz:** o botão "Apresentar" (ou a tecla P) percorre sozinho um roteiro de países e camadas, sem os painéis e com o texto em letra grande, para gravar vídeo.

### A-11 · Explicações dos indicadores políticos
- **Aprovada em:** 2026-11-30
- **Feito por:** Fable 5.2 (implementação), Opus 5.5 (revisão)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/6
- **O que faz:** um botão "?" ao lado de cada indicador político abre uma explicação curta (o que mede, como ler, limites e fonte), e o perfil diz de onde vem e de quando é a posição no espectro político.

### A-08 · Cartão para redes sociais
- **Aprovada em:** 2026-11-30
- **Feito por:** Opus 5.5 (implementação), Fable 5.2 (revisão)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/5
- **O que faz:** o botão "Gerar cartão", no fim do perfil, baixa uma imagem de 1080 × 1350 do país, pronta para postar.

### A-07 · Camada de gasto militar
- **Aprovada em:** 2026-11-30
- **Feito por:** Fable 5.2 (implementação), Opus 5.5 (revisão)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/3
- **O que faz:** duas camadas novas mostram o gasto militar de cada país, em dólares e como parte do PIB, com dados do SIPRI em 149 países; o número também aparece no perfil e no comparador.

### A-05 · Busca melhor
- **Aprovada em:** 2026-11-30
- **Feito por:** Opus 5.5 (implementação), Fable 5.2 (revisão)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/2
- **O que faz:** a busca tem uma lista de sugestões própria, com bandeira, que acha por trecho do nome, sem acento, e pelo código do país.

### A-04 · Ranking completo
- **Aprovada em:** 2026-11-30
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/1
- **O que faz:** o botão "Ver todos" abre a lista inteira da camada, e o perfil mostra a posição do país na camada atual.

### A-03 · Layout de celular
- **Aprovada em:** 2026-11-29
- **Feito por:** Fable 5.2
- **O que faz:** abaixo de 900 px o topo vira uma linha com o botão "Camadas", o perfil do país vira uma folha inferior que recolhe, a legenda fica compacta e a câmera se ajusta para tela em pé.

### A-02 · Link compartilhável
- **Aprovada em:** 2026-11-29
- **Feito por:** Fable 5.2
- **O que faz:** a URL guarda país, camada, aba, comparação e marcadores; voltar e avançar do navegador funcionam.

### A-01 · Verificador dos dados
- **Aprovada em:** 2026-11-29
- **Feito por:** Fable 5.2
- **O que faz:** `node atlas/tools/check-data.mjs` confere os dados e falha se houver erro.
