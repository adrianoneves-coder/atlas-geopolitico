# C-46 · Jogo: plano visual da unidade de Ormuz, tela por tela

**Tipo:** pesquisa de imagem e redação. Não altera o aplicativo, a página do jogo, o laboratório nem os dados. Não baixa imagem para o repositório e não gera imagem.
**Branch:** `codex/c-46-plano-visual-da-unidade`
**Meta:** Jogo, etapa 2 (o formato do jogo).
**Ordem:** só começa com a C-41 na `main` (o roteiro em `codex/entregas/C-41-quadros.json`). Com a C-41 mesclada, é a primeira da fila: faça antes da C-44, da C-45 e da C-39.
**Depois desta:** o Claude monta a unidade (A-98 e seguintes) usando o plano visual que o dono aprovar. O dono escolhe as imagens, e só então elas são baixadas.

## Contexto

O dono leu o roteiro da unidade de Ormuz (C-41) e gostou, com uma ressalva. Palavras dele, em 2026-12-18: "precisamos pensar nos estímulos visuais, so passar pelo mapa pode ficar chato, devemos pensar em mais coisas, imagens mais reais", e "fico com medo de ficar pouco estimulante".

A ressalva tem número: das 46 telas do roteiro (quatro lições de oito telas, as duas aberturas da cena com três telas cada e as oito telas do desfecho), **as 46 usam o mapa como imagem**. Nenhuma mostra uma foto, um gráfico, um documento ou um personagem em cena.

O produto, nas palavras do dono, é "um duolingo de geopolitica, historia e economia", e ele quer que o jogo dê "a sensação que a pessoa tá conhecendo o mundo sem sair de casa". O episódio da unidade é real (a crise de Ormuz de 2026), então existe material real para mostrar: o estreito visto de cima, navio-tanque, refinaria, posto, o gráfico do preço, o documento do governo.

Esta tarefa não reescreve o roteiro. Ela diz, para cada tela, **o que a pessoa vê**, e levanta as imagens reais que dá para usar.

Leia antes de começar: `codex/entregas/C-41-roteiro.md`, `codex/entregas/C-41-quadros.json`, `codex/entregas/C-41-fatos.json`, `codex/entregas/C-43-modelo.json`, `atlas/lab/unidade/LEIAME.md` e as cinco páginas de `atlas/lab/animacoes/`.

## O que fazer

### 1. O tipo visual de cada tela

Para cada uma das 46 telas, na ordem do `C-41-quadros.json`, escolha **um** tipo visual principal desta lista fechada:

| Tipo | Regra | Exemplo de fronteira |
|---|---|---|
| `mapa` | O mapa parado ou com voo de câmera, com lugar aceso, ponto ou rota. É o que o tocador faz hoje. | Tela de tocar no estreito: é `mapa`, mesmo que a rota apareça depois do toque. |
| `animacao` | Um movimento que conta alguma coisa: os cinco protótipos de `atlas/lab/animacoes/` (navios, fluxo, preço, onda, cena) ou um movimento novo que você descrever. | Navios parando na fila é `animacao`, não `mapa`, mesmo sendo desenhada sobre o mapa. |
| `foto` | Fotografia real de um lugar ou de uma coisa: navio-tanque, terminal, refinaria, porto, posto, caminhão. | Foto de astronauta que mostra o estreito inteiro é `satelite`, não `foto`. |
| `satelite` | Imagem real feita de órbita ou de avião: o estreito, o golfo, o porto vistos de cima. | Mapa desenhado com relevo não é `satelite`: é `mapa`. |
| `grafico` | Gráfico desenhado pelo jogo com número real, com fonte e ano: a curva do Brent, a composição do litro, barras de quem compra o petróleo. | Uma curva de exemplo, sem número real, é `animacao` com o selo "simulação". |
| `numero` | Um número real, grande, sozinho na tela, com a unidade, a fonte e o ano. | "20,9 milhões de barris por dia" sozinho é `numero`; o mesmo valor numa barra ao lado de outros é `grafico`. |
| `documento` | Um documento ou uma manchete real mostrada como cartão: órgão ou veículo, data, uma frase curta entre aspas e o endereço. | A nota do Ministério de Minas e Energia é `documento`. Um texto que o jogo escreve resumindo a nota é só a fala da tela. |
| `personagem` | O Rumo ou a Lia em cena, com cenário (o porto, o posto), ocupando a imagem. | O rosto pequeno do personagem ao lado da fala não conta: quase toda tela tem. |

Uma tela pode ter um tipo de apoio (`apoio`), também da lista, quando a imagem muda no meio da tela (por exemplo: `mapa` até o toque, `foto` na descoberta). O tipo principal é o que a pessoa vê por mais tempo.

Regras de variedade, que o validador confere:

- nenhuma lição e nenhum bloco da cena com mais de **duas telas seguidas** do mesmo tipo principal;
- cada lição com pelo menos **quatro tipos principais diferentes** e pelo menos **uma** tela `foto` ou `satelite`;
- no conjunto das 46 telas, `mapa` como tipo principal em **no máximo 40%**;
- tela dos tipos `tocar-no-mapa` do roteiro continua `mapa` (a pessoa precisa do mapa para tocar), podendo ganhar apoio.

Se uma regra não der para cumprir sem forçar, não force: deixe a tela como está, marque `excecao` com o motivo e conte no relatório.

Para cada tela, escreva também, em uma ou duas frases, **o que aparece e quando** (antes da resposta, depois da resposta), e por que essa imagem ajuda a entender o elo da cadeia. A imagem serve ao raciocínio: foto bonita que não explica nada não entra.

### 2. As imagens reais

Para cada tela `foto` ou `satelite` (principal ou apoio), até três imagens candidatas. De cada uma, abrindo a página dela:

- a tela a que serve, o endereço da página e o endereço direto do arquivo;
- título, autor ou crédito, no texto exato que a página pede;
- a licença daquela imagem (não a da fonte em geral: no Wikimedia Commons cada arquivo tem a sua) e o endereço do texto da licença;
- a classe da licença, uma só, pela mesma tabela da C-39: `livre`, `livre com condição`, `proibido sem licença`, `não diz`, `não conferido`. **Só entram como candidatas as `livre` e as `livre com condição`.** Prefira `livre`. Foto de agência de notícias, de banco de imagens e de rede social é `proibido sem licença` e não entra;
- data da foto, se a página disser, e se ela é do episódio de 2026 ou de outra época. Imagem de outra época entra, mas a legenda no jogo tem de dizer o ano: registre a legenda proposta;
- largura, altura e tamanho em bytes (o tamanho sai do cabeçalho da resposta, sem baixar o arquivo para o repositório);
- uma frase dizendo o que a imagem mostra, **só com o que a página afirma**;
- se a imagem tem texto ou rótulo embutido, e em que idioma;
- se mostra rosto de pessoa identificável (se mostrar, não entra);
- a sua nota de 1 a 3 para "dá a sensação de estar vendo o lugar", com uma linha de motivo.

Onde procurar primeiro: NASA Earth Observatory e Gateway to Astronaut Photography of Earth, NASA Worldview, Copernicus Sentinel-2 e as galerias da ESA, USGS Landsat, Wikimedia Commons, os bancos de imagens de órgãos públicos (Marinha do Brasil, Agência Brasil, EIA, U.S. Navy e outros que publiquem em domínio público ou com licença aberta). Se a C-39 já estiver na `main`, use as fichas de fonte dela em vez de refazer; se não estiver, abra a página de termos de cada fonte que usar e registre o endereço e a data de leitura.

Tela sem candidata boa fica com a lista vazia e o motivo. Diga isso com todas as letras no relatório: é melhor saber agora que não existe foto livre de um terminal do que descobrir na montagem.

**Não baixe imagem para o repositório e não gere imagem.** Esta tarefa entrega endereços e fichas. Quem escolhe é o dono; quem baixa é o Claude, depois da escolha.

### 3. Gráficos, números e documentos

Para cada tela `grafico`, `numero` ou `documento`:

- o fato que ela mostra, pelo `id` em `C-41-fatos.json` ou em `C-43-fatos.json`. Se precisar de um fato que não está em nenhum dos dois, levante-o com a mesma ficha da C-41 (valor, unidade, ano, fonte, endereço, data de leitura, página aberta ou não) num bloco `fatos_novos`;
- para `grafico`: o tipo (linha, barras, barra empilhada), os pontos ou as séries com os valores, o que fica em destaque e a frase que a pessoa tem de conseguir dizer depois de olhar;
- para `documento`: órgão ou veículo, data, título, o endereço e a frase citada, com **no máximo 15 palavras** entre aspas, copiada da página aberta. Documento oficial é preferível a notícia;
- número simulado não entra como `numero` nem como `grafico`: leva o selo "simulação" e a premissa, como no resto do jogo.

Memória do modelo não é fonte. Fato que veio de trecho de busca, sem abrir a página, fica marcado na observação.

### 4. Personagem e cenário

Para cada tela `personagem`: quem aparece, com que expressão, em que cenário e fazendo o quê. Não desenhe nem gere nada: a arte é a tarefa C-47. Liste no relatório as expressões e os cenários que o plano pede, para a C-47 saber o que produzir.

### 5. O documento para o dono ler

`codex/entregas/C-46-plano-visual.md`, gerado por script a partir do JSON, para o dono ler no celular pelo GitHub:

- no topo, um quadro com a contagem de telas por tipo, antes (46 `mapa`) e depois;
- uma seção por lição e por bloco da cena; em cada uma, uma linha por tela: o número, a fala resumida em até 12 palavras, o tipo visual e o que aparece;
- nas telas `foto` e `satelite`, a candidata de nota mais alta mostrada como imagem pelo endereço direto (`![descrição](endereço)`), com o crédito e a licença embaixo. A imagem é só referenciada, não entra no repositório;
- no fim, a lista do que ficou sem imagem e por quê.

Frases curtas. O dono lê isso para decidir, não para estudar.

### 6. Validador

`codex/entregas/C-46-validar.mjs` (Node puro, sem dependência) confere: as 46 telas do `C-41-quadros.json` presentes, na ordem, cada uma com um tipo principal da lista; as regras de variedade (ou a `excecao` com motivo); toda candidata com endereço da página, endereço do arquivo, crédito, licença, classe permitida e data de leitura; toda tela `grafico`, `numero` e `documento` apontando para um fato que existe; citação de documento com até 15 palavras; todo campo nulo com o motivo. Termina com "OK: nenhum erro" ou lista os erros.

### 7. Relatório

Escreva depois de validar. As contagens saem dos arquivos por script.

## Arquivos que você pode criar ou alterar

Só estes, todos novos:

- `codex/entregas/C-46-plano-visual.json`
- `codex/entregas/C-46-imagens.json`
- `codex/entregas/C-46-plano-visual.md`
- `codex/entregas/C-46-gerar.mjs` (monta o `.md` a partir dos dois JSON)
- `codex/entregas/C-46-validar.mjs`
- `codex/entregas/C-46-relatorio.md`

## O que entregar no relatório

- A contagem de telas por tipo principal, por lição e no total.
- Quantas telas `foto` e `satelite` têm candidata `livre`, quantas só `livre com condição` e quantas ficaram sem nenhuma.
- As cinco melhores imagens do conjunto, na sua opinião, e por quê.
- As exceções às regras de variedade, com o motivo de cada uma.
- A lista de expressões e cenários que a C-47 precisa produzir.
- O que o tocador de hoje ainda não sabe mostrar (por exemplo: foto em tela cheia, cartão de documento, gráfico de barras), para o Claude saber o que construir.
- O que foi conferido abrindo a página e o que não foi; quantos fatos vieram só de trecho de busca.
- Uma resposta direta: com imagem livre, dá para a unidade deixar de ser "só mapa"? Onde ela continua fraca?

## Pronto quando

- [ ] `C-46-plano-visual.json` tem as 46 telas, cada uma com tipo principal, descrição do que aparece e o motivo.
- [ ] `mapa` é o tipo principal de no máximo 40% das telas, e as regras de variedade passam ou têm exceção com motivo.
- [ ] `C-46-imagens.json` tem as candidatas, cada uma com a licença da própria imagem, a classe e o crédito no texto exato; nenhuma `proibido sem licença`.
- [ ] `C-46-plano-visual.md` foi gerado por `node codex/entregas/C-46-gerar.mjs` e mostra as imagens pelo endereço.
- [ ] `node codex/entregas/C-46-validar.mjs` termina com "OK: nenhum erro".
- [ ] O relatório responde se dá para a unidade deixar de ser "só mapa", e as contagens dele batem com os arquivos.
- [ ] `git diff --stat main` só mostra os seis arquivos novos; nenhuma imagem entrou no repositório.
- [ ] `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] PR aberto com o título `C-46 · Jogo: plano visual da unidade de Ormuz, tela por tela`, no formato do `AGENTS.md`, e aviso na caixa de pedidos.
