# C-49 · Trilha do petróleo: roteiro da unidade 1 (O que sobe quando "o petróleo sobe")

**Tipo:** roteiro, pesquisa de fonte e redação. Não altera o aplicativo, a página do jogo nem os dados. Não gera nem baixa imagem.
**Branch:** `codex/c-49-trilha-unidade-1-bruto-e-derivado`
**Meta:** Jogo, etapa 2 (o formato do jogo), trilha do petróleo redesenhada pela ordem de aprendizado.
**Ordem:** pode começar já. Não depende de nenhuma tarefa aberta. As tarefas C-49, C-50 e C-51 (unidades 1, 2 e 3) se fazem nessa ordem, uma por pull request, sem esperar o merge da anterior.
**Depois desta:** o Claude monta a unidade no tocador, e o dono joga as unidades 1 a 3 antes de dizer se a ordem flui.

## Contexto

O dono jogou a lição de Ormuz e decidiu, em 2026-12-19, que a trilha do petróleo **não abre pelas rotas**. Palavras dele: "precisamos criar um fluxo de aprendizado melhor"; "como se fosse o duolingo no ingles, ele já n começar pelo present perfect". O que ele decidiu:

- **Quem joga** é quem acompanha notícia do mundo (guerra, eleição, petróleo, dólar) e quer entender o porquê (decisão do dono em 2026-12-20). Não é só quem lê sobre economia: não suponha que a pessoa conhece termo de economia ou de mercado. A trilha começa do básico, e a porta de entrada continua sendo a manchete.
- **A trilha abre pela manchete "o petróleo subiu"** e sobe um degrau por unidade. A primeira entrega é a Seção A, "Ler a manchete": unidade 1 (bruto e derivado), unidade 2 (sobra e falta) e unidade 3 (quem tem e quem precisa). Ormuz vira a unidade 4.
- **A história é tempero**, não a espinha: entra como episódio dentro da unidade do mecanismo que ela ilustra.
- **O Brasil aparece em toda unidade**, num momento "E no Brasil?".
- **As fontes são misturadas e as mais recentes possíveis.** Palavras dele: "n fique monofonte". Nenhuma unidade sai de um livro só.

Esta tarefa escreve a **unidade 1**:

- **Nome:** O que sobe quando "o petróleo sobe"
- **Pergunta da unidade:** O barril da notícia é o que você põe no tanque?
- **Manchete de onde parte:** "O petróleo subiu."
- **O que ensina:** o que a notícia chama de petróleo é o bruto; o que a pessoa compra é derivado, e entre os dois há o refino. Do mesmo barril saem vários produtos.
- **O que a pessoa já sabe ao chegar:** nada. É a primeira unidade do aplicativo: nenhuma palavra do assunto pode ser dada como conhecida.

O que não muda: os personagens (Rumo, o tucano que dá o palpite que quase todo mundo daria, e Lia, a capivara que trabalha no porto e tem um problema para resolver), o tocador, as lições curtas com erro que volta no fim, a cena com personagens no fim da unidade, e a regra de que quem ganha e quem perde são países (nada de frete, margem, contrato ou cliente de empresa).

Leia antes de começar:

- `codex/extratos/extrato-unidade-1.md`: o que as notas de leitura têm para esta unidade (história, livro recente, dados que faltam, o que há do Brasil, perguntas candidatas e lacunas). **É o seu ponto de partida.** `codex/extratos/LEIAME.md` explica as siglas e o que foi conferido.
- `codex/entregas/C-41-roteiro.md` e `C-41-quadros.json`: o roteiro de Ormuz, que o tocador já toca. É o exemplo de formato, não de conteúdo.
- `atlas/lab/unidade/LEIAME.md`: os nove tipos de tela e os campos que o tocador entende.
- `codex/entregas/C-41-relatorio.md` (quem são Rumo e Lia) e `codex/entregas/C-47-relatorio.md` (as expressões de cada um).

## O que fazer

### 1. A cadeia de causa

De quatro a seis elos, em frases curtas, que levam da manchete à resposta da pergunta da unidade. Cada elo com o fato que o sustenta, ou com `simulação` e a premissa. No fim, uma linha com o que a unidade **não** explica e fica para depois.

A explicação inteira de "por que o diesel sobe no Brasil" é da unidade 8. Aqui a pessoa só precisa sair sabendo que bruto e derivado são coisas diferentes, e que um país pode vender um e comprar o outro.

### 2. Fatos

Use primeiro o que já existe: `codex/entregas/C-34-fatos.json`, `C-41-fatos.json` e `C-43-fatos.json`, com o número, a unidade e o ano como estão lá. O que faltar você levanta e grava em `C-49-fatos.json`, no formato do `C-41-fatos.json`.

**O que esta unidade precisa e ninguém levantou ainda** (está em "Dados públicos" e "Lacunas" do extrato):

- o que sai de um barril de petróleo, em porcentagem do volume (gasolina, diesel, querosene de aviação e o resto), no último ano fechado (EIA);
- o tamanho do barril em litros, de fonte oficial;
- produção de petróleo bruto e produção e consumo de gasolina, diesel e querosene de aviação no Brasil, 2024 ou mais recente (ANP, Anuário; EPE, BEN);
- quanto do transporte mundial depende de petróleo, em número recente (IEA ou EIA). O "mais de 90%" do extrato é de um livro de meados dos anos 2000 e não entra em tela sem número atual.

Regras de fonte:

- Memória do modelo não é fonte. Página aberta nesta execução; verificação anti-robô não se contorna; fato lido só por trecho de busca fica marcado, e o relatório diz quantos são.
- A licença da fonte não barra o fato (decisão do dono em 2026-12-16): registre o que os termos dizem e use, com fonte e ano.
- Fato que você procurou e não achou em fonte aberta fica fora, e o relatório diz qual foi.
- **Fato de livro.** Você não tem os livros: tem o extrato, que é nota de leitura feita por outra sessão, com a página. Um fato do extrato entra em `C-49-fatos.json` com `fonte.tipo: "livro"`, `fonte.livro` (`titulo`, `autor`, `edicao_ano`, `pagina`), `fonte.url: null` e `fonte.como_li: "nota de leitura (extrato)"`. Vale só para **episódio de história** (fato anterior a 2015) e para o que um livro de 2020 em diante **explica**. Esta é uma exceção à regra 4 do `AGENTS.md`, só para esta tarefa, e o relatório diz quantos fatos dependem dela.
- **Número de 2015 em diante nunca entra só por livro.** Precisa de fonte pública aberta por você. Se o livro e a fonte pública divergirem, vale a fonte pública, e o relatório registra a diferença.
- Sempre que der, confirme o fato de livro numa fonte pública e cite as duas (`fonte` a pública, `obs` o livro e a página).
- Item do extrato marcado "(conferir)" ou "não reconferido" só entra se você confirmar em fonte pública.

**A mistura de fontes é critério de aceite.** Entre os fatos usados nas telas da unidade tem de haver, no mínimo: um episódio de história (fato anterior a 2000); um fato de livro publicado de 2020 em diante; e três dados de órgão público com ano de 2024 ou mais recente. Nenhuma fonte sozinha (um livro, um órgão) responde por mais da metade dos fatos usados nas telas.

### 3. As palavras novas

O extrato propõe de cinco a oito palavras novas, com definição. As definições são propostas a partir das notas, não texto de livro: ajuste, em uma frase que a pessoa entenda sem dicionário.

- Palavra nova só aparece em pergunta ou em opção **depois** de apresentada numa tela.
- A unidade reusa as palavras das unidades anteriores e não apresenta de novo o que a pessoa já sabe.
- Nada de sigla sem explicação (OPEP, WTI, GNL, FOB) e nada de palavra de mercado que não esteja na lista.

### 4. Os quadros

A unidade tem **três lições**, uma parte **"E no Brasil?"** e **uma cena final**.

- **Cada lição:** de 6 a 9 telas, um a dois minutos, um elo ou dois da cadeia. Diga no cabeçalho qual elo e qual disciplina puxa (geografia, história ou economia).
- **"E no Brasil?":** uma lição curta, de 4 a 6 telas, com `id: "brasil"`, a última de `licoes`. O Brasil exporta bruto e importa parte do combustível pronto. Os fatos já existem (`brasil-exporta-bruto`, `brasil-importa-bruto`, `brasil-diesel-importacao-consumo`, `brasil-diesel-2025`, `brasil-refino-diesel-demanda`). Atenção ao aviso do extrato: os 23% (MME, 2025) e os 18,6% (EPE, 2024) de diesel importado usam recortes diferentes. Use um só na unidade e diga qual.
- **A cena final:** uma abertura de 3 a 5 telas (`aberturas.A`; `aberturas.B` fica vazia) e, depois dela, de 6 a 10 telas. Lia traz um problema do trabalho dela, Rumo dá o palpite errado que quase todo mundo daria, e a pessoa resolve com o que as lições mostraram. Termina com a pessoa respondendo a pergunta da unidade e com um gancho para a unidade seguinte.

Os tipos de tela são os nove do `LEIAME.md` do tocador: `tocar-no-mapa`, `escolha`, `aconteceu`, `ordenar`, `conclusao`, `palpite`, `animacao`, `comparar` e `fala`. Os campos de cada tela são os do `C-41-quadros.json`.

Esta unidade quase não é de mapa: o assunto é o barril e a refinaria. O tocador de hoje só sabe mostrar mapa e foto. Por isso você pode propor **até dois tipos de tela novos** (por exemplo, o barril que se divide em produtos), dizendo o que a pessoa faz e por que os nove tipos não servem. As outras telas usam o mapa para situar: onde foi o primeiro poço, onde ficam as refinarias, de onde vem e para onde vai o bruto brasileiro.

Regras de conteúdo. As cinco primeiras saem do retorno do dono e são as que mais importam:

1. **Toda pergunta se responde com o que a pessoa já viu**, nesta unidade ou em unidade anterior. Nada de "o que você investigaria" nem de pergunta que depende de saber de cor.
2. **Contexto antes da pergunta.** A tela diz do que se está falando antes de perguntar. Exemplo do que não pode: perguntar "onde fica o Golfo?" sem ter dito qual golfo nem por que importa.
3. **O cartão e a pergunta falam da mesma coisa.** Se a pergunta diz "essa alta", a tela mostra o antes e o depois. Se a instrução diz "escolha a consequência", a pergunta pede uma consequência.
4. **Fato real, com data.** Episódio de história entra como tela `aconteceu`, com o ano e a fonte, dentro da lição do mecanismo que ele ilustra. Pelo menos duas telas `aconteceu` na unidade, uma delas de 2020 em diante.
5. **Foto e fato da mesma época.** Na coluna de apoio visual (parte 6), não proponha foto de um ano para ilustrar fato de outro sem dizer a diferença na legenda.
6. Uma fala tem no máximo 140 caracteres. A tela nunca tem mais de duas falas.
7. A primeira ação da pessoa acontece em até dez segundos. Nas lições, nenhuma tela é só de leitura; `fala` só na cena e nunca duas seguidas.
8. Cada lição retoma, em uma tela, uma coisa da lição anterior. A lição 1 das unidades 2 e 3 retoma uma coisa da unidade anterior.
9. A última tela da cena pede para aplicar a ideia em outro caso, para saber se a pessoa entendeu.
10. Todo número de tela vem de um fato com fonte, ou é `simulação` com a premissa. O ano aparece na frase do fato.
11. Macro, não micro: sem empresa como personagem, sem frete, margem, contrato ou cliente.

### 5. Controle: o que cada pergunta usa

Um arquivo à parte, `C-49-controle.json`, para a regra 1 e a regra das palavras novas poderem ser conferidas por script sem mudar o formato dos quadros:

```json
{
  "palavras": [
    { "palavra": "refino", "definicao": "...", "apresentada_em": "l1-3" }
  ],
  "perguntas": [
    { "tela": "l1-5", "responde_com": ["l1-3", "l1-4"] },
    { "tela": "l2-1", "responde_com": ["unidade-anterior"] }
  ]
}
```

O endereço de uma tela é a parte e o número dela, começando em 1: `l1-5`, `brasil-2`, `cena-A-1`, `cena-4`. `perguntas` tem uma entrada para cada tela que conta erro (`tocar-no-mapa`, `escolha`, `aconteceu`, `ordenar`, `conclusao`). `responde_com` aponta para telas **anteriores** na ordem de jogo, ou `"unidade-anterior"` (que nesta unidade não pode ser usado: é a primeira).

### 6. Os arquivos do roteiro

**`C-49-roteiro.md`, para o dono ler no celular em uns dez minutos.** Começa com a pergunta da unidade, a cadeia de causa e a lista de palavras novas. Depois, cada lição, o "E no Brasil?" e a cena, tela por tela, em formato compacto: o que aparece, o que a pessoa faz, o que ela descobre, e uma linha de **apoio visual** (mapa, foto real, gráfico, número grande ou desenho, e de que época). Sem nome de arquivo, sem `id` de fato e sem termo de código no corpo; as fontes vão numa lista no fim, com o ano. Frases curtas.

**`C-49-quadros.json`, para o tocador**, no formato do `C-41-quadros.json`: `unidade` (`id: "petroleo-1-bruto-e-derivado"`, `pergunta`, `resposta_esperada`, `abertura` com a fala e o mapa da tela inicial), `cadeia`, `licoes` (as três lições e `brasil`) e `cena`. Tipo de tela novo que você propuser entra no roteiro e no relatório, e nos quadros com o tipo existente mais próximo e uma nota em `mapa.mostra`.

### 7. Validador

Um script `codex/entregas/C-49-validar.mjs` (Node puro, sem dependência) que confere:

- `C-49-fatos.json`: as checagens do `C-41-validar.mjs`, aceitando também o fato de livro (`fonte.tipo: "livro"`, com `livro.titulo`, `autor`, `edicao_ano` e `pagina`, e `url` nulo);
- `C-49-quadros.json`: tipo de cada campo; `tipo` de tela e `disciplina` entre os valores permitidos; três lições de 6 a 9 telas; `brasil` de 4 a 6 telas; abertura A de 3 a 5 telas e cena de 6 a 10; nenhuma fala com mais de 140 caracteres; no máximo quatro opções; `fala` só na cena e nunca duas seguidas; pelo menos duas telas `aconteceu`; toda tela com `mapa.lugar`, `descoberta` e pelo menos um fato ou uma simulação com premissa; todo `id` de fato existente em um dos quatro arquivos de fatos;
- a mistura de fontes da parte 2, contada nos fatos usados nas telas, com a contagem impressa;
- `C-49-controle.json`: toda tela que conta erro tem entrada em `perguntas`; todo endereço existe; `responde_com` só aponta para telas anteriores; toda palavra tem `apresentada_em` existente, e a palavra não aparece em `fala`, `opcoes` nem `manchete` de tela anterior a essa (comparação sem diferenciar maiúsculas).

Termina com "OK: nenhum erro" ou lista os erros e sai com código 1. Rode também `node atlas/lab/unidade/validar-unidade.mjs codex/entregas/C-49-quadros.json` e cole a saída no relatório: os erros de "fato inexistente" são esperados (os fatos novos ainda não estão no tocador); qualquer outro erro você corrige.

### 8. Relatório

Escreva depois de validar tudo. As contagens saem dos arquivos por script.

## Arquivos que você pode criar ou alterar

Só estes, todos novos:

- `codex/entregas/C-49-roteiro.md`
- `codex/entregas/C-49-quadros.json`
- `codex/entregas/C-49-fatos.json`
- `codex/entregas/C-49-controle.json`
- `codex/entregas/C-49-validar.mjs`
- `codex/entregas/C-49-relatorio.md`

## O que entregar no relatório

- A cadeia de causa, com o fato ou a simulação de cada elo, e o que a unidade deixa para depois.
- Os fatos: quantos reaproveitados, quantos novos, de que fonte e de que ano; quantos de livro pelo extrato; quantos lidos só por trecho de busca; os que você procurou e não achou. A tabela da mistura de fontes, saída do validador.
- Onde o livro e a fonte pública divergiram, e qual número ficou.
- As palavras novas, com a tela em que cada uma é apresentada.
- Quantas telas de cada tipo, por parte.
- O que o roteiro pede que ainda não existe: tipos de tela novos, gráficos, fotos (com a época), animações e sons, em lista.
- O que ficou pendente do livro brasileiro, que o dono ainda vai trazer.
- O que foi conferido abrindo a página e o que não foi.

## Pronto quando

- [ ] `C-49-roteiro.md` tem a pergunta, a cadeia, as palavras novas, as três lições, o "E no Brasil?" e a cena, e dá para ler no celular sem termo de código.
- [ ] `C-49-quadros.json` tem o mesmo conteúdo em dados, no formato do `C-41-quadros.json`.
- [ ] Toda pergunta tem em `C-49-controle.json` as telas anteriores que dão a resposta, e nenhuma palavra nova aparece antes de ser apresentada.
- [ ] Os fatos usados nas telas misturam história, livro de 2020 em diante e pelo menos três dados públicos de 2024 ou mais recentes; nenhuma fonte passa da metade.
- [ ] Nenhum número de 2015 em diante entra só por livro.
- [ ] Nenhuma tela fala de frete, margem, contrato ou cliente de empresa.
- [ ] `node codex/entregas/C-49-validar.mjs` termina com "OK: nenhum erro".
- [ ] `git diff --stat main` só mostra os seis arquivos novos; nenhuma imagem entrou no repositório.
- [ ] `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] PR aberto com o título `C-49 · Trilha do petróleo: roteiro da unidade 1`, no formato do `AGENTS.md`, e aviso na caixa de pedidos.
