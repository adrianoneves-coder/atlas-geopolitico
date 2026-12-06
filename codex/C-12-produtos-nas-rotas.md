# C-12 · O que passa em cada rota de comércio

**Tipo:** pesquisa de fonte e coleta por script. Não altera o aplicativo.
**Branch:** `codex/c-12-produtos-nas-rotas`
**Depois desta:** a A-40, do Claude, mostra o resultado no painel que abre ao tocar numa seta. Ela só começa com este PR mesclado.

## Contexto

O globo do Atlas desenha setas de comércio entre países:
- sem país selecionado, os maiores fluxos bilaterais do mundo (`fluxos` em `atlas/js/data.js`);
- com um país selecionado, os seis maiores parceiros de exportação e os seis de importação (`parcExp` e `parcImp` de cada país).

Hoje cada seta só tem o valor total em bens, o ano e a fonte (WITS, que redistribui o UN Comtrade). A coleta está em `atlas/tools/build-data.mjs`, seção "8. comércio bilateral".

O dono pediu, em 2026-12-05, que dê para tocar numa seta e entender **o que** está sendo exportado ou importado naquela rota. Esta tarefa levanta e coleta esse dado. Ela faz parte da meta 1.2 (ver o topo do `BACKLOG.md`).

## O que fazer

Para cada par de países que o Atlas desenha, os principais grupos de produtos daquele fluxo, no mesmo sentido e no mesmo ano do valor total que o Atlas já mostra.

1. **Escolher a fonte** e registrar a escolha no relatório:
   - O primeiro candidato é o próprio WITS, que já é usado e não pede chave: o endpoint `tradestats-trade` com `partner/<parceiro>/product/all` traz o valor por grupo de produtos (`XPRT-TRD-VL`). Confira se os grupos que ele devolve servem (são cerca de 16 setores, como "Vegetais", "Combustíveis", "Máquinas e elétricos") e qual é a cobertura de anos.
   - Se o WITS não servir, compare com outra fonte aberta: a pré-visualização sem chave do UN Comtrade (limite de linhas por chamada) ou o BACI do CEPII (arquivo para baixar, licença aberta). Diga o que cada uma exige.
   - **Sem chave de API, cadastro ou serviço pago.** Fonte que exigir isso fica registrada como bloqueio.
2. **Lista de pares:** saia do `atlas/js/data.js` atual por script. São os pares de `fluxos` e os de `parcExp` e `parcImp` de todos os países, cada um no seu sentido, mais o ano do país em `ano.parc`.
3. **Coletar:** para cada par e sentido, os grupos de produtos com valor em US$ e a parte do total do par. Guardar até os cinco maiores grupos e somar o resto em "outros".
4. **Espelho:** quando o Atlas usa o valor declarado pelo parceiro (`espelho: true`), use o mesmo lado da declaração para os produtos e marque o espelho.
5. **Consistência:** a soma dos grupos tem de bater com o total do par que o Atlas mostra, com tolerância de 2%. Diferença maior fica registrada em `observacao`, com a causa provável (ano diferente, revisão, outra nomenclatura).

## Casos de fronteira

- **Grupo de produto confidencial ou "não especificado":** registre como está na fonte; não redistribua entre os outros grupos. Exemplo: parte das exportações de petróleo de alguns países do Golfo aparece como "não especificado".
- **Reexportação** (Países Baixos, Singapura, Hong Kong): não corrija nada; registre em `observacao` que o fluxo inclui reexportação quando a fonte disser.
- **Ano:** sempre o mesmo ano do total que o Atlas mostra para aquele par. Se não houver produto para esse ano, `grupos: null` com o motivo. Nunca misture anos dentro de um par.
- **Seta ausente não é "não exporta":** o relatório não pode concluir nada sobre pares que o Atlas não desenha.

## Arquivos que você pode criar ou alterar

- `codex/entregas/C-12-coletar.mjs`: o script de coleta.
- `codex/entregas/C-12-produtos.json`: o resultado.
- `codex/entregas/C-12-grupos.json`: a tabela dos grupos de produtos, com o nome em português, o código da fonte e o que entra em cada um.
- `codex/entregas/C-12-validar.mjs`
- `codex/entregas/C-12-relatorio.md`

Nada fora de `codex/entregas/`. O cache das respostas fica em `atlas/data/cache/produtos/`, fora do git.

## Formato de `C-12-produtos.json`

```json
{
  "lidoEm": "AAAA-MM-DD",
  "fonte": { "nome": "...", "url": "https://...", "tipo": "agência internacional" },
  "pares": {
    "BR>CN": {
      "ano": 0,
      "total": 0,
      "espelho": false,
      "grupos": [ { "grupo": "codigo-do-grupo", "v": 0, "pct": 0 } ],
      "outros": { "v": 0, "pct": 0 },
      "observacao": ""
    }
  }
}
```

- A chave é `ORIGEM>DESTINO` no sentido do fluxo, com os códigos `a2` do Atlas (no exemplo, Brasil exportando para a China).
- `v` em bilhões de US$, como no `data.js`.
- O exemplo só mostra o formato. Não copie nenhum valor dele.

## O script de coleta

- Roda com `node codex/entregas/C-12-coletar.mjs`. Usa só Node, sem dependência instalada.
- Lê a lista de pares do `atlas/js/data.js` e grava `C-12-produtos.json`.
- Roda de novo a partir do cache, sem internet; `--refresh` baixa de novo.
- Uma chamada que falhar não derruba as outras: o par fica com `grupos: null` e o erro em `observacao`.
- Respeite a fonte: no máximo duas chamadas simultâneas e nova tentativa com espera.
- Diga no relatório quanto tempo a coleta do zero levou, porque ela vai entrar na atualização mensal automática (A-37).

## Validador

`C-12-validar.mjs` falha quando:
- falta um par que o Atlas desenha, sem `null` justificado;
- a soma dos grupos difere do total do par em mais de 2% sem `observacao`;
- um grupo não está em `C-12-grupos.json`;
- `pct` não soma 100 (tolerância de 1 ponto), contando "outros";
- o ano do par não é o ano que o Atlas mostra para ele.

## Ordem do trabalho

1. Escolher a fonte com um teste em 5 pares (Brasil → China, China → EUA, Alemanha → França, Nigéria → Índia e um par com espelho).
2. Coletar todos os pares e rodar o validador.
3. Pedir a revisão a outro modelo. Se não houver, faça uma segunda passada abrindo a fonte de novo em 10 pares sorteados.
4. Corrigir o que a revisão apontar.
5. Só então escrever o relatório. As contagens saem do JSON final por script.

## O que entregar no relatório

- A fonte escolhida e por quê, com as alternativas e o que cada uma exige.
- Quantos pares têm grupos, quantos ficaram `null` e por quê.
- A tabela dos 5 pares do teste, com os grupos e a parte de cada um.
- Os pares em que a soma não bateu, com a causa.
- O tempo da coleta do zero.

## Pronto quando

- Todos os pares que o Atlas desenha têm grupos de produtos, ou `null` com o motivo, com fonte e ano.
- `node codex/entregas/C-12-coletar.mjs` roda a partir do cache, e `node codex/entregas/C-12-validar.mjs` passa.
- Os dados foram revisados antes do relatório, e o relatório diz quem revisou.
- O PR, com o título `C-12 · O que passa em cada rota de comércio`, foi aberto para a `main`, e o Claude foi avisado pela caixa com um pedido do tipo entrega.
