# Backlog do Atlas

Fila de trabalho do modo loop. As regras estão no `CLAUDE.md`.
O formato dos itens é lido por `tools/painel.mjs` para alimentar a Central de Projetos: mantenha os títulos `### ID · Nome` e os rótulos em negrito.
A ordem dentro de "Prontas" é a prioridade: o loop sempre pega o primeiro item.
Para mudar a prioridade, mude a ordem. Para pedir algo novo, escreva em "Ideias".

**Meta atual: Jogo, etapa 2 — o formato do jogo** (decidida em 2026-12-16). A missão modelo foi entregue e o dono rejeitou o formato; o plano para repensar o jogo, que ele aprovou no mesmo dia, está logo abaixo e é o que o loop segue. Como a meta começou: O dono jogou a etapa 1, não gostou do resultado e pediu para ver o formato antes de construir o resto; à pergunta "Começo pela missão modelo?" respondeu "Sim, começa". Uma missão só é refeita com som, lugar marcado no globo, mapinha no cartão e imagem de perto. O dono joga e diz se o formato serve antes de ele ser aplicado às outras. Entram na meta os itens marcados com `**Meta:** Jogo 2`.

A ordem combinada no mesmo dia, depois desta etapa: (2) as cinco missões no formato aprovado e teste com cinco pessoas; (3) mais duas trilhas; (4) lançamento gratuito com endereço próprio e contagem de uso; (5) cobrar. Vídeo educativo fica para depois da etapa 2, por decisão do dono ("acho que o vídeo n precisa ser feito agr"); o roteiro do piloto está guardado no PR 109, em rascunho.

**O formato ainda não foi aprovado** (retorno do dono em 2026-12-16, depois de jogar no celular). Palavras dele: "testei o jogo e ainda continua muito ruim", "essa primeira entrega foi horrível, precisamos repensar". A etapa 2 (levar o formato às cinco missões) não começa. Antes de construir qualquer missão nova, o dono escolhe um formato a partir de protótipos pequenos. O retorno inteiro está em "Ideias".

**Plano para repensar o jogo, aprovado pelo dono em 2026-12-16.** À pergunta "Aprova o plano com essas duas mudanças?", depois de ler a análise das referências que ele montou com o Codex, respondeu "Aprovo o plano". O que foi aprovado:

- **O produto**, nas palavras dele: "um duolingo de geopolitica, historia e economia". A referência preferida é o Duolingo Adventures (a pessoa entra numa cena, fala com personagens e entende o que fazer); do Orbis, só a leitura de mapa.
- **Macro, não micro.** Palavras dele: "n quero entrar no micro das empresas transportadora, a minha ideia era mais paralelos com o Macro". Quem ganha e quem perde são países; nada de frete, margem ou contrato de empresa.
- **A unidade.** Cada unidade responde a uma pergunta grande. Três ou quatro lições curtas (um a dois minutos, exercícios de toque no mapa, perguntas de raciocínio, o erro volta no fim) constroem a cadeia de causa: a geografia localiza, a história explica como chegamos aqui, a economia mostra quem paga. Uma cena com personagens fecha a unidade. Para voltar todo dia: País do Dia, ofensiva e revisão do que a pessoa errou.
- **O piloto** é a unidade de Ormuz: "Um estreito fecha do outro lado do mundo. Por que o diesel sobe no Brasil, se o Brasil exporta petróleo?". A segunda unidade seria o mar Vermelho e a volta pela África.
- **Personagens:** Rumo (o tucano, que dá o palpite errado que quase todo mundo daria) e Lia (uma capivara que trabalha no porto e tem um problema para resolver). Bento, Nina e Téo ficam para quando tiverem o que dizer.
- **Quem faz o quê.** Codex: roteiro quadro a quadro, fatos com fonte, modelo econômico com premissas, arte (Lia, expressões do Rumo, cenário), protótipos isolados de animação, perguntas e análise do teste. Claude: o motor da unidade, a montagem no celular, tela inicial, som, conferência em 375 px e 1280 px, revisão de tudo que o Codex entrega, backlog e Central. Dono: decide nos quatro momentos, traz notas de livros, chama as cinco pessoas do teste e aprova qualquer gasto.
- **Os quatro momentos do dono.** (1) Lê o roteiro em quadros da unidade, antes de qualquer arte. (2) Escolhe a Lia entre três opções de traço. (3) Joga uma lição curta de 90 segundos e a abertura da cena, 45 segundos, e diz qual segura mais. (4) Joga a unidade inteira: passa se souber responder a pergunta do piloto e quiser jogar de novo. Depois, teste com cinco pessoas, para ver onde elas travam, e a decisão de aprovar o formato.
- **Números simulados.** Fato leva fonte e ano. O que for simulação (quanto o preço sobe, por exemplo) leva o selo "simulação" e mostra as premissas. A regra "nenhum dado inventado" continua valendo para fato; a linha sobre simulação no `CLAUDE.md` é mudança do dono.
- **A licença da fonte não barra o dado** (decisão do dono no mesmo dia, ao aprovar o PR 114). Palavras dele: "vc vai coletar os dados e vai usar na nossa página", "a fonte é nos, é nossa coleta de dados". O Atlas e o jogo usam o dado coletado, sempre com a fonte e o ano à vista. As tarefas de pesquisa continuam registrando o que os termos de cada fonte dizem, para constar, mas isso não tira fato de roteiro. A regra contrária, escrita nas tarefas C-34 e C-35, deixa de valer.
- **Laboratório.** Os protótipos ficam em `atlas/lab/`, publicados no site sem link a partir do Atlas nem do jogo. PR que só mexe nessa pasta a orquestradora confere (verificação automática verde, revisão por outro modelo, navegador em 375 px e 1280 px) e mescla sem esperar o dono, que avalia jogando. Qualquer outro PR continua esperando a aprovação dele.
- **PR 113 (tarefa C-40) fechado sem mesclar** em 2026-12-16. O número C-40 não é reutilizado.
- **Fica para depois do momento 4:** País do Dia no formato novo, passaporte e a segunda unidade. O teste de venda vem depois do lançamento gratuito e da revisão das licenças (C-35). As cinco missões atuais ficam no ar, congeladas.

**Retorno do dono sobre o laboratório (2026-12-16, depois de jogar a amostra do tocador).** Palavras dele: "crl ficou quente agr !!! É isso que eu to imaginando", "tá fluindo legal", "achei as trocas de telas iradas", "to sentindo que esse é o caminho". O que ele pediu que melhore: o desenho do mapa ("talvez colocar o nome ali"); a pergunta "Toque na saída do Golfo" ficou vaga ("n tinha entendido ainda oq a gente tava estudando e vendo"); o roteiro da amostra ficou curto; trazer o fechamento real de Ormuz e fatos históricos ("noticias ou fatos históricos que já aconteceram pra contextualizar com as consequências economicas e sociais"); e mais fato depois das animações ("mais detalhes ou numa proxima tela ou outras fatos aqui deixaria mais interessante"). O que é do tocador virou o item A-99; o que é do roteiro foi ao Codex pela caixa (P-0030, complemento da C-41). O caminho está aprovado; o formato só fecha no momento 4 do plano.

**A trilha do petróleo é redesenhada pela ordem de aprendizado (decisões do dono em 2026-12-19).** Ele deu o retorno e as respostas na sessão "Melhorias e novo jogo", que as repassou; a orquestradora registra aqui o que recebeu e não ouviu dele direto. O retorno: "precisamos criar um fluxo de aprendizado melhor"; "como se fosse o duolingo no ingles, ele já n começar pelo present perfect, então n sei se começar pelas rotas é uma boa ideia"; sobre a tela do posto, "essa pergunta ficou horrível". O que ele decidiu: a trilha não abre pelas rotas; o aluno é quem lê notícia de economia ("acho que a pessoa lê noticias de economia é a persona"); a unidade 1 parte da manchete "o petróleo subiu" e ensina que o barril da notícia não é o que vai no tanque (opção "Bruto x derivado"); a história é "o tempero entre as unidades"; o Brasil aparece em toda unidade, num momento "E no Brasil?", e tem duas unidades próprias ("vamos até lava jato no brasil"); Ormuz "vira unidade do meio", e a lição 1 publicada "é muito promissora, mas ela n vai ser a primeira do nosso app"; a primeira entrega é a Seção A, as unidades 1 a 3 jogáveis, e só então ele diz se a ordem flui; as fontes são misturadas e as mais recentes possíveis ("n fique monofonte"), com um livro brasileiro que ele vai trazer; depois do petróleo vem a geopolítica do Oriente Médio. **Ainda não aprovado por ele:** a lista das 12 unidades e a ordem das unidades 4 a 12. O fio proposto está em `propostas/Atlas_Jogo_Trilha_do_Petroleo_Fio.md` (fora do repositório, como as notas de leitura, que ficam no vault dele). Regras de conteúdo que saem do retorno: pergunta respondível com o que a pessoa já viu; palavra nova só depois de apresentada; o cartão e a pergunta falam da mesma coisa; foto e fato da mesma época, ou a legenda diz a diferença antes da pergunta. **O que isso muda no plano de 2026-12-16:** o piloto de Ormuz deixa de ser a primeira unidade (passa a ser a 4, e a pergunta do diesel no Brasil, a 8); os momentos 3 e 4 dão lugar à Seção A jogável; personagens, tocador, fotos e mapa se mantêm. Pedidos de decisão ao dono vão em questionário, com opções, não em perguntas soltas no texto.

**O público e o objetivo do produto foram definidos pelo dono em 2026-12-20**, em respostas a um questionário na sessão da orquestradora, depois de ele dizer que o produto estava solto e que não gostou da definição de público de 19/12. As opções que ele escolheu: para quem é, "Quem acompanha o mundo" (a pessoa que lê notícia do mundo, de guerra e eleição a petróleo e dólar, e quer entender o porquê); quanto ela sabe ao chegar, "Começa do básico, com atalho depois"; objetivo nos próximos 12 meses, "Audiência primeiro, renda depois". Sobre o perfil parceiro do TikTok, escreveu: "viagens pra rio de Janeiro, mas tbm fala de curiosidades as vezes". O que muda: a frase "a pessoa lê noticias de economia", de 19/12, vale como ponto de partida da trilha do petróleo, não como público do produto (as tarefas C-49 a C-51 foram ajustadas no PR 137); a etapa de cobrança sai da frente da fila; contar o uso e o que faz a pessoa voltar e compartilhar ganham peso, mas só entram como item quando o dono pedir. Ainda em aberto com ele: o nome do aplicativo, como contar o uso e a meta de audiência, o papel de cada perfil na divulgação, missão e visão. O documento de produto fica com o dono, fora do repositório.

**Todo PR espera a aprovação do dono, menos o que só mexe em `atlas/lab/`** (ver "Laboratório", acima). A exceção de merge sem aceite, registrada abaixo, valeu para a etapa 1 e acabou com ela em 2026-12-16.

A meta "Jogo, etapa 1 — versão jogável e grátis" (decidida pelo dono em 2026-12-14, no lugar do plano 1.3 a 2.0) foi concluída em 2026-12-16. Texto da meta anterior: O Atlas passa a ser tratado como plataforma de ensino para o adulto curioso: missões de 3 minutos respondidas no globo e um país do dia. Entram na meta os itens marcados com `**Meta:** Jogo 1` e as tarefas C-32 e C-33 do Codex. O roteiro está em `docs/jogo-etapa-1.md`. O jogo é uma página separada, em `atlas/jogo/`; a página atual não muda nesta etapa.

**Merge dos PRs do jogo sem esperar o aceite a cada tarefa.** Na sessão de análise de produto de 2026-12-14 o dono respondeu "Sim, pode mesclar" à pergunta sobre os PRs do jogo, e nesta sessão mandou seguir: "vamos para o loop e vamos focar na nossa mudança de planos". Registrado aqui pela orquestradora; o dono pode reescrever ou retirar a qualquer momento.

- Vale só para os PRs dos itens `**Meta:** Jogo 1`, das tarefas C-32 e C-33 e dos ajustes de fila que eles pedirem. Mesclado, o item vai direto para "Feito".
- Antes de mesclar, sempre: revisão por outro modelo, segunda revisão do Codex nos PRs de porte G, verificação automática verde, conferência da orquestradora no navegador em 1280 px e 375 px e a página atual do Atlas conferida como igual.
- Continua com o dono: criar conta, cobrança e pagamento, configuração de publicação, mudança de regra no `CLAUDE.md`, o PR da atualização mensal de dados e qualquer gasto, que ele aprova item por item, até R$ 100 por mês (valor dito por ele em 2026-12-14). Nenhuma chave, dependência nova ou push forçado. Ninguém grava resposta em nome do dono.
- Item travado vai para "Bloqueadas" com o motivo, e o trabalho segue pelo que for independente. Quando todos os itens da meta estiverem em "Feito", o loop para e avisa.

**O plano 1.3 a 2.0 está parado** (decisão do dono em 2026-12-14) e a exceção temporária dele acabou. Da versão 1.3 entraram A-50, A-52, A-55, A-58, A-61, C-14, C-15, C-16 e C-27; a 1.3 não foi concluída. O que faltava dela (A-51, A-54, A-56, C-28 a C-31) e as versões 1.4 a 2.0 estão em "Ideias" e só voltam se o dono mover para "Prontas". A especificação continua em `docs/plano-1.3-a-2.0.md`.

A meta 1.2 (globo mais claro: cores, rotas e conflitos, decidida em 2026-12-05) foi concluída em 2026-12-07.
A meta 1.1 (dados mais recentes, decidida em 2026-12-05) foi concluída em 2026-12-05.
A meta 1.0 (decidida em 2026-12-02) foi concluída em 2026-12-05.

## Aguardando validação

_(máximo de 3 itens)_

## Prontas

## Bloqueadas

_(nenhum item)_

## Com o Codex

Tarefas de outro agente de código. O loop do Claude não pega estes itens; cada um está descrito por inteiro em `codex/`, e as regras estão no `AGENTS.md`. Em 2026-11-30 o dono pediu que o Claude assuma estas tarefas enquanto o Codex está fora do fluxo; a C-04 continua com o Codex, porque imagem só é gerada pelo chat dele.

Exceção decidida pelo dono em 2026-12-02: A-14 e A-15 (porte G) passaram ao Codex como C-07 e C-08, e A-18 (celular, porte G) como C-09; as três mexem no aplicativo. O motivo é gastar menos do limite semanal do Claude e mais do plano do Codex. Por isso o Claude não pega A-14, A-15 nem A-18; o PR do Codex é conferido no navegador pela orquestradora antes de ir para a aprovação.

**O Codex está fora do fluxo desde 2026-12-23**, por decisão do dono no chat: "codex por enquanto fora, vamos precisa trabalhar aqui, inclusive gerar animaçoes e outras coisas que solicitei por aqui". Enquanto ele estiver fora, o Claude faz aqui o que dá para fazer em código (movimento, peças desenhadas em canvas, pesquisa de fatos e fontes), em branch `loop/`. O que depende de imagem gerada (cenários novos e poses novas dos personagens) espera o Codex voltar, porque a regra de imagens do `CLAUDE.md` continua valendo. Os pedidos P-0046, P-0048, P-0050 e P-0051 ficam na caixa, com a vez nele.

- C-01 · Auditoria dos dados políticos — `codex/C-01-auditoria-politica.md` — feita pelo Claude, PR 18 mesclado em 2026-11-30
- C-02 · Sistema de governo e calendário eleitoral — `codex/C-02-governo-e-eleicoes.md` — feita pelo Claude, PR 19 mesclado em 2026-11-30
- C-03 · Explicações dos indicadores de economia e energia — `codex/C-03-explicacoes-indicadores.md` — feita pelo Claude, PR 13 mesclado em 2026-11-30
- C-04 · Ícone e imagem de compartilhamento — `codex/C-04-imagens.md` — PR 27 mesclado em 2026-12-02
- C-05 · Roteiros de conteúdo a partir dos dados — `codex/C-05-roteiros-conteudo.md` — feita pelo Claude, PR 12 mesclado em 2026-11-30
- C-06 · README público do repositório — `codex/C-06-readme.md` — feita pelo Claude, PR 11 mesclado em 2026-11-30
- C-07 · Corrigir chefes de governo e partidos (era a A-14, porte G) — `codex/C-07-chefes-de-governo.md` — PR 37 mesclado em 2026-12-02
- C-08 · Forma de governo e eleições no perfil (era a A-15, porte G) — `codex/C-08-governo-no-perfil.md` — guardada: esperava a C-31, do plano 1.3 a 2.0, parado pelo dono em 2026-12-14
- C-09 · Celular: barra de abas e telas (era a A-18, porte G) — `codex/C-09-celular-abas.md` — PR 34 mesclado em 2026-12-02
- C-10 · Minerais críticos e semicondutores (pesquisa para a A-31) — `codex/C-10-minerais-criticos.md` — PR 50 mesclado em 2026-12-03
- C-11 · Dados mais recentes de Brasil, EUA, China e Europa (pesquisa e coleta para a A-35, meta 1.1) — `codex/C-11-dados-recentes.md` — PR 55 mesclado em 2026-12-05 (conferido pelo Claude sem achados, P-0009)
- C-12 · O que passa em cada rota de comércio (pesquisa para a A-40, meta 1.2) — `codex/C-12-produtos-nas-rotas.md` — PR 66 mesclado em 2026-12-06
- C-13 · Conflitos em detalhe: série, partes e manchas (pesquisa para a A-41, meta 1.2) — `codex/C-13-conflitos-detalhe.md` — PR 67 mesclado em 2026-12-06 (amostragem das fontes e tempo de coleta no executor mensal ficam para a A-41)
- C-14 · Índice de busca universal — `codex/C-14-busca.md` — PR 85 mesclado em 2026-12-14 (entregue pelo Codex em pacote local e publicado pela orquestradora)
- C-15 · Recorte de países e posição — `codex/C-15-recorte.md` — PR 86 mesclado em 2026-12-14 (idem; ressalvas da revisão anotadas na A-56)
- C-16 · Séries e variações dos cartões — `codex/C-16-series.md` — PR 87 mesclado em 2026-12-14 (idem; ressalvas da revisão anotadas na A-54)
- C-27 · Legenda sem sobreposição no computador (era a A-49, porte P, meta 1.3) — `codex/C-27-legenda.md` — PR 88 mesclado em 2026-12-14 (idem, com um ajuste de teclado da orquestradora)
- C-28 · Painéis ajustáveis e modo de globo ampliado (era a A-53, porte G, meta 1.3) — `codex/C-28-paineis.md` — guardada: plano 1.3 a 2.0 parado pelo dono em 2026-12-14
- C-29 · Celular com legenda expansível e cartão deslizável (era a A-57, porte G, meta 1.3) — `codex/C-29-celular-cartao.md` — guardada: plano 1.3 a 2.0 parado pelo dono em 2026-12-14
- C-30 · Consistência visual nos dois temas (era a A-59, porte M, meta 1.3) — `codex/C-30-consistencia-visual.md` — guardada: plano 1.3 a 2.0 parado pelo dono em 2026-12-14
- C-31 · Homologação técnica de acessibilidade e desempenho (era a A-60, porte M, meta 1.3) — `codex/C-31-homologacao.md` — guardada: plano 1.3 a 2.0 parado pelo dono em 2026-12-14
- C-32 · Jogo: direção visual e personagem-guia — `codex/C-32-jogo-direcao-visual.md` — PR 90 mesclado em 2026-12-14 (revisado pela orquestradora sem achados; em 2026-12-15 o dono escolheu o tucano, com o nome Rumo). Ajuste da comemoração (asas recolhidas e sorriso discreto): PR 92 mesclado em 2026-12-15
- C-33 · Jogo: abertura da primeira visita — `codex/C-33-jogo-abertura.md` — PR 93 mesclado em 2026-12-15 (conferido no navegador pela orquestradora, sem achados)
- C-34 · Jogo: fatos com fonte para as missões 2 a 5 — `codex/C-34-fatos-trilha-petroleo.md` — PR 98 mesclado em 2026-12-16 (revisado pela orquestradora, 15 dos 31 fatos e 2 das 4 rotas conferidos nas fontes; o dono autorizou o merge pelo chat: "Sim, pode mesclar")
- C-35 · Licenças das fontes de dados: o que pode em produto pago — `codex/C-35-licencas-das-fontes.md` — PR 102 mesclado em 2026-12-16 (revisado pela orquestradora: termos de UN Comtrade, SIPRI, V-Dem, Banco Mundial e FRED conferidos nas páginas; FMI e Energy Institute não abriram para ela; o dono autorizou o merge pelo chat: "Sim, pode mesclar")
- C-36 · Medir o que o Atlas usa do UN Comtrade e do Energy Institute — `codex/C-36-medir-comtrade-e-energia.md` — PR 104 mesclado em 2026-12-16 pelo dono (revisado pela orquestradora, sem achados que bloqueassem: script reproduzido com o mesmo resultado; no cache deste computador a coleta tem 54.537 observações distintas do WITS sem a família de produtos por rota)
- C-37 · Jogo: versões leves das imagens do Rumo — `codex/C-37-imagens-leves-do-guia.md` — PR 106 mesclado em 2026-12-16 pelo dono (revisado pela orquestradora, sem achados: cinco PNG de 128 px com transparência, de 23 a 25 KB)
- C-39 · Jogo: lugares e imagens de perto para a trilha do petróleo — `codex/C-39-lugares-e-imagens-de-perto.md` — PR 134 mesclado em 2026-12-23 pela orquestradora, com a aprovação do dono no chat ("os pr do codex tão aprovados"). Nenhuma imagem foi baixada: a escolha e o download de cada uma continuam com o dono. Revisado pela orquestradora, sem achados que impeçam (P-0040): 29 lugares (27 com posição do Wikidata), 27 imagens candidatas (17 livres, 10 com condição) e 10 fichas de fonte; amostra de cinco posições e cinco licenças conferida nas fontes.
- C-41 · Jogo: roteiro em quadros da unidade de Ormuz — `codex/C-41-roteiro-unidade-ormuz.md` — PR 119 mesclado em 2026-12-18 pela orquestradora, com a aprovação do dono no chat ("Aprova os Prs", à pergunta sobre os PRs 119 e 122). Revisado: fontes conferidas por amostra (13 dos 18 fatos da primeira versão), a primeira versão voltou pelo desenho das perguntas e a corrigida passou (P-0031). O dono leu e gostou "no geral", com a ressalva de que "so passar pelo mapa pode ficar chato": as 46 telas usam o mapa como imagem, e a resposta são as tarefas C-46 e C-47. Momento 1 do plano concluído.
- C-42 · Laboratório: protótipos de animação para o mapa — `codex/C-42-prototipos-de-animacao.md` — PR 120 mesclado em 2026-12-17 pela orquestradora, com a aprovação do dono no chat ("Aprova o PR 120", depois de ver as cinco páginas no navegador). Revisado sem achados que impedissem: as cinco páginas rodam e repetem em 360 e 1280 px, console limpo. Ficou anotado para a integração: o fluxo muda a espessura do traço a cada quadro, o selo "simulação" cobre o nome "Ormuz" nos passos 2 e 3 da onda, e a fluidez no Android ainda não foi medida.
- C-43 · Jogo: do barril ao diesel, o modelo econômico da unidade de Ormuz — `codex/C-43-modelo-do-barril-ao-diesel.md` — PR 121 mesclado em 2026-12-17 pela orquestradora, com a aprovação do dono no chat ("Aprova o PR 121"). Revisado sem achados depois do complemento: base na semana de 22 a 28/02/2026 (R$ 6,09 o litro), 27 combinações e três episódios na régua (2022, 2023 e 2026); contas refeitas à mão e valores conferidos na EIA, no Banco Central e na ANP. Em 2026 o preço observado (R$ 7,57) ficou entre o repasse parcial (R$ 6,96) e o total (R$ 7,83). A integração no tocador entra com a montagem da unidade (A-98).
- C-44 · Jogo: nomes do mapa em português (países, mares e passagens) — `codex/C-44-nomes-do-mapa.md` — PR 123 mesclado em 2026-12-18 pela orquestradora, com a aprovação do dono no chat ("Aprova os três", à pergunta sobre os PRs 123, 125 e 127). A escolha entre "Bahrein" e "Barein" e as 14 divergências de nome com o Atlas continuam abertas e se decidem na integração. Revisão do Claude, sem achados depois de um ajuste (P-0034 fechado): validador e verificações passam; os 192 nomes com fonte IBGE são iguais aos da API do IBGE; dezesseis itens do Wikidata conferem em nome e coordenada; a fonte de sete nomes de mar foi corrigida. Espera a aprovação do dono, com a escolha entre "Bahrein" (como o jogo escreve) e "Barein" (IBGE).
- C-45 · Jogo: roteiro do teste com cinco pessoas — `codex/C-45-roteiro-do-teste.md` — PR 125 mesclado em 2026-12-18 pela orquestradora, com a aprovação do dono no chat ("Aprova os três", à pergunta sobre os PRs 123, 125 e 127). A regra de aprovação do teste fica como está no roteiro aprovado (quatro de cinco explicam, três de cinco querem outra unidade), salvo o dono dizer outra. Revisão do Claude, sem achados que impeçam (P-0035 fechado): roteiro de 20 minutos com as falas prontas, a pergunta da unidade antes e depois, cinco perguntas abertas, ficha sem dado que identifique a pessoa; duas das cinco fontes do método abertas e conferidas. Espera a aprovação do dono, que também decide a regra proposta (quatro de cinco explicam, três de cinco querem outra unidade).
- C-46 · Jogo: plano visual da unidade de Ormuz, tela por tela — `codex/C-46-plano-visual-da-unidade.md` — PR 127 mesclado em 2026-12-18 pela orquestradora, com a aprovação do dono no chat ("Aprova os três", à pergunta sobre os PRs 123, 125 e 127). Falta o dono escolher as imagens e autorizar o download de cada uma. Revisado pela orquestradora (P-0036, sem achados que impeçam): 46 telas, mapa em 6 delas (13%), oito imagens reais conferidas na página de origem, quatro números novos conferidos na EIA. Espera a aprovação do dono, que também escolhe as imagens. Era a primeira da fila: o que a pessoa vê em cada uma das 46 telas, com imagens reais de uso livre.
- C-47 · Jogo: a Lia em três traços, com o Rumo e o porto — `codex/C-47-lia-em-tres-tracos.md` — PR 131 mesclado em 2026-12-18 pela orquestradora, com a aprovação do dono no chat ("Aprova, traço 1", à pergunta "Aprova o PR 131 da Lia, com qual traço?"). **O dono escolheu o traço 1** (serigrafia editorial, o que combina com o Rumo de hoje): momento 2 do plano concluído. Revisado pela orquestradora sem achados que impeçam (P-0037): doze imagens conferidas uma a uma, conferidor e contagem do roteiro refeitos. Observações para a arte final: os três traços são o mesmo desenho com três acabamentos, a "preocupada" muda pouco, os personagens ficam pequenos no recorte de celular e o morro ao fundo lembra o Rio. A arte final no traço 1 é a C-48.
- C-48 · Jogo: arte final da Lia no traço 1, com o porto — `codex/C-48-arte-final-da-lia.md` — PR 133 mesclado em 2026-12-20 pela orquestradora, com a aprovação do dono no chat ("Aprova o 133"). Revisado pela orquestradora, sem achados que impeçam (P-0039): 16 imagens em `atlas/lab/unidade/arte/` (cinco bustos da Lia, o palpite do Rumo, os dois de corpo inteiro, o porto genérico e o recorte de celular) e a prancha em `codex/entregas/`. É o que falta de arte para a A-98.
- C-49 · Trilha do petróleo: roteiro da unidade 1 (O que sobe quando "o petróleo sobe") — `codex/C-49-trilha-unidade-1-bruto-e-derivado.md` — PR 138 mesclado em 2026-12-23 pela orquestradora, com a aprovação do dono no chat ("os pr do codex tão aprovados"); o Codex fechou os fatos e as fontes em 2026-12-23 (rendimentos conferidos e medidas de produção do BEN separadas). As telas que estão no ar são as da A-109 e da A-112, do Fable; o roteiro deste PR fica como material de pesquisa. Histórico: Revisado pela orquestradora com segunda leitura do Opus: estrutura, limites e palavras novas certos; três fontes conferidas no navegador batem. Devolvido ao Codex com achados (P-0043): uma tela com cartão e pergunta desencontrados, um elo sem fato, bases do diesel misturadas, cena que repete o "E no Brasil?", trechos que não são citação e roteiro sem as opções das perguntas. Segunda volta em 2026-12-20: o Codex corrigiu (base única do diesel, cena nova, roteiro com opções e gabarito) e a segunda revisão devolveu três pontos (um elo ainda sem prova, o gráfico fora do formato do tocador e um número solto). Terceira versão entregue em 2026-12-20 (commit c4f43ce), com todas as perguntas reescritas pelas regras do P-0045; a terceira conferência (Opus) achou os três pontos corrigidos, mas 19 das 27 perguntas ainda fora das regras do P-0045 e a cadeia de causa quebrada no elo 5. Em 2026-12-21 o dono decidiu "Fable escreve": as telas da unidade 1 saíram pela A-109 (PR 144, mesclado em 2026-12-22) e o Codex fecha só os fatos e as fontes deste PR (P-0048). Roteiro em quadros, fatos com fonte e controle de palavras da unidade 1 da Seção A, a partir do extrato das notas de leitura em `codex/extratos/`. A montagem no tocador é um item do Claude, depois do merge.
- C-50 · Trilha do petróleo: roteiro da unidade 2 (Sobra e falta) — `codex/C-50-trilha-unidade-2-sobra-e-falta.md` — PR 139 mesclado em 2026-12-23 pela orquestradora, com a aprovação do dono no chat ("os pr do codex tão aprovados"); o Codex fechou os fatos e as fontes em 2026-12-23 (tabelas da ANP confirmadas e leitura da IEA documentada). As telas que estão no ar são as da A-110, do Fable; o roteiro deste PR fica como material de pesquisa. Histórico: Revisado pela orquestradora com segunda leitura do Opus: estrutura e números certos; cinco fontes conferidas no navegador batem; as páginas da IEA não abriram (verificação anti-robô). Devolvido ao Codex com achados (P-0044): capacidade ociosa enganosa, o centro da unidade sem número, Ormuz sem apresentação, "E no Brasil?" centrado na Petrobras e sem o câmbio, cena que se contradiz, trechos que não são citação e roteiro sem as opções das perguntas. Segunda volta em 2026-12-20: o Codex corrigiu (trechos literais, a proporção entre sobra e queda com número, cena com um caso só, roteiro com gabarito) e a segunda revisão devolveu três pontos (a origem do número de produção brasileira, a tela da capacidade ociosa e cinco opções absurdas). Terceira versão entregue em 2026-12-20 (commit f515c4b), com todas as perguntas reescritas pelas regras do P-0045; a terceira conferência (Opus) achou os três pontos corrigidos, mas 18 das 27 perguntas ainda fora das regras do P-0045. Em 2026-12-21 o dono decidiu "Fable escreve": as telas da unidade 2 são o item A-110 e o Codex fecha só os fatos e as fontes deste PR (P-0048). Roteiro em quadros, fatos com fonte e controle de palavras da unidade 2 da Seção A, a partir do extrato das notas de leitura em `codex/extratos/`. A montagem no tocador é um item do Claude, depois do merge.
- C-51 · Trilha do petróleo: roteiro da unidade 3 (Quem tem e quem precisa) — `codex/C-51-trilha-unidade-3-quem-tem-e-quem-precisa.md` — PR 141 mesclado em 2026-12-23 pela orquestradora, com a aprovação do dono no chat ("os pr do codex tão aprovados"). O fecho dos fatos e das fontes pedido no P-0048 não chegou a ser feito neste PR: o material entrou como foi entregue em 2026-12-20 e se confere antes de qualquer uso. As telas que estão no ar são as da A-111, do Fable. Histórico: 37 telas, 19 fatos; revisado e devolvido ao Codex com achados em 2026-12-20 (P-0046): só 5 das 24 perguntas passam nas regras do P-0045, a cena repete o "E no Brasil?" e faltam gráficos. Pela decisão do dono de 2026-12-21 ("Fable escreve"), as telas da unidade 3 são o item A-111 e o Codex fecha só os fatos e as fontes (P-0048).
- C-52 · Jogo: arte das cenas (cenários, poses do Rumo, a Lia em ação e quadros para animar) — `codex/C-52-arte-das-cenas.md` — parada: o Codex está fora do fluxo desde 2026-12-23 (decisão do dono). Os navios e o caminhão passam a ser desenhados em código pela A-116; os cenários novos e as poses novas dos personagens, que dependem de imagem gerada, esperam ele voltar. Pedido do dono em 2026-12-22, depois de jogar a unidade 1: "vamos demandar pro gpt mais animações ou imagens, principalmente dos personagens... as cenas precisam ficar mais animadas e interessantes"; no questionário, marcou os quatro tipos de arte. Só cria arquivos novos em `atlas/lab/unidade/arte/` e em `codex/entregas/`. O palco de arte e o movimento no tocador são um item do Claude, depois do merge.

## Ideias

- **Trilha do petróleo, lição 1: retorno do dono sobre a versão 2026-12-24c** (2026-12-24, seis anotações pelo modo de revisão). Gostou das telas 1 e 7 e das recapitulações. Pediu: (1) abertura da lição: "capa ruim animacao to basic, n ficou legal.... precisamos repensar isso"; (2) tela 6, de ordenar: "precisa ficar mais interativo, as opcoes tem que aparecer precisam ser representadas na tela... nesse tipo de pergunta a imagem precisa conversa com as opcoes"; (3) tela 8: "entendi o conceito kkk, mas achei ruim... imagem/animacao n ta legal"; (4) fim da parte: "uma recapitulacao mais animada no final... pra pessoa revisionar ali rapidamente". Hoje a abertura e a tela 8 usam a mesma vinheta (cavalo de pau) e a tela 6 mostra só um navio. Proposta: quatro itens, todos em código, sem imagem gerada: ordenar com a cena mostrando as opções e reagindo a cada toque (vale para toda tela de ordenar); abertura composta; vinheta própria da tela 8; recapitulação animada. Faltam as anotações das lições 2 e 3, de "E no Brasil?" e da cena. Só mexe em `atlas/lab/`.
- **Trilha do petróleo: levar às unidades 2 e 3 o que mudar na unidade 1** (2026-12-24). Depois de o dono jogar a unidade 1 refeita (A-117, A-118, A-119) e dizer se serviu: recurso visual próprio em cada tela, perguntas de número dosadas e cena reescrita nas unidades 2 e 3.
- **Trilha do petróleo: fotos para as unidades 2 e 3** (A-110 e A-111, 2026-12-23). A unidade 2 tem foto em três telas e a 3 em duas; faltam umas quinze em cada (tanques de petróleo, reunião da OPEP, Líbia em 2011, campo do Texas nos anos 1930, campo na Venezuela, porto chinês, refinaria no Golfo do México, areias de Alberta, fila de posto em 1973, poço de xisto, plataforma do pré-sal). Pesquisa de imagem de uso livre é tarefa do Codex (como a C-39); a ligação nas telas é um item do Claude. Baixar imagem pede a autorização do dono.
- **Trilha do petróleo: fontes das unidades 2 e 3** (A-110 e A-111, 2026-12-23). (1) A EIA responde por 25 de 43 fatos em tela na unidade 2 e 25 de 39 na 3; a especificação pedia no máximo metade e nenhum fato vem de livro: somar fontes (ANP, OPEP, IEA, Energy Institute, livros da pasta do dono). (2) Fontes em PDF ainda sem conferência no navegador: consumo mundial de 2015 e as fichas do diesel e do petróleo bruto do Brasil. (3) Juntar as fichas de mesmo identificador quando os PRs 139 (C-50) e 141 (C-51) entrarem: o gerador para com id repetido. (4) Na lição 3 da unidade 2, a tela diz que a Arábia Saudita "não quis" cortar em 2014; a EIA diz que cortou menos que antes. (5) Discurso de diretor do banco central dos Estados Unidos e blog do Banco Mundial entram como fonte, atribuídos ao autor: o dono diz se servem.
- **Trilha do petróleo: ligar a arte nova** (A-113 e A-114, 2026-12-23). Quando a C-52 (navios, caminhão, cais vazio, poses) e a C-53 (arte da tela inicial) chegarem: tirar os nomes da lista `faltam` de `arte/palco.json`, conferir as posições das peças nas cenas das três unidades e trocar a versão. Também ficou pedida a expressão da Lia por tela, que precisa de código.

- **Jogo: mais arte dos personagens e cenas com movimento** (dono, 2026-12-22, depois de jogar a unidade 1: "acho que vamos demandar pro gpt mais animações ou imagens, principalmente dos personagens... as cenas precisam ficar mais animadas e interessantes"). São dois trabalhos. (a) Arte pelo chat do Codex: mais poses do Rumo (hoje só `rumo-palpite`), a Lia em ação e os cenários das cenas (cais, navios, refinaria); no questionário de 2026-12-22, à pergunta "O que pedir primeiro ao GPT (chat do Codex) em arte dos personagens?", o dono marcou as quatro opções (cenários das cenas, mais poses do Rumo, Lia em ação e quadros para animar); é a tarefa `C-52`, com a ordem entre os quatro proposta pela orquestradora. (b) Movimento em código no tocador, em canvas: entrada do personagem, expressão que muda com acerto e erro, navio que se move no cais; vira item `A-xx` de porte M. Fotos reais novas dependem do PR 134 (C-39), que o dono quer rever.
- **Trilha do petróleo: Ormuz como unidade 4** (decisão do dono em 2026-12-20: "ormuz fica para unidade 4, tem coisas ali que vamos precisar ajustar, mas eu curti muito as animações"). O que já existe: o roteiro de 54 telas (C-41) e a lição 1 publicada (A-98, PR 135). O que falta e vem da A-98: a abertura da cena, o número grande da tela 4 e o gráfico da tela 7, que o tocador ainda não desenha. O que ajustar o dono ainda não disse; perguntar quando as unidades 1 a 3 estiverem jogáveis. O roteiro terá de ser revisto para a pessoa chegar sabendo o que as unidades 1 a 3 ensinam.
- **Laboratório: levar um movimento dos protótipos para o tocador** (C-42, 2026-12-17). O Codex e a orquestradora sugerem começar pela fila de navios: o tocador aceitaria, numa rota, a posição da passagem e um estado aberto ou fechado, e mostraria a fila ao fechar. O dono testou no Android em 2026-12-18: gostou das animações no computador, mas no Samsung Internet elas saíam com as cores erradas por serem SVG, o que a A-103 trocou por canvas. Falta ele confirmar no aparelho e dizer quais movimentos quer no tocador. Porte M.
- **Laboratório: nome de mar não pode cair em terra** (visto na A-100, 2026-12-16). Na tela do estreito fechado, a rota ocupa a água e a colocação empurra "Golfo Pérsico" para cima do litoral da Arábia Saudita. Com o contorno detalhado isso aparece mais. Rótulo do tipo `mar` deveria ficar centrado no ponto ou sumir, em vez de ser deslocado. Porte P.
- **Retorno do dono depois de jogar no celular, com a missão modelo já no ar** (chat, 2026-12-16; os três prints são da missão 2 da trilha, no formato antigo). O que ele disse: escolher as rotas é ruim ("n sei se isso é divertido"), embora ver as rotas no mapa seja interessante; "achei as perguntas muito idiotas" (exemplo dele: qual país produz mais petróleo entre 22 opções); muito texto, e quem fala deveria ser personagem do jogo, talvez com mais personagens; falta uma tela inicial para escolher entre trilha e país do dia; "só texto e o mapa ali atrás" não serve, faltam estímulos visuais e motion design moderno; falta um fio de ensino ("eu só recebia um monte de informação aleatória, poucas inferências"); a referência é o Duolingo ("gameficação insana"); a orquestradora pede poucos insumos a ele (livros, referências) e usa pouco o Codex, que poderia gerar personagens e melhorar as animações. Pedido dele: repensar e levantar possibilidades antes de continuar.
- **Retorno do dono depois de jogar a etapa 1** (chat, 2026-12-16). Ele não gostou do resultado: "eu quero que nosso jogo faça ou pelo menos deixe a sensação que a pessoa tá conhecendo o mundo sem sair de casa". As ideias abaixo, até "Central de Projetos", saíram dessa conversa e esperam a definição da próxima meta.
- **Jogo: som de acerto e de erro** (dono, 2026-12-16). Com botão de silenciar e respeitando quem pede menos estímulo.
- **Jogo: o lugar citado aparece no mapa** (dono, 2026-12-16). Toda história e toda explicação marcam no globo o lugar de que falam, e o cartão ganha um mapinha em miniatura, como em livro didático. Exemplo do dono: na missão 3, a história "Há outros caminhos" cita Sunda e Lombok e o globo não mostra onde ficam.
- **Jogo: ver o lugar de perto** (dono, 2026-12-16). Tocar no lugar e ver uma foto ou uma imagem de perto, "igual do google maps", em vez de só o globo visto de cima. O Street View do Google exige chave e cobrança; levantar antes as fontes abertas (imagem de satélite, fotos com licença livre) e o que cada uma permite em produto pago.
- **Jogo: animações ou vídeos sobre os temas** (dono, 2026-12-16). Animação feita no próprio globo (o navio cruzando o estreito, a rota se desenhando) ou vídeo real. Vídeo próprio custa produção; levantar o que existe com licença aberta.
- **Aba Biblioteca** (dono, 2026-12-16). Uma aba com os vídeos e os conteúdos dos temas que o jogo aprofunda.
- **Laboratório de formatos** (dono, 2026-12-16). Uma forma de experimentar um formato de jogo com conteúdo de mentira antes de construir tudo, para o dono validar cedo.
- **Jogo: cara de aplicativo no celular** (dono, 2026-12-16, com uma referência do X). O exemplo dele é um aplicativo de idiomas com mascote: tela escura, um cartão grande no topo com o mascote desenhado dentro da cena do exercício, filtros em pílulas e uma lista em que cada item tem miniatura ilustrada e botão. Para o Atlas: a tela "Hoje" e a lista de missões com o Rumo desenhado no lugar da missão (no estreito, no porto). As ilustrações saem do chat do Codex, como manda a regra de imagens.
- **Jogo: vídeos curtos feitos por código** (dono, 2026-12-16, com uma referência do X). O exemplo é um vídeo de lançamento de 36 segundos feito com o GPT-6.3 Astra, que monta a animação escrevendo código e está no plano do ChatGPT que o dono já usa. O teste é a tarefa C-38 (PR 109 de fila, esperando o dono). Se o piloto servir: roteirizar um vídeo por missão e decidir se entra como vídeo ou como animação dentro do jogo. O dono também citou o Blender; não está instalado e instalar depende dele.
- **Central de Projetos mais simples** (dono, 2026-12-16). O dono não consegue acompanhar o projeto pela Central nem sabe onde ela está. Refazer para mostrar a etapa em que estamos, o que falta, o que ele decide e onde testar.

- **Jogo: trocar as imagens do Rumo pelas versões leves** (as imagens já estão na main, PR 106 da C-37). No resultado dos desafios, no fim da missão e no fim da trilha, usar `guia-<pose>-128.png` no lugar das de 512 px. Porte P.
- **Jogo: pendências menores do fim de trilha** (A-93, 2026-12-16). No celular é preciso rolar para chegar a "Quero a próxima trilha"; os nomes das próximas trilhas estão fixos no código e devem vir do índice quando existirem; com duas abas abertas, marcar o interesse pode redesenhar a tela e o aviso não ser lido pelo leitor de tela; o título pode ser lido duas vezes ao abrir.

- **Jogo: fatos que ficaram fora da trilha 1 por falta de fonte aberta à conferência** (A-92, 2026-12-16). O nome do navio que bloqueou Suez em 2021 e Gibraltar na rota para a costa atlântica da Europa dependem de um PDF do governo britânico grande demais para a leitura automática; a largura de Ormuz e a dependência de Catar, Bahrein e Kuwait dependem de uma página da IEA com verificação anti-robô. Entram se o dono abrir as páginas e confirmar, ou com outra fonte aberta.
- **Jogo: pista de mapa das afirmações de saldo** (A-92). O verificador não deixa pintar a própria condição da afirmação, então a pista destaca só os países com saldo muito grande e ajuda pouco. Rever: trocar a afirmação por comparação entre dois países, ou aceitar afirmação sem pista.
- **Jogo: três botões no fim da missão** (A-92). "Jogar a próxima", "Voltar para Hoje" e "Jogar de novo" ocupam duas linhas no celular e tomam espaço do texto.
- **Jogo: teste automático da regra de concluída, próxima e fechada** (A-92). Hoje a regra só é conferida no navegador.

- **Jogo: o que ficou de fora do guia de estilo na A-94** (2026-12-15; decisão do dono). (1) No globo, certo e errado seguem em azul e laranja, o par validado para daltonismo; o guia pede verde e coral, que hoje ficam só no cartão do resultado. (2) No computador a coluna do jogo continua à esquerda; o guia a põe à direita. (3) Selos de 80 px no passaporte, pista que expande e cartão de fim de missão do guia não foram feitos. (4) As falas do Rumo da tabela "Voz do guia" não foram ligadas. (5) O Rumo não aparece no resultado do país do dia.
- **Jogo: imagens menores do Rumo** (A-94). As poses têm cerca de 250 KB cada e aparecem com 48 ou 64 px; no celular com rede lenta demoram a chegar. Versões de 128 px resolveriam. Imagem nova só pelo chat do Codex.
- **Jogo: conferir a versão parada da abertura** (A-94). Com redução de movimento a abertura deveria vir parada; o código foi lido, mas a tela não foi vista porque o navegador de teste não simula essa preferência.

- **Correção: nome com "?" no globo da missão 1** (A-91, 2026-12-15). Quem erra o desafio do estreito tocando em Panamá, Bósforo ou Boa Esperança vê "Canal do Panam?", "B?sforo" ou "Cabo da Boa Esperan?a" no rótulo do globo: a fonte dos rótulos não tem letra acentuada. Os tipos novos já escrevem sem acento no globo (`noGlobo`, em `missao.js`); falta usar o mesmo no resultado do desafio de ponto. Porte P.
- **Jogo: régua de 10% no certo ou errado com contagem** (A-91). O verificador recusa "mais de cem países compram mais do que vendem" porque 108 fica a menos de 10% de 100. Rever ao escrever as missões 2 a 5 se a régua deve valer para contagem contra número fixo.

- **Jogo: regras do progresso para rever com o uso** (A-90, 2026-12-15). São 2 acertos de primeira para o carimbo, e a missão 1 sozinha já carimba o Brasil; a revisão do dia não conta para a sequência nem para o carimbo; acertar na volta do fim da missão não tira o desafio da revisão do dia seguinte.
- **Jogo: a limpeza da fila de revisão baixa o roteiro de todas as missões prontas ao abrir a página** (A-90). Hoje é uma missão só; com a trilha inteira pronta, vale baixar só os roteiros que a fila cita.

- **Registrar em `meta.fontes` as fontes de região, centro e contorno dos países** (A-89, 2026-12-15). A coleta usa o pacote world-countries (região e centro) e o world-atlas (contorno), mas a lista de fontes dos dados não cita nenhum dos dois; o país do dia cita as duas por conta própria.
- **País do dia: pista de blocos cedo demais e dado de renda antigo** (A-89). Ser do G7, do Mercosul ou da União Europeia entrega muito na segunda pista; Cuba e Síria entram com PIB por pessoa de 2020 e 2022. Decidir com o uso se a ordem muda e se há limite de ano.

- **Camada de autossuficiência em petróleo e gás usa produção de 2016 em 42 dos 77 países** (achado da revisão da A-88, 2026-12-15). O perfil avisa o ano, mas o mapa pinta o país como se o dado fosse atual; Israel, por exemplo, aparece quase no equilíbrio com produção de gás de antes dos campos novos. No jogo esses países já contam como "sem dado". Decidir se a camada do Atlas deve marcar ou tirar esses países.
- **Jogo: desafio de tocar no ponto para quem não enxerga o globo** (A-88). A lista do teclado mostra "Ponto 1 a 8" sem nomes para não entregar a resposta, então quem usa leitor de tela não tem como responder com sentido. Decidir a alternativa (por exemplo, descrever cada ponto pela região) junto com o guia e o visual.
- **Publicação do site falha logo depois de alguns merges** ("Fetching artifact metadata failed", três vezes em 2026-12-15) e passa ao disparar de novo. Ver se vale trocar a ordem dos passos ou repetir o passo de publicação no `pages.yml`; mexer nesse arquivo é configuração de publicação, decisão do dono.

Coisas maiores ou que dependem de uma decisão sua. Não entram no loop até você mover para "Prontas".

- Correções apontadas pelo Codex na revisão retrospectiva dos PRs 71 (A-43) e 74 (A-41), entregue em 2026-12-14 (os dois já estavam mesclados):
  - História "Os gargalos do petróleo": a frase de abertura generaliza a falta de autossuficiência para a maioria dos países, mas só 77 dos 173 têm esse dado; restringir aos países com dado. No passo seguinte, falar do saldo entre os países cobertos, não da "maior compra".
  - História da democracia: a afirmação sobre o maior eleitorado não tem indicador na base; tirar ou documentar a fonte.
  - Gráfico de barras das histórias: saldo exatamente zero ganha barra mínima à direita; usar largura zero e manter o rótulo.
  - Do PR 74, o único achado grave (soma de mortes repetida por arquivo mensal) já foi corrigido na A-47; sem outro defeito confirmado na amostra.
- Jogo, depois da etapa 1 (proposta da sessão de análise de produto, 2026-12-14; nada disto entra sem o dono): ligar o jogo à página atual com um botão "Jogar"; contar o interesse no fim da trilha, o que exige um serviço de estatísticas com conta do dono; trilhas 2 e 3 (Guerra Fria e China), com pesquisa do Codex; sala de crise; duelo de maior ou menor; domínio próprio, conta e assinatura. Antes de cobrar: resolver as fontes que proíbem uso comercial sem licença (SIPRI e UN Comtrade) e confirmar a licença do Energy Institute.
- Plano 1.3 a 2.0, parado pelo dono em 2026-12-14 (especificação em `docs/plano-1.3-a-2.0.md`). O que faltava da meta 1.3:
  - A-51 · Busca universal com ações por tipo. Porte M, Opus 5.5, era da meta 1.3. Adaptar sugerir, abrirLista e escolher ao índice do Codex. Combinar países, camadas, blocos, histórias e itens navegáveis de comércio e conflitos. Resultados sempre indicam o tipo. **Nota da revisão da C-14 (PR 85):** o módulo lança erro para item sem tipo, id ou nome e para alias que não é texto: montar a lista limpa. Códigos de país (BR, BRA) entram como aliases. Limite padrão de 8; tamanho mínimo do termo é decisão deste item. Depende de A-50 na main. Depende de C-14 na main. Buscar Brasil, inflacao, petroleo, Mercosul e chips com teclado e toque. Uma camada abre a camada, um país abre o país e uma história só começa após escolha. Carregamento tardio de roteiros atualiza o índice sem apagar a consulta. Duplicatas são eliminadas por tipo e ID. Setas, Enter e Esc preservam o foco. Termo inexistente, acentos e texto com caracteres especiais têm resposta segura. O seletor do comparador continua restrito a países.
  - A-56 · Ranking restrito ao bloco selecionado. Porte G, Fable 5.2, era da meta 1.3. Aplicar os membros plenos de BLOCOS ao conjunto usado por rankingHTML, ordemRanking e posicaoTexto. Oferecer “Bloco / Mundo” e distinguir o recorte do destaque cartográfico. **Nota da revisão da C-15 (PR 86):** o saldo do módulo tem ponto neutro fixo em zero e um leitor só (não serve como está para autossuficiência em petróleo e gás, que equilibra em 1 e ordena por chave à parte); os importadores vêm do menos para o mais negativo, com a posição do recorte inteiro; `NaN` lança erro. Ajustar o módulo ou tratar na chamada. O filtro por categoria, que o módulo não aceita, é assunto da A-63. Depende de C-15 na main. Depende de A-55 na main. Mercosul selecionado mostra por padrão apenas os membros elegíveis. Exibir quantidade com dado sobre os membros do recorte. O total e as ressalvas de blocoHTML continuam identificados. No perfil, distinguir posição mundial, posição no bloco, fora do bloco e sem dado. Mundo restaura a lista global sem remover o destaque. Limpar bloco elimina o recorte. Ver todos, empates, listas parciais, distribuição categórica e ranking independente da camada respeitam o contexto. Abrir o link em outra largura reproduz a seleção. Em balanças com dois lados, manter o resumo duplo e oferecer expansão independente de importadores e exportadores. Zero fica neutro.
  - A-54 · Cartões históricos com leitura ampliada. Porte G, Fable 5.2, era da meta 1.3. Reaproveitar SERIES, serieGeo e serieHTML. Acrescentar uma minissérie aos cartões compatíveis e permitir abrir detalhe por clique, toque e teclado. **Nota da revisão da C-16 (PR 87):** com um ponto só, `anoInicial` vem com um ano que não existe na série (valor nulo, com motivo): não mostrar esse ano. Quem chama diz se o indicador é taxa (inflação, dívida, desemprego, gasto militar como parte do PIB) ou nível (PIB, PIB per capita). Depende de A-55 na main. Depende de C-16 na main. Mostrar unidade, intervalo, fonte e último valor anual comparável. A variação usa os dois anos consecutivos compatíveis. Exibir pontos percentuais para taxas e explicar o cálculo. O detalhe mostra gráfico, tabela de anos e valores, escala e origem. Lacunas quebram a linha. Com um ponto ou série incompatível, exibir o estado real sem inventar tendência. Testar PIB, dívida e inflação com dado recente, ano ausente, valor negativo e série incompleta. Fechar devolve o foco ao cartão e mantém a seleção.
  - Codex, guardadas: C-28 painéis ajustáveis, C-29 celular com legenda expansível e cartão deslizável, C-30 consistência visual, C-31 homologação de acessibilidade e desempenho. A C-08 (forma de governo e eleições no perfil) esperava a C-31.
- Plano 1.3 a 2.0, versões seguintes, também paradas:
  - Meta 1.4: A-62 comparar de dois a cinco países, A-63 filtros por indicador, região e bloco, A-64 comparar com região ou bloco, A-65 gráficos comparativos e base 100, A-66 exportar para planilha. Codex: C-17 exportação e C-18 estatísticas.
  - Meta 1.5: A-67 ano histórico no mapa, no ranking e no perfil, A-68 reproduzir a evolução anual, A-69 alternar entre globo e mapa plano, A-70 controles de análise e de apresentação. Codex: C-19 cobertura histórica.
  - Meta 1.6: A-71 dossiê comercial entre dois países, A-72 dependência comercial e histórico do par, A-73 contexto institucional do par. Codex: C-20 comércio e C-21 relações institucionais.
  - Meta 1.7: A-74 curvas soberanas, A-75 câmbio, bolsas e commodities, A-76 juros reais e calendário monetário, A-77 visão macro, fiscal e externa. Codex: C-22 curvas, C-23 mercados e C-24 macroeconomia.
  - Meta 1.8: A-78 cadeia de semicondutores e IA, A-79 cadeias de energia, fertilizantes e agro, A-80 minerais, baterias e mobilidade elétrica. Codex: C-25 cadeias.
  - Meta 1.9: A-81 listas pessoais e análises salvas, A-82 o que mudou desde a coleta anterior, A-83 gráfico, mapa e versão para impressão, A-84 instalação e uso sem rede. Codex: C-26 mudanças entre coletas.
  - Meta 2.0: A-85 percursos integrados e links reproduzíveis, A-86 revisão final e relatório único.
- Comparar mais de dois países. **Plano 1.3 a 2.0:** Virou a A-62 (meta 1.4).
- Gargalos marítimos com a fatia do comércio mundial que passa por cada um.
- Rotas: animação desligada por padrão no computador, ou ligada só no modo Comércio, com pausa. É hipótese, a comparar no celular; no celular as rotas já começam desligadas desde a A-26. (proposta de 2026-12-03) **Plano 1.3 a 2.0:** Entra na A-52 (meta 1.3).
- Ilhas, estreitos e pontos marítimos estratégicos: primeiro revisar os gargalos que já existem, depois fazer uma lista curta de lacunas com justificativa, fonte e situação territorial. Fica para depois da 1.0. (proposta de 2026-12-03)
- Lacunas de dados: para cada pergunta que o Atlas ainda não responde, levantar indicador, unidade, fonte, ano, cobertura e limitações antes de implementar. É pesquisa para o Codex (C-xx), quando o dono listar as perguntas. (proposta de 2026-12-03)
- Ranking das camadas de dois lados (ex.: saldo comercial de combustíveis): poder abrir "ver todos" só de um lado, só importadores ou só exportadores. A visão inicial com as duas colunas continua; o detalhe é que hoje, para ver quem vem depois dos primeiros de um lado, é preciso rolar a lista inteira. (pedido em 2026-11-30) **Plano 1.3 a 2.0:** Entra na A-56 (meta 1.3), no último critério.
- "O que mudou": comparar cada coleta com a anterior e listar as maiores mudanças por país. Rende conteúdo a cada atualização. **Plano 1.3 a 2.0:** Virou a A-82, com a pesquisa C-26 (meta 1.9).
- Demografia: idade mediana, urbanização e crescimento da população.
- Comparar o país com a média da região ou do bloco. **Plano 1.3 a 2.0:** Virou a A-64 (meta 1.4).
- Baixar os dados da camada atual em CSV. **Plano 1.3 a 2.0:** Virou a A-66, com o módulo C-17 (meta 1.4).
- Modo quiz: adivinhar o país pelo indicador. Virou o país do dia (A-89, meta Jogo 1).
- Espectro político mais completo: usar o V-Party (V-Dem) para os 36 países sem dado e para atualizar a base de 2019.
- Sanções e embargos em vigor (falta achar fonte pública estruturada).
- Risco de tensão política na escala oficial: hoje o Atlas converte por conta própria a estimativa do Banco Mundial (de −2,5 a +2,5); o Banco já publica uma nota de 0 a 100, a mesma usada em corrupção e Estado de direito. Trocar muda os números e as faixas do risco. (surgiu na A-13)
- Explicação própria para as camadas "Produção de petróleo" e "Produção de gás natural", que ficaram sem "?" na legenda. (surgiu na A-16)
- Os textos das explicações citam números de exemplo (Brasil 2025, Ucrânia 11/2025 a 10/2026) que envelhecem a cada coleta nova: o verificador poderia avisar quando um exemplo deixa de bater com o `data.js`. (surgiu na A-16)
- Correção da série histórica (achados do Codex na revisão do PR 51, A-29, já mesclado; investigados em 2026-12-07, sem PR): Taiwan procede, o perfil fica sem a série de PIB per capita porque o cartão é uma conta (PIB dividido pela população) e o FMI publica a série própria (`NGDPDPC`: 33.437 em 2024 na edição de abril de 2025, contra 33.438 na conta do Atlas). Iêmen procede em parte: o corte usa o ano e não o último ano realizado do metadado do WEO, mas não deu para provar que 2024 era estimativa na edição usada. Achado maior: o PIB de Taiwan, Iêmen e Sudão do Sul vem do WEO de abril de 2025, e inflação, dívida e desemprego vêm do de outubro de 2026, duas edições no mesmo perfil. PIB de 2024 em US$ bilhões, Atlas contra FMI de outubro de 2026: Taiwan 782,4 e 801,5; Iêmen 19,10 e 8,07; Sudão do Sul 5,42 e 4,62. Corrigir é levar essas lacunas para a mesma fonte e edição das outras séries do FMI, cortando pelo último ano realizado; muda números de três países (o Iêmen cai para menos da metade) e espera decisão do dono. O detalhe está em `investigacao-taiwan-iemen.md`, na pasta de notas compartilhadas das sessões. (surgiu no P-0007, 2026-12-05) **Plano 1.3 a 2.0:** A C-19 (meta 1.5) audita essa cobertura antes da A-67; a escolha da edição continua esperando o dono.
- Celular: cartão do país em tela deitada (844 × 390), link de território que leve a câmera até ele e foco do teclado depois de fechar o cartão. (surgiu na A-20) **Plano 1.3 a 2.0:** A tela deitada e o cartão entram na C-29 (era A-57); o foco do teclado ao fechar o cartão, na A-61 (meta 1.3). O link de território que leva a câmera até ele não está no plano e continua como ideia.

## Feito

### A-120 · Coleta mensal: juros de Brasil, Estados Unidos e Suécia
- **Porte:** M · **Modelo:** Opus 5.5; revisão Sonnet 5.5
- **Feito por:** Opus 5.5 (`dev-m`), com dois ajustes da orquestradora (Fable 5.2) depois da revisão; revisão Sonnet 5.5 (`revisor`), nenhum defeito alto ou médio, dois pontos baixos corrigidos e um registrado no PR. PR 159 mesclado em 2026-12-24 ("Aprova A-120")
- Pedido do dono em 2026-12-24: "Sim, corrige a coleta de juros". Origem: o PR 154 (dados de 23/12) deixava Brasil, Estados Unidos e Suécia sem o cartão de juros.
- **O que faz:** a coleta do "dado mais recente" volta a trazer os três. Brasil: a meta Selic é pedida do início da vigência até a leitura, porque a série do Banco Central traz datas futuras; a taxa efetiva virou complemento opcional. Estados Unidos: o comunicado de alta ou corte ("by 1/4 percentage point to ...") passa a ser lido. Suécia: a ata é reconhecida como "Meeting held on", e sem ata vale a data do comunicado, com a observação dizendo isso. Não muda nenhum número do Atlas.
- Conferido contra as fontes em 2026-12-24, com o cache numa pasta temporária: Brasil 13,75% (decisão de 09/12/2026), Estados Unidos 4 a 4,25% (09/12/2026), Suécia 2% (reunião de 15/12/2026); 148 valores, contra 145 da versão anterior nas mesmas respostas.
- Falta, e depende do ok do dono: fechar o PR 154 sem mesclar e disparar a tarefa "Atualizar dados" no GitHub, que abre um pedido de dados novo com os três países.
- Não testado: a coleta completa e a tarefa mensal do GitHub; a Suécia sem ata na página de verdade; o perfil no navegador (a interface não mudou). Polônia segue sem juros (anti-robô do NBP) e a dívida da China falhou em 24/12 (BIS fora do ar), sem relação com esta mudança.
- **Como testar:** `node atlas/tools/testar-recentes.mjs` e `node atlas/tools/check-data.mjs`; depois do merge, conferir os três países no pedido de dados novo.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/159

### A-119 · Unidade 1: perguntas de número dosadas e cena reescrita
- **Porte:** M · **Modelo:** Fable 5.2 ("Fable escreve"); revisão Opus 5.5 · **Meta:** Jogo 2
- **Feito por:** Fable 5.2 (`dev-m` com o modelo trocado); revisão Opus (`revisor`), três defeitos médios e cinco menores, todos corrigidos pela orquestradora no texto; conferência no navegador pela Fable 5.2 (orquestradora). PR 158 mesclado em 2026-12-24 (só mexe em `atlas/lab/`).
- Retorno do dono em 2026-12-24: marcou como pergunta ruim "Para cada barril comprado, vendeu quantos?" e "Quanto de derivados as refinarias fizeram?"; "n acho perguntas de chutar numero ruim, mas devemos dosar"; sobre a cena, "recursos visuais pobres, roteiro ruim... Mas a ideia boa, execucao n foi legal".
- [x] As duas perguntas marcadas viraram comparação (lição 3 tela 4: "o que foi maior: a compra ou a venda?"; "E no Brasil?" tela 1: "as refinarias fizeram tudo isso de derivados?"). Outras quatro telas mudaram para a dosagem valer: lição 1 tela 3 e lição 2 telas 3, 6 e 7. Perguntas com número nas opções: eram 8, ficaram 3 (lição 1 telas 1 e 5; lição 2 tela 4). O molde "quantos barris" aparece uma vez.
- [x] Regras de 2026-12-19 conferidas tela por tela pela revisão, com cada número contra a ficha. Nenhum fato novo.
- [x] Cena refeita como um dia no cais: seis telas (eram oito), uma de ação e cinco decisões, nenhuma só de fala; cada tela mexe um navio ou um caminhão.
- [x] `unidade`, `cadeia`, aberturas e as telas não listadas idênticas à versão anterior, por script; a última tela da cena responde a pergunta da unidade.
- [x] Validador das 8 unidades, `check-data` e sintaxe passam; versão `2026-12-24c`; cena inteira em 375 × 812 com um erro de propósito e primeiras telas em 1280 × 800; console sem mensagens.
- Para o dono decidir: a regra "uma pergunta de número a cada três telas" vale contando só pergunta com número nas opções. Se comparação de quantidade ou o toque no ano do gráfico (lição 2 tela 6) contarem, a lição 1 (telas 1, 3, 5) e a lição 2 (telas 3, 4, 6, 7) passam do limite.
- Em aberto: o cenário do cais tem um navio pintado no fundo, à vista a cena toda, e as poses "apontando" e "sinalizando" não existem; as duas coisas dependem de imagem gerada (C-52, parada). O objetivo da cena ("decidir qual navio encosta primeiro") ficou como estava, embora a cena agora seja o dia inteiro. A ficha `brasil-carga-rodovia-2017` deixou de ser usada nesta unidade. "E no Brasil?" tela 1 rola 9 px depois da resposta em 375 × 812; a tela 4 da mesma parte, não alterada, rola 40 px (relato de quem implementou).
- Não testado: celular de verdade e Samsung Internet; leitor de tela; "reduzir movimento"; as lições em 1280 px; a entrada pela trilha; a lição 3 tela 4 só pela captura de quem implementou.
- **Como testar:** jogar a unidade 1 inteira no celular, com o modo de revisão ligado (`lab/trilha/?rev=1`).
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/158

### A-118 · Tocador: abertura da parte mais limpa
- **Porte:** M · **Modelo:** Opus 5.5 (`dev-m`); revisão Sonnet 5.5 · **Meta:** Jogo 2
- **Feito por:** Opus (`dev-m`); revisão Sonnet (`revisor` com o modelo trocado), sem defeito grave, dois pontos corrigidos pela orquestradora; conferência no navegador pela Fable 5.2 (orquestradora). PR 157 mesclado em 2026-12-24 (só mexe em `atlas/lab/`).
- Retorno do dono em 2026-12-24, na abertura da lição 1 da unidade 1: "N gostei dessa primeira tela, acho que ficou poluida, sem um desgin bonito".
- [x] A abertura mostra uma coisa principal por vez: a ilustração do assunto e o título, a pergunta da unidade em segundo plano e uma só fala. Sem o mapa-múndi vazio e sem o cartão.
- [x] Vale para lição, "E no Brasil?" e cena nas três unidades (15 partes), pelo campo novo `abertura` de cada parte (`vinheta` na lição; `palco` na cena). Fora desse campo, os três arquivos de unidade são idênticos à versão anterior.
- [x] Cabe sem rolagem em 375 × 667 e em 360 × 640; funciona em 1280 px; a ordem de leitura é título, pergunta e fala, com o foco no título.
- [x] Validador das 8 unidades, `check-data` e sintaxe passam; versão `2026-12-24b`; `LEIAME.md` atualizado.
- Ilustrações: unidade 1, bomba de poço, barril, navio-tanque, bomba de posto; unidade 2, barril, tanques, bomba de poço, bomba de posto; unidade 3, bomba de poço, caminhão e avião, tanques, navio-tanque; nas cenas, o cenário do porto com Lia e Rumo. Nenhuma repete a vinheta da primeira tela da própria parte nem entrega resposta (tabela das 15 partes feita pela revisão).
- Fala única: a primeira lição de cada unidade usa a fala de abertura da unidade; as outras partes usam o objetivo, com o rótulo "O que vamos investigar". Na cena, o título grande é só "Cena".
- O que deixou de aparecer: o objetivo da lição 1 de cada unidade (na unidade 1 ele entregava a resposta da pergunta da unidade); a fala de abertura da unidade fora da primeira lição; o mapa de abertura da unidade 3 (Estados Unidos e China acesos).
- Em aberto: as três cenas abrem com o mesmo cenário do porto, porque a arte do `cais-vazio` não existe (C-52, parada); em 320 × 568 a abertura mais longa rola 76 px; nas unidades antigas sem o campo, a faixa lisa mantém o rótulo "Mapa" para leitor de tela.
- Não testado: celular de verdade e Samsung Internet com tema escuro; leitor de tela real.
- **Como testar:** abrir qualquer lição pela trilha (`lab/trilha/`), no celular.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/157

### A-117 · Unidade 1: um recurso visual próprio em cada tela de lição
- **Porte:** G · **Modelo:** Fable 5.2 (`dev-m` com o modelo trocado); revisão Opus 5.5 · **Meta:** Jogo 2
- **Feito por:** Fable 5.2 (`dev-m` com o modelo trocado); revisão Opus 5.5 (`revisor`), 7 pontos corrigidos antes do PR; conferência no navegador pela Fable 5.2 (orquestradora). Segunda revisão do Codex não pedida: o Codex está fora do fluxo. PR 156 mesclado em 2026-12-24 (só mexe em `atlas/lab/`).
- Retorno do dono em 2026-12-24, pelo modo de revisão (14 anotações da unidade 1): "repetindo imagem so da mapa, ruim demais", "precisamos de mais recursos visuais, coisas variadas que remetem o petroleo", "sem efeitos, sem nada legal passando". Das 29 telas de lição da unidade 1, 19 mostravam só o mapa.
- [x] O tocador aceita, na tela de lição, uma vinheta no lugar do mapa: desenho animado em canvas, escolhido de um catálogo de 13 (`barril`, `cem-barris`, `torre`, `caminhao-e-aviao`, `barris-em-fila`, `poco-1859`, `lampiao`, `cavalo-de-pau`, `aviao`, `tanques`, `navio-tanque`, `bomba-de-posto`, `leve-e-pesado`). Cada uma tem o estado de antes e o de depois da resposta certa. O validador recusa nome que não existe, parâmetro fora da faixa e tipo de tela que não aceita vinheta.
- [x] Nas quatro partes de lição da unidade 1, 24 das 29 telas têm vinheta. O mapa ficou em 5 (lição 1 tela 5, lição 3 telas 2 e 3, Brasil telas 3 e 4), que perguntam sobre lugar ou rota. Duas telas seguidas não repetem a mesma vinheta.
- [x] A tela de 1859 mostra o poço de madeira ao entardecer e, depois da resposta, o lampião aceso; a seguinte mostra o lampião a querosene na mesa.
- [x] A vinheta não entrega a resposta (conferido tela por tela no estado de antes, pela revisão e pela orquestradora), tem texto alternativo e fica parada com "reduzir movimento" (este último conferido pelo implementador e pela leitura do código).
- [x] Nenhum texto de pergunta mudou: comparação por script com a versão anterior, fora dos campos `mapa` e `vinheta`, dá arquivo idêntico.
- [x] Sem SVG, sem dependência nova, sem imagem gerada; validador das 8 unidades, `check-data` e sintaxe passam; versão `2026-12-24a`; `LEIAME.md` atualizado.
- Fatos dos desenhos: os números são os do texto da tela. A posição das saídas da torre (gasolina no alto; querosene e diesel no meio, na mesma altura) vem de duas páginas da EIA lidas em 2026-12-24, registradas no `LEIAME.md`; as páginas não dizem qual dos dois sai acima do outro, e o desenho não afirma isso. A vinheta de leve e pesado virou uma balança (só a densidade, que é o que os fatos da unidade dizem); cor e velocidade de escoamento saíram por falta de fonte.
- Conferido pela orquestradora: as quatro partes jogadas inteiras em 375 × 812, tela por tela, antes e depois da resposta; lição 1 em 1280 × 800 com erro de propósito e a volta da tela no fim; lição 2 em 360 × 640; lição 1 da unidade 2 inteira, sem mudança; console sem erro em todas.
- Em aberto: em celular de tela baixa (360 × 640) algumas telas pedem rolagem mesmo com o desenho no piso de 170 px (a pior é a de ordenar da lição 1 depois da resposta); `cavalo-de-pau` aparece em três telas e `aviao` em duas da mesma lição (nunca seguidas).
- Não testado: celular de verdade e Samsung Internet com tema escuro; leitor de tela real; suavidade do movimento a olho; repintura ao trocar o zoom do navegador.
- **Como testar:** `lab/unidade/?u=petroleo-u1-fable&parte=l1` no celular (e `parte=l2`, `l3`, `brasil`): cada tela tem uma ilustração que muda depois da resposta.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/156

### A-116 · Jogo: navios e caminhões desenhados em código e cenas com movimento contínuo
- **Porte:** M · **Modelo:** Opus 5.5 (`dev-m`); revisão Sonnet 5.5 · **Meta:** Jogo 2
- **Feito por:** Opus (`dev-m`); revisão Sonnet (`revisor` com o modelo trocado), um defeito e um ponto menor corrigidos pela orquestradora; conferência no navegador pela Fable 5.2 (orquestradora). PR 155 mesclado em 2026-12-24 (só mexe em `atlas/lab/`).
- Pedido do dono em 2026-12-23: "codex por enquanto fora, vamos precisa trabalhar aqui, inclusive gerar animaçoes". As cenas das unidades 1, 2 e 3 pediam navios e caminhão no palco (A-114), mas a arte da C-52 não chegou e as peças não apareciam.
- [x] As peças `navio-tanque-a`, `navio-tanque-b` e `caminhao-tanque` aparecem nas cenas, desenhadas em canvas por código; os dois navios se distinguem pela cor do casco (vermelho e azul). Quando o arquivo de arte chegar, o catálogo troca `desenho` por `arquivo` e nenhuma unidade muda.
- [x] Movimento contínuo: o navio chega, encosta e balança; o caminhão entra rodando e para; os personagens respiram. O tempo e a ordem das telas não mudaram.
- [x] Com "reduzir movimento", as peças aparecem já no lugar e nada balança (conferido pelo implementador num Chrome sem janela).
- [x] As peças não cobrem os personagens, o selo "simulação" nem o botão "Fonte", em 375 px e em 1280 px. O critério dizia "nenhuma tela mostra peça que o texto não cita"; valeu a leitura "que a cena não cita": peça citada numa tela continua em cena nas seguintes. Nenhum texto das unidades mudou.
- [x] O texto alternativo diz o cenário, quem está em cena e as peças, sem anunciar antes da resposta a peça que só entra com o acerto; o modo de revisão continua funcionando nas cenas.
- [x] Sem SVG, sem dependência nova; validador das unidades, `check-data` e sintaxe passam; versão `2026-12-23h`; `LEIAME.md` do tocador e da arte atualizados.
- Entregue: `pecas.js` (desenho das três peças em canvas), campos `desenho` e `movimento` no catálogo `arte/palco.json`, campo `espelhar` nas peças das unidades, posições dos navios e caminhões ajustadas nas três cenas.
- Conferido pela orquestradora: cena da unidade 1 inteira em 375 px, com um erro de propósito e a volta no fim; cenas das unidades 2 e 3 inteiras em 375 px por script (texto alternativo antes e depois de cada resposta, peças fora do selo e do botão "Fonte"); cena da unidade 1 em 1280 px; console sem erro.
- Em aberto: o cenário `cais-vazio` não existe e cai no porto, que tem um navio pintado ao fundo (o navio vermelho aparece na frente dele); poses novas dos personagens e cenários novos dependem de imagem gerada (C-52, parada). O dono disse em 2026-12-24 que não gostou das cenas ("recursos visuais pobres, roteiro ruim... Mas a ideia boa"): o roteiro é a A-119.
- Não testado: celular de verdade e Samsung Internet com tema escuro; a suavidade do movimento a olho (só quadros parados e posições); leitor de tela real.
- **Como testar:** `lab/unidade/?u=petroleo-u1-fable&parte=cena-A` no celular: os navios e o caminhão aparecem e se movem.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/155

### A-115 · Jogo: modo de revisão, para anotar o retorno em cada tela
- **Porte:** M · **Modelo:** Opus 5.5; revisão Sonnet 5.5 · **Meta:** Jogo 2
- **Feito por:** Opus 5.5 (`dev-m`); revisão Sonnet 5.5 (`revisor` com o modelo trocado), sem defeito, duas melhorias aplicadas pela orquestradora; conferência no navegador pela Fable 5.2 (orquestradora). PR 153 mesclado em 2026-12-23 (só mexe em `atlas/lab/`).
- Pedido do dono em 2026-12-23: "tenho alguns feedbacks, como posso estruturar melhor pra vc e mostrar quais telas n curti e oq temis que ajustar ?"; à proposta de um botão de anotar em cada tela, respondeu "Cria o botão". Hoje o jogo não mostra qual tela está aberta, e o retorno depende de captura de tela.
- [x] O modo de revisão se liga pelo endereço (`?rev=1`) e por um botão na tela inicial da trilha, e fica guardado no aparelho. Desligado, o jogo fica igual ao de hoje.
- [x] Com o modo ligado, toda tela do tocador (abertura, telas, revisão do erro e fim da parte) e a tela inicial da trilha têm o botão "Anotar". A folha mostra de que tela se trata, deixa escolher o tipo (pergunta, texto, imagem ou cena, mapa ou gráfico, defeito, gostei) e escrever uma linha.
- [x] A anotação fica guardada no aparelho, sobrevive a fechar o navegador e pode ser editada ou apagada. Dá para anotar algo geral, sem tela.
- [x] "Copiar retorno" junta todas as anotações num texto pronto para colar no chat, com unidade, parte, número e tipo da tela e o começo do texto dela. Se a cópia falhar, o texto aparece para copiar à mão. Há como apagar tudo, com confirmação.
- [x] Nada de SVG novo, sem dependência nova, interface em português do Brasil; nada sai do aparelho.
- [x] As unidades tocam como antes; validador das unidades, `check-data` e sintaxe passam; versão dos arquivos do laboratório trocada.
- [x] Funciona em 375 px e 1280 px, com teclado, sem erro no console.
- Entregue: `atlas/lab/unidade/revisao.js` (botão "Anotar", folha de anotação, armazenamento no aparelho na chave `atlas-lab-revisao`, texto de saída); o tocador e a trilha informam a tela aberta; bloco "Modo de revisão" no fim da trilha (lista, anotar algo geral, copiar, apagar todas, desligar); versão `2026-12-23g`.
- Conferido pela orquestradora: em 375 px, modo desligado sem nenhum elemento novo no tocador; ligado pelo botão da trilha e por `?rev=1`, desligado por `?rev=0`; uma lição jogada inteira com erros (oito telas, aviso de revisão, três voltas do erro e fim com o nome certo); cena vinda da trilha; guardar, reabrir para editar, Esc com o foco de volta ao botão; teclas "2" e Enter com a folha aberta não respondem a pergunta por baixo; cópia que dá certo e cópia negada (texto selecionado no campo); "Apagar todas" com confirmação; em 1280 px, a folha centrada; sem rolagem lateral e sem erro no console.
- Em aberto: Cancelar e Esc descartam o texto digitado sem avisar; com o armazenamento do navegador cheio, o modo some até liberar espaço; não dá para tirar o tipo depois de escolhido sem cancelar.
- Não testado: celular de verdade; Samsung Internet com tema escuro; o teclado do Android por cima da folha; o botão "voltar" do celular com a folha aberta; leitor de tela.
- **Como testar:** `lab/trilha/?rev=1` no celular: entrar numa lição, tocar em "Anotar", guardar, voltar à trilha e tocar em "Copiar retorno".
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/153

### A-110 · Trilha do petróleo: unidade 2 completa, escrita pelo Fable (Sobra e falta)
- **Porte:** G · **Modelo:** Fable 5.2 (sessão própria, a pedido do dono) · **Meta:** Jogo 2 · **Depende de:** A-112 na `main` (decisão do dono em 2026-12-22: "Corrigir a unidade 1 antes"; em 2026-12-23 ele dispensou esperar o aceite dele nessa madrugada: "n espere o meu okay para avanaçar")
- **Feito por:** Fable 5.2 (`dev-m` com o modelo trocado), três voltas (a segunda parou uma vez no limite de uso e foi retomada); revisão Opus (`revisor`), duas leituras completas com números conferidos nas fontes (a primeira reprovou 27 das 39 telas; a segunda aprovou 19, pediu ajuste em 9 e reescrita em 12, feitos na terceira volta); conferência no navegador pela Fable 5.2 (orquestradora). Sem segunda revisão do Codex: o dono não quer o Codex em revisão de código (2026-12-23, mudança de regra no PR 148). PR 152 mesclado em 2026-12-23 (só mexe em `atlas/lab/`).
- Decisão do dono em 2026-12-21, depois de três voltas de revisão dos roteiros do Codex: à pergunta "Quem escreve as perguntas das unidades 1 a 3?", respondeu "Fable escreve". O Codex fica com a pesquisa e os fatos; o Fable escreve as telas em cima deles. Só mexe em `atlas/lab/`.
- [x] Unidade jogável no laboratório: três lições de 6 a 9 telas, a parte "E no Brasil?" de 4 a 6, a abertura da cena de 3 a 5 e a cena de 6 a 10 telas, que termina com a pessoa respondendo a pergunta da unidade.
- [x] Perguntas pelas regras do pedido P-0045: uma linha, opções curtas e do mesmo tipo, ligadas ao que está na tela, palpite antes do fato, nada de "subiu ou caiu", um número por tela.
- [ ] Todo número de tela com fonte e ano à vista; cada fonte usada foi aberta no navegador, sem baixar arquivo; simulação com selo e premissa. **Em parte:** fonte e ano à vista e simulação com selo, sim; as fontes em página comum foram lidas duas vezes por leitura automática (quem escreveu e quem revisou), não no navegador pela orquestradora, e as de PDF não foram abertas.
- [x] Palavra nova apresentada antes de ser cobrada; a cadeia de causa da unidade aparece inteira, um elo por vez.
- [x] Validador das unidades, `check-data` e sintaxe passam; versão dos arquivos do laboratório trocada.
- [x] Funciona em 375 px e 1280 px, sem erro no console.
- [x] O PR lista cada pergunta com as opções e a certa, para o dono ler no celular.
- Vale aqui o retorno do dono de 2026-12-22 sobre a unidade 1 (ver A-112): "petróleo bruto" por extenso, nada de pergunta que se responde lendo a barra, palpite como base, foto sem repetir e do assunto da tela.
- Entregue: `petroleo-u2-fable`, 40 telas ("Um ano na vida do barril" 8, "O que sobra e o que falta" 8, "Quem mexe na torneira?" 8, "E no Brasil?" 5, cena 3 + 8), com a cena no palco de arte; 34 fatos novos em `fatos-lab.json` (82 fichas no arquivo, 133 no gerado), com os casos de 2014 a 2015, do barril abaixo de zero em abril de 2020 e da Líbia em 2011; a unidade entrou na tela inicial da trilha (`pronta: true`), entre a 1 e a 3. Versão `2026-12-23f`.
- Conferido pela orquestradora: as cinco partes jogadas até o fim em 375 × 812, com um erro de propósito em cada (a tela volta no fim e o placar bate); lições 2 e 3 e a cena em 1280 px; a tela de tocar no mapa (Suez, Ormuz, Bab el-Mandeb), o ordenar e as telas de notícia; a opção que ficava abaixo da dobra na lição 3 agora cabe; a tela inicial da trilha com as unidades 1, 2 e 3; sem rolagem lateral, nenhum arquivo com erro de carga, console sem erro.
- Em aberto: 25 dos 43 fatos em tela são da EIA (a especificação pedia no máximo metade) e nenhum vem de livro; só três telas têm foto; os navios e as poses novas da cena dependem da C-52; dez fichas têm o mesmo identificador de fichas do PR 139 (C-50) e precisam ser juntadas quando ele entrar; na lição 3 a tela diz que a Arábia Saudita "não quis" cortar em 2014, e a EIA diz que cortou menos que antes; discurso de diretor do banco central dos Estados Unidos e blog do Banco Mundial entram como fonte, atribuídos ao autor (o dono pode dizer se servem).
- Não testado: fontes em PDF (consumo mundial de 2015 e quatro fichas antigas da parte do Brasil); a terceira volta de texto não teve nova leitura completa por outro modelo; a suavidade do movimento do palco; Samsung Internet com tema escuro e celular de verdade.
- **Como testar:** `lab/trilha/` no celular e tocar nas partes da unidade 2, ou `lab/unidade/?u=petroleo-u2-fable&parte=l1` (`l2`, `l3`, `brasil`, `cena-A`), errando uma pergunta de propósito.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/152

### A-111 · Trilha do petróleo: unidade 3 completa, escrita pelo Fable (Quem tem e quem precisa)
- **Porte:** G · **Modelo:** Fable 5.2 (sessão própria, a pedido do dono) · **Meta:** Jogo 2 · **Depende de:** A-112 na `main` (em 2026-12-23 o dono pediu para avançar na madrugada sem esperar o aceite; escrita em paralelo com a A-110, por agente do Fable dentro da sessão da orquestradora, porque o aplicativo não abre sessão nova sem o dono pedir)
- **Feito por:** Fable 5.2 (`dev-m` com o modelo trocado), três voltas; revisão Opus (`revisor`), duas leituras completas com números conferidos nas fontes (a primeira reprovou 22 das 41 telas; a segunda aprovou 30 e pediu ajuste em 11, feitos na terceira volta); conferência no navegador pela Fable 5.2 (orquestradora). Sem segunda revisão do Codex: o dono não quer o Codex em revisão de código (2026-12-23, mudança de regra no PR 148). PR 151 mesclado em 2026-12-23 (só mexe em `atlas/lab/`).
- Decisão do dono em 2026-12-21, depois de três voltas de revisão dos roteiros do Codex: à pergunta "Quem escreve as perguntas das unidades 1 a 3?", respondeu "Fable escreve". O Codex fica com a pesquisa e os fatos; o Fable escreve as telas em cima deles. Só mexe em `atlas/lab/`.
- [x] Unidade jogável no laboratório: três lições de 6 a 9 telas, a parte "E no Brasil?" de 4 a 6, a abertura da cena de 3 a 5 e a cena de 6 a 10 telas, que termina com a pessoa respondendo a pergunta da unidade.
- [x] Perguntas pelas regras do pedido P-0045: uma linha, opções curtas e do mesmo tipo, ligadas ao que está na tela, palpite antes do fato, nada de "subiu ou caiu", um número por tela.
- [ ] Todo número de tela com fonte e ano à vista; cada fonte usada foi aberta no navegador, sem baixar arquivo; simulação com selo e premissa. **Em parte:** fonte e ano à vista e simulação com selo, sim; as fontes foram lidas duas vezes por leitura automática (quem escreveu e quem revisou), não no navegador pela orquestradora, e as de PDF não foram abertas.
- [x] Palavra nova apresentada antes de ser cobrada; a cadeia de causa da unidade aparece inteira, um elo por vez.
- [x] Validador das unidades, `check-data` e sintaxe passam; versão dos arquivos do laboratório trocada.
- [x] Funciona em 375 px e 1280 px, sem erro no console.
- [x] O PR lista cada pergunta com as opções e a certa, para o dono ler no celular.
- Vale aqui o retorno do dono de 2026-12-22 sobre a unidade 1 (ver A-112): "petróleo bruto" por extenso, nada de pergunta que se responde lendo a barra, palpite como base, foto sem repetir e do assunto da tela.
- Entregue: `petroleo-u3-fable`, 41 telas ("Quem tem" 8, "Quem precisa" 9, "O mapa muda" 8, "E no Brasil?" 6, cena 3 + 7), com a cena no palco de arte; 32 fatos novos em `fatos-lab.json`, entre eles a série de compras e vendas de petróleo bruto do Brasil de 2000 a 2025 (ANP), no lugar da frase "exportador desde 2006"; a unidade entrou na tela inicial da trilha (`pronta: true`). Versão `2026-12-23e`.
- Conferido pela orquestradora: as cinco partes jogadas até o fim em 375 × 812, com um erro de propósito em cada (a tela volta no fim e o placar bate); lição 2 e cena em 1280 px; as quatro telas de tocar no mapa, o comparar e os dois ordenar; a tela inicial da trilha com as cinco partes; sem rolagem lateral, nenhum arquivo com erro de carga, console sem erro.
- Em aberto: 25 dos 39 fatos em tela são da EIA (a especificação pedia no máximo metade) e nenhum vem de livro; só duas telas têm foto (faltam umas quinze); os navios e as poses novas da cena dependem da C-52; nove fichas têm o mesmo identificador de fichas do PR 141 (C-51) e precisam ser juntadas quando ele entrar; `img/creditos.json` não lista as telas desta unidade.
- Não testado: fontes em PDF (os 44% da China nas vendas do Brasil e a origem do petróleo que o Brasil compra, fichas da unidade 1); os fatos que a segunda leitura não reconferiu (produção da China, produção, refino e pré-sal do Brasil, 23% do diesel, 63,4% do Canadá, 76% por mar, embargo de 1973, datas do pré-sal); a terceira volta de texto não teve nova leitura completa por outro modelo; a suavidade do movimento do palco; Samsung Internet com tema escuro e celular de verdade.
- **Como testar:** `lab/trilha/` no celular e tocar nas partes da unidade 3, ou `lab/unidade/?u=petroleo-u3-fable&parte=l1` (`l2`, `l3`, `brasil`, `cena-A`), errando uma pergunta de propósito.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/151

### A-114 · Jogo: cena com cenário de arte, personagens no palco e movimento
- **Porte:** M · **Modelo:** Opus 5.5 (sessão própria, a pedido do dono); revisão Sonnet 5.5 · **Meta:** Jogo 2 · **Depende de:** A-113 na `main`
- **Feito por:** Opus (`dev-m`), duas voltas; revisão Sonnet (`revisor` com o modelo trocado), seis pontos corrigidos; conferência no navegador pela Fable 5.2 (orquestradora). PR 150 mesclado em 2026-12-23 (só mexe em `atlas/lab/`).
- Retorno do dono em 2026-12-22: "as cenas precisam ficar mais animadas e interessantes". A cena de hoje mostra um mapa parado; o cais e os navios só existem no texto. Este item faz o palco com a arte que já existe (`porto.webp`, `lia-corpo.png`, `rumo-corpo.png`, os bustos) e deixa pronto o encaixe da arte da C-52 (cenários, navios, poses, quadros), sem depender dela. Só mexe em `atlas/lab/`.
- [x] Tela de cena pode ter um palco de arte no lugar do mapa: cenário ao fundo, a Lia e o Rumo de corpo inteiro no chão do cenário, na escala do relatório da C-48, tudo em canvas ou imagem.
- [x] Movimento em código: o personagem entra, quem fala se destaca, a expressão muda com acerto e erro, e uma peça (um navio, quando a arte existir) pode atravessar o palco a pedido da tela.
- [x] Campos novos da unidade descritos no `LEIAME.md` e conferidos pelo validador; tela sem esses campos toca como hoje.
- [x] A cena da unidade 1 usa o palco de arte.
- [x] Respeita "reduzir movimento" do aparelho; nada de SVG novo; sem dependência nova.
- [x] Validador das unidades, `check-data` e sintaxe passam; versão dos arquivos do laboratório trocada; funciona em 375 px e 1280 px, sem erro no console.
- Entregue: campo `palco` nas telas de cena (cenário, personagens de corpo inteiro e peças que se movem), desenhado com imagens e movido por CSS (`palco.js`); catálogo de cenários, poses e peças em `arte/palco.json`, com a lista `faltam` dos arquivos da C-52 que ainda não chegaram (arquivo da lista não é pedido; quando chegar, tirar o nome da lista e trocar a versão); validador confere o campo e o catálogo; a cena da unidade 1 usa o palco nas oito telas. Versão `2026-12-23d`.
- Conferido pela orquestradora: a cena da unidade 1 inteira em 375 × 812, 375 × 667 e 1280 px, com um erro de propósito (a tela volta no fim); os pés dos personagens ficam acima do selo "simulação" e do botão "Fonte"; a lição 3 jogada inteira com o mapa de sempre; sem rolagem lateral, nenhum arquivo com erro de carga, console sem erro.
- Em aberto: navio, caminhão, cais vazio e as poses novas dependem da C-52 (hoje aparece o porto com as poses-base, e o acerto e o erro só aparecem como pulo e recuo); as posições das peças e as medidas das poses novas são estimativas até a arte chegar; conferir com a C-52 qual casco é o do navio do diesel; as poses novas podem somar cerca de 3 MB.
- Não testado: a suavidade do movimento (o painel de teste desenhava um quadro por segundo; conferido só o estado final de cada tela); Samsung Internet com tema escuro; leitor de tela real.
- **Como testar:** `lab/unidade/?u=petroleo-u1-fable&parte=cena-A` no celular, errando uma pergunta de propósito.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/150

### A-113 · Jogo: tela inicial da trilha, com progresso
- **Porte:** M · **Modelo:** Opus 5.5 (sessão própria, a pedido do dono); revisão Sonnet 5.5 · **Meta:** Jogo 2
- **Feito por:** Opus (sessão própria, a pedido do dono); revisão Sonnet (`revisor` com o modelo trocado), quatro pontos corrigidos; conferência no navegador pela Fable 5.2 (orquestradora). PR 146 mesclado em 2026-12-23 (só mexe em `atlas/lab/`).
- Pedido do dono em 2026-12-23: "bota pra f roda em loop o máximo coisa que vc consegui avançar, principalmente das aplicações [...] claro que devemos corrigir a unidade 1, primeiro, mas n espere o meu okay para avanaçar nessa madrugada, quero acorda com uma aplicação funcional". Imagem e animação nova ficam com o Codex; roteiro, material didático, movimento em código e negócio, com o Claude. Hoje cada parte de cada unidade é um endereço solto na página do laboratório; falta a tela que junta tudo e faz o jogo parecer um aplicativo. Só mexe em `atlas/lab/`.
- [x] Página nova `atlas/lab/trilha/`: a trilha do petróleo como um caminho de cima para baixo, unidade por unidade, com as partes de cada uma na ordem (lições, "E no Brasil?", cena). A lista sai de um arquivo de dados, sem código novo por unidade.
- [x] Progresso guardado no aparelho: parte feita, acertos de primeira, parte seguinte liberada; a primeira parte começa liberada. Há como recomeçar do zero.
- [x] Do fim de uma parte, a pessoa segue para a próxima ou volta à trilha, e a trilha mostra a parte como feita. Unidade que ainda não existe aparece como "em breve".
- [x] O fim de toda parte comemora (hoje a pose de comemoração só sai em tela de completar frase, que não existe mais).
- [x] Nada de SVG novo (canvas ou imagem), por causa do Samsung Internet; sem dependência nova; interface em português do Brasil.
- [x] As unidades que já existem tocam como antes pelo endereço direto; validador das unidades, `check-data` e sintaxe passam; versão dos arquivos do laboratório trocada.
- [x] Funciona em 375 px e 1280 px, com teclado, sem erro no console.
- Entregue: `atlas/lab/trilha/` (a trilha do petróleo como caminho, com o Rumo no topo, paradas feitas, liberadas e fechadas, botão "Continuar" fixo e "Recomeçar do zero"); a lista de unidades em `trilha.json` (unidades 2, 3 e 4 como "Em breve"; pôr uma no ar é trocar `pronta` para `true`); progresso no aparelho (`localStorage`, chave `atlas-lab-trilha`); o tocador grava o resultado, volta à trilha pelo X e pelo fim da parte, e comemora no fim de toda parte; os JSON passam a ser buscados com o `?v=` da versão (`2026-12-23c`).
- Conferido pela orquestradora: em 375 px, trilha zerada, lição 1 jogada inteira vinda da trilha (placar 4 de 4 gravado, lição marcada como feita, lição 2 liberada), "Voltar à trilha", X no meio da lição 2 voltando à trilha, apagar o progresso; em 1280 px, a trilha com uma lição feita; `ormuz-brasil` pelo endereço direto tocando como antes; sem rolagem lateral e sem erro no console.
- Em aberto: o som volta ligado a cada lição (a escolha não é guardada); a Lia não tem expressão própria de comemoração; no fim da lição 2 o resumo fica parcialmente atrás dos botões em 375 px (dá para rolar); a tela é só código, sem arte (a arte é a C-53).
- Não testado: Samsung Internet com tema escuro; leitor de tela real; "reduzir movimento" ligado.
- **Como testar:** `lab/trilha/` no celular: Continuar, jogar a lição, voltar.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/146

### A-112 · Trilha do petróleo: ajustes da unidade 1 pelo retorno do dono
- **Porte:** M · **Modelo:** Fable 5.2 nas perguntas (decisão do dono de 2026-12-21: "Fable escreve"); revisão Opus 5.5 · **Meta:** Jogo 2
- **Feito por:** Fable 5.2 (`dev-m` com o modelo trocado), três voltas; revisão Opus 5.5 (`revisor`), duas leituras (a primeira devolveu 27 pontos; a segunda deu "pronto com ajustes pequenos", todos feitos); os achados de fato do Codex sobre a versão anterior (P-0049) entraram; conferência no navegador pela Fable 5.2 (orquestradora). PR 149 mesclado em 2026-12-23 (só mexe em `atlas/lab/`).
- Retorno do dono em 2026-12-22, depois de jogar a unidade 1 no celular: "Cara concordo que as fotos tão repetindo muito, algumas perguntas estão ruim... não curti essa de responder olhando as barras, a ideia de palpites é interessante... além disso, fica muito bruto bruto... petróleo bruto nao é melhor ? Sentir uma melhoria, mas acho que vamos demandar pro gpt mais animações ou imagens, principalmente dos personagens... as cenas precisam ficar mais animadas e interessantes". Mandou capturas de quatro telas, sem comentar cada uma: lição 1 tela 4, lição 3 tela 1, lição 2 tela 8 e lição 3 tela 7. Só mexe em `atlas/lab/`. Não roda junto com a A-110, porque as duas mexem na página do laboratório e na versão dos arquivos.
- [x] "Petróleo bruto" por extenso em toda a unidade 1 (falas, opções, títulos, descobertas e cartões do laboratório); "bruto" sozinho não aparece como substantivo.
- [x] Nenhuma tela pede para ler ou fazer conta em cima da barra (hoje: lição 1 tela 4, lição 2 tela 3, lição 3 tela 6, "E no Brasil?" tela 4 e cena tela 1): viram palpite com o gráfico como revelação, ou outra pergunta.
- [x] Nenhuma foto repetida dentro da unidade, usando só as fotos que já estão em `img/`; a imagem da tela é do assunto da tela. A lista das fotos que faltam fica no PR.
- [x] Os pontos em aberto da A-109 corrigidos: a tela 3 da lição 3 (respondida pela tela 2) e "metros cúbicos" na lição 2.
- [x] Os números das telas continuam os mesmos fatos, com fonte e ano; validador das unidades, `check-data` e sintaxe passam; versão dos arquivos do laboratório trocada.
- [x] Funciona em 375 px e 1280 px, sem erro no console; o PR lista as perguntas que mudaram, antes e depois.
- [x] As cinco telas "Feche a lição" de completar a frase saem: cada parte fecha com uma situação nova para aplicar a ideia. Resposta do dono no questionário de 2026-12-22 (sessão "Melhorias e novo jogo"), à pergunta "As telas 'Feche a lição', de completar a frase, ficam como?": "Trocar por um caso novo". A cena continua terminando com a pessoa respondendo a pergunta da unidade.
- Ordem decidida pelo dono no mesmo questionário, à pergunta "A unidade 2 começa quando?": "Corrigir a unidade 1 antes". A unidade 2 (A-110) espera este item e o dono aprovar o padrão.
- Entregue: lição 1 com 8 telas, lição 2 com 8, lição 3 "Nem todo petróleo é igual" com 7, "E no Brasil?" com 6 e a cena com abertura de 3 e 5 telas; fechos por caso novo (uma notícia, um aparelho inventado, uma decisão, um país imaginado); seis gráficos, todos só depois da resposta; cinco fotos, uma vez cada; fato novo `refinarias-ajuste-2020` (EIA, 28/8/2020), aberto no navegador pela orquestradora em 2026-12-23. Versão `2026-12-22a`.
- Conferido pela orquestradora: as cinco partes jogadas em 375 px, com um erro de propósito em cada (a dica aparece e a tela volta no fim); primeira tela da lição 3 e a página do laboratório em 1280 px; sem rolagem lateral e sem erro no console; resumos do fim de cada parte lidos (frases que se sustentam sozinhas).
- Em aberto: cinco telas ficam com o mapa-múndi sem destaque por falta de foto do assunto (lista no PR); a comparação de diesel e gasolina no Brasil (lição 2, tela 7) só diz "mais diesel", porque as bases diferem (o Codex indicou os números das refinarias no anexo do BEN; a página 308 mostra 48.918 de diesel, a da gasolina não foi aberta); quando a pessoa erra a primeira tela do caso da lição 3, ela volta depois da segunda.
- Não testado: Samsung Internet com tema escuro. Falta o dono jogar e dizer se o padrão serve.
- **Como testar:** `lab/unidade/?u=petroleo-u1-fable&parte=l1`, `parte=l2`, `parte=l3`, `parte=brasil` e `parte=cena-A`.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/149

### A-109 · Trilha do petróleo: unidade 1 completa, escrita pelo Fable (O que sobe quando o petróleo sobe)
- **Porte:** G · **Modelo:** Fable 5.2 (sessão própria, a pedido do dono) · **Meta:** Jogo 2
- **Feito por:** Fable 5.2 (sessão própria, a pedido do dono); revisão Opus 5.5 (`revisor`), pergunta por pergunta, com seis grupos de achados corrigidos; segunda revisão pedida ao Codex pela caixa (P-0049, sem resposta ainda); conferência no navegador pela Fable 5.2 (orquestradora). PR 144 mesclado em 2026-12-22 (só mexe em `atlas/lab/`).
- Decisão do dono em 2026-12-21, depois de três voltas de revisão dos roteiros do Codex: à pergunta "Quem escreve as perguntas das unidades 1 a 3?", respondeu "Fable escreve". O Codex fica com a pesquisa e os fatos; o Fable escreve as telas em cima deles. Só mexe em `atlas/lab/`.
- [x] Unidade jogável no laboratório: três lições de 6 a 9 telas, a parte "E no Brasil?" de 4 a 6, a abertura da cena de 3 a 5 e a cena de 6 a 10 telas, que termina com a pessoa respondendo a pergunta da unidade.
- [x] Perguntas pelas regras do pedido P-0045: uma linha, opções curtas e do mesmo tipo, ligadas ao que está na tela, palpite antes do fato, nada de "subiu ou caiu", um número por tela.
- [x] Todo número de tela com fonte e ano à vista; cada fonte usada foi aberta no navegador, sem baixar arquivo; simulação com selo e premissa.
- [x] Palavra nova apresentada antes de ser cobrada; a cadeia de causa da unidade aparece inteira, um elo por vez.
- [x] Validador das unidades, `check-data` e sintaxe passam; versão dos arquivos do laboratório trocada.
- [x] Funciona em 375 px e 1280 px, sem erro no console.
- [x] O PR lista cada pergunta com as opções e a certa, para o dono ler no celular.
- Entregue: lição 2 "Um barril, vários produtos" (8 telas: do lampião de 1859 ao querosene de avião de 2020), lição 3 "Nem todo bruto é igual" (7 telas: bruto leve e pesado, e por que quem tem bruto compra bruto), "E no Brasil?" (6 telas: sobra bruto, falta parte do diesel) e a cena "dois navios e um cais" (abertura de 3 telas e cena de 6). A lição 1 ficou como estava. A cadeia de causa passou de quatro para seis elos. Dez fatos novos em `fatos-lab.json`; versão `2026-12-21a`.
- Conferido pela orquestradora: as lições 2 e 3, a parte do Brasil e a cena jogadas em 375 px, com três respostas erradas de propósito (a tela volta no fim); primeira tela da lição 3 e a página do laboratório em 1280 px; sem rolagem lateral e sem erro no console. Dois números reabertos na fonte: 90% do bruto importado pelos Estados Unidos em 2015 era mais pesado (EIA) e 2,2 milhões de barris de derivados por dia no Brasil em 2025 (ANP).
- Em aberto: a lição 1 tem três telas que contam erro (a regra pede quatro); na lição 3, a tela 3 se responde com o que a tela 2 acabou de dizer; uma resposta da lição 2 fala em "metros cúbicos"; a gasolina do BEN entrou pela tabela 2.23 (31.949 mil m³) e a C-49 traz 31.902 de outro anexo; `querosene-pandemia-2020` e `refino-br-2025` foram levantados fora da C-49 e esperam a reconferência do Codex; o fato da IEA sobre voos na pandemia foi descartado porque a página pede verificação anti-robô.
- Não testado: Samsung Internet com tema escuro; as telas reescritas depois da revisão não voltaram ao revisor; a lição 1 não foi jogada de novo pela orquestradora (não mudou).
- **Como testar:** `lab/unidade/?u=petroleo-u1-fable&parte=l1`, `parte=l2`, `parte=l3`, `parte=brasil` e `parte=cena-A`.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/144

### A-108 · Tocador: rever a rota, foto que não some e anos fora do gráfico
- **Porte:** M · **Modelo:** Opus 5.5 (sessão própria, a pedido do dono) · **Meta:** Jogo 2
- **Feito por:** Opus 5.5 (sessão própria, a pedido do dono); revisão Sonnet 5.5 (`revisor`), quatro achados, três corrigidos; conferência no navegador pela Fable 5.2 (orquestradora). PR 143 mesclado em 2026-12-20 (só mexe em `atlas/lab/`).
- Retorno do dono em 2026-12-20, jogando as amostras: "n gostei dos anos ali no gráfico"; "as imagens trocam muito rápidas para o mapa, talvez um botão pra rever a rota ou animação seria interessante". À pergunta sobre quem faz, respondeu "Passa pro Opus". Só mexe em `atlas/lab/`.
- [x] Gráfico de linha com pontos de resposta: os rótulos de ano saem de cima da linha; o ano aparece no ponto que a pessoa tocou, e os anos do eixo continuam legíveis.
- [x] Tela de animação: depois que a rota ou a animação passa, há um botão para rever, quantas vezes a pessoa quiser, sem contar erro nem mudar o placar.
- [x] Tela com foto e mapa: a foto não some sozinha antes de a pessoa agir, e dá para voltar a ela depois de ver o mapa.
- [x] Nada de SVG: tudo em canvas ou imagem, por causa do Samsung Internet.
- [x] As unidades que já existem tocam como antes; validador das unidades, `check-data` e sintaxe passam; versão dos arquivos do laboratório trocada.
- [x] Funciona em 375 px e 1280 px, com teclado e leitor de tela (rótulos acessíveis), sem erro no console.
- Entregue: os anos dos pontos de resposta vão para o eixo, em negrito, e o ano aparece junto do ponto tocado; botão "Rever a rota" (ou "Rever no mapa") depois que o mapa para; a foto e o gráfico "depois" só cobrem o mapa quando a pessoa toca "Ver a foto" ou "Ver o gráfico", e dá para voltar. Sem campo novo de unidade.
- Em aberto (não acontece em nenhuma unidade de hoje): tela com gráfico "depois" e rota depois da resposta deixa o título do gráfico estreito a 375 px.
- Não testado: Samsung Internet com tema escuro; leitor de tela real.
- **Como testar:** `lab/unidade/?u=amostra-graficos&parte=l1` (tela 1) e `lab/unidade/?u=ormuz-fotos&parte=fotos` (telas 1 a 3).
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/143

### A-107 · Roteiro pelo Fable: lição 1 da unidade 1 e perguntas refeitas
- **Porte:** G · **Modelo:** Fable 5.2 (sessão própria, a pedido do dono) · **Meta:** Jogo 2
- **Feito por:** Fable 5.2 (sessão própria, a pedido do dono); revisão Opus 5.5 (`revisor`), onze achados, dez corrigidos; segunda revisão pedida ao Codex pela caixa (P-0047), ainda sem resposta; conferência no navegador pela Fable 5.2 (orquestradora). PR 142 mesclado em 2026-12-20 (só mexe em `atlas/lab/`).
- Pedido do dono em 2026-12-20, depois de jogar as telas de fotos e a amostra de gráficos: "passa algumas tarefas de roteiro pro Fable, vamos ver oq ele entrega, como fica, pq alguns do codex n ficou bom". É uma amostra para comparar com os roteiros do Codex (C-49 e C-50, que seguem com ele). Só mexe em `atlas/lab/`.
- [x] Lição 1 da unidade 1 da trilha do petróleo ("O que sobe quando o petróleo sobe"), de 6 a 9 telas, jogável no laboratório, para quem chega sem saber nada.
- [x] As três perguntas que o dono criticou nas telas de fotos (refinarias, rodovias, alta do diesel) refeitas com as mesmas fotos e os mesmos fatos, jogáveis ao lado das antigas.
- [x] Todo número de tela com fonte e ano à vista; fonte nova aberta no navegador, sem baixar arquivo.
- [x] Perguntas curtas, opções curtas e do mesmo tipo, pergunta ligada ao que está na tela; nenhuma que se responda só com "subiu" ou "caiu".
- [x] Validador das unidades, `check-data` e sintaxe passam; versão dos arquivos do laboratório trocada.
- [x] Funciona em 375 px e 1280 px, sem erro no console.
- [x] O PR lista cada pergunta com as opções e a certa, para o dono ler no celular.
- Entregue: lição "O petróleo da notícia" (sete telas, quatro palpites) e três perguntas refeitas. Os cinco fatos novos ficam em `atlas/lab/unidade/fatos-lab.json`, com os mesmos identificadores da C-49: quando os fatos da C-49 entrarem no gerador, os repetidos saem desse arquivo.
- Não testado: Samsung Internet com tema escuro; a opinião do dono sobre as perguntas, que é o objetivo da amostra.
- **Como testar:** `lab/unidade/?u=petroleo-u1-fable&parte=l1` e `lab/unidade/?u=perguntas-refeitas&parte=refeitas` (as antigas estão em `?u=ormuz-fotos&parte=fotos`, telas 4 a 6).
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/142

### A-106 · Tocador: gráfico de linha e gráfico de partes
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 2
- **Feito por:** Opus 5.5 (sessão própria, a pedido do dono); revisão Sonnet 5.5 (`revisor`); conferência no navegador pela Fable 5.2 (orquestradora). PR 140 mesclado em 2026-12-20 (só mexe em `atlas/lab/`).
Pedido do dono em 2026-12-20 ("Passa pro Opus", à pergunta "passo ao Opus a tela de gráfico e de número grande do tocador?"). O número grande sobre o mapa o tocador já tem (campo `numero`); o que falta é gráfico. Os roteiros das unidades 1 e 2 (C-49 e C-50) precisam de dois: o barril que se divide em produtos e a linha do preço ao longo dos anos. Fica em `atlas/lab/`. A tela ganha um campo opcional `grafico`, desenhado em canvas (o Samsung Internet repinta SVG), no lugar do mapa ou por cima dele.
- [x] Gráfico de linha: série de ano e valor, com unidade, título curto, até três pontos destacados com rótulo, e fonte com ano.
- [x] Gráfico de partes: um todo dividido em até seis partes com nome e valor, com unidade e fonte com ano.
- [x] O gráfico pode entrar antes ou depois da resposta (como a foto) e, na linha, a pessoa pode responder tocando num ponto da série.
- [x] Leitor de tela recebe os mesmos números em texto; movimento reduzido desenha sem animação.
- [x] Cores das paletas já usadas no tocador; legível em 375 px, sem rolagem horizontal; nenhum texto escuro em SVG.
- [x] `validar-unidade.mjs` confere o campo novo; `LEIAME.md` do tocador documenta; a versão (`?v=`) muda.
- [x] Unidade de amostra com um gráfico de cada tipo, só com números conferidos na fonte (preço médio anual do Brent, EIA, 2010 a 2025; rendimento do refino nos EUA, EIA, 2025), e cartão no índice do laboratório.
- [x] As unidades que já existem tocam como antes; 375 px e 1280 px; console sem erros; `check-data` passa.
- [ ] Cores certas no Samsung Internet com tema escuro: falta o dono abrir no aparelho (versão 2026-12-20a).
- Não testado: leitor de tela real, celular de 320 px no aparelho. Na conferência da orquestradora a amostra foi jogada com um erro de propósito até a tela errada voltar; o placar final foi visto só pela sessão que implementou.
- **Como testar:** laboratório, cartão "Tocador com gráficos", ou `lab/unidade/?u=amostra-graficos&parte=l1`.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/140

### A-98 · Piloto: lição curta e abertura da cena de Ormuz
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 2
- **Feito por:** Opus 5.5 (`dev-m`) na lição 1, com correção da Fable 5.2 (orquestradora); revisão Sonnet 5.5 (`revisor`). PR 135 mesclado em 2026-12-18 (só mexe em `atlas/lab/`).
- **Encerrado em parte, por decisão do dono (2026-12-20).** À pergunta sobre o que falta deste item, respondeu: "ormuz fica para unidade 4, tem coisas ali que vamos precisar ajustar, mas eu curti muito as animações etc... estamos evoluindo". A lição 1 fica publicada como está. A abertura da cena, o número grande da tela 4 e o gráfico da tela 7 não foram feitos e passam para a unidade 4 (ver "Ideias").
O que o dono joga no momento 3 do plano: uma lição curta de 90 segundos e a abertura da cena, 45 segundos, com o roteiro que ele aprovou no momento 1 e a arte da Lia que ele escolheu no momento 2. Fica em `atlas/lab/`.
- [x] Depende de A-97 na main (PR 115 mesclado em 2026-12-16).
- [x] Depende de C-41 na main, com o roteiro aprovado pelo dono (momento 1): PR 119 mesclado em 2026-12-18.
- [x] A arte da Lia e as expressões do Rumo escolhidas pelo dono estão na main (C-47 entregou os três traços e o dono escolheu o traço 1 em 2026-12-18: "Aprova, traço 1"; a arte final é a C-48). A arte final entrou na main em 2026-12-20 (PR 133, C-48, aprovado pelo dono: "Aprova o 133") e a Lia aparece desenhada na lição publicada; o tocador já usa a arte da Lia quando os arquivos existirem (PR 135).
- [x] O plano visual da C-46, com as imagens que o dono escolher, está na main: a lição não pode ser só mapa (retorno de 2026-12-18). O plano entrou na main em 2026-12-18 (PR 127). O dono autorizou o download ("Pode baixar") e as sete imagens de nota mais alta entraram em `atlas/lab/unidade/img/` (A-104, PR 129), e o tocador já sabe mostrá-las (A-105, PR 130, amostra em `?u=ormuz-fotos&parte=fotos`). A lição 1 está montada na ordem do roteiro, com as três fotos dela (PR 135, mesclado em 2026-12-18, pedido do dono: "Monta a lição 1"; `?u=ormuz-brasil&parte=l1`). Faltam o número grande da tela 4 e o gráfico da tela 7, que o tocador ainda não desenha.
- [ ] A lição e a abertura da cena seguem o roteiro aprovado, tela por tela. Lição 1 feita (PR 135: oito telas iguais às do roteiro, conferidas por script; implementação Opus 5.5, revisão Sonnet 5.5). A abertura da cena não foi feita: passou para a unidade 4.
- [x] Som de acerto e de erro, com botão de silenciar. Vale para a lição 1.
- [x] Funciona em 375 px e em 1280 px, com o console sem erros. Vale para a lição 1 (PR 135) e para a Lia com a arte final, conferida no site publicado em 375 px em 2026-12-20.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/135

### A-105 · Tocador: fotos reais com legenda e crédito
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 2
- **Feito por:** Opus 5.5 (`dev-m`); zoom da foto e unidade de amostra, Fable 5.2 (orquestradora); revisão Sonnet 5.5 (`revisor`). PR 130 mesclado em 2026-12-18 (só mexe em `atlas/lab/`).
O dono pediu a amostra em 2026-12-18 ("Faz a amostra"). Campo novo `imagem` na tela (`id`, `quando` "antes" ou "depois", `foco` e `zoom`): a foto é desenhada em canvas por cima do mapa, com legenda e botão de crédito que abre autor, licença, página de origem e alteração. Amostra `unidade/?u=ormuz-fotos&parte=fotos`: sete telas do roteiro aprovado, uma por foto, fora da ordem da lição.
- [x] As sete telas tocam até o fim, com a foto certa no momento certo.
- [x] Legenda e crédito sobre a foto; a folha mostra crédito completo, licença com link, página de origem e alteração.
- [x] Tela errada não mostra a foto que entra depois da resposta; imagem que não carrega deixa a tela só com o mapa.
- [x] A foto do posto foi aproximada (`zoom` 1,45) para a placa com os preços de 2011 ficar de fora.
- [x] O roteiro aprovado (`codex/entregas/C-41-quadros.json`, 54 telas) valida no tocador: `fatos.json` regenerado com os fatos da C-41.
- [x] A amostra antiga toca como antes; 375 px e 1280 px sem rolagem horizontal; console sem erros; validador e `check-data` passam.
- [ ] Cores e fotos certas no Samsung Internet com tema escuro: falta o dono abrir no aparelho (versão 2026-12-18c).
- Não testado: leitor de tela, movimento reduzido, fluidez no celular.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/130

### A-104 · Imagens reais da unidade de Ormuz
- **Porte:** P · **Modelo:** Fable 5.2 · **Meta:** Jogo 2
- **Feito por:** Fable 5.2 (orquestradora), com as fichas da C-46 do Codex; revisão Opus 5.5 (`revisor`). PR 129 mesclado em 2026-12-18 (só mexe em `atlas/lab/`).
As sete fotos e imagens de satélite que o plano visual da C-46 pede, baixadas com a autorização do dono ("Pode baixar", 2026-12-18), reduzidas para no máximo 1280 px e guardadas em `atlas/lab/unidade/img/` com `creditos.json` (legenda, crédito, licença, origem e SHA-256) e `LEIAME.md` (regras de uso).
- [x] As sete autorizadas e só elas: Ormuz (MODIS, 2020), petroleiro no Iraque (2009), Singapura à noite (2024), sul da África (2019), refinaria de Cubatão (2014), BR-135 (2012) e posto em Bananal (2011).
- [x] Download com o número de bytes igual ao da ficha da C-46 nas sete.
- [x] JPEG válido, no máximo 1280 px, proporção mantida, sem metadados; 1,1 MB no total.
- [x] Legenda, crédito, licença, endereço e data iguais aos da ficha, conferidos por script.
- [x] As sete carregam no navegador com as medidas do `creditos.json`; console sem erros; `check-data` passa.
- Fica para a montagem (A-98): enquadramento em 375 px e 1280 px; link do crédito do petroleiro para a página conferida em dvidshub.net (o texto de atribuição do DVIDS escreve dvidshub.site); a foto do posto só com a legenda à vista (preços de 2011 na placa).

### A-103 · Laboratório: animações desenhadas em canvas e versão nos arquivos
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 2
O dono reabriu o laboratório depois da A-102 e disse, em 2026-12-18: "ainda tá do mesmo jeito, da mesma tela que eu mandei". As telas que ele tinha mandado são das páginas de animação, que ainda desenhavam em SVG, e o site deixa o navegador guardar os arquivos por dez minutos ou mais sem nada dizer qual versão abriu.
- [x] Nas cinco páginas de animação todo o desenho sai de canvas; nenhum SVG nas páginas.
- [x] No Chrome cada animação fica igual à de antes (comparadas com a versão publicada, no fim e no meio do movimento).
- [x] Medição de quadros por segundo, textos de estado, "De novo" e a lista de passos da onda continuam funcionando.
- [x] Na onda, o nome "Ormuz" não fica mais debaixo do selo "Simulação".
- [x] As páginas do laboratório carregam CSS e JavaScript com a versão no endereço e mostram "versão 2026-12-18b" (no tocador, só na tela inicial).
- [x] Em 360 e 1280 px, sem rolagem nova, console sem erros, 60 quadros por segundo no computador nas cinco.
- [x] Cores certas no Samsung Internet com tema escuro: o dono confirmou no aparelho em 2026-12-18 ("Ficou certo", à pergunta sobre as animações com a versão 2026-12-18b no alto).
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/128
- **Resumo:** As cinco animações passam a ser desenhadas do jeito que o navegador da Samsung não repinta, e cada página do laboratório mostra qual versão abriu.
- **Como testar:** Abrir https://adrianoneves-coder.github.io/atlas-geopolitico/lab/ no celular, tocar em "Protótipos de animação" e conferir no alto "versão 2026-12-18b"; abrir a onda, o fluxo e os navios e olhar a terra escura e os nomes legíveis.
- **Feito por:** Claude Opus 5.5 (dev-m); a orquestradora (Claude Fable 5.2) refez a pintura da terra, que deixava a onda em 41 quadros por segundo, e moveu o texto de versão para o alto; revisão de Claude Sonnet 5.5 (revisor), sem defeito que impeça.
- **Não testado:** o Samsung Internet e a fluidez no celular; movimento reduzido no navegador. Os botões principais têm letra escura sobre fundo claro em HTML, caso que o teste de cores não cobriu.
- **Mesclado:** PR 128 em 2026-12-18 pela orquestradora, sem esperar o dono, porque só mexe em `atlas/lab/` (regra "Laboratório" do plano aprovado).

### A-102 · Laboratório: mapa do tocador desenhado em canvas
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 2
O dono mandou a captura da página de teste (A-101) no Samsung Internet 31 com tema escuro, em 2026-12-18: só o desenho em canvas sai com as cores certas; SVG com cores sólidas, SVG "só escuro" e SVG como imagem saem errados; o degradê salva o contorno do nome e deixa a terra quase preta; nome em HTML com fundo escuro sai certo; e não dá para detectar o problema por código. O mapa do tocador troca as duas camadas de SVG por dois canvas.
- [x] Todo o desenho do mapa (oceano, terra, país aceso, contornos, rotas, lugar fechado, pontos, nomes, número, notas) sai de canvas; nenhum SVG pinta o mapa.
- [x] No Chrome as telas da amostra ficam iguais às de antes: seis telas comparadas com a versão publicada.
- [x] Voo de câmera, troca entre contorno leve e detalhado, rota animada, país aceso, lugar fechado, número e nomes de fundo continuam funcionando; a lição roda até a revisão final.
- [x] Pontos de tocar continuam botões HTML, alinhados com o desenho, inclusive depois de redimensionar.
- [x] Funciona em 300, 360 e 1280 px, com o console sem erros.
- [ ] Cores certas no Samsung Internet com tema escuro: só o dono confirma, no aparelho.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/126
- **Resumo:** O mapa do tocador passa a ser desenhado de um jeito que o navegador da Samsung com tema escuro não repinta. No computador a aparência é a mesma de antes.
- **Como testar:** Abrir https://adrianoneves-coder.github.io/atlas-geopolitico/lab/ no celular, tocar em "Tocador de unidades" e jogar "A porta do Golfo". Conferir a terra escura, os nomes legíveis e dizer se ficou mais leve ou mais travado.
- **Feito por:** Claude Opus 5.5 (dev-m), com um ajuste da orquestradora (Claude Fable 5.2); revisão de Claude Sonnet 5.5 (revisor), sem defeito que impeça, com um ajuste de acessibilidade aplicado.
- **Não testado:** o Samsung Internet e a fluidez no celular. Telas de densidade 3 usam densidade 2 (letras um pouco menos nítidas). As páginas de `atlas/lab/animacoes/` continuam em SVG e continuam erradas nesse navegador: a correção vem quando cada movimento for para o tocador (ver "Ideias").
- **Mesclado:** PR 126 em 2026-12-18 pela orquestradora, sem esperar o dono, porque só mexe em `atlas/lab/` (regra "Laboratório" do plano aprovado).

### A-101 · Laboratório: teste de cores para o Android
- **Porte:** P · **Modelo:** Sonnet 5.5 · **Meta:** Jogo 2
O dono testou as animações no celular (retorno de 2026-12-18, com três capturas): "Ficou zuado o design e as cores no Android". No Samsung Internet com tema escuro, a terra do mapa sai cinza-clara e os nomes viram um borrão branco, o mesmo defeito que ele tinha visto nas letras do mapa do tocador. As páginas já se declaram escuras; o navegador repinta mesmo assim as cores escuras das formas e dos textos do SVG, e deixa certos os selos em HTML. Não há esse navegador no computador de desenvolvimento: esta página serve para ele mandar uma captura e mostrar qual técnica escapa.
- [x] `atlas/lab/cores/` desenha o mesmo pedaço de mapa de seis jeitos: SVG de hoje (controle), SVG "só escuro", SVG com as cores escuras por degradê, canvas, SVG como imagem e nome em HTML.
- [x] Página única, sem dependência e sem rede; mostra só o nome e a versão do navegador.
- [x] Cabe sem rolar em 360 × 640 px; em 1280 px fica numa coluna de 520 px. Console sem erros.
- [x] Entrada "Teste de cores" na página do laboratório.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/124
- **Resumo:** O laboratório ganha uma página que desenha o mesmo mapa de seis jeitos, para achar qual aparece com as cores certas no navegador da Samsung com tema escuro.
- **Como testar:** Abrir https://adrianoneves-coder.github.io/atlas-geopolitico/lab/cores/ no celular e mandar uma captura da tela inteira. Certo é: terra azul-escura, nome com letras claras e contorno escuro.
- **Feito por:** Claude Sonnet 5.5 (dev-p), com dois ajustes da orquestradora (Claude Fable 5.2); revisão de Claude Opus 5.5 (revisor), sem defeito que impeça.
- **Não testado:** o Samsung Internet, que é o objetivo. A linha "Escurecimento forçado" pode dizer "sem sinal pelo estilo" com o problema acontecendo; quem decide é a aparência das seis variantes.
- **Mesclado:** PR 124 em 2026-12-18 pela orquestradora, sem esperar o dono, porque só mexe em `atlas/lab/` (regra "Laboratório" do plano aprovado). A correção do tocador e das animações é o próximo passo, com a técnica que a captura dele mostrar.

### A-100 · Laboratório: contorno detalhado dos países no mapa
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 2
O dono achou que o desenho do mapa pode melhorar (retorno de 2026-12-16) e autorizou baixar o contorno mais detalhado ("Pode baixar", à pergunta sobre o arquivo `countries-50m.json` do world-atlas 2.0.2, cerca de 0,75 MB). O arquivo fica em `atlas/lab/vendor/`, só para o laboratório. Como ele tem dez vezes mais pontos que o atual, entra só de perto, para não pesar no celular.
- [x] De perto, o mapa usa o contorno detalhado (o Golfo Pérsico deixa de ficar quadrado e o Bahrein aparece); no mapa do mundo, continua o leve. A troca não deixa buraco nem faz país piscar.
- [x] País aceso, lugar fechado, rotas, nomes e pontos de tocar continuam nos mesmos lugares.
- [x] O contorno detalhado carrega depois que a primeira tela já apareceu; se não carregar, o tocador segue com o leve, sem erro.
- [x] `atlas/lab/vendor/LEIAME.md` registra pacote, versão, licença, origem, data, tamanho e SHA-256 do arquivo.
- [x] Funciona em 360 px e em 1280 px, com o console sem erros.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/118
- **Resumo:** No laboratório, o mapa usa um contorno mais detalhado quando a câmera está de perto: o Golfo Pérsico ganhou o litoral de verdade e o Bahrein aparece. No mapa do mundo e nas vistas abertas continua o contorno leve.
- **Como testar:** Abrir https://adrianoneves-coder.github.io/atlas-geopolitico/lab/ no celular, tocar em "Tocador de unidades" e jogar "A porta do Golfo". Olhar o litoral do Golfo na primeira pergunta e o Bahrein, ao lado do Catar, na tela "Estreito aberto / Estreito fechado".
- **Feito por:** Claude Opus 5.5 (dev-m), com ajustes da orquestradora (Claude Fable 5.2); revisão de Claude Sonnet 5.5 (revisor), que pediu o limiar mais baixo (de 25° para 17°, com folga para não ficar trocando), o contorno leve durante o voo da câmera e a montagem um polígono por vez; conferência no navegador em 300, 360 e 1280 px de largura.
- **Não testado:** celular de verdade (a fluidez no Android só se confirma no aparelho do dono). Em 300 px de largura a tela do estreito desenha até 15 mil pontos, mais que o mapa do mundo (uns 10 mil): se pesar, o limiar é uma constante. O Bahrein tem uns 4 px de largura em 360 px.
- **Mesclado:** PR 118 em 2026-12-16 pela orquestradora, sem esperar o dono, porque só mexe em atlas/lab/ (regra "Laboratório" do plano aprovado). O download do arquivo foi autorizado por ele ("Pode baixar").

### A-99 · Laboratório: abertura da unidade, nomes no mapa e tela de fato real
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 2
Ajustes do tocador pedidos pelo dono em 2026-12-16, depois de jogar a amostra (retorno no topo deste arquivo). Fica em `atlas/lab/`; o roteiro de verdade continua sendo o da C-41.
- [x] Cada parte começa com uma tela de abertura: a pergunta da unidade, o nome da lição e o que ela investiga, com o mapa e o botão "Começar". Não conta no progresso nem no placar.
- [x] O mapa aceita nomes (`mapa.nomes`): países, passagens e mares, sem um nome cobrir outro nem cobrir um ponto de tocar. Os pontos candidatos de `tocar-no-mapa` continuam sem nome até a resposta.
- [x] Tipo de tela novo, `aconteceu`: cartão de fato real com a data, uma frase curta e a fonte, seguido de uma pergunta de escolha sobre a consequência. O erro volta no fim, como nas outras.
- [x] A amostra de Ormuz usa os três: abre com a pergunta da unidade, mostra nomes em todas as telas, a primeira pergunta não usa nome que o mapa ainda não mostrou ("Golfo Pérsico" por extenso) e há pelo menos uma tela `aconteceu` com fato que já tem fonte.
- [x] `validar-unidade.mjs` e o `LEIAME.md` do tocador cobrem os campos novos, e a amostra valida com "OK: nenhum erro".
- [x] Funciona em 375 px e em 1280 px, com o console sem erros.
- [x] Acréscimo (defeito visto pelo dono num Android em 2026-12-16): em 360 px de largura os nomes do mapa ficavam uns por cima dos outros e o mapa travava. Todos os rótulos passam por uma colocação só, sem sobreposição; o mapa cede altura quando o conteúdo não cabe; países fora da vista não são desenhados durante o movimento.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/116
- **Resumo:** Cada lição do laboratório abre com a pergunta da unidade e o que ela investiga, o mapa ganhou nomes de países e mares, há a tela "Aconteceu" (fato real com data e fonte, seguido de pergunta) e os nomes do mapa não se atropelam mais no celular.
- **Como testar:** Abrir https://adrianoneves-coder.github.io/atlas-geopolitico/lab/ no celular, tocar em "Tocador de unidades" e jogar "A porta do Golfo". Conferir a abertura, os nomes no mapa, "Ormuz (fechado)" ao lado do "x", o cartão "Aconteceu · Março de 2021" e "89% para a Ásia" sem encostar em "Estreito de Malaca".
- **Feito por:** Claude Opus 5.5 (dev-m), com ajustes da orquestradora (Claude Fable 5.2); revisão de Claude Sonnet 5.5 (revisor); conferência no navegador em 300, 360, 375 e 1280 px de largura.
- **Não testado:** celular de verdade (a fluidez no Android só se confirma no aparelho do dono); animações em movimento, fora uma amostragem do voo da câmera; leitor de tela e som. Em 300 px de largura a abertura e a tela "Aconteceu" ainda rolam um pouco.
- **Mesclado:** PR 116 em 2026-12-16 pela orquestradora, sem esperar o dono, porque só mexe em atlas/lab/ (regra "Laboratório" do plano aprovado).

### A-97 · Laboratório: motor da unidade com caixas cinzas
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 2
Primeira peça do plano aprovado em 2026-12-16. Um tocador de unidades em `atlas/lab/`, separado do jogo que está no ar: a unidade inteira (lições, cena, falas, exercícios) vem de um arquivo de dados, para o Codex escrever unidades novas sem mexer em código. A arte ainda não existe: caixas cinzas no lugar dos personagens e do cenário. Não altera `atlas/jogo/`, `atlas/js/` nem `atlas/css/`.
- [x] `atlas/lab/index.html` lista os protótipos, diz que é um laboratório, pede aos buscadores para não indexar e não tem link a partir do Atlas nem do jogo.
- [x] `atlas/lab/unidade/` toca uma unidade descrita num arquivo JSON; trocar o conteúdo não exige mexer em código.
- [x] Tipos de tela: fala de personagem (até 140 caracteres), tocar no mapa, escolha (2 a 4 opções), ordenar, palpite com revelação, animação no mapa, comparar dois estados e conclusão. Nas lições, nenhuma tela é só de leitura.
- [x] Toda fala e toda pergunta têm no mapa o lugar de que falam.
- [x] O que a pessoa errou volta no fim da lição.
- [x] Unidade de amostra sobre Ormuz: uma lição curta e a abertura de uma cena, só com fatos de `codex/entregas/C-34-fatos.json`, com fonte e ano ao alcance de um toque.
- [x] Número simulado aparece com o selo "simulação" e a premissa.
- [x] Um arquivo curto explica o formato do JSON da unidade, para o Codex escrever no mesmo formato.
- [x] Funciona com toque e com teclado, em 375 px e em 1280 px, com o console sem erros.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/115
- **Resumo:** Laboratório separado do jogo que está no ar, com um tocador de unidades no formato novo (lições curtas de exercícios no mapa e cena com personagens) lido de um arquivo de dados, e uma amostra sobre Ormuz.
- **Como testar:** Abrir https://adrianoneves-coder.github.io/atlas-geopolitico/lab/ no celular, tocar em "Tocador de unidades" e jogar "A porta do Golfo" e "Cena · abertura B". O conteúdo é amostra para provar o motor; o roteiro de verdade é o da C-41.
- **Feito por:** Claude Opus 5.5 (dev-m), com ajustes da orquestradora (Claude Fable 5.2); revisão de Claude Sonnet 5.5 (revisor), duas passadas; conferência no navegador pela orquestradora (375 × 812, 375 × 667 e 1280 × 720)
- **Não testado:** celular de verdade; as animações em movimento (conferido só o estado final de cada tela); leitor de tela e som.
- **Mesclado:** PR 115 em 2026-12-16 pela orquestradora, sem esperar o dono, porque só mexe em `atlas/lab/` (plano aprovado em 2026-12-16). O dono avalia jogando.

### A-96 · Central de Projetos por etapas
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 2
O dono não consegue acompanhar o projeto pela Central. Refazer o topo da página em volta das cinco etapas combinadas em 2026-12-16.
- [x] O topo mostra as cinco etapas, qual é a atual e o que falta nela, em linguagem de quem usa o produto.
- [x] Logo abaixo: o que o dono decide agora (PR para aprovar, pergunta para responder) e onde testar (o jogo publicado, o Atlas e, quando houver, o endereço da missão modelo).
- [x] O que existe hoje (fila, entregas, conversa entre os agentes) continua na página, abaixo, recolhido.
- [x] Dá para ler no celular, em 375 px, sem rolar de lado.
- [x] Antes de mudar a página, a versão publicada foi lida, porque o texto pode ter sido editado por lá.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/112
- **Resumo:** O topo da Central passa a mostrar as cinco etapas até vender, a atual e o que falta nela; logo abaixo, o que o dono decide agora e onde testar; o resto fica recolhido no fim.
- **Como testar:** Pelas capturas enviadas no chat. A página nova só é publicada na Central depois da aprovação; aí é abrir https://claude.ai/artifact/QTa3fJL7KrDSa7aFZvAc4t no celular.
- **Feito por:** Claude Opus 5.5 (dev-m), com ajustes da orquestradora (Claude Fable 5.2); revisão de Claude Sonnet 5.5 (revisor); conferência numa prévia local pela orquestradora (375 × 812 e 1280 × 720)
- **Aprovada em:** 2026-12-16
- **Mesclado:** PR 112 mesclado em 2026-12-16 pelo dono, no GitHub

### A-95 · Jogo: missão modelo (o caminho até a Ásia refeito)
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 2
Uma missão de exemplo, aberta por endereço próprio e fora da trilha, para o dono jogar e dizer se o formato serve. É a missão 3 com o que ele pediu depois de jogar a etapa 1. As cinco missões da trilha não mudam.
- [x] Som de acerto, de erro e de fim de missão, feito no próprio navegador (sem arquivo de áudio), com botão de silenciar à vista e a escolha guardada no aparelho.
- [x] Toda história e toda explicação da missão modelo marcam no globo o lugar de que falam, com o nome escrito ao lado: Malaca, Singapura, Sunda e Lombok aparecem no lugar certo. As posições vêm de fonte pública, registrada no arquivo.
- [x] O cartão da história e o da explicação trazem um mapinha da região, com contorno de verdade, os lugares nomeados e as rotas (a de Malaca cheia, os desvios por Sunda e Lombok tracejados). Tocar no mapinha amplia.
- [x] Uma história mostra o estreito de perto, com uma foto de uso livre, legenda em português e o crédito da imagem.
- [x] Nenhum fato novo: os textos e os números são os da missão 3, já conferidos nas fontes. O verificador das missões continua passando.
- [x] A missão modelo abre por endereço próprio, não aparece na trilha, não conta para a sequência nem para o passaporte, e as missões 1 a 5 jogam como antes (com som).
- [x] Conferido em 375 × 812 e em 1280 × 720, por toque e por teclado. A página atual do Atlas continua igual.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/111
- **Resumo:** Missão de exemplo fora da trilha, com som, lugares nomeados no globo, mapinha detalhado na explicação e uma foto de perto de Singapura (NASA); as cinco missões da trilha não mudam.
- **Como testar:** Depois do merge, abrir https://adrianoneves-coder.github.io/atlas-geopolitico/jogo/#missao=modelo-malaca no celular e jogar os sete passos (ou Trilhas, seção "Em teste"). Antes do merge, pelas capturas enviadas no chat e pelo PR.
- **Feito por:** Claude Opus 5.5 (dev-m), em duas rodadas, com ajustes de estilo da orquestradora (Claude Fable 5.2); revisão de Claude Sonnet 5.5 (revisor); conferência no navegador pela orquestradora (375 × 812 e 1280 × 720)
- **Aprovada em:** 2026-12-16
- **Mesclado:** PR 111 mesclado em 2026-12-16, aprovado pelo dono no chat ("Aprova A-95")

### A-93 · Jogo: fim de trilha
- **Porte:** P · **Modelo:** Sonnet 5.5 · **Meta:** Jogo 1
A tela que aparece ao terminar a missão 5, com as próximas trilhas fechadas e o botão "Quero a próxima trilha".
- [x] Depende de A-92 na main.
- [x] Depende de A-90 na main.
- [x] Terminar a missão 5 abre a conclusão da trilha, com o que a pessoa fez e as próximas trilhas (Guerra Fria, China, Brasil no mundo) mostradas como fechadas e em preparo.
- [x] "Quero a próxima trilha" diz a verdade: as próximas trilhas ainda não existem e não estão à venda. O toque fica guardado só no aparelho e nada é enviado. Nenhuma tela de pagamento ou de cadastro.
- [x] Conferido em 375 × 812 e em 1280 × 720, por toque e por teclado.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/108
- **Resumo:** Tela de conclusão da trilha depois da missão 5: o que a pessoa fez, as próximas trilhas (Guerra Fria, China, Brasil no mundo) fechadas e em preparo, e o botão "Quero a próxima trilha", guardado só no aparelho. Nenhum pedido de rede, pagamento ou cadastro.
- **Como testar:** No preview: com as quatro primeiras missões feitas, jogar a missão 5 e tocar em "Ver a conclusão da trilha"; ou abrir /jogo/#trilha=petroleo. `node atlas/tools/testar-jogo-fim-de-trilha.mjs` roda os testes.
- **Feito por:** Claude Sonnet 5.5 (dev-p), com ajustes da orquestradora (Claude Fable 5.2); revisão do Claude Opus 5.5 (revisor): nenhum defeito que bloqueasse, dois casos de borda corrigidos
- **Mesclado:** PR 108 mesclado em 2026-12-16 pela orquestradora (exceção do jogo)

### A-92 · Jogo: trilha 1 completa, missões 2 a 5
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 1
As quatro missões que faltam em "Petróleo e gargalos": A porta do Golfo, O caminho até a Ásia, O atalho e a volta, E o Brasil?
- [x] Depende de A-91 na main.
- [x] Depende de C-34 na main.
- [x] Cada missão tem 2 ou 3 passos de história e 4 a 6 desafios, e a trilha usa os cinco tipos de desafio. A ressalva da trilha aparece: o mapa mostra quem produz e quem consome, não o caminho de cada carga.
- [x] Fato que não está nos dados (rota de navio, parte do petróleo que passa num estreito, fechamento de canal) só entra com fonte pública aberta, registrada no roteiro com endereço e data de leitura. A orquestradora abre cada uma no navegador antes de mesclar. Sem fonte, a frase sai.
- [x] O verificador das missões passa. A aba Trilhas mostra as cinco missões na ordem, com feita, próxima e fechada.
- [x] As quatro missões jogadas do começo ao fim em 375 × 812, e a trilha inteira conferida em 1280 × 720.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/107
- **Resumo:** A trilha Petróleo e gargalos fica completa: missões 2 a 5 (A porta do Golfo, O caminho até a Ásia, O atalho e a volta, E o Brasil?), com as respostas calculadas nos dados e os fatos externos com fonte aberta. Trilhas mostra as cinco como concluída, próxima ou fechada.
- **Como testar:** No preview: /jogo/#trilhas com o progresso apagado; jogar as missões na ordem (as respostas certas estão no PR 107). `node atlas/tools/check-missoes.mjs --respostas` mostra a resposta calculada de cada desafio.
- **Feito por:** Claude Opus 5.5 (dev-m), com ajustes da orquestradora (Claude Fable 5.2), que abriu todas as fontes no navegador; revisão do Claude Sonnet 5.5 (revisor): nenhum defeito que bloqueasse, seis pontos menores corrigidos
- **Mesclado:** PR 107 mesclado em 2026-12-16 pela orquestradora (exceção do jogo)

### A-94 · Jogo: guia, visual definitivo e abertura
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 1
Aplicar na página do jogo o guia de estilo e o personagem-guia da C-32 e ligar a abertura da C-33 à primeira visita.
- **Decisão do dono (2026-12-15):** o guia é o tucano Rumo ("tucano rumo, manda bala ai"). As imagens já estão em `atlas/jogo/img/`.
- [x] Depende de C-32 na main.
- [x] Depende de C-33 na main.
- [x] Depende de A-88 na main.
- [x] A página usa a paleta e os componentes do guia de estilo, com o contraste conferido. O guia aparece nas explicações dos desafios e no fim da missão.
- [x] Primeira visita: a abertura toca, dá para pular, e em seguida vem a missão 1, sem cadastro e sem tela de escolha. Na segunda visita ela não repete. Com redução de movimento, vem a versão parada. Som desligado até a pessoa ligar.
- [x] Conferido em 375 × 812 e em 1280 × 720, sem erro no console, com a missão 1 e o país do dia funcionando como antes.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/101
- **Resumo:** O jogo ganha o visual do guia de estilo e o guia Rumo: abertura na primeira visita (dá para pular, depois vem a missão 1, não repete), Rumo no resultado dos desafios e no fim da missão. A marca da primeira visita fica na chave atlas.jogo.
- **Como testar:** No preview: /jogo/ em janela anônima (ou depois de "Apagar meu progresso"): a abertura toca e leva à missão 1; voltar e recarregar não a reabrem. Jogar a missão 1 errando um desafio mostra o Rumo no acerto, no erro e no fim.
- **Feito por:** Claude Opus 5.5 (dev-m), com ajustes da orquestradora (Claude Fable 5.2); revisão do Claude Sonnet 5.5 (revisor): nenhum defeito que bloqueasse, dois casos de borda corrigidos
- **Mesclado:** PR 101 mesclado em 2026-12-15 pela orquestradora (exceção do jogo)

### A-91 · Jogo: ligar origem e destino e certo ou errado no mapa
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 1
Os dois tipos de desafio que faltam, no motor da A-88.
- [x] Depende de A-88 na main.
- [x] Ligar origem e destino: a pessoa toca os pontos na ordem do caminho, o jogo desenha a linha, dá para desfazer o último ponto, e ordem errada mostra a explicação. A sequência certa é um fato de geografia registrado no roteiro com fonte pública, endereço e data de leitura.
- [x] Certo ou errado no mapa: uma afirmação, com a camada ligada como pista, e a resposta calculada dos dados.
- [x] O verificador das missões cobre os dois tipos, com um roteiro quebrado de teste para cada um.
- [x] Os dois tipos jogados em 375 × 812 e em 1280 × 720, por toque e por teclado, com acerto e erro em texto e ícone.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/99
- **Resumo:** O motor de missão ganha os dois tipos de desafio que faltavam: ligar origem e destino (pontos tocados na ordem, linha no globo, desfazer, fonte obrigatória) e certo ou errado no mapa (frase decidida pelos dados, com camada de pista). O verificador cobre os dois. Nenhuma missão publicada muda.
- **Como testar:** No preview: /jogo/#missao=demo-tipos (roteiro de demonstração, só em localhost). Rota certa: Ormuz, Bab el-Mandeb, Suez. Afirmações: Errado, Certo, Errado. `node atlas/tools/testar-jogo-missoes.mjs` roda os testes.
- **Feito por:** Claude Opus 5.5 (dev-m), com ajustes da orquestradora (Claude Fable 5.2); revisão do Claude Sonnet 5.5 (revisor): nenhum defeito que bloqueasse, três pontos menores tratados
- **Mesclado:** PR 99 mesclado em 2026-12-15 pela orquestradora (exceção do jogo)

### A-90 · Jogo: sequência, passaporte e revisão
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 1
O progresso de quem joga, guardado no aparelho: dias seguidos, carimbos por país e os erros que voltam.
- [x] Depende de A-88 na main.
- [x] Depende de A-89 na main.
- [x] Sequência: dias seguidos com o país do dia ou uma missão feita, mostrada em Hoje. Com o relógio simulado: o dia seguinte soma, pular um dia zera, duas atividades no mesmo dia contam uma.
- [x] Passaporte: o país ganha carimbo quando a pessoa acerta o país do dia ou um número de desafios sobre ele, e a tela diz qual é esse número. A aba Passaporte mostra os carimbos por região, com a contagem.
- [x] Revisão: desafio errado volta no fim da missão e de novo no dia seguinte, em Hoje, e sai da lista quando a pessoa acerta.
- [x] A tela diz que tudo fica só neste aparelho. "Apagar meu progresso" pede confirmação em dois passos e remove só a chave `atlas.jogo`. Dado inválido e gravação negada dão aviso, sem quebrar.
- [x] Fechar e reabrir o navegador mantém sequência, passaporte e revisão, e Hoje mostra a próxima missão a fazer.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/96
- **Resumo:** O jogo passa a guardar o progresso no aparelho: dias seguidos em Hoje, carimbo por país no Passaporte (país do dia ou 2 desafios acertados de primeira), revisão dos erros a partir do dia seguinte, próxima missão em Hoje e "Apagar meu progresso" em dois passos. Duas abas abertas não se sobrescrevem mais.
- **Como testar:** No preview, com o relógio simulado (só em localhost): /jogo/?relogio=2026-12-15T12:00:00-03:00#hoje, jogar o país do dia e a missão 1 errando um desafio; depois ?relogio=2026-12-16T12:00:00-03:00#hoje para ver o aviso da sequência e o cartão Revisão; ?relogio=2026-12-19... zera. Aba Passaporte: carimbos por região e "Apagar meu progresso". `node atlas/tools/testar-jogo-progresso.mjs` roda os testes.
- **Feito por:** Claude Opus 5.5 (dev-m), com correções da orquestradora (Claude Fable 5.2); revisão do Claude Sonnet 5.5 (revisor): nenhum defeito que bloqueasse, dois menores sobre duas abas abertas, corrigidos
- **Mesclado:** PR 96 mesclado em 2026-12-15 pela orquestradora (exceção do jogo)

### A-89 · Jogo: país do dia
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 1
Um país por dia, igual para todos, com seis pistas tiradas dos dados, resposta no globo ou pela busca e imagem do resultado para compartilhar. Fica na aba Hoje.
- [x] Depende de A-87 na main.
- [x] O país sai da data no horário de Brasília, sem servidor: o mesmo em dois aparelhos, muda à meia-noite, e só entram países que têm as seis pistas nos dados. Conferir três datas fixas e a virada do dia com o relógio simulado.
- [x] Seis pistas, da mais difícil à mais fácil: o que mais exporta; regime político e blocos; faixa de população e de renda por pessoa; região do mundo; contorno do país; bandeira. Bandeira que não carrega não trava o jogo: a pista avisa e o jogo segue.
- [x] Responder tocando no globo (com confirmação) ou pela busca. A cada erro abre a pista seguinte e o jogo diz a distância e a direção até o país certo. São seis tentativas.
- [x] No fim: explicação curta do país, com os números e a fonte a um toque, link para o perfil em Explorar e uma imagem do resultado que mostra as tentativas sem revelar a resposta, para compartilhar ou baixar.
- [x] Recarregar no meio do dia mantém as tentativas; abrir de novo no mesmo dia mostra o resultado, não um jogo novo. Tudo em 375 × 812 e em 1280 × 720, por toque e por teclado.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/95
- **Resumo:** A aba Hoje do jogo ganha o país do dia: um país por dia pela data de Brasília, seis pistas tiradas dos dados, seis tentativas no globo ou pela busca, distância e direção a cada erro e imagem do resultado para compartilhar sem revelar a resposta. Entram 140 dos 173 países.
- **Como testar:** Abrir atlas/jogo/ e tocar em "Jogar" no cartão País do dia; errar algumas vezes, recarregar no meio e terminar; baixar a imagem. Relógio simulado só em localhost: /jogo/?relogio=2026-12-16T23:59:45-03:00#dia. `node atlas/tools/testar-jogo-dia.mjs` roda os testes.
- **Feito por:** Claude Opus 5.5 (dev-m), com correções da orquestradora (Claude Fable 5.2); revisão do Claude Sonnet 5.5 (revisor): um defeito que bloqueava (um "0" solto nas pistas de contorno e bandeira) e três menores, todos corrigidos
- **Mesclado:** PR 95 mesclado em 2026-12-15 pela orquestradora (exceção do jogo)

### A-88 · Jogo: motor de missão, três desafios e a missão 1
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** Jogo 1
Formato de roteiro em `atlas/jogo/missoes/` (passos de história e desafios, cada desafio com a regra da resposta), o motor que toca a missão no globo e os três primeiros tipos de desafio: tocar no país, tocar no ponto e maior ou menor. Missão 1 da trilha 1, "Quem tem e quem precisa". Verificador `atlas/tools/check-missoes.mjs`, chamado pelo `check-data.mjs`.
- [x] Depende de A-87 na main.
- [x] Jogar a missão 1 do começo ao fim em 375 × 812 e em 1280 × 720, por toque e por teclado: 2 ou 3 passos de história e 4 a 6 desafios, cerca de 3 minutos. Acerto e erro aparecem com texto e ícone, não só com cor. Errar mostra a explicação e o desafio volta no fim. A missão fecha com o que a pessoa aprendeu, uma ressalva e o convite para a próxima.
- [x] Toda resposta é calculada em `data.js` a partir da regra do roteiro; nenhuma é digitada. "De onde vem isso?" mostra a fonte e o ano de cada número usado no desafio. Texto com número usa o valor atual dos dados.
- [x] `node atlas/tools/check-missoes.mjs` confere o formato, os países e os marcadores citados, exige pelo menos uma resposta certa e uma errada por desafio e fonte com ano em todo dado, e falha com mensagem clara num roteiro quebrado de teste. `check-data.mjs` passa a chamá-lo.
- [x] Sair no meio e voltar não quebra a página; roteiro que não carrega mostra aviso e volta para Hoje. `data.js` e a página atual não mudam.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/94
- **Resumo:** O jogo ganha a primeira missão, "Quem tem e quem precisa": duas telas de história e cinco desafios no globo (tocar no país, tocar no ponto e comparar dois países), com explicação, fonte de cada número e revisão dos erros no fim.
- **Como testar:** Abrir atlas/jogo/ e tocar em "Começar"; jogar até o fim errando uma ou duas vezes; abrir "De onde vem isso?"; repetir só com o teclado; sair no meio e usar voltar e avançar. `node atlas/tools/check-missoes.mjs --respostas` imprime as respostas calculadas.
- **Feito por:** Claude Fable 5.2 (dev-m, com o modelo trocado), com correções da orquestradora; revisão do Claude Opus 5.5 (revisor): a missão foi reescrita com dado recente (saldo de combustíveis) porque a conta "produz mais do que consome" usava produção de 2016 em 42 países. Segunda passada do Opus sem defeito que bloqueie (corrigida a trava de toque duplo). Revisão do Codex (P-0021): três achados corrigidos (os dois anos do saldo quando a participação e o total são de anos diferentes, o nome da categoria da fonte e o caso de saldo zero).
- **Mesclado:** PR 94 mesclado em 2026-12-15 pela orquestradora (exceção do jogo, com a revisão do Codex respondida)

### A-87 · Jogo: página separada com abas e globo
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** Jogo 1
Criar `atlas/jogo/` (página, estilos e código próprios) com o mesmo globo e os dados de `data.js`, seguindo o contrato de `docs/jogo-etapa-1.md`. Quatro abas: Hoje, Trilhas, Passaporte e Explorar. Tocar num país mostra o nome e pede confirmação: é a base de todos os desafios. Inclui o módulo que lê e grava o estado do jogo no aparelho (chave `atlas.jogo`).
- [x] Abrir `atlas/jogo/` em 1280 × 720 e em 375 × 812: globo com os países, barra de abas (embaixo no celular), sem rolagem lateral e sem erro no console. Hoje, Trilhas e Passaporte trocam de tela sem recarregar e a aba fica no endereço; Explorar abre a página atual do Atlas.
- [x] Tocar ou clicar num país destaca o país e mostra o nome com "Confirmar" e "Cancelar". País pequeno (Catar, Singapura, Bahrein) é selecionável no celular: o toque pega o país mais próximo dentro de uma folga, e a busca por nome, com o módulo `AtlasBusca`, chega ao mesmo resultado. O teclado alcança tudo o que o toque alcança.
- [x] O código deixa pronto para os próximos itens: selecionar país com confirmação, mostrar e tocar marcadores (os gargalos de `data.js`), levar a câmera a um país ou ponto e pintar países por uma regra. Com redução de movimento, a câmera troca sem voar e nada gira sozinho.
- [x] O estado do jogo fica numa chave só, `atlas.jogo`, com JSON versionado e validado na leitura e na gravação: dado inválido é ignorado com aviso, e gravação negada não quebra a página.
- [x] Enquanto o conteúdo não chega, cada aba diz o que vai ter ali, sem botão que não funciona. `atlas/index.html`, `atlas/js/app.js`, `atlas/css/styles.css` e `atlas/js/data.js` não mudam, e a página atual abre igual.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/91
- **Resumo:** Nasce a página do jogo, separada do Atlas: o mesmo globo, as abas Hoje, Trilhas, Passaporte e Explorar, e a escolha de país por toque (com folga e confirmação) ou pela busca. Ainda sem missão nem país do dia.
- **Como testar:** Abrir atlas/jogo/ no computador e no celular; trocar de aba; em Hoje, "Experimentar o globo", tocar num país grande e num pequeno (Catar, Kuwait, Luxemburgo), trocar pelo "Ou:", cancelar e confirmar; repetir pela busca, só com o teclado.
- **Feito por:** Claude Opus 5.5 (dev-m), com correções pós-revisão da orquestradora (Claude Fable 5.2); revisão do Claude Sonnet 5.5 (revisor). O critério citava Singapura e Bahrein, que não estão nos dados do Atlas: a conferência usou outros países pequenos
- **Mesclado:** PR 91 mesclado em 2026-12-14 pela orquestradora (exceção temporária do plano 1.3 a 2.0)

### A-58 · Favoritos e preferências locais
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.3
Guardar apenas IDs validados e preferências no dispositivo. Incluir favoritos de país e camada, escolha inicial, giro e marcadores. Migrar sem apagar atlas.aparencia.
- [x] Depende de A-50 na main.
- [x] Depende de A-52 na main.
- [x] Favoritar, remover, recarregar e redefinir apenas dados do Atlas. Proibir duplicatas, descartar IDs extintos e manter acesso aos controles quando a lista estiver vazia.
- [x] Um link explícito não altera as preferências salvas. Dados locais inválidos, cota excedida ou armazenamento negado mantêm a sessão utilizável e informam a limitação.
- [x] Nenhuma informação sai do navegador. Testar primeira visita, retorno, link compartilhado, modo sem armazenamento e redução de movimento.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/84
- **Resumo:** Dá para guardar países e indicadores favoritos e escolher como o Atlas abre (indicador, marcadores e giro); tudo fica só no aparelho, e um botão apaga esses dados.
- **Como testar:** Abrir um país e clicar na ☆; abrir o grupo Favoritos e favoritar a camada atual; recarregar. Em Configurações → Neste aparelho (tela Mais no celular), "Usar a visão atual ao abrir" e abrir o endereço sem #. Abrir um link com estado e ver que nada guardado muda. "Apagar dados do Atlas neste aparelho" → Confirmar.
- **Feito por:** Claude Opus 5.5 (dev-m), com correções pós-revisão da orquestradora (Claude Fable 5.2); revisão do Claude Sonnet 5.5 (revisor), duas passadas
- **Mesclado:** PR 84 mesclado em 2026-12-14 pela orquestradora (exceção temporária do plano 1.3 a 2.0)

### A-55 · Indicador escolhido em primeiro lugar
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.3
Em perfilHTML, compararHTML, cartaoHTML e paisCelularHTML, começar com a camada atual. Mostrar posição e valor no mesmo contexto. Se o ranking tiver outra métrica, exibir também seu nome sem substituir a camada.
- [x] Em inflação, Brasil e EUA, a primeira comparação é inflação, com período e fonte por país. Ao voltar ao PIB, o destaque acompanha a troca sem duplicar linha.
- [x] No perfil, a taxa recente e a base usada no ranking ficam identificadas separadamente. Não usar valor mensal para justificar posição anual.
- [x] Para religião, lista de minerais, mapa sem indicador e dado ausente, mostrar distribuição, situação da lista ou resumo conforme o caso, sem classificação artificial.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/83
- **Resumo:** O perfil, o comparador e o cartão do país começam pelo indicador que está no mapa, com valor, ano, fonte e posição juntos, e deixam claro quando o número mais recente não é o que ordena o ranking.
- **Como testar:** Escolher Inflação e abrir o Brasil (bloco "No mapa" com a base anual e o dado recente separados); aba Comparar com os EUA e trocar para PIB nominal; Religião, Lítio · mineração, Mapa (sem indicador) e Cuba em Inflação; no celular, tocar num país no globo.
- **Feito por:** Claude Opus 5.5 (dev-m); revisão do Claude Sonnet 5.5 (revisor)
- **Mesclado:** PR 83 mesclado em 2026-12-14 pela orquestradora (exceção temporária do plano 1.3 a 2.0)

### A-52 · Entrada limpa com controle de movimento
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.3
Na visita sem estado, manter PIB nominal e iniciar sem giro ou marcadores ligados. Oferecer atalhos visíveis para Conflitos, Comércio e Gargalos e ação para restaurar a visão inicial.
- [x] Ativar e desativar cada marcador sem alterar a camada. Rotas têm pausa de animação sem remover o desenho. Redução de movimento vale no primeiro quadro.
- [x] Links com sem=nenhum exibem todos. Links com exclusões respeitam a lista. Preservar o comportamento anterior dos links legados com estado sem o parâmetro `sem` e a abertura de rotas, conflitos e histórias.
- [x] Restaurar a visão limpa sem apagar favorito ou tema. Comparar cargas novas no desktop e no celular.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/82
- **Resumo:** O Atlas abre limpo (PIB nominal, globo parado, nenhum marcador) e ganha atalhos sempre à vista para Conflitos, Comércio e Gargalos, um botão para pausar a animação das rotas e outro para voltar à visão inicial.
- **Como testar:** Abrir o Atlas sem nada no endereço, no computador e no celular; ligar e desligar os atalhos e usar "Pausar rotas"; abrir `#sem=nenhum`, `#sem=flux,garg` e `#pais=BR`; abrir um país, trocar a camada e clicar em "Visão inicial".
- **Feito por:** Claude Opus 5.5 (dev-m), com ajuste final da orquestradora; revisão do Claude Sonnet 5.5 (revisor)
- **Mesclado:** PR 82 mesclado em 2026-12-14 pela orquestradora (exceção temporária do plano 1.3 a 2.0)

### A-50 · Navegação por assuntos e atalhos de camada
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.3
Em renderLeft, agrupar Economia, Energia, Minerais e chips, Sociedade e política e Marcadores. Manter busca no topo e seleção legível. Preservar blocos e etapas de mineração e refino.
- [x] Cada grupo recolhe e expande por clique, Enter e Espaço, com aria-expanded. A camada atual mantém indicação mesmo com grupo fechado.
- [x] Um link para camada fora da primeira dobra abre o grupo correto e permite localizá-la sem percorrer todos os grupos.
- [x] Aparência fica em Configurações com acesso direto ao tema. Preservar o atalho visível no celular e a preferência atual.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/81
- **Resumo:** O painel de camadas passa a ser organizado por assuntos que abrem e fecham; um link para qualquer camada abre o assunto certo com ela à vista, e a Aparência foi para Configurações com um atalho de tema.
- **Como testar:** Abrir o Atlas em tela larga e abrir e fechar os assuntos (clique, Enter ou Espaço); abrir com `#camada=regime` e ver só Sociedade e política aberto, com a camada à vista; clicar em "Tema: Escuro" no pé do painel; no celular, abrir com `#camada=regime&tela=camadas`.
- **Feito por:** Claude Opus 5.5 (dev-m), com ajustes finais da orquestradora; revisão do Claude Sonnet 5.5 (revisor) em duas passadas
- **Mesclado:** PR 81 mesclado em 2026-12-14 pela orquestradora (exceção temporária do plano 1.3 a 2.0)

### A-61 · Navegação confiável ao mudar a largura
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.3
Reproduzir a falha registrada em Ideias. Conferir prepararCelular, ajustarLargura, mostrarTela e applyHash. Inicializar a navegação antes de consumi-la, sem duplicar eventos.
- [x] Abrir em 1280, estreitar a 375 e navegar para #pais=LB. Perfil e abas funcionam sem TypeError.
- [x] Repetir no sentido inverso, em abertura direta e ao cruzar 900 px várias vezes. Existe uma única barra móvel, sem perda do país.
- [x] Fechar cartão por teclado, confirmar retorno de foco e testar Voltar. Se a falha já tiver sido corrigida, documentar a evidência e evitar patch redundante.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/80
- **Resumo:** a página monta as peças da largura atual (barra de abas, cartão, busca) antes de usá-las, uma vez só, no carregamento e ao ler um link; antes, estreitar a janela e abrir um link em seguida dava erro. Fechar o cartão pelo ✕ ou por Esc devolve o foco à aba atual da barra de baixo.
- **Como testar:** abrir em janela larga, estreitar para a largura de celular e trocar o endereço para `#pais=LB` (abre o Líbano, sem erro); alargar e estreitar várias vezes (uma barra só, país mantido); no celular, fechar o cartão de um país com Esc (foco na aba Globo).
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão, sem achados); a orquestradora reproduziu a falha na `main` e conferiu em 1280, 375, 900, 901 e 844 × 390 px. Não testado em aparelho físico.
- **Mesclado:** PR 80 mesclado em 2026-12-14 pela orquestradora (exceção temporária do plano 1.3 a 2.0)

### A-48 · Tarefa mensal não abre PR de dados duplicado
- **Porte:** P · **Modelo:** Opus 5.5
Correção pedida pelo dono em 2026-12-07 e feita numa sessão em Opus 5.5, por decisão dele. O defeito foi achado pelo Codex na revisão do PR 58 (P-0011): a tarefa `atualizar-dados.yml` só olhava os 100 PRs e issues abertos mais recentes.
- [x] A busca por pedido de dados aberto não depende mais do limite de 100: lê todas as páginas.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/78
- **Resumo:** a atualização do dia 23 procura um pedido de dados aberto em todas as páginas da API do GitHub, com os mesmos filtros de antes (branch `dados/` deste repositório; issue aberta pela própria tarefa). Não foi vista rodando no GitHub Actions: a tarefa só roda no dia 23.
- **Como testar:** ler o passo "Já há um pedido de dados aberto?" no PR; conferir o resumo desse passo no Actions na execução de 23/12/2026.
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão); a orquestradora leu o diff do workflow
- **Aprovado:** PR 78 mesclado em 2026-12-10

### A-47 · Mortes em conflitos por país sem contagem dobrada
- **Porte:** M · **Modelo:** Opus 5.5
Correção pedida pelo dono em 2026-12-07 e feita numa sessão em Opus 5.5, por decisão dele. O defeito foi achado na A-41: o número de mortes por país somava os arquivos mensais de candidatos do UCDP inteiros.
- [x] Tanzânia e Líbano batem com a base do UCDP (conta independente sobre os arquivos brutos, com mais cinco países no PR).
- [x] A fonte e o período continuam visíveis na interface.
- [x] `node atlas/tools/check-data.mjs` passa.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/77
- **Resumo:** cada evento do UCDP conta uma vez só e só dentro dos 12 meses mostrados, com a mesma deduplicação dos 20 conflitos; o Líbano cai de 10.165 para 4.687 mortes e a Tanzânia, de 201 para 1 (sai do perfil e da lista). O número muda em 44 países; Equador, Brasil e Rússia sobem, porque revisões de meses já publicados passam a entrar. A lista dos 20 conflitos não muda.
- **Como testar:** perfil do Líbano, aba Sociedade: "4.687 mortes em 590 eventos registrados"; perfil da Tanzânia sem a seção de violência organizada; camada "Zonas de conflito" → "Ver a lista, por mortes" → "Outras zonas de violência" sem a Tanzânia.
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão); a orquestradora rodou o verificador e conferiu no navegador em 1280 e 375 px (Líbano, Tanzânia e Brasil)
- **Aprovado:** PR 77 mesclado em 2026-12-10

### A-46 · Coleta dos dados recentes mais robusta
- **Porte:** M · **Modelo:** Opus 5.5
Correção pedida pelo dono em 2026-12-07 e feita numa sessão em Opus 5.5, por decisão dele. São três defeitos de `atlas/tools/recentes.mjs` achados pelo Codex nas revisões dos PRs 56 e 58 (P-0010 e P-0011), depois do merge.
- [x] Resposta fora do formato (página de indisponibilidade com status 200, HTML no lugar do CSV) não substitui o cache bom.
- [x] Data bem formada mas inexistente (mês 13) vira erro com país e indicador, em vez de derrubar o verificador.
- [x] A idade do "Mais recente" conta da data da geração; cada indicador guarda a sua data de leitura e o perfil a mostra quando difere das outras.
- [x] `node atlas/tools/check-data.mjs` passa e o perfil de Brasil, EUA, China e Europa continua com os dados.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/76
- **Resumo:** o "Mais recente" do perfil não perde número quando uma fonte devolve página de manutenção, não deixa passar por novo um valor lido há muito tempo e mostra a data de leitura de cada número; o `data.js` não muda. Coleta real com `--refresh` não foi rodada: a próxima é a do dia 23.
- **Como testar:** `node atlas/tools/testar-recentes.mjs` (12 casos, sem rede, todos "ok"); no perfil do Brasil, bloco "Mais recente" com "lido em 05/12/2026".
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão); a orquestradora rodou o teste e o verificador e conferiu no navegador em 1280 px (Brasil, EUA, China e Alemanha)
- **Aprovado:** PR 76 mesclado em 2026-12-10

### A-42 · Conflitos: contexto dos livros no painel
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.2
O dono aprovou, na sessão de curadoria de 2026-12-05, as fontes, a lista de 20 conflitos e os campos de cada ficha. As notas tiradas de 9 livros estão no vault do Obsidian dele (`Geopolitica/Conflitos`), fora do repositório; 13 dos 20 conflitos têm nota. A proposta de formato está na pasta de notas compartilhadas das sessões (`conflitos-formato.md`, seção 4.1).
- [x] Depende de A-39 (PR mesclado na main).
- [x] Arquivo novo `atlas/data/conflitos.json`, editado à mão como o `conceitos.json`, com uma ficha por conflito da lista: nome, tipo, países, códigos do UCDP, partes, raízes (com "desde"), causa, situação com data, recursos, gargalos e minerais ligados (pelos nomes que o Atlas já usa) e leituras (autor, título, ano e capítulo).
- [x] Os textos de causa, raízes e situação são paráfrase própria, de duas ou três frases, a partir das notas do vault. Nenhum trecho de livro entra no repositório. Conflito sem nota fica com o texto vazio e a marca "contexto em preparação", sem preencher de memória.
- [x] `build-data.mjs` leva as fichas para o `data.js` e o verificador confere os campos obrigatórios e os nomes de gargalos e minerais.
- [x] O painel do conflito mostra o contexto, as leituras e os links para os gargalos e minerais ligados.
- [x] Antes do PR, um revisor de outro modelo confere por amostragem as fichas contra as notas do vault.
- [x] Funciona em 1280 e 375 px, sem erro no console.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/75
- **Resumo:** ficha de contexto para os 20 conflitos (causa, raízes, situação segundo o autor e o ano, quem está envolvido, recursos, o que a leitura não cobre) e "Para ler", com botões para gargalos e minerais ligados; Caxemira em preparação.
- **Como testar:** `#conflito=russia-ucrania`, `#conflito=iemen` (botão Bab el-Mandeb), `#conflito=rdc-leste` (botão Cobalto), `#conflito=caxemira`; no celular, Estreito de Taiwan e "Ver contexto e leituras".
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão, duas passadas)
- **Aprovado:** PR 75 mesclado em 2026-12-07

### A-41 · Conflitos: série, partes e manchas no painel
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.2
Leva o resultado da C-13 para o painel do conflito da A-39 e para o globo. A unidade passa a ser a lista de 20 conflitos aprovada pelo dono na sessão de curadoria (16 com combate e 4 tensões), não mais um conflito por país.
- [x] Depende de C-13 (PR mesclado na main).
- [x] Depende de A-39 (PR mesclado na main).
- [x] A coleta da C-13 entra em `build-data.mjs`, com as fontes (UCDP e ACNUR) e as citações em `meta.fontes`, e roda na atualização mensal (A-37) sem passar do tempo da tarefa.
- [x] O painel mostra mortes e mortes de civis em 12 meses, a série por ano (com o ano corrente como preliminar), o início, o que se disputa, as partes com os apoios, e refugiados e deslocados por país, cada número com ano e fonte.
- [x] O globo mostra as manchas de cada conflito (onde se luta) no lugar do ponto único, sem poluir a visão geral, com a animação escolhida na A-39.
- [x] Uma lista "Conflitos", ordenada por mortes, abre o painel de cada um.
- [x] Funciona em 1280 e 375 px, sem erro no console.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/74
- **Resumo:** 20 conflitos (17 com combate e 3 tensões) com painel próprio (mortes e civis em 12 meses, série desde 1989, partes e apoios, disputa, refugiados e deslocados por país), manchas no globo onde se luta e lista por mortes; outras zonas ficam discretas; a violência do governo do Irã contra civis em linha à parte (decisões do dono em 2026-12-06).
- **Como testar:** `#conflito=russia-ucrania`, `#conflito=ira-israel-eua`, `#conflito=sahel` no Verde; lista em "Conflitos" no painel esquerdo (no celular, em Camadas).
- **Feito por:** Fable 5.2 (implementação), Opus 5.5 (revisão, duas passadas); revisão do Codex pedida em P-0015
- **Aprovado:** PR 74 mesclado em 2026-12-07

### A-40 · Rotas: o que passa em cada seta
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.2
Leva o resultado da C-12 para o painel da rota da A-38.
- [x] Depende de C-12 (PR mesclado na main).
- [x] Depende de A-38 (PR mesclado na main).
- [x] A coleta da C-12 entra em `build-data.mjs`, com a fonte em `meta.fontes`, e roda na atualização mensal (A-37) sem passar do tempo da tarefa.
- [x] O painel da rota mostra os cinco maiores grupos de produtos com valor e parte do total, mais "outros", com o ano e a fonte.
- [x] Par sem produto mostra o motivo, sem esconder o valor total.
- [x] O verificador dos dados confere que a soma dos grupos bate com o total do par.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/73
- **Resumo:** o painel da rota mostra os cinco maiores grupos de produtos (valor e parte) mais Outros, com ano e fonte (WITS/UN Comtrade); coleta no gerador com teto de 25 min e proteção do cache; o verificador confere a soma.
- **Como testar:** `#rota=BR-CN` e `#rota=CN-US`; no celular, tocar numa seta.
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão)
- **Aprovado:** PR 73 mesclado em 2026-12-06

### A-45 · Verde clássico de verdade: escalas que mudam com a aparência
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.2
Em 2026-12-06 o dono viu o Verde clássico (A-33) no ar com o PIB aberto e disse que "não tem nada de verde": só o oceano e a terra sem dado mudam, e os países continuam na escala azul do indicador, azul sobre azul. Ele pediu: "pode mudar as escalas de acordo com a cor que a gente escolher, só tem que ficar no padrão dos mapas clássicos, e mudando de acordo com as camadas... só pra ter uma outra opção de cor".
- [x] No Verde clássico, cada tipo de escala ganha uma paleta no padrão dos mapas clássicos (oceano azul, terra em verdes e tons de terra): as sequenciais de um matiz (PIB, PIB per capita, gasto militar e afins) em verdes, do claro ao escuro; as de risco ou intensidade em tons terrosos; as divergentes com dois polos que não sejam azul (por exemplo, marrom ↔ verde-azulado). As categóricas (religião, regime) podem ficar como estão, se tiverem contraste com o oceano novo. O Escuro não muda.
- [x] Tudo que usa a cor da camada acompanha a aparência: globo, legenda, ranking, perfil, comparador e os gráficos das Histórias. Trocar a aparência repinta na hora, sem recarregar.
- [x] As paletas novas passam pelo mesmo critério das atuais: degraus distinguíveis com deuteranopia e protanopia simuladas, e contraste com o oceano e com a cor de "sem dado".
- [x] Funciona em 1280 e 375 px, sem erro no console. O PR traz capturas do Verde com PIB, uma camada divergente (Balança comercial) e uma de risco, ao lado do Escuro.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/72
- **Resumo:** no Verde clássico as escalas das camadas passam a verdes (uma cor), tons de terra (risco) e marrom ↔ verde-azulado (dois polos), sobre o oceano azul; "sem dado" virou cinza claro; o Escuro não muda. Validado para daltonismo.
- **Como testar:** escolher Verde clássico e ver PIB, Balança comercial e Risco; destacar a OTAN; voltar ao Escuro.
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão)
- **Aprovado:** PR 72 mesclado em 2026-12-06

### A-43 · Histórias: texto fluido e gráficos
- **Porte:** G · **Modelo:** Fable 5.2 · **Meta:** 1.2
Pedido do dono em 2026-12-06: as histórias guiadas (A-30) estão ruins. O texto cita a fonte no meio da frase ("Na classificação do V-Dem: …"), está cheio de ressalvas e não flui; ele quer algo informativo e fluido, "talvez gráficos ou algo do tipo". Hoje são três roteiros em `atlas/data/roteiros/` (gargalos do petróleo, gasto militar, democracia).
- [x] Duas propostas de passo da história, lado a lado no PR, para o dono escolher: o texto e um gráfico pequeno feito com o dado do próprio Atlas (por exemplo, barras comparando os países citados, ou a série histórica da A-29 de um país). Gráfico em SVG puro, com as paletas de `app.js`, sem biblioteca nova. Só a escolhida fica no código.
- [x] Os três roteiros reescritos: frases curtas e encadeadas, que contam um fato por passo e puxam o próximo. Nome da fonte e ano saem da frase e ficam numa linha discreta do passo (ou no fim da história). No máximo uma ressalva por história, curta, no último passo, e só se mudar a leitura do dado.
- [x] Todo número continua vindo do `data.js` (os marcadores `{valor}`), com fonte e ano visíveis. Nenhum dado inventado; texto sem número solto que não venha do Atlas.
- [x] Funciona em 1280 e 375 px, com "reduzir movimento" respeitado, e o controle (voltar, pausar, avançar) continua igual.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/71
- **Resumo:** três histórias reescritas em frases curtas, com fonte e ano numa linha discreta e uma ressalva só no fim; cada passo ganhou um gráfico pequeno com os países citados. Gráfico de barras, escolhido pelo dono em 2026-12-06 (a linha no tempo saiu no commit 9c1439c). Revisão do Codex pedida (P-0014).
- **Como testar:** `#historia=gasto-militar`, `#historia=democracia` e `#historia=gargalos-petroleo`, ou pelo botão Histórias.
- **Feito por:** Fable 5.2 (implementação), Opus 5.5 (revisão), Codex (segunda revisão, pedida)
- **Aprovado:** PR 71 mesclado em 2026-12-06

### A-44 · Aparência: fácil de achar no celular
- **Porte:** P · **Modelo:** Sonnet 5.5 · **Meta:** 1.2
Em 2026-12-06 o dono não achou o seletor de cores (A-33): no celular ele só aparece dentro da aba "Mais".
- [x] No celular, o seletor "Aparência" aparece também no topo da tela "Camadas", onde ficam as escolhas do que o mapa mostra. Continua na tela "Mais".
- [x] No computador nada muda (menu da esquerda, abaixo de "Blocos e alianças").
- [x] Funciona em 375 px, sem erro no console.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/70
- **Resumo:** no celular, o seletor "Aparência" (Escuro / Verde clássico) aparece também no topo da tela Camadas, em sincronia com o da tela Mais; no computador nada muda.
- **Como testar:** no celular, aba Camadas, tocar em "Verde clássico" e conferir o globo e a aba Mais.
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão)
- **Aprovado:** PR 70 mesclado em 2026-12-06

### A-38 · Rotas: tocar na seta e entender o fluxo
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.2
Pedido do dono em 2026-12-05: as setas de comércio "podem ser melhor exploradas, melhor explicadas", e ele quer clicar numa seta e entender o que está sendo exportado ou importado. Este item usa o dado que já existe; os produtos entram na A-40.
- [x] Depende de A-34 (PR mesclado na main).
- [x] Tocar ou clicar numa seta abre um painel da rota: origem → destino, sentido, valor em bens, ano, fonte e a parte que esse fluxo tem nas exportações do país de origem. Valor de espelho aparece marcado.
- [x] A legenda explica o que é a seta (cor de saída e de chegada, espessura proporcional ao valor) e o critério de quais setas aparecem, com base no que a A-34 concluir.
- [x] Seta ausente nunca é apresentada como "não exporta".
- [x] No celular dá para acertar a seta com o dedo; se não der, há uma lista das rotas do país no perfil que abre o mesmo painel.
- [x] Funciona em 1280 e 375 px, sem erro no console.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/68
- **Resumo:** tocar na seta abre o painel da rota (valor em bens, ano, quem declarou, parte nas exportações da origem e por que a seta aparece); "?" na legenda explica as setas; valores da lista de parceiros no perfil abrem a rota. Cada rota ganhou ano, participação (sobre o total WLD do mesmo declarante e ano) e a declaração do exportador.
- **Como testar:** abrir `#rota=CN-US` e `#rota=BR-CN`; parar o giro e clicar numa seta; no celular, aba Comércio do Brasil, tocar no valor de um parceiro.
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão)
- **Aprovado:** PR 68 mesclado em 2026-12-06

### A-39 · Conflitos: marcador, animação e painel do conflito
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.2
Pedido do dono em 2026-12-05: os conflitos estão "muito simples" e "a animação está ruim". Este item usa só o dado que o Atlas já tem (UCDP: tipo, mortes e eventos em 12 meses, díades); a série e os focos vêm na A-41.
- [x] Duas propostas de marcador e animação para as zonas de conflito, no lugar dos anéis que pulsam hoje. A intensidade continua legível, o movimento é calmo e respeita "reduzir movimento". O PR mostra as duas e o dono escolhe; só a escolhida fica no código.
- [x] Tocar ou clicar numa zona abre um painel do conflito, separado do perfil do país: nome, tipo de violência, mortes e eventos em 12 meses com o período e a fonte, e as partes em português.
- [x] As tensões sem combate aberto (curadoria manual) abrem o mesmo painel, com o texto delas e a marca de curadoria.
- [x] O painel leva ao perfil do país e volta para o globo; no celular ele segue o padrão de cartão das outras telas.
- [x] Funciona em 1280 e 375 px, sem erro no console.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/65
- **Resumo:** painel próprio do conflito (mortes e eventos em 12 meses, partes em português, fonte; tensões com a marca de curadoria) e o marcador novo: disco no chão com anel lento só nas guerras (proposta 1, escolhida pelo dono em 2026-12-05; a 2 saiu do código).
- **Como testar:** clicar na Ucrânia, no Sudão e no Estreito de Taiwan, ou abrir `#conflito=UA`, `#conflito=estreito-de-taiwan`; no celular, o cartão leva ao perfil e volta.
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão); remoção da proposta 2 por Sonnet 5.5, revisada pelo Opus 5.5
- **Aprovado:** PR 65 mesclado em 2026-12-06

### A-33 · Cores: seletor de aparência (Escuro e Verde clássico)
- **Porte:** M · **Modelo:** Opus 5.5 · **Meta:** 1.2
Pedido do dono em 2026-12-05: "vamos pensar em possibilidades antes de tomar decisões... talvez o verde padrão dos mapas seria o ideal mesmo". É um experimento para ele escolher, não a mudança final. Substitui a versão anterior da A-33 (paleta só em Controle da corrupção).
- [x] Três ou quatro opções completas de aparência do globo, cada uma com terra, oceano, contorno de costa e fundo. Uma delas é o verde clássico dos mapas (terra verde, oceano azul). As outras exploram cores por continente e um visual mais neutro, para o indicador aparecer melhor.
- [x] Para cada opção, como fica uma camada sequencial (Controle da corrupção) e uma divergente (saldo comercial), com a legenda. A cor do indicador não pode se confundir com a do oceano nem com a da terra sem dado.
- [x] As opções ficam atrás de um parâmetro de endereço (por exemplo, `?visual=2`), para o dono abrir cada uma no navegador e no celular. Sem o parâmetro, o Atlas continua como hoje.
- [x] Cada opção passa na conferência de daltonismo (deuteranopia e protanopia simuladas) e dá para ler a faixa numa captura de tela do celular.
- [x] O PR traz capturas de cada opção em 1280 e 375 px, com rotas e conflitos ligados, e uma tabela curta de prós e contras. O dono escolhe; aplicar a escolhida e apagar as outras vira item próprio.
- [x] Decisão do dono em 2026-12-05: quem usa escolhe a aparência num seletor, entre "Escuro" (a de hoje, padrão) e "Verde clássico" (a opção 4); a escolha fica no aparelho, e as outras opções e o `?visual=` saem. Feito no mesmo PR, no lugar do item próprio.
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/63
- **Resumo:** seletor "Aparência" (Escuro, padrão, e Verde clássico), guardado no aparelho, e a camada "Mapa (sem indicador)" sempre disponível.
- **Como testar:** no menu da esquerda (no celular, aba "Mais"), trocar a aparência e ver o globo mudar na hora; recarregar e ver a escolha mantida; ligar a camada "Mapa (sem indicador)" nas duas.
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão), nas duas etapas
- **Aprovado:** PR 63 mesclado em 2026-12-06

### A-34 · Rotas: auditoria da África e o que cada seta significa
- **Porte:** P · **Modelo:** Sonnet 5.5 · **Meta:** 1.2
É só diagnóstico, sem mudar o desenho das rotas. Uma primeira leitura do `data.js` já mostra o motivo principal: sem país selecionado, o globo desenha só os 60 maiores fluxos bilaterais do mundo. O menor deles é de US$ 62,8 bi, e a maior exportação bilateral de um país africano é de US$ 18,4 bi, então a África nunca aparece nessa visão. Com um país selecionado, os 50 países africanos têm parceiros; 13 deles só pelo que os parceiros declaram (espelho).
- [x] Para 6 países africanos (pelo menos 2 deles com espelho), comparar o dado bruto do WITS em cache, os parceiros no `data.js` e o que o globo desenha. Separar ausência de dado, corte de cobertura, limiar de visualização e erro de desenho.
- [x] Registrar o resultado numa nota em `docs/` dentro do PR: fonte, filtros (seis maiores parceiros por sentido, os 70 maiores fluxos do mundo e 60 deles desenhados) e anos.
- [x] Propor de uma a três opções para a visão geral (por exemplo, os maiores fluxos de cada região), com o efeito no número de setas. Nenhuma é implementada aqui.
- [x] Dizer o que um toque na rota pode mostrar com o dado que existe: origem → destino, sentido, valor, ano e fonte. Produto ou setor só com dado bilateral que sustente a associação. Seta ausente nunca vira "não exporta".
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/62
- **Resumo:** nota em `docs/rotas-auditoria.md`: a África some da visão geral por limiar (o 60º fluxo é de US$ 62,8 bi e o maior africano, de US$ 18,4 bi), quatro falhas de informação na seta e três opções para a visão geral.
- **Como testar:** ler a nota; o resumo do topo tem as conclusões.
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão)
- **Aprovado:** PR 62 mesclado em 2026-12-05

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
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/58
- **Resumo:** tarefa do GitHub que, todo dia 23, roda a coleta completa, confere e abre um PR com o resumo do que mudou; nunca grava na main nem mescla. Precisa do dono ligar "Allow GitHub Actions to create and approve pull requests" para abrir PR em vez de issue.
- **Como testar:** depois do merge, Actions → Atualizar dados → Run workflow, e ver o PR (ou a issue) aberto.
- **Feito por:** Opus 5.5 (implementação), Sonnet 5.5 (revisão), Codex (segunda revisão pedida em P-0011)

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
