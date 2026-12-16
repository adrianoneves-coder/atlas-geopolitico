# C-37 · Jogo: versões leves das imagens do Rumo

Preparei cinco versões em PNG de 128 × 128 px para os retratos de 48 e 64 px. O conjunto passou de 1.266.565 para 120.549 bytes, uma redução de 90,5%. Cada arquivo ficou abaixo de 30.000 bytes e preserva pixels transparentes, semitransparentes e opacos.

| Arquivo | Dimensões | Bytes da versão leve | Bytes do original |
| --- | --- | ---: | ---: |
| `guia-neutro-128.png` | 128 × 128 px | 23.744 | 247.881 |
| `guia-pensando-128.png` | 128 × 128 px | 23.417 | 247.667 |
| `guia-certo-128.png` | 128 × 128 px | 24.146 | 251.381 |
| `guia-errado-128.png` | 128 × 128 px | 25.369 | 265.801 |
| `guia-comemora-128.png` | 128 × 128 px | 23.873 | 253.835 |

## Como reproduzir

Na raiz do repositório, execute este trecho com Python e Pillow 11.3.0. A conversão usa RGBA, filtro Lanczos e compactação PNG com `optimize=True`.

```python
from pathlib import Path
from PIL import Image

pasta = Path("atlas/jogo/img")
for pose in ("neutro", "pensando", "certo", "errado", "comemora"):
    with Image.open(pasta / f"guia-{pose}.png") as original:
        leve = original.convert("RGBA").resize((128, 128), Image.Resampling.LANCZOS)
        leve.save(pasta / f"guia-{pose}-128.png", format="PNG", optimize=True)
```

## Conferência

Comparei cada par lado a lado a 48 e 64 px, sobre o fundo escuro dos cartões (`#0d111a`) e um fundo claro (`#eeeeee`). O contorno do bico e o brilho do olho nas poses em que está aberto continuaram legíveis. A comparação não mostrou halo claro nem serrilhado novo no contorno. Também conferi dimensões, tamanho e canal alfa de cada arquivo.

No Chrome, o jogo e o Atlas abriram com o globo visível e sem erros de console em 375 × 812 e 1280 × 720. O navegador decodificou os cinco PNGs nos dois tamanhos de tela.

`node atlas/tools/check-data.mjs` terminou com “OK: nenhum erro”. O aviso foi da ausência do cache usado para comparar a cobertura com a última coleta. O diff acrescenta os cinco PNGs e este relatório. A troca das imagens no jogo fica para a tarefa de integração.
