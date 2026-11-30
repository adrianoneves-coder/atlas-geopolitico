# Backlog do Atlas

Fila de trabalho do modo loop. As regras estão no `CLAUDE.md`.
O formato dos itens é lido por `tools/painel.mjs` para alimentar a Central de Projetos: mantenha os títulos `### ID · Nome` e os rótulos em negrito.
A ordem dentro de "Prontas" é a prioridade: o loop sempre pega o primeiro item.
Para mudar a prioridade, mude a ordem. Para pedir algo novo, escreva em "Ideias".

## Aguardando validação

_(máximo de 3 itens)_

### A-04 · Ranking completo
- **Porte:** P · **Modelo:** Sonnet 5.5
- **Branch:** `loop/a-04-ranking-completo`
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/1
- **O que faz:** o ranking ganha o botão "Ver todos", que abre a lista inteira da camada, e o perfil mostra a posição do país na camada atual.
- **Como testar:** sem país selecionado, clicar em "Ver todos (168)" e rolar a lista; trocar para "Espectro político" e ver a lista única numerada; abrir o Brasil e conferir "11º de 168 em PIB nominal" abaixo do nome.
- **Feito por:** Sonnet 5.5 (implementação), Opus 5.5 (revisão), Fable 5.2 (conferência no navegador)
- [x] Botão "Ver todos" expande a lista inteira da camada atual, com rolagem.
- [x] Com um país selecionado, o perfil mostra a posição dele na camada atual (ex.: "9º de 168").
- [x] Funciona nas camadas sequenciais e nas divergentes.

### A-05 · Busca melhor
- **Porte:** M · **Modelo:** Opus 5.5
- **Branch:** `loop/a-05-busca-melhor`
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/2
- **O que faz:** a busca ganha uma lista de sugestões própria, com bandeira, que acha por trecho do nome, sem acento, e pelo código do país.
- **Como testar:** digitar "guine" e percorrer com as setas e Enter; digitar "BR", "bra" e "usa"; no celular, tocar numa sugestão.
- **Feito por:** Opus 5.5 (implementação), Fable 5.2 (revisão e conferência no navegador)
- [x] Lista de sugestões própria, com bandeira, navegável por setas e Enter.
- [x] Acha por trecho do nome, sem acento, e pelo código (BR, BRA).
- [x] Funciona por toque em 375 px.

### A-07 · Camada de gasto militar
- **Porte:** G · **Modelo:** Fable 5.2
- **Branch:** `loop/a-07-gasto-militar`
- **PR:** https://github.com/adrianoneves-coder/atlas-geopolitico/pull/3
- **O que faz:** duas camadas novas mostram o gasto militar de cada país, em dólares e como parte do PIB, com dados do SIPRI (via Banco Mundial) em 149 países; o número também aparece no perfil e no comparador.
- **Como testar:** escolher "Gasto militar" e "Gasto militar (% do PIB)" em "Sociedade e política"; abrir o Brasil e a Costa Rica e ver a seção "Gasto militar"; conferir as duas linhas novas em "Comparar" e o SIPRI em "Fontes".
- **Feito por:** Fable 5.2 (implementação e conferência no navegador), Opus 5.5 (revisão)
- [x] Novos campos via `build-data.mjs`: gasto militar em US$ e em % do PIB (Banco Mundial, dados do SIPRI).
- [x] Duas camadas novas no grupo "Sociedade e política", com legenda, ranking e fonte em "Fontes".
- [x] Aparece no perfil do país e no comparador.
- [x] Depende de A-01.

## Prontas

### A-08 · Cartão para redes sociais
- **Porte:** M · **Modelo:** Opus 5.5
Gerar uma imagem pronta para postar a partir do perfil de um país.
- [ ] Botão "Gerar cartão" no perfil baixa um PNG 1080 × 1350 com bandeira, nome, 4 números principais, espectro político, voto na ONU e a fonte dos dados.
- [ ] Feito com canvas, sem biblioteca nova.
- [ ] Texto legível no tamanho de celular.

### A-09 · Modo apresentação
- **Porte:** M · **Modelo:** Opus 5.5
Para gravar vídeo: um roteiro de câmera que passa por países e camadas sozinho.
- [ ] Um roteiro é uma lista de passos (país, camada, texto curto, duração) num arquivo JSON.
- [ ] Tecla ou botão inicia; setas avançam e voltam; Esc sai.
- [ ] Durante a apresentação os painéis laterais somem e fica só o globo com uma legenda grande.
- [ ] Vem com um roteiro de exemplo de 5 passos.
- [ ] Depende de A-02.

### A-10 · Funcionar sem internet
- **Porte:** P · **Modelo:** Sonnet 5.5
Hoje o globo, o contorno dos países, o céu e as bandeiras vêm de CDN.
- [ ] Bibliotecas, contorno dos países e imagem de fundo ficam em `atlas/vendor/`, com a versão e a licença anotadas.
- [ ] Com a rede desligada, o Atlas abre e funciona (as bandeiras podem faltar).

## Bloqueadas

### A-06 · Blocos e alianças
- **Porte:** M · **Modelo:** Opus 5.5
- **Bloqueada:** como tratar o G20? O site oficial de 2026 (g20.org, presidência dos EUA) lista a Polônia entre os participantes e não lista a África do Sul. Opções: (a) composição histórica do grupo, com a África do Sul e sem a Polônia; (b) a lista do site oficial de 2026; (c) deixar o G20 de fora por enquanto.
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

## Ideias

Coisas maiores ou que dependem de uma decisão sua. Não entram no loop até você mover para "Prontas".

- Série histórica: gráfico de evolução de cada indicador no perfil do país.
- Minerais críticos e semicondutores: quem produz, quem refina.
- Comparar mais de dois países.
- Gargalos marítimos com a fatia do comércio mundial que passa por cada um.
- Histórias guiadas: textos curtos que explicam um tema e movem o mapa.

## Feito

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
