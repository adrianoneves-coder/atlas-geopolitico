# C-15 · Recorte de países e posição

**Tipo:** implementação de módulo independente. Não altera o aplicativo.
**Branch:** `codex/c-15-recorte`
**Ordem:** não espera nenhuma outra tarefa e pode correr junto com as outras duas de módulo (C-14, C-15 e C-16).
**Meta:** 1.3 do plano 1.3 a 2.0 (`docs/plano-1.3-a-2.0.md`).
**Depois desta:** a A-56 (ranking restrito ao bloco, meta 1.3) e a A-63 (filtros combinados, meta 1.4), do Claude, usam o módulo. A A-56 só começa com este PR mesclado.

## Contexto

O ranking do Atlas é sempre mundial. Em `atlas/js/app.js`, `comDado(lay)` pega os países com valor na camada, `ordemRanking(lay)` ordena (camada sequencial do maior para o menor; camada de saldo, com dois lados, por uma chave própria) e `posicaoTexto(p, lay)` escreve "12º de 168". Camadas de lista (minerais, chips) têm posição só entre os listados, com empate; camadas de categoria (religião, regime) não têm ranking.

A meta 1.3 quer o ranking restrito ao bloco selecionado (por exemplo, só o Mercosul), e a 1.4 quer filtros combinados por indicador, região e bloco. Esta tarefa entrega a lógica de filtrar e classificar como um módulo puro, sem tela.

## O que fazer

Criar o módulo `AtlasRecorte` em `atlas/js/recorte.js`, com duas funções:

- `filtrar(paises, regras, obterValor)`: aplica regras combinadas com E e devolve os IDs elegíveis, os ausentes (sem valor numa regra de indicador) e os excluídos, cada excluído com o motivo.
- `classificar(paises, obterValor, opcoes)`: ordena os países do recorte e devolve, para cada um, ID, valor bruto, posição e empate, além das listas de elegíveis, ausentes e excluídos.

Quem chama passa tudo de forma explícita: a lista de países (objetos com um ID), a função `obterValor(pais, chave)` e, nas regras e opções, os membros do bloco, a região, o operador (`<`, `<=`, `=`, `>=`, `>`), o valor de comparação e o sentido da ordenação.

## Método

- Suportar os três casos do Atlas: valor único ordenado (maior ou menor primeiro), saldo com dois lados (exportadores e importadores, com zero neutro, fora dos dois lados) e distribuição por categoria (contagem por categoria, sem posição numérica).
- Lista parcial: quando a fonte só publica os maiores, a posição publicada na lista é uma coisa e a posição dentro do recorte é outra. Devolver as duas separadas, sem recalcular a publicada.
- Empate: países com o mesmo valor bruto dividem a posição, e o seguinte pula as posições ocupadas (1º, 1º, 3º).
- Comparar sempre o valor bruto, antes de qualquer arredondamento de exibição.
- Zero é valor. `null` e `undefined` são ausência: o país fica em "ausentes", nunca vira zero.
- País de fora do bloco ou da região pedidos fica em "excluídos", com o motivo.
- Não alterar a lista nem os objetos recebidos.

## Regras desta tarefa

- Módulo puro: sem DOM, sem rede, sem armazenamento, sem ler a base global do Atlas e sem alterar os argumentos.
- Script clássico, sem `import`: expõe a API no nome global `AtlasRecorte` e por `module.exports`. Sem instalar pacote.
- Documente no topo do arquivo as entradas, os retornos e os erros (operador desconhecido, regra sem valor).
- Testes em `atlas/tools/testar-recorte.mjs`, com `node:assert/strict` e casos isolados. Os números dos testes são de teste: não entram no produto.
- Você não mexe na fila, em `atlas/index.html`, em `atlas/js/app.js`, no CSS, em `atlas/js/data.js`, na coleta nem nos workflows.

## Arquivos que você pode criar ou alterar

- `atlas/js/recorte.js`
- `atlas/tools/testar-recorte.mjs`
- `codex/entregas/C-15-relatorio.md`

## O que entregar no relatório

Resumo, arquivos, contrato de entrada e saída (com um exemplo de chamada para "ranking de um bloco" e outro para "dois filtros combinados"), como testar, limitações e dúvidas em aberto.

## Pronto quando

- [ ] `atlas/js/recorte.js` expõe `AtlasRecorte.filtrar` e `AtlasRecorte.classificar` como descrito, no global e por `module.exports`.
- [ ] Os testes cobrem: zero, `null`, valor negativo, empate, grupo vazio, país de fora do grupo, dois filtros combinados, os dois lados de um saldo com zero neutro, lista parcial com posição publicada separada, e dois valores que só diferem depois da casa que a tela arredonda.
- [ ] `node atlas/tools/testar-recorte.mjs` termina sem erro, e a saída está registrada no relatório.
- [ ] `node --check atlas/js/recorte.js` e `node atlas/tools/check-data.mjs` passam.
- [ ] `codex/entregas/C-15-relatorio.md` existe.
- [ ] PR aberto com o título `C-15 · Recorte de países e posição`, no formato do `AGENTS.md`, e aviso na caixa de pedidos.
