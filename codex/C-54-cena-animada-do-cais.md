# C-54 · Jogo: cena animada do cais (protótipo de animação, como alternativa)

**Tipo:** animação e desenho de movimento, em código. Só cria arquivos novos numa pasta própria; não altera o tocador, as unidades nem os dados.
**Branch:** `codex/c-54-cena-animada-do-cais`
**Meta:** Jogo, etapa 2 (o formato do jogo).
**Ordem:** depois do lote 1 da C-52 (cenários e navios). Se a C-52 ainda não tiver entregado o lote 1, comece com a arte que já existe (`porto.webp`, `lia-corpo.png`, `rumo-corpo.png`) e troque depois.
**Depois desta:** o dono compara este protótipo com a cena do tocador e decide o que do seu movimento entra no jogo; a ligação com o tocador é do Claude (item `A-xx`).

## Contexto

Em 2026-12-22 o dono jogou a unidade 1 da trilha do petróleo e disse: "as cenas precisam ficar mais animadas e interessantes". Em 2026-12-23, sobre você: "codex é pika em jogo, animação. motion desegin tbm... as vezes como alternativa é boa tbm".

O Claude está pondo um palco de arte nas cenas do tocador (item A-114 do `BACKLOG.md`: cenário ao fundo, personagens de corpo inteiro, movimento simples em código). Esta tarefa é a **alternativa**: você faz, do seu jeito, a mesma cena como uma animação solta, sem as amarras do tocador, para o dono ver até onde o movimento pode ir. O que ficar bom vira referência (tempos, curvas, composição) ou entra no tocador depois.

A cena é a da unidade 1, "dois navios e um cais" (leia a parte `cena` de `atlas/lab/unidade/unidades/petroleo-u1-fable.json`, na `main`): manhã no porto; a Lia cuida de um cais só e tem uma fila de caminhões de tanque vazio; chegam dois navios, um veio buscar petróleo bruto e o outro traz diesel; o que traz diesel encosta primeiro, porque diesel é derivado, pronto para o tanque, e petróleo bruto não move caminhão; os caminhões enchem e saem; o Rumo comemora.

Já existe um laboratório de animações seu em `atlas/lab/animacoes/` (`cena.html`, `navios.html`, `animacoes.js`): leia antes, para manter o jeito de carregar e as convenções.

## O que fazer

Uma página nova, `atlas/lab/animacoes/cena-cais/index.html`, com o JS e o CSS dela na mesma pasta, que toca a cena inteira como uma animação de 20 a 30 segundos, em canvas e imagens:

1. **Composição em camadas**: cenário ao fundo, mar, navios, cais, caminhões, personagens na frente. As camadas se movem em velocidades diferentes quando a vista desliza (paralaxe leve).
2. **Sequência**, em seis momentos, cada um com uma legenda curta em português embaixo (o texto é HTML, não imagem):
   - o cais vazio, a fila de caminhões parada, a Lia olha a fila;
   - os dois navios aparecem no mar, um depois do outro;
   - a Lia sinaliza e o navio que traz diesel encosta;
   - os caminhões enchem, um por um, e saem da fila;
   - o outro navio encosta e carrega petróleo bruto;
   - o Rumo comemora e a cena fecha.
3. **Vida nos personagens**: respiração (um balanço leve), piscar, troca de pose nos momentos certos, entrada e saída com antecipação e acomodação. Use as poses e os quadros da C-52 quando existirem; enquanto não existirem, faça com o que há (transformações da imagem inteira) e deixe no código o ponto de troca marcado.
4. **Vida no cenário**: água que se mexe, navio que balança, fumaça ou gaivota ao fundo, luz da manhã. Tudo desenhado em canvas ou feito com imagem; nada de SVG.
5. **Controles**: tocar e pausar, recomeçar, e pular para cada um dos seis momentos. A animação não começa com som.
6. **Guia de movimento**: `atlas/lab/animacoes/cena-cais/LEIAME.md`, com a tabela dos tempos (duração de cada momento, de cada entrada e saída), as curvas usadas (nome e fórmula), as escalas e posições de cada peça em porcentagem do palco, e o que você recomenda levar para o tocador, em ordem de efeito por esforço.

## Regras desta tarefa

- JavaScript puro, sem dependência, sem build, sem biblioteca de animação. Canvas 2D e imagens. Nada de SVG novo (no celular do dono, Samsung Internet com tema escuro, só canvas e imagem saem com as cores certas).
- Funciona em 375 px de largura (celular em pé) e em 1280 px, sem rolagem lateral. Em 375 px o palco tem 375 × 340 px, como o do tocador; faça a composição caber aí.
- Respeite "reduzir movimento" do aparelho (`prefers-reduced-motion`): nesse caso, mostre os seis momentos como quadros parados que a pessoa avança.
- Leve: a página inteira (código e imagens novas) abaixo de 1,5 MB; mantém o ritmo num celular comum (meça os quadros por segundo e ponha o número no relatório, dizendo em que aparelho ou emulação mediu).
- Nenhum número e nenhum fato novo na tela: as legendas só dizem o que a cena da unidade já diz. Use sempre "petróleo bruto" por extenso, nunca "bruto" sozinho.
- Imagem nova, se precisar (uma gaivota, uma onda, fumaça), só pelo gerador do próprio Codex, sem texto, marca, bandeira ou rosto de pessoa real, e dentro da pasta desta tarefa. Nada de gasto: sem chave de API, sem crédito extra, sem serviço pago.
- Não altere nenhum arquivo que já existe em `atlas/` (nem `atlas/lab/animacoes/index.html`, nem `atlas/lab/index.html`): o Claude põe o link para a sua página.

## Arquivos que você pode criar ou alterar

- Novos, em `atlas/lab/animacoes/cena-cais/`: `index.html`, o JS, o CSS, o `LEIAME.md` e, se precisar, uma pasta `arte/` com as imagens novas.
- `codex/entregas/C-54-relatorio.md` e, se fizer, capturas dos seis momentos em `codex/entregas/C-54-quadro-N.webp` (375 px de largura).

## O que entregar no relatório

- O endereço da página e como tocar.
- A tabela dos seis momentos com a duração e o que se move em cada um.
- Os quadros por segundo medidos, e onde.
- O que ficou com arte provisória esperando a C-52, peça por peça.
- O que você recomenda levar para o tocador primeiro, e o que acha que não vale o esforço.
- O que ficou de fora e por quê.

## Pronto quando

- [ ] `atlas/lab/animacoes/cena-cais/index.html` toca a cena inteira, com os seis momentos, as legendas e os controles.
- [ ] Funciona em 375 px e em 1280 px, sem rolagem lateral e sem erro no console.
- [ ] Com "reduzir movimento" ligado, a página mostra os seis momentos como quadros parados.
- [ ] Sem dependência, sem SVG novo, sem número ou fato novo na tela.
- [ ] O `LEIAME.md` da pasta traz a tabela de tempos, as curvas e as posições.
- [ ] `node --check` passa nos `.js` novos e `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] `git diff --stat main` só mostra arquivos novos em `atlas/lab/animacoes/cena-cais/` e em `codex/entregas/` desta tarefa.
- [ ] PR aberto com o título `C-54 · Jogo: cena animada do cais`, no formato do `AGENTS.md`, e aviso na caixa de pedidos.
