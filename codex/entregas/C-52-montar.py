"""Recortes, miniaturas e prancha da C-52. Usar Python com Pillow."""
from pathlib import Path
from PIL import Image, ImageOps

saida = Path(__file__).resolve().parent
arte = saida.parents[1] / "atlas/lab/unidade/arte"
filtro = Image.Resampling.LANCZOS
fundos = ["cais-vazio", "refinaria", "patio-caminhoes"]

for nome in fundos:
    with Image.open(arte / f"{nome}.webp") as cena:
        recorte = ImageOps.fit(cena, (750, 680), method=filtro)
        recorte.save(arte / f"{nome}-celular.webp", quality=93, method=6)
