# C-02 · Relatório

Entrega: `codex/entregas/C-02-governo-eleicoes.json` (173 países) e este relatório. O aplicativo não foi alterado. Tudo foi lido em 30/11/2026; datas de eleição futura mudam, vale a data da leitura.

A tarefa era do Codex e foi feita pelo Claude a pedido do dono: pesquisa em 12 lotes por agentes de pesquisa, junção por script e conferência por amostragem no navegador.

## Aviso sobre a qualidade das fontes

Quase nenhum site oficial abriu para leitura automática. Melhor fonte registrada por país:

| Melhor fonte | Países |
|---|---|
| Só Wikipedia | 85 |
| Imprensa | 56 |
| Fonte oficial do país | 16 |
| Fonte internacional | 16 |

- Em 49 dos 173 países a observação cita trecho ou resultado de busca, sem abrir a página, como origem ou apoio de algum fato (contagem por script das observações com a palavra "busca").
- "Fonte internacional" é quase sempre o diretório World Leaders da CIA (governo dos EUA), que alguns lotes tinham marcado como fonte oficial; foi tudo passado para "internacional". Não é ONU, IDEA nem União Interparlamentar, salvo em poucos países.
- "Com fonte oficial" não quer dizer que todos os campos foram confirmados nela. Dos 16, 7 entraram pela amostragem (Gâmbia, Sérvia, Nigéria, Estônia, França, Quênia e Chile), e ali a fonte oficial confirma só a data da eleição (no Chile, a última eleição).
- Conclusão: este arquivo é material a conferir, não dado pronto. A forma de governo e o `mesmaPessoa` são, em boa parte dos países, descrição geral tirada da Wikipedia, não leitura da constituição.

## Quantos países em cada forma de governo

| Forma | Países |
|---|---|
| presidencialismo | 59 |
| parlamentarismo | 37 |
| monarquia parlamentar | 24 |
| semipresidencialismo | 16 |
| regime militar ou de transição | 13 |
| outro | 11 |
| monarquia absoluta ou semiconstitucional | 7 |
| partido único | 6 |
| **Total** | **173** |

## Casos difíceis de classificar

A categoria "outro" foi escolhida por quem pesquisou, país a país, e merece revisão do dono. O motivo de cada um, tirado da observação:

**Forma "outro" (11)**

- **Bósnia e Herzegovina (BA):** federação com três presidentes e entidades; "outro" é classificação do pesquisador. O mecanismo de indicação do presidente do Conselho de Ministros vem de resultados de busca.
- **Ilhas Malvinas (FK):** território britânico de ultramar, soberania contestada pela Argentina; chefe de Estado é o monarca britânico, com governador nomeado e Assembleia local eleita.
- **Irã (IR):** república teocrática; presidente eleito por voto popular, Líder Supremo confirma e tem a autoridade final.
- **Líbia (LY):** não saiu de eleição; Dbeibah foi escolhido em 2021 por processo mediado pela ONU. Eleições previstas para 24/12/2021 foram adiadas sem data.
- **Nicarágua (NI):** copresidência (chapa Ortega-Murillo) criada por reforma em 2025; "copresidência autoritária".
- **Nova Caledônia (NC):** território francês de status especial; o Congresso elege o governo colegiado e seu presidente.
- **Somália (SO):** presidente eleito indiretamente pelo Parlamento e mandato em disputa (emenda de 2026 contestada pela Suprema Corte em 05/11/2026).
- **Suíça (CH):** chefia colegiada (Conselho Federal, sete membros, presidência rotativa anual); `mesmaPessoa=false` por não haver pessoa única.
- **Suriname (SR):** presidente eleito por colégio baseado no parlamento (Assembleia Nacional, 06/07/2025).
- **Territórios Franceses do Sul (TF):** prefeito administrador nomeado pela França; não há governo local eleito.
- **Saara Ocidental (EH):** território não autônomo na lista da ONU (página da ONU lida na conferência de 30/11/2026), sem governo local eleito e reconhecido; os demais campos ficam `null`. A disputa entre Marrocos e a Frente Polisário/RASD vem de resultado de busca.

**"Chefe de governo" nos presidencialismos com primeiro-ministro**

Em 17 países classificados como presidencialismo, `mesmaPessoa` é `false` e `comoChega` descreve o primeiro-ministro: Argélia, Azerbaijão, Bielorrússia, Camarões, Cazaquistão, Chade, Congo, Costa do Marfim, Djibuti, Egito, Guiné Equatorial, Mauritânia, Porto Rico, Quirguistão, República Centro-Africana, Tunísia, Uzbequistão. Porto Rico está na lista por ser território (o chefe de Estado é o presidente dos EUA). No sentido contrário, Namíbia e Sri Lanka são semipresidencialismos com `mesmaPessoa` `true`. A observação de cada país explica; quem for integrar precisa saber que o campo não tem o mesmo sentido em todos.

**Fronteira entre "regime militar ou de transição", "partido único" e "monarquia absoluta ou semiconstitucional"**

- **Afeganistão (AF):** emirado teocrático sem eleição desde 2021; "regime militar ou de transição" é a categoria mais próxima, e a observação diz que "outro" também caberia.
- **Guiné (GN):** Doumbouya, do golpe de 2021, foi eleito em 28/12/2025 sem os principais partidos (dissolvidos em março de 2026); a observação diz que poderia ser presidencialismo.
- **Mianmar (MM):** eleição sob constituição imposta pelos militares, com um quarto das cadeiras reservado a militares; a forma é "minha leitura", diz a observação.
- **Sudão do Sul (SS):** Kiir está no cargo desde a independência, sem eleição nacional; "transição" é classificação do pesquisador.
- **Iêmen (YE):** a fonte não usa esse rótulo; a observação diz que a classificação é interpretação.
- **Síria (SY):** governo não saiu de eleição; presidente nomeado em 29/01/2025, sistema presidencial transitório por declaração constitucional.
- **Jordânia (JO):** classificada como "monarquia parlamentar", mas a observação diz que é interpretação e discutível, pois o rei concentra poder e nomeia o governo. Fica a dúvida de fronteira com "monarquia absoluta ou semiconstitucional".
- **Brunei (BN):** sultão é também primeiro-ministro; a observação diz que não foi checado se algo mudou depois de 2007 no Conselho Legislativo nomeado.
- **Essuatíni (SZ):** rei nomeia o primeiro-ministro e partidos são proibidos; fica em "monarquia absoluta ou semiconstitucional".
- **Partido único:** Laos e Vietnã têm datas de eleição vindas de trecho de busca; Cuba tem a próxima (2028) só na Wikipedia; Eritreia não tem eleição nacional desde a independência.

## Eleições previstas para os próximos 12 meses (01/12/2026 a 30/11/2027)

Lista copiada do material, 21 linhas, em ordem de data. A coluna "Fonte" é a melhor fonte registrada. Marcadas com (*) as seis datas conferidas em fonte oficial na amostragem: Gâmbia, Sérvia, Nigéria, Estônia, França e Quênia.

| Data | País | Tipo | Precisão | Fonte |
|---|---|---|---|---|
| 2026-12-05 (*) | Gâmbia (GM) | presidencial (Barrow, NPP, busca terceiro mandato) | dia | oficial |
| 2026-12-22 | Sudão do Sul (SS) | primeiras eleições gerais (presidenciais e legislativas), já adiadas antes | dia | imprensa |
| 2026-12-27 (*) | Sérvia (RS) | eleição presidencial (segundo a Wikipedia, após a renúncia de Vučić em 27/09/2026) | dia | oficial |
| 2027-01-16 (*) | Nigéria (NG) | presidencial e legislativa federal (governadores em 2027-02-06) | dia | oficial |
| 2027-01-27 | Quirguistão (KG) | eleição presidencial | dia | imprensa |
| 2027-02 | El Salvador (SV) | eleição presidencial (fonte menciona fevereiro de 2027) | mês | imprensa |
| 2027-02-06 | Fiji (FJ) | eleição geral; prazo-limite legal, votação ainda não marcada, deve ocorrer entre fim de dezembro de 2026 e início de fevereiro de 2027 | dia | só Wikipedia |
| 2027-02-07 | Camarões (CM) | legislativas e municipais, convocadas por decreto de Biya em 2026-11-09 | dia | imprensa |
| 2027-03-07 (*) | Estônia (EE) | parlamentar (Riigikogu) | dia | oficial |
| 2027-04-18 | Finlândia (FI) | parlamentar (Eduskunta) | dia | só Wikipedia |
| 2027-04-18 (*) | França (FR) | presidencial, 1º turno (2º turno em 2027-05-02) | dia | oficial |
| 2027-05-03 | Burundi (BI) | eleição presidencial | dia | internacional |
| 2027-05-15 | Somália (SO) | eleição presidencial (data anunciada pela comissão eleitoral) | dia | imprensa |
| 2027-06-27 | Guatemala (GT) | eleições gerais (1º turno; 2º turno possível em 2027-08-22) | dia | imprensa |
| 2027-07-18 | Haiti (HT) | eleições gerais (1º turno; 2º turno em 2027-10-04) | dia | imprensa |
| 2027-08 | Angola (AO) | eleição geral; data ainda a ser fixada pelo presidente | mês | imprensa |
| 2027-08-10 (*) | Quênia (KE) | eleição geral (presidente, Assembleia Nacional, Senado, governadores) | dia | oficial |
| 2027-09 | Eslováquia (SK) | eleição parlamentar | mês | só Wikipedia |
| 2027-09-11 | Palestina (PS) | eleição legislativa | dia | só Wikipedia |
| 2027-10-24 | Argentina (AR) | presidencial (1º turno; eventual 2º turno por volta de 2027-11-21) | dia | só Wikipedia |
| 2027-11 | Nicarágua (NI) | eleição geral (segundo Rio Times, 2026-07-21; fonte única) | mês | imprensa |

Atenção às datas que a própria linha diz serem incertas:

- **Fiji:** a data é o prazo-limite legal, não a data da votação.
- **Angola:** a data ainda será fixada pelo presidente (só o mês).
- **Nicarágua:** fonte única (Rio Times); a eleição de nov/2026 foi cancelada e adiada.
- **Sudão do Sul:** a observação diz que a eleição pode ser adiada de novo.
- **Haiti:** as datas já foram adiadas várias vezes.
- **Camarões:** a data de 07/02/2027 e o decreto vêm de resultados de busca; a página lida só dá a janela de 29 de janeiro a 19 de abril de 2027.
- **Burundi:** a data de 03/05/2027 vem de resultados de busca, segundo a observação; a única fonte registrada é o diretório da CIA.
- **Eslováquia:** "setembro de 2027" é fala do primeiro-ministro Fico, de fevereiro de 2026, vista em resultado de busca; em setembro de 2026 discutia-se eleição antecipada.
- **Somália:** a data de 15/05/2027 e o mandato de 5 anos vêm de resultados de busca (AFP, Reuters), não abertos; o mandato está em disputa.
- **Finlândia, Palestina, Argentina:** só Wikipedia. A tentativa de conferir a Finlândia em fonte oficial falhou (ver "Conferência por amostragem").
- **Quirguistão, El Salvador, Guatemala:** a melhor fonte é imprensa; a amostragem não os abriu e ficam com o que a pesquisa gravou.

### Só com o ano de 2027 (9 países)

Podem cair nos próximos 12 meses, mas a pesquisa não achou dia nem mês confirmado.

| País | Tipo e observação | Fonte |
|---|---|---|
| Grécia (GR) | parlamentar, esperada na primavera/verão (maio de 2027 segundo a imprensa) | imprensa |
| Itália (IT) | geral; imprensa fala em junho de 2027 (antecipada) ou outono de 2027 | imprensa |
| Madagascar (MG) | referendo constitucional (jun/jul 2027 anunciado) e presidencial (set/out 2027 cogitadas) | imprensa |
| Mongólia (MN) | presidencial antecipada após a saída de Khürelsükh em 2026-11-19; prazo até março de 2027 (a Wikipedia traz também "primeira metade de junho") | só Wikipedia |
| Montenegro (ME) | parlamentar | só Wikipedia |
| Papua-Nova Guiné (PG) | geral nacional, data exata ainda não confirmada | só Wikipedia |
| Polônia (PL) | parlamentar (outono de 2027) | imprensa |
| Suíça (CH) | federal (Conselho Nacional); o Conselho Federal é reeleito depois | só Wikipedia |
| Tadjiquistão (TJ) | presidencial (resultado de busca do The Diplomat, não lida em página) | só Wikipedia |

Fora dos 12 meses, o arquivo registra eleições em 2028 (18 países), 2029 (25), 2030 (21) e 2031 (5). A seção "data já passada ou dezembro de 2027" do material saiu vazia.

## Países sem eleição prevista ou com eleição adiada

O arquivo tem 74 países com `proximaEleicao` nula (contagem por script). A separação em dois grupos abaixo é leitura das observações por quem redigiu, não resultado de script: no grupo (a) entram os países em que o governo não saiu de eleição nacional e a observação não aponta nenhum ciclo eleitoral em curso (não há eleição nacional, o parlamento foi dissolvido, ou o país está em transição ou em guerra sem data). Onde houve eleição recente ou há conselho ou parlamento eleito com ciclo, o país está no grupo (b).

### (a) O governo não saiu de eleição e a observação não aponta ciclo eleitoral em curso: 14

- **Arábia Saudita:** sem eleições nacionais nem partidos; Conselho Consultivo nomeado pelo rei.
- **Brunei:** o governo não sai de eleição; Conselho Legislativo nomeado (a página lida vai até 2007).
- **Kuwait:** em 10/05/2024 o emir dissolveu a Assembleia e suspendeu artigos da Constituição por até quatro anos; sem eleição prevista confirmada.
- **Afeganistão:** emirado sem escrutínio desde 2021.
- **Burkina Faso:** o governo não saiu de eleição; a última eleição geral listada é de 2020, e a transição foi prorrogada por 5 anos segundo a Wikipedia, sem data de fim confirmada.
- **Iêmen:** o governo não saiu de eleição; última presidencial em 2012 e última legislativa em 2003; país dividido.
- **Mali:** partidos dissolvidos em 14/05/2025; a eleição de 2022 foi adiada e não há outra prevista nas fontes lidas.
- **Níger:** o governo não saiu de eleição (a última é de 2020-21); a duração da transição não aparece e não há eleição prevista confirmada.
- **Sudão:** o governo não saiu de eleição; transição militar em guerra civil, e nenhuma data de eleição foi encontrada.
- **China:** não há eleição nacional que defina o governo.
- **Eritreia:** sem eleições nacionais desde a independência.
- **Líbia:** eleições de 24/12/2021 adiadas sem data.
- **Saara Ocidental:** sem governo local eleito e reconhecido.
- **Territórios Franceses do Sul:** sem assembleia eleita nem eleição própria.

### (b) Há eleição, mas a pesquisa não achou a data em página lida: 60

Aqui a falta de data é limite da pesquisa, não ausência de eleição.

- **Parlamentarismo (14):** África do Sul, Armênia, Bangladesh, Bulgária, Croácia, Geórgia, Groenlândia, Iraque, Israel, Letônia, Nepal, Paquistão, Trinidad e Tobago, Vanuatu.
- **Monarquia parlamentar (11):** Austrália, Bahamas, Belize, Espanha, Ilhas Salomão, Japão, Jordânia, Lesoto, Marrocos, Nova Zelândia, Tailândia.
- **Presidencialismo (16):** Azerbaijão, Benin, Bolívia, Cazaquistão, Chade, Congo, Coreia do Sul, Djibuti, Gabão, Gana, Guiné Equatorial, Moçambique, República Centro-Africana, Serra Leoa, Turcomenistão, Venezuela.
- **Semipresidencialismo (8):** Moldávia, Portugal, Romênia, Rússia, Senegal, Sri Lanka, Taiwan, Ucrânia.
- **Monarquia absoluta ou semiconstitucional (4):** Catar, Emirados Árabes Unidos, Essuatíni, Omã. O governo não sai de eleição, mas há eleição para conselho ou parlamento: a observação fala em 2027 para Omã e Emirados Árabes Unidos (sem data, e por isso o campo ficou nulo), em 2028 "por ciclo, não confirmado" para Essuatíni, e em "próxima não confirmada" para o Catar.
- **Regime militar ou de transição (2):** Guiné, Mianmar. Os dois tiveram eleição recente (Guiné, presidencial em 28/12/2025 e legislativas em 31/05/2026; Mianmar, presidente eleito pelo parlamento em 03/04/2026); a próxima não foi achada.
- **Partido único (2):** Coreia do Norte, Vietnã. Assembleias eleitas em 15/03/2026, data que nos dois casos vem de resultado de busca; a próxima não foi confirmada.
- **Outro (3):** Bósnia e Herzegovina, Irã, Nova Caledônia.

Notas que a observação faz em alguns deles: Espanha teve eleição geral antecipada em 29/11/2026 (resultado provisório lido), mas o governo ainda não mudou e `proximaEleicao` está nula; Ucrânia: nenhuma página lida traz datas e não foi confirmado se as eleições seguem suspensas pela lei marcial; Venezuela: sem data, e a oposição pede presidenciais em 2027; Letônia: gabinete de 17/11/2026 saiu da eleição de 03/10/2026, próxima sem data; Nova Caledônia: o Congresso saiu das eleições provinciais de 28/06/2026.

### Adiamentos citados nas observações (10)

- **Burkina Faso (BF):** prorrogação da transição por 5 anos; próxima nula.
- **Guiné-Bissau (GW):** eleição de 06/12/2026 teria sido adiada por decreto de 26/11/2026 para novembro de 2028; informação de uma só página (Wikipedia).
- **Haiti (HT):** o calendário de 28/10/2026 adiou o 1º turno para 18/07/2027; datas já foram adiadas várias vezes.
- **Líbano (LB):** eleição de maio de 2026 adiada por dois anos pelo Parlamento (aprovado em 09/03/2026), citando a guerra; nova data maio de 2028, sem dia.
- **Líbia (LY):** eleições de 24/12/2021 adiadas sem data.
- **Mali (ML):** a eleição de 2022 foi adiada; sem eleição prevista nas fontes lidas.
- **Nicarágua (NI):** eleição de nov/2026 cancelada e adiada para 2027-11 (fonte única, Rio Times).
- **RD Congo (CD):** presidencial em 2028-12, "pode ser adiada por causa da guerra no leste"; dados de resumos de busca.
- **Somália (SO):** mandato em disputa; data de 15/05/2027 vem de resultados de busca.
- **Sudão do Sul (SS):** eleição de 22/12/2026 já adiada antes e pode ser adiada de novo.

## Conferência por amostragem

Feita em 30/11/2026, no navegador, abrindo a fonte oficial. "Bate" quer dizer que a fonte confirma o que a pesquisa gravou.

| País | Data na pesquisa | Fonte oficial aberta | Resultado |
|---|---|---|---|
| Gâmbia | 05/12/2026, presidencial | iec.gm | Bate |
| Sérvia | 27/12/2026, presidencial | rik.parlament.gov.rs (nota da 87ª sessão, 29/11/2026) | Bate |
| Nigéria | 16/01/2027, presidencial e legislativa | inecnigeria.org | Bate |
| Estônia | 07/03/2027, parlamentar | valimised.ee | Bate |
| França | 18/04/2027 e 02/05/2027, presidencial | vie-publique.fr | Bate |
| Quênia | 10/08/2027, geral | iebc.or.ke | Bate |

6 países, 6 bateram, nenhuma divergência.

- **Chile (conferência extra):** a Biblioteca do Congresso Nacional confirma o 2º turno em 14/12/2025 (58,16%) e o mandato 2026-2030.
- **Finlândia (tentativa que falhou):** vaalit.fi e oikeusministerio.fi barram leitura automática (verificação anti-robô). A data de 18/04/2027 segue só com Wikipedia. A Estônia entrou no lugar.

A amostra é pequena (7 de 173) e confirma datas de eleição (no Chile, a última eleição e o período 2026-2030). Não confirma a forma de governo de nenhum país nem a regra de mandato e reeleição.

Fora da amostra, a página da ONU sobre territórios não autônomos foi aberta para dar fonte ao Saara Ocidental, que estava sem nenhuma.

## O que não deu para confirmar

- **Campos nulos** (contagem por script): `mandato.anos` nulo em 74 países; `ultimaEleicao` nula em 27; `proximaEleicao` nula em 74. Ou seja, 99 países têm a próxima eleição registrada e 146 têm a última.
- **166 países fora da amostra:** nada deles foi conferido além do que a pesquisa gravou.
- **Forma de governo e `mesmaPessoa`:** não foram conferidos na constituição de nenhum país.
- **Fatos de trecho de busca:** 49 países têm observação que cita resultado de busca sem abrir a página.
- **Saara Ocidental:** a única fonte é a página da ONU, que confirma só a condição de território não autônomo; os demais campos são nulos.
- **Nulos sem motivo na observação:** em 34 países `mandato.anos` é nulo e a observação não fala de mandato, prazo ou duração (contagem por script): Afeganistão, Arábia Saudita, Belize, Bósnia e Herzegovina, Brunei, Catar, Emirados Árabes Unidos, Eritreia, Geórgia, Groenlândia, Haiti, Iêmen, Ilhas Salomão, Índia, Israel, Jordânia, Kuwait, Letônia, Líbano, Líbia, Macedônia do Norte, Madagascar, Marrocos, Montenegro, Nepal, Omã, Papua-Nova Guiné, Rússia, Sérvia, Sudão, Taiwan, Territórios Franceses do Sul, Ucrânia, Vietnã. O enunciado pede o motivo de cada nulo na observação; nesses países ele não está lá (no Afeganistão aparece em `comoChega`: "por prazo indefinido"). `mesmaPessoa` é nulo em Burundi, Saara Ocidental e Tadjiquistão (os três explicados).
- **Sérvia depois de 25/10/2026:** a pesquisa registra que o governo não estava formado; o site do governo (srbija.gov.rs) deu erro 500 e não se conferiu quem é o primeiro-ministro depois dessa eleição.
- **Finlândia:** os sites oficiais pedem verificação anti-robô, que não foi contornada; a data de 18/04/2027 segue só com Wikipedia.
- **Contradição não resolvida no Níger:** a Wikipedia sobre a política do país lista o cargo de primeiro-ministro como vago, enquanto o arquivo registra que Tiani nomeou o PM.

## Dúvidas em aberto para o dono e para a A-15

1. **Qual eleição mostrar como "próxima" nos semipresidencialismos** (16 países), a presidencial ou a legislativa? Em Portugal, por exemplo, a próxima presidencial é em 2031 segundo a Wikipedia, e a legislativa está sem data (`proximaEleicao` nula).
2. **O que mostrar quando a data é prazo-limite legal**, como Fiji (2027-02-06), ou só mês ou só ano? O arquivo tem a coluna `precisao` (dia, mês, ano), mas a interface precisa decidir como exibir.
3. **Como tratar territórios.** Hoje estão em categorias diferentes: Malvinas, Nova Caledônia, Territórios Franceses do Sul e Saara Ocidental em "outro"; Groenlândia em parlamentarismo; Porto Rico em presidencialismo ("classificação aproximada", diz a observação). Vale uma regra só?
4. **Rever a categoria "outro"** (11 países), em especial Irã, Somália, Nicarágua, Suíça e Suriname, que são Estados soberanos e talvez caibam numa das outras sete categorias.
5. **Regimes de fronteira** (Guiné, Afeganistão, Mianmar, Sudão do Sul, Jordânia): manter a classificação do arquivo ou trocar?
6. **Eleição recente que ainda não formou governo: o arquivo não segue uma regra só.** Na Espanha (eleição em 29/11/2026), `ultimaEleicao` ficou com a de 2023, a que deu o governo em exercício. No Brasil (25/10/2026, "define o próximo mandato"), em Israel (27/10/2026), na Nova Zelândia (07/11/2026), na Sérvia (25/10/2026) e na Bósnia e Herzegovina (04/10/2026), ficou a eleição nova, embora o governo dela ainda não tivesse assumido na data da leitura. A A-15 precisa escolher uma regra e ajustar esses seis.

## Como conferir

O arquivo carrega e tem 173 países:

```
node -e "const d=JSON.parse(require('fs').readFileSync('codex/entregas/C-02-governo-eleicoes.json','utf8'));console.log(Object.keys(d).length)"
```

Formas de governo distintas e contagem (saída esperada: as oito categorias com os números da tabela):

```
node -e "const d=require('./codex/entregas/C-02-governo-eleicoes.json');const c={};for(const p of Object.values(d))c[p.forma]=(c[p.forma]||0)+1;console.log(c)"
```

Para conferir as datas: reabrir as fontes dos países com eleição mais próxima (Gâmbia, Sudão do Sul, Sérvia, Nigéria, Quirguistão, El Salvador, Fiji, Camarões), que são as que mais mudam, e comparar com `proximaEleicao` e `fontes[].lidaEm`.

Na seção "Países sem eleição prevista", o total de 74 é contagem por script; a separação em 14 e 60 é leitura das observações, pelo critério dito na seção.
