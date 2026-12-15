# C-14 · Índice de busca universal

**Tipo:** implementação de módulo independente. Não altera o aplicativo.
**Branch:** `codex/c-14-busca`
**Ordem:** não espera nenhuma outra tarefa e pode correr junto com as outras duas de módulo (C-14, C-15 e C-16).
**Meta:** 1.3 do plano 1.3 a 2.0 (`docs/plano-1.3-a-2.0.md`).
**Depois desta:** a A-51, do Claude, liga o módulo ao campo de busca. Ela só começa com este PR mesclado.

## Contexto

Hoje a busca do Atlas só acha países. Ela está em `atlas/js/app.js`: `BUSCA` (uma entrada por país, com o nome sem acento), `sugerir(texto)` (ordena por código exato, início do nome, início de palavra e trecho, e devolve até 8) e `abrirLista()` (desenha as sugestões).

A meta 1.3 quer uma busca só para países, camadas, blocos, histórias e itens de comércio e conflitos, e cada resultado dizendo de que tipo é. Esta tarefa entrega o motor dessa busca como um módulo puro, sem tela. A interface é da A-51.

## O que fazer

Criar o módulo `AtlasBusca` em `atlas/js/busca.js`, com duas funções:

- `indexar(itens)`: recebe uma lista de itens `{ tipo, id, nome, aliases? }` e devolve um índice pronto para consulta. `tipo` e `id` são textos; `nome` é o texto mostrado; `aliases` é uma lista opcional de outros nomes pelos quais o item pode ser achado.
- `buscar(indice, termo, limite)`: devolve até `limite` resultados, cada um com `tipo`, `id`, `nome` (na grafia original) e a informação de onde o termo casou (para a A-51 poder destacar o trecho). Nada de HTML na saída.

## Método

- Ordem dos resultados: nome exato, depois início do nome, depois início de palavra, depois trecho no meio. No empate, ordem alfabética estável em pt-BR (`localeCompare` com `'pt-BR'`), e por último a ordem de entrada.
- A comparação ignora acento e maiúscula; a grafia original é preservada na saída.
- Um item que casa pelo nome e por um alias aparece uma vez só, na melhor posição. Itens com o mesmo `tipo` e `id` são duplicata: fica o primeiro.
- O mesmo nome em dois tipos (por exemplo, um país e uma história) gera dois resultados, um de cada tipo.
- Não gere alias por conta própria. Alias geopolítico sem fonte não entra: quem fornece os aliases é quem chama o módulo.

## Regras desta tarefa

- Módulo puro: sem DOM, sem rede, sem armazenamento, sem ler a base global do Atlas (`window.ATLAS`) e sem alterar os argumentos recebidos.
- Script clássico, sem `import`: expõe a API no nome global `AtlasBusca` e também por `module.exports`, para os testes em Node. Sem instalar pacote.
- Documente no topo do arquivo as entradas, os retornos e os erros (o que acontece com item sem `tipo`, `id` ou `nome`).
- Testes em `atlas/tools/testar-busca.mjs`, com `node:assert/strict` e casos isolados. Os dados dos testes são de teste: não entram no produto.
- Você não mexe na fila, em `atlas/index.html`, em `atlas/js/app.js`, no CSS, em `atlas/js/data.js`, na coleta nem nos workflows. Quem inclui o script na página é o Claude, na A-51.

## Arquivos que você pode criar ou alterar

- `atlas/js/busca.js`
- `atlas/tools/testar-busca.mjs`
- `codex/entregas/C-14-relatorio.md`

## O que entregar no relatório

Resumo, arquivos, contrato de entrada e saída (com um exemplo de chamada), como testar, limitações e dúvidas em aberto.

## Pronto quando

- [ ] `atlas/js/busca.js` expõe `AtlasBusca.indexar` e `AtlasBusca.buscar` como descrito, no global e por `module.exports`.
- [ ] Os testes cobrem: termo vazio, acentos (`inflacao` acha "Inflação"), duplicata, acerto em dois tipos, limite, texto com marcação (`<b>`, `&`) devolvido sem alteração e sem virar HTML, e caracteres especiais de expressão regular no termo (`(`, `*`, `\`).
- [ ] `node atlas/tools/testar-busca.mjs` termina sem erro, e a saída está registrada no relatório.
- [ ] `node --check atlas/js/busca.js` e `node atlas/tools/check-data.mjs` passam.
- [ ] `codex/entregas/C-14-relatorio.md` existe.
- [ ] PR aberto com o título `C-14 · Índice de busca universal`, no formato do `AGENTS.md`, e aviso na caixa de pedidos.
