# C-52 · Jogo: arte das cenas (cenários, poses do Rumo, a Lia em ação e quadros para animar)

**Tipo:** desenho e geração de imagem. Só cria arquivos novos; não altera o tocador, as unidades nem os dados.
**Branch:** `codex/c-52-arte-das-cenas`
**Meta:** Jogo, etapa 2 (o formato do jogo).
**Ordem:** pode começar já. Não depende de nenhuma tarefa aberta.
**Depois desta:** o Claude põe a arte no palco das cenas e faz o movimento em código no tocador (item `A-xx`, que só entra depois deste PR na `main`).

## Contexto

Em 2026-12-22 o dono jogou a unidade 1 da trilha do petróleo no celular e disse: "acho que vamos demandar pro gpt mais animações ou imagens, principalmente dos personagens... as cenas precisam ficar mais animadas e interessantes". No questionário do mesmo dia, à pergunta "O que pedir primeiro ao GPT (chat do Codex) em arte dos personagens?", marcou as quatro opções: cenários das cenas, mais poses do Rumo, a Lia em ação e quadros para animar. Como marcou todas, a ordem abaixo é proposta da orquestradora.

O que existe hoje:

- **Lia**: cinco bustos (`atlas/lab/unidade/arte/lia-neutra.png`, `lia-atenta.png`, `lia-investigando.png`, `lia-preocupada.png`, `lia-satisfeita.png`) e um corpo inteiro (`lia-corpo.png`).
- **Rumo**: seis bustos (`atlas/jogo/img/guia-neutro.png`, `guia-pensando.png`, `guia-certo.png`, `guia-errado.png`, `guia-comemora.png` e `atlas/lab/unidade/arte/rumo-palpite.png`) e um corpo inteiro (`rumo-corpo.png`).
- **Cenário**: um só, `porto.webp`, com o recorte `porto-celular.webp`.

O que falta, visto na unidade 1: a cena "dois navios e um cais" fala de um cais, de um navio que veio buscar petróleo bruto, de outro que traz diesel e de caminhões em fila, e nada disso aparece. O palco mostra um mapa parado. Os personagens têm uma pose de corpo inteiro cada e não reagem.

Como a arte vai ser usada (isso define os formatos):

- O palco da cena, em cima da tela, mede 375 × 340 px no celular e 518 × 336 px no computador. O cenário fica ao fundo; os personagens e os objetos entram por cima, como peças separadas, e é o tocador que os move (um navio que chega, a Lia que aponta). Por isso **cenário, personagem e objeto são arquivos separados**: nada de navio ou personagem pintado dentro do cenário, salvo onde esta tarefa disser.
- No celular do dono (Samsung Internet com tema escuro) só imagem e canvas saem com as cores certas. Nada de SVG.
- O balão de fala mostra o busto de quem fala num quadrado de 68 px.

Leia antes de começar: `codex/C-48-arte-final-da-lia.md` e `codex/entregas/C-48-relatorio.md` (o traço, os pedidos de geração que funcionaram, a escala entre a Lia e o Rumo e a linha de chão do porto), `atlas/lab/unidade/arte/LEIAME.md` e a cena da unidade 1 em `atlas/lab/unidade/unidades/petroleo-u1-fable.json` (campo `cena`).

## O que fazer

Tudo no traço 1 (o da C-48), usando como referência as imagens que já estão em `atlas/lab/unidade/arte/` e os bustos do Rumo. Geração só pelo gerador de imagens do próprio Codex (nunca por API nem por outro serviço).

A tarefa tem quatro lotes, nesta ordem. Entregue em lotes: abra o PR em rascunho com o lote 1 e vá acrescentando. Se o limite do plano acabar no meio, o que está pronto vale, desde que o relatório diga o que falta.

### Lote 1. Cenários e objetos das cenas

Cenários, 1280 × 960, WebP, sem personagens:

- `cais-vazio.webp`: o mesmo porto genérico da C-48, visto do cais, **sem navio**. A metade de baixo é o chão do cais; no meio, uma faixa de mar livre, larga o bastante para dois navios entrarem um depois do outro; ao fundo, tanques e guindastes.
- `refinaria.webp`: uma refinaria de dia, com torres, tubos e tanques, vista do chão. Genérica: nada que identifique uma refinaria real.
- `patio-caminhoes.webp`: o pátio do porto com o chão livre na metade de baixo, onde os caminhões-tanque entram como peças.

Para cada cenário, por script, o recorte central de celular (750 × 680): `cais-vazio-celular.webp`, `refinaria-celular.webp`, `patio-caminhoes-celular.webp`. O que importa do cenário fica dentro dos 60% centrais da largura.

Objetos, PNG com fundo transparente, vistos de lado, na mesma luz dos cenários:

- `navio-tanque-a.png` e `navio-tanque-b.png`, 1024 × 512: dois navios-tanque que se distinguem de longe pela cor do casco (um deles é o que traz diesel, o outro o que leva petróleo bruto). Sem nome, bandeira nem marca.
- `caminhao-tanque.png`, 768 × 384: um caminhão-tanque de lado, sem marca.

### Lote 2. Mais poses do Rumo

Bustos, 512 × 512, fundo transparente, no enquadramento de `atlas/jogo/img/guia-neutro.png`, mais a versão `-128.png` por script:

- `rumo-surpreso.png` e `rumo-apontando.png` (a asa aponta para o lado, para fora do quadro).

Corpo inteiro, 512 × 768, fundo transparente, na escala de `rumo-corpo.png`:

- `rumo-corpo-apontando.png`, `rumo-corpo-surpreso.png`, `rumo-corpo-comemorando.png` e `rumo-corpo-pensando.png`.

Não altere nenhum arquivo de `atlas/jogo/img/` nem os que já estão em `atlas/lab/unidade/arte/`.

### Lote 3. A Lia em ação

Corpo inteiro, 512 × 768, fundo transparente, na escala de `lia-corpo.png`, fazendo coisas da cena:

- `lia-corpo-apontando.png` (aponta para o mar, para o navio),
- `lia-corpo-anotando.png` (escreve na prancheta, que continua lisa),
- `lia-corpo-sinalizando.png` (braço erguido, chamando o navio para encostar),
- `lia-corpo-preocupada.png` (olha a fila de caminhões),
- `lia-corpo-comemorando.png`.

O personagem é o mesmo das cinco expressões: cor do pelo, colete azul-petróleo com duas faixas claras, camisa creme. A pose muda o corpo inteiro, não só o rosto: reduzidas a 120 px de altura, lado a lado, as cinco têm de ser distinguíveis.

### Lote 4. Quadros para animar

Dois ou três quadros por movimento, para o tocador trocar um pelo outro. O que vale aqui é o **registro**: de um quadro para o outro, só muda a parte que se mexe; o resto do personagem fica no mesmo lugar, ponto por ponto. Parta da imagem-base e peça ao gerador para editar só a região, em vez de gerar de novo.

- Piscar, em busto: `lia-neutra-pisca.png` e `rumo-neutro-pisca.png` (os olhos fechados; a base é `lia-neutra.png` e uma cópia de `guia-neutro.png`, que você entrega como `rumo-neutro.png` sem mexer no original).
- Reação ao acerto, em busto, dois quadros de cada: `lia-acerto-1.png`, `lia-acerto-2.png`, `rumo-acerto-1.png`, `rumo-acerto-2.png`.
- Reação ao erro, em busto, dois quadros de cada: `lia-erro-1.png`, `lia-erro-2.png`, `rumo-erro-1.png`, `rumo-erro-2.png`.

Todos em 512 × 512, com a versão `-128.png` por script. Confira o registro por script: fora da região que se mexe, a diferença entre os quadros de um mesmo movimento fica abaixo de um limite que você define e declara no relatório. Se o gerador não mantiver o registro, entregue o que ficou bom e diga com franqueza o que não deu.

### Prancha para o dono olhar

`codex/entregas/C-52-prancha.md`, curta, para ler no celular, com as imagens montadas por script (não geradas):

- `C-52-montagem-cais.webp` (750 × 680): o recorte de celular do `cais-vazio`, os dois navios no mar, a Lia sinalizando e o Rumo apontando no cais, na escala proposta.
- `C-52-montagem-refinaria.webp` e `C-52-montagem-patio.webp`, no mesmo molde.
- `C-52-tira-poses.png`: todas as poses de corpo inteiro (as novas e as duas de hoje) lado a lado, a 120 px de altura, sobre o fundo escuro do tocador (`#0d111a`).
- `C-52-tira-quadros.png`: os quadros de cada movimento lado a lado, a 68 px.

## Regras desta tarefa

- Sem marca, logotipo, personagem ou traço reconhecível de terceiros. Nada de bandeira, soldado, arma, uniforme militar ou rosto de pessoa real. Nenhum nome de empresa em navio, caminhão, tanque ou placa.
- Sem texto gerado pela IA dentro das imagens.
- Limites de peso: PNG de 512 × 512 abaixo de 300 kB; PNG de 128 px abaixo de 40 kB; corpo inteiro abaixo de 400 kB; navios abaixo de 500 kB; caminhão abaixo de 300 kB; cada WebP abaixo de 250 kB. Confira dimensões, transparência (os quatro cantos com alfa 0 nos PNG) e peso por script, e ponha a tabela no relatório.
- Nada de gasto: sem chave de API, sem crédito extra, sem serviço pago. Se o gerador do plano não der conta de tudo, ou se não conseguir manter o personagem igual, entregue o que ficou bom, deixe o PR em rascunho e diga o que falta. Imagem fraca não entra só para completar a lista.
- Não refaça imagem que já está na branch.
- Não mexa em nenhum arquivo que já existe em `atlas/`, salvo `atlas/lab/unidade/arte/LEIAME.md`, que você atualiza com os arquivos novos. A ligação da arte com o tocador é do Claude.

## Arquivos que você pode criar ou alterar

- Novos, em `atlas/lab/unidade/arte/`: os cenários e recortes do lote 1, os três objetos, as poses dos lotes 2 e 3 e os quadros do lote 4, com os nomes desta tarefa.
- `atlas/lab/unidade/arte/LEIAME.md`: só acrescentar o que é cada arquivo novo, dimensões, a linha de chão de cada cenário e a escala dos objetos.
- `codex/entregas/C-52-prancha.md`, as três montagens e as duas tiras.
- `codex/entregas/C-52-conferir.mjs` (dimensões, transparência, peso e registro dos quadros) e `codex/entregas/C-52-montar.mjs` ou equivalente (reduções, recortes, montagens e tiras; diga no relatório com que ferramenta rodou).
- `codex/entregas/C-52-relatorio.md`.

## O que entregar no relatório

- A lista dos arquivos com dimensões e peso em kB, saída do script, lote por lote.
- O pedido (prompt) usado em cada imagem e quantas tentativas cada uma levou.
- Onde a Lia e o Rumo mudaram de uma pose para a outra (cor, proporção, detalhe), dito com franqueza.
- Para cada cenário: onde fica a linha de chão e a faixa de mar ou de pátio livre (em porcentagem da altura e da largura), e a escala proposta dos navios, do caminhão e dos personagens sobre ele, para o tocador posicionar as peças.
- Que pose ou quadro serve a cada momento do tocador: fala comum, pergunta, decisão da Lia, acerto, erro e fim da parte.
- O resultado da conferência de registro dos quadros, com o limite usado.
- O que ficou de fora e por quê.

## Pronto quando

- [ ] Lote 1: os três cenários existem em 1280 × 960 e no recorte de celular, sem personagens e sem nada que identifique um lugar real; os dois navios e o caminhão existem com fundo transparente e se distinguem de longe.
- [ ] Lote 2: os dois bustos novos do Rumo (512 px e 128 px) e as quatro poses de corpo inteiro existem e parecem da mesma série dos que já existem.
- [ ] Lote 3: as cinco poses de corpo inteiro da Lia existem, na escala de `lia-corpo.png`, e se distinguem a 120 px de altura.
- [ ] Lote 4: os quadros de piscar, acerto e erro existem para a Lia e para o Rumo, com o registro conferido por script, ou o relatório diz quais não deram.
- [ ] `node codex/entregas/C-52-conferir.mjs` termina com "OK: nenhum erro".
- [ ] `codex/entregas/C-52-prancha.md` mostra as montagens e as tiras.
- [ ] Nenhuma imagem tem texto, marca, bandeira ou rosto de pessoa real.
- [ ] `git diff --stat main` só mostra arquivos novos em `atlas/lab/unidade/arte/` e em `codex/entregas/` desta tarefa, mais o `LEIAME.md` da arte.
- [ ] `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] PR aberto com o título `C-52 · Jogo: arte das cenas`, no formato do `AGENTS.md`, e aviso na caixa de pedidos. Enquanto faltar lote, o PR fica em rascunho.
