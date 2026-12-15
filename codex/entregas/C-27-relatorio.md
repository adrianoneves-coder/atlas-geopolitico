# C-27 · Legenda sem sobreposição no computador

**O que muda:** A legenda do globo se ajusta entre os painéis e deixa o perfil do país livre para leitura.

## O que faz

Acima de 900 px, layoutGlobe mede as bordas das laterais e centraliza o globo horizontalmente na área livre. Um ResizeObserver detecta mudanças de tamanho dos painéis. #legend e #topbar respeitam os limites --limite-esq e --limite-dir. A legenda usa a largura natural até alcançar o limite. As faixas e itens de .lg-block e .lg-cats quebram linha quando necessário, sem esconder detalhes. A escala pode encolher e a legenda alta ganha rolagem vertical com foco pelo teclado. renderLegend volta ao início ao trocar de camada no computador. O CSS móvel foi preservado.

## Como conferir

Abrir o Atlas servido em HTTP com `#pais=BR&camada=infl&sem=nenhum`. Alternar PIB nominal, inflação, religião predominante, regime político e autossuficiência em petróleo e gás. Testar nos temas Escuro e Verde clássico.

- Em 1280 × 720 e na largura solicitada de 901 px (innerWidth medido de 902), nos dois temas e nas cinco camadas, a distância da legenda aos dois painéis foi de pelo menos 14 px. Nenhum transbordamento horizontal da legenda. A barra superior também ficou entre os painéis.
- Em largura estreita a legenda alta rola na vertical. Enter na explicação de inflação abriu o diálogo e Esc devolveu o foco ao botão.
- Em 900 × 720, 375 × 812 e 844 × 390 a navegação voltou ao modelo móvel, sem tabindex na legenda. Vistos perfil e globo a 375, globo em paisagem e retorno ao computador. A rolagem horizontal interna da escala móvel continua a cargo da C-29. Sem erros registrados no console durante esses testes.
- Passaram `node --check atlas/js/app.js` e `node atlas/tools/check-data.mjs` com OK: nenhum erro e um aviso de cache de cobertura ausente.

## Não verificado

Simulação no navegador. Sem teste em aparelho físico, zoom nativo ampliado, redução de movimento, largura interna de exatamente 901 ou painel redimensionável da futura C-28. A conferência independente cabe ao Claude.

## Quem fez

- Implementação: Codex
