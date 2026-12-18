# Imagens reais da unidade de Ormuz

Fotos e imagens de satélite que o plano visual da unidade (`codex/entregas/C-46-plano-visual.md`) pede. O dono aprovou o plano e autorizou o download em 2026-12-18.
Cada arquivo foi baixado do endereço original, reduzido para no máximo 1280 px de largura e regravado em JPEG (qualidade 80). Os originais não entram no repositório.

| Arquivo | Legenda no jogo | Crédito | Licença | Origem | Telas | Tamanho | Peso |
|---|---|---|---|---|---|---|---|
| `ormuz-terra.jpg` | Ormuz visto do espaço, 2 de dezembro de 2020 (arquivo). | MODIS Land Rapid Response Team, NASA GSFC | Domínio público (NASA) | [página](https://commons.wikimedia.org/wiki/File:Strait_of_Hormuz_%28MODIS_2020-12-04%29.jpg) | l1-1, l2-1 | 1280 × 997 | 164 kB |
| `petroleiro-iraque.jpg` | Petroleiro carregando em Al Basrah, Iraque, 5 de setembro de 2009 (arquivo). | U.S. Army photo by Spc. Darryl L. Montgomery. Courtesy Photo, War.gov, via DVIDS (https://www.dvidshub.site/image/9153036/oil-tanker-loads-up-al-basrah-oil-terminal-persian-gulf). | Domínio público (DVIDS), com aviso de não endosso | [página](https://www.dvidshub.net/image/9153036/oil-tanker-loads-up-al-basrah-oil-terminal-persian-gulf) | l1-3, l3-1 | 1000 × 670 | 108 kB |
| `singapura-noite.jpg` | Singapura e Malásia à noite, 26 de janeiro de 2024 (ISS070-E-80842, arquivo). | Image courtesy of the Earth Science and Remote Sensing Unit, NASA Johnson Space Center | Domínio público (NASA, fotografia da ISS) | [página](https://science.nasa.gov/earth/earth-observatory/singapore-and-malaysia-at-night-154170/) | l1-6 | 1280 × 1067 | 125 kB |
| `refinaria-cubatao.jpg` | Refinaria Presidente Bernardes, Cubatão (SP), 12 de abril de 2014 (arquivo). | enioprado | CC BY-SA 3.0 Unported | [página](https://commons.wikimedia.org/wiki/File:Refinaria_Presidente_Bernardes_-_panoramio_%281%29.jpg) | l4-1 | 1280 × 852 | 254 kB |
| `rodovia-br135.jpg` | Caminhões na BR-135, Maranhão, 24 de julho de 2012 (arquivo). | Agência CNT de Rodovias | CC BY 2.0 Generic | [página](https://commons.wikimedia.org/wiki/File:BR-135_no_Maranh%C3%A3o_-_2012.jpg) | l4-6, desfecho-3 | 1280 × 960 | 178 kB |
| `posto-bananal.jpg` | Posto em Bananal (SP), 3 de abril de 2011 (arquivo; os preços das placas são históricos). | Eduardo P | CC BY-SA 3.0 Unported | [página](https://commons.wikimedia.org/wiki/File:Posto_de_gasolina_Petrobras,_em_Bananal.jpg) | cena-A-2 | 1280 × 960 | 161 kB |
| `cabo-iss.jpg` | Sul da África visto da ISS, 5 de fevereiro de 2019 (ISS058-E-10543, arquivo). | Image courtesy of the Earth Science and Remote Sensing Unit, NASA Johnson Space Center | Domínio público (NASA, fotografia de astronauta) | [página](https://eol.jsc.nasa.gov/SearchPhotos/photo.pl?frame=10543&mission=ISS058&roll=E) | desfecho-7 | 1280 × 853 | 143 kB |

A ficha completa de cada imagem (endereço do original, SHA-256 do original e do arquivo daqui, licença com endereço, o que foi alterado) está em `creditos.json`, que o tocador lê para mostrar a legenda e o crédito (campo `imagem` da tela, ver `../LEIAME.md`).

`credito_curto` é o crédito que aparece sobre a foto, no botão "Foto: ..." (autor ou órgão e, nas imagens Creative Commons, a licença). O crédito completo, a licença com link, a página de origem e a alteração aparecem na folha que o botão abre.

## Regras de uso

- Toda imagem aparece com a legenda (que diz o ano) e o crédito. Nenhuma é do episódio de 2026: são fotos de arquivo, e a legenda diz isso.
- As três com licença Creative Commons (refinaria, rodovia e posto) pedem o nome do autor, o endereço da licença e a indicação de que a imagem foi reduzida. A refinaria e o posto são CC BY-SA 3.0: obra derivada delas só pode ser distribuída pela mesma licença, por uma versão posterior dela ou por licença compatível.
- A do petroleiro é de domínio público por ser obra de militar dos Estados Unidos em serviço; o DVIDS, que a distribui, marca o arquivo como PUBLIC DOMAIN e pede que o uso não dê a entender apoio das Forças Armadas dos Estados Unidos ao jogo. O crédito é o texto de atribuição que a página do DVIDS fornece, com o endereço que ela mesma escreve (dvidshub.site); a página conferida, no campo `pagina`, é a de dvidshub.net.
- As da NASA não têm direito autoral reservado; o crédito é mantido, como a NASA pede, e o uso não pode dar a entender apoio da NASA ao jogo.
- A foto do posto mostra preços de 2011 na placa: só entra com a legenda visível.

## Para trocar ou acrescentar uma imagem

Imagem nova só com ficha em `codex/entregas/` (licença da própria imagem conferida na página) e com a autorização do dono para baixar, dizendo nome, origem e tamanho. Depois, acrescentar a ficha em `creditos.json` (com as medidas e o SHA-256 do arquivo reduzido) e a linha nesta tabela.
