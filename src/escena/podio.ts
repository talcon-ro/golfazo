import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { V3 } from '../tipos';
import { normalesGolf } from './materiales';
import { Publico, Serpentina } from './personajes';
import { COLORES, type Tema } from './temas';
import { azar, clamp, cil, cono, fundir, matColor, soltar, TAU, type Pieza } from './util';

export interface Puesto3D { i: number; color: number; puesto: number }
interface Muneco { i: number; g: THREE.Group; r: number; x: number; z: number; piso: number; entra: number; cayo: boolean; f: number; alto: number; puesto: number; abajo: boolean }
const METAL = ['#f0b323', '#aeb8cc', '#c9753a'], ALTO = [1.95, 1.3, .85];

/** Frente de un cajón: el número entra entero aunque el cajón sea bajo */
function numero(n: number, c: string, prop: number): THREE.CanvasTexture {
  const k = document.createElement('canvas'), H = Math.round(256 * prop), T = Math.min(170, H * .94); k.width = 256; k.height = H; const x = k.getContext('2d')!; x.fillStyle = c; x.fillRect(0, 0, 256, H); x.fillStyle = 'rgba(0,0,0,.16)'; for (const [a, b] of [[0, 0], [2, 0], [5, 1], [6, 3], [0, 5], [7, 7], [2, 7], [4, 6], [7, 5]]) x.fillRect(a * 32, b * 32, 32, 32);
  x.font = `900 ${T}px Bungee, Rubik, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = T * .15; x.strokeStyle = '#1b1430'; x.strokeText(String(n), 128, H / 2 + T * .06); x.fillStyle = '#ffffff'; x.fillText(String(n), 128, H / 2 + T * .06); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** Carita: ojos y boca pegados al frente (+z) de una esfera de radio 1 */
const carita = (feliz: boolean) => fundir([...[-1, 1].flatMap(s => [{ g: new THREE.SphereGeometry(.24, 18, 14), c: '#f4f5fa', p: [s * .34, .22, .84] as [number, number, number], s: [1, 1.15, .55] as [number, number, number] }, { g: new THREE.SphereGeometry(.12, 14, 10), c: '#17131f', p: [s * .32, .24, .97] as [number, number, number], s: [1, 1.2, .5] as [number, number, number] }]),
  feliz ? { g: new THREE.SphereGeometry(.26, 20, 10, 0, TAU, Math.PI / 2, Math.PI / 2), c: '#5b1022', p: [0, -.14, .87], s: [1.15, 1, .5] } : { g: new THREE.TorusGeometry(.17, .045, 8, 18, Math.PI), c: '#17131f', p: [0, -.3, .93] } as Pieza], true);
const corona = () => { const l: Pieza[] = [{ g: cil(.62, .56, .3, 24), c: '#f0b323', p: [0, 0, 0] }, { g: cil(.65, .65, .08, 24), c: '#d08c12', p: [0, -.13, 0] }]; for (let i = 0; i < 6; i++) { const a = i * TAU / 6, p = [Math.sin(a) * .5, .32, Math.cos(a) * .5] as [number, number, number]; l.push({ g: cono(.17, .4, 10), c: '#f0b323', p }, { g: new THREE.SphereGeometry(.085, 12, 8), c: ['#ff3d5e', '#2f8cff', '#22c96a'][i % 3], p: [p[0], .54, p[2]] }); } return fundir(l, true); };

/** La ceremonia: tres cajones con las pelotas arriba, el resto abajo, público y Serpentina */
export class Podio3D {
  g = new THREE.Group(); t = 0; private m: Muneco[] = []; private pub: Publico; private serp: Serpentina; private lluvia = 0; private rafaga = 3.4;
  constructor(l: Puesto3D[], private tema: Tema, semilla: number, private alCaer: (puesto: number, p: V3) => void) {
    const az = azar(semilla * 71 + 3), torre = (x: number, z: number, w: number, d: number, y: number, c: string, c2: string) => { const a = new THREE.Mesh(new RoundedBoxGeometry(w, 40, d, 2, .1), new THREE.MeshStandardMaterial({ color: c, roughness: .55 })), b = new THREE.Mesh(new RoundedBoxGeometry(w - .5, .12, d - .5, 2, .05), new THREE.MeshStandardMaterial({ color: c2, roughness: .5 })); a.position.set(x, y - 20.02, z); b.position.set(x, y, z); a.receiveShadow = b.receiveShadow = a.castShadow = true; this.g.add(a, b); };
    torre(0, 0, 14, 8.4, 0, tema.pared, tema.piso); const lug: V3[] = []; for (const [x, z, y, w] of [[-9.6, -3.4, -.6, 3], [9.6, -3.6, .2, 3], [-6.2, -8, 1.4, 3.4], [6.4, -8.4, .8, 3.4], [0, -10, 2.2, 3.6]]) { const c = tema.mono[(az() * 3) | 0]; torre(x, z, w, w, y, c, c); lug.push({ x, y: y + .06, z }); }
    // cubos sueltos en el frente de la torre, como en las canchas
    const cubos: Pieza[] = []; for (let i = 0; i < 13; i++) { const e = .5 + az() * .9; cubos.push({ g: new RoundedBoxGeometry(e, e, e, 2, .05), c: new THREE.Color(tema.pared).lerp(new THREE.Color('#ffffff'), az() * .22), p: [-6.4 + az() * 12.8, -1.2 - az() * 6, 4.2 + (az() - .5) * .3] }); } const cu = new THREE.Mesh(fundir(cubos, true), matColor()); cu.castShadow = cu.receiveShadow = true; this.g.add(cu);
    this.pub = new Publico(lug, semilla); this.pub.reaccionar('festejo', 1e6); this.serp = new Serpentina({ x: 0, y: -4.5, z: -17 }, 15, 6, tema.bicho); this.g.add(this.pub.g, this.serp.g);
    const esf = new THREE.SphereGeometry(1, 48, 32), X = [0, -2.55, 2.55]; l.forEach((q, k) => {
      const enCajon = k < 3, r = enCajon ? [.72, .64, .6][k] : .38, h = enCajon ? ALTO[q.puesto - 1] : 0; let x = X[k], z = 0; if (!enCajon) { x = (k - 3 - (l.length - 4) / 2) * 1.32; z = 3.05; }   // el resto, en fila adelante
      if (enCajon) { const c = METAL[q.puesto - 1], tx = numero(q.puesto, c, h / 2.4), lado = new THREE.MeshStandardMaterial({ color: c, roughness: .38, metalness: .12 }), f = new THREE.Mesh(new THREE.BoxGeometry(2.4, h, 2.3), [lado, lado, lado, lado, new THREE.MeshStandardMaterial({ map: tx, roughness: .4 }), lado]); const tapa = new THREE.Mesh(new RoundedBoxGeometry(2.56, .14, 2.46, 2, .05), new THREE.MeshStandardMaterial({ color: new THREE.Color(c).lerp(new THREE.Color('#ffffff'), .22), roughness: .4 })); f.position.set(x, h / 2 + .06, 0); tapa.position.set(x, h + .1, 0); for (const o of [f, tapa]) { o.castShadow = o.receiveShadow = true; this.g.add(o); } }
      const c = new THREE.Color(COLORES[q.color][1]), g = new THREE.Group(), b = new THREE.Mesh(esf, new THREE.MeshPhysicalMaterial({ color: c, roughness: .32, clearcoat: .6, clearcoatRoughness: .2, normalMap: normalesGolf(), emissive: c, emissiveIntensity: .08 })), ca = new THREE.Mesh(carita(enCajon), matColor({ roughness: .3 })); b.castShadow = true; g.add(b, ca); if (q.puesto === 1) { const co = new THREE.Mesh(corona(), matColor({ roughness: .28, metalness: .2 })); co.position.y = 1.05; co.rotation.z = -.12; co.castShadow = true; g.add(co); } g.scale.setScalar(r); g.position.set(x, 30, z); this.g.add(g);
      this.m.push({ i: q.i, g, r, x, z, piso: (enCajon ? h + .17 : .06) + r, entra: enCajon ? [2.5, 1.5, .6][k] * (l.length > 1 ? 1 : .3) : .2 + k * .12, cayo: false, f: az() * 9, alto: r * (q.puesto === 1 ? 2.05 : 1.25), puesto: q.puesto, abajo: !enCajon });
    });
  }
  /** Punto arriba de la cabeza de cada jugador, para su cartel. Vacío mientras no apareció */
  cabezas(): { i: number; p: V3; abajo: boolean }[] { return this.m.filter(m => m.cayo).map(m => ({ i: m.i, abajo: m.abajo, p: m.abajo ? { x: m.x, y: 0, z: m.z + .45 } : { x: m.x, y: m.piso + m.alto + .12, z: m.z } })); }
  actualizar(dt: number, reloj: number, confeti: (p: V3, n: number, lluvia: boolean) => void) {
    this.t += dt; for (const m of this.m) {
      const t = this.t - m.entra; if (t < 0) { m.g.visible = false; continue; } m.g.visible = true;
      // cae de arriba, rebota, y después festeja a saltos; cada tanto da una vuelta entera
      let y = 0, gira = 0, sq = 1; const T = .55; if (t < T) y = 7 * (1 - (t / T) ** 2); else { if (!m.cayo) { m.cayo = true; this.alCaer(m.puesto, { x: m.x, y: m.piso - m.r, z: m.z }); } const e = t - T, vivo = !m.abajo, per = vivo ? .62 + m.puesto * .05 : 1.1, k = e / per, u = k % 1, amp = (vivo ? .95 - Math.min(3, m.puesto) * .14 : .22) * clamp(e * .9 + .35, 0, 1); y = 4 * u * (1 - u) * amp; sq = 1 + (u < .12 ? -(.12 - u) * 1.6 : u > .9 ? -(u - .9) * 1.1 : .06); const v = Math.floor(k); if (vivo && v % 4 === 3) gira = u * u * (3 - 2 * u) * TAU; }
      m.g.position.set(m.x, m.piso + y - (1 - sq) * m.r, m.z); m.g.rotation.set(0, gira + Math.sin(this.t * 1.7 + m.f) * .28, Math.sin(this.t * 3.1 + m.f) * .1); m.g.scale.set(m.r * (2 - sq), m.r * sq, m.r * (2 - sq));
    }
    if ((this.lluvia -= dt) <= 0) { this.lluvia = .09; confeti({ x: (Math.random() - .5) * 13, y: 7.4 + Math.random(), z: -2.5 + Math.random() * 5.5 }, 2, true); } if ((this.rafaga -= dt) <= 0) { this.rafaga = 2.2 + Math.random() * 1.6; confeti({ x: Math.random() < .5 ? -4.6 : 4.6, y: .3, z: .8 }, 46, false); }
    this.pub.actualizar(dt, reloj, { x: 0, y: 1.5, z: 0 }); this.serp.actualizar(dt, reloj);
  }
  /** Cámara de frente con un vaivén lento. libre: fracción de pantalla que no tapa la tabla, y para qué lado se corre */
  camara(c: THREE.PerspectiveCamera, w: number, h: number, libre: { x: number; y: number }) {
    const tv = Math.tan(c.fov * Math.PI / 360), ent = 1 - Math.pow(1 - clamp(this.t / 3.2, 0, 1), 3), d = Math.max(2.95 / (tv * (1 - libre.y)), 4.75 / (tv * (w / h) * (1 - libre.x))) + 1.4 + (1 - ent) * 9, a = Math.sin(this.t * .22) * .24 + (1 - ent) * .9, e = .2 + (1 - ent) * .35;
    c.aspect = w / h; c.setViewOffset(w, h, w * libre.x / 2, h * libre.y / 2, w, h); c.position.set(Math.sin(a) * Math.cos(e) * d, 1.75 + Math.sin(e) * d, Math.cos(a) * Math.cos(e) * d); c.up.set(0, 1, 0); c.lookAt(0, 1.55, 0); c.updateMatrixWorld();
  }
  soltar() { this.pub.soltar(); this.serp.soltar(); this.g.traverse(o => { const m = (o as THREE.Mesh).material; if (Array.isArray(m)) for (const k of m) (k as THREE.MeshStandardMaterial).map?.dispose(); }); soltar(this.g); void this.tema; }
}
