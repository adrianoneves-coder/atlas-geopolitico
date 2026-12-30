# Laboratório: o catálogo

A página do laboratório (`index.html`, `catalogo.css`, `catalogo.js`) mostra o que está em `catalogo.json`: cada unidade, parte, tela, cena animada, protótipo e imagem, com a situação e a frase do dono que a definiu. **Quem cria unidade, cena, tela ou imagem no laboratório põe a linha dela aqui, no mesmo PR.** O teste `atlas/lab/testar-catalogo.mjs` acusa o que faltar: rode antes de abrir o PR.

O formato das lições está em `unidade/LEIAME.md`.

## Registrar uma coisa nova

1. `node atlas/lab/testar-catalogo.mjs --faltam` escreve as linhas que faltam, com endereço e peso já preenchidos.
2. Revise o nome, o `grupo` e, na imagem, o `onde`. Cole em `itens`, junto das irmãs: a ordem do arquivo é a ordem da página.
3. Se for entrega para o dono ver, acrescente `"novo": { "data": "AAAA-MM-DD", "mudou": "uma linha" }`. Com isso ela aparece no alto, em "Para você avaliar".
4. Rode o teste sem `--faltam` e troque a versão (abaixo).

Arquivo de imagem que mudou de tamanho também reprova: atualize o `bytes`.

## A linha

```json
{ "id": "dinheiro-u1/l3", "tipo": "parte", "nome": "Lição 3: ...", "resumo": "Seis telas: ...",
  "endereco": "unidade/?u=dinheiro-u1&parte=l3", "situacao": "refazer",
  "frase": "achei essa lição ruim...", "data": "2026-12-29", "nota": "..." }
```

| Campo | O que é |
|---|---|
| `id` | único. Unidade: o nome do arquivo. Parte: `unidade/parte`. Cena: `cena/<nome em vinhetas.js>` |
| `tipo` | `unidade`, `parte` ou `tela` (área Jogo); `cena` ou `prototipo` (Animações); `imagem` ou `desenho` (Imagens) |
| `grupo` | unidade: `dinheiro`, `petroleo` ou `antigo`. Tela: `telas` ou `antigo`. Imagem e desenho: `turma`, `epoca`, `desenhos`, `cenarios`, `fotos` ou `rumo-lia` (os títulos estão em `GRUPOS_DE_IMAGEM`, em `catalogo.js`; grupo novo aparece no fim, com o próprio nome) |
| `nome`, `resumo` | o que o dono lê, em português simples |
| `endereco` | a partir desta pasta. Cena: `#cena/<nome>`. Desenho que não é publicado no site: o endereço do arquivo no GitHub, na `main` |
| `arquivos` | só na imagem: `[{ "arquivo", "bytes" }]`, a versão leve primeiro |
| `onde` | na imagem e no desenho: onde é usado. Nas cenas e nas fotos a página descobre sozinha, lendo as unidades |
| `situacao`, `frase`, `data`, `via` | ver abaixo. `via` só quando a frase chegou por relato: `"relato da sessão de design"` |
| `nota` | opcional: o que mais ele disse, ou o que mudou depois da frase |
| `novo` | opcional: a entrega que espera a avaliação dele |

As datas ficam em AAAA-MM-DD, também dentro dos textos; a página mostra em dia/mês/ano. `avisos` (no alto do arquivo) põe uma frase a mais no começo de uma área.

## Situações

**Só a palavra do dono muda uma situação.** A `frase` é a que ele escreveu, sem corrigir, com o dia.

| Situação | Quando |
|---|---|
| `aprovado` | ele aprovou |
| `em avaliação` | ele já comentou, mas não decidiu, ou a coisa mudou depois do comentário e ele ainda não viu |
| `refazer` | ele disse que está ruim, e a coisa continua no ar |
| `sem avaliação` | nenhuma frase dele sobre ela. Não leva `frase`; comentário sobre outra coisa vizinha vai em `nota` |
| `aposentado` | ele decidiu não usar mais. Fica recolhido no fim, e continua abrindo pelo endereço |

Nada se apaga por estar aposentado: tirar arquivo do repositório é decisão do dono, item por item.

## O retorno do dono

Em cada cartão ele marca "Aprovo", "Não serve" ou "Ver depois" e escreve uma nota. Fica no aparelho dele (chave `atlas-lab-catalogo`), e "Copiar retorno" monta o texto para colar no chat, com o `id` de cada linha:

```
dinheiro-u1/l2 · Dinheiro, unidade 1 · Lição 2: Do grão ao número na tela
[Aprovo] gostei das moedas
```

Quem recebe registra no catálogo: troca a `situacao`, põe a `frase` e a `data` e tira o `novo`. "Não serve" vira `refazer` ou `aposentado`, conforme a nota dele; se ela não disser, pergunte. Quando a linha muda, a marcação que ele já copiou some sozinha do aparelho. Sem `localStorage`, tudo funciona, mas a marcação só dura até ele fechar a página.

Para anotar tela por tela, jogando, o caminho é o modo de revisão (`unidade/LEIAME.md`).

## A galeria de animações

Cada cena é a do tocador (`unidade/vinhetas.js`), com os textos da primeira tela que a usa, dentro de um shadow root com o `unidade.css`: mudou lá, muda aqui. `./#cena/<nome>` abre direto numa cena. Só existe na página a cena que aparece na janela, e no máximo quatro se mexem ao mesmo tempo.

## Versão

A página mostra a versão dela e a repete ao buscar o catálogo, as unidades e os arquivos do tocador. Trocar o `v` e o texto "versão ..." em `index.html` quando mudar qualquer um deles: `catalogo.*`, uma unidade, `nucleo.js`, `pecas.js`, `vinhetas.js` ou `unidade.css`.
