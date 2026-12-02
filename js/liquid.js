/* ==========================================================================
   liquid.js — a tinta que forma e desfaz os elementos

   Mesma lógica do "pó" da referência, só que líquida:
     1. o conteúdo do slide derrete na tinta (cada foto, cartão ou ilustração
        vira uma poça com o mesmo formato);
     2. a tinta se solta em gotas que escorrem pela tela;
     3. as gotas se juntam e formam os formatos do próximo slide;
     4. o conteúdo novo aparece por cima da tinta, que some por baixo.

   Formas (em px da tela):
     { type:'rect',  cx, cy, hw, hh, r, rot }   retângulo arredondado
     { type:'ring',  cx, cy, R, th }            anel (o laço da logo)
     { type:'seg',   x1, y1, x2, y2, th }       traço (a linha da logo)
   ========================================================================== */
window.Liquid = (function () {
  'use strict';
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MAXS = 12, NB = 34;

  var FS = [
    '#extension GL_OES_standard_derivatives : enable',
    'precision highp float;',
    'uniform vec2 uRes; uniform float uK, uT, uWob;',
    'uniform vec4 uA[' + MAXS * 2 + ']; uniform vec4 uB[' + MAXS * 2 + ']; uniform int uN;',
    'uniform vec3 uBl[' + NB + '];',
    'float smin(float a, float b, float k){ float h = clamp(0.5+0.5*(b-a)/k, 0.0, 1.0); return mix(b, a, h) - k*h*(1.0-h); }',
    'float sdBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }',
    'float sdSeg(vec2 p, vec2 a, vec2 b){ vec2 pa = p-a, ba = b-a; float h = clamp(dot(pa,ba)/dot(ba,ba), 0.0, 1.0); return length(pa - ba*h); }',
    'void main(){',
    '  vec2 p = vec2(gl_FragCoord.x, uRes.y*uK - gl_FragCoord.y) / uK;',
    '  float d = 1e5;',
    '  for (int i = 0; i < ' + MAXS * 2 + '; i++) {',
    '    if (i >= uN) break;',
    '    vec4 A = uA[i], B = uB[i]; float s = B.w; if (s <= 0.001) continue;',
    '    float di;',
    '    if (B.z < 0.5) {',                           // retângulo
    '      vec2 q = p - A.xy; float c = cos(B.y), sn = sin(B.y); q = vec2(c*q.x + sn*q.y, -sn*q.x + c*q.y);',
    '      vec2 hb = A.zw*s; di = sdBox(q, hb, min(B.x*s, min(hb.x, hb.y)));',
    '    } else if (B.z < 1.5) {',                    // anel
    '      di = abs(length(p - A.xy) - A.z*(0.55 + 0.45*s)) - A.w*s;',
    '    } else {',                                   // traço
    '      vec2 m = (A.xy + A.zw)*0.5; di = sdSeg(p, mix(m, A.xy, s), mix(m, A.zw, s)) - B.x*s;',
    '    }',
    '    d = smin(d, di, 26.0);',
    '  }',
    '  for (int j = 0; j < ' + NB + '; j++) { vec3 b = uBl[j]; if (b.z > 0.5) d = smin(d, length(p - b.xy) - b.z, 30.0); }',
    '  d += uWob * (sin(p.x*0.021 + uT*2.3) * sin(p.y*0.017 - uT*1.7) * 5.0);',
    '  float a = clamp(0.5 - d/1.1, 0.0, 1.0);',
    '  if (a <= 0.0) { gl_FragColor = vec4(0.0); return; }',
    '  float h = clamp(-d/18.0, 0.0, 1.0); h = h*h*(3.0-2.0*h);',
    '  vec3 n = normalize(vec3(-dFdx(h), dFdy(h), 0.09));',
    '  vec3 L = normalize(vec3(-0.5, 0.6, 0.65));',
    '  float spec = pow(max(dot(n, normalize(L + vec3(0.0,0.0,1.0))), 0.0), 36.0);',
    '  float rim = (1.0 - h) * 0.5;',
    '  vec3 base = mix(vec3(0.075,0.11,0.2), vec3(0.043,0.071,0.133), h);',
    '  vec3 col = base + vec3(0.25,0.4,0.85)*rim*0.35 + vec3(1.0)*spec*0.55;',
    '  gl_FragColor = vec4(col*a, a);',
    '}'
  ].join('\n');
  var VS = 'attribute vec2 aP; void main(){ gl_Position = vec4(aP, 0.0, 1.0); }';

  var gl, cv, prog, U = {}, K = 1, W = 1, H = 1, ok = false;
  var oldS = [], newS = [], blobs = [], tr = null, t0 = performance.now();

  function init(canvas) {
    cv = canvas;
    gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl || !gl.getExtension('OES_standard_derivatives')) return false;
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(o)); return null; } return o; }
    var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS); if (!vs || !fs) return false;
    prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var l = gl.getAttribLocation(prog, 'aP'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    ['uRes', 'uK', 'uT', 'uWob', 'uA', 'uB', 'uN', 'uBl'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    resize(); addEventListener('resize', resize);
    for (var i = 0; i < NB; i++) blobs.push({ x: 0, y: 0, r: 0 });
    ok = true; requestAnimationFrame(frame);
    return true;
  }
  function resize() {
    W = innerWidth; H = innerHeight; K = Math.min(devicePixelRatio || 1, 1.5) * 0.75;
    cv.width = Math.round(W * K); cv.height = Math.round(H * K); gl.viewport(0, 0, cv.width, cv.height);
  }

  /* ---------------- ler as formas a partir dos elementos da página ---------------- */
  function fromElements(root) {
    var out = [];
    root.querySelectorAll('[data-liq]').forEach(function (el) {
      if (out.length >= MAXS) return;
      var r = el.getBoundingClientRect(); if (!r.width) return;
      var kind = el.getAttribute('data-liq'), cs = getComputedStyle(el);
      var rot = parseFloat(el.getAttribute('data-rot') || 0) * Math.PI / 180;
      var w = el.offsetWidth, h = el.offsetHeight;
      if (rot === 0) { w = r.width; h = r.height; }
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (kind === 'logo') {   // o símbolo da logo: laço + linha
        out.push({ type: 'ring', cx: r.left + r.width * 0.497, cy: r.top + r.height * 0.449, R: r.height * 0.41, th: r.height * 0.04 });
        out.push({ type: 'seg', x1: r.left + r.width * 0.02, y1: r.top + r.height * 0.9, x2: r.left + r.width * 0.98, y2: r.top + r.height * 0.885, th: r.height * 0.038 });
        return;
      }
      var rad = kind === 'circle' ? Math.min(w, h) / 2 : parseFloat(cs.borderTopLeftRadius) || 0;
      out.push({ type: 'rect', cx: cx, cy: cy, hw: w / 2 - 1.5, hh: h / 2 - 1.5, r: Math.max(0, rad - 1.5), rot: -rot });
    });
    return out;
  }
  function center(s) { return s.type === 'seg' ? [(s.x1 + s.x2) / 2, (s.y1 + s.y2) / 2] : [s.cx, s.cy]; }
  function area(s) { return s.type === 'rect' ? s.hw * s.hh : s.type === 'ring' ? s.R * s.th * 6 : Math.hypot(s.x2 - s.x1, s.y2 - s.y1) * s.th; }
  function pointIn(s) {
    if (s.type === 'rect') { var u = (Math.random() * 2 - 1) * s.hw * 0.75, v = (Math.random() * 2 - 1) * s.hh * 0.75, c = Math.cos(-s.rot), sn = Math.sin(-s.rot); return [s.cx + c * u - sn * v, s.cy + sn * u + c * v]; }
    if (s.type === 'ring') { var a = Math.random() * Math.PI * 2; return [s.cx + Math.cos(a) * s.R, s.cy + Math.sin(a) * s.R]; }
    var t = Math.random(); return [s.x1 + (s.x2 - s.x1) * t, s.y1 + (s.y2 - s.y1) * t];
  }
  function pick(list) {
    var tot = 0; list.forEach(function (s) { tot += Math.sqrt(area(s)); });
    var r = Math.random() * tot;
    for (var i = 0; i < list.length; i++) { r -= Math.sqrt(area(list[i])); if (r <= 0) return list[i]; }
    return list[list.length - 1];
  }

  /* ---------------------------- a troca ---------------------------- */
  // from / to: listas de formas. Devolve os tempos (ms) para o deck sincronizar o conteúdo.
  var T = REDUCED ? { out: 200, flow: 250, travel: 450, form: 600, show: 650, end: 900 }
                  : { out: 420, flow: 320, travel: 1000, form: 1350, show: 1480, end: 2300 };
  function transition(from, to) {
    oldS = from; newS = to;
    var now = performance.now(), mn = Math.min(W, H);
    blobs = [];
    for (var i = 0; i < NB; i++) {
      var src = from.length ? pointIn(pick(from)) : [W / 2 + (Math.random() - 0.5) * W * 0.3, H + 60];
      var dst = to.length ? pointIn(pick(to)) : [W / 2 + (Math.random() - 0.5) * 80, H / 2 + (Math.random() - 0.5) * 80];
      var dx = dst[0] - src[0], dy = dst[1] - src[1], len = Math.hypot(dx, dy) || 1, bend = (Math.random() - 0.5) * Math.min(260, len * 0.6);
      blobs.push({
        a: src, b: dst,
        c1: [src[0] + dx * 0.3 - dy / len * bend, src[1] + dy * 0.3 + dx / len * bend + 40],
        c2: [src[0] + dx * 0.7 - dy / len * bend * 0.6, src[1] + dy * 0.7 + dx / len * bend * 0.6],
        d: T.flow + Math.random() * 380, dur: T.travel * (0.75 + Math.random() * 0.5),
        r: mn * (0.018 + Math.random() * 0.03), x: src[0], y: src[1], rr: 0
      });
    }
    tr = { t0: now };
    return T;
  }
  function ease(k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!ok) return;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (!tr) return;
    var t = now - tr.t0;
    if (t > T.end) { tr = null; return; }
    var A = [], B = [];
    function push(s, scale) {
      if (s.type === 'rect') { A.push(s.cx, s.cy, s.hw, s.hh); B.push(s.r, s.rot, 0, scale); }
      else if (s.type === 'ring') { A.push(s.cx, s.cy, s.R, s.th); B.push(0, 0, 1, scale); }
      else { A.push(s.x1, s.y1, s.x2, s.y2); B.push(s.th, 0, 2, scale); }
    }
    // as poças antigas encolhem enquanto a tinta escorre
    var so = 1 - ease(clamp01((t - T.flow) / 700));
    oldS.forEach(function (s) { push(s, so); });
    // as novas crescem quando as gotas chegam, e somem depois que o conteúdo apareceu
    var sn = ease(clamp01((t - T.form + 350) / 600)) * (1 - clamp01((t - (T.end - 250)) / 250));
    newS.forEach(function (s) { push(s, sn); });
    var n = oldS.length + newS.length;
    while (A.length < MAXS * 2 * 4) { A.push(0, 0, 0, 0); B.push(0, 0, 0, 0); }
    var bl = [];
    blobs.forEach(function (b) {
      var k = clamp01((t - b.d) / b.dur), e = ease(k), v = 1 - e;
      var x = v * v * v * b.a[0] + 3 * v * v * e * b.c1[0] + 3 * v * e * e * b.c2[0] + e * e * e * b.b[0];
      var y = v * v * v * b.a[1] + 3 * v * v * e * b.c1[1] + 3 * v * e * e * b.c2[1] + e * e * e * b.b[1];
      var grow = clamp01((t - b.d + 200) / 260), shrink = 1 - clamp01((t - b.d - b.dur + 60) / 420);
      var r = b.r * grow * shrink * (0.85 + 0.3 * Math.sin(k * Math.PI));
      bl.push(x, y, r);
    });
    gl.useProgram(prog);
    gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uK, K); gl.uniform1f(U.uT, now / 1000);
    gl.uniform1f(U.uWob, Math.sin(clamp01(t / T.end) * Math.PI));
    gl.uniform4fv(U.uA, new Float32Array(A)); gl.uniform4fv(U.uB, new Float32Array(B)); gl.uniform1i(U.uN, n);
    gl.uniform3fv(U.uBl, new Float32Array(bl));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  return { init: init, fromElements: fromElements, transition: transition, get ok() { return ok; }, T: function () { return T; } };
})();
