# C-03 · Explicações dos indicadores de economia, comércio, energia e sociedade

**Tipo:** pesquisa nas páginas de metodologia das fontes e redação. Não altera o aplicativo.
**Branch:** `codex/c-03-explicacoes-indicadores`

## Contexto

O Atlas mostra números com a fonte e o ano, mas não explica o que cada um significa. Quem não é da área não sabe o que é "PIB nominal", por que o valor da bolsa de um país pode ser maior que o PIB, o que é "Mtep" ou como ler a "autossuficiência em petróleo e gás". O Atlas vai ganhar um botão "?" ao lado de cada indicador, que abre uma explicação curta. Esta tarefa escreve essas explicações.

As explicações dos indicadores **políticos** (espectro político, votos na ONU, risco de tensão política, chefe de governo) ficam por conta do Claude, na tarefa A-11. Não escreva essas.

## Indicadores desta tarefa

Use exatamente estes identificadores como chaves do arquivo:

| Chave | Indicador no Atlas | Fonte hoje (veja `meta.fontes` em `atlas/js/data.js`) |
|---|---|---|
| `gdp` | PIB nominal | Banco Mundial (WDI); FMI/WEO nas lacunas |
| `gdppc` | PIB per capita | Banco Mundial (WDI) |
| `pop` | População | Banco Mundial (WDI) |
| `mcap` | Valor da bolsa | Banco Mundial (WDI) |
| `comercio` | Exportações, importações e saldo de bens | Banco Mundial (WDI) |
| `parceiros` | Para onde exporta e de onde importa | UN Comtrade, via WITS |
| `prod` | O que mais exporta (setores) | UN Comtrade, via WITS |
| `og` | Autossuficiência em petróleo e gás | Energy Institute, via Our World in Data |
| `fosseis` | Produção e consumo de petróleo, gás e carvão (em Mtep) | Energy Institute, via Our World in Data |
| `comb` | Combustíveis no comércio exterior e saldo estimado | Banco Mundial (WDI), a partir do UN Comtrade |
| `elec` | De onde vem a eletricidade e parcela de baixo carbono | Ember, via Our World in Data |
| `pc` | Energia consumida por pessoa | Our World in Data |
| `conf` | Violência organizada (mortes e eventos) | UCDP Candidate Events Dataset |
| `rel` | Religião predominante | Pew Research Center, via Our World in Data |
| `mil` | Gasto militar em dólares e em % do PIB | SIPRI, via Banco Mundial (WDI) |

Antes de escrever, leia em `atlas/tools/build-data.mjs` como cada campo é calculado: há decisões que precisam aparecer nas explicações (por exemplo, o saldo de combustíveis é uma estimativa; a produção antiga de petróleo só aparece no perfil; valores anteriores a 2019 são tratados como "sem dado").

## O que escrever para cada indicador

Em português do Brasil, para alguém curioso que não é economista:

- `titulo`: o nome do indicador, como aparece no Atlas.
- `oQueMede`: uma ou duas frases dizendo o que o número é. Sem jargão; se um termo técnico for inevitável, explique na hora.
- `comoLer`: duas ou três frases sobre como interpretar. O que é um valor alto ou baixo, com o que comparar, um exemplo com um país real e o número que está hoje no `data.js`.
- `limites`: o que o número **não** diz e os cuidados na leitura. Sempre que houver, inclua a decisão do Atlas que afeta o número (estimativa, dado antigo, escala logarítmica).
- `fonte`: nome da fonte original, o intermediário quando houver, e o endereço da página de **metodologia ou definição** que você leu.
- `conferidoEm`: a data em que você leu a página.

Tamanho: cada um dos três textos com no máximo 320 caracteres. A explicação inteira precisa caber num cartão pequeno de celular.

Regras de conteúdo:

- Toda afirmação sobre a metodologia tem de estar na página da fonte que você citou. Se a página não disser, não afirme.
- Os números de exemplo têm de ser os que estão no `atlas/js/data.js` de hoje, com o ano.
- Sem opinião política e sem adjetivo ("impressionante", "preocupante").

## Arquivos que você pode criar ou alterar

- `codex/entregas/C-03-conceitos.json`
- `codex/entregas/C-03-relatorio.md`

Nada fora de `codex/entregas/`.

## Formato de `C-03-conceitos.json`

```json
{
  "gdp": {
    "titulo": "PIB nominal",
    "oQueMede": "…",
    "comoLer": "…",
    "limites": "…",
    "fonte": { "nome": "Banco Mundial — World Development Indicators", "url": "https://…" },
    "conferidoEm": "2026-12-01"
  }
}
```

## Pronto quando

- As 15 chaves da tabela existem, com todos os campos preenchidos.
- Nenhum dos textos passa de 320 caracteres (confira por script e mostre o resultado no relatório).
- Cada `fonte.url` abre e é a página de onde a explicação saiu.
- O relatório lista, por indicador, a página lida e qualquer ponto em que a metodologia da fonte não confirma o que o Atlas faz.
- O PR está aberto.
