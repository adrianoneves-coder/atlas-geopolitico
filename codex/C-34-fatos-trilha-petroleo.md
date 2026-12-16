# C-34 · Jogo: fatos com fonte para as missões 2 a 5

**Tipo:** pesquisa de fonte e redação. Não altera o aplicativo nem a página do jogo.
**Branch:** `codex/c-34-fatos-trilha-petroleo`
**Meta:** Jogo, etapa 1 (`docs/jogo-etapa-1.md`).
**Ordem:** pode começar já. Não depende de nenhuma tarefa aberta.
**Depois desta:** a A-92, do Claude, escreve os roteiros das missões 2 a 5 com o que esta tarefa entregar.

## Contexto

A trilha 1 do jogo, "Petróleo e gargalos", tem cinco missões. A primeira está pronta (`atlas/jogo/missoes/petroleo-1.json`). Faltam quatro:

| Missão | Ideia central |
|---|---|
| 2. A porta do Golfo | O Golfo só tem uma saída. Catar e vizinhos dependem de Ormuz. |
| 3. O caminho até a Ásia | China e Japão compram longe. O petróleo do Golfo chega por Malaca. |
| 4. O atalho e a volta | Suez e Bab el-Mandeb encurtam a viagem à Europa. Quando fecham, a rota contorna a África. |
| 5. E o Brasil? | O Brasil produz mais petróleo do que consome e mesmo assim sente o preço de fora. |

Leia `docs/jogo-etapa-1.md` inteiro, o cabeçalho de `atlas/jogo/regras.js` (o formato de um roteiro e a regra "nenhuma resposta e nenhum número de dado é escrito no roteiro") e a missão 1, para pegar o tom.

O jogo tem uma regra dura: **nenhum dado inventado**. O que já está nos dados do Atlas é calculado na hora. O que não está (por onde o navio passa, que parte do petróleo cruza um estreito, quando um canal fechou) só entra na tela com fonte pública aberta, endereço e data de leitura. Sem fonte, a frase sai. Esta tarefa levanta esses fatos e propõe, em prosa, o roteiro das quatro missões.

O Atlas é uma plataforma de ensino que o dono pretende vender. Por isso a licença de cada fonte importa: fonte que proíbe uso comercial não serve.

## O que fazer

### 1. Fatos com fonte

Para cada uma das quatro missões, levantar os fatos de que a história precisa e que **não** estão em `atlas/js/data.js`. No mínimo:

- **Missão 2 (Ormuz):** que parte do petróleo e do gás natural liquefeito comercializados por mar passa pelo estreito, com o ano; quais países do Golfo só têm saída por ali e quais têm oleoduto que desvia (Arábia Saudita, Emirados), com a capacidade desses oleodutos; para onde vai a maior parte do que passa; a largura do estreito.
- **Missão 3 (Malaca):** que parte do petróleo comercializado por mar passa por Malaca, com o ano; a ordem dos pontos no caminho do Golfo até a China e o Japão; as alternativas (Lombok, Sunda) e o que elas custam em distância ou tempo; a largura no ponto mais estreito.
- **Missão 4 (Suez, Bab el-Mandeb, Boa Esperança):** a ordem dos pontos do Golfo até a Europa pelo canal e pela volta da África, com a diferença em distância ou em dias; os fechamentos e desvios que têm data e fonte (1967 a 1975, o encalhe de 2021, os desvios do mar Vermelho a partir do fim de 2023), com o efeito medido por uma fonte (queda no número de navios, por exemplo).
- **Missão 5 (Brasil):** para onde vai o petróleo que o Brasil exporta; quanto o país importa de derivados (diesel, gasolina) e por quê (capacidade de refino); por que o preço de fora chega ao posto. Prefira fonte oficial brasileira (ANP, EPE, MME).

Cada fato vira um registro em `codex/entregas/C-34-fatos.json` (formato abaixo). Número que o Atlas já tem (produção, consumo e saldo de combustíveis por país) **não** entra como fato: no roteiro ele é citado pelo campo dos dados (veja o item 3).

### 2. Rotas

Os desafios de "ligar origem e destino" usam só os oito pontos que o Atlas já marca. Os nomes, exatamente como estão em `atlas/data/manual.json`: `Ormuz`, `Malaca`, `Suez`, `Bab el-Mandeb`, `Panama`, `Bosforo`, `Gibraltar`, `Boa Esperanca`.

Para cada rota que as missões 3 e 4 usam, registrar em `C-34-fatos.json` a sequência certa de pontos (só com esses nomes), a origem, o destino e a fonte que sustenta a ordem. Rota que passa por um ponto que o Atlas não marca (Lombok, por exemplo) fica descrita na observação e não vira sequência.

### 3. Proposta de roteiro, em prosa

Em `codex/entregas/C-34-roteiros.md`, para cada missão: 2 ou 3 passos de história e de 4 a 6 desafios. A trilha inteira precisa usar os cinco tipos de desafio:

| Tipo | Regra |
|---|---|
| Tocar no país | A resposta sai de um campo dos dados (`en.oil.p`, `en.oil.c`, `en.gas.p`, `en.gas.c`, `en.og`, `comb.saldo`; o significado de cada um está em `atlas/jogo/regras.js`). Nunca um país escrito à mão. |
| Tocar no ponto | Um dos oito pontos acima. A explicação cita um fato do JSON. |
| Maior ou menor | Dois países e um campo dos dados. |
| Ligar origem e destino | Uma rota do item 2. |
| Certo ou errado no mapa | Uma afirmação cuja resposta sai de um campo dos dados. Fato de fora dos dados não serve de resposta. |

Para cada desafio, dizer: o tipo, o enunciado, de onde sai a resposta (o campo dos dados e a regra, ou o `id` do fato ou da rota), a explicação que aparece depois e a ressalva, se houver. Isto é uma proposta em prosa: **não** escreva o JSON dos roteiros (o formato dos dois tipos novos ainda está sendo definido na A-91).

Texto em português do Brasil, frases curtas, para adulto curioso que não é da área. A ressalva da trilha vale para tudo: o mapa mostra quem produz e quem consome, não o caminho de cada carga.

### 4. O que contradiz o Atlas

`atlas/data/manual.json` descreve cada ponto com uma frase (Ormuz: "~20% do petróleo mundial passa aqui"). Conferir as oito frases contra as fontes e listar, no relatório, as que estão desatualizadas, imprecisas ou sem base, com a fonte e o texto sugerido. Não altere o `manual.json`.

## Formato de `codex/entregas/C-34-fatos.json`

```json
{
  "gerado_em": "AAAA-MM-DD",
  "fatos": [
    {
      "id": "ormuz-parte-do-petroleo",
      "missao": "petroleo-2",
      "frase": "Texto pronto para a tela, em até 200 caracteres, sem o nome da fonte.",
      "valor": 20,
      "unidade": "% do petróleo comercializado por mar",
      "ano": "2024",
      "fonte": {
        "nome": "Nome do órgão e do documento",
        "url": "https://...",
        "lido_em": "AAAA-MM-DD",
        "tipo": "oficial | governo estrangeiro | organismo internacional | empresa | imprensa",
        "como_li": "página aberta | trecho de busca",
        "termos_url": "https://...",
        "uso_comercial": "permitido | proibido | não diz | não conferido",
        "trecho": "A frase da fonte que sustenta o fato, no idioma original, em até 300 caracteres."
      },
      "obs": "Ressalvas, divergência entre fontes, o que o número não diz."
    }
  ],
  "rotas": [
    {
      "id": "golfo-europa-por-suez",
      "missao": "petroleo-4",
      "de": "Golfo Pérsico",
      "para": "Europa",
      "pontos": ["Ormuz", "Bab el-Mandeb", "Suez"],
      "fonte": { "nome": "...", "url": "https://...", "lido_em": "AAAA-MM-DD", "tipo": "...", "como_li": "...", "termos_url": "https://...", "uso_comercial": "...", "trecho": "..." },
      "obs": ""
    }
  ]
}
```

Fato sem número (um evento, uma rota) leva `valor` e `unidade` nulos e a explicação em `obs`. Todo campo nulo tem o motivo em `obs`.

## Regras desta tarefa

- **Memória do modelo não é fonte.** Todo fato sai de uma página que você abriu. Fato que veio de trecho de busca, sem abrir a página, leva `"como_li": "trecho de busca"`, e o relatório diz quantos são.
- **Fonte aberta:** página pública, sem cadastro e sem pagamento. Prefira a EIA (agência de energia dos Estados Unidos), a UNCTAD, a Autoridade do Canal de Suez, o FMI (PortWatch) e, para o Brasil, ANP, EPE e MME. Wikipédia serve para achar a fonte, não como fonte.
- **Licença:** abrir a página de termos de cada fonte e registrar o que ela diz sobre uso comercial. SIPRI e UN Comtrade proíbem uso comercial sem licença: não usar. Fonte com `"uso_comercial": "proibido"` não entra em roteiro; se for a única para um fato, o fato fica no JSON com a observação e fora da proposta.
- **"Oficial"** é só o site do governo ou órgão do país de que o fato trata, ou de quem administra a obra (a Autoridade do Canal de Suez, para Suez). A EIA é um órgão do governo dos Estados Unidos: num fato sobre Ormuz ou Malaca ela é fonte de governo estrangeiro, não oficial. Nesse caso use `"tipo": "governo estrangeiro"`, e o relatório diz quantos fatos dependem dela.
- **Duas fontes que discordam:** registrar as duas na observação e escolher a mais recente e mais direta, dizendo por quê.
- Site oficial que não abre para leitura automática se confere pelo navegador. Verificação anti-robô não se contorna: registrar e tentar outra fonte.
- Um validador em script, `codex/entregas/C-34-validar.mjs` (Node puro, sem instalar nada), confere o JSON: tipo de cada campo, valores permitidos, toda fonte com endereço `https`, data de leitura e termos, `pontos` só com os oito nomes, `id` sem repetição, frase em até 200 caracteres e todo nulo com motivo em `obs`. As contagens do relatório saem dele.
- Nada de gasto: sem chave de API, sem crédito extra, sem serviço pago. PDF e relatório baixado não entram no repositório.

## Arquivos que você pode criar ou alterar

- `codex/entregas/C-34-fatos.json`
- `codex/entregas/C-34-roteiros.md`
- `codex/entregas/C-34-validar.mjs`
- `codex/entregas/C-34-relatorio.md`

Nenhum arquivo de `atlas/` muda nesta tarefa.

## O que entregar no relatório

Quantos fatos e rotas por missão; quantos de fonte oficial, quantos de governo estrangeiro, quantos lidos só por trecho de busca e quantos de fonte que não diz nada sobre uso comercial (as contagens saem do validador); as divergências entre fontes e a escolha feita; as frases do `manual.json` que não batem; o que você procurou e não achou com fonte aberta; dúvidas de produto que a proposta de roteiro deixou.

## Pronto quando

- [ ] `codex/entregas/C-34-fatos.json` tem pelo menos 5 fatos por missão (missões 2 a 5) e as rotas que as missões 3 e 4 usam, e `node codex/entregas/C-34-validar.mjs` termina sem erro.
- [ ] Nenhum fato da proposta vem de fonte que proíbe uso comercial, e todo fato lido só por trecho de busca está marcado.
- [ ] `codex/entregas/C-34-roteiros.md` propõe as quatro missões, cada uma com 2 ou 3 passos de história e de 4 a 6 desafios, e a trilha usa os cinco tipos. Todo desafio diz de onde sai a resposta.
- [ ] O relatório lista as frases do `manual.json` conferidas e as que não batem.
- [ ] `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] PR aberto com o título `C-34 · Jogo: fatos com fonte para as missões 2 a 5`, no formato do `AGENTS.md`, e aviso na caixa de pedidos.
