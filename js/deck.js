/* ==========================================================================
   deck.js — os slides, a navegação e as animações de texto
   ========================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function P() { return innerWidth / innerHeight < 0.9; }   // celular em pé
  var ic = Art.icon;

  function words(text, base) {
    return text.split(' ').map(function (w, i) { return '<span class="w" style="--d:' + (base + i * 70) + '">' + w + '</span>'; }).join(' ');
  }
  function title(t) { return '<h2 class="title">' + words(t, 150) + '</h2>'; }
  function stat(n, t) {
    var m = n.match(/^(R\$\s)?([\d.,]+)(.*)$/);
    var pre = m[1] ? '<span class="p">R$</span>' : '', unit = m[3] ? '<span class="u">' + m[3].trim() + '</span>' : '';
    return '<div class="stat"><div class="num fade" style="--d:300">' + pre + '<span class="cnt" data-to="' + m[2] + '">' + m[2] + '</span>' + unit + '</div>' +
      (t ? '<p class="txt fade" style="--d:600">' + t + '</p>' : '') + '</div>';
  }
  function lede(t) { return '<div class="stat"><p class="lede fade" style="--d:500">' + t + '</p></div>'; }
  function at(x, y) { return '--x:' + x + '%;--y:' + y + '%'; }

  /* -------------------------------------------------------------------------
     Cada slide: dna (onde a hélice fica), html() e mount(el) opcional.
     dna: x, y em frações da tela (-1..1), s escala, rz inclinação, a opacidade
     ------------------------------------------------------------------------- */
  var SLIDES = [
    { id: 'capa', dna: { x: 0, y: -0.66, s: 0.72, rz: 0, a: 1 }, pdna: { x: 0, y: -0.5, s: 0.62, rz: 0, a: 1 },
      html: function () {
        return '<div class="hero"><img class="logo fade" style="--d:300" src="assets/logo.svg" alt="IntegraVita">' +
          '<p class="tag fade" style="--d:650">A saúde da família, organizada.</p>' +
          '<p class="who fade" style="--d:950">Fernando da Vantel</p></div>';
      } },

    { id: 'ana', dna: { x: -0.08, y: 0.0, s: 0.72, rz: 1.38, a: 0.3 }, pdna: { x: 0.9, y: 0.2, s: 0.55, rz: 1.57, a: 0.3 },
      html: function () {
        return title('Esta é a Ana') + '<div class="vis"><div class="photo"><canvas></canvas></div></div>' + stat('35 anos', 'Mãe do Felipe e da Clarisse.');
      },
      mount: function (el) { return liquidImg($('.photo canvas', el), 'assets/ana.jpg', { mode: 'blob', delay: 250, dur: 2600 }); } },

    { id: 'jornada', dna: { x: 0, y: -0.62, s: 0.7, rz: 0, a: 0.3 }, pdna: { x: 0, y: -0.72, s: 0.5, rz: 0, a: 0.3 },
      html: function () {
        var st = [['consulta', 'Consulta', 'Pediatra · 10 mar'], ['tubo', 'Exame', 'Hemograma · 12 mar'], ['calendario', 'Retorno', 'Neuro · 2 abr'], ['repetir', 'De novo', 'Hemograma · 20 abr']];
        return title('Um sintoma, muitas idas') + '<div class="journey"><span class="line"></span>' + st.map(function (s, i) {
          return '<div class="stop pop' + (i === 3 ? ' red' : '') + '" style="--d:' + (450 + i * 330) + '"><span class="dot">' + ic(s[0]) + '</span>' + (i === 3 ? '<span class="x2">×2</span>' : '') +
            '<b>' + s[1] + '</b><small>' + s[2] + '</small></div>';
        }).join('') + '</div>';
      } },

    { id: 'caos', dna: { x: 0.25, y: 0.05, s: 1.1, rz: -0.55, a: 0.14 }, pdna: { x: 0, y: 0.1, s: 0.7, rz: -1.0, a: 0.14 },
      html: function () {
        var p = P();
        var docs = p ? [['hemo', 26, 34, -9], ['rx', 74, 30, 7], ['receita', 28, 78, 6], ['pedido', 74, 80, -6]]
                     : [['hemo', 14, 30, -8], ['rx', 40, 18, 5], ['receita', 64, 34, -4], ['rm', 88, 22, 8], ['ferro', 30, 72, 6], ['pedido', 70, 76, -7]];
        var src = p ? [['whatsapp', 'WhatsApp', 32, 12], ['papel', 'Papel', 80, 54], ['email', 'E-mail', 22, 56], ['galeria', 'Galeria', 62, 100]]
                    : [['whatsapp', 'WhatsApp', 20, 4], ['papel', 'Papel', 94, 52], ['email', 'E-mail', 4, 56], ['galeria', 'Galeria', 52, 100]];
        return title('Exames por todo lado') + '<div class="vis"><div class="scatter">' +
          docs.map(function (d, i) { return Art.doc(d[0], 'away').replace('style="', 'style="' + at(d[1], d[2]) + ';--r:' + d[3] + 'deg;--s:' + (p ? 0.82 : 1) + ';--d:' + (300 + i * 140) + ';'); }).join('') +
          src.map(function (s, i) { return '<span class="source" style="' + at(s[2], s[3]) + ';--d:' + (1100 + i * 220) + '">' + ic(s[0]) + s[1] + '</span>'; }).join('') +
          '</div></div>' + stat('60%', 'das mães ouvidas se cansam.');
      } },

    { id: 'informacao', dna: { x: -0.2, y: 0, s: 0.7, rz: 1.5, a: 0.22 }, pdna: { x: 0.92, y: 0.15, s: 0.5, rz: 1.57, a: 0.25 },
      html: function () {
        var c = ''; for (var i = 0; i < 100; i++) c += '<i class="' + (i < 70 ? 'on' : '') + '" style="--d:' + (500 + i * 22) + '"></i>';
        return title('Falta informação') + '<div class="vis center"><div class="grid100">' + c + '</div></div>' + stat('70%', 'dos eventos graves vêm da falta de informação.');
      } },

    { id: 'repetido', dna: { x: 0.97, y: 0, s: 0.8, rz: 1.57, a: 0.25 }, pdna: { x: 0, y: -0.72, s: 0.5, rz: 0, a: 0.25 },
      html: function () {
        var x = Art.xray('chest');
        return title('O mesmo exame, duas vezes') + '<div class="vis"><div class="films">' +
          '<div class="film pop" style="--d:350;background-image:url(' + x + ')"><time>15 mar</time></div>' +
          '<div class="film pop" style="--d:900;background-image:url(' + x + ')"><time>2 abr</time></div>' +
          '<span class="badge2 pop" style="--d:1500">×2</span></div></div>' + stat('R$ 240 bi', 'desperdiçados com exames repetidos.');
      } },

    { id: 'solucao', dna: { x: 0.35, y: -0.88, s: 0.7, rz: 0, a: 0.2 }, pdna: { x: 0.95, y: 0.2, s: 0.5, rz: 1.57, a: 0.22 },
      html: function () {
        var ppl = [
          ['F', 'Felipe', '8 anos · 14 documentos', '#2966FA', [['tubo', 'Hemograma', '12 mar', 'Ferritina baixa', 1], ['papel', 'Raio-x de tórax', '15 mar', 'Normal'], ['consulta', 'Neuro · Dr. Paulo', '2 abr', 'Retorno']]],
          ['C', 'Clarisse', '4 anos · 9 documentos', '#D62839', [['calendario', 'Vacinas', '5 fev', 'Em dia'], ['consulta', 'Pediatra', '20 jan', 'Ok'], ['papel', 'Receita', '20 jan', 'Ativa']]],
          ['A', 'Ana', '35 anos · 6 documentos', '#0B1222', [['tubo', 'Check-up', '8 jan', 'Ok'], ['papel', 'Ultrassom', '8 jan', 'Normal'], ['consulta', 'Clínica geral', '3 jan', 'Ok']]]
        ];
        return title('Tudo num só lugar') + '<div class="vis wide"><div class="people">' + ppl.map(function (p, i) {
          return '<div class="person pop" style="--d:' + (400 + i * 220) + '"><header><span class="av" style="--c:' + p[3] + '">' + p[0] + '</span><div><b>' + p[1] + '</b><small>' + p[2] + '</small></div></header>' +
            p[4].map(function (it) { return '<div class="item">' + ic(it[0]) + '<span>' + it[1] + '<small>' + it[2] + '</small></span><em' + (it[4] ? ' class="warn"' : '') + '>' + it[3] + '</em></div>'; }).join('') + '</div>';
        }).join('') + '</div></div>' + lede('Cada pessoa, <em>um histórico.</em>');
      } },

    { id: 'como', dna: { x: 0, y: -0.58, s: 0.72, rz: 0, a: 0.32 }, pdna: { x: 0, y: -0.7, s: 0.5, rz: 0, a: 0.3 },
      html: function () {
        var s = [['Reunir', 'Exames e receitas'], ['Organizar', 'No histórico de cada um'], ['Consultar', 'O que já aconteceu'], ['Compartilhar', 'Com o médico']];
        return title('Como funciona') + '<div class="steps">' + s.map(function (x, i) {
          return '<div class="fade" style="--d:' + (400 + i * 260) + '"><span class="n">0' + (i + 1) + '</span><b>' + x[0] + '</b><small>' + x[1] + '</small></div>';
        }).join('') + '</div>';
      } },

    { id: 'medico', dna: { x: 0.95, y: 0.0, s: 0.85, rz: 1.57, a: 0.3 }, pdna: { x: 0, y: -0.75, s: 0.5, rz: 0, a: 0.25 },
      html: function () {
        var p = P();
        var chips = p ? [['Linha do tempo', 18, 20], ['Pendências', 82, 50, 'red'], ['Resumo do Caso', 22, 82]] : [['Linha do tempo', 8, 22], ['Pendências', 90, 46, 'red'], ['Resumo do Caso', 10, 76]];
        return title('O médico vê o caso inteiro') + '<div class="vis"><div class="scanwrap pop" style="--d:250;background-image:url(' + Art.xray('torso') + ')">' +
          '<div class="spine" style="background-image:url(' + spineRed() + ')"></div><div class="bar"></div></div>' +
          chips.map(function (c, i) { return '<span class="chip ' + (c[3] || '') + '" style="' + at(c[1], c[2]) + ';--d:' + (900 + i * 300) + '"><i></i>' + c[0] + '</span>'; }).join('') + '</div>';
      },
      mount: function (el) {
        var w = $('.scanwrap', el), t0 = performance.now(), alive = true;
        (function loop(now) { if (!alive) return; var k = ((now - t0) / 4200) % 1; w.style.setProperty('--scan', (k * 104 - 2).toFixed(2) + '%'); requestAnimationFrame(loop); })(t0);
        return { destroy: function () { alive = false; } };
      } },

    { id: 'modelo', dna: { x: 0.97, y: 0, s: 0.8, rz: 1.57, a: 0.22 }, pdna: { x: 0, y: -0.75, s: 0.5, rz: 0, a: 0.22 },
      html: function () {
        var dots = ''; for (var i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2; dots += '<circle cx="' + (300 + 250 * Math.cos(a)).toFixed(1) + '" cy="' + (300 + 250 * Math.sin(a)).toFixed(1) + '" r="' + (i === 0 ? 13 : 9) + '" fill="' + (i === 0 ? '#2966FA' : '#0B1222') + '"/>'; }
        return title('Modelo de negócio') + '<div class="vis center"><div style="position:relative;height:100%;aspect-ratio:1;max-width:100%">' +
          '<svg class="art pop" style="--d:300" viewBox="0 0 600 600"><g class="spin"><circle cx="300" cy="300" r="250" fill="none" stroke="#0B1222" stroke-opacity=".18" stroke-width="1.5"/>' + dots + '</g>' +
          '<g class="spin rev"><circle cx="300" cy="300" r="165" fill="none" stroke="#D62839" stroke-width="2.5" stroke-dasharray="4 14" stroke-linecap="round"/></g>' +
          '<circle cx="300" cy="300" r="110" fill="#EAF0FF"/></svg>' +
          '<span class="lab c big fade" style="' + at(50, 50) + ';--d:700"><b>B2C</b></span></div></div>' + lede('Mensalidade + <em>taxa de uso.</em>');
      } },

    { id: 'mercado', dna: { x: 0.96, y: 0.0, s: 0.8, rz: 1.57, a: 0.22 }, pdna: { x: 0, y: -0.75, s: 0.5, rz: 0, a: 0.2 },
      html: function () {
        return title('Mercado') + '<div class="vis center"><div style="position:relative;height:100%;aspect-ratio:1;max-width:100%">' +
          '<svg class="art" viewBox="0 0 600 600"><defs><radialGradient id="gT" cx=".4" cy=".35"><stop offset="0" stop-color="#F4F7FF"/><stop offset="1" stop-color="#E3EAFB"/></radialGradient>' +
          '<radialGradient id="gS" cx=".4" cy=".35"><stop offset="0" stop-color="#C9D8FF"/><stop offset="1" stop-color="#9DB8FF"/></radialGradient>' +
          '<radialGradient id="gO" cx=".35" cy=".3"><stop offset="0" stop-color="#ff7a86"/><stop offset="1" stop-color="#b11d2d"/></radialGradient></defs>' +
          '<circle class="pop" style="--d:300" cx="300" cy="300" r="290" fill="url(#gT)"/><circle class="pop" style="--d:650" cx="300" cy="405" r="185" fill="url(#gS)"/><circle class="pop" style="--d:1000" cx="300" cy="540" r="50" fill="url(#gO)"/></svg>' +
          '<span class="lab fade" style="' + at(76, 14) + ';--d:500"><small>TAM</small><b>17,5 mi</b></span>' +
          '<span class="lab fade" style="' + at(70, 50) + ';--d:850"><small>SAM</small><b>7,1 mi</b></span>' +
          '<span class="lab red fade" style="' + at(60, 90) + ';--d:1200"><small>SOM</small><b>71 mil</b></span></div></div>' + stat('7,1 mi', 'mães que já podemos atender.');
      } },

    { id: 'concorrencia', dna: { x: 0.98, y: 0, s: 0.8, rz: 1.57, a: 0.15 }, pdna: { x: 0, y: -0.8, s: 0.5, rz: 0, a: 0.2 },
      html: function () {
        var p = P();
        var A = p ? [27, 16] : [22, 20], B = p ? [73, 16] : [78, 20], H = p ? [50, 76] : [50, 72];
        var L1 = p ? [18, 50] : [6, 60], L2 = p ? [80, 50] : [92, 60];
        function path(a, b, d) { return '<path class="draw" style="--d:' + d + '" d="M' + a[0] * 10 + ' ' + a[1] * 6 + ' C ' + a[0] * 10 + ' ' + (a[1] + b[1]) * 3 + ', ' + b[0] * 10 + ' ' + (a[1] + b[1]) * 3 + ', ' + b[0] * 10 + ' ' + b[1] * 6 + '" fill="none" stroke="#2966FA" stroke-width="2.5"/>'; }
        function silo(n, pos, d) { return '<div class="silo pop" style="' + at(pos[0], pos[1]) + ';--d:' + d + '"><header>' + n + ic('cadeado') + '</header><div class="mini"></div><div class="mini s"></div><div class="mini"></div></div>'; }
        return title('Cada hospital guarda o seu') + '<div class="vis wide">' +
          '<svg class="art" viewBox="0 0 1000 600" preserveAspectRatio="none">' + path(A, H, 900) + path(B, H, 1000) + path(L1, H, 1100) + path(L2, H, 1200) + '</svg>' +
          silo('Einstein', A, 300) + silo('Sírio-Libanês', B, 450) +
          '<span class="loose pop" style="' + at(L1[0], L1[1]) + ';--d:700">Clínica</span><span class="loose pop" style="' + at(L2[0], L2[1]) + ';--d:800">Laboratório</span>' +
          '<div class="hub pop" style="' + at(H[0], H[1]) + ';--d:1300"><span class="core"><img src="assets/logo-simbolo.svg" alt=""></span><b>IntegraVita</b></div></div>' +
          lede('A gente <em>junta tudo.</em>');
      } },

    { id: 'futuro', dna: { x: 0.3, y: 0.1, s: 0.9, rz: 0.42, a: 0.09 }, pdna: { x: 0, y: 0, s: 0.6, rz: 1.1, a: 0.14 },
      html: function () {
        var p = P();
        var N = p ? { a: [16, 88], b: [42, 58], c: [20, 12], d: [62, 14], e: [86, 34] } : { a: [6, 78], b: [42, 50], c: [88, 14], d: [92, 50], e: [88, 86] };
        function cv(a, b, d, dash) { return '<path class="' + (dash ? 'flow' : 'draw') + '" style="--d:' + d + '" d="M' + a[0] * 10 + ' ' + a[1] * 6 + ' C ' + (a[0] + b[0]) * 5 + ' ' + a[1] * 6 + ', ' + (a[0] + b[0]) * 5 + ' ' + b[1] * 6 + ', ' + b[0] * 10 + ' ' + b[1] * 6 + '" fill="none" stroke="#0B1222" stroke-opacity="' + (dash ? '.35' : '1') + '" stroke-width="' + (dash ? 2 : 3) + '"/>'; }
        return title('Para onde vamos') + '<div class="vis"><svg class="art" viewBox="0 0 1000 600" preserveAspectRatio="none">' + cv(N.a, N.b, 400) + cv(N.b, N.c, 0, 1) + cv(N.b, N.d, 0, 1) + cv(N.b, N.e, 0, 1) + '</svg>' +
          '<span class="lab pill pop" style="' + at(N.a[0], N.a[1]) + ';--d:300">B2C</span>' +
          '<span class="lab pill pop" style="' + at(N.b[0], N.b[1]) + ';--d:900;background:#0B1222;color:#fff">B2B · planos de saúde</span>' +
          '<span class="lab pill ghost pop" style="' + at(N.c[0], N.c[1]) + ';--d:1300">Casais</span>' +
          '<span class="lab pill ghost pop" style="' + at(N.d[0], N.d[1]) + ';--d:1450">Pets</span>' +
          '<span class="lab pill ghost pop" style="' + at(N.e[0], N.e[1]) + ';--d:1600">Atletas</span></div>' + stat('53 mi', 'pessoas com plano de saúde.');
      } },

    { id: 'time', dna: { x: 0, y: 0.04, s: 0.95, rz: 0, a: 0.22 }, pdna: { x: 0, y: 0.0, s: 0.6, rz: 1.57, a: 0.2 },
      html: function () {
        var t = [['CEO', 'assets/time-ceo.jpg'], ['CFO', 'assets/time-cfo.jpg'], ['CGO', 'assets/time-cgo.jpg'], ['CSO', 'assets/time-cso.jpg'], ['CTO', '']];
        return title('Time') + '<div class="team">' + t.map(function (m, i) {
          return '<div class="member pop" style="--d:' + (300 + i * 160) + '"><span class="ph' + (m[1] ? '' : ' logo') + '"><img src="' + (m[1] || 'assets/logo-simbolo.svg') + '" alt="' + m[0] + '"></span><b>' + m[0] + '</b></div>';
        }).join('') + '</div>';
      } },

    { id: 'frase', dna: { x: 0, y: -0.48, s: 1.0, rz: 0, a: 1 }, pdna: { x: 0, y: -0.42, s: 0.6, rz: 0, a: 1 },
      html: function () {
        return '<p class="statement">' + words('Menos tempo organizando,', 200) + '<br>' + words('mais tempo', 600) + ' <em>' + words('cuidando.', 800) + '</em></p>';
      } },

    { id: 'cta', dna: { x: 0.5, y: -0.05, s: 0.85, rz: 1.9, a: 0.85 }, pdna: { x: 0, y: 0.28, s: 0.55, rz: 0.0, a: 0.8 },
      html: function () {
        return title('Venha fazer parte') + '<div class="cta"><div class="qrbox pop" style="--d:200"><canvas></canvas></div>' +
          '<div class="go fade" style="--d:600"><b>Organize a saúde<br>da sua família.</b><a href="https://integravita-jade.vercel.app" target="_blank" rel="noopener">integravita-jade.vercel.app</a></div></div>';
      },
      mount: function (el) { return liquidImg($('.qrbox canvas', el), qrImage(), { mode: 'collide', delay: 450, dur: 2400 }); } }
  ];

  /* ---------------------------- peças de apoio ---------------------------- */
  var spineURL = null;
  function spineRed() {
    if (spineURL) return spineURL;
    var img = new Image(); img.src = Art.xray('torso', { spine: true });
    var c = document.createElement('canvas'); c.width = 900; c.height = 1400;
    var g = c.getContext('2d');
    // pinta a coluna de vermelho, com brilho
    var draw = function () { g.clearRect(0, 0, 900, 1400); g.filter = 'blur(6px)'; g.drawImage(img, 0, 0); g.filter = 'none'; g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#ff3b4e'; g.fillRect(0, 0, 900, 1400); g.globalCompositeOperation = 'source-over'; };
    if (img.complete) draw(); else img.onload = function () { draw(); spineURL = c.toDataURL(); var el = document.querySelector('.spine'); if (el) el.style.backgroundImage = 'url(' + spineURL + ')'; };
    spineURL = c.toDataURL();
    return spineURL;
  }
  var qrCanvas = null;
  function qrImage() {
    if (qrCanvas) return qrCanvas;
    qrCanvas = document.createElement('canvas'); qrCanvas.width = qrCanvas.height = 1024;
    var g = qrCanvas.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 1024, 1024);
    g.imageSmoothingEnabled = false; g.drawImage($('#img-qr'), 0, 0, 1024, 1024);
    return qrCanvas;
  }
  function liquidImg(cv, src, opt) {
    if (typeof src === 'string') { var im = new Image(); var obj = { li: null, destroy: function () { if (obj.li) obj.li.destroy(); obj.dead = true; } }; im.onload = function () { if (!obj.dead) obj.li = new Liquid.Image(cv, im, opt); }; im.src = src; return obj; }
    return new Liquid.Image(cv, src, opt);
  }
  function countUp(el) {
    var target = el.getAttribute('data-to'), dec = (target.split(',')[1] || '').length;
    var val = parseFloat(target.replace(/\./g, '').replace(',', '.')); if (isNaN(val)) return;
    var t0 = performance.now() + 350, D = 1500;
    (function step(now) {
      var k = Math.max(0, Math.min(1, (now - t0) / D)), e = 1 - Math.pow(1 - k, 4);
      el.textContent = (val * e).toFixed(dec).replace('.', ',');
      if (k < 1 && el.isConnected) requestAnimationFrame(step); else el.textContent = target;
    })(performance.now());
  }

  /* ------------------------------ montagem ------------------------------ */
  var deck = $('#deck'), bar = $('.progress i');
  var idx = -1, cur = null, queued = null, busy = false;

  function build(i) {
    var s = SLIDES[i], el = document.createElement('section');
    el.className = 'slide'; el.setAttribute('aria-label', 'Slide ' + (i + 1));
    el.innerHTML = s.html();
    return el;
  }
  function activate(el, i) {
    var s = SLIDES[i];
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('in'); }); });
    el.querySelectorAll('.cnt').forEach(countUp);
    el._m = s.mount ? s.mount(el) : null;
  }
  function dispose(el) { if (el && el._m && el._m.destroy) el._m.destroy(); if (el) el.remove(); }
  var PDEF = { x: 0.98, y: 0, s: 0.55, rz: 1.57, a: 0.16 }, PKEEP = { capa: 1, frase: 1, cta: 1 };
  function poseOf(s) { return P() ? (PKEEP[s.id] ? s.pdna : PDEF) : s.dna; }
  function pose(i) { DNA.set(poseOf(SLIDES[i])); }

  function go(i, dir) {
    i = Math.max(0, Math.min(SLIDES.length - 1, i));
    if (i === idx) return;
    if (busy) { queued = i; return; }
    dir = dir || (i > idx ? 1 : -1);
    var first = idx < 0, old = cur;
    idx = i;
    history.replaceState(null, '', '#' + (i + 1));
    bar.style.transform = 'scaleX(' + ((i + 1) / SLIDES.length) + ')';
    $('#prev').disabled = i === 0; $('#next').disabled = i === SLIDES.length - 1;
    document.body.classList.toggle('is-cover', SLIDES[i].id === 'capa');
    pose(i);
    var el = build(i); cur = el;
    if (first) { deck.appendChild(el); activate(el, i); return; }
    busy = true;
    el.style.clipPath = dir > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';
    deck.appendChild(el);
    var started = false;
    Liquid.wipe(dir, function (x) {
      x = Math.max(0, Math.min(1, x));
      var pc = (x * 100).toFixed(2) + '%', rest = ((1 - x) * 100).toFixed(2) + '%';
      if (dir > 0) { el.style.clipPath = 'inset(0 ' + rest + ' 0 0)'; if (old) old.style.clipPath = 'inset(0 0 0 ' + pc + ')'; }
      else { el.style.clipPath = 'inset(0 0 0 ' + pc + ')'; if (old) old.style.clipPath = 'inset(0 ' + rest + ' 0 0)'; }
      if (!started && (dir > 0 ? x > 0.04 : x < 0.96)) { started = true; activate(el, i); }
    }, function () {
      el.style.clipPath = ''; dispose(old); busy = false;
      if (!started) activate(el, i);
      if (queued != null) { var q = queued; queued = null; go(q); }
    });
  }
  function next() { go(idx + 1, 1); }
  function prev() { go(idx - 1, -1); }

  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown' || k === ' ' || k === 'Enter' || k === 'ArrowDown') { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace' || k === 'ArrowUp') { e.preventDefault(); prev(); }
    else if (k === 'Home') go(0, -1);
    else if (k === 'End') go(SLIDES.length - 1, 1);
    else if (k === 'f' || k === 'F') { if (!document.fullscreenElement) { if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen(); } else document.exitFullscreen(); }
  });
  $('#next').addEventListener('click', function (e) { e.stopPropagation(); next(); });
  $('#prev').addEventListener('click', function (e) { e.stopPropagation(); prev(); });
  document.addEventListener('click', function (e) { if (e.target.closest('a, button')) return; if (e.clientX < innerWidth * 0.28) prev(); else next(); });
  var tx = null, ty = null;
  document.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (tx == null) return; var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { e.preventDefault(); if (dx < 0) next(); else prev(); }
  });
  var idleT; function wake() { document.body.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(function () { document.body.classList.add('idle'); }, 2600); }
  ['pointermove', 'keydown', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, wake, { passive: true }); }); wake();

  // girou o celular: refaz o slide atual no novo formato
  var lastP = P(), rT;
  addEventListener('resize', function () {
    clearTimeout(rT); rT = setTimeout(function () {
      pose(idx);
      if (P() !== lastP && !busy) { lastP = P(); var el = build(idx); dispose(cur); cur = el; deck.appendChild(el); activate(el, idx); }
    }, 150);
  });

  /* ------------------------------ início ------------------------------ */
  function ready(img) { return img.complete && img.naturalWidth ? Promise.resolve() : new Promise(function (r) { img.onload = r; img.onerror = r; }); }
  Promise.all([ready($('#img-qr')), document.fonts ? document.fonts.ready.catch(function () {}) : 0]).then(function () {
    DNA.init($('#dna'));
    Liquid.wipeInit($('#wipe'));
    var h = parseInt(location.hash.slice(1), 10);
    go(h > 0 ? h - 1 : 0, 1);
    DNA.set(poseOf(SLIDES[idx]), true);
  });

  window.Deck = { go: go, next: next, prev: prev, get index() { return idx; }, slides: SLIDES };
})();
