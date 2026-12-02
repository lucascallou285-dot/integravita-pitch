/* ==========================================================================
   liquid.js — o líquido

   Liquid.wipe(dir, onEdge)  → uma faixa de tinta líquida atravessa a tela.
                               Atrás dela já está o próximo slide.
   new Liquid.Image(canvas, src, {mode}) → a imagem se monta a partir do
                               líquido (gotas que se juntam e "revelam" a foto).
   ========================================================================== */
window.Liquid = (function () {
  'use strict';
  var REDUCED = matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var NOISE = [
    'float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }',
    'float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);',
    '  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }',
    'float fbm(vec2 p){ float s=0.0, a=0.5; for(int i=0;i<4;i++){ s+=a*vn(p); p*=2.03; a*=0.5; } return s; }',
    'float smin(float a, float b, float k){ float hh = clamp(0.5+0.5*(b-a)/k, 0.0, 1.0); return mix(b, a, hh) - k*hh*(1.0-hh); }'
  ].join('\n');
  var VS = 'attribute vec2 aP; varying vec2 vUv; void main(){ vUv = aP*0.5+0.5; gl_Position = vec4(aP,0.0,1.0); }';

  function program(gl, fs) {
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; }
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    gl.useProgram(p);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var l = gl.getAttribLocation(p, 'aP'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return p;
  }

  /* ------------------------------ a faixa ------------------------------ */
  // SDF da faixa: borda da frente e de trás onduladas + gotas que ficam para trás
  var WIPE_FS = [
    'precision highp float; varying vec2 vUv;',
    'uniform float uF, uT, uAsp, uW; uniform float uDir;',
    NOISE,
    'float field(vec2 p){',
    '  float y = p.y;',
    '  float wf = 0.035*sin(y*6.0 + uT*4.0) + 0.022*sin(y*15.0 - uT*6.0) + 0.05*(fbm(vec2(y*3.0, uT*1.5))-0.5);',
    '  float wb = 0.04*sin(y*5.0 - uT*3.0 + 1.3) + 0.03*sin(y*11.0 + uT*5.0) + 0.06*(fbm(vec2(y*2.5+9.0, uT*1.2))-0.5);',
    '  float xf = uF*uAsp + wf, xb = (uF - uW)*uAsp + wb;',
    '  float d = max(p.x - xf, xb - p.x);',
    '  for (int i = 0; i < 7; i++) {',
    '    float fi = float(i);',
    '    float yy = h(vec2(fi, 3.1));',
    '    float lag = 0.05 + 0.16*h(vec2(fi, 7.7));',
    '    float r = 0.012 + 0.03*h(vec2(fi, 1.9));',
    '    vec2 c = vec2(xb - lag*uAsp*0.5, yy);',
    '    d = smin(d, length(p - c) - r, 0.06);',
    '  }',
    '  return d;',
    '}',
    'void main(){',
    '  vec2 uv = vUv; if (uDir < 0.0) uv.x = 1.0 - uv.x;',
    '  vec2 p = vec2(uv.x*uAsp, uv.y);',
    '  float d = field(p);',
    '  float e = 0.0025;',
    '  vec2 g = vec2(field(p+vec2(e,0.0)) - field(p-vec2(e,0.0)), field(p+vec2(0.0,e)) - field(p-vec2(0.0,e)));',
    '  float hgt = clamp(-d/0.045, 0.0, 1.0);',
    '  vec3 n = normalize(vec3(-g/(2.0*e)*(1.0-hgt)*1.4, 1.0));',
    '  vec3 L = normalize(vec3(-0.4, 0.7, 0.6));',
    '  float spec = pow(max(dot(n, normalize(L+vec3(0.0,0.0,1.0))), 0.0), 60.0);',
    '  float dif = max(dot(n, L), 0.0);',
    '  vec3 base = mix(vec3(0.043,0.071,0.133), vec3(0.09,0.20,0.55), 0.35*fbm(p*3.0 + uT*0.4));',
    '  vec3 col = base*(0.75 + 0.35*dif) + vec3(0.85,0.9,1.0)*spec*0.9;',
    '  float a = 1.0 - smoothstep(-0.0015, 0.0015, d);',
    '  gl_FragColor = vec4(col*a, a);',
    '}'
  ].join('\n');

  var W = { gl: null, p: null, U: {}, cv: null, running: false };
  function wipeInit(cv) {
    W.cv = cv;
    var gl = W.gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return false;
    W.p = program(gl, WIPE_FS);
    ['uF', 'uT', 'uAsp', 'uW', 'uDir'].forEach(function (n) { W.U[n] = gl.getUniformLocation(W.p, n); });
    function rs() { var d = Math.min(devicePixelRatio || 1, 1.5); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); gl.viewport(0, 0, cv.width, cv.height); }
    rs(); addEventListener('resize', rs);
    return true;
  }
  // a faixa cobre a "costura" entre o slide velho e o novo; onEdge(x) recebe a posição da costura (0..1)
  function wipe(dir, onEdge, done) {
    var gl = W.gl, dur = REDUCED ? 450 : 1250, Wd = 0.3, t0 = performance.now();
    if (!gl) { onEdge(dir > 0 ? 2 : -1); done(); return; }
    W.running = true; W.cv.style.opacity = 1;
    (function step(now) {
      var k = Math.min(1, (now - t0) / dur);
      var e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      var f = -0.06 + e * (1 + Wd + 0.12);           // frente da faixa
      var seam = f - Wd / 2;                         // costura no meio da faixa
      gl.useProgram(W.p);
      gl.uniform1f(W.U.uF, f); gl.uniform1f(W.U.uT, now / 1000); gl.uniform1f(W.U.uAsp, innerWidth / innerHeight);
      gl.uniform1f(W.U.uW, Wd); gl.uniform1f(W.U.uDir, dir);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      onEdge(dir > 0 ? seam : 1 - seam);
      if (k < 1) requestAnimationFrame(step);
      else { gl.clear(gl.COLOR_BUFFER_BIT); W.running = false; done(); }
    })(t0);
  }

  /* ------------------------- imagem que se monta ------------------------- */
  var IMG_FS = [
    'precision highp float; varying vec2 vUv;',
    'uniform sampler2D uTex; uniform float uP, uT, uMode; uniform vec4 uCover; uniform vec2 uRes;',
    NOISE,
    'float fld(vec2 uv){',
    '  float n = fbm(uv*vec2(3.2, 3.2*uRes.y/uRes.x) + vec2(0.0, uT*0.15));',
    '  if (uMode < 0.5) {',                       // nasce de várias gotas que se juntam
    '    float m = 0.0;',
    '    for (int i = 0; i < 6; i++) { float fi = float(i); vec2 c = vec2(0.2 + 0.6*h(vec2(fi,2.0)), 0.2 + 0.6*h(vec2(fi,5.0)));',
    '      m = max(m, 1.0 - length((uv - c)*vec2(1.0, uRes.y/uRes.x))*1.6); }',
    '    return m*0.62 + n*0.48;',
    '  }',
    '  return max(1.0 - uv.x, uv.x)*0.78 + n*0.32;',  // dois líquidos, um contra o outro
    '}',
    'void main(){',
    '  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);',
    '  float th = 1.08 - uP*1.4;',
    '  float f = fld(uv);',
    '  float m = smoothstep(th, th + 0.012, f);',
    '  float rim = m * (1.0 - smoothstep(th + 0.02, th + 0.16, f));',
    '  float e = 0.004; vec2 g = vec2(fld(uv+vec2(e,0.0)) - fld(uv-vec2(e,0.0)), fld(uv+vec2(0.0,e)) - fld(uv-vec2(0.0,e)));',
    '  vec3 n = normalize(vec3(-g*28.0*rim, 1.0));',
    '  float spec = pow(max(dot(n, normalize(vec3(-0.3,0.5,1.2))), 0.0), 40.0);',
    '  float k = pow(1.0 - uP, 2.0);',
    '  vec2 disp = (vec2(fbm(uv*4.0 + uT*0.4), fbm(uv*4.0 + 7.3 - uT*0.4)) - 0.5) * 0.09 * k;',
    '  vec2 tuv = uCover.xy + (uv + disp) * uCover.zw;',
    '  vec3 img = texture2D(uTex, tuv).rgb;',
    '  vec3 ink = uMode < 0.5 ? vec3(0.043,0.071,0.133) : (uv.x < 0.5 ? vec3(0.043,0.071,0.133) : vec3(0.16,0.40,0.98));',
    '  vec3 col = mix(img, ink, clamp(rim*1.15, 0.0, 1.0)) + spec*rim*0.8;',
    '  gl_FragColor = vec4(col*m, m);',
    '}'
  ].join('\n');

  function LImage(cv, src, opt) {
    opt = opt || {};
    this.cv = cv; this.mode = opt.mode === 'collide' ? 1 : 0; this.dur = REDUCED ? 500 : (opt.dur || 2200); this.delay = opt.delay || 0;
    var gl = this.gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
    this.alive = !!gl;
    if (!gl) { cv.replaceWith(src.cloneNode ? src.cloneNode() : src); return; }
    this.p = program(gl, IMG_FS);
    var self = this; this.U = {};
    ['uTex', 'uP', 'uT', 'uMode', 'uCover', 'uRes'].forEach(function (n) { self.U[n] = gl.getUniformLocation(self.p, n); });
    var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
    this.iw = src.naturalWidth || src.width; this.ih = src.naturalHeight || src.height;
    this.p0 = 0; this.t0 = performance.now() + this.delay;
    this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
  }
  LImage.prototype.loop = function (now) {
    if (!this.alive) return;
    var gl = this.gl, cv = this.cv, d = Math.min(devicePixelRatio || 1, 2);
    var w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); gl.viewport(0, 0, cv.width, cv.height); }
    var k = Math.max(0, Math.min(1, (now - this.t0) / this.dur));
    var p = k * k * (3 - 2 * k);
    // "cover": a imagem preenche o quadro sem distorcer
    var ra = (w / h) / (this.iw / this.ih), sx = 1, sy = 1;
    if (ra > 1) sy = 1 / ra; else sx = ra;
    gl.useProgram(this.p);
    gl.uniform1f(this.U.uP, p); gl.uniform1f(this.U.uT, now / 1000); gl.uniform1f(this.U.uMode, this.mode);
    gl.uniform4f(this.U.uCover, (1 - sx) / 2, (1 - sy) / 2, sx, sy); gl.uniform2f(this.U.uRes, w, h);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (k < 1) requestAnimationFrame(this.loop);
  };
  LImage.prototype.destroy = function () {
    this.alive = false;
    var ext = this.gl && this.gl.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext();
  };

  return { wipeInit: wipeInit, wipe: wipe, Image: LImage, get busy() { return W.running; } };
})();
