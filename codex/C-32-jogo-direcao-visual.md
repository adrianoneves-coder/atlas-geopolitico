# C-32 · Jogo: direção visual e personagem-guia

**Tipo:** desenho e geração de imagem. Não altera o código do aplicativo.
**Branch:** `codex/c-32-jogo-direcao-visual`
**Meta:** Jogo, etapa 1 (`docs/jogo-etapa-1.md`).
**Ordem:** não espera nenhuma outra tarefa. A C-33 (abertura) só começa com esta mesclada.
**Depois desta:** a A-94, do Claude, põe o guia e o visual na página do jogo.

## Contexto

O Atlas vai ganhar um modo jogo: uma página separada (`atlas/jogo/`) em que a pessoa aprende geopolítica respondendo no globo, em missões de 3 minutos, com um país do dia. O público é o adulto curioso. Leia `docs/jogo-etapa-1.md` inteiro antes de começar, em especial "Abertura e personagem-guia" e "Contrato comum de implementação".

A página do jogo está sendo construída pelo Claude (itens A-87 em diante do `BACKLOG.md`) com um visual provisório, derivado do Atlas atual. Esta tarefa define o visual definitivo e cria o personagem-guia. Ela entrega um guia escrito e arquivos de imagem; quem aplica na página é o Claude.

## O que fazer

1. **Guia de estilo do modo jogo**, em `codex/entregas/C-32-guia-de-estilo.md`:
   - Paleta: parta das variáveis do `:root` de `atlas/css/styles.css` (tema Escuro) e diga quais valem no jogo, quais mudam e quais são novas, cada uma com o valor e o uso (fundo, cartão, texto, destaque, certo, errado, aviso). Contraste de texto de pelo menos 4,5:1 sobre o fundo em que ele aparece: mostre a conta de cada par.
   - Certo e errado não dependem só de cor: defina o ícone e o texto de cada estado.
   - Tipos de letra só do sistema (sem fonte externa), com tamanhos para celular e computador.
   - Forma dos componentes que o jogo usa: cartão de desafio, botão principal e secundário, barra de abas, pista do país do dia, carimbo do passaporte, tela de fim de missão. Para cada um, medidas, raio, espaçamento e estados (normal, foco, pressionado, desligado). Alvo de toque de 44 px.
   - Movimento: o que anima, por quanto tempo, e o que acontece com redução de movimento.
2. **Personagem-guia**:
   - Conceito em um parágrafo: quem é, como fala (direto, com humor leve, sem infantilizar e sem posar de autoridade), o que nunca faz.
   - Nome proposto, com duas alternativas. A escolha é do dono.
   - Imagens, geradas só pelo gerador de imagens do próprio Codex (nunca por API nem por outro serviço), com fundo transparente:
     - `atlas/jogo/img/guia-neutro.png`, `guia-certo.png`, `guia-errado.png`, `guia-pensando.png` e `guia-comemora.png`, 512 × 512, o mesmo personagem em cinco expressões.
     - `atlas/jogo/img/guia-rosto-96.png`, 96 × 96, para aparecer ao lado das explicações.
   - Dez falas de exemplo, em português do Brasil: duas de boas-vindas, três para acerto, três para erro (que explicam sem humilhar) e duas de fim de missão.
3. **Três alternativas** de personagem em `codex/entregas/C-32-alternativas/`, para o dono escolher. A que você recomenda é a que vai para `atlas/jogo/img/`.

## Regras desta tarefa

- Sem marca, logotipo, personagem ou traço reconhecível de terceiros. Nada de bandeira, soldado, arma ou rosto de pessoa real.
- Sem texto gerado pela IA dentro das imagens.
- Cada PNG com menos de 300 kB. Confira dimensões e transparência depois de gerar.
- Nenhum dado novo e nenhuma dependência. Não mexa em `atlas/index.html`, `atlas/js/`, `atlas/css/` nem nos arquivos de código de `atlas/jogo/`.
- Nada de gasto: sem chave de API, sem crédito extra, sem serviço pago.

## Arquivos que você pode criar ou alterar

- `atlas/jogo/img/guia-*.png`
- `codex/entregas/C-32-guia-de-estilo.md`
- `codex/entregas/C-32-alternativas/*`
- `codex/entregas/C-32-relatorio.md`

## O que entregar no relatório

Lista dos arquivos com dimensões e tamanho em kB; o pedido (prompt) usado em cada imagem escolhida, para dar para refazer; as contas de contraste; o que ficou em dúvida para o dono decidir (nome, alternativa).

## Pronto quando

- [ ] `codex/entregas/C-32-guia-de-estilo.md` cobre paleta com contraste, estados de certo e errado, letra, componentes e movimento.
- [ ] As seis imagens existem nas dimensões pedidas, com fundo transparente e menos de 300 kB cada, e mostram o mesmo personagem.
- [ ] Há três alternativas em `codex/entregas/C-32-alternativas/` e dez falas de exemplo no guia.
- [ ] `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] `codex/entregas/C-32-relatorio.md` existe.
- [ ] PR aberto com o título `C-32 · Jogo: direção visual e personagem-guia`, no formato do `AGENTS.md`, e aviso na caixa de pedidos. Se o acesso ao GitHub ou à caixa falhar, deixe o pacote local como na entrega de 2026-12-14 e diga isso no relatório.
