/*
 * Laboratório · Aplicativo: os ícones e o globo, em canvas. Nada aqui é SVG na página: o Samsung Internet com tema
 * escuro repinta SVG. Os traços são os do desenho de referência (design/app/telas.html), lidos por Path2D.
 *
 * API: window.LabDesenho
 *   icone(nome, lado, cor)   -> <canvas> decorativo; "cor" só vale nos ícones de uma cor
 *   globo(canvas, op, paises) -> pinta a esfera: { cx, cy, r, lon, lat, mar, terra } em px da tela
 */
(function () {
  'use strict';

  // de uma cor: traço de 2,6 numa grade de 24
  const TRACOS = {
    aprender: 'M3 5.5C6 4 9 4 12 6v14c-3-2-6-2-9-.5zM21 5.5C18 4 15 4 12 6v14c3-2 6-2 9-.5z',
    progresso: 'M5 20v-6M12 20V4M19 20V10',
    globo: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18',
    cadeado: 'M7.5 11h9a2.5 2.5 0 0 1 2.5 2.5v4a2.5 2.5 0 0 1 -2.5 2.5h-9a2.5 2.5 0 0 1 -2.5 -2.5v-4a2.5 2.5 0 0 1 2.5 -2.5zM8 11V8a4 4 0 0 1 8 0v3',
    abaixo: 'M6 9l6 6 6-6',
    seguir: 'M9 6l6 6-6 6',
    fechar: 'M6 6l12 12M18 6L6 18',
    feito: 'M5.5 12.8l4.2 4.2 8.8-9.6',
  };
  // de várias cores: [cor, desenho, traço]; sem traço, é cheio
  const CORES = {
    tocar: [24, ['#ffffff', 'M7 3.5l13 8.5L7 20.5z', 0], ['#ffffff', 'M7 3.5l13 8.5L7 20.5z', 1.5]],
    moeda: [80, ['#e08b00', 'M7 40a33 33 0 1 0 66 0a33 33 0 1 0 -66 0'], ['#fedd2c', 'M15 40a25 25 0 1 0 50 0a25 25 0 1 0 -50 0'],
      ['#e08b00', 'M40 25l4.6 9.6 10.4 1.4-7.6 7.3 1.9 10.5L40 48.7l-9.3 5.1 1.9-10.5L25 36l10.4-1.4z']],
    barril: [80, ['#23527b', 'M25 8h30a9 9 0 0 1 9 9v46a9 9 0 0 1 -9 9h-30a9 9 0 0 1 -9 -9v-46a9 9 0 0 1 9 -9z'], ['#43b0f1', 'M14 27h52M14 53h52', 6],
      ['#ffffff', 'M40 31c5 7 7 9 7 13a7 7 0 0 1-14 0c0-4 2-6 7-13z']],
    etiqueta: [40, ['#ef6a3a', 'M5 20L20 5h12a3 3 0 0 1 3 3v12L20 35z'], ['#ffffff', 'M24.6 12a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0']],
    barras: [40, ['#6b3fd4', 'M5 34V24h8v10zM16 34V17h8v17zM27 34V8h8v26z']],
    banco: [40, ['#23527b', 'M20 4L36 14H4zM5 31h30v5H5zM8 17h5v11H8zM17.5 17h5v11h-5zM27 17h5v11h-5z']],
    barco: [40, ['#ba6c3c', 'M4 26h32l-5 9H9z'], ['#43b0f1', 'M19 4v20H7C8 15 12 8 19 4zM22 9c6 3 9 9 10 15H22z']],
    queda: [40, ['#b3261e', 'M4 7l10 10 6-5 13 20', 5], ['#b3261e', 'M35 20v13H22', 5]],
    dolar: [40, ['#1f5a2c', 'M4 20a16 16 0 1 0 32 0a16 16 0 1 0 -32 0'],
      ['#a8e06a', 'M25.5 14.5c-1-2-3-2.8-5.5-2.8-3 0-5.3 1.5-5.3 4 0 5.6 11 2.7 11 8.4 0 2.7-2.5 4.2-5.7 4.2-2.8 0-5-1-6-3.2M20 8.5v23', 3]],
  };
  const densidade = minimo => Math.min(4, Math.max(minimo, window.devicePixelRatio || 1));

  function icone(nome, lado, cor) {
    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.className = 'desenho';
    cv.width = cv.height = Math.round(lado * densidade(2));
    cv.style.width = cv.style.height = `${lado}px`;
    const g = cv.getContext('2d');
    if (!g) return cv;
    const [grade, ...camadas] = CORES[nome] || [24, [cor, TRACOS[nome], nome === 'feito' ? 4 : 2.6]];
    g.scale(cv.width / grade, cv.height / grade);
    g.lineCap = g.lineJoin = 'round';
    for (const [c, desenho, traco] of camadas) {
      const p = new Path2D(desenho);
      if (traco) { g.strokeStyle = c; g.lineWidth = traco; g.stroke(p); } else { g.fillStyle = c; g.fill(p); }
    }
    return cv;
  }

  // Projeção ortográfica. Sem os países (o contorno chega depois, e pode não chegar), fica a bola: é enfeite
  function globo(cv, op, paises) {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    const d = densidade(1), { cx, cy, r } = op, GRAU = Math.PI / 180, LAT = op.lat * GRAU;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    const g = cv.getContext('2d');
    if (!g) return;
    g.scale(d, d);
    g.beginPath(); g.arc(cx, cy, r, 0, 2 * Math.PI); g.fillStyle = op.mar; g.fill();
    if (!paises) return;
    g.strokeStyle = op.mar; g.fillStyle = op.terra; g.lineWidth = 1.2; g.lineJoin = 'round';
    for (const f of paises) {
      if (!f.geometry) continue;
      const poligonos = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
      g.beginPath();
      for (const anel of poligonos.flat()) {
        // ponto do lado de lá da esfera fica na borda, e anel todo do lado de lá não entra
        let frente = false;
        const pontos = anel.map(([lon, lat]) => {
          const l = (lon - op.lon) * GRAU, a = lat * GRAU;
          let x = Math.cos(a) * Math.sin(l), y = Math.cos(LAT) * Math.sin(a) - Math.sin(LAT) * Math.cos(a) * Math.cos(l);
          if (Math.sin(LAT) * Math.sin(a) + Math.cos(LAT) * Math.cos(a) * Math.cos(l) > 0) frente = true;
          else { const m = Math.hypot(x, y) || 1; x /= m; y /= m; }
          return [cx + x * r, cy - y * r];
        });
        if (!frente) continue;
        pontos.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.closePath();
      }
      g.fill(); g.stroke();
    }
  }

  window.LabDesenho = Object.freeze({ icone, globo });
})();
