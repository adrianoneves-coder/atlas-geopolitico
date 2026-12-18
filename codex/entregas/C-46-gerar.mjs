import { readFileSync, writeFileSync } from 'node:fs';

const ler = nome => JSON.parse(readFileSync(new URL(nome, import.meta.url), 'utf8'));
const plano = ler('C-46-plano-visual.json');
const matriz = ler('C-46-imagens.json');
const roteiro = ler('C-41-quadros.json');
const fatos = new Map([
  ...ler('C-41-fatos.json').fatos,
  ...ler('C-43-fatos.json').fatos,
  ...plano.fatos_novos
].map(f => [f.id, f]));
const titulos = {
  ...Object.fromEntries(roteiro.licoes.map(l => [l.id, l.titulo])),
  'cena-A': 'Cena · abertura A',
  'cena-B': 'Cena · abertura B',
  desfecho: 'Cena · desfecho'
};
const tipos = ['mapa', 'animacao', 'foto', 'satelite', 'grafico', 'numero', 'documento', 'personagem'];
const rotulos = { mapa: 'Mapa', animacao: 'Animação', foto: 'Foto', satelite: 'Satélite',
  grafico: 'Gráfico', numero: 'Número', documento: 'Documento', personagem: 'Personagem' };
const chave = t => t.bloco + '-' + t.tela;
const mapaImagens = new Map(matriz.imagens.map(i => [i.id, i]));
const mapaTelas = new Map(matriz.telas.map(t => [chave(t), t]));
const contagem = telas => Object.fromEntries(tipos.map(tipo => [tipo, telas.filter(t => t.tipo === tipo).length]));
const totais = contagem(plano.telas);
const porcentagem = (100 * totais.mapa / plano.telas.length).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
const porBloco = Object.fromEntries(Object.keys(titulos).map(id => [id, contagem(plano.telas.filter(t => t.bloco === id))]));
const cobertura = { livre: 0, 'livre com condição': 0, sem: 0 };
const lacunas = [];
for (const t of matriz.telas) {
  const classes = t.candidatas.map(id => mapaImagens.get(id).classe);
  if (classes.includes('livre')) cobertura.livre++;
  else if (classes.length) cobertura['livre com condição']++;
  else {
    cobertura.sem++;
    lacunas.push(chave(t) + ' — ' + t.motivo);
  }
}
const linkFato = id => {
  const f = fatos.get(id);
  return '[' + f.fonte.nome + ', ' + f.ano + '](' + f.fonte.url + ')';
};
const br = v => v.toLocaleString('pt-BR', { maximumFractionDigits: 5 });
const linhas = [
  '# Ormuz · plano visual da unidade',
  '',
  'O que se vê em cada tela do roteiro aprovado. Escolha as imagens de arquivo pelo crédito e pela legenda. Toda foto tem a época indicada; os movimentos ilustrativos levam o selo de simulação.',
  '',
  '| Visual principal | Antes | Proposta |',
  '| --- | ---: | ---: |',
  ...tipos.map(tipo => '| ' + rotulos[tipo] + ' | ' + (tipo === 'mapa' ? 46 : 0) + ' | ' + totais[tipo] + ' |'),
  '| **Total** | **46** | **46** |',
  '',
  '**Mapas principais: ' + totais.mapa + ' de 46 (' + porcentagem + '%).**',
  '',
  'Fotos e satélites contam também quando entram depois do toque. Os links abrem os arquivos originais ou a versão indicada na ficha.',
  ''
];

for (const [id, titulo] of Object.entries(titulos)) {
  linhas.push('## ' + titulo, '');
  for (const t of plano.telas.filter(tela => tela.bloco === id)) {
    const tipo = rotulos[t.tipo] + (t.apoio ? ' + ' + rotulos[t.apoio] : '');
    linhas.push(t.tela + '. **' + t.resumo + '** · ' + tipo + '. ' + t.aparece);
    if (t.numero) {
      const n = t.numero;
      linhas.push('   - ' + br(n.valor) + ' ' + n.unidade + ' · ' + n.fonte + ', ' + n.ano + ' ([fonte](' + fatos.get(n.fato_id).fonte.url + ')).');
    }
    if (t.grafico) {
      const g = t.grafico;
      linhas.push('   - ' + g.tipo + ' (' + g.unidade + ') · ' +
        g.pontos.map(p => p.rotulo + ' — ' + (p.qualificador ? p.qualificador + ' ' : '') + br(p.valor) + ' (' + linkFato(p.fato_id) + ')').join(' / ') + '.');
    }
    if (t.documento) {
      const d = t.documento;
      linhas.push('   - [' + d.orgao + ', ' + d.data + ' · ' + d.titulo + '](' + d.url + ') — “' + d.citacao + '”.' + (d.obs ? ' ' + d.obs : ''));
    }
    const simulacao = t.simulacao ?? t.animacao;
    if (simulacao) linhas.push('   - **Simulação.** ' + simulacao.premissa);
    const lista = mapaTelas.get(chave(t));
    if (lista?.candidatas.length) {
      const melhores = lista.candidatas.map(c => mapaImagens.get(c)).sort((a, b) =>
        b.nota - a.nota || Number(b.classe === 'livre') - Number(a.classe === 'livre'));
      const m = melhores[0];
      linhas.push('', '   ![' + m.legenda + '](<' + m.arquivo + '>)', '',
        '   *' + m.legenda + ' — ' + m.titulo + ' · ' + m.credito + ' · [' + m.licenca + '](' + m.licenca_url + ') · [ficha da imagem](' + m.pagina + ').*');
      if (m.condicoes) linhas.push('   - ' + m.condicoes);
      if (melhores.length > 1) linhas.push('   - Alternativas: ' + melhores.slice(1).map(i => '[' + i.legenda + '](' + i.pagina + ')').join(' / ') + '.');
    } else if (lista) {
      linhas.push('   - Imagem pendente: ' + lista.motivo);
    }
    if (t.excecao) linhas.push('   - Exceção: ' + t.excecao);
    linhas.push('');
  }
}

linhas.push('## Imagens que ficaram sem candidata', '',
  ...(lacunas.length ? lacunas.map(l => '- ' + l) : ['Todas as telas com foto ou satélite têm pelo menos uma candidata.']),
  '', 'A arte dos personagens será escolhida na C-47. Os gráficos são desenhados pelo jogo com os dados das fontes.', '');
writeFileSync(new URL('C-46-plano-visual.md', import.meta.url), linhas.join('\n'));
console.log(JSON.stringify({ totais, porBloco, cobertura, lacunas,
  imagens_distintas: matriz.imagens.length, excecoes: plano.telas.filter(t => t.excecao).map(chave) }, null, 2));
