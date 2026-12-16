# C-37 · Jogo: versões leves das imagens do Rumo

**Tipo:** preparação de imagem. Não gera imagem nova, não altera o aplicativo nem a página do jogo.
**Branch:** `codex/c-37-imagens-leves-do-guia`
**Meta:** Jogo, etapa 1 (`docs/jogo-etapa-1.md`).
**Ordem:** pode começar já. Não depende de nenhuma tarefa aberta.
**Depois desta:** um item do Claude troca as imagens usadas no resultado dos desafios e no fim da missão pelas versões leves.

## Contexto

O Rumo aparece no resultado de cada desafio (48 px) e no fim da missão (64 px). As cinco poses em `atlas/jogo/img/` têm 512 × 512 px e cerca de 250 KB cada (`guia-neutro.png`, `guia-pensando.png`, `guia-certo.png`, `guia-errado.png`, `guia-comemora.png`). No celular com rede lenta a imagem chega depois do texto. Uma versão de 128 px resolve: cobre 64 px em tela de densidade dupla.

## O que fazer

1. Para cada uma das cinco poses, criar uma cópia reduzida de 128 × 128 px, PNG com transparência preservada, com o nome `guia-<pose>-128.png` na mesma pasta. A redução parte do arquivo que já está no repositório: **não gere imagem nova** e não redesenhe nada.
2. Cada arquivo novo deve ficar com no máximo 30 KB. Se uma pose não couber nesse limite sem perder a leitura do rosto, entregue no menor tamanho que mantenha a qualidade e diga isso no relatório.
3. Conferir, olhando as imagens lado a lado em 48 px e 64 px, que a redução não deixou borda serrilhada, halo claro em volta do contorno nem perdeu o brilho do olho e o contorno do bico. Dizer no relatório o que foi olhado.
4. Não mexer nos arquivos originais nem em `guia-rosto-96.png`.

Use qualquer ferramenta que já exista no seu ambiente para reduzir a imagem. **Nada de dependência nova no repositório**, serviço pago, chave ou API de geração de imagem. Se não houver ferramenta disponível, marque a tarefa como bloqueada na caixa de pedidos e diga o que faltou; não procure outro caminho.

## Arquivos que você pode criar ou alterar

Só estes, todos novos:

- `atlas/jogo/img/guia-neutro-128.png`
- `atlas/jogo/img/guia-pensando-128.png`
- `atlas/jogo/img/guia-certo-128.png`
- `atlas/jogo/img/guia-errado-128.png`
- `atlas/jogo/img/guia-comemora-128.png`
- `codex/entregas/C-37-relatorio.md`

## O que entregar no relatório

- Uma tabela com cada arquivo: dimensões, tamanho em bytes e o tamanho do original.
- Como a redução foi feita (ferramenta e parâmetros), para dar para repetir.
- O que foi conferido olhando as imagens e o que não foi.

## Pronto quando

- [ ] Os cinco arquivos `guia-<pose>-128.png` existem, têm 128 × 128 px e transparência, e cada um tem no máximo 30 KB (ou o relatório explica a exceção).
- [ ] Os arquivos originais não mudaram (`git diff --stat` só mostra arquivos novos).
- [ ] O relatório tem a tabela de tamanhos e o modo de repetir a redução.
- [ ] `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] PR aberto com o título `C-37 · Jogo: versões leves das imagens do Rumo`, no formato do `AGENTS.md`, e aviso na caixa de pedidos.
