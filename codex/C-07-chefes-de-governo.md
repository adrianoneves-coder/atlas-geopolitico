# C-07 · Corrigir chefes de governo e partidos

**Tipo:** correção de dados e integração na interface. **Altera o aplicativo**, ao contrário das tarefas C-01 a C-06 (exceção decidida pelo dono em 02/12/2026; era o item A-14, de porte G).
**Branch:** `codex/c-07-chefes-de-governo`
**Antes desta vem a C-09** (celular), e **depois desta vem a C-08**: as três mexem nos mesmos arquivos. Só comece com a C-09 mesclada na `main`, e termine esta antes da C-08.

## Contexto

O perfil de cada país mostra o chefe de governo, o cargo e o partido. Hoje 31 chefes aparecem sem partido, inclusive em países grandes (Colômbia, Ucrânia, Paraguai). A auditoria da C-01 comparou o Atlas com fontes públicas nos 173 países: 103 ok, 26 errado, 21 desatualizado, 15 não confirmado, 8 incompleto.

Entradas: `codex/entregas/C-01-auditoria.json`, `codex/entregas/C-01-atual.json` e `codex/entregas/C-01-relatorio.md`.

**A auditoria é material a conferir, não dado pronto.** Em 77 países a única fonte é a Wikipedia; em 59 a observação cita trecho de busca, sem a página aberta; "fonte internacional" é quase sempre o diretório World Leaders da CIA, que é governo estrangeiro e não conta como fonte oficial. A conferência por amostragem já feita (16 países) achou um erro (Cazaquistão: a data era da recondução, não da posse) e mostrou que a fonte oficial quase nunca confirma o partido. Desconfie em especial de:

- partido "sem partido" ou repetido do Atlas sem página lida (Rússia, Cazaquistão, Tailândia, Estados Unidos, China, Israel, México);
- `desde`, que não segue uma regra só (posse do primeiro mandato ou do atual);
- Porto Rico (partido local ou nacional), Sérvia (primeiro-ministro depois da eleição de 25/10/2026 não conferido), Mianmar, Paraguai;
- os 26 países reclassificados na "Revisão de coerência", anotados na `observacao`.

## Como o dado chega à tela hoje

- `atlas/tools/build-data.mjs`: `avaliaChefe` e `partidosDoChefe` escolhem o partido; o bloco perto de `p.gov = { chefe, cargo, partido }` escolhe o chefe. Ele tenta o chefe de governo e, se o partido dele não tiver posição no espectro, usa o chefe de Estado. Isso explica parte dos "errado" em que o Atlas mostra o presidente e o chefe de governo é outra pessoa.
- `atlas/data/manual.json`, chave `partidoGovernista`: hoje só a Rússia, com o partido de sustentação.
- `atlas/js/app.js`, função `perfilHTML`: o bloco `<div class="gov">` e a nota `semEspectro`.

## O que fazer

1. **Conferir antes de usar.** Abra as fontes de pelo menos 20 países (regra 4 do `AGENTS.md`). Comece pelos países em que a auditoria contradiz o Atlas (errado, desatualizado) e pelos casos duvidosos acima. Prefira site oficial do governo ou do parlamento; se ele barrar leitura automática, registre e tente outra fonte oficial, sem contornar verificação anti-robô. Para cada um, registre no relatório: país, o que viu, endereço e data da leitura.
2. **Corrigir.** O que é falha de regra vai para o coletor em `build-data.mjs` (por exemplo, a troca para o chefe de Estado). O que o Wikidata não tem, ou tem errado, vai para `manual.json`, numa chave nova por país, com chefe, cargo, partido, `poderDeFato` quando houver, e a fonte (endereço e data da leitura). Só entra o que passou na conferência do passo 1 ou já tinha fonte oficial lida na C-01 para aquele campo. O resto fica na lista de pendências do relatório, sem inventar.
3. **Poder de fato.** Quando quem governa de fato não é o chefe de governo (líder supremo, monarca, secretário-geral do partido), o perfil diz isso numa linha curta dentro do bloco do governo, com a fonte.
4. **Regenerar e validar.** `node atlas/tools/build-data.mjs` **sem** `--refresh`. O cache (`atlas/data/cache/`) fica fora do git: se a sua cópia de trabalho não o tiver, copie a pasta `atlas/data/cache/` da pasta principal do projeto (só leitura, a raiz é o pai de `git rev-parse --git-common-dir`). Se não houver cache em lugar nenhum, pare e pergunte pela caixa, em vez de baixar tudo. Depois, `git diff --stat atlas/js/data.js`: só os campos de governo devem mudar. Se `check-data.mjs` não valida o campo novo, acrescente a validação (fonte com endereço e data).

## Regras desta tarefa

- Campo novo em `data.js` entra por `build-data.mjs`, com a fonte registrada em `meta.fontes`. `data.js` nunca é editado à mão.
- A interface mostra a fonte e a data de cada dado corrigido à mão.
- Nenhum dado inventado. Memória do modelo não é fonte.
- Interface em português do Brasil, JavaScript puro, sem dependência nova. Cores só das paletas já definidas em `app.js`.
- Em `app.js`, mude o mínimo, em trechos localizados: o Claude edita o mesmo arquivo em paralelo.
- Antes de abrir o PR (e de novo antes de tirá-lo do rascunho): `git fetch origin` e `git merge origin/main` (merge, não rebase: assim o envio é um `git push` comum, sem forçar). Resolva conflito sem apagar o trabalho do outro; em `data.js`, não resolva à mão: rode o script de novo.
- Você não tem o navegador do Claude. Se conseguir, sirva `atlas/` com um servidor estático feito em `node` (sem instalar nada) e abra o perfil de alguns países corrigidos; se não conseguir, diga isso em "Não verificado". A conferência visual em 1280 px e 375 px é feita pela orquestradora do Claude, e o PR só vai para aprovação depois dela.

## Arquivos que você pode criar ou alterar

- `atlas/tools/build-data.mjs`
- `atlas/data/manual.json`
- `atlas/js/data.js` (só regenerado pelo script)
- `atlas/js/app.js`
- `atlas/css/styles.css`
- `atlas/tools/check-data.mjs`
- `codex/entregas/C-07-relatorio.md`

## O que entregar no relatório

- A tabela da conferência: país, o que a fonte diz, endereço, data da leitura, se entrou.
- O que mudou no coletor e por quê.
- Os países corrigidos em `manual.json`, um por linha.
- Pendências: o que não passou na conferência e por quê.
- Quantos chefes ficam sem partido depois da mudança, e quais.

## Pronto quando

- [ ] Os erros apontados na auditoria do Codex são corrigidos no coletor (`build-data.mjs`) ou, quando o Wikidata não tem o dado, em `manual.json`, com a fonte e a data.
- [ ] Nenhum chefe de governo com partido confirmado na auditoria aparece sem partido.
- [ ] O perfil indica quando quem governa de fato não é o chefe de governo (ex.: líder supremo, monarca).
- [ ] Entradas: `codex/entregas/C-01-*`, com pelo menos 20 países conferidos e registrados no relatório.
- [ ] `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] `node --check` passa em todo `.js`/`.mjs` mexido.
- [ ] `codex/entregas/C-07-relatorio.md` existe.
- [ ] PR aberto com o título `C-07 · Corrigir chefes de governo e partidos`, corpo começando por `**O que muda:**` e com as seções `## O que faz`, `## Como conferir`, `## Não verificado` e `## Quem fez` (`- Implementação: Codex`).
