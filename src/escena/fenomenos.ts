import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { suelo } from '../mundo';
import type { V3 } from '../tipos';
import type { Escena } from './escena';
import { Particulas } from './efectos';
import { normalesGolf } from './materiales';
import { posar } from './modelos';
import { COLORES } from './temas';
import { bola, brillo, caja, cil, cono, fundir, matColor, soltar, TAU } from './util';

/* ------------------------------------------------------------------
   Lo que pasa en el menú mientras nadie juega. Cada fenómeno vive unos
   segundos, se arma y se desarma solo, y algunos se pueden tocar.
   Las coordenadas son las de la cancha entera (Campo.raiz).
   ------------------------------------------------------------------ */
export type IdFenomeno =
  | 'globos'
  | 'pelotas'
  | 'ovni'
  | 'avioneta'
  | 'ballena'
  | 'fuegos'
  | 'luna'
  | 'fugaces'
  | 'nieve'
  | 'lluvia'
  | 'ola'
  | 'serpentina'
  | 'luciernagas'
  | 'confeti'
  | 'carpinchos';

interface Tocable {
  p: V3;
  r: number;
  f: () => void;
}

interface Activo {
  id: IdFenomeno;
  t: number;
  dura: number;
  paso: (dt: number, t: number) => void;
  toca?: () => Tocable[];
  fin?: () => void;
  /** se está preparando, todavía no se ve */ espera?: boolean;
}

interface Hueco {
  x: number;
  y: number;
  /** lugar libre alrededor */ r: number;
}

interface Marco {
  p: THREE.Vector3;
  f: THREE.Vector3;
  r: THREE.Vector3;
  up: THREE.Vector3;
  d: number;
  /** media pantalla de alto, en unidades del mundo, a esa distancia */ U: number;
  as: number;
  si: Hueco[];
  hueco: Hueco;
  fila: { y: number; n: number };
  /** va detrás de todas las torres */ lejos?: boolean;
}

/** Cielo libre que necesita cada una para salir durante una partida */
const LUGAR: Partial<Record<IdFenomeno, number>> = {
  globos: 0.08,
  ovni: 0.15,
  ballena: 0.16,
  luna: 0.12,
  fugaces: 0.09,
  fuegos: 0.14,
  luciernagas: 0.08
};

const CONFETI = ['#ff3d5e', '#ffd21f', '#22e06a', '#2f8cff', '#b14dff', '#ffffff'];
const uno = <T>(l: readonly T[]) => l[(Math.random() * l.length) | 0];
const entre = (a: number, b: number) => a + Math.random() * (b - a);
const suave = (t: number) => t * t * (3 - 2 * t);
const CARTELES = [
  '¡HOYO EN UNO O NADA!',
  'SE BUSCA PELOTA ROJA',
  'VENDO PALO CASI SIN USO',
  'MAMÁ, SALÍ EN EL MENÚ',
  'NO MIRES PARA ABAJO',
  'AFLOJALE A LA FUERZA',
  'HOY: VIENTO GRATIS',
  'EL BUMPER NO PERDONA',
  '¿QUIÉN PUSO ESE TORNADO?',
  'ACÁ ABAJO HAY SECRETOS'
];

export class Fenomenos {
  g = new THREE.Group();
  part = new Particulas(620);
  l: Activo[] = [];
  /** avisa cuando se toca algo: 'globo', 'ovni', 'avioneta', 'luna', 'ballena' */
  alTocar: (que: string, p: V3) => void = () => {};
  private puesto = false;
  private o = new THREE.Object3D();
  private c = new THREE.Color();
  private v = new THREE.Vector3();

  constructor(private e: Escena) {}

  /* En una partida todo pasa lejos, en un plano que está siempre más allá del hoyo que se juega: nunca puede taparlo. Si se ve bastante cielo, ese plano va detrás de todas las torres; si no, justo detrás del hoyo.
     Las medidas del plano van en medias pantallas de alto, desde el centro. El lugar se busca una sola vez, cuando empieza cada sorpresa */
  juego = false;
  /** botones y carteles que tapan la pantalla */ tapado: () => DOMRect[] = () => [];
  private marco: Marco | null = null;

  /** Busca el cielo libre: por cada punto de la pantalla sale un rayo y se fija a qué distancia se topa con un hoyo o una torre */
  mirar() {
    const c = this.e.cam.c;
    const C = this.e.campo;
    const p = c.position.clone().sub(C.raiz.position);
    const f = c.getWorldDirection(new THREE.Vector3());
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(c.quaternion);
    const r = new THREE.Vector3(1, 0, 0).applyQuaternion(c.quaternion);
    const tv = Math.tan((c.fov * Math.PI) / 360);
    const as = c.aspect;
    const P = C.lugares.flatMap(({ m, o }) =>
      m.polis.map(q => ({
        l: q.map(a => [a.x + o.x - p.x, a.z + o.z - p.z]),
        y: Math.max(...q.map(a => a.y)) + o.y + 0.7 - p.y
      }))
    );
    const B = C.ocup.map(q => ({ x: q.x - p.x, z: q.z - p.z, r: q.r, y: (q.y ?? 3) - p.y }));
    const choca = (X: number, Y: number) => {
      const dx = f.x + r.x * X * tv + up.x * Y * tv;
      const dy = f.y + r.y * X * tv + up.y * Y * tv;
      const dz = f.z + r.z * X * tv + up.z * Y * tv;
      const l = Math.hypot(dx, dz) || 1e-6;
      const ux = dx / l;
      const uz = dz / l;
      const s = dy / l;
      let z = Infinity;
      const da = (a: number, b: number, y: number) => {
        if (b <= 0) {
          return;
        }

        const t = Math.max(0, a);
        if (t * s <= y) {
          z = Math.min(z, t);
        } else if (b * s <= y) {
          z = Math.min(z, y / s);
        }
      };

      for (const q of B) {
        const a = q.x * ux + q.z * uz;
        const b = q.x * uz - q.z * ux;
        if (Math.abs(b) < q.r) {
          const w = Math.sqrt(q.r * q.r - b * b);
          da(a - w, a + w, q.y);
        }
      }

      for (const q of P) {
        const k: number[] = [];
        q.l.forEach((a, i) => {
          const b = q.l[(i + 1) % q.l.length];
          const u = a[0] * uz - a[1] * ux;
          const v = b[0] * uz - b[1] * ux;
          if (u > 0 !== v > 0) {
            const t = u / (u - v);
            k.push((a[0] + (b[0] - a[0]) * t) * ux + (a[1] + (b[1] - a[1]) * t) * uz);
          }
        });
        k.sort((a, b) => a - b);
        for (let i = 0; i + 1 < k.length; i += 2) {
          da(k[i], k[i + 1], q.y);
        }
      }

      return z / l;
    };

    const NX = as < 1 ? 13 : Math.round(13 * as);
    const NY = as < 1 ? 21 : 13;
    const hud = this.tapado();
    const W = innerWidth;
    const H = innerHeight;
    const ys = Array.from({ length: NY }, (_, j) => 1 - ((j + 0.5) / NY) * 2);
    const todo: { x: number; y: number; z: number }[] = [];
    ys.forEach((y, j) => {
      for (let i = 0; i < NX; i++) {
        const x = (((i + 0.5) / NX) * 2 - 1) * as;
        const sx = ((i + 0.5) / NX) * W;
        const sy = ((j + 0.5) / NY) * H;
        todo.push({
          x,
          y,
          z: hud.some(q => sx > q.left - 14 && sx < q.right + 14 && sy > q.top - 14 && sy < q.bottom + 14)
            ? 0
            : choca(x, y)
        });
      }
    });
    const busca = (d: number): Marco => {
      const no = todo.filter(q => q.z <= d * 1.03);
      const si: Hueco[] = todo
        .filter(q => q.z > d * 1.03)
        .map(q => ({
          x: q.x,
          y: q.y,
          r: no.reduce(
            (m, n) => Math.min(m, Math.hypot(n.x - q.x, n.y - q.y) - 0.8 / NY),
            Math.min(as - Math.abs(q.x), 1 - Math.abs(q.y)) + 0.1
          )
        }));
      const v = (q: Hueco) => Math.min(q.r, 0.5) + q.y * 0.06;
      const mejor = Math.max(0, ...si.map(v));
      const l = si.filter(q => v(q) > mejor * 0.82);
      const n = (y: number) => (si.filter(q => q.y === y && q.r > 0.05).length / NX) * 2 * as;
      const y = [...ys].sort((a, b) => n(b) + b * 0.2 - n(a) - a * 0.2)[0];
      return {
        p,
        f,
        r,
        up,
        d,
        U: d * tv,
        as,
        si: si.filter(q => q.r > 0.04),
        hueco: l.length ? uno(l) : { x: 0, y: 0, r: 0 },
        fila: { y, n: n(y) }
      };
    };

    // lejos: detrás de lo último que se ve hacia ese lado. cerca: apenas detrás del final del hoyo
    const fh = Math.hypot(f.x, f.z) || 1e-6;
    const A = C.lugares[C.act];
    let far = 34;
    let fin = 22;
    const ve = (x: number, z: number) => {
      const D = (x * f.x + z * f.z) / fh;
      if (D > far && Math.abs(x * f.z - z * f.x) / fh < D * tv * as * 1.25 + 5) {
        far = D;
      }
    };

    for (const q of P) {
      for (const a of q.l) {
        ve(a[0], a[1]);
      }
    }

    for (const q of C.pilares) {
      ve(q.x - p.x, q.z - p.z);
    }

    for (const q of A.m.polis) {
      for (const a of q) {
        fin = Math.max(
          fin,
          (a.x + A.o.x - p.x) * f.x + (a.y + A.o.y - p.y) * f.y + (a.z + A.o.z - p.z) * f.z
        );
      }
    }

    const lejos = busca(Math.min(230, (far + 12) / Math.max(0.35, fh)));
    const cerca = busca(fin + 9);
    lejos.lejos = true;
    this.marco = lejos.hueco.r > Math.min(0.19, cerca.hueco.r * 0.8) ? lejos : cerca;
  }

  /** ¿Entra esa sorpresa en el cielo que se ve ahora? Hay que haber mirado antes */
  cabe(id: IdFenomeno) {
    const m = this.marco;
    return (
      !this.juego ||
      (!!m &&
        (m.lejos || (id !== 'luna' && id !== 'fugaces')) &&
        (id === 'avioneta'
          ? m.fila.n > (m.as < 1 ? 0.35 : 0.5)
          : m.hueco.r > (LUGAR[id] ?? 9) * (m.as < 1 ? 0.62 : 1)))
    );
  }

  /** Punto del plano lejano que se ve en ese lugar de la pantalla */
  private pt(x: number, y: number, m = this.marco!) {
    return m.p
      .clone()
      .addScaledVector(m.f, m.d)
      .addScaledVector(m.r, x * m.U)
      .addScaledVector(m.up, y * m.U);
  }

  /** Punto alrededor de la cancha según la cámara: u hacia la derecha, w hacia el fondo, en radios. En la compu los botones tapan la izquierda y por eso todo está pensado para la derecha; con la pantalla de pie se centra */
  private lado(u: number, w: number, y = 0): THREE.Vector3 {
    const c = this.e.campo;
    const a = this.e.cam.yaw;
    const R = c.radio;
    if (innerWidth < innerHeight) {
      u = (u - 0.4) * 0.62;
    }

    return new THREE.Vector3(
      c.centro.x + (Math.sin(a) * u + Math.cos(a) * w) * R,
      y,
      c.centro.z + (Math.cos(a) * u - Math.sin(a) * w) * R
    );
  }

  /** Tamaño de las cosas: las canchas grandes se miran desde más lejos */
  private get K() {
    const m = this.juego && this.marco;
    return m ? m.U * 0.052 * Math.min(1, 0.5 + m.as * 0.5) : this.e.campo.radio / 17;
  }

  private malla(g: THREE.BufferGeometry, m: THREE.Material, n: number, sombra = true) {
    const i = new THREE.InstancedMesh(g, m, n);
    i.frustumCulled = false;
    i.castShadow = sombra;
    this.g.add(i);
    return i;
  }

  private poner(
    m: THREE.InstancedMesh,
    i: number,
    x: number,
    y: number,
    z: number,
    s: number | [number, number, number] = 1,
    rx = 0,
    ry = 0,
    rz = 0
  ) {
    const o = this.o;
    o.position.set(x, y, z);
    o.rotation.set(rx, ry, rz);
    if (typeof s === 'number') {
      o.scale.setScalar(Math.max(1e-4, s));
    } else {
      o.scale.set(...s);
    }

    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
    m.instanceMatrix.needsUpdate = true;
  }

  activo(id: IdFenomeno) {
    return this.l.some(a => a.id === id);
  }

  lanzar(id: IdFenomeno): boolean {
    if (this.activo(id) || !this.e.campo) {
      return false;
    }

    if (!this.puesto) {
      this.puesto = true;
      this.g.add(this.part.m);
      this.e.s.add(this.g);
    }

    if (!this.juego) {
      (this.part.m.material as THREE.MeshBasicMaterial).fog = true;
      this.l.push({ ...this[id](), id, t: 0 });
      return true;
    }

    // en una partida nada tiene que frenar el juego: se arma escondida y aparece recién cuando la placa de video la tiene lista
    if (!this.cabe(id)) {
      return false;
    }

    (this.part.m.material as THREE.MeshBasicMaterial).fog = false;
    const antes = new Set(this.g.children);
    const a: Activo = { ...this[id](), id, t: 0, espera: true };
    const l = this.g.children.filter(q => !antes.has(q));
    const v = l.map(q => q.visible);
    for (const o of l) {
      o.visible = false;
      o.traverse(q => {
        q.castShadow = false;
        const m = (q as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
        if (m?.fog) {
          m.fog = false;
        }
      });
    }

    this.l.push(a);
    void this.e.preparar(this.g).then(() => {
      l.forEach((o, i) => {
        o.visible = v[i];
      });
      a.espera = false;
    });
    return true;
  }

  cortar() {
    for (const a of this.l) {
      a.fin?.();
    }

    this.l = [];
    this.part.limpiar();
    if (this.e.campo) {
      this.e.campo.alza.fill(0);
    }
  }

  actualizar(dt: number) {
    if (!this.puesto) {
      return;
    }

    this.g.position.copy(this.e.campo.raiz.position);
    const m = this.marco;
    if (this.juego && m) {
      const c = this.e.cam.c;
      this.g.visible =
        c.getWorldDirection(this.v).dot(m.f) > 0.1 &&
        m.d - this.v.copy(c.position).sub(this.g.position).sub(m.p).dot(m.f) > m.d * 0.5;
    } else {
      this.g.visible = true;
    } // si la cámara se dio vuelta o se acercó demasiado, no se dibujan

    for (const a of [...this.l]) {
      if (a.espera) {
        continue;
      }

      a.t += dt;
      if (a.t >= a.dura) {
        a.fin?.();
        this.l.splice(this.l.indexOf(a), 1);
      } else {
        a.paso(dt, a.t);
      }
    }

    this.part.actualizar(dt);
  }

  /** Toca lo que haya cerca de ese punto de la pantalla */
  tocar(x: number, y: number, dedo: number): boolean {
    const o = this.g.position;
    let m: Tocable | null = null;
    let d = 1;
    for (const a of this.l) {
      for (const q of a.toca?.() ?? []) {
        const s = this.e.aPantalla({ x: q.p.x + o.x, y: q.p.y + o.y, z: q.p.z + o.z });
        if (s.z > 1) {
          continue;
        }

        const b = this.e.aPantalla({ x: q.p.x + o.x, y: q.p.y + o.y + q.r, z: q.p.z + o.z });
        const k = Math.hypot(s.x - x, s.y - y) / Math.max(dedo, Math.abs(b.y - s.y) * 1.15);
        if (k < d) {
          d = k;
          m = q;
        }
      }
    }

    m?.f();
    return !!m;
  }

  /* ---------------- fenómenos ---------------- */
  private globos(): Omit<Activo, 'id' | 't'> {
    const K = this.K;
    const J = this.juego && this.marco;
    const N = J ? 16 : 26;
    const B = J ? K * 0.7 : 0.7;
    const m = this.malla(
      fundir(
        [
          { g: new THREE.SphereGeometry(0.62, 18, 14), c: '#ffffff', p: [0, 0.1, 0], s: [1, 1.18, 1] },
          { g: cono(0.13, 0.16, 8), c: '#e9e4f2', p: [0, -0.68, 0] },
          { g: cil(0.012, 0.012, 1.5, 4), c: '#ffffff', p: [0, -1.45, 0] }
        ],
        true
      ),
      matColor({ roughness: 0.22 }),
      N
    );
    const l = Array.from({ length: N }, (_, i) => {
      const q = J ? uno(J.si) : { x: 0, y: 0 };
      const p = J
        ? this.pt(q.x + entre(-0.05, 0.05), q.y - entre(0.3, 1.2))
        : this.lado(entre(-0.55, 1.15), entre(-0.95, 0.9), entre(-15, -7));
      return {
        p,
        v: J ? J.U * entre(0.1, 0.17) : entre(2.1, 3.7),
        f: Math.random() * 9,
        s: entre(0.75, 1.25) * K,
        oro: i === 0
      };
    });
    l.forEach((b, i) => m.setColorAt(i, this.c.set(b.oro ? '#ffb600' : uno(COLORES)[1])));
    return {
      dura: J ? 16 : 13,
      paso: (dt, t) =>
        l.forEach((b, i) => {
          if (b.s) {
            b.p.y += b.v * dt;
          }

          this.poner(
            m,
            i,
            b.p.x + Math.sin(t * 0.9 + b.f) * B,
            b.p.y,
            b.p.z + Math.cos(t * 0.7 + b.f) * B,
            b.s,
            Math.sin(t + b.f) * 0.1,
            0,
            Math.cos(t * 0.9 + b.f) * 0.12
          );
        }),
      toca: () =>
        l
          .filter(b => b.s)
          .map(b => ({
            p: b.p,
            r: b.s * 0.8,
            f: () => {
              this.part.emitir(b.oro ? 60 : 18, {
                p: b.p,
                col: b.oro ? ['#ffd21f', '#fff2b0'] : CONFETI,
                vel: 5 * K,
                sube: 4 * K,
                vida: 0.8,
                g: 8 * K,
                tam: 0.2 * K,
                papel: b.oro,
                luz: 1.3
              });
              b.s = 0;
              this.alTocar('globo', b.p);
            }
          })),
      fin: () => soltar(m)
    };
  }

  private pelotas(): Omit<Activo, 'id' | 't'> {
    const r = 0.24 * this.K;
    const N = 90;
    const m = this.malla(
      new THREE.SphereGeometry(r, 18, 14),
      new THREE.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.6, normalMap: normalesGolf() }),
      N
    );
    const L = this.e.campo.lugares;
    const l = Array.from({ length: N }, (_, i) => {
      const k = L[i % L.length];
      const c = k.m.caja;
      let x = 0;
      let z = 0;
      let y = NaN;
      for (let q = 0; q < 12 && y !== y; q++) {
        x = entre(c.x0, c.x1);
        z = entre(c.z0, c.z1);
        y = suelo(k.m, x, z);
      }

      return {
        k,
        p: new THREE.Vector3(x + k.o.x, 16 + i * 0.32, z + k.o.z),
        v: new THREE.Vector3(entre(-1.6, 1.6), -3, entre(-1.6, 1.6)),
        r: Math.random() * 6
      };
    });
    l.forEach((_, i) => m.setColorAt(i, this.c.set(uno(COLORES)[1])));
    return {
      dura: 9,
      paso: (dt, t) =>
        l.forEach((b, i) => {
          b.v.y -= 15 * dt;
          b.p.addScaledVector(b.v, dt);
          const y = suelo(b.k.m, b.p.x - b.k.o.x, b.p.z - b.k.o.z) + b.k.o.y + r;
          if (b.v.y < 0 && b.p.y < y && b.p.y > y - 1.4) {
            b.p.y = y;
            if (b.v.y < -5) {
              this.part.emitir(2, { p: b.p, col: ['#ffffff'], vel: 1.5, sube: 1.5, vida: 0.35, tam: 0.1 });
            }

            b.v.y *= -0.62;
          }

          b.r += dt * 5;
          this.poner(m, i, b.p.x, b.p.y, b.p.z, Math.min(1, (9 - t) * 1.5), b.r, b.r * 0.6, 0);
        }),
      fin: () => soltar(m)
    };
  }

  private ovni(): Omit<Activo, 'id' | 't'> {
    const C = this.e.campo;
    const J = this.juego && this.marco;
    const H = J ? J.hueco : null;
    const to = C.lugares.map((_, i) => i);
    const k = J
      ? { q: -1, p: this.pt(H!.x, H!.y - 0.62) }
      : (to.length > 1 ? to.filter(k => k !== C.act) : to)
          .map(q => {
            const h = C.lugares[q].m.hoyos[0];
            const o = C.lugares[q].o;
            const p = new THREE.Vector3(h.x + o.x, h.y + o.y, h.z + o.z);
            const r = C.raiz.position;
            const s = this.e.aPantalla({ x: p.x + r.x, y: p.y + 4 + r.y, z: p.z + r.z });
            return {
              q,
              p,
              d: Math.hypot(
                s.x - innerWidth * (innerWidth < innerHeight ? 0.5 : 0.66),
                s.y - innerHeight * 0.42
              )
            };
          })
          .sort((a, b) => a.d - b.d)[(Math.random() * Math.min(2, to.length - (to.length > 1 ? 1 : 0))) | 0];
    const h = k.p;
    const g = new THREE.Group();
    const luces: THREE.Mesh[] = [];
    g.add(
      new THREE.Mesh(
        fundir(
          [
            {
              g: new THREE.LatheGeometry(
                [
                  [0, -0.35],
                  [1.1, -0.3],
                  [2.1, 0],
                  [1.2, 0.32],
                  [0.9, 0.42],
                  [0, 0.45]
                ].map(([x, y]) => new THREE.Vector2(x, y)),
                36
              ),
              c: '#d9dcec'
            },
            { g: new THREE.TorusGeometry(2.06, 0.1, 8, 40), c: '#8f6bff', r: [Math.PI / 2, 0, 0] },
            { g: bola(0.36, 2), c: '#7dff6a', p: [0, 0.72, 0], s: [1, 1.15, 1] },
            { g: bola(0.09, 1), c: '#1c1626', p: [0.13, 0.78, 0.31], s: [1, 1.5, 0.6] },
            { g: bola(0.09, 1), c: '#1c1626', p: [-0.13, 0.78, 0.31], s: [1, 1.5, 0.6] }
          ],
          true
        ),
        matColor({ roughness: 0.28, metalness: 0.15 })
      ),
      new THREE.Mesh(
        new THREE.SphereGeometry(0.92, 24, 14, 0, TAU, 0, Math.PI / 2).translate(0, 0.4, 0),
        new THREE.MeshPhysicalMaterial({
          color: '#bfeaff',
          transparent: true,
          opacity: 0.3,
          roughness: 0.05,
          clearcoat: 1,
          depthWrite: false
        })
      )
    );
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      const q = new THREE.Mesh(bola(0.13, 1), new THREE.MeshBasicMaterial());
      q.position.set(Math.cos(a) * 1.72, -0.13, Math.sin(a) * 1.72);
      g.add(q);
      luces.push(q);
    }

    const K = this.K;
    g.scale.setScalar(1.15 * K);
    const rayo = new THREE.Mesh(
      new THREE.CylinderGeometry(0.7, 2, 1, 28, 1, true).translate(0, -0.5, 0),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: { k: { value: 0 }, t: { value: 0 } },
        vertexShader:
          'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader:
          'uniform float k, t; varying vec2 v; void main(){ gl_FragColor = vec4(vec3(.55, 1., .62) * 1.3, k * (.16 + .2 * v.y + .12 * step(.6, fract(v.y * 6. + t * 1.6)))' +
          (J ? ' * smoothstep(0., .35, v.y)' : '') +
          '); }'
      })
    );
    const un = (rayo.material as THREE.ShaderMaterial).uniforms;
    this.g.add(g, rayo);
    // en la partida no toca los hoyos: levanta una bandera perdida en el vacío y se la lleva
    const bd = new THREE.Mesh(
      fundir(
        [
          { g: cil(0.05, 0.05, 2.2, 8), c: '#ffffff', p: [0, 1.1, 0] },
          {
            g: new THREE.ConeGeometry(0.42, 1.1, 3).rotateZ(-Math.PI / 2).scale(1, 1, 0.16),
            c: '#ff4242',
            p: [0.56, 1.72, 0]
          }
        ],
        true
      ),
      matColor()
    );
    if (J) {
      bd.scale.setScalar(1e-4);
      this.g.add(bd);
    }

    const de = J ? this.pt(J.as + 0.35, H!.y + 0.3) : this.lado(1.9, 0.6, 24);
    const a = J ? this.pt(H!.x, H!.y + 0.04) : h.clone().setY(h.y + 4.6 + 2.2 * K);
    const sale = J ? this.pt(-J.as - 0.5, H!.y + 0.7) : this.lado(-1.5, 1.6, 34);
    const p = new THREE.Vector3();
    let huye = 0;
    let suelta = false;
    const soltarBandera = () => {
      if (!suelta) {
        suelta = true;
        if (!J) {
          C.alza[k.q] = 0;
        }
      }
    };

    return {
      dura: 14,
      paso: (dt, t) => {
        if (huye) {
          huye += dt;
        }

        const T = huye ? 8.6 + huye * 1.4 : t;
        if (T < 3) {
          p.lerpVectors(de, a, suave(T / 3));
        } else if (T < 8.6) {
          p.copy(a);
        } else {
          p.lerpVectors(a, sale, Math.min(1, Math.pow((T - 8.6) / 3, 2.2)));
          soltarBandera();
        }

        g.position.set(
          p.x + Math.sin(t * 1.7) * 0.4 * (J ? K : 1),
          p.y + Math.sin(t * 2.3) * 0.3 * (J ? K : 1),
          p.z
        );
        g.rotation.set(
          Math.sin(t * 1.9) * 0.1,
          t * 1.2,
          Math.cos(t * 1.6) * 0.1 + (huye ? Math.sin(huye * 18) * 0.3 : 0)
        );
        luces.forEach((q, i) =>
          (q.material as THREE.MeshBasicMaterial).color
            .set((i + ((t * 7) | 0)) % 3 ? '#4a3a86' : '#ffe04a')
            .multiplyScalar((i + ((t * 7) | 0)) % 3 ? 1 : 2)
        );
        const on = T > 3.1 && T < 8.4 ? 1 : 0;
        un.k.value += (on - un.k.value) * Math.min(1, dt * 6);
        un.t.value = t;
        rayo.position.copy(g.position).y -= 0.5;
        rayo.scale.set(0.8 * K, Math.max(0.1, g.position.y - h.y - 0.4), 0.8 * K);
        rayo.visible = un.k.value > 0.02;
        if (J) {
          const u = Math.min(1, Math.max(0, (T - 3.3) / 4.6));
          bd.position.lerpVectors(h, g.position, u * 0.94);
          bd.rotation.set(Math.sin(t * 2.1) * 0.25, t * 1.4, Math.sin(t * 1.7) * 0.3);
          bd.scale.setScalar(Math.max(1e-4, K * 0.8 * Math.min(1, u * 9, (1 - u) * 6)));
        } else if (T > 3.6 && !suelta) {
          C.alza[k.q] = Math.min(4.2, (T - 3.6) * 1.1);
        }

        const e = J ? K : 1;
        if (on && Math.random() < dt * 14) {
          this.part.emitir(1, {
            p: { x: h.x + entre(-1, 1) * e, y: h.y + 0.3, z: h.z + entre(-1, 1) * e },
            col: ['#9dff8a', '#ffffff'],
            vel: 0.1,
            sube: 3.6 * e,
            vida: 1.3,
            g: 0,
            tam: 0.12 * e,
            luz: 1.8
          });
        }
      },
      toca: () =>
        huye
          ? []
          : [
              {
                p: g.position,
                r: 2.4 * K,
                f: () => {
                  huye = 0.001;
                  this.part.emitir(50, {
                    p: g.position,
                    col: CONFETI,
                    vel: 5 * K,
                    sube: 4 * K,
                    vida: 1.4,
                    g: 7 * K,
                    tam: 0.2 * K,
                    papel: true,
                    luz: 1.2
                  });
                  this.alTocar('ovni', g.position);
                }
              }
            ],
      fin: () => {
        soltarBandera();
        soltar(g);
        soltar(rayo);
        soltar(bd);
      }
    };
  }

  private avioneta(): Omit<Activo, 'id' | 't'> {
    const col = uno(COLORES.slice(0, 7))[1];
    const osc = new THREE.Color(col).multiplyScalar(0.6);
    const g = new THREE.Group();
    g.add(
      new THREE.Mesh(
        fundir(
          [
            { g: new RoundedBoxGeometry(2.5, 0.72, 0.72, 3, 0.26), c: col },
            { g: cil(0.38, 0.38, 0.2, 18), c: '#ffffff', p: [1.24, 0, 0], r: [0, 0, Math.PI / 2] },
            { g: new RoundedBoxGeometry(0.72, 0.09, 3.9, 2, 0.04), c: '#ffffff', p: [0.36, 0.52, 0] },
            { g: new RoundedBoxGeometry(0.72, 0.09, 3.6, 2, 0.04), c: osc, p: [0.36, -0.3, 0] },
            ...[-1.3, 1.3].map(z => ({
              g: cil(0.035, 0.035, 0.84, 6),
              c: '#ffffff',
              p: [0.36, 0.1, z] as [number, number, number]
            })),
            { g: new RoundedBoxGeometry(0.42, 0.07, 1.3, 2, 0.03), c: '#ffffff', p: [-1.12, 0.16, 0] },
            { g: new RoundedBoxGeometry(0.4, 0.66, 0.08, 2, 0.03), c: osc, p: [-1.14, 0.46, 0] },
            { g: bola(0.27, 2), c: '#cc9060', p: [-0.28, 0.52, 0], s: [1.15, 1, 0.9] },
            { g: bola(0.09, 1), c: '#1c1626', p: [-0.03, 0.6, 0.12] },
            { g: bola(0.09, 1), c: '#1c1626', p: [-0.03, 0.6, -0.12] },
            { g: bola(0.13, 1), c: '#ff9420', p: [-0.3, 0.84, 0] }
          ],
          true
        ),
        matColor({ roughness: 0.35 })
      )
    );
    const he = new THREE.Mesh(
      fundir(
        [
          { g: new RoundedBoxGeometry(0.06, 1.5, 0.17, 2, 0.02), c: '#2a2440' },
          { g: bola(0.12, 1), c: '#ffd23f' }
        ],
        true
      ),
      matColor()
    );
    he.position.x = 1.42;
    g.add(he);
    const K = this.K;
    g.scale.setScalar(1.2 * K);
    const c = document.createElement('canvas');
    const x = c.getContext('2d')!;
    const H = 128;
    const fu = '900 76px Bungee, Rubik, sans-serif';
    const cartel = () => {
      const s = uno(this.juego ? CARTELES.filter(q => !/MENÚ|ACÁ ABAJO/.test(q)) : CARTELES);
      x.font = fu;
      const w = Math.ceil(x.measureText(s).width) + 90;
      c.width = w;
      c.height = H;
      x.fillStyle = '#ffffff';
      x.fillRect(0, 0, w, H);
      x.fillStyle = col;
      x.fillRect(0, 0, w, 10);
      x.fillRect(0, H - 10, w, 10);
      x.fillStyle = '#1b1430';
      x.font = fu;
      x.textBaseline = 'middle';
      x.fillText(s, 45, H / 2 + 5);
      return w / H;
    };

    let tx: THREE.CanvasTexture;
    let ancho = 1;
    const alto = 1.75 * K;
    const pl = new THREE.PlaneGeometry(1, 1, 40, 1);
    const p0 = Float32Array.from(pl.attributes.position.array as Float32Array);
    const mb = new THREE.MeshStandardMaterial({
      side: THREE.DoubleSide,
      roughness: 0.7,
      emissive: '#ffffff',
      emissiveIntensity: 0.35
    });
    const ba = new THREE.Mesh(pl, mb);
    const escribir = () => {
      ancho = cartel() * alto;
      tx?.dispose();
      tx = new THREE.CanvasTexture(c);
      tx.colorSpace = THREE.SRGBColorSpace;
      tx.anisotropy = 8;
      mb.map = mb.emissiveMap = tx;
      mb.needsUpdate = true;
    };

    escribir();
    this.g.add(g, ba);
    const J = this.juego && this.marco;
    const y = entre(5.5, 8) + K * 1.5;
    const a = J ? this.pt(-J.as - 0.2, J.fila.y - 0.02) : this.lado(-1.7, 0.05, y);
    const b = J ? this.pt(J.as + 0.3 + (ancho + 4 * K) / J.U, J.fila.y + 0.03) : this.lado(3, 0.05, y + 1);
    const dir = b.clone().sub(a).normalize();
    const yaw = Math.atan2(-dir.z, dir.x);
    const dura = J ? Math.max(13, a.distanceTo(b) / J.U / 0.21) : 21;
    let rulo = 0;
    return {
      dura,
      paso: (dt, t) => {
        const k = t / dura;
        const p = this.v.lerpVectors(a, b, k);
        if (rulo > 0) {
          rulo = Math.max(0, rulo - dt * 0.62);
        }

        const f = 1 - rulo;
        const an = rulo ? f * TAU : 0;
        g.position.copy(p).addScaledVector(dir, Math.sin(an) * 2.6 * K);
        g.position.y += Math.sin(t * 1.3) * (J ? 0.3 * K : 0.35) + (1 - Math.cos(an)) * 2.6 * K;
        g.rotation.set(Math.sin(t * 1.1) * 0.1, yaw, an + Math.cos(t * 1.3) * 0.06, 'YXZ');
        he.rotation.x = t * 34;
        const q = pl.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < q.count; i++) {
          const u = p0[i * 3];
          q.setXYZ(
            i,
            u * ancho,
            p0[i * 3 + 1] * alto + Math.sin(u * 7 + t * 4) * 0.1 * K,
            Math.sin(u * 9 + t * 5) * 0.2 * K
          );
        }

        q.needsUpdate = true;
        pl.computeVertexNormals();
        ba.position.copy(p).addScaledVector(dir, -ancho / 2 - 2.2 * K);
        ba.position.y += Math.sin(t * 1.3 - 0.6) * (J ? 0.3 * K : 0.35);
        ba.rotation.y = yaw;
        if (Math.random() < dt * 12) {
          this.part.emitir(1, {
            p: g.position,
            col: ['#ffffff', '#e6e9f5'],
            vel: 0.3,
            sube: 0.2,
            vida: 1.1,
            g: 0,
            tam: 0.2 * K
          });
        }
      },
      toca: () => [
        {
          p: g.position,
          r: 1.8 * K,
          f: () => {
            if (rulo) {
              return;
            }

            rulo = 1;
            escribir();
            this.alTocar('avioneta', g.position);
          }
        },
        {
          p: ba.position,
          r: 1.2 * K,
          f: () => {
            if (rulo) {
              return;
            }

            rulo = 1;
            escribir();
            this.alTocar('avioneta', g.position);
          }
        }
      ],
      fin: () => {
        tx.dispose();
        mb.map = null;
        soltar(g);
        soltar(ba);
      }
    };
  }

  private ballena(): Omit<Activo, 'id' | 't'> {
    const K = this.K;
    const A = '#3f7be0';
    const B = '#eaf2ff';
    const g = new THREE.Group();
    g.add(
      new THREE.Mesh(
        fundir(
          [
            { g: new THREE.SphereGeometry(2, 28, 20), c: A, s: [1.7, 0.98, 1.08] },
            { g: new THREE.SphereGeometry(1.86, 24, 16), c: B, p: [0.35, -0.34, 0], s: [1.58, 0.84, 1] },
            {
              g: new THREE.SphereGeometry(0.9, 18, 12),
              c: A,
              p: [-3.3, 0.55, 0],
              s: [1.5, 0.5, 0.6],
              r: [0, 0, -0.3]
            },
            ...[1, -1].flatMap(s => [
              {
                g: new THREE.SphereGeometry(0.7, 16, 10),
                c: A,
                p: [-4.5, 1.05, s * 0.72] as [number, number, number],
                s: [0.75, 0.2, 1.3] as [number, number, number],
                r: [s * 0.3, s * 0.45, -0.3] as [number, number, number]
              },
              {
                g: new THREE.SphereGeometry(0.8, 16, 10),
                c: A,
                p: [0.5, -0.7, s * 2] as [number, number, number],
                s: [0.7, 0.18, 1.25] as [number, number, number],
                r: [s * 0.5, s * -0.35, 0] as [number, number, number]
              },
              {
                g: new THREE.SphereGeometry(0.26, 14, 10),
                c: '#ffffff',
                p: [2.2, 0.3, s * 1.42] as [number, number, number]
              },
              {
                g: new THREE.SphereGeometry(0.15, 12, 8),
                c: '#17131f',
                p: [2.33, 0.32, s * 1.56] as [number, number, number]
              },
              {
                g: new THREE.SphereGeometry(0.22, 10, 8),
                c: '#ff9db8',
                p: [2.35, -0.32, s * 1.32] as [number, number, number],
                s: [1, 0.6, 0.5] as [number, number, number]
              }
            ]),
            ...[0, 1, 2, 3].map(i => ({
              g: cil(0.6 - i * 0.15, 0.6 - (i - 1) * 0.15 - (i ? 0 : 0.02), 0.36, 14),
              c: i % 2 ? '#ffffff' : '#ff4b6e',
              p: [1.2, 2.02 + i * 0.35, 0] as [number, number, number]
            })),
            { g: bola(0.2, 2), c: '#ffd23f', p: [1.2, 3.42, 0] }
          ],
          true
        ),
        matColor({ roughness: 0.4 })
      )
    );
    this.g.add(g);
    const J = this.juego && this.marco;
    const s = uno([1, -1]);
    const w = entre(0.1, 0.5);
    const a = this.lado(0.45 - 0.5 * s, w + 0.1, (-16 * K) / 1.6);
    const b = this.lado(0.45 + 0.5 * s, w - 0.1, (-18 * K) / 1.6);
    const alto = 17 * K;
    const dura = J ? 6.4 : 5.4 + K * 0.3;
    const p = new THREE.Vector3();
    const q = new THREE.Vector3();
    const en = (k: number, o: THREE.Vector3) => {
      if (J) {
        return o.copy(
          this.pt(J.hueco.x + (k - 0.5) * 0.8 * s, -1.35 + (J.hueco.y + 1.35) * 4 * k * (1 - k), J)
        );
      }

      o.lerpVectors(a, b, k);
      o.y += 4 * alto * k * (1 - k);
      return o;
    };

    let toco = false;
    return {
      dura,
      paso: (dt, t) => {
        const k = t / dura;
        en(k, p);
        en(Math.min(1, k + 0.01), q).sub(p);
        g.position.copy(p);
        g.rotation.set(
          0,
          Math.atan2(-q.z, q.x),
          Math.atan2(q.y, Math.hypot(q.x, q.z)) + (toco ? t * 7 : 0),
          'YXZ'
        );
        g.scale.setScalar(1.15 * K + Math.sin(t * 7) * 0.03);
        if (k > 0.22 && k < 0.8 && Math.random() < dt * 46) {
          this.part.emitir(1, {
            p: { x: p.x, y: p.y + 3 * K, z: p.z },
            col: ['#bfe8ff', '#ffffff', '#7cc6ff'],
            vel: 1.4 * K,
            sube: 5 * K,
            vida: 1.1,
            g: 7 * K,
            tam: 0.24 * K,
            luz: 1.1
          });
        }

        if (Math.random() < dt * 20) {
          this.part.emitir(1, { p, col: ['#bfe8ff', '#ffffff'], vel: 2, sube: 1, vida: 1, g: 9, tam: 0.2 });
        }
      },
      toca: () => [
        {
          p: g.position,
          r: 2.6 * K,
          f: () => {
            if (toco) {
              return;
            }

            toco = true;
            this.part.emitir(60, {
              p: g.position,
              col: CONFETI,
              vel: 6,
              sube: 6,
              vida: 1.6,
              g: 6,
              tam: 0.22,
              papel: true,
              luz: 1.2
            });
            this.alTocar('ballena', g.position);
          }
        }
      ],
      fin: () => soltar(g)
    };
  }

  private fuegos(): Omit<Activo, 'id' | 't'> {
    let sig = 0;
    const K = this.K;
    const J = this.juego && this.marco;
    const k6 = K * (J ? 3.4 : 6);
    const lugar = J ? J.si.filter(q => q.r > Math.min(0.1, J.hueco.r * 0.8)) : [];
    const v: { p: THREE.Vector3; vy: number; alto: number; c: string }[] = [];
    return {
      dura: 9,
      paso: (dt, t) => {
        if ((sig -= dt) <= 0 && t < 7.4) {
          sig = entre(0.18, 0.7) * (J ? 1.7 : 1);
          const h = J ? uno(lugar) : null;
          const q = h ? this.pt(h.x, h.y) : null;
          v.push({
            p: q
              ? q.clone().setY(q.y - (J as Marco).U * 0.9)
              : this.lado(entre(-0.1, 1.2), entre(0, 0.8), -8),
            vy: J ? J.U * entre(0.7, 0.95) : entre(19, 25),
            alto: q ? q.y : entre(4, 8) * K,
            c: uno(['#ff3d5e', '#ffd21f', '#22e06a', '#39a8ff', '#c24dff', '#ff8a1f'])
          });
        }

        for (const q of [...v]) {
          q.p.y += q.vy * dt;
          this.part.emitir(1, {
            p: q.p,
            col: ['#fff2b0', q.c],
            vel: 0.3,
            sube: -0.5,
            vida: 0.5,
            g: 1,
            tam: 0.13 * K,
            luz: 2
          });
          if (q.p.y > q.alto) {
            v.splice(v.indexOf(q), 1);
            for (let i = 0; i < 52; i++) {
              const a = Math.random() * TAU;
              const h = entre(-1, 1);
              const r = Math.sqrt(1 - h * h) * k6;
              this.part.emitir(1, {
                p: q.p,
                col: [q.c, q.c, '#fff2c0'],
                vel: 0,
                sube: 0,
                vida: 1.45,
                g: 3.4 * K,
                tam: 0.27 * K,
                luz: 1.9,
                dir: { x: Math.cos(a) * r, y: h * k6, z: Math.sin(a) * r }
              });
            }
          }
        }
      }
    };
  }

  private luna(): Omit<Activo, 'id' | 't'> {
    const J = this.juego && this.marco;
    const h = J ? J.hueco : null;
    const R = J ? J.U * Math.min(0.24, h!.r * 0.82) : this.e.campo.radio * 0.42;
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(1, 64, 44),
      new THREE.MeshStandardMaterial({
        color: '#fbfaff',
        roughness: 0.55,
        normalMap: normalesGolf(),
        normalScale: new THREE.Vector2(1.6, 1.6),
        emissive: '#cfd6ff',
        emissiveIntensity: 0.22,
        fog: false,
        transparent: !!J
      })
    );
    this.g.add(m);
    const dura = J ? 26 : 20;
    const A = J ? this.pt(h!.x - 0.07, h!.y - 0.1) : this.lado(-0.15, 1.75);
    const B = J ? this.pt(h!.x + 0.07, h!.y - 0.02) : this.lado(1.5, 1.6);
    const p = new THREE.Vector3();
    let salto = 0;
    let gi = 0;
    return {
      dura,
      paso: (dt, t) => {
        const k = t / dura;
        p.lerpVectors(A, B, k);
        if (J) {
          p.y += Math.sin(k * Math.PI) * J.U * 0.08;
          m.material.opacity = Math.min(1, t * 0.4, (dura - t) * 0.4);
        } else {
          p.y = -R * 1.9 + Math.sin(k * Math.PI) * R * 1.85;
        }

        if (salto > 0) {
          salto = Math.max(0, salto - dt);
          p.y += (Math.abs(Math.sin(salto * 5)) * R * 0.5 * salto) / 1.9;
          gi += dt * 5;
        }

        gi += dt * 0.16;
        m.position.copy(p);
        m.rotation.set(gi * 0.6, gi, 0.3);
        m.scale.setScalar(R);
        if (salto > 0) {
          m.scale.y *= 1 - Math.pow(1 - Math.abs(Math.sin(salto * 5)), 3) * 0.25;
        }
      },
      toca: () => [
        {
          p: m.position,
          r: R,
          f: () => {
            if (salto) {
              return;
            }

            salto = 1.885;
            this.alTocar('luna', m.position);
          }
        }
      ],
      fin: () => soltar(m)
    };
  }

  private fugaces(): Omit<Activo, 'id' | 't'> {
    const K = this.K;
    const J = this.juego && this.marco;
    const N = 9;
    const geo = new THREE.CylinderGeometry(0, 0.17 * K, 1, 10, 1, true).translate(0, 0.5, 0);
    const cola = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
      vertexShader:
        'varying float k; void main(){ k = 1. - uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'varying float k; void main(){ gl_FragColor = vec4(vec3(1.6, 1.5, 1.15) * k * k, 1.); }'
    });
    const punta = new THREE.MeshBasicMaterial({ color: brillo('#fff3c4', 2.2), fog: false });
    const esf = bola(0.2 * K, 2);
    const arriba = new THREE.Vector3(0, 1, 0);
    let sig = 0;
    const l = Array.from({ length: N }, () => {
      const g = new THREE.Group();
      const c = new THREE.Mesh(geo, cola);
      g.add(c, new THREE.Mesh(esf, punta));
      g.visible = false;
      this.g.add(g);
      return { g, c, d: new THREE.Vector3(), t: 9 };
    });
    return {
      dura: 10,
      paso: (dt, t) => {
        if ((sig -= dt) <= 0 && t < 8.6) {
          const q = l.find(x => !x.g.visible);
          sig = entre(0.2, 0.75) * (J ? 1.5 : 1);
          if (q) {
            if (J) {
              const c = uno(J.si);
              const a = entre(0.35, 0.75);
              const w = entre(0.45, 0.7);
              q.g.position.copy(this.pt(c.x + Math.cos(a) * w, c.y + Math.sin(a) * w));
              q.d.copy(this.pt(c.x, c.y)).sub(q.g.position).normalize();
            } else {
              q.g.position.copy(this.lado(entre(0.2, 1.7), entre(0.7, 1.3), entre(3.5, 9) * K));
              q.d
                .copy(this.lado(entre(-1, -0.3), entre(-0.2, 0.3), -6 * K))
                .sub(q.g.position)
                .normalize();
            }

            q.g.quaternion.setFromUnitVectors(arriba, this.v.copy(q.d).negate());
            q.g.visible = true;
            q.t = 0;
          }
        }

        for (const q of l) {
          if (q.g.visible) {
            q.t += dt;
            q.g.position.addScaledVector(q.d, 20 * K * dt);
            const f = Math.min(1, q.t * 4) * Math.min(1, (1.25 - q.t) * 3);
            q.c.scale.set(Math.max(0.01, f), Math.max(0.01, 8 * K * f), Math.max(0.01, f));
            q.g.children[1].scale.setScalar(Math.max(0.01, f));
            if (q.t >= 1.25) {
              q.g.visible = false;
            }
          }
        }
      },
      fin: () => l.forEach(q => soltar(q.g))
    };
  }

  private nieve(): Omit<Activo, 'id' | 't'> {
    const N = 420;
    const m = this.malla(
      bola(0.075 * this.K, 0),
      new THREE.MeshBasicMaterial({ color: '#ffffff' }),
      N,
      false
    );
    const c = this.e.campo.centro;
    const R = this.e.campo.radio * 1.35;
    const l = Array.from({ length: N }, () => ({
      x: c.x + entre(-R, R),
      y: entre(0, 34),
      z: c.z + entre(-R, R),
      v: entre(1.7, 3.4),
      f: Math.random() * 9,
      s: entre(0.6, 1.5)
    }));
    const antes = this.e.climaActual;
    const vuelve = antes === 'nublado' ? 'dia' : antes;
    if (antes !== 'noche') {
      this.e.clima('nublado');
    }

    let paro = false;
    return {
      dura: 15,
      paso: (_, t) => {
        const e = Math.min(1, t * 0.8, (15 - t) * 0.6);
        if (t > 13 && !paro) {
          paro = true;
          this.e.clima(vuelve);
        }

        l.forEach((q, i) => {
          const y = ((((q.y - t * q.v) % 34) + 34) % 34) - 9;
          this.poner(
            m,
            i,
            q.x + Math.sin(t * 0.8 + q.f) * 1.3,
            y,
            q.z + Math.cos(t * 0.6 + q.f) * 1.3,
            q.s * e * Math.min(1, (y + 9) * 0.3)
          );
        });
      },
      fin: () => {
        if (!paro) {
          this.e.clima(vuelve);
        }

        soltar(m);
      }
    };
  }

  private lluvia(): Omit<Activo, 'id' | 't'> {
    const N = 360;
    const m = this.malla(
      caja(0.026 * this.K, 1.1 * this.K, 0.026 * this.K),
      new THREE.MeshBasicMaterial({ color: '#dcebff', transparent: true, opacity: 0.55, depthWrite: false }),
      N,
      false
    );
    const C = this.e.campo;
    const c = C.centro;
    const R = C.radio * 1.25;
    const l = Array.from({ length: N }, () => ({
      x: c.x + entre(-R, R),
      y: entre(0, 36),
      z: c.z + entre(-R, R),
      v: entre(26, 36)
    }));
    const antes = this.e.climaActual;
    this.e.clima('nublado');
    const arco = new THREE.Mesh(
      new THREE.RingGeometry(0.8, 1, 90, 1, 0, Math.PI),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false,
        uniforms: { k: { value: 0 } },
        vertexShader:
          'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader:
          'uniform float k; varying vec2 p; vec3 hsv(float h){ return clamp(abs(fract(h + vec3(0., .667, .333)) * 6. - 3.) - 1., 0., 1.); } void main(){ float r = (length(p) - .8) / .2, a = atan(p.y, p.x) / 3.14159; float v = step(1. - a, k * 1.05); gl_FragColor = vec4(mix(vec3(1.), hsv((1. - floor(r * 7.) / 7.) * .8), .88), .8 * v * smoothstep(0., .06, r) * smoothstep(1., .94, r) * min(1., k * 4.)); }'
      })
    );
    arco.renderOrder = 2;
    this.g.add(arco);
    const u = (arco.material as THREE.ShaderMaterial).uniforms;
    let paro = false;
    return {
      dura: 19,
      paso: (dt, t) => {
        const e = t < 9 ? Math.min(1, t) : Math.max(0, 1 - (t - 9) * 0.8);
        if (t > 8.6 && !paro) {
          paro = true;
          this.e.clima(antes === 'nublado' ? 'dia' : antes);
        }

        m.visible = e > 0;
        if (e > 0) {
          l.forEach((q, i) => {
            const y = ((((q.y - t * q.v) % 36) + 36) % 36) - 10;
            this.poner(m, i, q.x, y, q.z, [1, e, 1]);
          });
        }

        if (t < 9 && Math.random() < dt * 26) {
          const L = uno(C.lugares);
          const b = L.m.caja;
          const x = entre(b.x0, b.x1);
          const z = entre(b.z0, b.z1);
          const y = suelo(L.m, x, z);
          if (y === y) {
            this.part.emitir(3, {
              p: { x: x + L.o.x, y: y + L.o.y + 0.05, z: z + L.o.z },
              col: ['#dcebff', '#ffffff'],
              vel: 0.9,
              sube: 1.5,
              vida: 0.3,
              g: 9,
              tam: 0.07
            });
          }
        }

        u.k.value =
          t < 9.4 ? 0 : t < 16.5 ? Math.min(1, (t - 9.4) * 0.5) : Math.max(0, 1 - (t - 16.5) * 0.45);
        arco.position.copy(this.lado(0.42, 0.95, -15 * this.K));
        arco.scale.setScalar(C.radio * 0.95);
        arco.rotation.y = this.e.cam.yaw - Math.PI / 2;
      },
      fin: () => {
        if (!paro) {
          this.e.clima(antes === 'nublado' ? 'dia' : antes);
        }

        soltar(m);
        soltar(arco);
      }
    };
  }

  private ola(): Omit<Activo, 'id' | 't'> {
    let n = 0;
    return {
      dura: 6.5,
      paso: (_, t) => {
        if (t > n * 3.2) {
          n++;
          this.e.pub.ola();
          this.e.logo?.ola();
        }
      }
    };
  }

  private serpentina(): Omit<Activo, 'id' | 't'> {
    this.e.serp.loca = 9;
    return {
      dura: 9,
      paso: dt => {
        const p = this.e.serp.puntos[3];
        if (Math.random() < dt * 40) {
          this.part.emitir(1, {
            p,
            col: CONFETI,
            vel: 0.6,
            sube: 0.6,
            vida: 1.6,
            g: 1.4,
            tam: 0.16 * this.K,
            papel: true,
            luz: 1.2
          });
        }
      }
    };
  }

  private luciernagas(): Omit<Activo, 'id' | 't'> {
    const J = this.juego && this.marco;
    const N = J ? 64 : 90;
    const B = J ? J.U * 0.045 : 3;
    const m = this.malla(
      bola(J ? J.U * 0.0062 : 0.055 * this.K, 1),
      new THREE.MeshBasicMaterial({ color: brillo('#d8ff6a', 1.7) }),
      N,
      false
    );
    const c = this.e.campo.centro;
    const R = this.e.campo.radio;
    const l = Array.from({ length: N }, () => {
      const h = J ? uno(J.si) : null;
      const q = h
        ? this.pt(h.x + entre(-0.08, 0.08), h.y + entre(-0.08, 0.08))
        : { x: c.x + entre(-R, R), y: entre(0.4, 5.5), z: c.z + entre(-R * 0.8, R * 0.8) };
      return { x: q.x, y: q.y, z: q.z, f: Math.random() * 40, v: entre(0.25, 0.7) };
    });
    return {
      dura: 20,
      paso: (_, t) => {
        const e = Math.min(1, t * 0.7, (20 - t) * 0.7);
        l.forEach((q, i) =>
          this.poner(
            m,
            i,
            q.x + Math.sin(t * q.v + q.f) * B,
            q.y + (Math.sin(t * q.v * 1.7 + q.f) * B) / 3,
            q.z + Math.cos(t * q.v * 0.8 + q.f) * B,
            e * Math.pow(0.5 + 0.5 * Math.sin(t * 2.2 + q.f), 2) * 1.6
          )
        );
      },
      fin: () => soltar(m)
    };
  }

  private confeti(): Omit<Activo, 'id' | 't'> {
    const L = this.e.campo.lugares;
    const sal = L.map(({ m, o }) => ({
      x: m.salida.x + o.x,
      y: m.salida.y + o.y + 0.2,
      z: m.salida.z + o.z
    }));
    let n = 0;
    return {
      dura: 5,
      paso: (_, t) => {
        if (t > n * 0.32 && n < 12) {
          this.part.emitir(34, {
            p: sal[n % sal.length],
            col: CONFETI,
            vel: 3.6,
            sube: 9 * this.K,
            vida: 2.8,
            g: 5 * this.K,
            tam: 0.18 * this.K,
            papel: true,
            luz: 1.15
          });
          n++;
        }
      }
    };
  }

  /** Solo se ve si el público se entusiasma lo suficiente */
  private carpinchos(): Omit<Activo, 'id' | 't'> {
    const K = this.K;
    const T = (x: number, y: number, z: number): [number, number, number] => [x, y, z];
    const N = 18;
    const m = this.malla(
      posar(
        [
          { q: 'capi', c: '#c08350', p: T(0, -0.55, 0) },
          { q: 'bufanda', c: '#2f8cff', p: T(0, 0.075, 0.37), r: T(0.85, 0, 0) },
          { q: 'capiCab', c: '#c08350', p: T(0, 0.11, 0.42) },
          { q: 'capiDet', p: T(0, 0.11, 0.42) },
          { q: 'mandarina', p: T(0, 0.39, 0.44) },
          ...[-1, 1].flatMap(s => [
            { q: 'ojo' as const, p: T(s * 0.168, 0.26, 0.652), r: T(0, s * 0.5, 0), s: 0.95 },
            { q: 'pupila' as const, p: T(s * 0.185, 0.26, 0.682), r: T(0, s * 0.5, 0), s: 0.95 },
            ...[0.22, -0.34].map(z => ({
              q: 'capiPata' as const,
              c: '#c08350',
              p: T(s * 0.2, -0.25, z),
              r: T(z > 0 ? -0.7 : 0.7, 0, 0)
            }))
          ])
        ],
        [
          { g: cil(0.02, 0.02, 1.7, 5), c: '#ffffff', p: [0, 1.1, 0] },
          ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => ({
            g: new THREE.SphereGeometry(1.15, 4, 7, (i * TAU) / 8, TAU / 8, 0, Math.PI * 0.42),
            c: i % 2 ? '#ffffff' : '#ff4b6e',
            p: T(0, 1.05, 0)
          }))
        ]
      ),
      matColor({ roughness: 0.55, side: THREE.DoubleSide }),
      N
    );
    const l = Array.from({ length: N }, (_, i) => ({
      p: this.lado(entre(-0.35, 1.05), entre(-0.7, 0.8), 17 + i * 1.5),
      f: Math.random() * 9,
      v: entre(2.4, 3.3)
    }));
    return {
      dura: 17,
      paso: (dt, t) =>
        l.forEach((q, i) => {
          q.p.y -= q.v * dt;
          const a = Math.sin(t * 1.7 + q.f);
          this.poner(m, i, q.p.x + a * 1.1, q.p.y, q.p.z, 0.95 * K, 0, q.f + t * 0.35, a * -0.24);
        }),
      fin: () => soltar(m)
    };
  }
}
