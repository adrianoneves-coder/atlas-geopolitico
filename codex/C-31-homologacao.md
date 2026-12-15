# C-31 · Homologação técnica de acessibilidade e desempenho

**Tipo:** implementação de interface. **Altera o aplicativo**, como a C-07, a C-08 e a C-09 (o dono pediu em 2026-12-14 que as tarefas de desenho, experiência de uso e acessibilidade do plano 1.3 a 2.0 passem ao Codex; era o item A-60, de porte M).
**Branch:** `codex/c-31-homologacao`
**Meta:** 1.3 do plano 1.3 a 2.0 (`docs/plano-1.3-a-2.0.md`).
**Ordem:** É a última tarefa da meta 1.3: só começa com a A-51, a A-52, a A-54, a A-56, a A-58 e a C-30 mescladas na `main`.

## Contexto

A meta 1.3 mexe na navegação, na busca, no ranking, nos cartões, nos painéis e no celular. Esta tarefa refaz os percursos da meta do começo ao fim, mede o que mudou e corrige as regressões localizadas que achar. Não é para criar funcionalidade.

Os percursos e os links de partida estão em `docs/plano-1.3-a-2.0.md` ("Caminhos para testar" e os critérios de cada item da versão 1.3).

## O que fazer

1. **Teclado:** completar busca, troca de camada, perfil, comparação, bloco e retorno só pelo teclado. Conferir ordem e visibilidade do foco, nomes acessíveis e estados anunciados.
2. **Contraste:** texto comum com pelo menos 4,5 para 1 nos dois temas. Diga como mediu.
3. **Redução de movimento:** com `prefers-reduced-motion`, nada gira nem desliza sozinho, desde o primeiro quadro.
4. **Desempenho:** mediana de três cargas e de três trocas de camada, em 1280 × 720 e em 375 × 812, antes (commit anterior à meta 1.3, `d8a9ea6`) e depois (a `main` de agora), com o mesmo navegador e a mesma condição de cache. Piora que se repete é investigada; o que não der para medir fica registrado como limite.
5. **Robustez:** trocar a largura e abrir e fechar painéis várias vezes sem acumular eventos, duplicar o canvas do globo ou perder a seleção. Conferir links antigos, histórias e uso sem rede com os recursos locais.
6. **Corrigir** só regressão localizada, com a causa explicada. Defeito maior vira nota no relatório, para entrar na fila.

## Regras desta tarefa

- Interface em português do Brasil, JavaScript puro, sem dependência nova, sem biblioteca de componentes e sem fonte externa. Cores só das paletas e variáveis que já existem em `app.js` e `styles.css`; as escalas das camadas (validadas para daltonismo) não mudam.
- Nenhum dado novo: esta tarefa não toca em `atlas/js/data.js`, `atlas/data/manual.json` nem na coleta.
- Siga o "Contrato comum de implementação" de `docs/plano-1.3-a-2.0.md` (desenho, estado, teste de toda entrega). Links antigos, Voltar, Avançar e recarga continuam funcionando.
- O Claude edita `app.js` e `styles.css` ao mesmo tempo, em outros itens da meta. Mude o mínimo fora da área desta tarefa. Antes de abrir o PR e de novo antes de tirá-lo do rascunho: `git fetch origin` e `git merge origin/main` (merge, não rebase: o envio é um `git push` comum, sem forçar). Resolva conflito sem apagar o trabalho do outro.
- **Teste na largura certa.** Sirva `atlas/` com um servidor estático feito em `node` (sem instalar nada) e abra com o navegador que você tiver. Liste no PR o que conseguiu ver, em que largura, e o que não conseguiu, em "Não verificado". Não declare teste em aparelho físico quando for simulado.
- A revisão do código é do Claude (outro modelo), e a conferência no navegador é da orquestradora, que mescla o PR quando as duas passarem (exceção temporária do plano 1.3 a 2.0, no topo do `BACKLOG.md`). Achados voltam pela caixa de pedidos, e você corrige na mesma branch. Você não mescla.
- Medição é a que você fez nesta execução, com o procedimento escrito. Sem navegador disponível, diga isso em "Não verificado": a orquestradora completa a medição no navegador dela.
- `node --check atlas/js/app.js` e `node atlas/tools/check-data.mjs` passam.

## Arquivos que você pode criar ou alterar

- `atlas/js/app.js`
- `atlas/css/styles.css`
- `atlas/index.html` (só a marcação que não der para criar por código)
- `codex/entregas/C-31-relatorio.md`

## O que entregar no relatório

A tabela de percursos (passou, falhou, corrigido), as medidas de contraste, as medianas de desempenho com o procedimento e o ambiente, as correções feitas com a causa de cada uma e a lista do que não foi possível verificar.

## Pronto quando

- [ ] Busca, troca de camada, perfil, comparação, bloco e retorno completos só pelo teclado. Foco, nomes, redução de movimento e contraste de texto comum de pelo menos 4,5 para 1 conferidos.
- [ ] Mediana de três cargas e três trocas de camada por largura, com cache e navegador equivalentes. Piora reproduzível investigada e limites registrados. Nenhum teste em aparelho físico declarado quando foi simulado.
- [ ] Trocar largura e abrir e fechar painéis repetidamente não acumula eventos, não duplica o canvas e não perde a seleção. Links antigos, histórias e uso sem rede com recursos locais conferidos.
- [ ] `node --check atlas/js/app.js` passa e `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] `codex/entregas/C-31-relatorio.md` existe.
- [ ] PR aberto com o título `C-31 · Homologação técnica de acessibilidade e desempenho`, corpo começando por `**O que muda:**` e com as seções `## O que faz`, `## Como conferir`, `## Não verificado` e `## Quem fez` (`- Implementação: Codex`), e aviso na caixa de pedidos.
