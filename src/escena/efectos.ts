import * as THREE from 'three';
import type { V3 } from '../tipos';
import { soltar } from './util';

interface P { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; vida: number; g: number; tam: number; rx: number; ry: number; w: number; piso: number }
const N = 420;
export interface Emision { p: V3; col: string[]; vel?: number; sube?: number; vida?: number; g?: number; tam?: number; radio?: number; dir?: V3; piso?: number }

/** Todas las partículas del juego en una sola malla instanciada */
export class Particulas {
  m: THREE.InstancedMesh; private l: (P | null)[] = Array(N).fill(null); private i = 0; private o = new THREE.Object3D(); private c = new THREE.Color();
  constructor() { this.m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, .35), new THREE.MeshLambertMaterial({ emissive: '#ffffff', emissiveIntensity: .12 }), N); this.m.frustumCulled = false; this.o.scale.setScalar(0); this.o.updateMatrix(); for (let k = 0; k < N; k++) { this.m.setMatrixAt(k, this.o.matrix); this.m.setColorAt(k, this.c.set('#ffffff')); } }
  emitir(n: number, e: Emision) {
    const { vel = 3, sube = 3, vida = .7, g = 12, tam = .1, radio = 0 } = e;
    for (let k = 0; k < n; k++) {
      const a = Math.random() * 6.283, v = vel * (.35 + Math.random() * .65), r = radio * Math.sqrt(Math.random()), i = this.i = (this.i + 1) % N;
      this.l[i] = { x: e.p.x + Math.cos(a) * r, y: e.p.y, z: e.p.z + Math.sin(a) * r, vx: Math.cos(a) * v + (e.dir?.x ?? 0), vy: sube * (.5 + Math.random() * .7) + (e.dir?.y ?? 0), vz: Math.sin(a) * v + (e.dir?.z ?? 0), t: 0, vida: vida * (.7 + Math.random() * .6), g, tam: tam * (.6 + Math.random() * .8), rx: Math.random() * 6, ry: Math.random() * 6, w: 4 + Math.random() * 9, piso: e.piso ?? -1e9 };
      this.m.setColorAt(i, this.c.set(e.col[Math.random() * e.col.length | 0]));
    }
    this.m.instanceColor!.needsUpdate = true;
  }
  actualizar(dt: number) {
    let hubo = false;
    for (let i = 0; i < N; i++) {
      const p = this.l[i]; if (!p) continue; hubo = true; p.t += dt;
      if (p.t >= p.vida) { this.l[i] = null; this.o.scale.setScalar(0); this.o.updateMatrix(); this.m.setMatrixAt(i, this.o.matrix); continue; }
      p.vy -= p.g * dt; if (p.g > 0 && p.g < 6) { p.vx *= 1 - dt * 1.6; p.vz *= 1 - dt * 1.6; p.vy = Math.max(p.vy, -2.4); } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < p.piso) { p.y = p.piso; p.vy *= -.3; p.vx *= .6; p.vz *= .6; }
      this.o.position.set(p.x, p.y, p.z); this.o.rotation.set(p.rx + p.t * p.w, p.ry + p.t * p.w * .7, 0); this.o.scale.setScalar(p.tam * Math.min(1, (1 - p.t / p.vida) * 2.5)); this.o.updateMatrix(); this.m.setMatrixAt(i, this.o.matrix);
    }
    if (hubo) this.m.instanceMatrix.needsUpdate = true;
  }
}

/** Flecha de puntería: una cinta apoyada sobre el piso, que sube y baja con las rampas */
export class Flecha {
  g = new THREE.Group(); private m: THREE.Mesh[] = []; private T = 14;
  constructor() {
    for (let k = 0; k < 3; k++) {
      const g = new THREE.BufferGeometry(), nv = (this.T + 1) * 2 * 2 + 6, ind: number[] = [];
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nv * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(nv * 3), 3).setUsage(THREE.DynamicDrawUsage));
      for (let c = 0; c < 2; c++) { const b = c * (this.T + 1) * 2; for (let i = 0; i < this.T; i++) ind.push(b + i * 2, b + i * 2 + 1, b + i * 2 + 2, b + i * 2 + 1, b + i * 2 + 3, b + i * 2 + 2); const h = (this.T + 1) * 4 + c * 3; ind.push(h, h + 1, h + 2); }
      // primero todo el contorno oscuro y después el relleno
      const mitad = this.T * 6; g.setIndex([...ind.slice(0, mitad), ...ind.slice(mitad, mitad + 3), ...ind.slice(mitad + 3, mitad * 2 + 3), ...ind.slice(mitad * 2 + 3)]);
      const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, depthTest: false, transparent: true, opacity: .96, toneMapped: false })); o.frustumCulled = false; o.renderOrder = 6 + k; o.visible = false; this.m.push(o); this.g.add(o);
    }
  }
  ocultar() { for (const o of this.m) o.visible = false; }
  /** f: fuerza 0..1 */
  poner(k: number, p: V3, ang: number, f: number, altura: (x: number, z: number) => number) {
    const o = this.m[k], P = o.geometry.attributes.position as THREE.BufferAttribute, C = o.geometry.attributes.color as THREE.BufferAttribute, dx = Math.cos(ang), dz = -Math.sin(ang), T = this.T, L = .5 + f * 3.6, col = new THREE.Color().setHSL((1 - f) * .36, 1, .53), osc = new THREE.Color('#1d1430'); let y0 = p.y - .2; o.visible = true;
    const V = (i: number, s: number, l: number, c: THREE.Color) => { const x = p.x + dx * s - dz * l, z = p.z + dz * s + dx * l, h = altura(p.x + dx * s, p.z + dz * s); if (h === h && Math.abs(h - y0) < .6) y0 = h; P.setXYZ(i, x, y0 + .05, z); C.setXYZ(i, c.r, c.g, c.b); };
    for (let c = 0; c < 2; c++) {
      const b = c * (T + 1) * 2, e = c ? 0 : .055, w = .1 + f * .05 + e; y0 = p.y - .2;
      for (let i = 0; i <= T; i++) { const s = .36 - e + (L + e) * i / T; V(b + i * 2, s, -w, c ? col : osc); V(b + i * 2 + 1, s, w, c ? col : osc); }
      const h = (T + 1) * 4 + c * 3, a = .3 + f * .1; V(h, .36 + L - e, -a - e * 1.9, c ? col : osc); V(h + 1, .36 + L - e, a + e * 1.9, c ? col : osc); V(h + 2, .36 + L + a * 1.55 + e * 2.2, 0, c ? col : osc);
    }
    P.needsUpdate = C.needsUpdate = true;
  }
  soltar() { soltar(this.g); }
}
