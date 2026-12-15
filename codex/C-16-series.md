# C-16 · Séries e variações dos cartões

**Tipo:** implementação de módulo independente. Não altera o aplicativo.
**Branch:** `codex/c-16-series`
**Ordem:** não espera nenhuma outra tarefa e pode correr junto com as outras duas de módulo (C-14, C-15 e C-16).
**Meta:** 1.3 do plano 1.3 a 2.0 (`docs/plano-1.3-a-2.0.md`).
**Depois desta:** a A-54, do Claude, mostra a minissérie e a variação nos cartões do perfil. Ela só começa com este PR mesclado.

## Contexto

O perfil de cada país tem séries anuais desde 2000 para PIB nominal, PIB per capita, inflação, dívida pública, desemprego e gasto militar. No `atlas/js/data.js`, cada série é `p.serie[k] = { ini, v }`: `v[i]` é o valor do ano `ini + i`, e `null` é ano sem dado (nunca zero inventado). O verificador (`atlas/tools/check-data.mjs`) confere esse formato. Em `atlas/js/app.js`, `SERIES` lista as séries com unidade e fonte, e `serieHTML` desenha o gráfico.

A meta 1.3 quer que os cartões mostrem a variação entre os dois últimos anos comparáveis, em pontos percentuais para taxas, e que digam quando não dá para calcular. Esta tarefa entrega essa lógica como um módulo puro, sem tela.

## O que fazer

Criar o módulo `AtlasSeries` em `atlas/js/series.js`, com duas funções:

- `pontos(serie)`: recebe `{ ini, v }` e devolve a lista de `{ ano, valor }`, um por ano, preservando `null` nos anos sem dado.
- `variacao(pontos, opcoes)`: devolve o período comparado (ano inicial e final), o tipo da variação (`'pp'` para pontos percentuais, `'relativa'` para variação percentual), o valor e, quando não dá para calcular, `valor: null` com o motivo em texto.

Em `opcoes`, quem chama diz se a série é uma taxa expressa em % (inflação, dívida em % do PIB, desemprego) ou um nível (PIB em dólares), e se há uma quebra de metodologia a respeitar.

## Método

- Série em %: a variação é a diferença em pontos percentuais entre os dois anos. Nunca "variação percentual de uma porcentagem".
- Série em nível: variação relativa, só quando a base é positiva e a razão tem sentido econômico. Base zero ou negativa devolve `valor: null` com o motivo.
- Só compara dois anos consecutivos, os dois com dado. Se o último ano com dado não tem o anterior, não há variação: devolve o motivo, sem buscar um ano mais antigo.
- Quando `opcoes` indica troca de metodologia entre os dois anos, recusa a comparação e diz por quê.
- O dado "mais recente" do perfil (mensal ou trimestral) não entra na série anual: o módulo trabalha só com o que recebe.
- Não alterar os argumentos recebidos.

## Regras desta tarefa

- Módulo puro: sem DOM, sem rede, sem armazenamento, sem ler a base global do Atlas e sem alterar os argumentos.
- Script clássico, sem `import`: expõe a API no nome global `AtlasSeries` e por `module.exports`. Sem instalar pacote.
- Documente no topo do arquivo as entradas, os retornos, os motivos possíveis e os erros.
- Testes em `atlas/tools/testar-series.mjs`, com `node:assert/strict` e casos isolados. Os números dos testes são de teste: não entram no produto.
- Você não mexe na fila, em `atlas/index.html`, em `atlas/js/app.js`, no CSS, em `atlas/js/data.js`, na coleta nem nos workflows.

## Arquivos que você pode criar ou alterar

- `atlas/js/series.js`
- `atlas/tools/testar-series.mjs`
- `codex/entregas/C-16-relatorio.md`

## O que entregar no relatório

Resumo, arquivos, contrato de entrada e saída (com um exemplo de chamada para uma taxa e outro para um nível), a lista dos motivos que `variacao` pode devolver, como testar, limitações e dúvidas em aberto.

## Pronto quando

- [ ] `atlas/js/series.js` expõe `AtlasSeries.pontos` e `AtlasSeries.variacao` como descrito, no global e por `module.exports`.
- [ ] Os testes cobrem: série com uma observação só, base zero, deflação (taxa negativa), buraco no meio da série, ano final nulo, variação em pontos percentuais e troca de metodologia.
- [ ] `node atlas/tools/testar-series.mjs` termina sem erro, e a saída está registrada no relatório.
- [ ] `node --check atlas/js/series.js` e `node atlas/tools/check-data.mjs` passam.
- [ ] `codex/entregas/C-16-relatorio.md` existe.
- [ ] PR aberto com o título `C-16 · Séries e variações dos cartões`, no formato do `AGENTS.md`, e aviso na caixa de pedidos.
