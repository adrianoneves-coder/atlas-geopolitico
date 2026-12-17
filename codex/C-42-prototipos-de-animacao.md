# C-42 · Laboratório: protótipos de animação para o mapa

**Tipo:** implementação de páginas independentes no laboratório. Não altera o Atlas, o jogo que está no ar nem o tocador de unidades. Não gera nem baixa imagem.
**Branch:** `codex/c-42-prototipos-de-animacao`
**Meta:** Jogo, etapa 2 (o formato do jogo).
**Ordem:** pode começar já. Não depende de nenhuma tarefa aberta e pode rodar junto com a C-41.
**Depois desta:** o dono abre cada protótipo no celular e diz quais ficam. O Claude leva os escolhidos para dentro do tocador (item `A-xx` próprio).

## Contexto

O plano do jogo que o dono aprovou em 2026-12-16 está no topo do `BACKLOG.md`. O produto, nas palavras dele, é "um duolingo de geopolitica, historia e economia". O Claude fez o tocador de unidades em `atlas/lab/unidade/` (leia o `LEIAME.md` de lá): lições curtas, só de exercícios, com um mapa em SVG que muda a cada tela.

O dono jogou a amostra no celular e disse: "crl ficou quente agr", "achei as trocas de telas iradas", "to sentindo que esse é o caminho". O que ele pediu a mais sobre a parte visual:

- "acho que dar pra ficar melhor alguns designs, princiapalmente do mapa";
- sobre a tela de estreito aberto e fechado: "ficou bom a animação, mas mais detalhes ou numa proxima tela ou outras fatos aqui deixaria mais interessante";
- num retorno anterior: "só texto e o mapa ali atrás é uma merda", ele quer estímulo visual e motion design moderno.

Ele também testou num Android e achou "um pouco mais travado". Então toda animação daqui tem de ser leve num celular comum.

Hoje o tocador tem quatro movimentos: a câmera que voa, a rota que se desenha, o número que sobe e o país que acende. Esta tarefa faz protótipos **isolados** de movimentos novos, para o dono escolher antes de qualquer um entrar no tocador.

## O que fazer

Cinco protótipos, cada um numa página própria em `atlas/lab/animacoes/`, que abre sozinha no celular. Cada página tem o mapa (ou o quadro) em cima, um botão que dispara a animação e um botão "De novo". Nada de texto longo.

Use o mesmo jeito de desenhar do tocador: SVG, JavaScript puro, sem dependência, sem arquivo de fora. Pode ler `atlas/vendor/countries-110m.json` e `atlas/vendor/topojson-client.min.js` e copiar trechos de `atlas/lab/unidade/mapa.js` para dentro dos seus arquivos. **Não altere nenhum arquivo de `atlas/lab/unidade/`.**

1. **Navios na rota.** Do Kuwait até o estreito de Ormuz, de três a seis navios pequenos (uma forma simples em SVG) andam pela rota em fila. Com o estreito aberto, eles saem para o oceano. Ao fechar, eles param e a fila cresce dentro do Golfo. É a tela de "aberto e fechado" com mais detalhe.
2. **O fluxo que seca.** A rota de Ormuz até Malaca como uma faixa cuja largura representa o volume. Com o estreito fechado, a faixa afina e os países de destino na Ásia perdem a cor, um depois do outro, com um atraso curto.
3. **O preço que sobe.** Um mostrador do preço do barril (ponteiro, termômetro ou linha que sobe; escolha um e diga por quê) ligado ao estado do estreito. Os valores são de exemplo e a página mostra o selo "simulação" bem visível: nenhum número daqui é dado.
4. **A onda da consequência.** Uma cadeia de quatro elos (estreito fecha, chega menos petróleo, o preço sobe, o diesel sobe no Brasil) em que cada elo acende no mapa quando o anterior termina, com a câmera indo de um lugar ao outro. É a tela de `ordenar` depois da resposta certa.
5. **A fala em cena.** Dois personagens (use `atlas/jogo/img/guia-neutro-128.png` para o Rumo e uma caixa cinza com o nome "Lia" para a Lia) trocando três falas curtas: o balão entra, o texto aparece, o personagem que fala se destaca e o outro recua. Sem som. É a base da cena com personagens.

Uma página de índice, `atlas/lab/animacoes/index.html`, lista os cinco com uma linha cada. Acrescente **uma** entrada em `atlas/lab/index.html` apontando para esse índice, no mesmo formato das entradas que já existem, sem mudar mais nada ali.

### Regras de todos os protótipos

- **Macro, não micro.** Navio é navio, sem nome de empresa, frete, contrato ou cliente.
- **Nenhum dado inventado apresentado como fato.** Lugar e rota vêm de `atlas/lab/unidade/lugares.json` e dos pontos de desenho da amostra `atlas/lab/unidade/unidades/ormuz-amostra.json`. Número só entra se vier de `atlas/lab/unidade/fatos.json`, com o mesmo valor e ano; o resto leva o selo "simulação".
- **Leve.** Anime só `transform` e `opacity` (e o traço de rota, como o tocador já faz). Não mude `viewBox`, `width`, `height` ou `d` a cada quadro, salvo onde não houver outro jeito, e diga onde foi. Nada de `filter` nem sombra animada.
- **Medido.** Cada página mostra, num canto e em letra pequena, os quadros por segundo durante a animação (média e pior quadro), medidos com `requestAnimationFrame` e `performance.now()`. O relatório traz os números que você obteve e em que máquina e tamanho de janela.
- **Movimento reduzido.** Com `prefers-reduced-motion: reduce`, a animação pula para o estado final.
- **Tamanhos.** Funciona em 360 px e em 1280 px de largura, sem rolagem horizontal. Em 1280 px, uma coluna central de 520 px, como o tocador.
- **Toque e teclado.** Botões com pelo menos 44 px de altura e foco visível.
- **Cores.** As variáveis de cor de `atlas/lab/unidade/unidade.css`; copie o bloco `:root` para o seu CSS. Nada de paleta nova.
- Todas as páginas levam `<meta name="robots" content="noindex, nofollow">` e `<meta name="color-scheme" content="dark">`, como o tocador.

## Arquivos que você pode criar ou alterar

- Novos, dentro de `atlas/lab/animacoes/`: `index.html`, uma página por protótipo, e os `.js` e `.css` deles.
- `atlas/lab/index.html`: só a entrada nova da lista.
- `codex/entregas/C-42-relatorio.md` (novo).

## O que entregar no relatório

- O que cada protótipo mostra e como disparar.
- Os quadros por segundo medidos em cada um (média e pior quadro), com a máquina, o navegador e o tamanho da janela.
- O que em cada um anima fora de `transform` e `opacity`, e por quê.
- Qual você levaria primeiro para o tocador, e o que o tocador precisaria ganhar para isso (campo novo no arquivo da unidade, por exemplo).
- O que não foi verificado (celular de verdade, leitor de tela).

## Pronto quando

- [ ] Os cinco protótipos abrem pelo índice e rodam do começo ao fim, com "De novo".
- [ ] Nenhum arquivo de `atlas/lab/unidade/`, do Atlas ou do jogo foi alterado; em `atlas/lab/index.html` só entrou a entrada nova.
- [ ] Nenhuma dependência, nenhum arquivo de fora, nenhuma imagem nova no repositório.
- [ ] Todo número mostrado vem de `fatos.json` ou está sob o selo "simulação".
- [ ] Cada página mostra os quadros por segundo, e o relatório traz os números.
- [ ] Funciona em 360 px e em 1280 px, com toque e teclado, e respeita o movimento reduzido.
- [ ] `node --check` passa em todo `.js` novo e `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] PR aberto com o título `C-42 · Laboratório: protótipos de animação para o mapa`, no formato do `AGENTS.md`, e aviso na caixa de pedidos.
