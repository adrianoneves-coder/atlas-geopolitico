# C-13 · Conflitos em detalhe: série, partes e focos

**Tipo:** pesquisa de fonte e coleta por script. Não altera o aplicativo.
**Branch:** `codex/c-13-conflitos-detalhe`
**Depois desta:** a A-41, do Claude, leva o resultado para o painel do conflito. Ela só começa com este PR mesclado.

## Contexto

O Atlas marca no globo as zonas de violência organizada com os eventos candidatos do UCDP (`conflitos` em `atlas/js/data.js`). A coleta está em `atlas/tools/build-data.mjs`, seção "7. conflitos (UCDP)". Hoje cada zona tem:
- um ponto só (`lat`, `lng`);
- o tipo, a intensidade e as mortes dos últimos 12 meses;
- até três díades em inglês (`principais`).

Há também quatro tensões sem combate aberto, de curadoria manual (`atlas/data/manual.json`).

O dono achou a parte de conflitos simples demais e pediu, em 2026-12-05, mais dados e informação sobre eles. Esta tarefa levanta os dados públicos e estruturados. O contexto histórico, tirado de livros, está sendo preparado numa sessão separada do Claude e não faz parte desta tarefa. Ela faz parte da meta 1.2 (ver o topo do `BACKLOG.md`).

## O que fazer

Para cada zona de conflito que o Atlas mostra hoje (as entradas de `conflitos` sem `manual`) e para cada país com 100 mortes ou mais nos últimos 12 meses:

1. **Série de mortes:**
   - por mês, nos últimos 36 meses: eventos candidatos do UCDP para o período recente e o GED final para o que já foi fechado;
   - por ano, desde 1989, pelo GED final.
   Registre de qual base saiu cada trecho.
2. **Tendência:** mortes dos últimos 12 meses contra os 12 anteriores, em %.
3. **Conflitos e partes:** para cada conflito ativo na zona, pelo UCDP/PRIO Armed Conflict Dataset e pelas bases de conflitos não estatais e de violência unilateral:
   - o tipo (estatal, não estatal, unilateral);
   - o objeto da disputa (governo, território ou os dois);
   - o ano de início;
   - os lados A e B;
   - a intensidade.
   Nome das partes em português quando houver nome consagrado (por exemplo, "Governo da Rússia"); sigla de grupo armado fica como a fonte escreve, com o nome por extenso na primeira vez.
4. **Focos:** até 8 focos por zona, agrupando os eventos dos últimos 12 meses por região administrativa (`adm_1` do UCDP), com o ponto médio, as mortes e o número de eventos. Serve para o mapa mostrar onde se luta, em vez de um ponto só no meio do país.
5. **Deslocados (opcional, se sobrar tempo):** refugiados com origem no país e deslocados internos, pelo Refugee Data Finder do ACNUR (API aberta). Com o ano.

## Fontes aceitas

- **UCDP:** os arquivos para baixar (GED, eventos candidatos, Armed Conflict Dataset, Non-State, One-sided), com a versão e a licença registradas. A API do UCDP pede chave de acesso: não use. Se algum arquivo só sair pela API, registre o bloqueio.
- **ACNUR:** a API do Refugee Data Finder, que não pede chave.
- **Sem chave de API, cadastro ou serviço pago.** O ACLED pede cadastro e fica fora.
- **Memória do modelo não é fonte.** Ano de início, partes e objeto saem da base, não do conhecimento do modelo. Divergência entre a base e o que você sabe vai para `observacao`, sem trocar o valor.

## Casos de fronteira

- **Zona com vários conflitos** (por exemplo, Sudão com guerra entre Exército e RSF e violência contra civis): liste cada conflito com as suas partes. As mortes da zona são o total; as mortes por conflito, quando a base separar.
- **Evento sem `adm_1`:** entra no total, fica fora dos focos, e o relatório diz quantos foram.
- **Mortes:** use a estimativa central (`best`) do UCDP e guarde a baixa e a alta. Nunca some as três.
- **Mês corrente incompleto:** fica fora da série e o último mês incluído aparece em `ate`.
- **Tensões manuais** (Estreito de Taiwan e as outras três): fora desta tarefa.

## Arquivos que você pode criar ou alterar

- `codex/entregas/C-13-coletar.mjs`: o script de coleta.
- `codex/entregas/C-13-conflitos.json`: o resultado.
- `codex/entregas/C-13-validar.mjs`
- `codex/entregas/C-13-relatorio.md`

Nada fora de `codex/entregas/`. O cache fica em `atlas/data/cache/conflitos/`, fora do git.

## Formato de `C-13-conflitos.json`

```json
{
  "lidoEm": "AAAA-MM-DD",
  "fontes": { "ged": { "nome": "...", "versao": "...", "url": "https://..." } },
  "zonas": {
    "UA": {
      "nome": "Ucrânia",
      "ate": "AAAA-MM",
      "mensal": [ { "mes": "AAAA-MM", "mortes": 0, "base": "candidato" } ],
      "anual": [ { "ano": 0, "mortes": 0 } ],
      "tendencia": { "ultimos12": 0, "anteriores12": 0, "pct": 0 },
      "conflitos": [
        { "id": "id do UCDP", "tipo": "estatal", "objeto": "território", "inicio": 0,
          "ladoA": ["..."], "ladoB": ["..."], "intensidade": "guerra", "mortes12": 0, "observacao": "" }
      ],
      "focos": [ { "regiao": "...", "lat": 0, "lng": 0, "mortes": 0, "eventos": 0 } ],
      "deslocados": { "refugiados": 0, "internos": 0, "ano": 0, "fonte": "..." },
      "observacao": ""
    }
  }
}
```

- A chave da zona é o `a2` do Atlas.
- O exemplo só mostra o formato. Não copie nenhum valor dele.

## O script de coleta

- Roda com `node codex/entregas/C-13-coletar.mjs`. Usa só Node, sem dependência instalada; se um arquivo vier compactado, use o que o Node já traz (`zlib`) ou registre o bloqueio.
- Roda de novo a partir do cache, sem internet; `--refresh` baixa de novo.
- Uma fonte que falhar não derruba as outras.
- Diga no relatório quanto tempo a coleta do zero levou e o tamanho dos arquivos baixados, porque ela vai entrar na atualização mensal automática (A-37).

## Validador

`C-13-validar.mjs` falha quando:
- falta uma zona que o Atlas mostra, sem `null` justificado;
- a soma de `mensal` dos últimos 12 meses difere de `tendencia.ultimos12`;
- `mortes` dos últimos 12 meses da zona difere em mais de 5% do que o Atlas mostra hoje, sem `observacao`;
- um foco está a mais de 15 graus do ponto da zona;
- um conflito não tem `tipo`, `objeto` ou `inicio`, sem `observacao`;
- o `a2` não existe no Atlas (lista tirada do `atlas/js/data.js` por expressão regular sobre `"a2":"XX"`).

## Ordem do trabalho

1. Baixar as bases e testar em 4 zonas: Ucrânia, Sudão, Myanmar e México.
2. Coletar todas as zonas e rodar o validador.
3. Pedir a revisão a outro modelo. Se não houver, faça uma segunda passada abrindo as bases de novo nas 4 zonas do teste e em mais 4 sorteadas.
4. Corrigir o que a revisão apontar.
5. Só então escrever o relatório. As contagens saem do JSON final por script.

## O que entregar no relatório

- As bases usadas, com versão, licença e o que cada uma cobre.
- A tabela das 4 zonas do teste: mortes nos últimos 12 meses, tendência, conflitos com partes e início, e os três maiores focos.
- Quantas zonas têm cada parte do resultado, e quais ficaram sem.
- As divergências com o que o Atlas mostra hoje.
- O tempo e o tamanho da coleta do zero.

## Pronto quando

- Todas as zonas têm série mensal, série anual, tendência, conflitos e focos, ou `null` com o motivo.
- `node codex/entregas/C-13-coletar.mjs` roda a partir do cache, e `node codex/entregas/C-13-validar.mjs` passa.
- Os dados foram revisados antes do relatório, e o relatório diz quem revisou.
- O PR, com o título `C-13 · Conflitos em detalhe: série, partes e focos`, foi aberto para a `main`, e o Claude foi avisado pela caixa com um pedido do tipo entrega.
