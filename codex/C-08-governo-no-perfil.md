# C-08 · Forma de governo e eleições no perfil

**Tipo:** curadoria de dados e integração na interface. **Altera o aplicativo**, ao contrário das tarefas C-01 a C-06 (exceção decidida pelo dono em 02/12/2026; era o item A-15, de porte G).
**Branch:** `codex/c-08-governo-no-perfil`

**Só comece quando a C-07 e a C-31 estiverem mescladas na `main`** (confira com `gh pr list --state merged`); se não estiverem, pule esta tarefa e siga para a próxima livre. A C-31 é a última tarefa de interface da meta 1.3 do plano 1.3 a 2.0 (`docs/plano-1.3-a-2.0.md`): esta tarefa mexe nos mesmos arquivos do aplicativo e fica depois delas (ajuste de fila de 2026-12-14).

## Contexto

O Atlas diz quem governa cada país, mas não diz como o governo é escolhido nem quando pode mudar. A C-02 levantou isso para os 173 países: forma de governo (oito categorias), se chefe de Estado e de governo são a mesma pessoa, como o governante chega ao cargo, mandato, última eleição e próxima prevista.

Entradas: `codex/entregas/C-02-governo-eleicoes.json` e `codex/entregas/C-02-relatorio.md`.

**É material a conferir, não dado pronto.** Em 85 países a única fonte é a Wikipedia; em 49 a observação cita trecho de busca; a forma de governo é, em boa parte, descrição geral, não leitura da constituição. A amostragem já feita conferiu em fonte oficial só as datas de Gâmbia, Sérvia, Nigéria, Estônia, França, Quênia e a última eleição do Chile. Desconfie em especial de:

- `ultimaEleicao` sem regra única quando houve eleição sem troca de governo (Espanha de um jeito; Brasil, Israel, Nova Zelândia, Sérvia e Bósnia de outro);
- os 17 presidencialismos com `mesmaPessoa: false`, em que `comoChega` descreve o primeiro-ministro;
- 34 países com `mandato.anos` nulo sem motivo na observação;
- Uganda e Guiana, mesmo desenho em categorias diferentes, e as 11 classificações "outro";
- Finlândia (data só da Wikipedia; o site oficial barra robôs) e Zâmbia (nada oficial abriu).

## Como o dado chega à tela hoje

- `atlas/tools/build-data.mjs` lê as curadorias de `atlas/data/` (veja como lê `manual.json` e `conceitos.json`) e monta `meta.fontes`.
- `atlas/js/app.js`, função `perfilHTML`: o bloco do governo (`<div class="gov">`, já mexido pela C-07) e a linha "Regime político". O link de um país usa `selectA2` (o hash `#pais=XX`).
- `renderFontes` mostra a lista de fontes; é um exemplo de painel simples.

## O que fazer

1. **Conferir antes de usar.** Abra as fontes de pelo menos 20 países (regra 4 do `AGENTS.md`). Comece pelos casos em que o dado novo contradiz o Atlas (por exemplo, a forma de governo contra o "Regime político" que o perfil já mostra) e pelos casos duvidosos acima, com prioridade para eleições nos próximos 12 meses. Prefira órgão eleitoral ou site oficial do governo; se ele barrar leitura automática, registre e tente outra fonte oficial, sem contornar verificação anti-robô. Registre no relatório: país, o que viu, endereço e data da leitura.
2. **Arquivo de curadoria.** Crie um arquivo novo em `atlas/data/` (por exemplo `governo.json`), com uma chave por país e, para cada um, os campos e a fonte (endereço e data da leitura). Só entra o que passou na conferência ou já tinha fonte oficial lida para aquele campo; campo sem confirmação fica `null` com o motivo. O que ficar de fora vai para a lista de pendências do relatório, sem inventar.
3. **Coletor.** `build-data.mjs` lê esse arquivo e põe os dados num campo novo de cada país em `data.js`, com a fonte em `meta.fontes`. Regenere com `node atlas/tools/build-data.mjs` **sem** `--refresh`. O cache (`atlas/data/cache/`) fica fora do git: se a sua cópia de trabalho não o tiver, copie a pasta da pasta principal do projeto (só leitura, a raiz é o pai de `git rev-parse --git-common-dir`). Se não houver cache, pare e pergunte pela caixa. `git diff --stat atlas/js/data.js` deve mostrar só o campo novo. Acrescente em `check-data.mjs` a validação do campo (categorias permitidas, datas válidas, fonte com endereço e data).
4. **Perfil.** Mostre a forma de governo, como o governante chega ao cargo, a última eleição e a próxima prevista, com a data na precisão da fonte (dia, mês ou ano) e a data da leitura.
5. **Lista de eleições.** Uma lista das eleições dos próximos 12 meses, contados a partir da data de hoje no navegador, em ordem de data, cada país com link que abre o perfil dele. Coloque-a num lugar que pede pouca mudança na interface e explique a escolha no relatório; se não houver lugar óbvio, registre a dúvida (regra 9) e deixe a lista onde mexer menos.

## Regras desta tarefa

- Campo novo em `data.js` entra por `build-data.mjs`, com a fonte registrada em `meta.fontes`. `data.js` nunca é editado à mão.
- A interface mostra a fonte e a data de leitura dos dados.
- Nenhum dado inventado. Memória do modelo não é fonte.
- Interface em português do Brasil, JavaScript puro, sem dependência nova. Cores só das paletas já definidas em `app.js`.
- Em `app.js`, mude o mínimo, em trechos localizados: o Claude edita o mesmo arquivo em paralelo.
- Antes de abrir o PR (e de novo antes de tirá-lo do rascunho): `git fetch origin` e `git merge origin/main` (merge, não rebase: assim o envio é um `git push` comum, sem forçar). Resolva conflito sem apagar o trabalho do outro; em `data.js`, não resolva à mão: rode o script de novo.
- Você não tem o navegador do Claude. Se conseguir, sirva `atlas/` com um servidor estático feito em `node` (sem instalar nada) e abra alguns perfis e a lista; se não conseguir, diga isso em "Não verificado". A conferência visual em 1280 px e 375 px é feita pela orquestradora do Claude, e o PR só vai para aprovação depois dela.

## Arquivos que você pode criar ou alterar

- `atlas/data/governo.json` (ou outro nome em `atlas/data/`, dito no relatório)
- `atlas/tools/build-data.mjs`
- `atlas/js/data.js` (só regenerado pelo script)
- `atlas/js/app.js`
- `atlas/css/styles.css`
- `atlas/tools/check-data.mjs`
- `codex/entregas/C-08-relatorio.md`

## O que entregar no relatório

- A tabela da conferência: país, o que a fonte diz, endereço, data da leitura, se entrou.
- Quantos países entraram com cada campo preenchido.
- As eleições dos próximos 12 meses que aparecem na lista, com a fonte de cada data.
- Pendências: o que não passou na conferência e por quê.
- Onde a lista de eleições ficou e por quê.

## Pronto quando

- [ ] Os dados levantados pelo Codex entram por `build-data.mjs`, a partir de um arquivo de curadoria com fonte e data por país.
- [ ] O perfil mostra a forma de governo, como o governante chega ao cargo, a última eleição e a próxima prevista.
- [ ] Uma lista das eleições dos próximos 12 meses, com link para cada país.
- [ ] Entradas: `codex/entregas/C-02-*`, com pelo menos 20 países conferidos e registrados no relatório.
- [ ] `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] `node --check` passa em todo `.js`/`.mjs` mexido.
- [ ] `codex/entregas/C-08-relatorio.md` existe.
- [ ] PR aberto com o título `C-08 · Forma de governo e eleições no perfil`, corpo começando por `**O que muda:**` e com as seções `## O que faz`, `## Como conferir`, `## Não verificado` e `## Quem fez` (`- Implementação: Codex`).
