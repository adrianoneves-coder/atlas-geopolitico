# C-52 · Arte das cenas

Referências do projeto consultadas em 26/12/2026 na [C-48](C-48-relatorio.md), no [catálogo](../../atlas/lab/unidade/arte/palco.json) e na [cena da unidade 1](../../atlas/lab/unidade/unidades/petroleo-u1-fable.json). Arte ficcional do gerador integrado ao chat do Codex. Recortes e reduções com Python e Pillow 11.3.0 já instalado. Originais de geração fora do repositório.

## Lote 1

O navio A vermelho busca bruto e o B azul traz diesel. Ambos apontam para a direita. Espelhar o vermelho para a chegada. O caminhão tem cabine amarela. As peças em código continuam em uso até a integração. A faixa de água vai de 39% a 52% da altura, em toda a largura. As baias do pátio ficam no centro. Piso livre de 54% em diante no pátio e de 58% em diante na refinaria, em toda a largura. Os percentuais valem também no celular, pois o recorte conserva a altura inteira.

## Lote 2

Na pose de apontar, a asa acompanha o bico, para a esquerda no palco e para a direita no busto, como nas respectivas bases. O olho e a abertura do bico crescem no susto. Na comemoração as asas se abrem e o pescoço se alonga. A pose pensativa tem o bico mais baixo. Variam os recortes azuis, as dobras do lenço e o ângulo da agulha. O brilho externo da prévia ficava em pixels transparentes. Na exportação normalizei o alfa quase transparente e o quase opaco antes da redução. Os quatro corpos têm 454 px de altura visível e terminam em y=745.

## Lote 3 e escala da prancha

A Lia aponta com a prancheta no quadril, sinaliza com a mão aberta, abaixa o focinho sobre o lápis, procura a fila com a mão na testa e festeja em um pé só. As duas faixas seguem no colete, parcialmente cobertas na anotação. O pelo fica mais alaranjado na comemoração. O tamanho da prancheta, os bolsos e os bigodes variam. Na preocupação, as orelhas baixam e a cabeça fica mais larga. A silhueta mede 710 px ao apontar e 716 px nas demais poses. A sola termina em y=754. A [tira](C-52-tira-poses.png) inclui os dois originais para comparar os gestos a 120 px por quadro.

Nos três cenários, os quadros de personagem medem 57,35% da altura do palco, com pés a 78%, Lia em x=40% e Rumo em x≈67%. Rumo mede cerca de 64% da altura visível da Lia. No cais, navios com 36% da largura, azul à esquerda a 51% da altura e vermelho à direita a 46%, com as proas parcialmente atrás dos personagens. Na refinaria e no pátio, caminhão com 28% da largura e pneus a 66%. Usar as bases visíveis a 98% nos navios e 97,4% no caminhão. As peças passam atrás da dupla. O quinto inferior fica livre.

Uma tentativa por imagem. Falta o lote 4 e a tira de reações.

## Conferência

| Arquivo | Dimensões (px) | kB decimais | Pixels com alfa 0 |
|---|---:|---:|---:|
| cais-vazio.webp | 1280 × 960 | 102,046 | — |
| cais-vazio-celular.webp | 750 × 680 | 51,808 | — |
| refinaria.webp | 1280 × 960 | 133,100 | — |
| refinaria-celular.webp | 750 × 680 | 72,582 | — |
| patio-caminhoes.webp | 1280 × 960 | 122,894 | — |
| patio-caminhoes-celular.webp | 750 × 680 | 64,526 | — |
| navio-tanque-a.png | 1024 × 512 | 229,324 | 385120 |
| navio-tanque-b.png | 1024 × 512 | 265,749 | 358173 |
| caminhao-tanque.png | 768 × 384 | 253,811 | 135306 |
| rumo-apontando.png | 512 × 512 | 236,368 | 112327 |
| rumo-apontando-128.png | 128 × 128 | 25,367 | 6414 |
| rumo-surpreso.png | 512 × 512 | 216,481 | 128741 |
| rumo-surpreso-128.png | 128 × 128 | 22,910 | 7459 |
| rumo-corpo-apontando.png | 512 × 768 | 162,936 | 308627 |
| rumo-corpo-surpreso.png | 512 × 768 | 173,729 | 306667 |
| rumo-corpo-comemorando.png | 512 × 768 | 179,195 | 301204 |
| rumo-corpo-pensando.png | 512 × 768 | 145,136 | 320365 |
| lia-corpo-apontando.png | 512 × 768 | 328,665 | 213710 |
| lia-corpo-sinalizando.png | 512 × 768 | 323,279 | 219645 |
| lia-corpo-anotando.png | 512 × 768 | 291,646 | 228293 |
| lia-corpo-preocupada.png | 512 × 768 | 349,619 | 189460 |
| lia-corpo-comemorando.png | 512 × 768 | 304,100 | 229359 |
| C-52-montagem-cais.webp | 750 × 680 | 86,358 | — |
| C-52-montagem-refinaria.webp | 750 × 680 | 99,056 | — |
| C-52-montagem-patio.webp | 750 × 680 | 103,588 | — |
| C-52-tira-poses.png | 480 × 240 | 116,476 | 0 |

OK: nenhum erro

## Pedidos de geração

### cais-vazio

> Edite o porto de referência para criar o fundo de jogo horizontal 4:3 do cais vazio. Retire totalmente o navio. Faça recuar os tanques e dois guindastes portuários para uma pequena ilha industrial distante no centro, entre 25% e 75% da largura, elevando a linha do horizonte para 31% da altura. É essencial deixar uma faixa de mar turquesa livre, larga e contínua de lado a lado, entre 32% e 52% da altura, para sobrepor barcos depois. Conserve a borda horizontal listrada em amarelo e azul a 53% e todo o piso liso escuro vazio na metade de baixo. Mesma serigrafia editorial, recortes geométricos, luz de manhã, nuvens creme, reflexos. Sem nenhum barco, veículo, pessoa, personagem, marco geográfico, bandeira, marca, número ou texto.

### refinaria

> Crie um fundo horizontal 4:3 para o mesmo jogo, usando o porto só como referência de estilo. Serigrafia editorial, contornos azul-noite, luz de manhã, nuvens creme no céu ciano, sombras recortadas azul-petróleo, amarelo de segurança. Câmera no chão, horizonte reto. Refinaria terrestre genérica, silhueta marcante de colunas de destilação altas com patamares e escadas, tubos amarelos em cotovelos, tanques cilíndricos prateados. Profundidade em camadas. Sem água ou cais. Concentre os elementos importantes nos 60% centrais da largura. Toda a metade inferior fica livre, piso azul ardósia escuro em primeiro plano para sobrepor personagens e veículos. Sem veículos, navios, pessoas, mascotes, marcas, texto, números, placas, bandeiras ou local reconhecível.

### patio-caminhoes

> Crie um fundo horizontal 4:3 para o mesmo jogo, usando o porto só como referência de estilo. Serigrafia editorial, contornos azul-noite, luz de manhã, nuvens creme no céu ciano, sombras recortadas azul-petróleo, amarelo de segurança. Câmera no chão, horizonte reto. Pátio de manobras de caminhões-tanque no porto. Na metade superior, cobertura de abastecimento com duas baias vazias ao centro, mangueiras suspensas, tanques e ao longe guindastes. Pintura discreta de faixa de circulação horizontal no asfalto, sem símbolos. Concentre os elementos importantes nos 60% centrais da largura. Toda a metade inferior fica livre, piso azul ardósia escuro em primeiro plano para sobrepor personagens e veículos. Sem veículos, navios, pessoas, mascotes, marcas, texto, números, placas, bandeiras ou local reconhecível.

### navio-tanque-a

> Use o porto como referência de estilo e luz. Desenhe UMA peça isolada de jogo, horizontal 2:1 em perfil lateral rigoroso, frente à direita, inteira, pequena margem transparente nos quatro lados. Serigrafia editorial, formas chapadas, linhas azul-noite limpas, luz de manhã, brilhos creme e detalhes amarelos. Navio petroleiro marítimo de casco predominantemente vermelho vivo, ponte de comando creme na popa, convés longo com tubulações e um mastro baixo. Fundo do casco plano, cortado horizontalmente na linha de flutuação. Fundo genuinamente transparente, sem sombra projetada, mar, ondas, chão, reflexo externo, cenário, pessoa, bandeira, logotipo, letras ou números.

### navio-tanque-b

> Use o porto como referência de estilo e luz. Desenhe UMA peça isolada de jogo, horizontal 2:1 em perfil lateral rigoroso, frente à direita, inteira, pequena margem transparente nos quatro lados. Serigrafia editorial, formas chapadas, linhas azul-noite limpas, luz de manhã, brilhos creme e detalhes amarelos. Navio petroleiro marítimo de casco predominantemente azul cobalto intenso, ponte branca com chaminé amarela na popa e convés com tubos e passarela elevada. Fundo do casco plano, cortado horizontalmente na linha de flutuação. Fundo genuinamente transparente, sem sombra projetada, mar, ondas, chão, reflexo externo, cenário, pessoa, bandeira, logotipo, letras ou números.

### caminhao-tanque

> Use o porto como referência de estilo e luz. Desenhe UMA peça isolada de jogo, horizontal 2:1 em perfil lateral rigoroso, frente à direita, inteira, pequena margem transparente nos quatro lados. Serigrafia editorial, formas chapadas, linhas azul-noite limpas, luz de manhã, brilhos creme e detalhes amarelos. Caminhão-tanque rodoviário com cabine amarelo-ouro, para-brisa azul, rodas detalhadas e tanque cilíndrico comprido prateado, uma faixa horizontal petróleo. Pneus alinhados na mesma reta. Fundo genuinamente transparente, sem sombra projetada, mar, ondas, chão, reflexo externo, cenário, pessoa, bandeira, logotipo, letras ou números.

### rumo-corpo-apontando

> Edite o tucano Rumo da referência mantendo exatamente o traço de serigrafia editorial, cabeça, proporções, olho turquesa, bico âmbar com ponta marinho, garganta creme, lenço petróleo e broche redondo de bússola, penas geométricas azul-noite e royal, filete ciano. Corpo inteiro vertical 2:3 ocupando o máximo do quadro, bico para a ESQUERDA, cauda e dois pés pousados visíveis. Estica uma asa para a esquerda em gesto firme de apontar, abaixo do bico, a outra recolhida. Olha nessa direção. Uma figura só, inteira com margem e fundo genuinamente transparente, sem sombra, chão, brilhos externos, adereços extras, símbolos extras, texto, bandeira ou marca.

### rumo-corpo-surpreso

> Edite o tucano Rumo da referência mantendo exatamente o traço de serigrafia editorial, cabeça, proporções, olho turquesa, bico âmbar com ponta marinho, garganta creme, lenço petróleo e broche redondo de bússola, penas geométricas azul-noite e royal, filete ciano. Corpo inteiro vertical 2:3 ocupando o máximo do quadro, bico para a ESQUERDA, cauda e dois pés pousados visíveis. Surpreso, olho bem aberto, sobrancelha levantada e bico entreaberto de espanto, recua o corpo, as duas asas meio abertas para baixo. Uma figura só, inteira com margem e fundo genuinamente transparente, sem sombra, chão, brilhos externos, adereços extras, símbolos extras, texto, bandeira ou marca.

### rumo-corpo-comemorando

> Edite o tucano Rumo da referência mantendo exatamente o traço de serigrafia editorial, cabeça, proporções, olho turquesa, bico âmbar com ponta marinho, garganta creme, lenço petróleo e broche redondo de bússola, penas geométricas azul-noite e royal, filete ciano. Corpo inteiro vertical 2:3 ocupando o máximo do quadro, bico para a ESQUERDA, cauda e dois pés pousados visíveis. Comemora com asas erguidas em V, olho fechado de alegria, bico aberto para cima. Uma figura só, inteira com margem e fundo genuinamente transparente, sem sombra, chão, brilhos externos, adereços extras, símbolos extras, texto, bandeira ou marca.

### rumo-corpo-pensando

> Edite o tucano Rumo da referência mantendo exatamente o traço de serigrafia editorial, cabeça, proporções, olho turquesa, bico âmbar com ponta marinho, garganta creme, lenço petróleo e broche redondo de bússola, penas geométricas azul-noite e royal, filete ciano. Corpo inteiro vertical 2:3 ocupando o máximo do quadro, bico para a ESQUERDA, cauda e dois pés pousados visíveis. Pensativo, cabeça inclinada para baixo, sobrancelha franzida, ponta de uma asa sob o queixo, outra dobrada. Uma figura só, inteira com margem e fundo genuinamente transparente, sem sombra, chão, brilhos externos, adereços extras, símbolos extras, texto, bandeira ou marca.

### rumo-apontando

> Edite o tucano Rumo da referência mantendo exatamente o traço de serigrafia editorial, cabeça, proporções, olho turquesa, bico âmbar com ponta marinho, garganta creme, lenço petróleo e broche redondo de bússola, penas geométricas azul-noite e royal, filete ciano. Busto quadrado exatamente no enquadramento do original, bico para a direita, borda inferior arredondada. Estende uma asa para apontar claramente para a direita, sob o bico, olhar decidido. Uma figura só, inteira com margem e fundo genuinamente transparente, sem sombra, chão, brilhos externos, adereços extras, símbolos extras, texto, bandeira ou marca.

### rumo-surpreso

> Edite o tucano Rumo da referência mantendo exatamente o traço de serigrafia editorial, cabeça, proporções, olho turquesa, bico âmbar com ponta marinho, garganta creme, lenço petróleo e broche redondo de bússola, penas geométricas azul-noite e royal, filete ciano. Busto quadrado exatamente no enquadramento do original, bico para a direita, borda inferior arredondada. Surpreso, olho arregalado, sobrancelha erguida, bico aberto de espanto, cabeça recuada. Uma figura só, inteira com margem e fundo genuinamente transparente, sem sombra, chão, brilhos externos, adereços extras, símbolos extras, texto, bandeira ou marca.

### lia-corpo-apontando

> Edite apenas a pose de corpo inteiro desta mesma Lia, capivara adulta do jogo. Preserve fielmente rosto, proporções, focinho e bigodes, pelo castanho âmbar, colete azul petróleo com DUAS faixas creme, camisa creme, calça, botas e botões dourados. Mesma serigrafia editorial de contorno azul-noite e fino recorte ciano sólido. Vertical 2:3, corpo inteiro das orelhas às solas, gesto compacto que caiba no quadro, virada para a direita. Aponta com o indicador esticado para o mar à direita, braço na horizontal, tronco inclinado nessa direção, na outra mão prancheta lisa junto ao quadril. Uma figura só, inteira com margem e fundo genuinamente transparente, sem sombra, chão, brilhos externos, adereços extras, símbolos extras, texto, bandeira ou marca.

### lia-corpo-sinalizando

> Edite apenas a pose de corpo inteiro desta mesma Lia, capivara adulta do jogo. Preserve fielmente rosto, proporções, focinho e bigodes, pelo castanho âmbar, colete azul petróleo com DUAS faixas creme, camisa creme, calça, botas e botões dourados. Mesma serigrafia editorial de contorno azul-noite e fino recorte ciano sólido. Vertical 2:3, corpo inteiro das orelhas às solas, gesto compacto que caiba no quadro, virada para a direita. Chama o navio para encostar. Ergue um único braço BEM ACIMA da cabeça com a palma aberta de frente chamando atenção, olha para cima à direita, passo firme à frente. Outra mão segura a prancheta lisa junto ao peito. Uma figura só, inteira com margem e fundo genuinamente transparente, sem sombra, chão, brilhos externos, adereços extras, símbolos extras, texto, bandeira ou marca.

### lia-corpo-anotando

> Edite apenas a pose de corpo inteiro desta mesma Lia, capivara adulta do jogo. Preserve fielmente rosto, proporções, focinho e bigodes, pelo castanho âmbar, colete azul petróleo com DUAS faixas creme, camisa creme, calça, botas e botões dourados. Mesma serigrafia editorial de contorno azul-noite e fino recorte ciano sólido. Vertical 2:3, corpo inteiro das orelhas às solas, gesto compacto que caiba no quadro, virada para a direita. Escreve com um lápis na prancheta inclinada e inteiramente lisa, olha para o papel, cabeça abaixada e corpo curvado, pés juntos. Uma figura só, inteira com margem e fundo genuinamente transparente, sem sombra, chão, brilhos externos, adereços extras, símbolos extras, texto, bandeira ou marca.

### lia-corpo-preocupada

> Edite apenas a pose de corpo inteiro desta mesma Lia, capivara adulta do jogo. Preserve fielmente rosto, proporções, focinho e bigodes, pelo castanho âmbar, colete azul petróleo com DUAS faixas creme, camisa creme, calça, botas e botões dourados. Mesma serigrafia editorial de contorno azul-noite e fino recorte ciano sólido. Vertical 2:3, corpo inteiro das orelhas às solas, gesto compacto que caiba no quadro, virada para a direita. Preocupada com a fila à direita, orelhas baixas, sobrancelha em arco e boca entreaberta. Uma mão na testa em pala para enxergar longe e a outra apoiada na cintura, pernas afastadas. Sem prancheta. Uma figura só, inteira com margem e fundo genuinamente transparente, sem sombra, chão, brilhos externos, adereços extras, símbolos extras, texto, bandeira ou marca.

### lia-corpo-comemorando

> Edite apenas a pose de corpo inteiro desta mesma Lia, capivara adulta do jogo. Preserve fielmente rosto, proporções, focinho e bigodes, pelo castanho âmbar, colete azul petróleo com DUAS faixas creme, camisa creme, calça, botas e botões dourados. Mesma serigrafia editorial de contorno azul-noite e fino recorte ciano sólido. Vertical 2:3, corpo inteiro das orelhas às solas, gesto compacto que caiba no quadro, virada para a direita. Comemora com sorriso largo e olho fechado, dois punhos cerrados erguidos junto às orelhas, dá um saltinho com uma perna dobrada para trás. Sem prancheta. Uma figura só, inteira com margem e fundo genuinamente transparente, sem sombra, chão, brilhos externos, adereços extras, símbolos extras, texto, bandeira ou marca.
