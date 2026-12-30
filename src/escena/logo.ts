import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { normalesGolf, RUIDO, U } from './materiales';
import { Particulas } from './efectos';
import { COLORES, type Tema } from './temas';
import { clamp, TAU } from './util';

/* ------------------------------------------------------------------
   El nombre del juego como una cancha más: cada letra es una torre con
   piso de baldositas y pared del color de la cancha que se ve atrás. La
   última O es un hoyo de verdad, con su bandera, y cada tanto pasa una
   pelota saltando de letra en letra. Se dibuja encima de la escena con
   su propia cámara, en el lugar que le marca el <h1> de la portada.
   Unidad: 1 = un cuerpo de letra. x hacia la derecha, -z hacia arriba.
   ------------------------------------------------------------------ */

/** Contornos de Bungee en milésimas: [avance, 'contorno|agujero'] */
const GLIFOS: Record<string, [number, string]> = {
  O: [
    737,
    '679,189 678,159 673,131 666,106 654,82 638,60 618,41 599,28 577,17 552,8 524,0 503,-5 480,-8 455,-11 428,-13 399,-15 369,-15 339,-15 310,-13 283,-11 259,-9 236,-5 214,0 186,8 160,17 139,28 120,41 100,60 84,82 72,106 64,132 60,159 58,189 58,530 60,560 64,588 72,614 84,638 100,659 120,678 139,691 161,702 186,712 214,720 235,725 258,728 283,731 310,733 339,735 369,735 399,735 428,733 455,731 479,728 502,725 524,720 552,712 578,702 599,691 618,678 638,659 654,637 666,614 673,588 678,560 679,530|285,225 287,212 292,201 300,192 314,184 337,180 369,178 401,180 424,184 438,192 446,201 451,212 453,225 453,494 451,507 447,518 438,527 424,534 401,539 369,540 337,539 314,534 300,527 292,518 287,507 285,494'
  ],
  G: [
    708,
    '619,0 304,0 274,1 245,3 219,7 194,12 172,20 152,28 134,38 118,50 102,65 89,83 78,103 69,125 63,149 59,175 58,204 58,516 59,545 63,571 69,595 78,617 89,637 102,655 118,670 134,682 152,692 172,700 194,708 219,713 245,717 274,719 304,720 554,720 574,716 586,704 590,684 590,563 586,543 574,531 554,527 346,527 319,524 300,514 289,499 285,477 285,238 288,217 296,201 311,192 331,189 428,189 428,345 432,365 444,377 464,381 619,381 639,377 651,365 655,345 655,36 651,16 639,4'
  ],
  L: [
    695,
    '614,0 105,0 85,4 73,16 69,36 69,684 73,704 85,716 105,720 260,720 280,716 292,704 296,684 296,189 433,189 433,351 437,371 449,383 469,387 614,387 634,383 646,371 650,351 650,36 646,16 634,4'
  ],
  F: [
    618,
    '260,0 105,0 85,4 73,16 69,36 69,684 73,704 85,716 105,720 551,720 571,716 583,704 587,684 587,565 583,545 571,533 551,529 296,529 296,425 470,425 490,421 502,409 506,389 506,269 502,249 490,237 470,233 296,233 296,36 292,16 280,4'
  ],
  A: [
    730,
    '273,36 269,16 257,4 237,0 90,0 70,4 58,16 54,36 54,300 55,321 58,344 64,369 69,389 76,411 84,435 93,460 180,687 191,705 208,716 231,720 500,720 523,716 540,705 550,687 637,460 646,435 654,411 661,389 666,369 672,344 675,321 676,300 676,36 672,16 660,4 640,0 489,0 467,4 454,16 450,36 450,176 273,176|330,510 283,358 440,358 393,510 388,519 381,525 374,527 349,527 342,525 335,519'
  ],
  Z: [
    660,
    '578,0 82,0 62,4 50,16 46,36 46,170 49,193 57,214 71,232 314,527 100,527 80,531 68,543 64,563 64,684 68,704 80,716 100,720 560,720 580,716 592,704 596,684 596,535 593,512 585,491 571,472 339,191 578,191 598,187 610,175 614,155 614,36 610,16 598,4'
  ]
};
const NOMBRE = 'GOLFAZO';
const JUNTO = -0.02;
const K = 1.25;
const INCLINA = 0.88;
const BORDE = 0.034;
const ALTO = 0.05;
const HONDO = 0.62;
const R_HOYO = 0.172;
const R = 0.082;
const Y0 = R + 0.004;
/** Dónde pica la pelota en cada letra (milésimas) */
const PICA = [
  [430, 625],
  [369, 640],
  [182, 420],
  [182, 330],
  [365, 610],
  [330, 622],
  [369, 360]
];
const CONFETI = ['#ff3d5e', '#ffd21f', '#22e06a', '#2f8cff', '#b14dff', '#ffffff'];

type P2 = [number, number];

const leer = (s: string): P2[][] =>
  s.split('|').map(c => c.split(' ').map(q => q.split(',').map(v => +v / 1000) as P2));

/** Corre un contorno hacia adentro de la letra (queda a la derecha del sentido de giro) */
function adentro(c: P2[], b: number): P2[] {
  const n = c.length;
  const N = c.map((p, i) => {
    const q = c[(i + 1) % n];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l];
  });
  return c.map((p, i) => {
    const a = N[(i + n - 1) % n];
    const d = N[i];
    const x = a[0] + d[0];
    const y = a[1] + d[1];
    const k = Math.min(2.4, 2 / Math.max(0.3, x * x + y * y));
    return [p[0] + x * k * b, p[1] + y * k * b];
  });
}

/** Torre con forma de letra. parte: 0 costado, 1 pared, 2 piso. hoyo: el agujero de adentro no lleva pared */
function torre(cs: P2[][], ancho: number, hoyo: boolean): THREE.BufferGeometry {
  const pos: number[] = [];
  const nor: number[] = [];
  const par: number[] = [];
  const V = (p: P2, y: number) => new THREE.Vector3(p[0] - ancho / 2, y, -(p[1] - 0.36) * K);
  const u = new THREE.Vector3();
  const w = new THREE.Vector3();
  const tri = (
    a: THREE.Vector3,
    b: THREE.Vector3,
    c: THREE.Vector3,
    na: THREE.Vector3,
    nb: THREE.Vector3,
    nc: THREE.Vector3,
    k: number
  ) => {
    const al = u.subVectors(b, a).cross(w.subVectors(c, a)).dot(na) < 0;
    for (const [p, n] of al
      ? [
          [a, na],
          [c, nc],
          [b, nb]
        ]
      : [
          [a, na],
          [b, nb],
          [c, nc]
        ]) {
      pos.push(p.x, p.y, p.z);
      nor.push(n.x, n.y, n.z);
      par.push(k);
    }
  };

  const arriba = new THREE.Vector3(0, 1, 0);
  const pisos: P2[][] = [];
  const B = 0.011;
  cs.forEach((c, q) => {
    if (hoyo && q) {
      pisos.push(c);
      return;
    }

    const n = c.length;
    const i1 = adentro(c, B);
    const i2 = adentro(c, BORDE - B);
    const i3 = adentro(c, BORDE);
    pisos.push(
      i3.filter((p, i) => {
        const a = i3[(i + n - 1) % n];
        return Math.hypot(p[0] - a[0], p[1] - a[1]) > 0.007;
      })
    ); // en las esquinas los puntos se amontonan y el triangulado falla
    const nl = c.map((p, i) => {
      const s = c[(i + 1) % n];
      const l = Math.hypot(s[0] - p[0], s[1] - p[1]) || 1;
      return new THREE.Vector3(-(s[1] - p[1]) / l, 0, (-(s[0] - p[0]) / l) * 1);
    });
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const N = nl[i];
      const pr = nl[(i + n - 1) % n];
      const sg = nl[j];
      const na = pr.dot(N) > 0.8 ? pr.clone().add(N).normalize() : N;
      const nb = sg.dot(N) > 0.8 ? sg.clone().add(N).normalize() : N;
      const faja = (
        a: P2[],
        ya: number,
        b: P2[],
        yb: number,
        ma: THREE.Vector3,
        mb: THREE.Vector3,
        k: number
      ) => {
        const A = V(a[i], ya);
        const C = V(a[j], ya);
        const D = V(b[j], yb);
        const E = V(b[i], yb);
        tri(A, C, D, ma, mb, mb, k);
        tri(A, D, E, ma, mb, ma, k);
      };

      const sube = (v: THREE.Vector3, s: number) => v.clone().multiplyScalar(s).add(arriba).normalize();
      faja(c, -HONDO, c, ALTO - B, na, nb, 0);
      faja(c, ALTO - B, i1, ALTO, sube(na, 1), sube(nb, 1), 1);
      faja(i1, ALTO, i2, ALTO, arriba, arriba, 1);
      faja(i2, ALTO, i3, ALTO - B, sube(na, -1), sube(nb, -1), 1);
      faja(i3, ALTO - B, i3, 0, na.clone().negate(), nb.clone().negate(), 1);
    }
  });
  const pts = pisos.map(c => c.map(p => new THREE.Vector2(p[0], p[1])));
  const todo = pts.flat();
  for (const f of THREE.ShapeUtils.triangulateShape(pts[0], pts.slice(1))) {
    const [a, b, c] = f.map(i => V([todo[i].x, todo[i].y], 0));
    tri(a, b, c, arriba, arriba, arriba, 2);
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('parte', new THREE.Float32BufferAttribute(par, 1));
  return g;
}

interface Colores {
  cL: { value: THREE.Color };
  cB: { value: THREE.Color };
  cP: { value: THREE.Color };
  uOro: { value: number };
}

/** Mismo dibujo de bloques y baldosas que la cancha, y también le chorrea el moco o se le congela el piso */
function matLetra(c: Colores): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.46, transparent: true });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, c, { uT: U.uT, uMoco: U.uMoco, uHielo: U.uHielo });
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute float parte; varying float vK; varying vec3 vPos;'
      )
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = parte; vPos = position;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
      uniform vec3 cL, cB, cP; uniform float uT, uMoco, uHielo, uOro; varying float vK; varying vec3 vPos; ${RUIDO}`
      )
      .replace(
        '#include <color_fragment>',
        `
        diffuseColor.rgb = vK > 1.5 ? cP : vK > .5 ? cB : cL;
        if ( vK > 1.5 ) {
          vec2 q = vPos.xz * 15. + .3; float a1 = h2( floor( q ) ); vec2 f = abs( fract( q ) - .5 ); float cerca = 1. - smoothstep( .25, .8, fwidth( q.x ) + fwidth( q.y ) );
          diffuseColor.rgb *= 1. + ( ( a1 - .5 ) * .11 - smoothstep( .4, .5, max( f.x, f.y ) ) * .1 ) * cerca;
          diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1., .62, .08 ) * ( 1.05 + .5 * pow( .5 + .5 * sin( ( vPos.x - vPos.z ) * 5. - uT * 2.2 ), 14. ) ), uOro );
          float hi = smoothstep( 0., .25, uHielo * 1.3 - ruido( vPos.xz * 3. ) ); diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( .3, .62, .86 ), vec3( .72, .9, 1. ), ruido( vPos.xz * 9. ) ), hi * .85 );
        } else if ( vK < .5 ) {
          vec3 q = vPos * 7. + .013; diffuseColor.rgb *= 1. + ( h1( floor( q ) ) - .5 ) * .12 + step( .86, h1( floor( q * .5 ) + 31. ) ) * .1;
        }
        if ( vK < 1.5 && uMoco > .001 ) { float a = vPos.x * 11. + vPos.z * 7., n = ruido( vec2( a, 3. ) ), baja = ( .03 + .3 * n * n ) * uMoco; diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( .13, .62, .02 ), vec3( .5, 1., .1 ), .3 + .6 * n ), smoothstep( -.012, .008, vPos.y - ( ${ALTO.toFixed(3)} - baja ) ) ); }
        diffuseColor.a = vK < .5 ? smoothstep( ${(-HONDO).toFixed(3)}, ${(-HONDO * 0.3).toFixed(3)}, vPos.y ) : 1.;`
      );
  };

  m.customProgramCacheKey = () => 'letra';
  return m;
}

/** Un valor con resorte: persigue su meta y se pasa un poco */
class Resorte {
  v = 0;
  m = 0;

  constructor(
    public x = 0,
    private k = 130,
    private c = 9
  ) {
    this.m = x;
  }

  paso(dt: number) {
    this.v += ((this.m - this.x) * this.k - this.v * this.c) * dt;
    this.x += this.v * dt;
  }
}

interface Letra {
  g: THREE.Group;
  malla: THREE.Mesh;
  x0: number;
  x: Resorte;
  y: Resorte;
  rx: Resorte;
  rz: Resorte;
  ry: Resorte;
  espera: number;
  alza: number;
  alzaV?: number;
}

interface Salto {
  a: THREE.Vector3;
  b: THREE.Vector3;
  alto: number;
  dur: number;
  al?: () => void;
  aro?: number;
}

interface Pelotita {
  m: THREE.Mesh;
  l: Salto[];
  t: number;
}

export class Logo3D {
  s = new THREE.Scene();
  cam = new THREE.PerspectiveCamera(30, 1, 1, 60);
  visible = false;
  ancho: number;
  private raiz = new THREE.Group();
  private letras: Letra[] = [];
  private uC: Colores[] = [];
  private part = new Particulas(220);
  private pel: Pelotita[] = [];
  private bandera = new THREE.Group();
  private pano: THREE.Mesh;
  private palo: Resorte = new Resorte(0, 260, 5);
  private lienzo = document.createElement('canvas');
  private tx: THREE.CanvasTexture;
  private txt = '1';
  private colB = '#ff3f5a';
  private sol = new THREE.DirectionalLight('#fff6ea', 2.05);
  private zs: THREE.Sprite[] = [];
  private mz: THREE.SpriteMaterial[] = [];
  private t = 0;
  private ojo = { x: new Resorte(0, 40, 9), y: new Resorte(0, 40, 9) };
  private prox = 3.2;
  private gesto = 5;
  private sale = 0;
  private ray = new THREE.Raycaster();
  private tareas: { t: number; f: () => void }[] = [];
  private futbol = 0;
  private copa: THREE.MeshStandardMaterial;
  private paloM: THREE.MeshStandardMaterial;
  /** se está durmiendo la siesta */ dormido = false;
  /** sin F */ golazo = false;
  /** todo de oro: premio por encontrar todos los secretos */ oro = false;
  /** sin vaivén, para quien pidió menos movimiento */ quieto = false;

  /** Zonas invisibles, un poco más grandes que lo que se ve y siempre quietas: se puede tocar una letra aunque justo esté saltando */
  private zonas: THREE.Mesh[] = [];

  private zona(g: THREE.Object3D, i: number, a: number, h: number, l: number, x: number, y: number) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(a, h, l), new THREE.MeshBasicMaterial({ visible: false }));
    m.position.set(x, y, 0);
    m.userData.i = i;
    g.add(m);
    this.zonas.push(m);
  }

  constructor() {
    let x = 0;
    const w = [...NOMBRE].map(c => GLIFOS[c][0] / 1000);
    const tot = w.reduce((a, b) => a + b + JUNTO, -JUNTO);
    this.ancho = tot;
    [...NOMBRE].forEach((c, i) => {
      const u: Colores = {
        cL: { value: new THREE.Color() },
        cB: { value: new THREE.Color() },
        cP: { value: new THREE.Color(i < 4 ? '#eceaf6' : '#ffae0a') },
        uOro: { value: 0 }
      };
      this.uC.push(u);
      let cs = leer(GLIFOS[c][1]);
      if (i === 6) {
        cs = [
          cs[0],
          Array.from(
            { length: 44 },
            (_, k) =>
              [
                0.369 + Math.cos((k / 44) * TAU) * R_HOYO,
                0.36 + (Math.sin((k / 44) * TAU) * R_HOYO) / K
              ] as P2
          )
        ];
      }

      const malla = new THREE.Mesh(torre(cs, w[i], i === 6), matLetra(u));
      const g = new THREE.Group();
      malla.castShadow = malla.receiveShadow = true;
      malla.userData.i = i;
      g.add(malla);
      this.raiz.add(g);
      const x0 = x + w[i] / 2 - tot / 2;
      x += w[i] + JUNTO;
      this.zona(this.raiz, i, w[i] + JUNTO, 0.24, 0.8 * K, x0, -0.06);
      this.letras.push({
        g,
        malla,
        x0,
        x: new Resorte(x0, 60, 9),
        y: new Resorte(-3.4),
        rx: new Resorte(0),
        rz: new Resorte(0),
        ry: new Resorte(0, 34, 6),
        espera: 0,
        alza: 0
      });
    });
    // el hoyo de la O
    const O = this.letras[6].g;
    const prof = 0.4;
    const tubo = new THREE.CylinderGeometry(R_HOYO, R_HOYO, prof, 44, 1, true).translate(0, -prof / 2, 0);
    this.copa = new THREE.MeshStandardMaterial({ side: THREE.BackSide, roughness: 0.9, vertexColors: true });
    const cc: number[] = [];
    for (let i = 0; i < tubo.attributes.position.count; i++) {
      const k = tubo.attributes.position.getY(i) > -0.01 ? 0.8 : 0.07;
      cc.push(k, k, k);
    }

    tubo.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3));
    const aro = new THREE.Mesh(
      new THREE.RingGeometry(R_HOYO - 0.004, R_HOYO + 0.024, 56).rotateX(-Math.PI / 2).translate(0, 0.004, 0),
      new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 })
    );
    aro.receiveShadow = true;
    const fondo = new THREE.Mesh(
      new THREE.CircleGeometry(R_HOYO, 40).rotateX(-Math.PI / 2).translate(0, -prof, 0),
      new THREE.MeshBasicMaterial({ color: '#0d0718' })
    );
    const copa = new THREE.Mesh(tubo, this.copa);
    copa.receiveShadow = true;
    O.add(copa, fondo, aro);
    // bandera como la de la cancha: palo grueso y paño con cola de golondrina, que acá flamea
    this.paloM = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.4,
      emissive: '#ffffff',
      emissiveIntensity: 0.3
    });
    const pl = new THREE.Mesh(
      new RoundedBoxGeometry(0.055, 1.62, 0.055, 2, 0.016).translate(0, 0.81 - prof, 0),
      this.paloM
    );
    pl.castShadow = true;
    const nx = 14;
    const ny = 4;
    const ps: number[] = [];
    const uv: number[] = [];
    const ix: number[] = [];
    for (let j = 0; j <= ny; j++) {
      for (let i = 0; i <= nx; i++) {
        const v = j / ny;
        ps.push((i / nx) * (1 - 0.2 * (1 - Math.abs(v * 2 - 1))) * 0.7, v * 0.56, 0);
        uv.push(i / nx, v);
        if (i < nx && j < ny) {
          const a = j * (nx + 1) + i;
          ix.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1);
        }
      }
    }

    const gp = new THREE.BufferGeometry();
    gp.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3));
    gp.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    gp.setIndex(ix);
    gp.computeVertexNormals();
    gp.userData.p0 = Float32Array.from(ps);
    this.lienzo.width = 280;
    this.lienzo.height = 224;
    this.tx = new THREE.CanvasTexture(this.lienzo);
    this.tx.colorSpace = THREE.SRGBColorSpace;
    this.tx.anisotropy = 4;
    this.pano = new THREE.Mesh(
      gp,
      new THREE.MeshStandardMaterial({
        map: this.tx,
        side: THREE.DoubleSide,
        roughness: 0.6,
        emissive: '#ffffff',
        emissiveMap: this.tx,
        emissiveIntensity: 0.5
      })
    );
    this.pano.position.set(0.022, 0.64, 0);
    this.pano.castShadow = true;
    this.pano.userData.i = 7;
    pl.userData.i = 7;
    this.bandera.add(pl, this.pano);
    O.add(this.bandera);
    this.zona(this.bandera, 7, 0.86, 0.74, 0.3, 0.34, 0.92);
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(R, 28, 20),
        new THREE.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.7, normalMap: normalesGolf() })
      );
      m.castShadow = true;
      m.visible = false;
      this.raiz.add(m);
      this.pel.push({ m, l: [], t: 0 });
    }

    const cz = document.createElement('canvas');
    cz.width = cz.height = 96;
    const q = cz.getContext('2d')!;
    q.font = '900 84px Bungee, Rubik, sans-serif';
    q.textAlign = 'center';
    q.textBaseline = 'middle';
    q.lineWidth = 12;
    q.strokeStyle = '#1b1430';
    q.lineJoin = 'round';
    q.strokeText('Z', 48, 52);
    q.fillStyle = '#fff';
    q.fillText('Z', 48, 52);
    const tz = new THREE.CanvasTexture(cz);
    tz.colorSpace = THREE.SRGBColorSpace;
    for (let i = 0; i < 3; i++) {
      const mz = new THREE.SpriteMaterial({ map: tz, transparent: true, depthWrite: false });
      const sp = new THREE.Sprite(mz);
      sp.visible = false;
      this.raiz.add(sp);
      this.zs.push(sp);
      this.mz.push(mz);
    }

    const c = this.sol.shadow.camera;
    c.left = -3;
    c.right = 3;
    c.top = 2;
    c.bottom = -2;
    c.near = 1;
    c.far = 16;
    this.sol.castShadow = true;
    this.sol.shadow.mapSize.set(2048, 1024);
    this.sol.shadow.bias = -0.0006;
    this.sol.shadow.normalBias = 0.012;
    this.sol.shadow.radius = 3;
    this.raiz.add(this.part.m);
    this.s.add(this.raiz, this.sol, this.sol.target, new THREE.HemisphereLight('#ffffff', '#7a6fa0', 0.5));
    this.s.environmentIntensity = 0.22;
    this.pintar();
  }

  private pintar() {
    const x = this.lienzo.getContext('2d')!;
    const W = 280;
    const H = 224;
    const n = this.txt;
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, W, H);
    x.fillStyle = this.colB;
    x.fillRect(0, 17, W - 22, H - 34);
    x.beginPath();
    x.arc(112, H / 2, 70, 0, TAU);
    x.fillStyle = '#ffffff';
    x.fill();
    x.fillStyle = '#1b1430';
    x.font = `900 ${n.length > 1 ? 78 : 108}px Bungee, Rubik, sans-serif`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(n, 112, H / 2 + 7);
    this.tx.needsUpdate = true;
  }

  /** Número (o dibujo) de la bandera */
  numero(n: string) {
    this.txt = n;
    this.pintar();
    this.palo.v += 5;
  }

  tema(t: Tema, reflejo: THREE.Texture | null) {
    const p = new THREE.Color(t.pared).lerp(new THREE.Color(t.ui.barra), 0.6);
    const q = p.getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace);
    if (q.s < 0.25) {
      p.set(t.ui.barra);
    }

    const b = p.clone().lerp(new THREE.Color('#ffffff'), 0.16); // entre la pared de la cancha y los botones del menú. Si son opuestos la mezcla da gris: ahí, el de los botones
    for (const u of this.uC) {
      u.cL.value.copy(p);
      u.cB.value.copy(b);
    }

    this.copa.color.copy(p);
    this.colB = t.bandera;
    this.s.environment = reflejo;
    this.pintar();
  }

  /** Lugar del <h1> en la pantalla: centro y cuerpo de letra, en píxeles */
  ubicar(cx: number, cy: number, S: number, W: number, H: number) {
    const D = 15;
    this.cam.fov = (2 * Math.atan(H / S / 2 / D) * 180) / Math.PI;
    this.cam.aspect = W / H;
    this.cam.position.set(0, 0, D);
    this.cam.updateProjectionMatrix();
    this.raiz.position.set((cx - W / 2) / S, (H / 2 - cy) / S, 0);
    this.sol.target.position.copy(this.raiz.position);
    this.sol.position.copy(this.raiz.position).add(this.dirSol);
  }

  private dirSol = new THREE.Vector3(-2.2, 5.4, 6.2);

  /* ---- entradas y salidas ---- */
  entrar() {
    this.visible = true;
    this.sale = 0;
    this.prox = 3.4;
    this.letras.forEach((l, i) => {
      l.y.x = -3.4;
      l.y.v = 0;
      l.y.m = -3.4;
      l.rz.x = (Math.random() - 0.5) * 0.9;
      l.rx.x = (Math.random() - 0.5) * 0.8;
      l.espera = 0.12 + i * 0.085;
    });
    this.bandera.scale.setScalar(0.001);
    this.luego(1.15, () => {
      this.bandera.userData.crece = 1;
      this.palo.v += 9;
    });
    this.bandera.userData.crece = 0;
  }

  salir() {
    if (!this.visible || this.sale) {
      return;
    }

    this.sale = 0.001;
    this.tareas = [];
    for (const l of this.letras) {
      l.y.m = -4.5;
      l.espera = 0;
    }

    for (const b of this.pel) {
      b.m.visible = false;
      b.l = [];
    }
  }

  private luego(t: number, f: () => void) {
    this.tareas.push({ t, f });
  }

  /* ---- toques ---- */
  /** Sigue al cursor: la palabra entera se inclina hacia él y se levanta la letra que tiene abajo */
  apuntar(x: number, y: number, W: number, H: number): number {
    this.ojo.x.m = clamp((x / W - 0.22) * 0.5, -0.3, 0.34);
    this.ojo.y.m = clamp((y / H - 0.25) * 0.3, -0.14, 0.2);
    const i = this.cual(x, y, W, H);
    this.letras.forEach((l, k) => {
      l.alza = k === i || (i === 7 && k === 6) ? 0.09 : 0;
    });
    return i;
  }

  /** Letra bajo el punto: 0 a 6, 7 = bandera, -1 = ninguna */
  cual(x: number, y: number, W: number, H: number): number {
    if (!this.visible || this.sale) {
      return -1;
    }

    this.ray.setFromCamera(new THREE.Vector2((x / W) * 2 - 1, 1 - (y / H) * 2), this.cam);
    const h =
      this.ray.intersectObjects([...this.letras.map(l => l.malla), ...this.bandera.children], false)[0] ??
      this.ray.intersectObjects(this.zonas, false)[0];
    return h ? h.object.userData.i : -1;
  }

  golpear(i: number, f = 1) {
    const l = this.letras[i];
    if (!l) {
      return;
    }

    l.y.v -= 2.6 * f;
    l.rz.v += (Math.random() - 0.5) * 5 * f;
    l.rx.v += (Math.random() - 0.3) * 4 * f;
  }

  saltar(i: number, f = 1) {
    const l = this.letras[i];
    l.y.v += 3.4 * f;
    l.rz.v += (Math.random() - 0.5) * 3 * f;
  }

  girar(i: number) {
    const l = this.letras[i];
    l.ry.m += TAU;
    l.y.v += 3;
  }

  sacudirBandera() {
    this.palo.v += 12;
  }

  ola(k = 1) {
    this.letras.forEach((_, i) => this.luego(i * 0.07, () => this.saltar(i, k)));
  }

  confeti(n = 60) {
    const O = this.letras[6];
    this.part.emitir(n, {
      p: { x: O.x.x, y: 0.2, z: 0 },
      col: CONFETI,
      vel: 1.1,
      sube: 3.4,
      vida: 1.8,
      g: 3.4,
      tam: 0.075,
      papel: true,
      luz: 1.1
    });
  }

  fiesta() {
    this.ola(1.5);
    this.letras.forEach((l, i) =>
      this.luego(i * 0.1, () =>
        this.part.emitir(22, {
          p: { x: l.x.x, y: 0.15, z: 0 },
          col: CONFETI,
          vel: 1,
          sube: 3.6,
          vida: 1.9,
          g: 3.4,
          tam: 0.075,
          papel: true,
          luz: 1.15
        })
      )
    );
  }

  /** La F se cae, las demás se juntan y queda GOLAZO, con pelota de fútbol. Después la F vuelve a su lugar */
  sinF(alGol: () => void): boolean {
    if (this.golazo || !this.visible) {
      return false;
    }

    this.golazo = true;
    const F = this.letras[3];
    const a = GLIFOS.F[0] / 1000 + JUNTO;
    for (let i = 0; i < 7; i++) {
      this.luego(i * 0.09, () => {
        F.rz.v += i % 2 ? 9 : -9;
      });
    }

    this.prox = 14;
    this.luego(0.7, () => {
      F.y.m = -4.4;
    });
    this.luego(1.15, () => {
      this.letras.forEach((l, i) => {
        if (i !== 3) {
          l.x.m = l.x0 + (i < 3 ? a / 2 : -a / 2);
        }
      });
    });
    this.luego(2, () => {
      this.futbol = 9;
      this.jugar('escala');
      this.alGol = alGol;
    });
    this.luego(8.6, () => {
      this.letras.forEach(l => {
        l.x.m = l.x0;
        l.x.v += l.x0 < F.x0 ? -1.4 : 1.4;
      });
      F.y.m = 0;
      F.y.v = 5;
    });
    this.luego(9.6, () => {
      this.ola(0.7);
      this.golazo = false;
    });
    return true;
  }

  private alGol: (() => void) | null = null;

  /* ---- la pelota que pasa ---- */
  private pie(i: number, x = 0, z = 0) {
    const l = this.letras[i];
    const g = GLIFOS[NOMBRE[i]][0] / 1000;
    return new THREE.Vector3(l.x.m + PICA[i][0] / 1000 - g / 2 + x, Y0, -(PICA[i][1] / 1000 - 0.36) * K + z);
  }

  jugar(como?: 'escala' | 'largo' | 'derecha' | 'borde' | 'erra' | 'lluvia'): void {
    const b = this.pel.find(q => !q.m.visible);
    if (!b) {
      return;
    }

    const T = ['escala', 'escala', 'largo', 'derecha', 'borde', 'erra', 'lluvia'] as const;
    const k = como ?? T[(Math.random() * T.length) | 0];
    if (k === 'lluvia') {
      for (let i = 0; i < 3; i++) {
        this.luego(i * 0.38, () => this.jugar('largo'));
      }

      return;
    }

    const O = this.pie(6);
    const adentro: Salto = { a: O, b: O.clone().setY(-0.55), alto: 0, dur: 0.3 };
    const fin = () => {
      this.sacudirBandera();
      this.confeti(this.futbol > 0 ? 150 : 34);
      this.luego(0.12, () => this.ola(0.55));
      this.alGol?.();
      this.alGol = null;
    };

    const l: Salto[] = [];
    const S = (a: THREE.Vector3, z: THREE.Vector3, alto: number, dur: number, al?: () => void) =>
      l.push({ a, b: z, alto, dur, al });
    if (k === 'escala' || k === 'erra') {
      let a = new THREE.Vector3(-this.ancho / 2 - 0.9, 1.7, 0.2);
      const orden = [0, 1, 2, 3, 4, 5].filter(i => !(this.golazo && i === 3));
      for (const i of orden) {
        const q = this.pie(i);
        S(a, q, a.y > 1 ? 0.1 : 0.42, a.y > 1 ? 0.5 : 0.4, () => this.pique(i, q));
        a = q;
      }

      if (k === 'escala') {
        S(a, O, 0.55, 0.46, undefined);
      } else {
        const q = O.clone().add(new THREE.Vector3(0.02, 0.5, 0));
        S(a, q, 0.35, 0.34, () => {
          this.palo.v += 16;
        });
        S(q, new THREE.Vector3(this.ancho / 2 + 0.75, -2.6, 0.5), 0.25, 0.8, () => {
          this.letras.forEach((L, i) => {
            L.rx.v += 3.4 + i * 0.2;
            L.y.v -= 1;
          });
        });
      }
    } else if (k === 'largo') {
      const i = 3 + ((Math.random() * 3) | 0);
      const j = this.golazo && i === 3 ? 4 : i;
      const q = this.pie(j);
      S(new THREE.Vector3(-this.ancho / 2 - 1, 1 + Math.random(), 0.8), q, 1, 0.8, () => this.pique(j, q));
      S(q, O, 0.7, 0.55);
    } else if (k === 'derecha') {
      S(new THREE.Vector3(this.ancho / 2 + 1.4, 2.2, 0.3), O, 0.3, 0.7);
    } else {
      const q = this.pie(5);
      S(new THREE.Vector3(-1, 2.2, 1.2), q, 0.3, 0.6, () => this.pique(5, q));
      const e = O.clone().add(new THREE.Vector3(-R_HOYO - 0.055, 0, 0));
      S(q, e, 0.25, 0.4);
      l.push({ a: O, b: O, alto: 0, dur: 1.5, aro: R_HOYO + 0.055 });
    }

    if (k !== 'erra') {
      adentro.al = fin;
      l.push(adentro);
    }

    b.l = l;
    b.t = 0;
    b.m.visible = true;
    const m = b.m.material as THREE.MeshPhysicalMaterial;
    const fut = this.futbol > 0;
    m.color.set(fut ? '#ffffff' : COLORES[(Math.random() * COLORES.length) | 0][1]);
    this.vestir(m, fut);
    b.m.scale.setScalar(fut ? 1.35 : 1);
  }

  private pique(i: number, p: THREE.Vector3) {
    this.golpear(i, 0.75);
    this.part.emitir(7, {
      p,
      col: ['#ffffff', i < 4 ? '#d9d6ee' : '#ffe08a'],
      vel: 0.7,
      sube: 0.9,
      vida: 0.4,
      g: 3,
      tam: 0.035
    });
  }

  /** De fútbol: manchas negras en los 12 vértices de un icosaedro */
  private vestir(m: THREE.MeshPhysicalMaterial, fut: boolean) {
    if (m.userData.fut === fut) {
      return;
    }

    m.userData.fut = fut;
    m.normalScale.setScalar(fut ? 0 : 1);
    m.onBeforeCompile = fut
      ? s => {
          s.vertexShader = s.vertexShader
            .replace('#include <common>', '#include <common>\nvarying vec3 vD;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvD = position;');
          s.fragmentShader = s.fragmentShader
            .replace('#include <common>', '#include <common>\nvarying vec3 vD;')
            .replace(
              '#include <color_fragment>',
              'vec3 d = abs( normalize( vD ) ); float k = max( max( dot( d, vec3( 0., .5257, .8507 ) ), dot( d, vec3( .5257, .8507, 0. ) ) ), dot( d, vec3( .8507, 0., .5257 ) ) ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .02 ), smoothstep( .925, .935, k ) );'
            );
        }
      : () => {};

    m.customProgramCacheKey = () => (fut ? 'futbol' : 'golf');
    m.needsUpdate = true;
  }

  private v = new THREE.Vector3();
  private eje = new THREE.Vector3();
  private qt = new THREE.Quaternion();

  actualizar(dt: number, sombras: boolean) {
    if (!this.visible) {
      return;
    }

    dt = Math.min(dt, 0.05);
    this.t += dt;
    const t = this.t;
    const vivo = this.quieto ? 0 : 1;
    this.sol.castShadow = sombras;
    if (this.sale && (this.sale += dt) > 0.55) {
      this.visible = false;
      return;
    }

    for (const q of [...this.tareas]) {
      if ((q.t -= dt) <= 0) {
        this.tareas.splice(this.tareas.indexOf(q), 1);
        q.f();
      }
    }

    if (this.futbol > 0) {
      this.futbol -= dt;
    }

    // vaivén de todo el nombre
    this.ojo.x.paso(dt);
    this.ojo.y.paso(dt);
    this.raiz.rotation.set(INCLINA + this.ojo.y.x + Math.sin(t * 0.7) * 0.035 * vivo, 0, 0);
    this.raiz.rotateY(0.05 + this.ojo.x.x * 0.35 + Math.sin(t * 0.53) * 0.03 * vivo);
    this.raiz.rotateZ(-this.ojo.x.x * 0.3 + Math.sin(t * 0.41 + 1) * 0.02 * vivo);
    const son = this.dormido ? 0.45 : 1;
    this.letras.forEach((l, i) => {
      if (l.espera > 0 && (l.espera -= dt) <= 0) {
        l.y.m = 0;
      }

      for (let n = 0; n < 3; n++) {
        for (const r of [l.x, l.y, l.rx, l.rz, l.ry]) {
          r.paso(dt / 3);
        }
      }

      const bob = Math.sin(t * 1.5 * son + i * 0.75) * (this.dormido ? 0.035 : 0.022) * vivo;
      const cae = this.dormido ? (i % 2 ? 0.13 : -0.13) : 0;
      l.rz.m = cae;
      l.g.position.set(
        l.x.x,
        l.y.x + bob + (l.alzaV = (l.alzaV ?? 0) + (l.alza - (l.alzaV ?? 0)) * Math.min(1, dt * 12)),
        0
      );
      l.g.rotation.set(
        l.rx.x + Math.cos(t * 1.5 * son + i * 0.75) * 0.022 * vivo,
        l.ry.x,
        l.rz.x + Math.sin(t * 0.9 + i * 1.7) * 0.014 * vivo
      );
      this.uC[i].uOro.value += ((this.oro ? 1 : 0) - this.uC[i].uOro.value) * Math.min(1, dt * 2);
    });
    // bandera: el paño ondea y mira a la cámara
    this.palo.paso(dt);
    const cr = this.bandera.userData.crece ?? 1;
    const e = this.bandera.scale.x + (cr - this.bandera.scale.x) * Math.min(1, dt * 9);
    this.bandera.scale.setScalar(Math.max(0.001, e));
    this.bandera.rotation.set(0, 0, clamp(this.palo.x, -0.5, 0.5) * 0.5 + Math.sin(t * 1.3) * 0.012 * vivo);
    const pa = this.pano.geometry.attributes.position as THREE.BufferAttribute;
    const p0 = this.pano.geometry.userData.p0 as Float32Array;
    const am = (0.055 + Math.min(0.06, Math.abs(this.palo.v) * 0.006)) * (vivo || 0.5);
    const vt = this.dormido ? 2.4 : 6.2;
    for (let i = 0; i < pa.count; i++) {
      const x = p0[i * 3];
      const y = p0[i * 3 + 1];
      const k = Math.min(1, x / 0.45);
      const f = x * 8.5 - t * vt + y * 1.4;
      pa.setXYZ(i, x * 0.985, y + Math.sin(f * 0.8) * 0.018 * k, Math.sin(f) * am * k);
    }

    pa.needsUpdate = true;
    this.pano.geometry.computeVertexNormals();
    // pelotas
    for (const b of this.pel) {
      if (b.m.visible) {
        const s = b.l[0];
        if (!s) {
          b.m.visible = false;
          continue;
        }

        b.t += dt / s.dur;
        const k = Math.min(1, b.t);
        const an = this.v.copy(b.m.position);
        if (s.aro) {
          const a = Math.PI + k * TAU * 1.6;
          const r = s.aro * (1 - Math.max(0, k - 0.75) * 1.6);
          b.m.position.set(
            s.a.x + Math.cos(a) * r,
            Y0 + Math.min(0, (0.92 - k) * 0.4),
            s.a.z + Math.sin(a) * r
          );
        } else {
          b.m.position.lerpVectors(s.a, s.b, s.alto || (s.a.y > s.b.y + 0.3 && s.a.x !== s.b.x) ? k : k * k);
          b.m.position.y += 4 * s.alto * k * (1 - k);
        }

        const dx = b.m.position.x - an.x;
        const dz = b.m.position.z - an.z;
        const d = Math.hypot(dx, dz);
        if (d > 1e-4 && d < 1) {
          this.eje.set(dz / d, 0, -dx / d);
          b.m.quaternion.premultiply(this.qt.setFromAxisAngle(this.eje, (d / R) * 0.6));
        }

        if (b.t >= 1) {
          b.t = 0;
          b.l.shift();
          s.al?.();
          if (!b.l.length) {
            b.m.visible = false;
          }
        }
      }
    }

    this.zs.forEach((z, i) => {
      z.visible = this.dormido;
      if (!this.dormido) {
        return;
      }

      const k = (t * 0.33 + i / 3) % 1;
      const l = this.letras[5];
      z.position.set(l.x.x + 0.12 + k * 0.5 + Math.sin(k * 7) * 0.06, 0.3 + k * 1.5, -0.3);
      z.scale.setScalar(0.12 + k * 0.24);
      this.mz[i].opacity = Math.sin(k * Math.PI);
    });
    this.part.actualizar(dt);
    // sola también hace cosas: jugadas y gestos
    if (this.sale || this.dormido || this.quieto) {
      return;
    }

    if ((this.prox -= dt) <= 0) {
      this.prox = 6 + Math.random() * 6;
      this.jugar();
    }

    if (!this.golazo && (this.gesto -= dt) <= 0) {
      this.gesto = 3 + Math.random() * 5;
      const i = (Math.random() * 7) | 0;
      const q = Math.random();
      if (q < 0.3) {
        this.saltar(i, 0.8);
      } else if (q < 0.45) {
        this.ola(0.6);
      } else if (q < 0.6 && i < 6) {
        this.girar(i);
      } else if (q < 0.8) {
        this.letras[i].rz.v += 7;
      } else {
        this.letras.forEach((l, k) => {
          l.rx.v += Math.sin(k * 1.3) * 3;
        });
      }
    }
  }
}
