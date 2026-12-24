# Pesquisa em lotes

Leia antes de dividir entre agentes uma pesquisa de muitos países.

Vale para tarefa que levanta dados de muitos países na web, dividida entre vários agentes (como a C-01 e a C-02). Quando a tarefa for do Codex, o arquivo dela em `codex/` repete estas regras.

- Antes de dividir, o pedido de cada lote leva as classes ou categorias permitidas, cada uma com a regra e um exemplo de caso de fronteira. Sem isso, cada lote classifica o mesmo caso de um jeito.
- Cada lote passa por um validador em script antes de ser aceito: tipo de cada campo, valores permitidos, toda fonte com endereço, data de leitura e tipo, e todo campo nulo com o motivo na observação.
- Memória do modelo não é fonte. Fato que veio de trecho de busca, sem abrir a página, fica marcado na observação, e o relatório diz em quantos países isso aconteceu.
- "Fonte oficial" é só o site do próprio governo, parlamento ou órgão eleitoral do país. Fonte de governo estrangeiro (como o diretório World Leaders da CIA) não conta como oficial, e o relatório diz quantos países dependem dela.
- Site oficial que não abre para leitura automática se confere pelo navegador. Verificação anti-robô não se contorna: registrar e tentar outra fonte oficial.
- Ordem: juntar os lotes, revisar os dados com outro modelo, corrigir, e só então escrever o relatório. As listas e as contagens do relatório saem do arquivo final por script, que também confere os números citados no texto.
- Modelos: redação do relatório em Sonnet 5.5; revisão dos dados e do relatório em Sonnet 5.5 (`revisor`, com o modelo trocado), com segunda passada quando a primeira mudar os dados; conferência no navegador pela orquestradora.
- A conferência antes de integrar (ver `docs/regras/codex.md`) é feita pelo navegador e começa pelos países em que o dado novo contradiz o que o Atlas mostra.
