# C-55 · Jogo: os personagens com roupa de época (jornada do dinheiro, unidade 1)

**Tipo:** desenho e geração de imagem. Só cria arquivos novos; não altera o tocador, as unidades, os dados nem a arte original.
**Branch:** `codex/c-55-roupas-de-epoca`
**Meta:** Jogo 2 (jornada do dinheiro).
**Ordem:** pode começar já. Não depende de nenhuma tarefa aberta.
**Depois desta:** o Claude põe as imagens nas cenas das lições (item `A-xx`, que só entra depois deste PR na `main`).

## Contexto

Em 2026-12-28 o dono pediu, no chat: "quero animacoes que estejam com nosso desgin, mas que sejam mais sofisticadas, podemos passar dps tarefas para o codex gerar os personagens com roupinhas tematicas, quando realizamos referencias historicas".

O jogo mudou em 2026-12-27 (caixa de pedidos, P-0054): Rumo e Lia saíram. Os personagens agora são cinco, desenhados pelo dono, e a primeira jornada é a do dinheiro. A unidade 1, "O que é dinheiro?", passa por lugares e épocas, e é para essas telas que as roupas servem.

Leia antes de começar:

- `docs/direcional.md`: para quem é o jogo e quem são os personagens.
- `personagens/LEIAME.md`: o estilo e a paleta de cada um. É a regra do traço.
- `personagens/capivara.png`, `tucano.png`, `cachorro.png`, `gato.png`, `unicornio.png` e `turma-reunida.png`: a arte original, que é a referência de cada geração.
- `design/visual-novo/LEIAME.md` e `design/visual-novo/telas/`: as cores das telas onde os personagens aparecem (a cena fica sobre laranja `#ef6a3a`; o fim, sobre amarelo `#fedd2c`).
- `atlas/lab/unidade/unidades/dinheiro-u1.json`: as telas da unidade (campos `fala` e `cena`), para ver o que cada época conta.

Quem é quem: Bia (capivara, a principal, quem explica), Tuca (tucano, quem dá o palpite errado), Cara (cachorra caramelo, aparece nas telas de mapa), Piter (gato, dá a dica) e Uni (unicórnio, aparece no fim).

## O que fazer

Gerar os personagens de corpo inteiro, de frente, na pose da arte original, vestidos com uma roupa simples do lugar e da época de cada lição. Geração só pelo gerador de imagens do próprio Codex (nunca por API nem por outro serviço).

O personagem continua sendo o mesmo: corpo, rosto, cores, proporção e pose iguais aos da arte original. Bia, Tuca e Uni ficam em pé; Cara e Piter ficam sentados, como foram desenhados. Muda só a roupa e, se a época pedir, um objeto na mão ou ao lado.

O lenço azul com o nó amarelo e os sapatos azuis são a marca da turma: **quem os tem na arte original continua com eles, à vista**, por cima ou junto da roupa. Quem não tem não ganha: o Piter não usa lenço nem sapato, e a Cara usa lenço e não usa sapato. A roupa da Uni (o macacão rosa) pode dar lugar à roupa de época.

A tarefa tem dois lotes, nesta ordem. Abra o PR em rascunho com o lote 1 e vá acrescentando. Se o limite do plano acabar no meio, o que está pronto vale, desde que o relatório diga o que falta.

### Lote 1. Bia e Tuca nas cinco épocas da unidade 1

São os dois que falam em quase todas as telas. Dez imagens:

| Época e lugar | O que a lição conta | Arquivos |
|---|---|---|
| Mesopotâmia, onde hoje é o Iraque, mais de 4 mil anos atrás | Cevada e metal precioso pagam compras; a compra de um terreno fica registrada num tablete de argila | `bia-mesopotamia.png`, `tuca-mesopotamia.png` |
| Lídia, onde hoje é a Turquia, por volta de 650 antes de Cristo | Provavelmente as primeiras moedas, com um selo que dispensava a balança | `bia-lidia.png`, `tuca-lidia.png` |
| Atenas, Grécia antiga, tempo de Sólon | Dívidas canceladas | `bia-atenas.png`, `tuca-atenas.png` |
| Rio de Janeiro, por volta de 1808 | Falta moeda de metal; nasce o Banco do Brasil, que em 1810 emite os primeiros bilhetes de papel | `bia-rio-1808.png`, `tuca-rio-1808.png` |
| Alemanha, 1923 | O dinheiro perde valor depressa | `bia-alemanha-1923.png`, `tuca-alemanha-1923.png` |

Objeto, só um por imagem e só onde ajuda a contar: um feixe de cevada ou um tablete de argila com marcas em cunha que não formem letra nem número (Mesopotâmia), uma moeda (Lídia), um maço de notas lisas, sem valor nem escrita (Alemanha). Em Atenas e no Rio, sem objeto.

### Lote 2. Cara, Piter e Uni, uma roupa cada

Para a turma aparecer junta numa cena de época. Três imagens, cada um na época que o Codex achar que cai melhor no personagem, sem repetir época entre os três. Cara e Piter continuam sentados, e a roupa se ajusta a isso (uma capa, um chapéu, um manto): `cara-<epoca>.png`, `piter-<epoca>.png`, `uni-<epoca>.png`, com os mesmos nomes de época do lote 1 (`mesopotamia`, `lidia`, `atenas`, `rio-1808`, `alemanha-1923`).

### De onde vem cada roupa

A regra do projeto é não inventar: a roupa é desenho simplificado, mas parte de uma referência pública. Para cada época, abra pelo menos uma página de museu, de acervo público ou de enciclopédia que mostre ou descreva a roupa comum daquele lugar e tempo, e registre no relatório o endereço, a data da leitura, o que a página mostra e o que você aproveitou (a peça, o corte, a cor). Diga também o que é liberdade de desenho.

Se não achar referência para uma época, não gere essa roupa: diga no relatório.

### Formato

- PNG com fundo transparente, 1024 × 1024, o personagem inteiro de frente, na pose da arte original, centralizado e apoiado numa linha de chão (diga no relatório a que altura ela fica, em porcentagem).
- Mesma altura de personagem e mesma linha de chão em todas as imagens de um mesmo personagem, para a troca de roupa não fazer o corpo pular. O chapéu pode passar da altura; o corpo, não.
- Para cada imagem, por script, a versão reduzida `-360.png` (360 × 360).
- Nada de SVG: no celular do dono (Samsung Internet) o SVG sai com a cor errada.

### Prancha para o dono olhar

`codex/entregas/C-55-prancha.md`, curta, para ler no celular, com as imagens montadas por script (não geradas):

- `C-55-tira-bia.png` e `C-55-tira-tuca.png`: a arte original de frente e as cinco roupas, lado a lado, a 200 px de altura, sobre o laranja `#ef6a3a`.
- `C-55-tira-turma.png`: Cara, Piter e Uni, original e roupa, no mesmo molde.

## Regras desta tarefa

- Estilo de `personagens/LEIAME.md`: cor chapada, sem linha preta em volta, sombra num tom mais escuro da própria cor. A roupa segue o mesmo estilo e usa poucas cores, que não briguem com o laranja nem com o amarelo das telas.
- Nada de uniforme militar, arma, armadura, coroa de rei, símbolo político ou religioso, bandeira ou brasão. Roupa de gente comum da época: quem planta, quem vende, quem compra.
- Nada que lembre pessoa real, de hoje ou da história (Sólon e D. João incluídos): os personagens não fazem o papel de ninguém.
- Sem caricatura de povo e sem fantasia genérica de "Oriente" na Mesopotâmia e na Lídia. A cor do personagem não muda para sugerir origem.
- No Rio de 1808, roupa de comerciante ou de morador livre da cidade. Nada de corrente, de marca de escravidão nem de fantasia de carnaval. Na Alemanha de 1923, roupa civil de rua (casaco, boné ou chapéu), sem braçadeira nem símbolo de partido.
- Sem texto, número, letra ou marca dentro da imagem, nem na moeda, nem nas notas. No tablete, só marcas em cunha que não formem letra nem número.
- Sem traço, personagem ou roupa reconhecível de obra de terceiros.
- Limites de peso: cada PNG de 1024 px abaixo de 400 kB; cada `-360.png` abaixo de 80 kB. Confira dimensões, transparência (os quatro cantos com alfa 0) e peso por script, e ponha a tabela no relatório.
- Nada de gasto: sem chave de API, sem crédito extra, sem serviço pago. Se o gerador do plano não conseguir manter o personagem igual à arte original, entregue o que ficou bom, deixe o PR em rascunho e diga o que falta. Imagem fraca não entra só para completar a lista.
- Não refaça imagem que já está na branch.
- Não mexa em `personagens/`, em `design/` nem em nenhum arquivo que já existe em `atlas/`. A ligação da arte com o tocador é do Claude.

## Arquivos que você pode criar ou alterar

- Novos, em `atlas/lab/unidade/arte/epoca/`: as imagens dos dois lotes, com os nomes desta tarefa, e um `LEIAME.md` dizendo o que é cada arquivo, as dimensões e a linha dos pés.
- `codex/entregas/C-55-prancha.md` e as três tiras.
- `codex/entregas/C-55-conferir.mjs` (dimensões, transparência e peso) e `codex/entregas/C-55-montar.mjs` ou equivalente (reduções e tiras; diga no relatório com que ferramenta rodou).
- `codex/entregas/C-55-relatorio.md`.

## O que entregar no relatório

- A lista dos arquivos com dimensões e peso em kB, saída do script, lote por lote.
- O pedido (prompt) usado em cada imagem e quantas tentativas cada uma levou.
- A referência pública de cada roupa: endereço, data da leitura, o que mostra, o que foi aproveitado e o que é liberdade de desenho.
- Onde o personagem mudou em relação à arte original (cor, proporção, rosto, lenço), dito com franqueza, imagem por imagem.
- O que ficou de fora e por quê.

## Pronto quando

- [ ] Lote 1: as dez imagens de Bia e Tuca existem, em 1024 px e em 360 px, com fundo transparente, e o personagem é reconhecível como o da arte original em cada uma; ou o relatório diz quais não deram, e o PR fica em rascunho.
- [ ] Lote 2: as três imagens de Cara, Piter e Uni existem, sem repetir época, ou o relatório diz quais não deram.
- [ ] O lenço azul com o nó amarelo e os sapatos azuis aparecem em todos os que os têm na arte original; a pose é a da arte original (Cara e Piter sentados).
- [ ] As imagens de um mesmo personagem têm a mesma altura de corpo e a mesma linha de chão, e o relatório diz onde ela fica.
- [ ] Cada roupa tem a sua referência pública no relatório, com endereço e data da leitura.
- [ ] `atlas/lab/unidade/arte/epoca/LEIAME.md` existe, e o relatório traz os pedidos usados, as tentativas e o que mudou em relação à arte original.
- [ ] Nenhuma imagem tem texto, número, marca, bandeira, arma, uniforme militar, símbolo político ou religioso, nem lembra pessoa real.
- [ ] `node codex/entregas/C-55-conferir.mjs` termina com "OK: nenhum erro".
- [ ] `codex/entregas/C-55-prancha.md` mostra as três tiras.
- [ ] `git diff --stat main` só mostra arquivos novos em `atlas/lab/unidade/arte/epoca/` e em `codex/entregas/` desta tarefa.
- [ ] `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] PR aberto com o título `C-55 · Jogo: os personagens com roupa de época`, no formato do `AGENTS.md`, e aviso na caixa de pedidos. Enquanto faltar lote, o PR fica em rascunho.
