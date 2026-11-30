# C-05 · Roteiros de conteúdo a partir dos dados

**Tipo:** análise dos dados do Atlas e redação. Não altera o aplicativo.
**Branch:** `codex/c-05-roteiros-conteudo`

## Contexto

O dono do projeto quer usar o Atlas para criar conteúdo: vídeos curtos e posts. O Atlas já tem link compartilhável (a URL guarda país, camada e comparação) e gera um cartão em imagem por país. Falta a matéria-prima: boas histórias tiradas dos próprios dados. Esta tarefa garimpa o `atlas/js/data.js` atrás de fatos surpreendentes e escreve roteiros prontos para gravar.

## Como achar as histórias

Carregue os dados (o `check-data.mjs` mostra como: `vm.runInNewContext` com `{ window: {} }`) e procure, por script:

- extremos e contrastes (o maior, o menor, quem está fora da curva);
- cruzamentos entre indicadores que o Atlas já tem: PIB, PIB per capita, população, valor da bolsa, comércio, parceiros, energia (produção, consumo, autossuficiência, eletricidade limpa), gasto militar (US$ e % do PIB), espectro político, votos na ONU, risco político, conflitos;
- comparações entre dois países que rendem um bom "X contra Y";
- surpresas regionais (um país pequeno à frente de um grande).

Guarde o script em `codex/entregas/C-05-analise.mjs`, para que cada número possa ser recalculado.

## O que escrever

**12 roteiros**, cada um num arquivo `conteudo/roteiros/NN-titulo-curto.md`, com esta estrutura:

```markdown
# Título do vídeo (até 60 caracteres, sem clickbait mentiroso)

- **Gancho (3 segundos):** a primeira frase falada.
- **Camada e país para mostrar:** o link do Atlas já no estado certo.
- **Duração-alvo:** 45 a 60 segundos.

## Roteiro
1. [0–5 s] O que falar · o que mostrar na tela
2. [5–20 s] …
3. …

## Números usados
| Número | Valor | Ano | Fonte | Onde está no data.js |
|---|---|---|---|---|

## Legenda para o post
Texto de 2 a 4 linhas, mais 3 a 5 hashtags.

## Cuidados
O que este dado não permite afirmar.
```

O link do Atlas tem este formato (só entra o que foge do padrão):
`https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=BR&camada=og&aba=comparar&vs=AR`
As camadas válidas estão em `LAYERS`, em `atlas/js/app.js` (`gdp`, `gdppc`, `mcap`, `saldo`, `og`, `comb`, `oilp`, `gasp`, `limpa`, `rel`, `pol`, `alin`, `risco`, `mil`, `milpib`).

## Regras de conteúdo

- **Todo número do roteiro vem do `data.js`**, com o ano que está lá, e aparece na tabela "Números usados". Nada de completar com memória ou com outra fonte.
- Não afirme causa onde os dados só mostram coincidência. "Gasta mais e tem mais conflito" não é "gasta mais porque tem conflito".
- Tom de quem explica, não de quem torce. Sem juízo sobre governos, partidos ou religiões.
- Varie os temas: no máximo 3 roteiros de energia, 3 de defesa, 3 de economia, 3 de política.
- Pelo menos 4 roteiros com o Brasil no centro ou na comparação.
- Linguagem falada, frases curtas, em português do Brasil.

## Arquivos que você pode criar ou alterar

- `conteudo/roteiros/*.md` (12 arquivos)
- `conteudo/README.md` (índice dos roteiros, com título, tema e link do Atlas)
- `codex/entregas/C-05-analise.mjs`
- `codex/entregas/C-05-relatorio.md`

## O que entregar no relatório

- A lista dos 12 roteiros com o tema de cada um.
- As histórias que você achou e descartou, e por quê (dado fraco, cobertura baixa, risco de leitura errada).
- Indicadores em que os dados pareceram estranhos. Isso ajuda a auditoria dos dados.

## Pronto quando

- Os 12 arquivos existem, com todas as seções.
- `node codex/entregas/C-05-analise.mjs` roda e imprime os números usados nos roteiros.
- Cada link do Atlas abre no estado descrito (camada e país certos).
- O PR está aberto.
