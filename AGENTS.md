# Instruções para o Codex (e outros agentes de código)

Este repositório é o **Atlas Geopolítico**: um globo 3D com indicadores públicos por país. É um protótipo estático, sem backend, sem build e sem dependências instaladas. As regras gerais do projeto estão no `CLAUDE.md`; leia a parte de cima dele (Estrutura, Dados, Convenções) antes de qualquer tarefa.

Dois agentes trabalham aqui:

- **Claude** roda um loop automático na pasta principal, pega tarefas `A-xx` do `BACKLOG.md` e mexe quase sempre em `atlas/js/app.js`.
- **Você (Codex)** faz as tarefas `C-xx`, descritas uma por arquivo em `codex/`. Comece por `codex/README.md`.

## Regras que valem para toda tarefa

1. **Nunca trabalhe na pasta principal do projeto.** O Claude troca de branch nela o tempo todo, e dois agentes na mesma pasta já misturaram commits uma vez. Crie uma cópia de trabalho só sua, fora da pasta:
   ```
   git fetch origin
   git worktree add ../atlas-codex-C-01 -b codex/c-01-auditoria-politica origin/main
   ```
   Trabalhe dentro dessa pasta nova. Ao terminar, ela pode ser removida com `git worktree remove`.
2. **Uma branch e um pull request por tarefa.** Branch `codex/c-NN-slug`, PR para a `main` com o título `C-NN · Nome da tarefa`. Não faça merge: quem aprova é o dono do repositório.
3. **Só mexa nos arquivos que a tarefa lista em "Arquivos que você pode criar ou alterar".** Em especial, não altere `atlas/js/app.js`, `atlas/js/data.js`, `atlas/css/styles.css`, `atlas/index.html`, `atlas/tools/build-data.mjs`, `BACKLOG.md`, `CLAUDE.md` nem `.github/`, a menos que a tarefa diga o contrário.
4. **Nenhum dado inventado.** Todo número, nome, data ou classificação que você escrever tem de vir de uma fonte pública que você abriu e leu nesta execução, com o endereço da página e a data da leitura ao lado. Se não conseguir confirmar, escreva "não confirmado" e diga o que tentou. Memória do modelo não é fonte.
5. **Repositório público.** Nada de dado pessoal, chave, token ou caminho da máquina do dono em arquivo, commit ou PR.
6. **Sem dependência nova, sem chave de API, sem conta nova, sem gasto.** JavaScript puro e Node 18+ já bastam para tudo aqui.
7. **Texto em português do Brasil**, direto, sem enfeite.
8. Antes de abrir o PR, rode `node atlas/tools/check-data.mjs` (tem de terminar com "OK: nenhum erro") e `node --check` em todo arquivo `.js`/`.mjs` que você criou.
9. Se a tarefa pedir algo ambíguo, ou se uma fonte contradisser outra, **não decida sozinho**: registre a dúvida no relatório da tarefa e siga com o resto.

## O que entregar em todo PR

- Os arquivos pedidos pela tarefa.
- Um relatório curto em `codex/entregas/C-NN-relatorio.md`: o que foi feito, o que ficou de fora e por quê, as dúvidas em aberto e como conferir o resultado.
- No corpo do PR: o que faz, como conferir, o que não foi verificado.
