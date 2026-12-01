# C-06 · Relatório

## O que foi feito
- Criado `README.md` na raiz, com as dez seções pedidas, na ordem da tarefa.
- Este relatório.
- Nenhum outro arquivo foi alterado.

## Como as tabelas foram conferidas
- Tabela de camadas: script em Node leu o bloco `const LAYERS = [...]` de `atlas/js/app.js` por expressão regular (`id`, `grupo`, `nome`, `nota`) e gerou o Markdown. Resultado: 15 camadas, 15 notas, sem sobra nem falta. A nota da camada de alinhamento usa `D.meta.onu.ano`, substituído por 2024 (valor de `meta.onu.ano`). Algumas camadas (PIB nominal e per capita, produção de petróleo e de gás, espectro político) têm nota curta ou sem fonte nomeada; foram copiadas como estão, e a fonte delas está na tabela seguinte.
- Tabela de fontes: script executou `data.js` num contexto isolado (`vm`) e imprimiu os 14 itens de `meta.fontes` (indicador, fonte, link), na ordem original. Data da coleta: `meta.geradoEm` = 2026-11-30.
- Os dois scripts ficaram fora do repositório.

## Comandos de "Como rodar" executados
- Servidor: `python -m http.server 5199` dentro de `atlas/` (porta 5199 no lugar da 5173, que estava ocupada). `index.html`, `js/data.js`, `js/app.js` e `data/roteiros/exemplo.json` responderam 200. Processo encerrado em seguida (confirmado: sem resposta).
- `node atlas/tools/check-data.mjs`: "OK: nenhum erro, 1 aviso(s)" (aviso: falta o cache de cobertura, que é local).

## Não verificado
- `abrir-atlas.cmd` não foi executado (abriria navegador e deixaria servidor ligado); descrito a partir da leitura do arquivo.
- `node atlas/tools/build-data.mjs` não foi executado: sem cache na cópia de trabalho, ele baixaria tudo da rede. Descrição baseada nos comentários e no código.
- Funcionalidades foram conferidas lendo `app.js` e `index.html`, não no navegador. O site no ar só foi checado por requisição HTTP (200).
- Links: 200 para o site, o repositório, WITS, UCDP, OWID, Ember, Wikidata, Global Party Survey, WGI e doi.org (202). `data.worldbank.org` (três links) respondeu 403 ao `curl`, provavelmente bloqueio de cliente automatizado; `db.nomics.world/IMF` não respondeu (timeout). Precisam ser abertos num navegador.
- A frase sobre ParlGov "democracias da OCDE e da UE" e "cerca de 50 produtores" vem de comentários do código, não de abertura das fontes.

## Pendências e dúvidas
- Licença: o README diz "Licença: a definir". O dono precisa escolher uma.
- Defasagem do espectro político após 2019 e "quem governa pode ter mudado" são inferências do texto, não números.
- O README descreve a apresentação como existente (modo P, roteiro `exemplo`); se esse recurso ainda estiver só em validação no backlog, conferir antes de publicar.
