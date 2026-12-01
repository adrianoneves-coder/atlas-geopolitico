# Atlas no celular: diagnóstico e três propostas

Material de decisão. Nada aqui é carregado pelo Atlas, e nenhum arquivo de `atlas/` foi alterado.
Feito em 30/11/2026, depois de o dono dizer que a usabilidade no celular está muito ruim.

**Escolha do dono em 30/11/2026: proposta B (barra de abas embaixo).** As tarefas que a implementam são A-18 a A-26 no `BACKLOG.md`.

## Como abrir

Abrir `index.html` no navegador (funciona direto do arquivo, sem servidor) e escolher a proposta.
No celular, ou numa janela estreita, o protótipo ocupa a tela; no computador aparece numa moldura de 390 × 844.

| Arquivo | O que é |
|---|---|
| `a-folha.html` | Proposta A: folha inferior de três alturas |
| `b-abas.html` | Proposta B: barra de abas embaixo |
| `c-dividida.html` | Proposta C: tela dividida, globo sempre visível |
| `base.css`, `conteudo.js` | Estilos e conteúdo comuns aos três |
| `img/` | Capturas de tela do globo do Atlas, usadas como fundo |
| `capturas/` | Capturas do Atlas atual (`atual-*`) e de cada proposta (`a-*`, `b-*`, `c-*`), em 375 × 812 |

### O que é de verdade e o que não é

- O globo é uma **captura de tela do Atlas**, não o mapa: não gira nem dá zoom. Nenhuma imagem foi gerada por IA.
- Os números são do Atlas, lidos em 30/11/2026: perfil do Brasil, comparação Brasil × Argentina e os oito primeiros do ranking de PIB nominal. A posição das marcas nas réguas é aproximada.
- Só o Brasil abre. Só "PIB nominal" e "Espectro político" mudam as cores do globo. Botões como "Comparar", "Cartão" e "Fontes" mostram um aviso do que fariam.
- A folha da proposta A arrasta de verdade (alça ou cabeçalho) e também muda de altura com um toque na alça.

## Diagnóstico do Atlas atual

Percorrido em emulação de 375 × 812 no navegador, em `main` (commit `3529ff8`). As medidas são em pixels de CSS.

| Nº | O que atrapalha | Medida | Captura |
|---|---|---|---|
| D1 | O topo tem três faixas empilhadas (busca e "Camadas", quatro botões, legenda) | 187 de 812 px (23%); com a legenda dos marcadores aberta, 277 px (34%) | `atual-01`, `atual-04` |
| D2 | Tudo o que se toca fica no alto da tela; embaixo só há a alça da folha | busca, "Camadas", quatro botões e legenda nos primeiros 187 px | `atual-01` |
| D3 | Áreas de toque menores que o recomendado (44 a 48 px) | botões do topo 34, "Camadas" 36, fechar país 28, abas Perfil/Comparar 31, linha do ranking completo 29, seletor do comparador 33, linha da lista de camadas 39 | várias |
| D4 | Trocar de camada cobre a tela inteira e esconde o globo | 18 linhas (15 camadas e 3 marcadores), 905 px numa caixa de 790; os marcadores ficam abaixo da dobra. A-12 e A-13 somam 3 camadas | `atual-02` |
| D5 | A folha do país só tem duas alturas e não arrasta | 78 px ou 46% da tela (374 px). O perfil tem 2.364 px: 6,3 janelas de rolagem em menos de meia tela | `atual-05`, `atual-06` |
| D6 | Perfil sem índice | 12 seções em sequência; "Comparar com outro país" e "Gerar cartão" só no fim; ao rolar, o nome do país e o botão de fechar saem da tela | `atual-06`, `atual-07` |
| D7 | A legenda e os botões ficam por cima do país selecionado | com a Índia aberta, a China fica atrás da legenda | `atual-05` |
| D8 | Ranking apertado | "Ver todos" nasce abaixo da dobra; a lista completa tem 168 linhas (5.447 px) na mesma janela de 374 px; seis nomes de país cortados com reticências | `atual-08`, `atual-09` |
| D9 | Letra pequena | base de 13 px e 40 trechos entre 10 e 11,5 px (anos, títulos de seção, pontas das réguas) | várias |
| D10 | Comparador longo | o segundo país sai de uma lista nativa de 172 opções; cada indicador ocupa duas barras empilhadas: 1.498 px para 13 indicadores | `atual-11` |
| D11 | "Fontes" abre por cima da folha | painel flutuante sem botão de fechar; o perfil aparece por trás | `atual-14` |
| D12 | Fechar o país não volta à visão geral | o globo continua aproximado; "Visão geral" está no topo | `atual-08` |
| D13 | Marcadores ligados por padrão poluem o globo pequeno | arcos de comércio e barras de conflito por cima das cores da camada | `atual-03` |
| D14 | O cartão sai como download de arquivo | no celular o esperado é a folha de compartilhar do sistema (lido no código, não testado) | — |

Observado uma vez, a confirmar em aparelho: com o globo girando, o primeiro toque só parou o giro; o país abriu no segundo.

### O que já funciona

- **Busca**: sugestões com 44 px de altura, letra de 16 px, lista fora do painel (`atual-10`).
- **Explicação "?"**: cabe na tela e é legível (`atual-12`). Só o botão de fechar é pequeno (28 px) e fica no alto.
- **Modo apresentação**: globo em cima, um painel só embaixo, botões de 44 px (`atual-13`). É a tela mais limpa do Atlas no celular e serviu de modelo para as propostas.

## Referências

Só entram aqui as páginas que foram abertas e lidas em 30/11/2026.

| Fonte | O que vale copiar |
|---|---|
| [Apple, Human Interface Guidelines: Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) | Folha com alturas de descanso: a média (cerca de metade) e a grande. A alça mostra que dá para arrastar, e tocar nela passa de uma altura à outra. A altura média serve para mostrar o principal primeiro. |
| [Nielsen Norman Group: Bottom Sheets](https://www.nngroup.com/articles/bottom-sheet/) | Não depender só do gesto: ter botão de fechar visível e fazer o "voltar" do aparelho fechar a folha. Não empilhar folha sobre folha nem usar folha para conteúdo longo de leitura. Folha que não bloqueia o fundo serve para quem precisa continuar mexendo no mapa. |
| [WCAG 2.2: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) e [(Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) | Mínimo de 24 × 24 px (nível AA); 44 × 44 px no nível AAA. É a régua usada no item D3. |
| [Our World in Data: redesenho dos gráficos](https://ourworldindata.org/redesigning-our-interactive-data-visualizations) | Gráfico, mapa e tabela trocados por abas; cada aba com os seus controles; tocar num país leva aos dados dele. Base da ideia de abas no perfil. |
| [Apple, Mapas no iPhone: informações de um lugar](https://support.apple.com/guide/iphone/get-information-about-places-iph8c9c2528b/14.0) | Cartão do lugar que sobe ao deslizar e tem botão de fechar. É o padrão que a proposta A segue. |
| [Steven Hoober: How Do Users Really Hold Mobile Devices?](http://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php) | Em 780 observações, 49% usavam uma mão só. O autor avisa que os desenhos de "zona do polegar" são imprecisos e que as pessoas preferem tocar o centro da tela: por isso nenhuma proposta põe tudo colado na borda de baixo. |

Não deu para ler na fonte (página não abriu ou não trouxe o texto): Material Design 3 sobre folhas, página de país do Banco Mundial, Flightradar24, ajuda oficial do Windy e do Google Maps. Ficaram de fora.

## As três propostas

### A · Folha de três alturas

O globo ocupa a tela. No alto, uma linha só: busca e um botão "mais". Embaixo, um painel que descansa em três alturas (espiar, meia tela, tela quase inteira) e concentra a camada com a régua, o ranking, a lista de camadas e o perfil do país com abas por assunto.

- **Resolve**: D1, D3, D4, D5, D6, D7, D8, D9, D11. D2 em parte (a busca continua no alto).
- **Não resolve sozinha**: D10, D12, D13, D14.
- **Custo**: médio. O HTML dos painéis é reaproveitado; mudam o CSS do celular, `setSheet` (três estados e arrasto), `layoutGlobe` e a montagem do perfil em abas.
- **Risco**: o arrasto em JavaScript puro precisa conviver com a rolagem de dentro da folha e com o giro do globo. Só dá para afinar num aparelho de verdade.

### B · Barra de abas embaixo

Como um aplicativo: barra fixa com Globo, Camadas, Ranking, Buscar e Mais. Tocar num país mostra um cartão curto sobre o globo; "Ver o perfil completo" abre uma página inteira com abas.

- **Resolve**: D1, D2, D3, D5, D6, D7, D8, D9, D11. D4 em parte (a lista fica organizada em cartões, mas continua escondendo o globo).
- **Não resolve sozinha**: D10, D12, D13, D14.
- **Custo**: alto. Cada painel vira uma tela; é preciso navegação entre telas com o "voltar" do navegador e novo desenho do link compartilhável.
- **Perde**: o mapa e os dados deixam de aparecer juntos. Lendo o perfil ou o ranking, o globo some.

### C · Tela dividida

O globo fica sempre na parte de cima (42% da altura) e nada flutua sobre ele além de dois botões. A régua fica colada na base do globo. Logo abaixo, um passador com setas troca de camada com um toque. A parte de baixo alterna entre Ranking, País (cartões por assunto, deslizando para o lado) e Comparar (uma linha por indicador).

- **Resolve**: D1, D3, D4, D6, D7, D9, D10, D11. D2 em parte (os controles ficam no meio da tela).
- **Não resolve sozinha**: D5 e D8 (a janela de leitura continua com cerca de 390 px), D12, D13, D14.
- **Custo**: médio para baixo. Sem gestos novos: é disposição fixa em CSS, mais `layoutGlobe` e a montagem do perfil em cartões.
- **Perde**: o globo fica menor (disco de cerca de 330 px contra 370 hoje) e não há como ler em tela cheia.

## O que não foi testado

- Nada rodou num celular de verdade: tudo foi visto em emulação de largura no navegador do computador. Não foram conferidos o toque real, o teclado na tela, a barra de endereço que aparece e some, a área do entalhe, o puxar-para-atualizar nem o desempenho do globo.
- O gesto de arrastar a folha da proposta A foi conferido por código e por toque na alça, não com dedo.
- "Gerar cartão" não foi acionado: o comportamento descrito em D14 foi lido no código.
- As propostas não foram testadas com leitor de tela.
