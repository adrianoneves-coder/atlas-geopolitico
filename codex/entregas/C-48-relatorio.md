# C-48 · Arte final da Lia

Arte da Lia no traço 1 (serigrafia editorial), escolhido pelo dono na C-47. A [prancha](C-48-prancha.md) reúne os bustos, a tira de comparação e a montagem proposta para a cena de Ormuz. A Lia tem cinco expressões. O Rumo ganhou o palpite confiante e uma pose de corpo inteiro. O cenário portuário foi desenhado separadamente, com composição genérica e sem identificação de cidade.

Referências do próprio projeto, conferidas em 18/12/2026: [C-47](C-47-relatorio.md), [guia de estilo C-32](C-32-guia-de-estilo.md) e bustos existentes do Rumo em `atlas/jogo/img/`. A geração foi pelo gerador de imagens integrado ao chat do Codex, com transparência nativa e sem chave. Foram 11 tentativas ao todo: seis bustos, Lia de corpo inteiro, duas tentativas de Rumo de corpo inteiro e duas de porto. O primeiro Rumo de corpo inteiro olhava na direção errada; na segunda tentativa, olha para a Lia. O primeiro porto distribuía o navio e os tanques pelas laterais; na segunda tentativa, ambos estão inteiros aproximadamente entre 23% e 75% da largura. O recorte conserva os dois.

## Expressões e continuidade

| Expressão | Gesto e diferença visível | Uso proposto |
|---|---|---|
| Neutra | Cabeça de perfil em repouso, ombros soltos, boca fechada | Fala comum |
| Atenta | Olho mais aberto, palma levantada para comparar | Pergunta inicial, pista |
| Investigando | Cabeça inclinada, dois olhos visíveis, mão sob o focinho, sobrancelhas mais marcadas | Pergunta investigativa, pensando |
| Preocupada | Orelhas abaixadas, boca entreaberta, ombros erguidos, prancheta junto ao peito | Erro, consequência preocupante |
| Satisfeita | Sorriso com olho fechado, queixo erguido, polegar levantado | Acerto e fim da parte |

A tira a 68 px mostra os cinco gestos distintamente, mesmo com o rosto pequeno. A paleta, a camisa creme, as duas faixas do colete e o focinho são reconhecíveis em todas. Há diferenças geradas na distribuição dos recortes do pelo, no contorno dos bigodes, na proporção das orelhas, no tom laranja (mais intenso na preocupada) e na posição dos botões. Na investigando aparecem dois olhos e o focinho fica mais curto por causa da rotação. Na preocupada, a manga e a prancheta escondem parte das faixas. A Lia de corpo inteiro tem recortes de pelo ligeiramente mais finos e numerosos.

Rumo-palpite preserva o olho turquesa, a garganta clara, o bico, o lenço e o broche. Em comparação com o neutro, o olho está entrecerrado, a linha do bico muda e há pequenas diferenças na largura do bico, no desenho das penas e no brilho das cores. A cabeça e os ombros aparecem em proporções próximas às dos cinco bustos existentes. Na versão de corpo inteiro, os pés, a cauda e as asas aparecem, com o bico virado à esquerda.

## Escala e posicionamento

A linha dos pés proposta fica a 78% da altura do palco, acima do quinto inferior livre; a borda do cais aparece a cerca de 54% da altura do cenário. Os arquivos de corpo têm 512 × 768 e a mesma escala de exibição: a silhueta de Rumo ocupa aproximadamente 65% da altura útil da Lia (meta de 468 contra 720 px). A base visual dos dois fica próxima à borda inferior do quadro transparente. Na montagem de 750 × 680, usei os mesmos quadros de 260 × 390, alinhados pela parte inferior do alfa em y=530, com centros em x=300 e x=500. Isso equivale, no palco de 375 × 340, a 130 × 195 por quadro, linha de chão a 265 px e centros a 150 e 250 px. Para repetir em outro tamanho, use as proporções do palco. O cenário do computador pode mostrar a mesma área central em proporção 4:3, ajustando o encaixe conforme o palco.

A montagem com a dupla ocupa mais de metade da altura visual da cena e deixa o quinto inferior vazio. O porto tem céu diurno, tanques e navio-tanque, sem morro, prédio reconhecível, ponte ou identificação de cidade. A cena é ficcional. As imagens foram conferidas visualmente quanto a texto, marcas, bandeiras, armas e pessoas reais.

## Conferência

Python 3 com Pillow 11.3.0 já instalado foi usado para exportar em RGBA, redimensionar com Lanczos, recortar ao centro, compor a cena e montar a tira. Os originais da geração ficaram fora do repositório. Os derivados são reproduzíveis com `python codex/entregas/C-48-montar.py`. Nenhuma dependência nova do Atlas.

Saída de `node codex/entregas/C-48-conferir.mjs` em 18/12/2026:

| Arquivo | Dimensões (px) | kB decimais | Pixels com alfa 0 |
|---|---:|---:|---:|
| lia-neutra.png | 512 × 512 | 254,208 | 116647 |
| lia-neutra-128.png | 128 × 128 | 25,453 | 6761 |
| lia-atenta.png | 512 × 512 | 262,605 | 115425 |
| lia-atenta-128.png | 128 × 128 | 26,477 | 6661 |
| lia-investigando.png | 512 × 512 | 251,572 | 122469 |
| lia-investigando-128.png | 128 × 128 | 25,053 | 7144 |
| lia-preocupada.png | 512 × 512 | 262,878 | 110127 |
| lia-preocupada-128.png | 128 × 128 | 26,121 | 6424 |
| lia-satisfeita.png | 512 × 512 | 263,381 | 113063 |
| lia-satisfeita-128.png | 128 × 128 | 26,149 | 6514 |
| rumo-palpite.png | 512 × 512 | 209,729 | 127792 |
| rumo-palpite-128.png | 128 × 128 | 22,178 | 7519 |
| lia-corpo.png | 512 × 768 | 307,704 | 217590 |
| rumo-corpo.png | 512 × 768 | 150,488 | 316953 |
| porto.webp | 1280 × 960 | 104,568 | — |
| porto-celular.webp | 750 × 680 | 54,076 | — |
| C-48-montagem.webp | 750 × 680 | 72,474 | — |
| C-48-tira-68.png | 408 × 136 | 87,731 | 0 |
OK: nenhum erro

- `node --check codex/entregas/C-48-conferir.mjs` passou.
- `node atlas/tools/check-data.mjs` terminou com “OK: nenhum erro, 1 aviso(s)” (cache de cobertura ausente).
- A integração com o tocador, o teste do balão em aparelho real e a avaliação pelo dono ficam para a A-98, com a arte existente do Rumo preservada.

## Pedidos de geração

### Lia neutra

> Crie um único busto quadrado de Lia, capivara antropomórfica adulta da primeira referência, personagem original de um jogo de geopolítica, em repouso receptivo e expressão NEUTRA. Reproduza o modelo de rosto e pelo castanho âmbar, focinho arredondado, olhos, orelhas e roupa da Lia; serigrafia editorial de planos chapados, contorno azul-noite e fino realce ciano, colete azul-petróleo com duas faixas creme e camisa creme. A segunda referência mostra a escala do busto de Rumo: assim como ele, ocupe quase todo o quadrado com cabeça, ombros e parte superior do peito, cabeça tão grande quanto a dele, borda inferior do busto arredondada, pequena margem nos quatro lados. Lia olha ligeiramente à direita, braços relaxados, sem prancheta visível se não couber, boca fechada com leve expressão acolhedora. Fundo genuinamente transparente, sem cenário, sombra, marcas, texto, bandeira, arma, uniforme militar ou rosto humano. Uma personagem única.

### atenta

> Edite o busto de Lia da primeira referência para uma nova expressão no mesmo conjunto de jogo. Preserve rigorosamente a mesma capivara adulta (pelo castanho âmbar, recortes, formato de focinho, proporção de olhos, orelhas, colete azul-petróleo de duas faixas creme sobre camisa creme, contornos azul-noite e realce ciano). Mesmo busto quadrado com cabeça e ombros grandes, acabamento e escala da cabeça da referência, borde inferior arredondada e pequenas margens. Fundo genuinamente transparente; só Lia. Sem cenário, texto, marcas, bandeiras, armas ou rosto humano. Expressão ATENTA: cabeça erguida e virada para a direita, orelhas erguidas, uma mão aberta com palma para cima ao lado do peito em gesto de comparação, olho bem aberto e boca fechada receptiva. O gesto deve aparecer claramente no pequeno quadrado sem diminuir a cabeça.

### investigando

> Edite o busto de Lia da primeira referência para uma nova expressão no mesmo conjunto de jogo. Preserve rigorosamente a mesma capivara adulta (pelo castanho âmbar, recortes, formato de focinho, proporção de olhos, orelhas, colete azul-petróleo de duas faixas creme sobre camisa creme, contornos azul-noite e realce ciano). Mesmo busto quadrado com cabeça e ombros grandes, acabamento e escala da cabeça da referência, borde inferior arredondada e pequenas margens. Fundo genuinamente transparente; só Lia. Sem cenário, texto, marcas, bandeiras, armas ou rosto humano. Expressão INVESTIGANDO: incline a cabeça um pouco para baixo e para frente, uma sobrancelha levantada, olhos focados, uma mão encostada ao focinho como quem está pensando e comparando informação, sem óculos. Postura claramente distinta da neutra, gesto visível no pequeno quadrado.

### preocupada

> Edite o busto de Lia da primeira referência para uma nova expressão no mesmo conjunto de jogo. Preserve rigorosamente a mesma capivara adulta (pelo castanho âmbar, recortes, formato de focinho, proporção de olhos, orelhas, colete azul-petróleo de duas faixas creme sobre camisa creme, contornos azul-noite e realce ciano). Mesmo busto quadrado com cabeça e ombros grandes, acabamento e escala da cabeça da referência, borde inferior arredondada e pequenas margens. Fundo genuinamente transparente; só Lia. Sem cenário, texto, marcas, bandeiras, armas ou rosto humano. Expressão PREOCUPADA: ombros mais elevados, cabeça inclinada para baixo, orelhas abaixadas, sobrancelhas arqueadas com preocupação e boca ligeiramente entreaberta. Abrace uma prancheta creme completamente lisa junto ao peito com as duas mãos. O gesto protetor tem de distinguir a expressão a 68 px; preocupação contida, sem pânico.

### satisfeita

> Edite o busto de Lia da primeira referência para uma nova expressão no mesmo conjunto de jogo. Preserve rigorosamente a mesma capivara adulta (pelo castanho âmbar, recortes, formato de focinho, proporção de olhos, orelhas, colete azul-petróleo de duas faixas creme sobre camisa creme, contornos azul-noite e realce ciano). Mesmo busto quadrado com cabeça e ombros grandes, acabamento e escala da cabeça da referência, borde inferior arredondada e pequenas margens. Fundo genuinamente transparente; só Lia. Sem cenário, texto, marcas, bandeiras, armas ou rosto humano. Expressão SATISFEITA: cabeça levemente inclinada para trás, sorriso visível tranquilo, olho fechado em arco, ombros relaxados e uma pequena mão com polegar para cima junto ao ombro. A expressão é de realização de um adulto e precisa se distinguir a 68 px.

### palpite

> Edite somente o busto do tucano cartógrafo original Rumo para a expressão PALPITE CONFIANTE, para ficar exatamente na mesma série: as mesmas penas geométricas azul-marinho e royal, olho turquesa, garganta creme, bico âmbar de ponta azul-marinho, lenço petróleo e broche redondo da bússola dourado, recortes, contorno ciano e proporções. Mesmo enquadramento quadrado, mesma cabeça e busto, margem. Levante uma sobrancelha, incline levemente a cabeça para cima, olhar esperto e sorriso discreto de bico fechado, como quem arrisca uma explicação. O acabamento é a serigrafia editorial chapada da referência. Fundo genuinamente transparente, sem sombra, palavras, marcas, bandeiras ou símbolo adicional.

### lia-corpo

> Crie uma versão de corpo inteiro de Lia para a cena do cais, fiel ao modelo das referências. Capivara adulta com rosto, orelhas e pelo castanho âmbar do busto aprovado, colete azul-petróleo de duas faixas creme, camisa creme, calças petróleo com faixa clara e botas azul-noite iguais à referência de corpo inteiro. Em pé, de leve virada para a direita para falar com Rumo, segura prancheta creme lisa numa mão, outra relaxada, pés firmes à mesma altura. Serigrafia editorial chapada, contorno azul-noite e fino realce ciano. Proporção vertical 2:3, corpo completo da orelha às solas, margens transparentes, sem chão, sombra, texto, marca, bandeira ou arma.

### rumo-corpo

> Crie o corpo inteiro de Rumo, o tucano cartógrafo original, preservando rigorosamente a identidade do busto de referência: cabeça e bico âmbar ponta azul-noite, olho turquesa, garganta creme, plumagem de recortes geométricos azul-marinho e royal, mesmo lenço petróleo e broche dourado da bússola. A segunda referência da cena mostra a anatomia proposta. Rumo está pousado diretamente sobre o chão, sem objeto de apoio, voltado de leve para a esquerda (para Lia), asas recolhidas, pés e cauda inteiros visíveis. Arte vertical 2:3, corpo completo, margem transparente em todos os lados. Serigrafia editorial chapada, contorno azul-noite e realce ciano. Fundo genuinamente transparente, sem chão, cabeço, pedestal, sombra, texto, marca, bandeira, arma ou pessoa.

### porto

> Ilustração editorial original de fundo de cena para jogo de geopolítica, no traço de serigrafia editorial da referência. Porto brasileiro GENÉRICO de dia, sem personagens e sem qualquer referência a cidade específica. Céu azul, horizonte costeiro plano, navio-tanque sem identificação e tanques cilíndricos no fundo, os dois dentro dos 60% centrais da largura. Cais amplo plano e escuro em primeiro plano, ocupando toda a metade inferior, sem objetos nessa área: pensado para inserir personagens sobrepostos. Composição horizontal 4:3, 1280x960, recorte central estreito deve preservar navio e tanques. Paleta azul-petróleo e creme, luz âmbar, formas geométricas, acabamento consistente com o cenário de referência. Sem morros, monumentos, arranha-céus, pontes, cidade reconhecível, Lia, Rumo, humanos, texto, números, nomes, bandeiras, marcas, logos, armas ou uniformes.

### Rumo corpo, tentativa 2 (escolhida)

> Corrija a imagem de corpo inteiro do tucano Rumo (primeira referência). Espelhe a pose para que o BICO APONTE À ESQUERDA do quadro, olhando para a esquerda. Preserve desenho do tucano da segunda referência, penas geométricas azul-marinho e royal, bico âmbar com ponta azul-marinho, olho turquesa, garganta creme, lenço petróleo e broche dourado de bússola. Corpo completo com asas recolhidas, cauda e os dois pés pousados, vertical 2:3. É uma peça de sobreposição de jogo: remova completamente todo brilho, halo, névoa, sombra e quaisquer pixels de fundo; preserve apenas contorno externo fino ciano sólido como o busto original. Fundo totalmente transparente com margens em todos os lados. Sem pedestal e sem cenário, texto, marca ou bandeira.

### Porto, tentativa 2 (escolhida)

> Edite a paisagem portuária da referência, conservando o mesmo traço editorial, o horizonte plano, o céu, a água e todo o cais escuro vazio na metade inferior. Mude apenas a composição dos elementos portuários: reduza a escala e aproxime os tanques e navio para que TODAS as suas extremidades fiquem no miolo da imagem. Tanques ocupam entre 23% e 48% da largura; navio-tanque entre 52% e 77% da largura. As faixas laterais externas de 0 a 20% e 80 a 100% devem mostrar só céu, água e cais livre. A borda do cais começa a 50% da altura, com chão liso escuro. Panorama horizontal 4:3, sem morro, monumentos, ponte, cidade reconhecível, pessoas, personagens, texto, números, bandeiras ou marcas. Espaço para sobrepor os personagens no primeiro plano.
