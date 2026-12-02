# C-04 · Ícone do aplicativo e imagem de compartilhamento

## Ícone

Gerei três variações com o gerador de imagens integrado do Codex. A variação A foi escolhida porque o contorno circular continua visível a 16 px e as duas massas de terra separadas pelo Atlântico preservam a leitura de mapa. A variação B traz o brilho atmosférico do Atlas, mas seu contorno perde contraste em tamanho de aba. A variação C tem traços simples e legíveis, com a aparência de um ícone genérico de globo.

O fundo e os tons de azul seguem a interface publicada, consultada em 02/12/2026. [Atlas Geopolítico](https://adrianoneves-coder.github.io/atlas-geopolitico/)

| Arquivo | Dimensões (px) | Tamanho (kB) |
|---|---:|---:|
| `icone-512.png` | 512 × 512 | 268,64 |
| `icone-192.png` | 192 × 192 | 41,81 |
| `icone-32.png` | 32 × 32 | 2,23 |
| `icone-b-americas.png` | 512 × 512 | 304,67 |
| `icone-c-meridianos.png` | 512 × 512 | 234,94 |

As três versões escolhidas estão em `atlas/img/`. As variações B e C estão em `codex/entregas/C-04-alternativas/`.

## Pedidos ao gerador

### A · Atlântico, escolhida

> Crie um PNG quadrado, variação A do ícone do Atlas Geopolítico. Uma única Terra estilizada, vista do Atlântico, com as Américas à esquerda e África/Europa à direita, massas continentais reduzidas a silhuetas largas e limpas. Composição: globo centrado ocupando aproximadamente 77% de cada dimensão, margens regulares, fundo opaco uniforme azul quase preto #05070c até os quatro cantos retos. Oceano azul-marinho #0a1220, continentes em azul médio #3987e5 e azul claro #cde2fb; contorno circular de espessura moderada em azul. Arte plana com poucas formas e alto contraste, legível a 16 px, estilo sóbrio de painel de dados. Sem bordas de países, texto, caracteres, números, marcas, moldura externa, estrelas, reflexos, gradiente ou sombra. O resultado é só a arte do ícone, sem mockup.

### B · Américas

> Crie um PNG quadrado, variação B do ícone do Atlas Geopolítico. Uma única Terra centrada ocupando cerca de 77% do quadrado, com Américas em silhuetas amplas no centro e um arco atmosférico contínuo em azul #3987e5. Trate o oceano #0a1220 como uma esfera com iluminação fria muito sutil, com apenas dois tons de azul nos continentes, até #cde2fb. Fundo azul quase preto #05070c opaco até os quatro cantos retos. Estética limpa de globo 3D de um painel de dados, leve sensação de volume, contraste forte e detalhes amplos para leitura a 16 px. Sem texto, números, bordas de países, estrelas, logos, brilho espalhado, moldura externa ou mockup.

### C · Meridianos

> Crie um PNG quadrado, variação C do ícone do Atlas Geopolítico. Desenhe um globo terrestre cartográfico abstrato com contorno circular preciso, dois meridianos curvos e um equador indicando a curvatura. O traçado deve ser robusto e muito simples, com poucas linhas nítidas separadas entre si para leitura a 16 px. Globo centrado ocupando cerca de 77% do quadrado. Fundo opaco uniforme #05070c até os quatro cantos retos, interior do globo #0a1220, linhas e contorno em #3987e5 e #cde2fb. Estilo sóbrio de painel de dados. Sem texto, números, marcas, estrelas, gradiente, sombras, arcos orbitais externos, moldura externa ou mockup.

## Como conferir

- Abra os PNGs das três variações e veja se o globo continua reconhecível a 32 px e a 16 px. O arquivo final de 32 px usa a mesma arte dos demais tamanhos.
- Os cinco PNGs desta etapa foram reabertos para conferir suas dimensões e tamanhos. Todos têm menos de 400 kB e passaram pela conferência visual de ausência de texto.
- `node atlas/tools/check-data.mjs` terminou com `OK: nenhum erro`. O verificador avisou que o cache de cobertura estava ausente e que não pôde comparar a contagem com a última coleta. Esta etapa não criou arquivos JavaScript.

## Pendente

A imagem de compartilhamento e o fundo dos cartões aguardam o dono conferir o consumo do gerador, conforme o pedido `P-0002`. A exibição dentro do Atlas será conferida depois que o aplicativo passar a usar as imagens.
