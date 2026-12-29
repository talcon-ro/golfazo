import * as THREE from 'three';
import { M, type Mundo } from '../mundo';
import { TEMAS, COLOR_PORTAL, type Tema } from './temas';
import { azar, bola, caja, cil, fundir, geo, matColor, soltar, TAU, type Pieza } from './util';
import type { IdCancha, V3 } from '../tipos';

const damero = () => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!;
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#e6ebe2'; x.fillRect(0, 0, 64, 64); x.fillRect(64, 64, 64, 64);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const signo = () => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!;
  x.fillStyle = '#ffb20f'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#ffd34d'; x.fillRect(12, 12, 104, 104); x.fillStyle = '#ffffff'; x.strokeStyle = '#b45f00'; x.lineWidth = 12; x.lineJoin = 'round';
  x.font = '700 92px Rubik, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeText('?', 64, 70); x.fillText('?', 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

/** Islote decorativo de roca con pasto arriba (centro en el origen, pasto en y = 0) */
export function islote(r: number, alto: number, t: Tema, semilla: number): THREE.BufferGeometry {
  const az = azar(semilla), n = 11, pos: number[] = [], col: number[] = [], C = (c: string, k = 0) => new THREE.Color(c).offsetHSL(0, 0, k);
  const anillo = (q: number, y: number, ru: number) => Array.from({ length: n }, (_, i) => { const a = i * TAU / n, k = q * (1 + (az() - .5) * ru); return [Math.cos(a) * k, y + (az() - .5) * ru * .5, Math.sin(a) * k]; });
  const tri = (a: number[], b: number[], c: number[], k: THREE.Color) => { pos.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) col.push(k.r, k.g, k.b); };
  const an = [anillo(r, 0, .16).map(p => [p[0], 0, p[2]]), anillo(r * 1.03, -.35, .12), anillo(r * .82, -alto * .35, .3), anillo(r * .42, -alto * .72, .4)], punta = [0, -alto, 0];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n; tri([0, .06, 0], an[0][j], an[0][i], C(t.pasto[i % 2]));
    for (let k = 0; k < 3; k++) { const c = k === 0 ? C(t.pasto[0], -.07) : C(t.roca[k > 1 ? 1 : 0], (az() - .5) * .07); tri(an[k][i], an[k][j], an[k + 1][i], c); tri(an[k][j], an[k + 1][j], an[k + 1][i], c); }
    tri(an[3][i], an[3][j], punta, C(t.roca[1], (az() - .5) * .06));
  }
  return geo(pos, col);
}

const geoBumper = (color: string) => fundir([
  { g: cil(M.R_BUMPER + .1, M.R_BUMPER + .14, .12, 18), c: '#3a2440', p: [0, .06, 0] }, { g: cil(M.R_BUMPER * .8, M.R_BUMPER * .8, .5, 18), c: '#ffffff', p: [0, .36, 0] },
  { g: cil(M.R_BUMPER, M.R_BUMPER, .2, 18), c: color, p: [0, .36, 0] }, { g: cil(M.R_BUMPER * .84, M.R_BUMPER, .16, 18), c: color, p: [0, .69, 0] }, { g: cil(M.R_BUMPER * .5, M.R_BUMPER * .56, .08, 18), c: '#ffffff', p: [0, .8, 0] }, { g: cil(M.R_BUMPER * .26, M.R_BUMPER * .3, .08, 10), c: color, p: [0, .86, 0] }]);

interface Pulso { o: THREE.Object3D; v: number }

/** Todo lo que se ve de un hoyo */
export class Isla {
  g = new THREE.Group(); tema: Tema; piso: THREE.Mesh;
  private aspas: { o: THREE.Object3D; w: number; f: number }[] = [];
  private helices: THREE.Object3D[] = [];
  private bloques: { o: THREE.Mesh; esc: number }[] = [];
  private pulsos: Pulso[] = []; bumpers: Pulso[] = []; private tramp: Pulso[] = [];
  private matPared: THREE.MeshLambertMaterial; private uMoco = { value: 0 }; private uT = { value: 0 };
  private banderas: { m: THREE.Mesh; base: Float32Array; g: THREE.Group; alto: number }[] = [];
  private viento?: { m: THREE.InstancedMesh; d: { f: number; u: number; w: number; y: number; v: number }[] };
  private nPropios = 0; private tmp = new THREE.Object3D();

  constructor(public m: Mundo, id: IdCancha, semilla: number) {
    const t = this.tema = TEMAS[id], az = azar(semilla * 97 + 13); this.uMoco.value = 0;
    // --- piso, con el agujero real recortado ---
    const pos: number[] = [], uv: number[] = [];
    for (const p of m.polis) {
      const dentro = m.hoyos.filter(h => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i].z > h.z) !== (p[j].z > h.z) && h.x < (p[j].x - p[i].x) * (h.z - p[i].z) / (p[j].z - p[i].z) + p[i].x) d = !d; return d && Math.abs(p[0].y - h.y) < .05; });
      const a = p.map(q => new THREE.Vector2(q.x, -q.z)), agu = dentro.map(h => Array.from({ length: 28 }, (_, i) => new THREE.Vector2(h.x + Math.cos(-i * TAU / 28) * M.RH, -h.z + Math.sin(-i * TAU / 28) * M.RH)));
      const todos = [...a, ...agu.flat()], y = (i: number) => i < p.length ? p[i].y : dentro[0].y;
      for (const f of THREE.ShapeUtils.triangulateShape(a, agu)) {
        const [i, j, k] = f, up = (todos[j].x - todos[i].x) * (todos[k].y - todos[i].y) - (todos[j].y - todos[i].y) * (todos[k].x - todos[i].x) > 0;
        for (const q of up ? [i, j, k] : [i, k, j]) { pos.push(todos[q].x, y(q), -todos[q].y); uv.push(todos[q].x / 4, todos[q].y / 4); }
      }
    }
    const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gp.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gp.computeVertexNormals();
    this.piso = this.malla(gp, new THREE.MeshLambertMaterial({ color: t.piso, map: damero() }), false);
    const lado = new THREE.Color(t.piso).offsetHSL(0, 0, -.2);
    if (m.costados.length) this.malla(geo(m.costados, m.costados.map((_, i) => [lado.r, lado.g, lado.b][i % 3])), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), false);

    // --- paredes, muros y obstáculos: una sola malla con el moco animado en el shader ---
    this.matPared = matColor();
    this.matPared.onBeforeCompile = s => {
      s.uniforms.uMoco = this.uMoco; s.uniforms.uT = this.uT;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMun; uniform float uMoco, uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMun = position; transformed += normal * uMoco * (.05 + .035 * sin(uT * 3. + position.x * 3.1 + position.z * 2.3));');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMun; uniform float uMoco, uT;').replace('#include <color_fragment>', `#include <color_fragment>
        float o = sin(vMun.x * 5. + uT * 1.4) * sin(vMun.z * 5. - uT * 1.1) + .5 * sin((vMun.x + vMun.z) * 9. + vMun.y * 14. - uT * 3.);
        vec3 mc = mix(vec3(.13, .5, .05), vec3(.5, .92, .16), smoothstep(-.7, .9, o)); mc += vec3(.35) * smoothstep(.93, 1.2, o);
        diffuseColor.rgb = mix(diffuseColor.rgb, mc, uMoco);`);
    };
    const wp: number[] = [], wc: number[] = [], cT = new THREE.Color(t.pared), cL = new THREE.Color(t.paredLado);
    const quad = (a: number[], b: number[], c: number[], d: number[], k: THREE.Color) => { wp.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < 6; i++) wc.push(k.r, k.g, k.b); };
    for (const w of m.paredes) {
      const n = w.ix.length, H = M.ALTO_PARED, P = (i: number, o: boolean, y: number) => [o ? w.ox[i] : w.ix[i], w.y[i] + y, o ? w.oz[i] : w.iz[i]];
      for (let i = 0; i < (w.cerrada ? n : n - 1); i++) { const j = (i + 1) % n; quad(P(j, false, -.05), P(i, false, -.05), P(i, false, H), P(j, false, H), cL); quad(P(i, false, H), P(i, true, H), P(j, true, H), P(j, false, H), cT); quad(P(i, true, -.55), P(j, true, -.55), P(j, true, H), P(i, true, H), cL); }
      if (!w.cerrada) { quad(P(0, false, -.55), P(0, true, -.55), P(0, true, H), P(0, false, H), cL); const e = n - 1; quad(P(e, true, -.55), P(e, false, -.55), P(e, false, H), P(e, true, H), cL); }
    }
    for (const c of m.cajas) {
      const top = c.muro ? cT : new THREE.Color(t.obst), l = c.muro ? cL : top.clone().offsetHSL(0, 0, -.14), y = c.y + c.h, e = c.esq;
      for (let i = 0; i < 4; i++) { const a = e[i], b = e[(i + 1) % 4]; quad([a[0], c.y - .05, a[1]], [b[0], c.y - .05, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], l); }
      quad([e[0][0], y, e[0][1]], [e[1][0], y, e[1][1]], [e[2][0], y, e[2][1]], [e[3][0], y, e[3][1]], top);
      if (!c.muro) { const q = e.map(v => [c.x + (v[0] - c.x) * .62, y + .012, c.z + (v[1] - c.z) * .62]); quad(q[0], q[1], q[2], q[3], new THREE.Color('#ffffff')); }
    }
    this.malla(geo(wp, wc), this.matPared, true);
    this.terreno(t); this.mecanismos(t); this.copas(t); this.decorar(t, az);
  }
  private malla(g: THREE.BufferGeometry, mat: THREE.Material, sombra: boolean, donde: THREE.Object3D = this.g) { const o = new THREE.Mesh(g, mat); o.castShadow = sombra; o.receiveShadow = true; donde.add(o); return o; }

  private terreno(t: Tema) {
    const T = this.m.terreno, { nx, nz } = T, ok = (i: number, j: number) => i >= 0 && j >= 0 && i < nx && j < nz && !Number.isNaN(T.y[j * nx + i]);
    // saca las puntas sueltas del borde para que la costa quede redondeada
    for (let v = 0; v < 3; v++) { const fuera: number[] = []; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (ok(i, j) && T.d[j * nx + i] > .5) { let q = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if ((a || b) && ok(i + a, j + b)) q++; if (q < 5) fuera.push(j * nx + i); } for (const k of fuera) T.y[k] = NaN; }
    // cuánto falta hasta el borde: define el grosor de la roca
    const e = new Float32Array(nx * nz).fill(99); let cola: number[] = [];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (ok(i, j) && !(ok(i - 1, j) && ok(i + 1, j) && ok(i, j - 1) && ok(i, j + 1))) { e[j * nx + i] = 0; cola.push(j * nx + i); }
    while (cola.length) { const s: number[] = []; for (const k of cola) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = k % nx + a, j = (k / nx | 0) + b; if (ok(i, j) && e[j * nx + i] > e[k] + 1) { e[j * nx + i] = e[k] + 1; s.push(j * nx + i); } } cola = s; }
    const az = azar(nx * 131 + nz), ru = Float32Array.from({ length: nx * nz }, az), pos: number[] = [], col: number[] = [], C = new THREE.Color();
    const V = (k: number, ab: boolean) => { const i = k % nx, j = k / nx | 0, x = T.x0 + (i + (ru[k] - .5) * .5) * T.paso, z = T.z0 + (j + (ru[(k * 7 + 3) % ru.length] - .5) * .5) * T.paso; return ab ? [x, T.y[k] - .45 - Math.pow(e[k], 1.15) * .72 - ru[k] * .7, z] : [x, T.y[k], z]; };
    const tri = (a: number[], b: number[], c: number[], q: string, k: number) => { C.set(q).offsetHSL(0, 0, k); pos.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) col.push(C.r, C.g, C.b); };
    const lados = new Map<string, [number, number]>();
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i, b = a + 1, c = a + nx + 1, d = a + nx;
      for (const [p, q, r] of [[a, c, b], [a, d, c]]) {
        if ([p, q, r].some(k => Number.isNaN(T.y[k]))) continue;
        tri(V(p, false), V(q, false), V(r, false), t.pasto[ru[(p * 5 + 1) % ru.length] > .5 ? 1 : 0], (ru[p] - .5) * .025);
        const pr = (e[p] + e[q] + e[r]) / 3; tri(V(p, true), V(r, true), V(q, true), t.roca[pr > 2 ? 1 : 0], (ru[q] - .5) * .07);
        for (const [x, y] of [[p, q], [q, r], [r, p]]) { const inv = `${y},${x}`; if (lados.has(inv)) lados.delete(inv); else lados.set(`${x},${y}`, [x, y]); }
      }
    }
    for (const [p, q] of lados.values()) { const a = V(p, false), b = V(q, false), c = V(q, true), d = V(p, true), m1 = [a[0], a[1] - .18, a[2]], m2 = [b[0], b[1] - .18, b[2]]; tri(a, m1, b, t.pasto[0], -.08); tri(b, m1, m2, t.pasto[0], -.08); tri(m1, d, m2, t.roca[0], (ru[p] - .5) * .06); tri(m2, d, c, t.roca[0], (ru[q] - .5) * .06); }
    const mat = matColor(); mat.side = THREE.DoubleSide; this.malla(geo(pos, col), mat, true);
  }

  private mecanismos(t: Tema) {
    const m = this.m, mc = matColor();
    for (const b of m.bumpers) this.ponerBumper(b, '#ff3f5e', false);
    this.nPropios = m.bumpers.length;
    for (const s of m.trampolines) {
      const g = new THREE.Group(); g.position.set(s.x, s.y, s.z); g.rotation.y = Math.atan2(-(s.destino.z - s.z), s.destino.x - s.x);
      this.malla(fundir([{ g: cil(.74, .8, .06, 20), c: '#2b2f4a', p: [0, .03, 0] }]), mc, false, g);
      const l: Pieza[] = [{ g: cil(M.R_TRAMPOLIN, M.R_TRAMPOLIN, .07, 20), c: '#ff3f7a', p: [0, .1, 0] }, { g: cil(M.R_TRAMPOLIN * .84, M.R_TRAMPOLIN * .84, .03, 20), c: '#ffffff', p: [0, .145, 0] }];
      for (const k of [-.24, .06]) for (const s2 of [1, -1]) l.push({ g: caja(.38, .03, .11), c: '#ff3f7a', p: [k + .06, .17, s2 * .12], r: [0, s2 * .72, 0] });
      const tapa = this.malla(fundir(l), mc, true, g), res = this.malla(fundir([0, 1, 2].map(i => ({ g: new THREE.TorusGeometry(.42, .05, 5, 14), c: '#c8cfe6', p: [0, -.12 - i * .17, 0] as [number, number, number], r: [Math.PI / 2, 0, 0] as [number, number, number] }))), mc, false, tapa); res.visible = false;
      this.g.add(g); this.tramp.push({ o: tapa, v: 0 });
    }
    const dv: { f: number; u: number; w: number; y: number; v: number }[] = [];
    m.ventiladores.forEach((f, i) => {
      const g = new THREE.Group(); g.position.set(f.x, f.y, f.z); g.rotation.y = Math.atan2(-f.dz, f.dx); const R = Math.min(1.25, f.ancho * .36);
      this.malla(fundir([{ g: new THREE.TorusGeometry(R, .15, 7, 20), c: '#ff5d4a', p: [0, R + .25, 0], r: [0, Math.PI / 2, 0] }, { g: cil(.12, .16, R + .6, 7), c: '#3a4468', p: [-.28, R / 2, 0] }, { g: caja(.9, .2, 1.3), c: '#3a4468', p: [-.2, -.25, 0] }, { g: cil(.24, .24, .5, 10), c: '#3a4468', p: [-.2, R + .25, 0], r: [0, 0, Math.PI / 2] }]), mc, true, g);
      const h = this.malla(fundir([...[0, 1, 2, 3].map(k => ({ g: caja(.07, R * .84, .42), c: k % 2 ? '#ffffff' : '#ffe08a', p: [0, Math.cos(k * TAU / 4) * R * .48, Math.sin(k * TAU / 4) * R * .48] as [number, number, number], r: [k * TAU / 4, .45, 0] as [number, number, number] })), { g: bola(.2), c: '#ff5d4a', p: [.06, 0, 0] }]), mc, true, g); h.position.y = R + .25;
      this.g.add(g); this.helices.push(h); const n = Math.round(f.largo * f.ancho * .75); for (let k = 0; k < n; k++) dv.push({ f: i, u: Math.random(), w: (Math.random() - .5) * f.ancho * .92, y: .25 + Math.random() * 1.1, v: .7 + Math.random() * .6 });
    });
    if (dv.length) { const im = new THREE.InstancedMesh(caja(1, .035, .035), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .75, depthWrite: false }), dv.length); im.frustumCulled = false; this.g.add(im); this.viento = { m: im, d: dv }; }
    for (const a of m.aspas) {
      const g = new THREE.Group(); g.position.set(a.x, a.y, a.z); const l: Pieza[] = [{ g: cil(M.R_EJE, M.R_EJE + .06, .62, 12), c: '#ffcf45', p: [0, .31, 0] }, { g: cil(.16, .24, .2, 10), c: '#ffffff', p: [0, .7, 0] }];
      const seg = Math.max(3, Math.round(a.largo / .55));
      for (let i = 0; i < a.n; i++) { const q = i * TAU / a.n; for (let k = 0; k < seg; k++) { const r = (k + .5) / seg * a.largo; l.push({ g: caja(a.largo / seg, M.R_ASPA * 2, M.R_ASPA * 1.9), c: k % 2 ? '#ffffff' : '#ff4a3d', p: [Math.cos(q) * r, M.ALTO_ASPA, -Math.sin(q) * r], r: [0, q, 0] }); } l.push({ g: bola(M.R_ASPA * 1.25), c: '#ffcf45', p: [Math.cos(q) * a.largo, M.ALTO_ASPA, -Math.sin(q) * a.largo] }); }
      this.malla(fundir(l), mc, true, g); this.g.add(g); this.aspas.push({ o: g, w: a.w, f: a.fase });
    }
    for (const p of m.portales) {
      const g = new THREE.Group(), c = COLOR_PORTAL[p.color]; g.position.set(p.x, p.y, p.z); g.rotation.y = Math.atan2(-p.dz, p.dx);
      const l: Pieza[] = [{ g: new THREE.TorusGeometry(.72, .13, 7, 22), c, p: [0, .74, 0], r: [0, Math.PI / 2, 0] }, { g: caja(.5, .14, 1.1), c: '#ffffff', p: [0, .02, 0] }];
      for (let i = 0; i <= p.color; i++) { const a = Math.PI / 2 + (i - p.color / 2) * .34; l.push({ g: bola(.1, 0), c: '#ffffff', p: [0, .74 + Math.sin(a) * .88, Math.cos(a) * .88] }); }
      this.malla(fundir(l), mc, true, g);
      const s = new THREE.Mesh(new THREE.CircleGeometry(.66, 28), new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: this.uT, c: { value: new THREE.Color(c) } }, vertexShader: 'varying vec2 u; void main(){ u = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; uniform float t; uniform vec3 c; void main(){ float r = length(u) * 2., a = atan(u.y, u.x); float s = sin(a * 3. + r * 9. - t * 5.); vec3 k = mix(c * .35, c, smoothstep(-.3, .6, s)); k = mix(k, vec3(1.), smoothstep(.75, 1., s) * .7 + smoothstep(.35, 0., r)); gl_FragColor = vec4(k, 1.);\n#include <colorspace_fragment>\n }' }));
      s.rotation.y = Math.PI / 2; s.position.y = .74; g.add(s); this.g.add(g); this.pulsos.push({ o: g, v: 0 });
    }
    const mq = new THREE.MeshLambertMaterial({ map: signo(), emissive: '#ff9d00', emissiveIntensity: .18 });
    for (const b of m.bloques) { const o = new THREE.Mesh(caja(.56, .56, .56), mq); o.position.set(b.x, b.y + .62, b.z); o.castShadow = true; this.g.add(o); this.bloques.push({ o, esc: 1 }); }
    void t;
  }
  ponerBumper(b: V3, color: string, extra = true) { const o = new THREE.Group(); o.position.set(b.x, b.y, b.z); this.malla(geoBumper(color), matColor(), true, o); this.g.add(o); this.bumpers.push({ o, v: extra ? 1.6 : 0 }); }

  private copas(t: Tema) {
    for (const h of this.m.hoyos) {
      const g = new THREE.Group(); g.position.set(h.x, h.y, h.z);
      const pared = new THREE.Mesh(new THREE.CylinderGeometry(M.RH, M.RH, M.PROF, 28, 1, true), new THREE.MeshBasicMaterial({ color: '#2a2233', side: THREE.BackSide })); pared.position.y = -M.PROF / 2; g.add(pared);
      const f = new THREE.Mesh(new THREE.CircleGeometry(M.RH, 28), new THREE.MeshBasicMaterial({ color: '#120d18' })); f.rotation.x = -Math.PI / 2; f.position.y = -M.PROF; g.add(f);
      const ar = new THREE.Mesh(new THREE.RingGeometry(M.RH, M.RH + .09, 28), new THREE.MeshBasicMaterial({ color: '#ffffff' })); ar.rotation.x = -Math.PI / 2; ar.position.y = .012; g.add(ar);
      const ban = new THREE.Group(); this.malla(fundir([{ g: cil(.045, .045, 2.7, 8), c: '#ffffff', p: [0, 1.35 - M.PROF, 0] }, { g: bola(.09), c: '#ffcf45', p: [0, 2.72 - M.PROF, 0] }]), matColor(), true, ban);
      const tela = new THREE.PlaneGeometry(1, .62, 6, 1), p = tela.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5; p.setXYZ(i, u, p.getY(i) * (1 - u * .72), 0); }
      const mt = this.malla(tela, new THREE.MeshLambertMaterial({ color: t.obst, side: THREE.DoubleSide, flatShading: true }), true, ban); mt.position.set(.04, 1.7, 0); g.add(ban); this.g.add(g);
      this.banderas.push({ m: mt, base: (p.array as Float32Array).slice(), g: ban, alto: 0 });
    }
  }

  /** Vegetación y adornos sobre el pasto, instanciados */
  private decorar(t: Tema, az: () => number) {
    const T = this.m.terreno, sitios: [number, number, number][] = [], vent = this.m.ventiladores;
    for (let k = 0; k < T.y.length; k++) { if (Number.isNaN(T.y[k]) || T.d[k] < 1.05) continue; const x = T.x0 + k % T.nx * T.paso, z = T.z0 + (k / T.nx | 0) * T.paso; if (Math.hypot(x - this.m.salida.x, z - this.m.salida.z) < 5.5 || vent.some(f => Math.hypot(f.x - x, f.z - z) < 2.2) || sitios.some(s => Math.hypot(s[0] - x, s[2] - z) < 1.5)) continue; if (az() < .62) sitios.push([x, T.y[k], z]); }
    t.deco.forEach((f, i) => {
      const mios = sitios.filter((_, k) => k % 5 === i || (i && k % 5 === i + 2)); if (!mios.length) return;
      const im = new THREE.InstancedMesh(f(), matColor(), mios.length); im.castShadow = true; im.receiveShadow = true;
      mios.forEach((s, k) => { this.tmp.position.set(...s); this.tmp.rotation.set(0, az() * TAU, 0); this.tmp.scale.setScalar((i ? .8 : .72) * (.75 + az() * .5)); this.tmp.updateMatrix(); im.setMatrixAt(k, this.tmp.matrix); }); this.g.add(im);
    });
  }

  golpeBumper(i: number) { const b = this.bumpers[i]; if (b) b.v = 1; }
  golpeTrampolin(i: number) { this.tramp[i].v = 1; }
  pulsoPortal(i: number) { this.pulsos[i].v = 1; }
  get cantidadPropios() { return this.nPropios; }

  actualizar(dt: number, reloj: number, tHoyo: number, moco: boolean, bloques: { vuelve: number }[], cerca: number) {
    this.uT.value = reloj; this.uMoco.value += ((moco ? 1 : 0) - this.uMoco.value) * Math.min(1, dt * 3);
    for (const a of this.aspas) a.o.rotation.y = a.f + a.w * tHoyo;
    for (const h of this.helices) h.rotation.x += dt * 14;
    this.bloques.forEach((b, i) => { const ob = bloques[i] && bloques[i].vuelve > 0 ? 0 : 1; b.esc += (ob - b.esc) * Math.min(1, dt * (ob ? 5 : 16)); b.o.visible = b.esc > .02; b.o.scale.setScalar(b.esc); b.o.rotation.y = reloj * 1.3 + i; b.o.rotation.x = Math.sin(reloj * .9 + i) * .22; b.o.position.y = this.m.bloques[i].y + .66 + Math.sin(reloj * 2.2 + i * 2) * .1; });
    for (const b of this.bumpers) { b.v = Math.max(0, b.v - dt * 4.5); const k = Math.min(1, b.v), s = 1 + Math.sin(k * Math.PI) * .22; b.o.scale.set(s, 1 + Math.sin(k * Math.PI) * -.12, s); }
    for (const b of this.tramp) { b.v = Math.max(0, b.v - dt * 2.2); const h = Math.sin(Math.min(1, b.v) ** 2 * Math.PI) * .7; b.o.position.y = h; b.o.children[0].visible = h > .05; }
    for (const b of this.pulsos) { b.v = Math.max(0, b.v - dt * 3); b.o.scale.setScalar(1 + Math.sin(b.v * Math.PI) * .22); }
    this.banderas.forEach(b => {
      b.alto += ((cerca < 2.2 ? 1.1 : 0) - b.alto) * Math.min(1, dt * 6); b.g.position.y = b.alto;
      const p = b.m.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const u = b.base[i * 3]; p.setZ(i, Math.sin(reloj * 5 - u * 5) * .13 * u); } p.needsUpdate = true;
    });
    if (this.viento) {
      const { m, d } = this.viento, o = this.tmp;
      d.forEach((w, i) => { const f = this.m.ventiladores[w.f]; w.u += dt * w.v * f.fuerza * .13; if (w.u > 1) { w.u = 0; w.w = (Math.random() - .5) * f.ancho * .92; } const l = .6 + w.u * f.largo; o.position.set(f.x + f.dx * l - f.dz * w.w, f.y + w.y, f.z + f.dz * l + f.dx * w.w); o.rotation.set(0, Math.atan2(-f.dz, f.dx), 0); const k = Math.sin(w.u * Math.PI); o.scale.set(.25 + k * .9, k, k); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
      m.instanceMatrix.needsUpdate = true;
    }
  }
  soltar() { soltar(this.g); }
}
