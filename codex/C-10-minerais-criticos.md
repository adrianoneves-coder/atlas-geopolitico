# C-10 · Minerais críticos e semicondutores

**Tipo:** pesquisa na web, por mineral. Não altera o aplicativo.
**Branch:** `codex/c-10-minerais-criticos`
**Depois desta:** a A-31, do Claude, leva o resultado para o Atlas. Ela só começa com este PR mesclado.

## Contexto

O Atlas mostra energia (petróleo e gás), comércio e gargalos marítimos, mas não mostra quem controla os minerais da transição energética nem onde se fabricam os chips. É uma das perguntas centrais da geopolítica de hoje: muitas vezes um país minera e outro refina, e quem refina tem mais poder sobre a cadeia. Esta tarefa levanta esses dados com fonte pública, para a A-31 virar camada e linha no perfil do país.

Esta tarefa faz parte da meta 1.0 do Atlas (ver o topo do `BACKLOG.md`).

## O que levantar

### 1. Minerais

Para cada um destes seis: **lítio, cobalto, níquel, cobre, grafita natural e terras raras**.

- **Mineração:** os maiores produtores, com a quantidade e a participação no total mundial, até somar pelo menos 90% do mundo, ou os 10 maiores, o que vier primeiro.
- **Refino ou processamento:** o mesmo, quando a fonte separar essa etapa. Se a fonte não separar, `refino` fica `null` e o motivo vai em `observacao`.
- **Ano** do dado e **unidade** (por exemplo, "toneladas de conteúdo de lítio"). Use o último ano com dado realizado, nunca estimativa de ano futuro.

Se sobrar tempo, faça o mesmo para **gálio** e **germânio**, nessa ordem. São opcionais e ficam em entradas separadas.

### 2. Semicondutores

- **Fabricação de chips:** participação de cada país ou território na capacidade mundial de fabricação de wafers (por exemplo, Taiwan, Coreia do Sul, China, Japão, EUA), com o ano.
- Se a fonte separar os chips mais avançados (abaixo de 10 nm), registre essa divisão à parte.
- Aqui não há fonte oficial estruturada como nos minerais. Vale relatório público de associação do setor ou de órgão de governo, com o endereço e o ano. Marque `"tipo": "relatório do setor"`.

## Fontes aceitas, nesta ordem

1. **USGS Mineral Commodity Summaries** (`usgs.gov`): mineração por país, o ano mais recente publicado.
2. **IEA, Critical Minerals Data Explorer** (`iea.org`): participação dos maiores países na mineração e no refino.
3. Órgão oficial do país produtor (ministério de minas, serviço geológico).
4. Para chips: relatórios públicos (por exemplo, da Semiconductor Industry Association), com a data.
5. Wikipedia só para achar o caminho.

O USGS é órgão do governo dos EUA: para os outros países, ele é **fonte de governo estrangeiro**, não fonte oficial. "Oficial" é só o órgão do próprio país (ministério de minas, serviço geológico). O relatório diz quantos países dependem só de fonte estrangeira.

Página que não abre para leitura automática (a ferramenta interativa da IEA, por exemplo) se confere pelo navegador. Verificação anti-robô não se contorna: registre e use outra fonte, como o relatório público da IEA (Global Critical Minerals Outlook), citando a página.

Guarde o endereço exato de cada página lida e a data da leitura. **PDF nunca entra no repositório** (ver `.gitignore`): cite o endereço e a página.

Memória do modelo não é fonte. Fato que veio de trecho de busca, sem abrir a página, fica marcado em `observacao`, e o relatório diz quantas vezes isso aconteceu.

## Arquivos que você pode criar ou alterar

- `codex/entregas/C-10-minerais.json`
- `codex/entregas/C-10-validar.mjs`
- `codex/entregas/C-10-relatorio.md`

Nada fora de `codex/entregas/`.

## Formato de `C-10-minerais.json`

```json
{
  "minerais": {
    "litio": {
      "nome": "Lítio",
      "unidade": "toneladas de conteúdo de lítio",
      "mineracao": {
        "ano": 2025,
        "mundo": 0,
        "paises": [
          { "a2": "XX", "valor": 0, "participacao": 0.0 }
        ],
        "fontes": [{ "url": "https://...", "lidaEm": "AAAA-MM-DD", "tipo": "oficial" }]
      },
      "refino": null,
      "observacao": "Fonte X não separa o refino por país."
    }
  },
  "chips": {
    "fabricacao": {
      "ano": 2025,
      "medida": "participação na capacidade mundial de wafers",
      "paises": [{ "a2": "XX", "participacao": 0.0 }],
      "avancados": null,
      "fontes": [{ "url": "https://...", "lidaEm": "AAAA-MM-DD", "tipo": "relatório do setor" }]
    }
  }
}
```

- `a2` é o código de duas letras usado no Atlas (a lista está em `atlas/js/data.js`). Território que não é país no Atlas, como Taiwan, usa o código que o Atlas já usa para ele; se não houver, explique em `observacao`.
- `participacao` é a fração do mundo, de 0 a 1.
- `tipo` da fonte: `oficial` (órgão do próprio país), `governo estrangeiro` (USGS, para qualquer país que não os EUA), `agência internacional` (IEA) ou `relatório do setor`.
- O exemplo só mostra o formato. Não copie nenhum valor dele.

## Validador

`C-10-validar.mjs` roda com `node codex/entregas/C-10-validar.mjs` e falha se:

- algum campo tiver tipo errado ou `a2` que não exista no Atlas. A lista do Atlas sai de `atlas/js/data.js`, que não é JSON puro: extraia os códigos com uma expressão regular sobre os trechos `"a2":"XX"`;
- alguma fonte não tiver `url`, `lidaEm` e `tipo` permitido;
- a soma das participações de um mineral passar de 1,01;
- algum campo `null` não tiver o motivo em `observacao`.

## Ordem do trabalho

Levantar os dados, rodar o validador, pedir a revisão dos dados a outro modelo (ou a uma segunda passada sua, com as fontes abertas de novo, se não houver outro modelo), corrigir, e só então escrever o relatório.

## O que entregar no relatório

- Uma tabela por mineral: os três maiores na mineração e no refino, com a participação.
- Onde mineração e refino ficam em países diferentes (o caso mais interessante para o Atlas).
- O que não deu para confirmar, e quantas vezes o dado veio só de trecho de busca.
- Quantos países dependem só de fonte de governo estrangeiro (USGS).
- Qual fonte de chips foi usada e por que ela é confiável.

## Pronto quando

- Os seis minerais têm a mineração preenchida, com fonte, ano e unidade.
- Os chips têm a fabricação preenchida, com fonte e ano.
- `node codex/entregas/C-10-validar.mjs` passa.
- Os dados foram revisados antes do relatório, e o relatório diz quem revisou.
- O relatório está escrito, e as contagens dele saem do JSON final por script.
- O PR, com o título `C-10 · Minerais críticos e semicondutores`, foi aberto para a `main`, e o Claude foi avisado pela caixa com um pedido do tipo entrega.
