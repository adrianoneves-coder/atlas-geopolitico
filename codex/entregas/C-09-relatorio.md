# C-09 · Celular: barra de abas e telas

## Estrutura

Em até 900 px, a navegação fica na seção de celular de `atlas/js/app.js`. A função `mostrarTela` atualiza `tela`, `body[data-tela]` e o botão com `aria-current="page"`. Os estilos de tela ficam no bloco móvel de `atlas/css/styles.css`.

| Tela | Contêiner | Conteúdo |
|---|---|---|
| Globo | `#globe` e `#legend` | Mapa e legenda da camada. A legenda abre Camadas. |
| Camadas | `#left` | `#bloco-box`, `#layers` e `#overlays`. Trocar a camada ou o destaque de bloco leva ao Globo. |
| Ranking | `#mobile-ranking`, em `#right` | Ranking da camada e resumo do bloco destacado, quando houver. |
| Buscar | `#mobile-buscar` | O campo `#search` e a lista `#search-list` passam para este contêiner no celular. |
| Mais | `#topbar` | Girar, Visão geral, Fontes e Apresentar. |
| País | `#mobile-pais`, em `#right` | Perfil e Comparar, com botão Voltar fixado no alto durante a rolagem. |
| Fontes | `#fontes` | Fontes dos dados e botão Voltar. |

A barra `#mobile-nav` reserva a área segura inferior. `layoutGlobe` centraliza o mapa entre a legenda e a barra e pausa a renderização quando uma tela inteira cobre o globo. A apresentação retoma a renderização, centraliza o mapa acima da faixa do roteiro e esconde a barra.

## Links e histórico

`tela=` aceita `globo`, `camadas`, `ranking`, `buscar`, `mais`, `pais` e `fontes`. O Globo é o padrão e dispensa o parâmetro. Um link antigo como `#pais=BR&camada=og` abre o perfil do Brasil na camada pedida. Territórios do mapa sem cadastro de país usam `territorio=` pelo nome do polígono. O navegador percorre as entradas do histórico, e o botão Voltar de País ou Fontes retorna à tela de origem. Em links diretos, Voltar leva ao Globo ou a Mais, respectivamente.

## Diagnóstico

- **D1, D2, D5, D7 e D11.** A legenda ocupa a única faixa sobre o mapa, a navegação fica embaixo, e perfil e fontes têm telas próprias. Perfil e mapa ficam visíveis em momentos distintos até a A-20.
- **D3, D4, D6 e D8.** A barra usa alvos de pelo menos 48 px, Voltar tem pelo menos 44 px, Camadas e Ranking têm espaço próprio, e os nomes no ranking podem quebrar linha. A grade de camadas, o índice do perfil, o refinamento do ranking e a passada de medidas ficam para A-19, A-21, A-22 e A-24.
- **D9, D10, D12 e D13.** A revisão de tipografia e toque, a tabela do comparador, o cartão curto e o comportamento inicial dos marcadores seguem nas tarefas A-24, A-23, A-20 e A-26. Visão geral está em Mais.
- **D14.** O compartilhamento nativo do cartão faz parte da A-25, já integrada à base desta tarefa. [PR #30](https://github.com/adrianoneves-coder/atlas-geopolitico/pull/30)

[Diagnóstico e proposta B](../../propostas/celular/LEIAME.md)

## Observações para as próximas tarefas

- A legenda dos marcadores de comércio e conflito fica oculta no celular. A tela Globo mostra só a legenda da camada. A apresentação dos marcadores fica para a A-19 ou a A-26.
- O título principal (`h1`) da marca fica oculto no celular. Os títulos das telas usam `h2`.

## Conferência

- `node --check atlas/js/app.js` e `node atlas/tools/check-data.mjs` passaram. O verificador contou a cobertura e avisou que faltava o cache para comparar o total com a última coleta.
- Em Chromium local com servidor estático Node, a emulação em 375 × 812 conferiu os alvos da barra e de Voltar, os limites da legenda nas 18 camadas, os marcadores, ranking, comparação, sugestões, perfis abertos pelo mapa, ranking e busca, histórico, links antigos e diretos, Fontes, giro, Visão geral e apresentação. A reserva da área segura foi conferida com valores CSS simulados.
- Em 1280 × 800, comparei com a `main` a posição, o tamanho e o conteúdo dos painéis na tela inicial e no link do comparador. Conferi busca no painel esquerdo e Fontes no painel flutuante. A travessia do ponto de quebra também foi testada.
- A verificação em aparelho físico, com leitor de tela e teclado virtual, fica pendente. A folha nativa de compartilhamento do cartão também ficou sem teste.
- Claude conferiu o fluxo em 375 × 812 e comparou a disposição dos painéis com a `main` em 1280 × 800. A partir dessa revisão, `layoutGlobe` passou a usar a altura da janela enquanto a barra móvel ainda não existe. A declaração `viewport-fit=cover` passou para o HTML inicial, e o botão antigo de Camadas foi removido com a regra de CSS associada.
