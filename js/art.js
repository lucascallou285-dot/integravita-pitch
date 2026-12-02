/* ==========================================================================
   art.js — as peças realistas do deck
     · Art.xray(kind)  → raio-x gerado em canvas (tórax ou tronco com coluna)
     · Art.doc(type)   → laudos, hemogramas e receitas em HTML
     · Art.icon(name)  → ícones de linha
   Nomes de clínicas e pacientes são fictícios.
   ========================================================================== */
window.Art = (function () {
  'use strict';

  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ------------------------------ raio-x ------------------------------ */
  var cache = {};
  function xray(kind, opt) {
    opt = opt || {};
    var key = kind + (opt.spine ? ':spine' : '');
    if (cache[key]) return cache[key];
    var torso = kind === 'torso';
    var W = 900, H = torso ? 1400 : 1100;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'), R = rng(7);
    var cx = W / 2, top = torso ? 120 : 90;
    var spineOnly = !!opt.spine;

    if (!spineOnly) {
      // filme
      var bg = g.createRadialGradient(cx, H * 0.45, 50, cx, H * 0.5, H * 0.75);
      bg.addColorStop(0, '#1a222c'); bg.addColorStop(1, '#04070b');
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      // partes moles (silhueta)
      g.save(); g.filter = 'blur(28px)';
      g.fillStyle = 'rgba(150,170,190,.22)';
      g.beginPath();
      g.moveTo(cx - 120, top - 60); g.lineTo(cx + 120, top - 60);
      g.bezierCurveTo(cx + 260, top + 10, cx + 400, top + 40, cx + 410, top + 180);
      g.bezierCurveTo(cx + 420, top + 500, cx + 380, top + 800, cx + 340, H);
      g.lineTo(cx - 340, H);
      g.bezierCurveTo(cx - 380, top + 800, cx - 420, top + 500, cx - 410, top + 180);
      g.bezierCurveTo(cx - 400, top + 40, cx - 260, top + 10, cx - 120, top - 60);
      g.fill(); g.restore();
      // pulmões (mais escuros)
      g.save(); g.filter = 'blur(22px)'; g.fillStyle = 'rgba(0,0,0,.42)';
      [-1, 1].forEach(function (s) { g.beginPath(); g.ellipse(cx + s * 175, top + 380, 150, 290, s * -0.08, 0, Math.PI * 2); g.fill(); });
      g.restore();
      // coração
      g.save(); g.filter = 'blur(26px)'; g.fillStyle = 'rgba(170,185,200,.2)';
      g.beginPath(); g.ellipse(cx + 55, top + 500, 150, 120, -0.5, 0, Math.PI * 2); g.fill(); g.restore();
      // diafragma e abdome
      g.save(); g.filter = 'blur(20px)'; g.fillStyle = 'rgba(160,175,190,.2)';
      g.beginPath(); g.moveTo(cx - 380, top + 690);
      g.quadraticCurveTo(cx - 190, top + 560, cx - 10, top + 660); g.quadraticCurveTo(cx + 190, top + 540, cx + 380, top + 680);
      g.lineTo(cx + 380, H); g.lineTo(cx - 380, H); g.fill(); g.restore();
    }

    function bone(fn, w, a) {
      // três passadas: halo, corpo e borda mais clara (o córtex)
      [[w * 1.9, a * 0.18, 6], [w, a * 0.55, 2.2], [w * 0.4, a * 0.5, 0.8]].forEach(function (p) {
        g.save(); g.filter = 'blur(' + p[2] + 'px)'; g.strokeStyle = 'rgba(232,238,245,' + p[1] + ')'; g.lineWidth = p[0]; g.lineCap = 'round';
        g.beginPath(); fn(g); g.stroke(); g.restore();
      });
    }

    var col = spineOnly ? 'rgba(255,255,255,1)' : null;
    // coluna: vértebras
    var nV = torso ? 22 : 15, vy = top - 20, vEnd = torso ? H - 250 : H - 120;
    var step = (vEnd - vy) / nV;
    for (var i = 0; i < nV; i++) {
      var y = vy + i * step, k = i / nV, vw = 46 + k * (torso ? 52 : 30), vh = step * 0.74;
      g.save(); g.filter = 'blur(1.6px)';
      var gr = g.createLinearGradient(cx - vw, 0, cx + vw, 0);
      var a1 = spineOnly ? 0.95 : 0.55, a2 = spineOnly ? 0.6 : 0.3;
      gr.addColorStop(0, 'rgba(225,232,240,' + a2 + ')'); gr.addColorStop(0.5, 'rgba(240,244,248,' + a1 + ')'); gr.addColorStop(1, 'rgba(225,232,240,' + a2 + ')');
      g.fillStyle = gr; roundRect(g, cx - vw / 2, y, vw, vh, 10); g.fill();
      // processos transversos
      g.fillStyle = 'rgba(225,232,240,' + (spineOnly ? 0.6 : 0.22) + ')';
      roundRect(g, cx - vw / 2 - 22, y + vh * 0.25, vw + 44, vh * 0.32, 6); g.fill();
      g.restore();
    }

    if (!spineOnly) {
      // clavículas
      [-1, 1].forEach(function (s) { bone(function (g) { g.moveTo(cx + s * 40, top + 40); g.bezierCurveTo(cx + s * 140, top + 20, cx + s * 230, top + 70, cx + s * 330, top + 30); }, 22, 0.9); });
      // escápulas (bem leves)
      g.save(); g.filter = 'blur(10px)'; g.fillStyle = 'rgba(200,210,220,.1)';
      [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(cx + s * 250, top + 60); g.lineTo(cx + s * 380, top + 90); g.lineTo(cx + s * 300, top + 420); g.closePath(); g.fill(); });
      g.restore();
      // costelas
      for (var r = 0; r < 10; r++) {
        var y0 = top + 75 + r * 56, wd = 150 + 170 * Math.sin(Math.min(r, 6) / 6 * Math.PI / 2), drop = 90 + r * 6;
        [-1, 1].forEach(function (s) {
          bone(function (g) {
            g.moveTo(cx + s * 38, y0);
            g.bezierCurveTo(cx + s * (wd * 0.7), y0 - 46, cx + s * (wd + 50), y0 + 6, cx + s * (wd + 30), y0 + drop * 0.55);
            g.bezierCurveTo(cx + s * (wd + 10), y0 + drop, cx + s * (wd * 0.55), y0 + drop * 1.15, cx + s * (wd * 0.35), y0 + drop * 1.25);
          }, 15, 0.75 - r * 0.03);
        });
      }
      // úmeros (cabeça)
      [-1, 1].forEach(function (s) { bone(function (g) { g.moveTo(cx + s * 390, top + 70); g.quadraticCurveTo(cx + s * 430, top + 160, cx + s * 420, top + 420); }, 60, 0.55); });
      if (torso) {
        // bacia
        [-1, 1].forEach(function (s) {
          bone(function (g) { g.moveTo(cx + s * 70, H - 240); g.bezierCurveTo(cx + s * 200, H - 330, cx + s * 330, H - 300, cx + s * 340, H - 170); g.bezierCurveTo(cx + s * 330, H - 90, cx + s * 220, H - 40, cx + s * 120, H - 20); }, 38, 0.6);
        });
        g.save(); g.filter = 'blur(3px)'; g.fillStyle = 'rgba(225,232,240,.4)'; g.beginPath(); g.moveTo(cx - 70, H - 250); g.lineTo(cx + 70, H - 250); g.lineTo(cx + 40, H - 110); g.lineTo(cx - 40, H - 110); g.fill(); g.restore();
      }
      // grão do filme
      var id = g.getImageData(0, 0, W, H), d = id.data;
      for (var p = 0; p < d.length; p += 4) { var n = (R() - 0.5) * 16; d[p] += n; d[p + 1] += n; d[p + 2] += n; }
      g.putImageData(id, 0, 0);
      // marcação do filme
      g.fillStyle = 'rgba(230,236,242,.75)'; g.font = '600 26px "Plus Jakarta Sans", sans-serif';
      g.fillText(torso ? 'PA · TRONCO' : 'PA · TÓRAX', 40, 60);
      g.font = '700 30px "Plus Jakarta Sans", sans-serif'; g.fillText('R', W - 70, 64);
    }
    cache[key] = c.toDataURL(spineOnly ? 'image/png' : 'image/jpeg', 0.9);
    return cache[key];
  }
  function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  /* ------------------------------ ícones ------------------------------ */
  var I = {
    whatsapp: '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" fill="#25D366" stroke="none"/><path d="M9.2 7.8c.3 0 .5 0 .7.5l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.1-.2.3 0 .5.5.9 1.5 1.9 2.6 2.4.2.1.4.1.5-.1l.6-.7c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.3.6-.1.9-1 1.7-1.9 1.7-2.6 0-5.9-3-5.9-5.8 0-1 .7-2 1.6-2.1z" fill="#fff" stroke="none"/></svg>',
    papel: '<svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 15.5h6M9 9h3"/></svg>',
    email: '<svg viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/></svg>',
    galeria: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="M21 16l-5.5-5.5L5 20"/></svg>',
    consulta: '<svg viewBox="0 0 24 24"><path d="M6 3v6a4 4 0 0 0 8 0V3"/><path d="M10 13v2a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="11" r="2"/></svg>',
    tubo: '<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v13a2 2 0 0 0 4 0V3"/><path d="M10 11h4"/></svg>',
    calendario: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    repetir: '<svg viewBox="0 0 24 24"><path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/></svg>',
    cadeado: '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>',
    seta: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    alerta: '<svg viewBox="0 0 24 24"><path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.01"/></svg>'
  };
  function icon(n) { return '<span class="ico">' + (I[n] || '') + '</span>'; }

  /* ------------------------------ documentos ------------------------------ */
  var LABS = {
    hemo: { org: 'Laboratório Vida Clara', sub: 'Análises clínicas', cor: '#2966FA', titulo: 'Hemograma completo', data: '12/03/2026' },
    ferro: { org: 'Laboratório Vida Clara', sub: 'Análises clínicas', cor: '#2966FA', titulo: 'Ferritina e ferro sérico', data: '20/04/2026' },
    rx: { org: 'Imagem Clara Diagnósticos', sub: 'Radiologia', cor: '#0B1222', titulo: 'Raio-x de tórax · PA', data: '15/03/2026' },
    rm: { org: 'Imagem Clara Diagnósticos', sub: 'Ressonância magnética', cor: '#0B1222', titulo: 'Ressonância de crânio', data: '28/03/2026' },
    receita: { org: 'Clínica Crescer', sub: 'Neuropediatria', cor: '#0f766e', titulo: 'Receituário', data: '02/04/2026' },
    pedido: { org: 'Clínica Crescer', sub: 'Pediatria', cor: '#0f766e', titulo: 'Solicitação de exames', data: '10/03/2026' }
  };
  function row(a, b, c, bad) { return '<tr' + (bad ? ' class="bad"' : '') + '><td>' + a + '</td><td>' + b + '</td><td>' + c + '</td></tr>'; }
  function doc(type, extra) {
    var L = LABS[type] || LABS.hemo, body = '';
    if (type === 'hemo') body = '<table>' + row('Hemácias', '4,7 mi/mm³', '4,0–5,2') + row('Hemoglobina', '13,1 g/dL', '11,5–15,5') + row('Hematócrito', '39 %', '35–45') + row('Leucócitos', '7.200 /mm³', '4.500–13.500') + row('Plaquetas', '280 mil', '150–450 mil') + row('Ferritina', '12 ng/mL', '20–200', true) + '</table>';
    else if (type === 'ferro') body = '<table>' + row('Ferritina', '14 ng/mL', '20–200', true) + row('Ferro sérico', '48 µg/dL', '50–120', true) + row('Transferrina', '310 mg/dL', '200–360') + row('Sat. transferrina', '16 %', '20–50', true) + '</table>';
    else if (type === 'rx') body = '<div class="doc-img" style="background-image:url(' + xray('chest') + ')"></div><p class="doc-l">Campos pulmonares livres. Área cardíaca normal.</p>';
    else if (type === 'rm') body = '<p class="doc-l"><b>Técnica:</b> sequências T1, T2 e FLAIR.</p><p class="doc-l"><b>Achados:</b> parênquima encefálico com morfologia e sinal habituais.</p><p class="doc-l"><b>Impressão:</b> exame dentro dos limites da normalidade.</p>';
    else if (type === 'receita') body = '<p class="doc-rx">Rx</p><p class="doc-l">1. Sulfato ferroso 25 mg/mL — 20 gotas, 1x ao dia, por 90 dias.</p><p class="doc-l">2. Retorno em 30 dias com exames.</p>';
    else body = '<p class="doc-l">Solicito:</p><p class="doc-l">1. Hemograma completo</p><p class="doc-l">2. Ferritina e ferro sérico</p><p class="doc-l">3. Eletroencefalograma</p>';
    return '<article class="doc ' + (extra || '') + '" style="--c:' + L.cor + '">' +
      '<header><i></i><div><b>' + L.org + '</b><small>' + L.sub + '</small></div><time>' + L.data + '</time></header>' +
      '<h4>' + L.titulo + '</h4><p class="doc-p">Paciente: <b>Felipe S. Lima</b> · 8 anos</p>' + body +
      '<footer><span class="sig"></span><small>Responsável técnico · CRM 000000</small></footer></article>';
  }

  return { xray: xray, doc: doc, icon: icon };
})();
