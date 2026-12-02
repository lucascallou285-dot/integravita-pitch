/* ==========================================================================
   deck.js — os slides e a navegação

   Animações simples: o slide antigo some (fade), o novo aparece e os
   elementos sobem de leve, um depois do outro.
   ========================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function P() { return innerWidth / innerHeight < 0.9; }   // celular em pé
  var ic = Art.icon;

  function title(t, cls) { return '<h2 class="title t' + (cls ? ' ' + cls : '') + '">' + t + '</h2>'; }
  function note(n, txt) {
    var m = n.match(/^(R\$\s)?([\d.,–]+)\s?(.*)$/), num;
    num = m ? (m[1] ? '<span class="p">R$</span>' : '') + m[2] + (m[3] ? '<small>' + m[3] + '</small>' : '') : n;
    return '<div class="note"><div class="num t" style="--d:200">' + num + '</div>' + (txt ? '<p class="txt t" style="--d:320">' + txt + '</p>' : '') + '</div>';
  }
  // curva suave que passa pelos pontos (Catmull-Rom → Bézier)
  function path(pts) {
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' +
        (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d;
  }
  function svgIn(box, inner, d) { var r = box.getBoundingClientRect(); return '<svg class="full t" style="--d:' + (d || 150) + '" viewBox="0 0 ' + r.width.toFixed(0) + ' ' + r.height.toFixed(0) + '">' + inner + '</svg>'; }

  /* html(): o slide · mount(el): ajustes que dependem do tamanho da tela */
  var SLIDES = [
    { id: 'capa',
      html: function () {
        return '<div class="hero"><img class="sym t" src="assets/logo-simbolo.svg" alt="">' +
          '<img class="word t" style="--d:120" src="assets/logo-nome.svg" alt="IntegraVita">' +
          '<p class="tag t" style="--d:300">A saúde da família, organizada.</p>' +
          '<p class="who t" style="--d:450">Fernando da Vantel</p></div>';
      } },

    { id: 'ana',
      html: function () {
        return title('Esta é a Ana') + '<div class="vis ana">' +
          '<div class="p1 t" style="--d:120"><img src="assets/ana.jpg" alt="Ana"></div>' +
          '<div class="p2 t" style="--d:260"><img src="assets/familia.jpg" alt="Ana com os filhos"></div></div>' +
          note('35 anos', 'Mãe do Felipe e da Clarisse.');
      } },

    { id: 'jornada',
      stops: [['j-sintoma.png', 'Sintoma'], ['j-consulta.png', 'Consulta'], ['j-exame.png', 'Exame'], ['j-retorno.png', 'Retorno'], ['j-exame.png', 'Exame de novo']],
      html: function () { return title('Um sintoma, muitas idas') + '<div class="vis journey"></div>'; },
      mount: function (el, s) {
        var box = $('.journey', el), r = box.getBoundingClientRect(), W = r.width, H = r.height, p = P();
        var pos = p ? [[0.24, 0.1], [0.74, 0.3], [0.26, 0.52], [0.74, 0.72], [0.3, 0.93]] : [[0.1, 0.62], [0.3, 0.26], [0.5, 0.66], [0.7, 0.28], [0.9, 0.62]];
        var pts = pos.map(function (q) { return [q[0] * W, q[1] * H]; });
        box.innerHTML = svgIn(box, '<path class="draw-line" d="' + path(pts.slice(0, 4)) + '"/><path class="draw-line red" d="' + path(pts.slice(3)) + '"/>') +
          s.stops.map(function (st, i) {
            return '<div class="stopj' + (i === 4 ? ' red' : '') + '" style="left:' + pts[i][0] + 'px;top:' + pts[i][1] + 'px">' +
              '<div class="c t" style="--d:' + (150 + i * 110) + '"><img src="assets/' + st[0] + '" alt=""></div><b class="t" style="--d:' + (250 + i * 110) + '">' + st[1] + '</b></div>';
          }).join('');
      } },

    { id: 'caos',
      html: function () {
        var p = P();
        var docs = p ? [['hemo', 26, 30, -8], ['rx', 74, 26, 7], ['receita', 28, 74, 6], ['pedido', 72, 78, -6]]
                     : [['hemo', 12, 30, -8], ['rx', 38, 22, 5], ['receita', 63, 34, -4], ['rm', 88, 24, 8], ['ferro', 28, 74, 6], ['pedido', 66, 76, -7]];
        var src = p ? [['whatsapp', 'WhatsApp', 34, 6], ['papel', 'Papel', 78, 52], ['email', 'E-mail', 22, 54], ['galeria', 'Galeria', 62, 102]]
                    : [['whatsapp', 'WhatsApp', 22, 4], ['papel', 'Papel', 98, 54], ['email', 'E-mail', 2, 56], ['galeria', 'Galeria', 50, 100]];
        return title('Exames por todo lado') + '<div class="vis scatter">' +
          docs.map(function (d, i) { return Art.doc(d[0], 'f').replace('style="', 'style="left:' + d[1] + '%;top:' + d[2] + '%;--r:' + d[3] + 'deg;--d:' + (120 + i * 70) + ';'); }).join('') +
          src.map(function (x, i) { return '<span class="source t" style="left:' + x[2] + '%;top:' + x[3] + '%;--d:' + (450 + i * 90) + '">' + ic(x[0]) + x[1] + '</span>'; }).join('') +
          '</div>' + note('60%', 'das mães ouvidas se cansam dessa rotina.');
      } },

    { id: 'informacao',
      html: function () {
        var rows = ['Alergias', 'Remédios em uso', 'Exames anteriores', 'Última consulta', 'Diagnósticos'];
        return title('Falta informação') + '<div class="vis"><div class="pront t" style="--d:120"><header><b>Prontuário</b><span>Felipe, 8 anos</span></header>' +
          rows.map(function (r) { return '<div class="row">' + r + '<em>?</em></div>'; }).join('') + '</div></div>' +
          note('70%', 'dos eventos graves vêm da falta de informação.');
      } },

    { id: 'repetido',
      html: function () {
        var x = Art.xray('chest');
        return title('O mesmo exame, duas vezes') + '<div class="vis films">' +
          '<figure class="t" style="--d:120"><div class="film" style="background-image:url(' + x + ')"></div><figcaption>15 de março</figcaption></figure>' +
          '<figure class="t" style="--d:260"><div class="film" style="background-image:url(' + x + ')"></div><figcaption>2 de abril</figcaption></figure></div>' +
          note('R$ 240 bi', 'desperdiçados com exames repetidos.');
      } },

    { id: 'solucao',
      html: function () {
        return title('Tudo num só lugar') + '<div class="vis"><div class="phone t" style="--d:120"><video src="assets/demo.webm" poster="assets/demo-poster.jpg" muted loop playsinline preload="auto"></video></div></div>';
      },
      mount: function (el) { var v = $('video', el); v.currentTime = 0; var pl = v.play(); if (pl && pl.catch) pl.catch(function () {}); } },

    { id: 'como',
      html: function () {
        return title('Como funciona') + '<div class="vis steps">' + ['Reunir', 'Organizar', 'Consultar', 'Compartilhar'].map(function (w, i) {
          return '<div class="t" style="--d:' + (120 + i * 110) + '"><span class="c">0' + (i + 1) + '</span><b>' + w + '</b></div>';
        }).join('') + '</div>';
      } },

    { id: 'medico',
      html: function () {
        var d = [['hemo', -9], ['rx', 6], ['receita', -3], ['rm', 10], ['pedido', -12]];
        return title('O médico vê o caso inteiro') + '<div class="vis case"><div class="pile">' +
          d.map(function (x, i) { return Art.doc(x[0], 'f').replace('style="', 'style="--r:' + x[1] + 'deg;--d:' + (100 + i * 60) + ';'); }).join('') +
          '</div><svg class="arrow t" style="--d:420" viewBox="0 0 120 60"><path class="draw-line" d="M4 34 C 30 10, 60 54, 112 30"/><path class="draw-line" d="M98 18 L113 30 L97 40"/></svg>' +
          '<div class="page t" style="--d:520"><img src="assets/resumo.jpg" alt="Resumo do Caso no app"></div></div>' +
          note('1 página', 'com tudo o que o médico precisa saber.');
      } },

    { id: 'modelo',
      html: function () {
        var card = '<div class="card"><img src="assets/logo-h.svg" alt=""><span>A saúde da família, organizada.</span></div>';
        return title('De mãe para mãe') + '<div class="vis chats">' +
          '<div class="chat t" style="--d:120"><header><i style="--c:#7c5cff">👩‍👧</i><div><b>Mães da turma 3B</b><small>Carla, Júlia, Paula e mais 24</small></div></header><div class="body">' +
            '<div class="msg" style="--c:#c2185b"><b>Carla</b>Alguém sabe organizar exame de criança? Tenho papel pra todo lado 😩<time>19:02</time></div>' +
            '<div class="msg me">Usa a IntegraVita! Mando a foto do exame no WhatsApp e ela organiza tudo 🙌' + card + '<time>19:04</time></div></div></div>' +
          '<svg class="arrow t" style="--d:330" viewBox="0 0 120 80"><path class="draw-line" d="M6 52 C 30 10, 76 10, 112 40"/><path class="draw-line" d="M96 32 L113 41 L99 54"/></svg>' +
          '<div class="chat t" style="--d:440"><header><i style="--c:#25D366">⚽</i><div><b>Mães do futsal</b><small>Ana, Bia, Lu e mais 18</small></div></header><div class="body">' +
            '<div class="msg" style="--c:#1e88e5"><b>Carla</b><div class="fwd">↪ Encaminhada</div>Usa a IntegraVita! Mando a foto do exame no WhatsApp e ela organiza tudo 🙌' + card + '<time>19:10</time></div>' +
            '<div class="msg" style="--c:#43a047"><b>Bia</b>Vou testar hoje com os do Pedro! 💙<time>19:11</time></div></div></div></div>' +
          note('B2C', 'Mensalidade + taxa de uso.');
      } },

    // três círculos, um dentro do outro, com um valor em reais em cada (PDF, pág. 36)
    { id: 'mercado',
      html: function () {
        var c = [['R$ 55,9 bi', 'gastos com exames por ano'], ['R$ 14–22 bi', 'em exames desnecessários'], ['R$ 5–8 bi', 'perdidos por falta de informação']];
        return title('Mercado') + '<div class="vis rings">' + c.map(function (x, i) {
          return '<div class="ring r' + i + ' t" style="--d:' + (120 + i * 160) + '"><div class="val"><b>' + x[0] + '</b><span>' + x[1] + '</span></div></div>';
        }).join('') + '</div>';
      } },

    { id: 'concorrencia',
      html: function () { return title('Cada hospital só guarda os próprios exames', 'long') + '<div class="vis silos"></div>'; },
      mount: function (el) {
        var box = $('.silos', el), r = box.getBoundingClientRect(), W = r.width, H = r.height, p = P();
        var top = p ? [[0.26, 0.2], [0.74, 0.2], [0.5, 0.46]] : [[0.14, 0.16], [0.5, 0.16], [0.86, 0.16]];
        var hub = p ? [0.5, 0.86] : [0.5, 0.8];
        var names = ['Einstein', 'Sírio-Libanês', 'Laboratório'];
        var lines = top.map(function (t) {
          var a = [t[0] * W, t[1] * H + (p ? 50 : 70)], b = [hub[0] * W, hub[1] * H - (p ? 60 : 80)];
          return '<path class="draw-line" d="M' + a[0] + ' ' + a[1] + ' C ' + a[0] + ' ' + (a[1] + b[1]) / 2 + ', ' + b[0] + ' ' + (a[1] + b[1]) / 2 + ', ' + b[0] + ' ' + b[1] + '"/>';
        }).join('');
        box.innerHTML = svgIn(box, lines, 420) +
          top.map(function (t, i) {
            return '<div class="folder f" style="left:' + t[0] * W + 'px;top:' + t[1] * H + 'px;transform:translate(-50%,-50%);--d:' + (120 + i * 100) + '"><header>' + names[i] + ic('cadeado') + '</header><div class="mini"></div><div class="mini s"></div><div class="mini"></div></div>';
          }).join('') +
          '<div class="folder all f" style="left:' + hub[0] * W + 'px;top:' + hub[1] * H + 'px;transform:translate(-50%,-50%);--d:560"><img src="assets/logo-simbolo.svg" alt=""><b>Tudo junto aqui</b></div>';
      } },

    { id: 'futuro',
      html: function () {
        var ms = [['Hoje', 'Mães', ''], ['Depois', 'Planos de saúde', ''], ['Futuro', 'Casais, pets e atletas', ' ghost']];
        return title('Para onde vamos') + '<div class="vis road"><span class="rail t" style="--d:100"></span>' + ms.map(function (m, i) {
          return '<div class="mile t' + m[2] + '" style="--d:' + (200 + i * 160) + '"><i></i><small>' + m[0] + '</small><b>' + m[1] + '</b></div>';
        }).join('') + '</div>';
      } },

    { id: 'time',
      html: function () { return title('Time') + '<div class="vis team"></div>'; },
      mount: function (el) {
        var box = $('.team', el), p = P();
        var t = [['CEO', 'assets/time-ceo.jpg'], ['CFO', 'assets/time-cfo.jpg'], ['CGO', 'assets/time-cgo.jpg'], ['CSO', 'assets/time-cso.jpg'], ['CTO', '']];
        // posições soltas, sem fila nem pirâmide: ninguém parece "acima" de ninguém
        var pos = p ? [[26, 14], [74, 26], [30, 50], [72, 66], [32, 88]] : [[12, 34], [34, 72], [52, 26], [72, 68], [90, 30]];
        box.innerHTML = t.map(function (m, i) {
          return '<div class="member" style="left:' + pos[i][0] + '%;top:' + pos[i][1] + '%"><span class="ph t' + (m[1] ? '' : ' logo') + '" style="--d:' + (120 + i * 90) + '"><img src="' + (m[1] || 'assets/logo-simbolo.svg') + '" alt="' + m[0] + '"></span><b class="t" style="--d:' + (200 + i * 90) + '">' + m[0] + '</b></div>';
        }).join('');
      } },

    { id: 'frase',
      html: function () { return '<p class="statement t" style="--d:100">Menos tempo organizando,<br>mais tempo <em>cuidando.</em></p>'; } },

    { id: 'cta',
      html: function () {
        return title('Venha fazer parte') + '<div class="vis cta"><div class="qrbox t" style="--d:120"><img src="assets/qr.svg" alt="QR code para o app IntegraVita"></div>' +
          '<b class="t" style="--d:260">Organize a saúde da sua família.</b><a class="t" style="--d:360" href="https://integravita-jade.vercel.app" target="_blank" rel="noopener">integravita-jade.vercel.app</a></div>';
      } }
  ];

  /* ------------------------------ a troca ------------------------------ */
  var deck = $('#deck'), bar = $('.progress i');
  var idx = -1, cur = null, busy = false, queued = null;

  function build(i) {
    var s = SLIDES[i], el = document.createElement('section');
    el.className = 'slide'; el.setAttribute('aria-label', 'Slide ' + (i + 1));
    el.innerHTML = s.html();
    deck.appendChild(el);
    el._m = s.mount ? s.mount(el, s) : null;
    return el;
  }
  function dispose(el) { if (!el) return; var v = $('video', el); if (v) v.pause(); el.remove(); }

  function go(i) {
    i = Math.max(0, Math.min(SLIDES.length - 1, i));
    if (i === idx) return;
    if (busy) { queued = i; return; }
    busy = true;
    var old = cur; idx = i;
    history.replaceState(null, '', '#' + (i + 1));
    bar.style.transform = 'scaleX(' + ((i + 1) / SLIDES.length) + ')';
    $('#prev').disabled = i === 0; $('#next').disabled = i === SLIDES.length - 1;
    document.body.classList.toggle('is-cover', SLIDES[i].id === 'capa');
    var el = build(i); cur = el;
    if (old) { old.classList.add('out'); setTimeout(function () { dispose(old); }, 420); }
    setTimeout(function () { requestAnimationFrame(function () { el.classList.add('in'); }); }, old ? 260 : 40);
    setTimeout(function () { busy = false; if (queued != null) { var q = queued; queued = null; go(q); } }, 520);
  }
  function next() { go(idx + 1); }
  function prev() { go(idx - 1); }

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

  // mudou o tamanho da tela: refaz o slide atual sem animação (as linhas dependem do tamanho)
  var rT;
  addEventListener('resize', function () {
    clearTimeout(rT); rT = setTimeout(function () {
      if (busy || idx < 0) return;
      var el = build(idx); el.classList.add('in', 'now'); dispose(cur); cur = el;
    }, 200);
  });

  /* ------------------------------ início ------------------------------ */
  (document.fonts ? document.fonts.ready.catch(function () {}) : Promise.resolve()).then(function () {
    var h = parseInt(location.hash.slice(1), 10);
    go(h > 0 ? h - 1 : 0);
  });

  window.Deck = { go: go, next: next, prev: prev, get index() { return idx; }, slides: SLIDES };
})();
