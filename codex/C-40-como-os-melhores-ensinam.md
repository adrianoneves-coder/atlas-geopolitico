# C-40 · Jogo: como os melhores aplicativos ensinam em três minutos

**Tipo:** pesquisa de fonte e redação. Não altera o aplicativo, a página do jogo nem os dados. Não baixa nem gera imagem.
**Branch:** `codex/c-40-como-os-melhores-ensinam`
**Meta:** Jogo, etapa da missão modelo (repensar o formato antes de qualquer missão nova).
**Ordem:** pode começar já. Não depende de nenhuma tarefa aberta e pode rodar junto com a C-39.
**Depois desta:** o Claude monta protótipos pequenos do formato novo com o catálogo e os roteiros desta tarefa. O dono escolhe o formato jogando os protótipos.

## Contexto

O dono jogou a etapa 1 e a missão modelo no celular e rejeitou o formato nas duas vezes. O que ele disse em 2026-12-16:

- "achei as perguntas muito idiotas" (o exemplo dele: qual país produz mais petróleo, entre 22 opções);
- muito texto, e quem fala deveria ser personagem do jogo;
- "só texto e o mapa ali atrás" não serve: faltam estímulo visual e animação;
- "eu só recebia um monte de informação aleatória, poucas inferências": falta um fio de ensino;
- a referência é o Duolingo: "gameficação insana, pra deixar as pessoas viciadas".

Hoje uma missão é uma sequência de cartões de texto com uma pergunta depois. De 44 telas das missões, 15 são só leitura. A missão modelo acrescentou mapa, foto e som a essa mesma estrutura, e não resolveu.

Antes de desenhar o formato novo, precisamos saber, com fonte, como os aplicativos que ensinam bem montam uma sessão curta: o que a pessoa faz em cada tela, quanto texto lê, o que acontece quando erra, o que a faz voltar. Esta tarefa levanta isso e propõe três roteiros de uma lição.

## O que fazer

### 1. Os aplicativos

No mínimo estes seis: **Duolingo**, **Brilliant**, **Seterra**, **GeoGuessr**, **Worldle** (worldle.teuteuf.fr) e **Globle**. Você pode acrescentar até três que ensinem em sessões curtas, dizendo por que cada um entrou.

Para cada aplicativo, uma ficha em `C-40-aplicativos.json` com a anatomia de uma sessão:

- duração de uma sessão e número de telas ou exercícios por sessão;
- os tipos de exercício, cada um descrito em uma frase (o que a pessoa faz com o dedo);
- quanto texto aparece antes da primeira ação da pessoa;
- o retorno de acerto e de erro (som, cor, animação, frase, quem fala);
- o que acontece com o que a pessoa errou (volta no fim da sessão? em outro dia?);
- o que tem na tela inicial e quantas escolhas ela oferece;
- o que faz a pessoa voltar (ofensiva de dias, pontos, ligas, vidas, lembretes, desafio do dia);
- os personagens, se houver, e o papel de cada um (quem explica, quem comemora, quem cobra);
- como o aplicativo ordena o conteúdo (trilha, unidades, níveis, repetição espaçada).

Cada campo leva a fonte: endereço, data de leitura e a classe da fonte. Campo que você não conseguiu confirmar fica nulo, com o motivo na observação.

Classes de fonte, uma só por fonte:

| Classe | Regra | Exemplo de fronteira |
|---|---|---|
| `oficial` | Site, blog, central de ajuda, artigo ou pesquisa publicada pela própria empresa. | Texto no blog do Duolingo assinado por funcionário é `oficial`. Entrevista de funcionário publicada por um jornal é `terceiro`. |
| `observado` | Você abriu a versão pública na web, sem conta, e viu funcionar. | Uma partida do Worldle ou do Seterra jogada no navegador. Vídeo de outra pessoa jogando não é `observado`: é `terceiro`. |
| `terceiro` | Análise de quem não é a empresa: artigo, estudo acadêmico independente, vídeo. | Estudo de universidade sobre o Duolingo. Diga na observação se é estudo revisado ou opinião. |
| `não conferido` | A página não abriu para leitura. | Verificação anti-robô não se contorna: registre e tente outra página. |

Regras:

- Memória do modelo não é fonte. O que você "sabe" sobre o Duolingo e não leu numa página aberta nesta tarefa fica fora ou fica nulo.
- **Não crie conta, não instale aplicativo, não aceite termos em nome do dono e não use chave.** O que só dá para ver com conta se descreve a partir de fonte `oficial` ou `terceiro`.
- Fato que veio de trecho de busca, sem abrir a página, fica marcado na observação.
- Não copie imagem, captura de tela nem trecho longo de texto dos aplicativos para o repositório. Citação: no máximo uma frase curta por fonte, entre aspas. O resto é descrição com as suas palavras e o endereço.

### 2. O catálogo de mecânicas

Em `C-40-mecanicas.json`, pelo menos 20 mecânicas tiradas das fichas. Cada uma com:

- `id`, `nome` e `o_que_e` (uma frase, do ponto de vista de quem joga);
- `tipo`, um só: `exercício` (o que a pessoa faz para responder), `retorno` (o que ela recebe ao acertar ou errar), `progressão` (como o conteúdo avança), `hábito` (o que a faz voltar) ou `apresentação` (personagem, animação, som, tela inicial). Fronteira: "o erro volta no fim da lição" é `progressão`, não `retorno`;
- `onde_aparece`: os aplicativos em que você confirmou, com a fonte de cada um;
- `no_nosso_jogo`: um exemplo de como ficaria numa lição sobre petróleo, usando **um fato que já existe** em `codex/entregas/C-34-fatos.json` (cite o `id` do fato). Não invente número, país nem evento;
- `pede`: o que a mecânica exige para existir no nosso jogo, da lista `só texto`, `mapa`, `imagem nova`, `animação`, `som`, `guardar progresso`. Pode ter mais de um.

### 3. O que dizem que funciona, e com que evidência

Uma seção do relatório, curta. Para cada afirmação sobre aprendizado que as empresas fazem (aprender fazendo em vez de lendo, repetição espaçada, efeito da ofensiva de dias, sessões curtas), diga quem afirma, onde, e se existe estudo independente que confirme ou conteste. Separe em duas colunas: o que a empresa diz e o que um terceiro mediu. Sem fonte aberta, a afirmação não entra.

### 4. Três roteiros de uma lição

Em `C-40-roteiros.md`, a mesma lição escrita de três jeitos. O assunto é um só: **por que o Estreito de Ormuz importa**. A lição dura cerca de três minutos e tem de 8 a 12 telas.

- **Roteiro A, exercícios curtos:** toda tela é uma ação rápida (tocar no mapa, escolher entre duas, ordenar três, completar uma frase), no estilo do Duolingo. Nenhuma tela só de leitura.
- **Roteiro B, história com escolhas:** um personagem conduz uma situação (um navio que precisa sair do Golfo) e a pessoa decide o que fazer; a história mostra a consequência.
- **Roteiro C, o seu, se você achar que há um terceiro formato melhor** para este conteúdo a partir do que levantou. Diga de que aplicativos ele vem.

Para cada tela de cada roteiro: quem fala (personagem), a fala, o que a pessoa faz, o que se mexe na tela (mapa, navio, número, personagem) e o `id` do fato de `C-34-fatos.json` que sustenta a tela.

Regras dos roteiros, que valem para os três:

- Uma fala tem no máximo 140 caracteres. A tela nunca tem mais de duas falas.
- A lição inteira responde a uma pergunta só, dita na primeira tela.
- Toda pergunta se responde raciocinando a partir de algo que a lição já mostrou. Nenhuma depende de saber de cor. No máximo quatro opções.
- A última tela pede uma conclusão que usa pelo menos duas coisas vistas antes.
- Só entram fatos de `C-34-fatos.json`, com o número, a unidade e o ano como estão lá.
- Personagens: o tucano Rumo já existe (guia de estilo em `codex/entregas/C-32-guia-de-estilo.md`). Se o roteiro pedir outro personagem, descreva em duas linhas quem é e por que a lição precisa dele. **Não gere imagem.**

### 5. Validador

Um script `codex/entregas/C-40-validar.mjs` (Node puro, sem dependência) que confere os dois arquivos JSON: tipo de cada campo, classe de fonte e tipo de mecânica entre os valores permitidos, toda fonte com endereço e data de leitura, todo campo nulo com motivo, pelo menos 20 mecânicas, e todo `id` de fato citado existindo em `C-34-fatos.json`. Ele também confere, em `C-40-roteiros.md`, que nenhuma fala passa de 140 caracteres e que todo `id` de fato citado existe. Termina com "OK: nenhum erro" ou lista os erros e sai com código 1.

### 6. Relatório

Escreva depois de validar tudo. As contagens saem dos arquivos por script.

## Arquivos que você pode criar ou alterar

Só estes, todos novos:

- `codex/entregas/C-40-aplicativos.json`
- `codex/entregas/C-40-mecanicas.json`
- `codex/entregas/C-40-roteiros.md`
- `codex/entregas/C-40-validar.mjs`
- `codex/entregas/C-40-relatorio.md`

## O que entregar no relatório

- A tabela dos aplicativos: duração da sessão, número de telas, tipos de exercício e o que faz voltar.
- Quantos campos vieram de fonte `oficial`, `observado` e `terceiro`, e quantos ficaram nulos.
- As mecânicas agrupadas por tipo, com o que cada uma pede.
- As cinco mecânicas que você poria primeiro no nosso jogo, em ordem, e por quê. E as que você deixaria de fora, e por quê.
- O que os aplicativos estudados **não** fazem e o nosso jogo faz hoje (por exemplo: tela só de leitura, lista longa de opções).
- A seção "o que dizem que funciona, e com que evidência".
- O que foi conferido abrindo a página e o que não foi.
- Uma resposta direta: qual dos três roteiros você recomenda para o primeiro protótipo, e por quê.

## Pronto quando

- [ ] `C-40-aplicativos.json` tem a ficha dos seis aplicativos da lista mínima, cada campo com fonte e classe, ou nulo com motivo.
- [ ] `C-40-mecanicas.json` tem pelo menos 20 mecânicas, cada uma com tipo, onde aparece, o exemplo com fato da C-34 e o que pede.
- [ ] `C-40-roteiros.md` tem os três roteiros, de 8 a 12 telas cada um, dentro das regras dos roteiros.
- [ ] `node codex/entregas/C-40-validar.mjs` termina com "OK: nenhum erro".
- [ ] O relatório recomenda um roteiro para o primeiro protótipo, e as contagens dele batem com os arquivos.
- [ ] `git diff --stat main` só mostra os cinco arquivos novos; nenhuma imagem entrou no repositório.
- [ ] `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] PR aberto com o título `C-40 · Jogo: como os melhores aplicativos ensinam em três minutos`, no formato do `AGENTS.md`, e aviso na caixa de pedidos.
