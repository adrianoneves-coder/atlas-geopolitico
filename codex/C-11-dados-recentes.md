# C-11 · Dados mais recentes de Brasil, EUA, China e Europa

**Tipo:** pesquisa na web e coleta por script. Não altera o aplicativo.
**Branch:** `codex/c-11-dados-recentes`
**Depois desta:** a A-35, do Claude, leva o resultado para o perfil do país. Ela só começa com este PR mesclado.

## Contexto

O mapa do Atlas mostra o último ano fechado (hoje, 2025), para que todos os países fiquem comparáveis. O dono pediu, em 2026-12-05, que Brasil, EUA, China e Europa tenham também o dado **mais recente possível**: a Selic de hoje, a inflação em 12 meses até o último mês divulgado, o desemprego do último trimestre. Esse número não entra no mapa. Ele aparece no perfil do país numa linha "Mais recente", com o período e a fonte.

Esta tarefa faz parte da meta 1.1 do Atlas (ver o topo do `BACKLOG.md`). Ela tem dois resultados:

1. um **catálogo de fontes**, legível por máquina, que diz de onde vem cada número e como ler;
2. um **script de coleta** que usa o catálogo e gera o retrato dos números na data da leitura.

Na A-35, o Claude leva o catálogo e a coleta para dentro de `atlas/tools/build-data.mjs`. Assim, os números se atualizam a cada coleta, sem pesquisa nova.

## Países

- **Brasil, Estados Unidos e China:** obrigatórios.
- **Europa:** os 27 países da União Europeia, obrigatórios. Reino Unido, Suíça e Noruega são opcionais e entram se a mesma fonte, ou a fonte oficial do país, cobrir.

## Indicadores

Para cada país, o valor mais recente já **realizado** (ou a decisão já tomada, no caso dos juros), com o período a que se refere. Projeção nunca entra.

### 1. Juros básicos (obrigatório)

A taxa vigente e a data da decisão que a fixou.

Casos de fronteira:
- **Brasil:** o Atlas usa a **meta da Selic** definida pelo Copom (SGS 432). A Selic efetiva diária (SGS 11, anualizada na SGS 1178) fica um pouco abaixo da meta e não é o que o Atlas mostra. Registre a meta em `valor` e a efetiva do mesmo dia em `observacao`, para o dono ver a diferença. A efetiva costuma ficar perto de 0,10 ponto abaixo da meta.
- **EUA:** o Fed decide uma faixa. Registre o limite superior em `valor` e a faixa inteira em `observacao`.
- **China:** o Banco do Povo da China usa mais de uma taxa de referência: a recompra reversa de 7 dias e a LPR de 1 ano. Registre as duas. Use em `valor` a mesma taxa que o Atlas mostra hoje para a China (série do BIS, ver `atlas/tools/build-data.mjs`), e explique a escolha.
- **Zona do euro:** o BCE tem três taxas. Use em `valor` a mesma que o Atlas usa hoje (série `XM` do BIS) e registre a taxa da facilidade de depósito em `observacao`.
- **Países da UE fora do euro:** a taxa do banco central do próprio país.

### 2. Inflação em 12 meses (obrigatório)

Variação dos preços ao consumidor nos últimos 12 meses, até o último mês divulgado. Fontes: IPCA (IBGE), CPI-U (BLS), CPI do Departamento Nacional de Estatística da China e HICP do Eurostat por país.

### 3. Desemprego (obrigatório)

A taxa do último período divulgado: trimestre móvel da PNAD Contínua no Brasil e mês nos demais. Para a Europa, use o Eurostat com ajuste sazonal.

Caso de fronteira: o desemprego urbano pesquisado da China não tem o mesmo recorte das outras séries. Registre e explique em `observacao`.

### 4. PIB (obrigatório)

Crescimento real do último trimestre divulgado sobre o mesmo trimestre do ano anterior, em %.

### 5. Dívida pública, % do PIB (obrigatório quando houver)

O último dado divulgado: mensal no Brasil (dívida bruta do governo geral, Banco Central) e trimestral no Eurostat.

Caso de fronteira: a dívida dos EUA publicada pelo Tesouro não é a dívida do governo geral que o FMI usa no mapa. Registre o recorte em `observacao`. Se não houver série realizada recente, `valor: null` com o motivo (é provável que isso aconteça com a China).

### 6. Comércio exterior (opcional, se sobrar tempo)

Exportações e importações de bens acumuladas em 12 meses, em US$, e os 5 maiores parceiros no ano corrente. Fontes: Comex Stat (Brasil), Census (EUA), Alfândega da China e Eurostat. Hoje os parceiros do Atlas são de 2023.

## Fontes aceitas

- **Fonte oficial é só o órgão do próprio país:** banco central, instituto de estatística, tesouro ou alfândega. Para os países da UE, o Eurostat e o BCE contam como oficiais. O BIS, o FMI e a OCDE contam como agência internacional, e só entram quando o órgão do país não tiver o dado em formato legível.
- **Só acesso aberto:** nada de chave de API, cadastro ou serviço pago. Se o caminho oficial exigir chave (a API do BEA, por exemplo), use outro caminho oficial sem chave ou registre o bloqueio. Os arquivos CSV do FRED (`fredgraph.csv`), do Fed de St. Louis, servem para séries dos EUA e não pedem chave.
- **Verificação anti-robô não se contorna:** registre e tente outra fonte oficial. O site do Departamento Nacional de Estatística da China pode bloquear leitura automática; nesse caso confira pelo navegador e registre como o script vai ler.
- **Memória do modelo não é fonte.** Valor que veio de trecho de busca, sem abrir a página, fica marcado em `observacao`, e o relatório diz quantas vezes isso aconteceu.

## Arquivos que você pode criar ou alterar

- `codex/entregas/C-11-fontes.json`: o catálogo.
- `codex/entregas/C-11-coletar.mjs`: o script de coleta.
- `codex/entregas/C-11-recentes.json`: o retrato gerado pelo script.
- `codex/entregas/C-11-validar.mjs`
- `codex/entregas/C-11-relatorio.md`

Nada fora de `codex/entregas/`.

## Formato de `C-11-fontes.json`

Uma entrada por país e indicador. Para os países da UE, uma entrada do Eurostat pode servir a vários países, com o código de cada um como parâmetro.

```json
{
  "BR": {
    "juros": {
      "orgao": "Banco Central do Brasil",
      "tipo": "oficial",
      "serie": "SGS 432 — meta da Selic",
      "url": "https://...",
      "formato": "json",
      "frequencia": "por decisão do Copom",
      "defasagem": "no dia da decisão",
      "comoLer": "último elemento da lista, campo 'valor'; data em 'data'",
      "pagina": "https://... (página para pessoas conferirem)"
    }
  }
}
```

## Formato de `C-11-recentes.json`

```json
{
  "lidoEm": "AAAA-MM-DD",
  "paises": {
    "BR": {
      "juros": { "valor": 0, "unidade": "% ao ano", "periodo": "AAAA-MM-DD", "tipoPeriodo": "decisão", "fonte": "BR.juros", "observacao": "" },
      "infl": { "valor": 0, "unidade": "% em 12 meses", "periodo": "AAAA-MM", "tipoPeriodo": "mês", "fonte": "BR.infl", "observacao": "" }
    }
  }
}
```

- Os nomes dos indicadores são os do Atlas: `juros`, `infl`, `desemp`, `pib`, `divida` e, se feito, `comercio`.
- `tipoPeriodo`: `decisão`, `mês`, `trimestre` ou `trimestre móvel`.
- O código do país é o `a2` do Atlas.
- O exemplo só mostra o formato. Não copie nenhum valor dele.

## O script de coleta

- Roda com `node codex/entregas/C-11-coletar.mjs`.
- Usa só Node, sem dependência instalada.
- Lê o catálogo e grava `C-11-recentes.json`.
- Guarda as respostas brutas num cache fora do git, em `atlas/data/cache/recentes/`, para rodar de novo sem internet (`--refresh` baixa de novo).
- Uma fonte que falhar não derruba as outras: o valor fica `null`, com o erro em `observacao`.

## Validador

`C-11-validar.mjs` falha quando:
- falta país obrigatório ou indicador obrigatório sem `null` justificado;
- uma entrada não tem `url`, `tipo` permitido ou `comoLer`;
- um período é futuro ou tem mais de 12 meses na data da leitura (trimestral: mais de 9 meses). Nesse caso, explique em `observacao`;
- um valor está fora de uma faixa plausível, a definir e explicar no próprio script (por exemplo, juros de −1% a 100%);
- o `a2` não existe no Atlas. A lista sai de `atlas/js/data.js` por expressão regular sobre `"a2":"XX"`.

## Ordem do trabalho

1. Montar o catálogo.
2. Rodar a coleta e o validador.
3. Pedir a revisão a outro modelo. Se não houver, faça uma segunda passada abrindo as fontes de novo, começando por Brasil, EUA e China.
4. Corrigir o que a revisão apontar.
5. Só então escrever o relatório.

## O que entregar no relatório

- **Tabela de Brasil, EUA, China e zona do euro:** cada indicador com valor, período e fonte, ao lado do número do ano fechado que o Atlas mostra hoje.
- **Europa:** quantos países têm cada indicador e quais ficaram sem.
- **Defasagem típica** de cada fonte.
- **Bloqueios:** o que pediu chave, bloqueou robô ou não tinha série recente.
- **Trechos de busca:** quantos valores vieram de trecho de busca.
- **Como contar:** as contagens saem do JSON final por script.

## Pronto quando

- Brasil, EUA, China e os 27 países da UE têm juros, inflação, desemprego e PIB, ou `null` com o motivo, com fonte e período.
- `node codex/entregas/C-11-coletar.mjs` roda a partir do cache, e `node codex/entregas/C-11-validar.mjs` passa.
- Os dados foram revisados antes do relatório, e o relatório diz quem revisou.
- O PR, com o título `C-11 · Dados mais recentes de Brasil, EUA, China e Europa`, foi aberto para a `main`, e o Claude foi avisado pela caixa com um pedido do tipo entrega.
