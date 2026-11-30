# C-02 · Sistema de governo e calendário eleitoral

**Tipo:** pesquisa na web, país por país. Não altera o aplicativo.
**Branch:** `codex/c-02-governo-e-eleicoes`

## Contexto

O Atlas diz quem governa cada país, mas não diz **como** esse governo é escolhido nem **quando** ele pode mudar. Quem abre o perfil da Alemanha, da Arábia Saudita e do Brasil vê três nomes e três partidos, sem saber que um é parlamentarismo, outro é monarquia absoluta e o terceiro é presidencialismo. Esta tarefa levanta esse contexto para os 173 países do Atlas (a lista está em `atlas/js/data.js`; veja em `C-01` o comando que extrai os países).

## O que levantar, por país

1. **Forma de governo**, usando só estas categorias:
   - `presidencialismo`
   - `semipresidencialismo`
   - `parlamentarismo` (república parlamentar)
   - `monarquia parlamentar`
   - `monarquia absoluta ou semiconstitucional`
   - `partido único`
   - `regime militar ou de transição`
   - `outro` (com explicação)
2. **Chefe de Estado e chefe de governo são a mesma pessoa?** (`true`/`false`)
3. **Como o chefe de governo chega ao cargo**, numa frase curta ("eleito por voto direto em dois turnos", "indicado pelo parlamento", "hereditário").
4. **Última eleição nacional** que definiu o governo atual: data e tipo (presidencial, legislativa, geral). Se o governo atual não saiu de eleição, diga como chegou (golpe em tal data, sucessão hereditária).
5. **Próxima eleição nacional prevista:** data, ou mês e ano, ou só o ano, conforme a fonte. Se não houver eleição prevista, escreva `null` e explique.
6. **Duração do mandato** do chefe de governo e se há limite de reeleição, quando a fonte disser.

## Fontes aceitas, nesta ordem

1. Órgão eleitoral ou site oficial do governo do país; a constituição, quando a pergunta for sobre a forma de governo.
2. IFES ElectionGuide (`electionguide.org`), International IDEA (`idea.int`), União Interparlamentar (`data.ipu.org`).
3. Agências de notícias e jornais de referência, com a data.
4. Wikipedia só para achar o caminho.

Guarde o endereço exato de cada página lida e a data da leitura. Datas de eleições futuras mudam: registre sempre **quando** você leu.

## Arquivos que você pode criar ou alterar

- `codex/entregas/C-02-governo-eleicoes.json`
- `codex/entregas/C-02-relatorio.md`

Nada fora de `codex/entregas/`.

## Formato de `C-02-governo-eleicoes.json`

Um objeto com uma chave por país (código ISO de duas letras, como no Atlas):

```json
{
  "XX": {
    "nome": "País de exemplo",
    "forma": "presidencialismo",
    "mesmaPessoa": true,
    "comoChega": "eleito por voto direto, em até dois turnos",
    "mandato": {
      "anos": 4,
      "reeleicao": "uma reeleição consecutiva"
    },
    "ultimaEleicao": {
      "data": "AAAA-MM-DD",
      "tipo": "presidencial (2º turno)"
    },
    "proximaEleicao": {
      "data": "AAAA-MM",
      "precisao": "mês",
      "tipo": "geral"
    },
    "fontes": [
      {
        "url": "https://...",
        "lidaEm": "AAAA-MM-DD",
        "tipo": "oficial"
      }
    ],
    "observacao": null
  }
}
```

- `precisao` é `dia`, `mês` ou `ano`.
- O que não foi confirmado fica `null`, com o motivo em `observacao`. Não preencha de memória.
- O exemplo acima só mostra o formato. Não copie nenhum valor dele; a chave de cada país é o código de duas letras usado no Atlas.

## O que entregar no relatório

- Quantos países em cada forma de governo.
- Os casos difíceis de classificar e por que você escolheu a categoria.
- As eleições previstas para os próximos 12 meses, em ordem de data.
- Os países sem eleição prevista ou com eleição adiada.
- O que não deu para confirmar.

## Pronto quando

- Os 173 países estão no arquivo, cada um com pelo menos uma fonte ou com os campos `null` explicados.
- O JSON carrega sem erro com `JSON.parse`.
- Só as oito categorias de forma de governo aparecem.
- O PR está aberto com o relatório.
