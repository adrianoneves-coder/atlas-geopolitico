# C-05 · Relatório — Roteiros de conteúdo a partir dos dados

## O que foi feito

- 12 roteiros de vídeo curto em `conteudo/roteiros/`, todos com as seções pedidas (gancho, link, duração, roteiro com tempos, números usados, legenda, cuidados).
- Índice em `conteudo/README.md`.
- Script `codex/entregas/C-05-analise.mjs`, que lê `atlas/js/data.js` do mesmo jeito que `atlas/tools/check-data.mjs`, aplica as mesmas derivações de `app.js` (PIB per capita e saldo comercial), formata cada número com cópias das funções do Atlas (`usd`, `usdPc`, `popFmt`, `mtep`, `autoFmt`, `pibPct`, `signedUsd`, `alinLabel`) e imprime a tabela de cada roteiro. Ele também confere cada link: país existente em `data.js`, camada existente, `vs` válido e hash já na forma que `hashNow` grava (o Atlas não reescreveria o link). Se um ranking mudar de líder depois de uma nova coleta, o script falha com mensagem em vez de imprimir um número velho.

Base usada: `data.js` gerado em 30/11/2026, 173 países.

## Os 12 roteiros

| Nº | Título | Tema | Link |
|---|---|---|---|
| 01 | Brasil: a 2ª eletricidade mais limpa entre os gigantes | Energia | `#pais=BR&camada=limpa` |
| 02 | Noruega: vende petróleo, mas a luz vem da água | Energia | `#pais=NO&camada=og` |
| 03 | Ucrânia põe 40% do PIB na defesa. E a Rússia? | Defesa | `#pais=UA&camada=milpib&aba=comparar&vs=RU` |
| 04 | O gasto militar dos EUA passa o dos 6 seguintes somados | Defesa | `#pais=US&camada=mil` |
| 05 | Luxemburgo x Burundi: 600 vezes mais PIB por pessoa | Economia | `#pais=LU&camada=gdppc&aba=comparar&vs=BI` |
| 06 | A bolsa da Índia vale 2,7 vezes o PIB do país | Economia | `#pais=IN&camada=mcap&aba=comparar&vs=BR` |
| 07 | O maior superávit e o maior déficit do mundo | Economia | `#pais=CN&camada=saldo&aba=comparar&vs=US` |
| 08 | A China compra mais do Brasil que os 4 seguintes somados | Comércio | `#pais=BR` |
| 09 | Brasil vota mais com a China; Argentina, com os EUA | Política | `#pais=BR&camada=alin&aba=comparar&vs=AR` |
| 10 | Do Uruguai à Venezuela: a estabilidade na América do Sul | Política | `#pais=BR&camada=risco` |
| 11 | Por que o México aparece como guerra no mapa | Conflitos | `#pais=MX` |
| 12 | O vizinho do Brasil onde a maioria não tem religião | Sociedade | `#pais=UY&camada=rel&aba=comparar&vs=BR` |

Todos os links começam com `https://adrianoneves-coder.github.io/atlas-geopolitico/`.

Limites da tarefa: energia 2, defesa 2, economia 3, política 2 (nenhum passa de 3). O Brasil está no link de 6 roteiros e entra como comparação no texto de outros 5.

## Como cada número foi garantido

1. Cada linha da tabela "Números usados" sai do script, com o caminho do campo (`paises[a2=BR].en.elec.limpa`, `conflitos[10].tipo` etc.) e o ano tirado do próprio `data.js` (`p.ano.*`, `en.*.cAno`, `en.elec.ano`, `meta.onu.ano`, `meta.conflitosPeriodo`).
2. O valor é formatado com as mesmas funções do Atlas, para o que se fala no vídeo bater com o que aparece na tela (por exemplo, `39,56` vira "40% do PIB", `147252` vira "US$ 147.300").
3. Depois de escrever os roteiros, comparei por script cada valor e cada ano das tabelas com a saída de `C-05-analise.mjs`. Só duas linhas não batem letra por letra, por escolha de redação: "conflito (violência organizada)" (o dado é `conflito`) e "81% e 13%" (os dois números estão dentro do texto de `relDet` que o script imprime).
4. Os números falados no roteiro estão todos na tabela. Os arredondamentos falados ("mais de 600 vezes", "mais de cinco vezes", "15 vezes") partem de razões que o script imprime (629,3; 5,4; 15,1).
5. Um único número não vem de `data.js`: o limite de 1.000 mortes para "guerra" (roteiro 11). É a regra de `build-data.mjs` e a legenda do Atlas. O script confere que ela vale para os 38 registros de `conflitos` com contagem.

## Histórias encontradas e descartadas

- **Catar: 214.520 kWh de energia por pessoa, contra 190 na Somália.** É o maior contraste do campo `en.pc`, mas já há dois roteiros de energia e o número (kWh de energia primária por pessoa) é difícil de explicar em 60 segundos sem confundir com conta de luz.
- **China, o maior importador líquido de combustíveis (−US$ 415 bi), contra os Emirados (+US$ 454 bi).** Boa história, mas parte dos países tem o saldo de combustíveis de 2023 ou 2024 e outros de 2025 (Emirados: 2023), e ela repetiria a dupla China e comércio do roteiro 07.
- **Costa Rica, Islândia e Panamá com gasto militar zero.** Interessante, mas "zero" na fonte pode significar forças de segurança contadas em outra rubrica. O dado sozinho não deixa explicar isso sem ir a outra fonte.
- **África do Sul com bolsa de 3,3 vezes o PIB (a maior razão do mapa).** Fora da curva o bastante para levantar dúvida sobre o dado (ver abaixo). Preferi a Índia, que é a 3ª maior bolsa em valor e tem razão menos extrema.
- **Espectro político (camada `pol`).** Descartado: 36 dos 173 países não têm posição, a principal base (Global Party Survey) é de 2019 e parte das posições vem de classificações do Wikidata. O risco de leitura errada num vídeo curto é alto. Nenhum roteiro usa `pol`.
- **Irã com 26.860 mortes em violência organizada, o 2º maior número do mapa.** Descartado por dúvida sobre o dado (ver abaixo) e por ser tema de conflito em curso, que pede mais contexto do que cabe em 60 segundos.
- **Religião: 101 países de maioria cristã e 49 de maioria muçulmana.** Virou só um número de apoio no roteiro 12; um vídeo inteiro só com contagem por religião ficaria fraco.
- **Uruguai com risco 24 e eletricidade 98% limpa.** O Uruguai já aparece nos roteiros 10 e 12.

## Indicadores que pareceram estranhos (para a auditoria dos dados)

- **Síria com risco 30/100 ("Baixo").** O campo `wgi` está exatamente em `1`, valor que daria estabilidade parecida com a de países nórdicos. Parece valor de preenchimento ou erro de leitura da fonte. Os anos de PIB da Síria são de 2022.
- **Irã: 26.860 mortes em só 212 eventos** (cerca de 127 mortes por evento). Vale conferir a agregação do UCDP para esse país.
- **África do Sul: bolsa de US$ 1,40 tri para PIB de US$ 427 bi** (3,3 vezes). Pode ser real (empresas com listagem dupla), mas destoa de todo o resto.
- **Valor da bolsa com anos muito diferentes:** Noruega 2019, Costa Rica e Costa do Marfim 2020, Líbano 2021, Argentina e Reino Unido 2022, Rússia 2023. Rankings da camada `mcap` misturam anos.
- **Diferença entre `fluxos` e os parceiros do país:** China → Brasil aparece como US$ 59,1 bi em `fluxos` e US$ 56 bi em `paises[a2=BR].parcImp`, os dois de 2023. Hoje esse fluxo não está entre os 60 que o globo desenha sem país selecionado, então não aparece na tela, mas as duas tabelas deveriam bater ou explicar a diferença.
- **Autossuficiência (`og`) igual a 0 com produção antiga:** 16 países têm `og = 0` calculado sobre produção de 2016 (`ogVelho`). A camada mostra "importa praticamente tudo" para eles, o que pode ser verdade, mas o ano da produção não aparece no ranking.
- **Catar com gasto militar de 6,5% do PIB, mas de 2022**, no mesmo ranking que países com dado de 2025.

## Dúvidas em aberto

- **Contagem de temas.** Tratei "Comércio" (parceiros), "Conflitos" e "Sociedade" como temas separados de "Economia" e "Política". O roteiro 07 usa a camada "Balança comercial", que o Atlas põe no grupo Economia, e por isso contei como Economia. Se o dono quiser contar votos na ONU, risco e conflitos todos como "Política", o total de política vira 3, ainda dentro do limite.
- **"Faz fronteira com o Brasil" (roteiro 12)** não é um número, mas também não está no `data.js`. É fato geográfico; se a regra for "nenhuma afirmação fora do data.js", essa frase precisa sair do gancho.

## O que não foi verificado

- Não abri os links no navegador. A conferência dos links é por código: o script reproduz `applyHash` e `hashNow` de `atlas/js/app.js` e confirma país, camada, aba e `vs`. Não conferi visualmente que cada tela mostra o que o roteiro descreve (por exemplo, a posição exata no topo do perfil, ou a cor do ponto do México).
- O site público só mostra o que está na `main`. Se o `data.js` da `main` mudar antes da gravação, os números podem mudar; rodar o script antes.
- Nenhum número foi conferido contra a fonte original (Banco Mundial, SIPRI, UCDP etc.). A tarefa pedia só o que está no `data.js`.

## Como conferir

```
node codex/entregas/C-05-analise.mjs
node atlas/tools/check-data.mjs
```

O primeiro imprime as tabelas dos 12 roteiros e termina com "OK: todos os números e links conferidos". O segundo termina com "OK: nenhum erro".
