# C-45 · Jogo: roteiro do teste com cinco pessoas

**Tipo:** pesquisa de método e redação. Não altera o aplicativo, a página do jogo nem os dados. Não gera nem baixa imagem.
**Branch:** `codex/c-45-roteiro-do-teste`
**Meta:** Jogo, etapa 2 (o formato do jogo).
**Ordem:** pode começar já. Não depende de nenhuma tarefa aberta. É a menor das tarefas abertas: faça depois das outras, se houver escolha.
**Depois desta:** o dono chama cinco pessoas, aplica o roteiro com a unidade de Ormuz pronta e devolve as fichas. A análise das fichas é outra tarefa sua.

## Contexto

O plano do jogo que o dono aprovou em 2026-12-16 está no topo do `BACKLOG.md`. Depois de ele jogar a unidade inteira (o "momento 4"), o formato vai a um teste com cinco pessoas, e só então é aprovado. Quem aplica o teste é o dono, sozinho, com gente que ele conhece, provavelmente com o celular da própria pessoa. Ele não é pesquisador: o roteiro tem de ser curto, dizer exatamente o que falar e o que anotar, e caber numa conversa de vinte minutos.

O que o teste precisa responder, nas palavras do plano:

- a pessoa **sabe responder a pergunta da unidade** depois de jogar? ("Um estreito fecha do outro lado do mundo. Por que o diesel sobe no Brasil, se o Brasil exporta petróleo?");
- ela **quer jogar de novo**?
- **onde ela trava**, se entedia ou se perde?

O público do jogo é o adulto brasileiro que acompanha notícias e quer conseguir explicar uma manchete num almoço. O produto, nas palavras do dono, é "um duolingo de geopolitica, historia e economia".

O jogo roda em `atlas/lab/unidade/` (leia o `LEIAME.md` de lá para saber o que é uma unidade, uma lição e uma cena). O roteiro do teste não depende do conteúdo final: escreva-o para "a unidade de Ormuz", sem citar tela por tela.

## O que fazer

### 1. O método, com fonte

Uma página, no relatório, com as três ou quatro escolhas de método e de onde cada uma vem, com a página aberta e a data de leitura: por que cinco pessoas bastam para achar a maior parte dos problemas e o que esse número **não** garante; o que é pedir para a pessoa pensar em voz alta e quando isso atrapalha; por que não se ajuda nem se explica durante o teste; por que "você gostou?" é uma pergunta ruim e o que perguntar no lugar. Memória do modelo não é fonte: cada afirmação aponta para a página que você leu.

### 2. Quem chamar

Meia página para o dono: o perfil das cinco pessoas (dentro do público, pelo menos duas que não se interessam por geopolítica, nenhuma que já viu o jogo, variação de idade e de celular), e quem **não** chamar. Um texto de convite pronto para mandar por mensagem, em até quatro linhas, que não promete nada e não explica o jogo.

### 3. O roteiro da sessão

`codex/entregas/C-45-roteiro-do-teste.md`, para o dono ler no celular durante a sessão. Vinte minutos, em blocos com o tempo de cada um:

- **Antes (2 min):** o que dizer, palavra por palavra. Que o teste é do jogo e não da pessoa, que ela pode parar quando quiser, que ele não vai ajudar. Uma pergunta só para aquecer, e **a pergunta da unidade feita antes de jogar**, com a resposta anotada (é a linha de base).
- **Jogando (10 a 12 min):** a pessoa joga a unidade do começo ao fim no celular dela, falando o que pensa. O que o dono faz: fica calado e anota. A lista do que anotar, em itens que se marcam com um toque: onde ela parou mais de dez segundos, onde errou, onde riu ou comentou, onde pulou texto, onde tocou no lugar errado da tela, se abriu "Fonte", se desistiu e em que tela. Três frases prontas para quando a pessoa pedir ajuda, que não entregam a resposta.
- **Depois (5 min):** a pergunta da unidade de novo, com a resposta anotada com as palavras da pessoa; um caso novo para ver se ela transfere a ideia (por exemplo, o que aconteceria se outro estreito fechasse); "como você contaria isso para alguém?"; o que ela faria se o jogo tivesse mais unidades; e uma pergunta sobre pagar que não seja "você pagaria?". No máximo seis perguntas, nenhuma de sim ou não, nenhuma que sugira a resposta.
- **Fechamento (1 min):** agradecer, e o que **não** dizer (não explicar o que o jogo queria ensinar, não defender o jogo).

Uma seção curta, "erros comuns de quem aplica", com cinco itens.

### 4. A ficha

`codex/entregas/C-45-ficha.md`: uma ficha por pessoa, que o dono copia cinco vezes. Campos curtos, na ordem da sessão, que dê para preencher no celular com uma mão. No fim, três notas que o dono dá de 1 a 5 logo depois da sessão, com a régua escrita para cada nota: entendeu a ideia central, ficou envolvida, quer mais.

**Privacidade:** a ficha não leva nome, telefone nem nada que identifique a pessoa. Só "Pessoa 1" a "Pessoa 5", a faixa de idade e o tipo de celular. Escreva isso no topo da ficha. As fichas preenchidas não vão para o repositório, que é público: o dono as entrega pelo chat.

### 5. Como ler as cinco fichas

Uma página: como juntar as fichas numa tabela, o que conta como problema (aconteceu com duas pessoas ou mais), como separar "não entendeu a ideia" de "não entendeu a tela", e a regra de decisão ligada ao plano: o formato passa se pelo menos quatro das cinco souberem responder a pergunta depois de jogar com as próprias palavras e pelo menos três quiserem jogar outra unidade. Diga que esses números são a proposta e que quem decide é o dono.

## Arquivos que você pode criar ou alterar

Só estes, todos novos:

- `codex/entregas/C-45-roteiro-do-teste.md`
- `codex/entregas/C-45-ficha.md`
- `codex/entregas/C-45-relatorio.md`

## O que entregar no relatório

- O método, com as fontes lidas (a parte 1).
- Quem chamar e o texto do convite (a parte 2).
- Como ler as fichas e a regra de decisão proposta (a parte 5).
- O que o teste com cinco pessoas não responde (preço, retenção depois de uma semana, público de fora do círculo do dono).
- Quantas fontes foram abertas e quantas ficaram só em trecho de busca.

## Pronto quando

- [ ] O roteiro cabe em vinte minutos, tem as falas prontas e dá para ler no celular.
- [ ] A pergunta da unidade é feita antes e depois de jogar.
- [ ] Nenhuma pergunta é de sim ou não nem sugere a resposta.
- [ ] A ficha não pede dado que identifique a pessoa e diz que as fichas preenchidas não vão para o repositório.
- [ ] Toda escolha de método aponta para uma fonte aberta e lida.
- [ ] `git diff --stat main` só mostra os três arquivos novos.
- [ ] `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] PR aberto com o título `C-45 · Jogo: roteiro do teste com cinco pessoas`, no formato do `AGENTS.md`, e aviso na caixa de pedidos.
