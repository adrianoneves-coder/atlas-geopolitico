# C-32 · Direção visual e personagem-guia

O [guia de estilo](C-32-guia-de-estilo.md) define a hierarquia do desafio, as cores, a tipografia, os controles, o movimento e dez falas. Recomendo **Rumo**, o tucano cartógrafo. A silhueta do bico se distingue mesmo no avatar. **Giro** e **Ponto** são outras opções de nome. O dono [escolheu o tucano Rumo](https://github.com/adrianoneves-coder/atlas-geopolitico/blob/37fb389/BACKLOG.md), conforme registro consultado em 15/12/2026.

| Tucano · proposta | Capivara | Bússola | Raia |
|---|---|---|---|
| ![Tucano](../../atlas/jogo/img/guia-neutro.png) | ![Capivara](C-32-alternativas/capivara.png) | ![Bússola](C-32-alternativas/bussola.png) | ![Raia](C-32-alternativas/raia.png) |

## Conferência dos arquivos

Geração no próprio Codex com transparência, sem API ou serviço externo de imagem. A expressão neutra serviu de referência para as outras quatro e o avatar. Exportação bicúbica em PNG com canal alfa. Na revisão de 15/12/2026, a pedido do dono, a comemoração passou a ter asas recolhidas, bico fechado e sorriso discreto. O nome do arquivo continua igual. As alternativas são estudos individuais.

| Arquivo | Dimensões em px | kB decimais | Pixels transparentes |
|---|---:|---:|---:|
| [guia-neutro.png](../../atlas/jogo/img/guia-neutro.png) | 512 × 512 | 247,881 | 116863 |
| [guia-certo.png](../../atlas/jogo/img/guia-certo.png) | 512 × 512 | 251,381 | 117954 |
| [guia-errado.png](../../atlas/jogo/img/guia-errado.png) | 512 × 512 | 265,801 | 111415 |
| [guia-pensando.png](../../atlas/jogo/img/guia-pensando.png) | 512 × 512 | 247,667 | 120590 |
| [guia-comemora.png](../../atlas/jogo/img/guia-comemora.png) | 512 × 512 | 253,835 | 117263 |
| [guia-rosto-96.png](../../atlas/jogo/img/guia-rosto-96.png) | 96 × 96 | 11,438 | 5066 |
| [capivara.png](C-32-alternativas/capivara.png) | 384 × 384 | 202,207 | 68725 |
| [bussola.png](C-32-alternativas/bussola.png) | 384 × 384 | 151,112 | 84024 |
| [raia.png](C-32-alternativas/raia.png) | 384 × 384 | 97,727 | 110859 |

Abra os PNGs sobre fundo escuro e claro, compare olhos, bico e bússola e confira o avatar a 48 px. Na leitura dos arquivos exportados, verifiquei dimensões, tamanho em bytes, quatro cantos transparentes e existência de pixels com alfa 0 e 255. O verificador `node atlas/tools/check-data.mjs` terminou com “OK: nenhum erro” e um aviso de cobertura histórica ausente nesta cópia. Nenhum script foi criado.

A integração visual e os testes com o jogo em execução ficam para A-94. O [PR 90](https://github.com/adrianoneves-coder/atlas-geopolitico/pull/90), conferido em 15/12/2026, já liberou a C-33. A página atual, as missões e os dados continuam intactos.

## Contas de contraste

Aplicação da [fórmula de contraste do W3C](https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio), consultada em 14/12/2026. O [guia](C-32-guia-de-estilo.md#contraste-calculado) detalha a conversão de cada canal. Dividi a luminância da tinta mais 0,05 pela luminância da base mais 0,05. Bases na ordem da tabela, 0,00211, 0,00561 e 0,01644. Resultados em relação a 1, arredondados ao final.

| Tinta | L | Fundo | Cartão | Interna |
|---|---:|---:|---:|---:|
| Texto | 0,86314 | 17,52 | 16,42 | 13,74 |
| Apoio | 0,53605 | 11,25 | 10,54 | 8,82 |
| Nota | 0,46172 | 9,82 | 9,20 | 7,70 |
| Destaque | 0,45631 | 9,72 | 9,10 | 7,62 |
| Pressionado | 0,33019 | 7,30 | 6,84 | 5,72 |
| Acerto | 0,56339 | 11,77 | 11,03 | 9,23 |
| Erro | 0,45399 | 9,67 | 9,06 | 7,59 |
| Aviso | 0,52235 | 10,98 | 10,29 | 8,61 |
| Foco | 0,76904 | 15,72 | 14,73 | 12,33 |

No botão principal a tinta é escura. Em repouso, (0,45631 + 0,05) / (0,00211 + 0,05) ≈ 9,72. Pressionado, (0,33019 + 0,05) / (0,00211 + 0,05) ≈ 7,30. São cálculos das cores sólidas propostas, sem medição de uma interface já integrada.

<details>
<summary>Pedidos completos usados para gerar as imagens</summary>

**guia-neutro.png**

> Ilustração editorial original para o jogo de geopolítica de um público adulto. Um único tucano cartógrafo, retrato de busto isolado em fundo realmente transparente, formato quadrado. Cabeça em três quartos voltada para a direita de quem olha, um único olho visível, expressivo e inteligente, sobrancelha móvel, expressão neutra atenta e leve sorriso de bico fechado. Bico grande âmbar com ponta azul-marinho, plumagem azul-noite com recortes de azul cobalto e uma linha de luz azul-clara no contorno escuro para ler em fundo escuro, garganta marfim, anel turquesa no olho. Lenço curto verde-petróleo dobrado no pescoço preso com um pequeno broche redondo de latão com uma única agulha de bússola sem letras. Silhueta compacta contínua com base arredondada, sem pés. Estética de serigrafia contemporânea, poucos planos de cor chapada, detalhes de pena em cortes geométricos, contraste nítido, leitura forte em tamanho pequeno. Nada infantil, nada 3D. Preencher 86% do quadrado sem cortar nada, respiro transparente dos quatro lados. Sem letras, texto, fundo, moldura, sombra projetada, bandeiras, marcas, armas, objetos soltos, pessoas nem personagens existentes.

**guia-certo.png**

> Edite apenas a expressão do tucano cartógrafo da imagem de referência. Conserve rigorosamente o mesmo personagem, ângulo para a direita, tamanho do busto, proporções, olho turquesa, bico âmbar com ponta azul, penas, garganta marfim, lenço, broche e contorno azul-claro. Mesma ilustração de cores chapadas, quadrada, isolada com transparência real, sem cortar a silhueta. Sem texto, letras, efeitos, símbolos adicionais, objetos ou cenário. Acerto. Uma piscadela cúmplice, olho fechado em arco ascendente de alegria, sorriso bem visível com bico ligeiramente entreaberto, cabeça erguida com aprovação.

**guia-errado.png**

> Edite apenas a expressão do tucano cartógrafo da imagem de referência. Conserve rigorosamente o mesmo personagem, ângulo para a direita, tamanho do busto, proporções, olho turquesa, bico âmbar com ponta azul, penas, garganta marfim, lenço, broche e contorno azul-claro. Mesma ilustração de cores chapadas, quadrada, isolada com transparência real, sem cortar a silhueta. Sem texto, letras, efeitos, símbolos adicionais, objetos ou cenário. Erro. Acolhedor, sobrancelha levantada junto à testa e olho aberto com olhar gentil para baixo, cabeça ligeiramente abaixada e bico fechado em curva suave de preocupação. Sem reprovação nem lágrimas.

**guia-pensando.png**

> Edite apenas a expressão do tucano cartógrafo da imagem de referência. Conserve rigorosamente o mesmo personagem, ângulo para a direita, tamanho do busto, proporções, olho turquesa, bico âmbar com ponta azul, penas, garganta marfim, lenço, broche e contorno azul-claro. Mesma ilustração de cores chapadas, quadrada, isolada com transparência real, sem cortar a silhueta. Sem texto, letras, efeitos, símbolos adicionais, objetos ou cenário. Reflexão. Olhar visivelmente para o alto à direita, pupila bem deslocada para cima, sobrancelha arqueada e bico fechado inclinado para cima, como se estivesse calculando.

**guia-comemora.png**

> Edite a imagem de referência do tucano Rumo para ilustrar a conclusão de uma missão de um jogo para adultos. Este é o mesmo tucano sério. Mantenha exatamente o busto, asas totalmente recolhidas junto ao corpo, tamanho, pose de três quartos para a direita, o único olho turquesa aberto, penas azuis com filete ciano, o lenço e a bússola da referência. A mudança é sutil mas legível: cabeça um pouco mais erguida, olhar firme, sobrancelha relaxada, expressão de orgulho sereno e um leve sorriso confiante de canto, bico âmbar completamente FECHADO. Como quem reconhece com respeito uma tarefa bem feita. Não abrir a boca, não erguer asas, sem euforia, sem elementos de festa, sem texto, sem marca, sem cenário. Mesmo desenho gráfico, mesmas proporções e mesma paleta. Formato quadrado, silhueta inteira sem cortar com pequena margem transparente dos quatro lados, fundo realmente transparente.

**guia-rosto-96.png**

> Use a referência do tucano cartógrafo e faça um avatar só da cabeça para um ícone pequeno. Exatamente o mesmo rosto, na mesma direção, olho turquesa aberto de olhar acolhedor, bico âmbar com ponta azul-marinho e sorriso discreto, garganta marfim e penas azuis, filete azul-claro externo. Elimine o tronco e as asas. Recorte orgânico arredondado encerrando logo abaixo da cabeça, com uma faixa curta do lenço verde-petróleo. Centralize a cabeça inteira com o bico inteiro dentro do quadrado. Fundo realmente transparente, sem moldura, sem círculo, sem sombra, sem texto, sem letras, sem adereços novos. Formas simples e contornos nítidos.

**capivara.png**

> Uma única proposta alternativa de personagem-guia original para um jogo de geopolítica voltado a adultos curiosos. Ilustração editorial em serigrafia contemporânea com recortes vetoriais, poucos planos de cor, contorno azul-claro fino para leitura em fundo escuro, paleta azul-noite, cobalto, verde-petróleo, marfim e âmbar. Legível em avatar pequeno. Quadrado com fundo de verdade transparente, respiro em todos os lados, personagem inteiro dentro do quadro. Sem sombra, cenário, letras, texto, bandeira, armas, pessoas, marcas, personagens existentes ou elementos soltos. Retrato de busto de uma capivara pesquisadora de campo de pelagem castanha, orelhas pequenas, óculos redondos de aro fino dourado, colete de campo verde-petróleo e camisa marfim. De três quartos para a direita com olhar tranquilo e um sorriso discreto.

**bussola.png**

> Uma única proposta alternativa de personagem-guia original para um jogo de geopolítica voltado a adultos curiosos. Ilustração editorial em serigrafia contemporânea com recortes vetoriais, poucos planos de cor, contorno azul-claro fino para leitura em fundo escuro, paleta azul-noite, cobalto, verde-petróleo, marfim e âmbar. Legível em avatar pequeno. Quadrado com fundo de verdade transparente, respiro em todos os lados, personagem inteiro dentro do quadro. Sem sombra, cenário, letras, texto, bandeira, armas, pessoas, marcas, personagens existentes ou elementos soltos. Uma bússola de bolso de latão com personalidade, mostrador redondo azul-noite visto quase de frente com um par de olhos marfim expressivos e curiosos, sem boca. Uma agulha losangular laranja e marfim inclina-se na parte de baixo do mostrador. Pequena argola em cima e discreta graduação, nenhum caractere ou número. Sem braços e sem pernas.

**raia.png**

> Uma única proposta alternativa de personagem-guia original para um jogo de geopolítica voltado a adultos curiosos. Ilustração editorial em serigrafia contemporânea com recortes vetoriais, poucos planos de cor, contorno azul-claro fino para leitura em fundo escuro, paleta azul-noite, cobalto, verde-petróleo, marfim e âmbar. Legível em avatar pequeno. Quadrado com fundo de verdade transparente, respiro em todos os lados, personagem inteiro dentro do quadro. Sem sombra, cenário, letras, texto, bandeira, armas, pessoas, marcas, personagens existentes ou elementos soltos. Uma raia-manta cartógrafa estilizada, corpo inteiro em curva graciosa, asas largas assimétricas, barriga de marfim, dorso azul-petróleo com finas curvas topográficas turquesa, olho atento e cauda fina curvada. Vista oblíqua pela frente, nadando para a direita, carismática e elegante.

</details>
