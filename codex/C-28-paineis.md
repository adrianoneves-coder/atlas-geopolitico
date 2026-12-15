# C-28 · Painéis ajustáveis e modo de globo ampliado

**Tipo:** implementação de interface. **Altera o aplicativo**, como a C-07, a C-08 e a C-09 (o dono pediu em 2026-12-14 que as tarefas de desenho, experiência de uso e acessibilidade do plano 1.3 a 2.0 passem ao Codex; era o item A-53, de porte G).
**Branch:** `codex/c-28-paineis`
**Meta:** 1.3 do plano 1.3 a 2.0 (`docs/plano-1.3-a-2.0.md`).
**Ordem:** Só começa com a C-27 (legenda) e a A-50 (navegação por assuntos, do Claude) mescladas na `main`. A C-30 espera esta.

## Contexto

No computador o Atlas tem dois painéis fixos por cima do globo: `#left` (busca, blocos, camadas, marcadores) e `#right` (perfil, ranking, comparação, desenhado por `renderRight()`). `layoutGlobe()` desloca o globo para o centro da área livre, e a legenda (`#legend`, ajustada na C-27) fica entre os dois.

Quem quer olhar o mapa não tem como recolher os painéis nem mudar a largura deles. Esta tarefa dá esse controle, só acima de 900 px. A A-50 terá reorganizado o painel esquerdo em grupos: leia o que ela deixou antes de começar.

## O que fazer

1. **Recolher e reabrir** cada lateral por botão, com `aria-expanded` e nome acessível. O botão de reabrir fica sempre visível.
2. **Ajustar a largura** de cada lateral por uma alça de arrastar e pelo teclado (setas na alça, com `role="separator"` e os valores em `aria-valuenow`, `aria-valuemin` e `aria-valuemax`). A largura tem mínimo e máximo, para o globo continuar utilizável.
3. **Modo de foco** (globo ampliado): esconde as duas laterais de uma vez, sem depender da API de tela cheia do navegador. Esc sai primeiro do diálogo que estiver aberto e só depois do modo de foco.
4. `layoutGlobe()` e a legenda acompanham a área central a cada mudança, sem recriar o globo.
5. Ao cruzar 900 px para baixo, o espaço reservado às laterais é liberado e vale o desenho do celular; ao voltar, a largura escolhida é retomada.
6. Largura e estado recolhido podem ficar guardados só no dispositivo (`localStorage`, como já faz a chave `atlas.aparencia`), com valor inválido ignorado. Um link explícito não depende disso. A A-58 (favoritos e preferências, do Claude) mexe em preferências locais: use uma chave própria e diga qual no relatório.

## Regras desta tarefa

- Interface em português do Brasil, JavaScript puro, sem dependência nova, sem biblioteca de componentes e sem fonte externa. Cores só das paletas e variáveis que já existem em `app.js` e `styles.css`; as escalas das camadas (validadas para daltonismo) não mudam.
- Nenhum dado novo: esta tarefa não toca em `atlas/js/data.js`, `atlas/data/manual.json` nem na coleta.
- Siga o "Contrato comum de implementação" de `docs/plano-1.3-a-2.0.md` (desenho, estado, teste de toda entrega). Links antigos, Voltar, Avançar e recarga continuam funcionando.
- O Claude edita `app.js` e `styles.css` ao mesmo tempo, em outros itens da meta. Mude o mínimo fora da área desta tarefa. Antes de abrir o PR e de novo antes de tirá-lo do rascunho: `git fetch origin` e `git merge origin/main` (merge, não rebase: o envio é um `git push` comum, sem forçar). Resolva conflito sem apagar o trabalho do outro.
- **Teste na largura certa.** Sirva `atlas/` com um servidor estático feito em `node` (sem instalar nada) e abra com o navegador que você tiver. Liste no PR o que conseguiu ver, em que largura, e o que não conseguiu, em "Não verificado". Não declare teste em aparelho físico quando for simulado.
- A revisão do código é do Claude (outro modelo), e a conferência no navegador é da orquestradora, que mescla o PR quando as duas passarem (exceção temporária do plano 1.3 a 2.0, no topo do `BACKLOG.md`). Achados voltam pela caixa de pedidos, e você corrige na mesma branch. Você não mescla.
- Abaixo de 900 px nada muda: tudo novo fica fora do `@media (max-width: 900px)` ou atrás de `!mobile.matches`.
- Não crie uma entrada no histórico do navegador por arraste, tecla ou quadro.
- `node --check atlas/js/app.js` e `node atlas/tools/check-data.mjs` passam.

## Arquivos que você pode criar ou alterar

- `atlas/js/app.js`
- `atlas/css/styles.css`
- `atlas/index.html` (só a marcação que não der para criar por código)
- `codex/entregas/C-28-relatorio.md`

## O que entregar no relatório

Onde fica o estado dos painéis (classe, variável, chave local), os limites de largura e por que foram escolhidos, como o modo de foco entra e sai, o que foi visto em cada largura e o que ficou sem testar.

## Pronto quando

- [ ] Ao redimensionar, a largura é limitada para manter o globo utilizável. Os botões de reabrir permanecem visíveis e a legenda acompanha a área central.
- [ ] Esc sai primeiro do diálogo ativo e depois do modo de foco. País, câmera, camada, comparação e foco do teclado são restaurados sem recriar o globo.
- [ ] Ao cruzar o limite de celular (900 e 901 px), o espaço reservado às laterais é liberado. Entrada e saída de uma história e retorno ao mapa testados.
- [ ] Recolher, reabrir e ajustar a largura funcionam por mouse e por teclado, com nome acessível e estado anunciado.
- [ ] Abaixo de 900 px nada muda.
- [ ] `node --check atlas/js/app.js` passa e `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] `codex/entregas/C-28-relatorio.md` existe.
- [ ] PR aberto com o título `C-28 · Painéis ajustáveis e modo de globo ampliado`, corpo começando por `**O que muda:**` e com as seções `## O que faz`, `## Como conferir`, `## Não verificado` e `## Quem fez` (`- Implementação: Codex`), e aviso na caixa de pedidos.
