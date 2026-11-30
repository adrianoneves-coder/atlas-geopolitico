# Backlog do Atlas

Fila de trabalho do modo loop. As regras estão no `CLAUDE.md`.
A ordem dentro de "Prontas" é a prioridade: o loop sempre pega o primeiro item.
Para mudar a prioridade, mude a ordem. Para pedir algo novo, escreva em "Ideias".

## Aguardando validação

_(vazio — máximo de 3 itens)_

## Prontas

### A-01 · Verificador dos dados
Criar `atlas/tools/check-data.mjs`, que lê `atlas/js/data.js` e confere se os dados estão sãos. Vira a checagem automática de todas as voltas seguintes.
- [ ] Roda com `node atlas/tools/check-data.mjs`, sem dependências, e termina com código 1 se algo falhar.
- [ ] Confere: `id`, `a2` e `a3` únicos; `lat`/`lng` dentro do intervalo; `pol` e `alin` entre −1 e 1; `risco` entre 0 e 100; valores monetários e população não negativos.
- [ ] Confere que todo parceiro comercial e todo fluxo aponta para um país que existe.
- [ ] Mostra a cobertura por campo (quantos países têm cada dado) e falha se algum campo cair mais de 10% em relação a `data/cache/cobertura.json`.
- [ ] Passa nos dados atuais. Se achar problema real, lista no relatório em vez de mascarar.

### A-02 · Link compartilhável
O endereço da página passa a guardar o que está na tela, para dar para mandar um link que abre igual.
- [ ] Camada, país selecionado, aba (perfil/comparar), país comparado e marcadores ligados ficam no `#hash` da URL.
- [ ] Abrir um link com hash restaura a tela e voa até o país.
- [ ] Voltar/avançar do navegador funcionam.
- [ ] Hash inválido não quebra nada: cai na visão geral.

### A-03 · Layout de celular
Hoje, abaixo de 900 px, a legenda e os botões do topo somem e os dois painéis disputam a tela.
- [ ] Em 375 × 812 o globo fica visível e utilizável com um país selecionado.
- [ ] Camadas e marcadores ficam num painel que abre e fecha.
- [ ] O perfil do país vira uma folha inferior que dá para recolher.
- [ ] Legenda, "Fontes" e "Visão geral" ficam acessíveis no celular.
- [ ] Nada muda em 1280 px.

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

- Camadas de energia (produção de petróleo e gás, reservas, matriz elétrica), na linha do livro do Yergin.
- Série histórica: gráfico de evolução de cada indicador no perfil do país.
- Minerais críticos e semicondutores: quem produz, quem refina.
- Comparar mais de dois países.
- Gargalos marítimos com a fatia do comércio mundial que passa por cada um.
- Histórias guiadas: textos curtos que explicam um tema e movem o mapa.
- Publicar o Atlas na web.

## Feito

_(vazio)_
