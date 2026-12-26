# C-52 · Arte das cenas

Referências do projeto consultadas em 26/12/2026 na [C-48](C-48-relatorio.md), no [catálogo](../../atlas/lab/unidade/arte/palco.json) e na [cena da unidade 1](../../atlas/lab/unidade/unidades/petroleo-u1-fable.json). Arte ficcional do gerador integrado ao chat do Codex. Recortes e reduções com Python e Pillow 11.3.0 já instalado. Originais de geração fora do repositório.

## Lote 1

O navio A vermelho busca bruto e o B azul traz diesel. Ambos apontam para a direita. Espelhar o vermelho para a chegada. O caminhão tem cabine amarela. As peças em código continuam em uso até a integração. A faixa de água vai de 39% a 52% da altura, em toda a largura. As baias do pátio ficam no centro. Piso livre de 54% em diante no pátio e de 58% em diante na refinaria, em toda a largura. Os percentuais valem também no celular, pois o recorte conserva a altura inteira.

Uma tentativa por imagem do lote 1. Para conferir, rode `python codex/entregas/C-52-montar.py` e `node codex/entregas/C-52-conferir.mjs`. Faltam os lotes 2 a 4 e a prancha.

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
