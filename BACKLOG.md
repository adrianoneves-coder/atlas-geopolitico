# Backlog do Atlas

Fila de trabalho do modo loop. As regras estão no `CLAUDE.md`.
A ordem dentro de "Prontas" é a prioridade: o loop sempre pega o primeiro item.
Para mudar a prioridade, mude a ordem. Para pedir algo novo, escreva em "Ideias".

## Aguardando validação

_(máximo de 3 itens)_

### A-01 · Verificador dos dados
- **Branch:** `loop/a-01-verificador-dados`
- **O que faz:** `atlas/tools/check-data.mjs` confere identificadores, intervalos, referências entre países, conflitos, gargalos, fontes e a cobertura por campo; sai com código 1 se houver erro.
- **Como testar:** `git checkout loop/a-01-verificador-dados` e `node atlas/tools/check-data.mjs`. Deve terminar em "OK: nenhum erro".
- **Conferido:** passa nos dados atuais (173 países, nenhum problema real encontrado). Em cópias com defeito plantado, acusou código repetido, valor fora do intervalo, parceiro inexistente, queda de cobertura e arquivo quebrado.
- **Não muda a interface**, então não há captura de tela.

### A-02 · Link compartilhável
- **Branch:** `loop/a-02-link-compartilhavel`
- **O que faz:** a URL passa a guardar camada, país, aba, país comparado e marcadores desligados, no formato `#pais=BR&camada=og&aba=comparar&vs=AR&sem=flux`. Só entra o que foge do padrão.
- **Como testar:** `git checkout loop/a-02-link-compartilhavel`, abrir o Atlas, clicar num país e trocar de camada: o endereço muda. Copiar o endereço numa aba nova: abre igual. Voltar e avançar do navegador desfazem e refazem.
- **Conferido no preview:** cada um dos 5 tipos de mudança atualiza o endereço; 5 voltas e 2 avanços restauraram o estado certo; link completo abriu no Japão × Alemanha com a camada e os marcadores do link; link com valores inválidos caiu na visão geral e limpou o endereço; funciona em 1280 px e em 375 px; nenhum erro novo no console.

## Prontas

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

- Série histórica: gráfico de evolução de cada indicador no perfil do país.
- Minerais críticos e semicondutores: quem produz, quem refina.
- Comparar mais de dois países.
- Gargalos marítimos com a fatia do comércio mundial que passa por cada um.
- Histórias guiadas: textos curtos que explicam um tema e movem o mapa.
- Publicar o Atlas na web.

## Feito

_(vazio)_
