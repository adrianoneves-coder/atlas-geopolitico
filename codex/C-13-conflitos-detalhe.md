# C-13 · Conflitos em detalhe: série, partes e manchas

**Tipo:** pesquisa de fonte e coleta por script. Não altera o aplicativo.
**Branch:** `codex/c-13-conflitos-detalhe`
**Depois desta:** a A-41, do Claude, leva o resultado para o painel do conflito e para o globo. Ela só começa com este PR mesclado.

## Contexto

O Atlas marca no globo as zonas de violência organizada com os eventos candidatos do UCDP (`conflitos` em `atlas/js/data.js`). A coleta está em `atlas/tools/build-data.mjs`, seção "7. conflitos (UCDP)". Hoje cada zona é um país e tem:
- um ponto só;
- o tipo, a intensidade e as mortes dos últimos 12 meses;
- até três díades em inglês.

O dono achou a parte de conflitos simples demais e pediu, em 2026-12-05, mais dados sobre eles. Numa sessão de curadoria, ele aprovou:
- as fontes: UCDP e ACNUR, os dois CC BY 4.0 e sem chave;
- uma lista de **20 conflitos** (16 armados e 4 tensões), cada conflito armado ligado a um ou mais códigos `conflict_new_id` do UCDP.

Esta tarefa coleta os números desses conflitos. Os textos de contexto (causa, raízes, situação) vêm de livros e são escritos pelo Claude em outro item. Esta tarefa faz parte da meta 1.2 (ver o topo do `BACKLOG.md`).

## A lista aprovada

Os códigos abaixo foram tirados dos eventos de janeiro a outubro de 2026 (versões candidatas 26.01.26.09 e 26.0.10). São o **ponto de partida**: confira cada um no GED anual v26.1 e no UCDP/PRIO Armed Conflict Dataset antes de usar. Código que não bater fica registrado em `observacao`, com o que você achou.

| id | Conflito | Códigos do UCDP |
|---|---|---|
| russia-ucrania | Rússia × Ucrânia | 13243 |
| israel-palestina | Israel × Palestina | 234 |
| israel-libano | Israel × Hezbollah (Líbano) | 426 |
| ira-israel-eua | Irã × Israel e EUA | 16905 (ver caso de fronteira) |
| sudao | Sudão (Exército × RSF) | 309, 16712, 480 |
| iemen | Iêmen | 230, 14623 |
| sahel | Sahel central (Mali, Burkina Faso, Níger) | 360, 11347, 16038, 14113, 13639, 430, 14864, 13968 |
| nigeria-lago-chade | Nigéria e Lago Chade | 13641, 297, 1850, 13884, 506 (parte), 119, 4378 |
| etiopia | Etiópia (Amhara e Oromia) | 16069, 267, 413, 474 |
| rdc-leste | RD Congo (leste) | 283, 14692, 16179, 16101, 14745, 506 (parte) |
| somalia | Somália (al-Shabaab) | 337 |
| mianmar | Mianmar | 222, 223, 221, 488 |
| paquistao-afeganistao | Paquistão (Baluchistão, TTP) e Afeganistão | 404, 325, 11639, 333 |
| siria | Síria | 4409, 150 e os demais ativos na Síria (liste quais) |
| haiti | Haiti (gangues) | 381, 70, 16265 |
| crime-america-latina | Crime organizado na América Latina | México: 107, 16799, 14532, 13737. Colômbia: 35, 289, 16082, 4294, 16339. Equador: 49. Brasil: 22, 13972 |
| caxemira | Caxemira (Índia × Paquistão) | procurar "India: Kashmir" no GED; se houver, usar |

Taiwan, Mar do Sul da China e Península Coreana são tensões sem combate: ficam fora desta tarefa.

## O que fazer

Para cada conflito da lista:

1. **Mortes nos últimos 12 meses** (`mortes12m`), com o período, e as mortes de civis (`civis12m`, campo `deaths_civilians`). Fonte: eventos candidatos do UCDP. Some `best` dos eventos cujos `conflict_new_id` estão na lista do conflito.
2. **Série anual** de 1989 a 2025, pelo GED v26.1. O ano corrente entra pelos eventos candidatos, marcado como preliminar.
3. **Série mensal** dos últimos 36 meses (GED para o que já foi fechado, candidatos para o recente), com a base de cada mês.
4. **Pelo Armed Conflict Dataset**, para os códigos que forem conflitos estatais:
   - partes (`side_a`, `side_b` e os apoios `side_a_2nd`, `side_b_2nd`);
   - início (`start_date`, `start_date2`);
   - o que se disputa (`incompatibility` e `territory_name`);
   - o tipo (`type_of_conflict`).
   Confira os nomes dos campos no codebook v26.1, porque eles não foram conferidos na curadoria. Para os códigos não estatais e de violência unilateral, use as bases próprias do UCDP (Non-State e One-sided) e diga o que cada uma traz.
5. **Manchas** dos últimos 12 meses: os eventos agrupados numa grade de 1 grau (`lat`, `lng` do centro da célula), só as células com 10 mortes ou mais, no máximo 40 por conflito. Serve para o globo mostrar onde se luta, em vez de um ponto só no meio do país.
6. **Refugiados e deslocados internos** de cada país do conflito, pela API do ACNUR (`api.unhcr.org/population/v1/population/?coo=<ISO3>&cf_type=ISO`, campos `refugees` e `idps`), com o ano. Em conflito com vários países, um valor por país, sem somar.
7. **Conferência com o Atlas:** para cada conflito, compare `mortes12m` com as mortes que o Atlas mostra hoje para o país principal. Diferença maior que 20% vai para `observacao`, com a causa provável (outro recorte de códigos, outros países, outro período).

## Fontes aceitas

- **UCDP:** só os arquivos para baixar (candidatos mensais, GED, Armed Conflict Dataset, Non-State, One-sided), com a versão e a citação pedida por cada base. A API do UCDP pede token por e-mail: não use.
- **ACNUR:** a API de estatísticas de refugiados, que não pede chave.
- **Sem chave de API, cadastro ou serviço pago.** ACLED, GDELT, Correlates of War e PRIO Battle Deaths ficam fora (termos, ruído ou cobertura), por decisão do dono.
- **Memória do modelo não é fonte.** Partes, início e o que se disputa saem das bases. Divergência entre a base e o que você sabe vai para `observacao`, sem trocar o valor.

## Casos de fronteira

- **Irã:** o UCDP registra violência unilateral do governo do Irã contra civis (código 709). Ela **não** entra no conflito `ira-israel-eua`. Colete em separado, em `extras.ira-violencia-unilateral`, com as mesmas medidas, para o dono decidir onde mostrar.
- **Código partilhado** (506 aparece em Nigéria e RD Congo): divida os eventos pelo país do evento (`country_id`), e diga como fez.
- **Ator não identificado** ("XXX" no UCDP): os eventos entram quando o código está na lista do conflito, como no crime organizado e na Nigéria.
- **Mortes:** use `best` e guarde `low` e `high` no total de 12 meses. Nunca some as três.
- **Mês corrente incompleto:** fica fora da série mensal; o último mês incluído aparece em `ate`.

## Arquivos que você pode criar ou alterar

- `codex/entregas/C-13-coletar.mjs`: o script de coleta.
- `codex/entregas/C-13-conflitos.json`: o resultado.
- `codex/entregas/C-13-validar.mjs`
- `codex/entregas/C-13-relatorio.md`

Nada fora de `codex/entregas/`. O cache fica em `atlas/data/cache/conflitos/`, fora do git. O GED anual é grande: agregue no script e guarde no cache só o resultado agregado, não o arquivo inteiro descompactado.

## Formato de `C-13-conflitos.json`

```json
{
  "lidoEm": "AAAA-MM-DD",
  "fontes": { "ged": { "nome": "...", "versao": "...", "url": "https://...", "citacao": "..." } },
  "conflitos": {
    "russia-ucrania": {
      "ucdp": [0],
      "ate": "AAAA-MM",
      "mortes12m": { "best": 0, "low": 0, "high": 0, "periodo": "AAAA-MM a AAAA-MM" },
      "civis12m": 0,
      "anual": [ { "ano": 0, "mortes": 0, "preliminar": false } ],
      "mensal": [ { "mes": "AAAA-MM", "mortes": 0, "base": "candidato" } ],
      "acd": [ { "id": 0, "tipo": 0, "incompatibilidade": "território", "territorio": "...", "inicio": "AAAA-MM-DD",
                 "ladoA": ["..."], "ladoB": ["..."], "apoioA": [], "apoioB": [] } ],
      "manchas": [ { "lat": 0, "lng": 0, "mortes": 0, "eventos": 0 } ],
      "deslocados": [ { "pais": "UA", "refugiados": 0, "internos": 0, "ano": 0 } ],
      "observacao": ""
    }
  },
  "extras": { "ira-violencia-unilateral": {} }
}
```

- Os códigos de país são o `a2` do Atlas.
- O exemplo só mostra o formato. Não copie nenhum valor dele.

## O script de coleta

- Roda com `node codex/entregas/C-13-coletar.mjs`. Usa só Node, sem dependência instalada; arquivo compactado se abre com o que o Node já traz (`zlib`), ou o bloqueio fica registrado.
- Roda de novo a partir do cache, sem internet; `--refresh` baixa de novo.
- Uma fonte que falhar não derruba as outras.
- Diga no relatório quanto tempo a coleta do zero levou e o tamanho dos arquivos baixados, porque ela vai entrar na atualização mensal automática (A-37).

## Validador

`C-13-validar.mjs` falha quando:
- falta um dos 17 conflitos da lista, sem `null` justificado;
- a soma de `mensal` dos últimos 12 meses difere de `mortes12m.best`;
- uma mancha está fora dos países do conflito, com 2 graus de tolerância;
- um código da lista não aparece em nenhuma base, sem `observacao`;
- um número não tem ano ou período;
- um `a2` não existe no Atlas (lista tirada do `atlas/js/data.js` por expressão regular sobre `"a2":"XX"`).

## Ordem do trabalho

1. Baixar as bases e conferir os códigos da lista.
2. Testar em 4 conflitos: Rússia × Ucrânia, Sudão, Mianmar e crime organizado na América Latina.
3. Coletar todos e rodar o validador.
4. Pedir a revisão a outro modelo. Se não houver, faça uma segunda passada abrindo as bases de novo nos 4 do teste e em mais 4 sorteados.
5. Corrigir o que a revisão apontar.
6. Só então escrever o relatório. As contagens saem do JSON final por script.

## O que entregar no relatório

- As bases usadas, com versão, licença e citação.
- Os códigos que mudaram em relação à lista, e por quê.
- A tabela dos 4 conflitos do teste: mortes em 12 meses, civis, início, o que se disputa, partes, refugiados e as três maiores manchas.
- Quantos conflitos têm cada parte do resultado, e quais ficaram sem.
- As divergências com o que o Atlas mostra hoje.
- O caso do Irã, com os números.
- O tempo e o tamanho da coleta do zero.

## Pronto quando

- Os 17 conflitos têm mortes em 12 meses, série anual e mensal, manchas e deslocados; os estatais também têm partes, início e o que se disputa. Ou `null` com o motivo.
- `node codex/entregas/C-13-coletar.mjs` roda a partir do cache, e `node codex/entregas/C-13-validar.mjs` passa.
- Os dados foram revisados antes do relatório, e o relatório diz quem revisou.
- O PR, com o título `C-13 · Conflitos em detalhe: série, partes e manchas`, foi aberto para a `main`, e o Claude foi avisado pela caixa com um pedido do tipo entrega.
