# C-14 · Índice de busca universal

**O que muda:** A busca poderá localizar países, indicadores e histórias pelo nome ou por outro termo fornecido pelo Atlas.

## O que faz

O módulo puro AtlasBusca conserva a grafia e descarta repetições de tipo e ID. Classifica primeiro o acerto exato, depois o prefixo, o início de palavra e o trecho interno. Desempata pelo nome em pt-BR e pela ordem original. O melhor campo vence e o nome tem preferência em igualdade.

```js
const indice = AtlasBusca.indexar([{tipo: 'camada', id: 'infl', nome: 'Inflação'}]);
const [{nome, casamento}] = AtlasBusca.buscar(indice, 'inflacao', 8);
const trecho = casamento.texto.slice(casamento.inicio, casamento.fim);
```

Cada resultado contém tipo, id, nome e casamento. Em acerto por alias, mostrar a correspondência em separado do nome. Usar nós de texto para renderizar. O índice é opaco e deve ser reconstruído quando o catálogo mudar. Ver os erros de entrada documentados no módulo.

## Como conferir

Em `atlas/js/busca.js` está o módulo e em `atlas/tools/testar-busca.mjs` estão os testes.

```sh
node --check atlas/js/busca.js
node --check atlas/tools/testar-busca.mjs
node atlas/tools/testar-busca.mjs
node atlas/tools/check-data.mjs
```

Saída dos testes em Node e da verificação de dados

```text
OK: busca, classificação, grafia, limites e script clássico
OK: nenhum erro, 1 aviso(s).
```

O aviso indica ausência de data/cache/cobertura.json para comparar a coleta anterior. A sintaxe passou sem mensagens.

## Não verificado

A ligação ao campo de busca, o destaque visual e o teclado são da A-51. A consulta usa trechos literais, sem inferir sinônimos. Sem dúvidas em aberto.

## Quem fez

- Implementação: Codex
