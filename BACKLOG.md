# Backlog do Atlas

Fila de trabalho do modo loop. As regras estão no `CLAUDE.md`.
O formato dos itens é lido por `tools/painel.mjs` para alimentar a Central de Projetos: mantenha os títulos `### ID · Nome` e os rótulos em negrito.
A ordem dentro de "Prontas" é a prioridade: o loop sempre pega o primeiro item.
Para mudar a prioridade, mude a ordem. Para pedir algo novo, escreva em "Ideias".

## Aguardando validação

_(máximo de 3 itens)_

### A-08 · Cartão para redes sociais
- **Porte:** M · **Modelo:** Opus 5.5
- **Branch:** `loop/a-08-cartao-redes`
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/5
- **O que faz:** o botão "Gerar cartão", no fim do perfil, baixa uma imagem de 1080 × 1350 do país, pronta para postar, com bandeira, os quatro números principais, espectro político, votos na ONU e as fontes.
- **Como testar:** abrir um país, rolar o perfil até o fim e clicar em "Gerar cartão"; repetir com a República Centro-Africana (nome longo) e Taiwan (sem votos na ONU).
- **Feito por:** Opus 5.5 (implementação), Fable 5.2 (revisão e conferência no navegador)
- [x] Botão "Gerar cartão" no perfil baixa um PNG 1080 × 1350 com bandeira, nome, 4 números principais, espectro político, voto na ONU e a fonte dos dados.
- [x] Feito com canvas, sem biblioteca nova.
- [x] Texto legível no tamanho de celular.

### A-11 · Explicações dos indicadores políticos
- **Porte:** G · **Modelo:** Fable 5.2
- **Branch:** `loop/a-11-explicacoes-politicas`
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/6
- **O que faz:** um botão "?" ao lado de cada indicador político abre uma explicação curta (o que mede, como ler, limites e fonte), e o perfil passa a dizer de onde vem e de quando é a posição no espectro político.
- **Como testar:** abrir o Brasil e clicar no "?" de "Espectro político"; fechar com Esc; abrir a China e a Itália e ler a linha da fonte; abrir a Arábia Saudita e ver por que não há espectro.
- **Feito por:** Fable 5.2 (implementação e conferência no navegador), Opus 5.5 (revisão)
- [x] Botão "?" ao lado de cada indicador político do perfil (espectro político, economia e costumes, votos na ONU, risco de tensão política, chefe de governo e partido) e na legenda das camadas políticas abre uma explicação curta: o que mede, como ler, limites e fonte com link.
- [x] Os textos ficam em `atlas/data/conceitos.json`, no formato descrito em `codex/C-03-explicacoes-indicadores.md`, entram no `data.js` por `build-data.mjs`, e cada um registra a página da fonte e a data da conferência.
- [x] O perfil mostra a base e a idade do dado do espectro político (ex.: "Global Party Survey 2019") e, quando não há dado, diz por quê.
- [x] Funciona por toque em 375 px e fecha com Esc.

### A-09 · Modo apresentação
- **Porte:** M · **Modelo:** Opus 5.5
- **Branch:** `loop/a-09-modo-apresentacao`
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/7
- **O que faz:** o botão "Apresentar" (ou a tecla P) percorre sozinho um roteiro de países e camadas, sem os painéis e com o texto em letra grande, para gravar vídeo.
- **Como testar:** clicar em "Apresentar"; deixar avançar sozinho, usar as setas e o Espaço; sair com Esc e conferir que o Atlas voltou como estava.
- **Feito por:** Opus 5.5 (implementação), Fable 5.2 (revisão e conferência no navegador)
- **Ao mesclar:** conflita em `atlas/js/app.js` com a A-08 (linha de `window.__atlas`) e com a A-11 (dois blocos novos no mesmo ponto). Quem entrar por último precisa trazer a `main` para a branch, manter os dois blocos e as duas funções, e impedir que a tecla P inicie a apresentação com uma explicação aberta (`$('#conceito').hidden`). A prévia local `previa/validacao` já está resolvida assim.
- [x] Um roteiro é uma lista de passos (país, camada, texto curto, duração) num arquivo JSON.
- [x] Tecla ou botão inicia; setas avançam e voltam; Esc sai.
- [x] Durante a apresentação os painéis laterais somem e fica só o globo com uma legenda grande.
- [x] Vem com um roteiro de exemplo de 5 passos.
- [x] Depende de A-02.

## Prontas

### A-12 · Regime político e democracia
- **Porte:** G · **Modelo:** Fable 5.2
O Atlas não diz se um país é uma democracia ou uma autocracia.
- [ ] Novos campos via `build-data.mjs`: tipo de regime (autocracia fechada, autocracia eleitoral, democracia eleitoral, democracia liberal) e índice de democracia eleitoral, do V-Dem via Our World in Data, com ano e fonte em `meta.fontes`.
- [ ] Camadas "Regime político" e "Índice de democracia" no grupo "Sociedade e política", com legenda e ranking.
- [ ] Aparece no perfil, na seção "Política", e no comparador.
- [ ] O `check-data.mjs` confere os campos novos.
- [ ] Depende de A-11.

### A-13 · Corrupção e Estado de direito
- **Porte:** G · **Modelo:** Fable 5.2
Três medidas de qualidade do governo que faltam no perfil.
- [ ] Novos campos via `build-data.mjs`: controle da corrupção, Estado de direito e eficácia do governo (Worldwide Governance Indicators, Banco Mundial), com ano e fonte em `meta.fontes`.
- [ ] Aparecem no perfil, na seção "Política", como medidores com rótulo em palavras, e no comparador.
- [ ] Camada "Controle da corrupção" no grupo "Sociedade e política", com legenda e ranking.
- [ ] O `check-data.mjs` confere os campos novos.
- [ ] Depende de A-12.

### A-10 · Funcionar sem internet
- **Porte:** P · **Modelo:** Sonnet 5.5
Hoje o globo, o contorno dos países, o céu e as bandeiras vêm de CDN.
- [ ] Bibliotecas, contorno dos países e imagem de fundo ficam em `atlas/vendor/`, com a versão e a licença anotadas.
- [ ] Com a rede desligada, o Atlas abre e funciona (as bandeiras podem faltar).

### A-14 · Corrigir chefes de governo e partidos
- **Porte:** G · **Modelo:** Fable 5.2
Hoje 31 chefes de governo aparecem sem partido, inclusive em países grandes (Colômbia, Ucrânia, Paraguai).
- [ ] Os erros apontados na auditoria do Codex são corrigidos no coletor (`build-data.mjs`) ou, quando o Wikidata não tem o dado, em `manual.json`, com a fonte e a data.
- [ ] Nenhum chefe de governo com partido confirmado na auditoria aparece sem partido.
- [ ] O perfil indica quando quem governa de fato não é o chefe de governo (ex.: líder supremo, monarca).
- [ ] Depende de C-01.

### A-15 · Forma de governo e eleições no perfil
- **Porte:** G · **Modelo:** Fable 5.2
Mostrar como o governo é escolhido e quando pode mudar.
- [ ] Os dados levantados pelo Codex entram por `build-data.mjs`, a partir de um arquivo de curadoria com fonte e data por país.
- [ ] O perfil mostra a forma de governo, como o governante chega ao cargo, a última eleição e a próxima prevista.
- [ ] Uma lista das eleições dos próximos 12 meses, com link para cada país.
- [ ] Depende de C-02.

### A-16 · Explicações dos demais indicadores
- **Porte:** P · **Modelo:** Sonnet 5.5
Levar o botão "?" para economia, comércio, energia, conflitos, religião e gasto militar.
- [ ] Os textos de `codex/entregas/C-03-conceitos.json` entram em `atlas/data/conceitos.json`, depois de conferidos.
- [ ] O botão "?" aparece nos indicadores correspondentes do perfil e na legenda das camadas.
- [ ] Depende de A-11.
- [ ] Depende de C-03.

### A-17 · Ícone e imagem de compartilhamento
- **Porte:** P · **Modelo:** Sonnet 5.5
O site não tem ícone, e o link colado em rede social aparece sem imagem.
- [ ] `atlas/index.html` aponta para os ícones de `atlas/img/` e tem as marcações de compartilhamento (título, descrição e imagem).
- [ ] O título é aplicado por código sobre `atlas/img/compartilhar.png`, sem texto gerado por IA.
- [ ] O cartão de país usa `atlas/img/fundo-cartao.png` como fundo, mantendo o texto legível.
- [ ] Depende de A-08.
- [ ] Depende de C-04.

## Bloqueadas

### A-06 · Blocos e alianças
- **Porte:** M · **Modelo:** Opus 5.5
- **Bloqueada:** o G20 entra (decidido em 2026-11-30). Falta escolher a composição: (a) a histórica, com a África do Sul e sem a Polônia, mais uma nota dizendo que o site oficial de 2026 lista a Polônia e não a África do Sul; ou (b) a lista do site oficial de 2026, com a Polônia e sem a África do Sul, mais a nota inversa.
Filtro para destacar no globo os membros de um bloco.
- [ ] Blocos: OTAN, União Europeia, BRICS, G7, G20, OPEP+, Mercosul, ASEAN.
- [ ] Membros ficam em `atlas/data/manual.json`, com a data da conferência e a fonte.
- [ ] Ao escolher um bloco, os não membros ficam esmaecidos e o painel mostra a soma de PIB e população do bloco e a fatia do mundo.
- [ ] O perfil do país lista os blocos de que ele faz parte.
- **Levantamento:** feito em 2026-11-30, lendo a página de cada fonte.
  - OTAN: 32 membros (nato.int, página atualizada em março de 2024).
  - União Europeia: 27 (european-union.europa.eu).
  - BRICS: 11, com Arábia Saudita e Indonésia (Itamaraty, página atualizada em 26/10/2026; o site brics.br não abriu).
  - G7: 7 países, mais a União Europeia como participante sem presidência (governo do Canadá).
  - G20: g20.org lista 19 "State Participants" com Polônia e sem África do Sul, e União Europeia e União Africana como "Non-State Participants".
  - OPEP: 12 membros (opec.org). Falta fonte oficial para os países de fora da OPEP na Declaração de Cooperação; a página da OPEP não traz a lista.
  - Mercosul: Argentina, Brasil, Paraguai e Uruguai; a página oficial lista também a Venezuela (suspensa) e a Bolívia (em processo de adesão).
  - ASEAN: 11, com Timor-Leste (asean.org).
- **Padrão que será usado:** só membros plenos entram no destaque e na soma; suspensos e em adesão aparecem como observação do bloco. Se preferir outro critério, diga junto com a resposta do G20.

## Com o Codex

Tarefas de outro agente de código. O loop do Claude não pega estes itens; cada um está descrito por inteiro em `codex/`, e as regras estão no `AGENTS.md`.

- C-01 · Auditoria dos dados políticos — `codex/C-01-auditoria-politica.md` — pronta para começar
- C-02 · Sistema de governo e calendário eleitoral — `codex/C-02-governo-e-eleicoes.md` — pronta para começar
- C-03 · Explicações dos indicadores de economia e energia — `codex/C-03-explicacoes-indicadores.md` — pronta para começar
- C-04 · Ícone e imagem de compartilhamento — `codex/C-04-imagens.md` — pronta para começar
- C-05 · Roteiros de conteúdo a partir dos dados — `codex/C-05-roteiros-conteudo.md` — pronta para começar
- C-06 · README público do repositório — `codex/C-06-readme.md` — pronta para começar

## Ideias

Coisas maiores ou que dependem de uma decisão sua. Não entram no loop até você mover para "Prontas".

- Série histórica: gráfico de evolução de cada indicador no perfil do país.
- Minerais críticos e semicondutores: quem produz, quem refina.
- Comparar mais de dois países.
- Gargalos marítimos com a fatia do comércio mundial que passa por cada um.
- Histórias guiadas: textos curtos que explicam um tema e movem o mapa.
- Cores das camadas: hoje quase tudo é vermelho ou azul, e isso confunde quando se troca de camada ou se olha um marcador. Estudar paletas diferentes por camada, sem perder a leitura para daltônicos. (pedido em 2026-11-30)
- Ranking das camadas de dois lados (ex.: saldo comercial de combustíveis): poder abrir "ver todos" só de um lado, só importadores ou só exportadores. A visão inicial com as duas colunas continua; o detalhe é que hoje, para ver quem vem depois dos primeiros de um lado, é preciso rolar a lista inteira. (pedido em 2026-11-30)
- Central de Projetos na área de trabalho: acompanhar as duas filas (loop e Codex) e as entregas de um jeito mais fácil de abrir no PC. Falta definir o formato. (pedido em 2026-11-30)
- "O que mudou": comparar cada coleta com a anterior e listar as maiores mudanças por país. Rende conteúdo a cada atualização.
- Linha do tempo dos conflitos: mortes por mês em cada zona, já que o UCDP vem mensal.
- Indicadores macro: inflação, juros, dívida pública e desemprego (FMI e Banco Mundial).
- Demografia: idade mediana, urbanização e crescimento da população.
- Comparar o país com a média da região ou do bloco.
- Baixar os dados da camada atual em CSV.
- Modo quiz: adivinhar o país pelo indicador.
- Espectro político mais completo: usar o V-Party (V-Dem) para os 36 países sem dado e para atualizar a base de 2019.
- Sanções e embargos em vigor (falta achar fonte pública estruturada).

## Feito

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
