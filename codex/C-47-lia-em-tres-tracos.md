# C-47 · Jogo: a Lia em três traços, com o Rumo e o porto

**Tipo:** desenho e geração de imagem. Não altera o aplicativo, a página do jogo, o laboratório nem os dados.
**Branch:** `codex/c-47-lia-em-tres-tracos`
**Meta:** Jogo, etapa 2 (o formato do jogo).
**Ordem:** só começa com a C-41 na `main` (o dono lê o roteiro antes de qualquer arte: é o "momento 1" do plano). Vem depois da C-46; se a C-46 ainda não estiver pronta, pode começar assim mesmo, usando só o roteiro.
**Depois desta:** o dono escolhe um dos três traços (o "momento 2" do plano). Uma tarefa seguinte produz o conjunto completo no traço escolhido, e o Claude monta a lição e a abertura da cena (A-98).

## Contexto

O plano do jogo, no topo do `BACKLOG.md`, tem dois personagens: o **Rumo**, o tucano que já existe e que dá o palpite errado que quase todo mundo daria, e a **Lia**, uma capivara que trabalha no porto e tem um problema para resolver. Na unidade de Ormuz, a Lia precisa explicar no porto por que o diesel subiu.

O Rumo já tem arte: `atlas/jogo/img/guia-neutro.png`, `guia-certo.png`, `guia-errado.png`, `guia-pensando.png`, `guia-comemora.png` e `guia-rosto-96.png`, feitas na C-32, com o guia de estilo em `codex/entregas/C-32-guia-de-estilo.md`. Entre as alternativas daquela tarefa há uma capivara (`codex/entregas/C-32-alternativas/capivara.png`), que pode ser o ponto de partida de um dos traços.

A Lia ainda não existe. O dono escolhe o traço dela entre três opções, vendo cada uma **ao lado do Rumo e dentro de uma cena**, porque personagem sozinho em fundo vazio não mostra se o conjunto funciona. Ele também disse, em 2026-12-18, que tem medo de o jogo ficar "pouco estimulante" só com mapa: a cena com personagem e cenário é uma das respostas a isso.

Leia antes de começar: o plano no topo do `BACKLOG.md`, `codex/entregas/C-41-roteiro.md` (a cena "Um recado para o porto"), `codex/entregas/C-41-quadros.json` e o guia de estilo da C-32.

## O que fazer

### 1. Quem é a Lia

Um parágrafo de conceito: quem é, o que faz no porto, como fala (direta, prática, com pressa de quem tem um problema de verdade; sem infantilizar e sem posar de autoridade), o que nunca faz. E como ela se diferencia do Rumo na conversa: ele arrisca o palpite, ela cobra a explicação.

### 2. O que o roteiro pede dela

Por script, tire do `C-41-quadros.json` todas as telas em que a Lia fala (`quem: "lia"`) e as em que o Rumo fala. Lendo cada uma, diga que expressão a tela pede. Feche a lista em no máximo **cinco expressões para a Lia** e diga, para o Rumo, quais das cinco que ele já tem servem e se falta alguma. Essa tabela vai no relatório.

### 3. Três traços

Três propostas de traço para a Lia, diferentes de verdade entre si (não três variações do mesmo desenho). Diga em uma linha o que cada uma tenta: por exemplo, uma no mesmo traço do Rumo de hoje, uma mais simples e geométrica, uma mais detalhada e expressiva. A escolha das três é sua; explique.

De cada traço, geradas só pelo gerador de imagens do próprio Codex (nunca por API nem por outro serviço):

- `codex/entregas/C-47-alternativas/traco-N-lia-neutra.png`, 512 × 512, fundo transparente;
- `codex/entregas/C-47-alternativas/traco-N-lia-preocupada.png`, 512 × 512, fundo transparente, para o dono ver se o personagem se mantém de uma expressão para a outra;
- `codex/entregas/C-47-alternativas/traco-N-cena.webp`, 1280 × 720: a Lia e o Rumo juntos no porto (cais, navio-tanque ao fundo, contêineres ou tanques), com espaço livre no terço de baixo, onde entra o balão de fala. Se o traço não combinar com o Rumo de hoje, redesenhe o Rumo nesse traço **só dentro desta imagem** e diga isso; não mexa nos arquivos do Rumo.

`N` é 1, 2 ou 3.

### 4. A cena no celular

O jogo é jogado em pé, num celular. Para cada traço, um recorte da cena em `codex/entregas/C-47-alternativas/traco-N-cena-celular.webp`, 720 × 900, com os dois personagens inteiros e o terço de baixo livre. Recorte feito por script a partir de uma imagem gerada, não uma quarta geração solta.

### 5. Prancha para o dono escolher

`codex/entregas/C-47-escolha.md`: uma seção por traço, com as quatro imagens mostradas pelo caminho relativo, a linha dizendo o que o traço tenta, o que ele tem de bom e o que ele custa (por exemplo: "mais difícil de manter igual em dez expressões"). No fim, qual você recomenda e por quê. Frases curtas: o dono lê no celular.

## Regras desta tarefa

- Sem marca, logotipo, personagem ou traço reconhecível de terceiros. Nada de bandeira, soldado, arma, uniforme militar ou rosto de pessoa real. Nenhum nome de empresa em navio, contêiner ou placa.
- Sem texto gerado pela IA dentro das imagens.
- Cada PNG com menos de 300 kB e cada WebP com menos de 250 kB. Confira dimensões, transparência e tamanho por script depois de gerar, e ponha a tabela no relatório.
- Nenhum arquivo entra em `atlas/` nesta tarefa. A arte escolhida entra depois, pela tarefa seguinte.
- Nada de gasto: sem chave de API, sem crédito extra, sem serviço pago. Se o gerador do plano não der conta de tudo, entregue o que deu, deixe o PR em rascunho e diga o que falta.
- Não refaça imagem que já está na branch.

## Arquivos que você pode criar ou alterar

Só estes, todos novos:

- `codex/entregas/C-47-alternativas/*` (as doze imagens)
- `codex/entregas/C-47-escolha.md`
- `codex/entregas/C-47-conferir.mjs` (dimensões, transparência e tamanho)
- `codex/entregas/C-47-relatorio.md`

## O que entregar no relatório

- O conceito da Lia e a tabela de expressões que o roteiro pede dela e do Rumo.
- A lista dos arquivos com dimensões e tamanho em kB, saída do script.
- O pedido (prompt) usado em cada imagem, para dar para refazer, e quantas tentativas cada uma levou.
- Onde o personagem mudou de uma imagem para a outra no mesmo traço (cor, proporção, detalhe), dito com franqueza.
- O que ficou para o dono decidir: o traço, e se o Rumo de hoje fica como está ou é redesenhado.
- O que a tarefa seguinte precisa produzir no traço escolhido (expressões da Lia, expressões que faltam ao Rumo, cenários).

## Pronto quando

- [ ] O relatório traz o conceito da Lia e a tabela de expressões tirada do roteiro.
- [ ] Há três traços, cada um com as quatro imagens nas dimensões pedidas (doze arquivos), dentro dos limites de tamanho, os PNG com fundo transparente.
- [ ] `node codex/entregas/C-47-conferir.mjs` termina com "OK: nenhum erro".
- [ ] `codex/entregas/C-47-escolha.md` mostra os três traços lado a lado, com a recomendação.
- [ ] Nenhuma imagem tem texto, marca, bandeira ou rosto de pessoa real.
- [ ] `git diff --stat main` só mostra arquivos de `codex/entregas/` desta tarefa; nada em `atlas/`.
- [ ] `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] PR aberto com o título `C-47 · Jogo: a Lia em três traços, com o Rumo e o porto`, no formato do `AGENTS.md`, e aviso na caixa de pedidos.
