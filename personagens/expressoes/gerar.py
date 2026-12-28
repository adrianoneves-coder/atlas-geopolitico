"""Gera as expressões da turma a partir da arte original (../<quem>.svg), mexendo só em olhos, sobrancelhas e boca.

Uso: python3 gerar.py   -> escreve <quem>-<expressao>.svg nesta pasta. Só usa a biblioteca padrão.
Os números de linha são a posição do <path> dentro do grupo "<quem>-frente", contando de 1.
"""
import re
from pathlib import Path

AQUI = Path(__file__).resolve().parent
# branco/pupila: (centro x, centro y, raio x, raio y) de cada olho; boca: (centro x, y do canto, meia largura)
TURMA = {
    'capivara': dict(pele='#d58139', traco='#19191b', olhos=[(303, 289.5, 9, 17.5), (363, 289.5, 9, 17.5)], branco=[9], pupilas=[10, 11],
                     sobrancelhas=8, boca=[14], pele_boca='#d58139', cor_boca='#5a2f1c', lingua='#e8837f', pos_boca=(333, 328, 11), esp=2.6),
    'tucano': dict(pele='#ede8e2', traco='#19191b', olhos=[(238.5, 880, 11.5, 20), (289, 880, 11.5, 20)], branco=[10], pupilas=[12, 13],
                   sobrancelhas=(14, 15), boca=[], esp=2.8),
    'unicornio': dict(pele='#f1e9f8', traco='#19191b', olhos=[(250.5, 1514.5, 7.7, 14.6), (286, 1514.5, 7.7, 14.6)], branco=[18], pupilas=[20, 21],
                      sobrancelhas=(22, 23), boca=[26], pele_boca='#f9abcb', cor_boca='#eb539b', lingua='#fdd7e6', pos_boca=(267, 1568, 13), esp=2.2),
    'cachorro': dict(pele='#f69836', traco='#19191b', olhos=[(218, 233.5, 17, 34.5), (297, 233.5, 17, 34.5)], branco=[10], pupilas=[15, 16],
                     sobrancelhas=9, boca=[18], pele_boca='#f6d89c', cor_boca='#5a2f1c', lingua='#e8837f', pos_boca=(259.5, 316, 25), esp=5, nariz=True),
    'gato': dict(pele='#19191b', traco='#ffffff', olhos=[(271, 244.5, 13, 23.5), (326, 244.5, 13, 23.5)], branco=[4], pupilas=[5, 6],
                 sobrancelhas=3, boca=[], esp=4),
}
EXPRESSOES = ('neutro', 'acertou', 'errou', 'pensando')


def partes(d):
    return re.findall(r'M[^M]*', d)


def caixa(d):
    n = [float(v) for v in re.findall(r'-?\d+(?:\.\d+)?', d)]
    return min(n[::2]), min(n[1::2]), max(n[::2]), max(n[1::2])


def centro(d):
    a, b, c, e = caixa(d)
    return (a + c) / 2, (b + e) / 2


def path(d, cor, extra=''):
    return f'<path fill="{cor}" fill-rule="evenodd" d="{d}"{extra}/>'


def desenhar(quem, exp):
    c = TURMA[quem]
    svg = (AQUI.parent / f'{quem}.svg').read_text()
    grupo = re.search(rf'<g id="{quem}-frente"[^>]*>(.*?)</g>', svg, re.S)
    linhas = re.findall(r'<path[^>]*/>', grupo.group(1))
    ds = [re.search(r' d="([^"]*)"', l).group(1) for l in linhas]
    cores = [re.search(r'fill="([^"]*)"', l).group(1) for l in linhas]
    if exp == 'neutro':
        return '\n'.join(linhas)

    sob = c['sobrancelhas']
    sobs = partes(ds[sob - 1]) if isinstance(sob, int) else [ds[i - 1] for i in sob]
    cor_sob = cores[(sob if isinstance(sob, int) else sob[0]) - 1]
    sobs.sort(key=lambda d: centro(d)[0])
    tirar = set(c['pupilas'] + c['boca'] + ([sob] if isinstance(sob, int) else list(sob)))
    fora, brancos = [], set(c['branco'])
    for i, l in enumerate(linhas, 1):
        if i in tirar:
            continue
        if i in brancos:
            # o nariz do cachorro tem um brilho no mesmo path dos olhos: esse fica
            if c.get('nariz'):
                fora.append(path(partes(ds[i - 1])[0], cores[i - 1]))
            continue
        fora.append(l)

    # rosto liso onde estavam os olhos e a boca
    base = [f'<ellipse cx="{x}" cy="{y}" rx="{rx + 1}" ry="{ry + 1}" fill="{c["pele"]}"/>' for x, y, rx, ry in c['olhos']]
    if quem in ('capivara', 'cachorro', 'unicornio'):
        base += [path(ds[i - 1], c['pele_boca'], f' stroke="{c["pele_boca"]}" stroke-width="{c["esp"]}"') for i in c['boca']]
    if quem in ('gato', 'tucano', 'unicornio'):  # nos outros dois a sobrancelha flutua acima da cabeça
        base += [path(d, c['pele'], f' stroke="{c["pele"]}" stroke-width="1.2"') for d in sobs]

    e = c['esp']
    linha = f'fill="none" stroke-width="{e}" stroke-linecap="round" stroke-linejoin="round"'
    olhos, bocas, sobr = [], [], []
    if exp == 'acertou':
        for x, y, rx, ry in c['olhos']:
            w = rx * 1.08
            olhos.append(f'<path {linha.replace(str(e), str(round(e * 1.5, 1)), 1)} stroke="{c["traco"]}" d="M{x - w:.1f} {y + ry * .22:.1f}Q{x} {y - ry * .95:.1f} {x + w:.1f} {y + ry * .22:.1f}"/>')
    else:
        # para onde olha: errou = para baixo; pensando = para cima e para o lado
        mx, my = (0, .62) if exp == 'errou' else (.72, -.78)
        for (x, y, rx, ry), i in zip(c['olhos'], c['pupilas']):
            olhos.append(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#ffffff"/>')
            a, b, f, g = caixa(partes(ds[i - 1])[0])
            dx = x + mx * (rx - (f - a) / 2) - (a + f) / 2
            dy = y + my * (ry - (g - b) / 2) - (b + g) / 2
            olhos.append(path(ds[i - 1], '#19191b', f' transform="translate({dx:.2f} {dy:.2f})"'))
        if exp == 'errou':
            # pálpebra caída para fora
            for k, (x, y, rx, ry) in enumerate(c['olhos']):
                s = -1 if k == 0 else 1  # lado de fora
                olhos.append(f'<path fill="{c["pele"]}" d="M{x - s * (rx + 1.2):.1f} {y - ry * .82:.1f}L{x + s * (rx + 1.2):.1f} {y - ry * .3:.1f}V{y - ry - 1.5:.1f}H{x - s * (rx + 1.2):.1f}Z"/>')

    alt = c['olhos'][0][3]
    # quanto a sobrancelha sobe e desce: a da Tuca não pode entrar no preto da cabeça; a da Bia e a da Cara não encostam nela
    sobe, alta, desce, giro = {'tucano': (.02, .02, .34, 10), 'capivara': (.16, .3, -.06, 6), 'cachorro': (.12, .22, -.04, 6)}.get(quem, (.16, .3, .14, 14))
    for k, d in enumerate(sobs):
        x, y = centro(d)
        fora_ = -1 if k == 0 else 1
        if exp == 'acertou':
            t = f'translate(0 {-alt * sobe:.1f})'
        elif exp == 'errou':
            t = f'translate(0 {alt * .06:.1f}) rotate({fora_ * 20} {x:.1f} {y:.1f})'
        else:
            t = f'translate(0 {-alt * alta:.1f})' if k == 1 else f'translate(0 {alt * desce:.1f}) rotate({giro} {x:.1f} {y:.1f})'
        sobr.append(path(d, cor_sob, f' transform="{t}"'))

    if c['boca']:
        x, y, w = c['pos_boca']
        if exp == 'acertou':
            bocas.append(f'<path fill="{c["cor_boca"]}" stroke="{c["cor_boca"]}" stroke-width="{e}" stroke-linejoin="round" d="M{x - w} {y}Q{x} {y + w * .22:.1f} {x + w} {y}Q{x + w * .86:.1f} {y + w * 1.02:.1f} {x} {y + w * 1.02:.1f}Q{x - w * .86:.1f} {y + w * 1.02:.1f} {x - w} {y}Z"/>')
            bocas.append(f'<ellipse cx="{x}" cy="{y + w * .8:.1f}" rx="{w * .46:.1f}" ry="{w * .2:.1f}" fill="{c["lingua"]}"/>')
        elif exp == 'errou':
            bocas.append(f'<path {linha} stroke="{c["cor_boca"]}" d="M{x - w * .62:.1f} {y + w * .62:.1f}Q{x} {y + w * .02:.1f} {x + w * .62:.1f} {y + w * .62:.1f}"/>')
        else:
            bocas.append(f'<path {linha} stroke="{c["cor_boca"]}" d="M{x - w * .3:.1f} {y + w * .46:.1f}Q{x + w * .2:.1f} {y + w * .5:.1f} {x + w * .62:.1f} {y + w * .18:.1f}"/>')

    # os cílios ficam por cima dos olhos
    cilios = {'capivara': [17, 18], 'tucano': [16, 17], 'unicornio': [27, 28], 'cachorro': [25, 26], 'gato': []}[quem]
    fc = [linhas[i - 1] for i in cilios]
    fora = [l for l in fora if l not in fc]
    if quem == 'cachorro':  # o nariz e o brilho dele também
        nz = [linhas[16], path(partes(ds[9])[0], '#ffffff')]
        fora = [l for l in fora if l not in nz]
        fc += nz[:1] + nz[1:]
    return '\n'.join(fora + base + olhos + fc + sobr + bocas)


def main():
    for quem, c in TURMA.items():
        svg = (AQUI.parent / f'{quem}.svg').read_text()
        corpo = re.search(rf'<g id="{quem}-frente"[^>]*>(.*?)</g>', svg, re.S).group(1)
        cx = [caixa(d) for d in re.findall(r' d="([^"]*)"', corpo)]
        x0, y0, x1, y1 = min(b[0] for b in cx), min(b[1] for b in cx), max(b[2] for b in cx), max(b[3] for b in cx)
        folga = (y1 - y0) * .03  # espaço para a sobrancelha subir; igual nas quatro, para trocar sem pular
        vb = f'{x0 - 2:.1f} {y0 - folga:.1f} {x1 - x0 + 4:.1f} {y1 - y0 + folga + 2:.1f}'
        for exp in EXPRESSOES:
            (AQUI / f'{quem}-{exp}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><g id="{quem}-{exp}">\n{desenhar(quem, exp)}\n</g></svg>\n')


if __name__ == '__main__':
    main()
