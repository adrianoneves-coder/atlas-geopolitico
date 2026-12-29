# Visual novo do jogo: telas de referência

Desenho das telas da lição 1 de Dinheiro, para quem for aplicar o visual no tocador. É referência: não é o jogo e nada aqui funciona ao toque.

O dono aprovou a direção em 2026-12-28 ("Seguir com esse visual") e confirmou a paleta para uso no jogo ("Confirmo, aplica"). As oito telas foram desenhadas depois da primeira resposta e ele ainda não comentou uma por uma. **O texto das telas é exemplo.** Quem manda no texto é a lição.

- `todas-as-telas.png`: as oito lado a lado.
- `telas/`: uma por arquivo, 375 × 812 em dobro de resolução.
- `telas.html`: o que gera as imagens. Abrir por um servidor na raiz do repositório.

## Cores

| Onde | Cor |
|---|---|
| Texto, botão principal, opção escolhida | `#231b33` |
| Fundo da trilha | `#e4dbff` |
| Fundo da pergunta | `#ffd84a` |
| Área da cena | `#ef6a3a` |
| Fundo da tela de mapa | `#43b0f1` |
| Mar, terra, país marcado | `#23527b`, `#a8e06a`, `#ef6a3a` |
| Globo da trilha: mar, terra | `#6b3fd4`, `#c9f26b` |
| Fundo do fim, chão da cena do fim | `#f9abcb`, `#fedd2c` |
| Opção, balão, folha de retorno | `#ffffff` |
| Destaque (palavra nova, etiqueta) | `#fedd2c` |
| Parte ainda não feita, na trilha | `#b9a9ec`, com número em `#231b33` |
| Texto de chamada ("Comece aqui", "Dica do Piter") | `#9c3412` |
| Certo, errado | `#1c7c4a`, `#b3261e` |
| Link da fonte, sobre branco | `#5b5270` |

As cores dos personagens estão em `personagens/LEIAME.md`.

## Medidas, em 375 × 812

| Peça | Medida |
|---|---|
| Margem lateral | 20 px; títulos, 22 px |
| Título da pergunta | 25 px, peso 900, entrelinha 1,13 |
| Título da trilha | 34 px, peso 900; no fim, 36 px |
| Texto comum e balão | 16 px, peso 700 |
| Opção | altura 54 px, canto 19 px, letra 18 px, intervalo de 10 px |
| Botão | altura 56 px, canto 20 px, letra 18 px, peso 900 |
| Barra de progresso | altura 14 px; trilho branco a 60%, preenchimento `#231b33` |
| Folha de retorno | cantos de cima com 32 px |
| Círculo da trilha | 72 px |

A opção tem uma sombra seca embaixo (4 px, `#231b33` a 15%). Fora ela, não há sombra nem contorno.

A letra das imagens é a Inter Display. O jogo não baixa fonte: usar a do sistema, no peso mais alto que ela tiver. O título pode quebrar em outro ponto.

## O que vai em cada tela

De cima para baixo, sempre: progresso, pergunta, cena, opções, botão. A cena ocupa o que sobra, e é ela que encolhe em tela baixa.

| Tela | Quem aparece | Observação |
|---|---|---|
| 1. Trilha | Bia | A próxima parte é o único círculo laranja |
| 2. Pergunta | Tuca | Dá o palpite errado num balão, sem dizer que é errado |
| 3. Resposta errada | Bia | A certa aparece marcada; a folha explica o porquê |
| 4. Dica | Piter | Só quando a pessoa pede; ajuda a pensar, não entrega |
| 5. Acerto | Bia | A palavra nova vem com fundo amarelo |
| 6. Mapa | Cara | País marcado com cor e alfinete |
| 7. Ordenar | Tuca | Ainda em avaliação: o dono não quer a cena de ordenar como padrão |
| 8. Fim | Uni | Até três ideias da lição, uma linha cada |

Em 360 × 640, as telas 3 e 7 perdem o personagem da cena para o texto caber.

## Conferido, e o que mudou por isso

- Todo texto ativo tem pelo menos 4,5 para 1 de contraste. O botão desativado fica fora dessa conta.
- País marcado em amarelo sobre terra verde se confundia em protanopia e deuteranopia. Passou a laranja, com alfinete.
- Certo e errado ficam próximos em deuteranopia: sempre com ícone de forma diferente (círculo com ✓, quadrado com ✕) e palavra.
- Número branco sobre `#b9a9ec` não passava; ficou escuro. Barra laranja sobre amarelo também não; ficou escura.
- A roupa da Uni é do mesmo rosa do fundo do fim: atrás dela vai o amarelo.
- As oito cabem sem rolagem em 375 × 812 e em 360 × 640.

## Falta

- Telas em 1280 px: não foram desenhadas.
- Entrada, Progresso e barra de navegação: não foram desenhadas.
- Expressões dos personagens (acertou, errou, pensando): cada um tem uma só.
- Teste em celular de verdade. Os desenhos daqui são SVG; no Samsung Internet do dono, SVG sai com cor errada, então no jogo a cor vai em canvas ou PNG.
