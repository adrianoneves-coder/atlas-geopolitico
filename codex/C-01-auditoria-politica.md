# C-01 · Auditoria dos dados políticos

**Tipo:** pesquisa na web, país por país. Não altera o aplicativo.
**Branch:** `codex/c-01-auditoria-politica`

## Contexto

O perfil de cada país no Atlas mostra o chefe de governo, o cargo, o partido e uma posição no espectro político (de −1, esquerda, a +1, direita). Esses campos vêm do Wikidata e de pesquisas com especialistas, juntados por `atlas/tools/build-data.mjs`. Ninguém conferiu o resultado país por país, e há sinais de erro:

- 31 chefes de governo aparecem **sem partido**, inclusive em países grandes, onde é pouco provável que o governante não tenha partido (Colômbia, Ucrânia, Paraguai, Bolívia, Egito). Confira cada um; não presuma.
- 36 países não têm posição no espectro político.
- O Wikidata pode estar desatualizado depois de eleições, golpes ou trocas de primeiro-ministro.
- Em vários países o "chefe de governo" do Wikidata não é quem manda de fato (monarquias, regimes de partido único, presidentes com primeiro-ministro fraco).

## O que fazer

1. Gere a lista do que o Atlas mostra hoje. Dentro da sua cópia de trabalho:
   ```
   node -e "const vm=require('vm'),fs=require('fs');const c={window:{}};vm.runInNewContext(fs.readFileSync('atlas/js/data.js','utf8'),c);console.log(JSON.stringify(c.window.ATLAS.paises.map(p=>({a2:p.a2,a3:p.a3,nome:p.nome,gov:p.gov||null,pol:p.pol??null})),null,1))" > codex/entregas/C-01-atual.json
   ```
2. Para **cada um dos 173 países**, confira em fonte pública atual:
   - quem é o chefe de governo hoje (nome como costuma ser escrito em português) e desde quando;
   - o cargo (presidente, primeiro-ministro, chanceler, rei, etc.);
   - o partido ou coalizão a que pertence, ou "sem partido" quando for o caso de verdade (militar, monarca, independente);
   - se o chefe de governo é também quem concentra o poder de fato; quando não for, diga quem é (ex.: líder supremo, monarca, secretário-geral do partido).
3. Compare com o que o Atlas mostra e classifique cada país: `ok`, `desatualizado`, `errado`, `incompleto` (falta partido ou cargo) ou `não confirmado`.
4. Não avalie o número do espectro político. Só aponte quando o **partido** usado estiver errado, porque é dele que o número sai.

## Fontes aceitas, nesta ordem

1. Site oficial do governo ou do parlamento do país.
2. Organismos internacionais (ONU, União Europeia, União Africana) e a lista de chefes de Estado e de governo do protocolo da ONU.
3. Agências de notícias e jornais de referência, com a data da notícia.
4. Wikipedia só para achar o caminho; a confirmação tem de vir de uma das fontes acima.

Para cada país, guarde o endereço exato da página lida e a data da leitura.

## Arquivos que você pode criar ou alterar

- `codex/entregas/C-01-atual.json` (o retrato de hoje, do passo 1)
- `codex/entregas/C-01-auditoria.json`
- `codex/entregas/C-01-relatorio.md`

Nada fora de `codex/entregas/`.

## Formato de `C-01-auditoria.json`

Uma lista com um objeto por país, na ordem do `C-01-atual.json`:

```json
{
  "a2": "XX",
  "nome": "País de exemplo",
  "situacao": "incompleto",
  "atlas": { "chefe": "Nome que o Atlas mostra", "cargo": "chefe de governo", "partido": null },
  "conferido": {
    "chefe": "Nome confirmado na fonte",
    "cargo": "presidente",
    "desde": "AAAA-MM-DD",
    "partido": "Partido ou coalizão confirmados na fonte",
    "poderDeFato": null
  },
  "fontes": [{ "url": "https://...", "lidaEm": "AAAA-MM-DD", "tipo": "oficial" }],
  "observacao": "O Wikidata não liga o presidente ao partido atual."
}
```

- O exemplo acima só mostra o formato. Não copie nenhum valor dele.
- `poderDeFato` fica `null` quando o chefe de governo é quem manda; senão, um texto curto com o cargo e o nome de quem manda, confirmados na fonte.
- Campo que você não conseguiu confirmar fica `null`, com a explicação em `observacao`.

## O que entregar no relatório

- Quantos países em cada situação.
- A lista dos `errado` e `desatualizado`, um por linha, com o que o Atlas diz e o que a fonte diz.
- Os padrões que você percebeu (por exemplo: "o Wikidata falha em presidentes eleitos por coalizão"), porque eles ajudam a corrigir o coletor.
- O que não deu para confirmar e por quê.

## Pronto quando

- Os 173 países estão no arquivo, cada um com pelo menos uma fonte ou marcado como `não confirmado`.
- `node -e "JSON.parse(require('fs').readFileSync('codex/entregas/C-01-auditoria.json','utf8'))"` roda sem erro.
- O PR está aberto com o relatório.
