import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { M } from '../configuracion/medidas';
import { CLASES } from '../configuracion/poderes';
import { distSeg, enCaja } from '../mundo/geometria';
import { AI, LI } from '../mundo/impulsos';
import { posMovil } from '../mundo/mecanismos';
import { suelo } from '../mundo/suelo';
import type { Impulso, Mundo, Paso } from '../mundo/tipos';
import type { Ambientacion, V3 } from '../tipos';
import { ADORNOS, ASPECTOS, geoAdorno } from './adornos';
import { Aero, matBurbuja, NIVEL_MAR } from './aero';
import { rumbo as haciaHoyo } from './camara';
import { Corrientes } from './efectos';
import { CIELO, matCancha, RUIDO, U } from './materiales';
import {
  alturaMastil,
  banderas,
  CHORRO,
  gAroPortal,
  gAroViento,
  gBumperGel,
  gCubo,
  gHelice,
  gSaltadorGel,
  gSignoGel,
  matBarra,
  matCubo,
  VORTICE
} from './mecaero';
import type { Sitio } from './personajes';
import { COLOR_PORTAL, type Tema } from './temas';
import { azar, brillo, caja, cil, fundir, matColor, soltar, TAU, type Pieza } from './util';
import { matAero, matGel } from './vidrio';

export interface Lugar {
  m: Mundo;
  o: V3;
}
/** Adorno ya ubicado en la cancha armada */
interface Puesto extends V3 {
  id: string;
  v: number;
  g: number;
  s: [number, number, number];
}
/** Acomoda los hoyos como torres vecinas, en filas que van y vuelven: con 6, 1-2-3 adelante y 4-5-6 detrás */
export function repartir(ms: Mundo[], aire = false): Lugar[] {
  const marco = ms.map(m => {
    let { x0, x1, z0, z1 } = m.caja;
    const mas = (x: number, z: number, a: number, b = a) => {
      x0 = Math.min(x0, x - a);
      x1 = Math.max(x1, x + a);
      z0 = Math.min(z0, z - b);
      z1 = Math.max(z1, z + b);
    };

    for (const v of m.ventiladores) {
      mas(v.x, v.z, 1);
    }

    if (aire) {
      const d = m.datos;
      for (const [x, v, a, b, , g] of d.torres ?? []) {
        const c = Math.abs(Math.cos((g * Math.PI) / 180)) / 2;
        const s = Math.abs(Math.sin((g * Math.PI) / 180)) / 2;
        mas(x, -v, a * c + b * s, a * s + b * c);
      }

      for (const [id, x, v, , , s] of d.adornos ?? []) {
        mas(x, -v, (ADORNOS[id]?.r ?? 1) * s);
      }

      for (const [x, v] of d.gradas ?? []) {
        mas(x, -v, 1.1);
      }
    }

    return { x0, x1, z0, z1 };
  });
  const alto = [0, -1.6, 0.8, -0.6, 1.4, -2];
  const n = ms.length;
  const C = Math.min(n, Math.ceil(Math.sqrt(n * 1.5)));
  const res: Lugar[] = [];
  let x = 0;
  for (let c = 0; c < C; c++) {
    const fila: number[] = [];
    for (let f = 0; f * C < n; f++) {
      const k = f * C + (f % 2 ? C - 1 - c : c);
      if (k < n) {
        fila.push(k);
      }
    }

    const anc = Math.max(...fila.map(k => marco[k].x1 - marco[k].x0));
    const cx = x + anc / 2;
    let z = [0, 3, -2][c % 3];
    for (const k of fila) {
      const q = marco[k];
      res[k] = { m: ms[k], o: { x: cx - (q.x0 + q.x1) / 2, y: alto[k % 6] - ms[k].salida.y, z: z - q.z1 } };
      z -= q.z1 - q.z0 + 5.5;
    }

    x += anc + 5.5;
  }

  return res;
}
/** Junta triángulos con color y datos extra para el shader */
class Malla {
  /** con contorno, los biseles casi desaparecen: si no, salen dos líneas pegadas */ bisel = 1;
  p: number[] = [];
  c: number[] = [];
  a: number[] = [];
  private k = new THREE.Color();

  tri(a: number[], b: number[], c: number[], col: THREE.ColorRepresentation, aux: number[][]) {
    this.k.set(col);
    this.p.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) {
      this.c.push(this.k.r, this.k.g, this.k.b);
      this.a.push(...(aux[i] ?? aux[0]));
    }
  }

  cuad(
    a: number[],
    b: number[],
    c: number[],
    d: number[],
    col: THREE.ColorRepresentation,
    aux: number[][] = [[-1, 0, 0, 0]]
  ) {
    const x = (i: number) => aux[i] ?? aux[0];
    this.tri(a, b, c, col, [x(0), x(1), x(2)]);
    this.tri(a, c, d, col, [x(0), x(2), x(3)]);
  }

  /** Igual, mirando para el otro lado */
  inv(
    a: number[],
    b: number[],
    c: number[],
    d: number[],
    col: THREE.ColorRepresentation,
    aux: number[][] = [[-1, 0, 0, 0]]
  ) {
    this.cuad(d, c, b, a, col, aux.length > 1 ? [...aux].reverse() : aux);
  }

  /** Prisma con el canto de arriba biselado. esq en planta, cualquier sentido */
  prisma(
    esq: number[][],
    y0: number,
    y1: number,
    b: number,
    lado: THREE.ColorRepresentation,
    tapa: THREE.ColorRepresentation
  ) {
    b *= this.bisel;
    let s = 0;
    esq.forEach((p, i) => {
      const q = esq[(i + 1) % esq.length];
      s += p[0] * q[1] - q[0] * p[1];
    });
    const e = s > 0 ? [...esq].reverse() : esq;
    const cx = e.reduce((a, p) => a + p[0], 0) / e.length;
    const cz = e.reduce((a, p) => a + p[1], 0) / e.length;
    const n = e.length;
    const en = e.map(([x, z]) => {
      const d = Math.hypot(x - cx, z - cz);
      const k = Math.max(0.3, 1 - (b * 1.4) / d);
      return [cx + (x - cx) * k, cz + (z - cz) * k];
    });
    for (let i = 0; i < n; i++) {
      const p = e[i];
      const q = e[(i + 1) % n];
      const u = en[i];
      const w = en[(i + 1) % n];
      this.cuad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1 - b, q[1]], [p[0], y1 - b, p[1]], lado);
      this.cuad([p[0], y1 - b, p[1]], [q[0], y1 - b, q[1]], [w[0], y1, w[1]], [u[0], y1, u[1]], tapa);
      if (i > 0 && i < n - 1) {
        this.tri([en[0][0], y1, en[0][1]], [en[i][0], y1, en[i][1]], [en[i + 1][0], y1, en[i + 1][1]], tapa, [
          [-1, 0, 0, 0]
        ]);
      }
    }
  }

  cubo(
    x: number,
    z: number,
    w: number,
    d: number,
    y0: number,
    y1: number,
    lado: THREE.ColorRepresentation,
    tapa: THREE.ColorRepresentation,
    b = 0.05,
    ang = 0
  ) {
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const h = (u: number, v: number) => [x + u * c + v * s, z - u * s + v * c];
    this.prisma(
      [h(-w / 2, -d / 2), h(w / 2, -d / 2), h(w / 2, d / 2), h(-w / 2, d / 2)],
      y0,
      y1,
      b,
      lado,
      tapa
    );
  }

  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('aux', new THREE.Float32BufferAttribute(this.a, 4));
    g.computeVertexNormals();
    return g;
  }
}
/** Un mecanismo repetido en todos los hoyos: una sola llamada de dibujo */
class Serie<T> {
  im: THREE.InstancedMesh;
  pulso: number[];
  private o = new THREE.Object3D();

  constructor(
    g: THREE.BufferGeometry,
    mat: THREE.Material,
    public l: { k: number; i: number; d: T; o: V3 }[],
    padre: THREE.Group,
    sombra = true
  ) {
    this.im = new THREE.InstancedMesh(g, mat, Math.max(1, l.length));
    this.im.count = l.length;
    this.im.frustumCulled = false;
    this.im.castShadow = sombra;
    this.im.receiveShadow = true;
    this.pulso = l.map(() => 0);
    padre.add(this.im);
  }

  poner(i: number, f: (o: THREE.Object3D) => void) {
    this.o.position.set(0, 0, 0);
    this.o.rotation.set(0, 0, 0);
    this.o.scale.set(1, 1, 1);
    f(this.o);
    this.o.updateMatrix();
    this.im.setMatrixAt(i, this.o.matrix);
    this.im.instanceMatrix.needsUpdate = true;
  }

  golpe(k: number, i: number) {
    const q = this.l.findIndex(x => x.k === k && x.i === i);
    if (q >= 0) {
      this.pulso[q] = 1;
    }
  }
}
const aclara = (c: string, k: number) => new THREE.Color(c).lerp(new THREE.Color('#ffffff'), k);
const oscurece = (c: string, k: number) => new THREE.Color(c).multiplyScalar(1 - k);
const rumbo = (d: { dx: number; dz: number }) => Math.atan2(-d.dz, d.dx);
/** Un borde que lleva a otra isla: lo que mide se saca de la matriz, así las flechas no se estiran */
const BORDE = (cuerpo: string) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
    uniforms: { uT: U.uT },
    vertexShader:
      'varying vec2 vUv; varying vec3 vC; varying float vL; void main(){ vUv = uv; vC = instanceColor; vL = length(instanceMatrix[0].xyz); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uT; varying vec2 vUv; varying vec3 vC; varying float vL; void main(){ ${cuerpo} }`
  });
/** Bordes portal: una franja con flechas que salen, una cortina de luz baja y un poste en cada punta, todo del color del par */
class Bordes {
  private s: Serie<Paso>[];
  private c = new THREE.Color();

  constructor(
    l: { k: number; i: number; d: Paso; o: V3 }[],
    ms: { m: Mundo; o: V3 }[],
    padre: THREE.Group,
    pleno: boolean
  ) {
    const piso = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, -0.5);
    const cort = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
    const poste = fundir(
      [
        { g: new RoundedBoxGeometry(0.24, 0.86, 0.24, 2, 0.06), c: '#ffffff', p: [0, 0.2, 0] },
        { g: new THREE.SphereGeometry(0.13, 14, 10), c: '#ffffff', p: [0, 0.7, 0] }
      ],
      true
    );
    const k = pleno ? '1.7' : '1.12';
    this.s = [
      new Serie(
        piso,
        BORDE(
          `float n = max(1., floor(vL / .9 + .5)), x = abs(fract(vUv.x * n) - .5) * 2., y = 1. - vUv.y; float s = fract(y * 1.25 + x * .42 - uT * .55), f = smoothstep(.3, .36, s) * (1. - smoothstep(.72, .78, s)); vec3 c = mix(vC * .5, vC * ${k} + .06, f); c = mix(c, vec3(.93), smoothstep(.88, .9, y)); gl_FragColor = vec4(c, smoothstep(0., .22, y)); `
        ),
        l,
        padre,
        false
      ),
      new Serie(
        cort,
        BORDE(
          `float y = vUv.y, x = vUv.x * vL; float s = .6 + .4 * sin(x * 5.2 + sin(uT * .5 + x) * .8) * sin(x * 2.1 - uT * .7); gl_FragColor = vec4(mix(vec3(1.), vC * ${k}, .35 + y * .65), pow(1. - y, 1.6) * (.18 + .3 * s));`
        ),
        l,
        padre,
        false
      ),
      new Serie(
        poste,
        matColor({ roughness: 0.3 }),
        l.flatMap(q => [q, q]),
        padre
      )
    ];
    const X = new THREE.Vector3();
    const Y = new THREE.Vector3();
    const Z = new THREE.Vector3();
    const B = new THREE.Matrix4();
    const Q = new THREE.Quaternion();
    l.forEach(({ k, d, o }, i) => {
      const m = ms[k].m;
      const dir = d.a.x * d.nz - d.a.z * d.nx < d.b.x * d.nz - d.b.z * d.nx ? 1 : -1;
      const a = dir > 0 ? d.a : d.b;
      const b = dir > 0 ? d.b : d.a;
      const h = suelo(m, d.x - d.nx * 0.55, d.z - d.nz * 0.55);
      X.set(b.x - a.x, b.y - a.y, b.z - a.z);
      const L = X.length();
      X.normalize();
      Z.set(d.nx, h === h && Math.abs(h - d.y) < 0.6 ? (d.y - h) / 0.55 : 0, d.nz);
      Z.addScaledVector(X, -Z.dot(X)).normalize();
      Y.crossVectors(Z, X);
      B.makeBasis(X, Y, Z);
      Q.setFromRotationMatrix(B);
      const en = (e: THREE.Object3D, y = 0) => {
        e.position.set(d.x + o.x, d.y + o.y + y, d.z + o.z);
        e.quaternion.copy(Q);
      };

      this.s[0].poner(i, e => {
        en(e, 0.016);
        e.scale.set(L, 1, 0.62);
      });
      this.s[1].poner(i, e => {
        en(e);
        e.scale.set(L, 1.25, 1);
      });
      [a, b].forEach((q, j) =>
        this.s[2].poner(i * 2 + j, e => {
          e.position.set(
            q.x + o.x + X.x * (j ? 0.1 : -0.1) + d.nx * 0.06,
            q.y + o.y,
            q.z + o.z + X.z * (j ? 0.1 : -0.1) + d.nz * 0.06
          );
          e.rotation.y = Math.atan2(-X.z, X.x);
        })
      );
      this.pinta(i, 0);
    });
  }

  private pinta(i: number, p: number) {
    this.c.set(COLOR_PORTAL[this.s[0].l[i].d.color % COLOR_PORTAL.length]).multiplyScalar(1 + p * 1.4);
    this.s[0].im.setColorAt(i, this.c);
    this.s[1].im.setColorAt(i, this.c);
    for (const j of [0, 1]) {
      this.s[2].im.setColorAt(i * 2 + j, this.c);
    }

    for (const s of this.s) {
      s.im.instanceColor!.needsUpdate = true;
    }
  }

  golpe(k: number, i: number) {
    this.s[0].golpe(k, i);
  }

  mover(dt: number) {
    const P = this.s[0].pulso;
    P.forEach((p, i) => {
      if (p > 0) {
        P[i] = Math.max(0, p - dt * 2);
        this.pinta(i, P[i]);
      }
    });
  }
}
/** Copas que suman golpes: un aro de color y, adelante, su cartel pintado en el piso. Todo en una sola malla; la textura tiene un cuadro por puntaje */
const SUMAN = ['#3c9a5f', '#e08a34', '#d24a43'];
function puntajes(l: { m: Mundo; o: V3 }[], padre: THREE.Group) {
  const p: number[] = [];
  const uv: number[] = [];
  const ix: number[] = [];
  const R = M.RH + 0.05;
  const B = 0.11;
  for (const { m, o } of l) {
    if (m.hoyos.some(h => h.suma)) {
      for (const h of m.hoyos) {
        const n = Math.min(9, h.suma);
        const alto = (x: number, z: number) => {
          const y = suelo(m, x, z);
          return (Math.abs(y - h.y) < 1.5 ? y : h.y) + 0.014;
        };

        const U = (u: number, v: number) => [((n % 5) + u) / 5, 1 - (Math.floor(n / 5) + 1 - v) / 2];
        const pto = (x: number, z: number, u: number, v: number, y = alto(x, z)) => {
          p.push(x + o.x, y + o.y, z + o.z);
          uv.push(...U(u, v));
        };

        let b = p.length / 3;
        for (let i = 0; i <= 40; i++) {
          const a = (i / 40) * TAU;
          const c = Math.cos(a);
          const s = Math.sin(a);
          pto(h.x + c * R, h.z + s * R, 0.5, 0.07, h.y + 0.014);
          pto(h.x + c * (R + B), h.z + s * (R + B), 0.5, 0.07);
          if (i) {
            ix.push(b + i * 2 - 2, b + i * 2, b + i * 2 - 1, b + i * 2, b + i * 2 + 1, b + i * 2 - 1);
          }
        }

        // el cartel va del lado de la salida, donde haya piso libre
        const D = Math.hypot(m.salida.x - h.x, m.salida.z - h.z) || 1;
        const d = R + B + 0.4;
        const libre = (c: number, s: number) =>
          [-0.42, 0, 0.42].every(w =>
            [-0.28, 0.28].every(q => {
              const x = h.x + c * (d + q) - s * w;
              const z = h.z + s * (d + q) + c * w;
              return (
                Math.abs(suelo(m, x, z) - h.y) < 0.6 &&
                !m.cajas.some(k => {
                  const [u, v] = enCaja(k, x, z);
                  return Math.abs(u) < k.w / 2 && Math.abs(v) < k.d / 2;
                })
              );
            })
          );
        let g: [number, number] | null = null;
        let q = -Infinity;
        for (let i = 0; i < 8; i++) {
          const c = Math.cos((i * TAU) / 8);
          const s = Math.sin((i * TAU) / 8);
          const k = (c * (m.salida.x - h.x) + s * (m.salida.z - h.z)) / D - (i % 2 ? 0.2 : 0);
          if (k > q && libre(c, s)) {
            q = k;
            g = [c, s];
          }
        }

        if (!g) {
          continue;
        }

        const [c, s] = g;
        b = p.length / 3;
        for (let i = 0; i <= 4; i++) {
          for (const w of [-0.45, 0.45]) {
            const r = d + 0.3 - i * 0.15;
            pto(h.x + c * r + s * w, h.z + s * r - c * w, w > 0 ? 1 : 0, i / 4);
            if (i && w > 0) {
              ix.push(b + i * 2 - 2, b + i * 2 - 1, b + i * 2, b + i * 2 - 1, b + i * 2 + 1, b + i * 2);
            }
          }
        }
      }
    }
  }

  if (!ix.length) {
    return;
  }

  const W = 192;
  const H = 128;
  const L = document.createElement('canvas');
  L.width = W * 5;
  L.height = H * 2;
  const x = L.getContext('2d')!;
  x.font = '900 84px Bungee, Rubik, sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  for (let n = 0; n < 10; n++) {
    const X = (n % 5) * W;
    const Y = Math.floor(n / 5) * H;
    x.fillStyle = SUMAN[Math.min(2, n)];
    x.fillRect(X, Y, W, H);
    x.fillStyle = '#ffffff';
    x.fillText('+' + n, X + W / 2, Y + H / 2 + 5);
  }

  const t = new THREE.CanvasTexture(L);
  const ge = new THREE.BufferGeometry();
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  ge.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  ge.setIndex(ix);
  ge.computeVertexNormals();
  const me = new THREE.Mesh(
    ge,
    new THREE.MeshStandardMaterial({
      map: t,
      roughness: 0.7,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3
    })
  );
  me.receiveShadow = true;
  padre.add(me);
}
/** Los aceleradores en una sola malla, cada uno acostado sobre el piso que tiene debajo */
function alfombras(l: { d: Impulso; o: V3 }[]) {
  const p: number[] = [];
  const uv: number[] = [];
  const ix: number[] = [];
  for (const { d, o } of l) {
    const llano = d.ys.every(y => y === d.y);
    const n = llano ? 1 : LI;
    const a = llano ? 1 : AI;
    const b = p.length / 3;
    for (let i = 0; i <= n; i++) {
      for (let k = 0; k <= a; k++) {
        const l = (i / n - 0.5) * d.largo;
        const w = (k / a - 0.5) * d.ancho;
        p.push(
          d.x + o.x + d.dx * l + d.dz * w,
          (llano ? d.y : d.ys[i * (a + 1) + k]) + o.y + 0.02,
          d.z + o.z + d.dz * l - d.dx * w
        );
        uv.push(i / n, k / a);
      }
    }

    for (let i = 0; i < n; i++) {
      for (let k = 0; k < a; k++) {
        const q = b + i * (a + 1) + k;
        const r = q + a + 1;
        ix.push(q, r, q + 1, q + 1, r, r + 1);
      }
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  return g;
}
/** Bandera con su número: paño grueso con cola de golondrina */
function numeros(t: Tema, l: number[], filas: number): THREE.CanvasTexture {
  const A = Math.min(192, Math.floor(4096 / filas));
  const c = document.createElement('canvas');
  c.width = 1536;
  c.height = A * filas;
  const x = c.getContext('2d')!;
  for (let i = 0; i < l.length; i++) {
    const X = (i % 6) * 256;
    x.setTransform(1, 0, 0, A / 192, 0, ((i / 6) | 0) * A);
    x.fillStyle = '#ffffff';
    x.fillRect(X, 0, 256, 192);
    x.fillStyle = t.bandera;
    x.fillRect(X + 13, 13, 240, 166);
    x.beginPath();
    x.arc(X + 100, 96, 62, 0, TAU);
    x.fillStyle = '#ffffff';
    x.fill();
    x.fillStyle = '#1b1430';
    x.font = '900 96px Bungee, Rubik, sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(String(l[i]), X + 100, 102);
  }

  const r = new THREE.CanvasTexture(c);
  r.colorSpace = THREE.SRGBColorSpace;
  r.anisotropy = 4;
  return r;
}
/** Caja de poderes: marco blanco gordo como el borde de las torres, esquinas doradas y, en cada cara, baldosas del color de una familia de poderes con un "?" en relieve. El punto del signo es una pelota de golf */
function gCaja(): THREE.BufferGeometry {
  const L = 0.64;
  const B = 0.1;
  const m = L / 2 - B / 2;
  const in_ = L / 2 - 0.035;
  const l: Pieza[] = [];
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const v = new THREE.Vector3();
  const signo = (k: number) => {
    const s = new THREE.Shape();
    [
      [-0.135, 0.19],
      [0.095, 0.19],
      [0.135, 0.15],
      [0.135, 0.015],
      [0.095, -0.025],
      [0.05, -0.025],
      [0.05, -0.07],
      [-0.05, -0.07],
      [-0.05, 0.035],
      [-0.01, 0.075],
      [0.035, 0.075],
      [0.035, 0.1],
      [-0.135, 0.1]
    ].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    return new THREE.ExtrudeGeometry(s, {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: k,
      bevelOffset: k > 0.02 ? 0 : -0.006,
      bevelSegments: 1
    });
  };

  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      const lar = L - B * 1.6;
      l.push(
        { g: new RoundedBoxGeometry(lar, B, B, 1, 0.025), c: '#f6f4fd', p: [0, a * m, b * m] },
        { g: new RoundedBoxGeometry(B, lar, B, 1, 0.025), c: '#f6f4fd', p: [a * m, 0, b * m] },
        { g: new RoundedBoxGeometry(B, B, lar, 1, 0.025), c: '#f6f4fd', p: [a * m, b * m, 0] }
      );
      for (const c of [-1, 1]) {
        l.push({
          g: new RoundedBoxGeometry(0.15, 0.15, 0.15, 1, 0.03),
          c: '#ffc21f',
          p: [a * (m - 0.005), b * (m - 0.005), c * (m - 0.005)]
        });
      }
    }
  }

  // caras: x, -x, z, -z con las cuatro familias; arriba y abajo repiten dos
  const F: [string, [number, number, number]][] = [
    [CLASES.personal.color, [0, 0, 0]],
    [CLASES.dirigido.color, [0, Math.PI / 2, 0]],
    [CLASES.grupal.color, [0, Math.PI, 0]],
    [CLASES.entorno.color, [0, -Math.PI / 2, 0]],
    [CLASES.grupal.color, [-Math.PI / 2, 0, 0]],
    [CLASES.dirigido.color, [Math.PI / 2, 0, 0]]
  ];
  for (const [col, r] of F) {
    q.setFromEuler(e.set(...r));
    const en = (x: number, y: number, z: number): [number, number, number] => {
      v.set(x, y, z).applyQuaternion(q);
      return [v.x, v.y, v.z];
    };

    const T = (L - B) / 4;
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        l.push({
          g: new THREE.PlaneGeometry(T - 0.008, T - 0.008),
          c: new THREE.Color(col).lerp(
            new THREE.Color((i + j) % 2 ? '#ffffff' : '#000000'),
            (i + j) % 2 ? 0.13 : 0.07
          ),
          p: en((i - 1.5) * T, (j - 1.5) * T, in_ - 0.015),
          r
        });
      }
    }

    l.push({
      g: new THREE.PlaneGeometry(L - B, L - B),
      c: new THREE.Color(col).multiplyScalar(0.45),
      p: en(0, 0, in_ - 0.02),
      r
    });
    l.push(
      { g: signo(0.028), c: '#2a1f45', p: en(0, 0.035, in_ - 0.02), r },
      { g: signo(0.004), c: '#ffffff', p: en(0, 0.035, in_ + 0.004), r },
      { g: new THREE.CircleGeometry(0.08, 16), c: '#2a1f45', p: en(0, -0.135, in_ + 0.008), r },
      {
        g: new THREE.SphereGeometry(0.058, 11, 7),
        c: '#ffffff',
        p: en(0, -0.135, in_ + 0.016),
        r,
        s: [1, 1, 0.7]
      }
    );
    for (const [x, y] of [
      [0, 0],
      [0.028, 0.016],
      [-0.028, 0.016],
      [0.017, -0.026],
      [-0.017, -0.026],
      [0, 0.034]
    ]) {
      l.push({
        g: new THREE.CircleGeometry(0.0085, 5),
        c: '#c3c6d8',
        p: en(
          x,
          -0.135 + y,
          in_ + 0.0165 + 0.0415 * Math.sqrt(Math.max(0, 1 - (x * x + y * y) / 0.058 ** 2))
        ),
        r
      });
    }
  }

  return fundir(l, true);
}
/** Cubitos que dan vueltas alrededor de la caja, uno por familia */
const ORBITA = [CLASES.personal.color, CLASES.dirigido.color, CLASES.grupal.color, CLASES.entorno.color];
const REMOLINO = (cuerpo: string) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uT: U.uT },
    vertexShader:
      'varying vec2 vUv; varying vec3 vC; void main(){ vUv = uv; vC = vec3(1.);\n#ifdef USE_INSTANCING_COLOR\nvC = instanceColor;\n#endif\ngl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uT; varying vec2 vUv; varying vec3 vC; ${RUIDO} void main(){ ${cuerpo} }`
  });
export class Campo {
  raiz = new THREE.Group();
  act = 0;
  centro: V3;
  radio: number;
  pilares: V3[] = [];
  sitios: Sitio[] = [];
  caja = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 };
  private bumpers: Serie<V3>;
  private tramps: Serie<Mundo['trampolines'][0]>;
  private brazos: Serie<{ a: Mundo['aspas'][0]; j: number }>;
  private ejes: Serie<Mundo['aspas'][0]>;
  private moviles: Serie<Mundo['moviles'][0]>;
  private helices: Serie<Mundo['ventiladores'][0]>;
  private aros: Serie<Mundo['portales'][0]>;
  private bloq: Serie<V3>;
  private chispas!: THREE.InstancedMesh;
  private oc = new THREE.Object3D();
  private crece: number[];
  private banderas: { g: THREE.Group; k: number; i: number; h: V3 }[] = [];
  private viento: Corrientes;
  private rk = new THREE.Color();

  /** am: cuánto decorado lleva. solo: nada alrededor (mientras se edita un mapa). nums: el número de cada bandera */
  constructor(
    public lugares: Lugar[],
    public t: Tema,
    semilla: number,
    am?: Ambientacion,
    solo = false,
    nums = lugares.map((_, i) => i + 1)
  ) {
    const w = new Malla();
    const f = new Malla();
    const ih: number[] = [];
    const mk = new Malla();
    const az = azar(semilla * 97 + 5);
    const sobre: Puesto[] = [];
    if (t.tinta) {
      w.bisel = 0.15;
    }

    const gel: Pieza[] = [];
    const aero = !!t.aero;
    const FONDO = aero ? NIVEL_MAR - 1.5 : -42;
    for (const { m, o } of lugares) {
      for (const p of m.polis) {
        for (const v of p) {
          this.caja.x0 = Math.min(this.caja.x0, v.x + o.x);
          this.caja.x1 = Math.max(this.caja.x1, v.x + o.x);
          this.caja.z0 = Math.min(this.caja.z0, v.z + o.z);
          this.caja.z1 = Math.max(this.caja.z1, v.z + o.z);
        }
      }
    }

    const c = this.caja;
    this.centro = { x: (c.x0 + c.x1) / 2, y: 0, z: (c.z0 + c.z1) / 2 };
    this.radio = Math.hypot(c.x1 - c.x0, c.z1 - c.z0) / 2;

    lugares.forEach(({ m, o }, k) => {
      const T = { ...t, ...m.datos.colores };
      const tapa0 = aclara(T.pared, 0.3);
      const dent0 = aclara(T.pared, 0.06);
      const fuera0 = T.pared;
      const oTapa = aclara(T.obst, 0.25);
      const E = (x: number, y: number, z: number) => [x + o.x, y + o.y, z + o.z];
      const H = M.ALTO_PARED;
      const B = 0.06 * w.bisel;
      // piso
      for (let i = 0; i < m.piso.length; i += 9) {
        const P = m.datos.pisos[m.pisoDe[i / 9]];
        const q = m.piso;
        agujerear(conHoyos(m), q.slice(i, i + 9), (t, h) => {
          f.tri(E(t[0], t[1], t[2]), E(t[3], t[4], t[5]), E(t[6], t[7], t[8]), P?.c ?? T.piso, [
            [aero ? (m.datos.suelo ?? k) % 6 : k, h.x + o.x, h.z + o.z, h.y + o.y]
          ]);
          const v = P?.f ? 1000 : k;
          ih.push(v, v, v);
        });
      }

      // paredes biseladas que siguen hasta el vacío
      if (aero) {
        for (const p of m.paredes) {
          this.vidriar(w, p, o, k, T.pared, FONDO);
        }
      } else {
        for (const p of m.paredes) {
          const n = p.ix.length;
          let u = 0;
          const V = (i: number, r: number, y: number) => {
            const s = (r * B) / M.ANCHO_PARED;
            return E(p.ix[i] + (p.ox[i] - p.ix[i]) * s, p.y[i] + y, p.iz[i] + (p.oz[i] - p.iz[i]) * s);
          };

          const R = M.ANCHO_PARED / B;
          for (let i = 0; i < (p.cerrada ? n : n - 1); i++) {
            const cw = p.col[i];
            const tapa = cw ? aclara(cw, 0.3) : tapa0;
            const dent = cw ? aclara(cw, 0.06) : dent0;
            const fuera = cw ?? fuera0;
            const j = (i + 1) % n;
            const l = Math.hypot(p.ix[j] - p.ix[i], p.iz[j] - p.iz[i]);
            const A = (y: number, cr: number) => [
              [k, u, y, cr],
              [k, u + l, y, cr]
            ];
            const [a0, a1] = A(-0.06, 1);
            const [b0, b1] = A(H - B, 1);
            const [c0, c1] = A(H, 2);
            w.inv(V(i, 0, -0.06), V(j, 0, -0.06), V(j, 0, H - B), V(i, 0, H - B), dent, [a0, a1, b1, b0]);
            w.inv(V(i, 0, H - B), V(j, 0, H - B), V(j, 1, H), V(i, 1, H), tapa, [b0, b1, c1, c0]);
            w.inv(V(i, 1, H), V(j, 1, H), V(j, R - 1, H), V(i, R - 1, H), tapa, [c0, c1, c1, c0]);
            w.inv(V(i, R - 1, H), V(j, R - 1, H), V(j, R, H - B), V(i, R, H - B), tapa, [c0, c1, c1, c0]);
            w.inv(V(i, R, H - B), V(j, R, H - B), V(j, R, -42), V(i, R, -42), fuera);
            u += l;
          }

          if (!p.cerrada) {
            for (const [i, s] of [
              [0, 1],
              [n - 1, 0]
            ]) {
              const q = [
                V(i, 0, -42),
                V(i, 0, H - B),
                V(i, 1, H),
                V(i, R - 1, H),
                V(i, R, H - B),
                V(i, R, -42)
              ];
              for (let a = 1; a < 5; a++) {
                if (!s) {
                  w.tri(q[0], q[a], q[a + 1], p.col[Math.min(i, n - 2)] ?? fuera0, [[-1, 0, 0, 0]]);
                } else {
                  w.tri(q[0], q[a + 1], q[a], p.col[Math.min(i, n - 2)] ?? fuera0, [[-1, 0, 0, 0]]);
                }
              }
            }
          }
        }
      }

      // costados sin pared, con una franja de aviso en el borde
      for (const s of m.costados) {
        if (!s.pared) {
          const a = E(s.a.x, s.a.y, s.a.z);
          const b = E(s.b.x, s.b.y, s.b.z);
          const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
          const hv = aero && s.h > 5 ? a[1] - FONDO : s.h;
          const q = Math.abs(b[0] - a[0]) > Math.abs(b[2] - a[2]) ? a[0] : a[2];
          const X = (d: number, y: number) => [k, q + d, y, 3];
          w.inv(
            a,
            b,
            [b[0], b[1] - hv, b[2]],
            [a[0], a[1] - hv, a[2]],
            s.w ?? fuera0,
            aero ? [X(0, 0.4), X(l, 0.4), X(l, 0.4 - hv), X(0, 0.4 - hv)] : undefined
          );
          const nx = ((b[2] - a[2]) / l) * 0.13;
          const nz = (-(b[0] - a[0]) / l) * 0.13;
          if (s.h > 5 && !s.paso) {
            mk.cuad(
              [a[0], a[1] + 0.014, a[2]],
              [a[0] + nx, a[1] + 0.014, a[2] + nz],
              [b[0] + nx, b[1] + 0.014, b[2] + nz],
              [b[0], b[1] + 0.014, b[2]],
              t.mec[0]
            );
          }
        }
      }

      for (const b of m.cajas) {
        if (b.piel < 0) {
          continue;
        } else if (b.piel) {
          const q = ASPECTOS[b.piel];
          sobre.push({
            id: q.a,
            v: k,
            x: b.x + o.x,
            y: b.y + o.y,
            z: b.z + o.z,
            g: b.ang,
            s: [b.w / q.m[0], b.h / q.m[1], b.d / q.m[2]]
          });
        } else if (aero && !b.muro) {
          gel.push({
            g: new RoundedBoxGeometry(b.w, b.h + 0.1, b.d, 5, Math.min(0.16, b.w / 3, b.d / 3)),
            c: T.obst,
            p: [b.x + o.x, b.y + b.h / 2 - 0.05 + o.y, b.z + o.z],
            r: [0, b.ang, 0]
          });
        } else {
          w.prisma(
            b.esq.map(q => [q[0] + o.x, q[1] + o.z]),
            b.y - 0.1 + o.y,
            b.y + b.h + o.y,
            aero ? 0.13 : 0.06,
            b.muro ? dent0 : T.obst,
            b.muro ? tapa0 : oTapa
          );
        }
      }

      // torres y adornos puestos a mano
      for (const [x, v, a, b, y, g, c, propio] of m.datos.torres ?? []) {
        const cl = propio ? propio : c < 3 ? t.mono[c] : c === 3 ? '#7ccb45' : c === 4 ? '#d3d0e2' : T.pared;
        w.cubo(
          x + o.x,
          -v + o.z,
          a,
          b,
          y + o.y - 42,
          y + o.y,
          cl,
          aclara(cl, c === 3 ? 0.12 : 0.25),
          0.08,
          (g * Math.PI) / 180
        );
        this.ocup.push({ x: x + o.x, z: -v + o.z, r: Math.hypot(a, b) / 2 + 0.4, y: y + o.y });
      }

      for (const [id, x, v, y, g, s, c] of m.datos.adornos ?? []) {
        if (ADORNOS[id]) {
          sobre.push({ id, v: c, x: x + o.x, y: y + o.y, z: -v + o.z, g: (g * Math.PI) / 180, s: [s, s, s] });
          if (!ADORNOS[id].plano) {
            this.ocup.push({
              x: x + o.x,
              z: -v + o.z,
              r: ADORNOS[id].r * s,
              y: y + o.y + ADORNOS[id].r * s * 1.7
            });
          }
        }
      }

      for (const [x, v, y] of m.datos.gradas ?? []) {
        const cl = t.mono[(k + this.pilares.length) % 3];
        w.cubo(x + o.x, -v + o.z, 2.2, 2.2, y + o.y - 42, y + o.y, cl, aclara(cl, 0.25), 0.09, 0);
        this.pilares.push({ x: x + o.x, y: y + o.y, z: -v + o.z });
        this.ocup.push({ x: x + o.x, z: -v + o.z, r: 1.5, y: y + o.y + 2.4 });
      }

      // baldosa de salida
      const S = m.salida;
      const L = 0.42;
      if (!m.datos.falta?.includes('s')) {
        mk.cuad(
          E(S.x - L, S.y + 0.012, S.z + L),
          E(S.x + L, S.y + 0.012, S.z + L),
          E(S.x + L, S.y + 0.012, S.z - L),
          E(S.x - L, S.y + 0.012, S.z - L),
          aclara(T.piso, 0.55)
        );
      }

      // cubos que salen de los costados de la torre
      const tramos = m.paredes
        .flatMap(p => p.ix.map((_, i) => ({ p, i, j: (i + 1) % p.ix.length })))
        .filter(q => q.p.cerrada || q.j);
      const cant = Math.min(26, 8 + tramos.length);
      for (let q = 0, n = 0; !t.tinta && !aero && tramos.length && q < 90 && n < cant; q++) {
        const { p, i, j } = tramos[(az() * tramos.length) | 0];
        const l = Math.hypot(p.ox[j] - p.ox[i], p.oz[j] - p.oz[i]);
        if (l < 1.4) {
          continue;
        }

        const e = 0.45 + az() * 0.95;
        const r = 0.5 + (az() - 0.5) * Math.max(0, 1 - e / l);
        const nx = -(p.oz[j] - p.oz[i]) / l;
        const nz = (p.ox[j] - p.ox[i]) / l;
        const x = p.ox[i] + (p.ox[j] - p.ox[i]) * r + nx * (e / 2 - 0.12);
        const z = p.oz[i] + (p.oz[j] - p.oz[i]) * r + nz * (e / 2 - 0.12);
        const y = Math.min(p.y[i], p.y[j]) - 0.5 - Math.pow(az(), 1.4) * 9;
        if (
          m.polis.some(P =>
            P.some((a, g) => {
              const b = P[(g + 1) % P.length];
              return distSeg(x + nx * e * 0.4, z + nz * e * 0.4, a.x, a.z, b.x, b.z) < e * 0.45;
            })
          )
        ) {
          continue;
        }

        n++;
        const cl = az() < 0.5 ? aclara(T.pared, 0.1 + az() * 0.18) : oscurece(T.pared, az() * 0.16);
        w.cubo(
          x + o.x,
          z + o.z,
          e,
          e,
          y - e + o.y,
          y + o.y,
          cl,
          aclara(T.pared, 0.22),
          0.05,
          Math.atan2(-nz, nx)
        );
      }
    });
    // bloques gigantes de fondo y pilares para el público
    const nT = solo || aero ? 0 : Math.round(15 * (am?.torres ?? 1));
    const nG = solo ? 0 : (am?.gente ?? 1);
    const libre = (x: number, z: number, r: number) =>
      lugares.every(
        ({ m, o }) =>
          m.polis.every(
            P =>
              !P.some((a, i) => {
                const b = P[(i + 1) % P.length];
                return distSeg(x - o.x, z - o.z, a.x, a.z, b.x, b.z) < r;
              }) && !dentro(P, x - o.x, z - o.z)
          ) && m.ventiladores.every(v => Math.hypot(v.x + o.x - x, v.z + o.z - z) > r + 1)
      ) && this.ocup.every(q => Math.hypot(q.x - x, q.z - z) > r + q.r);
    // detrás de cada salida, y de cada tramo hasta el hoyo, está la cámara: ahí no va público que la tape
    const vistas = lugares.flatMap(({ m, o }) => {
      const l: { x: number; z: number; dx: number; dz: number; ancho: number }[] = [];
      let { x, z } = m.salida;
      for (let i = 0; i < 16 && suelo(m, x, z) === suelo(m, x, z); i++) {
        const a = haciaHoyo(m, { x, z });
        const dx = Math.cos(a);
        const dz = -Math.sin(a);
        l.push({ x: x + o.x, z: z + o.z, dx, dz, ancho: i ? 2.6 : 4.6 });
        if (m.hoyos.some(h => Math.hypot(h.x - x, h.z - z) < 2)) {
          break;
        }

        x += dx * 2;
        z += dz * 2;
      }

      return l;
    });
    const estorba = (x: number, z: number) =>
      vistas.some(v => {
        const s = (v.x - x) * v.dx + (v.z - z) * v.dz;
        const l = Math.abs((x - v.x) * v.dz - (z - v.z) * v.dx);
        return s > (v.ancho > 3 ? -3 : 1) && s < (v.ancho > 3 ? 13 : 10) && l < v.ancho;
      });
    lugares.forEach(({ m, o }, k) => {
      let n = 0;
      for (let q = 0; q < 160 && n < Math.round((k % 2 ? 1 : 2) * nG); q++) {
        const a = az() * TAU;
        const h = q % 2 ? m.salida : m.hoyos[0];
        const d = 6 + az() * 8;
        const x = h.x + o.x + Math.cos(a) * d;
        const z = h.z + o.z + Math.sin(a) * d;
        if (!libre(x, z, 2.7) || estorba(x, z)) {
          continue;
        }

        n++;
        const y = o.y + h.y - 0.4 + az() * 1.4;
        const cl = t.mono[(k + n) % 3];
        this.ocup.push({ x, z, r: 1.5, y: y + 2.4 });
        w.cubo(x, z, 2.2, 2.2, y - 42, y, cl, aclara(cl, 0.25), 0.09, 0);
        this.pilares.push({ x, y, z });
      }
    });
    for (let q = 0, n = 0; q < 700 * Math.max(1, nT / 15) && n < nT; q++) {
      const lejos = n > 6;
      const x = lejos
        ? this.centro.x + (az() - 0.5) * this.radio * 4.4
        : c.x0 - 14 + az() * (c.x1 - c.x0 + 28);
      const z = lejos
        ? this.centro.z + (az() - 0.5) * this.radio * 4.4
        : c.z0 - 14 + az() * (c.z1 - c.z0 + 28);
      const a = 3 + az() * (lejos ? 12 : 5);
      const b = 3 + az() * (lejos ? 12 : 5);
      const r = Math.hypot(a, b) / 2;
      if (!libre(x, z, r + 2.6)) {
        continue;
      }

      n++;
      this.ocup.push({ x, z, r: r + 1 });
      const y = lejos ? -3 + az() * 7 : -2.5 + az() * 3;
      const cl = t.mono[n % 3];
      w.cubo(x, z, a, b, y - 44, y, cl, aclara(cl, 0.22), 0.12, 0);
      const F = t.fondo && Math.min(a, b) > 5 ? t.fondo[(az() * t.fondo.length) | 0] : '';
      if (F) {
        const e = Math.min(1.15, Math.min(a, b) / 2 / ADORNOS[F].r);
        sobre.push({
          id: F,
          v: (az() * 5) | 0,
          x,
          y,
          z,
          g: Math.atan2(this.centro.x - x, this.centro.z - z),
          s: [e, e, e]
        });
      } else if (nG) {
        this.poblar(az, n, x, y, z, a, b, lejos, estorba);
      }

      for (let s = 0; s < 4; s++) {
        const e = 0.8 + az() * 1.4;
        const l = (az() * 4) | 0;
        const v = (az() - 0.5) * ((l % 2 ? a : b) - e);
        w.cubo(
          x + (l === 0 ? a / 2 : l === 2 ? -a / 2 : v),
          z + (l === 1 ? b / 2 : l === 3 ? -b / 2 : v),
          e,
          e,
          y - 2 - az() * 7 - e,
          y - 1.5 - az() * 3,
          cl,
          aclara(cl, 0.2)
        );
      }
    }

    if (aero) {
      const z = {
        centro: this.centro,
        radio: this.radio,
        caja: c,
        libre,
        tapa: estorba,
        ocupar: (x: number, z: number, r: number) => {
          this.ocup.push({ x, z, r });
        },
        a: CIELO.a,
        b: CIELO.b
      };
      this.bahia = new Aero(z, semilla, solo ? 0 : (am?.torres ?? 1));
      this.raiz.add(this.bahia.g);
      if (gel.length) {
        const q = new THREE.Mesh(fundir(gel, true), matGel());
        q.castShadow = q.receiveShadow = true;
        this.raiz.add(q);
      }
    }

    const pared = new THREE.Mesh(
      aero ? toCreasedNormals(w.geo(), 0.5) : w.geo(),
      aero ? matAero('pared') : matCancha('pared', { roughness: 0.5, metalness: 0.02 })
    );
    pared.castShadow = pared.receiveShadow = true;
    const gf = f.geo();
    gf.setAttribute('ih', new THREE.Float32BufferAttribute(ih, 1));
    const piso = new THREE.Mesh(
      gf,
      aero
        ? matAero('piso')
        : matCancha('piso', { roughness: t.oscuro ? 0.3 : 0.42, metalness: t.oscuro ? 0.15 : 0 })
    );
    piso.receiveShadow = true;
    const marcas = new THREE.Mesh(
      mk.geo(),
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.5,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
        side: THREE.DoubleSide
      })
    );
    marcas.receiveShadow = true;
    this.raiz.add(pared, piso, marcas);

    this.decorar(sobre);
    // --- mecanismos ---
    const todos = <T>(g: (m: Mundo) => T[]) =>
      lugares.flatMap(({ m, o }, k) => g(m).map((d, i) => ({ k, i, d, o })));
    const mat = matColor({ roughness: 0.32 });
    const [m1, m2] = t.mec;
    const osc = aero ? '#dff1fa' : '#241b38';
    const mg = aero ? matGel() : mat;
    this.bumpers = new Serie(
      aero ? gBumperGel(m1) : gBumper(m1, m2),
      mg,
      todos(m => m.bumpers),
      this.raiz
    );
    this.tramps = new Serie(
      aero ? gSaltadorGel(t.bandera) : gSaltador(m1, m2),
      mg,
      todos(m => m.trampolines),
      this.raiz
    );
    const eje = cil(M.R_ASPA, M.R_ASPA, 1, 14);
    eje.rotateZ(Math.PI / 2).translate(0.5, 0, 0);
    this.brazos = new Serie(
      eje,
      aero ? matBarra(m1, m2, 'aspa') : rayado(m1, m2, 5),
      todos(m => m.aspas.flatMap(a => Array.from({ length: a.n }, (_, j) => ({ a, j })))),
      this.raiz
    );
    this.ejes = new Serie(
      fundir(
        [
          { g: cil(M.R_EJE, M.R_EJE + 0.05, 0.52, 20), c: osc, p: [0, 0.26, 0] },
          { g: cil(M.R_EJE * 0.8, M.R_EJE, 0.1, 20), c: m1, p: [0, 0.57, 0] },
          { g: new THREE.SphereGeometry(0.12, 14, 10), c: '#ffffff', p: [0, 0.64, 0] }
        ],
        true
      ),
      mg,
      todos(m => m.aspas),
      this.raiz
    );
    this.moviles = new Serie(
      new RoundedBoxGeometry(1, 1, 1, aero ? 4 : 2, aero ? 0.1 : 0.06),
      aero ? matBarra('#0e3f66', m2, 'movil') : rayado(m1, m2, 3),
      todos(m => m.moviles.filter(b => !b.piel)),
      this.raiz
    );
    for (const piel of new Set(lugares.flatMap(({ m }) => m.moviles.map(b => b.piel)))) {
      if (piel) {
        this.disfraz.push({
          s: new Serie(
            geoAdorno(ASPECTOS[piel].a, 1),
            matColor({ roughness: 0.5 }),
            todos(m => m.moviles.filter(b => b.piel === piel)),
            this.raiz
          ),
          m: ASPECTOS[piel].m,
          nada: ASPECTOS[piel].a === 'pezote'
        });
      }
    }

    const pala: Pieza[] = [];
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5;
      pala.push({
        g: new THREE.SphereGeometry(0.4, 12, 8),
        c: i % 2 ? '#ffd76a' : '#ffb52e',
        p: [0, Math.sin(a) * 0.58, Math.cos(a) * 0.58],
        r: [-a, 0, 0.38],
        s: [0.09, 0.62, 1.22]
      });
    }

    pala.push({ g: new THREE.SphereGeometry(0.2, 14, 10), c: '#ffffff', s: [0.9, 1, 1] });
    this.helices = new Serie(
      aero ? gHelice(m1) : fundir(pala, true),
      aero ? mg : matColor({ roughness: 0.3, emissive: '#7a4a00', emissiveIntensity: 0.25 }),
      todos(m => m.ventiladores),
      this.raiz
    );
    const guardas = new Serie(
      aero
        ? gAroViento(alturaMastil(2.6))
        : fundir(
            [
              { g: new THREE.TorusGeometry(1.12, 0.06, 8, 36), c: '#ffffff', r: [0, Math.PI / 2, 0] },
              {
                g: new THREE.TorusGeometry(0.62, 0.025, 6, 30),
                c: '#ffffff',
                p: [-0.16, 0, 0],
                r: [0, Math.PI / 2, 0]
              },
              { g: caja(0.05, 2.2, 0.05), c: '#ffffff', p: [-0.18, 0, 0] },
              { g: caja(0.05, 0.05, 2.2), c: '#ffffff', p: [-0.18, 0, 0] },
              { g: cil(0.13, 0.16, 0.5, 12), c: osc, p: [-0.04, -1.3, 0] },
              { g: new RoundedBoxGeometry(1.1, 40, 1.1, 2, 0.08), c: t.pared, p: [-0.04, -21.5, 0] }
            ],
            true
          ),
      mg,
      todos(m => m.ventiladores),
      this.raiz
    );
    guardas.l.forEach(({ d, o }, i) =>
      guardas.poner(i, q => {
        q.position.set(d.x + o.x, d.y + o.y + 1.15, d.z + o.z);
        q.rotation.y = rumbo(d);
      })
    );
    this.viento = new Corrientes(Math.max(1, guardas.l.length), false, aero);
    this.viento.poner(guardas.l.map(({ d, o }) => ({ ...d, x: d.x + o.x, y: d.y + o.y, z: d.z + o.z })));
    this.raiz.add(this.viento.m);
    // aceleradores: flechas que corren
    const imp = new THREE.Mesh(
      alfombras(todos(m => m.impulsos)),
      new THREE.ShaderMaterial({
        uniforms: {
          uT: U.uT,
          a: { value: new THREE.Color(m1) },
          b: { value: brillo(m2 === '#ffffff' ? (aero ? '#fff6d8' : '#ffe04a') : m2, t.pleno ? 1.9 : 1.15) }
        },
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
        vertexShader:
          'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `uniform float uT; uniform vec3 a, b; varying vec2 vUv; void main(){ vec2 p = vUv - .5; float bor = max(abs(p.x), abs(p.y)); float s = fract((p.x + abs(p.y) * .55) * 2.6 - uT * ${t.pleno ? '2.2' : '1.1'}); float q = smoothstep(.36, .4, s) * (1. - smoothstep(.74, .78, s)) * step(abs(p.y), .38) * step(abs(p.x), .43); vec3 c = mix(a * ${aero ? 'mix(1.15, .8, smoothstep(-.5, .5, p.y))' : '.55'}, b, q); ${aero ? 'c = mix(c, vec3(1.), .3 * smoothstep(-.02, .02, p.y - .06 - p.x * p.x * .5) * step(q, .5));' : ''} c = mix(c, vec3(${t.pleno ? '1.' : '.9'}), smoothstep(.465, .47, bor)); gl_FragColor = vec4(c, 1.); }`
      })
    );
    imp.frustumCulled = false;
    if (imp.geometry.index!.count) {
      this.raiz.add(imp);
    }

    // portales
    const po = todos(m => m.portales);
    const disco = new Serie(
      new THREE.CircleGeometry(0.62, 40).rotateX(-Math.PI / 2),
      REMOLINO(
        aero
          ? VORTICE
          : `vec2 p = vUv * 2. - 1.; float r = length(p), a = atan(p.y, p.x), w = uT * ${t.pleno ? '1.' : '.52'}; float s = .5 + .5 * sin(a * 3. + r * 9. - w * 5.); float n = ruido(vec2(a * 2. + w, r * 5. - w * 2.)); gl_FragColor = vec4(mix(vC * .25, ${t.pleno ? 'vC * 2.6 + .25' : 'vC * 1.5 + .12'}, pow(s, 2.) * .8 + n * .3) * (1. - r * .3) + vec3(${t.pleno ? '1.6' : '.7'}) * smoothstep(.32, .0, r), 1.);`
      ),
      po,
      this.raiz,
      false
    );
    const tubo = new THREE.CylinderGeometry(0.66, 0.62, 1.5, 32, 1, true).translate(0, 0.75, 0);
    const luz = new Serie(
      tubo,
      REMOLINO(
        aero
          ? CHORRO
          : `float y = vUv.y; float s = .55 + .45 * sin(vUv.x * 50.27 + y * 5. - uT * ${t.pleno ? '4.' : '1.8'}); gl_FragColor = vec4(vC * ${t.pleno ? '1.9' : '1.25'}, pow(1. - y, 1.7) * (.2 + s * ${t.pleno ? '.4' : '.3'}));`
      ),
      po,
      this.raiz,
      false
    );
    this.aros = new Serie(
      aero
        ? gAroPortal()
        : fundir(
            [
              {
                g: new THREE.TorusGeometry(0.72, 0.1, 10, 40),
                c: '#ffffff',
                r: [Math.PI / 2, 0, 0],
                p: [0, 0.05, 0]
              },
              ...[0, 1, 2, 3, 4, 5].map(i => ({
                g: new RoundedBoxGeometry(0.17, 0.17, 0.26, 2, 0.04),
                c: '#ffffff',
                p: [Math.cos((i * TAU) / 6) * 0.74, 0.08, Math.sin((i * TAU) / 6) * 0.74] as [
                  number,
                  number,
                  number
                ],
                r: [0, (-i * TAU) / 6, 0] as [number, number, number]
              }))
            ],
            true
          ),
      aero ? matGel() : matColor({ roughness: 0.25 }),
      po,
      this.raiz
    );
    po.forEach(({ d, o }, i) => {
      const cl = this.rk.set(COLOR_PORTAL[d.color % 4]);
      for (const s of [disco, luz, this.aros]) {
        s.im.setColorAt(i, cl);
        s.poner(i, q => q.position.set(d.x + o.x, d.y + o.y + (s === disco ? 0.03 : 0), d.z + o.z));
      }
    });
    const pas = todos(m => m.pasos);
    if (pas.length) {
      this.bordes = new Bordes(pas, this.lugares, this.raiz, !!t.pleno);
    }

    // bloques "?"
    this.bloq = new Serie(
      aero ? gSignoGel('#ff8a1f') : gCaja(),
      aero ? mg : matColor({ roughness: 0.3 }),
      todos(m => m.bloques),
      this.raiz
    );
    if (aero) {
      const q = new THREE.InstancedMesh(gCubo(), matCubo(), Math.max(1, this.bloq.l.length));
      q.instanceMatrix = this.bloq.im.instanceMatrix;
      q.count = this.bloq.l.length;
      q.frustumCulled = false;
      q.renderOrder = 3;
      this.raiz.add(q);
    }

    this.crece = this.bloq.l.map(() => 1);
    const orb = this.bloq.l.length * 4;
    this.chispas = new THREE.InstancedMesh(
      aero ? new THREE.SphereGeometry(0.062, 14, 10) : new RoundedBoxGeometry(0.085, 0.085, 0.085, 1, 0.018),
      aero ? matBurbuja('#ffffff', 0.25) : new THREE.MeshStandardMaterial({ roughness: 0.3 }),
      Math.max(1, orb)
    );
    this.chispas.count = orb;
    this.chispas.frustumCulled = false;
    for (let i = 0; i < orb; i++) {
      this.chispas.setColorAt(i, this.rk.set(ORBITA[i % 4]).multiplyScalar(t.pleno ? 1.5 : 1));
    }

    this.raiz.add(this.chispas);
    // hoyos y banderas
    const hy = todos(conHoyos);
    const copa = new Serie(
      fundir(
        [
          {
            g: new THREE.CylinderGeometry(M.RH, M.RH, M.PROF, 36, 1, true),
            c: '#ffffff',
            p: [0, -M.PROF / 2, 0]
          },
          { g: new THREE.CircleGeometry(M.RH, 36), c: '#ffffff', p: [0, -M.PROF, 0], r: [-Math.PI / 2, 0, 0] }
        ],
        true
      ),
      matCopa(oscurece(t.piso, 0.1), oscurece(t.pared, 0.3)),
      hy,
      this.raiz,
      false
    );
    const aro = new Serie(
      new THREE.RingGeometry(M.RH - 0.012, M.RH + 0.05, 56).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({
        color: '#e6e8ef',
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3
      }),
      hy,
      this.raiz,
      false
    );
    hy.forEach(({ d, o }, i) => {
      for (const s of [copa, aro]) {
        s.poner(i, q => q.position.set(d.x + o.x, d.y + o.y + (s === aro ? 0.012 : 0), d.z + o.z));
      }
    });
    puntajes(
      lugares.filter(q => conHoyos(q.m).length),
      this.raiz
    );
    const filas = Math.ceil(lugares.length / 6);
    const tx = aero ? banderas(t.bandera, nums, filas) : numeros(t, nums, filas);
    const sh = new THREE.Shape();
    if (aero) {
      sh.moveTo(0, 0);
      sh.lineTo(1.08, 0);
      sh.quadraticCurveTo(1.28, 0, 1.28, 0.2);
      sh.lineTo(1.28, 0.76);
      sh.quadraticCurveTo(1.28, 0.96, 1.08, 0.96);
      sh.lineTo(0, 0.96);
    } else {
      sh.moveTo(0, 0);
      sh.lineTo(1.28, 0);
      sh.lineTo(1.02, 0.48);
      sh.lineTo(1.28, 0.96);
      sh.lineTo(0, 0.96);
    }

    const mb = new THREE.MeshStandardMaterial({
      map: tx,
      roughness: 0.5,
      emissive: '#ffffff',
      emissiveMap: tx,
      emissiveIntensity: 0.12
    });
    const palo = fundir(
      [
        { g: new RoundedBoxGeometry(0.13, 3.2, 0.13, 2, 0.04), c: '#ffffff', p: [0, 1.6, 0] },
        { g: new THREE.SphereGeometry(0.13, 14, 10), c: t.bandera, p: [0, 3.26, 0] }
      ],
      true
    );
    lugares.forEach(({ m, o }, k) =>
      conHoyos(m).forEach((h, nh) => {
        if (h.suma > m.hoyos[0].suma) {
          return;
        }

        const uf = k % 6;
        const vf = filas - 1 - ((k / 6) | 0);
        const g = new THREE.Group();
        const e = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: false });
        const uv = e.attributes.uv;
        const p = e.attributes.position;
        for (let i = 0; i < uv.count; i++) {
          uv.setXY(
            i,
            (uf + Math.min(0.995, Math.max(0.005, p.getX(i) / 1.34))) / 6,
            (vf + Math.min(0.995, Math.max(0.005, p.getY(i) / 0.96))) / filas
          );
        }

        const pa = new THREE.Mesh(e, mb);
        pa.position.set(0.05, 2.16, -0.035);
        const atras = pa.clone();
        const u2 = e.clone();
        for (let i = 0; i < p.count; i++) {
          if (p.getZ(i) < 0.035) {
            u2.attributes.uv.setX(i, (uf + Math.min(0.995, Math.max(0.005, 0.78 - p.getX(i) / 1.34))) / 6);
          }
        }

        atras.geometry = u2;
        e.dispose();
        const pl = new THREE.Mesh(palo, mat);
        pl.castShadow = atras.castShadow = true;
        g.add(pl, atras);
        g.position.set(h.x + o.x, h.y + o.y, h.z + o.z);
        this.raiz.add(g);
        this.banderas.push({ g, k, i: nh, h });
      })
    );
  }

  /** Un dibujo por cada adorno distinto, repetido donde haga falta */
  private decorar(l: Puesto[]) {
    const g = new Map<string, Puesto[]>();
    for (const q of l) {
      const c = q.id + ':' + (q.v % ADORNOS[q.id].v);
      g.set(c, [...(g.get(c) ?? []), q]);
    }

    for (const q of g.values()) {
      const d = ADORNOS[q[0].id];
      const im = new THREE.InstancedMesh(
        geoAdorno(q[0].id, q[0].v),
        matColor(
          d.plano
            ? { roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }
            : { roughness: 0.5 }
        ),
        q.length
      );
      const o = this.oc;
      im.frustumCulled = false;
      im.castShadow = !d.plano && d.anima !== 'vapor' && d.anima !== 'flota';
      im.receiveShadow = true;
      q.forEach((p, i) => {
        o.position.set(p.x, p.y, p.z);
        o.rotation.set(0, p.g, 0);
        o.scale.set(...p.s);
        o.updateMatrix();
        im.setMatrixAt(i, o.matrix);
      });
      this.raiz.add(im);
      if (d.anima) {
        this.vivos.push({ im, l: q, a: d.anima });
      }
    }
  }

  /** mar, islas, ciudad y burbujas, si es un mundo de vidrio */ bahia: Aero | null = null;

  /** Pared de vidrio: canto redondo como un tubo y, por afuera, una columna con agua que baja hasta el mar */
  private vidriar(w: Malla, p: Mundo['paredes'][0], o: V3, k: number, base: string, fondo: number) {
    const n = p.ix.length;
    const H = M.ALTO_PARED;
    const A = M.ANCHO_PARED;
    const R = 0.17;
    const perfil: [number, number][] = [[0, -0.06]];
    for (let i = 0; i <= 4; i++) {
      const f = ((i / 4) * Math.PI) / 2;
      perfil.push([R - R * Math.cos(f), H - R + R * Math.sin(f)]);
    }

    for (let i = 0; i <= 4; i++) {
      const f = ((i / 4) * Math.PI) / 2;
      perfil.push([A - R + R * Math.sin(f), H - R + R * Math.cos(f)]);
    }

    perfil.push([A, -0.35]);
    const V = (i: number, [r, y]: [number, number], abs = false) => {
      const s = r / A;
      return [
        p.ix[i] + (p.ox[i] - p.ix[i]) * s + o.x,
        abs ? y : p.y[i] + y + o.y,
        p.iz[i] + (p.oz[i] - p.iz[i]) * s + o.z
      ];
    };

    let u = 0;
    for (let i = 0; i < (p.cerrada ? n : n - 1); i++) {
      const j = (i + 1) % n;
      const l = Math.hypot(p.ox[j] - p.ox[i], p.oz[j] - p.oz[i]);
      const cl = new THREE.Color(p.col[i] ?? base);
      const ta = cl.clone().lerp(new THREE.Color('#ffffff'), 0.35);
      for (let q = 0; q < perfil.length - 1; q++) {
        const a = perfil[q];
        const b = perfil[q + 1];
        const alto = q > 0 && q < perfil.length - 2;
        const cr = q === 0 ? 1 : alto ? 2 : 3;
        w.inv(V(i, a), V(j, a), V(j, b), V(i, b), alto ? ta : cl, [
          [k, u, a[1], cr],
          [k, u + l, a[1], cr],
          [k, u + l, b[1], cr],
          [k, u, b[1], cr]
        ]);
      }

      const yi = p.y[i] + o.y;
      const yj = p.y[j] + o.y;
      w.inv(V(i, [A, -0.35]), V(j, [A, -0.35]), V(j, [A, fondo], true), V(i, [A, fondo], true), cl, [
        [k, u, 0, 3],
        [k, u + l, 0, 3],
        [k, u + l, fondo - yj, 3],
        [k, u, fondo - yi, 3]
      ]);
      u += l;
    }

    if (!p.cerrada) {
      for (const [i, s] of [
        [0, 1],
        [n - 1, 0]
      ]) {
        const q = [V(i, [0, fondo], true), ...perfil.slice(1).map(a => V(i, a)), V(i, [A, fondo], true)];
        const cl = p.col[Math.min(i, n - 2)] ?? base;
        for (let a = 1; a < q.length - 1; a++) {
          if (!s) {
            w.tri(q[0], q[a], q[a + 1], cl, [[k, 0, 0, 0]]);
          } else {
            w.tri(q[0], q[a + 1], q[a], cl, [[k, 0, 0, 0]]);
          }
        }
      }
    }
  }

  private vivos: { im: THREE.InstancedMesh; l: Puesto[]; a: string }[] = [];
  private disfraz: { s: Serie<Mundo['moviles'][0]>; m: [number, number, number]; nada: boolean }[] = [];

  private animar(t: number) {
    for (const { im, l, a } of this.vivos) {
      l.forEach((p, i) => {
        const o = this.oc;
        o.position.set(p.x, p.y, p.z);
        o.rotation.set(0, p.g, 0);
        let e = p.s[0];
        if (a === 'vapor') {
          const q = (t * 0.16 + i * 0.37) % 1;
          o.position.y += q * 5 * e;
          o.position.x += Math.sin(q * 3 + i) * 0.7 * e;
          o.rotation.y += q * 1.5;
          e *= Math.sin(Math.min(1, q * 1.15) * Math.PI) * 1.15 + 0.001;
        } else if (a === 'flota') {
          o.position.y += Math.sin(t * 0.6 + i * 2) * 0.35;
          o.position.x += Math.sin(t * 0.11 + i * 1.7) * 1.2;
        } else {
          o.rotation.z = t * 0.25;
        }

        o.scale.setScalar(e);
        o.updateMatrix();
        im.setMatrixAt(i, o.matrix);
      });
      im.instanceMatrix.needsUpdate = true;
    }
  }

  /** Cuánto se levantó cada bandera de su hoyo: se las puede llevar un ovni */ alza: number[] = [];
  /** lo que ocupa cada torre, y hasta qué altura llega */ ocup: {
    x: number;
    z: number;
    r: number;
    y?: number;
  }[] = [];

  /** Lugares para la gente en una isla: separados, lejos del borde y sin tapar ninguna salida */
  private poblar(
    az: () => number,
    isla: number,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    lejos: boolean,
    estorba: (x: number, z: number) => boolean
  ) {
    const l: Sitio[] = [];
    const max = Math.min(5, 1 + (((a * b) / 9) | 0));
    for (let i = 0; i < 40 && l.length < max; i++) {
      const u = x + (az() - 0.5) * (a - 1.9);
      const v = z + (az() - 0.5) * (b - 1.9);
      if (estorba(u, v) || l.some(q => Math.hypot(q.x - u, q.z - v) < 2.1)) {
        continue;
      }

      l.push({ x: u, y, z: v, isla, lejos });
    }

    this.sitios.push(...l);
  }

  poner(k: number) {
    this.act = k;
    const o = this.lugares[k].o;
    this.raiz.position.set(-o.x, -o.y, -o.z);
    U.uHoyo.value = k;
  }

  off(k: number): V3 {
    return this.lugares[k].o;
  }

  golpeBumper(i: number) {
    this.bumpers.golpe(this.act, i);
  }

  golpeTrampolin(i: number) {
    this.tramps.golpe(this.act, i);
  }

  pulsoPortal(i: number) {
    this.aros.golpe(this.act, i);
  }

  pulsoPaso(i: number) {
    this.bordes?.golpe(this.act, i);
  }

  private bordes: Bordes | null = null;

  /** tj: reloj del hoyo en juego. cerca: distancia de la pelota más próxima al hoyo */
  actualizar(
    dt: number,
    reloj: number,
    tj: number,
    bloques: { vuelve: number }[],
    cerca: number[],
    ojo: THREE.Vector3
  ) {
    const baja = (s: Serie<unknown>, v = 3) => {
      for (let i = 0; i < s.pulso.length; i++) {
        if (s.pulso[i] > 0) {
          s.pulso[i] = Math.max(0, s.pulso[i] - dt * v);
        }
      }
    };

    const T = (k: number) => (k === this.act ? tj : reloj);
    baja(this.bumpers);
    baja(this.tramps, 2.2);
    baja(this.aros, 2);
    this.bordes?.mover(dt);
    this.bumpers.l.forEach(({ d, o }, i) => {
      const p = this.bumpers.pulso[i];
      const e = Math.sin(p * 14) * p * 0.16;
      this.bumpers.poner(i, q => {
        q.position.set(d.x + o.x, d.y + o.y, d.z + o.z);
        q.scale.set(1 + p * 0.22 + e, 1 - e, 1 + p * 0.22 + e);
      });
      this.bumpers.im.setColorAt(i, this.rk.setScalar(1 + p * 3));
    });
    if (this.bumpers.im.instanceColor) {
      this.bumpers.im.instanceColor.needsUpdate = true;
    }

    this.tramps.l.forEach(({ d, o }, i) => {
      const p = this.tramps.pulso[i];
      this.tramps.poner(i, q => {
        q.position.set(d.x + o.x, d.y + o.y, d.z + o.z);
        q.scale.set(1 + p * 0.1, 1 + Math.max(0, Math.sin(p * 10)) * p * 5, 1 + p * 0.1);
      });
    });
    this.aros.l.forEach(({ d, o }, i) => {
      const p = this.aros.pulso[i];
      this.aros.poner(i, q => {
        q.position.set(d.x + o.x, d.y + o.y, d.z + o.z);
        q.rotation.y = reloj * 0.7 * (d.color % 2 ? 1 : -1);
        q.scale.setScalar(1 + p * 0.25);
      });
    });
    this.brazos.l.forEach(({ k, d: { a, j }, o }, i) =>
      this.brazos.poner(i, q => {
        q.position.set(a.x + o.x, a.y + o.y + M.ALTO_ASPA, a.z + o.z);
        q.rotation.y = a.fase + a.w * T(k) + (j * TAU) / a.n;
        q.scale.set(a.largo + M.R_ASPA * 0.5, 1, 1);
      })
    );
    this.ejes.l.forEach(({ k, d, o }, i) =>
      this.ejes.poner(i, q => {
        q.position.set(d.x + o.x, d.y + o.y, d.z + o.z);
        q.rotation.y = d.w * T(k);
      })
    );
    this.moviles.l.forEach(({ k, d, o }, i) => {
      const p = posMovil(d, T(k));
      this.moviles.poner(i, q => {
        q.position.set(p.x + o.x, d.y + o.y + d.h / 2 + 0.01, p.z + o.z);
        q.rotation.y = d.ang;
        q.scale.set(d.w, d.h, d.d);
      });
    });
    this.animar(reloj);
    this.bahia?.actualizar(reloj);
    for (const { s, m, nada } of this.disfraz) {
      s.l.forEach(({ k, d, o }, i) => {
        const p = posMovil(d, T(k));
        s.poner(i, q => {
          q.position.set(p.x + o.x, d.y + o.y + 0.01, p.z + o.z);
          q.rotation.y = d.ang;
          q.scale.set(d.w / m[0], d.h / m[1], d.d / m[2]);
          if (nada) {
            const v =
              (posMovil(d, T(k) + 0.02).x - posMovil(d, T(k) - 0.02).x) * Math.cos(d.ang) -
              (posMovil(d, T(k) + 0.02).z - posMovil(d, T(k) - 0.02).z) * Math.sin(d.ang);
            const f = Math.min(1, Math.max(-1, v * 40));
            q.rotation.y += Math.PI * (0.5 - f * 0.5) + 0.16 * Math.sin(reloj * 9);
          }
        });
      });
    }

    this.helices.l.forEach(({ d, o }, i) =>
      this.helices.poner(i, q => {
        q.position.set(d.x + o.x, d.y + o.y + 1.15, d.z + o.z);
        q.rotation.set(reloj * -(5 + d.fuerza), rumbo(d), 0, 'YXZ');
      })
    );
    this.bloq.l.forEach(({ k, i: j, d, o }, i) => {
      const roto = k === this.act && bloques[j]?.vuelve > 0;
      this.crece[i] += ((roto ? 0 : 1) - this.crece[i]) * Math.min(1, dt * (roto ? 18 : 5));
      const e = this.crece[i];
      this.bloq.poner(i, q => {
        q.position.set(d.x + o.x, d.y + o.y + 0.56 + Math.sin(reloj * 2 + i * 1.3) * 0.07, d.z + o.z);
        q.rotation.set(Math.sin(reloj * 0.9 + i) * 0.12, reloj * 0.8 + i + (1 - e) * 6, 0);
        q.scale.setScalar(Math.max(0.001, e));
      });
      for (let n = 0; n < 4; n++) {
        const a = reloj * -1.5 + i + (n * TAU) / 4;
        const c = this.oc;
        c.position.set(
          d.x + o.x + Math.cos(a) * 0.56,
          d.y + o.y + 0.56 + Math.sin(reloj * 2.3 + n * 1.7 + i) * 0.2,
          d.z + o.z + Math.sin(a) * 0.56
        );
        c.rotation.set(reloj * 1.7 + n, a, 0);
        c.scale.setScalar(Math.max(0.001, e));
        c.updateMatrix();
        this.chispas.setMatrixAt(i * 4 + n, c.matrix);
      }
    });
    this.chispas.instanceMatrix.needsUpdate = true;
    this.banderas.forEach(({ g, k, i, h }) => {
      const { o } = this.lugares[k];
      const y =
        h.y +
        o.y +
        (k === this.act ? Math.max(0, 1 - (cerca[i] ?? 9) / 2.6) * 2.4 : 0) +
        (i ? 0 : (this.alza[k] ?? 0));
      g.position.y += (y - g.position.y) * Math.min(1, dt * 6);
      const a = Math.atan2(
        ojo.x - h.x - o.x - this.raiz.position.x,
        ojo.z - h.z - o.z - this.raiz.position.z
      );
      g.rotation.y = a + Math.sin(reloj * 1.7 + k) * 0.16;
    });
  }

  soltar() {
    soltar(this.raiz);
  }
}
/** El piso se dibuja con el hoyo recortado, pero cada triángulo sabe recortar uno solo: si toca dos, se parte */
const conHoyos = (m: Mundo) => (m.datos.falta?.includes('h') ? [] : m.hoyos);
function agujerear(H: V3[], t: number[], f: (t: number[], h: V3) => void, n = 0) {
  const toca = (h: V3) => {
    if (
      dentro(
        [0, 3, 6].map(i => ({ x: t[i], y: 0, z: t[i + 2] })),
        h.x,
        h.z
      )
    ) {
      return true;
    }

    return [0, 3, 6].some(i => {
      const j = (i + 3) % 9;
      return distSeg(h.x, h.z, t[i], t[i + 2], t[j], t[j + 2]) < M.RH + 0.06;
    });
  };

  const l = H.length > 1 ? H.filter(toca) : H;
  if (l.length < 2 || n > 14) {
    f(t, l[0] ?? H[0] ?? { x: 1e5, y: 1e5, z: 1e5 });
    return;
  }

  let e = 0;
  let L = 0;
  for (const i of [0, 3, 6]) {
    const j = (i + 3) % 9;
    const d = Math.hypot(t[j] - t[i], t[j + 2] - t[i + 2]);
    if (d > L) {
      L = d;
      e = i;
    }
  }

  const a = e;
  const b = (e + 3) % 9;
  const c = (e + 6) % 9;
  const P = (i: number) => t.slice(i, i + 3);
  const mm = [0, 1, 2].map(q => (t[a + q] + t[b + q]) / 2);
  agujerear(H, [...P(a), ...mm, ...P(c)], f, n + 1);
  agujerear(H, [...mm, ...P(b), ...P(c)], f, n + 1);
}
const dentro = (P: V3[], x: number, z: number) => {
  let r = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    if (P[i].z > z !== P[j].z > z && x < ((P[j].x - P[i].x) * (z - P[i].z)) / (P[j].z - P[i].z) + P[i].x) {
      r = !r;
    }
  }

  return r;
};
/** Botón de pinball: base clara, faldón grueso de color y tapa casi plana con un aro fino. Más bajo que una pelota */
export const gBumper = (a: string, b: string) => {
  const R = M.R_BUMPER;
  const H = M.ALTO_BUMPER;
  const V = (l: number[][]) =>
    new THREE.LatheGeometry(
      l.map(([x, y]) => new THREE.Vector2(x, y)),
      40
    );
  return fundir(
    [
      {
        g: V([
          [R * 1.06, 0],
          [R * 1.06, 0.045],
          [R * 1.02, 0.065],
          [R * 0.86, 0.07]
        ]),
        c: b
      },
      { g: cil(R * 0.8, R * 0.84, 0.08, 36), c: b, p: [0, 0.1, 0] },
      {
        g: V([
          [R * 0.78, H * 0.36],
          [R * 0.94, H * 0.38],
          [R, H * 0.5],
          [R, H * 0.68],
          [R * 0.95, H * 0.84],
          [R * 0.86, H * 0.92]
        ]),
        c: new THREE.Color(a).multiplyScalar(0.78)
      },
      {
        g: V([
          [R * 0.87, H * 0.91],
          [R * 0.8, H * 0.97],
          [R * 0.72, H * 0.97]
        ]),
        c: b
      },
      {
        g: V([
          [R * 0.73, H * 0.96],
          [R * 0.6, H],
          [0.001, H]
        ]),
        c: a
      }
    ],
    true
  );
};
/** Placa cuadrada con el dibujo de un resorte. No señala para ningún lado: la pelota salta para donde venía */
const gSaltador = (a: string, b: string) => {
  const l: THREE.Vector3[] = [];
  for (let i = 0; i <= 60; i++) {
    const q = i / 60;
    const f = q * TAU * 2.6 + 0.4;
    l.push(new THREE.Vector3(Math.cos(f) * 0.46, 0, -0.2 + q * 0.36 + Math.sin(f) * 0.23));
  }

  return fundir(
    [
      { g: new RoundedBoxGeometry(1.6, 0.07, 1.6, 2, 0.03), c: b, p: [0, 0.035, 0] },
      {
        g: new RoundedBoxGeometry(1.52, 0.07, 1.52, 2, 0.03),
        c: new THREE.Color(a).multiplyScalar(0.7),
        p: [0, 0.07, 0]
      },
      { g: new RoundedBoxGeometry(1.44, 0.05, 1.44, 2, 0.02), c: b, p: [0, 0.1, 0] },
      { g: new RoundedBoxGeometry(1.32, 0.05, 1.32, 2, 0.02), c: a, p: [0, 0.112, 0] },
      { g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l), 90, 0.026, 6), c: b, p: [0, 0.14, 0] }
    ],
    true
  );
};
/** Paredes del hoyo: del color de la cancha en el borde y cada vez más oscuras hacia el fondo, para que se note lo hondo */
function matCopa(a: THREE.Color, b: THREE.Color): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.85 });
  m.onBeforeCompile = s => {
    s.uniforms.ca = { value: a };
    s.uniforms.cb = { value: b };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vH;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = -position.y;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 ca, cb; varying float vH;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\nfloat h = clamp( vH / ${M.PROF.toFixed(3)}, 0., 1. ); diffuseColor.rgb = mix( ca, cb, smoothstep( 0., .35, h ) ) * mix( .85, .3, h ) * ( 1. - .18 * step( .5, fract( vH * 3.4 ) ) );`
      );
  };

  m.customProgramCacheKey = () => 'copa';
  return m;
}
/** Franjas de color a lo largo de x, calculadas en el shader para que no se deformen */
function rayado(a: string, b: string, n: number): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.32 });
  m.onBeforeCompile = s => {
    s.uniforms.ca = { value: new THREE.Color(a) };
    s.uniforms.cb = { value: new THREE.Color(b) };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vL;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 ca, cb; varying vec3 vL;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\ndiffuseColor.rgb = mix( ca, cb, step( .5, fract( ${n === 5 ? 'vL.x * 2.5' : '( vL.x + vL.y * .35 + .5 ) * 1.5'} + .25 ) ) );`
      );
  };

  m.customProgramCacheKey = () => 'rayado' + n;
  return m;
}
