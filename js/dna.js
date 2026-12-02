/* ==========================================================================
   dna.js — a dupla hélice ao fundo (WebGL, esferas com luz e brilho)

   Uma fita de DNA em 3D, feita de esferas com sombreamento (como um modelo
   molecular). A cada slide ela muda de lugar, de tamanho e de inclinação,
   com movimento de mola; na troca de slide ela gira mais rápido.
   ========================================================================== */
window.DNA = (function () {
  'use strict';
  var MOBILE = Math.min(screen.width, screen.height) < 700 || /Mobi|Android/i.test(navigator.userAgent);
  var FOV = 35 * Math.PI / 180, F = 1 / Math.tan(FOV / 2), CAMZ = 5 * F;
  var BP = MOBILE ? 34 : 46, RISE = 0.34, TURN = 10.5, RAD = 1.0, GROOVE = 2.35; // ~135°: sulco maior e menor, como no DNA real
  var LEN = BP * RISE;

  var VS = [
    'attribute vec3 aP; attribute vec3 aC; attribute vec2 aR;',
    'uniform float uAspect, uHalfH; varying vec3 vC; varying float vA; varying float vSoft;',
    'const float F = ' + F.toFixed(6) + '; const float CAMZ = ' + CAMZ.toFixed(6) + ';',
    'void main(){',
    '  float dist = CAMZ - aP.z;',
    '  gl_Position = vec4(aP.x*F/uAspect/dist, aP.y*F/dist, 0.0, 1.0);',
    '  float def = abs(dist - CAMZ)/CAMZ;',
    '  gl_PointSize = max(1.0, 2.0*aR.x*F/dist*uHalfH*(1.0 + def*2.5));',
    '  vC = aC; vA = aR.y / (1.0 + def*def*4.0); vSoft = clamp(def*1.6, 0.0, 1.0);',
    '}'
  ].join('\n');
  var FS = [
    'precision mediump float; varying vec3 vC; varying float vA; varying float vSoft;',
    'void main(){',
    '  vec2 q = gl_PointCoord*2.0-1.0; q.y = -q.y; float r2 = dot(q,q);',
    '  if (r2 > 1.0) discard;',
    '  vec3 n = vec3(q, sqrt(1.0 - r2));',
    '  vec3 L = normalize(vec3(-0.45, 0.6, 0.75));',
    '  float dif = max(dot(n, L), 0.0);',
    '  float spec = pow(max(dot(n, normalize(L + vec3(0.0,0.0,1.0))), 0.0), 48.0);',
    '  float rim = pow(1.0 - n.z, 2.5);',
    '  vec3 c = mix(vC*(0.55 + 0.45*dif), vec3(0.75,0.82,1.0), rim*0.4) + vec3(1.0)*spec*0.25;',
    '  float aa = exp(-r2*(2.2 - vSoft*1.6)) * (1.0 - smoothstep(0.85, 1.0, r2));',
    '  float a = aa * vA;',
    '  gl_FragColor = vec4(c*a, a);',
    '}'
  ].join('\n');

  var gl, canvas, prog, buf, U = {}, atoms = [], data, order, W = 1, H = 1, dpr = 1, t0 = 0, last = 0;
  var pose = { x: 0, y: 0, s: 1, rz: 0, ry: 0, a: 0 }, target = { x: 0, y: 0, s: 1, rz: 0, ry: 0, a: 0 };
  var twist = 0, spin = 0.25, boost = 0, ok = false;

  function hex(h) { return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]; }
  var C = { back: hex('#1B2A4A'), phos: hex('#3D5585'), A: hex('#2966FA'), T: hex('#8FAAF0'), G: hex('#B9C8EC'), C: hex('#4A6BC9'), R: hex('#2966FA') };

  function build() {
    // [fase ao longo da fita, ângulo, raio(0..1), tamanho, cor]
    var seq = 'ATGCGTACCTAGGCTAACGTTAGCATCGGATCCATGACTGATTACGAT';
    for (var i = 0; i < BP; i++) {
      var x = -LEN / 2 + i * RISE, ang = i / TURN * Math.PI * 2;
      var b = seq[i % seq.length], pair = { A: 'T', T: 'A', G: 'C', C: 'G' }[b];
      atoms.push([x, ang, 1, 0.13, C.back]); atoms.push([x, ang + GROOVE, 1, 0.13, C.back]);
      // espinha (açúcar-fosfato): esferas menores entre os nucleotídeos
      for (var k = 1; k <= 4; k++) {
        var f = k / 5, xx = x + RISE * f, aa = ang + f / TURN * Math.PI * 2;
        if (i < BP - 1) { atoms.push([xx, aa, 1, 0.1, C.phos]); atoms.push([xx, aa + GROOVE, 1, 0.1, C.phos]); }
      }
      // par de bases: degraus entre as fitas
      for (var j = 1; j <= 9; j++) {
        var u = j / 10;
        atoms.push([x, ang, u, 0.06, i % 13 === 6 ? C.R : (u < 0.5 ? C[b] : C[pair]), ang + GROOVE]);
      }
    }
    data = new Float32Array(atoms.length * 8); order = new Array(atoms.length);
  }

  function compile(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; } return s; }

  function init(el) {
    canvas = el;
    gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) return false;
    var vs = compile(gl.VERTEX_SHADER, VS), fs = compile(gl.FRAGMENT_SHADER, FS); if (!vs || !fs) return false;
    prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    U.aspect = gl.getUniformLocation(prog, 'uAspect'); U.halfH = gl.getUniformLocation(prog, 'uHalfH');
    build();
    buf = gl.createBuffer();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    resize(); addEventListener('resize', resize);
    ok = true; t0 = performance.now(); requestAnimationFrame(frame);
    return true;
  }
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
  }

  // pose: x e y em frações da tela (-1..1), s escala, rz inclinação, a opacidade
  function set(p, instant) {
    target = { x: p.x || 0, y: p.y || 0, s: p.s == null ? 1 : p.s, rz: p.rz || 0, ry: p.ry || 0, a: p.a == null ? 1 : p.a };
    if (instant) pose = Object.assign({}, target);
    boost = 1;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    var t = (now - t0) / 1000, dt = Math.min(0.05, t - last); last = t;
    var k = 1 - Math.exp(-dt * 2.6);
    for (var key in pose) pose[key] += (target[key] - pose[key]) * k;
    boost *= Math.exp(-dt * 1.6);
    twist += dt * (spin + boost * 3.2);

    var asp = W / H, hw = 5 * asp;
    var px = pose.x * hw, py = pose.y * 5, s = pose.s, cz = Math.cos(pose.rz), sz = Math.sin(pose.rz), cy = Math.cos(pose.ry), sy = Math.sin(pose.ry);
    var n = atoms.length, tmp = [];
    for (var i = 0; i < n; i++) {
      var A = atoms[i], x, y, z;
      if (A.length === 6) { // degrau: entre as duas fitas
        var a1 = A[1] + twist, a2 = A[5] + twist, u = A[2];
        var y1 = Math.cos(a1) * RAD, z1 = Math.sin(a1) * RAD, y2 = Math.cos(a2) * RAD, z2 = Math.sin(a2) * RAD;
        x = A[0]; y = y1 + (y2 - y1) * u; z = z1 + (z2 - z1) * u;
      } else { var a = A[1] + twist; x = A[0]; y = Math.cos(a) * RAD * A[2]; z = Math.sin(a) * RAD * A[2]; }
      // ondula de leve ao longo do comprimento
      y += Math.sin(x * 0.35 + t * 0.6) * 0.18;
      x *= s; y *= s; z *= s;
      var X = cy * x + sy * z, Z = -sy * x + cy * z; x = X; z = Z;
      var X2 = cz * x - sz * y, Y2 = sz * x + cz * y;
      tmp.push([X2 + px, Y2 + py, z, A[3] * s, A[4] || A[4]]);
      order[i] = i;
    }
    order.sort(function (p, q) { return tmp[p][2] - tmp[q][2]; });
    for (var j = 0; j < n; j++) {
      var o = tmp[order[j]], c = atoms[order[j]][4], b = j * 8;
      data[b] = o[0]; data[b + 1] = o[1]; data[b + 2] = o[2];
      data[b + 3] = c[0]; data[b + 4] = c[1]; data[b + 5] = c[2];
      data[b + 6] = o[3]; data[b + 7] = pose.a;
    }
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (pose.a < 0.005) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    var lp = gl.getAttribLocation(prog, 'aP'), lc = gl.getAttribLocation(prog, 'aC'), lr = gl.getAttribLocation(prog, 'aR');
    gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 3, gl.FLOAT, false, 32, 0);
    gl.enableVertexAttribArray(lc); gl.vertexAttribPointer(lc, 3, gl.FLOAT, false, 32, 12);
    gl.enableVertexAttribArray(lr); gl.vertexAttribPointer(lr, 2, gl.FLOAT, false, 32, 24);
    gl.uniform1f(U.aspect, asp); gl.uniform1f(U.halfH, H * dpr / 2);
    gl.drawArrays(gl.POINTS, 0, n);
  }

  return { init: init, set: set, get ok() { return ok; } };
})();
