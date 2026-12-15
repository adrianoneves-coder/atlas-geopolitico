# Atlas, modo jogo: etapa 1

Roteiro da meta "Jogo, etapa 1" do loop, decidida pelo dono em 2026-12-14. Os itens e os critérios de aceite ficam no `BACKLOG.md`; as tarefas do Codex, em `codex/`. Este arquivo descreve o que a etapa precisa fazer para quem usa e o contrato comum de quem implementa.

## O que a etapa prova

Que um adulto curioso abre o jogo, termina uma missão em cerca de 3 minutos sem ajuda de fora e tem motivo para voltar no dia seguinte. Nesta etapa não há conta, pagamento nem servidor.

## Entregas

- **Primeira:** página do jogo, país do dia, missão 1 e três tipos de desafio (tocar no país, tocar no ponto, maior ou menor).
- **Segunda:** as outras quatro missões da trilha 1, os dois tipos de desafio que faltam (ligar origem e destino, certo ou errado no mapa), progresso completo e fim de trilha.

## Estrutura

- O jogo é uma página separada, em `atlas/jogo/`, com o mesmo globo e os mesmos dados (`atlas/vendor/`, `atlas/js/data.js`). A página atual do Atlas não muda e vira o destino da aba "Explorar".
- Quatro abas: **Hoje** (país do dia e a próxima missão), **Trilhas**, **Passaporte** e **Explorar**.
- Primeira visita: abertura que dá para pular e, em seguida, a primeira missão. Sem cadastro e sem tela de escolha antes de jogar.

## Missão

- Cerca de 3 minutos: 2 ou 3 passos de história no globo, intercalados com 4 a 6 desafios.
- Cada desafio tem enunciado, resposta, explicação de uma ou duas frases e a fonte a um toque ("de onde vem isso?"), com o ano do dado.
- Errar não trava: aparece a explicação, e o desafio volta no fim da missão.
- A missão fecha com três linhas: o que a pessoa aprendeu, uma ressalva honesta e o convite para a próxima.

## Os cinco tipos de desafio

O globo é o controle.

| Tipo | Regra | Exemplo |
|---|---|---|
| Tocar no país | Uma ou várias respostas certas. O país tocado acende como certo ou errado, com texto e ícone além da cor. | "Toque num país que produz mais petróleo e gás do que consome." |
| Tocar no ponto | A resposta é um marcador do globo. | "Onde fica a única saída do Golfo para o mar aberto?" |
| Maior ou menor | Dois países lado a lado, um indicador. | "Quem produz mais petróleo: Brasil ou Catar?" |
| Ligar origem e destino | Tocar os pontos na ordem do caminho. | "Leve um navio do Catar ao Japão: por quais estreitos ele passa?" |
| Certo ou errado no mapa | Uma afirmação, com a camada ligada como pista. | "A China é quem mais compra combustíveis de fora." |

Toque em país pequeno, ou em ponto muito perto de outro, no celular: a área de toque é generosa e o jogo mostra o nome do que foi tocado e pede confirmação antes de valer.

## Trilha 1: Petróleo e gargalos

Aproveita a história guiada "Os gargalos do petróleo" e os oito gargalos marítimos que o Atlas já marca.

| Missão | Ideia central |
|---|---|
| 1. Quem tem e quem precisa | Entre os países com dado, muitos não produzem o que consomem. Produtores e compradores no globo. |
| 2. A porta do Golfo | O Golfo só tem uma saída. Catar e vizinhos dependem de Ormuz. |
| 3. O caminho até a Ásia | China e Japão compram longe. O petróleo do Golfo chega por Malaca. |
| 4. O atalho e a volta | Suez e Bab el-Mandeb encurtam a viagem à Europa. Quando fecham, a rota contorna a África. |
| 5. E o Brasil? | O Brasil produz mais petróleo do que consome e mesmo assim sente o preço de fora. |

Ressalva que vale para a trilha inteira: o mapa mostra quem produz e quem consome, não o caminho de cada carga.

## País do dia

- Um país por dia, igual para todos, escolhido pela data no horário de Brasília. Não precisa de servidor.
- Seis pistas, da mais difícil à mais fácil. Ordem sugerida: o que mais exporta; regime político e blocos de que participa; faixa de população e de renda por pessoa; região do mundo; contorno do país; bandeira.
- A pessoa responde tocando no globo ou pela busca. A cada erro, abre a pista seguinte e o jogo diz a que distância e em que direção está o país certo.
- Só entram países que têm as seis pistas nos dados.
- No fim: explicação curta do país, com link para o perfil em "Explorar", e uma imagem do resultado para compartilhar, que mostra as tentativas sem revelar a resposta.

## Progresso

- **Sequência:** dias seguidos com o país do dia ou uma missão feita.
- **Passaporte:** o país ganha carimbo quando a pessoa acerta o país do dia ou um número de desafios sobre ele.
- **Revisão:** desafio errado volta no fim da missão e de novo no dia seguinte.
- Tudo fica guardado no aparelho. A tela diz isso com clareza e oferece "apagar meu progresso".

## Fim da trilha

- Tela de conclusão com as próximas trilhas fechadas.
- Botão "Quero a próxima trilha", com o texto dizendo a verdade: as próximas trilhas ainda não existem. Nada de tela de pagamento de mentira.
- Contar o toque nesse botão depende de um serviço de estatísticas, e a conta é do dono. Sem ele, não se conta nada.

## Abertura e personagem-guia

- Tom de adulto curioso: direto, com humor leve, sem infantilizar e sem posar de autoridade.
- O guia aparece na abertura, nas explicações dos desafios e no fim da missão.
- Som desligado até a pessoa ligar. Quem pede menos movimento no aparelho recebe a versão sem animação.

## Contrato comum de implementação

- **Arquivos.** Tudo do jogo fica em `atlas/jogo/` (página, estilos, código, roteiros das missões, imagens) e em `atlas/tools/` (verificadores e testes). Nenhum arquivo da página atual muda: `atlas/index.html`, `atlas/js/app.js`, `atlas/css/styles.css` e `atlas/js/data.js` ficam como estão. O que o jogo precisar da página atual, ele lê de `data.js` e de `atlas/vendor/`, ou reaproveita os módulos puros (`atlas/js/busca.js`, `recorte.js`, `series.js`).
- **Sem dependência nova**, sem chave, sem servidor, sem rede além do que a página atual já usa (bandeiras de `flagcdn.com`, que podem faltar).
- **Respostas saem dos dados.** O roteiro de uma missão descreve a regra de cada desafio (campo, comparação, país, marcador), e o jogo calcula a resposta em `data.js`. Nenhuma resposta é digitada à mão. Fato que não está nos dados só entra com fonte pública aberta, registrada no roteiro com endereço e data de leitura; sem fonte, não entra.
- **Verificador.** `atlas/tools/check-missoes.mjs` confere todas as missões contra os dados atuais: formato, toda regra com pelo menos uma resposta certa, toda resposta com fonte e ano, nenhum país ou marcador inexistente. `check-data.mjs` passa a rodá-lo, para a atualização mensal não deixar um desafio errado.
- **Fonte a um toque.** Na tela do desafio, a fonte e o ano ficam atrás de "de onde vem isso?", e não na tela principal. Não somem.
- **Estado no aparelho.** Uma chave só, `atlas.jogo`, com JSON versionado e validado na leitura e na gravação, do mesmo jeito das preferências do Atlas (`atlas.prefs`): dado inválido é ignorado com aviso, gravação negada mantém a sessão, e "apagar meu progresso" remove só essa chave. Nada sai do navegador.
- **Desenho.** Português do Brasil. Celular primeiro (375 × 812) e computador (1280 × 720). Alvos de toque de 44 px. Certo e errado nunca só pela cor. Teclado alcança tudo o que o toque alcança. Com redução de movimento, nada gira nem voa sozinho.
- **Teste de toda entrega.** 1280 px e 375 px no navegador, console sem erro novo, `node --check` nos scripts, `check-data.mjs` (com as missões) passando, e a página atual do Atlas conferida para ver que continua igual.

## Fora desta etapa

Conta, assinatura, outras trilhas, sala de crise, máquina do tempo, tutor por IA, modo turma e aplicativo nas lojas. Vídeos e arquivos de animação pesados não entram no repositório.
