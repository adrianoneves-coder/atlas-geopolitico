# Rotas: auditoria da África e o que cada seta significa (A-34)

Diagnóstico feito em 2026-12-05. Nada no aplicativo mudou. Serve de base para A-38 (painel ao tocar na seta) e A-40 (produtos por rota).

## Resumo

- Sem país selecionado, o globo desenha 60 setas. A menor tem US$ 62,8 bi. O maior fluxo que toca a África vale US$ 23,7 bi (China → África do Sul) e fica na posição 150 do mundo. Por isso a África não aparece: é o limiar de visualização, não falta de dado.
- Com país selecionado, os 50 países africanos do Atlas têm parceiros. 37 reportam ao WITS. 13 só aparecem pelo que os parceiros declaram (espelho).
- Nenhum erro de desenho impede uma rota de aparecer. Há quatro falhas de informação na seta (ano ausente, valores diferentes para o mesmo par, 5 no perfil contra 6 no globo e espessura que só compara setas da mesma tela). Estão em "Erros de desenho".
- O cache do WITS não tem nada por produto e parceiro ao mesmo tempo.

## Fonte, filtros e anos

- Fonte: UN Comtrade, redistribuído pelo WITS (Banco Mundial). Endereço de consulta `tradestats-trade`, indicadores `XPRT-TRD-VL` (exportações) e `MPRT-TRD-VL` (importações), só bens. Valores em US$ mil no cache; o Atlas divide por 1e6 e mostra em US$ bi.
- Anos tentados, nesta ordem: 2024, 2023, 2022, 2021 (a lista de anos tentados, `WITS_ANOS` no código). Vale o primeiro com dado. Resultado no cache: 2024 está vazio para todos os países; dos 144 declarantes, 136 usam 2023, 5 usam 2022 e 3 usam 2021. Entre os africanos: 36 em 2023 e Ruanda em 2022.
- Filtros no `build-data.mjs`, seção 8:
  1. Um parceiro só entra se for um dos países do Atlas (173), diferente do declarante e com valor maior que zero. Agregados do WITS (regiões, "não especificado", combustível de navio etc.) e territórios sem país no Atlas ficam de fora.
  2. Cada país guarda os 6 maiores parceiros por sentido (`parcExp`, `parcImp`).
  3. Para país que não reporta, os parceiros vêm do espelho: o que os outros declaram importar dele (exportações) ou exportar para ele (importações). Marcado com `espelho: true`.
  4. Lista global (`fluxos`): todas as exportações declaradas pelos exportadores, mais o espelho dos países que não reportam; ordena e guarda os 70 maiores. São 21.148 candidatos.
  5. O globo (`arcsNow()` em `app.js`) desenha só `fluxos.slice(0, 60)` sem país selecionado. Com país, desenha até 12 setas (6 + 6). Os 10 últimos fluxos guardados nunca são desenhados.
- Como contei: um script temporário, fora do repositório, refaz o cálculo do gerador de dados (`build-data.mjs`) lendo o cache bruto de `atlas/data/cache/wits/` (fora do git) e o `data.js`. Conferi a reconstrução: os 70 maiores fluxos batem com `data.js` (diferença menor que 1%). Os números abaixo saem desse script.

## Números do pedido, conferidos

| Afirmação | Resultado |
|---|---|
| Menor dos 60 fluxos desenhados | US$ 62,8 bi (confere) |
| Menor dos 70 guardados | US$ 52,9 bi |
| Maior exportação bilateral de um país africano | US$ 18,4 bi, Angola → China (confere) |
| Maior importação bilateral de um país africano | US$ 21,9 bi, China → África do Sul (declaração da África do Sul) |
| Maior fluxo candidato que toca a África | US$ 23,7 bi, China → África do Sul, declarado pela China, posição 150 |
| Fluxos africanos entre os 70 guardados | 0 |
| Países africanos no Atlas | 50 (37 declaram, 13 só por espelho) |
| Países africanos com parceiros no `data.js` | 50 de 50 |
| Maior fluxo África → África | África do Sul → Moçambique, US$ 6,2 bi |

Os 13 de espelho: DZ, TD, ER, GN, GQ, GW, LY, ML, EH, SL, SO, SD, SS.

## Seis países comparados

Três camadas: (1) dado bruto do WITS no cache, (2) parceiros no `data.js`, (3) o que o globo desenha. "Posição" é a do maior fluxo do país entre os 21.148 candidatos; só as 60 primeiras aparecem na visão geral.

| País | Declara? | Ano | Maior fluxo (posição) | Parceiros no `data.js` | Setas com o país selecionado |
|---|---|---|---|---|---|
| África do Sul (ZA) | sim | 2023 | China → ZA, US$ 23,7 bi (150) | 6 + 6 | 12 |
| Angola (AO) | sim | 2023 | AO → China, US$ 18,4 bi (203) | 6 + 6 | 12 |
| Ruanda (RW) | sim | 2022 | RW → R. D. do Congo, US$ 0,77 bi (2.243) | 6 + 6 | 12 |
| Argélia (DZ) | não (espelho) | sem ano no `data.js` | DZ → Itália, US$ 15,2 bi (242) | 6 + 6, espelho | 12 |
| Líbia (LY) | não (espelho) | sem ano no `data.js` | LY → Itália, US$ 8,0 bi (466) | 6 + 6, espelho | 12 |
| Sudão (SD) | não (espelho) | sem ano no `data.js` | China → SD, US$ 1,3 bi (1.656) | 6 + 6, espelho | 12 |

### Detalhe por país

**África do Sul.** O cache traz 223 parceiros nas exportações e 236 nas importações. Os 6 maiores somam 41% das exportações (US$ 45,5 de 110,6 bi) e 51% das importações (US$ 54,8 de 107,1 bi). Parceiros fora do Atlas, sem contar agregados: 44 nas exportações (2,8%; os maiores são Hong Kong e Singapura). O `data.js` repete o cache sem diferença. Causas: corte de cobertura (6 de 169 parceiros) e limiar de visualização. Sem ausência de dado e sem erro de desenho próprio.

**Angola.** Os 6 maiores parceiros somam 74% das exportações (US$ 29,3 de 39,5 bi) e 51% das importações. Só a China pesa US$ 18,4 bi. O `data.js` repete o cache. Causas: limiar de visualização (18,4 contra 62,8) e corte de cobertura nas importações.

**Ruanda.** O arquivo de 2023 existe, mas vem com 0 linhas. O build cai para 2022 (117 linhas). Os 6 maiores somam 80% das exportações. O maior fluxo (US$ 0,77 bi) fica na posição 2.243. Causas: ausência de dado (2023 não publicado, ano mais antigo que os demais), limiar e corte. O ano 2022 aparece só nas setas de exportação (ver erros de desenho).

**Argélia.** Não há linhas em nenhum dos quatro anos. Os parceiros vêm do espelho: 126 de 144 declarantes dizem importar dela (soma US$ 55,4 bi) e 117 dizem exportar para ela (US$ 43,9 bi). Os 6 maiores são 68% e 58% dessas somas. Quase todos os valores são de 2023 (122 de 126 e 111 de 117); o resto é de 2021 e 2022, mas o `data.js` não guarda o ano. Causas: ausência de dado (o país não declara), corte de cobertura (6 de 126), limiar (US$ 15,2 bi) e erro de desenho (setas sem ano).

**Líbia.** Também sem linhas em 2021 a 2024. Espelho: 89 declarantes nas exportações (US$ 35,4 bi) e 108 nas importações (US$ 23,2 bi). O maior fluxo, para a Itália, é de US$ 8,0 bi e fica na posição 466. Mesmas quatro causas da Argélia.

**Sudão.** Sem linhas em 2021 a 2024 (o código do WITS é `SUD`, já traduzido para o código próprio do WITS). Espelho: 117 declarantes nas exportações (US$ 4,8 bi) e 103 nas importações (US$ 6,8 bi). O maior fluxo, China → Sudão, é de US$ 1,3 bi, posição 1.656. Mesmas quatro causas.

### Espelho x total do Banco Mundial

A soma do espelho não bate com o total do Banco Mundial que o perfil mostra: Argélia 122% (exportações) e 88% (importações); Líbia 118% e 120%; Sudão 172% e 109%. Em 5 das 6 comparações o espelho é maior. Não investiguei o motivo (diferença de valoração, de prazo ou de reexportação são hipóteses). Vale deixar claro na legenda que espelho é "o que os parceiros declaram", não o total do país.

## As quatro causas, separadas

1. **Ausência de dado.**
   - 13 países africanos não declaram ao WITS em nenhum dos 4 anos tentados.
   - 2024 está vazio para todos os países do Atlas.
   - Ruanda: 2023 vazio, vale 2022.
   - Esses casos não são erro. O espelho cobre os países que não declaram.
2. **Corte de cobertura.**
   - Seis maiores parceiros por sentido: o perfil mostra 5, o globo, 6.
   - Nos seis países, os 6 maiores cobrem de 41% a 83% do total declarado (nos três que declaram, de 41% a 80%). O resto some do desenho e do perfil.
   - Parceiros fora do Atlas (Hong Kong, Singapura, Maurício, Bahrein, Gibraltar e outros) nunca entram. Em Angola e na África do Sul são 2% a 3% do total, sem contar agregados regionais.
3. **Limiar de visualização.**
   - 70 guardados, 60 desenhados, piso de US$ 62,8 bi.
   - É o motivo de a África não aparecer sem país selecionado. Maior fluxo africano: posição 150 de 21.148.
   - Só 26 países distintos aparecem nas 60 setas de hoje.
4. **Erro de desenho.** Nenhuma rota que existe nos dados deixa de aparecer com país selecionado: nos seis casos, 12 de 12 setas são desenhadas. Falhas encontradas na informação da seta (`app.js`):
   - **Ano ausente nas importações e no espelho.** `arcsNow()` põe `ano` só nas setas de exportação (`ano: p.ano.parc`). Nas de importação não há ano, e nos 13 países de espelho `p.ano.parc` é indefinido. O balão (`.arcLabel`) só mostra o ano se ele existir. Resultado: o mesmo país mostra "(2023)" em umas setas e nada em outras.
   - **Dois valores para o mesmo par.** A visão geral usa o que o exportador declara. Com o importador selecionado, a seta vem da declaração dele. Nos 60 maiores fluxos, 48 têm o par no `data.js` do destino e 34 deles diferem mais de 5% (exemplo: China → África do Sul, US$ 23,7 bi pelo exportador e US$ 21,9 bi pelo importador). O balão diz só "UN Comtrade via WITS", sem dizer quem declarou.
   - **Perfil mostra 5 parceiros, globo desenha 6.** O perfil corta a lista em 5 (função `parceiros()` em `app.js`); o gerador de dados guarda 6.
   - **Espessura relativa.** A espessura é proporcional ao maior valor entre as setas que estão na tela (`arcMax` no código). Não dá para comparar a espessura entre um país e outro.

## Observação sobre produto e parceiro

O cache do WITS tem só três tipos de arquivo: exportações por parceiro (produto `Total`, 415 arquivos), importações por parceiro (`Total`, 144) e exportações por setor para o mundo (parceiro `wld`, produto `all`, 144). Nenhum arquivo cruza produto e parceiro. O setor que o perfil mostra (`prod`) é do país para o mundo e não pode ser colado a uma rota. A coleta de produto por parceiro é da C-12.

## Opções para a visão geral (nenhuma implementada)

Hoje: 60 setas, 0 tocam a África, 22 tocam as Américas, 31 a Ásia, 31 a Europa e 2 a Oceania (uma seta que liga duas regiões conta nas duas). Regiões montadas a partir da sub-região do cadastro de países do Atlas (pacote world-countries), juntadas em África, Américas, Ásia, Europa e Oceania. Todas as opções exigem guardar mais fluxos em `data.js` (mudança em `build-data.mjs`), porque os 70 atuais não têm nenhum africano.

**Opção 1. Maiores fluxos globais mais os maiores de cada região.** Os 40 maiores do mundo mais o que faltar para cada região ter pelo menos 5 setas (fluxos que tocam a região).
- 49 setas no total (60 hoje). África 5, Américas 15, Ásia 28, Europa 21, Oceania 5.
- A menor seta africana passa a ser de US$ 15,2 bi. As cinco: China → África do Sul, China → Nigéria, Angola → China, R. D. do Congo → China e Argélia → Itália (esta é espelho).

**Opção 2. Teto de setas por país.** Descer a lista dos maiores e pular um fluxo quando um dos dois países já tiver 3 setas, até chegar a 60.
- 60 setas. África 1, Américas 9, Ásia 23, Europa 30, Oceania 3.
- Países distintos nas setas: 53 (hoje 26). A menor seta cai para US$ 4,6 bi.
- Pouco ajuda a África (só 1 seta), mas desmancha o monopólio de China, Estados Unidos e Alemanha.

**Opção 3. Filtro de região.** A visão geral continua como hoje. Um controle novo mostra os 20 maiores fluxos que tocam a região escolhida.
- 20 setas. Para a África: de US$ 23,7 bi a US$ 8,0 bi, 3 delas de espelho.
- Os 10 primeiros: China → África do Sul, China → Nigéria, Angola → China, R. D. do Congo → China, Argélia → Itália (espelho), China → Egito, Espanha → Marrocos, África do Sul → China, Alemanha → África do Sul, China → Libéria.
- Exige guardar os maiores fluxos de cada região, e mexe na interface. É a que melhor mostra a África, mas só quando o usuário pede.

Teste descartado: ordenar por parcela do que a origem exporta (dependência). Dá valores acima de 100% (Nova Caledônia → China), porque o total do país vem de outra fonte (Banco Mundial) e o fluxo do WITS.

## O que um toque na rota pode mostrar com o dado que existe

Mostra hoje, sem coleta nova:
- **Origem → destino**, com os nomes dos dois países.
- **Sentido**: exportação do país de origem ou importação do destino. Com país selecionado, a seta já sabe o lado.
- **Valor**, em US$ bi, em bens. Dizer de quem é a declaração (exportador, importador ou espelho). Hoje a seta não guarda quem declarou; os dois valores do mesmo par podem diferir.
- **Ano**: o do declarante (`ano.parc`). Para os países de espelho o ano existe no cache (por declarante, 2021 a 2023) mas não está no `data.js`. Mostrar o ano exige um campo novo por `build-data.mjs`.
- **Fonte**: "UN Comtrade, via WITS (Banco Mundial)", com "valor declarado pelo parceiro (espelho)" quando for o caso.

Exige dado novo:
- **Participação**: valor da rota dividido pelo total de exportações ou importações do declarante. O total que o `data.js` guarda hoje (`exp` e `imp`) é do Banco Mundial e quase nunca é do mesmo ano do comércio bilateral: dos 144 declarantes, só 2 têm os dois anos iguais (134 combinam 2025 com 2023). Em 4 países o maior parceiro de exportação já passa do total. Para mostrar a participação sem misturar anos, o gerador de dados precisa guardar o total do próprio WITS (linha do mundo, `WLD`), do mesmo ano do bilateral.

Não mostra, e não deve ser mostrado:
- **Produto ou setor da rota.** O único setor no `data.js` (`prod`) é do país para o mundo. Só entra numa rota quando houver dado bilateral por produto (C-12 e A-40). Sem isso, nada de "esta rota exporta petróleo".
- **Seta ausente não significa "não exporta".** Ela some por limiar, por corte nos 6 maiores ou por falta de declaração. A legenda da A-38 deve dizer isso com estas palavras.
- **Volume, preço ou serviços.** A fonte só traz valor de bens.
- **Rota "real" de navio ou avião.** A seta liga o centro aproximado de cada país em arco (não a capital); não é trajeto.
