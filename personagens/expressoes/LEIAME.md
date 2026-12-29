# Expressões

Os cinco personagens de frente, cada um em quatro rostos: `neutro`, `acertou`, `errou` e `pensando`. São desenho derivado da arte do dono (`../<quem>.svg`): só mudam olhos, sobrancelhas e boca. O `neutro` é a arte original, sem mudança.

![Rostos](rostos.png)

| Arquivo | O que é |
|---|---|
| `<quem>-<expressao>.svg` e `.png` | Um personagem por arquivo, fundo transparente. O PNG tem 900 px de altura. |
| `folha.png` | Os vinte, de corpo inteiro. |
| `rostos.png` | Os vinte rostos de perto, na ordem neutro, acertou, errou, pensando. |
| `gerar.py` | Gera os SVG a partir da arte original. Se a arte mudar, os números de cada personagem no começo do arquivo precisam ser conferidos. |

## Como usar

- As quatro imagens de um personagem têm o mesmo tamanho e a mesma posição: dá para trocar uma pela outra sem o corpo pular.
- No jogo, usar o PNG (há celular que mostra o SVG com a cor errada).
- `acertou` na folha verde, `errou` na folha de erro, `pensando` enquanto a pessoa escolhe a resposta.
- A Tuca e o Piter não têm boca na arte original e continuam sem: neles a expressão está nos olhos e nas sobrancelhas. Em tamanho pequeno, mostrar da cintura para cima.

## Cores acrescentadas

Língua da Bia e da Cara `#e8837f`; língua da Uni `#fdd7e6`. O resto é a paleta de `../LEIAME.md`.
