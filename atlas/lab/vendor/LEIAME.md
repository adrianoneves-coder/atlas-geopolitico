# Arquivos de terceiros do laboratório (vendor)

Cópias locais usadas só pelo laboratório (`atlas/lab/`). O Atlas principal não carrega nada desta pasta; os arquivos dele ficam em `atlas/vendor/`.
Entram no repositório como vieram, sem edição.

| Arquivo | Pacote | Versão | Licença | Origem | Baixado em | Bytes | SHA-256 |
|---|---|---|---|---|---|---|---|
| `countries-50m.json` | world-atlas | 2.0.2 | ISC | https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json | 2026-12-16 | 756420 | `04342cdc1e3016bcd7db1630de95684d67b79fe3c8c460321e87aef469502394` |

`countries-50m.json` é o contorno detalhado dos países (241 geometrias, cerca de 80 mil pontos nos arcos), usado pelo mapa do tocador de unidades (`atlas/lab/unidade/mapa.js`) nas vistas de perto. Ele chega depois da primeira tela; sem ele, o tocador segue com o contorno leve (`atlas/vendor/countries-110m.json`). Cinco geometrias não têm código de país (Somalilândia, Kosovo, Chipre do Norte, Territórios do Oceano Índico e Geleira de Siachen): aparecem como terra comum.

Para atualizar: baixar de novo do endereço com a versão nova, conferir a licença no registro do npm e refazer a tabela (versão, data, bytes e `sha256sum`).
