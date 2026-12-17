# C-43 · Jogo: do barril ao diesel, o modelo econômico da unidade de Ormuz

**Tipo:** pesquisa de fonte, modelo em script e redação. Não altera o aplicativo, a página do jogo nem os dados. Não gera nem baixa imagem.
**Branch:** `codex/c-43-modelo-do-barril-ao-diesel`
**Meta:** Jogo, etapa 2 (o formato do jogo).
**Ordem:** pode começar já. Não depende de nenhuma tarefa aberta. Se a C-41 já estiver na `main` quando você começar, use os fatos dela; se não estiver, siga sem ela.
**Depois desta:** o Claude usa o modelo nas telas de economia e na cena da unidade de Ormuz, sempre com o selo "simulação" e a premissa à vista.

## Contexto

O plano do jogo que o dono aprovou em 2026-12-16 está no topo do `BACKLOG.md`. O que importa aqui:

- A unidade piloto responde: **"Um estreito fecha do outro lado do mundo. Por que o diesel sobe no Brasil, se o Brasil exporta petróleo?"**
- **Macro, não micro.** Palavras do dono: "n quero entrar no micro das empresas transportadora, a minha ideia era mais paralelos com o Macro". Quem ganha e quem perde são países e pessoas: o país que exporta bruto, o país que importa diesel, quem abastece, quem compra comida que veio de caminhão. Nada de margem de distribuidora, contrato ou estoque de empresa.
- **Números simulados.** Fato leva fonte e ano. O que for simulação leva o selo "simulação" e mostra a premissa. A regra "nenhum dado inventado" continua valendo para fato.
- Em 2026-12-16 o dono pediu mais: "podemos trazer noticias ou fatos históricos que já aconteceram pra contextualizar com as consequências economicas e sociais". O modelo tem de poder ser comparado com o que aconteceu de verdade.
- **A licença da fonte não barra o dado** (decisão do dono em 2026-12-16): colete e use, sempre com a fonte e o ano. Registre em `uso_comercial` o que os termos dizem, para constar. O que continua proibido é copiar texto longo, imagem ou tabela inteira.

O roteiro (C-41) diz que o preço sobe. Falta a conta que deixa a pessoa mexer num botão e ver a consequência: se o barril sobe tanto, o que acontece com o diesel no Brasil, com o que o Brasil ganha vendendo bruto e com o que paga comprando diesel.

## O que fazer

### 1. Os fatos de entrada

Use primeiro `codex/entregas/C-34-fatos.json` (e `C-41-fatos.json`, se existir na `main`). O que faltar você levanta e grava em `C-43-fatos.json`, no mesmo formato e com as mesmas regras de fonte da C-34 (`codex/C-34-fatos-trilha-petroleo.md`): memória do modelo não é fonte, página aberta, verificação anti-robô não se contorna. No máximo quinze fatos novos. O que o modelo precisa:

- a composição do preço do diesel ao consumidor no Brasil (parcela do produtor ou importador, tributos federais e estaduais, biodiesel, distribuição e revenda), de fonte oficial brasileira, com a data;
- o preço médio do diesel ao consumidor no Brasil na mesma data, de fonte oficial;
- quanto do diesel consumido no Brasil é importado, com o ano;
- quanto petróleo bruto o Brasil exporta e quanto importa, em volume, com o ano;
- o preço do barril (Brent) e o câmbio do dólar numa data de referência, de fonte que publique a série;
- quanto do transporte de carga do Brasil é rodoviário, com o ano;
- o peso de combustíveis e de alimentação no índice oficial de inflação, com a data da estrutura de pesos.

Fato que você procurou e não achou em fonte aberta fica fora, e o relatório diz qual foi.

### 2. O modelo

Um script `codex/entregas/C-43-modelo.mjs` (Node puro, sem dependência) com uma função que recebe duas escolhas da pessoa e devolve as consequências:

- **Entradas:** a alta do barril em porcentagem (de 0 a 100) e o câmbio (três opções: igual, real mais fraco, real mais forte; o tamanho de cada variação é premissa sua, escrita).
- **Saídas**, cada uma com a conta mostrada passo a passo:
  1. quanto muda a parcela do preço do diesel que acompanha a cotação internacional e o câmbio;
  2. quanto isso muda o preço do litro ao consumidor, com os tributos e as outras parcelas tratados conforme a regra de cada um (valor fixo por litro ou percentual: diga qual é qual, com a fonte);
  3. o que o Brasil recebe a mais vendendo petróleo bruto e o que paga a mais comprando diesel e outros derivados, em dólares por ano, mantidos os volumes;
  4. uma leitura em uma frase de quem ganha e quem perde, em termos de país e de pessoas.

Regras do modelo:

- Cada premissa é um objeto com `id`, `texto` (uma frase que a pessoa lê no celular), `tipo` (`fato`, com o `id` do fato, ou `suposicao`, com o porquê) e o valor.
- O repasse da cotação ao preço interno é a premissa mais frágil: no Brasil ele depende de decisão de empresa e de governo. Trate como parâmetro (repasse total, parcial ou nenhum), mostre os três resultados e escreva isso com todas as letras. Não escolha um como "o certo".
- Nada de inflação prevista com casas decimais. Para o efeito no frete e na comida, mostre a direção e a ordem de grandeza, com a premissa, ou diga que o modelo não chega lá.
- Arredonde as saídas para o que a precisão das entradas permite, e diga a regra.

### 3. A régua do que já aconteceu

Escolha de dois a três episódios reais em que o barril subiu forte em pouco tempo (se a C-41 já tiver levantado, use os mesmos). Para cada um, com fonte: de quanto para quanto foi o barril, em que datas, e o que aconteceu com o preço do diesel ao consumidor no Brasil no mesmo período. Rode o modelo com a alta do barril de cada episódio e ponha lado a lado o que o modelo diz e o que aconteceu. A diferença é o ponto: ela mostra o que o modelo não capta (política de preços, tributo que mudou, câmbio). Escreva isso sem maquiar.

### 4. Os arquivos

- `C-43-fatos.json`: os fatos novos.
- `C-43-modelo.json`: as premissas, as opções de entrada e uma tabela pronta com as saídas para as combinações que o jogo vai usar (alta do barril de 10, 25 e 50 por cento, vezes os três câmbios, vezes os três repasses), gerada pelo script.
- `C-43-modelo.mjs`: o modelo. `node codex/entregas/C-43-modelo.mjs` regenera o `C-43-modelo.json` e não muda nada se nada mudou.
- `C-43-validar.mjs`: confere `C-43-fatos.json` com as mesmas checagens do `C-34-validar.mjs`; confere que toda premissa do tipo `fato` aponta para um fato que existe, com o mesmo valor; que toda premissa do tipo `suposicao` tem o porquê; e que a tabela do `C-43-modelo.json` é igual à que o script gera. Termina com "OK: nenhum erro" ou lista os erros e sai com código 1.
- `C-43-relatorio.md`: escrito depois de validar tudo, com as contagens saídas por script.

## Arquivos que você pode criar ou alterar

Só estes, todos novos:

- `codex/entregas/C-43-fatos.json`
- `codex/entregas/C-43-modelo.json`
- `codex/entregas/C-43-modelo.mjs`
- `codex/entregas/C-43-validar.mjs`
- `codex/entregas/C-43-relatorio.md`

## O que entregar no relatório

- O modelo em palavras, em até dez linhas, para o dono ler no celular.
- Cada premissa: fato (com a fonte) ou suposição (com o porquê).
- A tabela das combinações, em formato que dê para ler no celular.
- A régua: o que o modelo diz e o que aconteceu em cada episódio, e o que explica a diferença.
- O que o modelo **não** diz, em três a cinco linhas.
- Os fatos novos: quantos, de que tipo de fonte, quantos lidos só por trecho de busca, e os que você procurou e não achou.
- Três ideias de tela para o tocador usar o modelo, cada uma em duas linhas: o que a pessoa mexe e o que ela vê.

## Pronto quando

- [ ] `node codex/entregas/C-43-modelo.mjs` gera o `C-43-modelo.json` e rodar de novo não muda o arquivo.
- [ ] `node codex/entregas/C-43-validar.mjs` termina com "OK: nenhum erro".
- [ ] Toda premissa é fato com fonte e ano ou suposição com o porquê; o repasse aparece nas três versões.
- [ ] A régua compara o modelo com pelo menos dois episódios reais, com fonte.
- [ ] Nenhuma saída fala de margem, contrato, cliente ou estoque de empresa.
- [ ] `git diff --stat main` só mostra os cinco arquivos novos.
- [ ] `node atlas/tools/check-data.mjs` termina com "OK: nenhum erro".
- [ ] PR aberto com o título `C-43 · Jogo: do barril ao diesel, o modelo econômico da unidade de Ormuz`, no formato do `AGENTS.md`, e aviso na caixa de pedidos.
