# Mapinhas das missões

Recortes do contorno da terra usados no mapinha do cartão e no palco do celular (`atlas/jogo/mapinha.js`). Cada arquivo é gerado por
`atlas/tools/recortar-mapa.mjs`; não editar à mão.

## De onde vem o contorno

| Item | Valor |
|---|---|
| Dados | Natural Earth, terra na escala 1:50m (`land-50m.json`) |
| Pacote | world-atlas 2.0.2 (a mesma origem de `atlas/vendor/countries-110m.json`) |
| Endereço | https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-50m.json |
| Licença | Pacote world-atlas: ISC. Dados do Natural Earth: domínio público. |
| Bytes | 545534 |
| SHA-256 | `619477ff690c086885e45cb91707d783805561bd75ae8e437b7d4694b0204e0f` |
| Baixado em | 2026-12-16 |

O arquivo de origem fica no cache das fontes (`atlas/data/cache/natural-earth/land-50m.json`), fora do git.

## Os recortes

| Arquivo | O que mostra | Caixa (oeste, sul, leste, norte) | Bytes | SHA-256 |
|---|---|---|---|---|
| `malaca-singapura.json` | o estreito de Malaca e Singapura | 97.6, -1.6, 106, 5.7 | 8056 | `962f55976e55d22b447d4b5683757ed7171e8bf13a30d6484ab47d09e6e4bec5` |
| `malaca-desvios.json` | Malaca e os estreitos de Sunda e Lombok | 93, -13.5, 121, 10.5 | 39332 | `bf1f28d7e9b0601a344938a0ed29e8297716917af81f910bbc2bfd8f2baed634` |

Formato: `{ id, nome, caixa, fonte, terra }`, com `terra` como lista de anéis de `[lng, lat]` (3 casas). O desenho usa
a regra par-ímpar, então lagos continuam buracos. Cada arquivo tem no máximo 60 KB: quando passa, o contorno é
simplificado (Douglas-Peucker) com a menor tolerância que couber. Hoje os dois recortes usam o contorno inteiro, sem
simplificar. As caixas têm largura sobre altura perto de 1,15 (já com o cosseno da latitude do centro), a proporção
do palco do celular. O teste (`atlas/tools/testar-jogo-missoes.mjs`) confere que Sunda
e Lombok caem em água, entre dois pedaços de terra.

## Como regerar

```
node atlas/tools/recortar-mapa.mjs
```

Sem o arquivo no cache, a ferramenta baixa do endereço acima e confere o SHA-256; se não bater, para com erro e não
grava nada. Rodar de novo dá o mesmo resultado, byte a byte. Para um mapa novo, acrescentar a caixa na lista `MAPAS`
no começo da ferramenta e atualizar a tabela acima.
