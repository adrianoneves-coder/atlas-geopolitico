# C-35 · Licenças das fontes de dados: o que pode em produto pago

**Tipo:** pesquisa de fonte e redação. Não altera o aplicativo, a coleta de dados nem a página do jogo.
**Branch:** `codex/c-35-licencas-das-fontes`
**Meta:** Jogo, etapa 1 (`docs/jogo-etapa-1.md`), preparação para a venda.
**Ordem:** pode começar já. Não depende de nenhuma tarefa aberta.
**Depois desta:** o dono decide, com o levantamento na mão, que fontes trocar ou licenciar antes de cobrar. A troca de fonte, se houver, é outra tarefa.

## Contexto

O dono quer vender o Atlas como ferramenta de ensino. Hoje ele é gratuito e público, e os dados vêm de 36 fontes registradas em `ATLAS.meta.fontes` (arquivo `atlas/js/data.js`, gerado por `atlas/tools/build-data.mjs`). Só seis delas têm a licença registrada (campo `lic`).

Já se sabe, de uma análise anterior, que o SIPRI e o UN Comtrade proíbem uso comercial sem licença, e que a licença do Energy Institute (Statistical Review of World Energy) não foi confirmada. Isso pesa direto no jogo: a trilha "Petróleo e gargalos" usa os campos `en.*` (Energy Institute, via Our World in Data) e `comb.saldo` (UN Comtrade, via WITS) em quase todos os desafios.

Falta o levantamento completo: para cada fonte, o que os termos dizem, e o que isso significa para um produto pago.

## O que fazer

### 1. Uma ficha por fonte

Para cada uma das fontes de `ATLAS.meta.fontes` (liste-as por script, não à mão), abrir a página de termos ou de licença do dono original do dado e registrar o que ela diz.

Atenção ao intermediário: quando o Atlas lê o dado "via" outro serviço (Our World in Data, Banco Mundial, WITS, DBnomics, FRED), valem os termos do dono original e os do intermediário. Registre os dois. Exemplo de caso de fronteira: o gasto militar chega pelo Banco Mundial (licença aberta), mas o dado é do SIPRI, que tem termos próprios; a classificação segue o mais restritivo.

Fontes de curadoria manual (`manual.json`, blocos, perfis de governo): não têm licença de base de dados. Registre de onde o texto sai (paráfrase de página pública, site oficial) e classifique como `próprio`.

### 2. Classificação

Cada fonte recebe uma destas classes, e só uma:

| Classe | Regra | Exemplo de fronteira |
|---|---|---|
| `livre` | Os termos permitem uso comercial, com ou sem crédito (domínio público, CC0, CC BY, licença aberta de governo). | CC BY 4.0 com a exigência de citar um artigo: é `livre`, e a citação exigida vai em `exige`. |
| `livre com condição` | Permite uso comercial, mas com condição além do crédito: não alterar (ND), compartilhar pela mesma licença (SA), avisar a fonte, limite de volume. | CC BY-SA: o dado derivado teria de sair pela mesma licença. Dizer se isso alcança o produto inteiro ou só a tabela. |
| `proibido sem licença` | Os termos proíbem uso comercial ou exigem contrato ou pagamento para isso (NC, "non-commercial use only", "contact us for commercial use"). | Permite uso comercial "interno" mas proíbe redistribuir: é `proibido sem licença`. |
| `não diz` | A página de termos foi aberta e não trata de uso comercial nem de redistribuição. | Site de banco central só com aviso de direitos autorais genérico. |
| `não conferido` | Não foi possível abrir a página de termos. Dizer o que foi tentado. | Página com verificação anti-robô: registrar e não contornar. |
| `próprio` | Texto ou curadoria do próprio Atlas. | — |

### 3. O que cada fonte alimenta

Para cada fonte, listar os campos de país que dependem dela (por exemplo `en.oil.p`, `comb.saldo`, `mil`) e dizer se o jogo usa algum deles hoje. Para saber o que o jogo usa, leia os roteiros em `atlas/jogo/missoes/*.json` e as pistas do país do dia em `atlas/jogo/dia.js`.

### 4. Alternativas para as fontes que travam a venda

Para cada fonte classificada como `proibido sem licença`, e para o Energy Institute seja qual for a classe, procurar:

- se existe licença comercial, como se pede e se o preço é público (registre o preço só se a página disser; não estime);
- uma ou duas fontes abertas que cubram o mesmo dado, com a cobertura de países, o ano mais recente e o que se perde na troca. Para energia, olhe a EIA (dados internacionais) e a ONU (UN Energy Statistics); para comércio, as bases que publicam sob licença aberta; para gasto militar, o que houver.

Não troque nada. A tarefa é dizer o que existe.

## Formato de `codex/entregas/C-35-licencas.json`

```json
{
  "gerado_em": "AAAA-MM-DD",
  "fontes": [
    {
      "fonte": "texto do campo f em meta.fontes",
      "o_que": "texto do campo o em meta.fontes",
      "dono_do_dado": "SIPRI",
      "intermediario": "Banco Mundial (WDI)",
      "classe": "proibido sem licença",
      "licenca": "nome da licença ou 'termos próprios'",
      "exige": "o que os termos pedem: crédito, citação, aviso",
      "termos": [
        { "de": "dono do dado", "url": "https://...", "lido_em": "AAAA-MM-DD", "como_li": "página aberta", "trecho": "até 15 palavras do texto original" }
      ],
      "campos": ["mil", "milPct"],
      "usado_no_jogo": false,
      "alternativas": [
        { "nome": "...", "url": "https://...", "licenca": "...", "cobertura": "...", "o_que_se_perde": "..." }
      ],
      "obs": "..."
    }
  ]
}
```

- `intermediario` é `null` quando o Atlas lê direto do dono do dado.
- `alternativas` é lista vazia quando a classe não é `proibido sem licença` (e a fonte não é o Energy Institute).
- `como_li` é `página aberta` ou `trecho de busca`.

## Regras desta tarefa

- **Memória do modelo não é fonte.** Toda classificação sai de uma página de termos que você abriu nesta tarefa. O que veio só de trecho de busca fica marcado em `como_li`, e o relatório diz em quantas fontes isso aconteceu.
- **Trecho curto.** No máximo 15 palavras do texto original por página, entre aspas no relatório. O resto é paráfrase.
- **Isto não é parecer jurídico.** O relatório diz o que os termos dizem e onde há dúvida de leitura. Não conclua "pode" onde o texto é ambíguo: use `não diz` e explique.
- **Verificação anti-robô não se contorna.** Registre e tente outra página oficial da mesma fonte.
- **Nada de conta, chave ou pagamento.** Não peça cotação, não preencha formulário de contato, não crie cadastro.
- **Nenhum dado pessoal nem caminho da máquina** em arquivo, commit ou PR.

## Arquivos que você pode criar ou alterar

Só estes, todos novos:

- `codex/entregas/C-35-licencas.json`
- `codex/entregas/C-35-validar.mjs`
- `codex/entregas/C-35-relatorio.md`

O validador confere: uma ficha para cada fonte de `meta.fontes` (lendo `atlas/js/data.js`), classe dentro da lista, toda ficha com pelo menos uma página de termos com endereço e data (menos na classe `próprio`), alternativas presentes onde a regra pede, e imprime as contagens por classe que o relatório cita.

## O que entregar no relatório

- A tabela das fontes por classe, com as contagens saídas do validador.
- **O que trava a venda hoje:** as fontes `proibido sem licença`, os campos que cada uma alimenta e o que do jogo depende delas.
- As alternativas abertas, uma por uma, com o que se perde.
- As fontes `não diz` e `não conferido`, com o que foi tentado.
- O que não foi verificado.

## Pronto quando

- [ ] `codex/entregas/C-35-licencas.json` tem uma ficha para cada fonte de `ATLAS.meta.fontes`, e `node codex/entregas/C-35-validar.mjs` termina sem erro.
- [ ] Toda ficha fora da classe `próprio` tem a página de termos aberta, com endereço e data, ou está em `não conferido` com o que foi tentado.
- [ ] Toda fonte `proibido sem licença`, e o Energy Institute, tem as alternativas pesquisadas ou a frase "não achei alternativa aberta", com o que foi procurado.
- [ ] O relatório diz, por campo, o que o jogo usa hoje de fonte que não pode ser vendida.
- [ ] `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] PR aberto com o título `C-35 · Licenças das fontes de dados: o que pode em produto pago`, no formato do `AGENTS.md`, e aviso na caixa de pedidos.
