# C-33 · Abertura da primeira visita

A [demonstração](../../atlas/jogo/abertura-demo.html) reúne os modos animado e sem movimento. A abertura usa o tucano Rumo em pose séria e pensativa. O traço dourado percorre o arco e as três faixas na base indicam o avanço. O jogo continua responsável por decidir quando mostrar a abertura e iniciar a missão.

## Roteiro

| Tempo normal | Título | Fala |
|---|---|---|
| 0 a 8 s | O globo é seu controle. | Eu sou o Rumo. Toque num país ou busque pelo nome. Confira sua escolha antes de confirmar. |
| 8 a 16 s | Uma missão em 3 minutos. | Esse é o tempo aproximado. Se errar, você vê a explicação e a pergunta volta no fim. |
| 16 a 24 s | Todo número tem fonte. | Abra “De onde vem isso?” para conferir a fonte e o ano do dado. Vamos à primeira missão? |

O tempo estimado da missão e as regras de revisão vêm do [roteiro do jogo](https://github.com/adrianoneves-coder/atlas-geopolitico/blob/37fb389/docs/jogo-etapa-1.md). A duração da abertura segue o [guia de estilo](https://github.com/adrianoneves-coder/atlas-geopolitico/blob/37fb389/codex/entregas/C-32-guia-de-estilo.md). As duas referências e a [escolha do Rumo](https://github.com/adrianoneves-coder/atlas-geopolitico/blob/37fb389/BACKLOG.md) foram conferidas em 15/12/2026.

## Uso na A-94

Carregue `abertura.css` e `abertura.js` como arquivos locais. Passe um elemento já presente no documento. O diálogo modal torna o restante da tela inerte e recebe o foco em Pular. Não apaga os filhos existentes no elemento.

```js
const resultado = await AtlasAbertura.tocar(elemento, {
  reduzida: false,
  som: false
});
if (resultado !== 'interrompida') iniciarPrimeiraMissao();
```

A promessa resolve com `terminada` depois da última cena, `pulada` por Pular ou Esc e `interrompida` por `AtlasAbertura.parar()` ou nova chamada a `tocar`. A rotina de encerramento cancela o relógio, remove os ouvintes com AbortController e fecha e remove o diálogo. Pode chamar `parar()` repetidamente. O exemplo pressupõe que a integração forneça `elemento` e `iniciarPrimeiraMissao`.

A reprodução normal permite pausar, retomar e avançar. A opção `reduzida: true` ou a preferência de movimento reduzido do sistema desativa relógio e animações. A troca para essa preferência durante a execução também interrompe o avanço automático. O botão Continuar vira Começar missão na última cena. O módulo é silencioso mesmo com `som: true`. Não há áudio, vídeo, armazenamento, leitura dos dados ou controle do globo.

## Como conferir

Sirva a pasta `atlas/` por HTTP local e abra `/jogo/abertura-demo.html`. Escolha Ver abertura e espere as três cenas. Repita com Pular, Esc e Pausar. Em Sem movimento, avance por Tab e Enter. O resultado aparece na demonstração e o foco retorna ao controle de origem.

Em 15/12/2026, servi a pasta com Node e usei Chrome em modo sem janela. Resultados observados nesta cópia, sem erro no console.

| Janela | Resultado |
|---|---|
| 375 × 812 | Rumo acima da fala. Os botões couberam nas três cenas. Término automático em 24,02 s. |
| 1280 × 720 | Rumo à esquerda e fala à direita. Término automático em 24,04 s. |

Nas duas larguras conferi dimensões do diálogo sem rolagem lateral ou vertical, alvos de pelo menos 44 px, carregamento das imagens, Pular, Esc, pausa, retomada, avanço manual, modo reduzido sem animações ativas, troca de preferência em execução, interrupção e chamadas consecutivas sem diálogo ou relógio de cena restante. Em 320 × 568 também conferi a largura das três cenas. A região de fala usa `aria-live="polite"`.

`node --check atlas/jogo/abertura.js` passou. `node atlas/tools/check-data.mjs` terminou com “OK: nenhum erro” e um aviso pela falta do histórico local de cobertura. A entrega altera somente os três arquivos da abertura e este relatório.

## Limites e dúvidas

Sem integração à página do jogo ou registro da primeira visita, que pertencem à A-94. Não testei aparelho físico, leitor de tela real ou outros navegadores. Não há dúvida que impeça a integração. O formato de retorno acima é uma escolha do módulo, pois o contrato não fixa os nomes dos resultados.
