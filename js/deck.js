/* ==========================================================================
   deck.js — os slides, a navegação e o roteiro da troca

   A troca de slide segue a lógica da tinta (js/liquid.js):
   o conteúdo derrete → a tinta escorre → forma o próximo conteúdo.
   Elementos com data-liq são os que viram (e nascem da) tinta.
   ========================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function P() { return innerWidth / innerHeight < 0.9; }   // celular em pé
  var ic = Art.icon;

  function title(t) { return '<h2 class="title t" style="--d:0">' + t + '</h2>'; }
  function note(n, txt) {
    var m = n.match(/^(R\$\s)?([\d.,]+)\s?(.*)$/);
    if (!m) return '<div class="note"><div class="num t" style="--d:250">' + n + '</div>' + (txt ? '<p class="txt t" style="--d:450">' + txt + '</p>' : '') + '</div>';
    return '<div class="note"><div class="num t" style="--d:250">' + (m[1] ? '<span class="p">R$</span>' : '') + '<span class="cnt" data-to="' + m[2] + '">' + m[2] + '</span>' + (m[3] ? '<small>' + m[3] + '</small>' : '') + '</div>' +
      (txt ? '<p class="txt t" style="--d:450">' + txt + '</p>' : '') + '</div>';
  }

  /* --------- a linha da marca: curva suave (Catmull-Rom) com laços como o da logo --------- */
  function loop(cx, y0, r) {   // o laço sobe a partir da linha, como no símbolo da IntegraVita
    var o = [cx, y0 - r], pts = [[cx - 1.8 * r, y0 + r * 0.05], [cx, y0]];
    [45, 0, -45, -90, -135, -180, -225].forEach(function (g) { var t = g * Math.PI / 180; pts.push([o[0] + Math.cos(t) * r * 1.02, o[1] + Math.sin(t) * r]); });
    return pts.concat([[cx, y0], [cx + 1.8 * r, y0 + r * 0.05]]);
  }
  function path(pts) {
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' +
        (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d;
  }
  // desenha (anima) um <path class="draw-line">
  function drawable(el) { var L = el.getTotalLength(); el.style.strokeDasharray = L; el.style.strokeDashoffset = L; return L; }
  function svgIn(box, inner) { var r = box.getBoundingClientRect(); return '<svg class="full" viewBox="0 0 ' + r.width.toFixed(0) + ' ' + r.height.toFixed(0) + '">' + inner + '</svg>'; }

  /* ------------------------------------------------------------------------
     dna: onde fica a hélice (frações da tela), s escala, rz inclinação, a opacidade
     html(): o slide · mount(el): ajustes que dependem do tamanho da tela
     ------------------------------------------------------------------------ */
  var EDGE = { x: -0.98, y: 0, s: 0.8, rz: 1.57, a: 0.5 };
  var SLIDES = [
    { id: 'capa', dna: { x: -0.98, y: 0, s: 0.8, rz: 1.57, a: 0 },
      html: function () {
        return '<div class="hero"><img class="sym lq" data-liq="logo" src="assets/logo-simbolo.svg" alt="">' +
          '<img class="word t" style="--d:900" src="assets/logo-nome.svg" alt="IntegraVita">' +
          '<p class="tag t" style="--d:1150">A saúde da família, organizada.</p>' +
          '<p class="who t" style="--d:1400">Fernando da Vantel</p></div>';
      } },

    { id: 'ana', dna: EDGE,
      html: function () {
        return title('Esta é a Ana') + '<div class="vis ana">' +
          '<div class="p1 lq" data-liq="rect"><img src="assets/ana.jpg" alt="Ana"></div>' +
          '<div class="p2 lq" data-liq="rect" style="--d:250"><img src="assets/familia.jpg" alt="Ana com os filhos"></div></div>' +
          note('35 anos', 'Mãe do Felipe e da Clarisse.');
      } },

    { id: 'jornada', dna: EDGE,
      stops: [['j-sintoma.png', 'Sintoma'], ['j-consulta.png', 'Consulta'], ['j-exame.png', 'Exame'], ['j-retorno.png', 'Retorno'], ['j-exame.png', 'Exame de novo']],
      html: function () {
        return title('Um sintoma, muitas idas') + '<div class="vis journey"></div>';
      },
      mount: function (el, s) {
        var box = $('.journey', el), r = box.getBoundingClientRect(), W = r.width, H = r.height, p = P();
        var pos = p ? [[0.24, 0.1], [0.74, 0.3], [0.26, 0.52], [0.74, 0.72], [0.3, 0.93]] : [[0.1, 0.62], [0.3, 0.26], [0.5, 0.66], [0.7, 0.28], [0.9, 0.62]];
        var pts = pos.map(function (q) { return [q[0] * W, q[1] * H]; });
        // a repetição: entre o retorno e o exame de novo, a linha dá um laço (como o da logo)
        var a = pts[3], b = pts[4], lr = Math.min(W, H) * (p ? 0.045 : 0.055);
        var mid = [a[0] + (b[0] - a[0]) * 0.55, a[1] + (b[1] - a[1]) * 0.55 + lr * 0.6];
        var line = pts.slice(0, 4).concat(loop(mid[0], mid[1], lr)).concat([b]);
        box.innerHTML = svgIn(box, '<path class="draw-line" d="' + path(line.slice(0, 5)) + '"/><path class="draw-line red" style="--dl:1.6s" d="' + path(line.slice(3)) + '"/>') +
          s.stops.map(function (st, i) {
            return '<div class="stopj' + (i === 4 ? ' red' : '') + '" style="left:' + pts[i][0] + 'px;top:' + pts[i][1] + 'px">' +
              '<div class="c lq" data-liq="circle" style="--d:' + i * 120 + '"><img src="assets/' + st[0] + '" alt=""></div><b class="t" style="--d:' + (600 + i * 260) + '">' + st[1] + '</b></div>';
          }).join('');
        $$('.draw-line', box).forEach(drawable);
      } },

    { id: 'caos', dna: EDGE,
      html: function () {
        var p = P();
        var docs = p ? [['hemo', 26, 30, -8], ['rx', 74, 26, 7], ['receita', 28, 74, 6], ['pedido', 72, 78, -6]]
                     : [['hemo', 12, 30, -8], ['rx', 38, 22, 5], ['receita', 63, 34, -4], ['rm', 88, 24, 8], ['ferro', 28, 74, 6], ['pedido', 66, 76, -7]];
        var src = p ? [['whatsapp', 'WhatsApp', 34, 6], ['papel', 'Papel', 78, 52], ['email', 'E-mail', 22, 54], ['galeria', 'Galeria', 62, 102]]
                    : [['whatsapp', 'WhatsApp', 22, 4], ['papel', 'Papel', 98, 54], ['email', 'E-mail', 2, 56], ['galeria', 'Galeria', 50, 100]];
        return title('Exames por todo lado') + '<div class="vis scatter">' +
          docs.map(function (d, i) { return Art.doc(d[0], 'lq').replace('<article ', '<article data-liq="rect" data-rot="' + d[3] + '" ').replace('style="', 'style="left:' + d[1] + '%;top:' + d[2] + '%;--r:' + d[3] + 'deg;--d:' + i * 90 + ';'); }).join('') +
          src.map(function (x, i) { return '<span class="source t" style="left:' + x[2] + '%;top:' + x[3] + '%;--d:' + (700 + i * 200) + '">' + ic(x[0]) + x[1] + '</span>'; }).join('') +
          '</div>' + note('60%', 'das mães ouvidas se cansam dessa rotina.');
      } },

    { id: 'informacao', dna: EDGE,
      html: function () {
        var rows = ['Alergias', 'Remédios em uso', 'Exames anteriores', 'Última consulta', 'Diagnósticos'];
        return title('Falta informação') + '<div class="vis"><div class="pront lq" data-liq="rect"><header><b>Prontuário</b><span>Felipe, 8 anos</span></header>' +
          rows.map(function (r) { return '<div class="row">' + r + '<em>?</em></div>'; }).join('') + '</div></div>' +
          note('70%', 'dos eventos graves vêm da falta de informação.');
      } },

    { id: 'repetido', dna: EDGE,
      html: function () {
        var x = Art.xray('chest');
        return title('O mesmo exame, duas vezes') + '<div class="vis films">' +
          '<figure><div class="film lq" data-liq="rect" style="background-image:url(' + x + ')"></div><figcaption class="t" style="--d:500">15 de março</figcaption></figure>' +
          '<figure><div class="film lq" data-liq="rect" style="--d:200;background-image:url(' + x + ')"></div><figcaption class="t" style="--d:650">2 de abril</figcaption></figure></div>' +
          note('R$ 240 bi', 'desperdiçados com exames repetidos.');
      } },

    { id: 'solucao', dna: EDGE,
      html: function () {
        return title('Tudo num só lugar') + '<div class="vis"><div class="phone lq" data-liq="rect"><video src="assets/demo.webm" poster="assets/demo-poster.jpg" muted loop playsinline preload="auto"></video></div></div>';
      },
      mount: function (el) { var v = $('video', el); v.currentTime = 0; var pl = v.play(); if (pl && pl.catch) pl.catch(function () {}); } },

    { id: 'como', dna: EDGE,
      html: function () {
        return title('Como funciona') + '<div class="vis steps">' + ['Reunir', 'Organizar', 'Consultar', 'Compartilhar'].map(function (w, i) {
          return '<div><span class="c lq" data-liq="circle" style="--d:' + i * 120 + '">0' + (i + 1) + '</span><b class="t" style="--d:' + (500 + i * 180) + '">' + w + '</b></div>';
        }).join('') + '</div>';
      } },

    { id: 'medico', dna: EDGE,
      html: function () {
        var d = [['hemo', -9], ['rx', 6], ['receita', -3], ['rm', 10], ['pedido', -12]];
        return title('O médico vê o caso inteiro') + '<div class="vis case"><div class="pile">' +
          d.map(function (x, i) { return Art.doc(x[0], 'lq').replace('<article ', '<article data-liq="rect" data-rot="' + x[1] + '" ').replace('style="', 'style="--r:' + x[1] + 'deg;--d:' + i * 80 + ';'); }).join('') +
          '</div><svg class="arrow" viewBox="0 0 120 60"><path class="draw-line" style="--dl:1.2s" d="M4 34 C 30 10, 60 54, 112 30"/><path class="draw-line" style="--dl:2.2s" d="M98 18 L113 30 L97 40"/></svg>' +
          '<div class="page lq" data-liq="rect" style="--d:300"><img src="assets/resumo.jpg" alt="Resumo do Caso no app"></div></div>' +
          note('1 página', 'com tudo o que o médico precisa saber.');
      },
      mount: function (el) { $$('.arrow .draw-line', el).forEach(drawable); } },

    { id: 'modelo', dna: EDGE,
      html: function () {
        var card = '<div class="card"><img src="assets/logo-h.svg" alt=""><span>A saúde da família, organizada.</span></div>';
        return title('De mãe para mãe') + '<div class="vis chats">' +
          '<div class="chat lq" data-liq="rect"><header><i style="--c:#7c5cff">👩‍👧</i><div><b>Mães da turma 3B</b><small>Carla, Júlia, Paula e mais 24</small></div></header><div class="body">' +
            '<div class="msg" style="--c:#c2185b"><b>Carla</b>Alguém sabe organizar exame de criança? Tenho papel pra todo lado 😩<time>19:02</time></div>' +
            '<div class="msg me">Usa a IntegraVita! Mando a foto do exame no WhatsApp e ela organiza tudo 🙌' + card + '<time>19:04</time></div></div></div>' +
          '<svg class="arrow" viewBox="0 0 120 80"><path class="draw-line" style="--dl:1.6s" d="M6 52 C 30 10, 76 10, 112 40"/><path class="draw-line" style="--dl:2.5s" d="M96 32 L113 41 L99 54"/></svg>' +
          '<div class="chat lq" data-liq="rect" style="--d:250"><header><i style="--c:#25D366">⚽</i><div><b>Mães do futsal</b><small>Ana, Bia, Lu e mais 18</small></div></header><div class="body">' +
            '<div class="msg" style="--c:#1e88e5"><b>Carla</b><div class="fwd">↪ Encaminhada</div>Usa a IntegraVita! Mando a foto do exame no WhatsApp e ela organiza tudo 🙌' + card + '<time>19:10</time></div>' +
            '<div class="msg" style="--c:#43a047"><b>Bia</b>Vou testar hoje com os do Pedro! 💙<time>19:11</time></div></div></div></div>' +
          note('B2C', 'Mensalidade + taxa de uso.');
      },
      mount: function (el) { $$('.arrow .draw-line', el).forEach(drawable); } },

    { id: 'mercado', dna: EDGE,
      html: function () { return title('Quantas mães podemos ajudar') + '<div class="vis loops"></div>'; },
      mount: function (el) {
        var box = $('.loops', el), r = box.getBoundingClientRect(), W = r.width, H = r.height, p = P();
        var y0 = H * (p ? 0.9 : 0.86);
        var R = p ? [W * 0.19, W * 0.11, W * 0.05] : [H * 0.3, H * 0.17, H * 0.07];
        var cx = p ? [W * 0.25, W * 0.6, W * 0.82] : [W * 0.2, W * 0.55, W * 0.82];
        var pts = [[-W * 0.02, y0]].concat(loop(cx[0], y0, R[0]).slice(1, 10)).concat(loop(cx[1], y0, R[1]).slice(1, 10)).concat(loop(cx[2], y0, R[2]).slice(1, 10)).concat([[W * 1.02, y0]]);
        var sizes = p ? ['2.6rem', '2.1rem', '1.7rem'] : ['clamp(3rem, 6vw, 6.4rem)', 'clamp(2.4rem, 4.6vw, 4.8rem)', 'clamp(2rem, 3.6vw, 3.8rem)'];
        var labs = [['TAM', '17,5 mi', 'mães'], ['SAM', '7,1 mi', 'mães'], ['SOM', '71 mil', p ? 'em 12 meses' : 'mães em 12 meses']];
        box.innerHTML = svgIn(box, '<path class="draw-line" d="' + path(pts) + '"/><circle cx="' + cx[2] + '" cy="' + (y0 - R[2]) + '" r="' + (R[2] * 0.62) + '" fill="#D62839" class="t" style="--d:2200"/>') +
          labs.map(function (l, i) {
            return '<div class="lab t' + (i === 2 ? ' red' : '') + '" style="left:' + cx[i] + 'px;top:' + (y0 - 2 * R[i] - 18) + 'px;--d:' + (900 + i * 450) + '"><small>' + l[0] + '</small><b style="font-size:' + sizes[i] + '">' + l[1] + '</b><span>' + l[2] + '</span></div>';
          }).join('');
        $$('.draw-line', box).forEach(drawable);
      } },

    { id: 'concorrencia', dna: EDGE,
      html: function () { return title('Cada hospital só guarda os próprios exames').replace('class="title t"', 'class="title t long"') + '<div class="vis silos"></div>'; },
      mount: function (el) {
        var box = $('.silos', el), r = box.getBoundingClientRect(), W = r.width, H = r.height, p = P();
        var top = p ? [[0.26, 0.2], [0.74, 0.2], [0.5, 0.46]] : [[0.14, 0.16], [0.5, 0.16], [0.86, 0.16]];
        var hub = p ? [0.5, 0.86] : [0.5, 0.8];
        var names = ['Einstein', 'Sírio-Libanês', 'Laboratório'];
        var lines = top.map(function (t, i) {
          var a = [t[0] * W, t[1] * H + (p ? 50 : 70)], b = [hub[0] * W, hub[1] * H - (p ? 60 : 80)];
          return '<path class="draw-line" style="--dl:' + (1 + i * 0.15) + 's" d="M' + a[0] + ' ' + a[1] + ' C ' + a[0] + ' ' + (a[1] + b[1]) / 2 + ', ' + b[0] + ' ' + (a[1] + b[1]) / 2 + ', ' + b[0] + ' ' + b[1] + '"/>';
        }).join('');
        box.innerHTML = svgIn(box, lines) +
          top.map(function (t, i) {
            return '<div class="folder lq" data-liq="rect" style="left:' + t[0] * W + 'px;top:' + t[1] * H + 'px;transform:translate(-50%,-50%);--d:' + i * 120 + '"><header>' + names[i] + ic('cadeado') + '</header><div class="mini"></div><div class="mini s"></div><div class="mini"></div></div>';
          }).join('') +
          '<div class="folder all lq" data-liq="rect" style="left:' + hub[0] * W + 'px;top:' + hub[1] * H + 'px;transform:translate(-50%,-50%);--d:500"><img src="assets/logo-simbolo.svg" alt=""><b>Tudo junto aqui</b></div>';
        $$('.draw-line', box).forEach(drawable);
      } },

    { id: 'futuro', dna: EDGE,
      html: function () { return title('Para onde vamos') + '<div class="vis road"></div>'; },
      mount: function (el) {
        var box = $('.road', el), r = box.getBoundingClientRect(), W = r.width, H = r.height, p = P();
        var y0 = H * (p ? 0.62 : 0.72), R = p ? W * 0.075 : H * 0.11;
        var cx = p ? [W * 0.2, W * 0.52, W * 0.84] : [W * 0.2, W * 0.5, W * 0.8];
        var pts = [[-20, y0 + R * 0.6]].concat(loop(cx[0], y0, R).slice(1, 10)).concat([[(cx[0] + cx[1]) / 2, y0 + R * 0.5]]).concat(loop(cx[1], y0, R).slice(1, 10))
          .concat([[(cx[1] + cx[2]) / 2, y0 + R * 0.5]]).concat(loop(cx[2], y0, R).slice(1, 10)).concat([[W + 20, y0 - R * 0.4]]);
        var ms = [['Hoje', 'Mães', ''], ['Depois', p ? 'Planos<br>de saúde' : 'Planos de saúde', ''], ['Futuro', p ? 'Casais · Pets<br>Atletas' : 'Casais · Pets · Atletas', ' ghost']];
        box.innerHTML = svgIn(box, '<path class="draw-line road-path" d="' + path(pts) + '"/><circle class="dot" r="7" cx="-50" cy="-50"/>') +
          ms.map(function (m, i) {
            var below = p && i === 1;
            return '<div class="mile t' + m[2] + '" style="left:' + cx[i] + 'px;top:' + (below ? y0 + R * 0.5 + 18 : y0 - 2 * R - 24) + 'px;transform:translate(-50%,' + (below ? '0' : '-100%') + ');--d:' + (900 + i * 550) + '"><small>' + m[0] + '</small><b>' + m[1] + '</b></div>';
          }).join('');
        var pth = $('.road-path', box), L = drawable(pth), dot = $('.dot', box), alive = true, t0 = performance.now() + 2600;
        (function run(now) {
          if (!alive) return; requestAnimationFrame(run);
          var k = ((now - t0) / 6000) % 1; if (now < t0) return;
          var q = pth.getPointAtLength(k * L); dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y);
        })(performance.now());
        return { destroy: function () { alive = false; } };
      } },

    { id: 'time', dna: EDGE,
      html: function () { return title('Time') + '<div class="vis team"></div>'; },
      mount: function (el) {
        var box = $('.team', el), p = P();
        var t = [['CEO', 'assets/time-ceo.jpg'], ['CFO', 'assets/time-cfo.jpg'], ['CGO', 'assets/time-cgo.jpg'], ['CSO', 'assets/time-cso.jpg'], ['CTO', '']];
        // posições soltas, sem fila nem pirâmide: ninguém parece "acima" de ninguém
        var pos = p ? [[26, 14], [74, 26], [30, 50], [72, 66], [32, 88]] : [[12, 34], [34, 72], [52, 26], [72, 68], [90, 30]];
        box.innerHTML = t.map(function (m, i) {
          return '<div class="member" style="left:' + pos[i][0] + '%;top:' + pos[i][1] + '%"><span class="ph lq' + (m[1] ? '' : ' logo') + '" data-liq="circle" style="--d:' + i * 110 + '"><img src="' + (m[1] || 'assets/logo-simbolo.svg') + '" alt="' + m[0] + '"></span><b class="t" style="--d:' + (500 + i * 140) + '">' + m[0] + '</b></div>';
        }).join('');
      } },

    { id: 'frase', dna: { x: 0, y: -0.97, s: 0.7, rz: 0, a: 0.25 },
      html: function () {
        return '<p class="statement t" style="--d:100">Menos tempo organizando,<br>mais tempo <em>cuidando.</em></p><svg class="under"></svg>';
      },
      mount: function (el) {
        var s = $('.under', el), r = s.getBoundingClientRect(), W = r.width, H = r.height, y = H * 0.75, R = H * 0.32;
        s.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
        s.innerHTML = '<path class="draw-line" style="--dl:.9s" d="' + path([[0, y]].concat(loop(W / 2, y, R).slice(1, 10)).concat([[W, y]])) + '"/>';
        drawable($('path', s));
      } },

    { id: 'cta', dna: EDGE,
      html: function () {
        return title('Venha fazer parte') + '<div class="vis cta"><div class="qrbox lq" data-liq="rect"><img src="assets/qr.svg" alt="QR code para o app IntegraVita"></div>' +
          '<b class="t" style="--d:600">Organize a saúde da sua família.</b><a class="t" style="--d:800" href="https://integravita-jade.vercel.app" target="_blank" rel="noopener">integravita-jade.vercel.app</a></div>';
      } }
  ];

  /* ------------------------------ contadores ------------------------------ */
  function countUp(el) {
    var target = el.getAttribute('data-to'), dec = (target.split(',')[1] || '').length;
    var val = parseFloat(target.replace(/\./g, '').replace(',', '.')); if (isNaN(val)) return;
    var t0 = performance.now() + 300, D = 1400;
    (function step(now) {
      var k = Math.max(0, Math.min(1, (now - t0) / D)), e = 1 - Math.pow(1 - k, 4);
      el.textContent = (val * e).toFixed(dec).replace('.', ',');
      if (k < 1 && el.isConnected) requestAnimationFrame(step); else el.textContent = target;
    })(performance.now());
  }

  /* ------------------------------ a troca ------------------------------ */
  var deck = $('#deck'), bar = $('.progress i');
  var idx = -1, cur = null, busy = false, queued = null, timers = [];
  var PDNA = { x: -1.05, y: 0, s: 0.55, rz: 1.57, a: 0.3 };

  function build(i) {
    var s = SLIDES[i], el = document.createElement('section');
    el.className = 'slide'; el.setAttribute('aria-label', 'Slide ' + (i + 1));
    el.innerHTML = s.html();
    deck.appendChild(el);
    el._m = s.mount ? s.mount(el, s) : null;
    return el;
  }
  function dispose(el) { if (!el) return; if (el._m && el._m.destroy) el._m.destroy(); var v = $('video', el); if (v) v.pause(); el.remove(); }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function pose(i) { var s = SLIDES[i]; DNA.set(P() && s.id !== 'capa' && s.id !== 'frase' ? PDNA : s.dna); }

  function go(i, dir) {
    i = Math.max(0, Math.min(SLIDES.length - 1, i));
    if (i === idx) return;
    if (busy) { queued = i; return; }
    busy = true;
    var old = cur; idx = i;
    history.replaceState(null, '', '#' + (i + 1));
    bar.style.transform = 'scaleX(' + ((i + 1) / SLIDES.length) + ')';
    $('#prev').disabled = i === 0; $('#next').disabled = i === SLIDES.length - 1;
    document.body.classList.toggle('is-cover', SLIDES[i].id === 'capa');
    pose(i);

    var el = build(i); cur = el;
    var from = old ? Liquid.fromElements(old) : [], to = Liquid.fromElements(el);
    var T = Liquid.ok ? Liquid.transition(from, to) : { out: 200, show: 300, end: 500 };
    if (old) { old.classList.add('melt'); later(function () { dispose(old); }, T.out + 60); }
    later(function () {
      el.classList.add('in');
      $$('.draw-line', el).forEach(function (p) { p.style.strokeDashoffset = 0; });
      $$('.cnt', el).forEach(countUp);
    }, old ? T.out + 80 : 200);
    later(function () { el.classList.add('formed'); }, T.show);
    later(function () { busy = false; if (queued != null) { var q = queued; queued = null; go(q); } }, Math.max(T.show + 250, T.end - 500));
  }
  function next() { go(idx + 1, 1); }
  function prev() { go(idx - 1, -1); }

  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown' || k === ' ' || k === 'Enter' || k === 'ArrowDown') { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace' || k === 'ArrowUp') { e.preventDefault(); prev(); }
    else if (k === 'Home') go(0);
    else if (k === 'End') go(SLIDES.length - 1);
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

  // mudou o tamanho da tela: refaz o slide atual (as linhas dependem do tamanho)
  var rT;
  addEventListener('resize', function () {
    clearTimeout(rT); rT = setTimeout(function () {
      if (busy || idx < 0) return;
      pose(idx); var el = build(idx); dispose(cur); cur = el;
      el.classList.add('in', 'formed');
      $$('.draw-line', el).forEach(function (p) { p.style.transition = 'none'; p.style.strokeDashoffset = 0; });
    }, 200);
  });

  /* ------------------------------ início ------------------------------ */
  (document.fonts ? document.fonts.ready.catch(function () {}) : Promise.resolve()).then(function () {
    DNA.init($('#dna'));
    Liquid.init($('#ink'));
    var h = parseInt(location.hash.slice(1), 10);
    var first = h > 0 ? h - 1 : 0;
    DNA.set(P() && first !== 0 ? PDNA : SLIDES[first].dna, true);
    setTimeout(function () { go(first, 1); }, 350);   // deixa a GPU preparar os shaders antes da primeira animação
  });

  window.Deck = { go: go, next: next, prev: prev, get index() { return idx; }, slides: SLIDES };
})();
