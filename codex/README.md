# Tarefas para o Codex

Cada arquivo `C-NN-*.md` desta pasta é uma tarefa completa: contexto, o que fazer, o que entregar e como saber que acabou. As regras comuns estão no `AGENTS.md`, na raiz do repositório. Leia aquele arquivo primeiro.

## Como pedir uma tarefa ao Codex

O jeito normal é o modo loop: o Codex olha a caixa de pedidos, responde o que estiver na vez dele e pega a primeira tarefa livre da fila abaixo. Abra o Codex na pasta do projeto e escreva:

> Rode "git fetch origin". Se você estiver numa cópia de trabalho sem branch, rode "git switch --detach origin/main". Depois leia o AGENTS.md e siga a seção "Modo loop", em voltas seguidas, até uma das paradas. No fim, diga em três linhas o que entregou, o que ficou esperando e por quê.

O mesmo texto serve para a tarefa agendada no aplicativo. As regras de uma volta, o que conta como tarefa livre e quando ele para estão no `AGENTS.md`. Não há teto de uso por execução; o que ele não pode é gerar cobrança.

A coluna "Depende de" vale no loop: tarefa cuja dependência ainda não está mesclada na `main` não está livre, e o Codex segue para a próxima.

Para pedir uma tarefa específica, fora do loop:

> Leia o AGENTS.md e o arquivo codex/C-01-auditoria-politica.md e execute a tarefa C-01 do começo ao fim, seguindo as regras. No fim, abra o pull request.

Dá para rodar ao mesmo tempo as tarefas de pesquisa e redação (C-01 a C-06 e C-10 a C-13) os módulos independentes (C-14 a C-16) e as tarefas do jogo (C-32 e, depois dela, C-33; a C-34, a C-35, a C-36, a C-37, a C-39, a C-41, a C-42, a C-43, a C-44 e a C-45 não dependem de nenhuma), que só criam arquivos novos. C-07, C-08, C-09 e C-27 a C-31 mexem no aplicativo e nos mesmos arquivos: uma de cada vez.

## Fila

| ID | Tarefa | Tipo | Depende de |
|---|---|---|---|
| C-01 | [Auditoria dos dados políticos](C-01-auditoria-politica.md) | Pesquisa na web | — |
| C-02 | [Sistema de governo e calendário eleitoral](C-02-governo-e-eleicoes.md) | Pesquisa na web | — |
| C-03 | [Explicações dos indicadores de economia e energia](C-03-explicacoes-indicadores.md) | Pesquisa e redação | — |
| C-04 | [Ícone e imagem de compartilhamento](C-04-imagens.md) | Geração de imagem | — |
| C-05 | [Roteiros de conteúdo a partir dos dados](C-05-roteiros-conteudo.md) | Análise e redação | — |
| C-06 | [README público do repositório](C-06-readme.md) | Redação | — |
| C-09 | [Celular: barra de abas e telas](C-09-celular-abas.md) | Implementação de interface (muda o aplicativo; o dono pediu antes da C-07) | — |
| C-07 | [Corrigir chefes de governo e partidos](C-07-chefes-de-governo.md) | Implementação e dados (muda o aplicativo) | C-09 mesclada |
| C-10 | [Minerais críticos e semicondutores](C-10-minerais-criticos.md) | Pesquisa na web (meta 1.0) | — |
| C-11 | [Dados mais recentes de Brasil, EUA, China e Europa](C-11-dados-recentes.md) | Pesquisa na web e script de coleta (meta 1.1) | — |
| C-12 | [O que passa em cada rota de comércio](C-12-produtos-nas-rotas.md) | Pesquisa de fonte e script de coleta (meta 1.2) | — |
| C-13 | [Conflitos em detalhe: série, partes e manchas](C-13-conflitos-detalhe.md) | Pesquisa de fonte e script de coleta (meta 1.2) | — |
| C-14 | [Índice de busca universal](C-14-busca.md) | Implementação de módulo independente (meta 1.3) | — |
| C-15 | [Recorte de países e posição](C-15-recorte.md) | Implementação de módulo independente (meta 1.3) | — |
| C-16 | [Séries e variações dos cartões](C-16-series.md) | Implementação de módulo independente (meta 1.3) | — |
| C-27 | [Legenda sem sobreposição no computador](C-27-legenda.md) | Implementação de interface (muda o aplicativo; meta 1.3) | — |
| C-28 | [Painéis ajustáveis e modo de globo ampliado](C-28-paineis.md) | Implementação de interface (muda o aplicativo; meta 1.3) | Guardada: plano 1.3 a 2.0 parado pelo dono em 2026-12-14. Não pegar. |
| C-29 | [Celular com legenda expansível e cartão deslizável](C-29-celular-cartao.md) | Implementação de interface (muda o aplicativo; meta 1.3) | Guardada: plano 1.3 a 2.0 parado pelo dono em 2026-12-14. Não pegar. |
| C-30 | [Consistência visual nos dois temas](C-30-consistencia-visual.md) | Implementação de interface (muda o aplicativo; meta 1.3) | Guardada: plano 1.3 a 2.0 parado pelo dono em 2026-12-14. Não pegar. |
| C-31 | [Homologação técnica de acessibilidade e desempenho](C-31-homologacao.md) | Verificação e correções de interface (muda o aplicativo; meta 1.3) | Guardada: plano 1.3 a 2.0 parado pelo dono em 2026-12-14. Não pegar. |
| C-32 | [Jogo: direção visual e personagem-guia](C-32-jogo-direcao-visual.md) | Desenho e geração de imagem (meta Jogo, etapa 1) | — |
| C-33 | [Jogo: abertura da primeira visita](C-33-jogo-abertura.md) | Implementação de módulo independente (meta Jogo, etapa 1) | C-32 mesclada |
| C-34 | [Jogo: fatos com fonte para as missões 2 a 5](C-34-fatos-trilha-petroleo.md) | Pesquisa de fonte e redação (meta Jogo, etapa 1) | — |
| C-35 | [Licenças das fontes de dados: o que pode em produto pago](C-35-licencas-das-fontes.md) | Pesquisa de fonte e redação (meta Jogo, etapa 1) | — |
| C-36 | [Medir o que o Atlas usa do UN Comtrade e do Energy Institute](C-36-medir-comtrade-e-energia.md) | Análise do código de coleta e redação (meta Jogo, etapa 1) | — |
| C-37 | [Jogo: versões leves das imagens do Rumo](C-37-imagens-leves-do-guia.md) | Preparação de imagem, sem geração (meta Jogo, etapa 1) | — |
| C-39 | [Jogo: lugares e imagens de perto para a trilha do petróleo](C-39-lugares-e-imagens-de-perto.md) | Pesquisa de fonte e redação (meta Jogo, etapa 2) | — |
| C-41 | [Jogo: roteiro em quadros da unidade de Ormuz](C-41-roteiro-unidade-ormuz.md) | Roteiro, pesquisa de fonte e redação (meta Jogo, etapa 2) | — |
| C-42 | [Laboratório: protótipos de animação para o mapa](C-42-prototipos-de-animacao.md) | Implementação de páginas independentes no laboratório (meta Jogo, etapa 2) | — |
| C-43 | [Jogo: do barril ao diesel, o modelo econômico da unidade de Ormuz](C-43-modelo-do-barril-ao-diesel.md) | Pesquisa de fonte, modelo em script e redação (meta Jogo, etapa 2) | — |
| C-44 | [Jogo: nomes do mapa em português (países, mares e passagens)](C-44-nomes-do-mapa.md) | Pesquisa de fonte e dados (meta Jogo, etapa 2) | — |
| C-45 | [Jogo: roteiro do teste com cinco pessoas](C-45-roteiro-do-teste.md) | Pesquisa de método e redação (meta Jogo, etapa 2) | — |
| C-46 | [Jogo: plano visual da unidade de Ormuz, tela por tela](C-46-plano-visual-da-unidade.md) | Pesquisa de imagem e redação (meta Jogo, etapa 2) | C-41 mesclada |
| C-47 | [Jogo: a Lia em três traços, com o Rumo e o porto](C-47-lia-em-tres-tracos.md) | Desenho e geração de imagem (meta Jogo, etapa 2) | C-41 mesclada |
| C-48 | [Jogo: arte final da Lia no traço 1, com o porto](C-48-arte-final-da-lia.md) | Desenho e geração de imagem (meta Jogo, etapa 2) | C-47 mesclada |
| C-49 | [Trilha do petróleo: roteiro da unidade 1 (O que sobe quando "o petróleo sobe")](C-49-trilha-unidade-1-bruto-e-derivado.md) | Roteiro, pesquisa de fonte e redação (meta Jogo, etapa 2; trilha do petróleo) | — |
| C-50 | [Trilha do petróleo: roteiro da unidade 2 (Sobra e falta)](C-50-trilha-unidade-2-sobra-e-falta.md) | Roteiro, pesquisa de fonte e redação (meta Jogo, etapa 2; trilha do petróleo) | — |
| C-51 | [Trilha do petróleo: roteiro da unidade 3 (Quem tem e quem precisa)](C-51-trilha-unidade-3-quem-tem-e-quem-precisa.md) | Roteiro, pesquisa de fonte e redação (meta Jogo, etapa 2; trilha do petróleo) | — |
| C-52 | [Jogo: arte das cenas (cenários, poses do Rumo, a Lia em ação e quadros para animar)](C-52-arte-das-cenas.md) | Desenho e geração de imagem (meta Jogo, etapa 2) | — |
| C-53 | [Jogo: arte da tela inicial da trilha e identidade do aplicativo](C-53-arte-da-trilha-e-identidade.md) | Desenho e geração de imagem (meta Jogo, etapa 2) | — |
| C-54 | [Jogo: cena animada do cais (protótipo de animação, como alternativa)](C-54-cena-animada-do-cais.md) | Animação e desenho de movimento em código (meta Jogo, etapa 2) | — |
| C-08 | [Forma de governo e eleições no perfil](C-08-governo-no-perfil.md) | Implementação e dados (muda o aplicativo; fora do plano 1.3 a 2.0, fica depois das tarefas dele) | Guardada: plano 1.3 a 2.0 parado pelo dono em 2026-12-14. Não pegar. |

Na coluna "Depende de", `A-NN mesclada` é um item do loop do Claude: vale quando o pull request `A-NN · ...` aparece em `gh pr list --state merged`.

As tarefas C-14 a C-31 vêm do plano das versões 1.3 a 2.0 (`docs/plano-1.3-a-2.0.md`), que o dono parou em 2026-12-14: as que não foram feitas ficam guardadas, com a coluna "Depende de" dizendo isso, e não devem ser pegas. A meta agora é a etapa 1 do jogo (`docs/jogo-etapa-1.md`), com as tarefas C-32, C-33, C-34, C-35, C-36 e C-37. O Claude revisa e mescla os pull requests da C-32 e da C-33 (registro no topo do `BACKLOG.md`); os da C-34, da C-35, da C-36 e da C-37 o Claude revisa e o dono aprova, enquanto ele não disser outra coisa. A C-39 é da etapa 2 do jogo (a missão modelo, decidida pelo dono em 2026-12-16): o Claude revisa e o dono aprova. A C-41 é a primeira tarefa do plano para repensar o jogo, que o dono aprovou em 2026-12-16 depois de rejeitar o formato da missão modelo (o plano está no topo do `BACKLOG.md`): o Claude revisa e o dono aprova. As tarefas C-42 a C-45 saíram do retorno do dono sobre o laboratório, em 2026-12-16 (ele aprovou o caminho e pediu mais trabalho para o Codex): protótipos de animação, o modelo econômico da unidade, os nomes do mapa e o roteiro do teste com cinco pessoas. A C-41 continua sendo a primeira; as quatro podem rodar junto com ela. O Claude revisa e o dono aprova. O número C-40 foi de uma tarefa cancelada antes de entrar na fila e não é reutilizado. O Codex continua sem mesclar.

A situação de cada tarefa é acompanhada na seção "Com o Codex" do `BACKLOG.md`, que o Claude atualiza quando um PR do Codex é mesclado.

## Por que estas tarefas

O Atlas mostra o chefe de governo, o partido, o espectro político, os votos na ONU e um índice de risco. Falta contexto: que tipo de regime é, como o governo é escolhido, quando há eleição, o que cada indicador quer dizer. Parte dos dados políticos também está fraca: em novembro de 2026, 36 dos 173 países não têm posição no espectro político, 31 chefes de governo aparecem sem partido, e a pesquisa que sustenta o espectro é de 2019.

As tarefas C-01, C-02 e C-03 atacam isso com pesquisa em fontes públicas. C-04, C-05 e C-06 cuidam da apresentação do projeto e de conteúdo para divulgar.

O que o Codex entrega fica em `codex/entregas/` (ou no caminho que a tarefa indicar). A integração com a interface do Atlas é feita depois, pelo loop do Claude, em tarefas `A-xx` próprias.
