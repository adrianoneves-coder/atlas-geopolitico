# C-30 · Consistência visual nos dois temas

**Tipo:** implementação de interface. **Altera o aplicativo**, como a C-07, a C-08 e a C-09 (o dono pediu em 2026-12-14 que as tarefas de desenho, experiência de uso e acessibilidade do plano 1.3 a 2.0 passem ao Codex; era o item A-59, de porte M).
**Branch:** `codex/c-30-consistencia-visual`
**Meta:** 1.3 do plano 1.3 a 2.0 (`docs/plano-1.3-a-2.0.md`).
**Ordem:** Só começa com a C-28 (painéis) e a C-29 (celular) mescladas na `main`. A C-31 espera esta.

## Contexto

O Atlas tem duas aparências, Escuro e Verde clássico (`atlas/js/app.js`, perto de `CHAVE_APARENCIA`; variáveis em `:root` de `atlas/css/styles.css`). Os componentes foram entrando item a item, e cada um trouxe os próprios tamanhos, bordas e espaços. Depois das mudanças da meta 1.3 (navegação por assuntos, painéis ajustáveis, cartão do celular, busca), falta uma passada para deixar tudo com a mesma cara.

## O que fazer

1. **Consolidar as variáveis** de cor de interface, superfície, borda, espaçamento, tipografia e foco em `:root`, e trocar os valores soltos dos componentes compartilhados (painéis, cartões, botões, chips, listas, diálogos) por elas.
2. **Hierarquia:** títulos, números e fontes com tamanhos e pesos consistentes. Números com `font-variant-numeric: tabular-nums` onde há coluna para alinhar.
3. **Ícones e alvos:** todo ícone que é botão tem nome acessível; os alvos de toque principais têm pelo menos 44 × 44 px.
4. **Leitura:** reduzir o brilho de fundo onde ele atrapalha o texto. Foco de teclado visível nos dois temas.
5. **Zoom de 200%:** textos legíveis e controles essenciais alcançáveis.

A escala de cores das camadas não muda: ela foi validada para daltonismo e contraste, e os números estão comentados em `app.js`.

## Regras desta tarefa

- Interface em português do Brasil, JavaScript puro, sem dependência nova, sem biblioteca de componentes e sem fonte externa. Cores só das paletas e variáveis que já existem em `app.js` e `styles.css`; as escalas das camadas (validadas para daltonismo) não mudam.
- Nenhum dado novo: esta tarefa não toca em `atlas/js/data.js`, `atlas/data/manual.json` nem na coleta.
- Siga o "Contrato comum de implementação" de `docs/plano-1.3-a-2.0.md` (desenho, estado, teste de toda entrega). Links antigos, Voltar, Avançar e recarga continuam funcionando.
- O Claude edita `app.js` e `styles.css` ao mesmo tempo, em outros itens da meta. Mude o mínimo fora da área desta tarefa. Antes de abrir o PR e de novo antes de tirá-lo do rascunho: `git fetch origin` e `git merge origin/main` (merge, não rebase: o envio é um `git push` comum, sem forçar). Resolva conflito sem apagar o trabalho do outro.
- **Teste na largura certa.** Sirva `atlas/` com um servidor estático feito em `node` (sem instalar nada) e abra com o navegador que você tiver. Liste no PR o que conseguiu ver, em que largura, e o que não conseguiu, em "Não verificado". Não declare teste em aparelho físico quando for simulado.
- A revisão do código é do Claude (outro modelo), e a conferência no navegador é da orquestradora, que mescla o PR quando as duas passarem (exceção temporária do plano 1.3 a 2.0, no topo do `BACKLOG.md`). Achados voltam pela caixa de pedidos, e você corrige na mesma branch. Você não mescla.
- Esta tarefa muda aparência, não comportamento. Se achar um defeito de comportamento, registre no relatório em vez de consertar.
- `node --check atlas/js/app.js` e `node atlas/tools/check-data.mjs` passam.

## Arquivos que você pode criar ou alterar

- `atlas/js/app.js`
- `atlas/css/styles.css`
- `atlas/index.html` (só a marcação que não der para criar por código)
- `codex/entregas/C-30-relatorio.md`

## O que entregar no relatório

A lista das variáveis criadas ou reaproveitadas, os componentes tocados, as medidas de contraste que você tirou (com o método) e a comparação de telas equivalentes nos dois temas; o que ficou sem testar.

## Pronto quando

- [ ] Títulos, números e fontes têm hierarquia consistente. Números tabulares alinhados, ícones com nome acessível e alvos de toque principais de pelo menos 44 × 44 px.
- [ ] Brilho de fundo reduzido onde prejudicava a leitura. Telas equivalentes comparadas nos dois temas, com os estados ativo, indisponível e foco.
- [ ] Em zoom de 200% os textos permanecem acessíveis e os controles essenciais continuam alcançáveis. Sem fonte externa ou novo pacote.
- [ ] As escalas de cor das camadas e os dois temas continuam como estavam.
- [ ] `node --check atlas/js/app.js` passa e `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] `codex/entregas/C-30-relatorio.md` existe.
- [ ] PR aberto com o título `C-30 · Consistência visual nos dois temas`, corpo começando por `**O que muda:**` e com as seções `## O que faz`, `## Como conferir`, `## Não verificado` e `## Quem fez` (`- Implementação: Codex`), e aviso na caixa de pedidos.
