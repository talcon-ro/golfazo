/* Dibuja la mano del creador en una sola imagen (la arma mano.ts).
   Es un guante de dibujito hecho con formas que se funden, con dedos que se doblan. Cada cuadro es una pose, así que cambiarla es tocar números y volver a correr npm run dibujar:mano */
const VS = '#version 300 es\nin vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';
const SDF = `#version 300 es
precision highp float; uniform vec2 R; uniform mat3 M; uniform vec3 C; uniform float E; uniform vec4 A[10], B[10]; uniform float puno;
float cono(vec3 p, vec3 a, vec3 b, float r1, float r2){ vec3 ba = b - a; float l2 = dot(ba, ba), rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1. / l2; vec3 pa = p - a; float y = dot(pa, ba), z = y - l2; vec3 xx = pa * l2 - ba * y; float x2 = dot(xx, xx), y2 = y * y * l2, z2 = z * z * l2, k = sign(rr) * rr * rr * x2; if (sign(z) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2; if (sign(y) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1; return (sqrt(x2 * a2 * il2) + y * rr) * il2 - r1; }
float une(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float caja(vec3 p, vec3 b, float r){ vec3 q = abs(p) - b; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
/* x: distancia, y: de qué parte es */
vec2 f(vec3 p){
  vec3 q = p; q.x *= 1. + .16 * smoothstep(.2, -.8, p.y); float palma = caja(q - vec3(0., -.02, 0.), vec3(.40, .36, .06), .36); palma = une(palma, cono(p, vec3(0., -.35, 0.), vec3(0., -.85, 0.), .5, .4), .2);
  palma = une(palma, length((p - vec3(-.42, -.2, -.02)) / vec3(1., 1.1, .9)) - .36, .25);
  vec2 r = vec2(palma, 0.);
  for (int i = 0; i < 4; i++) { float d = une(cono(p, A[i * 2].xyz, B[i * 2].xyz, A[i * 2].w, B[i * 2].w), cono(p, A[i * 2 + 1].xyz, B[i * 2 + 1].xyz, A[i * 2 + 1].w, B[i * 2 + 1].w), .06); float u = une(d, palma, i == 3 ? .2 : .13); if (u < r.x) r = vec2(u, d < palma ? float(i + 1) : 0.); }
  vec2 t = vec2(length(p.xz * vec2(1., 1.38)) - .50, p.y + .97); t.y *= .82; float pu = (length(t) - .215) * .72; if (pu < r.x) r = vec2(pu, 5.);
  vec2 t2 = vec2(length(p.xz * vec2(1., 1.38)) - .52, p.y + 1.24); float vi = (length(t2) - .105) * .72; if (vi < r.x) r = vec2(vi, 6.);
  float tapa = max(length(p.xz * vec2(1., 1.38)) - .5, abs(p.y + 1.1) - .2); if (tapa < r.x) r = vec2(tapa, 6.);
  return r;
}
layout(location = 0) out vec4 o; layout(location = 1) out vec4 n;
void main(){
  vec2 u = (gl_FragCoord.xy * 2. - R) / R.y * E; vec3 ro = M * (vec3(u, 5.)) + C, rd = M * vec3(0., 0., -1.); float t = 0.; vec2 h = vec2(1., -1.); for (int i = 0; i < 90; i++) { h = f(ro + rd * t); if (h.x < .0015 || t > 9.) break; t += h.x * .9; }
  if (t > 9. || h.x > .02) { o = vec4(0., 0., 0., 1.); n = vec4(0.); return; } vec3 p = ro + rd * t; vec2 e = vec2(.002, 0.); vec3 N = normalize(vec3(f(p + e.xyy).x - f(p - e.xyy).x, f(p + e.yxy).x - f(p - e.yxy).x, f(p + e.yyx).x - f(p - e.yyx).x));
  float ao = 0., k = 1.; for (int i = 1; i < 6; i++) { float s = .07 * float(i); ao += (s - f(p + N * s).x) * k; k *= .72; } ao = clamp(1. - ao * 1.5, 0., 1.);
  // costuras del dorso
  float co = 0.; if (h.y < .5) for (int i = -1; i < 2; i++) { vec2 a = vec2(float(i) * .27, .02), b = vec2(float(i) * .33, .33), g = p.xy - a, v = b - a; float c = length(g - v * clamp(dot(g, v) / dot(v, v), 0., 1.)); co = max(co, smoothstep(.052, .04, c) * step(0., p.z)); }
  o = vec4((h.y + 1.) / 10., t / 9., ao, co); n = vec4((transpose(M) * N) * .5 + .5, 1.);
}`;
const TINTE = `#version 300 es
precision highp float; uniform sampler2D a, b; uniform vec2 R; uniform float w, w2; uniform vec3 L; out vec4 o;
void main(){
  ivec2 q = ivec2(gl_FragCoord.xy); vec4 s = texelFetch(a, q, 0), n = texelFetch(b, q, 0); bool hay = n.a > .5; float id = floor(s.r * 10. - .5), t = s.g * 9., tin = 0.;
  for (int i = 0; i < 32; i++) for (int k = 1; k < 4; k++) { float an = float(i) / 32. * 6.2832, r = float(k) / 3.; vec2 dr = vec2(cos(an), sin(an)); ivec2 v = q + ivec2(dr * w * r); vec4 s2 = texelFetch(a, v, 0), n2 = texelFetch(b, v, 0); if (n2.a > .5) { if (!hay) tin = 1.; else { v = q + ivec2(dr * w2 * r); s2 = texelFetch(a, v, 0); n2 = texelFetch(b, v, 0); float t2 = s2.g * 9., id2 = floor(s2.r * 10. - .5); if (n2.a > .5 && (t - t2 > .16 || id2 != id && t > t2 + .015 && (id < 5. && id2 < 5. ? min(id, id2) > .5 : true))) tin = max(tin, 1.); } } }
  vec3 N = normalize(n.rgb * 2. - 1.); float d = dot(N, normalize(L)), luz = smoothstep(-.35, .75, d); vec3 base = id > 5.5 ? vec3(1., .76, .13) : id > 4.5 ? vec3(.46, .24, .92) : vec3(1.), som = id > 5.5 ? vec3(.86, .47, .08) : id > 4.5 ? vec3(.27, .11, .62) : vec3(.70, .66, .90);
  vec3 c = mix(som, base, luz * mix(.45, 1., s.b)); if (id < 4.5) c = mix(c, vec3(.60, .54, .84), s.a * .9); c += pow(max(0., dot(reflect(vec3(0., 0., -1.), N), normalize(L))), 24.) * (id > 4.5 ? .35 : .12);
  c = mix(c, vec3(.114, .082, .22), tin); float al = hay || tin > 0. ? 1. : 0.; o = vec4(c * al, al);
}`;
const G = Math.PI / 180;
const rot = (x, y, z) => {
  const [a, b, c] = [x * G, y * G, z * G];
  const X = [
    [1, 0, 0],
    [0, Math.cos(a), -Math.sin(a)],
    [0, Math.sin(a), Math.cos(a)]
  ];
  const Y = [
    [Math.cos(b), 0, Math.sin(b)],
    [0, 1, 0],
    [-Math.sin(b), 0, Math.cos(b)]
  ];
  const Z = [
    [Math.cos(c), -Math.sin(c), 0],
    [Math.sin(c), Math.cos(c), 0],
    [0, 0, 1]
  ];
  const m = (p, q) => p.map(f => q[0].map((_, j) => f.reduce((s, v, k) => s + v * q[k][j], 0)));
  return m(m(X, Y), Z);
};

/* pose: d = cuánto se dobla cada dedo (0 estirado, 1 cerrado), ab = cuánto se abren, p = pulgar [hacia el costado, doblado, hacia adelante], g = giro de toda la mano, y = corrimiento */
export function huesos(P) {
  const A = [];
  const B = [];
  const seg = (a, b, r1, r2) => {
    A.push([...a, r1]);
    B.push([...b, r2]);
  };

  [
    [-0.47, 0.36, 0.47, 0.4, 0.235, 0.25],
    [0, 0.44, 0.52, 0.44, 0.245, 0.262],
    [0.47, 0.36, 0.45, 0.38, 0.235, 0.25]
  ].forEach(([x, y, l1, l2, r1, r2], i) => {
    const c = P.d[i];
    const a = (i - 1) * P.ab * G;
    const c1 = c * 88 * G;
    const c2 = c1 + c * 96 * G;
    const D = k => [Math.sin(a) * Math.cos(k), Math.cos(a) * Math.cos(k), -Math.sin(k)];
    const u = D(c1);
    const v = D(c2);
    const o = [x, y, 0.02];
    const m = u.map((q, k) => o[k] + q * l1);
    const f = v.map((q, k) => m[k] + q * l2);
    seg(o, m, r1, (r1 + r2) / 2);
    seg(m, f, (r1 + r2) / 2, r2);
  });
  {
    const [ab, c, ad] = P.p;
    const a = ab * G;
    const o = [-0.4, -0.26, 0.02];
    const D = (k, z) => [-Math.sin(k) * Math.cos(z), Math.cos(k) * Math.cos(z), -Math.sin(z)];
    const u = D(a, ad * G);
    const v = D(a - c * 70 * G, ad * G + c * 40 * G);
    const m = u.map((q, k) => o[k] + q * 0.56);
    const f = v.map((q, k) => m[k] + q * 0.36);
    seg(o, m, 0.27, 0.235);
    seg(m, f, 0.235, 0.25);
  }

  return { A, B };
}

/** En qué punto del cuadro (de 0 a 1) queda un punto de la mano */
export function donde(P, p, E = 1.75) {
  const M = rot(...P.g);
  const cc = P.c ?? [0, 0.1];
  const u = [0, 1].map(j => M.reduce((s, f, k) => s + f[j] * p[k], 0) - cc[j]);
  return [(u[0] / E + 1) / 2, (1 - u[1] / E) / 2];
}

/* ---------------- dibujar una pose ---------------- */
/** Se dibuja al triple y se achica, para que los bordes queden suaves */
const SOBRA = 3;
const gl = new OffscreenCanvas(1, 1).getContext('webgl2', {
  premultipliedAlpha: true,
  preserveDrawingBuffer: true
});
gl.getExtension('EXT_color_buffer_float');
const formas = programa(SDF);
const tinte = programa(TINTE);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

function programa(fragmento) {
  const p = gl.createProgram();
  for (const [tipo, codigo] of [
    [gl.VERTEX_SHADER, VS],
    [gl.FRAGMENT_SHADER, fragmento]
  ]) {
    const parte = gl.createShader(tipo);
    gl.shaderSource(parte, codigo);
    gl.compileShader(parte);
    if (!gl.getShaderParameter(parte, gl.COMPILE_STATUS)) {
      throw Error(gl.getShaderInfoLog(parte));
    }

    gl.attachShader(p, parte);
  }

  gl.linkProgram(p);
  return p;
}

/** Lo que la primera pasada le deja a la segunda: de qué parte de la mano es cada punto, a qué distancia está y para dónde mira */
let intermedio = { lado: 0, destino: null, texturas: [] };
function prepararIntermedio(lado) {
  if (intermedio.lado === lado) {
    return;
  }

  gl.canvas.width = gl.canvas.height = lado;
  const destino = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, destino);
  const texturas = [0, 1].map(i => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, lado, lado);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0);
    return t;
  });
  gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
  intermedio = { lado, destino, texturas };
}

/** Pinta el cuadro entero con un programa. datos recibe cómo encontrar cada variable del programa */
function pasada(p, destino, datos) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, destino);
  gl.viewport(0, 0, intermedio.lado, intermedio.lado);
  gl.useProgram(p);
  const esquina = gl.getAttribLocation(p, 'p');
  gl.enableVertexAttribArray(esquina);
  gl.vertexAttribPointer(esquina, 2, gl.FLOAT, false, 0, 0);
  datos(nombre => gl.getUniformLocation(p, nombre));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/** N: lado del cuadro en píxeles. borde: grosor del contorno. E: cuánto mundo entra en el cuadro */
export function dibujar(P, N, borde = 1, E = 1.75) {
  const lado = N * SOBRA;
  prepararIntermedio(lado);
  const { A, B } = huesos(P);
  const giro = rot(...P.g);
  const centro = P.c ?? [0, 0.1];
  pasada(formas, intermedio.destino, u => {
    gl.uniform2f(u('R'), lado, lado);
    gl.uniform1f(u('E'), E);
    gl.uniformMatrix3fv(u('M'), true, giro.flat());
    gl.uniform3f(u('C'), ...giro.map(f => f[0] * centro[0] + f[1] * centro[1]));
    gl.uniform4fv(u('A'), A.flat());
    gl.uniform4fv(u('B'), B.flat());
  });
  pasada(tinte, null, u => {
    gl.uniform2f(u('R'), lado, lado);
    ['a', 'b'].forEach((nombre, i) => {
      gl.uniform1i(u(nombre), i);
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, intermedio.texturas[i]);
    });
    gl.uniform1f(u('w'), lado * 0.026 * borde);
    gl.uniform1f(u('w2'), lado * 0.0165 * borde);
    gl.uniform3f(u('L'), -0.45, 0.75, 0.7);
  });
  return achicar(gl.canvas, N);
}
function achicar(dibujo, lado) {
  const c = document.createElement('canvas');
  c.width = c.height = lado;
  const x = c.getContext('2d');
  x.imageSmoothingQuality = 'high';
  x.drawImage(dibujo, 0, 0, lado, lado);
  return c;
}

/* ---------------- poses y hoja ---------------- */
const entre = (a, b, t) => (Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * t) : a + (b - a) * t);
const mezcla = (A, B, t) => Object.fromEntries(Object.keys(A).map(k => [k, entre(A[k], B[k], t)]));
const ABIERTA = { d: [0.05, 0.02, 0.08], ab: 11, p: [52, 0.1, 8], g: [-14, 10, 8] };
const CERRADA = { d: [0.6, 0.58, 0.64], ab: 2, p: [27, 0.55, 34], g: [-20, 10, 8] };
const PUNTA = { d: [0.03, 0.8, 0.84], ab: 3, p: [29, 0.7, 36], g: [-14, 10, 8] };
export const POSES = {};

for (let i = 0; i < 4; i++) {
  const f = (i / 4) * 2 * Math.PI;
  POSES['abre' + i] = {
    ...ABIERTA,
    d: [0, 1, 2].map(j => 0.05 + 0.1 * Math.max(0, Math.sin(f - j * 0.9))),
    ab: 11 - 1.5 * Math.sin(f),
    p: [52 - 4 * Math.sin(f + 1), 0.12, 8]
  };
}

for (let i = 1; i < 6; i++) {
  POSES['cierra' + i] = mezcla(ABIERTA, CERRADA, i / 5);
}

POSES.punta1 = mezcla(ABIERTA, PUNTA, 0.5);
POSES.punta2 = PUNTA;
POSES.punta3 = { ...PUNTA, d: [0.2, 0.8, 0.84], g: [-20, 10, 8] };
POSES.pulgar1 = { d: [0.9, 0.9, 0.9], ab: 1, p: [70, 0.3, 10], g: [-8, 180, -82] };
POSES.pulgar2 = { d: [1, 1, 1], ab: 1, p: [88, -0.1, 0], g: [-8, 180, -82] };
/** Arriba los cuadros grandes de la demostración; abajo los del puntero del mouse, con el contorno más grueso para que se lean chiquitos */
export function hoja(grande = 176, chico = 88) {
  const cuadros = Object.keys(POSES);
  const puntero = cuadros.filter(k => !k.startsWith('pulgar') && k !== 'punta1');
  const lienzo = document.createElement('canvas');
  const c = lienzo.getContext('2d');
  lienzo.width = cuadros.length * grande;
  lienzo.height = grande + chico;
  cuadros.forEach((k, i) => c.drawImage(dibujar(POSES[k], grande), i * grande, 0));
  puntero.forEach((k, i) => c.drawImage(dibujar(POSES[k], chico, 1.5), i * chico, grande));
  const redondeado = lugar => lugar.map(v => +v.toFixed(3));
  return {
    imagen: lienzo.toDataURL('image/webp', 0.92),
    datos: {
      grande,
      chico,
      cuadros,
      puntero,
      yema: redondeado(donde(PUNTA, yemaDelIndice())),
      palma: redondeado(donde(ABIERTA, [0, 0.15, 0])),
      agarre: redondeado(donde(CERRADA, [0, 0.55, 0]))
    }
  };
}
/** La punta de verdad del dedo que señala: el final del hueso, más lo gordito de la yema */
function yemaDelIndice() {
  const { A, B } = huesos(PUNTA);
  const [desde, hasta] = [A[1], B[1]];
  const largo = Math.hypot(...[0, 1, 2].map(i => hasta[i] - desde[i]));
  return [0, 1, 2].map(i => hasta[i] + ((hasta[i] - desde[i]) / largo) * hasta[3]);
}
