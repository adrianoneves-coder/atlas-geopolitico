# C-29 · Celular com legenda expansível e cartão deslizável

**Tipo:** implementação de interface. **Altera o aplicativo**, como a C-07, a C-08 e a C-09 (o dono pediu em 2026-12-14 que as tarefas de desenho, experiência de uso e acessibilidade do plano 1.3 a 2.0 passem ao Codex; era o item A-57, de porte G).
**Branch:** `codex/c-29-celular-cartao`
**Meta:** 1.3 do plano 1.3 a 2.0 (`docs/plano-1.3-a-2.0.md`).
**Ordem:** Só começa com a A-61 (navegação ao mudar a largura), a C-27 (legenda), a A-55 (indicador escolhido em primeiro lugar) e a C-28 (painéis, que mexe nos mesmos arquivos) mescladas na `main`. A C-30 espera esta.

## Contexto

No celular (até 900 px) o Atlas tem uma barra fixa embaixo e uma tela por assunto (sua tarefa C-09; o mapa da estrutura está em `codex/entregas/C-09-relatorio.md`). Na tela Globo, tocar num país abre um cartão curto sobre o mapa (`cartaoHTML()`), e "ver perfil" abre a tela inteira (`paisCelularHTML()`). A legenda fica no alto, resumida, com as regras do bloco `@media (max-width: 900px)` de `atlas/css/styles.css`.

Problemas de hoje: a legenda resumida corta faixas e pede rolagem lateral nas categorias; o cartão tem um tamanho só; e a tela deitada (844 × 390) nunca foi ajustada para o cartão (a pendência está anotada em "Ideias", no `BACKLOG.md`, desde a A-20). Meça como ele fica hoje antes de mudar e registre no relatório.

## O que fazer

Manter a barra inferior e a estrutura de telas.

1. **Cartão em três alturas** na tela Globo: compacto, intermediário e expandido. Troca por alça de arrastar e por botões equivalentes, com nome acessível; pelo teclado também.
2. **Gestos separados:** arrastar a alça move o cartão; rolar dentro do cartão rola o conteúdo; arrastar o mapa gira o globo. Um gesto não dispara o outro.
3. **Legenda expansível:** resumida, diz a camada e a unidade; expandida, mostra todas as faixas com quebra de linha e rolagem vertical, sem rolagem horizontal obrigatória.
4. **Tela deitada** (844 × 390): o cartão não cobre o comando de voltar, e o globo fica centralizado na área livre (`layoutGlobe()`).
5. **Voltar** desfaz a expansão do cartão antes de sair da tela, quando couber, sem criar uma entrada no histórico por arraste.
6. Filtros ativos (bloco, marcadores desligados) ficam visíveis, e o cabeçalho do comparador fica fixo ao rolar.

## Regras desta tarefa

- Interface em português do Brasil, JavaScript puro, sem dependência nova, sem biblioteca de componentes e sem fonte externa. Cores só das paletas e variáveis que já existem em `app.js` e `styles.css`; as escalas das camadas (validadas para daltonismo) não mudam.
- Nenhum dado novo: esta tarefa não toca em `atlas/js/data.js`, `atlas/data/manual.json` nem na coleta.
- Siga o "Contrato comum de implementação" de `docs/plano-1.3-a-2.0.md` (desenho, estado, teste de toda entrega). Links antigos, Voltar, Avançar e recarga continuam funcionando.
- O Claude edita `app.js` e `styles.css` ao mesmo tempo, em outros itens da meta. Mude o mínimo fora da área desta tarefa. Antes de abrir o PR e de novo antes de tirá-lo do rascunho: `git fetch origin` e `git merge origin/main` (merge, não rebase: o envio é um `git push` comum, sem forçar). Resolva conflito sem apagar o trabalho do outro.
- **Teste na largura certa.** Sirva `atlas/` com um servidor estático feito em `node` (sem instalar nada) e abra com o navegador que você tiver. Liste no PR o que conseguiu ver, em que largura, e o que não conseguiu, em "Não verificado". Não declare teste em aparelho físico quando for simulado.
- A revisão do código é do Claude (outro modelo), e a conferência no navegador é da orquestradora, que mescla o PR quando as duas passarem (exceção temporária do plano 1.3 a 2.0, no topo do `BACKLOG.md`). Achados voltam pela caixa de pedidos, e você corrige na mesma branch. Você não mescla.
- Acima de 900 px nada muda: tudo novo fica dentro do `@media (max-width: 900px)` ou atrás de `mobile.matches`.
- Respeite `prefers-reduced-motion`: sem animação de deslize quando a redução de movimento estiver ligada.
- `node --check atlas/js/app.js` e `node atlas/tools/check-data.mjs` passam.

## Arquivos que você pode criar ou alterar

- `atlas/js/app.js`
- `atlas/css/styles.css`
- `atlas/index.html` (só a marcação que não der para criar por código)
- `codex/entregas/C-29-relatorio.md`

## O que entregar no relatório

Como o cartão guarda a altura (classe ou estado), como os gestos foram separados, o que acontece com o Voltar em cada altura, o que foi visto em 375 × 812 e 844 × 390 e o que ficou sem testar (em especial toque de verdade, se o teste foi com mouse).

## Pronto quando

- [ ] A legenda resumida identifica a camada e a unidade. Todas as faixas cabem na expansão por quebra de linha e rolagem vertical. Sem rolagem horizontal obrigatória.
- [ ] Em 375 × 812 e 844 × 390 o cartão não cobre o comando de voltar. Recentralizar traz o foco ao país. Trocar de camada ou abrir território pelo link mantém navegação coerente.
- [ ] Abrir e fechar por botão, arraste e teclado. Voltar desfaz a expansão antes de sair quando aplicável. Filtros ativos visíveis e cabeçalho do comparador fixo.
- [ ] Acima de 900 px nada muda.
- [ ] `node --check atlas/js/app.js` passa e `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] `codex/entregas/C-29-relatorio.md` existe.
- [ ] PR aberto com o título `C-29 · Celular com legenda expansível e cartão deslizável`, corpo começando por `**O que muda:**` e com as seções `## O que faz`, `## Como conferir`, `## Não verificado` e `## Quem fez` (`- Implementação: Codex`), e aviso na caixa de pedidos.
