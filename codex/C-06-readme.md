# C-06 · README público do repositório

**Tipo:** redação. Cria um arquivo novo; não altera o aplicativo.
**Branch:** `codex/c-06-readme`

## Contexto

O repositório é público e não tem `README.md`. Quem chega pelo GitHub vê uma lista de arquivos e um `CLAUDE.md` cheio de regras internas. Esta tarefa escreve a página de entrada do projeto.

## O que o README precisa ter

Em português do Brasil, nesta ordem:

1. **Título e uma frase** dizendo o que é o Atlas Geopolítico.
2. **Link para o site no ar:** `https://adrianoneves-coder.github.io/atlas-geopolitico/`
3. **O que dá para fazer:** lista curta das funcionalidades que existem **hoje**. Confira no site e no código antes de listar; não prometa o que está só no backlog.
4. **Camadas disponíveis:** uma tabela com o nome de cada camada e a fonte, montada a partir de `LAYERS` em `atlas/js/app.js`.
5. **De onde vêm os dados:** uma tabela com indicador, fonte e link, montada a partir de `meta.fontes` em `atlas/js/data.js`. Diga a data da última coleta (`meta.geradoEm`).
6. **Limites dos dados:** o que o projeto não garante. Baseie-se no que o código faz de fato (leia os comentários de `atlas/tools/build-data.mjs`): valores com anos diferentes entre países, estimativas, cobertura incompleta, espectro político apoiado numa pesquisa de 2019.
7. **Como rodar no seu computador:** os passos reais (um servidor estático na pasta `atlas/`; veja `atlas/abrir-atlas.cmd` e o `CLAUDE.md`). Teste os comandos antes de escrever.
8. **Como os dados são gerados:** `node atlas/tools/build-data.mjs`, o cache, o verificador `node atlas/tools/check-data.mjs`.
9. **Como o projeto é desenvolvido:** dois parágrafos, sem jargão, explicando que as tarefas ficam no `BACKLOG.md`, que agentes de IA implementam e revisam, e que nada entra na `main` sem aprovação do dono por pull request.
10. **Aviso:** é um protótipo pessoal, de estudo; não é fonte oficial nem recomendação de nada.

## O que NÃO colocar

- Licença. O dono ainda não escolheu uma; deixe uma linha "Licença: a definir" e registre isso como pendência no relatório.
- Nome completo, e-mail ou qualquer dado pessoal do dono além do usuário do GitHub que já aparece na URL.
- Selos, emojis em excesso, texto de marketing.
- Capturas de tela inventadas. Se quiser incluir imagem, use só arquivos que já existam no repositório.

## Arquivos que você pode criar ou alterar

- `README.md` (na raiz)
- `codex/entregas/C-06-relatorio.md`

## Pronto quando

- O `README.md` tem as dez seções, e tudo o que afirma pode ser conferido no código ou no site.
- As duas tabelas batem com `LAYERS` e com `meta.fontes` (mostre no relatório como conferiu).
- Os comandos de "Como rodar" foram executados por você e funcionaram.
- Todos os links abrem.
- O PR está aberto.
