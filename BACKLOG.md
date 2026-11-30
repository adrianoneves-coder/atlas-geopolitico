# Backlog do Atlas

Fila de trabalho do modo loop. As regras estão no `CLAUDE.md`.
A ordem dentro de "Prontas" é a prioridade: o loop sempre pega o primeiro item.
Para mudar a prioridade, mude a ordem. Para pedir algo novo, escreva em "Ideias".

## Aguardando validação

_(máximo de 3 itens)_

_(vazio)_

## Prontas

### A-04 · Ranking completo
O ranking mostra só os 10 primeiros.
- [ ] Botão "Ver todos" expande a lista inteira da camada atual, com rolagem.
- [ ] Com um país selecionado, o perfil mostra a posição dele na camada atual (ex.: "9º de 168").
- [ ] Funciona nas camadas sequenciais e nas divergentes.

### A-05 · Busca melhor
A busca usa a lista nativa do navegador, que é ruim no celular e só acha pelo nome exato.
- [ ] Lista de sugestões própria, com bandeira, navegável por setas e Enter.
- [ ] Acha por trecho do nome, sem acento, e pelo código (BR, BRA).
- [ ] Funciona por toque em 375 px.

### A-06 · Blocos e alianças
Filtro para destacar no globo os membros de um bloco.
- [ ] Blocos: OTAN, União Europeia, BRICS, G7, G20, OPEP+, Mercosul, ASEAN.
- [ ] Membros ficam em `atlas/data/manual.json`, com a data da conferência e a fonte.
- [ ] Ao escolher um bloco, os não membros ficam esmaecidos e o painel mostra a soma de PIB e população do bloco e a fatia do mundo.
- [ ] O perfil do país lista os blocos de que ele faz parte.

### A-07 · Camada de gasto militar
- [ ] Novos campos via `build-data.mjs`: gasto militar em US$ e em % do PIB (Banco Mundial, dados do SIPRI).
- [ ] Duas camadas novas no grupo "Sociedade e política", com legenda, ranking e fonte em "Fontes".
- [ ] Aparece no perfil do país e no comparador.
- [ ] Depende de A-01.

### A-08 · Cartão para redes sociais
Gerar uma imagem pronta para postar a partir do perfil de um país.
- [ ] Botão "Gerar cartão" no perfil baixa um PNG 1080 × 1350 com bandeira, nome, 4 números principais, espectro político, voto na ONU e a fonte dos dados.
- [ ] Feito com canvas, sem biblioteca nova.
- [ ] Texto legível no tamanho de celular.

### A-09 · Modo apresentação
Para gravar vídeo: um roteiro de câmera que passa por países e camadas sozinho.
- [ ] Um roteiro é uma lista de passos (país, camada, texto curto, duração) num arquivo JSON.
- [ ] Tecla ou botão inicia; setas avançam e voltam; Esc sai.
- [ ] Durante a apresentação os painéis laterais somem e fica só o globo com uma legenda grande.
- [ ] Vem com um roteiro de exemplo de 5 passos.
- [ ] Depende de A-02.

### A-10 · Funcionar sem internet
Hoje o globo, o contorno dos países, o céu e as bandeiras vêm de CDN.
- [ ] Bibliotecas, contorno dos países e imagem de fundo ficam em `atlas/vendor/`, com a versão e a licença anotadas.
- [ ] Com a rede desligada, o Atlas abre e funciona (as bandeiras podem faltar).

## Bloqueadas

_(vazio)_

## Ideias

Coisas maiores ou que dependem de uma decisão sua. Não entram no loop até você mover para "Prontas".

- **Fluxo de trabalho (pedido em 29/11, fazer depois da validação de A-01 a A-03):** tarefas com vários agentes e modelo escolhido por tipo de tarefa (mais barato no simples, Opus 5.5 onde couber, Fable no difícil); e um painel para acompanhar o que cada funcionalidade fez e o que foi lançado, na visão de PO/CTO.
- Série histórica: gráfico de evolução de cada indicador no perfil do país.
- Minerais críticos e semicondutores: quem produz, quem refina.
- Comparar mais de dois países.
- Gargalos marítimos com a fatia do comércio mundial que passa por cada um.
- Histórias guiadas: textos curtos que explicam um tema e movem o mapa.
- Publicar o Atlas na web.

## Feito

- **A-03 · Layout de celular** — aprovada em 29/11/2026. Abaixo de 900 px: topo em uma linha com botão "Camadas", perfil do país em folha inferior que recolhe, legenda compacta, câmera ajustada para tela em pé.
- **A-02 · Link compartilhável** — aprovada em 29/11/2026. A URL guarda país, camada, aba, comparação e marcadores; voltar e avançar do navegador funcionam.
- **A-01 · Verificador dos dados** — aprovada em 29/11/2026. `node atlas/tools/check-data.mjs` confere os dados e falha se houver erro.
