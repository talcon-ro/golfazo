import * as THREE from 'three';
import type { Mundo } from '../mundo';
import type { V3 } from '../tipos';
import type { Tema } from './temas';
import { azar, bola, caja, cil, clamp, cono, fundir, geo, giro, matColor, soltar, TAU, type Pieza } from './util';
import { islote } from './isla';

export type Animo = 'quieto' | 'festejo' | 'emocion' | 'lamento';

/* ------------------------------------------------------------------
   Los Macetas (gente-maceta con pelo de planta) y los carpinchos.
   Cada parte del cuerpo es una sola malla instanciada: todo el público
   son unas pocas llamadas de dibujo.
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

interface Bicho { esp: 'maceta' | 'carpincho'; pelo: Parte; x: number; y: number; z: number; yaw: number; esc: number; f: number; animo: Animo; t: number; dura: number }

export class Publico {
  g = new THREE.Group();
  private bichos: Bicho[] = []; private mallas = new Map<Parte, THREE.InstancedMesh>(); private islas: { o: THREE.Object3D; r: number }[] = [];
  private base = new THREE.Matrix4(); private loc = new THREE.Matrix4(); private cab = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private a = new THREE.Vector3(); private b = new THREE.Vector3();

  constructor(m: Mundo, t: Tema, semilla: number) {
    const az = azar(semilla * 311 + 7), c = m.caja, largo = c.z1 - c.z0, n = Math.max(2, Math.min(4, Math.round(largo / 9)));
    const COL_M = ['#e8734a', '#5aa9e6', '#f2b134', '#c77dff', '#ff8fab', '#4ecdc4'], COL_C = ['#b07a52', '#c08a5c', '#9a6644'];
    let k = 0;
    for (const lado of [-1, 1]) for (let i = 0; i < n; i++) {
      if (n > 2 && i % 2 === (lado > 0 ? 1 : 0) && az() < .35) continue;
      const r = 1.9 + az() * .8, x = lado < 0 ? c.x0 - 4.6 - r - az() * 2 : c.x1 + 4.6 + r + az() * 2, z = c.z1 - largo * ((i + .5) / n + (az() - .5) * .12), y = c.y0 + (c.y1 - c.y0) * .4 - .5 - az() * .9;
      const o = new THREE.Mesh(islote(r, 2.6 + az() * 1.6, t, 50 + k * 17 + semilla), matColor()); o.position.set(x, y, z); o.receiveShadow = true; this.g.add(o); this.islas.push({ o, r });
      const d = new THREE.Mesh(t.deco[k % t.deco.length](), o.material); d.scale.setScalar(.8); d.position.set(-lado * -1 * r * .5, 0, (az() - .5) * r); o.add(d);
      const cant = 2 + (az() < .5 ? 1 : 0), esp = k % 3 === 1 ? 'carpincho' : 'maceta';
      for (let j = 0; j < cant; j++) { const a = (j - (cant - 1) / 2) * .95, rr = r * .58; this.bichos.push({ esp, pelo: (['flor', 'cactus', 'helecho'] as Parte[])[(k + j) % 3], x: x - lado * Math.cos(a) * rr, y, z: z + Math.sin(a) * rr * 1.15, yaw: lado < 0 ? Math.PI / 2 : -Math.PI / 2, esc: .95 + az() * .35, f: az() * 10, animo: 'quieto', t: 0, dura: 0 }); }
      k++;
    }
    const cuantos: Partial<Record<Parte, number>> = {}, sumar = (p: Parte, q: number) => cuantos[p] = (cuantos[p] || 0) + q;
    for (const b of this.bichos) if (b.esp === 'maceta') { sumar('maceta', 1); sumar('brazo', 2); sumar('pierna', 2); sumar(b.pelo, 1); } else { sumar('carpincho', 1); sumar('cabeza', 1); sumar('pata', 4); }
    const mat = matColor();
    for (const [p, q] of Object.entries(cuantos) as [Parte, number][]) { const im = new THREE.InstancedMesh(PARTES[p](), mat, q); im.frustumCulled = false; this.g.add(im); this.mallas.set(p, im); }
    const ind: Record<string, number> = {}, col = new THREE.Color(), poner = (p: Parte, c2: string) => { this.mallas.get(p)!.setColorAt(ind[p] = (ind[p] ?? -1) + 1, col.set(c2)); };
    this.bichos.forEach((b, i) => { if (b.esp === 'maceta') { const c2 = COL_M[(i * 5 + semilla) % COL_M.length]; poner('maceta', c2); poner('brazo', c2); poner('brazo', c2); poner('pierna', '#5b4037'); poner('pierna', '#5b4037'); poner(b.pelo, '#ffffff'); } else { const c2 = COL_C[(i + semilla) % 3]; poner('carpincho', c2); poner('cabeza', c2); for (let j = 0; j < 4; j++) poner('pata', c2); } });
  }

  reaccionar(animo: Animo, dura: number, parte = 1) { for (const b of this.bichos) if (Math.random() < parte && !(b.animo === 'festejo' && animo !== 'festejo' && b.t < b.dura)) { b.animo = animo; b.t = -Math.random() * .25; b.dura = dura * (.8 + Math.random() * .4); } }

  private poner(p: Parte, i: Record<string, number>, padre: THREE.Matrix4, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s = 1) {
    this.loc.compose(this.a.set(x, y, z), this.q.setFromEuler(this.e.set(rx, ry, rz)), this.b.set(s, s, s)).premultiply(padre); this.mallas.get(p)!.setMatrixAt(i[p] = (i[p] ?? -1) + 1, this.loc);
  }

  actualizar(dt: number, reloj: number, foco: V3, cam: THREE.Vector3) {
    for (const s of this.islas) s.o.visible = Math.hypot(s.o.position.x - cam.x, s.o.position.z - cam.z) > s.r + 1.2;
    const i: Record<string, number> = {}, S = Math.sin, abs = Math.abs;
    for (const b of this.bichos) {
      b.t += dt; if (b.animo !== 'quieto' && b.t > b.dura) { b.animo = 'quieto'; b.t = 0; }
      const an = b.t < 0 ? 'quieto' : b.animo, t = reloj + b.f, k = b.t, ent = clamp(k * 4, 0, 1) * clamp((b.dura - k) * 4, 0, 1);
      b.yaw = giro(b.yaw, Math.atan2(foco.x - b.x, foco.z - b.z), Math.min(1, dt * 2.2));
      const oculto = Math.hypot(b.x - cam.x, b.z - cam.z) < 2.2 ? 0 : 1;
      let y = 0, yaw = b.yaw, rx = 0, rz = S(t * 1.3) * .035, br = .35 + S(t * 1.7) * .08, br2 = br, pi = 0, pelo = S(t * 1.6) * .09, cx = S(t * .9) * .08, sq = 1 + S(t * 2.2) * .015;
      if (an === 'festejo') { const w = k * 9; y = abs(S(w)) * .42; yaw += Math.floor(k / 1.4) % 2 ? k * 7 : S(w * .5) * .5; rz = S(w) * .22; br = 2.75 + S(w * 2) * .35; br2 = 2.75 - S(w * 2) * .35; pi = S(w) * .7; pelo = S(w * 2) * .3; cx = -.35 + S(w) * .2; sq = 1 + S(w * 2) * .07; }
      else if (an === 'emocion') { const w = k * 7.5; y = abs(S(w)) * .34 * ent; br = br2 = .35 + 2.2 * ent; pi = S(w) * .35; pelo = S(w * 2) * .2; cx = -.25 * ent; }
      else if (an === 'lamento') { rx = .3 * ent; br = br2 = .1; cx = .55 * ent; rz = S(k * 5) * .07 * ent; yaw += S(k * 4.5) * .28 * ent; pelo = .45 * ent; sq = 1 - .08 * ent; }
      const e = b.esc * oculto;
      if (b.esp === 'maceta') {
        const B = this.base.compose(this.a.set(b.x, b.y + (.2 + y) * b.esc, b.z), this.q.setFromEuler(this.e.set(rx, yaw, rz, 'YXZ')), this.b.set(e / sq, e * sq, e / sq)); this.e.order = 'XYZ';
        this.poner('maceta', i, B, 0, 0, 0); this.poner('brazo', i, B, .37, .4, 0, 0, 0, br); this.poner('brazo', i, B, -.37, .4, 0, 0, 0, -br2);
        this.poner('pierna', i, B, .12, .01, 0, pi); this.poner('pierna', i, B, -.12, .01, 0, -pi); this.poner(b.pelo, i, B, 0, .62, 0, an === 'lamento' ? pelo : 0, 0, an === 'lamento' ? 0 : pelo);
      } else {
        const alza = an === 'festejo' ? -.75 : an === 'emocion' ? -.18 * ent : 0;
        const B = this.base.compose(this.a.set(b.x, b.y + (.5 + y * .8 - alza * .3) * b.esc, b.z), this.q.setFromEuler(this.e.set(alza + rx * .25, yaw, rz, 'YXZ')), this.b.set(e, e, e)); this.e.order = 'XYZ';
        this.poner('carpincho', i, B, 0, 0, 0, 0, 0, 0, sq); this.poner('cabeza', i, this.cab.copy(B), 0, .2, .42, cx - alza * .6, S(t * .7) * .12, 0);
        for (const [px, pz, s] of [[.2, .28, 1], [-.2, .28, -1], [.2, -.32, -1], [-.2, -.32, 1]]) this.poner('pata', i, B, px, -.2, pz, (pz > 0 ? alza * -.4 : -alza) + pi * s);
      }
    }
    for (const im of this.mallas.values()) im.instanceMatrix.needsUpdate = true;
  }
  soltar() { soltar(this.g); }
}

/* ------------------------------------------------------------------
   Ballenas voladoras: una malla chica que se dobla siguiendo su camino.
   ------------------------------------------------------------------ */
export class Ballena {
  o: THREE.Mesh; private s: Float32Array; private n: number; private dist = 0; private p = new THREE.Vector3(); private tg = new THREE.Vector3(); private r = new THREE.Vector3(); private u = new THREE.Vector3();
  /** camino(d) → posición tras recorrer d */
  constructor(private esc: number, private vel: number, private camino: (d: number, v: THREE.Vector3) => void, lomo: string, panza: string, adorno: string) {
    const pos: number[] = [], col: number[] = [], C = new THREE.Color(), tri = (a: number[], b: number[], c: number[], k: string, d = 0) => { C.set(k).offsetHSL(0, 0, d); pos.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) col.push(C.r, C.g, C.b); };
    // coordenadas propias: x = distancia desde el hocico hacia atrás, y = arriba, z = costado
    const per: [number, number, number][] = [[0, .12, 0], [.25, .62, .02], [.8, 1, .05], [1.6, 1.16, .05], [2.5, 1.06, .06], [3.4, .8, .12], [4.2, .5, .2], [4.9, .27, .28], [5.4, .16, .32]], N = 9;
    const an = per.map(([x, r, y]) => Array.from({ length: N }, (_, i) => { const a = i * TAU / N + TAU / 4 + TAU / N / 2; return [x, y + Math.sin(a) * r * .86, Math.cos(a) * r]; }));
    for (let k = 0; k < an.length - 1; k++) for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = an[k][i], b = an[k][j], c = an[k + 1][i], d = an[k + 1][j], bajo = (a[1] + b[1]) / 2 - per[k][2] < -per[k][1] * .3, q = bajo ? panza : lomo, l = bajo ? (k % 2 ? -.05 : 0) : ((i + k) % 2) * .025; tri(a, c, b, q, l); tri(b, c, d, q, l); }
    for (let i = 0; i < N; i++) tri(an[0][i], an[0][(i + 1) % N], [-.06, 0, 0], lomo);
    for (const s of [-1, 1]) {
      const A = [1.5, -.35, s * .85], B = [2.2, -.35, s * .8], P = [2.5, -.75, s * 2.3]; tri(A, B, P, lomo, -.06); tri(A, P, B, lomo, -.09);          // aletas
      const c0 = [5.1, .3, 0], c1 = [5.6, .34, s * .15], c2 = [6.25, .4, s * 1.35], c3 = [5.5, .34, s * .7]; tri(c0, c3, c2, lomo, -.05); tri(c0, c2, c1, lomo, -.05); tri(c0, c2, c3, lomo, -.08); tri(c0, c1, c2, lomo, -.08);
      const ox = .95, oy = .12, oz = s * 1.0, q = .13; for (const [k, m2, z] of [['#ffffff', 1, 0], ['#1c1626', .62, .03]] as [string, number, number][]) for (let i = 0; i < 6; i++) { const a = i * TAU / 6, b = (i + 1) * TAU / 6, w = oz + s * z; tri([ox, oy, w + s * .05], [ox + Math.cos(a) * q * m2, oy + Math.sin(a) * q * m2, w], [ox + Math.cos(b) * q * m2, oy + Math.sin(b) * q * m2, w], k); }
    }
    // cola de barrilete: cinta con moños
    for (let k = 0; k < 9; k++) { const x = 6 + k * .62; tri([x, .36, .03], [x + .62, .36, .03], [x + .62, .36, -.03], '#ffffff'); tri([x, .36, .03], [x + .62, .36, -.03], [x, .36, -.03], '#ffffff'); if (k % 2) { const c = [x, .37, 0], q = k % 4 === 1 ? adorno : '#ffd23f'; for (const s of [-1, 1]) { tri(c, [x - .16, .5, s * .42], [x + .16, .24, s * .42], q); } } }
    const g = geo(pos, col), m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }); this.s = Float32Array.from(pos); this.n = pos.length / 3; this.o = new THREE.Mesh(g, m); this.o.frustumCulled = false;
  }
  avanzar(dt: number, reloj: number, prisa = 1) {
    this.dist += dt * this.vel * prisa; const a = this.o.geometry.attributes.position as THREE.BufferAttribute, arr = a.array as Float32Array, e = this.esc; let ult = NaN;
    for (let i = 0; i < this.n; i++) {
      const x = this.s[i * 3], z = this.s[i * 3 + 2]; let y = this.s[i * 3 + 1];
      if (x !== ult) { ult = x; const d = this.dist - x * e; this.camino(d + .05 * e, this.tg); this.camino(d - .05 * e, this.p); this.tg.sub(this.p).normalize(); this.camino(d, this.p); this.r.set(-this.tg.z, 0, this.tg.x).normalize(); this.u.crossVectors(this.r, this.tg); this.p.addScaledVector(this.u, Math.sin(reloj * 2.2 * Math.min(2.2, 1 / Math.sqrt(e)) - x * .85) * .07 * x * e); }
      if (Math.abs(z) > 1.2 && x < 3) y += Math.sin(reloj * 2.4) * .5;
      arr[i * 3] = this.p.x + (this.r.x * z + this.u.x * y) * e; arr[i * 3 + 1] = this.p.y + (this.r.y * z + this.u.y * y) * e; arr[i * 3 + 2] = this.p.z + (this.r.z * z + this.u.z * y) * e;
    }
    a.needsUpdate = true;
  }
  soltar() { soltar(this.o); }
}
