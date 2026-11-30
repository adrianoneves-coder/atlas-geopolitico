# Atlas Geopolítico

Globo 3D interativo com indicadores públicos por país (economia, política, comércio, conflitos).
Protótipo estático: sem backend, sem build, sem framework, sem dependências instaladas.

## Estrutura

| Caminho | O que é |
|---|---|
| `atlas/index.html` | Página única. Carrega globe.gl e topojson por CDN. |
| `atlas/js/app.js` | Toda a interface: camadas, globo, painéis, eventos. |
| `atlas/js/data.js` | **Gerado.** Nunca editar à mão. |
| `atlas/tools/build-data.mjs` | Baixa as fontes públicas e gera `data.js`. |
| `atlas/data/manual.json` | Curadoria manual (empresas, tensões, gargalos). |
| `atlas/data/cache/` | Cache das fontes. Fora do git. |
| `atlas/css/styles.css` | Estilos. Layout de celular em `@media (max-width: 900px)`. |

## Como rodar

- Preview: configuração `atlas` em `.claude/launch.json` (porta 5173).
- Fora do Claude: `atlas/abrir-atlas.cmd`.
- Precisa de internet (bibliotecas, contorno dos países e bandeiras vêm de CDN).
- Depuração no console: `window.__atlas` (`state`, `select('BR')`, `setLayer('gdp')`).

## Dados

- `node atlas/tools/build-data.mjs` regenera `data.js` usando o cache.
- `--refresh` baixa tudo de novo. É lento e depende de serviços externos: só rodar quando a tarefa pedir.
- Nenhum dado inventado. Todo número vem de fonte pública ou de `manual.json`, e a interface mostra a fonte e o ano.
- Campo novo em `data.js` entra por `build-data.mjs`, com a fonte registrada em `meta.fontes`.

## Convenções

- JavaScript puro, sem dependência nova e sem chave de API sem perguntar antes.
- Interface em português do Brasil.
- Cores: usar as paletas já definidas em `app.js` (validadas para daltonismo).
- PDFs e livros nunca entram no repositório (ver `.gitignore`).
- Imagens geradas por IA: só pelo chat do Codex do usuário, que é um aplicativo de desktop (não fica no navegador). Nunca por API nem por outro serviço. Usar esse chat apenas para gerar imagens e conversar sobre elas, sem mexer em mais nada da conta. Exige controle do computador (Computer use); se não estiver disponível na sessão, marcar a tarefa como bloqueada em vez de procurar outro caminho.

## Modo loop (trabalho autônomo)

A fila de trabalho é o `BACKLOG.md`. Cada volta do loop faz **uma** tarefa.

### Cada volta

1. Conferir quantos itens estão em "Aguardando validação". Se forem 3, parar e avisar.
2. Pegar o primeiro item de "Prontas" cujas dependências já estejam na `main`.
3. Criar a branch `loop/<id>-<slug>` a partir da `main`.
4. Implementar só o que o item pede, com o modelo do porte do item (ver "Equipe e modelos").
5. Revisar com outro modelo e corrigir o que a revisão achar.
6. Verificar (ver "Pronto significa").
7. Fazer commit na branch.
8. Voltar para a `main` e mover o item para "Aguardando validação", com a branch, um resumo de uma linha, como testar e quem fez. Commit só do `BACKLOG.md`.
9. Atualizar a Central de Projetos (ver "Painel").
10. Mandar uma notificação curta dizendo o que está pronto para validar.

### Pronto significa

- Funciona no preview em 1280 px e em 375 px de largura.
- Console sem erros novos.
- Todos os critérios do item conferidos, um por um.
- A revisão por outro modelo não deixou defeito em aberto.
- Captura de tela do resultado mostrada no relatório.
- `node atlas/tools/check-data.mjs` passa.

### Equipe e modelos

A sessão principal é a orquestradora: escolhe a tarefa, escreve o pedido para quem implementa, confere no preview, atualiza o backlog e o painel e faz o merge depois da aprovação. Só ela tem o preview, então a verificação no navegador nunca é delegada.

Quem implementa e quem revisa depende do porte anotado no item do backlog:

| Porte | O que é | Implementa | Revisa |
|---|---|---|---|
| P | Mudança localizada, critérios objetivos | Sonnet 5.5 (`dev-p`) | Opus 5.5 (`revisor`) |
| M | Funcionalidade com várias partes de interface | Opus 5.5 (`dev-m`) | Fable 5.2 (orquestradora) |
| G | Dados de fonte nova, várias áreas ou decisão de arquitetura | Fable 5.2 (orquestradora) | Opus 5.5 (`revisor`) |
| — | Só localizar código ou levantar fontes | Haiku 5.5 | — |

- Os agentes ficam em `.claude/agents/`. Se um deles não estiver disponível na sessão, usar a ferramenta de agentes com o modelo da tabela e o mesmo pedido.
- O pedido para quem implementa leva: o texto do item, os critérios de aceite, os arquivos envolvidos e as convenções deste arquivo. Quem implementa não faz commit, não troca de branch e não mexe no `BACKLOG.md`.
- Quem revisa recebe o diff e os critérios, não a conclusão de quem implementou.
- Se a implementação falhar na verificação duas vezes, a tarefa sobe um nível (P vira M, M vira G) e o item registra os dois modelos.
- Todo item novo do backlog nasce com `- **Porte:** X · **Modelo:** Y`. Item entregue registra `- **Feito por:**`.
- Em paralelo: no máximo duas tarefas, só quando não tocam os mesmos arquivos, cada uma em worktree isolado. Como quase tudo passa por `atlas/js/app.js`, o padrão é uma por vez.

### Painel

A Central de Projetos é uma página privada no claude.ai que mostra a situação das tarefas, o que foi entregue e a fila: https://claude.ai/artifact/QTa3fJL7KrDSa7aFZvAc4t

- `node tools/painel.mjs` lê o `BACKLOG.md` e o git e gera `painel/tarefas.json` e `painel/entregas.json`.
- Para atualizar: gerar os arquivos, enviar os dois para a página como arquivos de dados, apontar as fontes `tarefas` e `entregas` para os arquivos novos e apagar os antigos.
- A página em si está em `tools/painel-pagina.html`. Antes de mudá-la, ler a versão publicada, porque o texto pode ter sido editado por lá.
- O painel depende do formato do `BACKLOG.md`: títulos `### ID · Nome` e rótulos em negrito.

### Limites

- Na `main` o loop só faz commit do `BACKLOG.md`. Código entra na `main` apenas por aprovação.
- Nunca: push, deploy, apagar arquivo do usuário, instalar dependência, criar conta, gastar dinheiro, publicar conteúdo.
- Decisão de produto ambígua não se adivinha: marcar o item como "Bloqueada: <pergunta>" e seguir para o próximo.
- Ideia que surgir no caminho vai para "Ideias" no backlog. Não se implementa por conta própria.

### Validação pelo usuário

- "aprova A-03": merge `--no-ff` da branch na `main`, apagar a branch, mover o item para "Feito".
- "rejeita A-03: <motivo>": anotar o motivo no item e corrigir na mesma branch, ou descartar a branch se ele pedir.
- "pausa" / "continua": parar ou retomar o loop.
