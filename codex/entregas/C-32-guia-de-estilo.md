# Atlas em jogo · direção visual

**O globo é onde se responde.** Uma pergunta por vez, o país tocado por extenso e uma ação principal. A cor azul acompanha a escolha até a confirmação. Verde e coral aparecem só depois dela. Assim, encostar no país errado ainda dá tempo de mudar de ideia.

## Quem acompanha a missão

O guia escolhido é **Rumo**, um tucano cartógrafo que confere a bússola do lenço antes de dar uma pista. É um companheiro de investigação. Fala como quem olha o mesmo mapa que você, faz graça com o próprio bico e prefere uma pergunta curta a um discurso. Nunca ridiculariza um erro, atribui intenções a um povo, esconde incertezas ou entrega a solução antes da resposta. **Giro** e **Ponto** foram as alternativas de nome.

| Na chegada | Acerto | Erro | Pensando | Fim da missão |
|---|---|---|---|---|
| ![Tucano atento](../../atlas/jogo/img/guia-neutro.png) | ![Olho fechado e sorriso](../../atlas/jogo/img/guia-certo.png) | ![Cabeça baixa e olhar gentil](../../atlas/jogo/img/guia-errado.png) | ![Olhar para cima](../../atlas/jogo/img/guia-pensando.png) | ![Sorriso discreto, bico fechado e asas recolhidas](../../atlas/jogo/img/guia-comemora.png) |

Na abertura, o busto tem 136 px no celular e 200 px no computador. Reserve um quadrado fixo para a troca de expressão. Na explicação curta, use [o rosto](../../atlas/jogo/img/guia-rosto-96.png) a 48 px ao lado da fala. O bico aponta para o texto. Se a fala já comunica o estado, a imagem tem alternativa vazia. Não cubra o país, a pergunta ou o botão de pular.

## Cores do tema escuro

Referência lida em 14/12/2026 no [tema do Atlas](https://github.com/adrianoneves-coder/atlas-geopolitico/blob/a76375a/atlas/css/styles.css). Os valores novos são propostas para o jogo. Preserve a paleta dos indicadores no globo. Use as cores de resposta em um anel e no cartão, sem repintar a escala dos dados.

| Uso no jogo | Cor | Relação com o Atlas |
|---|---|---|
| Fundo e tinta do botão principal | `#05070C` | Mantém `--bg` |
| Cartão e barra de abas | `#0D111A` | Mantém `--panel-solid` e dispensa transparência sobre o mapa |
| Superfície interna, pista e botão secundário | `#182334` | Nova |
| Texto principal | `#F0EFEC` | Mantém `--text` |
| Texto de apoio | `#C3C2B7` | Mantém `--text-2` |
| Nota, fonte e rótulo indisponível | `#AAB6C8` | Clareia `--muted` |
| Destaque, link sublinhado e botão principal | `#74B9FF` | Clareia `--accent` |
| Fundo do principal pressionado | `#559FF0` | Nova |
| Acerto | `#56DCB1` | Substitui `--good` no jogo |
| Erro | `#FF9978` | Substitui `--critical` no jogo |
| Aviso | `#FAB219` | Mantém `--warning` |
| Foco | `#FFE09A` | Nova |
| Contorno de controle, nunca texto | `#7288A4` | Novo |

### Contraste calculado

Segundo a [WCAG 2.2, contraste mínimo](https://www.w3.org/TR/WCAG22/#contrast-minimum) e a [definição de luminância](https://www.w3.org/TR/WCAG22/#dfn-relative-luminance), consultadas em 14/12/2026. Para cada canal, divida o valor por 255. Se o resultado x for até 0,04045, use x / 12,92. Acima disso use ((x + 0,055) / 1,055) elevado a 2,4. Some os canais linearizados com pesos 0,2126 para vermelho, 0,7152 para verde e 0,0722 para azul.

Cada célula é (L clara + 0,05) / (L escura + 0,05), em relação a 1. As luminâncias das bases são 0,00211 para fundo, 0,00561 para cartão e 0,01644 para superfície interna. Cálculo sem arredondamento intermediário. Exemplo de nota na pista, (0,46172 + 0,05) / (0,01644 + 0,05) ≈ 7,70.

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

A tinta escura do botão sobre azul tem a razão inversa de uso das mesmas cores, 9,72:1 em repouso e 7,30:1 pressionado. Todo texto previsto supera 4,5:1. Não reduza opacidade no estado desligado. Nunca escreva diretamente sobre a textura do globo. O contorno de controle tem luminância 0,23866 e razões de 5,54, 5,19 e 4,34 sobre as três bases.

## Tipografia e composição

Use `system-ui, -apple-system, "Segoe UI", sans-serif`. Medidas de tamanho e entrelinha em px, implementadas em unidades relativas para respeitar ampliação. Números em comparações usam algarismos tabulares.

| Uso | Celular | Computador | Peso |
|---|---:|---:|---:|
| Título de missão | 26 / 32 | 32 / 40 | 700 |
| Pergunta | 20 / 26 | 24 / 32 | 650 |
| Fala, explicação e pista | 16 / 24 | 17 / 26 | 400 |
| Ação | 16 / 20 | 16 / 22 | 650 |
| Fonte e abas | 13 / 18 | 14 / 20 | 500 |

Em 375 × 812, reserve 16 px nas laterais, globo acima e pergunta abaixo. A barra fica na base, somada à área segura. Em 1280 × 720, mantenha o globo à esquerda, cartão de até 384 px à direita e abas no topo. Se o texto crescer, deixe a página rolar, sem esconder a ação nem forçar rolagem horizontal. Um toque no globo ou uma escolha na busca mostra o mesmo nome e os mesmos botões **Confirmar** e **Cancelar**. Cancelar devolve o foco à origem.

## Componentes e estados

Todo controle tem alvo mínimo de 44 × 44 px, com 8 px livres entre ações independentes. O foco de teclado é um anel de 3 px na cor de foco, separado por 3 px de fundo escuro. Não cortar o anel. Elementos de leitura ficam fora da ordem de tabulação. As colunas de interação abaixo se referem ao controle dentro do componente.

| Componente e repouso | Foco | Pressionado ou selecionado | Desligado |
|---|---|---|---|
| Desafio · cartão de largura disponível até 384 px, raio 16, preenchimento 16 no celular e 20 no computador, intervalo 12. Pergunta, escolha e ação nessa ordem. | Anel na escolha de país ou na busca. | Contorno azul de 2 px, nome do país e confirmação. | Sem escolha, Confirmar fica inativo e a instrução permanece visível. |
| Principal · altura mínima 48, raio 12, 16 px laterais, azul com tinta escura. | Anel externo. | Azul pressionado e deslocamento vertical de 1 px. | Superfície interna e rótulo de nota, sem deslocamento. |
| Secundário · altura mínima 48, raio 12, 16 px laterais, superfície interna com borda de 1 px. | Anel externo. | Borda azul e fundo de cartão. | Rótulo de nota e atributo nativo de indisponibilidade. |
| Abas · barra de 64 px no celular e 56 no computador, raio 0, quatro áreas iguais, intervalo interno de 4 entre ícone de 20 e rótulo. | Anel interno na aba. | Fundo interno durante o toque. Aba atual com traço azul de 3 px e indicação de página atual. | Cadeado e motivo legível se a opção estiver indisponível. |
| Pista · altura mínima 56, raio 12, preenchimento 12, intervalo 8. Número e resumo. | Anel no botão que expande. | Seta muda de direção e o texto aparece abaixo, com estado expandido. | Cadeado e “Abre na próxima tentativa”. Não revelar a resposta no texto acessível. |
| Passaporte · selo de 80 × 80, raio 40, respiro 8. Nome por extenso abaixo. | Anel no botão que mostra a conquista. | Borda dupla e marca de conferência em selo obtido. | Círculo tracejado e “Falta conquistar”, com critério em texto. |
| Fim de missão · cartão até 480 px, raio 20, preenchimento 20 e intervalo 16. Aprendizado, ressalva, convite. | Título recebe foco na chegada. Anel na ação seguinte. | Ação segue o principal e bloqueia novo envio. | Sem próxima missão, mostrar “Voltar às trilhas” disponível e explicar o bloqueio. |

**✓ Acertou.** Use marca de conferência, texto e verde. Mostre a relação que resolve a pergunta. **× Ainda não.** Use cruz, texto e coral. Aponte a diferença entre as alternativas e avise que a pergunta volta ao final. O aviso usa triângulo com exclamação e descrição. Anuncie o resultado uma vez em região de leitura educada. Mantenha “De onde vem isso?” junto da explicação, com fonte, ano e ligação para a origem.

## Movimento

| Momento | Movimento proposto | Com movimento reduzido |
|---|---|---|
| Primeira visita | 24 s em três cenas de 8 s. Entrada por opacidade de 220 ms dentro de cada cena. Pular disponível desde o começo, inclusive por Esc. | As mesmas cenas paradas, com Continuar e Pular. |
| Escolher um país | Anel aparece em 140 ms. Em busca distante, câmera desacelera até o país em 480 ms. | Anel e enquadramento imediatos. |
| Confirmar | Botão responde em 90 ms. Expressão e explicação entram em 180 ms sem mudar a posição das ações. | Troca instantânea, com texto e ícone. |
| Abrir pista ou fonte | Expansão de 160 ms. | Abrir de uma vez. |
| Receber carimbo | Escala de 1,12 até 1 em 240 ms, uma vez. | Selo já na posição final. |
| Encerrar missão | Guia e resumo aparecem juntos em 220 ms. | Resumo estático. |

Respeitar `prefers-reduced-motion: reduce` desde a primeira pintura. Sem giro automático, tremor de erro, laço de comemoração ou som inicial. A abertura não controla a câmera. O movimento de busca pertence ao jogo.

## Voz do guia

As falas de resposta acompanham a explicação calculada para cada desafio. Use apenas a fala que corresponde à pergunta.

| Momento | Fala |
|---|---|
| Boas-vindas | “Eu cuido da bússola. Você escolhe o país.” |
| Boas-vindas | “Vamos direto ao globo? Toque num país e confira o nome antes de confirmar.” |
| Acerto | “Acertou. Você separou o que o país produz do que ele usa.” |
| Acerto | “É por aí. Agora siga a costa com os olhos.” |
| Acerto | “Boa leitura do mapa. Quer abrir a fonte comigo?” |
| Erro | “Ainda não. A pergunta era sobre produção. Vamos olhar essa coluna juntos?” |
| Erro | “Esse é o destino. A pergunta pede o ponto de partida. Ela volta no fim.” |
| Erro | “Meu bico também quase tapou a passagem. Veja o trecho estreito entre as duas margens.” |
| Fim | “Missão feita. O que você explicaria a alguém olhando esse mapa pela primeira vez?” |
| Fim | “Já sabemos quem produz e quem consome. Agora, por onde passa a carga?” |

## Outras direções para o guia

| [Capivara](C-32-alternativas/capivara.png) | [Bússola](C-32-alternativas/bussola.png) | [Raia](C-32-alternativas/raia.png) |
|---|---|---|
| Tom tranquilo de pesquisadora de campo. | Objeto de navegação que aponta para uma pista. | Silhueta ampla que acompanha a leitura dos oceanos. |

Recomendo o tucano pelo contraste entre bico e plumagem e pela direção do olhar. A [escolha do dono](https://github.com/adrianoneves-coder/atlas-geopolitico/blob/37fb389/BACKLOG.md), consultada em 15/12/2026, foi Rumo. No fim da missão, manter o bico fechado e as asas recolhidas. As medidas, as falas e os tempos são propostas de desenho para o [roteiro da etapa 1](https://github.com/adrianoneves-coder/atlas-geopolitico/blob/a76375a/docs/jogo-etapa-1.md), lido em 14/12/2026.
