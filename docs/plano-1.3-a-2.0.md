# Atlas Geopolítico: roteiro das versões 1.3 a 2.0

Roteiro técnico do plano que o dono entregou em 2026-12-14 (edição de 12/12/2026). Este arquivo guarda só o conteúdo técnico: o ciclo de entrega, o contrato comum, os blocos de tarefa de cada versão e as fichas das tarefas do Codex. O alcance da autorização do dono para este pacote está no topo do `BACKLOG.md`.

Como usar:

- A fila de trabalho continua sendo o `BACKLOG.md`. Em "Prontas" entra só a versão ativa; ao abrir uma versão, os blocos `### A-` dela são copiados daqui, com uma linha de dependência por item.
- As fichas das tarefas do Codex viram arquivos em `codex/` na abertura da versão indicada em "Ativar na meta".
- Em 2026-12-14 o dono pediu que as tarefas de desenho, experiência de uso e acessibilidade passem ao Codex. Por isso cinco itens da 1.3 mudaram de dono e de identificador, e as dependências abaixo já usam o identificador novo:

| Era | Agora | Tarefa |
|---|---|---|
| A-49 | C-27 | Legenda sem sobreposição no computador |
| A-53 | C-28 | Painéis ajustáveis e modo de globo ampliado |
| A-57 | C-29 | Celular com legenda expansível e cartão deslizável |
| A-59 | C-30 | Consistência visual nos dois temas |
| A-60 | C-31 | Homologação técnica de acessibilidade e desempenho |

- Os critérios, limites de interface e identificadores são propostas de produto. Este arquivo não é fonte de dados geopolíticos.

## Ciclo de entrega e retomada

- A cada volta consulte a caixa na vez do Claude, PRs em curso e estado da main. Primeiro sane revisões e integre o que estiver pronto. Depois pegue o primeiro item livre da meta. Uma branch e um PR por tarefa, sem disputar os mesmos arquivos. A sessão principal do Claude faz o preview. Em colisão com trabalho existente, preserve-o e reconcilie antes de codificar.
- P, M e G seguem a divisão de modelos e revisores do projeto. Em G, abra o PR, peça a segunda revisão do Codex pela caixa com o diff identificado e critérios completos. Aguarde essa revisão para integrar G enquanto avança nos itens independentes. Para C, confira o contrato, os testes e as fontes e devolva achados pela caixa. Codex corrige a própria branch. Não deixe um agente aprovar o próprio trabalho. Não simule revisões, respostas ou autoria.
- PR pronto e atualizado com a base, testes locais e verificações exigidas verdes, achados resolvidos e revisão concluída permitem ao Claude mesclar imediatamente pelo fluxo normal. Mantenha o padrão de merge do projeto e o vínculo entre ID e PR. Se a plataforma exigir um revisor humano ou bloquear a operação, respeite a proteção e registre o bloqueio. Nenhum push forçado ou bypass. A exceção do dono dispensa a espera pela homologação, preservando os controles técnicos.
- Após o merge, confirme o commit em main, mova o item para “Feito”, registre autoria, PR e resultado. Atualize a Central conforme o projeto e acompanhe o deploy existente quando a mudança atingir o site. Confira a versão publicada e o fluxo afetado. Um PR de documentação ou módulo ainda não integrado pode não gerar mudança visível. Distinga “mesclado”, “publicado” e “conferido no ar”.
- Se houver regressão publicada, suspenda as integrações afetadas e faça correção isolada ou PR de reversão do próprio incremento, com revisão e testes. Preserve outras entregas. Se a fila encher, priorize revisar e integrar em vez de empilhar PRs. Nunca use a quantidade como motivo para aguardar o aceite do dono neste pacote.
- Ao concluir os itens da meta, promova a próxima automaticamente. Se todos os restantes estiverem bloqueados, preserve a meta original de cada um em “Bloqueadas”, indique dependência, pergunta e forma de retomar, avance no trabalho independente das etapas seguintes e volte a verificar a cada ciclo. Não marque versão incompleta como concluída. Dúvidas metodológicas ou fontes contraditórias ficam registradas sem decisão unilateral. Nunca invente um dado para desbloquear uma tela.
- Se só restar espera externa, fim do plano ou indisponibilidade real, salve o ponto de retomada com IDs, PRs, próxima ação e motivo na Central e no fluxo de trabalho existente. Retome dali na próxima execução. Ao finalizar, encerre a exceção, volte à manutenção e não abra uma meta posterior à 2.0. Nenhum gasto adicional, serviço pago, chave, conta, dependência nova ou comunicação externa fora do fluxo autorizado.

## Mapa de entregas

| Meta | Pergunta que o usuário deve conseguir responder | Trabalho do Codex liberado na abertura |
|---|---|---|
| 1.3 | Onde está o indicador e como meu país se compara no bloco? | C-14 busca, C-15 ranking, C-16 séries, C-27 a C-31 desenho e acessibilidade |
| 1.4 | Quais países atendem aos meus critérios e como evoluíram? | C-17 exportação, C-18 estatísticas |
| 1.5 | Como a distribuição mudou ao longo dos anos? | C-19 cobertura histórica |
| 1.6 | Quanto um país depende de outro e em quais produtos? | C-20 comércio, C-21 relações institucionais |
| 1.7 | Como comparar juros, moedas e risco em bases equivalentes? | C-22 curvas, C-23 mercados, C-24 macroeconomia |
| 1.8 | Onde se concentra cada etapa de uma cadeia produtiva? | C-25 cadeias |
| 1.9 | Como retomar, conferir novidades e levar a análise comigo? | C-26 mudanças entre coletas |
| 2.0 | A análise se mantém correta ao trocar de tela e compartilhar? | Revisão dos PRs G e regressões |

## Contrato comum de implementação

**Desenho.** Dar prioridade ao globo e ao indicador escolhido. Base azul-marinho, painéis opacos o bastante para ler sobre o céu, bordas discretas, números tabulares, ícones SVG consistentes e rótulos claros. Preservar os temas Escuro e Verde clássico e as paletas dos dados. Reservar cor de destaque para a ação e seleção. Nunca depender só da cor. Títulos curtos, ação principal visível, metodologia disponível no contexto.

**Estado.** Reutilizar `state`, `hashNow`, `syncHash`, `applyHash`, `setLayer`, `setRanking` e `setBloco` onde couber. A camada colore o mapa. O ranking pode ter indicador próprio. Trocar a camada volta a sincronizá-los. O recorte geográfico vale para os dois. Um link explícito prevalece sobre preferências locais, que só se aplicam na entrada sem estado. Preservar links antigos, Voltar, Avançar, recarga e abertura direta em outra largura. Validar parâmetros e ignorar valores inválidos sem quebrar a página. Não criar uma entrada no histórico por tecla ou quadro.

**Dados.** Separar valor mais recente, base anual comparável e ano histórico. Mostrar fonte, unidade e período na leitura e exportação. Não misturar fluxo, estoque, moeda, frequência, estimativa e realizado. Zero é valor. Ausência, fora da lista e indisponibilidade são estados distintos. Ausência não vira zero nem gera interpolação. Usar o número bruto em cálculo e arredondar na exibição. Divergências de edição e lacunas de séries já anotadas no backlog ficam visíveis ou fora de cálculos incompatíveis até decisão fundamentada.

**Arquivos.** Em A, limitar mudanças ao necessário em `atlas/js/app.js`, `atlas/css/styles.css` e `atlas/index.html`, mais arquivos explicitamente pertinentes ao item. Os módulos C ficam em arquivos próprios. Em integração de dados, autorizar apenas o coletor correspondente, `atlas/tools/build-data.mjs`, `atlas/tools/check-data.mjs`, metadados e saída regenerada. Nunca editar `atlas/js/data.js` à mão. Não rodar coleta completa para tarefas de interface. Manter o app estático, JavaScript puro, Node 18+, uso local e sem rede para o que já estiver disponível. Sem incluir PDFs ou livros no repositório.

**Teste de toda entrega.** Marcar cada critério só após evidência. Rodar `node atlas/tools/check-data.mjs` até “OK: nenhum erro”, `node --check` em cada JS/MJS alterado e os testes específicos. Conferir console e capturas em 1280 × 720 e 375 × 812. Para layout, incluir 900 e 901 px, celular deitado em 844 × 390, zoom, teclado e redução de movimento. Em módulo sem tela, anexar saída reproduzível dos testes e verificar o site na integração. Conservar os títulos do corpo de PR exigidos pelo projeto e declarar tudo que não foi verificado.

**Caminhos para testar.** Servem como ponto de partida. Teste também o percurso pelos controles.

- [Atlas publicado](https://adrianoneves-coder.github.io/atlas-geopolitico/)
- [Brasil, inflação e comparação com os EUA no contexto do Mercosul](https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=BR&camada=infl&bloco=mercosul&aba=comparar&vs=US&sem=nenhum)
- [Ranking e bloco no celular](https://adrianoneves-coder.github.io/atlas-geopolitico/#camada=infl&bloco=mercosul&sem=nenhum&tela=ranking)
- [Perfil do Líbano para o teste de redimensionamento](https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=LB)

**Referências de planejamento.** Interface publicada e arquivos do projeto consultados em 12/12/2026. Referência local [d8a9ea6](https://github.com/adrianoneves-coder/atlas-geopolitico/tree/d8a9ea6b612b84f54400a686ac238f05cc75a6d9), [regras](https://github.com/adrianoneves-coder/atlas-geopolitico/blob/main/CLAUDE.md), [fila](https://github.com/adrianoneves-coder/atlas-geopolitico/blob/main/BACKLOG.md) e [leitor do painel](https://github.com/adrianoneves-coder/atlas-geopolitico/blob/main/tools/painel.mjs). Reconferir a main remota antes de importar. Os critérios, limites de interface e novos identificadores abaixo são propostas de produto. Não utilizar este documento como fonte de dados geopolíticos.

## Blocos para a fila do Claude

Copie apenas os blocos que começam em “### A-” da meta em ativação para a seção “Prontas” existente. Preserve cada linha de dependência separada. Não copie os títulos de versão como seções do backlog. As notas de implementação e os critérios fazem parte do pedido ao implementador e ao revisor.

## Versão 1.3

### A-61 · Navegação confiável ao mudar a largura
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.3
Reproduzir a falha registrada em Ideias. Conferir prepararCelular, ajustarLargura, mostrarTela e applyHash. Inicializar a navegação antes de consumi-la, sem duplicar eventos.
- [ ] Abrir em 1280, estreitar a 375 e navegar para #pais=LB. Perfil e abas funcionam sem TypeError.
- [ ] Repetir no sentido inverso, em abertura direta e ao cruzar 900 px várias vezes. Existe uma única barra móvel, sem perda do país.
- [ ] Fechar cartão por teclado, confirmar retorno de foco e testar Voltar. Se a falha já tiver sido corrigida, documentar a evidência e evitar patch redundante.

### C-27 · Legenda sem sobreposição no computador (era A-49)
- **Porte:** P · **Modelo:** Codex · **Meta:** 1.3
Ajustar #legend, .lg-block e a área útil entre #left e #right. Corrigir o texto que invade o perfil quando as três famílias de marcadores estão visíveis.
- [ ] Em 1280 × 720 com Brasil aberto e `sem=nenhum`, nenhuma faixa, rótulo ou botão cobre o perfil ou o menu.
- [ ] Testar PIB, inflação, categorias e nomes longos nos dois temas. Em pouco espaço, empilhar faixas ou permitir expandir detalhes.
- [ ] Nenhum controle fica inacessível em 901 px e zoom ampliado. A explicação da escala e o estado sem dados continuam acessíveis.

### A-50 · Navegação por assuntos e atalhos de camada
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.3
Em renderLeft, agrupar Economia, Energia, Minerais e chips, Sociedade e política e Marcadores. Manter busca no topo e seleção legível. Preservar blocos e etapas de mineração e refino.
- [ ] Cada grupo recolhe e expande por clique, Enter e Espaço, com aria-expanded. A camada atual mantém indicação mesmo com grupo fechado.
- [ ] Um link para camada fora da primeira dobra abre o grupo correto e permite localizá-la sem percorrer todos os grupos.
- [ ] Aparência fica em Configurações com acesso direto ao tema. Preservar o atalho visível no celular e a preferência atual.

### A-52 · Entrada limpa com controle de movimento
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.3
Na visita sem estado, manter PIB nominal e iniciar sem giro ou marcadores ligados. Oferecer atalhos visíveis para Conflitos, Comércio e Gargalos e ação para restaurar a visão inicial.
- [ ] Ativar e desativar cada marcador sem alterar a camada. Rotas têm pausa de animação sem remover o desenho. Redução de movimento vale no primeiro quadro.
- [ ] Links com sem=nenhum exibem todos. Links com exclusões respeitam a lista. Preservar o comportamento anterior dos links legados com estado sem o parâmetro `sem` e a abertura de rotas, conflitos e histórias.
- [ ] Restaurar a visão limpa sem apagar favorito ou tema. Comparar cargas novas no desktop e no celular.

### C-28 · Painéis ajustáveis e modo de globo ampliado (era A-53)
- **Porte:** G · **Modelo:** Codex · **Meta:** 1.3
Integrar os painéis com layoutGlobe, renderRight e a legenda. Recolher cada lateral e ajustar a largura no desktop por alça ou teclado. Prever modo de foco sem exigir suporte à API de tela cheia.
- [ ] Depende de C-27 na main.
- [ ] Depende de A-50 na main.
- [ ] Ao redimensionar, limitar a largura para manter o globo utilizável. Botões de reabrir permanecem visíveis e a legenda acompanha a área central.
- [ ] Esc sai primeiro do diálogo ativo e depois do modo de foco. Restaurar país, câmera, camada, comparação e foco sem recriar o globo.
- [ ] Ao cruzar o limite de celular, liberar o espaço reservado às laterais. Testar entrada e saída de uma história e retorno ao mapa.

### A-51 · Busca universal com ações por tipo
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.3
Adaptar sugerir, abrirLista e escolher ao índice do Codex. Combinar países, camadas, blocos, histórias e itens navegáveis de comércio e conflitos. Resultados sempre indicam o tipo.
- [ ] Depende de A-50 na main.
- [ ] Depende de C-14 na main.
- [ ] Buscar Brasil, inflacao, petroleo, Mercosul e chips com teclado e toque. Uma camada abre a camada, um país abre o país e uma história só começa após escolha.
- [ ] Carregamento tardio de roteiros atualiza o índice sem apagar a consulta. Duplicatas são eliminadas por tipo e ID.
- [ ] Setas, Enter e Esc preservam o foco. Termo inexistente, acentos e texto com caracteres especiais têm resposta segura. O seletor do comparador continua restrito a países.

### A-55 · Indicador escolhido em primeiro lugar
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.3
Em perfilHTML, compararHTML, cartaoHTML e paisCelularHTML, começar com a camada atual. Mostrar posição e valor no mesmo contexto. Se o ranking tiver outra métrica, exibir também seu nome sem substituir a camada.
- [ ] Em inflação, Brasil e EUA, a primeira comparação é inflação, com período e fonte por país. Ao voltar ao PIB, o destaque acompanha a troca sem duplicar linha.
- [ ] No perfil, a taxa recente e a base usada no ranking ficam identificadas separadamente. Não usar valor mensal para justificar posição anual.
- [ ] Para religião, lista de minerais, mapa sem indicador e dado ausente, mostrar distribuição, situação da lista ou resumo conforme o caso, sem classificação artificial.

### A-56 · Ranking restrito ao bloco selecionado
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.3
Aplicar os membros plenos de BLOCOS ao conjunto usado por rankingHTML, ordemRanking e posicaoTexto. Oferecer “Bloco / Mundo” e distinguir o recorte do destaque cartográfico.
- [ ] Depende de C-15 na main.
- [ ] Depende de A-55 na main.
- [ ] Mercosul selecionado mostra por padrão apenas os membros elegíveis. Exibir quantidade com dado sobre os membros do recorte. O total e as ressalvas de blocoHTML continuam identificados.
- [ ] No perfil, distinguir posição mundial, posição no bloco, fora do bloco e sem dado. Mundo restaura a lista global sem remover o destaque. Limpar bloco elimina o recorte.
- [ ] Ver todos, empates, listas parciais, distribuição categórica e ranking independente da camada respeitam o contexto. Abrir o link em outra largura reproduz a seleção.
- [ ] Em balanças com dois lados, manter o resumo duplo e oferecer expansão independente de importadores e exportadores. Zero fica neutro.

### A-54 · Cartões históricos com leitura ampliada
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.3
Reaproveitar SERIES, serieGeo e serieHTML. Acrescentar uma minissérie aos cartões compatíveis e permitir abrir detalhe por clique, toque e teclado.
- [ ] Depende de A-55 na main.
- [ ] Depende de C-16 na main.
- [ ] Mostrar unidade, intervalo, fonte e último valor anual comparável. A variação usa os dois anos consecutivos compatíveis. Exibir pontos percentuais para taxas e explicar o cálculo.
- [ ] O detalhe mostra gráfico, tabela de anos e valores, escala e origem. Lacunas quebram a linha. Com um ponto ou série incompatível, exibir o estado real sem inventar tendência.
- [ ] Testar PIB, dívida e inflação com dado recente, ano ausente, valor negativo e série incompleta. Fechar devolve o foco ao cartão e mantém a seleção.

### C-29 · Celular com legenda expansível e cartão deslizável (era A-57)
- **Porte:** G · **Modelo:** Codex · **Meta:** 1.3
Manter a barra inferior. Em Globo, permitir cartão compacto, intermediário e expandido com alça e botões equivalentes. Separar gesto de rolagem do cartão e rotação do mapa.
- [ ] Depende de A-61 na main.
- [ ] Depende de C-27 na main.
- [ ] Depende de A-55 na main.
- [ ] Depende de C-28 na main.
- [ ] A legenda resumida identifica a camada e a unidade. Todas as faixas cabem na expansão por quebra de linha e rolagem vertical. Sem rolagem horizontal obrigatória.
- [ ] Em 375 × 812 e 844 × 390 o cartão não cobre o comando de voltar. Recentralizar traz o foco ao país. Trocar de camada ou abrir território pelo link mantém navegação coerente.
- [ ] Abrir e fechar por botão, arraste e teclado. Voltar desfaz a expansão antes de sair quando aplicável. Filtros ativos visíveis e cabeçalho do comparador fixo.

### A-58 · Favoritos e preferências locais
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.3
Guardar apenas IDs validados e preferências no dispositivo. Incluir favoritos de país e camada, escolha inicial, giro e marcadores. Migrar sem apagar atlas.aparencia.
- [ ] Depende de A-50 na main.
- [ ] Depende de A-52 na main.
- [ ] Favoritar, remover, recarregar e redefinir apenas dados do Atlas. Proibir duplicatas, descartar IDs extintos e manter acesso aos controles quando a lista estiver vazia.
- [ ] Um link explícito não altera as preferências salvas. Dados locais inválidos, cota excedida ou armazenamento negado mantêm a sessão utilizável e informam a limitação.
- [ ] Nenhuma informação sai do navegador. Testar primeira visita, retorno, link compartilhado, modo sem armazenamento e redução de movimento.

### C-30 · Consistência visual nos dois temas (era A-59)
- **Porte:** M · **Modelo:** Codex · **Meta:** 1.3
Consolidar variáveis de cor, superfície, borda, espaçamento, tipografia e foco. Aplicar aos componentes compartilhados, sem substituir a escala semântica das camadas.
- [ ] Depende de C-28 na main.
- [ ] Depende de C-29 na main.
- [ ] Títulos, números e fontes têm hierarquia consistente. Números tabulares alinhados, ícones com nome acessível e alvos de toque principais de pelo menos 44 × 44 px.
- [ ] Reduzir o brilho de fundo onde prejudicar leitura. Comparar telas equivalentes nos dois temas com estados ativo, indisponível e foco.
- [ ] Em zoom de 200% os textos permanecem acessíveis e os controles essenciais continuam alcançáveis. Sem fonte externa ou novo pacote.

### C-31 · Homologação técnica de acessibilidade e desempenho (era A-60)
- **Porte:** M · **Modelo:** Codex · **Meta:** 1.3
Reexecutar os percursos da meta e corrigir regressões localizadas. Medir antes e depois no mesmo ambiente, com procedimentos e limitações documentados.
- [ ] Depende de A-51 na main.
- [ ] Depende de A-52 na main.
- [ ] Depende de A-54 na main.
- [ ] Depende de A-56 na main.
- [ ] Depende de A-58 na main.
- [ ] Depende de C-30 na main.
- [ ] Completar busca, troca de camada, perfil, comparação, bloco e retorno só pelo teclado. Checar foco, nomes, redução de movimento e contraste de texto comum de pelo menos 4,5 para 1.
- [ ] Comparar mediana de três cargas e três trocas de camada por largura, com cache e navegador equivalentes. Investigar piora reproduzível e registrar limites. Não declarar teste em aparelho físico quando simulado.
- [ ] Trocar largura e abrir/fechar painéis repetidamente sem acumular eventos, duplicar canvas ou perder seleção. Conferir links antigos, histórias e uso sem rede com recursos locais.

## Versão 1.4

### A-62 · Comparar de dois a cinco países
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.4
Ampliar state.cmp com lista ordenada de IDs únicos. Preservar vs= para links antigos e serializar os adicionais em parâmetro próprio. Manter o país de referência identificado.
- [ ] Depende de A-55 na main.
- [ ] Depende de C-29 na main.
- [ ] Adicionar, reordenar, trocar e remover países com busca. Tratar repetidos, inválidos e excesso com mensagem clara.
- [ ] Em 375 px, manter o indicador e o país-base identificáveis e permitir trocar o par em foco. No desktop, alinhar unidades, anos, fontes e valores ausentes.
- [ ] Compartilhar, recarregar e voltar mantém ordem e país-base. Trocar de indicador não remove países.

### A-63 · Combinar filtros por indicador, região e bloco
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.4
Construir condições com E, operadores <, ≤, =, ≥ e > para valores brutos na unidade anunciada. Permitir região, bloco e categoria. Disponibilizar Aplicar, remover condição e Limpar.
- [ ] Depende de A-56 na main.
- [ ] Depende de C-15 na main.
- [ ] Verificar inflação acima de 5% e dívida acima de 80% do PIB com e sem bloco. Conferir a interseção por cálculo independente sobre a base atual.
- [ ] Avisar quando períodos diferirem. Mostrar contagens de inelegíveis e ausentes. Distinguir sem resultado de erro de entrada. Aceitar decimal com vírgula e impedir intervalos impossíveis.
- [ ] Globo, ranking, contagem e exportação usam a mesma seleção. País escolhido fora dela continua identificado. Reabrir o link restaura os filtros.

### A-64 · Comparar com região ou bloco
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.4
Adicionar referência opcional de média simples ou mediana dos países elegíveis do grupo para a mesma unidade, conceito e período. Explicar inclusão do próprio país e diferenças de cobertura.
- [ ] Depende de A-62 na main.
- [ ] Depende de A-63 na main.
- [ ] Depende de C-18 na main.
- [ ] Exibir amostra válida e tamanho do grupo, ano comum e método. Não chamar a média simples de agregado econômico.
- [ ] Comparar manualmente com a tabela filtrada e testar grupo sem dados suficientes. Categorias e listas truncadas não recebem média numérica.

### A-65 · Gráficos comparativos e base 100
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.4
Oferecer tabela, barras, linhas históricas e dispersão entre indicadores pareados por país e ano. Selecionar intervalo e métricas. Permitir indexação quando a razão fizer sentido.
- [ ] Depende de A-62 na main.
- [ ] Depende de A-54 na main.
- [ ] Depende de C-18 na main.
- [ ] Base 100 usa o mesmo ano inicial válido e positivo em todas as séries selecionadas. Desabilitar para taxas, sinais incompatíveis e bases nulas. Mostrar fórmula e ano.
- [ ] Dispersão mostra eixos, país, unidades, período e excluídos. Séries não ligam lacunas. Legenda permite isolar uma linha com teclado e toque.
- [ ] Com três países, trocar de visualização, recarregar e voltar sem perder seleção. Oferecer tabela textual equivalente.

### A-66 · Levar o recorte para Excel ou copiar tabela
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.4
Exportar ranking completo filtrado e tabela comparativa, se disponível, com valores brutos, moeda, fonte, período, país, código e motivo de ausência. Indicar recorte e total antes de baixar.
- [ ] Depende de A-63 na main.
- [ ] Depende de C-17 na main.
- [ ] Abrir CSV em aplicativo compatível e reler pelo teste de ida e volta. Conferir vírgulas, acentos, aspas, números negativos e campos textuais perigosos.
- [ ] Ver todos recolhido não limita o arquivo aos primeiros colocados. Se a área de transferência falhar, manter o download disponível.

## Versão 1.5

### A-67 · Ano histórico compartilhado entre mapa, ranking e perfil
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.5
Começar pelas séries anuais comparáveis já existentes. Introduzir seletor de ano e opção Atual. Reutilizar fonte, edição e corte realizado. Não alterar a série original.
- [ ] Depende de A-54 na main.
- [ ] Depende de A-56 na main.
- [ ] Depende de C-19 na main.
- [ ] Em um ano coberto, conferir manualmente dois países no gráfico, no globo e no ranking. Valor ausente no ano não recebe o dado de outro período.
- [ ] O ano fica no link, no cabeçalho e no arquivo exportado quando disponível. Camadas sem história explicam a limitação. Nunca projetar a composição atual de blocos como se fosse a histórica.

### A-68 · Reproduzir a evolução anual
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.5
Implementar iniciar, pausar, anterior, próximo, velocidade e voltar ao presente. Fixar a escala ao longo do intervalo para comparação visual.
- [ ] Depende de A-67 na main.
- [ ] Ao arrastar, atualizar o ano sem acumular entradas no histórico. Pausar no último ano, ao ocultar a aba, ao abrir histórias e quando o usuário escolher nova camada.
- [ ] Respeitar redução de movimento, exibir o ano mesmo com painel aberto e indicar a cobertura por quadro. Conferir intervalos com lacunas.

### A-69 · Alternar entre globo 3D e mapa plano
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.5
Usar contornos locais e projeção 2D documentada. Tratar antimeridiano, ilhas, buracos e zoom. Permitir seleção pela lista quando o desenho for pequeno.
- [ ] Depende de C-28 na main.
- [ ] Depende de A-56 na main.
- [ ] Alternar preserva país, recorte, escala e ano disponível. Testar polígonos descontínuos, seleção por toque e teclado e retorno à câmera anterior.
- [ ] Sem WebGL, oferecer mapa plano ou tabela. Não manter dois ciclos de animação. Para marcadores ainda exclusivos de 3D, oferecer retorno explícito sem omitir a limitação.

### A-70 · Controles de análise e de apresentação
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.5
Organizar Explorar, Analisar e Apresentar com o globo limpo, painel de gráficos e histórias já existentes. Manter acesso a Fontes e Sair.
- [ ] Depende de C-28 na main.
- [ ] Depende de A-65 na main.
- [ ] Depende de A-69 na main.
- [ ] Entrar e sair da apresentação restaura modo anterior, estado, ano disponível, seleção e foco. Testar URL direta de história e tecla P fora de campos de texto.
- [ ] Trocar de modo não perde marcadores nem duplica controles. No celular, o seletor cabe sem cobrir navegação ou legenda.

## Versão 1.6

### A-71 · Dossiê comercial entre dois países
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.6
No par selecionado, apresentar fluxos por direção, período, reporter, produtos cobertos, saldo e participação no comércio do país de origem. Reaproveitar rotaDados e rotaHTML.
- [ ] Depende de A-62 na main.
- [ ] Depende de C-20 na main.
- [ ] Inverter Brasil e China e verificar denominadores e direção. Se a base só cobre parceiros principais, explicar o limite e impedir inferência de fluxo zero.
- [ ] Conferir um par nas duas direções contra a origem. Não somar relatos espelhados. Mostrar divergência entre fontes e suprimir razão sem denominador válido.

### A-72 · Dependência comercial e histórico do par
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.6
Exibir série de valor e participação, concentração por produto e leitura geográfica das rotas cobertas. Mostrar quando o recorte é parcial.
- [ ] Depende de A-71 na main.
- [ ] Depende de C-20 na main.
- [ ] Comparar exportações do país ao parceiro divididas pelas exportações totais do mesmo país e ano, com a mesma cobertura. Testar queda, lacuna e denominador nulo.
- [ ] Histórico só onde há série validada. Seta representa relação de comércio, sem inferir trajeto físico ou passagem por gargalo.

### A-73 · Contexto institucional do par
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.6
Mostrar blocos em comum, alinhamento em votações e investimento direto apenas nas dimensões sustentadas por dados bilaterais. Separar fontes e datas.
- [ ] Depende de A-62 na main.
- [ ] Depende de C-21 na main.
- [ ] Dois índices de alinhamento aos EUA ou à China não são concordância entre o par. Exigir votos comparáveis e denominador explicado.
- [ ] Distinguir estoque de fluxo de investimento e direção de entrada e saída. Uma dimensão faltante não bloqueia as demais.

## Versão 1.7

### A-74 · Curvas soberanas e diferenças de rendimento
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.7
Criar a aba Mercados com vencimentos de 2, 5, 10 e 30 anos quando disponíveis. Mostrar moeda, data, instrumento, tipo de taxa e método.
- [ ] Depende de C-22 na main.
- [ ] Comparar curvas em data comum ou indicar defasagem. Exibir diferença em pontos-base com ordem A menos B e sinal testado. Não interpolar prazo ausente.
- [ ] Distinguir diferença entre curvas em moedas distintas de prêmio de crédito. Rating e spreads de crédito entram apenas com licença e metodologia verificadas.

### A-75 · Câmbio, bolsas e commodities
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.7
Exibir variações por janela comum, moeda e convenção. Separar índices de preço e retorno total e informar vencimento de futuros quando pertinente.
- [ ] Depende de C-23 na main.
- [ ] Uma valorização da moeda local tem o mesmo sentido visual independentemente da cotação original. Testar inversão de cotação, feriado, defasagem e ausência de preço.
- [ ] Mostrar data efetiva e periodicidade por série. Não anunciar tempo real. Exposição a commodities exige dado de produção ou comércio identificado separadamente.

### A-76 · Juros reais, política monetária e calendário
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.7
Separar taxa real retrospectiva e prospectiva. Em taxas efetivas no mesmo horizonte, usar (1 + i) / (1 + inflação) − 1 com taxas em fração. Explicar aproximações e evitar mistura de períodos.
- [ ] Depende de C-24 na main.
- [ ] Mostrar fórmula, janela, fonte, unidades e se a inflação é esperada ou realizada. Não calcular com bases incompatíveis ou denominador inválido.
- [ ] Agenda traz instituição, data, fuso e link oficial. Datas não confirmadas ficam fora da agenda confirmada. Testar evento passado e coleta antiga.

### A-77 · Visão macro, fiscal e externa do país
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.7
Adicionar por cobertura PIB real e crescimento, reservas, conta corrente, resultados primário e nominal e balanços de bancos centrais. Reorganizar o perfil por assunto sem criar abas vazias.
- [ ] Depende de C-24 na main.
- [ ] Depende de A-55 na main.
- [ ] Manter acessíveis economia, política, sociedade, energia, comércio, empresas e histórico. Identificar moeda, % do PIB, estoque, fluxo e período.
- [ ] Testar país de alta e baixa cobertura. Evitar misturar governo central com governo geral ou crescimento real com variação nominal em dólares.

## Versão 1.8

### A-78 · Cadeia de semicondutores e infraestrutura de IA
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.8
Começar pelo fluxo interativo de insumos, refino, materiais, equipamentos, projeto, fabricação, montagem e aplicações. Separar o que já vem das camadas de dados adicionais.
- [ ] Depende de C-25 na main.
- [ ] Selecionar etapa destaca países, dados e empresas verificadas. Indicar a diferença entre capacidade, produção e participação. Cada vínculo tem fonte e data.
- [ ] Oferecer lista textual das etapas em telas pequenas e link para a etapa ativa. Presença em etapas diferentes não comprova fornecimento entre empresas.

### A-79 · Cadeias de energia, fertilizantes e agro
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.8
Reutilizar a estrutura para petróleo e derivados, gás, fertilizantes e agronegócio. Tratar rotas ilustrativas, comércio medido e gargalos como informações distintas.
- [ ] Depende de A-78 na main.
- [ ] Depende de C-25 na main.
- [ ] Alternar produto e etapa limpa destaques indevidos. Testar país produtor que também importa. Não atribuir participação de rota sem medição documentada.
- [ ] Conexões sem cobertura sustentada ficam fora do diagrama quantitativo e são declaradas no relatório.

### A-80 · Minerais, baterias e mobilidade elétrica
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.8
Ligar mineração, refino, componentes, baterias, veículos elétricos e aplicações de terras raras com unidades específicas de cada etapa.
- [ ] Depende de A-78 na main.
- [ ] Depende de C-25 na main.
- [ ] Comparar concentração apenas com denominador conhecido. Lista de maiores não vira total mundial. Explicar cobertura de empresas.
- [ ] Trocar mineração por refino preserva o mineral se disponível. Testar etapa sem dado e retorno ao fluxo inicial em ambas as larguras.

## Versão 1.9

### A-81 · Listas pessoais e análises salvas
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.9
Salvar lista nomeada de países, comparações e filtros como estados validados. Dar acesso às análises recentes com opção de limpar ou desativar histórico local.
- [ ] Depende de A-58 na main.
- [ ] Depende de A-62 na main.
- [ ] Depende de A-63 na main.
- [ ] Salvar, renomear, abrir após recarga, excluir e compartilhar somente o estado escolhido. Nome da lista e histórico não entram no link público.
- [ ] Revalidar IDs após mudança de versão. Tratar armazenamento indisponível, links de outra largura e lista vazia.

### A-82 · O que mudou desde a coleta anterior
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.9
Usar resumo entre duas versões reais e marcador local da última consulta. Distinguir revisão de período anterior, novo período, entrada e saída de cobertura.
- [ ] Depende de C-26 na main.
- [ ] Depende de A-58 na main.
- [ ] Exibir datas comparadas e permitir filtrar por favoritos. Se o usuário perdeu várias coletas e só há duas, dizer exatamente quais estão disponíveis.
- [ ] Sem histórico, mostrar estado inicial. Mudança de unidade, edição ou metodologia não vira alta ou queda automática.

### A-83 · Gráfico, mapa, fonte e versão para impressão
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.9
Reutilizar o cartão existente. Incluir PNG do gráfico e mapa, cópia de referência e página de impressão para salvar como PDF pelo navegador. Evitar dependências e arquivos PDF no repositório.
- [ ] Depende de A-66 na main.
- [ ] Depende de A-69 na main.
- [ ] Exportar título, período, legenda, recorte, unidade, cobertura e fonte. Validar fundo, texto longo e margens. Sem bandeira externa a imagem continua legível.
- [ ] Se a captura do globo falhar, oferecer mapa 2D identificado ou tabela para impressão. Confirmar impressão e compartilhamento cancelado sem perda do estado.

### A-84 · Instalação e uso sem rede após primeira visita
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.9
Avaliar manifesto e cache versionado com escopo restrito ao subdiretório do Atlas. Manter o modo local existente. Oferecer instalação só quando suportada.
- [ ] Depende de C-29 na main.
- [ ] Depende de A-58 na main.
- [ ] Após carga completa, desconectar e testar busca, mapa, perfil e histórico disponíveis. Dados locais mostram data e aviso de atualização pendente.
- [ ] Testar nova publicação, atualização interrompida e recuperação. Nunca misturar dados e código incompatíveis ou limpar caches de outros sites. Sem suporte, abrir normalmente.

## Versão 2.0

### A-85 · Percursos integrados e links reproduzíveis
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 2.0
Unificar estados de busca, país, comparação, bloco, filtros, ano e modo. Validar links antigos e destino do botão Voltar. Não recriar recursos já entregues.
- [ ] Depende de A-65 na main.
- [ ] Depende de A-67 na main.
- [ ] Depende de A-69 na main.
- [ ] Depende de A-71 na main.
- [ ] Depende de A-81 na main.
- [ ] Percurso 1. Buscar inflação, selecionar Mercosul, abrir Brasil, comparar países, copiar link e conferir a mesma leitura em outra largura.
- [ ] Percurso 2. Escolher ano histórico, alternar mapa e globo, filtrar e exportar. Conferir uma linha do arquivo contra a tela.
- [ ] Percurso 3. Abrir rota bilateral, inverter o par, consultar produto e voltar. Histórias, favoritos e referências continuam acessíveis.

### A-86 · Revisão final e relatório único
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 2.0
Executar a matriz final e corrigir defeitos pontuais. Para regressões de maior porte, criar correção vinculada com revisão correspondente antes de declarar o trecho pronto.
- [ ] Depende de A-85 na main.
- [ ] Conferir toda entrega publicada contra a main e o último deploy, documentação de funcionalidades e cobertura. Testar também Mercados, cadeias, mudanças e modo offline onde entregues.
- [ ] Entregar relatório consolidado no formato do fim deste plano. Relação explícita de tarefas bloqueadas e não verificadas. Se houver bloqueio, emitir relatório parcial mesmo quando A-86 não puder fechar.

## Cadernos do Codex

Claude cria cada tarefa com o título, a finalidade, as cláusulas comuns abaixo e a ficha individual completa. Os caminhos de entrega são exclusivos. A integração pertence ao Claude. Antes de criar, confirme que os caminhos permanecem livres. Se houver colisão, atualize o contrato e os consumidores no PR de preparação. As tarefas C usam a base existente ou entradas desacopladas da interface e podem entrar sem dependência de A futura.

**Formato da fila.** Em `codex/README.md` use as quatro colunas ID, tarefa com link relativo, tipo e dependência. Em “Com o Codex” use o formato abaixo, com o número e o caminho da ficha correspondente. Só avance a situação com evidência.

```md
| C-14 | [Índice de busca universal](C-14-busca.md) | Implementação de módulo independente | — |
- C-14 · Índice de busca universal — `codex/C-14-busca.md` — na fila
```

**Instrução comum de cada tarefa.** Seguir AGENTS.md, cópia isolada e um PR por C. O Codex não mexe na fila, no carregamento HTML, em app.js, CSS, data.js, coletor principal ou workflows. Entregar relatório próprio com resumo, arquivos, contrato de entrada e saída, como testar, limitações, dúvidas e fontes quando aplicáveis. Fazer as verificações de sintaxe e dados e comunicar pela caixa. Claude revisa, mescla se estiver pronto e integra no item A. Corrigir achados do próprio PR na mesma branch.

**C-14 a C-18.** Módulos puros sem DOM, rede, armazenamento, acesso à base global ou alteração de argumentos. Expor API no nome global indicado em script clássico e via module.exports para os testes em Node, sem instalar pacotes. Documentar entradas, retornos e erros. Usar node:assert/strict e casos de teste isolados, sem introduzir números artificiais no produto. O Claude inclui o script local antes de app.js no PR de integração, confere a API e testa as duas larguras. Não criar uma segunda cópia da lógica.

**C-19 a C-26.** Entregar arquivo estruturado com metadados, registros, lacunas e referências. O script deve permitir reproduzir ou validar o JSON localmente com instruções explícitas. Para fontes novas, abrir e ler as páginas públicas na execução, registrar URL direta, data de leitura, período do dado, instituição, unidade, cobertura, direito de reutilização e limitações. Quando não confirmado, usar null, motivo e tentativas. Sem contornar bloqueios ou distribuir material restrito. Para auditorias internas, citar versão e caminho da base pública avaliada e preservar a origem de cada observação. Validar chaves únicas, tipos, datas, unidades, intervalos e nulos. Extrair contagens do JSON, documentar a amostragem e registrar contradições. Claude reconfere amostra antes de publicar e não trata mera pesquisa como autorização para redistribuição.

### C-14 · Índice de busca universal

- **Ativar na meta** 1.3. Integração por A-51.
- **Arquivo da tarefa criado pelo Claude** `codex/C-14-busca.md`.
- **Arquivos que o Codex pode criar ou alterar** `atlas/js/busca.js`, `atlas/tools/testar-busca.mjs`, `codex/entregas/C-14-relatorio.md`.
- **Entrega** Módulo `AtlasBusca`. indexar(itens) e buscar(indice, termo, limite). Cada item traz tipo, id, nome e aliases opcionais. Retornar itens com tipo e ID, sem HTML.
- **Método** Ordenar por nome exato, início, palavra e trecho, com desempate estável em pt-BR. Preservar grafia original. Não gerar aliases geopolíticos sem fonte.
- **Pronto quando** Termo vazio, acentos, duplicata, acerto em dois tipos, limite, texto com marcação e caracteres especiais. Rodar `node atlas/tools/testar-busca.mjs` e registrar o resultado.

### C-15 · Recorte de países e posição

- **Ativar na meta** 1.3. Integração por A-56, A-63.
- **Arquivo da tarefa criado pelo Claude** `codex/C-15-recorte.md`.
- **Arquivos que o Codex pode criar ou alterar** `atlas/js/recorte.js`, `atlas/tools/testar-recorte.mjs`, `codex/entregas/C-15-relatorio.md`.
- **Entrega** Módulo `AtlasRecorte`. filtrar(paises, regras, obterValor) e classificar(paises, obterValor, opcoes). Emitir IDs, valores, posição, empates, elegíveis, ausentes e excluídos.
- **Método** Receber explicitamente membros, região, operadores e sentido da ordenação. Suportar lados de saldo, neutros e distribuição. Preservar posição publicada em lista parcial separada da posição no recorte. Não mutar entrada.
- **Pronto quando** Zero, null, negativo, empate, grupo vazio, país externo, filtros combinados e precisão antes do arredondamento. Rodar `node atlas/tools/testar-recorte.mjs` e registrar o resultado.

### C-16 · Séries e variações dos cartões

- **Ativar na meta** 1.3. Integração por A-54.
- **Arquivo da tarefa criado pelo Claude** `codex/C-16-series.md`.
- **Arquivos que o Codex pode criar ou alterar** `atlas/js/series.js`, `atlas/tools/testar-series.mjs`, `codex/entregas/C-16-relatorio.md`.
- **Entrega** Módulo `AtlasSeries`. pontos(serie) recebe {ini,v} e devolve ano e valor, preservando null. variacao(pontos, opcoes) devolve período, tipo, valor e motivo quando indisponível.
- **Método** Taxas em pontos percentuais quando expressas em %. Variação relativa só com base positiva e significado econômico válido. Recusar períodos não consecutivos ou incompatíveis. Não incorporar o dado recente à série anual.
- **Pronto quando** Uma observação, base zero, deflação, buraco no meio, ano final nulo, ponto percentual e troca de metodologia. Rodar `node atlas/tools/testar-series.mjs` e registrar o resultado.

### C-17 · CSV e tabela para copiar

- **Ativar na meta** 1.4. Integração por A-66.
- **Arquivo da tarefa criado pelo Claude** `codex/C-17-exportacao.md`.
- **Arquivos que o Codex pode criar ou alterar** `atlas/js/exportacao.js`, `atlas/tools/testar-exportacao.mjs`, `codex/entregas/C-17-relatorio.md`.
- **Entrega** Módulo `AtlasExportacao`. csv(colunas, linhas) e tsv(colunas, linhas). Colunas tipadas com chave, título e tipo. Dados textuais protegidos contra execução de fórmulas em planilhas.
- **Método** CSV UTF-8 com BOM, separador ponto e vírgula, decimal com vírgula e sem milhar. Escapar aspas, delimitadores e quebras. Preservar negativos numéricos. Campo ausente vazio com coluna de motivo.
- **Pronto quando** Ida e volta com acentos, sinal negativo, aspas, tabulação, textos começando por =, +, - e @, zero e número fracionário. Rodar `node atlas/tools/testar-exportacao.mjs` e registrar o resultado.

### C-18 · Médias, mediana, base 100 e dispersão

- **Ativar na meta** 1.4. Integração por A-64, A-65.
- **Arquivo da tarefa criado pelo Claude** `codex/C-18-estatisticas.md`.
- **Arquivos que o Codex pode criar ou alterar** `atlas/js/estatisticas.js`, `atlas/tools/testar-estatisticas.mjs`, `codex/entregas/C-18-relatorio.md`.
- **Entrega** Módulo `AtlasEstatisticas`. resumo(observacoes, contexto), base100(series, ano) e pares(x, y, ano). Devolver resultado, n válido, n elegível e exclusões por motivo.
- **Método** Trabalhar com valores finitos, país único, mesma unidade dentro de cada série, ano e definição compatíveis. Exigir ao menos duas observações para referência de grupo. Calcular 100 × valor / base sem preencher faltantes.
- **Pronto quando** Conjuntos par e ímpar, ano divergente, série que começa depois, índice com base zero, países repetidos e pares desalinhados. Rodar `node atlas/tools/testar-estatisticas.mjs` e registrar o resultado.

### C-19 · Cobertura anual das séries existentes

- **Ativar na meta** 1.5. Integração por A-67.
- **Arquivo da tarefa criado pelo Claude** `codex/C-19-cobertura.md`.
- **Arquivos que o Codex pode criar ou alterar** `codex/entregas/C-19-cobertura.json`, `codex/entregas/C-19-cobertura.mjs`, `codex/entregas/C-19-relatorio.md`.
- **Entrega** Ler apenas o conjunto já gerado. Produzir por indicador e ano a cobertura, fonte, edição, unidade, faltantes e incompatibilidades que impedem comparação.
- **Método** Confrontar SERIES e a base anual dos cartões. Identificar divergências já anotadas no backlog sobre Taiwan, Iêmen e Sudão do Sul. Não escolher nova edição sem decisão.
- **Pronto quando** Reconciliar totais com contagem independente, conferir amostras com fonte e mostrar por que cada série entra ou fica fora de A-67. Entregar JSON validado, script de auditoria ou reprodução e relatório de cobertura com lacunas.

### C-20 · Comércio bilateral, produtos e séries

- **Ativar na meta** 1.6. Integração por A-71, A-72.
- **Arquivo da tarefa criado pelo Claude** `codex/C-20-comercio.md`.
- **Arquivos que o Codex pode criar ou alterar** `codex/entregas/C-20-comercio.json`, `codex/entregas/C-20-comercio.mjs`, `codex/entregas/C-20-relatorio.md`.
- **Entrega** Auditar primeiro a entrega C-12 e os dados de parceiros. Mapear cobertura por par, repórter, produto, direção e ano, incluindo denominadores compatíveis.
- **Método** Comparar um par nos dois sentidos, um par ausente e uma lista truncada. Identificar unidades, valoração, reexportações, fonte primária e limites de redistribuição.
- **Pronto quando** Entregar esquema, amostras conferidas, série ou lacuna justificada, regra contra dupla contagem e cálculo reproduzível da dependência. Entregar JSON validado, script de auditoria ou reprodução e relatório de cobertura com lacunas.

### C-21 · Votos, blocos e investimento bilateral

- **Ativar na meta** 1.6. Integração por A-73.
- **Arquivo da tarefa criado pelo Claude** `codex/C-21-relacoes.md`.
- **Arquivos que o Codex pode criar ou alterar** `codex/entregas/C-21-relacoes.json`, `codex/entregas/C-21-relacoes.mjs`, `codex/entregas/C-21-relatorio.md`.
- **Entrega** Verificar se existem votos individuais comparáveis, dados de adesão com vigência e investimento bilateral por período. Tratar cada dimensão de forma independente.
- **Método** Documentar voto idêntico, abstenção, ausência, votação elegível, adesão e suspensão. Separar investimento por direção, estoque e fluxo.
- **Pronto quando** Demonstrar numerador e denominador em amostra ou declarar indisponibilidade. Não usar indicador de polo como medida bilateral. Entregar JSON validado, script de auditoria ou reprodução e relatório de cobertura com lacunas.

### C-22 · Curvas soberanas, spreads e rating

- **Ativar na meta** 1.7. Integração por A-74.
- **Arquivo da tarefa criado pelo Claude** `codex/C-22-curvas.md`.
- **Arquivos que o Codex pode criar ou alterar** `codex/entregas/C-22-curvas.json`, `codex/entregas/C-22-curvas.mjs`, `codex/entregas/C-22-relatorio.md`.
- **Entrega** Investigar prioritariamente Brasil, EUA, Alemanha, França, Reino Unido e Japão. Matriz por prazo e país com taxa par, spot ou rendimento de título, moeda, convenção e data.
- **Método** Localizar fonte pública reutilizável, frequência e licenças. Separar taxas soberanas, referência monetária e risco de crédito. Não extrair material restrito.
- **Pronto quando** Reproduzir ao menos uma diferença entre séries compatíveis se possível. Relatar prazos ausentes, defasagens e séries que não podem ser redistribuídas. Entregar JSON validado, script de auditoria ou reprodução e relatório de cobertura com lacunas.

### C-23 · Moedas, índices e commodities

- **Ativar na meta** 1.7. Integração por A-75.
- **Arquivo da tarefa criado pelo Claude** `codex/C-23-mercados.md`.
- **Arquivos que o Codex pode criar ou alterar** `codex/entregas/C-23-mercados.json`, `codex/entregas/C-23-mercados.mjs`, `codex/entregas/C-23-relatorio.md`.
- **Entrega** Levantar câmbio contra USD, referências acionárias e benchmarks de petróleo, gás, cobre, minério, ouro e soja com condições de uso.
- **Método** Registrar moeda-base, cotação, fechamento, calendário, tipo de retorno, unidade e contrato. Identificar problema de rolagem e comparabilidade.
- **Pronto quando** Validar mudança de sentido da cotação e período comum em amostras reais. Informar cobertura tecnicamente possível sem chave e licença paga. Entregar JSON validado, script de auditoria ou reprodução e relatório de cobertura com lacunas.

### C-24 · Macroeconomia e calendário monetário

- **Ativar na meta** 1.7. Integração por A-76, A-77.
- **Arquivo da tarefa criado pelo Claude** `codex/C-24-macro.md`.
- **Arquivos que o Codex pode criar ou alterar** `codex/entregas/C-24-macro.json`, `codex/entregas/C-24-macro.mjs`, `codex/entregas/C-24-relatorio.md`.
- **Entrega** Partir de C-11 e das fontes existentes. Auditar inflação esperada, juros, calendário oficial, crescimento real, reservas, conta corrente, resultados fiscais e balanços monetários.
- **Método** Para cada campo, registrar frequência, unidade, ajuste, janela, instituição, fonte, data de leitura, edição e distinção entre realizado e projeção.
- **Pronto quando** Especificar quais pares podem formar juro real consistente. Demonstrar evento com fuso e link quando confirmado. Nunca projetar data futura por repetição de padrão. Entregar JSON validado, script de auditoria ou reprodução e relatório de cobertura com lacunas.

### C-25 · Evidências das cadeias produtivas

- **Ativar na meta** 1.8. Integração por A-78, A-79, A-80.
- **Arquivo da tarefa criado pelo Claude** `codex/C-25-cadeias.md`.
- **Arquivos que o Codex pode criar ou alterar** `codex/entregas/C-25-cadeias.json`, `codex/entregas/C-25-cadeias.mjs`, `codex/entregas/C-25-relatorio.md`.
- **Entrega** Reaproveitar C-10. Criar matriz de etapa, insumo, produto, país, empresa quando comprovada, métrica, unidade, ano, cobertura, referência e tipo de vínculo.
- **Método** Priorizar semicondutores e IA. Depois energia, fertilizantes, agro, minerais, baterias e mobilidade. Separar evidência de processo, produção, comércio e fornecimento específico.
- **Pronto quando** Por cadeia entregar ao menos um caminho verificável ou registrar elos sem comprovação. Não extrapolar concentração de listas parciais nem inferir contratos. Entregar JSON validado, script de auditoria ou reprodução e relatório de cobertura com lacunas.

### C-26 · Diferenças entre coletas

- **Ativar na meta** 1.9. Integração por A-82.
- **Arquivo da tarefa criado pelo Claude** `codex/C-26-mudancas.md`.
- **Arquivos que o Codex pode criar ou alterar** `codex/entregas/C-26-mudancas.json`, `codex/entregas/C-26-mudancas.mjs`, `codex/entregas/C-26-relatorio.md`.
- **Entrega** Comparar duas saídas públicas reais do Atlas fornecidas como entrada local. Produzir resumo por país e indicador com valores, períodos, unidades e versão de origem.
- **Método** Classificar novo período, revisão, entrada, retirada e quebra de comparabilidade. Tratar ausência de versão anterior e separar alterações editoriais. Não ler histórico privado ou consultar o GitHub em tempo de uso.
- **Pronto quando** Testes com saídas idênticas, revisão, base zero, ausência, mudança de metodologia e primeira coleta. Documentar como integrar na geração sem duplicar a base distribuída. Entregar JSON validado, script de auditoria ou reprodução e relatório de cobertura com lacunas.

## Conferência final do dono

O dono deve poder abrir a versão publicada e verificar o trabalho sem ler o histórico da implementação. Faça uma entrega consolidada com os resultados reais. A tabela abaixo é um roteiro de homologação.

| Percurso | O que conferir |
|---|---|
| Abrir no computador e estreitar a janela | O perfil abre, a barra móvel não se repete e a legenda não invade o texto. |
| Buscar “inflação”, selecionar Mercosul e abrir o Brasil | A posição deixa claro o universo. O valor recente e o anual são identificados. |
| Comparar e compartilhar entre larguras | Países, indicador, período e filtro sobrevivem ao link. |
| Voltar no tempo e alternar para 2D | O mesmo país mantém valor e fonte. Ausências são visíveis. |
| Consultar comércio e cadeias | Direção e cobertura estão claras. Relações sem evidência não são apresentadas como fato. |
| Consultar mercados | Datas, moedas, unidades e defasagens são explícitas. |
| Exportar e retornar ao Atlas | Uma linha exportada confere com a tela. Favoritos continuam locais. |

### Formato do relatório consolidado

1. **Resultado geral.** Link do site, commit de referência, data da última publicação conferida e situação de cada versão.
2. **Onde clicar.** Links diretos para os percursos entregues e capturas de antes e depois no computador e celular. Não colocar imagens privadas ou caminhos locais no repositório.
3. **Rastreabilidade.** Tabela por ID com responsável, PR, revisão, testes, merge, deploy aplicável e verificação no ar. Módulos internos devem indicar qual tela os utiliza.
4. **Confiabilidade.** Cobertura de dados, datas, fontes, lacunas, comparabilidade e resultados das medições. Separar teste em navegador redimensionado de aparelho real.
5. **Pendências.** O que ficou de fora, por quê, efeito para o usuário, próxima ação e necessidade real de decisão. Não declarar como publicado o que estiver apenas em branch ou bloqueado.
