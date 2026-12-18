# C-48 · Jogo: arte final da Lia no traço 1, com o porto

**Tipo:** desenho e geração de imagem. Só cria arquivos novos; não altera o tocador, a página do jogo nem os dados.
**Branch:** `codex/c-48-arte-final-da-lia`
**Meta:** Jogo, etapa 2 (o formato do jogo).
**Ordem:** só começa com a C-47 na `main` (PR 131, mesclado em 2026-12-18).
**Depois desta:** o Claude monta a lição curta e a abertura da cena com esta arte (A-98), e o dono joga (o "momento 3" do plano).

## Contexto

Na C-47 você entregou a Lia em três traços. O dono escolheu o **traço 1** (serigrafia editorial) em 2026-12-18, com as palavras "Aprova, traço 1". É o traço que combina com o Rumo de hoje, então a arte do Rumo que já existe **não muda**.

A revisão da C-47 deixou quatro observações, que esta tarefa resolve:

1. A "preocupada" mudava só sobrancelha e boca e lia como "séria". No celular, expressão que muda só o rosto parece igual à outra.
2. No recorte de celular os personagens ocupavam cerca de um quinto da altura: pequenos demais para uma tela de 375 px.
3. O morro ao fundo lembrava o Pão de Açúcar e punha o porto no Rio. O roteiro aprovado não diz qual porto é: fala só em "o porto".
4. O Rumo só tem arte de busto; a cena precisa dele de corpo inteiro.

Como a arte vai ser usada (isso define os formatos):

- **Nas lições**, o tocador (`atlas/lab/unidade/`) mostra quem fala num quadrado de **68 px** ao lado do balão (120 px na tela de fim). Hoje usa os bustos do Rumo em `atlas/jogo/img/guia-<pose>-128.png` e, para a Lia, uma caixa cinza escrito "arte provisória". A Lia precisa de bustos no mesmo enquadramento dos do Rumo.
- **Na cena** ("Um recado para o porto"), o palco de cima da tela (375 × 340 px no celular, 518 × 336 px no computador) mostra o porto com os dois personagens de corpo inteiro; a fala aparece embaixo, no balão, com o busto de quem fala.

Leia antes de começar: `codex/entregas/C-47-relatorio.md` (o conceito da Lia, a tabela de expressões e os pedidos de geração do traço 1), `codex/entregas/C-47-alternativas/traco-1-*.png` e `traco-1-cena.webp` (a referência do traço), `codex/entregas/C-32-guia-de-estilo.md` e os bustos do Rumo em `atlas/jogo/img/guia-*.png`.

## O que fazer

Tudo no traço 1, usando como referência as imagens do traço 1 da C-47 e os bustos do Rumo. Geração só pelo gerador de imagens do próprio Codex (nunca por API nem por outro serviço).

### 1. A Lia em busto, cinco expressões

As cinco expressões que o seu relatório da C-47 tirou do roteiro: **neutra, atenta, investigando, preocupada e satisfeita**.

- `atlas/lab/unidade/arte/lia-<expressao>.png`, 512 × 512, fundo transparente (`lia-neutra.png`, `lia-atenta.png`, `lia-investigando.png`, `lia-preocupada.png`, `lia-satisfeita.png`).
- Mesmo enquadramento dos bustos do Rumo: cabeça e ombros, com a gola do colete à vista, a cabeça ocupando a mesma proporção do quadro que a dele. Os dois aparecem um depois do outro no mesmo quadrado e não podem "pular" de tamanho.
- Cada expressão muda **a postura além do rosto**: inclinação da cabeça, ombros, orelhas, e a mão ou a prancheta quando couber no quadro. O teste é este: reduzidas a 68 px, lado a lado, as cinco têm de ser distinguíveis sem ler a legenda.
- Entre as cinco, o personagem é o mesmo: cor do pelo, colete azul-petróleo com duas faixas claras, camisa creme, proporção do focinho. Diga com franqueza onde mudou.

### 2. O Rumo, uma expressão que falta

O seu relatório apontou que falta ao Rumo o **palpite confiante** (tela B.2 do roteiro: ele arrisca a conclusão).

- `atlas/lab/unidade/arte/rumo-palpite.png`, 512 × 512, fundo transparente, no traço e no enquadramento de `atlas/jogo/img/guia-neutro.png`. Tem de parecer da mesma série dos cinco que já existem.
- Não altere nenhum arquivo de `atlas/jogo/img/`.

### 3. Os dois de corpo inteiro

Uma pose de cada, para ficarem de pé no cais:

- `atlas/lab/unidade/arte/lia-corpo.png`, 512 × 768, fundo transparente: a Lia de pé, com a prancheta, virada de leve para a direita (para o Rumo).
- `atlas/lab/unidade/arte/rumo-corpo.png`, 512 × 768, fundo transparente: o Rumo de corpo inteiro, pousado, virado de leve para a esquerda (para a Lia). Sem o cabeço de amarração dentro do arquivo: o que ele pisa vem do cenário.
- Os dois na mesma escala: postos lado a lado na mesma linha de chão, a diferença de altura entre eles é a que você quer que apareça na cena. Diga no relatório qual é.

### 4. O porto, sem personagens

- `atlas/lab/unidade/arte/porto.webp`, 1280 × 960: cais, navio-tanque ao fundo, tanques ou contêineres, céu de dia. **Sem a Lia e sem o Rumo** (eles entram por cima, pelo tocador).
- **Porto brasileiro genérico**: nenhum morro, monumento, ponte ou linha de prédios que identifique uma cidade. O roteiro aprovado não diz qual porto é.
- O chão do cais ocupa a metade de baixo do quadro, liso e escuro o bastante para os personagens se destacarem. Navio e tanques ficam dentro dos 60% centrais da largura, porque o tocador corta os lados no celular.
- Por script, a partir dessa imagem: `atlas/lab/unidade/arte/porto-celular.webp`, 750 × 680, o recorte central. Não é uma segunda geração.

### 5. Versões pequenas, por script

De cada busto (os cinco da Lia e o do Rumo), `…-128.png`, 128 × 128, reduzido por script com filtro de boa qualidade, como a C-37 fez com os do Rumo. Sem nova geração.

### 6. Prancha para o dono olhar

`codex/entregas/C-48-prancha.md`, curta, para ler no celular:

- os cinco bustos da Lia e os seis do Rumo (os cinco de hoje e o novo) lado a lado;
- uma montagem `codex/entregas/C-48-montagem.webp` (750 × 680, feita por script, não gerada) com o recorte de celular do porto, a Lia e o Rumo de corpo inteiro no cais, na escala que você propõe, deixando livre o quinto de baixo;
- uma tira `codex/entregas/C-48-tira-68.png` (por script) com os onze bustos reduzidos a 68 px sobre o fundo escuro do tocador (`#0b101a`), que é como o jogador vê.

## Regras desta tarefa

- Sem marca, logotipo, personagem ou traço reconhecível de terceiros. Nada de bandeira, soldado, arma, uniforme militar ou rosto de pessoa real. Nenhum nome de empresa em navio, contêiner, tanque ou placa.
- Sem texto gerado pela IA dentro das imagens. A prancheta da Lia fica lisa.
- Limites de peso: PNG de 512 px abaixo de 300 kB; PNG de 128 px abaixo de 40 kB; `lia-corpo.png` e `rumo-corpo.png` abaixo de 400 kB; cada WebP abaixo de 250 kB. Confira dimensões, transparência (os quatro cantos com alfa 0 nos PNG) e peso por script, e ponha a tabela no relatório.
- Nada de gasto: sem chave de API, sem crédito extra, sem serviço pago. Se o gerador do plano não der conta de tudo, ou se não conseguir manter o personagem igual, entregue o que ficou bom, deixe o PR em rascunho e diga o que falta. Imagem fraca não entra só para completar a lista.
- Não refaça imagem que já está na branch.
- Não mexa em nenhum arquivo que já existe em `atlas/`. A ligação da arte com o tocador é do Claude (A-98).

## Arquivos que você pode criar ou alterar

Só estes, todos novos:

- `atlas/lab/unidade/arte/lia-neutra.png`, `lia-atenta.png`, `lia-investigando.png`, `lia-preocupada.png`, `lia-satisfeita.png` e as cinco `-128.png`
- `atlas/lab/unidade/arte/rumo-palpite.png` e `rumo-palpite-128.png`
- `atlas/lab/unidade/arte/lia-corpo.png` e `rumo-corpo.png`
- `atlas/lab/unidade/arte/porto.webp` e `porto-celular.webp`
- `atlas/lab/unidade/arte/LEIAME.md` (o que é cada arquivo, dimensões, como foi feito e a regra de uso: arte gerada no chat do Codex para este projeto)
- `codex/entregas/C-48-prancha.md`, `C-48-montagem.webp`, `C-48-tira-68.png`
- `codex/entregas/C-48-conferir.mjs` (dimensões, transparência e peso) e `codex/entregas/C-48-montar.mjs` ou equivalente (reduções, recorte, montagem e tira; diga no relatório com que ferramenta rodou)
- `codex/entregas/C-48-relatorio.md`

## O que entregar no relatório

- A lista dos arquivos com dimensões e peso em kB, saída do script.
- O pedido (prompt) usado em cada imagem e quantas tentativas cada uma levou.
- Onde a Lia mudou de uma expressão para a outra (cor, proporção, detalhe), dito com franqueza, e onde o `rumo-palpite` difere dos cinco bustos de hoje.
- A escala proposta entre a Lia e o Rumo na cena e onde fica a linha de chão no `porto.webp` (em porcentagem da altura), para o tocador posicionar os dois.
- Qual expressão da Lia serve a cada momento do tocador: fala comum, pergunta, acerto, erro e fim da parte (os equivalentes de `neutro`, `pensando`, `certo`, `errado` e `comemora` do Rumo).
- O que ficou de fora e por quê.

## Pronto quando

- [ ] Os cinco bustos da Lia existem em 512 px e em 128 px, com fundo transparente, no enquadramento dos bustos do Rumo.
- [ ] Na tira de 68 px, as cinco expressões da Lia se distinguem uma da outra e a Lia e o Rumo têm o mesmo tamanho de cabeça.
- [ ] `rumo-palpite.png` existe em 512 px e em 128 px e parece da mesma série dos cinco bustos de hoje.
- [ ] `lia-corpo.png` e `rumo-corpo.png` existem, na mesma escala, com fundo transparente.
- [ ] `porto.webp` e `porto-celular.webp` existem, sem personagens e sem nada que identifique uma cidade.
- [ ] `node codex/entregas/C-48-conferir.mjs` termina com "OK: nenhum erro".
- [ ] `codex/entregas/C-48-prancha.md` mostra os bustos, a montagem da cena e a tira de 68 px.
- [ ] Nenhuma imagem tem texto, marca, bandeira ou rosto de pessoa real.
- [ ] `git diff --stat main` só mostra arquivos novos em `atlas/lab/unidade/arte/` e em `codex/entregas/` desta tarefa.
- [ ] `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] PR aberto com o título `C-48 · Jogo: arte final da Lia no traço 1, com o porto`, no formato do `AGENTS.md`, e aviso na caixa de pedidos.
