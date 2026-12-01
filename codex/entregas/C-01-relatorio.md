# C-01 · Relatório

Entrega: `codex/entregas/C-01-atual.json` (o que o Atlas mostra hoje, 173 países), `codex/entregas/C-01-auditoria.json` (um objeto por país, com o que a pesquisa achou, as fontes e a situação) e este relatório. O aplicativo não foi alterado. Tudo foi lido em 30/11/2026.

A tarefa era do Codex e foi feita pelo Claude, a pedido do dono: pesquisa em 12 lotes por agentes de pesquisa, junção por script, conferência por amostragem no navegador e uma revisão de coerência por outro modelo.

## Aviso sobre a qualidade das fontes

Quase nenhum site oficial abriu para leitura automática. O que está no JSON é, em boa parte, Wikipedia e imprensa. Melhor fonte registrada por país:

| Melhor fonte | Países |
|---|---|
| Só Wikipedia | 77 |
| Imprensa | 53 |
| Fonte internacional | 25 |
| Fonte oficial do país | 18 |

- Em 59 dos 173 países a observação cita trecho ou resultado de busca, sem abrir a página, como origem ou apoio de algum fato (contagem por script das observações com a palavra "busca").
- "Fonte internacional" quer dizer, em quase todos os casos, o diretório World Leaders da CIA, que é do governo dos EUA. As exceções são um relatório do Congresso dos EUA e a página da ONU usada para o Saara Ocidental. Não há ONU, União Europeia nem União Africana para os demais, como o enunciado pedia. Duas observações dizem que a própria página da CIA estava desatualizada (Benin e Canadá). Em Burundi e Cuba os lotes tinham marcado a CIA como fonte oficial; isso foi corrigido na junção.
- "Com fonte oficial" não quer dizer que todos os campos do país foram confirmados nela. Dos 18, 9 entraram pela conferência por amostragem (Rússia, Vietnã, Romênia, Chile, Gana, Cazaquistão, França, Etiópia, Paraguai) e a página de Uganda foi aberta na revisão; nesses dez, a fonte oficial confirma só o que a seção "Conferência por amostragem" diz: em geral nome e cargo, quase nunca partido ou data. Os outros 8 vieram dos lotes de pesquisa (Austrália, Eslovênia, Ilhas Malvinas, Jamaica, Letônia, Reino Unido, Suécia, Ucrânia).
- O enunciado pedia confirmação fora da Wikipedia. Isso não foi cumprido para 77 países.

Conclusão: isto é material a conferir, não dado pronto. Nada daqui deve ir para `data.js`, `manual.json` ou a interface sem uma segunda leitura.

## Quantos países em cada situação

| Situação | Países |
|---|---|
| ok | 103 |
| errado | 26 |
| desatualizado | 21 |
| não confirmado | 15 |
| incompleto | 8 |
| Total | 173 |

Como cada classe foi usada:

- **ok:** nome, cargo e partido batem com o Atlas (diferença só de grafia conta como ok).
- **desatualizado:** o Atlas mostra alguém que já saiu do cargo.
- **errado:** nome, cargo ou partido errado. Inclui os países em que o Atlas mostra o chefe de Estado e o chefe de governo é outra pessoa.
- **incompleto:** o Atlas não mostra partido (ou não mostra ninguém) e a pesquisa achou; ou o governo é de mais de uma pessoa e o Atlas mostra só parte (Nicarágua, Suíça).
- **não confirmado:** nome e cargo conferem, mas o partido que o Atlas mostra não foi confirmado em página lida; e o Saara Ocidental, onde não há o que comparar. Não quer dizer que o partido esteja errado: nos Estados Unidos, por exemplo, a página lida confirma o presidente e não cita o partido, e memória do modelo não conta como fonte.

### Revisão de coerência

Os lotes foram pesquisados por agentes diferentes e o mesmo caso saiu em classes diferentes. A revisão por outro modelo apontou isso, e 26 países foram reclassificados; cada um tem, na `observacao`, a anotação "Revisão de coerência (2026-11-30)" com a classe anterior e o motivo.

- De "incompleto" para "errado" (8): Argélia, Guiné Equatorial, Iêmen, Iraque, Laos, Palestina, Ruanda e Ilhas Malvinas. O Atlas mostra o chefe de Estado e o chefe de governo é outra pessoa, como em Costa do Marfim, Mauritânia, Moldávia e Romênia, que já estavam como "errado".
- De "incompleto" para "ok" (4): Camboja (estava "incompleto" só pelo poder de fato), Tanzânia (só grafia), Brunei e Síria (sem partido dos dois lados).
- De "ok" para "não confirmado" (12): Bósnia e Herzegovina, Camarões, Congo, Guiné, Turcomenistão e Uganda (o campo partido ficou nulo) e Canadá, China, Estados Unidos, Guatemala, Israel e México (o campo repete o partido do Atlas, mas a observação diz que ele não foi lido em página aberta ou, na Guatemala, que o partido está suspenso). Nome e cargo conferem em todos, como no Cazaquistão.
- De "ok" para "errado" (1): Níger (o Atlas mostra o MNSD; a fonte lista o primeiro-ministro como independente).
- De "ok" para "incompleto" (1): Líbia (o Atlas não mostra partido e a pesquisa achou um).

Não foram mexidos, e ficam como dúvida: Porto Rico (está "errado" porque o Atlas mostra o Partido Republicano e a fonte dá o partido local, o PNP; o Republicano seria a filiação nacional dela, não confirmada) e Uganda contra Guiana (ver "Dúvidas em aberto").

## Desatualizado (21)

O Atlas mostra uma pessoa que não é mais o chefe de governo.

- **Arábia Saudita (SA):** o Atlas mostra Salman bin Abdalaziz Al Saud, sem partido; a pesquisa achou Mohammed bin Salman Al Saud, Primeiro-ministro (príncipe herdeiro); partido: sem partido; desde 2022-09-27. Melhor fonte: só Wikipedia.
- **Benin (BJ):** o Atlas mostra Pascal Koupaki (Cowry Forces for an Emerging Benin); a pesquisa achou Romuald Wadagni, presidente; partido não confirmado; desde 2026-05-24. Melhor fonte: internacional.
- **Burkina Faso (BF):** o Atlas mostra Apollinaire Kyélem de Tambèla, sem partido; a pesquisa achou Rimtalba Jean Emmanuel Ouédraogo, primeiro-ministro; partido: sem partido; desde 2024-12-07. Melhor fonte: internacional.
- **Burundi (BI):** o Atlas mostra Gervais Ndirakobuca, sem partido; a pesquisa achou Nestor Ntahontuye, primeiro-ministro; partido não confirmado; desde 2025-08. Melhor fonte: internacional.
- **Chade (TD):** o Atlas mostra Albert Pahimi Padacké (National Rally for Democracy in Chad); a pesquisa achou Allamaye Halina, primeiro-ministro; partido: sem partido; desde 2024-05-23. Melhor fonte: só Wikipedia.
- **Gabão (GA):** o Atlas mostra Raymond Ndong Sima, sem partido; a pesquisa achou Brice Clotaire Oligui Nguema, presidente; partido não confirmado; data não confirmada. Melhor fonte: internacional.
- **Gana (GH):** o Atlas mostra Nana Akufo-Addo (New Patriotic Party); a pesquisa achou John Dramani Mahama, presidente; partido: Congresso Democrático Nacional (NDC); desde 2025-01-07. Melhor fonte: oficial do país.
- **Guiné-Bissau (GW):** o Atlas mostra Umaro Sissoco Embaló (Partido Africano para a Independência da Guiné e Cabo Verde); a pesquisa achou Ilídio Vieira Té, primeiro-ministro; partido: Madem G15; desde 2025-11-28. Melhor fonte: internacional.
- **Ilhas Salomão (SB):** o Atlas mostra Jeremiah Manele, sem partido; a pesquisa achou Matthew Wale, primeiro-ministro; partido: Partido Democrata (Solomon Islands Democratic Party); desde 2026-05-15. Melhor fonte: só Wikipedia.
- **Kuwait (KW):** o Atlas mostra Sabah Al-Khalid Al-Sabah, sem partido; a pesquisa achou Ahmad Al-Abdullah Al-Sabah, Primeiro-ministro; partido: sem partido; desde 2024-05-15. Melhor fonte: só Wikipedia.
- **Malaui (MW):** o Atlas mostra Lazarus Chakwera (Partido do Congresso do Malawi); a pesquisa achou Peter Mutharika, presidente (chefe de Estado e de governo); partido: Partido Progressista Democrático (DPP); desde 2025-10-04. Melhor fonte: imprensa.
- **Mongólia (MN):** o Atlas mostra Ukhnaagiin Khürelsükh (Partido Popular da Mongólia); a pesquisa achou Nyam-Osoryn Uchral, primeiro-ministro; partido: Partido Popular da Mongólia; desde 2026-03-30. Melhor fonte: só Wikipedia.
- **Nepal (NP):** o Atlas mostra Pushpa Kamal Dahal (Partido Comunista do Nepal (Centro Maoísta)); a pesquisa achou Balendra (Balen) Shah, primeiro-ministro; partido: Rastriya Swatantra Party (RSP); desde 2026-03-27. Melhor fonte: imprensa.
- **Quirguistão (KG):** o Atlas mostra Sooronbay Jeenbekov (Social Democratic Party of Kyrgyzstan); a pesquisa achou Adylbek Kasymaliev, presidente do Gabinete de Ministros (primeiro-ministro); partido não confirmado; desde 2024-12. Melhor fonte: imprensa.
- **RD Congo (CD):** o Atlas mostra Sylvestre Ilunga (Partido Popular pela Reconstrução e Democracia); a pesquisa achou Judith Suminwa Tuluka, primeira-ministra; partido: União pela Democracia e o Progresso Social (UDPS); desde 2024-04. Melhor fonte: internacional.
- **Sérvia (RS):** o Atlas mostra Ana Brnabić (Partido Progressista Sérvio); a pesquisa achou Đuro Macut, primeiro-ministro (provavelmente em exercício interino); partido: sem partido; desde 2025-04-16. Melhor fonte: só Wikipedia.
- **Sudão (SD):** o Atlas mostra Abdalla Hamdok, sem partido; a pesquisa achou Kamil Idris, primeiro-ministro; partido: sem partido; desde 2025-05-31. Melhor fonte: imprensa.
- **Tailândia (TH):** o Atlas mostra Peatongtarn Shinawatra (Partido Pheu Thai); a pesquisa achou Anutin Charnvirakul, primeiro-ministro; partido: Bhumjaithai; desde 2025-09-07. Melhor fonte: imprensa.
- **Vanuatu (VU):** o Atlas mostra Bob Loughman (Vanua'aku Pati); a pesquisa achou Jotham Napat, primeiro-ministro; partido: Partido dos Líderes de Vanuatu (Leaders Party of Vanuatu); desde 2025-02-11. Melhor fonte: só Wikipedia.
- **Vietnã (VN):** o Atlas mostra Phạm Minh Chính (Partido Comunista do Vietnã); a pesquisa achou Lê Minh Hưng, primeiro-ministro; partido: Partido Comunista do Vietnã; desde 2026-04-07. Melhor fonte: oficial do país.
- **Zâmbia (ZM):** o Atlas mostra Edgar Lungu (Frente Patriótica (Zâmbia)); a pesquisa achou Hakainde Hichilema, presidente (chefe de Estado e de governo); partido: Partido Unido para o Desenvolvimento Nacional (UPND); desde 2026-09-01. Melhor fonte: imprensa. A data é a posse do segundo mandato.

## Errado (26)

A pessoa pode até ser a certa; o que está errado é o partido ou o cargo. Nos países marcados com "chefe de Estado no Atlas", o Atlas mostra o chefe de Estado e o chefe de governo é a pessoa que a pesquisa achou.

- **Argélia (DZ):** o Atlas mostra Abdelmadjid Tebboune (Frente de Libertação Nacional) [chefe de Estado no Atlas]; a pesquisa achou Sifi Ghrieb, primeiro-ministro; partido não confirmado; desde 2025-09. Melhor fonte: internacional.
- **Chile (CL):** o Atlas mostra José Antonio Kast (Partido Republicano (Chile)); a pesquisa achou José Antonio Kast, presidente; partido: sem partido; desde 2026-03-11. Melhor fonte: oficial do país.
- **Chipre (CY):** o Atlas mostra Nikos Christodoulides (Unificação Democrata); a pesquisa achou Nikos Christodoulides, presidente (chefe de Estado e de governo); partido: sem partido (independente; deixou o Rally Democrático em 2023); desde 2023-02-28. Melhor fonte: só Wikipedia.
- **Costa do Marfim (CI):** o Atlas mostra Alassane Ouattara (Partido Democrata da Costa do Marfim) [chefe de Estado no Atlas]; a pesquisa achou Robert Beugré Mambé, primeiro-ministro; partido: Rassemblement des Houphouëtistes pour la Démocratie et la Paix (RHDP); desde 2023-10-17. Melhor fonte: imprensa.
- **Etiópia (ET):** o Atlas mostra Abiy Ahmed Ali (Frente Democrática Revolucionária do Povo Etíope); a pesquisa achou Abiy Ahmed Ali, primeiro-ministro; partido: Partido da Prosperidade; desde 2026-10-05. Melhor fonte: oficial do país. A data é a posse do mandato atual; a fonte oficial só confirma nome e cargo.
- **Fiji (FJ):** o Atlas mostra Sitiveni Rabuka (Soqosoqo ni Vakavulewa ni Taukei); a pesquisa achou Sitiveni Rabuka, primeiro-ministro; partido: Aliança do Povo (People's Alliance); desde 2022-12-24. Melhor fonte: só Wikipedia.
- **Gâmbia (GM):** o Atlas mostra Adama Barrow (UDP); a pesquisa achou Adama Barrow, presidente; partido: Partido Nacional do Povo (NPP); desde 2017-01-19. Melhor fonte: internacional.
- **Guiana (GY):** o Atlas mostra Mark Phillips (Partido Popular Progressista); a pesquisa achou Irfaan Ali, presidente (executivo); partido: Partido Popular Progressista/Cívico (PPP/C); desde 2020-08-02. Melhor fonte: só Wikipedia.
- **Guiné Equatorial (GQ):** o Atlas mostra Teodoro Obiang Nguema Mbasogo (Partido Democrático da Guiné Equatorial) [chefe de Estado no Atlas]; a pesquisa achou Manuel Osa Nsue Nsua, primeiro-ministro; partido não confirmado; desde 2024-08. Melhor fonte: imprensa.
- **Iêmen (YE):** o Atlas mostra Rashad al-Alimi (Congresso Geral do Povo) [chefe de Estado no Atlas]; a pesquisa achou Shaya al-Zindani, Primeiro-ministro (governo reconhecido internacionalmente); partido: Congresso Geral do Povo; desde 2026-02-06. Melhor fonte: só Wikipedia.
- **Ilhas Malvinas (FK):** o Atlas mostra Carlos III do Reino Unido, sem partido [chefe de Estado no Atlas]; a pesquisa achou Colin Martin-Reynolds (governador, representante do monarca), governador; partido: sem partido; desde 2025-07-29. Melhor fonte: oficial do país. A página oficial lida não cita o governador; isso veio da Wikipedia.
- **Iraque (IQ):** o Atlas mostra Nizar Amidi (União Patriótica do Curdistão) [chefe de Estado no Atlas]; a pesquisa achou Ali al-Zaidi, Primeiro-ministro; partido: independente (indicado pelo Quadro de Coordenação); desde 2026-05-14. Melhor fonte: só Wikipedia.
- **Laos (LA):** o Atlas mostra Thongloun Sisoulith (Partido Popular Revolucionário do Laos) [chefe de Estado no Atlas]; a pesquisa achou Saleumxay Kommasith, primeiro-ministro (chefe de governo); partido: Partido Popular Revolucionário do Laos (membro do Politburo, segundo trecho de busca); desde 2026-10-05. Melhor fonte: imprensa.
- **Mauritânia (MR):** o Atlas mostra Mohamed Ould Ghazouani (Union for the Republic) [chefe de Estado no Atlas]; a pesquisa achou Mokhtar Ould Djay, primeiro-ministro; partido não confirmado; desde 2024-08-02. Melhor fonte: internacional.
- **Moldávia (MD):** o Atlas mostra Maia Sandu (Partido Liberal Democrata da Moldávia) [chefe de Estado no Atlas]; a pesquisa achou Vasile Tofan, primeiro-ministro; partido: sem partido; desde 2026-07-21. Melhor fonte: imprensa.
- **Níger (NE):** o Atlas mostra Ali Lamine Zeine (National Movement for the Development of Society); a pesquisa achou Ali Mahaman Lamine Zeine, primeiro-ministro (e ministro da Economia e Finanças); partido: sem partido; desde 2023-08-08. Melhor fonte: internacional.
- **Palestina (PS):** o Atlas mostra Mahmoud Abbas (Fatah) [chefe de Estado no Atlas]; a pesquisa achou Mohammad Mustafa, Primeiro-ministro; partido não confirmado; data não confirmada. Melhor fonte: só Wikipedia.
- **Porto Rico (PR):** o Atlas mostra Jenniffer González (Partido Republicano); a pesquisa achou Jenniffer González Colón, governadora; partido: Partido Novo Progressista (PNP, pró-estadidade); desde 2025-01. Melhor fonte: imprensa.
- **Quênia (KE):** o Atlas mostra William Ruto (Jubilee Party of Kenya); a pesquisa achou William Ruto, presidente (chefe de Estado e de governo); partido: Aliança Democrática Unida (UDA); desde 2022-09-13. Melhor fonte: só Wikipedia.
- **Romênia (RO):** o Atlas mostra Nicușor Dan (Save Romania Union) [chefe de Estado no Atlas]; a pesquisa achou Luca Niculescu, primeiro-ministro; partido: sem partido; desde 2026-10-20. Melhor fonte: oficial do país.
- **Ruanda (RW):** o Atlas mostra Paul Kagame (Frente Patriótica de Ruanda) [chefe de Estado no Atlas]; a pesquisa achou Justin Nsengiyumva, primeiro-ministro (chefe de governo); partido: Partido Social Democrata (PSD); desde 2025-07-25. Melhor fonte: só Wikipedia.
- **Rússia (RU):** o Atlas mostra Mikhail Mishustin (Rússia Unida); a pesquisa achou Mikhail Mishustin, presidente do Governo (primeiro-ministro); partido: sem partido; desde 2020-01-16. Melhor fonte: oficial do país. A página oficial não cita partido; o "sem partido" é da Wikipedia.
- **Senegal (SN):** o Atlas mostra Bassirou Diomaye Diakhar Faye (African Patriots of Senegal for Work, Ethics and Fraternity); a pesquisa achou Ahmadou Al Aminou Lo, primeiro-ministro; partido: sem partido; desde 2026-05-25. Melhor fonte: internacional.
- **Sudão do Sul (SS):** o Atlas mostra Salva Kiir Mayardit (Exército Popular de Libertação do Sudão); a pesquisa achou Salva Kiir Mayardit, presidente (chefe de Estado e de governo); partido: Movimento de Libertação do Povo do Sudão (SPLM); desde 2011-07-09. Melhor fonte: imprensa.
- **Togo (TG):** o Atlas mostra Faure Gnassingbé (Rally of the Togolese People); a pesquisa achou Faure Gnassingbé, Presidente do Conselho de Ministros; partido: União pela República (UNIR); desde 2025-05-03. Melhor fonte: só Wikipedia.
- **Uzbequistão (UZ):** o Atlas mostra Shavkat Mirziyayev (Uzbekistan Liberal Democratic Party); a pesquisa achou Abdulla Aripov, primeiro-ministro; partido: Partido Liberal Democrático do Uzbequistão; desde 2016-12-14. Melhor fonte: imprensa.

## Incompleto (8)

Falta no Atlas algo que a pesquisa achou: o partido, a pessoa ou parte de um governo colegiado.

- **Bolívia (BO):** o Atlas mostra Rodrigo Paz Pereira, sem partido; a pesquisa achou Rodrigo Paz Pereira, presidente; partido: Partido Democrata Cristão (PDC); desde 2025-11-08. Melhor fonte: só Wikipedia.
- **Colômbia (CO):** o Atlas mostra Abelardo de la Espriella, sem partido; a pesquisa achou Abelardo de la Espriella, presidente; partido: Defensores da Pátria (movimento fundado por ele); desde 2026-08-07. Melhor fonte: só Wikipedia.
- **Líbia (LY):** o Atlas mostra Abdulhamid Dabaiba, sem partido; a pesquisa achou Abdul Hamid Dbeibah, primeiro-ministro do Governo de Unidade Nacional (Trípoli); partido: Líbia do Futuro (movimento que ele fundou); desde 2021-03-15. Melhor fonte: imprensa.
- **Nicarágua (NI):** o Atlas mostra Daniel Ortega (Frente Sandinista de Libertação Nacional); a pesquisa achou Daniel Ortega e Rosario Murillo, copresidentes; partido: Frente Sandinista de Libertação Nacional (FSLN); desde 2007. Melhor fonte: imprensa.
- **Nova Caledônia (NC):** o Atlas mostra Milakulo Tukumuli, sem partido; a pesquisa achou Milakulo Tukumuli, presidente do governo da Nova Caledônia; partido: Éveil Océanien; desde 2026-07-31. Melhor fonte: imprensa.
- **Paraguai (PY):** o Atlas mostra Pedro Alliana, sem partido; a pesquisa achou Pedro Alliana, presidente (interino, sucedeu Santiago Peña); partido: Partido Colorado (ANR); desde 2026-11-06. Melhor fonte: oficial do país. A fonte oficial só confirma que ele é o presidente.
- **Suíça (CH):** o Atlas mostra Conselho Federal, sem partido; a pesquisa achou Conselho Federal (colegiado de sete membros); presidente da Confederação em 2026: Guy Parmelin, órgão colegiado; presidente da Confederação (rotativo, anual); partido: Partido Popular Suíço (UDC/SVP), no caso do presidente de 2026; desde 2026. Melhor fonte: só Wikipedia.
- **Territórios Franceses do Sul (TF):** o Atlas não mostra ninguém; a pesquisa achou Mikaël Quimbert, prefeito e administrador superior (préfet, administrateur supérieur) dos TAAF; partido: sem partido; desde 2025-12. Melhor fonte: imprensa.

## Não confirmado (15)

Nome e cargo conferem; o que ficou em aberto é o partido que o Atlas mostra. A exceção é o Saara Ocidental. Onde a linha traz um partido, ele repete o do Atlas e não foi lido em página aberta.

- **Bósnia e Herzegovina (BA):** o Atlas mostra Borjana Krišto (Croatian Democratic Union of Bosnia and Herzegovina); a pesquisa achou Borjana Krišto, presidente do Conselho de Ministros; partido não confirmado; desde 2023-01-25. Melhor fonte: só Wikipedia.
- **Camarões (CM):** o Atlas mostra Joseph Dion Ngute (Reunião Democrática do Povo de Camarões); a pesquisa achou Joseph Dion Ngute, primeiro-ministro; partido não confirmado; data não confirmada. Melhor fonte: imprensa.
- **Canadá (CA):** o Atlas mostra Mark Carney (Partido Liberal do Canadá); a pesquisa achou Mark Carney, primeiro-ministro; partido: Partido Liberal do Canadá; desde 2025-03-14. Melhor fonte: internacional. O partido vem de trecho de busca.
- **Cazaquistão (KZ):** o Atlas mostra Oljas Bektenov (Amanat); a pesquisa achou Olzhas Bektenov, primeiro-ministro; partido não confirmado; desde 2024-02-06. Melhor fonte: oficial do país. Pessoa, cargo e data conferem em fonte oficial.
- **China (CN):** o Atlas mostra Li Qiang (Partido Comunista da China); a pesquisa achou Li Qiang, premier do Conselho de Estado; partido: Partido Comunista da China; desde 2023-03-11. Melhor fonte: só Wikipedia. O partido não foi lido em página aberta.
- **Congo (CG):** o Atlas mostra Anatole Collinet Makosso (Partido Congolês do Trabalho); a pesquisa achou Anatole Collinet Makosso, primeiro-ministro; partido não confirmado; desde 2021-05. Melhor fonte: imprensa.
- **Estados Unidos (US):** o Atlas mostra Donald Trump (Partido Republicano); a pesquisa achou Donald Trump, presidente (chefe de Estado e de governo); partido: Partido Republicano; data não confirmada. Melhor fonte: imprensa. O partido não foi lido em página aberta.
- **Guatemala (GT):** o Atlas mostra Bernardo Arévalo (Semilla Movement); a pesquisa achou Bernardo Arévalo, presidente; partido: Movimiento Semilla (eleito por ele; partido suspenso judicialmente); desde 2024-01. Melhor fonte: imprensa. O partido está suspenso e a filiação atual não foi confirmada.
- **Guiné (GN):** o Atlas mostra Bah Oury (Union of Democratic Forces of Guinea); a pesquisa achou Amadou Oury Bah (Bah Oury), primeiro-ministro; partido não confirmado; desde 2026-01-26. Melhor fonte: internacional.
- **Israel (IL):** o Atlas mostra Benjamin Netanyahu (Likud); a pesquisa achou Benjamin Netanyahu, Primeiro-ministro (governo de transição); partido: Likud; data não confirmada. Melhor fonte: só Wikipedia. O partido não foi lido em página aberta.
- **México (MX):** o Atlas mostra Claudia Sheinbaum (Movimento Regeneração Nacional); a pesquisa achou Claudia Sheinbaum Pardo, presidente (chefe de Estado e de governo); partido: Movimento Regeneração Nacional (Morena); desde 2024-10-01. Melhor fonte: internacional. O partido vem de trecho de busca.
- **Mianmar (MM):** o Atlas mostra Min Aung Hlaing (Union Solidarity and Development Party); a pesquisa achou Min Aung Hlaing, presidente (o cargo de primeiro-ministro foi extinto em 10/04/2026); partido não confirmado; desde 2026-04-10. Melhor fonte: imprensa.
- **Saara Ocidental (EH):** o Atlas não mostra ninguém e não há chefe de governo local a comparar. Melhor fonte: internacional. A fonte é a página da ONU, que só confirma a condição de território não autônomo.
- **Turcomenistão (TM):** o Atlas mostra Serdar Berdimuhammedow (Partido Democrático do Turcomenistão); a pesquisa achou Serdar Berdimuhamedow, presidente (chefe de Estado e de governo); partido não confirmado; desde 2022-03-19. Melhor fonte: só Wikipedia.
- **Uganda (UG):** o Atlas mostra Robinah Nabbanja (Movimento de Resistência Nacional); a pesquisa achou Robinah Nabbanja, primeira-ministra (líder de governo no Parlamento); partido não confirmado; desde 2026-05-26. Melhor fonte: oficial do país. A fonte oficial confirma nome e cargo.

## Quem manda de fato

`poderDeFato` está preenchido em 55 dos 173 países; nos demais, a pesquisa considerou que o chefe de governo é quem manda, ou não achou fonte para dizer o contrário. Alguns exemplos (a lista completa está no JSON):

- Afeganistão: chefe de governo Mohammad Hassan Akhund; poder de fato do Líder Supremo Hibatullah Akhundzada.
- Arábia Saudita: o príncipe herdeiro Mohammed bin Salman é descrito como governante de fato; o rei Salman é chefe de Estado.
- China: Xi Jinping, secretário-geral do PCCh, presidente da República e presidente da Comissão Militar Central; o chefe de governo é Li Qiang.
- Coreia do Norte: Kim Jong Un; chefe de governo Pak Thae-song.
- Irã: Líder Supremo Mojtaba Khamenei e a Guarda Revolucionária; chefe de governo Masoud Pezeshkian.
- Camboja: Hun Sen, presidente do Senado e do CPP (pai do primeiro-ministro Hun Manet).
- Paquistão: o marechal de campo Asim Munir, chefe do Exército e das Forças de Defesa; chefe de governo Shehbaz Sharif.
- Turcomenistão: Gurbanguly Berdimuhamedow, "Líder Nacional", que observadores externos dizem deter o poder real; o presidente é Serdar Berdimuhamedow.
- Catar, Essuatíni, Jordânia, Marrocos: o emir ou rei (no Catar, segundo a fonte, detém o poder efetivo; em Essuatíni, o poder executivo; em Jordânia e Marrocos, nomeia o primeiro-ministro).
- Egito, Tadjiquistão, Rússia: o presidente (Sisi, Rahmon, Putin) como poder de fato; o chefe de governo é o primeiro-ministro.

Nota de formato: em 8 países (Burkina Faso, Costa do Marfim, Guiné, Guiné-Bissau, Mali, Mauritânia, Níger, Senegal) os lotes de pesquisa gravaram `poderDeFato` como objeto `{cargo, nome}`. O script de junção passou a escrever esses casos como texto ("cargo nome"), como nos outros 47, e o JSON entregue só tem texto nesse campo. Em vários países o poder de fato é leitura de quem pesquisou a partir da fonte, não frase da fonte; a observação diz quando é assim.

## Padrões que ajudam a corrigir o coletor

1. **O Atlas mostra o chefe de Estado onde há um primeiro-ministro.** O Atlas rotula 23 países como "chefe de Estado". Em 8 está certo, porque o presidente chefia o governo (Botsuana, Coreia do Sul, Moçambique, Peru, Serra Leoa, Síria, Sri Lanka, Venezuela). Nos outros 15, o chefe de governo é outra pessoa: 12 estão como "errado" (Argélia, Costa do Marfim, Guiné Equatorial, Iêmen, Ilhas Malvinas, Iraque, Laos, Mauritânia, Moldávia, Palestina, Romênia, Ruanda) e 3 como "desatualizado" (Guiné-Bissau, Mongólia, Sérvia). O mesmo erro aparece com o rótulo "chefe de governo" apontando para o presidente onde existe primeiro-ministro (Senegal, Uzbequistão). O inverso também ocorre: cargo de primeiro-ministro extinto ou ausente (Benin, Gabão, Mianmar), em que o Atlas mostra um ex-primeiro-ministro ou o cargo antigo.
2. **Partido antigo, de outro grupo ou sem relação com o governante.** Etiópia (Atlas: EPRDF, que a pesquisa descreve como antiga coalizão), Fiji (SVT, partido que Rabuka integrou de 1991 a 2006), Quênia (Jubilee, até 2021), Gâmbia (UDP, partido de um opositor), Sudão do Sul (SPLA é o exército, o partido é o SPLM), Togo, Costa do Marfim, Chipre, Guiné (UFDG), Níger (MNSD, enquanto a Wikipedia o lista como independente). Em Marrocos, Hungria e Uganda a pesquisa também aponta divergência de nome ou partido não confirmado.
3. **Partido dissolvido, suspenso ou incorporado.** Guiné (UFDG, RPG e UFR dissolvidos em março de 2026), Mali (todos os partidos dissolvidos em 14/05/2025), Guatemala (Movimiento Semilla suspenso judicialmente), Cazaquistão (Amanat, que teria sido incorporado ao Adilet, informação de trecho de busca). O coletor não percebe que o partido deixou de existir.
4. **Governante independente ou que deixou o partido, mostrado com partido.** Chile (Kast renunciou à militância pouco depois de assumir), Rússia (Mishustin, independente segundo a Wikipedia), Chipre e Níger. No sentido contrário, o Atlas não mostra partido em 33 países: em 2 deles não mostra ninguém (Saara Ocidental e Territórios Franceses do Sul), o que dá os 31 chefes de governo sem partido citados no enunciado. A pesquisa achou partido em 7 dos 33: Bolívia, Colômbia, Ilhas Salomão, Líbia, Nova Caledônia, Paraguai e Suíça. Contagens por script. A maioria desses governantes assumiu em 2025 ou 2026 (Bolívia 2025-11-08, Colômbia 2026-08-07, Ilhas Salomão 2026-05-15, Nova Caledônia 2026-07-31, Paraguai 2026-11-06).
5. **Troca de governo que o Wikidata não acompanhou.** Dos 21 desatualizados, 14 têm `desde` em 2025 ou 2026 (contagem por script): Benin (2026-05-24), Burundi (2025-08), Gana (2025-01-07), Guiné-Bissau (2025-11-28, depois de golpe), Ilhas Salomão (2026-05-15), Malaui (2025-10-04), Mongólia (2026-03-30), Nepal (2026-03-27), Sérvia (2025-04-16), Sudão (2025-05-31), Tailândia (2025-09-07), Vanuatu (2025-02-11), Vietnã (2026-04-07) e Zâmbia (2026-09-01, que é a posse do segundo mandato). Em alguns, quem o Atlas mostra saiu há anos: Sudão (Hamdok renunciou em janeiro de 2022), Quirguistão (Jeenbekov, fora do poder desde 2020), Zâmbia (Lungu saiu em 2021), Gana (Akufo-Addo). Eleição, golpe, moção de desconfiança e renúncia aparecem nas observações como causa.
6. **Governo em transição na data da leitura.** Espanha (eleição antecipada em 29/11/2026), Suécia (votação do Riksdag em 30/11/2026), Nova Zelândia (eleição de 07/11/2026, governo interino), Israel (governo de transição após a eleição de 27/10/2026), Sérvia (presidente renunciou em 27/09/2026, eleição em 25/10/2026), Bósnia e Herzegovina (eleições gerais em 04/10/2026, sem novo Conselho de Ministros achado). Espanha, Suécia, Nova Zelândia e Israel estão `ok` hoje e podem mudar em dias. A Sérvia já está como desatualizada, com a ressalva de que o primeiro-ministro pode ser interino.
7. **Grafia do nome e do partido em outra língua.** Nomes: Bielorrússia (Tourchine, grafia francesa), Egito (Moustafa), Tunísia (Sara Zaafarani), Sri Lanka (Dissanayaka), Tanzânia (Samia Suluhu, sem Hassan), Cazaquistão (Oljas), Bahamas (Philip Edward Davis). Partidos em inglês ou em português de Portugal: Marrocos (Authenticity and Modernity Party), Botsuana (Umbrella for Democratic Change), Uzbequistão, Quênia, Togo, Mauritânia, Estônia ("Estónio"). Isso gera divergência falsa e dificulta o cruzamento por nome.
8. **Territórios não soberanos e entidades sem chefe de governo individual.** Ilhas Malvinas (o Atlas mostra o monarca), Nova Caledônia, Porto Rico (o Atlas mostra o Partido Republicano; a fonte dá o PNP local e o cargo de governadora), Territórios Franceses do Sul (o Atlas não mostra ninguém; há um prefeito nomeado), Saara Ocidental (nada a comparar), Groenlândia (ok), Palestina (o Atlas mostra só o presidente) e Suíça (colegiado de sete membros com presidência rotativa). O coletor trata todos como se houvesse um chefe de governo eleito.

## Conferência por amostragem

Feita no navegador em 30/11/2026, abrindo a fonte oficial de cada país; em Tailândia e Mianmar a fonte aberta foi o jornal oficial de outro governo, como a tabela diz. "Bate" quer dizer que a fonte confirma o que a pesquisa gravou; o que a página não diz está em "Não conferido".

Grupo A: 7 países marcados como errado ou desatualizado.

| País | Situação na pesquisa | Fonte oficial aberta | Resultado | Não conferido |
|---|---|---|---|---|
| Rússia | errado (partido) | government.ru/en/gov/persons/151/ | Bate: Mishustin, primeiro-ministro, posse em 16/01/2020 | Partido: a página oficial não cita; "sem partido" segue só com Wikipedia |
| Vietnã | desatualizado | vietnam.gov.vn/members-of-goverment | Bate: Lê Minh Hưng primeiro-ministro; Tô Lâm secretário-geral e presidente | Data da posse (07/04/2026) |
| Tailândia | desatualizado | thaigov.go.th barra robôs; usado o jornal oficial do governo do Vietnã (29/11/2026) | Bate, por via indireta: Anutin Charnvirakul primeiro-ministro | Partido e data da posse |
| Romênia | errado (o Atlas mostra o presidente) | gov.ro/en/government/the-cabinet-of-ministers | Bate: Luca-Alexandru Niculescu primeiro-ministro | Data da posse e "sem partido" |
| Chile | errado (partido) | Biblioteca do Congresso Nacional (bcn.cl); gob.cl barra robôs | Bate: Kast presidente desde 11/03/2026 e sem partido. Ajuste de redação: a renúncia à militância foi pouco depois de iniciar o mandato, não antes | Nada além disso |
| Gana | desatualizado | presidency.gov.gh/biography/ | Bate: Mahama presidente | Data da posse e partido |
| Cazaquistão | desatualizado | primeminister.kz (biografia) | Diverge. O Atlas mostra a pessoa certa (Bektenov), nomeado em 06/02/2024; a pesquisa tinha 31/08/2026, que é a recondução. Corrigido: `desde` = 2024-02-06 e situação = não confirmado | Partido (Amanat ou Adilet) |

Resultado do grupo: 7 países, 6 bateram, 1 divergiu (Cazaquistão, já corrigido no JSON), mais 1 ajuste de redação (Chile).

Conferências extras de C-01, fora do grupo:

| País | Fonte aberta | Resultado | Não conferido |
|---|---|---|---|
| Etiópia (errado, partido) | pmo.gov.et | Confirma Abiy Ahmed primeiro-ministro | Data original (2018) e partido |
| Paraguai (incompleto) | presidencia.gov.py | Chama Pedro Alliana de presidente da República | Data e circunstâncias da sucessão; partido |
| França (ok) | info.gouv.fr | Lista Sébastien Lecornu como primeiro-ministro em 30/11/2026 | Partido (só Wikipedia) |
| Mianmar (não confirmado) | jornal oficial do governo do Vietnã (29/11/2026) | Chama Min Aung Hlaing de presidente | Partido segue sem confirmação |

Tentativas que não deram em nada: Zâmbia (o site da Presidência não abriu; a comissão eleitoral só mostra avisos das eleições de 2026), thaigov.go.th e gob.cl (verificação anti-robô, não contornada), governo da Sérvia (srbija.gov.rs, erro 500; quem é o primeiro-ministro depois da eleição de 25/10/2026 não foi conferido).

A amostra é pequena: 11 dos 173 países (7 do grupo A e 4 extras). Ela confirma sobretudo nome e cargo, e quase nunca partido nem data de posse. Não permite dizer que os 162 restantes estão certos.

Depois da amostra, durante a revisão, mais duas páginas foram abertas para corrigir fontes: a da Presidência de Uganda (a pesquisa a listava como fonte sem ter aberto; ela chama Robinah Nabbanja de primeira-ministra) e a da ONU sobre territórios não autônomos (o Saara Ocidental estava sem nenhuma fonte).

## O que não foi verificado e por quê

- **162 países fora da amostra:** nada além do que os agentes de pesquisa leram e anotaram.
- **Partidos e datas de posse, mesmo na amostra:** a página oficial quase nunca cita; ficam só com Wikipedia ou imprensa.
- **Fatos vindos de trecho de busca, sem abrir a página:** 59 países têm observação que cita busca. Cada observação diz qual fato.
- **Campos null no JSON:** partido conferido null em 24 países; `desde` null em 12; chefe null em 1 (Saara Ocidental). Todos explicados na `observacao` de cada país. Contagem por script.
- **Saara Ocidental:** a única fonte é a página da ONU, que confirma só a condição de território não autônomo.
- **O campo `desde` não segue uma regra só.** Em pelo menos 8 países é a posse do mandato atual ou uma recondução (Angola, Bahamas, El Salvador, Etiópia, Guiné, Tanzânia, Uganda e Zâmbia); nos outros, pelo que as observações indicam, é o início do período contínuo no cargo. A observação de cada um desses 8 diz qual é a data gravada. Não foi uniformizado.
- **`desde` com data parcial:** 14 países têm só o ano (Nicarágua, República Centro-Africana, Suíça) ou só ano e mês (Argélia, Belize, Bielorrússia, Burundi, Congo, Guatemala, Guiné Equatorial, Porto Rico, Quirguistão, RD Congo, Territórios Franceses do Sul). As observações explicam.
- **Espectro político:** o número não foi avaliado, como o enunciado pede. Só foi apontado onde o partido usado parece errado.
- **Governos em mudança:** Espanha, Suécia, Nova Zelândia, Israel, Sérvia e Bósnia podem ter mudado depois da leitura.
- **Fatos de grande impacto apoiados só em Wikipedia ou trecho de busca,** que vale reabrir antes de usar: no Irã, a morte de Ali Khamenei em 28/02/2026 e a escolha de Mojtaba Khamenei; na Mongólia, a saída do presidente em 19/11/2026; na Sérvia, a renúncia de Vučić em 27/09/2026; na Colômbia, Abelardo de la Espriella presidente; no Paraguai, a destituição de Santiago Peña (o site oficial confirma só que Alliana é o presidente).

## Dúvidas em aberto para o dono e para a A-14

1. **Partido de quem foi eleito por um partido e saiu.** Mostrar "sem partido" (Chile, hoje) ou o partido pelo qual foi eleito (Partido Republicano)? Caso parecido: Guatemala (Arévalo, eleito pelo Movimiento Semilla, partido suspenso).
2. **Qual cargo mostrar quando há presidente e primeiro-ministro.** Chefe de Estado, chefe de governo ou os dois? Afeta pelo menos os 15 países do padrão 1, mais Senegal e Uzbequistão. A pesquisa deixou Ruanda e Mongólia como "decisão de produto". Uganda e Guiana são o mesmo desenho (presidente que chefia o governo, com primeiro-ministro) e ficaram em classes diferentes: na Guiana a pesquisa pôs o presidente como chefe de governo ("errado", porque o Atlas mostra o primeiro-ministro); em Uganda manteve a primeira-ministra e pôs o presidente em `poderDeFato`.
3. **Regra do `desde`.** Posse do mandato atual ou início do período contínuo no cargo? Hoje há os dois (ver "O que não foi verificado").
4. **Territórios e entidades sem chefe de governo individual.** Mostrar o governador ou administrador nomeado (Malvinas, Territórios Franceses do Sul), o chefe do governo local (Nova Caledônia, Porto Rico), ou nada? E qual partido em Porto Rico, o local ou o nacional? Saara Ocidental fica sem dados.
5. **Colegiados e copresidência.** Suíça (Conselho Federal, presidência rotativa) e Nicarágua (Ortega e Murillo): como representar duas pessoas ou um órgão.
6. **Poder de fato e governos rivais.** Exibir `poderDeFato` na interface? E, em Líbia e Iêmen, mostrar só o governo reconhecido pela ONU ou também o rival (Líbia: governo no leste; Iêmen: governo houthi em Sanaa)?
7. **Partido não confirmado.** Nos 14 países de "não confirmado" com nome e cargo certos, manter o partido que o Atlas mostra até alguém conferir, ou esconder?

## Como conferir

Pronto quando (enunciado):

```
node -e "JSON.parse(require('fs').readFileSync('codex/entregas/C-01-auditoria.json','utf8'))"
```

Contagem de países por situação (deve dar 173 no total: 103 ok, 26 errado, 21 desatualizado, 15 não confirmado, 8 incompleto):

```
node -e "const a=JSON.parse(require('fs').readFileSync('codex/entregas/C-01-auditoria.json','utf8'));const c={};a.forEach(p=>c[p.situacao]=(c[p.situacao]||0)+1);console.log(a.length,c)"
```

Para conferir o conteúdo: escolher países das listas "Desatualizado" e "Errado" e reabrir o endereço que está em `fontes`, começando pelos que têm só Wikipedia.
