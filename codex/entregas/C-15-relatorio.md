# C-15 · Recorte de países e posição

**O que muda:** O Atlas poderá comparar os países de um bloco sem confundir a posição no grupo com a da publicação original.

## O que faz

AtlasRecorte usa a2 como identificador do Atlas e id na ausência dele. O recorte distingue ausência, exclusão justificada e valor zero. Regras geográficas precedem filtros numéricos. Um dado ausente em um filtro tem precedência sobre outro filtro não atendido.

```js
const ler = (pais, chave) => pais[chave];
const ranking = AtlasRecorte.classificar(paises, ler, {
  chave: 'gdp', regras: { membros: bloco.membros }, sentido: 'desc'
});
const grupos = AtlasRecorte.filtrar(paises, { filtros: [
  { chave: 'infl', operador: '>', valor: 5 },
  { chave: 'divida', operador: '>', valor: 80 }
]}, ler);
```

Ambas as chamadas devolvem elegiveis e ausentes como IDs, e excluidos com id e motivo. Em classificar, linhas traz id, valor, posicao, empate e posicaoPublicada (Map posicoes). Em tipo saldo, os dois lados e neutros preservam a classificação conjunta. Em categoria há distribuicao sem postos. Sem conversão de unidades ou arredondamento. Os limites do exemplo são filtros de demonstração.

Também confrontei os IDs do ranking de PIB de cada bloco da base com a seleção direta por membros e PIB disponível. Todos coincidiram.

## Como conferir

Em `atlas/js/recorte.js` está o módulo e em `atlas/tools/testar-recorte.mjs` estão os testes.

```sh
node --check atlas/js/recorte.js
node --check atlas/tools/testar-recorte.mjs
node atlas/tools/testar-recorte.mjs
node atlas/tools/check-data.mjs
```

Saída dos testes em Node e da verificação de dados

```text
OK: filtros, posição, saldos, distribuição, empates e script clássico
OK: nenhum erro, 1 aviso(s).
```

O aviso indica ausência de data/cache/cobertura.json para comparar a coleta anterior. A sintaxe passou sem mensagens.

## Não verificado

A-56 e A-63 montam as opções da tela e distinguem fora da lista de ausência conforme a camada. O módulo não infere a cobertura de uma fonte. Sem dúvidas em aberto.

## Quem fez

- Implementação: Codex
