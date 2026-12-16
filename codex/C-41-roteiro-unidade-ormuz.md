# C-41 · Jogo: roteiro em quadros da unidade de Ormuz

**Tipo:** roteiro, pesquisa de fonte e redação. Não altera o aplicativo, a página do jogo nem os dados. Não gera nem baixa imagem.
**Branch:** `codex/c-41-roteiro-unidade-ormuz`
**Meta:** Jogo, etapa 2 (o formato do jogo). É a primeira tarefa do plano que o dono aprovou em 2026-12-16.
**Ordem:** pode começar já. Não depende de nenhuma tarefa aberta e pode rodar junto com a C-39.
**Depois desta:** o dono lê o roteiro no celular e diz o que muda (momento 1 do plano). Só então vêm a arte da Lia (outra tarefa sua) e a montagem no celular (item A-98, do Claude).

## Contexto

O dono jogou a etapa 1 e a missão modelo e rejeitou o formato nas duas vezes: muito texto, perguntas de decorar, nenhum fio. Em 2026-12-16 ele montou com você um arquivo de referências, o Claude fez a análise e ele aprovou um plano. O plano inteiro está no topo do `BACKLOG.md`. O que importa para esta tarefa:

- **O produto**, nas palavras dele: "um duolingo de geopolitica, historia e economia". A referência preferida é o Duolingo Adventures; do Orbis, só a leitura de mapa.
- **Macro, não micro.** Palavras dele: "n quero entrar no micro das empresas transportadora, a minha ideia era mais paralelos com o Macro". Quem ganha e quem perde são países e pessoas. Nada de frete fixo, margem de transportadora, contrato ou estoque de cliente.
- **A unidade.** Uma unidade responde a uma pergunta grande. Três ou quatro lições curtas constroem a cadeia de causa, um elo por lição: a geografia localiza, a história explica como chegamos aqui, a economia mostra quem paga. Uma cena com personagens fecha a unidade, e nela a pessoa usa o que aprendeu.
- **O piloto** é a unidade de Ormuz. A pergunta: **"Um estreito fecha do outro lado do mundo. Por que o diesel sobe no Brasil, se o Brasil exporta petróleo?"**
- **Personagens.** Rumo, o tucano, é o companheiro curioso que dá o palpite errado que quase todo mundo daria ("a gente vende petróleo, então sai ganhando"). Lia, uma capivara que trabalha no porto, conhece a operação e tem um problema para resolver. Só os dois, por enquanto.
- **Público.** Adulto brasileiro que acompanha notícias e quer conseguir explicar uma manchete num almoço.
- **Números simulados.** Fato leva fonte e ano. O que for simulação leva o selo "simulação" e mostra a premissa.

O Claude constrói, em paralelo, o tocador que lê uma unidade de um arquivo de dados (item A-97). Por isso o roteiro sai em dois formatos: um para o dono ler e outro para a máquina.

## O que fazer

### 1. A cadeia de causa

Antes dos quadros, escreva a cadeia que a unidade ensina, elo por elo. O ponto de partida é este; ajuste se a pesquisa mostrar que um elo não se sustenta, e diga por quê:

1. Ormuz é a única saída do Golfo por mar.
2. Uma parte grande do petróleo do mundo passa por ali, e quase tudo vai para a Ásia.
3. Os oleodutos que contornam o estreito levam só uma parte.
4. Com menos petróleo chegando, o preço internacional sobe.
5. O Brasil vende petróleo bruto mais caro, e ganha com isso.
6. O Brasil compra diesel de fora, e o preço aqui acompanha a cotação internacional e o câmbio. Então paga mais.
7. O diesel move o caminhão, e o frete entra no preço do que chega à mesa.

Cada elo leva o `id` do fato que o sustenta ou a marca `simulação`, com a premissa escrita. O tamanho da alta do preço (elo 4) é simulação: mostre a direção e use casos reais como régua (ver a parte 2).

Escreva também o que a cadeia **não** diz, em três a cinco linhas. Por exemplo: que o preço na bomba depende de tributos e de decisão de empresa, e que o estreito nunca fechou por inteiro.

### 2. Fatos novos

Use primeiro os 31 fatos de `codex/entregas/C-34-fatos.json`. O que faltar para a cadeia você levanta e grava em `C-41-fatos.json`, no mesmo formato e com as mesmas regras de fonte de `codex/C-34-fatos-trilha-petroleo.md`: memória do modelo não é fonte, página aberta, verificação anti-robô não se contorna. **Uma regra da C-34 não vale aqui:** a licença da fonte não barra o fato. O dono decidiu em 2026-12-16 que o Atlas coleta o dado e o usa, sempre citando a fonte e o ano; registre em `uso_comercial` o que os termos dizem, para constar, e o fato entra do mesmo jeito. O que continua proibido é copiar texto longo, imagem ou tabela inteira de uma fonte. No máximo doze fatos novos. O que eu sei que falta:

- quanto petróleo passa por Ormuz, em barris por dia, para comparar com a capacidade dos dois oleodutos;
- dois ou três casos reais em que uma interrupção de oferta mexeu no preço do petróleo, com data, o que aconteceu e quanto o preço mudou, de fonte que publique a série ou o número;
- o que compõe o preço do diesel no Brasil, de fonte oficial brasileira;
- quanto da carga do Brasil anda de caminhão, de fonte oficial ou de entidade do setor, com o ano.

Fato que você procurou e não achou em fonte aberta fica fora, e o relatório diz qual foi.

### 3. Os quadros

A unidade tem **três ou quatro lições** e **uma cena final**.

**Cada lição** dura de um a dois minutos, tem de 6 a 10 telas e ensina um elo ou dois da cadeia. Diga no cabeçalho da lição qual elo e qual disciplina puxa (geografia, história ou economia).

**A cena final** tem de 8 a 12 telas. Lia traz o problema, Rumo dá o palpite errado, e a pessoa resolve usando o que as lições mostraram. A cena termina com a pessoa respondendo a pergunta da unidade e com um gancho para a próxima (o mar Vermelho e a volta pela África).

**Duas aberturas para a cena**, de 3 a 5 telas cada uma, com o mesmo problema e o mesmo desfecho:

- **A, descoberta:** começa por uma imagem ou pelo mapa, com uma pergunta de curiosidade.
- **B, decisão:** começa com Lia pedindo uma decisão, e a pessoa dá um palpite antes de entender.

Os tipos de tela são estes. O tocador do Claude só conhece estes; se o roteiro pedir outro, proponha no máximo dois tipos novos, dizendo o que a pessoa faz e por que os existentes não servem.

| Tipo | O que a pessoa faz | Exemplo de fronteira |
|---|---|---|
| `tocar-no-mapa` | Toca num lugar do mapa. | "Toque na saída do Golfo" é este tipo. "Qual destes é a saída?" com nomes em botões é `escolha`. |
| `escolha` | Escolhe uma entre 2, 3 ou 4 opções. | Nunca mais de quatro. Lista de países para adivinhar o maior não entra. |
| `ordenar` | Põe 3 ou 4 peças em ordem. | Ordem de causa ("o que acontece primeiro?") entra. Ordem de tamanho que exige saber de cor não entra. |
| `palpite` | Chuta antes de ver, e a tela revela a resposta com uma animação. | O chute não conta como erro. Se conta ponto, é `escolha`. |
| `animacao` | Dispara uma animação no mapa e vê o que acontece. | Sempre tem um toque que dispara. Animação que roda sozinha faz parte de outra tela, não é uma tela. |
| `comparar` | Alterna entre dois estados e vê o que muda. | "Estreito aberto / estreito fechado" é este tipo. |
| `conclusao` | Monta a resposta com peças que já viu. | Usa pelo menos duas coisas vistas antes. |
| `fala` | Lê uma fala e toca para seguir. | Só na cena, nunca duas seguidas, nunca nas lições. |

Para cada tela:

- o tipo;
- quem fala (`rumo`, `lia` ou ninguém) e a fala;
- o que a pessoa faz, em uma frase;
- o que o mapa mostra: o lugar e o que se mexe (rota que se desenha, navio, país que acende, número que sobe);
- as opções e a certa, quando houver, e o que a tela diz a quem errou;
- a descoberta: o que a pessoa sabe depois desta tela que não sabia antes, em uma frase;
- o `id` do fato, ou `simulação` com a premissa.

Regras, que valem para tudo:

- Uma fala tem no máximo 140 caracteres. A tela nunca tem mais de duas falas.
- A primeira ação da pessoa acontece em até dez segundos.
- Nas lições, nenhuma tela é só de leitura.
- Toda pergunta se responde raciocinando a partir do que a unidade já mostrou. Nenhuma depende de saber de cor.
- O mapa sempre mostra o lugar de que a fala trata.
- Cada lição retoma, em uma tela, uma coisa da lição anterior.
- A última tela da cena pede para aplicar a ideia em outro caso, para saber se a pessoa entendeu. Por exemplo: "e se os oleodutos levassem tudo?".
- Só entram fatos de `C-34-fatos.json` e de `C-41-fatos.json`, com o número, a unidade e o ano como estão lá.
- Nada de empresa: sem frete, margem, contrato, cliente ou estoque.

### 4. Quem são Rumo e Lia

Meia página, para a tarefa de arte que vem depois e para manter a voz dos dois igual em todas as unidades:

- como cada um fala (três falas de exemplo de cada um, dentro dos 140 caracteres);
- o que cada um quer nesta unidade;
- Lia em palavras: o que veste, o que carrega, a postura, três expressões que a unidade pede. O guia de estilo do Rumo está em `codex/entregas/C-32-guia-de-estilo.md`, e Lia tem de caber no mesmo mundo. **Não gere imagem nesta tarefa.**

### 5. Os dois arquivos do roteiro

**`C-41-roteiro.md`, para o dono ler no celular em uns dez minutos.** Começa com a pergunta da unidade e a cadeia de causa em sete linhas. Depois, cada lição e a cena, tela por tela, em formato compacto: o que aparece, o que a pessoa faz, o que ela descobre. Sem nome de arquivo, sem `id` de fato e sem termo de código no corpo; as fontes vão numa lista no fim. Frases curtas.

**`C-41-quadros.json`, para o tocador.** A mesma coisa em dados:

```json
{
  "unidade": { "id": "ormuz-brasil", "pergunta": "...", "resposta_esperada": "..." },
  "cadeia": [ { "n": 1, "elo": "...", "fatos": ["ormuz-saida-do-golfo"], "simulacao": null } ],
  "licoes": [
    { "id": "l1", "titulo": "...", "elos": [1, 2], "disciplina": "geografia",
      "telas": [
        { "tipo": "tocar-no-mapa", "quem": "rumo", "fala": "...", "acao": "...",
          "mapa": { "lugar": "Estreito de Ormuz", "mostra": "..." },
          "opcoes": null, "certa": null, "se_errar": "...",
          "descoberta": "...", "fatos": ["ormuz-saida-do-golfo"], "simulacao": null }
      ] }
  ],
  "cena": { "aberturas": { "A": [], "B": [] }, "telas": [] }
}
```

`simulacao`, quando não é nulo, é `{ "premissa": "..." }`. `disciplina` é uma de `geografia`, `história`, `economia`.

### 6. Validador

Um script `codex/entregas/C-41-validar.mjs` (Node puro, sem dependência) que confere:

- `C-41-fatos.json` com as mesmas checagens do `C-34-validar.mjs`;
- em `C-41-quadros.json`: tipo de cada campo; `tipo` de tela e `disciplina` entre os valores permitidos; três ou quatro lições, de 6 a 10 telas cada uma; cena de 8 a 12 telas; aberturas A e B de 3 a 5 telas; nenhuma fala com mais de 140 caracteres; no máximo quatro opções; `fala` só na cena e nunca duas seguidas; toda tela com `mapa.lugar`, `descoberta` e pelo menos um fato ou uma simulação com premissa; todo `id` de fato existindo em `C-34-fatos.json` ou `C-41-fatos.json`; todo elo da cadeia usado por pelo menos uma lição.

Termina com "OK: nenhum erro" ou lista os erros e sai com código 1.

### 7. Relatório

Escreva depois de validar tudo. As contagens saem dos arquivos por script.

## Arquivos que você pode criar ou alterar

Só estes, todos novos:

- `codex/entregas/C-41-roteiro.md`
- `codex/entregas/C-41-quadros.json`
- `codex/entregas/C-41-fatos.json`
- `codex/entregas/C-41-validar.mjs`
- `codex/entregas/C-41-relatorio.md`

## O que entregar no relatório

- A cadeia de causa, com o fato ou a simulação de cada elo, e o que ela não diz.
- Os fatos novos: quantos, de que tipo de fonte, quantos lidos só por trecho de busca, e os que você procurou e não achou.
- Quantas telas de cada tipo, por lição e na cena.
- Quem são Rumo e Lia (a parte 4).
- Qual das duas aberturas você recomenda, e por quê.
- O que o roteiro pede que ainda não existe: imagens, animações, sons e tipos de tela novos, em lista.
- O que foi conferido abrindo a página e o que não foi.

## Pronto quando

- [ ] `C-41-roteiro.md` tem a pergunta, a cadeia, três ou quatro lições e a cena com as duas aberturas, e dá para ler no celular sem termo de código.
- [ ] `C-41-quadros.json` tem o mesmo conteúdo em dados, no formato acima.
- [ ] Nenhuma tela fala de frete, margem, contrato, cliente ou estoque de empresa.
- [ ] Todo número de tela vem de um fato com fonte ou está marcado como simulação, com a premissa.
- [ ] `node codex/entregas/C-41-validar.mjs` termina com "OK: nenhum erro".
- [ ] O relatório recomenda uma abertura e lista o que o roteiro pede que ainda não existe.
- [ ] `git diff --stat main` só mostra os cinco arquivos novos; nenhuma imagem entrou no repositório.
- [ ] `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] PR aberto com o título `C-41 · Jogo: roteiro em quadros da unidade de Ormuz`, no formato do `AGENTS.md`, e aviso na caixa de pedidos.
