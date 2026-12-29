import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { V3 } from '../tipos';
import { RUIDO, U } from './materiales';
import { bola, brillo, cil, clamp, fundir, matColor, TAU } from './util';

interface P { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; vida: number; g: number; tam: number; rx: number; ry: number; w: number; piso: number; papel: boolean }
const N = 760;
export interface Emision { p: V3; col: string[]; vel?: number; sube?: number; vida?: number; g?: number; tam?: number; radio?: number; dir?: V3; piso?: number; /** > 1: brilla */ luz?: number; papel?: boolean }

/** Todas las partículas del juego en una sola malla instanciada: cubitos y papelitos */
export class Particulas {
  m: THREE.InstancedMesh; private l: (P | null)[] = Array(N).fill(null); private i = 0; private o = new THREE.Object3D(); private c = new THREE.Color();
  constructor() { this.m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), N); this.m.frustumCulled = false; this.o.scale.setScalar(0); this.o.updateMatrix(); for (let k = 0; k < N; k++) { this.m.setMatrixAt(k, this.o.matrix); this.m.setColorAt(k, this.c.set('#ffffff')); } }
  emitir(n: number, e: Emision) {
    const { vel = 3, sube = 3, vida = .7, g = 12, tam = .1, radio = 0, luz = 1 } = e;
    for (let k = 0; k < n; k++) {
      const a = Math.random() * TAU, v = vel * (.35 + Math.random() * .65), r = radio * Math.sqrt(Math.random()), i = this.i = (this.i + 1) % N;
      this.l[i] = { x: e.p.x + Math.cos(a) * r, y: e.p.y, z: e.p.z + Math.sin(a) * r, vx: Math.cos(a) * v + (e.dir?.x ?? 0), vy: sube * (.5 + Math.random() * .7) + (e.dir?.y ?? 0), vz: Math.sin(a) * v + (e.dir?.z ?? 0), t: 0, vida: vida * (.7 + Math.random() * .6), g, tam: tam * (.6 + Math.random() * .8), rx: Math.random() * 6, ry: Math.random() * 6, w: 4 + Math.random() * 9, piso: e.piso ?? -1e9, papel: !!e.papel };
      this.m.setColorAt(i, this.c.set(e.col[Math.random() * e.col.length | 0]).multiplyScalar(luz * (.8 + Math.random() * .3)));
    }
    this.m.instanceColor!.needsUpdate = true;
  }
  actualizar(dt: number) {
    let hubo = false;
    for (let i = 0; i < N; i++) {
      const p = this.l[i]; if (!p) continue; hubo = true; p.t += dt;
      if (p.t >= p.vida) { this.l[i] = null; this.o.scale.setScalar(0); this.o.updateMatrix(); this.m.setMatrixAt(i, this.o.matrix); continue; }
      p.vy -= p.g * dt; if (p.papel) { p.vx *= 1 - dt * 1.6; p.vz *= 1 - dt * 1.6; p.vy = Math.max(p.vy, -2.2); p.vx += Math.sin(p.t * 5 + p.rx) * dt * 2; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < p.piso) { p.y = p.piso; p.vy *= -.3; p.vx *= .6; p.vz *= .6; }
      this.o.position.set(p.x, p.y, p.z); this.o.rotation.set(p.rx + p.t * p.w, p.ry + p.t * p.w * .7, 0); const e = p.tam * Math.min(1, (1 - p.t / p.vida) * 2.5); this.o.scale.set(e, e * (p.papel ? .12 : 1), e * (p.papel ? .6 : 1)); this.o.updateMatrix(); this.m.setMatrixAt(i, this.o.matrix);
    }
    if (hubo) this.m.instanceMatrix.needsUpdate = true;
  }
}

/** Estela de baldositas de luz: la pelota las enciende al pasar y se apagan solas */
export class Estela {
  m: THREE.Mesh; private n = 1100; private i = 0; private nace: THREE.InstancedBufferAttribute; private col: THREE.InstancedBufferAttribute; private pos: THREE.InstancedBufferAttribute; private inc: THREE.InstancedBufferAttribute; private celda = new Map<string, number>(); private ult = new Map<number, V3>(); private c = new THREE.Color(); private uV = { value: 1 }; PASO = .19;
  constructor() {
    const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(.168, .168).rotateX(-Math.PI / 2); g.index = q.index; g.setAttribute('position', q.attributes.position); g.instanceCount = this.n;
    const A = (k: number) => new THREE.InstancedBufferAttribute(new Float32Array(this.n * k), k).setUsage(THREE.DynamicDrawUsage); this.nace = A(2); this.col = A(3); this.pos = A(3); this.inc = A(2); for (let i = 0; i < this.n; i++) this.nace.setXY(i, -99, 1); g.setAttribute('nace', this.nace); g.setAttribute('col', this.col); g.setAttribute('en', this.pos); g.setAttribute('inc', this.inc);
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, uniforms: { uT: U.uT, uV: this.uV },
      vertexShader: `attribute vec2 nace, inc; attribute vec3 col, en; uniform float uT; varying vec3 vC; varying float vA; void main(){ float e = (uT - nace.x) / nace.y; vA = e < 0. ? 0. : smoothstep(0., .04, e) * (1. - smoothstep(.35, 1., e)); vC = col * (1. + 1.6 * (1. - smoothstep(0., .22, e))); vec3 p = position * (.72 + .28 * vA); p.y += p.x * inc.x + p.z * inc.y; gl_Position = vA <= 0. ? vec4(2., 2., 2., 1.) : projectionMatrix * modelViewMatrix * vec4(p + en, 1.); }`,
      fragmentShader: 'uniform float uV; varying vec3 vC; varying float vA; void main(){ gl_FragColor = vec4(vC * uV, vA * .92); }' })); this.m.frustumCulled = false; this.m.renderOrder = 2;
  }
  limpiar() { for (let i = 0; i < this.n; i++) this.nace.setX(i, -99); this.nace.needsUpdate = true; this.celda.clear(); this.ult.clear(); }
  fuerza(k: number) { this.uV.value = k; }
  private baldosa(x: number, z: number, y: (x: number, z: number) => number, c: string, k: number, vida: number, demora = 0) {
    const S = this.PASO, i = Math.round(x / S), j = Math.round(z / S), id = i + ',' + j, t = U.uT.value; if (t - (this.celda.get(id) ?? -9) < .3) return; const X = i * S, Z = j * S, h = y(X, Z); if (h !== h) return; const a = y(X + .06, Z), b = y(X, Z + .06);
    if (this.celda.size > 5000) this.celda.clear(); this.celda.set(id, t); const n = this.i = (this.i + 1) % this.n; this.c.set(c).multiplyScalar(k); this.nace.setXY(n, t + demora, vida); this.col.setXYZ(n, this.c.r, this.c.g, this.c.b); this.pos.setXYZ(n, X, h + .014, Z); this.inc.setXY(n, a === a ? (a - h) / .06 : 0, b === b ? (b - h) / .06 : 0); this.nace.needsUpdate = this.col.needsUpdate = this.pos.needsUpdate = this.inc.needsUpdate = true;
  }
  /** Marca el camino de una pelota desde su posición anterior */
  pisar(id: number, p: V3, r: number, v: number, y: (x: number, z: number) => number, c: string) {
    const u = this.ult.get(id), h = y(p.x, p.z), toca = h === h && p.y - r - h < .12; if (!toca || v < .5) { if (toca) this.ult.set(id, { ...p }); else this.ult.delete(id); return; } this.ult.set(id, { ...p }); if (!u) return; const d = Math.hypot(p.x - u.x, p.z - u.z); if (d > 2.5) return;
    for (let s = 0; s <= d; s += this.PASO * .7) { const x = u.x + (p.x - u.x) * s / (d || 1), z = u.z + (p.z - u.z) * s / (d || 1), an = clamp(v / 9, .12, 1); this.baldosa(x, z, y, c, 1.25, 1.5 + Math.random()); for (let k = 0; k < 2; k++) if (Math.random() < .2 + an * .55) this.baldosa(x + (Math.random() - .5) * (r * 1.4 + an * .75), z + (Math.random() - .5) * (r * 1.4 + an * .75), y, c, .45 + Math.random() * .9, .7 + Math.random() * 1.3); }
  }
  olvidar(id: number) { this.ult.delete(id); }
  /** Onda de baldosas alrededor de un punto */
  salpicar(p: V3, radio: number, y: (x: number, z: number) => number, c: string, denso = .5) { const S = this.PASO, n = Math.ceil(radio / S); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const d = Math.hypot(i, j) * S; if (d < radio && Math.random() < denso * (1.1 - d / radio)) this.baldosa(p.x + i * S, p.z + j * S, y, c, .7 + Math.random() * 1.1, .6 + Math.random() * .9, d * .09); } }
}

export interface Corriente { x: number; y: number; z: number; dx: number; dz: number; largo: number; ancho: number; fuerza: number }
/** Aire de los ventiladores: líneas blancas partidas que avanzan ondulando, animadas en el shader */
export class Corrientes {
  m: THREE.Mesh; private at: Record<'org' | 'dir' | 'az', THREE.InstancedBufferAttribute>; private g: THREE.InstancedBufferGeometry; private L = 9;
  constructor(cap: number) {
    const g = this.g = new THREE.InstancedBufferGeometry(), S = 13, esq: number[] = [], k: number[] = [], ind: number[] = []; for (let i = 0; i < S; i++) { const b = i * 4; for (const [x, y] of [[0, -1], [1, -1], [1, 1], [0, 1]]) { esq.push(x, y, 0); k.push(i); } ind.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(esq, 3)); g.setAttribute('k', new THREE.Float32BufferAttribute(k, 1)); g.setIndex(ind); const A = () => new THREE.InstancedBufferAttribute(new Float32Array(cap * this.L * 4), 4); this.at = { org: A(), dir: A(), az: A() }; for (const [n, a] of Object.entries(this.at)) g.setAttribute(n, a); g.instanceCount = 0;
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: U.uT }, vertexShader: `attribute float k; attribute vec4 org, dir, az; uniform float uT; varying float vA; void main(){ float L = org.w, T = fract(az.x + uT * az.y / (L + 3.)), s = T * (L + 3.) - k * .215; float y = dir.w + sin(s * 1.35 + az.x * 40.) * .15, l = dir.z + sin(s * .85 + az.x * 17.) * .2; float raya = step(.3, fract(sin(k * 12.9898 + az.x * 78.233) * 43758.5)); vA = step(0., s) * smoothstep(0., .8, L - s) * smoothstep(0., .7, s) * raya; vec3 a = vec3(dir.x, 0., dir.y), b = vec3(-dir.y, 0., dir.x); vec3 p = org.xyz + a * (s + position.x * .185) + b * l + vec3(0., y, 0.) + (b * .6 + vec3(0., .75, 0.)) * position.y * .026; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`, fragmentShader: 'varying float vA; void main(){ if (vA < .02) discard; gl_FragColor = vec4(vec3(1.5), vA); }' })); this.m.frustumCulled = false; this.m.renderOrder = 3;
  }
  poner(l: Corriente[]) { let i = 0; for (const f of l) for (let q = 0; q < this.L; q++, i++) { const r = (n: number) => { const s = Math.sin((i + 1) * n) * 43758.5; return s - Math.floor(s); }; this.at.org.setXYZW(i, f.x, f.y, f.z, f.largo); this.at.dir.setXYZW(i, f.dx, f.dz, ((q + r(3.1)) / this.L - .5) * f.ancho * .92, .22 + r(7.7) * .85); this.at.az.setXYZW(i, r(12.9), 3.4 + f.fuerza * .55 + r(5.3) * 1.6, 0, 0); } this.g.instanceCount = i; for (const a of Object.values(this.at)) a.needsUpdate = true; this.m.visible = i > 0; }
}

/** Puntería 3D: aro de tiro con elástico, anillo de segmentos en el piso y chevrones que flotan adelante */
export class Mira {
  g = new THREE.Group(); private anillo: THREE.InstancedMesh; private chev: THREE.InstancedMesh; private aro: THREE.Mesh; private aroM: THREE.MeshStandardMaterial; private tiras: THREE.Mesh[]; private o = new THREE.Object3D(); private c = new THREE.Color(); private a = new THREE.Vector3(); private b = new THREE.Vector3(); private NS = 20; private NC = 8; private sobre = 0;
  constructor() {
    this.anillo = new THREE.InstancedMesh(new RoundedBoxGeometry(.19, .05, .1, 2, .02), new THREE.MeshBasicMaterial(), this.NS);
    const s = new THREE.Shape(); s.moveTo(-.13, .26); s.lineTo(.05, .26); s.lineTo(.24, 0); s.lineTo(.05, -.26); s.lineTo(-.13, -.26); s.lineTo(.06, 0); const ch = new THREE.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelSize: .022, bevelThickness: .022, bevelSegments: 2 }); ch.rotateX(-Math.PI / 2); this.chev = new THREE.InstancedMesh(ch, new THREE.MeshStandardMaterial({ roughness: .3, emissive: '#ffffff', emissiveIntensity: 0 }), this.NC * 3);
    this.chev.material = new THREE.MeshBasicMaterial(); this.aroM = new THREE.MeshStandardMaterial({ roughness: .22, metalness: .05 }); this.aro = new THREE.Mesh(fundir([{ g: new THREE.TorusGeometry(.27, .075, 14, 36), c: '#ffffff', r: [Math.PI / 2, 0, 0] }, { g: new RoundedBoxGeometry(.2, .12, .2, 3, .04), c: '#ffffff', p: [.33, 0, 0] }], true), this.aroM); this.aro.castShadow = true;
    this.tiras = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 10).rotateZ(Math.PI / 2), this.aroM); m.castShadow = true; return m; }); this.g.add(this.anillo, this.chev, this.aro, ...this.tiras); this.anillo.frustumCulled = this.chev.frustumCulled = false; this.g.visible = false;
  }
  static color(f: number, c: THREE.Color) { return c.setHSL(.15 - .15 * Math.pow(f, .85), 1, .5 + .04 * (1 - f)); }
  /** jala: hacia dónde apunta el arrastre (el aro va del lado contrario). dirs: direcciones reales de salida, ya con balanceo */
  poner(p: V3, r: number, jala: number, f: number, tira: boolean, dirs: number[], y: (x: number, z: number) => number, t: number, k = 1) {
    this.g.visible = true; const c = Mira.color(f, this.c), base = p.y - r, alto = (x: number, z: number) => { const h = y(x, z); return h === h && Math.abs(h - base) < 1.6 ? h : base; }; this.aroM.color.copy(c); this.aroM.emissive.copy(c); this.aroM.emissiveIntensity = .12 + f * .8 + (f > .97 ? Math.sin(t * 24) * .4 : 0);
    const R = r + .5, luz = Math.round(f * this.NS), col = new THREE.Color(); for (let i = 0; i < this.NS; i++) { const a = i / this.NS * TAU + t * .35, x = p.x + Math.cos(a) * R, z = p.z - Math.sin(a) * R, on = i < luz; this.o.position.set(x, alto(x, z) + .045 + (on ? .02 : 0), z); this.o.rotation.set(0, a + Math.PI / 2, 0); this.o.scale.set(1, on ? 1.5 : 1, 1); this.o.updateMatrix(); this.anillo.setMatrixAt(i, this.o.matrix); this.anillo.setColorAt(i, on ? col.copy(c).multiplyScalar(1.3) : col.setScalar(.95)); }
    this.anillo.instanceMatrix.needsUpdate = this.anillo.instanceColor!.needsUpdate = true;
    let n = 0; const cant = 3 + Math.round(f * (this.NC - 3)); for (const d of dirs) for (let i = 0; i < cant; i++) { const s = r + .9 + i * .56 + (t * 1.1 % 1) * .1, x = p.x + Math.cos(d) * s, z = p.z - Math.sin(d) * s, on = .5 + .5 * Math.sin(t * 7 - i * .9), e = (1 - i / cant * .3) * (.95 + f * .35) * k; this.o.position.set(x, alto(x, z) + .16 + on * .05, z); this.o.rotation.set(0, d, 0); this.o.scale.set(e, e, e); this.o.updateMatrix(); this.chev.setMatrixAt(n, this.o.matrix); this.chev.setColorAt(n++, tira ? col.copy(c).lerp(new THREE.Color('#ffffff'), .04 + on * .22).multiplyScalar(.85 + on * .5) : col.setScalar(.85 + on * .5)); } this.chev.count = n; this.chev.instanceMatrix.needsUpdate = this.chev.instanceColor!.needsUpdate = true;
    // aro de tiro: se aleja al estirar, con dos elásticos agarrados a los lados de la pelota
    const L = r + .5 + f * 1.9, ca = Math.cos(jala), sa = -Math.sin(jala), x = p.x - ca * L, z = p.z - sa * L, dentro = [0, .35, -.35].every(d => { const q = y(x - ca * d, z - sa * d); return q === q && Math.abs(q - base) < 1.6; }); this.sobre += ((dentro ? 0 : f < .03 ? .3 : .44) - this.sobre) * .18; const h = Math.max(alto(x, z), base - .1) + .17 + f * .12 + this.sobre; this.aro.position.set(x, h, z); this.aro.rotation.set(0, jala, 0); this.aro.scale.setScalar(1 + (tira ? .06 : Math.sin(t * 3.2) * .05)); const g = .062 - f * .03;
    this.tiras.forEach((m, i) => { const l = i ? 1 : -1; this.a.set(p.x + sa * r * .92 * l, p.y + .02, p.z - ca * r * .92 * l); this.b.set(x + ca * .36 + sa * .06 * l, h, z + sa * .36 - ca * .06 * l); m.position.copy(this.a).add(this.b).multiplyScalar(.5); const d = this.b.sub(this.a), q = d.length(); m.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.normalize()); m.scale.set(q, g, g); });
  }
  ocultar() { this.g.visible = false; }
}

/** Tornado: embudo con bandas en espiral y cubitos que giran alrededor */
export class Vortice {
  g = new THREE.Group(); private cubos: THREE.InstancedMesh; private o = new THREE.Object3D(); private u: { value: number }; private f = Math.random() * 9;
  constructor(color = '#7cc4f2', opaco = 1) {
    this.u = { value: opaco }; const mat = (v: number, q: number) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: U.uT, c: { value: new THREE.Color(color) }, o: this.u }, vertexShader: `uniform float uT; varying vec2 vUv; void main(){ vUv = uv; vec3 p = position; float h = uv.y; p.x += sin(uT * 2.3 + h * 3.4) * h * .42; p.z += cos(uT * 1.9 + h * 3.) * h * .42; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`, fragmentShader: `uniform float uT, o; uniform vec3 c; varying vec2 vUv; ${RUIDO} void main(){ float a = vUv.x * 6.28318, b = sin(a * ${q}. + vUv.y * 17. - uT * ${v}.); float n = ruido(vec2(vUv.x * 9. - uT * 2.4, vUv.y * 7. - uT * 1.5)); float k = smoothstep(.1, .75, b * .6 + n * .75); gl_FragColor = vec4(mix(c * .55, vec3(1.02), k), (.26 + k * .6) * smoothstep(0., .06, vUv.y) * (1. - smoothstep(.8, 1., vUv.y)) * o); }` });
    const emb = (r: number, h: number) => { const p: THREE.Vector2[] = []; for (let i = 0; i <= 18; i++) { const t = i / 18; p.push(new THREE.Vector2((.16 + Math.pow(t, 1.7) * 1.25) * r, t * h)); } return new THREE.LatheGeometry(p, 36); }; this.g.add(new THREE.Mesh(emb(1, 3.4), mat(11, 2)), new THREE.Mesh(emb(.62, 3), mat(15, 3)));
    this.cubos = new THREE.InstancedMesh(new THREE.BoxGeometry(.13, .13, .13), new THREE.MeshBasicMaterial({ color: brillo(color, 1.25) }), 22); this.cubos.frustumCulled = false; this.g.add(this.cubos);
  }
  actualizar(t: number) { for (let i = 0; i < 22; i++) { const h = (i / 22 + t * .23) % 1, r = .35 + Math.pow(h, 1.5) * 1.35, a = t * (6.5 - h * 2.5) + i * 2.4 + this.f; this.o.position.set(Math.cos(a) * r, h * 3.1, Math.sin(a) * r); this.o.rotation.set(a, a * 1.3, 0); this.o.scale.setScalar(1.2 - h * .5); this.o.updateMatrix(); this.cubos.setMatrixAt(i, this.o.matrix); } this.cubos.instanceMatrix.needsUpdate = true; }
}

/** Agujero negro: esfera oscura, disco de luz que gira y un remolino en el piso hasta donde atrae */
export function agujeroNegro(alcance: number): THREE.Group {
  const g = new THREE.Group(), disco = (r: number, cuerpo: string) => new THREE.Mesh(new THREE.CircleGeometry(r, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { uT: U.uT }, vertexShader: 'varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform float uT; varying vec2 v; ${RUIDO} void main(){ float r = length(v), a = atan(v.y, v.x); ${cuerpo} }` }));
  const luz = disco(1.05, 'float n = ruido(vec2(a * 2.5 + 8. + uT * 3.5, r * 9.)); float k = smoothstep(.42, .55, r) * (1. - smoothstep(.62, 1., r)); gl_FragColor = vec4(mix(vec3(1.25, .12, .85), vec3(1.7, .75, .15), n) * (.6 + n * .8), k * (.55 + n * .45));'); luz.position.y = .44; luz.rotation.set(.32, 0, .16);
  const piso = disco(alcance, 'float s = sin(a * 3. + log(r + .05) * 9. + uT * 4.); gl_FragColor = vec4(vec3(.32, .08, .6), (.12 + .3 * smoothstep(.2, 1., s)) * (1. - smoothstep(.7, 1., r)) * smoothstep(.05, .2, r));'); piso.position.y = .02;
  const base = new THREE.Mesh(fundir([{ g: cil(.53, .58, .14, 30), c: '#5a2fd0', p: [0, .07, 0] }, { g: new THREE.TorusGeometry(.5, .07, 10, 30), c: '#c7a6ff', p: [0, .16, 0], r: [Math.PI / 2, 0, 0] }], true), matColor({ roughness: .3 })), nucleo = new THREE.Mesh(new THREE.SphereGeometry(.42, 28, 20), new THREE.MeshBasicMaterial({ color: '#050208' })); nucleo.position.y = .46; base.castShadow = nucleo.castShadow = true; g.add(piso, base, nucleo, luz); return g;
}
void bola;
