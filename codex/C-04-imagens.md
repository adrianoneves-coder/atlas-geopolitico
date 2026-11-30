# C-04 · Ícone do aplicativo e imagem de compartilhamento

**Tipo:** geração de imagem. Não altera o código do aplicativo.
**Branch:** `codex/c-04-imagens`

## Contexto

O Atlas está publicado em `https://adrianoneves-coder.github.io/atlas-geopolitico/`, mas não tem ícone (a aba do navegador mostra o ícone padrão) e, quando o link é colado no WhatsApp, no X ou no LinkedIn, aparece sem imagem. Esta tarefa cria as imagens. Quem liga as imagens no `index.html` é o Claude, depois, numa tarefa própria.

Neste projeto, imagem gerada por IA só pode ser feita pelo gerador de imagens do próprio Codex, nunca por API externa nem por outro serviço.

## Identidade visual do Atlas

Abra o site antes de começar e siga o que está lá:

- Fundo escuro azulado, quase preto (`#05070c` no fundo, `#0a1220` no oceano, `#0d111a` nos painéis), com estrelas discretas.
- Um globo terrestre azul, com os países em tons de azul (do `#0d366b` ao `#cde2fb`).
- Azul de destaque `#3987e5`. Texto claro `#f0efec`.
- Essas cores estão no `:root` de `atlas/css/styles.css` e nas paletas de `atlas/js/app.js`.
- Clima sóbrio, de painel de dados. Nada de bandeiras, mapas políticos coloridos, armas, soldados ou rostos.

## O que criar

1. **Ícone do aplicativo** — um globo estilizado, simples o bastante para ser reconhecido em 16 px.
   - `atlas/img/icone-512.png` (512 × 512, fundo escuro, cantos retos: o sistema arredonda)
   - `atlas/img/icone-192.png` (192 × 192, mesma arte)
   - `atlas/img/icone-32.png` (32 × 32, versão simplificada se a arte não ficar legível)
   - Sem texto dentro do ícone.

2. **Imagem de compartilhamento** — o que aparece quando o link é colado numa rede social.
   - `atlas/img/compartilhar.png` (1200 × 630)
   - O globo à direita ou ao centro, e espaço livre e limpo à esquerda para o título.
   - **Sem nenhum texto gerado pela IA dentro da imagem** (texto gerado costuma sair com erro de grafia). Deixe a área do título vazia; o título é aplicado depois por código.
   - Nada importante a menos de 60 px das bordas: as redes cortam.

3. **Fundo para os cartões de países** — o Atlas gera cartões de 1080 × 1350 para postar; hoje o fundo é uma cor lisa.
   - `atlas/img/fundo-cartao.png` (1080 × 1350)
   - Textura muito discreta (estrelas, curvatura do globo num canto), escura, sem nenhum elemento na faixa central, onde vão os números. O texto claro por cima precisa continuar legível.

## Cuidados

- Cada PNG com menos de 400 kB. Comprima se precisar.
- Confira as dimensões exatas de cada arquivo depois de gerar.
- Não use marca, logotipo ou personagem de terceiros.
- Gere pelo menos três variações de cada peça, escolha a melhor e guarde as outras em `codex/entregas/C-04-alternativas/` para o dono escolher.

## Arquivos que você pode criar ou alterar

- `atlas/img/icone-512.png`, `atlas/img/icone-192.png`, `atlas/img/icone-32.png`
- `atlas/img/compartilhar.png`
- `atlas/img/fundo-cartao.png`
- `codex/entregas/C-04-alternativas/*`
- `codex/entregas/C-04-relatorio.md`

Não altere o `atlas/index.html` nem o `atlas/js/app.js`.

## O que entregar no relatório

- A lista dos arquivos com dimensões e tamanho em kB.
- O pedido (prompt) usado em cada imagem escolhida, para dar para refazer.
- Uma frase sobre por que cada escolhida ganhou das alternativas.

## Pronto quando

- Os cinco arquivos existem nas dimensões pedidas e abaixo do limite de tamanho.
- Nenhuma imagem tem texto.
- O ícone de 32 px ainda parece um globo.
- O PR está aberto, com as imagens visíveis na descrição.
