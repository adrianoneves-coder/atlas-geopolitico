# C-53 · Jogo: arte da tela inicial da trilha e identidade do aplicativo

**Tipo:** desenho e geração de imagem. Só cria arquivos novos; não altera o tocador, a trilha, as unidades nem os dados.
**Branch:** `codex/c-53-arte-da-trilha-e-identidade`
**Meta:** Jogo, etapa 2 (o formato do jogo).
**Ordem:** depois do lote 1 da C-52 (cenários e navios), que a cena da unidade 1 usa primeiro. Não depende de nenhuma outra tarefa.
**Depois desta:** o Claude põe a arte na tela da trilha (item `A-xx`, que só entra depois deste PR na `main`).

## Contexto

Em 2026-12-23 o dono pediu: "quero acorda com uma aplicação funcional" e, sobre você: "ele tem que entregar imagens, desegins" e "codex é pika em jogo, animação. motion desegin tbm".

O jogo ganhou uma tela inicial: a trilha do petróleo como um caminho de cima para baixo, unidade por unidade, com as partes de cada uma (lições, "E no Brasil?", cena) como paradas. Ela fica em `atlas/lab/trilha/` (item A-113 do `BACKLOG.md`). Hoje essa tela é feita só de código: fundo escuro, círculos e texto. As referências do dono são aplicativos de idiomas com mascote: um caminho com paradas desenhadas, um emblema por unidade, um personagem que recebe a pessoa. Esta tarefa faz essa arte.

O que existe, para manter a série:

- O traço 1 da C-48 (leia `codex/C-48-arte-final-da-lia.md` e `codex/entregas/C-48-relatorio.md`) e as imagens em `atlas/lab/unidade/arte/`.
- Os bustos do Rumo em `atlas/jogo/img/guia-*.png`.
- As cores do tocador em `atlas/lab/unidade/unidade.css` (fundo `#0d111a`; use as cores de destaque que estão lá, sem inventar paleta).

Como a arte vai ser usada (isso define os formatos):

- A tela da trilha tem 375 px de largura no celular e rola na vertical. No celular do dono (Samsung Internet com tema escuro) só imagem e canvas saem com as cores certas: nada de SVG.
- As paradas têm estado (fechada, liberada, feita). O estado é o código que pinta (brilho, cadeado, marca de feito): a arte entrega a peça neutra, sem estado desenhado.
- O texto (nome da unidade, da lição) é posto pelo código. Nenhuma imagem leva texto.

## O que fazer

Tudo no traço 1, com geração só pelo gerador de imagens do próprio Codex (nunca por API nem por outro serviço). Entregue em lotes, com o PR em rascunho enquanto faltar lote.

### Lote 1. Emblemas das unidades

Um emblema por unidade da trilha do petróleo, PNG 512 × 512 com fundo transparente, mais a versão `-128.png` por script. O emblema é um objeto só, legível a 64 px, sem texto:

- `emblema-u1.png`: do barril ao tanque (um barril e uma bomba de posto, ou um barril e uma torre de refinaria).
- `emblema-u2.png`: sobra e falta (tanques de estocagem, um cheio e um vazio).
- `emblema-u3.png`: quem tem e quem precisa (um navio-tanque entre duas costas).
- `emblema-u4.png`: o estreito (uma passagem de mar estreita vista de cima, com um navio).

Os quatro têm de parecer da mesma série (mesma luz, mesmo contorno, mesma moldura ou nenhuma) e se distinguir entre si a 64 px.

### Lote 2. Paradas do caminho

PNG 256 × 256 com fundo transparente, peça neutra (o código pinta o estado):

- `parada-licao.png` (um barril, visto de frente),
- `parada-brasil.png` (o contorno do Brasil como uma placa ou um selo, sem bandeira),
- `parada-cena.png` (a prancheta da Lia, que é o objeto dela),
- `parada-cadeado.png` e `parada-feita.png` (um cadeado e uma marca de feito, no mesmo traço, para o código sobrepor).

### Lote 3. O Rumo que recebe a pessoa

Fundo transparente, na série dos bustos e do corpo inteiro que já existem:

- `rumo-ola.png`, 512 × 512, busto: o Rumo acenando com a asa.
- `rumo-corpo-caminhando.png`, 512 × 768: o Rumo de corpo inteiro, de lado, andando, para ficar ao lado da parada liberada.
- `rumo-corpo-dormindo.png`, 512 × 768: o Rumo cochilando, para a tela de "volte amanhã" ou de trilha sem nada liberado.

### Lote 4. Fundo do caminho e capa

- `trilha-fundo.webp`, 750 × 1600: um fundo vertical escuro para a trilha do petróleo, que não brigue com o texto por cima (pouco contraste, nada no terço central da largura, por onde passa o caminho): mar e costa vistos de cima, com tanques e um porto nas margens. Tem de emendar com ele mesmo na vertical (a base continua o topo), porque a tela rola; confira a emenda por script e diga no relatório se ficou visível.
- `capa-trilha-petroleo.webp`, 1200 × 630: a capa da trilha, com o Rumo e a Lia no cais, para a página do laboratório e para quando o endereço for compartilhado. Sem texto.

### Lote 5. Ícone do aplicativo (proposta)

Três propostas de ícone, PNG 1024 × 1024, fundo cheio (sem transparência), com o que importa dentro do círculo central de 80% (para o recorte redondo dos celulares): `icone-a.png`, `icone-b.png`, `icone-c.png`. Sugestões: o rosto do Rumo; o Rumo sobre um globo; um globo com a rota. Sem texto. São propostas para o dono escolher; nenhuma entra no aplicativo por esta tarefa.

### Prancha para o dono olhar

`codex/entregas/C-53-prancha.md`, curta, para ler no celular, com as imagens montadas por script (não geradas):

- `C-53-montagem-trilha.webp` (750 × 1600): o fundo, um caminho de exemplo com as paradas e os quatro emblemas na ordem, o Rumo caminhando ao lado da segunda parada, tudo na escala proposta, sobre o fundo `#0d111a`.
- `C-53-tira-emblemas.png`: os quatro emblemas lado a lado a 64 px e a 128 px.
- `C-53-tira-icones.png`: as três propostas de ícone lado a lado, quadradas e recortadas em círculo, a 96 px.

## Regras desta tarefa

- Sem marca, logotipo, personagem ou traço reconhecível de terceiros (em especial, nada que lembre o mascote ou a tela de outro aplicativo de ensino). Nada de bandeira, soldado, arma ou rosto de pessoa real. Nenhum nome de empresa.
- Sem texto gerado pela IA dentro das imagens.
- Limites de peso: PNG de 512 × 512 abaixo de 300 kB; de 256 abaixo de 120 kB; de 128 abaixo de 40 kB; corpo inteiro abaixo de 400 kB; ícones de 1024 abaixo de 700 kB; `trilha-fundo.webp` abaixo de 300 kB; a capa abaixo de 250 kB. Confira dimensões, transparência (os quatro cantos com alfa 0 nos PNG transparentes) e peso por script, e ponha a tabela no relatório.
- Nada de gasto: sem chave de API, sem crédito extra, sem serviço pago. Se o gerador do plano não der conta de tudo, entregue o que ficou bom, deixe o PR em rascunho e diga o que falta. Imagem fraca não entra só para completar a lista.
- Não refaça imagem que já está na branch. Não altere nenhum arquivo que já existe em `atlas/`.

## Arquivos que você pode criar ou alterar

- Novos, em `atlas/lab/trilha/arte/` (crie a pasta): todas as imagens dos lotes 1 a 5, com os nomes desta tarefa, e um `LEIAME.md` dizendo o que é cada arquivo, as dimensões e a escala proposta.
- `codex/entregas/C-53-prancha.md`, a montagem e as duas tiras.
- `codex/entregas/C-53-conferir.mjs` (dimensões, transparência, peso e a emenda do fundo) e `codex/entregas/C-53-montar.mjs` ou equivalente (reduções, montagem e tiras; diga no relatório com que ferramenta rodou).
- `codex/entregas/C-53-relatorio.md`.

## O que entregar no relatório

- A lista dos arquivos com dimensões e peso em kB, saída do script, lote por lote.
- O pedido (prompt) usado em cada imagem e quantas tentativas cada uma levou.
- Onde o Rumo mudou em relação aos bustos que já existem (cor, proporção, detalhe), dito com franqueza.
- A escala proposta de cada peça na tela de 375 px (tamanho da parada, do emblema, do Rumo) e por onde passa o caminho no fundo, em porcentagem da largura.
- Qual das três propostas de ícone você recomenda e por quê, em duas linhas.
- O que ficou de fora e por quê.

## Pronto quando

- [ ] Lote 1: os quatro emblemas existem em 512 px e 128 px, parecem da mesma série e se distinguem a 64 px.
- [ ] Lote 2: as cinco peças de parada existem em 256 px, neutras, com fundo transparente.
- [ ] Lote 3: as três poses do Rumo existem e parecem da mesma série das que já existem.
- [ ] Lote 4: o fundo existe, emenda na vertical (conferido por script) e deixa o terço central livre; a capa existe.
- [ ] Lote 5: as três propostas de ícone existem, com o conteúdo dentro do círculo central.
- [ ] `node codex/entregas/C-53-conferir.mjs` termina com "OK: nenhum erro".
- [ ] `codex/entregas/C-53-prancha.md` mostra a montagem e as tiras.
- [ ] Nenhuma imagem tem texto, marca, bandeira ou rosto de pessoa real.
- [ ] `git diff --stat main` só mostra arquivos novos em `atlas/lab/trilha/arte/` e em `codex/entregas/` desta tarefa.
- [ ] `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] PR aberto com o título `C-53 · Jogo: arte da tela inicial da trilha e identidade`, no formato do `AGENTS.md`, e aviso na caixa de pedidos. Enquanto faltar lote, o PR fica em rascunho.
