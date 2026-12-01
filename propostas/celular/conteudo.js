/* Conteúdo comum dos três protótipos.
   Todos os números foram lidos do Atlas em 30/11/2026 (perfil do Brasil, comparação Brasil x Argentina
   e ranking de PIB nominal). A posição das marcas nas réguas é aproximada: serve só para o desenho. */
window.PROTO = (() => {
  const CAMADAS = [
    { g: 'Economia', itens: ['PIB nominal', 'PIB per capita', 'Valor da bolsa', 'Balança comercial'] },
    { g: 'Energia', itens: ['Autossuficiência em petróleo e gás', 'Saldo comercial de combustíveis', 'Produção de petróleo', 'Produção de gás natural', 'Eletricidade de baixo carbono'] },
    { g: 'Sociedade e política', itens: ['Religião predominante', 'Espectro político', 'Alinhamento EUA ↔ China', 'Risco de tensão política', 'Gasto militar', 'Gasto militar (% do PIB)'] },
  ];
  const MARCADORES = ['Zonas de conflito', 'Rotas de comércio', 'Gargalos marítimos'];
  // As duas camadas que mudam o globo no protótipo (há captura de tela das duas).
  const LEGENDA = {
    'PIB nominal': { g: 'pib', nota: 'Banco Mundial · 168 de 173 países', ticks: ['US$ 1 bi', 'US$ 200 bi', 'US$ 40 tri'] },
    'Espectro político': { g: 'pol', nota: 'posição do partido no poder · 137 de 173 países', ticks: ['Esquerda', 'Centro', 'Direita'] },
  };
  const RANKING = [
    ['Estados Unidos', 'US$ 30,77 tri', 100], ['China', 'US$ 19,5 tri', 63], ['Alemanha', 'US$ 5,05 tri', 16],
    ['Japão', 'US$ 4,44 tri', 14], ['Reino Unido', 'US$ 4 tri', 13], ['Índia', 'US$ 3,96 tri', 13],
    ['França', 'US$ 3,37 tri', 11], ['Rússia', 'US$ 2,56 tri', 8],
  ];
  const BRASIL = { pos: 11, nome: 'Brasil', valor: 'US$ 2,28 tri', pct: 7 };
  const BUSCA = ['Brasil', 'Argentina', 'Estados Unidos', 'China', 'Índia', 'Alemanha', 'Rússia', 'Reino Unido'];
  const BANDEIRA = 'https://flagcdn.com/w80/br.png';   // a mesma origem das bandeiras do Atlas

  const ano = a => `<span class="ano">${a}</span>`;
  const hb = (l, pct) => `<div class="hb"><span>${l}</span><span class="bar" style="width:${pct}%"></span><span class="num">${String(pct).replace('.', ',')}%</span></div>`;
  const fluxo = (dir, nm, v) => `<div class="fluxo"><span class="d ${dir}">${dir === 'out' ? '→' : '←'}</span><span class="nm">${nm}</span><span class="num">${v}</span></div>`;

  const SECOES = [
    { id: 'resumo', nome: 'Resumo', html: `
      <div class="blocos">
        <div class="bloco"><div class="k">PIB nominal ${ano(2025)}</div><div class="v">US$ 2,28 tri</div></div>
        <div class="bloco"><div class="k">PIB per capita ${ano(2025)}</div><div class="v">US$ 10.700</div></div>
        <div class="bloco"><div class="k">Valor da bolsa ${ano(2025)}</div><div class="v">US$ 871 bi</div></div>
        <div class="bloco"><div class="k">População ${ano(2025)}</div><div class="v">213 mi</div></div>
      </div>
      <div class="acoes">
        <button class="acao" data-aviso="Abriria o comparador">Comparar</button>
        <button class="acao" data-aviso="Geraria o cartão do país">Cartão</button>
        <button class="acao" data-aviso="Abriria o compartilhar do celular">Enviar</button>
      </div>` },
    { id: 'politica', nome: 'Política', html: `
      <div class="gov">Luiz Inácio Lula da Silva · Partido dos Trabalhadores<small>chefe de governo</small></div>
      <div class="med"><div class="med-topo"><span>Espectro político</span><b>Esquerda</b></div>
        <div class="trilho div"><span class="marca" style="left:14%"></span></div><div class="polos"><span>Esquerda</span><span>Direita</span></div></div>
      <div class="med"><div class="med-topo"><span>Votos na ONU ${ano(2024)}</span><b>Vota muito mais com a China</b></div>
        <div class="trilho div"><span class="marca" style="left:16%"></span></div><div class="polos"><span>China</span><span>EUA</span></div></div>
      <p class="txt">Votou igual aos EUA em <b>37%</b> das vezes e igual à China em <b>79%</b>.</p>
      <div class="med"><div class="med-topo"><span>Risco de tensão política ${ano(2025)}</span><b>Moderado · 58/100</b></div>
        <div class="trilho"><span class="ench" style="width:58%;background:var(--warning)"></span></div></div>
      <p class="txt">Gasto militar ${ano(2025)}: <b>US$ 24 bi</b> no ano, 1,1% do PIB.</p>
      <p class="txt">Violência organizada ${ano('11/2025 a 10/2026')}: <b>416 mortes</b> em 292 eventos registrados.</p>` },
    { id: 'energia', nome: 'Energia', html: `
      <div class="med"><div class="med-topo"><span>Petróleo ${ano(2024)}</span><b>produz 1,5× o que consome</b></div><p class="sub">Produção 182 Mtep · consumo 123 Mtep · 4% da produção mundial</p></div>
      <div class="med"><div class="med-topo"><span>Gás natural ${ano(2024)}</span><b>produz 73% do que consome</b></div><p class="sub">Produção 20 Mtep · consumo 27 Mtep</p></div>
      <div class="med"><div class="med-topo"><span>Carvão ${ano(2024)}</span><b>produz 20% do que consome</b></div><p class="sub">Produção 2,6 Mtep · consumo 13 Mtep</p></div>
      <div class="sec"><h3>De onde vem a eletricidade ${ano(2025)}</h3>
        ${hb('Hidrelétrica', 52)}${hb('Eólica', 16)}${hb('Solar', 12)}${hb('Gás natural', 7.3)}${hb('Biomassa e outras', 7.3)}
        <p class="txt">Baixo carbono (nuclear + renováveis): <b>89%</b></p></div>` },
    { id: 'comercio', nome: 'Comércio', html: `
      <div class="blocos">
        <div class="bloco"><div class="k">Exportações ${ano(2025)}</div><div class="v">US$ 348 bi</div></div>
        <div class="bloco"><div class="k">Importações ${ano(2025)}</div><div class="v">US$ 294 bi</div></div>
      </div>
      <p class="txt" style="margin-top:8px">Saldo: <b>+US$ 55 bi</b> (superávit)</p>
      <div class="sec"><h3>O que mais exporta ${ano(2023)}</h3>
        ${hb('Produtos vegetais', 24)}${hb('Petróleo, gás e carvão', 16)}${hb('Alimentos e bebidas', 12)}${hb('Minérios', 11)}${hb('Produtos animais', 7)}</div>
      <div class="sec"><h3>Para onde exporta ${ano(2023)}</h3>
        ${fluxo('out', 'China', 'US$ 104 bi')}${fluxo('out', 'Estados Unidos', 'US$ 38 bi')}${fluxo('out', 'Argentina', 'US$ 17 bi')}${fluxo('out', 'Países Baixos', 'US$ 12 bi')}${fluxo('out', 'México', 'US$ 8,6 bi')}</div>
      <div class="sec"><h3>De onde importa ${ano(2023)}</h3>
        ${fluxo('in', 'China', 'US$ 56 bi')}${fluxo('in', 'Estados Unidos', 'US$ 40 bi')}${fluxo('in', 'Alemanha', 'US$ 14 bi')}${fluxo('in', 'Argentina', 'US$ 12 bi')}${fluxo('in', 'Rússia', 'US$ 11 bi')}</div>` },
    { id: 'sociedade', nome: 'Sociedade', html: `
      <div class="sec"><h3>Religião predominante ${ano(2020)}</h3>
        <p class="txt"><b>Cristianismo</b> · cristãos 81% · sem religião 13% · outras religiões 5,7%</p></div>
      <div class="sec"><h3>Principais empresas <span class="ano">curadoria manual</span></h3>
        <div class="chips"><span>Petrobras</span><span>Itaú Unibanco</span><span>Vale</span></div></div>` },
  ];

  // Brasil x Argentina, como no comparador do Atlas.
  const COMPARAR = [
    ['PIB nominal', 'US$ 2,28 tri', 'US$ 683 bi'], ['PIB per capita', 'US$ 10.700', 'US$ 14.900'], ['Valor da bolsa', 'US$ 871 bi', 'US$ 53 bi'],
    ['População', '213 mi', '46 mi'], ['Exportações', 'US$ 348 bi', 'US$ 87 bi'], ['Importações', 'US$ 294 bi', 'US$ 76 bi'],
    ['Risco de tensão política', '58/100', '47/100'], ['Gasto militar', 'US$ 24 bi', 'US$ 3,9 bi'], ['Gasto militar (% do PIB)', '1,1%', '0,6%'],
    ['Produção de petróleo', '182 Mtep', '59 Mtep'], ['Produção de gás natural', '20 Mtep', '38 Mtep'], ['Eletricidade de baixo carbono', '89%', '42%'],
  ];

  const linhaRk = (pos, nm, v, pct, extra = '') =>
    `<button class="linha" ${extra}><span class="pos">${pos}</span><span class="nm">${nm}</span><span class="barra"><i style="width:${pct}%"></i></span><span class="num">${v}</span></button>`;
  const rankingHTML = () => RANKING.map((r, i) => linhaRk(i + 1, r[0], r[1], r[2], 'data-aviso="No protótipo, só o Brasil abre"')).join('') +
    linhaRk(BRASIL.pos, BRASIL.nome, BRASIL.valor, BRASIL.pct, 'data-pais aria-current="true"');

  let tAviso;
  function aviso(msg) {
    const el = document.querySelector('.aviso'); if (!el) return;
    el.textContent = msg; el.classList.add('on');
    clearTimeout(tAviso); tAviso = setTimeout(() => el.classList.remove('on'), 1800);
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-aviso]'); if (b) aviso(b.dataset.aviso); });

  return { CAMADAS, MARCADORES, LEGENDA, RANKING, BRASIL, BUSCA, BANDEIRA, SECOES, COMPARAR, rankingHTML, linhaRk, aviso };
})();
