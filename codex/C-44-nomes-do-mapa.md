# C-44 · Jogo: nomes do mapa em português (países, mares e passagens)

**Tipo:** pesquisa de fonte e dados. Não altera o aplicativo, a página do jogo, o tocador nem os dados do Atlas. Não gera nem baixa imagem.
**Branch:** `codex/c-44-nomes-do-mapa`
**Meta:** Jogo, etapa 2 (o formato do jogo).
**Ordem:** pode começar já. Não depende de nenhuma tarefa aberta. Se a C-39 já estiver na `main`, aproveite as posições que ela levantou.
**Depois desta:** o Claude liga o arquivo ao tocador (item `A-xx` próprio), para o roteiro poder citar qualquer país, mar ou passagem pelo nome.

## Contexto

O tocador de unidades do laboratório (`atlas/lab/unidade/`, leia o `LEIAME.md` de lá) ganhou nomes no mapa a pedido do dono ("talvez colocar o nome ali"). Hoje ele só sabe o nome e a posição de:

- treze passagens e portos (Ormuz, Malaca, Suez e outros), que vêm de `atlas/data/manual.json` e de `atlas/jogo/lugares.json`;
- os 173 países que o Atlas tem em `atlas/js/data.js`.

Mar, golfo, oceano e região entram hoje como "rótulo livre", com a posição escolhida a olho por quem escreve a unidade. E o contorno detalhado que o laboratório passou a usar (`atlas/lab/vendor/countries-50m.json`, do world-atlas 2.0.2, quando o item A-100 estiver na `main`) tem 241 territórios: os que o Atlas não tem, como o Bahrein, aparecem desenhados mas não têm nome em português nem podem ser citados numa tela.

Esta tarefa levanta, com fonte, os nomes e as posições que faltam.

## O que fazer

### 1. Os territórios do contorno

Por script, liste os territórios de `countries-50m.json` (se o arquivo ainda não estiver na `main`, baixe a mesma versão para uma pasta temporária fora do repositório, só para ler: https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json, SHA-256 `04342cdc1e3016bcd7db1630de95684d67b79fe3c8c460321e87aef469502394`; não ponha o arquivo no repositório). Para cada um:

- o código numérico do contorno (o `id`), o nome em inglês que vem no arquivo e o código ISO de duas letras, de fonte aberta lida na hora;
- **o nome em português do Brasil**, de fonte que o publique: a primeira escolha é a lista de países do IBGE; se o território não estiver lá, o Itamaraty ou o Manual de Redação da Presidência; por último, o rótulo em português do Brasil do Wikidata. Registre de onde veio cada nome;
- se já está entre os 173 do Atlas (compare pelo código de duas letras com `atlas/js/data.js`) e, nesse caso, se o nome que você achou é igual ao que o Atlas usa. Onde for diferente, registre os dois e **não mude nada no Atlas**;
- o que ele é: `pais` (membro da ONU), `observador`, `territorio` (dependência de outro país, com o código do país) ou `disputado`. Classes permitidas, com o caso de fronteira: Kosovo, Somalilândia e Chipre do Norte são `disputado`; Porto Rico e Groenlândia são `territorio`; Palestina e Vaticano são `observador`. Território sem `id` no arquivo entra com `id: null` e o nome em inglês como chave;
- um ponto para o rótulo: o centro do maior pedaço do contorno, calculado por script (o mesmo método de `atlas/lab/unidade/gerar-dados.mjs`, que você pode ler mas não alterar).

### 2. Mares, golfos, oceanos e estreitos

Uma lista dos corpos d'água e passagens que o jogo precisa citar. No mínimo:

- os cinco oceanos;
- mar Mediterrâneo, mar Vermelho, mar Arábico, golfo Pérsico, golfo de Omã, golfo de Áden, mar Negro, mar Cáspio, mar do Sul da China, mar da China Oriental, mar do Japão, baía de Bengala, mar do Norte, mar Báltico, mar do Caribe, golfo do México, golfo da Guiné, canal de Moçambique, mar de Andamão;
- os estreitos e canais que já estão em `atlas/data/manual.json` (confira o nome em português e a posição que o Atlas usa) e mais: estreito de Taiwan, estreito da Dinamarca, canal da Mancha, estreito de Bering, estreito de Magalhães, passagem de Drake.

Para cada um: o nome em português do Brasil (com a fonte), um ponto para o rótulo dentro da água (de fonte aberta lida na hora, com a primeira escolha no Wikidata, propriedade P625; se o ponto da fonte cair em terra no contorno detalhado, diga isso e proponha outro, marcado como `ajustado: true`), uma caixa aproximada (oeste, sul, leste, norte) e a classe: `oceano`, `mar`, `golfo`, `estreito` ou `canal`. Caso de fronteira: "golfo Pérsico" é `golfo`; "canal de Suez" é `canal` (obra); "canal de Moçambique" é `estreito` (passagem natural, apesar do nome).

Sobre o nome "golfo Pérsico": registre o nome que a fonte brasileira usa e, na observação, que alguns países árabes usam "golfo Arábico". O jogo usa o da fonte brasileira.

### 3. Regiões

Os continentes e dez a quinze regiões que o roteiro costuma citar (Oriente Médio, Sudeste Asiático, Chifre da África, Leste Europeu, Sahel, Cáucaso, Bálcãs, Ásia Central, América Central, Caribe, Golfo da Guiné como região). Para cada uma: o nome, um ponto para o rótulo, e a lista dos códigos de país que a compõem segundo uma fonte que publique a lista (a divisão M49 da ONU onde houver; onde não houver, diga que a composição é convenção e de quem). Região cuja composição varia de fonte para fonte leva `convencao: true`.

### 4. Nome curto

Para todo nome com mais de dezesseis caracteres, um nome curto para o rótulo em tela pequena (por exemplo, "Emirados" para "Emirados Árabes Unidos", "Ormuz" para "Estreito de Ormuz"), só quando ele é usado em texto de referência brasileiro. Se não houver, `curto: null`.

### 5. O arquivo e o validador

`codex/entregas/C-44-nomes.json`, com três listas (`territorios`, `aguas`, `regioes`) e um bloco `fontes`. Todo item tem o nome, a fonte do nome (endereço, data de leitura, tipo), o ponto e a origem do ponto. Campo nulo leva o motivo em `obs`.

`codex/entregas/C-44-validar.mjs` (Node puro, sem dependência) confere: tipo de cada campo; classes entre as permitidas; toda fonte com endereço, data de leitura e tipo; longitude entre -180 e 180 e latitude entre -90 e 90; todo `id` do contorno presente uma vez; nenhum nome repetido dentro da mesma lista; todo código de país das regiões existindo em `territorios`; todo nulo com motivo. Termina com "OK: nenhum erro" ou lista os erros e sai com código 1.

### Regras de fonte

As do `AGENTS.md` e da C-34: memória do modelo não é fonte; nome ou posição que veio de trecho de busca, sem abrir a página, fica marcado na observação, e o relatório diz em quantos itens isso aconteceu; verificação anti-robô não se contorna. A licença da fonte não barra o dado (decisão do dono em 2026-12-16): registre em `uso_comercial` o que os termos dizem e use o dado, citando a fonte.

## Arquivos que você pode criar ou alterar

Só estes, todos novos:

- `codex/entregas/C-44-nomes.json`
- `codex/entregas/C-44-validar.mjs`
- `codex/entregas/C-44-relatorio.md`

## O que entregar no relatório

As contagens saem do arquivo por script.

- Quantos territórios, por classe; quantos já estavam no Atlas; quantos têm nome diferente do que o Atlas usa (com a lista).
- Quantos nomes vieram de cada fonte, e quantos só do Wikidata.
- As águas e as regiões, com os pontos ajustados e as regiões que são convenção.
- O que você procurou e não achou.
- Quantos itens dependem de trecho de busca.

## Pronto quando

- [ ] `C-44-nomes.json` traz os 241 territórios do contorno, as águas da lista mínima e as regiões, todos com nome em português e fonte.
- [ ] `node codex/entregas/C-44-validar.mjs` termina com "OK: nenhum erro".
- [ ] Nenhum arquivo do Atlas, do jogo ou do tocador foi alterado; `countries-50m.json` não entrou no PR.
- [ ] O relatório lista os nomes que divergem dos do Atlas, sem mudar o Atlas.
- [ ] `git diff --stat main` só mostra os três arquivos novos.
- [ ] `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] PR aberto com o título `C-44 · Jogo: nomes do mapa em português (países, mares e passagens)`, no formato do `AGENTS.md`, e aviso na caixa de pedidos.
