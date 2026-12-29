"""Redimensiona PNGs transparentes e monta as tiras de comparação da C-55."""
import sys
from pathlib import Path

from PIL import Image

ENTREGAS = Path(__file__).resolve().parent
RAIZ = ENTREGAS.parents[1]
ARTE = RAIZ / "atlas/lab/unidade/arte/epoca"
ORIGINAL = dict(bia="capivara", tuca="tucano", cara="cachorro", piter="gato", uni="unicornio")
EPOCAS = ("mesopotamia", "lidia", "atenas", "rio-1808", "alemanha-1923")
TURMA = ("cara-lidia", "piter-alemanha-1923", "uni-atenas")
ALTURA = 920
BASE = 972


def normalizar(imagem):
    # Ignora ruído quase transparente ao medir o corpo, inclusive sobrancelhas.
    alfa = imagem.getchannel("A")
    caixa = alfa.point(lambda a: 255 if a >= 128 else 0).getbbox()
    figura = imagem.crop(caixa)
    largura = round(figura.width * ALTURA / figura.height)
    figura = figura.resize((largura, ALTURA), Image.Resampling.LANCZOS)
    tela = Image.new("RGBA", (1024, 1024))
    tela.paste(figura, ((1024 - largura) // 2, BASE - ALTURA))
    return tela


def salvar(imagem, arquivo):
    # Paleta curta para as áreas chapadas. Mantém o alfa separado da cor.
    rgb = imagem.convert("RGB")
    paleta = rgb.quantize(colors=72)
    comuns = bytes.fromhex("3c7fb6 5296cc 2f6797 fedd2c d58139 ba6c3c a2592e 19191b 363837 ede8e2 f8a300 e08b00 7bc4f7 ffffff")
    paleta.putpalette(bytes(paleta.getpalette()[:72 * 3]) + comuns)
    cores = rgb.quantize(palette=paleta, dither=Image.Dither.NONE)
    saida = cores.convert("RGB")
    saida.putalpha(imagem.getchannel("A").point(lambda a: 0 if a < 16 else 255 if a > 239 else a))
    saida.save(arquivo, optimize=True)


def frente(nome):
    with Image.open(RAIZ / "personagens" / (ORIGINAL[nome] + ".png")) as base:
        # A primeira vista termina antes de 1/3 da folha.
        return normalizar(base.convert("RGBA").crop((0, 0, base.width // 3, base.height)))


def tira(nome, lista):
    imagens = []
    for item in lista:
        if item in ORIGINAL:
            imagens.append(frente(item))
        else:
            caminho = ARTE / (item + ".png")
            if not caminho.exists():
                return
            with Image.open(caminho) as arte:
                imagens.append(arte.convert("RGBA"))
    lado = round(200 * 1024 / ALTURA)
    faixa = Image.new("RGB", (lado * len(imagens), lado), "#ef6a3a")
    for i, imagem in enumerate(imagens):
        quadro = imagem.resize((lado, lado), Image.Resampling.LANCZOS)
        faixa.paste(quadro, (i * lado, 0), quadro)
    faixa.save(ENTREGAS / f"C-55-tira-{nome}.png", optimize=True)


if __name__ == "__main__":
    ARTE.mkdir(parents=True, exist_ok=True)
    nomes = [f"{quem}-{epoca}" for quem in ("bia", "tuca") for epoca in EPOCAS]
    for par in sys.argv[1:]:
        nome, fonte = par.split("=", 1)
        if nome not in [*nomes, *TURMA]:
            raise ValueError(nome)
        with Image.open(fonte) as original:
            salvar(normalizar(original.convert("RGBA")), ARTE / (nome + ".png"))
    for nome in [*nomes, *TURMA]:
        arquivo = ARTE / (nome + ".png")
        if arquivo.exists():
            with Image.open(arquivo) as arte:
                menor = arte.resize((360, 360), Image.Resampling.LANCZOS)
                salvar(menor, ARTE / (nome + "-360.png"))
    for quem in ("bia", "tuca"):
        tira(quem, [quem] + [f"{quem}-{epoca}" for epoca in EPOCAS])
    tira("turma", [item for nome in TURMA for item in (nome.split("-")[0], nome)])
