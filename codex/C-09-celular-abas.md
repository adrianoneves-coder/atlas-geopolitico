# C-09 · Celular: barra de abas e telas

**Tipo:** implementação de interface. **Altera o aplicativo**, como a C-07 e a C-08 (exceção decidida pelo dono em 02/12/2026; era o item A-18, de porte G).
**Branch:** `codex/c-09-celular-abas`
**Prioridade:** o dono pediu o celular primeiro. A C-07 só começa depois que esta estiver mesclada na `main`, porque as duas mexem em `app.js` e `styles.css`.

## Contexto

No celular (até 900 px de largura) o Atlas hoje é uma folha que sobe de baixo, um menu e três faixas no topo por cima do globo. O diagnóstico de 30/11/2026 achou 14 problemas (D1 a D14) e propôs três desenhos. O dono escolheu a **proposta B**: uma barra fixa embaixo, como um aplicativo, e uma tela por assunto.

Esta tarefa monta só a estrutura. Sete itens do loop do Claude refinam cada tela depois (A-19 a A-24 e A-26): A-19 a A-22 esperam esta tarefa estar mesclada na `main`, e os outros esperam esses. Por isso, deixe cada tela num contêiner próprio e fácil de achar; o Claude vai continuar daí.

Leia antes de começar:

- `propostas/celular/LEIAME.md`: o diagnóstico (D1 a D14) e a seção "B · Barra de abas embaixo".
- `propostas/celular/b-abas.html` (com `base.css` e `conteudo.js`): o protótipo da proposta B. É referência de desenho, não código para copiar: ele usa conteúdo fixo, e o Atlas usa os dados de verdade.
- `propostas/celular/capturas/`: como o Atlas está hoje.

## Como o celular funciona hoje

Tudo em `atlas/js/app.js`, na seção `celular (até 900 px)`, e em `atlas/css/styles.css`, no bloco `@media (max-width: 900px)`:

- `mobile = matchMedia('(max-width: 900px)')`; `setSheet` abre e fecha a folha (`body.sheet-min`); `setMenu` abre o menu (`body.menu-open`).
- `layoutGlobe()` centraliza o globo entre a legenda (`#legend`) ou a barra do topo (`#topbar`) e a folha (`#right`), com `globe.globeOffset`. No modo apresentação (`ap`) usa a área acima da faixa `#apres`.
- O link: `hashNow()` monta o hash (`#pais=BR&camada=og&aba=comparar&vs=AR&sem=flux,garg`), uma função logo abaixo lê o hash e põe a tela no estado dele, e o `history.pushState` / `replaceState` grava. Valor desconhecido é ignorado.
- `select(feat, opts)` seleciona o país; `perfilHTML(p)` monta o perfil; `setLayer(id)` troca a camada; `apresentar()` e a classe `body.apresentando` cuidam do modo apresentação.
- Para depurar: `window.__atlas` (`state`, `select('BR')`, `setLayer('gdp')`).

## O que fazer

Os critérios estão em "Pronto quando", copiados do item A-18 do backlog. Em resumo:

1. **Barra embaixo**, abaixo de 900 px: Globo, Camadas, Ranking, Buscar e Mais. A aba aberta fica destacada e leva `aria-current`.
2. **Uma tela por botão**, do topo até a barra. Use os elementos que já existem (lista de camadas, ranking, busca, botões de girar, visão geral, fontes e apresentar), mudando de lugar por CSS e por classe no `body`, em vez de duplicar a interface. Duplicar quebra os eventos e dobra o trabalho dos itens seguintes.
3. **Globo limpo:** só a legenda sobre o mapa; as três faixas do topo somem no celular.
4. **País em tela inteira** com botão de voltar, vindo do globo, do ranking ou da busca. (O cartão curto sobre o globo é o item A-20, depois desta tarefa. Aqui, tocar no país abre o perfil direto.)
5. **Link e "voltar":** `tela=` no hash, uma entrada no histórico por troca de tela, e os links antigos continuam valendo.
6. **Área segura** do aparelho e `layoutGlobe` entre a legenda e a barra.
7. **Apresentação** continua funcionando e esconde a barra.
8. **Acima de 900 px nada muda.** Tudo novo fica dentro do `@media (max-width: 900px)` ou atrás de `mobile.matches`.

## Regras desta tarefa

- Interface em português do Brasil, JavaScript puro, sem dependência nova, sem biblioteca de componentes. Cores só das paletas e variáveis que já existem em `app.js` e `styles.css`.
- Nenhum dado novo: esta tarefa não toca em `data.js`, `manual.json` nem `build-data.mjs`.
- Em `app.js`, concentre o código novo na seção do celular e mude o mínimo no resto: o Claude edita o mesmo arquivo em paralelo (há PRs abertos mexendo em `app.js` e `styles.css`).
- Antes de abrir o PR (e de novo antes de tirá-lo do rascunho): `git fetch origin` e `git merge origin/main` (merge, não rebase: assim o envio é um `git push` comum, sem forçar). Resolva conflito sem apagar o trabalho do outro.
- **Testar em largura de celular.** Você não tem o navegador do Claude. Se conseguir, sirva `atlas/` com um servidor estático feito em `node` (sem instalar nada) e abra em 375 × 812 e em 1280 × 800, com o navegador que você tiver. Liste no PR o que conseguiu ver e o que não conseguiu, em "Não verificado". A conferência visual em 1280 px e 375 px é feita pela orquestradora do Claude, e o PR só vai para a aprovação do dono depois dela.
- `node --check atlas/js/app.js` e `node atlas/tools/check-data.mjs` passam.

## Arquivos que você pode criar ou alterar

- `atlas/js/app.js`
- `atlas/css/styles.css`
- `atlas/index.html` (só a marcação da barra e das telas, se não der para criar por código)
- `codex/entregas/C-09-relatorio.md`

## O que entregar no relatório

- Como ficou a estrutura: qual contêiner é cada tela, qual classe ou estado diz a tela aberta, onde fica o código de navegação. É o mapa que o Claude vai usar nos itens seguintes.
- Os valores de `tela=` aceitos no link e o que acontece com um link antigo.
- O que você conseguiu testar, em que largura e como; e o que ficou sem testar.
- Problemas do diagnóstico (D1 a D14) que esta estrutura resolve e os que ficam para os itens seguintes.

## Pronto quando

- [ ] Abaixo de 900 px há uma barra fixa embaixo com cinco botões de pelo menos 48 px de altura: Globo, Camadas, Ranking, Buscar e Mais. O botão da tela aberta fica destacado e leva `aria-current`.
- [ ] Cada botão abre uma tela que vai do topo até a barra: Globo (o mapa), Camadas (a lista de camadas e marcadores de hoje), Ranking (o ranking da camada), Buscar (campo e sugestões) e Mais (Girar, Visão geral, Fontes e Apresentar). "Fontes" abre como tela, com botão de voltar.
- [ ] Na tela Globo só a legenda da camada fica sobre o mapa, no alto, com no máximo 80 px de altura em 375 × 812; tocar nela abre Camadas. As três faixas do topo de hoje deixam de existir no celular.
- [ ] Tocar num país (no globo, no ranking ou na busca) abre o perfil numa tela inteira, com botão de voltar de pelo menos 44 px que devolve à tela de onde se veio.
- [ ] O link guarda a tela aberta (por exemplo `#tela=ranking`) e o "voltar" do navegador percorre as telas na ordem inversa. Um link antigo (`#pais=BR&camada=og`) continua abrindo o país e a camada certos.
- [ ] A barra respeita a área segura de baixo do aparelho (`env(safe-area-inset-bottom)`), e o `layoutGlobe` centraliza o globo entre a legenda e a barra.
- [ ] O modo apresentação continua funcionando no celular e esconde a barra.
- [ ] Acima de 900 px nada muda: mesma disposição e mesmos painéis de hoje.
- [ ] `node --check atlas/js/app.js` passa e `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] `codex/entregas/C-09-relatorio.md` existe.
- [ ] PR aberto com o título `C-09 · Celular: barra de abas e telas`, corpo começando por `**O que muda:**` e com as seções `## O que faz`, `## Como conferir`, `## Não verificado` e `## Quem fez` (`- Implementação: Codex`).
