# Por que o México aparece como guerra no mapa

- **Gancho (3 segundos):** "No mapa de conflitos, o México aparece na mesma cor de países em guerra. Por quê?"
- **Camada e país para mostrar:** https://adrianoneves-coder.github.io/atlas-geopolitico/#pais=MX
- **Duração-alvo:** 45 a 60 segundos.

## Roteiro
1. [0–5 s] "No mapa de conflitos, o México aparece na mesma cor de países em guerra. Por quê?" · Globo com a camada "Zonas de conflito" ligada, girando até a América do Norte.
2. [5–15 s] "O Atlas usa a contagem do UCDP, uma base da Universidade de Uppsala. Quando a violência organizada passa de 1.000 mortes no período, o ponto vira 'guerra'." · Legenda: "Guerra (1.000+ mortes/ano)".
3. [15–30 s] "No México foram 3.320 mortes, em 2.318 eventos, entre novembro de 2025 e outubro de 2026. Os principais registros são de confrontos entre cartéis." · Perfil do México, seção "Violência organizada", com a lista de grupos.
4. [30–40 s] "Na América do Sul, a Colômbia também passa da linha: 2.475 mortes." · Passar o mouse no ponto da Colômbia.
5. [40–52 s] "E o Brasil? 416 mortes em 292 eventos. Fica na faixa de 'violência organizada', abaixo da linha de guerra." · Clicar no Brasil; mostrar a mesma seção do perfil.
6. [52–60 s] "'Guerra' aqui é um critério de contagem, não uma declaração de guerra. Link na descrição." · Globo com os pontos de conflito.

## Números usados
| Número | Valor | Ano | Fonte | Onde está no data.js |
|---|---|---|---|---|
| Limite para "guerra" no mapa | 1.000 mortes | 11/2025 a 10/2026 | regra do Atlas | conferido em `conflitos[].tipo` × `conflitos[].mortes` (38 registros); legenda `CONF.guerra` em app.js |
| Mortes em violência organizada no México | 3.320 | 11/2025 a 10/2026 | UCDP (Uppsala) | `paises[a2=MX].conf.mortes` |
| Eventos registrados no México | 2.318 | 11/2025 a 10/2026 | UCDP (Uppsala) | `paises[a2=MX].conf.eventos` |
| Classificação do México no mapa | guerra | 11/2025 a 10/2026 | UCDP (Uppsala) | `conflitos[10].tipo` |
| Mortes em violência organizada na Colômbia | 2.475 | 11/2025 a 10/2026 | UCDP (Uppsala) | `conflitos[11].mortes` |
| Mortes em violência organizada no Brasil | 416 | 11/2025 a 10/2026 | UCDP (Uppsala) | `paises[a2=BR].conf.mortes` |
| Eventos registrados no Brasil | 292 | 11/2025 a 10/2026 | UCDP (Uppsala) | `paises[a2=BR].conf.eventos` |
| Classificação do Brasil no mapa | conflito (violência organizada) | 11/2025 a 10/2026 | UCDP (Uppsala) | `conflitos[22].tipo` |
| Período da contagem | 11/2025 a 10/2026 | — | UCDP (Uppsala) | `meta.conflitosPeriodo` |

## Legenda para o post
No mapa do Atlas, o México aparece como "guerra": a base do UCDP registrou 3.320 mortes em violência organizada entre 11/2025 e 10/2026, acima da linha de 1.000. O Brasil teve 416 registradas, abaixo dela.
#conflitos #mexico #brasil #seguranca #atlasgeopolitico

## Cuidados
- O UCDP conta só mortes em eventos de violência organizada que ele consegue atribuir a grupos. Não é o total de homicídios do país. Não comparar com estatística de segurança pública.
- O número de 416 para o Brasil não diz que o país tem "pouca violência". Diz que esse tipo específico de evento, nessa base, somou 416 mortes.
- A linha de 1.000 mortes é a regra que o Atlas aplica sobre a contagem (está em `build-data.mjs` e na legenda), não uma classificação jurídica de guerra.
- Os nomes dos grupos na tela vêm da base, em inglês. Evitar acrescentar nomes ou números de outras fontes.
- O dado não aponta causas nem responsáveis por política de segurança. Sem juízo sobre governos.
