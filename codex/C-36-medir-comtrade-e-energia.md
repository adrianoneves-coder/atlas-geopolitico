# C-36 · Medir o que o Atlas usa do UN Comtrade e do Energy Institute

**Tipo:** análise do código de coleta e dos dados gerados, com redação. Não altera o aplicativo, a coleta de dados nem a página do jogo.
**Branch:** `codex/c-36-medir-comtrade-e-energia`
**Meta:** Jogo, etapa 1 (`docs/jogo-etapa-1.md`), preparação para a venda.
**Ordem:** pode começar já. Usa o que a C-35 levantou (`codex/entregas/C-35-licencas.json` e `C-35-relatorio.md`, no PR 102 ou na `main`, o que estiver disponível); se o PR 102 ainda não estiver mesclado, leia os arquivos pela branch `codex/c-35-licencas-das-fontes`.
**Depois desta:** o dono decide se o Atlas cabe nas exceções ou se troca de fonte. A troca, se houver, é outra tarefa.

## Contexto

A C-35 classificou o UN Comtrade e o Energy Institute como "livre com condição", e deixou a condição por medir:

- **UN Comtrade.** A orientação oficial de redistribuição isenta relatório ou painel pago quando a base usada tem menos de 100 mil registros originais do Comtrade, contando todos os registros da base e não só os que aparecem na tela. Resultado substancialmente transformado também fica fora da taxa; mudar o formato ou renomear colunas não conta como transformação. Falta saber quantos registros originais o Atlas baixa e guarda, e quais dos seus campos são registro original e quais são resultado calculado.
- **Energy Institute.** O Atlas lê a Statistical Review pelo Our World in Data. O relatório de 2025 pede autorização para "reprodução extensa" de tabelas e ressalva dados da S&P; o guia de 2026 dá permissão ampla com crédito. Falta saber que edição alimenta cada série que o Atlas usa, quantos valores o Atlas distribui dela e se alguma série usada tem origem na S&P.

Os dois pesam no jogo: a trilha "Petróleo e gargalos" usa `en.*` e `comb.saldo` em quase todos os desafios.

## O que fazer

### 1. UN Comtrade: contar os registros originais

Ler `atlas/tools/build-data.mjs` (e os scripts que ele chama) e descrever, para cada pedido feito ao WITS ou ao Banco Mundial que traz dado do Comtrade: o endereço, os parâmetros, o que volta (uma linha por quê) e o que o Atlas guarda.

Contar, por script e com o comando no relatório:

- **registros baixados**: linhas originais que a coleta completa traz. Se a cópia de trabalho não tiver o cache (`atlas/data/cache/` fica fora do git), não rode a coleta completa: estime pelo código (países × parceiros × produtos × anos pedidos), diga que é estimativa e mostre a conta;
- **registros distribuídos**: valores que vão para `atlas/js/data.js` e que são cópia de um registro original (por exemplo, o valor exportado de um país para um parceiro num ano);
- **valores calculados**: o que o Atlas deriva (percentuais, saldos, somas por grupo), com a fórmula e os registros originais que entram em cada um.

Caso de fronteira, para todos classificarem igual: o valor em dólares de uma rota (exportador → parceiro, ano) é **registro original**, mesmo arredondado; a parte dessa rota nas exportações do país é **valor calculado**; `comb.saldo` é **valor calculado** se sair de percentuais e totais combinados, e o relatório mostra a conta.

### 2. Energy Institute: origem por série

Para cada campo `en.*` de `data.js` (liste por script), dizer: a coluna do Our World in Data de onde vem, a fonte original que o dicionário do OWID (`owid-energy-codebook.csv`) indica para essa coluna, a edição, e quantos valores (país × ano) o Atlas distribui. Marcar as colunas cuja origem não é o Energy Institute (por exemplo Ember ou EIA) e as que o dicionário liga à S&P, se houver.

### 3. O que isso significa, sem concluir pelo dono

Uma tabela curta: para o Comtrade, o total de registros originais na base do Atlas contra o limite de 100 mil, em três cenários (o Atlas inteiro, só o que o jogo usa, só a trilha 1); para o Energy Institute, o total de valores distribuídos e a parte que vem de cada origem. Não escreva "pode" nem "não pode": escreva o número, a regra citada e onde está a dúvida.

## Regras desta tarefa

- **Memória do modelo não é fonte.** Os números saem do código e de `data.js` por script; as regras saem das páginas de termos já lidas na C-35 (cite a ficha) ou de página aberta nesta tarefa.
- **Não rode `build-data.mjs --refresh`** nem outra coleta completa. Pedidos de teste a um serviço público, só o mínimo para entender o formato da resposta, e diga quantos fez.
- **Isto não é parecer jurídico.**
- **Nada de conta, chave, cotação ou formulário de contato.**
- **Nenhum dado pessoal nem caminho da máquina** em arquivo, commit ou PR.

## Arquivos que você pode criar ou alterar

Só estes, todos novos:

- `codex/entregas/C-36-medir.mjs` (o script que conta; lê `atlas/js/data.js` e o código da coleta, não escreve em `atlas/`)
- `codex/entregas/C-36-contagens.json` (a saída do script)
- `codex/entregas/C-36-relatorio.md`

## O que entregar no relatório

- As contagens do Comtrade (baixados, distribuídos, calculados), com o que é medido e o que é estimado.
- A tabela de origem das séries de energia.
- A tabela dos três cenários.
- O que não foi possível medir e por quê.

## Pronto quando

- [ ] `node codex/entregas/C-36-medir.mjs` roda sem erro e gera `C-36-contagens.json` com os mesmos números do relatório.
- [ ] O relatório separa registro original de valor calculado para cada campo que vem do Comtrade (`prod`, `parcExp`, `parcImp`, `fluxos`, `comb.*`), com a fórmula dos calculados.
- [ ] Toda série `en.*` tem a coluna do OWID, a fonte original e a edição, ou a frase "não consegui identificar", com o que foi tentado.
- [ ] A tabela dos três cenários está no relatório, com número medido ou estimativa marcada como estimativa.
- [ ] `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] PR aberto com o título `C-36 · Medir o que o Atlas usa do UN Comtrade e do Energy Institute`, no formato do `AGENTS.md`, e aviso na caixa de pedidos.
