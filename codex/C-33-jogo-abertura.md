# C-33 · Jogo: abertura da primeira visita

**Tipo:** implementação de módulo independente. Não altera o aplicativo nem a página do jogo.
**Branch:** `codex/c-33-jogo-abertura`
**Meta:** Jogo, etapa 1 (`docs/jogo-etapa-1.md`).
**Ordem:** só começa com a C-32 mesclada (usa o personagem-guia e o guia de estilo dela).
**Depois desta:** a A-94, do Claude, liga a abertura à página do jogo.

## Contexto

Na primeira visita ao jogo, a pessoa vê uma abertura curta e em seguida cai direto na primeira missão, sem cadastro e sem tela de escolha. Leia `docs/jogo-etapa-1.md` inteiro, em especial "Estrutura" e "Abertura e personagem-guia".

Esta tarefa entrega a abertura como um módulo à parte, feito em código (HTML, CSS e JavaScript), sem vídeo: é mais leve, funciona sem internet e respeita a redução de movimento. Quem decide quando ela toca e o que vem depois é a página do jogo.

## O que fazer

Criar o módulo `AtlasAbertura` em `atlas/jogo/abertura.js`, com o estilo em `atlas/jogo/abertura.css`:

- `AtlasAbertura.tocar(elemento, opcoes)` monta a abertura dentro de `elemento` e devolve uma promessa que resolve quando ela termina ou é pulada, dizendo qual dos dois aconteceu.
- `opcoes.reduzida`: quando verdadeiro, mostra a versão sem animação (as mesmas mensagens em telas paradas, com um botão "Continuar").
- `opcoes.som`: falso por padrão. A abertura não toca som sozinha; se houver som, só depois de a pessoa ligar.
- `AtlasAbertura.parar()` interrompe e limpa tudo o que o módulo pôs na página (elementos, temporizadores, ouvintes).

A abertura:

- Dura de 20 a 30 segundos e diz, com o personagem-guia, o que é o jogo: você responde tocando no globo, cada missão leva uns 3 minutos, todo número tem fonte.
- Tem um botão "Pular" visível desde o primeiro instante, alcançável por teclado (e a tecla Esc pula).
- Funciona em 375 × 812 e em 1280 × 720, sem rolagem lateral.
- Usa as imagens do guia (`atlas/jogo/img/guia-*.png`) e as cores do guia de estilo da C-32. Sem imagem nova de terceiros, sem fonte externa.
- O texto fica em português do Brasil e é lido por leitor de tela (as mensagens entram numa região com `aria-live="polite"`).

## Regras desta tarefa

- Módulo independente: não lê `window.ATLAS`, não usa rede nem armazenamento, não mexe no globo. Script clássico, sem `import`, exposto no global `AtlasAbertura`.
- Sem dependência nova e sem arquivo de vídeo ou de áudio com mais de 300 kB. Vídeo não entra no repositório.
- Você não mexe em `atlas/index.html`, `atlas/js/`, `atlas/css/` nem nos outros arquivos de `atlas/jogo/`. Para ver a abertura rodando, use a página de demonstração abaixo.
- Página de demonstração em `atlas/jogo/abertura-demo.html`, que só carrega o módulo e tem botões para tocar a versão normal e a reduzida. Sirva `atlas/` com um servidor estático em `node`, sem instalar nada.
- Nada de gasto: sem chave de API, sem crédito extra, sem serviço pago.

## Arquivos que você pode criar ou alterar

- `atlas/jogo/abertura.js`
- `atlas/jogo/abertura.css`
- `atlas/jogo/abertura-demo.html`
- `codex/entregas/C-33-relatorio.md`

## O que entregar no relatório

O roteiro da abertura (cada tela, o texto e a duração); o contrato do módulo com um exemplo de chamada; o que foi visto em cada largura e o que não foi; limitações e dúvidas.

## Pronto quando

- [ ] `AtlasAbertura.tocar` e `AtlasAbertura.parar` funcionam como descrito, na versão normal e na reduzida.
- [ ] A abertura dura de 20 a 30 segundos, e "Pular" (botão e Esc) encerra na hora, sem deixar elemento, temporizador ou ouvinte para trás.
- [ ] Vista em 375 × 812 e 1280 × 720 pela página de demonstração, sem rolagem lateral e sem erro no console.
- [ ] `node --check atlas/jogo/abertura.js` passa e `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] `codex/entregas/C-33-relatorio.md` existe.
- [ ] PR aberto com o título `C-33 · Jogo: abertura da primeira visita`, no formato do `AGENTS.md`, e aviso na caixa de pedidos. Se o acesso ao GitHub ou à caixa falhar, deixe o pacote local como na entrega de 2026-12-14 e diga isso no relatório.
