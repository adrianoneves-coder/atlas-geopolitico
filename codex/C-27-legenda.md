# C-27 · Legenda sem sobreposição no computador

**Tipo:** implementação de interface. **Altera o aplicativo**, como a C-07, a C-08 e a C-09 (o dono pediu em 2026-12-14 que as tarefas de desenho, experiência de uso e acessibilidade do plano 1.3 a 2.0 passem ao Codex; era o item A-49, de porte P).
**Branch:** `codex/c-27-legenda`
**Meta:** 1.3 do plano 1.3 a 2.0 (`docs/plano-1.3-a-2.0.md`).
**Ordem:** Não espera nenhuma outra tarefa. A C-28 e a C-29 só começam com esta mesclada.

## Contexto

No computador (acima de 900 px), a legenda da camada fica embaixo, entre o painel da esquerda (`#left`) e o da direita (`#right`). É o `<footer id="legend">`, desenhado por `renderLegend()` em `atlas/js/app.js`, com um bloco `.lg-block` para a escala da camada, outro para as zonas de conflito (quando `state.show.conf` está ligado) e outro para as rotas de comércio (`state.show.flux`). Os gargalos são um marcador também, mas não têm bloco na legenda. O estilo está em `atlas/css/styles.css` (`#legend`, `.lg-block`, `.lg-scale`, `.lg-cats`).

Com um país aberto e os marcadores ligados (o link com `sem=nenhum` liga os três), os três blocos não cabem entre os painéis e o texto da legenda passa por cima do perfil. Para ver: abra `#pais=BR&camada=infl&sem=nenhum` em 1280 × 720.

No celular (até 900 px) a legenda tem regras próprias, dentro de `@media (max-width: 900px)`. Elas são assunto da C-29: aqui, não mexa nelas.

## O que fazer

Ajustar `#legend`, `.lg-block` e a área útil entre `#left` e `#right`, para a legenda nunca cobrir o perfil nem o menu.

1. A legenda ocupa só o espaço livre entre os dois painéis, qualquer que seja a largura deles.
2. Quando o espaço é pouco, as faixas empilham, ou a legenda mostra o essencial (camada e escala) e um botão abre os detalhes. Escolha a forma mais simples que atenda aos critérios e diga qual foi no relatório.
3. A explicação da escala e o estado "sem dado" continuam ao alcance do mouse e do teclado.
4. `layoutGlobe()` continua centralizando o globo na área livre.

## Regras desta tarefa

- Interface em português do Brasil, JavaScript puro, sem dependência nova, sem biblioteca de componentes e sem fonte externa. Cores só das paletas e variáveis que já existem em `app.js` e `styles.css`; as escalas das camadas (validadas para daltonismo) não mudam.
- Nenhum dado novo: esta tarefa não toca em `atlas/js/data.js`, `atlas/data/manual.json` nem na coleta.
- Siga o "Contrato comum de implementação" de `docs/plano-1.3-a-2.0.md` (desenho, estado, teste de toda entrega). Links antigos, Voltar, Avançar e recarga continuam funcionando.
- O Claude edita `app.js` e `styles.css` ao mesmo tempo, em outros itens da meta. Mude o mínimo fora da área desta tarefa. Antes de abrir o PR e de novo antes de tirá-lo do rascunho: `git fetch origin` e `git merge origin/main` (merge, não rebase: o envio é um `git push` comum, sem forçar). Resolva conflito sem apagar o trabalho do outro.
- **Teste na largura certa.** Sirva `atlas/` com um servidor estático feito em `node` (sem instalar nada) e abra com o navegador que você tiver. Liste no PR o que conseguiu ver, em que largura, e o que não conseguiu, em "Não verificado". Não declare teste em aparelho físico quando for simulado.
- A revisão do código é do Claude (outro modelo), e a conferência no navegador é da orquestradora, que mescla o PR quando as duas passarem (exceção temporária do plano 1.3 a 2.0, no topo do `BACKLOG.md`). Achados voltam pela caixa de pedidos, e você corrige na mesma branch. Você não mescla.
- Abaixo de 900 px nada muda: tudo novo fica fora do `@media (max-width: 900px)` ou atrás de `!mobile.matches`.
- `node --check atlas/js/app.js` e `node atlas/tools/check-data.mjs` passam.

## Arquivos que você pode criar ou alterar

- `atlas/js/app.js`
- `atlas/css/styles.css`
- `atlas/index.html` (só a marcação que não der para criar por código)
- `codex/entregas/C-27-relatorio.md`

## O que entregar no relatório

Como a legenda decide entre uma linha, faixas empilhadas e detalhes recolhidos; quais seletores e funções mudaram; o que foi visto em cada largura e tema; o que ficou sem testar.

## Pronto quando

- [ ] Em 1280 × 720 com Brasil aberto e `sem=nenhum`, nenhuma faixa, rótulo ou botão cobre o perfil ou o menu.
- [ ] Testar PIB, inflação, categorias (religião, regime) e nomes longos nos dois temas (Escuro e Verde clássico). Em pouco espaço, empilhar faixas ou permitir expandir detalhes.
- [ ] Nenhum controle fica inacessível em 901 px e com zoom ampliado. A explicação da escala e o estado sem dados continuam acessíveis.
- [ ] Abaixo de 900 px a legenda fica como está hoje.
- [ ] `node --check atlas/js/app.js` passa e `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] `codex/entregas/C-27-relatorio.md` existe.
- [ ] PR aberto com o título `C-27 · Legenda sem sobreposição no computador`, corpo começando por `**O que muda:**` e com as seções `## O que faz`, `## Como conferir`, `## Não verificado` e `## Quem fez` (`- Implementação: Codex`), e aviso na caixa de pedidos.
