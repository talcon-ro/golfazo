import * as THREE from 'three';
import { normalesGolf } from './materiales';
import { azar } from './util';

/* ------------------------------------------------------------------
   Pelotas de otros deportes. A alguien se le mezclaron los bolsos en el
   vestuario, y en cada hoyo a cada jugador le puede tocar una. Es solo el aspecto: pesan, miden y ruedan igual que siempre.
   Se dibujan por código, punto por punto sobre la esfera, para que no se
   deformen en los polos. El borde brilla con el color del jugador.
   ------------------------------------------------------------------ */

type V = readonly [number, number, number];
/** Color (0 a 255) y altura de un punto de la esfera */
type Punto = [number, number, number, number];
interface Deporte { nombre: string; /** dibujo; sin esto, es del color del jugador */ pinta?: (x: number, y: number, z: number) => Punto; rug: number; brillo: number; golf?: boolean; /** no se tiñe del color del jugador: solo el borde */ pura?: boolean; relieve?: number; perla?: boolean }

const hex = (c: string): [number, number, number] => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) as [number, number, number], suave = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const mezcla = (a: readonly number[], b: readonly number[], k: number, h = 1): Punto => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, h];
const grano = (x: number, y: number, z: number, e: number) => { const q = Math.sin(Math.floor(x * e) * 127.1 + Math.floor(y * e) * 311.7 + Math.floor(z * e) * 74.7) * 43758.5453; return q - Math.floor(q); };

/** 12 pentágonos y 20 hexágonos: la pelota de gajos de toda la vida */
const FI = (1 + Math.sqrt(5)) / 2, uni = (v: number[]): V => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
const PENTA: V[] = [-1, 1].flatMap(a => [-1, 1].flatMap(b => [uni([0, a, b * FI]), uni([a, b * FI, 0]), uni([b * FI, 0, a])]));
const HEXA: V[] = [...[-1, 1].flatMap(a => [-1, 1].flatMap(b => [-1, 1].map(c => uni([a, b, c])))), ...[-1, 1].flatMap(a => [-1, 1].flatMap(b => [uni([0, a / FI, b * FI]), uni([a / FI, b * FI, 0]), uni([b * FI, 0, a / FI])]))];
/** Gajo que toca, si es pentágono y cuánto falta para la costura */
function gajo(x: number, y: number, z: number): { i: number; penta: boolean; d: number } {
  let a = -9, b = -9, i = 0; for (let k = 0; k < 32; k++) { const c = k < 12 ? PENTA[k] : HEXA[k - 12], v = (c[0] * x + c[1] * y + c[2] * z) / (k < 12 ? 1.0264 : 1); if (v > a) { b = a; a = v; i = k; } else if (v > b) b = v; } return { i, penta: i < 12, d: a - b };
}
const gajos = (pen: string, hx: (i: number) => string, cos: string, ancho = .022) => { const P = hex(pen), H = Array.from({ length: 20 }, (_, i) => hex(hx(i))), C = hex(cos); return (x: number, y: number, z: number): Punto => { const g = gajo(x, y, z), k = suave(ancho * .45, ancho, g.d); return mezcla(C, g.penta ? P : H[g.i - 12], k, .35 + .65 * k); }; };

/** La costura de las pelotas de tenis y de béisbol: una sola curva que da toda la vuelta */
const COSTURA: V[] = Array.from({ length: 220 }, (_, i) => { const t = i / 220 * Math.PI * 2; return uni([.72 * Math.cos(t) + .28 * Math.cos(3 * t), .72 * Math.sin(t) - .28 * Math.sin(3 * t), 2 * Math.sqrt(.72 * .28) * Math.sin(2 * t)]); });
const aCostura = (x: number, y: number, z: number): { d: number; i: number; lado: number } => { let m = -9, i = 0; for (let k = 0; k < 220; k += 4) { const c = COSTURA[k], v = c[0] * x + c[1] * y + c[2] * z; if (v > m) { m = v; i = k; } } for (let k = i - 3; k <= i + 3; k++) { const c = COSTURA[(k + 220) % 220], v = c[0] * x + c[1] * y + c[2] * z; if (v > m) { m = v; i = (k + 220) % 220; } } const a = COSTURA[i], b = COSTURA[(i + 1) % 220], n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; return { d: Math.acos(Math.min(1, m)), i, lado: Math.sign(n[0] * x + n[1] * y + n[2] * z) }; };
const felpa = (c: string, cos: string, sello?: string) => { const A = hex(c), C = hex(cos), S = sello ? hex(sello) : null; return (x: number, y: number, z: number): Punto => { const k = suave(.045, .075, aCostura(x, y, z).d), n = .93 + .1 * grano(x, y, z, 46), p = mezcla(C, [A[0] * n, A[1] * n, A[2] * n], k, .4 + .5 * k + .1 * n); if (S && z > .9) { const r = Math.hypot(x, y); if (r < .26 && r > .17 || r < .09) return [S[0], S[1], S[2], 1]; } return p; }; };
/** Puntadas en V a los dos lados de la costura */
const cosida = (c: string, hilo: string) => { const A = hex(c), H = hex(hilo), S = A.map(v => v * .82); return (x: number, y: number, z: number): Punto => { const q = aCostura(x, y, z), f = ((q.i / 220 * 54 + (q.d * 5) + 9) % 1), p = q.d > .02 && q.d < .125 && f < .46 ? 1 : 0; return p ? [H[0], H[1], H[2], .9] : mezcla(S, A, suave(.008, .026, q.d), .4 + .6 * suave(.008, .03, q.d)); }; };
/** Las cuatro líneas de la pelota de básquet */
const lineas = (x: number, y: number) => Math.min(Math.abs(y), Math.abs(x), Math.abs(Math.hypot(y * .82, x - Math.sign(x) * 1.06) - .62));
const estrella = (x: number, y: number, r: number) => { const a = Math.atan2(x, y), d = Math.hypot(x, y), s = Math.PI / 5, m = Math.abs(((a % (2 * s)) + 2 * s) % (2 * s) - s) / s; return d < r * (.42 + .58 * Math.pow(m, 1.6)); };

export const DEPORTES: Deporte[] = [
  { nombre: 'fútbol', pinta: gajos('#1b1d2a', () => '#fbfbff', '#8d92a6'), rug: .34, brillo: .6, relieve: 2 },
  { nombre: 'futsal', pinta: gajos('#1f3fd6', i => i % 5 ? '#ff7a1a' : '#fff3df', '#7a2c00', .028), rug: .42, brillo: .4, relieve: 2 },
  { nombre: 'básquet', pinta: (() => { const A = hex('#e8701c'), N = hex('#20150f'); return (x: number, y: number, z: number): Punto => { const n = .94 + .1 * grano(x, y, z, 38), k = suave(.024, .042, lineas(x, y)); return mezcla(N, [A[0] * n, A[1] * n, A[2] * n], k, .3 + .55 * k + .15 * n); }; })(), rug: .62, brillo: .15, relieve: 3 },
  { nombre: 'vóley', pinta: (() => { const C = [hex('#ffd21f'), hex('#f7f8ff'), hex('#1d4fd8')], S = hex('#4a5578'); return (x: number, y: number, z: number): Punto => { const a = Math.abs(x), b = Math.abs(y), c = Math.abs(z), m = Math.max(a, b, c); const [u, v, s] = m === a ? [Math.atan(y / a), Math.atan(z / a), x > 0 ? 0 : 1] : m === b ? [Math.atan(z / b), Math.atan(x / b), y > 0 ? 1 : 2] : [Math.atan(x / c), Math.atan(y / c), z > 0 ? 2 : 0], L = Math.PI / 4, f = (u + L) / (2 * L) * 3, i = Math.min(2, Math.max(0, f | 0)), borde = Math.min(L - Math.abs(v), L - Math.abs(u), Math.min(Math.abs(f - 1), Math.abs(f - 2)) * 2 * L / 3), k = suave(.012, .03, borde); return mezcla(S, C[(i === 1 ? 1 : i + s) % 3], k, .35 + .65 * k); }; })(), rug: .4, brillo: .45, relieve: 2 },
  { nombre: 'handball', pinta: gajos('#ffffff', i => ['#e3203a', '#2540c9', '#ffffff'][i % 3], '#262a40', .03), rug: .5, brillo: .3, relieve: 2.5 },
  { nombre: 'tenis', pinta: felpa('#d9f03a', '#fbfff0'), rug: .95, brillo: 0, relieve: 2 },
  { nombre: 'pádel', pinta: felpa('#a9e034', '#ffffff', '#1c4fd0'), rug: .95, brillo: 0, relieve: 2 },
  { nombre: 'squash', pinta: (x, y, z) => { const p = z > .6 && Math.min(Math.hypot(x - .2, y), Math.hypot(x + .2, y)) < .125 || z < -.6 && Math.min(Math.hypot(x - .2, y), Math.hypot(x + .2, y)) < .125, n = grano(x, y, z, 30) * 8; return p ? [255, 214, 20, 1] : [38 + n, 38 + n, 48 + n, .9]; }, rug: .7, brillo: .08 },
  { nombre: 'ping-pong', pinta: (x, y, z) => { const e = z > .5 && [-.3, 0, .3].some(q => estrella(x - q, y, .15)); return e ? [28, 52, 150, 1] : Math.abs(y) < .008 ? [236, 226, 206, 1] : [255, 249, 236, 1]; }, rug: .58, brillo: .1 },
  { nombre: 'golf', pinta: (x, y, z) => Math.abs(z) > .55 && Math.abs(y) < .035 && Math.abs(x) < .45 ? [226, 30, 52, 1] : [250, 250, 253, 1], rug: .24, brillo: 1, golf: true },
  { nombre: 'béisbol', pinta: cosida('#fbf8ee', '#d3172d'), rug: .6, brillo: .15, relieve: 3 },
  { nombre: 'sóftbol', pinta: cosida('#e6f72e', '#d3172d'), rug: .6, brillo: .15, relieve: 3 },
  { nombre: 'waterpolo', pinta: (() => { const A = hex('#ffcf14'), B = hex('#1766d6'), R = hex('#f0418c'), N = hex('#15233f'); return (x: number, y: number, z: number): Punto => { const g = Math.atan2(z, x) / Math.PI * 4 + 4 + y * .9, f = Math.abs(g % 1 - .5), i = Math.floor(g) % 8, polo = Math.abs(y) > .82, k = polo ? suave(.82, .845, Math.abs(y)) : Math.min(suave(.44, .41, f), suave(.82, .795, Math.abs(y))); return mezcla(N, polo ? A : i % 4 === 0 ? B : i % 4 === 2 ? R : A, k, .4 + .6 * k); }; })(), rug: .5, brillo: .3, relieve: 2 },
  // la bola 8: negra lustrada, con el número en un redondel blanco de los dos lados
  { nombre: 'pool, ¡la bola 8!', pura: true, rug: .08, brillo: 1, pinta: (x, y, z) => { const N = [14, 14, 18], B = [246, 244, 236], u = z > 0 ? x : -x, r = Math.hypot(u, y); if (Math.abs(z) < .3 || r > .6) return [14, 14, 18, 1]; const aro = (c: number, R: number, g: number) => Math.abs(Math.hypot(u * 1.08, y - c) - R) - g, d = Math.min(aro(.125, .098, .043), aro(-.115, .122, .046)); return mezcla(mezcla(B, N, suave(.012, -.012, d)), N, suave(.47, .495, r)); } },
  { nombre: 'gimnasia rítmica', rug: .1, brillo: 1, perla: true },
  { nombre: 'fitball', rug: .55, brillo: .35, relieve: 5, pinta: (x, y, z) => { const v = Math.abs(y), an = v < .86 ? Math.abs((v * 7) % 1 - .5) : .5, k = suave(.1, .2, an), n = v > .965 ? .35 : .82 + .18 * k; void x; void z; return [255 * n, 255 * n, 255 * n, k]; } }
];
/** Las que se pintan en grises y toman el color del jugador */
const TENIDAS = new Set(['fitball', 'gimnasia rítmica']);

/** En cada hoyo, a cada jugador le puede tocar una: una de cada tres veces. La semilla la pone quien arma la partida y viaja con la cancha, así en línea todos ven lo mismo */
export const PARTE = 1 / 3;
export const sorteo = (): number => 1 + Math.random() * 1e6 | 0;
/** Qué pelota usa el jugador i en el hoyo h, o ninguna. En un mismo hoyo no se repiten. Con la semilla en negativo les toca siempre a todos: sirve para probar */
export function pielDe(semilla: number, h: number, i: number): number | undefined {
  let q = Math.imul(Math.abs(semilla) ^ Math.imul(h + 1, 0x9e3779b1), 0x85ebca6b); q = Math.imul(q ^ q >>> 13, 0xc2b2ae35); const az = azar(((q ^ q >>> 16) >>> 0) % 2147483645 + 1), l = DEPORTES.map((_, k) => k); az(); for (let k = l.length - 1; k > 0; k--) { const q = az() * (k + 1) | 0; [l[k], l[q]] = [l[q], l[k]]; } let toca = 0; for (let k = 0; k <= i; k++) toca = az(); return semilla < 0 || toca < PARTE ? l[i % l.length] : undefined;
}

const hechas = new Map<number, { color: THREE.DataTexture; alto: THREE.DataTexture | null }>();
function texturas(k: number) {
  let t = hechas.get(k); if (t) return t; const D = DEPORTES[k], W = 512, H = 256, c = new Uint8Array(W * H * 4), h = new Uint8Array(W * H * 4);
  for (let j = 0; j < H; j++) { const te = (1 - (j + .5) / H) * Math.PI, st = Math.sin(te), y = Math.cos(te); for (let i = 0; i < W; i++) { const ph = (i + .5) / W * Math.PI * 2, p = D.pinta!(-Math.cos(ph) * st, y, Math.sin(ph) * st), o = (j * W + i) * 4; c[o] = Math.min(255, p[0]); c[o + 1] = Math.min(255, p[1]); c[o + 2] = Math.min(255, p[2]); h[o] = h[o + 1] = h[o + 2] = p[3] * 255; c[o + 3] = h[o + 3] = 255; } }
  const tx = (d: Uint8Array<ArrayBuffer>, srgb: boolean) => { const q = new THREE.DataTexture(d, W, H); q.wrapS = THREE.RepeatWrapping; q.magFilter = THREE.LinearFilter; q.minFilter = THREE.LinearMipmapLinearFilter; q.generateMipmaps = true; q.anisotropy = 4; if (srgb) q.colorSpace = THREE.SRGBColorSpace; q.needsUpdate = true; return q; };
  hechas.set(k, t = { color: tx(c, true), alto: D.relieve ? tx(h, false) : null }); return t;
}
/** Material de una pelota de otro deporte, con el borde del color de quien la usa */
export function matDeporte(k: number, color: THREE.Color): THREE.MeshPhysicalMaterial {
  const D = DEPORTES[k], t = D.pinta ? texturas(k) : null, m = new THREE.MeshPhysicalMaterial({ color: TENIDAS.has(D.nombre) ? color : '#ffffff', map: t?.color ?? null, roughness: D.rug, clearcoat: D.brillo, clearcoatRoughness: .18, emissive: D.pura ? '#000000' : color, emissiveIntensity: .1, envMapIntensity: 1.2 });
  if (D.golf) m.normalMap = normalesGolf(); if (t?.alto) { m.bumpMap = t.alto; m.bumpScale = D.relieve!; } if (D.perla) { m.iridescence = 1; m.iridescenceIOR = 1.7; m.metalness = .25; m.envMapIntensity = 2; }
  m.onBeforeCompile = s => { s.uniforms.cBorde = { value: color.clone().multiplyScalar(1.25) }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 cBorde;').replace('#include <opaque_fragment>', 'float bor = smoothstep( .5, .86, 1. - abs( dot( normalize( vNormal ), normalize( vViewPosition ) ) ) ); outgoingLight = mix( outgoingLight, cBorde, bor * .92 );\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'deporte'; return m;
}
