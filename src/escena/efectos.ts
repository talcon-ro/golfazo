import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { V3 } from '../tipos';
import { RUIDO, U } from './materiales';
import { bola, brillo, cil, clamp, fundir, matColor, TAU } from './util';

interface P {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  t: number;
  vida: number;
  g: number;
  tam: number;
  rx: number;
  ry: number;
  w: number;
  piso: number;
  papel: boolean;
}

export interface Emision {
  p: V3;
  col: string[];
  vel?: number;
  sube?: number;
  vida?: number;
  g?: number;
  tam?: number;
  radio?: number;
  dir?: V3;
  piso?: number;
  /** > 1: brilla */ luz?: number;
  papel?: boolean;
}

/** Corazón macizo, parado y mirando a z */
export function gCorazon(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5);
  s.bezierCurveTo(-0.32, -0.2, -0.56, 0, -0.56, 0.24);
  s.bezierCurveTo(-0.56, 0.5, -0.18, 0.58, 0, 0.26);
  s.bezierCurveTo(0.18, 0.58, 0.56, 0.5, 0.56, 0.24);
  s.bezierCurveTo(0.56, 0, 0.32, -0.2, 0, -0.5);
  return new THREE.ExtrudeGeometry(s, {
    depth: 0.18,
    bevelEnabled: true,
    bevelSize: 0.05,
    bevelThickness: 0.06,
    bevelSegments: 2,
    curveSegments: 7
  }).translate(0, 0, -0.09);
}

/** Partículas en una sola malla instanciada: cubitos y papelitos, o la forma que se le pase (parada, mirando a la cámara) */
export class Particulas {
  m: THREE.InstancedMesh;
  /** giro de la cámara, para la forma parada */ yaw = 0;
  private l: (P | null)[];
  private i = 0;
  private o = new THREE.Object3D();
  private c = new THREE.Color();

  constructor(
    private N = 760,
    private forma?: THREE.BufferGeometry
  ) {
    this.l = Array(N).fill(null);
    this.m = new THREE.InstancedMesh(
      forma ?? new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshBasicMaterial(),
      N
    );
    this.m.frustumCulled = false;
    this.o.scale.setScalar(0);
    this.o.updateMatrix();
    for (let k = 0; k < N; k++) {
      this.m.setMatrixAt(k, this.o.matrix);
      this.m.setColorAt(k, this.c.set('#ffffff'));
    }
  }

  limpiar() {
    this.o.scale.setScalar(0);
    this.o.updateMatrix();
    for (let k = 0; k < this.N; k++) {
      this.l[k] = null;
      this.m.setMatrixAt(k, this.o.matrix);
    }

    this.m.instanceMatrix.needsUpdate = true;
  }

  emitir(n: number, e: Emision) {
    const N = this.N;
    const { vel = 3, sube = 3, vida = 0.7, g = 12, tam = 0.1, radio = 0, luz = 1 } = e;
    for (let k = 0; k < n; k++) {
      const a = Math.random() * TAU;
      const v = vel * (0.35 + Math.random() * 0.65);
      const r = radio * Math.sqrt(Math.random());
      const i = (this.i = (this.i + 1) % N);
      this.l[i] = {
        x: e.p.x + Math.cos(a) * r,
        y: e.p.y,
        z: e.p.z + Math.sin(a) * r,
        vx: Math.cos(a) * v + (e.dir?.x ?? 0),
        vy: sube * (0.5 + Math.random() * 0.7) + (e.dir?.y ?? 0),
        vz: Math.sin(a) * v + (e.dir?.z ?? 0),
        t: 0,
        vida: vida * (0.7 + Math.random() * 0.6),
        g,
        tam: tam * (0.6 + Math.random() * 0.8),
        rx: Math.random() * 6,
        ry: Math.random() * 6,
        w: 4 + Math.random() * 9,
        piso: e.piso ?? -1e9,
        papel: !!e.papel
      };
      this.m.setColorAt(
        i,
        this.c
          .set(e.col[(Math.random() * e.col.length) | 0])
          .multiplyScalar(luz * (0.8 + Math.random() * 0.3))
      );
    }

    this.m.instanceColor!.needsUpdate = true;
  }

  actualizar(dt: number) {
    let hubo = false;
    for (let i = 0; i < this.N; i++) {
      const p = this.l[i];
      if (!p) {
        continue;
      }

      hubo = true;
      p.t += dt;
      if (p.t >= p.vida) {
        this.l[i] = null;
        this.o.scale.setScalar(0);
        this.o.updateMatrix();
        this.m.setMatrixAt(i, this.o.matrix);
        continue;
      }

      p.vy -= p.g * dt;
      if (p.papel) {
        p.vx *= 1 - dt * 1.6;
        p.vz *= 1 - dt * 1.6;
        p.vy = Math.max(p.vy, -2.2);
        p.vx += Math.sin(p.t * 5 + p.rx) * dt * 2;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.y < p.piso) {
        p.y = p.piso;
        p.vy *= -0.3;
        p.vx *= 0.6;
        p.vz *= 0.6;
      }

      this.o.position.set(p.x, p.y, p.z);
      if (this.forma) {
        const q = p.t * 2.4 + p.rx;
        this.o.position.x += Math.sin(q) * 0.09;
        const e =
          p.tam *
          Math.min(1, p.t * 7) *
          Math.min(1, (1 - p.t / p.vida) * 2.2) *
          (1 + Math.sin(p.t * 9 + p.ry) * 0.1);
        this.o.rotation.set(0, this.yaw + Math.sin(q) * 0.45, Math.sin(q * 1.3) * 0.28, 'YXZ');
        this.o.scale.setScalar(Math.max(1e-4, e));
        this.o.updateMatrix();
        this.m.setMatrixAt(i, this.o.matrix);
        continue;
      }

      this.o.rotation.set(p.rx + p.t * p.w, p.ry + p.t * p.w * 0.7, 0);
      const e = p.tam * Math.min(1, (1 - p.t / p.vida) * 2.5);
      this.o.scale.set(e, e * (p.papel ? 0.12 : 1), e * (p.papel ? 0.6 : 1));
      this.o.updateMatrix();
      this.m.setMatrixAt(i, this.o.matrix);
    }

    if (hubo) {
      this.m.instanceMatrix.needsUpdate = true;
    }
  }
}

/** Estela de baldositas de luz: la pelota las enciende al pasar y se apagan solas */
export class Estela {
  m: THREE.Mesh;
  private n = 1100;
  private i = 0;
  private nace: THREE.InstancedBufferAttribute;
  private col: THREE.InstancedBufferAttribute;
  private pos: THREE.InstancedBufferAttribute;
  private inc: THREE.InstancedBufferAttribute;
  private celda = new Map<string, number>();
  private ult = new Map<number, V3>();
  private c = new THREE.Color();
  private uV = { value: 1 };
  PASO = 0.19;

  constructor() {
    const g = new THREE.InstancedBufferGeometry();
    const q = new THREE.PlaneGeometry(0.168, 0.168).rotateX(-Math.PI / 2);
    g.index = q.index;
    g.setAttribute('position', q.attributes.position);
    g.instanceCount = this.n;
    const A = (k: number) =>
      new THREE.InstancedBufferAttribute(new Float32Array(this.n * k), k).setUsage(THREE.DynamicDrawUsage);
    this.nace = A(2);
    this.col = A(3);
    this.pos = A(3);
    this.inc = A(2);
    for (let i = 0; i < this.n; i++) {
      this.nace.setXY(i, -99, 1);
    }

    g.setAttribute('nace', this.nace);
    g.setAttribute('col', this.col);
    g.setAttribute('en', this.pos);
    g.setAttribute('inc', this.inc);
    this.m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -5,
        polygonOffsetUnits: -5,
        uniforms: { uT: U.uT, uV: this.uV },
        vertexShader: `attribute vec2 nace, inc; attribute vec3 col, en; uniform float uT; varying vec3 vC; varying float vA; void main(){ float e = (uT - nace.x) / nace.y; vA = e < 0. ? 0. : smoothstep(0., .04, e) * (1. - smoothstep(.35, 1., e)); vC = col * (1. + 1.6 * (1. - smoothstep(0., .22, e))); vec3 p = position * (.72 + .28 * vA); p.y += p.x * inc.x + p.z * inc.y; gl_Position = vA <= 0. ? vec4(2., 2., 2., 1.) : projectionMatrix * modelViewMatrix * vec4(p + en, 1.); }`,
        fragmentShader:
          'uniform float uV; varying vec3 vC; varying float vA; void main(){ gl_FragColor = vec4(vC * uV, vA * .92); }'
      })
    );
    this.m.frustumCulled = false;
    this.m.renderOrder = 2;
  }

  limpiar() {
    for (let i = 0; i < this.n; i++) {
      this.nace.setX(i, -99);
    }

    this.nace.needsUpdate = true;
    this.celda.clear();
    this.ult.clear();
  }

  fuerza(k: number) {
    this.uV.value = k;
  }

  private baldosa(
    x: number,
    z: number,
    y: (x: number, z: number) => number,
    c: string,
    k: number,
    vida: number,
    demora = 0
  ) {
    const S = this.PASO;
    const i = Math.round(x / S);
    const j = Math.round(z / S);
    const id = i + ',' + j;
    const t = U.uT.value;
    if (t - (this.celda.get(id) ?? -9) < 0.3) {
      return;
    }

    const X = i * S;
    const Z = j * S;
    const h = y(X, Z);
    if (h !== h) {
      return;
    }

    const a = y(X + 0.06, Z);
    const b = y(X, Z + 0.06);
    if (this.celda.size > 5000) {
      this.celda.clear();
    }

    this.celda.set(id, t);
    const n = (this.i = (this.i + 1) % this.n);
    this.c.set(c).multiplyScalar(k);
    this.nace.setXY(n, t + demora, vida);
    this.col.setXYZ(n, this.c.r, this.c.g, this.c.b);
    this.pos.setXYZ(n, X, h + 0.014, Z);
    this.inc.setXY(n, a === a ? (a - h) / 0.06 : 0, b === b ? (b - h) / 0.06 : 0);
    this.nace.needsUpdate = this.col.needsUpdate = this.pos.needsUpdate = this.inc.needsUpdate = true;
  }

  /** Marca el camino de una pelota desde su posición anterior */
  pisar(id: number, p: V3, r: number, v: number, y: (x: number, z: number) => number, c: string) {
    const u = this.ult.get(id);
    const h = y(p.x, p.z);
    const toca = h === h && p.y - r - h < 0.12;
    if (!toca || v < 0.5) {
      if (toca) {
        this.ult.set(id, { ...p });
      } else {
        this.ult.delete(id);
      }

      return;
    }

    this.ult.set(id, { ...p });
    if (!u) {
      return;
    }

    const d = Math.hypot(p.x - u.x, p.z - u.z);
    if (d > 2.5) {
      return;
    }

    for (let s = 0; s <= d; s += this.PASO * 0.7) {
      const x = u.x + ((p.x - u.x) * s) / (d || 1);
      const z = u.z + ((p.z - u.z) * s) / (d || 1);
      const an = clamp(v / 9, 0.12, 1);
      this.baldosa(x, z, y, c, 1.25, 1.5 + Math.random());
      for (let k = 0; k < 2; k++) {
        if (Math.random() < 0.2 + an * 0.55) {
          this.baldosa(
            x + (Math.random() - 0.5) * (r * 1.4 + an * 0.75),
            z + (Math.random() - 0.5) * (r * 1.4 + an * 0.75),
            y,
            c,
            0.45 + Math.random() * 0.9,
            0.7 + Math.random() * 1.3
          );
        }
      }
    }
  }

  olvidar(id: number) {
    this.ult.delete(id);
  }

  /** Onda de baldosas alrededor de un punto */
  salpicar(p: V3, radio: number, y: (x: number, z: number) => number, c: string, denso = 0.5) {
    const S = this.PASO;
    const n = Math.ceil(radio / S);
    for (let i = -n; i <= n; i++) {
      for (let j = -n; j <= n; j++) {
        const d = Math.hypot(i, j) * S;
        if (d < radio && Math.random() < denso * (1.1 - d / radio)) {
          this.baldosa(
            p.x + i * S,
            p.z + j * S,
            y,
            c,
            0.7 + Math.random() * 1.1,
            0.6 + Math.random() * 0.9,
            d * 0.09
          );
        }
      }
    }
  }
}

export interface Corriente {
  x: number;
  y: number;
  z: number;
  dx: number;
  dz: number;
  largo: number;
  ancho: number;
  fuerza: number;
}
/** Aire de los ventiladores: líneas blancas partidas que avanzan ondulando, animadas en el shader */
export class Corrientes {
  m: THREE.Mesh;
  private at: Record<'org' | 'dir' | 'az', THREE.InstancedBufferAttribute>;
  private g: THREE.InstancedBufferGeometry;
  private L = 9;

  /** suave: para Wind, que cubre todo el hoyo y no tiene que tapar el juego */
  /** liso: estelas enteras, sin cortes de píxel */
  constructor(cap: number, suave = false, liso = false) {
    if (suave) {
      this.L = 6;
    }

    const g = (this.g = new THREE.InstancedBufferGeometry());
    const S = 13;
    const esq: number[] = [];
    const k: number[] = [];
    const ind: number[] = [];
    for (let i = 0; i < S; i++) {
      const b = i * 4;
      for (const [x, y] of [
        [0, -1],
        [1, -1],
        [1, 1],
        [0, 1]
      ]) {
        esq.push(x, y, 0);
        k.push(i);
      }

      ind.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }

    g.setAttribute('position', new THREE.Float32BufferAttribute(esq, 3));
    g.setAttribute('k', new THREE.Float32BufferAttribute(k, 1));
    g.setIndex(ind);
    const A = () => new THREE.InstancedBufferAttribute(new Float32Array(cap * this.L * 4), 4);
    this.at = { org: A(), dir: A(), az: A() };
    for (const [n, a] of Object.entries(this.at)) {
      g.setAttribute(n, a);
    }

    g.instanceCount = 0;
    this.m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: { uT: U.uT },
        vertexShader: `attribute float k; attribute vec4 org, dir, az; uniform float uT; varying float vA; void main(){ float L = org.w, T = fract(az.x + uT * az.y / (L + 3.)), s = T * (L + 3.) - k * .215; float y = dir.w + sin(s * 1.35 + az.x * 40.) * .15, l = dir.z + sin(s * .85 + az.x * 17.) * .2; float raya = ${liso ? '.62' : 'step(.3, fract(sin(k * 12.9898 + az.x * 78.233) * 43758.5))'}; vA = step(0., s) * smoothstep(0., .8, L - s) * smoothstep(0., .7, s) * raya; vec3 a = vec3(dir.x, 0., dir.y), b = vec3(-dir.y, 0., dir.x); vec3 p = org.xyz + a * (s + position.x * .185) + b * l + vec3(0., y, 0.) + (b * .6 + vec3(0., .75, 0.)) * position.y * .026; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
        fragmentShader: `varying float vA; void main(){ if (vA < .02) discard; gl_FragColor = vec4(vec3(${suave ? '1.' : '1.2'}), vA * ${suave ? '.55' : '.9'}); }`
      })
    );
    this.m.frustumCulled = false;
    this.m.renderOrder = 3;
  }

  poner(l: Corriente[]) {
    let i = 0;
    for (const f of l) {
      for (let q = 0; q < this.L; q++, i++) {
        const r = (n: number) => {
          const s = Math.sin((i + 1) * n) * 43758.5;
          return s - Math.floor(s);
        };

        this.at.org.setXYZW(i, f.x, f.y, f.z, f.largo);
        this.at.dir.setXYZW(
          i,
          f.dx,
          f.dz,
          ((q + r(3.1)) / this.L - 0.5) * f.ancho * 0.92,
          0.22 + r(7.7) * 0.85
        );
        this.at.az.setXYZW(i, r(12.9), 3.4 + f.fuerza * 0.55 + r(5.3) * 1.6, 0, 0);
      }
    }

    this.g.instanceCount = i;
    for (const a of Object.values(this.at)) {
      a.needsUpdate = true;
    }

    this.m.visible = i > 0;
  }
}

/** Una mira: hacia dónde sale el tiro (dir), hacia dónde apunta el tirador (jala) y, con Chip Shot, el camino por el aire */
export interface Apunte {
  dir: number;
  jala: number;
  arco?: V3[];
}
/** Puntas blancas con la fuerza al máximo. Cada una es una décima: con menos de una entera la pelota no sale */
export const PUNTAS = 10;
export const puntas = (f: number): number => Math.floor(f * PUNTAS + 1e-6);
/** Puntería 3D: tirador dorado que se estira detrás de la pelota, aro de segmentos en el piso y, adelante, una punta blanca por cada escalón de fuerza */
export class Mira {
  g = new THREE.Group();
  private anillo: THREE.InstancedMesh;
  private punta: THREE.InstancedMesh;
  private sombra: THREE.InstancedMesh;
  private blanco: THREE.InstancedMesh;
  private puntos: THREE.InstancedMesh;
  private tiros: {
    g: THREE.Group;
    aro: THREE.Mesh;
    banda: THREE.Mesh;
    mat: THREE.MeshStandardMaterial;
    sube: number;
    sale: number;
  }[];
  private pop = new Float32Array(PUNTAS);
  private hechas = 0;
  private tp = 0;
  private o = new THREE.Object3D();
  private c = new THREE.Color();
  private k = new THREE.Color();
  private ex = new THREE.Vector3();
  private ey = new THREE.Vector3();
  private ez = new THREE.Vector3();
  private mt = new THREE.Matrix4();
  private NS = 26;
  private MAX = 96;

  constructor() {
    this.anillo = new THREE.InstancedMesh(
      new RoundedBoxGeometry(0.17, 0.04, 0.1, 2, 0.015),
      new THREE.MeshBasicMaterial(),
      this.NS * 2
    );
    // punta: triángulo macizo con la base hundida, acostado y mirando a +x
    const s = new THREE.Shape();
    s.moveTo(-0.1, 0.23);
    s.lineTo(0.14, 0);
    s.lineTo(-0.1, -0.23);
    s.lineTo(-0.055, 0);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.05,
      bevelEnabled: true,
      bevelSize: 0.018,
      bevelThickness: 0.015,
      bevelSegments: 2
    }).rotateX(-Math.PI / 2);
    this.punta = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial(), this.MAX);
    this.sombra = new THREE.InstancedMesh(
      geo.clone().scale(1.5, 0.3, 1.3),
      new THREE.MeshBasicMaterial({ color: '#0b1430', transparent: true, opacity: 0.42, depthWrite: false }),
      this.MAX
    );
    this.blanco = new THREE.InstancedMesh(
      new RoundedBoxGeometry(0.2, 0.05, 0.09, 2, 0.015),
      new THREE.MeshBasicMaterial(),
      3 * 14
    );
    this.puntos = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.1, 14, 10),
      new THREE.MeshBasicMaterial(),
      3 * 40
    );
    const an = new THREE.Shape();
    an.absarc(0, 0, 0.37, 0, TAU, false);
    const hu = new THREE.Path();
    hu.absarc(0, 0, 0.215, 0, TAU, true);
    an.holes.push(hu);
    const gA = new THREE.ExtrudeGeometry(an, {
      depth: 0.07,
      bevelEnabled: true,
      bevelSize: 0.02,
      bevelThickness: 0.02,
      bevelSegments: 2,
      curveSegments: 40
    })
      .rotateX(-Math.PI / 2)
      .translate(0, -0.035, 0);
    // banda de largo 1: angosta en la pelota (x = 1) y ancha en el aro (x = 0)
    const b = new THREE.Shape();
    b.moveTo(0, 0.21);
    b.quadraticCurveTo(0.32, 0.115, 1, 0.125);
    b.lineTo(1, -0.125);
    b.quadraticCurveTo(0.32, -0.115, 0, -0.21);
    const gB = new THREE.ExtrudeGeometry(b, { depth: 0.07, bevelEnabled: false, curveSegments: 14 })
      .rotateX(-Math.PI / 2)
      .translate(0, -0.035, 0);
    this.tiros = [0, 1, 2].map(() => {
      const mat = new THREE.MeshStandardMaterial({ roughness: 0.34, metalness: 0.05 });
      mat.onBeforeCompile = sh => {
        sh.vertexShader = sh.vertexShader.replace(
          '#include <project_vertex>',
          '#include <project_vertex>\ngl_Position.z = gl_Position.z * .04 - gl_Position.w * .96;'
        );
      }; // siempre por delante de los muros, como en la mano

      const g = new THREE.Group();
      const aro = new THREE.Mesh(gA, mat);
      const banda = new THREE.Mesh(gB, mat);
      aro.castShadow = banda.castShadow = true;
      g.add(aro, banda);
      this.g.add(g);
      return { g, aro, banda, mat, sube: 0, sale: 0 };
    });
    this.g.add(this.anillo, this.sombra, this.punta, this.blanco, this.puntos);
    for (const m of [this.anillo, this.sombra, this.punta, this.blanco, this.puntos]) {
      m.frustumCulled = false;
    }

    this.sombra.renderOrder = 3;
    this.g.visible = false;
  }

  /** Amarillo → naranja → rojo */
  static color(f: number, c: THREE.Color) {
    return c.setHSL(0.122 - 0.122 * Math.pow(f, 0.9), 1, 0.5);
  }

  private n = 0;
  private np = 0;

  /** Una bolita del arco, con su sombra redonda en el piso para leer la altura */
  private punto(p: V3, e: number, luz: number, piso: number) {
    if (this.np >= 120) {
      return;
    }

    const o = this.o;
    o.position.set(p.x, p.y, p.z);
    o.rotation.set(0, 0, 0);
    o.scale.setScalar(e);
    o.updateMatrix();
    this.puntos.setMatrixAt(this.np, o.matrix);
    this.puntos.setColorAt(this.np++, this.k.setScalar(luz));
    if (piso === piso && piso < p.y - 0.3 && this.n < this.MAX) {
      this.punta.setMatrixAt(this.n, this.mt.makeScale(1e-4, 1e-4, 1e-4));
      this.punta.setColorAt(this.n, this.k);
      o.position.y = piso + 0.02;
      o.scale.set(e * 0.55, 1, e * 0.55);
      o.updateMatrix();
      this.sombra.setMatrixAt(this.n++, o.matrix);
    }
  }

  /** Una punta en p, mirando hacia (dx, dy, dz) */
  private flecha(p: V3, dx: number, dy: number, dz: number, e: number, luz: number, sombraY: number | null) {
    if (this.n >= this.MAX) {
      return;
    }

    const x = this.ex.set(dx, dy, dz).normalize();
    const z = this.ez;
    const y = this.ey;
    z.set(-x.z, 0, x.x).normalize();
    y.crossVectors(z, x);
    this.mt
      .makeBasis(x, y, z)
      .setPosition(p.x, p.y, p.z)
      .scale(this.o.scale.set(e, e, e));
    this.punta.setMatrixAt(this.n, this.mt);
    this.punta.setColorAt(this.n, this.k.setScalar(luz));
    const l = Math.hypot(dx, dz) || 1;
    this.o.position.set(p.x, sombraY ?? p.y - 0.03, p.z);
    this.o.rotation.set(0, Math.atan2(-dz / l, dx / l), 0);
    this.o.scale.setScalar(sombraY === null ? 1e-4 : e);
    this.o.updateMatrix();
    this.sombra.setMatrixAt(this.n++, this.o.matrix);
  }

  /** f: fuerza 0..1. tira: tiene el tirador agarrado; si no, solo queda el aro del piso. l: una mira, o las tres de One Too Many */
  poner(
    p: V3,
    r: number,
    f: number,
    tira: boolean,
    l: Apunte[],
    y: (x: number, z: number) => number,
    t: number,
    k = 1
  ) {
    this.g.visible = true;
    const c = Mira.color(f, this.c);
    const base = p.y - r;
    const alto = (x: number, z: number) => {
      const h = y(x, z);
      return h === h && Math.abs(h - base) < 1.6 ? h : base;
    };

    const sobre = (x: number, z: number) => {
      const h = y(x, z);
      if (h !== h) {
        return base + 0.5;
      }

      if (Math.abs(h - base) < 1.6) {
        return h;
      }

      return base;
    };

    const tr = tira ? f * PUNTAS : 0;
    const van = tira ? puntas(f) : 0;
    const dt = Math.max(0, Math.min(0.1, t - this.tp));
    this.tp = t;
    for (let i = 0; i < PUNTAS; i++) {
      this.pop[i] = i < van && i >= this.hechas ? 1 : this.pop[i] * Math.exp(-dt * 9);
    }

    this.hechas = van;
    // aro del piso: dos vueltas de baldositas blancas; se van tiñendo con cada punta
    const luz = Math.round((van / PUNTAS) * this.NS);
    let q = 0;
    for (let v = 0; v < 2; v++) {
      for (let i = 0; i < this.NS; i++, q++) {
        const a = ((i + v * 0.5) / this.NS) * TAU + t * 0.22;
        const R = r + 0.74 + v * 0.13;
        const x = p.x + Math.cos(a) * R;
        const z = p.z - Math.sin(a) * R;
        const on = tira && i < luz;
        const vis = v === 0 || Math.sin(i * 2.4 + t * 2.2) > 0.15;
        this.o.position.set(x, alto(x, z) + 0.03 + (on ? 0.015 : 0), z);
        this.o.rotation.set(0, a + Math.PI / 2, 0);
        this.o.scale.setScalar(vis ? 1 - v * 0.28 : 1e-4);
        this.o.updateMatrix();
        this.anillo.setMatrixAt(q, this.o.matrix);
        this.anillo.setColorAt(q, on ? this.k.copy(c).multiplyScalar(1.1) : this.k.setScalar(v ? 0.7 : 0.98));
      }
    }

    this.anillo.instanceMatrix.needsUpdate = this.anillo.instanceColor!.needsUpdate = true;
    // puntas blancas: la que está creciendo es gris y chica, y al completarse salta y queda blanca. Con Chip Shot, el arco por el aire
    this.n = this.np = 0;
    let nb = 0;
    if (tr > 0.15) {
      for (const { dir, arco } of l) {
        if (arco && arco.length > 2) {
          let rec = 0;
          const tot = arco.reduce(
            (a, v, i) =>
              i ? a + Math.hypot(v.x - arco[i - 1].x, v.y - arco[i - 1].y, v.z - arco[i - 1].z) : 0,
            0
          );
          const paso = Math.max(0.55, tot / 24);
          const mov = (t * 1.5) % 1;
          let sig = r + 0.3 + mov * paso;
          let i0 = 0;
          for (let i = 1; i < arco.length; i++) {
            const a = arco[i - 1];
            const b = arco[i];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dz = b.z - a.z;
            const d = Math.hypot(dx, dy, dz);
            while (sig <= rec + d && d > 0) {
              const u = (sig - rec) / d;
              const P = { x: a.x + dx * u, y: a.y + dy * u, z: a.z + dz * u };
              const h = y(P.x, P.z);
              this.punto(
                P,
                (0.72 + 0.3 * Math.min(1, sig / tot) + tot * 0.012) *
                  k *
                  Math.min(1, i0 ? 1 : mov * 1.4) *
                  Math.min(1, (tot - sig) / paso + 0.3),
                0.97,
                h
              );
              i0++;
              sig += paso;
            }

            rec += d;
          }

          const F = arco[arco.length - 1];
          const h = y(F.x, F.z);
          if (h === h) {
            this.punto({ x: F.x, y: h + 0.09, z: F.z }, 1.5 * k, 1, NaN);
          }

          if (h === h && F.y - h < 1) {
            for (let i = 0; i < 14; i++) {
              const a = (i / 14) * TAU - t * 0.9;
              const R = (0.52 + Math.sin(t * 5) * 0.05) * Math.min(1.7, 1 + tot * 0.03);
              this.o.position.set(F.x + Math.cos(a) * R, h + 0.04, F.z - Math.sin(a) * R);
              this.o.rotation.set(0, a + Math.PI / 2, 0);
              this.o.scale.setScalar(1);
              this.o.updateMatrix();
              this.blanco.setMatrixAt(nb, this.o.matrix);
              this.blanco.setColorAt(nb++, tira ? this.k.copy(c).multiplyScalar(1.1) : this.k.setScalar(1));
            }
          }
        } else {
          const dx = Math.cos(dir);
          const dz = -Math.sin(dir);
          const lleno = van === PUNTAS;
          for (let i = 0; i < PUNTAS && i < tr; i++) {
            const e = Math.min(1, tr - i);
            const si = i < van;
            const s = r + 0.3 + i * 0.53 * k;
            const x = p.x + dx * s;
            const z = p.z + dz * s;
            const h = sobre(x, z);
            const h2 = sobre(x + dx * 0.2, z + dz * 0.2);
            this.flecha(
              { x, y: h + 0.1 + this.pop[i] * 0.12, z },
              dx,
              Math.max(-1, Math.min(1, (h2 - h) / 0.2)),
              dz,
              (si ? 1 + this.pop[i] * 0.55 + (lleno ? 0.12 : 0) : 0.3 + e * 0.45) * k * 0.96,
              si ? 1 + (lleno ? 0.25 : this.pop[i] * 0.3) : 0.52 + e * 0.16,
              h + 0.018
            );
          }
        }
      }
    }

    for (const m of [this.punta, this.sombra]) {
      m.count = this.n;
      m.instanceMatrix.needsUpdate = true;
    }

    if (this.punta.instanceColor) {
      this.punta.instanceColor.needsUpdate = true;
    }

    this.puntos.count = this.np;
    if (this.np) {
      this.puntos.instanceMatrix.needsUpdate = true;
      this.puntos.instanceColor!.needsUpdate = true;
    }

    this.blanco.count = nb;
    if (nb) {
      this.blanco.instanceMatrix.needsUpdate = true;
      this.blanco.instanceColor!.needsUpdate = true;
    }

    // tirador: el aro se aleja al estirar y la banda lo une a la pelota
    this.tiros.forEach((T, i) => {
      const a = l[i];
      T.g.visible = !!a;
      if (!a) {
        return;
      }

      T.mat.color.copy(c);
      T.mat.emissive.copy(c);
      T.mat.emissiveIntensity = 0.16 + f * 0.32;
      const q0 = T.sale;
      T.sale += ((tira ? 1 : 0) - q0) * (1 - Math.exp(-dt * 16));
      if (!tira) {
        T.sale = 0;
      }

      T.g.visible = T.sale > 0.02;
      const L = r + (0.52 + f * 2.05) * T.sale;
      const ja = a.jala;
      const ca = Math.cos(ja);
      const sa = -Math.sin(ja);
      const x = p.x - ca * L;
      const z = p.z - sa * L;
      const dentro = [0, 0.4, -0.4].every(d => {
        const q = y(x - ca * d, z - sa * d);
        return q === q && Math.abs(q - base) < 1.6;
      });
      T.sube += ((dentro ? 0 : 0.46) - T.sube) * 0.16;
      const h = Math.max(alto(x, z), base - 0.1) + 0.13 + T.sube;
      const y0 = p.y - r * 0.25;
      const D = Math.hypot(L, h - y0);
      const inc = Math.atan2(y0 - h, L);
      T.g.position.set(x, h, z);
      T.g.rotation.set(0, ja, inc, 'YZX');
      const g = (0.45 + 0.55 * T.sale) * (1 + f * 0.1);
      T.banda.position.set(0.3 * g, 0, 0);
      T.banda.scale.set(Math.max(0.05, D - 0.3 * g - r * 0.8), 1, 1 - f * 0.25);
      T.aro.scale.setScalar(g);
    });
  }

  ocultar() {
    this.g.visible = false;
  }
}

/** Tornado: embudo con bandas en espiral y cubitos que giran alrededor */
export class Vortice {
  g = new THREE.Group();
  private cubos: THREE.InstancedMesh;
  private o = new THREE.Object3D();
  private u: { value: number };
  private f = Math.random() * 9;

  constructor(color = '#7cc4f2', opaco = 1) {
    this.u = { value: opaco };
    const mat = (v: number, q: number) =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: { uT: U.uT, c: { value: new THREE.Color(color) }, o: this.u },
        vertexShader: `uniform float uT; varying vec2 vUv; void main(){ vUv = uv; vec3 p = position; float h = uv.y; p.x += sin(uT * 2.3 + h * 3.4) * h * .42; p.z += cos(uT * 1.9 + h * 3.) * h * .42; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
        fragmentShader: `uniform float uT, o; uniform vec3 c; varying vec2 vUv; ${RUIDO} void main(){ float a = vUv.x * 6.28318, b = sin(a * ${q}. + vUv.y * 17. - uT * ${v}.); float n = ruido(vec2(vUv.x * 9. - uT * 2.4, vUv.y * 7. - uT * 1.5)); float k = smoothstep(.1, .75, b * .6 + n * .75); gl_FragColor = vec4(mix(c * .55, vec3(1.02), k), (.26 + k * .6) * smoothstep(0., .06, vUv.y) * (1. - smoothstep(.8, 1., vUv.y)) * o); }`
      });
    const emb = (r: number, h: number) => {
      const p: THREE.Vector2[] = [];
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        p.push(new THREE.Vector2((0.16 + Math.pow(t, 1.7) * 1.25) * r, t * h));
      }

      return new THREE.LatheGeometry(p, 36);
    };

    this.g.add(new THREE.Mesh(emb(1, 3.4), mat(11, 2)), new THREE.Mesh(emb(0.62, 3), mat(15, 3)));
    this.cubos = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.13, 0.13, 0.13),
      new THREE.MeshBasicMaterial({ color: brillo(color, 1.25) }),
      22
    );
    this.cubos.frustumCulled = false;
    this.g.add(this.cubos);
  }

  actualizar(t: number) {
    for (let i = 0; i < 22; i++) {
      const h = (i / 22 + t * 0.23) % 1;
      const r = 0.35 + Math.pow(h, 1.5) * 1.35;
      const a = t * (6.5 - h * 2.5) + i * 2.4 + this.f;
      this.o.position.set(Math.cos(a) * r, h * 3.1, Math.sin(a) * r);
      this.o.rotation.set(a, a * 1.3, 0);
      this.o.scale.setScalar(1.2 - h * 0.5);
      this.o.updateMatrix();
      this.cubos.setMatrixAt(i, this.o.matrix);
    }

    this.cubos.instanceMatrix.needsUpdate = true;
  }
}

/** Agujero negro: esfera oscura, disco de luz que gira y un remolino en el piso hasta donde atrae */
export function agujeroNegro(alcance: number): THREE.Group {
  const g = new THREE.Group();
  const disco = (r: number, cuerpo: string) =>
    new THREE.Mesh(
      new THREE.CircleGeometry(r, 48).rotateX(-Math.PI / 2),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
        uniforms: { uT: U.uT },
        vertexShader:
          'varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `uniform float uT; varying vec2 v; ${RUIDO} void main(){ float r = length(v), a = atan(v.y, v.x); ${cuerpo} }`
      })
    );
  const luz = disco(
    1.05,
    'float n = ruido(vec2(a * 2.5 + 8. + uT * 3.5, r * 9.)); float k = smoothstep(.42, .55, r) * (1. - smoothstep(.62, 1., r)); gl_FragColor = vec4(mix(vec3(1.25, .12, .85), vec3(1.7, .75, .15), n) * (.6 + n * .8), k * (.55 + n * .45));'
  );
  luz.position.y = 0.27;
  luz.rotation.set(0.2, 0, 0.1);
  const piso = disco(
    alcance,
    'float s = sin(a * 3. + log(r + .05) * 9. + uT * 4.); gl_FragColor = vec4(vec3(.32, .08, .6), (.12 + .3 * smoothstep(.2, 1., s)) * (1. - smoothstep(.7, 1., r)) * smoothstep(.05, .2, r));'
  );
  piso.position.y = 0.02;
  const base = new THREE.Mesh(
    fundir(
      [
        { g: cil(0.55, 0.6, 0.1, 36), c: '#5a2fd0', p: [0, 0.05, 0] },
        {
          g: new THREE.TorusGeometry(0.5, 0.05, 10, 36),
          c: '#a98be8',
          p: [0, 0.11, 0],
          r: [Math.PI / 2, 0, 0]
        }
      ],
      true
    ),
    matColor({ roughness: 0.3 })
  );
  const nucleo = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 28, 20),
    new THREE.MeshBasicMaterial({ color: '#050208' })
  );
  nucleo.position.y = 0.12;
  nucleo.scale.y = 0.62;
  base.castShadow = nucleo.castShadow = true;
  g.add(piso, base, nucleo, luz);
  return g;
}

/** Tres luces en arco sobre el disco y un número que flota: las vidas que le quedan a un bumper puesto */
export class Vidas {
  g = new THREE.Group();
  private arcos: THREE.Mesh[];
  private num: THREE.Sprite;
  private queda = -1;
  private salto = 0;
  static COL = ['#ff3b3b', '#ffb000', '#25d366'];
  private static tex: THREE.Texture[] = [];

  private static numero(n: number) {
    return (Vidas.tex[n] ??= (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const x = c.getContext('2d')!;
      x.beginPath();
      x.arc(64, 64, 58, 0, TAU);
      x.fillStyle = '#1b1430';
      x.fill();
      x.beginPath();
      x.arc(64, 64, 49, 0, TAU);
      x.fillStyle = Vidas.COL[n - 1];
      x.fill();
      x.fillStyle = '#ffffff';
      x.strokeStyle = '#1b1430';
      x.lineWidth = 12;
      x.lineJoin = 'round';
      x.font = '900 76px Bungee, Rubik, sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.strokeText(String(n), 64, 70);
      x.fillText(String(n), 64, 70);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })());
  }

  constructor(
    private alto: number,
    radio: number
  ) {
    this.arcos = [0, 1, 2].map(i => {
      const s = new THREE.Shape();
      const a0 = (i * TAU) / 3 + 0.16;
      const a1 = ((i + 1) * TAU) / 3 - 0.16;
      s.absarc(0, 0, radio, a0, a1, false);
      s.absarc(0, 0, radio - 0.11, a1, a0, true);
      const m = new THREE.Mesh(
        new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: false, curveSegments: 14 }).rotateX(
          -Math.PI / 2
        ),
        new THREE.MeshBasicMaterial()
      );
      m.position.y = alto;
      return m;
    });
    this.num = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false }));
    this.g.add(...this.arcos, this.num);
  }

  poner(n: number, t: number, dt: number) {
    if (n !== this.queda) {
      if (this.queda > 0) {
        this.salto = 1;
      }

      this.queda = n;
      this.num.visible = n > 0;
      if (n > 0) {
        this.num.material.map = Vidas.numero(n);
        this.num.material.needsUpdate = true;
      }

      this.arcos.forEach((a, i) =>
        (a.material as THREE.MeshBasicMaterial).color
          .set(i < n ? Vidas.COL[n - 1] : '#2a2438')
          .multiplyScalar(i < n ? 1.25 : 1)
      );
    }

    this.salto = Math.max(0, this.salto - dt * 2.4);
    const e = 0.42 * (1 + this.salto * 0.9);
    this.num.scale.set(e, e, 1);
    this.num.position.y = this.alto + 0.42 + Math.sin(t * 2.6) * 0.04 + this.salto * 0.25;
  }
}

void bola;
