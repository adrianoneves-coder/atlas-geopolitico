# C-39 · Lugares e imagens de perto na trilha do petróleo

Pesquisa em 18/12/2026. A [lista de lugares](C-39-lugares.json) reúne as posições e a [lista de candidatas](C-39-imagens.json) reúne os créditos, endereços e condições por imagem. As [fichas das fontes](C-39-fontes-de-imagem.md) explicam as licenças. Nenhum arquivo de imagem foi adicionado ao projeto.

## Lugares

O validador extrai das cinco missões 12 nomes distintos em `marcadores`, `pontos`, `caminho`, `origem` e `destino`. Resolvi os nomes em 11 lugares (os dois destinos da Europa são variantes de rota do mesmo continente). Acrescentei 18 lugares a partir da leitura dos textos, incluindo mares, oceanos e regiões continentais mencionadas. São 29 lugares, 27 com posição e dois sem posição confirmada. Singapura entra pela cidade-estado, como pede a especificação. A lista distingue os nomes extraídos por script (`extraidos`) dos encontrados na leitura (`textos`).

As coordenadas vêm do P625 da [API do Wikidata](https://www.wikidata.org/w/api.php), consultada em 18/12/2026, licença [CC0](https://www.wikidata.org/wiki/Wikidata:Licensing). Usei a declaração preferencial quando a fonte distingue a prioridade. Em águas e continentes, o ponto é representativo de uma área com `area: true`. Para Yanbu e Fujairah, é o ponto urbano, sem precisão de terminal. O canal Phillips tem duas coordenadas publicadas sem preferência, e o trecho costeiro chinês mencionado na rota não tem porto especificado nem item localizado no Wikidata. Os dois campos ficaram nulos com os motivos e a alternativa de localização.

### Marcadores existentes

Distância de grande círculo com raio convencional de 6.371 km, arredondada a uma casa, entre as coordenadas de `atlas/data/manual.json` e o P625 lido na fonte em 18/12/2026.

| Marcador | Distância (km) |
|---|---:|
| Estreito de Malaca | 47,2 |
| Canal de Suez | 34,3 |
| Cabo da Boa Esperança | 29,4 |
| Estreito de Ormuz | 14,9 |
| Estreito de Gibraltar | 8,0 |
| Bab el-Mandeb | 7,5 |
| Canal do Panamá | 5,9 |
| Bósforo | 2,8 |

As diferenças de Malaca, Suez e cabo da Boa Esperança são especialmente relevantes em recorte local: a coordenada da fonte pode representar outro ponto da mesma passagem, e o jogo usa um ponto de toque ou de rota. Fica aberta a escolha da posição definitiva para cada uso na integração. Para Ormuz, a diferença de 14,9 km também merece conferência na aproximação.

## Fontes de imagem

| Fonte | Classe | Termos |
|---|---|---|
| NASA Earth Observatory | livre | [Página](https://science.nasa.gov/earth/faq/) |
| NASA Gateway to Astronaut Photography of Earth | livre | [Página](https://eol.jsc.nasa.gov/FAQ/) |
| NASA Worldview e GIBS | livre | [Página](https://earthdata.nasa.gov/s3fs-public/2025-04/NASA%20Worldview%20Webinar%20April%202025.pdf?VersionId=F48iCDZDnDWpYvFOtVYOaa9ROwS43d_n#page=19) |
| Copernicus Sentinel-2 — dados | livre com condição | [Página](https://sentinels.copernicus.eu/documents/247904/690755/Sentinel_Data_Legal_Notice) |
| ESA — galerias de Sentinel-2 sob CC BY-SA 3.0 IGO | livre com condição | [Página](https://visuals.earth.esa.int/terms-and-conditions) |
| USGS Landsat — EarthExplorer e LandsatLook | livre | [Página](https://www.usgs.gov/centers/eros/data-citation/) |
| Wikimedia Commons | livre com condição | [Página](https://commons.wikimedia.org/wiki/Commons:First_steps/Reuse) |
| Mapillary | livre com condição | [Página](https://help.mapillary.com/hc/en-us/articles/115001770409-CC-BY-SA-license-for-open-data) |
| KartaView | não conferido | [Página](https://kartaview.org/terms) |
| OpenStreetMap — ladrilhos padrão | livre com condição | [Página](https://operations.osmfoundation.org/policies/tiles/) |

Classificação de uso da obra individual: domínio público com crédito de cortesia é livre. CC BY e BY-SA foram classificadas como livre com condição, devido à obrigação de atribuir, informar mudanças, mencionar a licença e, em BY-SA, conservar licença compatível nas adaptações. Os dados brutos Sentinel têm aviso de origem e versão modificada. As galerias ESA exigem que a licença aberta esteja expressamente indicada na ficha.

A página dos termos do KartaView ficou incompleta no leitor e no navegador. A ficha registra a licença que aparece no índice de busca, mas a classe ficou "não conferido"; nenhuma candidata depende dela. Não houve criação de conta, chave ou cobrança. O Google Street View ficou fora da pesquisa de candidatas, seguindo a especificação.

## Candidatas

27 fichas para 25 dos 29 lugares. 17 lugares têm ao menos uma candidata livre, 8 só têm candidatas livres com condição e 4 ficam sem candidata. Há repetições justificadas para Bab el-Mandeb/mar Vermelho, Gibraltar/Atlântico e Lombok/Índico. A nota considera a sensação de proximidade e a utilidade visual para a missão, com nota 1 reservada a contexto mais distante.

| Lugar | Candidata (classe e nota) |
|---|---|
| Canal de Suez | [ISS-46 Suez Canal, Egypt.jpg](https://commons.wikimedia.org/wiki/File:ISS-46_Suez_Canal,_Egypt.jpg) (livre, 3) |
| Bab el-Mandeb | [Dust Blowing over the Red Sea](https://science.nasa.gov/earth/earth-observatory/dust-blowing-over-the-red-sea-11621/) (livre, 2) |
| Estreito de Ormuz | [Strait of Hormuz (MODIS 2020-12-04).jpg](https://commons.wikimedia.org/wiki/File:Strait_of_Hormuz_(MODIS_2020-12-04).jpg) (livre, 3) |
| Estreito de Malaca | [Strait of Malacca (36759635615).jpg](https://commons.wikimedia.org/wiki/File:Strait_of_Malacca_(36759635615).jpg) (livre com condição, 3) |
| Bósforo | [Istanbul and Bosporus big.jpg](https://commons.wikimedia.org/wiki/File:Istanbul_and_Bosporus_big.jpg) (livre, 3) |
| Estreito de Gibraltar | [STS059-238-074 Strait of Gibraltar.jpg](https://commons.wikimedia.org/wiki/File:STS059-238-074_Strait_of_Gibraltar.jpg) (livre, 3) |
| Canal do Panamá | [Panama Canal Gatun Locks.jpg](https://commons.wikimedia.org/wiki/File:Panama_Canal_Gatun_Locks.jpg) (livre com condição, 3)<br>[Panama Canal, Agua Clara locks, Control tower (Torre de control).jpg](https://commons.wikimedia.org/wiki/File:Panama_Canal,_Agua_Clara_locks,_Control_tower_(Torre_de_control).jpg) (livre com condição, 2) |
| Cabo da Boa Esperança | [Cape of Good Hope (Zaian 2008).JPG](https://commons.wikimedia.org/wiki/File:Cape_of_Good_Hope_(Zaian_2008).JPG) (livre, 3) |
| Golfo Pérsico | [PersianGulf vue satellite du golfe persique.jpg](https://commons.wikimedia.org/wiki/File:PersianGulf_vue_satellite_du_golfe_persique.jpg) (livre, 2) |
| Golfo de Omã | [Complex Beauty in the Gulf of Oman](https://science.nasa.gov/image-detail/oman-pace-20240317-lrg/) (livre, 2) |
| Mar Arábico | [Arabian Sea - n22e70.jpg](https://commons.wikimedia.org/wiki/File:Arabian_Sea_-_n22e70.jpg) (livre com condição, 2) |
| Yanbu | [Fm nasa yanbu saudi arabia - rotated.jpg](https://commons.wikimedia.org/wiki/File:Fm_nasa_yanbu_saudi_arabia_-_rotated.jpg) (livre, 2) |
| Fujairah | [Ciudad de Fuyaira, protegida por el relieve montañoso de la cordillera Hajar (cropped).jpg](https://commons.wikimedia.org/wiki/File:Ciudad_de_Fuyaira,_protegida_por_el_relieve_monta%C3%B1oso_de_la_cordillera_Hajar_(cropped).jpg) (livre com condição, 2) |
| Singapura | [1 singapore city skyline dusk panorama 2011.jpg](https://commons.wikimedia.org/wiki/File:1_singapore_city_skyline_dusk_panorama_2011.jpg) (livre com condição, 2)<br>[Singapore and Malaysia at Night](https://eol.jsc.nasa.gov/SearchPhotos/photo.pl?frame=80842&mission=ISS070&roll=E) (livre, 3) |
| Canal Phillips | — Nenhuma fotografia específica identificada que a ficha atribua ao canal Phillips. A foto da área de Singapura não isola essa passagem. |
| Estreito de Sunda | [Straat van soenda.jpg](https://commons.wikimedia.org/wiki/File:Straat_van_soenda.jpg) (livre com condição, 2) |
| Estreito de Lombok | [Clouds, cloudscape over Lombok Strait, Bali Sea, Gili Islands, West Nusa Tenggara, Indonesia.jpg](https://commons.wikimedia.org/wiki/File:Clouds,_cloudscape_over_Lombok_Strait,_Bali_Sea,_Gili_Islands,_West_Nusa_Tenggara,_Indonesia.jpg) (livre com condição, 2) |
| Mar do Sul da China | [Mar de China Meridional - BM WMS 2004.jpg](https://commons.wikimedia.org/wiki/File:Mar_de_China_Meridional_-_BM_WMS_2004.jpg) (livre, 2) |
| Costa da China no mar do Sul da China | — Destino amplo sem porto definido; não foi localizada foto de costa com correspondência inequívoca. |
| Mar Vermelho | [Dust Blowing over the Red Sea](https://science.nasa.gov/earth/earth-observatory/dust-blowing-over-the-red-sea-11621/) (livre, 2) |
| Mar Mediterrâneo | [ISS062-E-44814 Mediterranean Sunlight.jpeg](https://commons.wikimedia.org/wiki/File:ISS062-E-44814_Mediterranean_Sunlight.jpeg) (livre, 3) |
| Golfo de Áden | [STS-5 crew: eddies in the Gulf of Aden](https://www.nasa.gov/history/40-years-ago-sts-5-columbias-first-satellite-deploy-mission/) (livre, 3) |
| Oceano Índico | [Clouds, cloudscape over Lombok Strait, Bali Sea, Gili Islands, West Nusa Tenggara, Indonesia.jpg](https://commons.wikimedia.org/wiki/File:Clouds,_cloudscape_over_Lombok_Strait,_Bali_Sea,_Gili_Islands,_West_Nusa_Tenggara,_Indonesia.jpg) (livre com condição, 1) |
| Oceano Atlântico | [STS059-238-074 Strait of Gibraltar.jpg](https://commons.wikimedia.org/wiki/File:STS059-238-074_Strait_of_Gibraltar.jpg) (livre, 1) |
| Ásia | — Continente inteiro citado como direção/destino; imagens ortográficas encontradas sem aproximação útil. Veja Singapura e Malaca. |
| Leste da Ásia | [Taipei Night Skyline from Hongludi 20240113.jpg](https://commons.wikimedia.org/wiki/File:Taipei_Night_Skyline_from_Hongludi_20240113.jpg) (livre com condição, 1) |
| Europa | — Destino continental sem porto definido; mapas e globos não cumprem a sensação de proximidade. Veja a imagem do Mediterrâneo. |
| África | [Africa satellite orthographic.jpg](https://commons.wikimedia.org/wiki/File:Africa_satellite_orthographic.jpg) (livre, 1) |
| Sul da África | [Composite satellite image of South Africa ,Eswatini and Lesotho.jpg](https://commons.wikimedia.org/wiki/File:Composite_satellite_image_of_South_Africa_,Eswatini_and_Lesotho.jpg) (livre, 1) |

### Três imagens que recomendo

- [Ormuz em cores naturais (2020)](https://commons.wikimedia.org/wiki/File:Strait_of_Hormuz_(MODIS_2020-12-04).jpg), nota 3, livre. As margens e a península tornam a saída do Golfo visível.
- [Malaca perto de Singapura (2017)](https://commons.wikimedia.org/wiki/File:Strait_of_Malacca_(36759635615).jpg), nota 3, CC BY 2.0. A imagem de drone mostra embarcações e paisagem portuária de perto; a ficha localiza a fotografia perto de Singapura.
- [Singapura e Malásia à noite (2024)](https://eol.jsc.nasa.gov/SearchPhotos/photo.pl?frame=80842&mission=ISS070&roll=E), nota 3, livre. A luz dos portos e das cidades faz a escala da atividade aparecer no escuro.

## Dá para cobrir todos os lugares só com imagem livre?

Não. Há 17 lugares com candidata livre, 8 com imagem comercial condicionada e 4 sem candidata. As lacunas são o canal Phillips, o trecho costeiro chinês sem porto definido, Ásia e Europa como destinos continentais. Uma fotografia da área de Singapura não garante que se esteja vendo especificamente Phillips. Os pontos continentais pedem escolha de portos ou trechos representativos para uma vista de perto. Malaca, Panamá, Sunda, Lombok, Fujairah, mar Arábico, Índico e leste da Ásia têm neste levantamento apenas opções condicionadas. Em Yanbu e Fujairah as opções mostram a cidade e não confirmam o terminal do oleoduto.

## Verificações e pendências

- Todas as páginas das candidatas e a licença individual foram consultadas. Os metadados do Commons foram lidos também pelo endpoint `imageinfo`. Houve limite HTTP 429 no Commons e nas tentativas de HEAD do servidor de arquivos. Parei as consultas automáticas desse serviço após o limite e consultei alternativas oficiais da NASA. As imagens com HEAD indisponível mantêm o tamanho exato publicado no metadado da ficha, com a origem indicada. São 11 fichas com Content-Length confirmado e 16 com tamanho de metadados. Todas têm dimensões e bytes.
- Onze fichas correspondentes a dez imagens abertas visualmente no navegador têm campo de rótulos preenchido. Nas outras 16, os rótulos embutidos não puderam ser confirmados e ficam nulos com motivo. As notas delas são avaliações a partir da descrição da página, não inspeção direta do arquivo.
- A ficha do golfo de Omã da NASA indica 17/05/2024, enquanto a [matéria](https://science.nasa.gov/earth/earth-observatory/complex-beauty-in-the-gulf-of-oman-152765/) identifica aquisição em 17/03/2024. A data fica nula até resolver a divergência. As imagens da NASA são históricas e contextualizam lugares; não documentam diretamente a crise de 2026.
- Apenas uma ficha de fonte (KartaView, sem candidata) contém informação obtida exclusivamente de trecho de busca após tentativas de abertura. Nenhuma imagem candidata ou posição teve esse tipo de fonte.
- A classificação supõe uso no conteúdo editorial do jogo. Antes de escolher e baixar, conferir a legenda original, restrições individuais e os rótulos das candidatas que ficaram sem confirmação.

`node codex/entregas/C-39-validar.mjs` termina em "OK: nenhum erro" e reproduz a tabela de distâncias e as contagens de cobertura acima. `node --check codex/entregas/C-39-validar.mjs` passou, assim como `node atlas/tools/check-data.mjs` (apenas aviso de cache de cobertura local ausente). Nenhuma imagem foi incluída no repositório.
