# Arte final da Lia e do Rumo

Personagens originais desenvolvidos para o Atlas, no traço escolhido em C-47. Arte gerada no chat do Codex para uso neste projeto, sem marcas, texto ou personagens de terceiros. O porto é uma ilustração ficcional.

- `lia-neutra.png`, `lia-atenta.png`, `lia-investigando.png`, `lia-preocupada.png`, `lia-satisfeita.png` e `rumo-palpite.png`: bustos RGBA de 512 × 512.
- As seis versões `-128.png` são reduções Lanczos de 128 × 128 para os balões.
- `lia-corpo.png` e `rumo-corpo.png`: 512 × 768, RGBA, mesma escala de palco. Rumo tem cerca de 65% da altura de Lia. Os dois se olham, com os pés sobre o mesmo chão.
- `porto.webp`: cenário sem personagens de 1280 × 960. A borda do cais aparece a 54% da altura.
- `porto-celular.webp`: recorte central de 750 × 680, feito por script.

A [prancha](../../../../codex/entregas/C-48-prancha.md) mostra a escala proposta. O [relatório](../../../../codex/entregas/C-48-relatorio.md) fornece os detalhes e os pedidos de geração.

Os dois navios e o caminhão das cenas não têm arquivo aqui: são desenhados por código em `../pecas.js`, e o catálogo `palco.json` os marca com `desenho` em vez de `arquivo`. Para usar uma imagem no lugar de um deles, ver "Peça desenhada por código" no [LEIAME do tocador](../LEIAME.md).

## A turma (A-126)

- `turma/<quem>-<rosto>.png`: Bia, Tuca, Cara e Piter com os rostos `neutro`, `pensando`, `acertou` e `errou`, e Uni com `acertou`. São reduções dos originais de `personagens/expressoes/` (600 px de altura, 128 cores, transparência), sem mudança no desenho: 7 a 14 KB cada. Mudou o original, refazer a redução.
- `epoca/<quem>-<roupa>-360.png`: as roupas de época que o tocador usa. As roupas são ilustração, não prova do que se vestia no dia a dia.
- Quem usa: `../turma.js` (ver "A turma" no [LEIAME do tocador](../LEIAME.md)).

## C-52 · Fundos e peças

- `cais-vazio.webp`, `refinaria.webp` e `patio-caminhoes.webp` têm 1280 × 960. Os respectivos `-celular.webp` são recortes centrais de 750 × 680. Linha dos pés proposta a 78% nos três. No cais, mar livre entre 39% e 52%. Chão livre a partir de 55% no cais, 58% na refinaria e 54% no pátio.
- Alternativas ao desenho em código, com frente à direita. `navio-tanque-a.png` (vermelho) e `navio-tanque-b.png` (azul) têm 1024 × 512, largura de palco de 36% e linha de flutuação a 98% da imagem. `caminhao-tanque.png` tem 768 × 384, largura de 28% e base a 97,4%. Alinhar os cascos a 46–51% do palco e os pneus a 66%.
- Rumo em busto de 512 × 512, `rumo-apontando.png` e `rumo-surpreso.png`, também em 128 × 128 com o sufixo `-128`. As poses `rumo-corpo-{apontando,surpreso,comemorando,pensando}.png` têm 512 × 768 e pés a 97% da altura.
- Lia em `lia-corpo-{apontando,sinalizando,anotando,preocupada,comemorando}.png`, 512 × 768 e sola a 98,2%. Na [prancha](../../../../codex/entregas/C-52-prancha.md) os dois quadros de personagem ocupam 57,35% da altura do palco.
- Bustos de 512 × 512 e versões `-128.png` de 128 × 128. Para piscar, alternar `lia-neutra.png` com `lia-neutra-pisca.png`, ou `rumo-neutro.png` (cópia de `guia-neutro.png`) com `rumo-neutro-pisca.png`. Para cada personagem, usar os pares `{lia,rumo}-acerto-{1,2}.png` e `{lia,rumo}-erro-{1,2}.png`. Dentro de cada par só muda a região do olho.
