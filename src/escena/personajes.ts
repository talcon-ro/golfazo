import * as THREE from 'three';
import type { V3 } from '../tipos';
import { azar, bola, brillo, caja, cil, clamp, cono, fundir, giro, matColor, soltar, TAU, type Pieza } from './util';

export type Animo = 'quieto' | 'festejo' | 'emocion' | 'lamento';

/* ------------------------------------------------------------------
   Los Macetas (gente-maceta con pelo de planta) y los carpinchos, uno
   parado arriba del otro sobre pilares. Cada parte del cuerpo es una
   sola malla instanciada: todo el público son pocas llamadas de dibujo.
   ------------------------------------------------------------------ */
const ojos = (y: number, z: number, d: number, r = .05): Pieza[] => [-1, 1].flatMap(s => [{ g: bola(r), c: '#1c1626', p: [s * d, y, z] as [number, number, number], s: [1, 1.25, .6] as [number, number, number] }, { g: bola(r * .38, 0), c: '#ffffff', p: [s * d + r * .3, y + r * .55, z + r * .5] as [number, number, number] }]);

const PARTES = {
  maceta: () => fundir([
    { g: cil(.36, .25, .5, 12), c: '#ffffff', p: [0, .25, 0] }, { g: cil(.42, .42, .14, 12), c: '#f1e6da', p: [0, .55, 0] }, { g: cil(.36, .36, .02, 12), c: '#6b4630', p: [0, .625, 0] },
    ...ojos(.35, .315, .12), { g: new THREE.TorusGeometry(.07, .018, 4, 8, Math.PI), c: '#1c1626', p: [0, .26, .3], r: [0, 0, Math.PI] }, ...[-1, 1].map(s => ({ g: bola(.045, 0), c: '#ff9c9c', p: [s * .2, .27, .265] as [number, number, number], s: [1, .7, .4] as [number, number, number] }))]),
  brazo: () => fundir([{ g: cil(.05, .05, .26, 6), c: '#ffffff', p: [0, -.13, 0] }, { g: bola(.085, 0), c: '#ffffff', p: [0, -.29, 0] }]),
  pierna: () => fundir([{ g: cil(.06, .06, .16, 6), c: '#ffffff', p: [0, -.08, 0] }, { g: caja(.14, .07, .21), c: '#ffffff', p: [0, -.17, .035] }]),
  flor: () => fundir([{ g: cil(.03, .04, .34, 5), c: '#2f9e55', p: [0, .17, 0] }, ...Array.from({ length: 6 }, (_, i) => ({ g: bola(.12, 0), c: '#ff7fb5', p: [Math.cos(i * TAU / 6) * .16, .4, Math.sin(i * TAU / 6) * .16] as [number, number, number], s: [1, .5, 1] as [number, number, number] })), { g: bola(.11), c: '#ffd23f', p: [0, .42, 0] }, { g: bola(.1, 0), c: '#38b468', p: [.13, .08, 0], s: [1.5, .4, .8] }, { g: bola(.1, 0), c: '#38b468', p: [-.13, .12, 0], s: [1.5, .4, .8] }]),
  cactus: () => fundir([{ g: cil(.15, .17, .36, 8), c: '#2faa66', p: [0, .18, 0] }, { g: bola(.15), c: '#2faa66', p: [0, .36, 0] }, { g: cil(.055, .055, .16, 6), c: '#3cc079', p: [.2, .2, 0], r: [0, 0, 1.2] }, { g: cil(.055, .06, .18, 6), c: '#3cc079', p: [.27, .3, 0] }, { g: bola(.075, 0), c: '#ff6f9f', p: [0, .52, 0] }]),
  helecho: () => fundir([...Array.from({ length: 7 }, (_, i) => ({ g: cono(.09, .52, 4), c: i % 2 ? '#7bd13f' : '#4cb944', p: [Math.cos(i * TAU / 7) * .15, .22, Math.sin(i * TAU / 7) * .15] as [number, number, number], r: [Math.sin(i * TAU / 7) * .62, 0, -Math.cos(i * TAU / 7) * .62] as [number, number, number] })), { g: cono(.1, .56, 4), c: '#7bd13f', p: [0, .28, 0] }]),
  carpincho: () => fundir([{ g: bola(.4), c: '#ffffff', p: [0, 0, -.05], s: [.82, .8, 1.3] }, { g: bola(.3), c: '#efe0cf', p: [0, -.08, -.02], s: [.85, .75, 1.35] }]),
  cabeza: () => fundir([
    { g: bola(.25), c: '#ffffff', p: [0, .04, .08], s: [.9, .95, 1.1] }, { g: caja(.31, .24, .3), c: '#ffffff', p: [0, -.01, .32] }, { g: caja(.25, .1, .04), c: '#5a3d33', p: [0, .06, .475] }, ...ojos(.14, .27, .17, .042),
    ...[-1, 1].map(s => ({ g: bola(.075, 0), c: '#c79a78', p: [s * .16, .26, -.02] as [number, number, number] })), { g: bola(.13), c: '#ff9420', p: [0, .4, .06] }, { g: bola(.06, 0), c: '#35a853', p: [.04, .53, .06], s: [1.4, .4, .8] }]),
  pata: () => fundir([{ g: cil(.085, .075, .26, 6), c: '#d9bda4', p: [0, -.12, 0] }])
};
type Parte = keyof typeof PARTES;

interface Bicho { esp: 'maceta' | 'carpincho'; pelo: Parte | null; nivel: number; f: number; animo: Animo; t: number; dura: number }
interface Pila { x: number; y: number; z: number; yaw: number; esc: number; f: number; l: Bicho[] }

export class Publico {
  g = new THREE.Group();
  private pilas: Pila[] = []; private mallas = new Map<Parte, THREE.InstancedMesh>();
  private base = new THREE.Matrix4(); private loc = new THREE.Matrix4(); private cab = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private a = new THREE.Vector3(); private b = new THREE.Vector3(); private w = new THREE.Vector3();

  constructor(lugares: V3[], semilla: number) {
    const az = azar(semilla * 311 + 7), COL_M = ['#ff6a3d', '#3aa0ff', '#ffc21f', '#b86bff', '#ff6fa8', '#23c9b4'], COL_C = ['#b8794a', '#cc9060', '#9c6240'];
    lugares.forEach((p, k) => { const n = 3 + (az() * 3 | 0), l: Bicho[] = []; for (let j = 0; j < n; j++) { const esp = (k + j) % 3 === 1 ? 'carpincho' : 'maceta'; l.push({ esp, pelo: esp === 'maceta' && j === n - 1 ? (['flor', 'cactus', 'helecho'] as Parte[])[k % 3] : null, nivel: j, f: az() * 10, animo: 'quieto', t: 0, dura: 0 }); } this.pilas.push({ ...p, yaw: 0, esc: 1.25 + az() * .5, f: az() * 10, l }); });
    const cuantos: Partial<Record<Parte, number>> = {}, sumar = (p: Parte, q: number) => cuantos[p] = (cuantos[p] || 0) + q, todos = this.pilas.flatMap(p => p.l);
    for (const b of todos) if (b.esp === 'maceta') { sumar('maceta', 1); sumar('brazo', 2); sumar('pierna', 2); if (b.pelo) sumar(b.pelo, 1); } else { sumar('carpincho', 1); sumar('cabeza', 1); sumar('pata', 4); }
    const mat = matColor({ roughness: .6 });
    for (const [p, q] of Object.entries(cuantos) as [Parte, number][]) { const im = new THREE.InstancedMesh(PARTES[p](), mat, q); im.frustumCulled = false; im.castShadow = true; this.g.add(im); this.mallas.set(p, im); }
    const ind: Record<string, number> = {}, col = new THREE.Color(), poner = (p: Parte, c2: string) => { this.mallas.get(p)!.setColorAt(ind[p] = (ind[p] ?? -1) + 1, col.set(c2)); };
    todos.forEach((b, i) => { if (b.esp === 'maceta') { const c2 = COL_M[(i * 5 + semilla) % COL_M.length]; poner('maceta', c2); poner('brazo', c2); poner('brazo', c2); poner('pierna', '#4a3340'); poner('pierna', '#4a3340'); if (b.pelo) poner(b.pelo, '#ffffff'); } else { const c2 = COL_C[(i + semilla) % 3]; poner('carpincho', c2); poner('cabeza', c2); for (let q = 0; q < 4; q++) poner('pata', c2); } });
  }

  /** Reaccionan los que están cerca de un punto; la ola sube por cada pila */
  reaccionar(animo: Animo, dura: number, parte = 1, en?: V3) { for (const p of this.pilas) if ((!en || Math.hypot(p.x - en.x, p.z - en.z) < 22) && Math.random() < parte) for (const b of p.l) if (!(b.animo === 'festejo' && animo !== 'festejo' && b.t < b.dura)) { b.animo = animo; b.t = -b.nivel * .13; b.dura = dura; } }

  /** La ola de la tribuna: arranca de un lado y va pasando de pila en pila */
  ola() { const xs = this.pilas.map(p => p.x), a = Math.min(...xs), L = Math.max(1, Math.max(...xs) - a); for (const p of this.pilas) for (const b of p.l) { b.animo = 'festejo'; b.t = -(p.x - a) / L * 2.6 - b.nivel * .08; b.dura = 1.3; } }
  /** Dónde está cada pila, para poder tocarla */
  get lugares(): V3[] { return this.pilas.map(p => ({ x: p.x, y: p.y + 1.6 * p.esc, z: p.z })); }
  private poner(p: Parte, i: Record<string, number>, padre: THREE.Matrix4, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s = 1) {
    this.loc.compose(this.a.set(x, y, z), this.q.setFromEuler(this.e.set(rx, ry, rz)), this.b.set(s, s, s)).premultiply(padre); this.mallas.get(p)!.setMatrixAt(i[p] = (i[p] ?? -1) + 1, this.loc);
  }

  actualizar(dt: number, reloj: number, foco: V3) {
    const i: Record<string, number> = {}, S = Math.sin, abs = Math.abs;
    for (const P of this.pilas) {
      P.yaw = giro(P.yaw, Math.atan2(foco.x - P.x, foco.z - P.z), Math.min(1, dt * 1.8)); const w = this.w.set(P.x, P.y, P.z); let inc = 0;
      for (const b of P.l) {
        b.t += dt; if (b.animo !== 'quieto' && b.t > b.dura) { b.animo = 'quieto'; b.t = 0; }
        const an = b.t < 0 ? 'quieto' : b.animo, t = reloj + b.f, k = b.t, ent = clamp(k * 4, 0, 1) * clamp((b.dura - k) * 4, 0, 1);
        inc += S(reloj * 1.1 + P.f + b.nivel * .55) * .035; let salto = 0, yaw = P.yaw + S(t * .5) * .12, rx = 0, rz = inc, br = .35 + S(t * 1.7) * .1, br2 = br, pi = 0, pelo = S(t * 1.6) * .09, cx = S(t * .9) * .08, sq = 1 + S(t * 2.2) * .02;
        if (an === 'festejo') { const q = k * 8; salto = abs(S(q)) * .5 * ent; yaw += S(q * .5) * .5; br = 2.75 + S(q * 2) * .35; br2 = 2.75 - S(q * 2) * .35; pi = S(q) * .7; pelo = S(q * 2) * .3; cx = -.3 + S(q) * .2; sq = 1 + S(q * 2) * .08; }
        else if (an === 'emocion') { const q = k * 7.5; salto = abs(S(q)) * .28 * ent; br = br2 = .35 + 2.2 * ent; pi = S(q) * .35; pelo = S(q * 2) * .2; cx = -.25 * ent; }
        else if (an === 'lamento') { rx = .14 * ent; br = br2 = .1; cx = .5 * ent; rz += S(k * 5) * .05 * ent; yaw += S(k * 4.5) * .28 * ent; pelo = .45 * ent; sq = 1 - .1 * ent; }
        const e = P.esc, up = this.a.set(-S(rz) * Math.cos(yaw), Math.cos(rz), S(rz) * S(yaw)); w.addScaledVector(up, salto * e); const wx = w.x, wy = w.y, wz = w.z; let alto: number;
        if (b.esp === 'maceta') {
          const B = this.base.compose(this.a.set(wx, wy + .2 * e, wz), this.q.setFromEuler(this.e.set(rx, yaw, rz, 'YXZ')), this.b.set(e / sq, e * sq, e / sq)); this.e.order = 'XYZ'; alto = .2 + .64 * sq;
          this.poner('maceta', i, B, 0, 0, 0); this.poner('brazo', i, B, .37, .4, 0, 0, 0, br); this.poner('brazo', i, B, -.37, .4, 0, 0, 0, -br2);
          this.poner('pierna', i, B, .12, .01, 0, pi); this.poner('pierna', i, B, -.12, .01, 0, -pi); if (b.pelo) this.poner(b.pelo, i, B, 0, .62, 0, an === 'lamento' ? pelo : 0, 0, an === 'lamento' ? 0 : pelo);
        } else {
          const B = this.base.compose(this.a.set(wx, wy + .5 * e, wz), this.q.setFromEuler(this.e.set(rx * .3, yaw, rz, 'YXZ')), this.b.set(e, e, e)); this.e.order = 'XYZ'; alto = .82;
          this.poner('carpincho', i, B, 0, 0, 0, 0, 0, 0, sq); this.poner('cabeza', i, this.cab.copy(B), 0, .1, .5, cx, S(t * .7) * .16, 0);
          for (const [px, pz, s] of [[.2, .28, 1], [-.2, .28, -1], [.2, -.32, -1], [-.2, -.32, 1]]) this.poner('pata', i, B, px, -.2, pz, pi * s);
        }
        w.set(wx - S(rz) * Math.cos(yaw) * alto * e, wy + Math.cos(rz) * alto * e, wz + S(rz) * S(yaw) * alto * e);
      }
    }
    for (const im of this.mallas.values()) im.instanceMatrix.needsUpdate = true;
  }
  soltar() { soltar(this.g); }
}

/* ------------------------------------------------------------------
   La Serpentina: tira de faroles de papel que vuela haciendo rulos, con
   bonete, aletas de abanico y un espantasuegras que se desenrolla.
   ------------------------------------------------------------------ */
const ojosFarol = (): Pieza[] => [-1, 1].flatMap(s => [{ g: new THREE.SphereGeometry(.36, 16, 12), c: '#ffffff', p: [.42, .62, s * .52] as [number, number, number] }, { g: new THREE.SphereGeometry(.17, 12, 10), c: '#17131f', p: [.7, .68, s * .56] as [number, number, number] }, { g: new THREE.SphereGeometry(.06, 8, 6), c: '#ffffff', p: [.84, .76, s * .52] as [number, number, number] }]);
const farolito = (c: string, c2: string) => { const l: Pieza[] = []; for (let i = 0; i < 5; i++) { const r = [.7, .98, 1.08, .98, .7][i]; l.push({ g: new THREE.TorusGeometry(r * .82, .2, 8, 20), c: i % 2 ? c2 : c, p: [(i - 2) * .27, 0, 0], r: [0, Math.PI / 2, 0] }); } l.push({ g: cil(.8, .8, 1.3, 16), c, p: [0, 0, 0], r: [0, 0, Math.PI / 2] }); return fundir(l, true); };
const aleta = (c: string, c2: string) => { const l: Pieza[] = []; for (let i = 0; i < 5; i++) { const a = -.7 + i * .35; l.push({ g: caja(.3, .05, 1.5), c: i % 2 ? c2 : c, p: [Math.sin(a) * .85, 0, Math.cos(a) * .85], r: [0, a, 0] }); } return fundir(l); };

export class Serpentina {
  g = new THREE.Group(); private cuerpo: THREE.InstancedMesh; private alas: THREE.InstancedMesh; private cabeza: THREE.Group; private lengua: THREE.Mesh; private d = 0; private prisa = 1; private N = 15;
  private o = new THREE.Object3D(); private p = new THREE.Vector3(); private q = new THREE.Vector3(); private m = new THREE.Matrix4(); private ej = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  constructor(private c: V3, private rx: number, private rz: number, [a, b, ac]: [string, string, string]) {
    const mat = matColor({ roughness: .4 }); this.cuerpo = new THREE.InstancedMesh(farolito('#ffffff', '#d8d8e4'), mat, this.N); this.alas = new THREE.InstancedMesh(aleta(ac, '#ffffff'), mat, this.N); this.cuerpo.frustumCulled = this.alas.frustumCulled = false;
    this.cols = [a, b]; const k = new THREE.Color(); for (let i = 0; i < this.N; i++) this.cuerpo.setColorAt(i, k.set(i % 2 ? b : a));
    const cab = new THREE.Mesh(fundir([{ g: new THREE.SphereGeometry(1.25, 24, 18), c: a, s: [1.1, .95, 1] }, { g: new THREE.TorusGeometry(1.18, .13, 8, 28), c: b, p: [-.5, 0, 0], r: [0, Math.PI / 2, 0] }, ...ojosFarol().map(q => ({ ...q, p: [q.p![0] + .5, q.p![1], q.p![2]] as [number, number, number] })), { g: new THREE.TorusGeometry(.42, .08, 8, 16, Math.PI), c: '#17131f', p: [1.18, -.28, 0], r: [0, Math.PI / 2, Math.PI] }, ...[0, 1, 2, 3].map(i => ({ g: cil(.6 - i * .15, .6 - (i - 1) * .15 - (i ? 0 : .02), .36, 14), c: i % 2 ? '#ffffff' : ac, p: [-.1 - i * .07, 1.25 + i * .35, 0] as [number, number, number], r: [0, 0, .2] as [number, number, number] })), { g: new THREE.SphereGeometry(.2, 12, 10), c: '#ffffff', p: [-.4, 2.62, 0] }], true), mat);
    this.lengua = new THREE.Mesh(fundir([0, 1, 2, 3, 4, 5].map(i => ({ g: cil(.17, .17, .17, 10), c: i % 2 ? '#ffffff' : ac, p: [i / 6 + .08, 0, 0] as [number, number, number], r: [0, 0, Math.PI / 2] as [number, number, number] })), true), mat); this.lengua.position.set(1.3, -.42, 0);
    this.cabeza = new THREE.Group(); this.cabeza.add(cab, this.lengua); this.g.add(this.cuerpo, this.alas, this.cabeza); void brillo;
  }
  private cols: [string, string];
  private camino(d: number, v: THREE.Vector3) { const L = Math.max(this.rx, this.rz), a = d / L, r = Math.sin(a * 5) * 3.6; return v.set(this.c.x + Math.cos(a) * (this.rx + r), this.c.y + 10 + Math.cos(a * 5) * 3.6 + Math.sin(a * 2) * 3, this.c.z + Math.sin(a) * (this.rz + r)); }
  private marco(d: number, giroX = 0) { const [x, y, z] = this.ej; this.camino(d, this.p); x.copy(this.camino(d + .3, this.q)).sub(this.p).normalize(); z.set(-x.z, 0, x.x).normalize(); y.crossVectors(z, x).normalize(); z.crossVectors(x, y); if (giroX) { const c = Math.cos(giroX), s = Math.sin(giroX), yy = y.clone(); y.multiplyScalar(c).addScaledVector(z, s); z.multiplyScalar(c).addScaledVector(yy, -s); } return this.m.makeBasis(x, y, z).setPosition(this.p); }
  apurar(k = 4) { this.prisa = k; }
  /** segundos de arcoíris */ loca = 0; private kc = new THREE.Color();
  /** Posiciones de la cabeza y algunos faroles, para poder tocarla */
  get puntos(): V3[] { return [0, 4, 8, 12].map(i => { const p = this.camino(this.d - (i ? 2.1 + i * 1.62 : 0), new THREE.Vector3()); return { x: p.x, y: p.y + this.g.position.y, z: p.z }; }); }
  actualizar(dt: number, t: number) {
    if (this.loca > 0) { this.loca -= dt; this.prisa = Math.max(this.prisa, 3.2); for (let i = 0; i < this.N; i++) this.cuerpo.setColorAt(i, this.loca > 0 ? this.kc.setHSL((i / this.N + t * .7) % 1, .95, .55) : this.kc.set(this.cols[i % 2])); this.cuerpo.instanceColor!.needsUpdate = true; }
    this.prisa += (1 - this.prisa) * Math.min(1, dt * .8); this.d += dt * 6.5 * this.prisa;
    for (let i = 0; i < this.N; i++) { const e = 1 - i / this.N * .62, d = this.d - 2.1 - i * 1.62; this.marco(d, Math.sin(t * 2 - i * .5) * .22); this.o.matrix.copy(this.m).scale(this.q.set(e, e, e)); this.cuerpo.setMatrixAt(i, this.o.matrix); const l = i % 2 ? 1 : -1, b = Math.sin(t * 5 - i * .7) * .55; this.m.multiply(this.o.matrix.makeRotationX(l > 0 ? -b : Math.PI + b)); this.o.matrix.copy(this.m).scale(this.q.set(e * .8, e * .8, e * .8)); this.alas.setMatrixAt(i, this.o.matrix); }
    this.cuerpo.instanceMatrix.needsUpdate = this.alas.instanceMatrix.needsUpdate = true; this.marco(this.d, Math.sin(t * 2) * .15); this.m.decompose(this.cabeza.position, this.cabeza.quaternion, this.cabeza.scale); const k = Math.pow(Math.max(0, Math.sin(t * 1.4)), 3); this.lengua.scale.set(.35 + k * 2.8, 1, 1);
  }
  soltar() { soltar(this.g); }
}
