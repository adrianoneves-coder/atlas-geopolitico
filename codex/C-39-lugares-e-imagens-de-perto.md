# C-39 · Jogo: lugares e imagens de perto para a trilha do petróleo

**Tipo:** pesquisa de fonte e redação. Não altera o aplicativo, a página do jogo nem os dados. Não baixa imagem para o repositório.
**Branch:** `codex/c-39-lugares-e-imagens-de-perto`
**Meta:** Jogo, etapa 2 (a missão modelo), preparação para aplicar o formato às cinco missões.
**Ordem:** pode começar já. Não depende de nenhuma tarefa aberta.
**Depois desta:** um item do Claude usa as posições e as imagens escolhidas nas missões 1 a 5, se o dono aprovar o formato da missão modelo (item A-95).

## Contexto

O dono jogou a etapa 1 e não gostou: o jogo fala de lugares e não mostra onde ficam nem como são. Palavras dele: "eu quero que nosso jogo faça ou pelo menos deixe a sensação que a pessoa tá conhecendo o mundo sem sair de casa". Ele pediu que tocar num lugar mostre uma foto ou uma imagem de perto, "igual do google maps".

O Street View e os mapas do Google exigem chave e cobrança, e os termos não deixam copiar a imagem. O caminho é imagem de uso livre: satélite, foto de astronauta, foto com licença aberta.

O Claude está fazendo uma missão modelo (A-95) com um lugar e uma foto: Singapura à noite, da NASA. Esta tarefa levanta o material para as outras: **onde fica cada lugar** citado nas cinco missões e **que imagem de perto** dá para usar em cada um, num produto que vai ser pago.

## O que fazer

### 1. A lista dos lugares

Por script, extraia dos arquivos `atlas/jogo/missoes/petroleo-1.json` a `petroleo-5.json` todo lugar geográfico que não é país: os nomes em `marcadores`, `pontos` e `caminho`, a `origem` e o `destino` das rotas, e os lugares citados nos textos (`texto`, `explicacao`, `enunciado`, `fim`). Exemplos do que entra: Estreito de Ormuz, Golfo Pérsico, Estreito de Malaca, canal Phillips, Sunda, Lombok, Singapura, Canal de Suez, Bab el-Mandeb, mar Vermelho, cabo da Boa Esperança. País não entra.

Os nomes de marcador saem por script. Os lugares citados só no texto você lista lendo, e o relatório diz quais vieram de cada jeito.

### 2. A posição de cada lugar

Para cada lugar, a latitude e a longitude de uma fonte aberta, lida na hora. A primeira escolha é o Wikidata (propriedade P625, licença CC0). Se o lugar não tiver item ou coordenada lá, use outra fonte aberta e diga qual.

- Memória do modelo não é fonte. Posição que não foi lida numa página fica nula, com o motivo.
- Para lugar que é uma área grande (Golfo Pérsico, mar Vermelho), registre o ponto que a fonte dá e marque `area: true`.
- Para os lugares que já são marcador do jogo (em `gargalos`, no `atlas/data/manual.json`), registre também a posição que o jogo usa hoje e a distância em quilômetros até a da fonte. Não mude o `manual.json`.

### 3. As fontes de imagem

Um levantamento curto das fontes de imagem de perto, uma ficha por fonte. No mínimo estas: NASA Earth Observatory, NASA Gateway to Astronaut Photography of Earth, NASA Worldview (GIBS), Copernicus Sentinel-2 (direto e pelas galerias da ESA), USGS Landsat (EarthExplorer e LandsatLook), Wikimedia Commons, Mapillary, KartaView e OpenStreetMap (os ladrilhos do mapa). Acrescente outra se achar uma boa.

Para cada fonte, abrindo a página de termos ou de licença do dono:

- o que a licença diz, com o endereço da página e a data de leitura;
- se pode usar em produto pago;
- que crédito é obrigatório, com o texto exato pedido;
- se a imagem pode ser copiada para o nosso site ou só mostrada a partir do site deles;
- se exige conta, chave ou cobrança (se exigir, **não crie conta e não use chave**: registre e siga);
- a classe, uma só:

| Classe | Regra | Exemplo de fronteira |
|---|---|---|
| `livre` | Domínio público ou CC0, ou termos que liberam qualquer uso, com ou sem crédito pedido por cortesia. | Foto de astronauta da NASA: sem direito autoral reservado, a NASA pede o crédito. É `livre`, e o crédito vai junto. |
| `livre com condição` | Uso comercial permitido, com obrigação além do crédito simples: compartilhar pela mesma licença (CC BY-SA), aviso de modificação, limite de volume. | Imagem do Sentinel-2 tratada pela ESA sob CC BY-SA 3.0 IGO: pode, mas a obra derivada herda a licença. O dado bruto do Copernicus tem termos próprios: registre os dois. |
| `proibido sem licença` | Uso comercial vedado (NC), todos os direitos reservados ou termos que proíbem copiar. | Google Street View, Google Maps, foto de banco de imagens. |
| `não diz` | A página foi aberta e não trata do assunto. | |
| `não conferido` | A página não abriu para leitura. Verificação anti-robô não se contorna: registre e tente outra página oficial. | |

### 4. As imagens candidatas

Para cada lugar da lista, até três imagens candidatas, só de fontes `livre` ou `livre com condição`. Prefira `livre`. A imagem boa mostra o lugar de um jeito que a pessoa entende o que ele é: o estreito com as duas margens, os navios, o porto, o canal visto de cima.

De cada candidata, abrindo a página dela:

- o lugar (a chave da lista), o endereço da página e o endereço direto do arquivo;
- título, autor ou crédito, no texto exato que a página pede;
- a licença daquela imagem (não a da fonte em geral: no Wikimedia Commons cada arquivo tem a sua) e o endereço do texto da licença;
- data da foto, se a página disser;
- largura, altura e tamanho em bytes (o tamanho sai do cabeçalho da resposta, sem baixar o arquivo para o repositório);
- uma frase dizendo o que a imagem mostra, **só com o que a página afirma**;
- se a imagem tem texto ou rótulo embutido, e em que idioma;
- a sua nota de 1 a 3 para "dá a sensação de estar vendo o lugar", com uma linha de motivo.

Lugar sem candidata boa fica com a lista vazia e o motivo.

**Não baixe imagem para o repositório e não gere imagem.** Esta tarefa entrega endereços e fichas. Quem escolhe e baixa é o dono, depois.

### 5. Validador

Um script `codex/entregas/C-39-validar.mjs` (Node puro, sem dependência) que confere os dois arquivos JSON: tipo de cada campo, classe entre as cinco permitidas, toda fonte com endereço e data de leitura, latitude entre -90 e 90 e longitude entre -180 e 180, todo campo nulo com o motivo, toda candidata apontando para um lugar que existe na lista, e nenhum lugar da extração por script faltando. Termina com "OK: nenhum erro" ou lista os erros.

### 6. Relatório

Escreva depois de juntar e validar tudo. As contagens saem dos arquivos por script.

## Regras da pesquisa

- Fato que veio de trecho de busca, sem abrir a página, fica marcado na observação, e o relatório diz em quantos casos isso aconteceu.
- Página que não abre para leitura automática se confere pelo navegador. Verificação anti-robô não se contorna.
- Nada que gere cobrança, nenhuma conta nova, nenhuma chave.

## Arquivos que você pode criar ou alterar

Só estes, todos novos:

- `codex/entregas/C-39-lugares.json`
- `codex/entregas/C-39-imagens.json`
- `codex/entregas/C-39-fontes-de-imagem.md`
- `codex/entregas/C-39-validar.mjs`
- `codex/entregas/C-39-relatorio.md`

## O que entregar no relatório

- Quantos lugares, quantos com posição, quantos nulos e por quê.
- A tabela dos marcadores do jogo com a distância até a posição da fonte, da maior para a menor.
- A tabela das fontes de imagem com a classe de cada uma.
- Quantos lugares têm pelo menos uma candidata `livre`, quantos só têm `livre com condição` e quantos ficaram sem nenhuma.
- As três melhores imagens do conjunto, na sua opinião, e por quê.
- O que foi conferido abrindo a página e o que não foi.
- Uma resposta direta: dá para mostrar todos os lugares da trilha de perto só com imagem `livre`? Se não, o que falta.

## Pronto quando

- [ ] `C-39-lugares.json` tem todos os lugares da extração, cada um com posição e fonte, ou nulo com motivo.
- [ ] `C-39-fontes-de-imagem.md` tem uma ficha para cada fonte da lista mínima, com a classe e o endereço dos termos.
- [ ] `C-39-imagens.json` tem as candidatas, cada uma com a licença da própria imagem e o crédito no texto exato.
- [ ] `node codex/entregas/C-39-validar.mjs` termina com "OK: nenhum erro".
- [ ] O relatório responde se dá para cobrir a trilha só com imagem `livre`, e as contagens dele batem com os arquivos.
- [ ] `git diff --stat main` só mostra os cinco arquivos novos; nenhuma imagem entrou no repositório.
- [ ] `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] PR aberto com o título `C-39 · Jogo: lugares e imagens de perto para a trilha do petróleo`, no formato do `AGENTS.md`, e aviso na caixa de pedidos.
