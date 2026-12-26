"""Recortes, miniaturas e prancha da C-52. Usar Python com Pillow."""
from pathlib import Path
from PIL import Image, ImageOps, ImageFilter, ImageDraw
from shutil import copyfile
import sys

saida = Path(__file__).resolve().parent
arte = saida.parents[1] / "atlas/lab/unidade/arte"
filtro = Image.Resampling.LANCZOS
fundos = ["cais-vazio", "refinaria", "patio-caminhoes"]

for nome in fundos:
    with Image.open(arte / f"{nome}.webp") as cena:
        recorte = ImageOps.fit(cena, (750, 680), method=filtro)
        recorte.save(arte / f"{nome}-celular.webp", quality=93, method=6)

def abrir(nome):
    return Image.open(arte / f"{nome}.png").convert("RGBA")


def reduzir(nomes):
    for nome in nomes:
        abrir(nome).resize((128, 128), filtro).save(arte / f"{nome}-128.png", optimize=True)


reduzir(["rumo-apontando", "rumo-surpreso"])

def colocar(cena, nome, x, y, largura, espelhar=False):
    """Alinha a base visível à linha y depois da redução."""
    peca = abrir(nome)
    if espelhar:
        peca = ImageOps.mirror(peca)
    altura = round(peca.height * largura / peca.width)
    peca = peca.resize((largura, altura), filtro)
    pe = peca.getchannel("A").point(lambda a: 255 if a > 80 else 0).getbbox()[3]
    cena.alpha_composite(peca, (x - largura // 2, y - pe))


def montar(fundo, nome, lia, rumo, pecas):
    cena = Image.open(arte / f"{fundo}-celular.webp").convert("RGBA")
    for peca in pecas:
        colocar(cena, *peca)
    colocar(cena, "lia-corpo-" + lia, 300, 530, 260)
    colocar(cena, "rumo-corpo-" + rumo, 500, 530, 260)
    cena.convert("RGB").save(saida / f"C-52-montagem-{nome}.webp", quality=94, method=6)


montar("cais-vazio", "cais", "sinalizando", "apontando", [
    ("navio-tanque-b", 135, 347, 270),
    ("navio-tanque-a", 615, 313, 270, True),
])
montar("refinaria", "refinaria", "apontando", "pensando", [
    ("caminhao-tanque", 645, 449, 210),
])
montar("patio-caminhoes", "patio", "anotando", "surpreso", [
    ("caminhao-tanque", 113, 449, 210),
    ("caminhao-tanque", 645, 449, 210),
])


def tira(linhas, largura, altura, nome):
    tela = Image.new("RGBA", (max(map(len, linhas)) * largura, len(linhas) * altura), "#0d111a")
    for i, linha in enumerate(linhas):
        for j, arquivo in enumerate(linha):
            tela.alpha_composite(abrir(arquivo).resize((largura, altura), filtro),
                                 (j * largura, i * altura))
    tela.save(saida / f"C-52-tira-{nome}.png", optimize=True)


tira([
    ["lia-corpo", "lia-corpo-apontando", "lia-corpo-sinalizando",
     "lia-corpo-anotando", "lia-corpo-preocupada", "lia-corpo-comemorando"],
    ["rumo-corpo", "rumo-corpo-apontando", "rumo-corpo-surpreso",
     "rumo-corpo-pensando", "rumo-corpo-comemorando"],
], 80, 120, "poses")


# Os seis originais de edição são opcionais. A prancha usa os PNG finais do projeto.
def registrar(pasta):
    bases = [
        (arte / "lia-neutra.png", "lia-neutra", "lia-neutra-pisca"),
        (guias / "guia-neutro.png", "rumo-neutro", "rumo-neutro-pisca"),
        (arte / "lia-satisfeita.png", "lia-acerto-2", "lia-acerto-1"),
        (guias / "guia-certo.png", "rumo-acerto-2", "rumo-acerto-1"),
        (arte / "lia-preocupada.png", "lia-erro-1", "lia-erro-2"),
        (guias / "guia-errado.png", "rumo-erro-1", "rumo-erro-2"),
    ]
    regioes = [
        (212, 106, 304, 161), (170, 88, 260, 158),
        (184, 81, 278, 164), (168, 70, 267, 155),
        (246, 104, 331, 172), (183, 74, 284, 180),
    ]
    for (origem, nome, novo), caixa in zip(bases, regioes):
        if nome != "lia-neutra":
            copyfile(origem, arte / f"{nome}.png")
        base = abrir(nome)
        olho = Image.open(pasta / f"{novo}.png").convert("RGBA").resize(base.size, filtro)
        x, y, direita, baixo = caixa
        mascara = Image.new("L", (direita - x, baixo - y))
        ImageDraw.Draw(mascara).rounded_rectangle(
            (3, 3, mascara.width - 4, mascara.height - 4), radius=10, fill=255)
        mascara = mascara.filter(ImageFilter.GaussianBlur(1.6))
        base.paste(olho.crop(caixa), caixa, mascara)
        base.save(arte / f"{novo}.png", optimize=True)

guias = saida.parents[1] / "atlas/jogo/img"
if len(sys.argv) == 2:
    registrar(Path(sys.argv[1]))

duplas = [
    ["lia-neutra", "lia-neutra-pisca", "rumo-neutro", "rumo-neutro-pisca"],
    ["lia-acerto-1", "lia-acerto-2", "rumo-acerto-1", "rumo-acerto-2"],
    ["lia-erro-1", "lia-erro-2", "rumo-erro-1", "rumo-erro-2"],
]
reduzir([nome for linha in duplas for nome in linha if nome != "lia-neutra"])
tira([[nome + "-128" for nome in linha] for linha in duplas], 68, 68, "quadros")
