# C-03 · Relatório

Entrega: `codex/entregas/C-03-conceitos.json`, com as 15 explicações (`gdp`, `gdppc`, `pop`, `mcap`, `comercio`, `parceiros`, `prod`, `og`, `fosseis`, `comb`, `elec`, `pc`, `conf`, `rel`, `mil`), no mesmo formato e tom de `atlas/data/conceitos.json`. O aplicativo não foi alterado.

Todas as páginas foram lidas em 30/11/2026 (`conferidoEm: 2026-11-30`).

## Como os textos foram montados

- **Metodologia da fonte:** só o que está na página citada em `fonte.url`.
- **O que o Atlas faz:** só o que está em `atlas/tools/build-data.mjs` (cálculo) e `atlas/js/app.js` (exibição).
- **Números de exemplo:** tirados de `atlas/js/data.js` por script (`vm.runInNewContext` com `{ window: {} }`) e formatados com cópias exatas dos formatadores de `app.js` (`usd`, `usdPc`, `popFmt`, `signedUsd`, `mtep`, `autoFmt`, `pibPct`, `nf`).

## Por indicador

| Chave | Página lida | Trecho que sustenta a explicação | Exemplo e origem no `data.js` |
|---|---|---|---|
| `gdp` | https://api.worldbank.org/v2/indicator/NY.GDP.MKTP.CD?format=json (abriu) | "Gross domestic product is the total income earned through the production of goods and services in an economic territory during an accounting period." | Brasil `gdp: 2280`, `ano.gdp: 2025` → US$ 2,28 tri; EUA `gdp: 30770` → US$ 30,77 tri |
| `gdppc` | https://api.worldbank.org/v2/indicator/NY.GDP.PCAP.CD?format=json (abriu) | "The core indicator has been divided by the general population to achieve a per capita estimate." | Brasil `gdppc: 10713` (2025) → US$ 10.700; Noruega `gdppc: 94594` (2025) → US$ 94.600 |
| `pop` | https://api.worldbank.org/v2/indicator/SP.POP.TOTL?format=json (abriu) | "...counts all residents regardless of legal status or citizenship. The values shown are midyear estimates." | Brasil `pop: 212.8` (2025) → 213 mi |
| `mcap` | https://api.worldbank.org/v2/indicator/CM.MKT.LCAP.CD?format=json (abriu) | "...the share price times the number of shares outstanding ... Data are end of year values converted to U.S. dollars using corresponding year-end foreign exchange rates." | EUA `mcap: 68940` → US$ 68,94 tri e `gdp: 30770` → US$ 30,77 tri (2025) |
| `comercio` | https://api.worldbank.org/v2/indicator/TX.VAL.MRCH.CD.WT?format=json (abriu; TM.VAL.MRCH.CD.WT também lido, mesmo texto) | "...not included in the following specific categories: goods under merchanting, non-monetary gold..." | Brasil `exp: 348.3`, `imp: 293.7` (2025) → US$ 348 bi, US$ 294 bi, saldo +US$ 55 bi |
| `parceiros` | https://wits.worldbank.org/about_wits.html (abriu) | "...merchandise trade exports and imports by detailed commodity and partner country data ... statistics that have been reported to the United Nations since 1962." | Brasil `parcExp[0]: CN 104`, `parcImp[0]: CN 56`, `ano.parc: 2023` → US$ 104 bi e US$ 56 bi |
| `prod` | https://wits.worldbank.org/about_wits.html (abriu) | Mesmo trecho: dados de exportação "by detailed commodity". Os 16 grupos e o percentual vêm do código do Atlas (`SETORES`, `pct`). | Brasil `prod[0]`: Produtos vegetais, `pct: 24` (2023); Arábia Saudita `prod[0]`: Petróleo, gás e carvão, `pct: 77` |
| `og` | https://raw.githubusercontent.com/owid/energy-data/master/owid-energy-codebook.csv (abriu) | Na linha `oil_production` e na `gas_production`, a fonte é "Energy Institute - Statistical Review of World Energy (2025)" mais "The Shift Data Portal - Energy production from fossil fuels (2019)". A conta produção ÷ consumo é do Atlas (`o.og`). | Brasil `en.og: 1.34` (petróleo e gás de 2024) → "produz 1,3× o que consome"; Noruega `en.og: 15.08` → 15,1× |
| `fosseis` | https://ourworldindata.org/grapher/oil-production-by-country.metadata.json (abriu); https://ourworldindata.org/grapher/fossil-fuel-production.metadata.json também lido | "Includes crude oil, condensates, natural gas liquids..." e (gás) "Excludes gas flared or recycled"; conversão: "...approximately converted from million tonnes to energy using a standard average oil-equivalent conversion factor of 41.868 petajoules per million tonnes." | Brasil `en.oil.p: 182`, `c: 123`, `mundo: 4`, `pAno: 2024` → 182 Mtep, 123 Mtep, 4% |
| `comb` | https://api.worldbank.org/v2/indicator/TX.VAL.FUEL.ZS.UN?format=json (abriu; TM.VAL.FUEL.ZS.UN também lido) | "Fuels comprise the commodities in SITC (Rev. 3) section 3 (mineral fuels, lubricants and related materials)." | Brasil `comb.xPct: 16.1`, `mPct: 11.1`, `saldo: 23.6`, `ano.comb: 2025` → 16%, 11%, +US$ 24 bi; Japão `saldo: -139` → −US$ 139 bi |
| `elec` | https://ourworldindata.org/grapher/share-electricity-low-carbon.metadata.json (abriu) | "Low-carbon sources correspond to renewables and nuclear power, that produce significantly less greenhouse-gas emissions than fossil fuels." | Brasil `en.elec.limpa: 89`, `mix[0]`: Hidrelétrica 51,8, `ano: 2025` → 89%, 52% (o `app.js` mostra 52%) |
| `pc` | https://ourworldindata.org/grapher/per-capita-energy-use.metadata.json (abriu) | "Measured in kilowatt-hours of total energy supply per person." e "We calculate per capita figures by dividing by population, using our long-term population estimates." | Brasil `en.pc: 18486`, `pcAno: 2024` → 18.486 kWh; EUA `en.pc: 76800` → 76.800 kWh |
| `conf` | https://ucdp.uu.se/downloads/candidateged/ucdp-candidate-codebook1.4.pdf (abriu; o texto do PDF foi extraído localmente). Também lida: https://www.uu.se/en/department/peace-and-conflict-research/research/ucdp/ucdp-definitions | "An incident where armed force was used by an organised actor against another organized actor, or against civilians, resulting in at least 1 direct death..."; "Not all events in UCDP Candidate will make it into the final UCDP GED". | Ucrânia `conf.mortes: 94099`, `eventos: 3842`; `meta.conflitosPeriodo: 11/2025 a 10/2026` |
| `rel` | https://ourworldindata.org/grapher/share-of-population-by-religious-affiliation.metadata.json (abriu) | "People are categorized based on how they describe their own religious identity." e "...sourced from more than 2,700 censuses and surveys." | Brasil `rel: Cristianismo`, `relPct: 80.7`, `ano.rel: 2020` → Cristianismo (81%) |
| `mil` | https://www.sipri.org/databases/milex/sources-and-methods (abriu). Lida também a definição do Banco Mundial em https://api.worldbank.org/v2/indicator/MS.MIL.XPND.CD?format=json | "Civil defence and current expenditures on previous military activities" (veteranos etc.) ficam de fora; "In practice it is not possible to apply this definition for all countries." Banco Mundial: "converted at the exchange rate for the given year". | Brasil `mil: 23.95`, `milPct: 1.05` (2025) → US$ 24 bi, 1,1% do PIB; EUA `mil: 954.4`, `milPct: 3.12` → US$ 954 bi, 3,1%; Ucrânia `mil: 84.11`, `milPct: 39.56` → US$ 84 bi, 40% |

Páginas que **não abriram**:

- https://wits.worldbank.org/wits/wits/witshelp/Content/Data_Retrieval/P/Intro/C2.Types_of_Data.htm (ajuda do WITS): HTTP 403. Em seu lugar foi lida https://wits.worldbank.org/about_wits.html.
- Uma página de glossário do WITS (`https://wits.worldbank.org/glossary.html`) não respondeu a tempo.

Nenhuma afirmação sobre dados "espelho" ou sobre a forma de valorizar exportações e importações foi tirada do WITS. O uso de dados espelho é decisão do Atlas, que está no código.

## Onde a metodologia da fonte e o Atlas não batem, ou não se confirmam

1. **Produção antiga de petróleo, gás e carvão (`og`, `fosseis`).**
   - O codebook do conjunto de dados que o Atlas baixa (`owid-energy-data.csv`) dá como fonte o Energy Institute mais o Shift Data Portal (2019). Isso bate com o comentário de `build-data.mjs`.
   - Já os metadados atuais dos gráficos do OWID dizem outra coisa: a produção de países fora do Statistical Review é completada com dados da U.S. Energy Information Administration.
   - Ou seja, numa próxima coleta com `--refresh`, a origem e o ano da "produção antiga" podem mudar. Hoje, no `data.js`, todos os 122 valores antigos são de 2016.
2. **A autossuficiência usa produção antiga sem aviso na camada (`og`).**
   - Em 42 dos 77 países com `en.og`, o cálculo usa produção de 2016 (`ogVelho: true`).
   - O `app.js` não lê `ogVelho`: a camada e a legenda mostram esses valores como os demais. O perfil mostra o ano de cada combustível, e o texto de `limites` diz isso.
   - O comentário do código ("Valor antigo nunca entra nas camadas de produção") vale para as camadas de produção de petróleo e de gás, não para a de autossuficiência.
3. **Energia por pessoa (`pc`).** O codebook chama o campo de "Primary energy consumption per capita". Os metadados atuais do gráfico chamam de "total energy supply per capita". O texto evita os dois termos técnicos e fala em "toda a energia que o país usa".
4. **Violência organizada (`conf`).**
   - O codebook diz que os dados Candidate são preliminares e que a regra de 25 mortes por ano não se aplica a eles.
   - O limite de 25 mortes que o Atlas usa para mostrar o país no perfil é decisão do Atlas, e o texto diz isso.
   - A legenda do `app.js` fala em "mortes/ano", mas a soma é dos últimos 12 meses disponíveis. Não é contradição, só um detalhe.
5. **Combustíveis (`comb`).** A categoria do Banco Mundial (SITC seção 3) inclui lubrificantes e materiais relacionados, não só petróleo, gás e carvão. O texto avisa. O rótulo do `app.js` ("Petróleo, gás e carvão são X% das exportações") simplifica.

## Conferência por script

Script com estas regras:
- as 15 chaves existem e não há chave a mais;
- `titulo`, `oQueMede`, `comoLer`, `limites`, `fonte.nome`, `fonte.url` e `conferidoEm` estão preenchidos;
- `conferidoEm` é `2026-11-30`;
- `fonte.url` começa com `https://`;
- `oQueMede`, `comoLer` e `limites` têm no máximo 320 caracteres;
- nenhum caminho da máquina aparece no arquivo.

Resultado (caracteres de `oQueMede` / `comoLer` / `limites`):

```
gdp        198 / 218 / 259
gdppc      111 / 205 / 254
pop        128 / 183 / 225
mcap       193 / 214 / 245
comercio   164 / 219 / 222
parceiros  209 / 218 / 238
prod       183 / 237 / 203
og         159 / 213 / 250
fosseis    183 / 187 / 290
comb       188 / 214 / 248
elec       233 / 214 / 219
pc         145 / 140 / 240
conf       219 / 216 / 221
rel        148 / 227 / 239
mil        216 / 209 / 250
OK: 15 chaves, campos completos, todos os textos com até 320 caracteres, URLs https
```

Todas as 14 URLs distintas de `fonte.url` responderam HTTP 200 em 30/11/2026.

`node atlas/tools/check-data.mjs`: "OK: nenhum erro, 1 aviso(s)". O aviso é a falta de `data/cache/cobertura.json`, que é esperada nesta cópia sem cache.

## Dúvidas em aberto

1. **Chaves diferentes dos ids das camadas.**
   - O botão "?" da legenda usa o id da camada (`q(lay.id)` em `app.js`).
   - Várias chaves desta tarefa não são ids de camada: `comercio` (a camada é `saldo`), `fosseis` (camadas `oilp` e `gasp`), `elec` (camada `limpa`), `mil` (camadas `mil` e `milpib`).
   - Quem integrar vai precisar mapear as chaves para as camadas ou usar as chaves no perfil. Não decidi isso aqui.
2. **`og` sem aviso de produção antiga na camada.** Mostrar `ogVelho` na camada ou tirar esses países dela é decisão de produto, e fica para quem decide. O texto atual só avisa nos `limites`.
3. **Exemplo da Ucrânia em `mil`.** Usei o número (40% do PIB) sem dizer o motivo, para não opinar. Se preferir outro país de exemplo, é só trocar.
4. **`fonte.url` em JSON.** Várias URLs apontam para a API do Banco Mundial e para os metadados do OWID, que abrem como JSON, não como página para leitura. Foi o que a tarefa pediu: o endereço da página lida. Se o botão "?" for mostrar o link para o público, talvez valha trocar pelas páginas de indicador (por exemplo, `https://data.worldbank.org/indicator/NY.GDP.MKTP.CD`), que não li nesta execução.
