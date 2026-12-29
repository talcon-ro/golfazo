import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { distSeg, M, posMovil, suelo, type Mundo } from '../mundo';
import type { Ambientacion, V3 } from '../tipos';
import { matCancha, RUIDO, U } from './materiales';
import { Corrientes } from './efectos';
import type { Sitio } from './personajes';
import { rumbo as haciaHoyo } from './camara';
import { CLASES } from '../poderes';
import { COLOR_PORTAL, type Tema } from './temas';
import { ADORNOS, ASPECTOS, geoAdorno } from './adornos';
import { azar, brillo, caja, cil, fundir, matColor, soltar, TAU, type Pieza } from './util';

export interface Lugar { m: Mundo; o: V3 }
/** Adorno ya ubicado en la cancha armada */
interface Puesto extends V3 { id: string; v: number; g: number; s: [number, number, number] }

/** Acomoda los hoyos como torres vecinas, en filas que van y vuelven: con 6, 1-2-3 adelante y 4-5-6 detrás */
export function repartir(ms: Mundo[], aire = false): Lugar[] {
  const marco = ms.map(m => { let { x0, x1, z0, z1 } = m.caja; const mas = (x: number, z: number, a: number, b = a) => { x0 = Math.min(x0, x - a); x1 = Math.max(x1, x + a); z0 = Math.min(z0, z - b); z1 = Math.max(z1, z + b); }; for (const v of m.ventiladores) mas(v.x, v.z, 1); if (aire) { const d = m.datos; for (const [x, v, a, b, , g] of d.torres ?? []) { const c = Math.abs(Math.cos(g * Math.PI / 180)) / 2, s = Math.abs(Math.sin(g * Math.PI / 180)) / 2; mas(x, -v, a * c + b * s, a * s + b * c); } for (const [id, x, v, , , s] of d.adornos ?? []) mas(x, -v, (ADORNOS[id]?.r ?? 1) * s); for (const [x, v] of d.gradas ?? []) mas(x, -v, 1.1); } return { x0, x1, z0, z1 }; });
  const alto = [0, -1.6, .8, -.6, 1.4, -2], n = ms.length, C = Math.min(n, Math.ceil(Math.sqrt(n * 1.5))), res: Lugar[] = []; let x = 0;
  for (let c = 0; c < C; c++) { const fila: number[] = []; for (let f = 0; f * C < n; f++) { const k = f * C + (f % 2 ? C - 1 - c : c); if (k < n) fila.push(k); } const anc = Math.max(...fila.map(k => marco[k].x1 - marco[k].x0)), cx = x + anc / 2; let z = [0, 3, -2][c % 3]; for (const k of fila) { const q = marco[k]; res[k] = { m: ms[k], o: { x: cx - (q.x0 + q.x1) / 2, y: alto[k % 6] - ms[k].salida.y, z: z - q.z1 } }; z -= q.z1 - q.z0 + 5.5; } x += anc + 5.5; }
  return res;
}

/** Junta triángulos con color y datos extra para el shader */
class Malla {
  /** con contorno, los biseles casi desaparecen: si no, salen dos líneas pegadas */ bisel = 1;
  p: number[] = []; c: number[] = []; a: number[] = []; private k = new THREE.Color();
  tri(a: number[], b: number[], c: number[], col: THREE.ColorRepresentation, aux: number[][]) { this.k.set(col); this.p.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) { this.c.push(this.k.r, this.k.g, this.k.b); this.a.push(...(aux[i] ?? aux[0])); } }
  cuad(a: number[], b: number[], c: number[], d: number[], col: THREE.ColorRepresentation, aux: number[][] = [[-1, 0, 0, 0]]) { const x = (i: number) => aux[i] ?? aux[0]; this.tri(a, b, c, col, [x(0), x(1), x(2)]); this.tri(a, c, d, col, [x(0), x(2), x(3)]); }
  /** Igual, mirando para el otro lado */
  inv(a: number[], b: number[], c: number[], d: number[], col: THREE.ColorRepresentation, aux: number[][] = [[-1, 0, 0, 0]]) { this.cuad(d, c, b, a, col, aux.length > 1 ? [...aux].reverse() : aux); }
  /** Prisma con el canto de arriba biselado. esq en planta, cualquier sentido */
  prisma(esq: number[][], y0: number, y1: number, b: number, lado: THREE.ColorRepresentation, tapa: THREE.ColorRepresentation) {
    b *= this.bisel; let s = 0; esq.forEach((p, i) => { const q = esq[(i + 1) % esq.length]; s += p[0] * q[1] - q[0] * p[1]; }); const e = s > 0 ? [...esq].reverse() : esq, cx = e.reduce((a, p) => a + p[0], 0) / e.length, cz = e.reduce((a, p) => a + p[1], 0) / e.length;
    const n = e.length, en = e.map(([x, z]) => { const d = Math.hypot(x - cx, z - cz), k = Math.max(.3, 1 - b * 1.4 / d); return [cx + (x - cx) * k, cz + (z - cz) * k]; });
    for (let i = 0; i < n; i++) { const p = e[i], q = e[(i + 1) % n], u = en[i], w = en[(i + 1) % n]; this.cuad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1 - b, q[1]], [p[0], y1 - b, p[1]], lado); this.cuad([p[0], y1 - b, p[1]], [q[0], y1 - b, q[1]], [w[0], y1, w[1]], [u[0], y1, u[1]], tapa); if (i > 0 && i < n - 1) this.tri([en[0][0], y1, en[0][1]], [en[i][0], y1, en[i][1]], [en[i + 1][0], y1, en[i + 1][1]], tapa, [[-1, 0, 0, 0]]); }
  }
  cubo(x: number, z: number, w: number, d: number, y0: number, y1: number, lado: THREE.ColorRepresentation, tapa: THREE.ColorRepresentation, b = .05, ang = 0) { const c = Math.cos(ang), s = Math.sin(ang), h = (u: number, v: number) => [x + u * c + v * s, z - u * s + v * c]; this.prisma([h(-w / 2, -d / 2), h(w / 2, -d / 2), h(w / 2, d / 2), h(-w / 2, d / 2)], y0, y1, b, lado, tapa); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aux', new THREE.Float32BufferAttribute(this.a, 4)); g.computeVertexNormals(); return g; }
}

/** Un mecanismo repetido en todos los hoyos: una sola llamada de dibujo */
class Serie<T> {
  im: THREE.InstancedMesh; pulso: number[]; private o = new THREE.Object3D();
  constructor(g: THREE.BufferGeometry, mat: THREE.Material, public l: { k: number; i: number; d: T; o: V3 }[], padre: THREE.Group, sombra = true) { this.im = new THREE.InstancedMesh(g, mat, Math.max(1, l.length)); this.im.count = l.length; this.im.frustumCulled = false; this.im.castShadow = sombra; this.im.receiveShadow = true; this.pulso = l.map(() => 0); padre.add(this.im); }
  poner(i: number, f: (o: THREE.Object3D) => void) { this.o.position.set(0, 0, 0); this.o.rotation.set(0, 0, 0); this.o.scale.set(1, 1, 1); f(this.o); this.o.updateMatrix(); this.im.setMatrixAt(i, this.o.matrix); this.im.instanceMatrix.needsUpdate = true; }
  golpe(k: number, i: number) { const q = this.l.findIndex(x => x.k === k && x.i === i); if (q >= 0) this.pulso[q] = 1; }
}
const aclara = (c: string, k: number) => new THREE.Color(c).lerp(new THREE.Color('#ffffff'), k), oscurece = (c: string, k: number) => new THREE.Color(c).multiplyScalar(1 - k);
const rumbo = (d: { dx: number; dz: number }) => Math.atan2(-d.dz, d.dx);

/** Bandera con su número: paño grueso con cola de golondrina */
function numeros(t: Tema, n: number, filas: number): THREE.CanvasTexture {
  const A = Math.min(192, Math.floor(4096 / filas)), c = document.createElement('canvas'); c.width = 1536; c.height = A * filas; const x = c.getContext('2d')!; for (let i = 0; i < n; i++) { const X = i % 6 * 256; x.setTransform(1, 0, 0, A / 192, 0, (i / 6 | 0) * A); x.fillStyle = '#ffffff'; x.fillRect(X, 0, 256, 192); x.fillStyle = t.bandera; x.fillRect(X + 13, 13, 240, 166); x.beginPath(); x.arc(X + 100, 96, 62, 0, TAU); x.fillStyle = '#ffffff'; x.fill(); x.fillStyle = '#1b1430'; x.font = '900 96px Bungee, Rubik, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i + 1), X + 100, 102); }
  const r = new THREE.CanvasTexture(c); r.colorSpace = THREE.SRGBColorSpace; r.anisotropy = 4; return r;
}
/** Caja de poderes: marco blanco gordo como el borde de las torres, esquinas doradas y, en cada cara, baldosas del color de una familia de poderes con un "?" en relieve. El punto del signo es una pelota de golf */
function gCaja(): THREE.BufferGeometry {
  const L = .64, B = .1, m = L / 2 - B / 2, in_ = L / 2 - .035, l: Pieza[] = [], q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), signo = (k: number) => { const s = new THREE.Shape(); [[-.135, .19], [.095, .19], [.135, .15], [.135, .015], [.095, -.025], [.05, -.025], [.05, -.07], [-.05, -.07], [-.05, .035], [-.01, .075], [.035, .075], [.035, .1], [-.135, .1]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelThickness: .012, bevelSize: k, bevelOffset: k > .02 ? 0 : -.006, bevelSegments: 1 }); };
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const lar = L - B * 1.6; l.push({ g: new RoundedBoxGeometry(lar, B, B, 1, .025), c: '#f6f4fd', p: [0, a * m, b * m] }, { g: new RoundedBoxGeometry(B, lar, B, 1, .025), c: '#f6f4fd', p: [a * m, 0, b * m] }, { g: new RoundedBoxGeometry(B, B, lar, 1, .025), c: '#f6f4fd', p: [a * m, b * m, 0] }); for (const c of [-1, 1]) l.push({ g: new RoundedBoxGeometry(.15, .15, .15, 1, .03), c: '#ffc21f', p: [a * (m - .005), b * (m - .005), c * (m - .005)] }); }
  // caras: x, -x, z, -z con las cuatro familias; arriba y abajo repiten dos
  const F: [string, [number, number, number]][] = [[CLASES.personal.color, [0, 0, 0]], [CLASES.dirigido.color, [0, Math.PI / 2, 0]], [CLASES.grupal.color, [0, Math.PI, 0]], [CLASES.entorno.color, [0, -Math.PI / 2, 0]], [CLASES.grupal.color, [-Math.PI / 2, 0, 0]], [CLASES.dirigido.color, [Math.PI / 2, 0, 0]]];
  for (const [col, r] of F) { q.setFromEuler(e.set(...r)); const en = (x: number, y: number, z: number): [number, number, number] => { v.set(x, y, z).applyQuaternion(q); return [v.x, v.y, v.z]; }, T = (L - B) / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) l.push({ g: new THREE.PlaneGeometry(T - .008, T - .008), c: new THREE.Color(col).lerp(new THREE.Color((i + j) % 2 ? '#ffffff' : '#000000'), (i + j) % 2 ? .13 : .07), p: en((i - 1.5) * T, (j - 1.5) * T, in_ - .015), r }); l.push({ g: new THREE.PlaneGeometry(L - B, L - B), c: new THREE.Color(col).multiplyScalar(.45), p: en(0, 0, in_ - .02), r }); l.push({ g: signo(.028), c: '#2a1f45', p: en(0, .035, in_ - .02), r }, { g: signo(.004), c: '#ffffff', p: en(0, .035, in_ + .004), r }, { g: new THREE.CircleGeometry(.08, 16), c: '#2a1f45', p: en(0, -.135, in_ + .008), r }, { g: new THREE.SphereGeometry(.058, 11, 7), c: '#ffffff', p: en(0, -.135, in_ + .016), r, s: [1, 1, .7] }); for (const [x, y] of [[0, 0], [.028, .016], [-.028, .016], [.017, -.026], [-.017, -.026], [0, .034]]) l.push({ g: new THREE.CircleGeometry(.0085, 5), c: '#c3c6d8', p: en(x, -.135 + y, in_ + .0165 + .0415 * Math.sqrt(Math.max(0, 1 - (x * x + y * y) / .058 ** 2))), r }); }
  return fundir(l, true);
}
/** Cubitos que dan vueltas alrededor de la caja, uno por familia */
const ORBITA = [CLASES.personal.color, CLASES.dirigido.color, CLASES.grupal.color, CLASES.entorno.color];
const REMOLINO = (cuerpo: string) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: U.uT }, vertexShader: 'varying vec2 vUv; varying vec3 vC; void main(){ vUv = uv; vC = vec3(1.);\n#ifdef USE_INSTANCING_COLOR\nvC = instanceColor;\n#endif\ngl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }', fragmentShader: `uniform float uT; varying vec2 vUv; varying vec3 vC; ${RUIDO} void main(){ ${cuerpo} }` });

export class Campo {
  raiz = new THREE.Group(); act = 0; centro: V3; radio: number; pilares: V3[] = []; sitios: Sitio[] = []; caja = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 };
  private bumpers: Serie<V3>; private tramps: Serie<Mundo['trampolines'][0]>; private brazos: Serie<{ a: Mundo['aspas'][0]; j: number }>; private ejes: Serie<Mundo['aspas'][0]>; private moviles: Serie<Mundo['moviles'][0]>; private helices: Serie<Mundo['ventiladores'][0]>; private aros: Serie<Mundo['portales'][0]>; private bloq: Serie<V3>; private chispas!: THREE.InstancedMesh; private oc = new THREE.Object3D(); private crece: number[]; private banderas: { g: THREE.Group; k: number; i: number; h: V3 }[] = []; private viento: Corrientes; private rk = new THREE.Color();

  /** am: cuánto decorado lleva. solo: nada alrededor (mientras se edita un mapa) */
  constructor(public lugares: Lugar[], public t: Tema, semilla: number, am?: Ambientacion, solo = false) {
    const w = new Malla(), f = new Malla(), ih: number[] = [], mk = new Malla(), az = azar(semilla * 97 + 5), sobre: Puesto[] = []; if (t.tinta) w.bisel = .15;
    for (const { m, o } of lugares) for (const p of m.polis) for (const v of p) { this.caja.x0 = Math.min(this.caja.x0, v.x + o.x); this.caja.x1 = Math.max(this.caja.x1, v.x + o.x); this.caja.z0 = Math.min(this.caja.z0, v.z + o.z); this.caja.z1 = Math.max(this.caja.z1, v.z + o.z); }
    const c = this.caja; this.centro = { x: (c.x0 + c.x1) / 2, y: 0, z: (c.z0 + c.z1) / 2 }; this.radio = Math.hypot(c.x1 - c.x0, c.z1 - c.z0) / 2;

    lugares.forEach(({ m, o }, k) => {
      const T = { ...t, ...m.datos.colores }, tapa0 = aclara(T.pared, .3), dent0 = aclara(T.pared, .06), fuera0 = T.pared, oTapa = aclara(T.obst, .25);
      const E = (x: number, y: number, z: number) => [x + o.x, y + o.y, z + o.z], H = M.ALTO_PARED, B = .06 * w.bisel;
      // piso
      for (let i = 0; i < m.piso.length; i += 9) { const P = m.datos.pisos[m.pisoDe[i / 9]], q = m.piso; agujerear(conHoyos(m), q.slice(i, i + 9), (t, h) => { f.tri(E(t[0], t[1], t[2]), E(t[3], t[4], t[5]), E(t[6], t[7], t[8]), P?.c ?? T.piso, [[k, h.x + o.x, h.z + o.z, h.y + o.y]]); const v = P?.f ? 1000 : k; ih.push(v, v, v); }); }
      // paredes biseladas que siguen hasta el vacío
      for (const p of m.paredes) {
        const n = p.ix.length; let u = 0; const V = (i: number, r: number, y: number) => { const s = r * B / M.ANCHO_PARED; return E(p.ix[i] + (p.ox[i] - p.ix[i]) * s, p.y[i] + y, p.iz[i] + (p.oz[i] - p.iz[i]) * s); }, R = M.ANCHO_PARED / B;
        for (let i = 0; i < (p.cerrada ? n : n - 1); i++) {
          const cw = p.col[i], tapa = cw ? aclara(cw, .3) : tapa0, dent = cw ? aclara(cw, .06) : dent0, fuera = cw ?? fuera0, j = (i + 1) % n, l = Math.hypot(p.ix[j] - p.ix[i], p.iz[j] - p.iz[i]), A = (y: number, cr: number) => [[k, u, y, cr], [k, u + l, y, cr]];
          const [a0, a1] = A(-.06, 1), [b0, b1] = A(H - B, 1), [c0, c1] = A(H, 2);
          w.inv(V(i, 0, -.06), V(j, 0, -.06), V(j, 0, H - B), V(i, 0, H - B), dent, [a0, a1, b1, b0]); w.inv(V(i, 0, H - B), V(j, 0, H - B), V(j, 1, H), V(i, 1, H), tapa, [b0, b1, c1, c0]);
          w.inv(V(i, 1, H), V(j, 1, H), V(j, R - 1, H), V(i, R - 1, H), tapa, [c0, c1, c1, c0]); w.inv(V(i, R - 1, H), V(j, R - 1, H), V(j, R, H - B), V(i, R, H - B), tapa, [c0, c1, c1, c0]); w.inv(V(i, R, H - B), V(j, R, H - B), V(j, R, -42), V(i, R, -42), fuera); u += l;
        }
        if (!p.cerrada) for (const [i, s] of [[0, 1], [n - 1, 0]]) { const q = [V(i, 0, -42), V(i, 0, H - B), V(i, 1, H), V(i, R - 1, H), V(i, R, H - B), V(i, R, -42)]; for (let a = 1; a < 5; a++) if (!s) w.tri(q[0], q[a], q[a + 1], p.col[Math.min(i, n - 2)] ?? fuera0, [[-1, 0, 0, 0]]); else w.tri(q[0], q[a + 1], q[a], p.col[Math.min(i, n - 2)] ?? fuera0, [[-1, 0, 0, 0]]); }
      }
      // costados sin pared, con una franja de aviso en el borde
      for (const s of m.costados) if (!s.pared) { const a = E(s.a.x, s.a.y, s.a.z), b = E(s.b.x, s.b.y, s.b.z); w.inv(a, b, [b[0], b[1] - s.h, b[2]], [a[0], a[1] - s.h, a[2]], s.w ?? fuera0); const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, nx = (b[2] - a[2]) / l * .13, nz = -(b[0] - a[0]) / l * .13; if (s.h > 5) mk.cuad([a[0], a[1] + .014, a[2]], [a[0] + nx, a[1] + .014, a[2] + nz], [b[0] + nx, b[1] + .014, b[2] + nz], [b[0], b[1] + .014, b[2]], t.mec[0]); }
      for (const b of m.cajas) if (b.piel < 0) continue; else if (b.piel) { const q = ASPECTOS[b.piel]; sobre.push({ id: q.a, v: k, x: b.x + o.x, y: b.y + o.y, z: b.z + o.z, g: b.ang, s: [b.w / q.m[0], b.h / q.m[1], b.d / q.m[2]] }); } else w.prisma(b.esq.map(q => [q[0] + o.x, q[1] + o.z]), b.y - .1 + o.y, b.y + b.h + o.y, .06, b.muro ? dent0 : T.obst, b.muro ? tapa0 : oTapa);
      // torres y adornos puestos a mano
      for (const [x, v, a, b, y, g, c, propio] of m.datos.torres ?? []) { const cl = propio ? propio : c < 3 ? t.mono[c] : c === 3 ? '#7ccb45' : c === 4 ? '#d3d0e2' : T.pared; w.cubo(x + o.x, -v + o.z, a, b, y + o.y - 42, y + o.y, cl, aclara(cl, c === 3 ? .12 : .25), .08, g * Math.PI / 180); this.ocup.push({ x: x + o.x, z: -v + o.z, r: Math.hypot(a, b) / 2 + .4 }); }
      for (const [id, x, v, y, g, s, c] of m.datos.adornos ?? []) if (ADORNOS[id]) { sobre.push({ id, v: c, x: x + o.x, y: y + o.y, z: -v + o.z, g: g * Math.PI / 180, s: [s, s, s] }); if (!ADORNOS[id].plano) this.ocup.push({ x: x + o.x, z: -v + o.z, r: ADORNOS[id].r * s }); }
      for (const [x, v, y] of m.datos.gradas ?? []) { const cl = t.mono[(k + this.pilares.length) % 3]; w.cubo(x + o.x, -v + o.z, 2.2, 2.2, y + o.y - 42, y + o.y, cl, aclara(cl, .25), .09, 0); this.pilares.push({ x: x + o.x, y: y + o.y, z: -v + o.z }); this.ocup.push({ x: x + o.x, z: -v + o.z, r: 1.5 }); }
      // baldosa de salida
      const S = m.salida, L = .42; if (!m.datos.falta?.includes('s')) mk.cuad(E(S.x - L, S.y + .012, S.z + L), E(S.x + L, S.y + .012, S.z + L), E(S.x + L, S.y + .012, S.z - L), E(S.x - L, S.y + .012, S.z - L), aclara(T.piso, .55));
      // cubos que salen de los costados de la torre
      const tramos = m.paredes.flatMap(p => p.ix.map((_, i) => ({ p, i, j: (i + 1) % p.ix.length }))).filter(q => q.p.cerrada || q.j), cant = Math.min(26, 8 + tramos.length);
      for (let q = 0, n = 0; !t.tinta && tramos.length && q < 90 && n < cant; q++) { const { p, i, j } = tramos[az() * tramos.length | 0], l = Math.hypot(p.ox[j] - p.ox[i], p.oz[j] - p.oz[i]); if (l < 1.4) continue; const e = .45 + az() * .95, r = .5 + (az() - .5) * Math.max(0, 1 - e / l), nx = -(p.oz[j] - p.oz[i]) / l, nz = (p.ox[j] - p.ox[i]) / l, x = p.ox[i] + (p.ox[j] - p.ox[i]) * r + nx * (e / 2 - .12), z = p.oz[i] + (p.oz[j] - p.oz[i]) * r + nz * (e / 2 - .12), y = Math.min(p.y[i], p.y[j]) - .5 - Math.pow(az(), 1.4) * 9;
        if (m.polis.some(P => P.some((a, g) => { const b = P[(g + 1) % P.length]; return distSeg(x + nx * e * .4, z + nz * e * .4, a.x, a.z, b.x, b.z) < e * .45; }))) continue; n++; const cl = az() < .5 ? aclara(T.pared, .1 + az() * .18) : oscurece(T.pared, az() * .16); w.cubo(x + o.x, z + o.z, e, e, y - e + o.y, y + o.y, cl, aclara(T.pared, .22), .05, Math.atan2(-nz, nx)); }
    });
    // bloques gigantes de fondo y pilares para el público
    const nT = solo ? 0 : Math.round(15 * (am?.torres ?? 1)), nG = solo ? 0 : am?.gente ?? 1;
    const libre = (x: number, z: number, r: number) => lugares.every(({ m, o }) => m.polis.every(P => !P.some((a, i) => { const b = P[(i + 1) % P.length]; return distSeg(x - o.x, z - o.z, a.x, a.z, b.x, b.z) < r; }) && !dentro(P, x - o.x, z - o.z)) && m.ventiladores.every(v => Math.hypot(v.x + o.x - x, v.z + o.z - z) > r + 1)) && this.ocup.every(q => Math.hypot(q.x - x, q.z - z) > r + q.r);
    // detrás de cada salida, y de cada tramo hasta el hoyo, está la cámara: ahí no va público que la tape
    const vistas = lugares.flatMap(({ m, o }) => { const l: { x: number; z: number; dx: number; dz: number; ancho: number }[] = []; let { x, z } = m.salida; for (let i = 0; i < 16 && suelo(m, x, z) === suelo(m, x, z); i++) { const a = haciaHoyo(m, { x, z }), dx = Math.cos(a), dz = -Math.sin(a); l.push({ x: x + o.x, z: z + o.z, dx, dz, ancho: i ? 2.6 : 4.6 }); if (m.hoyos.some(h => Math.hypot(h.x - x, h.z - z) < 2)) break; x += dx * 2; z += dz * 2; } return l; }), estorba = (x: number, z: number) => vistas.some(v => { const s = (v.x - x) * v.dx + (v.z - z) * v.dz, l = Math.abs((x - v.x) * v.dz - (z - v.z) * v.dx); return s > (v.ancho > 3 ? -3 : 1) && s < (v.ancho > 3 ? 13 : 10) && l < v.ancho; });
    lugares.forEach(({ m, o }, k) => { let n = 0; for (let q = 0; q < 160 && n < Math.round((k % 2 ? 1 : 2) * nG); q++) { const a = az() * TAU, h = q % 2 ? m.salida : m.hoyos[0], d = 6 + az() * 8, x = h.x + o.x + Math.cos(a) * d, z = h.z + o.z + Math.sin(a) * d; if (!libre(x, z, 2.7) || estorba(x, z)) continue; n++; this.ocup.push({ x, z, r: 1.5 }); const y = o.y + h.y - .4 + az() * 1.4, cl = t.mono[(k + n) % 3]; w.cubo(x, z, 2.2, 2.2, y - 42, y, cl, aclara(cl, .25), .09, 0); this.pilares.push({ x, y, z }); } });
    for (let q = 0, n = 0; q < 700 * Math.max(1, nT / 15) && n < nT; q++) { const lejos = n > 6, x = lejos ? this.centro.x + (az() - .5) * this.radio * 4.4 : c.x0 - 14 + az() * (c.x1 - c.x0 + 28), z = lejos ? this.centro.z + (az() - .5) * this.radio * 4.4 : c.z0 - 14 + az() * (c.z1 - c.z0 + 28), a = 3 + az() * (lejos ? 12 : 5), b = 3 + az() * (lejos ? 12 : 5), r = Math.hypot(a, b) / 2; if (!libre(x, z, r + 2.6)) continue; n++; this.ocup.push({ x, z, r: r + 1 }); const y = lejos ? -3 + az() * 7 : -2.5 + az() * 3, cl = t.mono[n % 3]; w.cubo(x, z, a, b, y - 44, y, cl, aclara(cl, .22), .12, 0); const F = t.fondo && Math.min(a, b) > 5 ? t.fondo[az() * t.fondo.length | 0] : ''; if (F) { const e = Math.min(1.15, Math.min(a, b) / 2 / ADORNOS[F].r); sobre.push({ id: F, v: az() * 5 | 0, x, y, z, g: Math.atan2(this.centro.x - x, this.centro.z - z), s: [e, e, e] }); } else if (nG) this.poblar(az, n, x, y, z, a, b, lejos, estorba); for (let s = 0; s < 4; s++) { const e = .8 + az() * 1.4, l = az() * 4 | 0, v = (az() - .5) * ((l % 2 ? a : b) - e); w.cubo(x + (l === 0 ? a / 2 : l === 2 ? -a / 2 : v), z + (l === 1 ? b / 2 : l === 3 ? -b / 2 : v), e, e, y - 2 - az() * 7 - e, y - 1.5 - az() * 3, cl, aclara(cl, .2)); } }

    const pared = new THREE.Mesh(w.geo(), matCancha('pared', { roughness: .5, metalness: .02 })); pared.castShadow = pared.receiveShadow = true; const gf = f.geo(); gf.setAttribute('ih', new THREE.Float32BufferAttribute(ih, 1)); const piso = new THREE.Mesh(gf, matCancha('piso', { roughness: t.oscuro ? .3 : .42, metalness: t.oscuro ? .15 : 0 })); piso.receiveShadow = true;
    const marcas = new THREE.Mesh(mk.geo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide })); marcas.receiveShadow = true; this.raiz.add(pared, piso, marcas);

    this.decorar(sobre);
    // --- mecanismos ---
    const todos = <T>(g: (m: Mundo) => T[]) => lugares.flatMap(({ m, o }, k) => g(m).map((d, i) => ({ k, i, d, o }))), mat = matColor({ roughness: .32 }), [m1, m2] = t.mec, osc = '#241b38';
    this.bumpers = new Serie(gBumper(m1, m2), mat, todos(m => m.bumpers), this.raiz); this.tramps = new Serie(gSaltador(m1, m2), mat, todos(m => m.trampolines), this.raiz);
    const eje = cil(M.R_ASPA, M.R_ASPA, 1, 14); eje.rotateZ(Math.PI / 2).translate(.5, 0, 0); this.brazos = new Serie(eje, rayado(m1, m2, 5), todos(m => m.aspas.flatMap(a => Array.from({ length: a.n }, (_, j) => ({ a, j })))), this.raiz); this.ejes = new Serie(fundir([{ g: cil(M.R_EJE, M.R_EJE + .05, .52, 20), c: osc, p: [0, .26, 0] }, { g: cil(M.R_EJE * .8, M.R_EJE, .1, 20), c: m1, p: [0, .57, 0] }, { g: new THREE.SphereGeometry(.12, 14, 10), c: '#ffffff', p: [0, .64, 0] }], true), mat, todos(m => m.aspas), this.raiz);
    this.moviles = new Serie(new RoundedBoxGeometry(1, 1, 1, 2, .06), rayado(m1, m2, 3), todos(m => m.moviles.filter(b => !b.piel)), this.raiz); for (const piel of new Set(lugares.flatMap(({ m }) => m.moviles.map(b => b.piel)))) if (piel) this.disfraz.push({ s: new Serie(geoAdorno(ASPECTOS[piel].a, 1), matColor({ roughness: .5 }), todos(m => m.moviles.filter(b => b.piel === piel)), this.raiz), m: ASPECTOS[piel].m });
    const pala: Pieza[] = []; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; pala.push({ g: new THREE.SphereGeometry(.4, 12, 8), c: i % 2 ? '#ffd76a' : '#ffb52e', p: [0, Math.sin(a) * .58, Math.cos(a) * .58], r: [-a, 0, .38], s: [.09, .62, 1.22] }); } pala.push({ g: new THREE.SphereGeometry(.2, 14, 10), c: '#ffffff', s: [.9, 1, 1] });
    this.helices = new Serie(fundir(pala, true), matColor({ roughness: .3, emissive: '#7a4a00', emissiveIntensity: .25 }), todos(m => m.ventiladores), this.raiz);
    const guardas = new Serie(fundir([{ g: new THREE.TorusGeometry(1.12, .06, 8, 36), c: '#ffffff', r: [0, Math.PI / 2, 0] }, { g: new THREE.TorusGeometry(.62, .025, 6, 30), c: '#ffffff', p: [-.16, 0, 0], r: [0, Math.PI / 2, 0] }, { g: caja(.05, 2.2, .05), c: '#ffffff', p: [-.18, 0, 0] }, { g: caja(.05, .05, 2.2), c: '#ffffff', p: [-.18, 0, 0] }, { g: cil(.13, .16, .5, 12), c: osc, p: [-.04, -1.3, 0] }, { g: new RoundedBoxGeometry(1.1, 40, 1.1, 2, .08), c: t.pared, p: [-.04, -21.5, 0] }], true), mat, todos(m => m.ventiladores), this.raiz);
    guardas.l.forEach(({ d, o }, i) => guardas.poner(i, q => { q.position.set(d.x + o.x, d.y + o.y + 1.15, d.z + o.z); q.rotation.y = rumbo(d); })); this.viento = new Corrientes(Math.max(1, guardas.l.length)); this.viento.poner(guardas.l.map(({ d, o }) => ({ ...d, x: d.x + o.x, y: d.y + o.y, z: d.z + o.z }))); this.raiz.add(this.viento.m);
    // aceleradores: flechas que corren
    const imp = new Serie(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { uT: U.uT, a: { value: new THREE.Color(m1) }, b: { value: brillo(m2 === '#ffffff' ? '#ffe04a' : m2, t.pleno ? 1.9 : 1.15) } }, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }', fragmentShader: `uniform float uT; uniform vec3 a, b; varying vec2 vUv; void main(){ vec2 p = vUv - .5; float bor = max(abs(p.x), abs(p.y)); float s = fract((p.x + abs(p.y) * .55) * 2.6 - uT * ${t.pleno ? '2.2' : '1.1'}); float q = smoothstep(.36, .4, s) * (1. - smoothstep(.74, .78, s)) * step(abs(p.y), .38) * step(abs(p.x), .43); vec3 c = mix(a * .55, b, q); c = mix(c, vec3(${t.pleno ? '1.' : '.9'}), smoothstep(.465, .47, bor)); gl_FragColor = vec4(c, 1.); }` }), todos(m => m.impulsos), this.raiz, false); imp.im.receiveShadow = false;
    imp.l.forEach(({ d, o }, i) => imp.poner(i, q => { q.position.set(d.x + o.x, d.y + o.y + .02, d.z + o.z); q.rotation.y = rumbo(d); q.scale.set(d.largo, 1, d.ancho); }));
    // portales
    const po = todos(m => m.portales), disco = new Serie(new THREE.CircleGeometry(.62, 40).rotateX(-Math.PI / 2), REMOLINO(`vec2 p = vUv * 2. - 1.; float r = length(p), a = atan(p.y, p.x), w = uT * ${t.pleno ? '1.' : '.52'}; float s = .5 + .5 * sin(a * 3. + r * 9. - w * 5.); float n = ruido(vec2(a * 2. + w, r * 5. - w * 2.)); gl_FragColor = vec4(mix(vC * .25, ${t.pleno ? 'vC * 2.6 + .25' : 'vC * 1.5 + .12'}, pow(s, 2.) * .8 + n * .3) * (1. - r * .3) + vec3(${t.pleno ? '1.6' : '.7'}) * smoothstep(.32, .0, r), 1.);`), po, this.raiz, false), tubo = new THREE.CylinderGeometry(.66, .62, 1.5, 32, 1, true).translate(0, .75, 0), luz = new Serie(tubo, REMOLINO(`float y = vUv.y; float s = .55 + .45 * sin(vUv.x * 50.27 + y * 5. - uT * ${t.pleno ? '4.' : '1.8'}); gl_FragColor = vec4(vC * ${t.pleno ? '1.9' : '1.25'}, pow(1. - y, 1.7) * (.2 + s * ${t.pleno ? '.4' : '.3'}));`), po, this.raiz, false);
    this.aros = new Serie(fundir([{ g: new THREE.TorusGeometry(.72, .1, 10, 40), c: '#ffffff', r: [Math.PI / 2, 0, 0], p: [0, .05, 0] }, ...[0, 1, 2, 3, 4, 5].map(i => ({ g: new RoundedBoxGeometry(.17, .17, .26, 2, .04), c: '#ffffff', p: [Math.cos(i * TAU / 6) * .74, .08, Math.sin(i * TAU / 6) * .74] as [number, number, number], r: [0, -i * TAU / 6, 0] as [number, number, number] }))], true), matColor({ roughness: .25 }), po, this.raiz);
    po.forEach(({ d, o }, i) => { const cl = this.rk.set(COLOR_PORTAL[d.color % 4]); for (const s of [disco, luz, this.aros]) { s.im.setColorAt(i, cl); s.poner(i, q => q.position.set(d.x + o.x, d.y + o.y + (s === disco ? .03 : 0), d.z + o.z)); } });
    // bloques "?"
    this.bloq = new Serie(gCaja(), matColor({ roughness: .3 }), todos(m => m.bloques), this.raiz); this.crece = this.bloq.l.map(() => 1); const orb = this.bloq.l.length * 4; this.chispas = new THREE.InstancedMesh(new RoundedBoxGeometry(.085, .085, .085, 1, .018), new THREE.MeshStandardMaterial({ roughness: .3 }), Math.max(1, orb)); this.chispas.count = orb; this.chispas.frustumCulled = false; for (let i = 0; i < orb; i++) this.chispas.setColorAt(i, this.rk.set(ORBITA[i % 4]).multiplyScalar(t.pleno ? 1.5 : 1)); this.raiz.add(this.chispas);
    // hoyos y banderas
    const hy = todos(conHoyos), copa = new Serie(fundir([{ g: new THREE.CylinderGeometry(M.RH, M.RH, M.PROF, 36, 1, true), c: '#ffffff', p: [0, -M.PROF / 2, 0] }, { g: new THREE.CircleGeometry(M.RH, 36), c: '#ffffff', p: [0, -M.PROF, 0], r: [-Math.PI / 2, 0, 0] }], true), matCopa(oscurece(t.piso, .1), oscurece(t.pared, .3)), hy, this.raiz, false), aro = new Serie(new THREE.RingGeometry(M.RH - .012, M.RH + .05, 56).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#e6e8ef', polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), hy, this.raiz, false);
    hy.forEach(({ d, o }, i) => { for (const s of [copa, aro]) s.poner(i, q => q.position.set(d.x + o.x, d.y + o.y + (s === aro ? .012 : 0), d.z + o.z)); });
    const filas = Math.ceil(lugares.length / 6), tx = numeros(t, lugares.length, filas), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(1.28, 0); sh.lineTo(1.02, .48); sh.lineTo(1.28, .96); sh.lineTo(0, .96); const mb = new THREE.MeshStandardMaterial({ map: tx, roughness: .5, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: .12 }), palo = fundir([{ g: new RoundedBoxGeometry(.13, 3.2, .13, 2, .04), c: '#ffffff', p: [0, 1.6, 0] }, { g: new THREE.SphereGeometry(.13, 14, 10), c: t.bandera, p: [0, 3.26, 0] }], true);
    lugares.forEach(({ m, o }, k) => conHoyos(m).forEach((h, nh) => { const uf = k % 6, vf = filas - 1 - (k / 6 | 0), g = new THREE.Group(), e = new THREE.ExtrudeGeometry(sh, { depth: .07, bevelEnabled: false }), uv = e.attributes.uv, p = e.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uf + Math.min(.995, Math.max(.005, p.getX(i) / 1.34))) / 6, (vf + Math.min(.995, Math.max(.005, p.getY(i) / .96))) / filas); const pa = new THREE.Mesh(e, mb); pa.position.set(.05, 2.16, -.035); const atras = pa.clone(); const u2 = e.clone(); for (let i = 0; i < p.count; i++) if (p.getZ(i) < .035) u2.attributes.uv.setX(i, (uf + Math.min(.995, Math.max(.005, .78 - p.getX(i) / 1.34))) / 6); atras.geometry = u2; e.dispose(); const pl = new THREE.Mesh(palo, mat); pl.castShadow = atras.castShadow = true; g.add(pl, atras); g.position.set(h.x + o.x, h.y + o.y, h.z + o.z); this.raiz.add(g); this.banderas.push({ g, k, i: nh, h }); }));
  }
  /** Un dibujo por cada adorno distinto, repetido donde haga falta */
  private decorar(l: Puesto[]) {
    const g = new Map<string, Puesto[]>(); for (const q of l) { const c = q.id + ':' + q.v % ADORNOS[q.id].v; g.set(c, [...(g.get(c) ?? []), q]); }
    for (const q of g.values()) {
      const d = ADORNOS[q[0].id], im = new THREE.InstancedMesh(geoAdorno(q[0].id, q[0].v), matColor(d.plano ? { roughness: .6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 } : { roughness: .5 }), q.length), o = this.oc; im.frustumCulled = false; im.castShadow = !d.plano && d.anima !== 'vapor' && d.anima !== 'flota'; im.receiveShadow = true;
      q.forEach((p, i) => { o.position.set(p.x, p.y, p.z); o.rotation.set(0, p.g, 0); o.scale.set(...p.s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); this.raiz.add(im); if (d.anima) this.vivos.push({ im, l: q, a: d.anima });
    }
  }
  private vivos: { im: THREE.InstancedMesh; l: Puesto[]; a: string }[] = []; private disfraz: { s: Serie<Mundo['moviles'][0]>; m: [number, number, number] }[] = [];
  private animar(t: number) {
    for (const { im, l, a } of this.vivos) { l.forEach((p, i) => { const o = this.oc; o.position.set(p.x, p.y, p.z); o.rotation.set(0, p.g, 0); let e = p.s[0]; if (a === 'vapor') { const q = (t * .16 + i * .37) % 1; o.position.y += q * 5 * e; o.position.x += Math.sin(q * 3 + i) * .7 * e; o.rotation.y += q * 1.5; e *= Math.sin(Math.min(1, q * 1.15) * Math.PI) * 1.15 + .001; } else if (a === 'flota') { o.position.y += Math.sin(t * .6 + i * 2) * .35; o.position.x += Math.sin(t * .11 + i * 1.7) * 1.2; } else o.rotation.z = t * .25; o.scale.setScalar(e); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true; }
  }
  /** Cuánto se levantó cada bandera de su hoyo: se las puede llevar un ovni */ alza: number[] = [];
  private ocup: { x: number; z: number; r: number }[] = [];
  /** Lugares para la gente en una isla: separados, lejos del borde y sin tapar ninguna salida */
  private poblar(az: () => number, isla: number, x: number, y: number, z: number, a: number, b: number, lejos: boolean, estorba: (x: number, z: number) => boolean) {
    const l: Sitio[] = [], max = Math.min(5, 1 + (a * b / 9 | 0)); for (let i = 0; i < 40 && l.length < max; i++) { const u = x + (az() - .5) * (a - 1.9), v = z + (az() - .5) * (b - 1.9); if (estorba(u, v) || l.some(q => Math.hypot(q.x - u, q.z - v) < 2.1)) continue; l.push({ x: u, y, z: v, isla, lejos }); } this.sitios.push(...l);
  }
  poner(k: number) { this.act = k; const o = this.lugares[k].o; this.raiz.position.set(-o.x, -o.y, -o.z); U.uHoyo.value = k; }
  off(k: number): V3 { return this.lugares[k].o; }
  golpeBumper(i: number) { this.bumpers.golpe(this.act, i); } golpeTrampolin(i: number) { this.tramps.golpe(this.act, i); } pulsoPortal(i: number) { this.aros.golpe(this.act, i); }

  /** tj: reloj del hoyo en juego. cerca: distancia de la pelota más próxima al hoyo */
  actualizar(dt: number, reloj: number, tj: number, bloques: { vuelve: number }[], cerca: number[], ojo: THREE.Vector3) {
    const baja = (s: Serie<unknown>, v = 3) => { for (let i = 0; i < s.pulso.length; i++) if (s.pulso[i] > 0) s.pulso[i] = Math.max(0, s.pulso[i] - dt * v); }, T = (k: number) => k === this.act ? tj : reloj; baja(this.bumpers); baja(this.tramps, 2.2); baja(this.aros, 2);
    this.bumpers.l.forEach(({ d, o }, i) => { const p = this.bumpers.pulso[i], e = Math.sin(p * 14) * p * .16; this.bumpers.poner(i, q => { q.position.set(d.x + o.x, d.y + o.y, d.z + o.z); q.scale.set(1 + p * .22 + e, 1 - e, 1 + p * .22 + e); }); this.bumpers.im.setColorAt(i, this.rk.setScalar(1 + p * 3)); }); if (this.bumpers.im.instanceColor) this.bumpers.im.instanceColor.needsUpdate = true;
    this.tramps.l.forEach(({ d, o }, i) => { const p = this.tramps.pulso[i]; this.tramps.poner(i, q => { q.position.set(d.x + o.x, d.y + o.y, d.z + o.z); q.scale.set(1 + p * .1, 1 + Math.max(0, Math.sin(p * 10)) * p * 5, 1 + p * .1); }); });
    this.aros.l.forEach(({ d, o }, i) => { const p = this.aros.pulso[i]; this.aros.poner(i, q => { q.position.set(d.x + o.x, d.y + o.y, d.z + o.z); q.rotation.y = reloj * .7 * (d.color % 2 ? 1 : -1); q.scale.setScalar(1 + p * .25); }); });
    this.brazos.l.forEach(({ k, d: { a, j }, o }, i) => this.brazos.poner(i, q => { q.position.set(a.x + o.x, a.y + o.y + M.ALTO_ASPA, a.z + o.z); q.rotation.y = a.fase + a.w * T(k) + j * TAU / a.n; q.scale.set(a.largo + M.R_ASPA * .5, 1, 1); }));
    this.ejes.l.forEach(({ k, d, o }, i) => this.ejes.poner(i, q => { q.position.set(d.x + o.x, d.y + o.y, d.z + o.z); q.rotation.y = d.w * T(k); }));
    this.moviles.l.forEach(({ k, d, o }, i) => { const p = posMovil(d, T(k)); this.moviles.poner(i, q => { q.position.set(p.x + o.x, d.y + o.y + d.h / 2 + .01, p.z + o.z); q.rotation.y = d.ang; q.scale.set(d.w, d.h, d.d); }); }); this.animar(reloj);
    for (const { s, m } of this.disfraz) s.l.forEach(({ k, d, o }, i) => { const p = posMovil(d, T(k)); s.poner(i, q => { q.position.set(p.x + o.x, d.y + o.y + .01, p.z + o.z); q.rotation.y = d.ang; q.scale.set(d.w / m[0], d.h / m[1], d.d / m[2]); }); });
    this.helices.l.forEach(({ d, o }, i) => this.helices.poner(i, q => { q.position.set(d.x + o.x, d.y + o.y + 1.15, d.z + o.z); q.rotation.set(reloj * -(5 + d.fuerza), rumbo(d), 0, 'YXZ'); }));
    this.bloq.l.forEach(({ k, i: j, d, o }, i) => { const roto = k === this.act && bloques[j]?.vuelve > 0; this.crece[i] += ((roto ? 0 : 1) - this.crece[i]) * Math.min(1, dt * (roto ? 18 : 5)); const e = this.crece[i]; this.bloq.poner(i, q => { q.position.set(d.x + o.x, d.y + o.y + .56 + Math.sin(reloj * 2 + i * 1.3) * .07, d.z + o.z); q.rotation.set(Math.sin(reloj * .9 + i) * .12, reloj * .8 + i + (1 - e) * 6, 0); q.scale.setScalar(Math.max(.001, e)); });
      for (let n = 0; n < 4; n++) { const a = reloj * -1.5 + i + n * TAU / 4, c = this.oc; c.position.set(d.x + o.x + Math.cos(a) * .56, d.y + o.y + .56 + Math.sin(reloj * 2.3 + n * 1.7 + i) * .2, d.z + o.z + Math.sin(a) * .56); c.rotation.set(reloj * 1.7 + n, a, 0); c.scale.setScalar(Math.max(.001, e)); c.updateMatrix(); this.chispas.setMatrixAt(i * 4 + n, c.matrix); } }); this.chispas.instanceMatrix.needsUpdate = true;
    this.banderas.forEach(({ g, k, i, h }) => { const { o } = this.lugares[k], y = h.y + o.y + (k === this.act ? Math.max(0, 1 - (cerca[i] ?? 9) / 2.6) * 2.4 : 0) + (i ? 0 : this.alza[k] ?? 0); g.position.y += (y - g.position.y) * Math.min(1, dt * 6); const a = Math.atan2(ojo.x - h.x - o.x - this.raiz.position.x, ojo.z - h.z - o.z - this.raiz.position.z); g.rotation.y = a + Math.sin(reloj * 1.7 + k) * .16; });
  }
  soltar() { soltar(this.raiz); }
}
/** El piso se dibuja con el hoyo recortado, pero cada triángulo sabe recortar uno solo: si toca dos, se parte */
const conHoyos = (m: Mundo) => m.datos.falta?.includes('h') ? [] : m.hoyos;
function agujerear(H: V3[], t: number[], f: (t: number[], h: V3) => void, n = 0) {
  const toca = (h: V3) => { if (dentro([0, 3, 6].map(i => ({ x: t[i], y: 0, z: t[i + 2] })), h.x, h.z)) return true; return [0, 3, 6].some(i => { const j = (i + 3) % 9; return distSeg(h.x, h.z, t[i], t[i + 2], t[j], t[j + 2]) < M.RH + .06; }); }, l = H.length > 1 ? H.filter(toca) : H; if (l.length < 2 || n > 14) { f(t, l[0] ?? H[0] ?? { x: 1e5, y: 1e5, z: 1e5 }); return; }
  let e = 0, L = 0; for (const i of [0, 3, 6]) { const j = (i + 3) % 9, d = Math.hypot(t[j] - t[i], t[j + 2] - t[i + 2]); if (d > L) { L = d; e = i; } } const a = e, b = (e + 3) % 9, c = (e + 6) % 9, P = (i: number) => t.slice(i, i + 3), mm = [0, 1, 2].map(q => (t[a + q] + t[b + q]) / 2); agujerear(H, [...P(a), ...mm, ...P(c)], f, n + 1); agujerear(H, [...mm, ...P(b), ...P(c)], f, n + 1);
}
const dentro = (P: V3[], x: number, z: number) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i].z > z) !== (P[j].z > z) && x < (P[j].x - P[i].x) * (z - P[i].z) / (P[j].z - P[i].z) + P[i].x) r = !r; return r; };

/** Botón de pinball: base clara, faldón grueso de color y tapa casi plana con un aro fino. Más bajo que una pelota */
export const gBumper = (a: string, b: string) => { const R = M.R_BUMPER, H = M.ALTO_BUMPER, V = (l: number[][]) => new THREE.LatheGeometry(l.map(([x, y]) => new THREE.Vector2(x, y)), 40); return fundir([
  { g: V([[R * 1.06, 0], [R * 1.06, .045], [R * 1.02, .065], [R * .86, .07]]), c: b }, { g: cil(R * .8, R * .84, .08, 36), c: b, p: [0, .1, 0] },
  { g: V([[R * .78, H * .36], [R * .94, H * .38], [R, H * .5], [R, H * .68], [R * .95, H * .84], [R * .86, H * .92]]), c: new THREE.Color(a).multiplyScalar(.78) },
  { g: V([[R * .87, H * .91], [R * .8, H * .97], [R * .72, H * .97]]), c: b }, { g: V([[R * .73, H * .96], [R * .6, H], [.001, H]]), c: a }], true); };
/** Placa cuadrada con el dibujo de un resorte. No señala para ningún lado: la pelota salta para donde venía */
const gSaltador = (a: string, b: string) => { const l: THREE.Vector3[] = []; for (let i = 0; i <= 60; i++) { const q = i / 60, f = q * TAU * 2.6 + .4; l.push(new THREE.Vector3(Math.cos(f) * .46, 0, -.2 + q * .36 + Math.sin(f) * .23)); }
  return fundir([{ g: new RoundedBoxGeometry(1.6, .07, 1.6, 2, .03), c: b, p: [0, .035, 0] }, { g: new RoundedBoxGeometry(1.52, .07, 1.52, 2, .03), c: new THREE.Color(a).multiplyScalar(.7), p: [0, .07, 0] }, { g: new RoundedBoxGeometry(1.44, .05, 1.44, 2, .02), c: b, p: [0, .1, 0] }, { g: new RoundedBoxGeometry(1.32, .05, 1.32, 2, .02), c: a, p: [0, .112, 0] }, { g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l), 90, .026, 6), c: b, p: [0, .14, 0] }], true); };
/** Paredes del hoyo: del color de la cancha en el borde y cada vez más oscuras hacia el fondo, para que se note lo hondo */
function matCopa(a: THREE.Color, b: THREE.Color): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .85 }); m.onBeforeCompile = s => { s.uniforms.ca = { value: a }; s.uniforms.cb = { value: b }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = -position.y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 ca, cb; varying float vH;').replace('#include <color_fragment>', `#include <color_fragment>\nfloat h = clamp( vH / ${M.PROF.toFixed(3)}, 0., 1. ); diffuseColor.rgb = mix( ca, cb, smoothstep( 0., .35, h ) ) * mix( .85, .3, h ) * ( 1. - .18 * step( .5, fract( vH * 3.4 ) ) );`); }; m.customProgramCacheKey = () => 'copa'; return m;
}

/** Franjas de color a lo largo de x, calculadas en el shader para que no se deformen */
function rayado(a: string, b: string, n: number): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ roughness: .32 }); m.onBeforeCompile = s => { s.uniforms.ca = { value: new THREE.Color(a) }; s.uniforms.cb = { value: new THREE.Color(b) }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 ca, cb; varying vec3 vL;').replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb = mix( ca, cb, step( .5, fract( ${n === 5 ? 'vL.x * 2.5' : '( vL.x + vL.y * .35 + .5 ) * 1.5'} + .25 ) ) );`); }; m.customProgramCacheKey = () => 'rayado' + n; return m;
}
