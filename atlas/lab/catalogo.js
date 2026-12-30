/*
 * Laboratório · Catálogo: a página do laboratório, montada a partir de catalogo.json (formato em LEIAME.md, nesta pasta).
 *
 * Quatro vistas, uma por vez, pelo endereço: #avaliar (a de entrada: o que é novo), #jogo, #animacoes e #imagens. Os
 * números do alto levam a #aprovado, #refazer e #aposentado, que mostram a situação inteira. #cena/<nome> abre a galeria
 * de animações naquela cena.
 *
 * O catálogo só muda no repositório. O que o dono marca aqui (aprovo, não serve, ver depois, nota) fica no aparelho, na
 * chave "atlas-lab-catalogo", e sai pelo botão "Copiar retorno", para colar no chat. Nada vai para a rede:
 *   { "versao": 1, "marcas": { "<id>": { "marca": "aprovo" | "nao-serve" | "ver-depois" | null, "nota": "...",
 *                                        "base": "...", "copiado": false } } }
 * "base" resume a linha do catálogo na hora da marcação: depois de copiada, a marcação some sozinha quando a linha muda
 * (o retorno foi registrado). Marcação que ainda não foi copiada nunca some sozinha. Sem localStorage, tudo funciona,
 * mas vale só até fechar a página.
 *
 * Animações: cada cena é a do tocador (unidade/vinhetas.js), com os textos da primeira tela que a usa. Ela só existe na
 * página enquanto aparece na janela, no máximo MAX_ANDANDO se mexem ao mesmo tempo e as outras ficam em pausa.
 */
(function () {
  'use strict';

  const CHAVE = 'atlas-lab-catalogo', VERSAO = 1, MAX_NOTA = 500, MAX_ANDANDO = 4;
  const V = new URL(document.currentScript.src).searchParams.get('v') || '';
  const comVersao = url => (V ? `${url}?v=${V}` : url);

  const AREAS = [
    { id: 'jogo', nome: 'Jogo', tipos: ['unidade', 'parte', 'tela'] },
    { id: 'animacoes', nome: 'Animações', tipos: ['cena', 'prototipo'] },
    { id: 'imagens', nome: 'Imagens', tipos: ['imagem', 'desenho'] },
  ];
  const JORNADAS = { dinheiro: 'Jornada do dinheiro', petroleo: 'Petróleo' };
  // os grupos de imagem, na ordem da página; grupo que não está aqui aparece no fim, com o próprio nome
  const GRUPOS_DE_IMAGEM = {
    turma: 'A turma: rostos e expressões', epoca: 'A turma com roupa de época', desenhos: 'Desenhos de referência',
    cenarios: 'Cenários, navios e caminhão', fotos: 'Fotos das lições', 'rumo-lia': 'Rumo e Lia',
  };
  // na ordem em que aparecem dentro de um grupo
  const SITUACOES = {
    refazer: { nome: 'Refazer', sinal: '↻', o_que: 'você disse que está ruim, e ainda está no ar' },
    'em avaliação': { nome: 'Em avaliação', sinal: '…', o_que: 'você já comentou, mas ainda não decidiu' },
    aprovado: { nome: 'Aprovado', sinal: '✓', o_que: 'você aprovou' },
    'sem avaliação': { nome: 'Sem avaliação', sinal: '○', o_que: 'você ainda não falou disso' },
    aposentado: { nome: 'Aposentado', sinal: '✕', o_que: 'não vai mais ser usado, mas ainda abre' },
  };
  const ORDEM = Object.keys(SITUACOES);
  const JA_COPIOU = 'Você já copiou este retorno.';
  const MARCAS = { aprovo: 'Aprovo', 'nao-serve': 'Não serve', 'ver-depois': 'Ver depois' };

  const el = (tag, classe, conteudo) => {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (conteudo != null) e.textContent = conteudo;
    return e;
  };
  const botao = (classe, conteudo) => { const b = el('button', classe, conteudo); b.type = 'button'; return b; };
  const link = (href, conteudo, classe) => { const a = el('a', classe, conteudo); a.href = href; return a; };
  const contar = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  const dataBr = d => d.split('-').reverse().join('/');
  const comDatas = t => t.replace(/\b\d{4}-\d{2}-\d{2}\b/g, dataBr);   // no catálogo, AAAA-MM-DD; na tela, dia/mês/ano
  const kb = b => `${Math.max(1, Math.round(b / 1024))} KB`;
  const ehObjeto = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const minuscula = s => s.charAt(0).toLowerCase() + s.slice(1);

  const vista = document.getElementById('vista'), barra = document.getElementById('barra');
  let itens = [], avisos = {};   // "avisos": uma frase a mais no alto de uma área, escrita no catálogo
  const porId = new Map();

  /* ============================================================ o retorno guardado no aparelho */
  let guarda = false;
  try {
    localStorage.setItem(`${CHAVE}-teste`, '1');
    localStorage.removeItem(`${CHAVE}-teste`);
    guarda = true;
  } catch { /* sem armazenamento: as marcações valem até fechar a página */ }
  let marcas = {};
  const base = i => [i.situacao, i.data || '', i.novo ? i.novo.data : ''].join('|');

  function lerMarcas() {
    if (!guarda) return;
    const lidas = {};
    try {
      const d = JSON.parse(localStorage.getItem(CHAVE));
      if (ehObjeto(d) && d.versao === VERSAO && ehObjeto(d.marcas)) {
        for (const [id, m] of Object.entries(d.marcas)) {
          if (!ehObjeto(m)) continue;
          const marca = Object.prototype.hasOwnProperty.call(MARCAS, m.marca) ? m.marca : null;
          const nota = typeof m.nota === 'string' ? m.nota.slice(0, MAX_NOTA) : '';
          if (!marca && !nota.trim()) continue;
          const item = porId.get(id);
          if (m.copiado === true && (!item || base(item) !== m.base)) continue;   // já foi registrado no catálogo
          lidas[id] = { marca, nota, base: String(m.base || ''), copiado: m.copiado === true };
        }
      }
    } catch { /* conteúdo estragado conta como vazio */ }
    marcas = lidas;
  }
  function gravar() {
    if (guarda) {
      try { localStorage.setItem(CHAVE, JSON.stringify({ versao: VERSAO, marcas })); }
      catch { guarda = false; }   // encheu ou foi bloqueado no meio: segue na memória, com o aviso na barra
    }
    desenharBarra();
    if (aoMudar) aoMudar();
  }
  function marcar(item, marca, nota) {
    if (!marca && !nota.trim()) delete marcas[item.id];
    else marcas[item.id] = { marca, nota, base: base(item), copiado: false };
    gravar();
  }
  const marcaDe = item => (marcas[item.id] ? marcas[item.id].marca : null);

  function nomeInteiro(id) {
    const item = porId.get(id);
    if (!item) return id;
    if (item.tipo === 'parte') { const u = porId.get(paiDe(item)); return u ? `${nomeDaUnidade(u)} · ${item.nome}` : item.nome; }
    if (item.tipo === 'unidade') return JORNADAS[item.grupo] ? `${JORNADAS[item.grupo]} · ${item.nome}` : item.nome;
    if (item.tipo === 'cena') return `Animação · ${item.nome}`;
    if (item.tipo === 'imagem') return `Imagem · ${item.nome}`;
    return item.nome;
  }
  // na ordem do catálogo; o que não está mais nele vai para o fim
  const marcados = () => [...itens.map(i => i.id).filter(id => marcas[id]), ...Object.keys(marcas).filter(id => !porId.has(id))];
  function textoDoRetorno() {
    const ids = marcados();
    const blocos = [['Retorno do catálogo', V && `versão ${V}`, contar(ids.length, 'item', 'itens')].filter(Boolean).join(' · ')];
    for (const id of ids) {
      const m = marcas[id];
      blocos.push([`${id} · ${nomeInteiro(id)}`, `[${m.marca ? MARCAS[m.marca] : 'Só nota'}] ${m.nota.trim().replace(/\s*\n\s*/g, '\n')}`.trim()].join('\n'));
    }
    return blocos.join('\n\n');
  }

  // a barra do pé: quantas marcações há e o botão de copiar. Só aparece quando há o que copiar
  let barraPronta = null;
  function desenharBarra() {
    if (!barraPronta) {
      const linha = el('div'), conta = el('p'), copiar = botao('botao', 'Copiar retorno'), area = el('textarea');
      conta.setAttribute('role', 'status');
      area.readOnly = true;
      area.hidden = true;
      area.setAttribute('aria-label', 'Texto do retorno');
      copiar.addEventListener('click', async () => {
        const texto = textoDoRetorno();
        try {
          await navigator.clipboard.writeText(texto);
          for (const m of Object.values(marcas)) m.copiado = true;
          gravar();
          for (const f of document.querySelectorAll('.avaliar .feito')) if (f.textContent) f.textContent = JA_COPIOU;
          conta.textContent = 'Copiado. Agora é só colar no chat.';
        } catch {
          area.value = texto;
          area.hidden = false;
          conta.textContent = 'Não consegui copiar sozinho. Selecione o texto e copie.';
          area.focus();
          area.select();
        }
      });
      linha.append(conta, copiar);
      barra.append(linha, area);
      barraPronta = { conta, area };
    }
    const ids = marcados(), novas = ids.filter(id => !marcas[id].copiado).length;
    barra.hidden = !ids.length;
    document.body.classList.toggle('com-barra', ids.length > 0);
    barraPronta.area.hidden = true;
    barraPronta.conta.textContent = `${contar(ids.length, 'item marcado', 'itens marcados')}${!novas ? ', já copiado'.concat(ids.length === 1 ? '' : 's') : ''}.${guarda ? '' : ' Este navegador não guarda: copie antes de sair.'}`;
  }

  /* ============================================================ peças dos cartões */
  const paiDe = parte => parte.id.split('/')[0];
  const curto = nome => nome.split(':')[0];
  // "Dinheiro, unidade 1"; as amostras ficam com o nome delas
  const nomeDaUnidade = u => (JORNADAS[u.grupo] ? `${u.grupo === 'dinheiro' ? 'Dinheiro' : 'Petróleo'}, ${minuscula(curto(u.nome))}` : u.nome);
  const porSituacao = lista => lista.map((i, n) => [i, n]).sort((a, b) => ORDEM.indexOf(a[0].situacao) - ORDEM.indexOf(b[0].situacao) || a[1] - b[1]).map(x => x[0]);

  function selo(situacao) {
    const s = SITUACOES[situacao], e = el('span', 'selo');
    e.dataset.s = situacao;
    const sinal = el('span', null, s.sinal);
    sinal.setAttribute('aria-hidden', 'true');
    e.append(sinal, s.nome);
    return e;
  }
  function citacao(item) {
    const q = el('blockquote', null, `“${item.frase}”`);
    q.append(el('footer', null, `Você, em ${dataBr(item.data)}${item.via ? `, segundo ${item.via.replace(/^relato/, 'o relato')}` : ''}`));
    return q;
  }

  // o painel de avaliar: três escolhas e uma nota. "aberto" o deixa à vista; senão, um botão o abre
  let serie = 0;
  function avaliacao(item, aberto) {
    const n = ++serie, m = marcas[item.id];
    const form = el('div', 'avaliar'), grupo = el('fieldset');
    form.id = `avaliar-${n}`;
    grupo.append(el('legend', 'so-leitor', `Sua avaliação de ${nomeInteiro(item.id)}`));
    const radios = Object.entries(MARCAS).map(([valor, nome]) => {
      const l = el('label', 'opcao'), r = el('input');
      r.type = 'radio'; r.name = `marca-${n}`; r.value = valor;
      r.checked = !!m && m.marca === valor;
      l.append(r, el('span', null, nome));
      grupo.append(l);
      return r;
    });
    const rotulo = el('label', 'nota', 'Nota (opcional)'), nota = el('textarea');
    nota.rows = 1;
    nota.maxLength = MAX_NOTA;
    nota.value = m ? m.nota : '';
    rotulo.append(nota);
    const feito = el('p', 'feito');
    feito.setAttribute('role', 'status');
    const tirar = botao('botao', 'Desmarcar');
    form.append(grupo, rotulo, feito, tirar);

    const abrir = botao('botao abrir-painel', '');
    abrir.setAttribute('aria-controls', form.id);
    const mostrar = sim => { form.hidden = !sim; abrir.setAttribute('aria-expanded', String(sim)); };
    const escolhida = () => { const r = radios.find(x => x.checked); return r ? r.value : null; };
    const dizer = () => {
      const marca = escolhida(), tem = !!marcas[item.id];
      tirar.hidden = !tem;
      abrir.textContent = marca ? `Marcado: ${MARCAS[marca]}` : tem ? 'Com nota sua' : 'Avaliar';
      feito.textContent = tem && marcas[item.id].copiado ? JA_COPIOU : tem ? (guarda ? 'Guardado neste aparelho. Falta copiar o retorno.' : 'Marcado. Falta copiar o retorno.') : '';
    };
    const mudou = () => { marcar(item, escolhida(), nota.value); dizer(); };
    radios.forEach(r => r.addEventListener('change', mudou));
    nota.addEventListener('input', mudou);
    tirar.addEventListener('click', () => {
      radios.forEach(r => { r.checked = false; });
      nota.value = '';
      mudou();
      radios[0].focus({ preventScroll: true });
    });
    abrir.addEventListener('click', () => mostrar(form.hidden));
    dizer();
    mostrar(!!aberto);
    return { abrir, form };
  }

  // onde a coisa é usada: a cena e a foto vêm das unidades; o resto, do campo "onde"
  function usosEmTexto(usos) {
    const partes = new Map();
    for (const u of usos) { if (!partes.has(u.parte)) partes.set(u.parte, []); partes.get(u.parte).push(u.tela); }
    const p = el('p', 'usos', 'Usada em: ');
    [...partes].slice(0, 4).forEach(([id, telas], i) => {
      const parte = porId.get(id), unidade = parte && porId.get(paiDe(parte));
      const numeros = telas.filter(t => t !== 'abertura');
      const quais = [telas.includes('abertura') && 'abertura', numeros.length && `${numeros.length === 1 ? 'tela' : 'telas'} ${numeros.join(', ').replace(/, (\d+)$/, ' e $1')}`].filter(Boolean).join(' e ');
      if (i) p.append('; ');
      p.append(parte ? link(parte.endereco, `${nomeDaUnidade(unidade)}, ${curto(parte.nome).replace(/^(Lição|Cena)/, minuscula)}`) : id, ` (${quais})`);
    });
    if (partes.size > 4) p.append(` e mais ${partes.size - 4}`);
    p.append('.');
    return p;
  }

  function cartao(item, op) {
    const o = op || {};
    const c = el('article', `cartao ${item.tipo}`);
    c.dataset.id = item.id;
    const externo = /^https:/.test(item.endereco);
    if (item.tipo === 'imagem') c.append(figura(item));
    if (item.tipo === 'cena') c.append(...palcoDaCena(item.id.slice('cena/'.length)));
    if (o.novidade) c.append(el('p', 'quando', `Novo em ${dataBr(item.novo.data)}`));
    const h = el('h4'), nome = o.novidade || (o.inteiro && item.tipo === 'parte') ? nomeInteiro(item.id) : item.nome;
    if (item.tipo === 'cena') h.textContent = nome;
    else {
      c.classList.add('abre');
      const a = link(item.endereco, nome);
      if (externo || item.tipo === 'imagem') { a.target = '_blank'; a.rel = 'noopener'; a.append(el('span', 'so-leitor', ' (abre em outra aba)')); }
      h.append(a);
    }
    c.append(h, selo(item.situacao));
    if (o.novidade) c.append(el('p', 'mudou', item.novo.mudou));
    if (item.tipo === 'cena') c.append(el('p', null, maiuscula(oQueE(item.id.slice('cena/'.length)))));
    else if (item.resumo) c.append(el('p', null, item.resumo));
    if (item.frase && !o.semFrase) c.append(citacao(item));
    if (item.nota) c.append(el('p', null, comDatas(item.nota)));
    if (item.arquivos) c.append(el('p', null, `Peso: ${kb(item.arquivos[0].bytes)}${item.arquivos[1] ? ` (grande: ${kb(item.arquivos[1].bytes)})` : ''}`));
    const chave = item.tipo === 'cena' ? item.id : item.id.startsWith('foto/') || item.id.startsWith('imagem/foto/') ? `foto/${item.id.split('/').pop()}` : null;
    const usos = chave && indice ? indice.usos.get(chave) || [] : null;
    if (usos && usos.length) c.append(usosEmTexto(usos));
    else if (usos) c.append(el('p', null, 'Não aparece em nenhuma lição.'));
    if (item.onde) c.append(el('p', null, comDatas(item.onde)));

    const av = avaliacao(item, o.aberto), acoes = el('div', 'acoes');
    if (o.novidade) {
      const abre = link(item.endereco === './' ? '#animacoes' : item.endereco, item.endereco === './' ? 'Ver as animações' : 'Abrir', 'botao forte');
      abre.setAttribute('aria-label', `${abre.textContent}: ${nome}`);
      acoes.append(abre);
    }
    // o cartão inteiro já é o link do título: aqui vai só a aparência de botão, para se ver que ele abre
    else if (['unidade', 'parte', 'tela', 'prototipo'].includes(item.tipo)) {
      const b = el('span', 'botao forte', item.tipo === 'parte' ? 'Jogar' : 'Abrir');
      b.setAttribute('aria-hidden', 'true');
      acoes.append(b);
    }
    if (!o.aberto) acoes.append(av.abrir);
    if (acoes.childNodes.length) c.append(acoes);
    c.append(av.form);
    return c;
  }
  const maiuscula = s => (s ? `${s.charAt(0).toUpperCase()}${s.slice(1)}.` : '');
  function figura(item) {
    const f = el('div', `figura${/\.(jpg|webp)$/.test(item.arquivos[0].arquivo) ? ' cheia' : ''}`), i = el('img');
    i.loading = 'lazy';
    i.decoding = 'async';
    i.alt = '';   // o nome vem logo abaixo, no título
    i.src = item.arquivos[0].arquivo;
    f.append(i);
    return f;
  }
  function grade(lista, classe, op) {
    const g = el('div', `grade${classe ? ` ${classe}` : ''}`);
    g.append(...lista.map(i => cartao(i, op)));
    return g;
  }
  // a grade certa para cada tipo; "lista" é de um tipo só, ou de tipos com o mesmo jeito de cartão
  const gradeDe = (lista, op) => grade(lista, lista[0].tipo === 'cena' ? 'cenas' : ['imagem', 'desenho'].includes(lista[0].tipo) ? 'imagens' : '', op);
  // quando a mesma frase vale para o grupo inteiro (as roupas de época), ela aparece uma vez, no alto
  function comFraseUmaVez(lista, op) {
    const [a] = lista, igual = lista.length > 1 && a.frase && lista.every(i => i.frase === a.frase && i.data === a.data);
    if (!igual) return [gradeDe(lista, op)];
    const q = el('div', 'frase-do-grupo');
    q.append(citacao(a));
    return [q, gradeDe(lista, { ...op, semFrase: true })];
  }

  // seção que se abre: o nome, quantas coisas há dentro e o que pede atenção
  function bloco(nome, conta, lista, aberto, montar, classe) {
    const d = el('details', `bloco${classe ? ` ${classe}` : ''}`), s = el('summary');
    s.append(el('span', 'nome', nome), el('span', 'conta', conta));
    if (lista[0] && lista[0].tipo === 'unidade' && lista[0].grupo !== 'antigo') s.append(selo(lista[0].situacao));
    const refazer = lista.filter(i => i.situacao === 'refazer').length;
    if (refazer) { const e = selo('refazer'); e.append(` ${refazer}`); s.append(e); }
    const dentro = el('div', 'dentro');
    d.append(s, dentro);
    // só é montada quando abre: a seção fechada não cria cena nem imagem
    let montada = false;
    const abrir = () => { if (d.open && !montada) { montada = true; dentro.append(...montar()); vigiarCenas(dentro); } };
    d.addEventListener('toggle', abrir);
    d.abrirJa = () => { d.open = true; abrir(); };
    if (aberto) d.abrirJa();
    d.ids = new Set(lista.map(i => i.id));
    return d;
  }

  /* ============================================================ as cenas animadas */
  let indice = null;       // { usos: Map(id -> [{ parte, tela, info, certa }]) }, das unidades do catálogo
  // o CSS do tocador, para dentro do shadow root de cada cena: assim ele não mexe no resto da página. As variáveis que
  // ele põe em ":root" passam a valer no ":host", a caixa da cena
  let folhaDaCena = null;
  let cssDaCena = '';
  const reduzir = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  const script = src => new Promise((ok, erro) => {
    const s = el('script');
    s.src = comVersao(src);
    s.onload = ok;
    s.onerror = () => erro(new Error(`não carregou ${src}`));
    document.head.append(s);
  });
  const pedir = async (url, tipo) => {
    const r = await fetch(comVersao(url));
    if (!r.ok) throw new Error(`${url}: ${r.status}`);
    return tipo === 'texto' ? r.text() : r.json();
  };
  let carga = null;
  // o que as galerias precisam e o resto da página não: os módulos do tocador e as unidades. Uma vez só
  function carregarUnidades() {
    if (!carga) {
      carga = (async () => {
        await script('unidade/nucleo.js');
        await Promise.all([script('unidade/pecas.js').then(() => script('unidade/vinhetas.js')), pedir('unidade/unidade.css', 'texto').then(t => { cssDaCena = t.replace(/:root\b/g, ':host'); })]);
        const N = window.LabNucleo, cat = window.LabVinhetas.catalogo;
        const usos = new Map();
        const somar = (chave, uso) => { if (!usos.has(chave)) usos.set(chave, []); usos.get(chave).push(uso); };
        const unidades = await Promise.all(itens.filter(i => i.tipo === 'unidade').map(async i => {
          try { return { id: i.id, dados: await pedir(`unidade/unidades/${i.id}.json`) }; }
          catch (e) { console.warn(`Catálogo: ${e.message}`); return null; }
        }));
        for (const u of unidades.filter(Boolean)) {
          for (const p of N.partes(u.dados)) {
            const parte = `${u.id}/${p.id}`, ab = N.aberturaDaParte(p, { vinhetas: cat, palco: null });
            if (ab && ab.vinheta) somar(`cena/${ab.vinheta.nome}`, { parte, tela: 'abertura', info: ab.vinheta });
            p.telas.forEach((t, n) => {
              const v = N.vinhetaDaTela(t, cat), foto = N.imagemDaTela(t);
              if (v) somar(`cena/${v.nome}`, { parte, tela: n + 1, info: v, certa: t.certa });
              if (foto) somar(`foto/${foto.id}`, { parte, tela: n + 1 });
            });
          }
        }
        indice = { usos };
      })();
      carga.catch(() => { carga = null; });   // a próxima visita tenta de novo
    }
    return carga;
  }
  const oQueE = nome => { const c = window.LabVinhetas && window.LabVinhetas.catalogo[nome]; return c ? c.o_que : ''; };

  const palcos = new Map();   // nome -> { host, botoes, mostrar, esconder, pausar }: uma camada por cena, reaproveitada
  function palcoDaCena(nome) {
    if (!palcos.has(nome)) palcos.set(nome, criarPalco(nome));
    const p = palcos.get(nome);
    return [p.host, p.texto, p.botoes];
  }
  function criarPalco(nome) {
    const usos = (indice && indice.usos.get(`cena/${nome}`)) || [];
    const uso = usos.find(u => u.tela !== 'abertura') || usos[0] || { info: { nome, descricao: null, p: {} } };
    const host = el('div', 'cena-palco');
    host.dataset.cena = nome;
    host.inert = true;   // é para ver: as paradas de "caminho" não se tocam aqui. O texto alternativo fica no parágrafo
    const raiz = host.attachShadow({ mode: 'open' });
    try {
      if (!folhaDaCena) { folhaDaCena = new CSSStyleSheet(); folhaDaCena.replaceSync(cssDaCena); }
      raiz.adoptedStyleSheets = [folhaDaCena];
    } catch { raiz.append(el('style', null, cssDaCena)); }
    raiz.append(el('style', null, '.palco-mapa.na-galeria { height: 100%; min-height: 0; --m-topo: 0px; --m-lado: 0px; --m-pe: 0px; --raio: 0px; }'));
    const palco = el('div', 'palco-mapa na-galeria');
    raiz.append(palco);
    const texto = el('p', 'so-leitor'), botoes = el('div', 'cena-botoes');
    botoes.setAttribute('role', 'group');
    botoes.setAttribute('aria-label', 'Estado da cena');
    let camada = null, viva = false, depois = false;

    const desenhar = () => {
      if (!camada) camada = window.LabVinhetas.criar(palco, { reduzir });
      if (!camada) return;
      try {
        camada.mostrar(uso.info);
        if (depois) {
          const ordem = camada.paradas(() => {});
          if (ordem && Array.isArray(uso.certa)) { ordem.ordem(uso.certa); ordem.resultado('certo', uso.certa); }
          camada.responder();
        }
      } catch (e) { console.warn(`Catálogo: a cena ${nome} não desenhou.`, e); }
    };
    const bAntes = botao('', 'Antes da resposta'), bDepois = botao('', 'Depois da resposta');
    const ver = d => {
      depois = d;
      bAntes.setAttribute('aria-pressed', String(!d));
      bDepois.setAttribute('aria-pressed', String(d));
      const ordem = Array.isArray(uso.certa) ? { seq: d ? uso.certa : [], estado: d ? 'certo' : 'montando' } : null;
      try { texto.textContent = window.LabVinhetas.descrever(uso.info, d, ordem); } catch { texto.textContent = oQueE(nome); }
      if (viva) desenhar();   // tocar de novo no mesmo estado repete o movimento
    };
    bAntes.addEventListener('click', () => ver(false));
    bDepois.addEventListener('click', () => ver(true));
    botoes.append(bAntes, bDepois);
    ver(false);
    return {
      host, texto, botoes,
      mostrar() {
        if (viva) return;
        viva = true;
        desenhar();
        // cena que não muda com a resposta (nenhuma parte "antes" nem "depois"): um aviso no lugar dos dois botões
        if (camada && !camada.el.querySelector('.vin-depois, .vin-antes, .vin-parada')) botoes.replaceChildren(el('p', null, 'Igual antes e depois da resposta.'));
      },
      esconder() { if (viva && camada) camada.esconder(); viva = false; },
      // o CSS do tocador para a cena marcada com aria-hidden (é o que ele faz com a foto por cima)
      pausar(sim) { if (camada) { if (sim) camada.el.setAttribute('aria-hidden', 'true'); else camada.el.removeAttribute('aria-hidden'); } },
    };
  }
  // só existe a cena que aparece na janela; das que aparecem, as MAX_ANDANDO mais inteiras se mexem
  const aVista = new Map();
  const olheiro = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entradas => {
    for (const e of entradas) {
      if (e.isIntersecting) aVista.set(e.target, e.intersectionRatio); else aVista.delete(e.target);
      const p = palcos.get(e.target.dataset.cena);
      if (e.isIntersecting) p.mostrar(); else p.esconder();
    }
    [...aVista].sort((a, b) => b[1] - a[1]).forEach(([host], i) => palcos.get(host.dataset.cena).pausar(i >= MAX_ANDANDO));
  }, { threshold: [0, 0.25, 0.5, 0.75, 1] }) : null;
  function vigiarCenas(raiz) {
    for (const host of raiz.querySelectorAll('.cena-palco')) {
      if (olheiro) olheiro.observe(host); else palcos.get(host.dataset.cena).mostrar();
    }
  }
  function largarCenas() {
    if (olheiro) olheiro.disconnect();
    aVista.clear();
    for (const p of palcos.values()) p.esconder();
  }

  /* ============================================================ as vistas */
  let aoMudar = null;   // o que a vista aberta redesenha quando uma marcação muda
  const doTipo = (...tipos) => itens.filter(i => tipos.includes(i.tipo));
  const titulo = (nome, apoio) => {
    const h = el('h2', null, nome);
    h.tabIndex = -1;
    return apoio ? [h, el('p', 'apoio', apoio)] : [h];
  };

  const aviso = (area, texto) => [texto, avisos[area] && comDatas(avisos[area])].filter(Boolean).join(' ');

  // o que saiu fica junto, recolhido, no fim de cada área
  const fechoDosAposentados = lista => {
    const saiu = lista.filter(i => i.situacao === 'aposentado');
    return saiu.length ? [bloco('Aposentado', contar(saiu.length, 'item', 'itens'), saiu, false, () => porTipoDeGrade(saiu), 'antigo')] : [];
  };
  // uma lista de tipos misturados, em grades separadas por jeito de cartão
  function porTipoDeGrade(lista) {
    const grades = [];
    for (const tipos of [['unidade', 'parte', 'tela', 'prototipo'], ['cena'], ['desenho', 'imagem']]) {
      const q = lista.filter(i => tipos.includes(i.tipo));
      if (q.length) grades.push(...comFraseUmaVez(q, { inteiro: true }));
    }
    return grades;
  }

  function resumo() {
    const quantos = s => itens.filter(i => i.situacao === s).length;
    const ul = el('ul', 'resumo');
    const novos = itens.filter(i => i.novo && !['aprovo', 'nao-serve'].includes(marcaDe(i))).length;
    for (const [classe, href, n, nome, oque] of [
      ['novo', '#avaliar', novos, 'Novo', 'espera você'],
      ['', '#em-avaliacao', quantos('em avaliação'), 'Em avaliação', 'você já comentou'],
      ['', '#aprovado', quantos('aprovado'), 'Aprovado', 'está valendo'],
      ['', '#refazer', quantos('refazer'), 'Refazer', 'você não gostou'],
      ['', '#sem-avaliacao', quantos('sem avaliação'), 'Sem avaliação', 'você não falou'],
      ['', '#aposentado', quantos('aposentado'), 'Aposentado', 'não usar mais'],
    ]) {
      const li = el('li'), a = link(href, null, classe), t = el('div');
      t.append(el('strong', null, nome), el('span', null, oque));
      a.append(el('b', null, String(n)), t);
      if (href === '#avaliar') a.addEventListener('click', () => { const h = vista.querySelector('h2'); if (h) h.scrollIntoView(); });
      li.append(a);
      ul.append(li);
    }
    return ul;
  }

  function vistaAvaliar() {
    // o mais novo primeiro; no mesmo dia, a ordem do catálogo
    const novos = itens.filter(i => i.novo).sort((a, b) => b.novo.data.localeCompare(a.novo.data));
    const espera = novos.filter(i => !marcaDe(i)), depois = novos.filter(i => marcaDe(i) === 'ver-depois');
    const numeros = el('div'), retorno = el('section');
    const atualizar = () => { numeros.replaceChildren(resumo()); desenharRetorno(retorno); };
    aoMudar = atualizar;
    atualizar();
    const saida = [numeros, ...titulo('Para você avaliar', espera.length ? 'Abra, olhe e marque. No fim, toque em "Copiar retorno" e cole no chat.' : 'Nada novo esperando você agora.')];
    if (espera.length) saida.push(grade(espera, '', { novidade: true, aberto: true }));
    if (depois.length) saida.push(el('h3', null, 'Você deixou para depois'), grade(depois, '', { novidade: true, aberto: true }));
    saida.push(retorno, legenda());
    return saida;
  }
  function desenharRetorno(secao) {
    const ids = marcados();
    secao.replaceChildren();
    if (!ids.length) return;
    const ul = el('ul', 'retorno');
    for (const id of ids) {
      const m = marcas[id], li = el('li'), p = el('p');
      p.append(el('span', 'marca', m.marca ? MARCAS[m.marca] : 'Só nota'), ` · ${nomeInteiro(id)}`, m.nota.trim() ? `: “${m.nota.trim()}”` : '');
      const tirar = botao('botao', 'Tirar');
      tirar.setAttribute('aria-label', `Tirar a marcação de ${nomeInteiro(id)}`);
      tirar.addEventListener('click', () => { delete marcas[id]; gravar(); abrirVista(); });
      li.append(p, tirar);
      ul.append(li);
    }
    const todas = botao('botao apagar', 'Tirar todas as marcações');
    todas.addEventListener('click', () => {
      // dois toques: o primeiro pergunta
      if (todas.dataset.certeza) { marcas = {}; gravar(); abrirVista(); return; }
      todas.dataset.certeza = '1';
      todas.textContent = 'Toque de novo para tirar todas';
    });
    secao.append(el('h3', null, 'O que você já marcou'), ul, todas);
  }
  function legenda() {
    return bloco('O que quer dizer cada etiqueta', '', [], false, () => {
      const ul = el('ul', 'retorno');
      for (const [s, d] of Object.entries(SITUACOES)) { const li = el('li'); li.append(selo(s), el('p', null, d.o_que)); ul.append(li); }
      return [ul];
    }, 'antigo');
  }

  function partesDe(u) { return itens.filter(i => i.tipo === 'parte' && paiDe(i) === u.id); }
  function unidadeInteira(u) {
    const cabeca = cartao(u), g = grade(partesDe(u).filter(p => p.situacao !== 'aposentado'), 'partes');
    return [cabeca, g];
  }
  function vistaJogo() {
    const saida = titulo('Jogo', aviso('jogo', 'Toque numa lição para jogar.'));
    const vivas = doTipo('unidade').filter(u => u.situacao !== 'aposentado');
    const conta = u => contar(partesDe(u).length, 'parte', 'partes');
    for (const [grupo, nome] of Object.entries(JORNADAS)) {
      const us = vivas.filter(u => u.grupo === grupo);
      if (!us.length) continue;
      saida.push(el('h3', null, nome));
      // a primeira jornada vem aberta, com as partes à vista
      for (const u of us) {
        if (grupo === 'dinheiro') saida.push(...unidadeInteira(u));
        else saida.push(bloco(u.nome, conta(u), [u, ...partesDe(u)], false, () => unidadeInteira(u)));
      }
    }
    const telas = doTipo('tela').filter(t => t.situacao !== 'aposentado');
    const doGrupo = telas.filter(t => t.grupo !== 'antigo');
    if (doGrupo.length) saida.push(el('h3', null, 'Telas'), bloco('Trilha, tocador e laboratório', contar(doGrupo.length, 'tela', 'telas'), doGrupo, false, () => [grade(porSituacao(doGrupo))]));
    const us = vivas.filter(u => !JORNADAS[u.grupo]), ts = telas.filter(t => t.grupo === 'antigo');
    if (us.length || ts.length) {
      saida.push(bloco('Amostras e testes antigos', contar(us.length + ts.length, 'item', 'itens'), [...us, ...us.flatMap(partesDe), ...ts], false,
        () => [...us.flatMap(u => [el('h4', 'titulo', u.nome), grade([u, ...partesDe(u)])]), ...(ts.length ? [el('h4', 'titulo', 'Testes'), grade(ts)] : [])], 'antigo'));
    }
    saida.push(...fechoDosAposentados(doTipo('unidade', 'parte', 'tela')));
    return saida;
  }

  function vistaAnimacoes() {
    const saida = titulo('Animações', aviso('animacoes', 'As cenas do jogo, uma por uma.'));
    const cenas = doTipo('cena').filter(i => i.situacao !== 'aposentado');
    // cada cena fica na primeira parte que a usa, na ordem do catálogo
    const ordem = itens.filter(i => i.tipo === 'parte').map(i => i.id), grupos = new Map();
    for (const c of cenas) {
      const usos = (indice.usos.get(c.id) || []).map(u => u.parte).sort((a, b) => ordem.indexOf(a) - ordem.indexOf(b));
      const onde = usos[0] || '';
      if (!grupos.has(onde)) grupos.set(onde, []);
      grupos.get(onde).push(c);
    }
    let primeiro = true;
    const daParte = (id, lista) => {
      const p = porId.get(id), u = p && porId.get(paiDe(p));
      const nome = p ? (u.grupo === 'dinheiro' ? p.nome : `${curto(u.nome)} · ${p.nome}`) : 'Fora das lições';
      saida.push(bloco(nome, contar(lista.length, 'cena', 'cenas'), lista, primeiro, () => [gradeDe(porSituacao(lista))]));
      primeiro = false;
    };
    for (const [grupo, nome] of Object.entries(JORNADAS)) {
      const daqui = ordem.filter(id => grupos.has(id) && porId.get(paiDe(porId.get(id))).grupo === grupo);
      if (!daqui.length) continue;
      saida.push(el('h3', null, nome));
      for (const id of daqui) { daParte(id, grupos.get(id)); grupos.delete(id); }
    }
    if (grupos.size) saida.push(el('h3', null, 'Outras'));
    for (const [id, lista] of grupos) daParte(id, lista);
    const velhos = doTipo('prototipo').filter(i => i.situacao !== 'aposentado');
    if (velhos.length) saida.push(bloco('Protótipos antigos de animação', contar(velhos.length, 'página', 'páginas'), velhos, false, () => [grade(velhos)], 'antigo'));
    saida.push(...fechoDosAposentados(doTipo('cena', 'prototipo')));
    return saida;
  }

  function vistaImagens() {
    const saida = titulo('Imagens', aviso('imagens', 'Toque numa imagem para ver grande.'));
    const vivas = doTipo('imagem', 'desenho').filter(i => i.situacao !== 'aposentado');
    const nomes = [...new Set([...Object.keys(GRUPOS_DE_IMAGEM), ...vivas.map(i => i.grupo)])].filter(g => vivas.some(i => i.grupo === g));
    nomes.forEach((g, n) => {
      const lista = vivas.filter(i => i.grupo === g);
      saida.push(bloco(GRUPOS_DE_IMAGEM[g] || g, contar(lista.length, 'item', 'itens'), lista, n === 0, () => comFraseUmaVez(porSituacao(lista))));
    });
    saida.push(...fechoDosAposentados(doTipo('imagem', 'desenho')));
    return saida;
  }

  function vistaDaSituacao(s) {
    const saida = [resumo(), ...titulo(SITUACOES[s].nome, `${maiuscula(SITUACOES[s].o_que)}`)];
    aoMudar = null;
    for (const a of AREAS) {
      const lista = itens.filter(i => i.situacao === s && a.tipos.includes(i.tipo));
      if (!lista.length) continue;
      saida.push(el('h3', null, a.nome));
      if (a.id !== 'imagens') { saida.push(...porTipoDeGrade(lista)); continue; }
      for (const g of [...new Set(lista.map(i => i.grupo))]) {
        const doGrupo = lista.filter(i => i.grupo === g);
        saida.push(bloco(GRUPOS_DE_IMAGEM[g] || g, contar(doGrupo.length, 'item', 'itens'), doGrupo, false, () => comFraseUmaVez(doGrupo)));
      }
    }
    if (saida.length === 3) saida.push(el('p', 'apoio', 'Nada aqui por enquanto.'));
    return saida;
  }

  /* ============================================================ endereço */
  const SITUACAO_DO_ENDERECO = { aprovado: 'aprovado', refazer: 'refazer', aposentado: 'aposentado', 'em-avaliacao': 'em avaliação', 'sem-avaliacao': 'sem avaliação' };
  let pedido = 0;
  async function abrirVista(foco) {
    let alvo = '';
    try { alvo = decodeURIComponent(location.hash.slice(1)); } catch { /* endereço malformado: abre no começo */ }
    const minha = ++pedido;
    const cena = alvo.startsWith('cena/') && porId.has(alvo) ? alvo : null;
    const situacao = SITUACAO_DO_ENDERECO[alvo] || null;
    const aba = cena ? 'animacoes' : situacao || (AREAS.some(a => a.id === alvo) ? alvo : 'avaliar');
    for (const a of document.querySelectorAll('.abas a')) {
      if (a.dataset.aba === aba) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    }
    aoMudar = null;
    // as galerias (e a situação ou a novidade, quando há cena ou imagem) precisam das unidades e dos módulos do tocador
    if (aba === 'animacoes' || aba === 'imagens' || situacao || (aba === 'avaliar' && itens.some(i => i.novo && ['cena', 'imagem'].includes(i.tipo)))) {
      if (!indice) vista.replaceChildren(el('p', 'aviso', 'Carregando…'));
      try { await carregarUnidades(); }
      catch (e) {
        console.warn('Catálogo:', e);
        if (minha === pedido) falhou('Não consegui carregar esta parte. Confira a internet e toque para tentar de novo.');
        return;
      }
      if (minha !== pedido) return;   // a pessoa já foi para outra vista
    }
    largarCenas();
    const nova = aba === 'jogo' ? vistaJogo() : aba === 'animacoes' ? vistaAnimacoes() : aba === 'imagens' ? vistaImagens() : situacao ? vistaDaSituacao(situacao) : vistaAvaliar();
    vista.replaceChildren(...nova);
    vigiarCenas(vista);
    if (cena) {
      const d = [...vista.querySelectorAll('details')].find(x => x.ids.has(cena));
      if (d) d.abrirJa();
      const c = vista.querySelector(`[data-id="${CSS.escape(cena)}"]`);
      if (c) { c.classList.add('alvo-do-link'); c.scrollIntoView({ block: 'start' }); }
    } else if (foco) {
      scrollTo(0, 0);
      const h = vista.querySelector('h2');
      if (h) h.focus({ preventScroll: true });
    }
  }
  function falhou(mensagem) {
    const b = botao('botao forte', 'Tentar de novo');
    b.addEventListener('click', () => location.reload());
    const p = el('p', 'aviso', mensagem);
    p.setAttribute('role', 'alert');
    const outros = el('p', 'aviso', 'Enquanto isso, dá para abrir ');
    outros.append(link('unidade/?u=dinheiro-u1', 'a unidade do dinheiro'), ' e ', link('trilha/', 'a trilha do petróleo'), '.');
    vista.replaceChildren(p, b, outros);
  }

  (async () => {
    try {
      const d = await pedir('catalogo.json');
      itens = d.itens.filter(i => SITUACOES[i.situacao]);
      avisos = d.avisos || {};
      for (const i of itens) porId.set(i.id, i);
    } catch (e) { console.warn('Catálogo:', e); falhou('Não consegui carregar o catálogo.'); return; }
    lerMarcas();
    desenharBarra();
    await abrirVista(false);
    addEventListener('hashchange', () => abrirVista(true));
    // página que volta guardada pelo "voltar" do navegador, e marcação feita noutra aba
    // (as seções que estavam abertas e a rolagem ficam como estavam)
    const nomeDaSecao = d => d.querySelector('summary').textContent;
    const reler = async () => {
      const abertas = new Set([...vista.querySelectorAll('details[open]')].map(nomeDaSecao)), y = scrollY;
      lerMarcas();
      desenharBarra();
      await abrirVista(false);
      for (const d of vista.querySelectorAll('details')) if (abertas.has(nomeDaSecao(d))) d.abrirJa();
      scrollTo(0, y);
    };
    addEventListener('pageshow', ev => { if (ev.persisted) reler(); });
    addEventListener('storage', ev => { if (ev.key === null || ev.key === CHAVE) reler(); });
  })();
})();
