# Backlog do Atlas

Fila de trabalho do modo loop. As regras estão no `CLAUDE.md`.
O formato dos itens é lido por `tools/painel.mjs` para alimentar a Central de Projetos: mantenha os títulos `### ID · Nome` e os rótulos em negrito.
A ordem dentro de "Prontas" é a prioridade: o loop sempre pega o primeiro item.
Para mudar a prioridade, mude a ordem. Para pedir algo novo, escreva em "Ideias".

**Meta atual: versão 1.1, dados mais recentes** (decidida pelo dono em 2026-12-05). Entram nela os itens marcados com `**Meta:** 1.1`: a A-32 primeiro, depois a pesquisa C-11 (Codex) e a integração A-35. O mapa continua com o último ano fechado, para os países ficarem comparáveis; o dado mais recente possível de Brasil, EUA, China e Europa entra no perfil, com o mês ou o trimestre e a fonte. Quando todos os itens da meta estiverem em "Feito", o loop para e avisa: item fora da meta só entra se o dono mover para "Prontas".

Meta 1.1 concluída em 2026-12-05. O loop está parado e o projeto fica em manutenção até o dono definir a próxima meta.

A meta 1.0 (decidida em 2026-12-02) foi concluída em 2026-12-05.

## Aguardando validação

_(máximo de 3 itens)_

### A-37 · Atualização automática mensal dos dados
- **Porte:** G · **Modelo:** Opus 5.5
Pedido do dono em 2026-12-05 ("segue com a atualização automática mensal dos dados"), saído da ideia de 2026-12-05. Uma vez por mês, uma tarefa do GitHub roda a coleta completa e abre um PR com os números novos para o dono aprovar. Nada entra na `main` sem o merge dele.
- [x] Tarefa do GitHub (`.github/workflows/`) agendada uma vez por mês e também disparável à mão; roda `build-data.mjs --refresh` com o cache guardado entre execuções.
- [x] Antes de abrir o PR, a própria tarefa roda a sintaxe e o `check-data.mjs`; com falha, não abre PR e o erro fica no log.
- [x] Sem mudança nos dados, não abre PR.
- [x] O PR traz, em português e sem termo de código, o que mudou: quantos valores mudaram por indicador, os do Brasil, EUA, China e Alemanha, os períodos novos do "Mais recente" e as fontes que falharam e ficaram com o dado anterior.
- [x] Nunca grava na `main`, nunca mescla sozinha e não abre um segundo PR de dados enquanto houver um aberto.
- [x] Sem chave de API, sem serviço pago e sem dependência nova; permissões mínimas no arquivo da tarefa.
- [x] Se o GitHub não deixar a tarefa abrir PR (configuração do repositório), ela abre uma issue com o link da comparação e o PR explica o ajuste que o dono precisa ligar.
- **Branch:** `loop/a-37-atualizacao-mensal` · **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/58
- **Resumo:** tarefa do GitHub que, todo dia 23, roda a coleta completa, confere e abre um PR com o resumo do que mudou; nunca grava na main nem mescla. Precisa do dono ligar "Allow GitHub Actions to create and approve pull requests" para abrir PR em vez de issue.
- **Como testar:** depois do merge, Actions → Atualizar dados → Run workflow, e ver o PR (ou a issue) aberto.
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão), Codex (segunda revisão pedida em P-0011)

## Prontas

Os itens abaixo ficam fora da meta. Eles vieram da proposta "Atlas Geopolítico: direção do produto", que o dono mandou seguir no chat em 2026-12-03, e esperam o dono mandar seguir.

### A-33 · Cores: teste de paleta em Controle da corrupção e no oceano
- **Porte:** M · **Modelo:** Opus 5.5
É um experimento visual curto: duas propostas de cor para uma camada, antes de mexer no globo inteiro. Substitui a ideia "Cores das camadas" de 2026-11-30.
- [ ] Duas propostas de paleta e de legenda para Controle da corrupção, com os mesmos dados. Nenhuma usa o azul que hoje compete com o oceano e com a atmosfera.
- [ ] A legenda diz o que é alto, o que é baixo e o que é sem dado. A escala é sequencial, porque a nota vai de 0 a 100 e não tem centro com significado.
- [ ] Duas opções de fundo do globo (o preto de hoje e um azul-escuro para o oceano), com contorno de costa e terra bem distintos das cores do indicador.
- [ ] As cores passam na conferência para daltonismo (as faixas se distinguem com deuteranopia e protanopia simuladas) e dá para ler a faixa numa captura de tela do celular.
- [ ] O PR traz capturas de antes e depois em 375 e 1280 px, com rotas ligadas e desligadas. O dono escolhe a proposta, e só a escolhida fica no código.
- [ ] As outras camadas não mudam neste item. Aplicar ao resto vira item próprio depois da escolha.

### A-34 · Rotas: auditoria da África e o que cada seta significa
- **Porte:** P · **Modelo:** Sonnet 5.5
É só diagnóstico, sem mudar o desenho das rotas. Uma primeira leitura do `data.js` já mostra o motivo principal: sem país selecionado, o globo desenha só os 60 maiores fluxos bilaterais do mundo. O menor deles é de US$ 62,8 bi, e a maior exportação bilateral de um país africano é de US$ 18,4 bi, então a África nunca aparece nessa visão. Com um país selecionado, os 50 países africanos têm parceiros; 13 deles só pelo que os parceiros declaram (espelho).
- [ ] Para 6 países africanos (pelo menos 2 deles com espelho), comparar o dado bruto do WITS em cache, os parceiros no `data.js` e o que o globo desenha. Separar ausência de dado, corte de cobertura, limiar de visualização e erro de desenho.
- [ ] Registrar o resultado numa nota em `docs/` dentro do PR: fonte, filtros (seis maiores parceiros por sentido, os 70 maiores fluxos do mundo e 60 deles desenhados) e anos.
- [ ] Propor de uma a três opções para a visão geral (por exemplo, os maiores fluxos de cada região), com o efeito no número de setas. Nenhuma é implementada aqui.
- [ ] Dizer o que um toque na rota pode mostrar com o dado que existe: origem → destino, sentido, valor, ano e fonte. Produto ou setor só com dado bilateral que sustente a associação. Seta ausente nunca vira "não exporta".

## Bloqueadas

_(nenhum item)_

## Com o Codex

Tarefas de outro agente de código. O loop do Claude não pega estes itens; cada um está descrito por inteiro em `codex/`, e as regras estão no `AGENTS.md`. Em 2026-11-30 o dono pediu que o Claude assuma estas tarefas enquanto o Codex está fora do fluxo; a C-04 continua com o Codex, porque imagem só é gerada pelo chat dele.

Exceção decidida pelo dono em 2026-12-02: A-14 e A-15 (porte G) passaram ao Codex como C-07 e C-08, e A-18 (celular, porte G) como C-09; as três mexem no aplicativo. O motivo é gastar menos do limite semanal do Claude e mais do plano do Codex. Por isso o Claude não pega A-14, A-15 nem A-18; o PR do Codex é conferido no navegador pela orquestradora antes de ir para a aprovação.

- C-01 · Auditoria dos dados políticos — `codex/C-01-auditoria-politica.md` — feita pelo Claude, PR 18 mesclado em 2026-11-30
- C-02 · Sistema de governo e calendário eleitoral — `codex/C-02-governo-e-eleicoes.md` — feita pelo Claude, PR 19 mesclado em 2026-11-30
- C-03 · Explicações dos indicadores de economia e energia — `codex/C-03-explicacoes-indicadores.md` — feita pelo Claude, PR 13 mesclado em 2026-11-30
- C-04 · Ícone e imagem de compartilhamento — `codex/C-04-imagens.md` — PR 27 mesclado em 2026-12-02
- C-05 · Roteiros de conteúdo a partir dos dados — `codex/C-05-roteiros-conteudo.md` — feita pelo Claude, PR 12 mesclado em 2026-11-30
- C-06 · README público do repositório — `codex/C-06-readme.md` — feita pelo Claude, PR 11 mesclado em 2026-11-30
- C-07 · Corrigir chefes de governo e partidos (era a A-14, porte G) — `codex/C-07-chefes-de-governo.md` — PR 37 mesclado em 2026-12-02
- C-08 · Forma de governo e eleições no perfil (era a A-15, porte G) — `codex/C-08-governo-no-perfil.md` — na fila, depois da C-07
- C-09 · Celular: barra de abas e telas (era a A-18, porte G) — `codex/C-09-celular-abas.md` — PR 34 mesclado em 2026-12-02
- C-10 · Minerais críticos e semicondutores (pesquisa para a A-31) — `codex/C-10-minerais-criticos.md` — PR 50 mesclado em 2026-12-03
- C-11 · Dados mais recentes de Brasil, EUA, China e Europa (pesquisa e coleta para a A-35, meta 1.1) — `codex/C-11-dados-recentes.md` — PR 55 mesclado em 2026-12-05 (conferido pelo Claude sem achados, P-0009)

## Ideias

Coisas maiores ou que dependem de uma decisão sua. Não entram no loop até você mover para "Prontas".

- Comparar mais de dois países.
- Gargalos marítimos com a fatia do comércio mundial que passa por cada um.
- Rotas: ao tocar numa seta, mostrar origem → destino, sentido, valor, ano e fonte. O conteúdo sai do que a A-34 concluir. (proposta de 2026-12-03)
- Rotas: animação desligada por padrão no computador, ou ligada só no modo Comércio, com pausa. É hipótese, a comparar no celular; no celular as rotas já começam desligadas desde a A-26. (proposta de 2026-12-03)
- Ilhas, estreitos e pontos marítimos estratégicos: primeiro revisar os gargalos que já existem, depois fazer uma lista curta de lacunas com justificativa, fonte e situação territorial. Fica para depois da 1.0. (proposta de 2026-12-03)
- Lacunas de dados: para cada pergunta que o Atlas ainda não responde, levantar indicador, unidade, fonte, ano, cobertura e limitações antes de implementar. É pesquisa para o Codex (C-xx), quando o dono listar as perguntas. (proposta de 2026-12-03)
- Ranking das camadas de dois lados (ex.: saldo comercial de combustíveis): poder abrir "ver todos" só de um lado, só importadores ou só exportadores. A visão inicial com as duas colunas continua; o detalhe é que hoje, para ver quem vem depois dos primeiros de um lado, é preciso rolar a lista inteira. (pedido em 2026-11-30)
- "O que mudou": comparar cada coleta com a anterior e listar as maiores mudanças por país. Rende conteúdo a cada atualização.
- Linha do tempo dos conflitos: mortes por mês em cada zona, já que o UCDP vem mensal.
- Demografia: idade mediana, urbanização e crescimento da população.
- Comparar o país com a média da região ou do bloco.
- Baixar os dados da camada atual em CSV.
- Modo quiz: adivinhar o país pelo indicador.
- Espectro político mais completo: usar o V-Party (V-Dem) para os 36 países sem dado e para atualizar a base de 2019.
- Sanções e embargos em vigor (falta achar fonte pública estruturada).
- Risco de tensão política na escala oficial: hoje o Atlas converte por conta própria a estimativa do Banco Mundial (de −2,5 a +2,5); o Banco já publica uma nota de 0 a 100, a mesma usada em corrupção e Estado de direito. Trocar muda os números e as faixas do risco. (surgiu na A-13)
- Explicação própria para as camadas "Produção de petróleo" e "Produção de gás natural", que ficaram sem "?" na legenda. (surgiu na A-16)
- Os textos das explicações citam números de exemplo (Brasil 2025, Ucrânia 11/2025 a 10/2026) que envelhecem a cada coleta nova: o verificador poderia avisar quando um exemplo deixa de bater com o `data.js`. (surgiu na A-16)
- Correção da série histórica (achados do Codex na revisão do PR 51, A-29, já mesclado): Taiwan fica sem a série de PIB per capita porque o cartão é calculado por PIB e população, e o WEO publica a série própria (NGDPDPC); no Iêmen, o PIB de 2024 pode ser estimativa do FMI, porque o corte usa o ano e não o último ano realizado do metadado do WEO. A conferir antes de corrigir. (surgiu no P-0007, 2026-12-05)
- Celular: cartão do país em tela deitada (844 × 390), link de território que leve a câmera até ele e foco do teclado depois de fechar o cartão. (surgiu na A-20)

## Feito

### A-36 · Perfil: o dado mais recente no cartão principal
- **Porte:** P · **Modelo:** Sonnet 5.5
- **Aprovada em:** 2026-12-05
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão, correções e conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/57
- **O que faz:** os cartões de inflação, juros, dívida e desemprego mostram o último dado divulgado, com o mês no selo, e o ano fechado embaixo; dívida do Brasil e desemprego da Dinamarca ficam no ano fechado por serem de outra metodologia.

### A-35 · Dados mais recentes no perfil (Brasil, EUA, China e Europa)
- **Porte:** G · **Modelo:** Opus 5.5 · **Meta:** 1.1
- **Aprovada em:** 2026-12-05
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão), Opus 5.5 (conferência das fontes e no navegador); segunda revisão do Codex pedida em P-0010, sem resposta até o merge (o que ela apontar vai para Ideias)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/56
- **O que faz:** bloco "Mais recente" no perfil de 29 países (Brasil, EUA, China e 26 da UE) com juros, inflação, desemprego, PIB e dívida, cada um com período e link da fonte; coleta da C-11 dentro do build-data.mjs, com cache; mapa, ranking e comparador seguem no ano fechado.

### A-32 · Ranking: escolher o indicador no próprio ranking
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.1
- **Aprovada em:** 2026-12-05
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão), Opus 5.5 (conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/54
- **O que faz:** seletor "Ranking de" no topo do ranking (aba Ranking no celular, painel da direita no computador); trocar o ranking não repinta o globo, trocar a camada leva o ranking junto; Religião e Regime pedem uma escolha; a escolha fica no link e sobrevive à troca de aba.

### A-31 · Minerais críticos e semicondutores
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.0
- **Aprovada em:** 2026-12-05
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão), Opus 5.5 (conferência das fontes e no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/52
- **O que faz:** grupo "Minerais críticos e chips" nas camadas (lítio, cobalto, níquel, cobre, grafita, terras raras e gálio, com seletor Mineração/Refino, mais fabricação de chips), país fora da lista da fonte em cinza próprio, e seção no perfil com as etapas em que o país está entre os maiores. Dados da C-10 conferidos por amostragem (tabela no PR).

### A-29 · Série histórica no perfil
- **Porte:** G · **Modelo:** Opus 5.5 · **Meta:** 1.0
- **Aprovada em:** 2026-12-05
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão), Opus 5.5 (conferência no navegador); revisão do Codex pedida pela caixa (P-0007), sem resposta até o merge: o que proceder vai para Ideias
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/51
- **O que faz:** seção "Evolução desde 2000" no perfil, com gráficos pequenos de PIB, PIB per capita, inflação, dívida, desemprego e gasto militar (% do PIB); ano e valor no mouse, no dedo e no teclado; só anos realizados, último ponto igual ao cartão.

### A-28 · Indicadores macro
- **Porte:** G · **Modelo:** Opus 5.5 · **Meta:** 1.0
- **Aprovada em:** 2026-12-03
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão), Opus 5.5 (conferência no navegador), Codex (segunda revisão: três achados, corrigidos no PR)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/48
- **O que faz:** quatro camadas novas no grupo Economia (inflação, taxa básica de juros, dívida pública e desemprego), com seção "Macroeconomia" no perfil, linhas no comparador e "?" de cada uma; FMI WEO só com ano realizado, juros do BIS/BCE/FMI. As três decisões do PR (desemprego do FMI, juros de dezembro, limites das faixas) ficaram como propostas.

### A-30 · Histórias guiadas
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.0
- **Aprovada em:** 2026-12-03
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão), Opus 5.5 (conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/49
- **O que faz:** botão "Histórias" (barra de cima no computador, Mais no celular) com três histórias guiadas (gargalos do petróleo, gasto militar, democracia), valores do data.js e link `#historia=<nome>`.

### A-24 · Celular: letra e toque mínimos
- **Porte:** P · **Modelo:** Sonnet 5.5 · **Meta:** 1.0
- **Aprovada em:** 2026-12-03
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão), Opus 5.5 (conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/47
- **O que faz:** no celular, nenhum texto fica abaixo de 12 px, as explicações ficam em 15 px e todo botão, aba e link de fonte tem área de toque de 44 px; no computador nada muda.

### A-26 · Celular: marcadores no globo pequeno
- **Aprovada em:** 2026-12-02
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão), Sonnet 5.5 (conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/44
- **O que faz:** no celular o globo abre só com as zonas de conflito ligadas; rotas de comércio e gargalos se ligam na tela Camadas. No computador os três continuam ligados.

### A-22 · Celular: ranking em tela inteira
- **Aprovada em:** 2026-12-02
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão), Sonnet 5.5 (conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/43
- **O que faz:** no celular, a tela Ranking usa a tela toda: cabeçalho fixo com camada, fonte e contagem, linhas de 48 px sem nome cortado e o voltar devolve a rolagem.

### A-23 · Celular: comparador em tabela
- **Aprovada em:** 2026-12-02
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão), Sonnet 5.5 (conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/45
- **O que faz:** no celular, o comparador vira uma tabela de uma linha por indicador, com cabeçalho fixo dos dois países e "Trocar país" abrindo uma busca no lugar da lista de 172 países.

### A-21 · Celular: página do país com abas
- **Aprovada em:** 2026-12-02
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão e conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/42
- **O que faz:** no celular, a página do país ganha abas (Resumo, Política, Energia, Comércio, Sociedade, Comparar) com cabeçalho fixo, e o link guarda a aba aberta.

### A-20 · Celular: cartão do país sobre o globo
- **Aprovada em:** 2026-12-02
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão e conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/41
- **O que faz:** no celular, tocar num país mostra um cartão curto acima da barra, sem tirar o globo da tela; o perfil completo fica em "Ver o perfil completo".

### A-19 · Celular: tela de camadas em cartões
- **Aprovada em:** 2026-12-02
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão e conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/39
- **O que faz:** no celular, a tela Camadas vira cartões em duas colunas com a faixa de cores da escala de cada camada, e os marcadores ganham chaves de ligar e desligar.

### A-27 · Toque no país abre na primeira vez
- **Aprovada em:** 2026-12-02
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão e conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/38
- **O que faz:** tocar ou clicar num país do globo abre esse país na primeira vez, inclusive os pequenos, e o que abre é o país sob o dedo, não o último do mouse.

### A-17 · Ícone e imagem de compartilhamento
- **Aprovada em:** 2026-12-02
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão), Sonnet 5.5 (conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/36
- **O que faz:** o Atlas ganha ícone na aba e na tela inicial, o link colado em redes mostra uma imagem com o título e o cartão de país usa um fundo com textura.

### A-06 · Blocos e alianças
- **Aprovada em:** 2026-12-02
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão e conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/31
- **O que faz:** seletor de bloco (OTAN, UE, BRICS, G7, G20, OPEP+, Mercosul, ASEAN) que destaca os membros no globo e mostra a soma de PIB e população e a fatia do mundo; o perfil do país lista os blocos dele.

### A-25 · Cartão pelo compartilhar do aparelho
- **Aprovada em:** 2026-12-02
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão), Sonnet 5.5 (conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/30
- **O que faz:** no celular, "Gerar cartão" abre a folha de compartilhar do aparelho com a imagem do país; no computador continua baixando o arquivo.

### A-16 · Explicações dos demais indicadores
- **Aprovada em:** 2026-11-30
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão), Fable 5.2 (conferência das fontes, correções e conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/17
- **O que faz:** o botão "?" passa a existir também em economia, comércio, energia, conflitos, religião e gasto militar, no perfil e na legenda, com os 15 textos da C-03 conferidos.

### A-13 · Corrupção e Estado de direito
- **Aprovada em:** 2026-11-30
- **Feito por:** Fable 5.2 (implementação e conferência no navegador), Opus 5.5 (revisão)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/15
- **O que faz:** controle da corrupção, Estado de direito e eficácia do governo (nota de 0 a 100 do Banco Mundial) aparecem no perfil e no comparador, e a corrupção ganha uma camada com ranking.

### A-10 · Funcionar sem internet
- **Aprovada em:** 2026-11-30
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão), Fable 5.2 (conferência no navegador)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/10
- **O que faz:** as bibliotecas, o contorno dos países e a imagem de fundo ficam em `atlas/vendor/`, e o Atlas abre e funciona sem rede; só as bandeiras continuam vindo de fora.

### A-12 · Regime político e democracia
- **Aprovada em:** 2026-11-30
- **Feito por:** Fable 5.2 (implementação e conferência no navegador), Opus 5.5 (revisão)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/9
- **O que faz:** duas camadas novas dizem se o país é democracia ou autocracia (regime em quatro categorias e índice de democracia eleitoral, do V-Dem, em 163 países); os dois também aparecem no perfil e no comparador.

### A-09 · Modo apresentação
- **Aprovada em:** 2026-11-30
- **Feito por:** Opus 5.5 (implementação), Fable 5.2 (revisão)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/7
- **O que faz:** o botão "Apresentar" (ou a tecla P) percorre sozinho um roteiro de países e camadas, sem os painéis e com o texto em letra grande, para gravar vídeo.

### A-11 · Explicações dos indicadores políticos
- **Aprovada em:** 2026-11-30
- **Feito por:** Fable 5.2 (implementação), Opus 5.5 (revisão)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/6
- **O que faz:** um botão "?" ao lado de cada indicador político abre uma explicação curta (o que mede, como ler, limites e fonte), e o perfil diz de onde vem e de quando é a posição no espectro político.

### A-08 · Cartão para redes sociais
- **Aprovada em:** 2026-11-30
- **Feito por:** Opus 5.5 (implementação), Fable 5.2 (revisão)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/5
- **O que faz:** o botão "Gerar cartão", no fim do perfil, baixa uma imagem de 1080 × 1350 do país, pronta para postar.

### A-07 · Camada de gasto militar
- **Aprovada em:** 2026-11-30
- **Feito por:** Fable 5.2 (implementação), Opus 5.5 (revisão)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/3
- **O que faz:** duas camadas novas mostram o gasto militar de cada país, em dólares e como parte do PIB, com dados do SIPRI em 149 países; o número também aparece no perfil e no comparador.

### A-05 · Busca melhor
- **Aprovada em:** 2026-11-30
- **Feito por:** Opus 5.5 (implementação), Fable 5.2 (revisão)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/2
- **O que faz:** a busca tem uma lista de sugestões própria, com bandeira, que acha por trecho do nome, sem acento, e pelo código do país.

### A-04 · Ranking completo
- **Aprovada em:** 2026-11-30
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão)
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/1
- **O que faz:** o botão "Ver todos" abre a lista inteira da camada, e o perfil mostra a posição do país na camada atual.

### A-03 · Layout de celular
- **Aprovada em:** 2026-11-29
- **Feito por:** Fable 5.2
- **O que faz:** abaixo de 900 px o topo vira uma linha com o botão "Camadas", o perfil do país vira uma folha inferior que recolhe, a legenda fica compacta e a câmera se ajusta para tela em pé.

### A-02 · Link compartilhável
- **Aprovada em:** 2026-11-29
- **Feito por:** Fable 5.2
- **O que faz:** a URL guarda país, camada, aba, comparação e marcadores; voltar e avançar do navegador funcionam.

### A-01 · Verificador dos dados
- **Aprovada em:** 2026-11-29
- **Feito por:** Fable 5.2
- **O que faz:** `node atlas/tools/check-data.mjs` confere os dados e falha se houver erro.
