import * as THREE from 'three';
import type { V3 } from '../tipos';
import { normalesGolf } from './materiales';
import { conDetalle, PARTES, type Parte } from './modelos';
import type { Tema } from './temas';
import { azar, caja, cil, clamp, fundir, giro, matColor, soltar, TAU, type Pieza } from './util';

export type Animo = 'quieto' | 'festejo' | 'emocion' | 'lamento';
type T3 = [number, number, number];

/** Desde qué distancia se usan los modelos livianos */
const LEJOS = 26;

interface Malla {
  im: THREE.InstancedMesh;
  n: number;
  cabe: number;
}

/** Dibuja muchos personajes con pocas llamadas: una malla instanciada por pieza, con un modelo completo para los que están cerca y otro liviano. La primera pasada solo cuenta cuántas piezas hacen falta */
class Tropa {
  g = new THREE.Group();
  caras = 0;
  /** a quien se dibuja ahora le toca el modelo liviano */ lejos = false;
  private m = new Map<Parte, [Malla, Malla]>();
  private cuenta: Map<Parte, number> | null = new Map();
  private tintas = new Set<Parte>();
  private cs = new Map<string, THREE.Color>();
  private l = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private e = new THREE.Euler();
  private a = new THREE.Vector3();
  private b = new THREE.Vector3();

  /** Matriz de algo puesto adentro de otra cosa */
  en(
    r: THREE.Matrix4,
    padre: THREE.Matrix4,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0,
    s: number | T3 = 1
  ): THREE.Matrix4 {
    if (typeof s === 'number') {
      this.b.set(s, s, s);
    } else {
      this.b.set(...s);
    }

    return r
      .compose(this.a.set(x, y, z), this.q.setFromEuler(this.e.set(rx, ry, rz)), this.b)
      .premultiply(padre);
  }

  poner(
    p: Parte,
    padre: THREE.Matrix4,
    x = 0,
    y = 0,
    z = 0,
    rx = 0,
    ry = 0,
    rz = 0,
    s: number | T3 = 1,
    c?: string
  ) {
    if (this.cuenta) {
      this.cuenta.set(p, (this.cuenta.get(p) ?? 0) + 1);
      if (c) {
        this.tintas.add(p);
      }

      return;
    }

    const o = this.m.get(p)?.[this.lejos ? 1 : 0];
    if (!o || o.n >= o.cabe) {
      return;
    }

    const i = o.n++;
    o.im.setMatrixAt(i, this.en(this.l, padre, x, y, z, rx, ry, rz, s));
    if (!c) {
      return;
    }

    let k = this.cs.get(c);
    if (!k) {
      this.cs.set(c, (k = new THREE.Color(c)));
    }

    const a = o.im.instanceColor!;
    const d = a.array;
    const j = i * 3;
    if (abs(d[j] - k.r) + abs(d[j + 1] - k.g) + abs(d[j + 2] - k.b) > 1e-4) {
      d[j] = k.r;
      d[j + 1] = k.g;
      d[j + 2] = k.b;
      a.needsUpdate = true;
    }
  }

  /** Termina de contar y arma las mallas. Las bocas cambian según el ánimo: hay lugar para que todos pongan la misma */
  armar() {
    const l = this.cuenta!;
    const mat = matColor({ roughness: 0.52 });
    const gm = new THREE.MeshPhysicalMaterial({
      roughness: 0.34,
      clearcoat: 0.5,
      normalMap: normalesGolf(),
      normalScale: new THREE.Vector2(0.9, 0.9)
    });
    const SOM: Parte[] = [
      'maceta',
      'capi',
      'capiCab',
      'cubo',
      'labio',
      'golf',
      'topo',
      'rana',
      'nube',
      'brazo',
      'capiPata',
      'loro',
      'zapa'
    ];
    this.cuenta = null;
    for (const p of ['bSon', 'bRie', 'bMal', 'bAy'] as const) {
      l.set(p, this.caras);
    }

    for (const [p, cabe] of l) {
      if (cabe) {
        const hacer = (d: number, k: number): Malla => {
          const im = new THREE.InstancedMesh(
            conDetalle(d, () => PARTES[p]()),
            p === 'golf' ? gm : mat,
            cabe
          );
          const tinta = this.tintas.has(p);
          if (tinta) {
            im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cabe * 3), 3);
          }

          im.frustumCulled = false;
          im.castShadow = SOM.includes(p) && (!k || SOM.indexOf(p) < 9);
          im.receiveShadow = p === 'capi' || p === 'labio' || p === 'tierra';
          im.count = 0;
          im.visible = false;
          this.g.add(im);
          return { im, n: 0, cabe };
        };

        this.m.set(p, [hacer(1, 0), hacer(0.5, 1)]);
      }
    }
  }

  cerrar() {
    for (const l of this.m.values()) {
      for (const o of l) {
        o.im.count = o.n;
        o.im.visible = o.n > 0;
        if (o.n) {
          o.im.instanceMatrix.needsUpdate = true;
        }

        o.n = 0;
      }
    }
  }

  soltar() {
    soltar(this.g);
  }
}

/* ------------------------------------------------------------------
   La gente del fondo. En los pilares y las islas, solos o uno arriba del
   otro: Macetas (con planta en la cabeza), carpinchos, Baldosas (bichos
   de bloque con la bandera de un hoyo) y Hoyuelos (pelotas de golf con
   visera). Alrededor: topos que se asoman de su hoyo, ranas que saltan
   de torre en torre, bandadas de loritos, ovejas nube y un globo.
   Miran la pelota, parpadean, reaccionan a lo que pasa y, mientras
   tanto, cada quien hace lo suyo.
   ------------------------------------------------------------------ */
type Esp = 'maceta' | 'capi' | 'cubo' | 'hoyuelo';
type Acto = 'nada' | 'saluda' | 'mira' | 'baila' | 'aplaude' | 'charla' | 'duerme';

interface Bicho {
  esp: Esp;
  /** color propio, el de los detalles y el de las zapatillas */ c: [string, string, string];
  /** planta o sombrero */ gala: Parte | null;
  bufanda: boolean;
  mano: 'banderin' | 'dedo' | 'corneta' | 'largavista' | null;
  ojos: number;
  nivel: number;
  f: number;
  animo: Animo;
  t: number;
  dura: number;
  acto: Acto;
  tt: number;
  ta: number;
  /** próximo parpadeo */ pz: number;
  /** mirada: cuándo cambia, adónde va y dónde está */ mz: number;
  ox: number;
  oy: number;
  mx: number;
  my: number;
}

interface Pila {
  x: number;
  y: number;
  z: number;
  yaw: number;
  esc: number;
  f: number;
  l: Bicho[];
}

interface Topo {
  p: V3;
  e: number;
  yaw: number;
  f: number;
  u: number;
  meta: number;
  t: number;
  grito: number;
  c: string;
}

interface Rana {
  de: V3;
  a: V3;
  t: number;
  dura: number;
  espera: number;
  e: number;
  yaw: number;
  f: number;
  c: string;
}

interface Bandada {
  de: V3;
  a: V3;
  t: number;
  dura: number;
  espera: number;
  l: { ox: number; oz: number; f: number; c: string; p: V3; yaw: number }[];
}

interface Oveja {
  p: V3;
  a: number;
  k: number;
  y: number;
  e: number;
  f: number;
  c: string;
}

interface Gesto {
  lid: number;
  boca: Parte | null;
  mx: number;
  my: number;
  alza: number;
  pena: number;
  ojo: number;
}

/** Dónde puede pararse alguien en las islas de fondo */
export interface Sitio extends V3 {
  isla: number;
  lejos: boolean;
}
/** Anillo por donde pasa lo que vuela */
export interface Anillo {
  c: V3;
  rx: number;
  rz: number;
}

const claro = (c: string, k: number) =>
  '#' + new THREE.Color(c).lerp(new THREE.Color('#ffffff'), k).getHexString();
const S = Math.sin;
const abs = Math.abs;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const dado = () => Math.random();
const POTE = ['#ff6a3d', '#3aa0ff', '#ffc21f', '#b86bff', '#ff6fa8', '#23c9b4'];
const PELAJE = ['#c08350', '#d69b68', '#a46a44', '#b98f6a'];
const PLANTAS: Parte[] = ['flor', 'cactus', 'helecho', 'girasol', 'arbolito', 'tulipanes', 'suculenta'];
const ZAPAS = ['#ff4b5e', '#2f6bff', '#22c06a', '#ffb81c', '#8a4bff', '#ff7ac0'];
const ALTO: Record<Esp, number> = { maceta: 0.82, capi: 0.93, cubo: 0.92, hoyuelo: 0.93 };
const ACTOS: Record<Esp, Acto[]> = {
  maceta: ['nada', 'nada', 'saluda', 'mira', 'baila', 'aplaude', 'charla', 'duerme'],
  capi: ['nada', 'nada', 'nada', 'mira', 'mira', 'charla', 'duerme', 'duerme'],
  cubo: ['nada', 'nada', 'saluda', 'mira', 'baila', 'baila', 'charla'],
  hoyuelo: ['nada', 'saluda', 'saluda', 'mira', 'baila', 'aplaude', 'charla']
};

export class Publico {
  private t = new Tropa();
  g = this.t.g;
  /** cuánto baja lo que vuela, para no tapar la cancha en la vista aérea */ baja = 0;
  private pilas: Pila[] = [];
  private topos: Topo[] = [];
  private ranas: Rana[] = [];
  private pistas: V3[] = [];
  private bandadas: Bandada[] = [];
  private perchas: V3[] = [];
  private ovejas: Oveja[] = [];
  private globo: { g: THREE.Group; p: Pila; a: number; f: number } | null = null;
  private B = new THREE.Matrix4();
  private C = new THREE.Matrix4();
  private O = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private e = new THREE.Euler();
  private v = new THREE.Vector3();
  private w = new THREE.Vector3();
  private G: Gesto = { lid: 0, boca: 'bSon', mx: 0, my: 0, alza: 0, pena: 0, ojo: 1 };

  constructor(
    pilares: V3[],
    sitios: Sitio[],
    semilla: number,
    private tema: Tema,
    private anillo: Anillo | null = null
  ) {
    const az = azar(semilla * 311 + 7);
    const uno = <T>(l: readonly T[]) => l[(az() * l.length) | 0];
    let ult: Esp | '' = '';
    const bicho = (nivel: number, arriba: boolean): Bicho => {
      let esp: Esp;
      do {
        esp = uno(['maceta', 'maceta', 'capi', 'cubo', 'hoyuelo'] as Esp[]);
      } while (esp === ult);

      ult = esp;
      const b2 = uno(tema.bicho);
      const z = uno(ZAPAS);
      const r = az();
      const c: Bicho['c'] =
        esp === 'maceta'
          ? [uno(POTE), r < 0.6 ? '#fff4e2' : uno(POTE), z]
          : esp === 'capi'
            ? [uno(PELAJE), uno([tema.mec[0], b2, '#ff4b5e', '#2f8cff']), z]
            : esp === 'cubo'
              ? [uno(['#ff5a4a', '#8f4bff', '#23b7a0', '#2f7cff', '#ff6fb0', '#3fb54f']), tema.bandera, z]
              : [
                  uno(['#ffffff', '#ffffff', '#ffe9f2', '#e8f4ff', '#fff6d8']),
                  uno([tema.mec[0], tema.obst, b2 === '#ffffff' ? tema.pared : b2]),
                  z
                ];
      return {
        esp,
        c,
        gala:
          esp === 'maceta'
            ? arriba
              ? uno(PLANTAS)
              : null
            : esp === 'capi'
              ? uno(
                  arriba
                    ? (['mandarina', 'mandarina', 'gorra', 'lentes', 'mate'] as Parte[])
                    : ['lentes', 'gorra', null, null]
                )
              : null,
        bufanda: esp === 'capi' && az() < 0.45,
        mano:
          esp !== 'capi' && az() < 0.42
            ? uno(['banderin', 'banderin', 'dedo', 'corneta', 'largavista'] as const)
            : null,
        ojos: esp === 'cubo' ? uno([1, 1, 3]) : 2,
        nivel,
        f: az() * 10,
        animo: 'quieto',
        t: 0,
        dura: 0,
        acto: 'nada',
        tt: 0,
        ta: 1 + az() * 5,
        pz: 0.5 + az() * 4,
        mz: 0,
        ox: 0,
        oy: 0,
        mx: 0,
        my: 0
      };
    };

    const pila = (p: V3, n: number, esc: number) => {
      ult = '';
      const P: Pila = {
        x: p.x,
        y: p.y,
        z: p.z,
        yaw: az() * TAU,
        esc,
        f: az() * 10,
        l: Array.from({ length: n }, (_, j) => bicho(j, j === n - 1))
      };
      this.pilas.push(P);
      return P;
    };

    for (const p of pilares) {
      pila(p, 2 + ((az() * 2.6) | 0), 1.3 + az() * 0.4);
    }

    // en cada isla: pista para las ranas, un hoyo con topo, o gente sola y de a dos
    const islas = new Map<number, Sitio[]>();
    for (const s of sitios) {
      islas.set(s.isla, [...(islas.get(s.isla) ?? []), s]);
    }

    for (const [k, l] of islas) {
      l.forEach((s, j) => {
        const e = (s.lejos ? 1.7 : 1.35) + az() * 0.45;
        if (j === 0 && (k % 2 === 0 || l.length > 3)) {
          this.pistas.push(s);
        } else if ((j === 1 && k % 3 !== 1) || (!j && l.length === 1 && k % 3 === 0)) {
          this.topos.push({
            p: s,
            e: e * 1.1,
            yaw: 0,
            f: az() * 9,
            u: 0,
            meta: 0,
            t: 1 + az() * 5,
            grito: 0,
            c: uno(['#7a5aa8', '#8a6a5a', '#5f6b9a'])
          });
        } else {
          pila(s, az() < 0.3 ? 2 : 1, e);
        }
      });
    }

    if (this.pistas.length > 1) {
      for (let i = 0; i < Math.min(4, this.pistas.length - 1); i++) {
        const p = this.pistas[(i * 2) % this.pistas.length];
        this.ranas.push({
          de: p,
          a: p,
          t: 1,
          dura: 1,
          espera: 1 + az() * 5,
          e: 1.5 + az() * 0.5,
          yaw: az() * 6,
          f: az() * 9,
          c: ['#5cc23a', '#ff9d3a', '#2fb8a0', '#a56bff'][i]
        });
      }
    }

    this.perchas = pilares.map(p => ({ ...p }));
    const plumas = ['#3fcf5a', '#ff5a5a', '#3f9dff', '#ffcf2f', '#ff7ac0', '#23c9b4'];
    if (pilares.length > 1) {
      for (let i = 0; i < Math.min(3, pilares.length >> 1); i++) {
        const p = this.perchas[(i * 3 + 1) % this.perchas.length];
        this.bandadas.push({
          de: p,
          a: p,
          t: 1,
          dura: 1,
          espera: 2 + az() * 8,
          l: Array.from({ length: 3 + (i % 2) }, (_, j) => ({
            ox: (j & 1 ? 1 : -1) * (0.78 + az() * 0.1),
            oz: (j & 2 ? 1 : -1) * (0.78 + az() * 0.1),
            f: az() * 9,
            c: plumas[(i * 2 + ((az() * 2) | 0)) % 6],
            p: { ...p },
            yaw: az() * 6
          }))
        });
      }
    }

    if (anillo) {
      for (let i = 0; i < 5; i++) {
        this.ovejas.push({
          p: { x: 0, y: 0, z: 0 },
          a: (i * TAU) / 5 + az() * 0.7,
          k: 1.12 + az() * 0.4,
          y: 7.5 + az() * 5.5,
          e: 1.25 + az() * 0.9,
          f: az() * 9,
          c: ['#ffffff', '#ffe6f2', '#ffffff', '#e2f1ff', '#fff3d4'][i]
        });
      }

      this.volar(semilla, pila({ x: 0, y: 0, z: 0 }, 1, 1.35));
    }

    this.actualizar(0, 0, { x: 0, y: 0, z: 0 });
    this.t.armar();
    this.actualizar(0, 0, { x: 0, y: 0, z: 0 });
  }

  /** Un globo que es una pelota de golf, con alguien saludando en la canasta */
  private volar(semilla: number, p: Pila) {
    const t = this.tema;
    const g = new THREE.Group();
    const e = new THREE.SphereGeometry(2.3, 48, 32);
    const n = e.attributes.position.count;
    const col = new Float32Array(n * 3);
    const k = new THREE.Color();
    const cs = [t.bicho[0], '#ffffff', t.bicho[1] === '#ffffff' ? t.bicho[2] : t.bicho[1], '#ffffff'];
    for (let i = 0; i < n; i++) {
      k.set(cs[Math.floor(e.attributes.uv.getX(i) * 7.999) % 4]);
      col.set([k.r, k.g, k.b], i * 3);
    }

    e.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const b = new THREE.Mesh(
      e,
      new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        roughness: 0.36,
        clearcoat: 0.4,
        normalMap: normalesGolf(),
        normalScale: new THREE.Vector2(1.2, 1.2)
      })
    );
    b.position.y = 4.6;
    b.scale.set(1, 1.08, 1);
    b.castShadow = true;
    const l: Pieza[] = [
      { g: new THREE.CylinderGeometry(1.02, 0.62, 0.5, 24, 1, true), c: t.mec[0], p: [0, 2.24, 0] },
      { g: new THREE.TorusGeometry(0.62, 0.06, 6, 24), c: '#ffffff', p: [0, 2, 0], r: [Math.PI / 2, 0, 0] },
      { g: caja(1.5, 0.1, 1.5), c: '#7a4a2a', p: [0, 0.02, 0] },
      { g: cil(0.13, 0.16, 0.22, 10), c: '#d8dbe6', p: [0, 1.98, 0] }
    ];
    for (let i = 0; i < 4; i++) {
      const a = (i * TAU) / 4;
      const x = Math.cos(a);
      const z = Math.sin(a);
      for (let u = 0; u < 4; u++) {
        for (let v = 0; v < 2; v++) {
          l.push({
            g: caja(0.1, 0.27, 0.36),
            c: (u + v + i) % 2 ? '#d69a5c' : '#c07f45',
            p: [x * 0.72 - z * (u - 1.5) * 0.37, 0.18 + v * 0.28, z * 0.72 + x * (u - 1.5) * 0.37],
            r: [0, -a, 0]
          });
        }
      }

      l.push(
        {
          g: cil(0.05, 0.05, 1.56, 6),
          c: '#ffffff',
          p: [x * 0.72 - z * 0.74, 0.72, z * 0.72 + x * 0.74],
          r: [0, 0, 0],
          s: [1, 0.9, 1]
        },
        { g: caja(0.16, 0.1, 1.62), c: '#fff1da', p: [x * 0.72, 0.64, z * 0.72], r: [0, -a, 0] }
      );
    }

    const c = new THREE.Mesh(fundir(l, true), matColor({ roughness: 0.5 }));
    c.castShadow = true;
    g.add(b, c);
    this.g.add(g);
    this.globo = { g, p, a: semilla * 1.7, f: semilla };
  }

  /** Reaccionan los que están cerca de un punto; la ola sube por cada pila */
  reaccionar(animo: Animo, dura: number, parte = 1, en?: V3) {
    const cerca = (p: V3, r = 22) => !en || Math.hypot(p.x - en.x, p.z - en.z) < r;
    for (const p of this.pilas) {
      if (cerca(p) && dado() < parte) {
        for (const b of p.l) {
          if (!(b.animo === 'festejo' && animo !== 'festejo' && b.t < b.dura)) {
            b.animo = animo;
            b.t = -b.nivel * 0.13;
            b.dura = dura;
            b.acto = 'nada';
            b.ta = dura + 1 + dado() * 3;
          }
        }
      }
    }

    if (animo === 'quieto') {
      return;
    }

    for (const t of this.topos) {
      if (cerca(t.p, 26) && dado() < parte) {
        t.meta = animo === 'lamento' ? 0.42 : 1;
        t.t = dura + dado();
        t.grito = animo === 'lamento' ? 0 : dura;
      }
    }

    for (const r of this.ranas) {
      if (animo !== 'lamento' && cerca(r.a)) {
        r.espera = Math.min(r.espera, dado() * 0.4);
      }
    }

    if (animo === 'festejo') {
      for (const b of this.bandadas) {
        if (cerca(b.a, 16)) {
          b.espera = Math.min(b.espera, dado() * 0.5);
        }
      }
    }
  }

  /** La ola de la tribuna: arranca de un lado y va pasando de pila en pila */
  ola() {
    const xs = this.pilas.map(p => p.x);
    const a = Math.min(...xs);
    const L = Math.max(1, Math.max(...xs) - a);
    for (const p of this.pilas) {
      for (const b of p.l) {
        b.animo = 'festejo';
        b.t = (-(p.x - a) / L) * 2.6 - b.nivel * 0.08;
        b.dura = 1.3;
      }
    }

    for (const t of this.topos) {
      t.meta = 1;
      t.t = 3;
      t.grito = 3;
    }
  }

  /** Dónde está cada pila, para poder tocarla */
  get lugares(): V3[] {
    return this.pilas
      .filter(p => p !== this.globo?.p)
      .map(p => ({ x: p.x, y: p.y + (p.l.length > 1 ? 1.4 : 0.6) * p.esc, z: p.z }));
  }

  /** Ojos con pupila y párpado, cejas y boca. n: 1, 2 o 3 ojos */
  private cara(
    B: THREE.Matrix4,
    n: number,
    d: number,
    y: number,
    z: number,
    ry: number,
    e: number,
    lid: string,
    by: number,
    bz: number,
    be = 1
  ) {
    const T = this.t;
    const G = this.G;
    T.caras++;
    for (let i = 0; i < n; i++) {
      const s = n === 1 ? 0 : n === 2 ? i * 2 - 1 : i - 1;
      const sube = n === 3 && !s ? 0.1 : 0;
      const E = T.en(this.O, B, s * d, y + sube, z, 0, ry * s, 0, e * G.ojo);
      const k = clamp(G.lid, 0.001, 1);
      T.poner('ojo', E);
      T.poner('pupila', E, G.mx * 0.03, G.my * 0.036, 0.034);
      T.poner('parpado', E, 0, 0.118 * (1 - k), 0.003, 0, 0, 0, k < 0.02 ? 0.001 : [1, k, 1], lid);
      if (n < 3 || !s) {
        T.poner(
          'ceja',
          E,
          0,
          0.165 + G.alza * 0.04,
          0.015,
          0,
          0,
          -(s || 0.001) * G.pena,
          G.alza < -5 ? 0.001 : 1
        );
      }
    }

    if (G.boca) {
      T.poner(G.boca, B, 0, by, bz, 0, 0, 0, be);
    }
  }

  /** ojo: dónde está la cámara, para elegir el nivel de detalle */
  actualizar(dt: number, reloj: number, foco: V3, ojo?: V3) {
    const T = this.t;
    const ver = (p: V3) => {
      T.lejos = !!ojo && (p.x - ojo.x) ** 2 + (p.y - ojo.y) ** 2 + (p.z - ojo.z) ** 2 > LEJOS * LEJOS;
    };

    if (this.globo) {
      this.navegar(dt, reloj);
    }

    for (const P of this.pilas) {
      ver(P);
      this.pila(P, dt, reloj, foco);
    }

    for (const o of this.topos) {
      ver(o.p);
      this.topo(o, dt, reloj, foco);
    }

    for (const r of this.ranas) {
      ver(r.a);
      this.rana(r, dt, reloj);
    }

    for (const b of this.bandadas) {
      ver(b.l[0].p);
      this.bandada(b, dt, reloj);
    }

    for (const o of this.ovejas) {
      ver(o.p);
      this.oveja(o, dt, reloj);
    }

    T.cerrar();
  }

  private pila(P: Pila, dt: number, reloj: number, foco: V3) {
    P.yaw = giro(P.yaw, Math.atan2(foco.x - P.x, foco.z - P.z), Math.min(1, dt * 1.8));
    const w = this.w.set(P.x, P.y, P.z);
    const G = this.G;
    const lejos = Math.hypot(foco.x - P.x, foco.z - P.z) > 14;
    let inc = 0;
    for (const b of P.l) {
      b.t += dt;
      if (b.animo !== 'quieto' && b.t > b.dura) {
        b.animo = 'quieto';
        b.t = 0;
      }

      const an = b.t < 0 ? 'quieto' : b.animo;
      const t = reloj + b.f;
      const k = b.t;
      const ent = clamp(k * 4, 0, 1) * clamp((b.dura - k) * 4, 0, 1);
      const capi = b.esp === 'capi';
      if ((b.pz -= dt) < -0.16) {
        b.pz = 0.9 + dado() * 4;
      }

      if ((b.mz -= dt) < 0 && dt) {
        b.mz = 0.5 + dado() * 2.4;
        const c = dado() < 0.5;
        b.ox = c ? 0 : dado() * 2 - 1;
        b.oy = c ? -0.25 : dado() * 1.2 - 0.7;
      }

      b.mx += (b.ox - b.mx) * Math.min(1, dt * 14);
      b.my += (b.oy - b.my) * Math.min(1, dt * 14);
      b.tt += dt;
      if ((b.ta -= dt) < 0) {
        const l = ACTOS[b.esp];
        b.acto = b.acto === 'nada' ? l[(dado() * l.length) | 0] : 'nada';
        if ((b.acto === 'duerme' && !lejos) || (b.acto === 'charla' && P.l.length < 2)) {
          b.acto = 'mira';
        }

        b.tt = 0;
        b.ta = b.acto === 'duerme' ? 6 + dado() * 7 : 2.4 + dado() * 3.4;
      }

      const ac = an === 'quieto' ? b.acto : 'nada';
      const en = clamp(b.tt * 2.6, 0, 1) * clamp(b.ta * 2.6, 0, 1);
      inc += S(reloj * 1.1 + P.f + b.nivel * 0.55) * 0.03;
      // el cuerpo: salto, giros, brazos (b: hacia el costado, a: hacia adelante), piernas, planta y cabeza
      let salto = 0;
      let yaw = P.yaw + S(t * 0.5) * 0.12;
      let rx = 0;
      let rz = inc;
      let b1 = 0.32 + S(t * 1.7) * 0.08;
      let b2 = b1;
      let a1 = 0;
      let a2 = 0;
      let pi = 0;
      let pelo = S(t * 1.6) * 0.08;
      let cx = S(t * 0.9) * 0.06;
      let sq = 1 + S(t * 2.2) * 0.018;
      G.lid = b.pz < 0 ? 1 - abs(b.pz / 0.08 + 1) : 0;
      G.boca = 'bSon';
      G.mx = b.mx;
      G.my = b.my;
      G.alza = 0;
      G.pena = -0.08;
      G.ojo = 1;
      const sue = capi ? 0.3 : 0;
      if (capi) {
        G.pena = 0.3;
        G.alza = b.gala === 'gorra' || b.gala === 'lentes' ? -9 : -0.7;
      }

      if (b.mano === 'banderin' || b.mano === 'dedo') {
        b1 = 2.35 + S(t * 1.9) * 0.16;
        a1 = -0.25;
      } else if (b.mano === 'corneta') {
        a1 = a2 = -1.5;
        b1 = b2 = -0.3;
      }

      if (an === 'festejo') {
        const q = k * 8;
        salto = abs(S(q)) * 0.5 * ent;
        yaw += S(q * 0.5) * 0.5;
        b1 = mix(b1, 2.75 + S(q * 2) * 0.35, ent);
        b2 = mix(b2, 2.75 - S(q * 2) * 0.35, ent);
        if (b.mano === 'corneta') {
          b1 = -0.3;
        } else {
          a1 = a2 = 0;
        }

        pi = S(q) * 0.7;
        pelo = S(q * 2) * 0.3;
        cx = -0.3 + S(q) * 0.2;
        sq = 1 + S(q * 2) * 0.08;
        G.boca = 'bRie';
        if (G.alza > -5) {
          G.alza = 1;
        }

        G.lid = 0;
      } else if (an === 'emocion') {
        const q = k * 7.5;
        salto = abs(S(q)) * 0.28 * ent;
        if (b.mano !== 'corneta') {
          b1 = mix(b1, 2.55, ent);
          b2 = mix(b2, 2.55, ent);
        }

        pi = S(q) * 0.35;
        pelo = S(q * 2) * 0.2;
        cx = -0.25 * ent;
        G.boca = 'bAy';
        if (G.alza > -5) {
          G.alza = 1.3;
        }

        G.ojo = 1 + 0.14 * ent;
        G.mx = 0;
      } else if (an === 'lamento') {
        rx = 0.14 * ent;
        b1 = mix(b1, 0.08, ent);
        b2 = 0.08;
        cx = 0.5 * ent;
        rz += S(k * 5) * 0.05 * ent;
        yaw += S(k * 4.5) * 0.28 * ent;
        pelo = 0.45 * ent;
        sq = 1 - 0.1 * ent;
        G.boca = 'bMal';
        G.pena = 0.5 * ent;
        if (!capi) {
          G.alza = 0.4;
        }

        G.lid = Math.max(G.lid, 0.28);
        G.my = -0.8;
      } else if (ac === 'saluda') {
        if (b.mano) {
          b2 = mix(b2, 2.5 + S(t * 9) * 0.34, en);
        } else {
          b1 = mix(b1, 2.5 + S(t * 9) * 0.34, en);
        }

        G.boca = 'bRie';
        G.alza = 0.6 * en;
        rz += S(t * 4.5) * 0.025 * en;
      } else if (ac === 'mira') {
        yaw += (S(b.f * 7) > 0 ? 1 : -1) * en * (0.7 + S(t * 0.8) * 0.25);
        G.mx = S(t * 0.8);
        if (b.mano === 'largavista') {
          a1 = a2 = -2.05 * en;
          b1 = b2 = mix(b1, -0.32, en);
          G.boca = 'bAy';
        }
      } else if (ac === 'baila') {
        const q = t * 5.2;
        rz += S(q) * 0.09 * en;
        salto = abs(S(q)) * 0.07 * en;
        if (!b.mano) {
          b1 += (1 + S(q)) * 0.95 * en;
        }

        b2 += (1 - S(q)) * 0.95 * en;
        pi = S(q) * 0.3 * en;
        yaw += S(q * 0.5) * 0.3 * en;
        pelo = S(q) * 0.22;
        G.boca = 'bRie';
        G.lid = Math.max(G.lid, 0.3 * en);
      } else if (ac === 'aplaude' && !b.mano) {
        a1 = a2 = -1.35 * en;
        b1 = b2 = mix(b1, -0.34 + 0.3 * abs(S(t * 8)), en);
        G.boca = 'bRie';
        sq += S(t * 16) * 0.012 * en;
      } else if (ac === 'charla') {
        yaw += (S(b.f * 5) > 0 ? 0.5 : -0.5) * en;
        G.boca = S(t * 9) + S(t * 5.3) > 0.2 ? 'bAy' : 'bSon';
        b2 += (0.5 + S(t * 3.1) * 0.5) * en;
        a2 = -0.7 * en;
        G.my = b.nivel ? -0.8 : 0.8;
        cx += S(t * 6) * 0.07 * en;
      } else if (ac === 'duerme') {
        G.lid = en;
        G.boca = capi ? null : S(t * 1.3) > 0 ? 'bAy' : 'bSon';
        cx = (0.42 + S(t * 1.3) * 0.05) * en;
        rx = 0.05 * en;
        sq = 1 + S(t * 1.3) * 0.035;
        b1 = mix(b1, 0.12, en * (b.mano ? 0 : 1));
        b2 = 0.12;
        pelo = 0.16 * en;
      }

      if (capi) {
        G.lid = Math.max(G.lid, an === 'festejo' || an === 'emocion' ? 0.12 : sue);
        if (G.boca === 'bSon' || (G.boca === 'bMal' && an !== 'lamento')) {
          G.boca = null;
        }
      }

      const e = P.esc;
      const B = this.B.compose(
        this.v.set(w.x, w.y, w.z),
        this.q.setFromEuler(this.e.set(rx, yaw, rz, 'YXZ')),
        tam.set(e / Math.sqrt(sq), e * sq, e / Math.sqrt(sq))
      );
      B.multiply(alza.makeTranslation(0, salto, 0));
      if (capi) {
        this.capi(b, B, cx, t, pi, pelo);
      } else {
        this.parado(b, B, { b1, b2, a1, a2, pi, pelo, t, ac, an });
      }

      w.set(0, ALTO[b.esp], capi ? -0.06 : 0).applyMatrix4(B);
    }
  }

  /** Macetas, Baldosas y Hoyuelos: dos piernas, dos brazos y la cara en el cuerpo */
  private parado(
    b: Bicho,
    B: THREE.Matrix4,
    o: {
      b1: number;
      b2: number;
      a1: number;
      a2: number;
      pi: number;
      pelo: number;
      t: number;
      ac: Acto;
      an: Animo;
    }
  ) {
    const T = this.t;
    const [c, c2, z] = b.c;
    const hx = b.esp === 'cubo' ? 0.15 : 0.12;
    const [bx, by] = b.esp === 'maceta' ? [0.35, 0.6] : b.esp === 'cubo' ? [0.36, 0.56] : [0.35, 0.6];
    let ox = 0.125;
    let oy = 0.585;
    let oz = 0.3;
    let my = 0.44;
    let mz = 0.3;
    for (const s of [1, -1]) {
      T.poner('zapa', B, s * hx, 0.235, 0, s * o.pi, s * 0.12, 0, 1, z);
      T.poner('suela', B, s * hx, 0.235, 0, s * o.pi, s * 0.12, 0);
      const a = s > 0 ? o.a1 : o.a2;
      const r = s > 0 ? o.b1 : -o.b2;
      T.poner('brazo', B, s * bx, by, 0, a, 0, r, 1, c);
      T.poner('guante', B, s * bx, by, 0, a, 0, r);
      if (s > 0 && (b.mano === 'banderin' || b.mano === 'dedo')) {
        T.poner(b.mano, B, bx, by, 0, a, 0, r, 1, c2 === '#fff4e2' ? z : c2);
      }
    }

    if (b.esp === 'maceta') {
      T.poner('maceta', B, 0, 0.22, 0, 0, 0, 0, 1, c);
      T.poner('tierra', B, 0, 0.22, 0);
      T.poner('guarda', B, 0, 0.22, 0, 0, 0, 0, 1, c2);
      if (b.gala) {
        T.poner(
          b.gala,
          B,
          0,
          0.79,
          0,
          o.an === 'lamento' ? o.pelo : 0,
          0,
          o.an === 'lamento' ? 0 : o.pelo,
          1.15
        );
      }

      for (const s of [1, -1]) {
        T.poner('cachete', B, s * 0.222, 0.475, 0.212, 0, s * 0.8);
      }
    } else if (b.esp === 'cubo') {
      T.poner('cubo', B, 0, 0, 0, 0, 0, 0, 1, c);
      T.poner('labio', B, 0, 0, 0, 0, 0, 0, 1, claro(c, 0.42));
      if (b.gala === null && b.nivel >= 0) {
        T.poner('tapete', B, 0, 0, 0, 0, 0, 0, 1, this.tema.piso);
        if (b.ojos !== 2) {
          T.poner('asta', B, 0.2, 0.925, -0.14, 0, 0, o.pelo * 0.6);
          T.poner('pano', B, 0.2, 0.925, -0.14, 0, -0.5 + S(o.t * 2.3) * 0.28, o.pelo * 0.6, 1, c2);
        }
      }

      this.G.alza = -9;
      ox = b.ojos === 3 ? 0.2 : 0.145;
      oy = b.ojos === 1 ? 0.63 : 0.62;
      oz = 0.3;
      my = 0.4;
      mz = 0.305;
    } else {
      T.poner('golf', B, 0, 0, 0, 0, 0, 0, 1, c);
      T.poner('visera', B, 0, 0, 0, 0, 0, 0, 1, c2);
      this.G.alza = -9;
      ox = 0.13;
      oy = 0.615;
      oz = 0.335;
      my = 0.475;
      mz = 0.352;
      for (const s of [1, -1]) {
        T.poner('cachete', B, s * 0.228, 0.5, 0.278, 0, s * 0.7);
      }
    }

    this.cara(
      B,
      b.ojos,
      ox,
      oy,
      oz,
      b.esp === 'cubo' ? 0 : 0.36,
      b.esp === 'cubo' ? (b.ojos === 1 ? 1.75 : b.ojos === 3 ? 0.92 : 1.15) : b.esp === 'hoyuelo' ? 1 : 1.05,
      b.esp === 'hoyuelo' ? claro(c2, 0.35) : c,
      my,
      mz,
      b.esp === 'cubo' ? 1.25 : 1
    );
    if (b.mano === 'corneta') {
      T.poner(
        'corneta',
        B,
        0,
        my - 0.03,
        mz + 0.02,
        -0.18 + S(o.t * (o.an === 'festejo' ? 16 : 1.4)) * 0.05,
        0,
        0,
        1,
        c2 === '#fff4e2' ? z : c2
      );
    }

    if (b.mano === 'largavista') {
      if (o.ac === 'mira') {
        T.poner('largavista', B, 0, oy, oz + 0.09);
      } else {
        T.poner('largavista', B, 0, 0.3, oz + 0.02, 0.9, 0, 0, 0.9);
      }
    }
  }

  private capi(b: Bicho, B: THREE.Matrix4, cx: number, t: number, pi: number, pelo: number) {
    const T = this.t;
    const [c, c2] = b.c;
    T.poner('capi', B, 0, 0, 0, 0, 0, 0, 1, c);
    for (const [x, z, s] of [
      [0.2, 0.22, 1],
      [-0.2, 0.22, -1],
      [0.2, -0.34, -1],
      [-0.2, -0.34, 1]
    ]) {
      T.poner('capiPata', B, x, 0.3, z, pi * s, 0, 0, 1, c);
    }

    if (b.bufanda) {
      T.poner('bufanda', B, 0, 0.625, 0.37, 0.85, 0, 0, 1.02, c2);
    }

    const C = T.en(this.C, B, 0, 0.66, 0.42, cx, S(t * 0.7) * 0.16, S(t * 0.45) * 0.05);
    T.poner('capiCab', C, 0, 0, 0, 0, 0, 0, 1, c);
    T.poner('capiDet', C);
    if (b.gala === 'gorra') {
      T.poner('gorra', C, 0, 0.175, 0.03, -0.16, 0, 0, 1.16, c2);
    } else if (b.gala === 'lentes') {
      T.poner('lentes', C, 0, 0.175, 0.3, -0.08, 0, 0, 1.22);
    } else if (b.gala) {
      T.poner(b.gala, C, 0, 0.285, 0.02, 0, 0, pelo * 0.5);
    }

    this.cara(C, 2, 0.168, 0.15, 0.232, 0.5, 0.84, c, -0.085, 0.466, 0.85);
  }

  private topo(o: Topo, dt: number, reloj: number, foco: V3) {
    const G = this.G;
    const T = this.t;
    const t = reloj + o.f;
    if ((o.t -= dt) < 0) {
      const r = dado();
      o.meta = o.meta > 0.5 ? 0 : o.meta > 0 ? (r < 0.75 ? 1 : 0) : 0.42;
      o.t = o.meta === 0 ? 1.5 + dado() * 4 : o.meta < 1 ? 0.8 + dado() * 1.4 : 3 + dado() * 4;
    }

    o.grito = Math.max(0, o.grito - dt);
    o.u += (o.meta - o.u) * Math.min(1, dt * 9);
    o.yaw = giro(o.yaw, Math.atan2(foco.x - o.p.x, foco.z - o.p.z) + S(t * 0.6) * 0.5, Math.min(1, dt * 2.5));
    const e = o.e;
    const H = T.en(this.C, M0, o.p.x, o.p.y, o.p.z, 0, o.f, 0, e);
    T.poner('hoyito', H);
    const g = o.grito > 0 ? 1 : 0;
    const B = T.en(
      this.B,
      M0,
      o.p.x,
      o.p.y - (1 - o.u) * 1.02 * e - 0.14 * e + abs(S(t * 8)) * 0.16 * e * g,
      o.p.z,
      0,
      o.yaw,
      S(t * 1.4) * 0.05,
      e
    );
    T.poner('topo', B, 0, 0, 0, 0, 0, 0, 1, o.c);
    T.poner('topoDet', B);
    T.poner('casco', B, 0, 0.665, -0.01, -0.12 + S(t * 1.1) * 0.03);
    for (const s of [1, -1]) {
      T.poner(
        'topoMano',
        B,
        s * 0.27,
        0.42,
        0.08,
        g ? 0 : -0.75,
        0,
        s * (g ? 2.6 + S(t * 14 + s) * 0.3 : 0.35)
      );
    }

    G.lid = S(t * 1.9) > 0.985 ? 1 : 0;
    G.boca = g ? 'bRie' : null;
    G.mx = S(t * 0.9);
    G.my = 0;
    G.alza = g;
    G.pena = 0;
    G.ojo = 1;
    this.cara(B, 2, 0.105, 0.635, 0.238, 0.3, 0.74, o.c, 0.43, 0.345, 0.7);
  }

  /** Salta de una pista a otra cercana y descansa inflando el buche */
  private rana(r: Rana, dt: number, reloj: number) {
    const G = this.G;
    const T = this.t;
    const t = reloj + r.f;
    if (r.t < 1) {
      r.t = Math.min(1, r.t + dt / r.dura);
      if (r.t === 1) {
        r.espera = 2 + dado() * 6;
      }
    } else if ((r.espera -= dt) < 0 && dt) {
      const l = this.pistas
        .filter(p => p !== r.a && !this.ranas.some(q => q !== r && q.a === p))
        .map(p => ({ p, d: Math.hypot(p.x - r.a.x, p.z - r.a.z) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, 3);
      r.de = r.a;
      if (l.length) {
        const q = l[(dado() * l.length) | 0];
        r.a = q.p;
        r.dura = 0.7 + q.d * 0.035;
        r.t = 0;
      } else {
        r.espera = 3;
      }
    }

    const u = r.t;
    const vuela = u < 1;
    const d = Math.hypot(r.a.x - r.de.x, r.a.z - r.de.z);
    const h = (2 + d * 0.22) * 4 * u * (1 - u);
    if (vuela) {
      r.yaw = giro(r.yaw, Math.atan2(r.a.x - r.de.x, r.a.z - r.de.z), Math.min(1, dt * 12));
    }

    const pre = !vuela && r.espera < 0.3 ? 1 - r.espera / 0.3 : 0;
    const sq = vuela ? 1.12 : 1 - pre * 0.3 + S(t * 2.6) * 0.02;
    const es = vuela ? Math.min(1, u * 6, (1 - u) * 6) : 0;
    const B = T.en(
      this.B,
      M0,
      mix(r.de.x, r.a.x, u),
      mix(r.de.y, r.a.y, u) + h,
      mix(r.de.z, r.a.z, u),
      vuela ? (u - 0.5) * 1.1 : 0,
      r.yaw,
      0,
      [r.e / Math.sqrt(sq), r.e * sq, r.e / Math.sqrt(sq)]
    );
    T.poner('rana', B, 0, 0, 0, 0, 0, 0, 1, r.c);
    T.poner('ranaDet', B);
    for (const s of [1, -1]) {
      T.poner('ranaPata', B, s * 0.28, 0.17 - es * 0.06, -0.08 - es * 0.2, es * 1.5, s * 0.35, 0, 1, r.c);
      T.poner('ranaMano', B, s * 0.19, 0.2, 0.2, -es * 1.3, 0, s * 0.22, 1, r.c);
    }

    G.lid = S(t * 1.6) > 0.97 ? 1 : 0;
    G.boca = null;
    G.mx = S(t * 0.6);
    G.my = 0;
    G.alza = -9;
    G.pena = 0;
    G.ojo = 1;
    this.cara(B, 2, 0.175, 0.565, 0.19, 0.22, 0.84, r.c, 0, 0);
  }

  /** Vuelan todos juntos de un pilar a otro y se posan cada uno en su esquina */
  private bandada(b: Bandada, dt: number, reloj: number) {
    const T = this.t;
    if (b.t < 1) {
      b.t = Math.min(1, b.t + dt / b.dura);
      if (b.t === 1) {
        b.espera = 6 + dado() * 10;
      }
    } else if ((b.espera -= dt) < 0 && dt) {
      const l = this.perchas.filter(p => p !== b.a && !this.bandadas.some(q => q !== b && q.a === p));
      b.de = b.a;
      if (l.length) {
        b.a = l[(dado() * l.length) | 0];
        b.dura = 2.6 + Math.hypot(b.a.x - b.de.x, b.a.z - b.de.z) * 0.11;
        b.t = 0;
      } else {
        b.espera = 5;
      }
    }

    for (const q of b.l) {
      const d = q.f * 0.035;
      const u = clamp(b.t * 1.35 - d, 0, 1);
      const k = u * u * (3 - 2 * u);
      const vuela = u > 0 && u < 1;
      const al = S(u * Math.PI);
      const t = reloj + q.f;
      const x = mix(b.de.x, b.a.x, k) + q.ox + S(u * 9 + q.f) * 1.6 * al;
      const z = mix(b.de.z, b.a.z, k) + q.oz + Math.cos(u * 8 + q.f) * 1.6 * al;
      const y = mix(b.de.y, b.a.y, k) + al * (3.6 + S(q.f) * 0.8);
      if (vuela && dt) {
        q.yaw = giro(q.yaw, Math.atan2(x - q.p.x, z - q.p.z), Math.min(1, dt * 9));
      } else if (S(t * 0.7) > 0.8) {
        q.yaw += dt * 1.6 * S(q.f * 3);
      }

      const brinco = vuela ? 0 : Math.max(0, S(t * 3.1)) * Math.max(0, S(t * 0.43)) * 0.14;
      const pica = vuela
        ? 0.5 * Math.min(1, al * 3)
        : Math.max(0, S(t * 0.37 + 2) - 0.86) * 6 * (1 + S(t * 11) * 0.3);
      const sube = y - q.p.y;
      q.p.x = x;
      q.p.y = y;
      q.p.z = z;
      const B = T.en(this.B, M0, x, y + brinco, z, pica, q.yaw, vuela ? S(u * 9) * 0.3 : 0, 1.25);
      this.e.order = 'XYZ';
      T.poner('loro', B, 0, 0, 0, 0, 0, 0, 1, q.c);
      T.poner('loroDet', B);
      const fl = S(t * (sube >= 0 ? 24 : 11)) * 0.85 + 0.1;
      T.poner('ala', B, 0.125, 0.25, 0, 0, vuela ? 0 : 1.3, vuela ? fl : -0.5, 1, claro(q.c, 0.28));
      T.poner(
        'ala',
        B,
        -0.125,
        0.25,
        0,
        0,
        vuela ? 0 : -1.3,
        vuela ? Math.PI - fl : Math.PI + 0.5,
        1,
        claro(q.c, 0.28)
      );
    }
  }

  private oveja(o: Oveja, dt: number, reloj: number) {
    const A = this.anillo!;
    const G = this.G;
    const T = this.t;
    const t = reloj + o.f;
    o.a += dt * 0.022;
    const x = A.c.x + Math.cos(o.a) * A.rx * o.k;
    const z = A.c.z + S(o.a) * A.rz * o.k;
    o.p.x = x;
    o.p.y = o.y + this.baja;
    o.p.z = z;
    const B = T.en(
      this.B,
      M0,
      x,
      o.y + this.baja + S(t * 0.6) * 0.5,
      z,
      S(t * 0.5) * 0.05,
      -o.a,
      S(t * 0.7) * 0.06,
      [o.e * (1 + S(t * 1.1) * 0.02), o.e * (1 - S(t * 1.1) * 0.03), o.e]
    );
    T.poner('nube', B, 0, 0, 0, 0, 0, 0, 1, o.c);
    T.poner('nubeDet', B);
    G.lid = S(t * 0.23) > 0 ? 0.5 + (S(t * 1.7) > 0.97 ? 0.5 : 0) : 1;
    G.boca = null;
    G.mx = S(t * 0.5) * 0.8;
    G.my = -0.2;
    G.alza = -9;
    G.pena = 0;
    G.ojo = 1;
    this.cara(B, 2, 0.115, 0.19, 1.215, 0.32, 0.85, '#5b4d7a', 0, 0);
  }

  private navegar(dt: number, reloj: number) {
    const A = this.anillo!;
    const o = this.globo!;
    const t = reloj + o.f;
    o.a -= dt * 0.03;
    const x = A.c.x + Math.cos(o.a) * A.rx * 1.2;
    const z = A.c.z + S(o.a) * A.rz * 1.2;
    const y = 5.2 + S(t * 0.35) * 1.3 + this.baja;
    o.g.position.set(x, y, z);
    o.g.rotation.set(S(t * 0.6) * 0.04, t * 0.1, S(t * 0.5) * 0.05);
    o.p.x = x;
    o.p.y = y + 0.08;
    o.p.z = z;
  }

  soltar() {
    this.t.soltar();
  }
}

const M0 = new THREE.Matrix4();
const alza = new THREE.Matrix4();
const tam = new THREE.Vector3();

/* ------------------------------------------------------------------
   La Serpentina: tira de faroles de papel que vuela haciendo rulos, con
   bonete, aletas de abanico y un espantasuegras que se desenrolla.
   ------------------------------------------------------------------ */
const ojosFarol = (): Pieza[] =>
  [-1, 1].flatMap(s => [
    {
      g: new THREE.SphereGeometry(0.36, 16, 12),
      c: '#ffffff',
      p: [0.42, 0.62, s * 0.52] as [number, number, number]
    },
    {
      g: new THREE.SphereGeometry(0.17, 12, 10),
      c: '#17131f',
      p: [0.7, 0.68, s * 0.56] as [number, number, number]
    },
    {
      g: new THREE.SphereGeometry(0.06, 8, 6),
      c: '#ffffff',
      p: [0.84, 0.76, s * 0.52] as [number, number, number]
    }
  ]);
const farolito = (c: string, c2: string) => {
  const l: Pieza[] = [];
  for (let i = 0; i < 5; i++) {
    const r = [0.7, 0.98, 1.08, 0.98, 0.7][i];
    l.push({
      g: new THREE.TorusGeometry(r * 0.82, 0.2, 8, 20),
      c: i % 2 ? c2 : c,
      p: [(i - 2) * 0.27, 0, 0],
      r: [0, Math.PI / 2, 0]
    });
  }

  l.push(
    { g: cil(0.8, 0.8, 1.3, 16), c, p: [0, 0, 0], r: [0, 0, Math.PI / 2] },
    ...[-1, 1].map(q => ({
      g: new THREE.TorusGeometry(0.62, 0.1, 8, 20),
      c: '#3a3252',
      p: [q * 0.69, 0, 0] as T3,
      r: [0, Math.PI / 2, 0] as T3
    }))
  );
  return fundir(l, true);
};

/** Borla que cuelga de cada farol: tapita, cuenta y flecos */
const borla = (c: string) =>
  fundir(
    [
      { g: cil(0.16, 0.24, 0.14, 12), c: '#ffc928', p: [0, -0.08, 0] },
      { g: new THREE.SphereGeometry(0.13, 12, 9), c: '#ffffff', p: [0, -0.24, 0] },
      { g: cil(0.13, 0.1, 0.1, 10), c: '#ffc928', p: [0, -0.36, 0] },
      ...Array.from({ length: 7 }, (_, i) => ({
        g: cil(0.03, 0.045, 0.5, 5),
        c: i % 2 ? c : '#ffffff',
        p: [Math.cos((i * TAU) / 7) * 0.09, -0.63, Math.sin((i * TAU) / 7) * 0.09] as T3,
        r: [Math.sin((i * TAU) / 7) * 0.16, 0, -Math.cos((i * TAU) / 7) * 0.16] as T3
      }))
    ],
    true
  );
const aleta = (c: string, c2: string) => {
  const l: Pieza[] = [];
  for (let i = 0; i < 5; i++) {
    const a = -0.7 + i * 0.35;
    l.push({
      g: caja(0.3, 0.05, 1.5),
      c: i % 2 ? c2 : c,
      p: [Math.sin(a) * 0.85, 0, Math.cos(a) * 0.85],
      r: [0, a, 0]
    });
  }

  return fundir(l);
};

export class Serpentina {
  g = new THREE.Group();
  private cuerpo: THREE.InstancedMesh;
  private alas: THREE.InstancedMesh;
  private borlas: THREE.InstancedMesh;
  private mono: THREE.Mesh;
  private cabeza: THREE.Group;
  private lengua: THREE.Mesh;
  private d = 0;
  private prisa = 1;
  private N = 15;
  private o = new THREE.Object3D();
  private p = new THREE.Vector3();
  private q = new THREE.Vector3();
  private m = new THREE.Matrix4();
  private bm = new THREE.Matrix4();
  private rm = new THREE.Matrix4();
  private ej = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];

  constructor(
    private c: V3,
    private rx: number,
    private rz: number,
    [a, b, ac]: [string, string, string]
  ) {
    const mat = matColor({ roughness: 0.4 });
    this.cuerpo = new THREE.InstancedMesh(farolito('#ffffff', '#d8d8e4'), mat, this.N);
    this.alas = new THREE.InstancedMesh(aleta(ac, '#ffffff'), mat, this.N);
    this.borlas = new THREE.InstancedMesh(borla(ac === '#ffffff' ? a : ac), mat, this.N);
    this.cuerpo.frustumCulled = this.alas.frustumCulled = this.borlas.frustumCulled = false;
    this.cols = [a, b];
    const k = new THREE.Color();
    for (let i = 0; i < this.N; i++) {
      this.cuerpo.setColorAt(i, k.set(i % 2 ? b : a));
    }

    const cab = new THREE.Mesh(
      fundir(
        [
          { g: new THREE.SphereGeometry(1.25, 24, 18), c: a, s: [1.1, 0.95, 1] },
          { g: new THREE.TorusGeometry(1.18, 0.13, 8, 28), c: b, p: [-0.5, 0, 0], r: [0, Math.PI / 2, 0] },
          ...ojosFarol().map(q => ({
            ...q,
            p: [q.p![0] + 0.5, q.p![1], q.p![2]] as [number, number, number]
          })),
          {
            g: new THREE.TorusGeometry(0.42, 0.08, 8, 16, Math.PI),
            c: '#17131f',
            p: [1.18, -0.28, 0],
            r: [0, Math.PI / 2, Math.PI]
          },
          ...[0, 1, 2, 3].map(i => ({
            g: cil(0.6 - i * 0.15, 0.6 - (i - 1) * 0.15 - (i ? 0 : 0.02), 0.36, 14),
            c: i % 2 ? '#ffffff' : ac,
            p: [-0.1 - i * 0.07, 1.25 + i * 0.35, 0] as [number, number, number],
            r: [0, 0, 0.2] as [number, number, number]
          })),
          { g: new THREE.SphereGeometry(0.2, 12, 10), c: '#ffffff', p: [-0.4, 2.62, 0] }
        ],
        true
      ),
      mat
    );
    this.lengua = new THREE.Mesh(
      fundir(
        [0, 1, 2, 3, 4, 5].map(i => ({
          g: cil(0.17, 0.17, 0.17, 10),
          c: i % 2 ? '#ffffff' : ac,
          p: [i / 6 + 0.08, 0, 0] as [number, number, number],
          r: [0, 0, Math.PI / 2] as [number, number, number]
        })),
        true
      ),
      mat
    );
    this.lengua.position.set(1.3, -0.42, 0);
    const cara = new THREE.Mesh(
      fundir(
        [
          ...[-1, 1].flatMap(q => [
            {
              g: new THREE.CapsuleGeometry(0.075, 0.42, 4, 8),
              c: '#17131f',
              p: [1.02, 1.13, q * 0.5] as T3,
              r: [Math.PI / 2 + q * 0.28, 0, 0] as T3
            },
            {
              g: new THREE.SphereGeometry(0.17, 12, 8),
              c: '#ff8fa8',
              p: [1.02, -0.02, q * 0.82] as T3,
              s: [0.5, 0.7, 1] as T3
            },
            ...[0, 1, 2].map(i => ({
              g: new THREE.CapsuleGeometry(0.07 - i * 0.014, 0.34, 4, 7),
              c: i % 2 ? '#ffffff' : ac,
              p: [1.05 - i * 0.26, -0.22 + i * 0.13, q * (1.12 + i * 0.3)] as T3,
              r: [Math.PI / 2, 0, q * (0.35 + i * 0.25)] as T3
            })),
            {
              g: new THREE.TorusGeometry(0.2, 0.085, 8, 14),
              c: ac,
              p: [-0.35, 0.72, q * 0.98] as T3,
              r: [q * 0.5, 0, 0] as T3
            }
          ]),
          ...Array.from({ length: 10 }, (_, i) => ({
            g: new THREE.SphereGeometry(0.1, 8, 6),
            c: i % 2 ? '#ffc928' : '#ffffff',
            p: [-0.5, Math.cos((i * TAU) / 10) * 1.27, Math.sin((i * TAU) / 10) * 1.27] as T3
          }))
        ],
        true
      ),
      mat
    );
    this.mono = new THREE.Mesh(
      fundir(
        [
          ...[-1, 1].flatMap(q => [
            {
              g: new THREE.SphereGeometry(0.34, 12, 9),
              c: ac,
              p: [-0.1, q * 0.34, 0] as T3,
              s: [0.45, 1, 0.8] as T3
            },
            { g: caja(0.95, 0.2, 0.06), c: ac, p: [-0.62, q * 0.2, 0] as T3, r: [0, 0, -q * 0.22] as T3 },
            {
              g: caja(0.95, 0.06, 0.07),
              c: '#ffffff',
              p: [-0.62, q * 0.2, 0] as T3,
              r: [0, 0, -q * 0.22] as T3
            }
          ]),
          { g: new THREE.SphereGeometry(0.17, 10, 8), c: '#ffffff' }
        ],
        true
      ),
      mat
    );
    this.cabeza = new THREE.Group();
    this.cabeza.add(cab, cara, this.lengua);
    this.g.add(this.cuerpo, this.alas, this.borlas, this.mono, this.cabeza);
  }

  private cols: [string, string];

  private camino(d: number, v: THREE.Vector3) {
    const L = Math.max(this.rx, this.rz);
    const a = d / L;
    const r = Math.sin(a * 5) * 3.6;
    return v.set(
      this.c.x + Math.cos(a) * (this.rx + r),
      this.c.y + 10 + Math.cos(a * 5) * 3.6 + Math.sin(a * 2) * 3,
      this.c.z + Math.sin(a) * (this.rz + r)
    );
  }

  private marco(d: number, giroX = 0) {
    const [x, y, z] = this.ej;
    this.camino(d, this.p);
    x.copy(this.camino(d + 0.3, this.q))
      .sub(this.p)
      .normalize();
    z.set(-x.z, 0, x.x).normalize();
    y.crossVectors(z, x).normalize();
    z.crossVectors(x, y);
    if (giroX) {
      const c = Math.cos(giroX);
      const s = Math.sin(giroX);
      const yy = y.clone();
      y.multiplyScalar(c).addScaledVector(z, s);
      z.multiplyScalar(c).addScaledVector(yy, -s);
    }

    return this.m.makeBasis(x, y, z).setPosition(this.p);
  }

  apurar(k = 4) {
    this.prisa = k;
  }

  /** segundos de arcoíris */ loca = 0;
  private kc = new THREE.Color();

  /** Posiciones de la cabeza y algunos faroles, para poder tocarla */
  get puntos(): V3[] {
    return [0, 4, 8, 12].map(i => {
      const p = this.camino(this.d - (i ? 2.1 + i * 1.62 : 0), new THREE.Vector3());
      return { x: p.x, y: p.y + this.g.position.y, z: p.z };
    });
  }

  actualizar(dt: number, t: number) {
    if (this.loca > 0) {
      this.loca -= dt;
      this.prisa = Math.max(this.prisa, 3.2);
      for (let i = 0; i < this.N; i++) {
        this.cuerpo.setColorAt(
          i,
          this.loca > 0
            ? this.kc.setHSL((i / this.N + t * 0.7) % 1, 0.95, 0.55)
            : this.kc.set(this.cols[i % 2])
        );
      }

      this.cuerpo.instanceColor!.needsUpdate = true;
    }

    this.prisa += (1 - this.prisa) * Math.min(1, dt * 0.8);
    this.d += dt * 6.5 * this.prisa;
    for (let i = 0; i < this.N; i++) {
      const e = 1 - (i / this.N) * 0.62;
      const d = this.d - 2.1 - i * 1.62;
      this.marco(d, Math.sin(t * 2 - i * 0.5) * 0.22);
      this.o.matrix.copy(this.m).scale(this.q.set(e, e, e));
      this.cuerpo.setMatrixAt(i, this.o.matrix);
      this.bm
        .makeTranslation(0, -0.98, 0)
        .multiply(this.rm.makeRotationZ(Math.sin(t * 3.2 - i * 0.6) * 0.35));
      this.borlas.setMatrixAt(i, this.bm.premultiply(this.o.matrix));
      if (i === this.N - 1) {
        this.mono.matrixAutoUpdate = false;
        this.mono.matrix
          .copy(this.o.matrix)
          .multiply(this.bm.makeRotationY(Math.sin(t * 4) * 0.3).setPosition(-0.95, 0, 0))
          .scale(this.q.set(1.7, 1.7, 1.7));
      }

      const l = i % 2 ? 1 : -1;
      const b = Math.sin(t * 5 - i * 0.7) * 0.55;
      this.m.multiply(this.o.matrix.makeRotationX(l > 0 ? -b : Math.PI + b));
      this.o.matrix.copy(this.m).scale(this.q.set(e * 0.8, e * 0.8, e * 0.8));
      this.alas.setMatrixAt(i, this.o.matrix);
    }

    this.cuerpo.instanceMatrix.needsUpdate =
      this.alas.instanceMatrix.needsUpdate =
      this.borlas.instanceMatrix.needsUpdate =
        true;
    this.marco(this.d, Math.sin(t * 2) * 0.15);
    this.m.decompose(this.cabeza.position, this.cabeza.quaternion, this.cabeza.scale);
    const k = Math.pow(Math.max(0, Math.sin(t * 1.4)), 3);
    this.lengua.scale.set(0.35 + k * 2.8, 1, 1);
  }

  soltar() {
    soltar(this.g);
  }
}
