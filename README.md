# Atlas Geopolítico

Um globo 3D interativo que mostra indicadores públicos de cada país (economia, energia, política, comércio e conflitos), com a fonte e o ano de cada número à vista.

**Site no ar:** <https://adrianoneves-coder.github.io/atlas-geopolitico/>

## O que dá para fazer

- Girar o globo e escolher uma entre 18 camadas que pintam os países (tabela abaixo). A legenda mostra a escala de cores.
- Ver, para a camada escolhida, o ranking dos países (os 10 primeiros, com opção de expandir) ou, na camada de religião, a distribuição.
- Buscar um país pelo nome e clicar nele para abrir o perfil: indicadores econômicos, comércio exterior, principais exportações, energia, gasto militar, religião, governo e partido, regime político, controle da corrupção, Estado de direito e eficácia do governo, violência organizada e principais empresas.
- Comparar o país com outro, na aba "Comparar".
- Ligar ou desligar três marcadores no globo: zonas de conflito, rotas de comércio e gargalos marítimos.
- Abrir o painel "Fontes", que lista as fontes e a data da coleta.
- Tocar no botão "?" ao lado de alguns indicadores para ler o que ele significa.
- Gerar um cartão em imagem (PNG) do país selecionado, para compartilhar.
- Assistir a uma história guiada (botão "Histórias" ou tecla P), que percorre sozinha um roteiro de países e camadas, com os números do Atlas. Hoje há três: gargalos do petróleo, gasto militar e democracia. O link pode abrir direto numa delas (`#historia=<nome>`). Os roteiros ficam em `atlas/data/roteiros/`, listados em `index.json`.
- Compartilhar o estado da tela pelo link: a camada, o país, a comparação e os marcadores ficam no endereço, e os botões voltar e avançar do navegador funcionam.
- Usar no celular: o layout muda em telas de até 900 px de largura.

## Camadas disponíveis

A tabela sai da lista `LAYERS` em `atlas/js/app.js` (a coluna da direita é o campo `nota` de cada camada).

| Grupo | Camada | O que mostra / fonte (campo `nota` de `LAYERS`) |
|---|---|---|
| Economia | PIB nominal | Banco Mundial |
| Economia | PIB per capita | Banco Mundial |
| Economia | Valor da bolsa | valor de mercado das empresas listadas no país · Banco Mundial |
| Economia | Balança comercial | exportações − importações de bens · Banco Mundial |
| Energia | Autossuficiência em petróleo e gás | produção ÷ consumo de petróleo e gás somados · Energy Institute |
| Energia | Saldo comercial de combustíveis | exportações − importações de petróleo, gás e carvão (estimativa) · Banco Mundial |
| Energia | Produção de petróleo | só os produtores listados um a um pelo Energy Institute |
| Energia | Produção de gás natural | só os produtores listados um a um pelo Energy Institute |
| Energia | Eletricidade de baixo carbono | nuclear + renováveis na geração de eletricidade · Ember |
| Sociedade e política | Religião predominante | maior grupo religioso em 2020 · Pew Research |
| Sociedade e política | Espectro político | posição do partido no poder · pesquisas com especialistas (e Wikidata onde faltam) |
| Sociedade e política | Alinhamento EUA ↔ China | com quem o país vota na Assembleia Geral da ONU (2024) |
| Sociedade e política | Regime político | classificação Regimes of the World · V-Dem |
| Sociedade e política | Índice de democracia eleitoral | eleições livres e justas, voto amplo, liberdades de associação e expressão · V-Dem |
| Sociedade e política | Risco de tensão política | estabilidade política invertida · Banco Mundial (WGI) |
| Sociedade e política | Controle da corrupção | percepção do uso do poder público para ganho privado, nota de 0 a 100 · Banco Mundial (WGI) |
| Sociedade e política | Gasto militar | gasto com defesa no ano, em dólares correntes · SIPRI, via Banco Mundial |
| Sociedade e política | Gasto militar (% do PIB) | gasto com defesa como parte da economia · SIPRI, via Banco Mundial |

## De onde vêm os dados

A tabela sai de `meta.fontes` em `atlas/js/data.js`. Os dados foram coletados em **30/11/2026** (`meta.geradoEm`). As zonas de conflito cobrem o período de 11/2025 a 10/2026, e a consulta ao Wikidata sobre quem governa foi feita em 23/11/2026.

| Indicador | Fonte | Link |
|---|---|---|
| PIB, PIB per capita, população, valor da bolsa, exportações e importações | Banco Mundial — World Development Indicators | <https://data.worldbank.org/> |
| Risco de tensão política | Banco Mundial — Worldwide Governance Indicators (estabilidade política) | <https://www.worldbank.org/en/publication/worldwide-governance-indicators> |
| Controle da corrupção, Estado de direito e eficácia do governo | Banco Mundial — Worldwide Governance Indicators (nota de 0 a 100) | <https://www.worldbank.org/en/publication/worldwide-governance-indicators> |
| Alinhamento EUA ↔ China | Bailey, Strezhnev e Voeten — concordância de votos na Assembleia Geral da ONU | <https://doi.org/10.7910/DVN/LEJUQZ> |
| Rotas de comércio, parceiros e setores exportados | UN Comtrade, via WITS (Banco Mundial) | <https://wits.worldbank.org/> |
| Zonas de conflito | UCDP Candidate Events Dataset (Uppsala) | <https://ucdp.uu.se/downloads/> |
| Religião predominante | Pew Research Center, via Our World in Data | <https://ourworldindata.org/grapher/share-of-population-by-religious-affiliation> |
| Regime político e índice de democracia eleitoral | V-Dem (Varieties of Democracy), via Our World in Data | <https://ourworldindata.org/grapher/political-regime> |
| Chefe de governo e partido | Wikidata | <https://www.wikidata.org/> |
| Espectro político (posição dos partidos) | Global Party Survey 2019 e ParlGov, ligados pelo Party Facts; Wikidata onde faltam | <https://www.globalpartysurvey.org/> |
| Produção e consumo de petróleo, gás e carvão | Energy Institute — Statistical Review of World Energy, via Our World in Data | <https://ourworldindata.org/energy> |
| Eletricidade por fonte e parcela de baixo carbono | Ember — Yearly Electricity Data, via Our World in Data | <https://ember-energy.org/data/> |
| Gasto militar, em dólares e em % do PIB | SIPRI — Military Expenditure Database, via Banco Mundial (WDI) | <https://data.worldbank.org/indicator/MS.MIL.XPND.CD> |
| Combustíveis nas exportações e importações | Banco Mundial (WDI), a partir do UN Comtrade | <https://data.worldbank.org/indicator/TX.VAL.FUEL.ZS.UN> |
| PIB de Taiwan e outras lacunas | FMI — World Economic Outlook, via DBnomics | <https://db.nomics.world/IMF> |
| Empresas, tensões sem combate e gargalos marítimos | Curadoria manual (não é dado de API) | — |

Também vêm de fora, mas não estão em `meta.fontes`: o contorno dos países (pacote `world-atlas`, com cópia em `atlas/vendor/`), as bandeiras (flagcdn.com, carregadas da internet) e a lista de países (`world-countries`), usada na geração dos dados.

## Limites dos dados

- **Anos diferentes.** Cada número vem com o ano mais recente que a fonte tem para aquele país, então países vizinhos na mesma camada podem ser de anos diferentes. O ano aparece ao lado do valor. Valores anteriores a 2019 são tratados como "sem dado" nos indicadores do Banco Mundial.
- **Cobertura incompleta.** Nem todo país tem todos os campos. Onde falta, a interface mostra "sem dado" e o país fica cinza na camada.
- **Estimativas.** O saldo comercial de combustíveis é uma estimativa: multiplica a parcela de combustíveis nas exportações (e importações) pelo total de bens, e só é calculado quando os dois anos ficam a no máximo 2 anos de distância.
- **Produção de petróleo e gás.** As camadas de produção só têm os países que o Energy Institute lista um a um (cerca de 50). Os demais aparecem sem dado, e isso não quer dizer produção zero.
- **Espectro político.** Mostra a posição do partido do chefe de governo, não do país inteiro nem do eleitorado. A posição vem preferencialmente do Global Party Survey de 2019 (pesquisa com especialistas), depois do ParlGov (democracias da OCDE e da UE) e, em último caso, dos rótulos do Wikidata. Partidos que mudaram de posição depois de 2019 podem estar defasados, e quem governa pode ter mudado desde a consulta ao Wikidata.
- **Alinhamento EUA e China.** Mede a concordância dos votos na Assembleia Geral da ONU em 2024. É um retrato de votações, não de alianças.
- **Risco de tensão política.** É o indicador de estabilidade política do Banco Mundial, invertido e levado para uma escala de 0 a 100. Não é previsão.
- **Controle da corrupção, Estado de direito e eficácia do governo.** São notas de 0 a 100 publicadas pelo Banco Mundial (Worldwide Governance Indicators). Medem percepção, a partir de pesquisas e avaliações de especialistas, e têm margem de erro: diferenças pequenas entre países não significam nada. As faixas de "forte" a "muito fraco" são do Atlas.
- **Conflitos.** Vêm do UCDP Candidate Events, usando os últimos 12 meses disponíveis na data da coleta (11/2025 a 10/2026 nesta versão).
- **Curadoria manual.** Empresas, tensões sem combate e gargalos marítimos são escolhidos à mão (`atlas/data/manual.json`) e não cobrem tudo.
- **Taiwan e lacunas.** Onde o Banco Mundial não tem valor (por exemplo, o PIB de Taiwan), o FMI via DBnomics preenche.

## Como rodar no seu computador

O Atlas é estático: basta um servidor de arquivos na pasta `atlas/`. Funciona sem internet: as bibliotecas do globo, o contorno dos países e a imagem de fundo ficam em `atlas/vendor/` (versões e licenças em `atlas/vendor/LEIAME.md`). Só as bandeiras vêm de fora e podem faltar com a rede desligada.

Com Python 3 instalado:

```
cd atlas
python -m http.server 5173
```

Depois abra <http://localhost:5173> no navegador. Qualquer outro servidor estático serve, e a porta é livre.

No Windows, o arquivo `atlas/abrir-atlas.cmd` faz isso por você: liga o servidor (se ainda não estiver ligado) e abre o navegador. Para desligar, feche a janela minimizada "Atlas - servidor".

## Como os dados são gerados

O arquivo `atlas/js/data.js` é gerado e não deve ser editado à mão. Quem o produz é `atlas/tools/build-data.mjs`, em JavaScript puro (Node 18 ou mais novo, sem dependências e sem chave de API).

```
node atlas/tools/build-data.mjs            # usa o cache quando existe
node atlas/tools/build-data.mjs --refresh  # baixa tudo de novo
node atlas/tools/check-data.mjs            # verifica se data.js está são
```

- O cache das fontes fica em `atlas/data/cache/`, fora do git. Sem o cache, o primeiro comando também baixa tudo.
- O `--refresh` é lento e depende de serviços externos.
- O verificador confere identificadores, intervalos de valores, referências entre países e cobertura por campo. Termina com erro se algo estiver errado e com aviso nos casos menos graves.
- A curadoria manual fica em `atlas/data/manual.json`, e os textos de "O que é" em `atlas/data/conceitos.json`.

## Como o projeto é desenvolvido

As tarefas do projeto ficam numa fila, o `BACKLOG.md`. Cada tarefa tem critérios de aceite escritos antes. Agentes de inteligência artificial implementam a tarefa numa branch própria e outro agente revisa o resultado contra esses critérios. As regras de trabalho estão no `CLAUDE.md` e no `AGENTS.md`.

Nada entra na `main` sem aprovação do dono do repositório. Cada tarefa vira um pull request, que passa por uma verificação automática (sintaxe do JavaScript e verificador dos dados), e só o dono faz o merge. A cada mudança em `atlas/` na `main`, o site é publicado pelo GitHub Pages.

## Aviso

Este é um protótipo pessoal, feito para estudo. Não é fonte oficial e não é recomendação de investimento, de voto ou de qualquer outra decisão. Confira os números na fonte original antes de usá-los.

## Licença

Licença: a definir.
