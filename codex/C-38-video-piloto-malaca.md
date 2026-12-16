# C-38 · Jogo: vídeo piloto do caminho até a Ásia

**Tipo:** animação feita por código e gravada em vídeo. Experimento. Não altera o aplicativo, a página do jogo nem os dados.
**Branch:** `codex/c-38-video-piloto-malaca`
**Meta:** fora da etapa 1. É um teste pedido pelo dono em 2026-12-16, antes de ele fechar a próxima meta do jogo.
**Ordem:** pode começar já. Não depende de nenhuma tarefa aberta.
**Depois desta:** o dono assiste e decide se o formato serve. Só então um item do Claude põe o vídeo ou a animação na missão.

## Contexto

O dono jogou a etapa 1 e achou que falta mostrar o lugar: a missão 3 fala de Malaca, de Sunda e de Lombok e o jogador só vê o globo de cima. Ele quer vídeos curtos sobre os temas das missões, com custo baixo, e citou vídeos de lançamento feitos com o GPT-6.3 Astra, que monta a animação escrevendo código.

Esta tarefa faz **um** vídeo, de uma missão que já existe, para ele ver o resultado antes de a gente roteirizar os outros. O que importa aqui é saber três coisas: se fica bom, quanto do plano gasta e se dá para repetir.

Use o GPT-6.3 Astra, se o seu aplicativo oferecer. Se usar outro modelo, diga qual no relatório.

## O roteiro

Vídeo em pé (9:16), de 28 a 36 segundos, sem narração. Tem de dar para entender sem som.

Os textos da tela são estes, **sem mudar palavra nem número**. Todos saem da missão `atlas/jogo/missoes/petroleo-3.json`, que já foi conferida nas fontes. Não acrescente fato, número, país, data ou nome de navio que não esteja nesta tabela.

| Cena | Tempo | O que aparece | Texto na tela |
|---|---|---|---|
| 1 | 0 a 4 s | O Rumo, pensando, sobre o fundo escuro do jogo. | "Para onde vai o petróleo do Golfo?" |
| 2 | 4 a 10 s | Mapa do Golfo Pérsico até o leste da Ásia. Uma linha sai do Golfo, passa por Ormuz e segue para o leste. | "Quase 9 de cada 10 barris de petróleo bruto e condensado que cruzaram Ormuz foram para a Ásia." Em letra menor: "Primeiro semestre de 2025" |
| 3 | 10 a 17 s | A câmera chega perto de Malaca e de Singapura. O nome do estreito aparece no lugar. Uma barra de escala mostra a largura. | "Estreito de Malaca" e "No trecho mais apertado, o canal Phillips, a passagem tem cerca de 2,7 km de largura." Em letra menor: "EIA, 2017" |
| 4 | 17 a 23 s | Dez barris em fila; três acendem. O estreito continua visível atrás. | "Quase 3 de cada 10 barris de petróleo e derivados negociados por mar passaram por aqui." Em letra menor: "Primeiro semestre de 2025" |
| 5 | 23 a 29 s | A câmera abre para a Indonésia. Sunda e Lombok aparecem com o nome no lugar e uma linha tracejada mostra cada desvio. | "Dá para contornar por Sunda ou por Lombok. O desvio custa mais tempo e mais dinheiro." |
| 6 | 29 a 33 s | O Rumo, comemorando, e o nome da missão. | "O caminho até a Ásia" e "Missão 3 da trilha do petróleo". Em letra menor: "Fonte: EIA, agência de energia dos Estados Unidos (2017 e 2026). As linhas são rotas possíveis, não o caminho de cada carga." |

Os tempos são um guia: pode ajustar um ou dois segundos por cena para o texto dar para ler. O movimento de câmera, as transições e o desenho são seus.

## O que fazer

1. **Fazer a animação em código.** Uma página só, com JavaScript puro (canvas ou SVG), sem biblioteca de fora e sem pedido de rede. O quadro é função do tempo: dado o instante, a página desenha sempre a mesma imagem. Assim ela toca no navegador e também dá para gravar quadro a quadro. Isso importa porque, se o formato for aprovado, a mesma animação pode entrar no jogo sem virar arquivo de vídeo.
2. **Geografia de verdade.** O contorno do Atlas (`atlas/vendor/countries-110m.json`) é grosso demais para mostrar um estreito. Pode usar o Natural Earth em escala maior (1:10m ou 1:50m, domínio público) como insumo: recorte só a região e salve o recorte na pasta da entrega, com no máximo 400 KB. As posições de Ormuz e de Malaca estão em `atlas/data/manual.json` (`gargalos`). As de Sunda, Lombok, Singapura e do canal Phillips você tira de uma fonte pública aberta na hora, e anota no relatório o endereço e a data de leitura. Memória do modelo não é fonte.
3. **O Rumo é o que já existe.** Use as imagens de `atlas/jogo/img/` (`guia-pensando.png`, `guia-comemora.png` e as outras poses). Pode mover, escalar e animar a imagem. Não redesenhe o personagem.
4. **Visual do jogo.** Cores, tipo de letra e tom de `codex/entregas/C-32-guia-de-estilo.md`. Fundo escuro, texto claro. Verde e coral continuam reservados para acerto e erro: não use para enfeite.
5. **Ilustração nova é opcional.** Se achar que uma cena pede (o estreito visto do nível do mar, por exemplo), pode gerar até três imagens com a ferramenta de imagem do próprio aplicativo, dentro do plano. Guarde na pasta da entrega e diga no relatório o pedido que gerou cada uma. Imagem gerada é ilustração: não pode trazer mapa, número, bandeira nem texto, e a tela diz "ilustração" perto dela.
6. **Som é opcional.** Se tiver, só som feito pelo seu próprio código. Nada de música, voz ou efeito de terceiros, nem serviço de voz.
7. **Gravar o vídeo.** 1080 × 1920 px, 30 quadros por segundo, MP4 (H.264) se o seu ambiente tiver como codificar; se não tiver, WebM. Até 8 MB. Use o que já existe no seu ambiente. **Não instale nada no computador do dono e não ponha dependência no repositório.** Se não der para gravar de jeito nenhum, entregue a página da animação, que já vale como resultado, e diga no relatório o que faltou.
8. **Assistir ao que fez.** Veja o vídeo pronto do começo ao fim e corrija o que achar: texto cortado ou fora do quadro, texto em cima de texto, nome de lugar longe do lugar, salto ou tremida no movimento, cena curta demais para ler. Salve um quadro de cada cena (seis imagens JPG) na pasta da entrega.

### Medidas que valem para o quadro de 1080 × 1920

- Nenhuma linha de texto com menos de 44 px de altura de letra; a letra menor (ano e fonte) com pelo menos 30 px.
- Margem livre de 72 px em toda a volta.
- Cada texto fica na tela pelo menos três segundos.
- Todo número aparece com o ano ao lado ou na mesma cena.

## Arquivos que você pode criar ou alterar

Só arquivos novos, todos dentro de `codex/entregas/C-38-video-piloto/`:

- `animacao.html` (a página; pode ter `animacao.js` e `animacao.css` ao lado)
- `regiao.json` (o recorte do contorno)
- `video.mp4` ou `video.webm`
- `quadro-1.jpg` a `quadro-6.jpg`
- `ilustracao-1.png` a `ilustracao-3.png`, se gerar
- cópias das imagens do Rumo que a página usa, para ela abrir sozinha
- `relatorio.md`

Nada em `atlas/`, em `docs/` ou na raiz.

## O que entregar no relatório

- Modelo usado e quanto tempo levou, do começo ao vídeo pronto.
- Quanto do limite do plano a tarefa consumiu, se o aplicativo mostrar. Se não mostrar, diga isso.
- Como gravar de novo: os comandos ou os passos, para dar para repetir.
- As fontes da geografia (Natural Earth e as posições dos lugares): endereço, data de leitura e licença.
- O que você conferiu assistindo e o que não conferiu.
- O que não deu certo, o que ficou abaixo do que você queria e por quê.
- Sua opinião direta: para fazer mais vinte vídeos como este, o que dá para reaproveitar e o que teria de ser feito de novo a cada um.

## Pronto quando

- [ ] A página `animacao.html` abre sozinha, sem rede, e toca as seis cenas com os textos do roteiro, palavra por palavra.
- [ ] O vídeo existe, tem 1080 × 1920 px, de 28 a 36 segundos e até 8 MB (ou o relatório explica por que só a página foi entregue).
- [ ] Malaca, Singapura, Sunda e Lombok aparecem no lugar certo, sobre contorno do Natural Earth, e o relatório traz a fonte de cada posição.
- [ ] Não há na tela fato, número ou nome que não esteja no roteiro.
- [ ] Os seis quadros estão na pasta e mostram texto legível, sem corte e sem sobreposição.
- [ ] `git diff --stat main` só mostra arquivos novos dentro de `codex/entregas/C-38-video-piloto/`.
- [ ] `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] PR aberto com o título `C-38 · Jogo: vídeo piloto do caminho até a Ásia`, no formato do `AGENTS.md`, e aviso na caixa de pedidos.
