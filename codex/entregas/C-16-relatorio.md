# C-16 · Séries e variações dos cartões

**O que muda:** Os cartões poderão mostrar a variação anual com a unidade correta e explicar por que faltou uma comparação.

## O que faz

AtlasSeries.pontos recebe ini e v e preserva os anos nulos. variacao exige taxa e aceita quebra e razaoValida para o último par. Retorna anoInicial, anoFinal, tipo, valor e motivo. O período indica os anos requeridos mesmo quando falta o anterior. Se não há observação, ambos os anos ficam nulos.

```js
const taxa = AtlasSeries.variacao(AtlasSeries.pontos(p.serie.infl), { taxa: true });
const nivel = AtlasSeries.variacao(AtlasSeries.pontos(p.serie.gdp), { taxa: false });
```

A taxa retorna diferença em pontos percentuais (pp). O nível retorna diferença dividida pela base vezes 100 (relativa). A tela deve formatar somente na saída. Sem comparação, o valor é nulo e o motivo é um destes textos.

- Sem observações.
- Ano anterior sem dado.
- Quebra de metodologia.
- Razão sem sentido econômico.
- Base não positiva.
- Resultado fora do intervalo numérico.

Conferi também a leitura de todas as séries anuais da base gerada, sem usar os campos mensais ou trimestrais.

## Como conferir

Em `atlas/js/series.js` está o módulo e em `atlas/tools/testar-series.mjs` estão os testes.

```sh
node --check atlas/js/series.js
node --check atlas/tools/testar-series.mjs
node atlas/tools/testar-series.mjs
node atlas/tools/check-data.mjs
```

Saída dos testes em Node e da verificação de dados

```text
OK: pontos, variações, lacunas, metodologia e script clássico
OK: nenhum erro, 1 aviso(s).
```

O aviso indica ausência de data/cache/cobertura.json para comparar a coleta anterior. A sintaxe passou sem mensagens.

## Não verificado

A interface e a decisão sobre compatibilidade de metodologia cabem à A-54. O módulo não deduz quebras a partir das oscilações. Sem dúvidas em aberto.

## Quem fez

- Implementação: Codex
