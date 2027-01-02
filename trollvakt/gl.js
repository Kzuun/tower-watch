/* Tower Watch – liten 3D-tegner (WebGL 2) uten biblioteker.
   Alt bygges av noen få grunnformer som tegnes i bunker, så hele brettet er rundt 25 tegnekall.
   Verden: x mot høyre, y mot spilleren, z opp, 1 = én rute. Bakken havner nøyaktig der tegneseriestilen
   har den (rute x,y -> samme piksel), så trykk, ringer og effekter er felles for begge stilene. */
(function (root) {
  const EL = 50 * Math.PI / 180, SE = Math.sin(EL), CE = Math.cos(EL), F = 18, TAU = Math.PI * 2;

  // ---------- grunnformer: lister med [posisjon, normal] ----------
  function lathe(prof, n) { // prof: [r, z] nedenfra og opp. null deler i skarp kant
    const v = [], rings = [];
    let part = []; for (const p of [...prof, null]) { if (p) part.push(p); else { if (part.length > 1) rings.push(part); part = []; } }
    for (const q of rings) for (let i = 0; i + 1 < q.length; i++) {
      const nm = k => { const a = q[Math.max(0, k - 1)], b = q[Math.min(q.length - 1, k + 1)], dr = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dr, dz) || 1; return [dz / l, -dr / l]; };
      const A = nm(i), B = nm(i + 1);
      for (let j = 0; j < n; j++) {
        const a = j / n * TAU, b = (j + 1) / n * TAU, at = (p, m, t) => [p[0] * Math.cos(t), p[0] * Math.sin(t), p[1], m[0] * Math.cos(t), m[0] * Math.sin(t), m[1]];
        const p0 = at(q[i], A, a), p1 = at(q[i], A, b), p2 = at(q[i + 1], B, a), p3 = at(q[i + 1], B, b);
        if (q[i][0]) v.push(...p0, ...p1, ...p3); if (q[i + 1][0]) v.push(...p0, ...p3, ...p2);
      }
    }
    return v;
  }
  const arc = (r, z, R, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [Math.max(0, r + R * Math.cos(t)), z + R * Math.sin(t)]; });
  function flat(tris) { const v = []; for (const [a, b, c] of tris) { const u = b.map((q, i) => q - a[i]), w = c.map((q, i) => q - a[i]); let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n) || 1, m = [0, 1, 2].map(i => (a[i] + b[i] + c[i]) / 3), s = n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0 ? -1 : 1; n = n.map(q => q / l * s); for (const p of [a, b, c]) v.push(...p, ...n); } return v; }
  function roundBox(b) {
    const v = [], g = [-.5, -.5 + b, .5 - b, .5], cl = q => Math.max(-.5 + b, Math.min(.5 - b, q));
    const pt = p => { const c = p.map(cl), d = p.map((q, i) => q - c[i]), l = Math.hypot(...d) || 1; return [...c.map((q, i) => q + d[i] / l * b), ...d.map(q => q / l)]; };
    for (let ax = 0; ax < 3; ax++) for (const s of [-.5, .5]) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const mk = (a, c) => { const p = []; p[ax] = s; p[(ax + 1) % 3] = g[a]; p[(ax + 2) % 3] = g[c]; return pt(p); };
      const a = mk(i, j), c = mk(i + 1, j), d = mk(i + 1, j + 1), e = mk(i, j + 1); v.push(...a, ...c, ...d, ...a, ...d, ...e);
    }
    return v;
  }
  const poly = (n, r, z, t = 0) => Array.from({ length: n }, (_, i) => [r * Math.cos(i / n * TAU + t), r * Math.sin(i / n * TAU + t), z]);
  const skirt = (a, b) => a.flatMap((p, i) => { const j = (i + 1) % a.length; return [[p, a[j], b[j]], [p, b[j], b[i]]]; });
  const cap = a => a.slice(2).map((p, i) => [a[0], a[i + 1], p]);
  function stone() { const jit = (r, i) => r.map((p, k) => p.map((q, a) => q * (1 + .22 * Math.sin(i * 7.3 + k * 2.9 + a * 1.7)))); const a = jit(poly(7, .38, -.5), 1), b = jit(poly(7, .53, -.05, .3), 2), c = jit(poly(7, .32, .38, .1), 3); return flat([...skirt(a, b), ...skirt(b, c), ...cap(c), ...cap(a)]); }
  const SHAPES = {
    box: roundBox(.09),
    ball: lathe(arc(0, 0, .5, -Math.PI / 2, Math.PI / 2, 7), 11),
    dot: lathe(arc(0, 0, .5, -Math.PI / 2, Math.PI / 2, 4), 6), // små kuler og bokser får færre flater
    cube: (() => { const a = poly(4, .7071, -.5, Math.PI / 4), b = poly(4, .7071, .5, Math.PI / 4); return flat([...skirt(a, b), ...cap(a), ...cap(b)]); })(),
    tube: lathe([[0, -.5], [.46, -.5], null, [.46, -.5], [.5, -.45], [.5, .45], [.46, .5], null, [.46, .5], [0, .5]], 12),
    cone: lathe([[0, -.5], [.5, -.5], null, [.5, -.5], [.02, .5], [0, .5]], 12),
    taper: lathe([[0, -.5], [.5, -.5], null, [.5, -.5], [.29, .46], [.24, .5], null, [.24, .5], [0, .5]], 12),
    dome: lathe([[0, 0], [.5, 0], null, ...arc(0, 0, .5, 0, Math.PI / 2, 6)], 14),
    ring: lathe([...arc(.42, 0, .08, -Math.PI, Math.PI, 6)], 14),
    pill: lathe([...arc(0, -.25, .25, -Math.PI / 2, 0, 2), ...arc(0, .25, .25, 0, Math.PI / 2, 2)].map(([r, z]) => [r * 2, z]), 7),
    rock: stone(),
    gem: (() => { const a = poly(6, .5, .1), b = poly(6, .4, -.5), t = [0, 0, .5]; return flat([...skirt(b, a), ...a.map((p, i) => [p, a[(i + 1) % 6], t]), ...cap(b)]); })(),
    pyr: (() => { const a = poly(4, .7071, -.5, Math.PI / 4), t = [0, 0, .5]; return flat([...a.map((p, i) => [p, a[(i + 1) % 4], t]), ...cap(a)]); })(),
    gable: flat([[[-.5, -.5, -.5], [.5, -.5, -.5], [.5, 0, .5]], [[-.5, -.5, -.5], [.5, 0, .5], [-.5, 0, .5]], [[-.5, .5, -.5], [.5, .5, -.5], [.5, 0, .5]], [[-.5, .5, -.5], [.5, 0, .5], [-.5, 0, .5]], [[.5, -.5, -.5], [.5, .5, -.5], [.5, 0, .5]], [[-.5, -.5, -.5], [-.5, .5, -.5], [-.5, 0, .5]]]),
    fin: (() => { const p = [[0, -.5], [0, .5], [1, 0]], a = p.map(q => [...q, -.5]), b = p.map(q => [...q, .5]); return flat([...skirt(a, b), ...cap(a), ...cap(b)]).map((q, i) => q); })()
  };
  const NAMES = Object.keys(SHAPES);

  // ---------- penn: samler former med plassering, farge og materiale ----------
  const rgb = {}; const col = h => rgb[h] || (rgb[h] = [0, 1, 2].map(i => Math.pow(parseInt(h.length === 4 ? h[i + 1] + h[i + 1] : h.slice(1 + i * 2, 3 + i * 2), 16) / 255, 2.2)));
  class Pen {
    constructor() { this.b = {}; for (const n of NAMES) this.b[n] = { d: new Float32Array(F * 32), n: 0 }; this.reset(); }
    reset() { for (const n of NAMES) this.b[n].n = 0; this.m = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; this.st = []; this.tint = null; this.glow = 0; this.wind = 0; this.melt = 0; }
    // flytt, drei (z, så y, så x) og skaler alt som tegnes fram til pop()
    push(x = 0, y = 0, z = 0, rz = 0, ry = 0, rx = 0, s = 1) { this.st.push(this.m); this.m = this.mul(this.m, x, y, z, rz, ry, rx, s, s, s); return this; }
    pop() { this.m = this.st.pop(); return this; }
    // trykker sammen eller strekker det som tegnes etterpå, innenfor siste push
    squash(w, h) { this.m = this.mul(this.m, 0, 0, 0, 0, 0, 0, w, w, h); return this; }
    mul(m, x, y, z, rz, ry, rx, sx, sy, sz) {
      const a = Math.cos(rz), b = Math.sin(rz), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rx), f = Math.sin(rx);
      const r = [a * c * sx, (a * d * f - b * e) * sy, (a * d * e + b * f) * sz, b * c * sx, (b * d * f + a * e) * sy, (b * d * e - a * f) * sz, -d * sx, c * f * sy, c * e * sz], o = new Array(12);
      for (let i = 0; i < 3; i++) { const p = m[i * 4], q = m[i * 4 + 1], t = m[i * 4 + 2]; for (let j = 0; j < 3; j++) o[i * 4 + j] = p * r[j] + q * r[3 + j] + t * r[6 + j]; o[i * 4 + 3] = p * x + q * y + t * z + m[i * 4 + 3]; }
      return o;
    }
    put(shape, m, color, e, g) {
      if (shape === 'ball' || shape === 'box') { const big = Math.max(m[0] * m[0] + m[4] * m[4] + m[8] * m[8], m[1] * m[1] + m[5] * m[5] + m[9] * m[9], m[2] * m[2] + m[6] * m[6] + m[10] * m[10]); if (big < (shape === 'ball' ? .021 : .03)) shape = shape === 'ball' ? 'dot' : 'cube'; }
      const b = this.b[shape]; if ((b.n + 1) * F > b.d.length) { const d = new Float32Array(b.d.length * 2); d.set(b.d); b.d = d; }
      const o = b.n++ * F, d = b.d, c = col(color), t = this.tint; d.set(m, o);
      for (let i = 0; i < 3; i++) d[o + 12 + i] = t ? c[i] + ((t.c ? t.c[i] : (c[0] + c[1] + c[2]) / 3 * .8 + .1) - c[i]) * t.k : c[i];
      d[o + 15] = this.melt ? -this.melt : t && t.k > .8 ? 0 : e; d[o + 16] = g; d[o + 17] = this.wind; if (this.glow) for (let i = 12; i < 15; i++) d[o + i] += this.glow;
    }
    add(shape, x, y, z, sx, sy, sz, color, o) { o = o || 0; this.put(shape, this.mul(this.m, x, y, z, o.rz || 0, o.ry || 0, o.rx || 0, sx, sy, sz), color, o.e || 0, o.g || 0); return this; }
    // stang mellom to punkter: armer, bein, spyd
    rod(a, b, r, color, shape = 'pill', o) {
      const w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...w) || .001, n = w.map(q => q / l), h = Math.abs(n[2]) > .9 ? [1, 0, 0] : [0, 0, 1];
      let u = [h[1] * n[2] - h[2] * n[1], h[2] * n[0] - h[0] * n[2], h[0] * n[1] - h[1] * n[0]]; const ul = Math.hypot(...u); u = u.map(q => q / ul);
      const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], d = r * 2, L = shape === 'pill' ? l + r : l, m = this.m, k = new Array(12);
      for (let i = 0; i < 3; i++) { const p = m[i * 4], q = m[i * 4 + 1], t = m[i * 4 + 2]; k[i * 4] = (p * u[0] + q * u[1] + t * u[2]) * d; k[i * 4 + 1] = (p * v[0] + q * v[1] + t * v[2]) * d; k[i * 4 + 2] = (p * n[0] + q * n[1] + t * n[2]) * L; k[i * 4 + 3] = p * (a[0] + b[0]) / 2 + q * (a[1] + b[1]) / 2 + t * (a[2] + b[2]) / 2 + m[i * 4 + 3]; }
      o = o || 0; this.put(shape, k, color, o.e || 0, o.g || 0); return this;
    }
  }

  // ---------- skyggeprogram ----------
  const HEAD = '#version 300 es\nprecision highp float;precision highp int;\n';
  const INST = `layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec4 a;layout(location=3) in vec4 b;layout(location=4) in vec4 c;layout(location=5) in vec4 col;layout(location=6) in vec2 mt;
uniform float time;vec3 place(){vec4 q=vec4(p,1.);vec3 w=vec3(dot(a,q),dot(b,q),dot(c,q));float s=sin(time*1.3+a.w*1.7+b.w)*.035*mt.y;w.x+=s*w.z;return w;}\n`;
  const VIEW = `uniform vec4 cam;uniform vec2 dep;const float SE=${SE.toFixed(5)},CE=${CE.toFixed(5)};vec4 view(vec3 w){return vec4(w.x*cam.x+cam.z,-(w.y*SE-w.z*CE)*cam.y+cam.w,dep.y-(w.y*CE+w.z*SE)*dep.x,1.);}\n`;
  const LIGHT = `uniform mat4 sun;uniform vec3 ld,lc,sky,gnd;uniform highp sampler2DShadow s0,s1;uniform float soft;
float sh1(highp sampler2DShadow s,vec3 q){float r=0.;r+=texture(s,q+vec3(-soft,-soft,0.));r+=texture(s,q+vec3(soft,-soft,0.));r+=texture(s,q+vec3(-soft,soft,0.));r+=texture(s,q+vec3(soft,soft,0.));return r*.25;}
float shade(vec3 w){vec3 q=(sun*vec4(w,1.)).xyz*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 1.;q.z-=.004;return min(sh1(s0,q),sh1(s1,q));}
vec3 tone(vec3 c){c=c*1.06;c=c/(1.+c*.22);return pow(c,vec3(.4545));}\n`;
  const PROG = {
    model: [HEAD + INST + VIEW + `out vec3 W,N;out vec4 C;out float G;void main(){W=place();vec3 x=vec3(a.x,b.x,c.x),y=vec3(a.y,b.y,c.y),z=vec3(a.z,b.z,c.z);N=x*n.x/dot(x,x)+y*n.y/dot(y,y)+z*n.z/dot(z,z);C=col;G=mt.x;gl_Position=view(W);}`,
      HEAD + LIGHT + `in vec3 W,N;in vec4 C;in float G;out vec4 o;void main(){float E=max(C.a,0.),B=0.;if(C.a<0.){vec3 q=floor(W*26.);float r=fract(sin(dot(q,vec3(12.99,78.23,37.72)))*43758.5),k=-C.a*1.15;if(r<k)discard;B=1.-smoothstep(0.,.14,r-k);}vec3 n=normalize(N),v=normalize(vec3(0.,${CE.toFixed(5)},${SE.toFixed(5)}));float s=shade(W+n*.03),d=max(dot(n,ld),0.)*s;vec3 h=normalize(ld+v);
float sp=pow(max(dot(n,h),0.),mix(12.,70.,G))*mix(.06,1.1,G)*s,rim=pow(1.-max(dot(n,v),0.),3.)*.35;vec3 amb=mix(gnd,sky,n.z*.5+.5)*(.72+.28*smoothstep(0.,.5,W.z));
vec3 c=C.rgb*(amb+lc*d)+lc*sp+C.rgb*sky*rim;c=mix(c,C.rgb*1.9+.05,E);c=mix(c,vec3(2.4,1.5,.55),B);o=vec4(tone(c),1.);}`],
    depth: [HEAD + INST + `uniform mat4 sun;void main(){gl_Position=sun*vec4(place(),1.);}`, HEAD + 'void main(){}'],
    ground: [HEAD + VIEW + `layout(location=0) in vec2 p;uniform vec4 box;out vec3 W;out vec2 T;void main(){T=p;vec2 q=mix(box.xy,box.zw,p);W=vec3(q.x,q.y/SE,0.);gl_Position=view(W);gl_Position.z=.999;}`,
      HEAD + LIGHT + `in vec3 W;in vec2 T;uniform sampler2D img,wet;uniform float time;uniform vec3 deep;out vec4 o;void main(){vec3 c=pow(texture(img,T).rgb,vec3(2.2));float w=texture(wet,T).r,s=shade(W);
vec3 l=sky*.8+lc*max(ld.z,0.)*s;vec3 g=c*l;if(w>.02){vec2 q=W.xy*3.;float a=sin(q.x*1.7+time*1.1+sin(q.y*2.1+time*.7))+sin(q.y*2.7-time*1.3+sin(q.x*1.3)),b=cos(q.x*2.3-time*.9+q.y*1.1)+cos(q.y*1.9+time);
vec3 n=normalize(vec3(a*.07,b*.07,1.));float sp=pow(max(dot(n,normalize(ld+vec3(0.,${CE.toFixed(3)},${SE.toFixed(3)}))),0.),90.);float edge=smoothstep(.35,.62,w)*(1.-smoothstep(.62,.95,w));
vec3 u=mix(deep*1.5,deep*.75,smoothstep(.55,1.,w))*(sky*.7+lc*(.55+.12*a)*mix(.6,1.,s))+lc*sp*.9*s+edge*.22*(.7+.3*sin(time*2.+a*2.));g=mix(g,u,smoothstep(.42,.52,w));}o=vec4(tone(g),1.);}`]
  };

  function create(canvas) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!gl) return null;
    let P, geo, stat, dyn, quad, tex, wet, maps, ready = false, box = [0, 0, 1, 1], sun = null, look = null, size = 1024;
    const pen = new Pen(), still = new Pen();
    function program(src) {
      const p = gl.createProgram(); for (const [i, t] of [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].entries()) { const s = gl.createShader(t); gl.shaderSource(s, src[i]); gl.compileShader(s); gl.attachShader(p, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
      const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; i < n; i++) { const q = gl.getActiveUniform(p, i).name; u[q] = gl.getUniformLocation(p, q); } return { p, u };
    }
    function shadowMap() {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f };
    }
    function batch() { // én VAO per form, med egen buffer for eksemplarene
      const out = {}; for (const n of NAMES) {
        const vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, geo[n].b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf); [[2, 4, 0], [3, 4, 4], [4, 4, 8], [5, 4, 12], [6, 2, 16]].forEach(([l, s, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, F * 4, o * 4); gl.vertexAttribDivisor(l, 1); }); out[n] = { vao, buf, n: 0 };
      } gl.bindVertexArray(null); return out;
    }
    function init() {
      P = {}; for (const k in PROG) P[k] = program(PROG[k]);
      geo = {}; for (const n of NAMES) { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(SHAPES[n]), gl.STATIC_DRAW); geo[n] = { b, n: SHAPES[n].length / 6 }; }
      stat = batch(); dyn = batch(); quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
      tex = gl.createTexture(); wet = gl.createTexture(); maps = [shadowMap(), shadowMap()]; gl.enable(gl.DEPTH_TEST); ready = true;
    }
    const upload = (from, to, how) => { for (const n of NAMES) { const b = from.b[n]; to[n].n = b.n; if (b.n) { gl.bindBuffer(gl.ARRAY_BUFFER, to[n].buf); gl.bufferData(gl.ARRAY_BUFFER, b.d.subarray(0, b.n * F), how); } } };
    const batchDraw = (set, shade) => { for (const n of NAMES) if (set[n].n && !(shade && (n === 'dot' || n === 'cube'))) { gl.bindVertexArray(set[n].vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, geo[n].n, set[n].n); } };
    const picture = (t, c, unit) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
    function sunFor(l) { // ortografisk lys som dekker hele det synlige brettet
      const z = l, h = [0, 0, 1], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nm = a => { const q = Math.hypot(...a); return a.map(x => x / q); }, x = nm(cr(h, z)), y = cr(z, x);
      let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const px of [box[0], box[2]]) for (const py of [box[1] / SE, box[3] / SE]) for (const pz of [0, 2.2]) [x, y, z].forEach((a, i) => { const d = a[0] * px + a[1] * py + a[2] * pz; lo[i] = Math.min(lo[i], d); hi[i] = Math.max(hi[i], d); });
      const m = new Float32Array(16); [x, y, z].forEach((a, i) => { const s = 2 / (hi[i] - lo[i]) * (i === 2 ? -1 : 1), t = -(hi[i] + lo[i]) / (hi[i] - lo[i]) * (i === 2 ? -1 : 1); m[i] = a[0] * s; m[4 + i] = a[1] * s; m[8 + i] = a[2] * s; m[12 + i] = t; }); m[15] = 1; return m;
    }
    function shadows(set, i, time) { gl.bindFramebuffer(gl.FRAMEBUFFER, maps[i].f); gl.viewport(0, 0, size, size); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(P.depth.p); gl.uniformMatrix4fv(P.depth.u.sun, false, sun); gl.uniform1f(P.depth.u.time, time); batchDraw(set, true); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    function use(p, cam, time) {
      gl.useProgram(p.p); const u = p.u; gl.uniform4fv(u.cam, cam); gl.uniform2f(u.dep, .035, .3); gl.uniform1f(u.time, time); gl.uniformMatrix4fv(u.sun, false, sun);
      gl.uniform3fv(u.ld, look.ld); gl.uniform3fv(u.lc, look.sun); gl.uniform3fv(u.sky, look.sky); gl.uniform3fv(u.gnd, look.gnd); gl.uniform1f(u.soft, .8 / size); gl.uniform1i(u.s0, 2); gl.uniform1i(u.s1, 3);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, maps[0].t); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, maps[1].t);
    }
    init();
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); ready = false; });
    canvas.addEventListener('webglcontextrestored', () => { try { init(); if (api.onback) api.onback(); } catch (e) { ready = false; } });
    const api = {
      // used: et lite bilde er tegnet over brettet siden sist brettet ble tegnet
      pen, still, SE, used: false, get ok() { return ready && !gl.isContextLost(); }, onback: null,
      // b: synlig del av bakken i ruter [x0, y0, x1, y1]. L: lys { ld, sun, sky, gnd, deep }
      scene(img, mask, b, L) { box = b; const l = Math.hypot(...L.ld); look = { ...L, ld: L.ld.map(q => q / l) }; sun = sunFor(look.ld); picture(tex, img, 0); picture(wet, mask, 1); upload(still, stat, gl.STATIC_DRAW); shadows(stat, 0, 0); },
      // cam: [px per rute, x0, y0] i piksler på lerretet
      frame(px, x0, y0, time) {
        const w = canvas.width, h = canvas.height, cam = [2 * px / w, 2 * px / h, 2 * x0 / w - 1, 1 - 2 * y0 / h]; upload(pen, dyn, gl.DYNAMIC_DRAW); shadows(dyn, 1, time);
        api.used = false;
        gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        use(P.model, cam, time); batchDraw(dyn); batchDraw(stat);
        use(P.ground, cam, time); const u = P.ground.u; gl.uniform4fv(u.box, box); gl.uniform1i(u.img, 0); gl.uniform1i(u.wet, 1); gl.uniform3fv(u.deep, look.deep); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, wet); gl.bindVertexArray(quad); gl.depthFunc(gl.LEQUAL); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(null);
      },
      // tegner det som ligger i pennen som et lite bilde med gjennomsiktig bakgrunn
      icon(c, dx, dy, s, px, cx, cy, L) {
        if (canvas.width < 176 || canvas.height < 176) canvas.width = canvas.height = 256;
        const S = Math.min(canvas.width, canvas.height, 256), k = px * S / s; if (S < 8) return; api.used = true; upload(pen, dyn, gl.DYNAMIC_DRAW);
        const sv = sun, lk = look, l = Math.hypot(...L.ld); look = { ...L, ld: L.ld.map(q => q / l) }; sun = new Float32Array(16); sun[12] = 9; sun[15] = 1; gl.viewport(0, canvas.height - S, S, S); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); use(P.model, [2 * k / S, 2 * k / S, 2 * cx / s - 1, 1 - 2 * cy / s], 0); batchDraw(dyn); sun = sv; look = lk; gl.bindVertexArray(null); c.drawImage(canvas, 0, 0, S, S, dx, dy, s, s);
      },
      lighten() { if (size <= 512) return; size = 512; maps.forEach(m => { gl.deleteTexture(m.t); gl.deleteFramebuffer(m.f); }); maps = [shadowMap(), shadowMap()]; shadows(stat, 0, 0); },
      lose() { const e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); }
    };
    return api;
  }
  root.TowerGL = { create, SE, CE };
})(self);
