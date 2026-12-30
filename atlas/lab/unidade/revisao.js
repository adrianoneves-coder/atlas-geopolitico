/*
 * Laboratório · Modo de revisão: anotar o retorno em cada tela do jogo e copiar tudo para colar num chat. Usado pelo
 * tocador e pela trilha, que só informam em que tela a pessoa está; o botão "Anotar", a folha de anotação, a lista da
 * trilha e o texto de saída são daqui. Nada sai do aparelho: sem rede e sem servidor.
 *
 * Liga com ?rev=1 no endereço (ou pelo botão no fim da trilha) e desliga com ?rev=0; a escolha fica guardada e o "rev"
 * sai do endereço. Desligado, o tocador não ganha nada e a trilha só mostra o botão de ligar. As anotações continuam
 * guardadas com o modo desligado.
 *
 * Formato, na chave "atlas-lab-revisao" (detalhes em LEIAME.md, "Modo de revisão"):
 *   { "versao": 1, "ligado": true, "notas": [ { "id": "...", "tipo": "Texto" | null, "texto": "...", "onde": {...} | null } ] }
 * As notas ficam na ordem em que foram criadas; "onde": null é anotação geral. Conteúdo estragado ou de outra versão do
 * formato conta como vazio.
 *
 * API: window.LabRevisao
 *   CHAVE            -> o nome da chave no localStorage
 *   disponivel       -> false quando o navegador não deixa guardar (aí o modo não liga e nada aparece)
 *   contexto(onde)   -> a tela que está aberta: { lugar: 'entrada' | 'trilha' | 'progresso' | 'fim-da-unidade' |
 *                       'inicio' | 'abertura' | 'tela' | 'revisao' | 'fim',
 *                       unidade, parte: { id, tipo, titulo, subtitulo }, numero, total, tipo, volta, trecho }
 *   blocoDaTrilha()  -> o elemento do fim da trilha (o botão de ligar ou o bloco "Modo de revisão"); é sempre o mesmo
 *                       e se redesenha sozinho
 */
(function () {
  'use strict';

  const CHAVE = 'atlas-lab-revisao', VERSAO = 1;
  const TIPOS = ['Pergunta ruim', 'Texto', 'Imagem ou cena', 'Mapa ou gráfico', 'Defeito', 'Gostei'];
  // as telas do aplicativo (../trilha/), fora de qualquer unidade: o nome de cada uma
  const DO_APLICATIVO = { entrada: 'Entrada', trilha: 'Tela inicial da trilha', progresso: 'Progresso' };
  const LUGARES = [...Object.keys(DO_APLICATIVO), 'fim-da-unidade', 'inicio', 'abertura', 'tela', 'revisao', 'fim'];
  const MAX_TEXTO = 500, MAX_TRECHO = 90;
  const V = new URL(document.currentScript.src).searchParams.get('v') || '';

  const ehObjeto = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const texto = v => (typeof v === 'string' ? v : '');
  const inteiro = v => (Number.isInteger(v) && v > 0 ? v : 0);
  const el = (tag, classe, conteudo) => {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (conteudo != null) e.textContent = conteudo;
    return e;
  };
  const botao = (classe, conteudo) => { const b = el('button', classe, conteudo); b.type = 'button'; return b; };
  const contar = n => (n === 1 ? '1 anotação' : `${n} anotações`);

  /* ============================================================ armazenamento */
  // só o teste de escrita diz se dá para guardar: há navegador que tem o localStorage e recusa na hora de gravar
  let disponivel = false;
  try {
    const teste = `${CHAVE}-teste`;
    window.localStorage.setItem(teste, '1');
    window.localStorage.removeItem(teste);
    disponivel = true;
  } catch { /* sem armazenamento: o modo não liga */ }

  // o trecho do texto da tela, cortado entre palavras
  function cortar(t) {
    const s = texto(t).replace(/\s+/g, ' ').trim();
    if (s.length <= MAX_TRECHO) return s;
    const corte = s.slice(0, MAX_TRECHO), fim = corte.lastIndexOf(' ');
    return `${(fim > 0 ? corte.slice(0, fim) : corte).replace(/[\s.,;:…]+$/, '')}…`;
  }
  // a tela no formato que se guarda, só com os campos conhecidos; null se não dá para saber que tela é. Serve ao que o
  // tocador informa e ao que se lê do aparelho
  function normalizar(o) {
    if (!ehObjeto(o) || !LUGARES.includes(o.lugar)) return null;
    if (DO_APLICATIVO[o.lugar]) return { lugar: o.lugar };
    if (!texto(o.unidade)) return null;
    const out = { lugar: o.lugar, unidade: o.unidade, trecho: cortar(o.trecho) };
    if (o.lugar === 'inicio' || o.lugar === 'fim-da-unidade') return out;
    if (!ehObjeto(o.parte) || !texto(o.parte.id)) return null;
    out.parte = { id: o.parte.id, tipo: texto(o.parte.tipo), titulo: texto(o.parte.titulo), subtitulo: texto(o.parte.subtitulo) };
    if (o.lugar !== 'tela') return out;
    if (!inteiro(o.numero)) return null;
    return { ...out, numero: o.numero, total: inteiro(o.total), tipo: texto(o.tipo) || 'sem tipo', volta: o.volta === true };
  }
  // uma anotação por tela: a tela errada que volta no fim é a mesma tela. A chave leva um resumo do texto da tela: se a
  // unidade for reescrita, a anotação antiga não gruda na tela que passou a ocupar aquela posição (continua na lista)
  const resumo = s => { let h = 0; for (const c of s) h = (h * 31 + c.codePointAt(0)) >>> 0; return h.toString(36); };
  const idDaTela = o => [o.lugar, o.unidade, o.parte && o.parte.id, o.numero, o.lugar === 'tela' && o.trecho ? resumo(o.trecho) : ''].filter(Boolean).join('/');

  function ler() {
    const vazio = { ligado: false, notas: [] };
    if (!disponivel) return vazio;
    try {
      const d = JSON.parse(window.localStorage.getItem(CHAVE));
      if (!ehObjeto(d) || d.versao !== VERSAO || !Array.isArray(d.notas)) return vazio;
      const notas = [], vistos = new Set();
      for (const n of d.notas) {
        if (!ehObjeto(n) || !texto(n.id) || vistos.has(n.id)) continue;
        const onde = n.onde == null ? null : normalizar(n.onde);
        const nota = { id: n.id, tipo: TIPOS.includes(n.tipo) ? n.tipo : null, texto: texto(n.texto).slice(0, MAX_TEXTO), onde };
        if ((n.onde != null && !onde) || (!nota.tipo && !nota.texto.trim())) continue;
        vistos.add(n.id);
        notas.push(nota);
      }
      return { ligado: d.ligado === true, notas };
    } catch { return vazio; }
  }
  // muda o que está guardado (lido na hora: outra aba pode ter mexido) e redesenha; false se não deu para gravar
  function mudar(f) {
    if (!disponivel) return false;
    const d = ler();
    f(d);
    try { window.localStorage.setItem(CHAVE, JSON.stringify({ versao: VERSAO, ligado: d.ligado, notas: d.notas })); } catch { return false; }
    redesenhar();
    return true;
  }
  const ligar = sim => mudar(d => { d.ligado = sim; });
  const apagar = id => mudar(d => { d.notas = d.notas.filter(n => n.id !== id); });
  const guardar = nota => mudar(d => {
    const i = d.notas.findIndex(n => n.id === nota.id);
    if (i >= 0) d.notas[i] = nota; else d.notas.push(nota);
  });

  /* ============================================================ de que tela se trata, em palavras */
  // "Lição 1 · Um ano na vida do barril": da linha "Lição 1 · economia" fica só o número; a cena já diz tudo no título
  const nomeDaParte = p => (p.tipo === 'cena' ? p.titulo : [p.subtitulo.split(' · ')[0], p.titulo].filter(Boolean).join(' · '));
  const nomeDaTela = o => (o.total ? `tela ${o.numero} de ${o.total}` : `tela ${o.numero}`);
  // o tipo da tela em palavras; tipo que não está aqui sai como o tocador o chama
  const TIPO_EM_PALAVRAS = { 'tocar-no-mapa': 'tocar no mapa', aconteceu: 'o que aconteceu', conclusao: 'conclusão', animacao: 'animação' };
  const tipoDaTela = o => [TIPO_EM_PALAVRAS[o.tipo] || o.tipo, o.volta ? 'volta do erro' : ''].filter(Boolean);
  const NOMES = { abertura: 'abertura', revisao: 'aviso de revisão do erro', fim: 'fim da parte' };
  function rotulo(o) {
    if (!o) return 'Anotação geral';
    if (DO_APLICATIVO[o.lugar]) return DO_APLICATIVO[o.lugar];
    if (o.lugar === 'fim-da-unidade') return 'Fim da unidade';
    if (o.lugar === 'inicio') return 'Tela inicial da unidade';
    return [nomeDaParte(o.parte), ...(o.lugar === 'tela' ? [nomeDaTela(o), ...tipoDaTela(o)] : [NOMES[o.lugar]])].join(' · ');
  }
  function rotuloDeSaida(o) {
    if (DO_APLICATIVO[o.lugar]) return rotulo(o);
    if (o.lugar !== 'tela') return `${o.unidade} · ${rotulo(o)}`;
    return `${o.unidade} · ${nomeDaParte(o.parte)} · ${nomeDaTela(o)} (${tipoDaTela(o).join(', ')})`;
  }

  // as gerais primeiro; depois por unidade e parte, na ordem em que foram anotadas, e pela ordem das telas; a trilha no fim
  function emOrdem(notas) {
    const unidades = [], partes = [];
    const posicao = (lista, v) => { if (!lista.includes(v)) lista.push(v); return lista.indexOf(v); };
    const naParte = o => (o.lugar === 'tela' ? o.numero : { abertura: 0, revisao: 1e6, fim: 1e6 + 1 }[o.lugar]);
    const chave = o => {
      if (!o) return [0, 0, 0, 0];
      if (DO_APLICATIVO[o.lugar]) return [2, Object.keys(DO_APLICATIVO).indexOf(o.lugar), 0, 0];
      const u = posicao(unidades, o.unidade);
      if (o.lugar === 'fim-da-unidade') return [1, u, 1e6, 0];
      return o.lugar === 'inicio' ? [1, u, -1, 0] : [1, u, posicao(partes, `${o.unidade}/${o.parte.id}`), naParte(o)];
    };
    return notas.map(n => ({ n, k: chave(n.onde) }))
      .sort((a, b) => { const i = a.k.findIndex((v, j) => v !== b.k[j]); return i < 0 ? 0 : a.k[i] - b.k[i]; })
      .map(x => x.n);
  }
  function textoDeSaida() {
    const notas = emOrdem(ler().notas);
    // linha em branco separa uma anotação da outra: dentro do texto livre, ela vira quebra simples
    const linha = n => [`[${n.tipo || 'Sem tipo'}]`, n.texto.trim().replace(/\s*\n\s*/g, '\n')].filter(Boolean).join(' ');
    const blocos = [['Retorno do jogo', V && `versão ${V}`, contar(notas.length)].filter(Boolean).join(' · ')];
    const gerais = notas.filter(n => !n.onde);
    if (gerais.length) blocos.push(['GERAL', ...gerais.map(linha)].join('\n'));
    for (const n of notas) {
      if (n.onde) blocos.push([rotuloDeSaida(n.onde), n.onde.trecho && `"${n.onde.trecho}"`, linha(n)].filter(Boolean).join('\n'));
    }
    return blocos.join('\n\n');
  }

  /* ============================================================ copiar */
  // o botão "Copiar retorno", o aviso e, se a cópia falhar, o texto para copiar à mão. "pendente" diz se há uma
  // anotação aberta que ainda não foi guardada (ela não entra no texto)
  function blocoDeCopiar(total, pendente) {
    const caixa = el('div', 'rev-copiar');
    const b = botao('secundario', 'Copiar retorno');
    b.disabled = !total;
    const aviso = el('p', 'rev-aviso');
    aviso.setAttribute('role', 'status');
    aviso.setAttribute('aria-live', 'polite');
    const area = el('textarea', 'rev-campo');
    area.readOnly = true;
    area.rows = 6;
    area.hidden = true;
    area.setAttribute('aria-label', 'Texto do retorno');
    b.addEventListener('click', async () => {
      const t = textoDeSaida();
      const falta = pendente && pendente() ? ' A anotação aberta ainda não foi guardada e ficou de fora.' : '';
      aviso.textContent = '';
      try {
        await navigator.clipboard.writeText(t);
        area.hidden = true;
        aviso.textContent = `Copiado. Agora é só colar no chat.${falta}`;
      } catch {
        area.value = t;
        area.hidden = false;
        aviso.textContent = `Não consegui copiar sozinho. Selecione o texto e copie.${falta}`;
        area.focus();
        area.select();
      }
    });
    caixa.append(b, aviso, area);
    return caixa;
  }

  /* ============================================================ folhas (<dialog>) */
  // cada folha é criada ao abrir e sai da página ao fechar; "origem" devolve o elemento que recebe o foco de volta
  // (uma função, porque a lista da trilha se redesenha)
  function abrirDialogo(d, origem) {
    // as teclas ficam na folha: o tocador escuta o teclado no documento
    d.addEventListener('keydown', ev => ev.stopPropagation());
    d.addEventListener('close', () => {
      d.remove();
      const alvo = origem();
      if (alvo) alvo.focus({ preventScroll: true });
    });
    document.body.append(d);
    d.showModal();
  }

  function abrirFolha(onde, nota, origem) {
    if (document.querySelector('dialog[open]')) return;
    const d = el('dialog', 'folha rev-folha');
    d.setAttribute('aria-labelledby', 'rev-titulo');
    const titulo = el('h2', null, rotulo(onde));
    titulo.id = 'rev-titulo';
    d.append(titulo);
    if (onde && onde.trecho) d.append(el('p', 'rev-trecho', `"${onde.trecho}"`));

    const form = el('form');
    const grupo = el('fieldset', 'rev-tipos');
    grupo.append(el('legend', null, 'Tipo do retorno'));
    const radios = TIPOS.map(t => {
      const r = el('input');
      r.type = 'radio'; r.name = 'rev-tipo'; r.value = t;
      r.checked = !!nota && nota.tipo === t;
      const l = el('label', 'rev-tipo');
      l.append(r, el('span', null, t));
      grupo.append(l);
      return r;
    });
    const rotuloCampo = el('label', 'rev-rotulo', 'O que ajustar? (opcional)');
    rotuloCampo.htmlFor = 'rev-texto';
    const campo = el('textarea', 'rev-campo');
    campo.id = 'rev-texto';
    campo.rows = 3;
    campo.maxLength = MAX_TEXTO;
    campo.value = nota ? nota.texto : '';
    const erro = el('p', 'rev-aviso');
    erro.setAttribute('role', 'alert');
    const acoes = el('div', 'rev-acoes');
    const salvar = el('button', 'primario', 'Guardar');
    salvar.type = 'submit';
    const cancelar = botao('secundario', 'Cancelar');
    acoes.append(salvar, cancelar);
    form.append(grupo, rotuloCampo, campo, erro, acoes);

    const semEspaco = () => { erro.textContent = 'Não consegui guardar neste aparelho.'; };
    const tipoEscolhido = () => { const r = radios.find(x => x.checked); return r ? r.value : null; };
    const conferir = () => { salvar.disabled = !tipoEscolhido() && !campo.value.trim(); };
    const pendente = () => tipoEscolhido() !== (nota ? nota.tipo : null) || campo.value.trim() !== (nota ? nota.texto : '');
    form.addEventListener('input', conferir);
    form.addEventListener('submit', ev => {
      ev.preventDefault();
      if (salvar.disabled) return;
      const id = nota ? nota.id : onde ? idDaTela(onde) : `geral/${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
      if (guardar({ id, tipo: tipoEscolhido(), texto: campo.value.trim(), onde })) d.close(); else semEspaco();
    });
    cancelar.addEventListener('click', () => d.close());
    if (nota) {
      const tirar = botao('rev-discreto', 'Apagar anotação');
      tirar.addEventListener('click', () => { if (apagar(nota.id)) d.close(); else semEspaco(); });
      form.append(tirar);
    }
    conferir();

    const total = ler().notas.length;
    const guardadas = el('div', 'rev-guardadas');
    guardadas.append(el('p', 'rev-conta', total ? `${contar(total)} ${total === 1 ? 'guardada' : 'guardadas'} neste aparelho` : 'Nenhuma anotação guardada ainda'), blocoDeCopiar(total, pendente));
    d.append(form, guardadas);
    abrirDialogo(d, origem);
    // o foco começa nos tipos, não no campo: no celular o teclado só sobe quando a pessoa quiser escrever
    (radios.find(r => r.checked) || radios[0]).focus({ preventScroll: true });
  }

  function confirmarApagarTodas(origem) {
    if (document.querySelector('dialog[open]')) return;
    const d = el('dialog', 'folha rev-folha');
    d.setAttribute('aria-labelledby', 'rev-titulo');
    d.setAttribute('aria-describedby', 'rev-explica');
    const titulo = el('h2', null, 'Apagar todas as anotações?');
    titulo.id = 'rev-titulo';
    const p = el('p', null, 'Todas as anotações do modo de revisão serão apagadas deste aparelho. Não dá para desfazer.');
    p.id = 'rev-explica';
    const rodape = el('div', 'rodape');
    const nao = botao('primario', 'Manter as anotações');
    const sim = botao('secundario', 'Apagar todas');
    nao.addEventListener('click', () => d.close());
    sim.addEventListener('click', () => { mudar(x => { x.notas = []; }); d.close(); });
    rodape.append(nao, sim);
    d.append(titulo, p, rodape);
    abrirDialogo(d, origem);
  }

  /* ============================================================ botão "Anotar" */
  let atual = null;    // a tela aberta, no formato guardado
  let anotar = null;   // o botão, quando está na página
  function desenharBotao({ ligado, notas }) {
    const topo = document.querySelector('.topo');
    if (!topo) return;
    const mostrar = ligado && !!atual;
    topo.classList.toggle('com-revisao', mostrar);
    if (!mostrar) { if (anotar) { anotar.remove(); anotar = null; } return; }
    if (!anotar) {
      anotar = botao('rev-anotar');
      anotar.setAttribute('aria-haspopup', 'dialog');
      anotar.addEventListener('click', () => {
        const onde = atual, id = idDaTela(onde);
        abrirFolha(onde, ler().notas.find(n => n.id === id) || null, () => anotar);
      });
      topo.insertBefore(anotar, document.getElementById('som'));   // na trilha não há botão de som: vai para o fim
    }
    anotar.replaceChildren('Anotar');
    const id = idDaTela(atual);
    if (notas.some(n => n.id === id)) {
      const marca = el('span', 'rev-marca', '1');
      marca.setAttribute('aria-hidden', 'true');
      anotar.append(marca, el('span', 'so-leitor', ' (esta tela já tem anotação)'));
    }
  }
  function contexto(onde) {
    atual = normalizar(onde);
    desenharBotao(ler());
  }

  /* ============================================================ fim da trilha */
  let bloco = null;
  const noBloco = seletor => (bloco ? bloco.querySelector(seletor) : null);
  const botaoGeral = () => noBloco('.rev-geral');
  function blocoDaTrilha() {
    if (!bloco) { bloco = el('div', 'rev-trilha'); desenharBloco(ler()); }
    return bloco;
  }
  function desenharBloco({ ligado, notas }) {
    if (!bloco) return;
    bloco.replaceChildren();
    if (!disponivel) return;
    if (!ligado) {
      const b = botao('rev-discreto rev-ligar', 'Ligar o modo de revisão');
      b.addEventListener('click', () => { if (ligar(true)) botaoGeral().focus({ preventScroll: true }); });
      bloco.append(b);
      return;
    }
    const s = el('section', 'rev-bloco');
    s.setAttribute('aria-labelledby', 'rev-bloco-titulo');
    const h = el('h2', null, 'Modo de revisão');
    h.id = 'rev-bloco-titulo';
    s.append(h, el('p', 'rev-conta', notas.length
      ? `${contar(notas.length)} ${notas.length === 1 ? 'guardada' : 'guardadas'} neste aparelho.`
      : 'Toque em "Anotar", no alto de qualquer tela. As anotações ficam só neste aparelho.'));
    if (notas.length) {
      const ul = el('ul', 'rev-lista');
      const ordenadas = emOrdem(notas);
      ordenadas.forEach((n, i) => {
        const li = el('li');
        li.append(el('p', 'rev-onde', n.onde && n.onde.unidade ? `${n.onde.unidade} · ${rotulo(n.onde)}` : rotulo(n.onde)));
        const p = el('p', 'rev-nota');
        if (n.tipo) p.append(el('strong', null, n.tipo), n.texto ? ': ' : '');
        p.append(n.texto);
        li.append(p);
        const acoes = el('div', 'rev-nota-acoes');
        const comRotulo = (b, verbo) => { b.setAttribute('aria-label', `${verbo} a anotação: ${rotulo(n.onde)}`); return b; };
        // a anotação de uma tela se edita na própria tela; a geral só tem este lugar
        if (!n.onde) {
          const editar = comRotulo(botao('rev-discreto rev-editar', 'Editar'), 'Editar');
          editar.dataset.id = n.id;
          editar.addEventListener('click', () => abrirFolha(null, n, () => [...bloco.querySelectorAll('.rev-editar')].find(b => b.dataset.id === n.id) || botaoGeral()));
          acoes.append(editar);
        }
        const tirar = comRotulo(botao('rev-discreto rev-apagar', 'Apagar'), 'Apagar');
        tirar.addEventListener('click', () => {
          if (!apagar(n.id)) return;
          // o foco segue para a anotação que tomou o lugar desta
          const resto = bloco.querySelectorAll('.rev-apagar');
          (resto[Math.min(i, resto.length - 1)] || botaoGeral()).focus({ preventScroll: true });
        });
        acoes.append(tirar);
        li.append(acoes);
        ul.append(li);
      });
      s.append(ul);
    }
    const geral = botao('secundario rev-geral', 'Anotar algo geral');
    geral.setAttribute('aria-haspopup', 'dialog');
    geral.addEventListener('click', () => abrirFolha(null, null, botaoGeral));
    s.append(geral, blocoDeCopiar(notas.length));
    if (notas.length) {
      const todas = botao('rev-discreto rev-todas', 'Apagar todas');
      todas.setAttribute('aria-haspopup', 'dialog');
      todas.addEventListener('click', () => confirmarApagarTodas(() => noBloco('.rev-todas') || botaoGeral()));
      s.append(todas);
    }
    const desligar = botao('rev-discreto', 'Desligar o modo de revisão');
    desligar.addEventListener('click', () => { if (ligar(false)) noBloco('.rev-ligar').focus({ preventScroll: true }); });
    s.append(desligar);
    bloco.append(s);
  }

  function redesenhar() {
    const d = ler();
    desenharBotao(d);
    desenharBloco(d);
  }

  /* ============================================================ começo */
  // o "rev" sai do endereço depois de valer: recarregar a página não religa o que a pessoa desligou pelo botão
  const url = new URL(location.href), rev = url.searchParams.get('rev');
  if (rev === '1' || rev === '0') {
    ligar(rev === '1');
    url.searchParams.delete('rev');
    history.replaceState(history.state, '', url);
  }
  // página que volta guardada pelo "voltar" do navegador, e mudança feita noutra aba
  addEventListener('pageshow', ev => { if (ev.persisted) redesenhar(); });
  addEventListener('storage', ev => { if (ev.key === null || ev.key === CHAVE) redesenhar(); });

  window.LabRevisao = Object.freeze({ CHAVE, disponivel, contexto, blocoDaTrilha });
})();
