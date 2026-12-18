"""Reduções e composição da C-48. Python 3 com Pillow já disponível."""
from pathlib import Path
from PIL import Image, ImageOps
import argparse

ENTREGAS = Path(__file__).resolve().parent
RAIZ = ENTREGAS.parent.parent
ARTE = RAIZ / "atlas/lab/unidade/arte"
GUIAS = RAIZ / "atlas/jogo/img"
LIA = ["neutra", "atenta", "investigando", "preocupada", "satisfeita"]
BUSTOS = [f"lia-{nome}" for nome in LIA] + ["rumo-palpite"]
RUMO = ["neutro", "pensando", "certo", "errado", "comemora"]
FILTRO = Image.Resampling.LANCZOS


def salvar_webp(imagem, destino):
    imagem.convert("RGB").save(destino, quality=92, method=6)


def ajustar_personagem(origem, tamanho, altura_util):
    imagem = Image.open(origem).convert("RGBA")
    caixa = imagem.getchannel("A").getbbox()
    if caixa is None:
        raise ValueError(f"Imagem transparente demais: {origem}")
    imagem = imagem.crop(caixa)
    largura = round(imagem.width * altura_util / imagem.height)
    if largura > tamanho[0] - 24:
        largura = tamanho[0] - 24
        altura_util = round(imagem.height * largura / imagem.width)
    imagem = imagem.resize((largura, altura_util), FILTRO)
    quadro = Image.new("RGBA", tamanho)
    quadro.alpha_composite(imagem, ((tamanho[0] - largura) // 2, tamanho[1] - altura_util - 12))
    return quadro


def exportar_originais(fontes):
    ARTE.mkdir(parents=True, exist_ok=True)
    for nome, origem in fontes:
        if nome in BUSTOS:
            ajustar_personagem(origem, (512, 512), 480).save(ARTE / f"{nome}.png", optimize=True)
        elif nome in ("lia-corpo", "rumo-corpo"):
            altura = 720 if nome == "lia-corpo" else 468
            ajustar_personagem(origem, (512, 768), altura).save(ARTE / f"{nome}.png", optimize=True)
        elif nome == "porto":
            imagem = ImageOps.fit(Image.open(origem), (1280, 960), FILTRO)
            salvar_webp(imagem, ARTE / "porto.webp")
        else:
            raise ValueError(f"Nome inválido: {nome}")


def derivados():
    for nome in BUSTOS:
        imagem = Image.open(ARTE / f"{nome}.png").convert("RGBA")
        imagem.resize((128, 128), FILTRO).save(ARTE / f"{nome}-128.png", optimize=True)

    porto = Image.open(ARTE / "porto.webp").convert("RGB")
    celular = ImageOps.fit(porto, (750, 680), FILTRO)
    salvar_webp(celular, ARTE / "porto-celular.webp")
    celular = Image.open(ARTE / "porto-celular.webp").convert("RGBA")

    # Mesma escala dos dois arquivos e linha de chão comum a 78% da altura.
    # O quadro de corpo inteiro tem 768 px; aqui vale aproximadamente 390 px.
    linha = 530
    altura_quadro = 390
    for nome, centro in [("lia-corpo", 300), ("rumo-corpo", 500)]:
        imagem = Image.open(ARTE / f"{nome}.png").convert("RGBA")
        imagem = imagem.resize((260, altura_quadro), FILTRO)
        base = imagem.getchannel("A").getbbox()[3]
        celular.alpha_composite(imagem, (centro - imagem.width // 2, linha - base))
    salvar_webp(celular, ENTREGAS / "C-48-montagem.webp")

    # Onze bustos em tamanho de exibição, em duas linhas para ler no celular.
    tira = Image.new("RGBA", (6 * 68, 2 * 68), "#0d111a")
    for linha, arquivos in enumerate([
        [ARTE / f"lia-{nome}-128.png" for nome in LIA],
        [GUIAS / f"guia-{nome}-128.png" for nome in RUMO] + [ARTE / "rumo-palpite-128.png"],
    ]):
        for coluna, arquivo in enumerate(arquivos):
            imagem = Image.open(arquivo).convert("RGBA").resize((68, 68), FILTRO)
            tira.alpha_composite(imagem, (coluna * 68, linha * 68))
    tira.save(ENTREGAS / "C-48-tira-68.png", optimize=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--origem", nargs=2, action="append", default=[], metavar=("NOME", "PNG"),
                        help="Exporta um original gerado antes de refazer os derivados.")
    parser.add_argument("--somente-originais", action="store_true",
                        help="Permite exportar originais aos poucos durante a geração.")
    args = parser.parse_args()
    exportar_originais(args.origem)
    if not args.somente_originais:
        derivados()
