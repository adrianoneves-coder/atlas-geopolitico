# Cenas da unidade 1 do dinheiro, no visual novo

Desenho de referência das 19 cenas, cada uma antes e depois da resposta. **Não é o jogo**: nada aqui é carregado por ele. Serve às tarefas que refazem as cenas e as animações em `atlas/lab/`.

- `todas-as-cenas.png`: as 19 juntas. `telas/<nome>-antes.png` e `-depois.png`: cada uma, em 2x.
- `desenhos.js`: as cenas, feitas de peças com nome. `cenas.html`: mostra tudo (abrir por um servidor na raiz do repositório).
- Cores em `design/visual-novo/LEIAME.md` e `personagens/LEIAME.md`. Personagens de `personagens/expressoes/` e, nas cenas de época, de `atlas/lab/unidade/arte/epoca/`.

## Como usar no jogo

- O nome da cena é o da vinheta que a tela já usa, e os textos são os dela, menos os da lista abaixo. Área de 375 × 340. A altura no jogo varia: encolher a cena inteira, sem cortar.
- Textos novos, que o catálogo de vinhetas ainda não tem: "nome do rei e peso" (`balanca-de-metal`, que precisa ganhar o estado de depois), "a dívida" e "o pagamento" (`moedas-na-mesa`), "dívida" (`algema-da-divida`), "seu saldo" (`saldo-no-celular`) e "papel no lugar da moeda" (`falta-de-moeda`).
- Cada peça (`P('nome', ...)`) pode virar uma camada da animação. `antes(...)` e `depois(...)` só existem naquele estado: o que está em `depois` mostra a resposta e só entra com ela à vista.
- No jogo, desenhar em canvas ou PNG: no Samsung Internet do dono, SVG sai com a cor errada.
- As imagens de época têm uma expressão só. Nas cenas com elas, quem reage à resposta é o objeto.

## Ideia de movimento

| Cena | Esperando | Na resposta |
|---|---|---|
| `jeitos-de-pagar` | os três objetos balançam de leve, um por vez | uma moeda igual sobe de cada um |
| `banca-de-troca` | o toldo ondula | a folha cresce; água e areia apagam |
| `de-mao-em-mao` | as quatro coisas flutuam | os pontos ligam uma à outra |
| `nota-de-papel` | a nota balança | a cor some e a nota cai como folha |
| `caminho` | as paradas respiram | cada uma vai para o seu lugar, na ordem |
| `tablete-de-argila` | as marcas aparecem, linha por linha | o cesto entra e ganha o visto |
| `balanca-de-metal` | os pratos oscilam pouco | as marcas acendem no pato |
| `cunhagem` | o martelo sobe e desce sem tocar | bate, e a moeda salta com o leão |
| `cem-moedas` | uma onda passa pelos cem lugares | 4 viram moeda; 96, número |
| `saldo-no-celular` | o balão da Tuca flutua | o cofre some e a turma entra |
| `algema-da-divida` | a corrente balança | o papel rasga e a algema abre |
| `moedas-na-mesa` | a interrogação pulsa | a pilha do pagamento chega igual e perde o brilho; a seta desce |
| `falta-de-moeda` | a moeda solta brilha no baú | os bilhetes enchem o baú |
| `selo-postal` | o cartão flutua | o preço de 1923 cai pesado sobre a cena |
| `prensa-de-notas` | a roda gira e as notas caem | a roda freia, a luz muda, nada mais cai |
| `mercadorias-da-colonia` | os produtos balançam | as moedas chegam e ninguém sai |
| `caixa-eletronico` | a nota de 200 desliza para fora | as duas de 100 aparecem embaixo |
| `barraca-com-placa` | a placa balança | o número entra no balcão |
| `corte-de-zeros` | a tesoura abre e fecha | corta, e três zeros caem |

## Cuidados

- `falta-de-moeda` é nova. A tela 4 da parte 3 usa mapa hoje; trocar é proposta, não decisão. No jogo ela precisa entrar no catálogo de vinhetas.
- As outras quatro telas sem vinheta (l1 tela 5, l2 tela 1, l3 tela 1 e brasil tela 2) são de mapa ou gráfico e não foram desenhadas.
- As roupas de época não provam o que se vestia no dia a dia: ver `codex/entregas/C-55-relatorio.md`. São ilustração, não cópia de peça histórica: a prensa, o cartão-postal, o baú, a balança, o martelo, a bigorna, a moeda com o leão, o rolo da dívida, a algema e as marcas do tablete e do pato, que não são escrita de verdade. O código quadrado do Pix é desenho e não abre nada.
- Em `moedas-na-mesa` as duas pilhas têm o mesmo número de moedas, do mesmo tamanho: a quantia é igual, e a seta diz que cada uma vale menos. A fonte não fala em tamanho nem em metal.
