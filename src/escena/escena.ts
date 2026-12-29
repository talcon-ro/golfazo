import * as THREE from 'three';
import type { Mundo } from '../mundo';
import type { IdCancha, V3 } from '../tipos';
import { Ballena, Publico } from './personajes';
import { Camara } from './camara';
import { Flecha, Particulas } from './efectos';
import { Isla, islote } from './isla';
import { TEMAS, COLORES, type Tema } from './temas';
import { azar, bola, fundir, matColor, soltar, TAU } from './util';

export interface VistaBola { i: number; color: number; p: V3; v: V3; visible: boolean; rueda: boolean; fantasma: boolean; turbo: boolean; chicle: boolean; iman: boolean; mia: boolean; cae: boolean; burbuja: boolean }
interface Bolita { g: THREE.Group; m: THREE.Mesh; mat: THREE.MeshPhongMaterial; chicle: THREE.Mesh; iman: THREE.Mesh; burbuja: THREE.Mesh; color: number; estela: number; esc: number }
export type Calidad = 'auto' | 'alta' | 'baja';

export class Escena {
  r: THREE.WebGLRenderer; s = new THREE.Scene(); cam = new Camara(); part = new Particulas(); flecha = new Flecha(); isla!: Isla; pub!: Publico; tema: Tema = TEMAS.pradera; m!: Mundo;
  private cielo: THREE.Mesh; private uC = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, n: { value: new THREE.Color() }, e: { value: 0 }, t: { value: 0 } };
  private sol = new THREE.DirectionalLight('#fff', 2.6); private hemi = new THREE.HemisphereLight('#fff', '#888', 1.7);
  private nubes!: THREE.InstancedMesh; private dn: { a: number; r: number; y: number; s: number; v: number }[] = []; private lejos = new THREE.Group(); private o = new THREE.Object3D();
  private gigante!: Ballena; private chica!: Ballena; private centro = new THREE.Vector3(); private cerca: V3 = { x: 0, y: 0, z: 0 }; private prisa = 1;
  private bolas = new Map<number, Bolita>(); private aro: THREE.Mesh; fantasmaBumper: THREE.Mesh;
  private lento = 0; private cuadros = 0; private escala = 1; private maxPR = 2; calidad: Calidad = 'auto'; reloj = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.r.toneMapping = THREE.NeutralToneMapping; this.r.toneMappingExposure = 1.02; this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap;
    this.cielo = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.uC,
      vertexShader: 'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; }',
      fragmentShader: `varying vec3 d; uniform vec3 a, b, n; uniform float e, t;
        float h(vec3 p){ return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5); }
        void main(){ vec3 v = normalize(d); float y = v.y; vec3 c = mix(b, a, smoothstep(.0, .62, y)); c = mix(c, n, smoothstep(.02, -.25, y));
          float s = max(0., dot(v, normalize(vec3(.45, .62, .5)))); c += vec3(1., .93, .75) * (pow(s, 900.) * 1.2 + pow(s, 24.) * .16) * (1. - e * .6);
          if (e > .5 && y > .02) { vec3 g = floor(v * 95.); float q = h(g); vec3 f = fract(v * 95.) - .5; c += step(.988, q) * smoothstep(.42, .1, length(f)) * (.55 + .45 * sin(t * 2. + q * 900.)) * smoothstep(.02, .3, y); }
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }`
    })); this.cielo.frustumCulled = false; this.cielo.renderOrder = -10;
    this.sol.castShadow = true; this.sol.shadow.mapSize.set(2048, 2048); this.sol.shadow.bias = -.0006; this.sol.shadow.normalBias = .035; this.sol.shadow.radius = 2.4;
    this.aro = new THREE.Mesh(new THREE.RingGeometry(.3, .37, 32), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, toneMapped: false })); this.aro.rotation.x = -Math.PI / 2; this.aro.visible = false;
    this.fantasmaBumper = new THREE.Mesh(new THREE.CylinderGeometry(.5, .56, .8, 18), new THREE.MeshBasicMaterial({ color: '#35e07a', transparent: true, opacity: .6 })); this.fantasmaBumper.visible = false;
    this.s.add(this.cielo, this.sol, this.sol.target, this.hemi, this.part.m, this.flecha.g, this.aro, this.fantasmaBumper, this.lejos); this.s.fog = new THREE.Fog('#fff', 70, 230);
    this.nubes = new THREE.InstancedMesh(fundir([[0, 0, 0, 1], [1.05, -.12, .1, .74], [-1.1, -.16, -.05, .7], [.45, .5, -.1, .66], [-.4, .36, .15, .6], [1.8, -.3, 0, .44], [-1.85, -.32, .1, .42]].map(([x, y, z, r]) => ({ g: bola(r), c: '#ffffff', p: [x, y, z] as [number, number, number], s: [1, .78, 1] as [number, number, number] }))), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffffff', emissiveIntensity: .32 }), 38); this.nubes.frustumCulled = false; this.s.add(this.nubes);
    const az = azar(77); for (let i = 0; i < 38; i++) { const bajo = i % 2 === 0; this.dn.push({ a: az() * TAU, r: 34 + az() * 90, y: bajo ? -15 - az() * 12 : 13 + az() * 34, s: (bajo ? 4.5 : 2.4) + az() * 4.5, v: .004 + az() * .006 }); }
    this.tamano();
  }
  tamano() { const w = innerWidth, h = innerHeight; this.r.setPixelRatio(Math.min(devicePixelRatio, this.maxPR) * this.escala); this.r.setSize(w, h, false); this.cam.tamano(w, h); }
  ponerCalidad(c: Calidad) { this.calidad = c; this.escala = c === 'baja' ? .62 : 1; this.lento = this.cuadros = 0; this.sombras(c !== 'baja'); this.tamano(); }
  private sombras(si: boolean) { if (this.sol.castShadow === si) return; this.sol.castShadow = si; }

  cargar(m: Mundo, id: IdCancha, semilla: number) {
    this.isla?.soltar(); this.pub?.soltar(); this.gigante?.soltar(); this.chica?.soltar(); for (const b of this.bolas.values()) soltar(b.g); this.bolas.clear(); this.flecha.ocultar(); this.fantasmaBumper.visible = false;
    this.m = m; const t = this.tema = TEMAS[id], c = m.caja; this.isla = new Isla(m, id, semilla); this.pub = new Publico(m, t, semilla); this.s.add(this.isla.g, this.pub.g);
    this.uC.a.value.set(t.cielo[0]); this.uC.b.value.set(t.cielo[1]); this.uC.n.value.set(t.niebla); this.uC.e.value = t.estrellas ? 1 : 0; (this.s.fog as THREE.Fog).color.set(t.niebla);
    this.hemi.color.set(t.cielo[1]).lerp(new THREE.Color('#ffffff'), .55); this.hemi.groundColor.set(t.suelo); this.hemi.intensity = t.ambiente; this.sol.color.set(t.sol); this.sol.intensity = t.fuerzaSol; (this.nubes.material as THREE.MeshLambertMaterial).color.set(t.nube); (this.nubes.material as THREE.MeshLambertMaterial).emissive.set(t.nube);
    this.centro.set((c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2, (c.z0 + c.z1) / 2);
    const R = Math.hypot(c.x1 - c.x0, c.z1 - c.z0) / 2 + 3.5, k = this.sol.shadow.camera; this.sol.target.position.copy(this.centro); this.sol.position.copy(this.centro).add(new THREE.Vector3(.45, .9, .5).normalize().multiplyScalar(R + 22)); k.left = k.bottom = -R; k.right = k.top = R; k.near = 4; k.far = R * 2 + 44; k.updateProjectionMatrix();
    // islas lejanas
    soltar(this.lejos); this.lejos = new THREE.Group(); const az = azar(semilla * 71 + 3), mat = matColor(), sit: THREE.Matrix4[] = [];
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + az() * .5, d = 42 + R * .4 + az() * 40, r = 3.5 + az() * 5, o = new THREE.Mesh(islote(r, r * (1 + az() * .5), t, i * 31 + semilla), mat); o.position.set(this.centro.x + Math.cos(a) * d, -9 + az() * 16, this.centro.z + Math.sin(a) * d); this.lejos.add(o); for (let q = 0; q < 6; q++) { const b = az() * TAU, e = az() * r * .75; this.o.position.set(o.position.x + Math.cos(b) * e, o.position.y, o.position.z + Math.sin(b) * e); this.o.rotation.set(0, az() * TAU, 0); this.o.scale.setScalar(1.3 + az()); this.o.updateMatrix(); sit.push(this.o.matrix.clone()); } }
    for (let q = 0; q < 2; q++) { const l = sit.filter((_, i) => i % 2 === q), im = new THREE.InstancedMesh(t.deco[q](), mat, l.length); l.forEach((x, i) => im.setMatrixAt(i, x)); im.frustumCulled = false; this.lejos.add(im); } this.s.add(this.lejos);
    // ballena gigante que da vueltas y su cría, que revolotea cerca del hoyo
    const C = this.centro, L = 62, h = m.hoyos[0]; const vuelta = (d: number, v: THREE.Vector3) => { const a = d / (L * 1.05); return v.set(C.x + Math.cos(a) * L * 1.18, 15 + Math.sin(a * 2) * 6, C.z + Math.sin(a) * L); };
    this.gigante = new Ballena(3.4, 7, vuelta, t.estrellas ? '#6f8fe8' : '#4b73d9', '#eaf2ff', t.ui.acento); this.cerca = { ...h };
    this.chica = new Ballena(.2, 1.5, (d, v) => { const a = d / 1.9; return v.set(this.cerca.x + Math.cos(a) * 2.1, this.cerca.y + 3.1 + Math.sin(a * 1.7) * .4, this.cerca.z + Math.sin(a) * 1.8); }, '#ff8fb8', '#fff0f5', t.ui.acento); this.chica.o.castShadow = true; this.s.add(this.gigante.o, this.chica.o);
  }

  private crear(b: VistaBola): Bolita {
    const g = new THREE.Group(), geo = new THREE.SphereGeometry(.2, 22, 16), c = new THREE.Color(COLORES[b.color][1]), w = new THREE.Color(b.color === 7 ? '#3a3550' : '#ffffff'), p = geo.attributes.position, col: number[] = [];
    for (let i = 0; i < p.count; i++) { const k = Math.abs(p.getY(i)) < .055 ? w : c; col.push(k.r, k.g, k.b); } geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const mat = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: '#999999', emissive: c, emissiveIntensity: .12 }), m = new THREE.Mesh(geo, mat); m.castShadow = true; m.rotation.set(.5, 0, .4);
    const chicle = new THREE.Mesh(new THREE.IcosahedronGeometry(.25, 1), new THREE.MeshPhongMaterial({ color: '#ff6fb8', transparent: true, opacity: .62, flatShading: true, shininess: 90 })), iman = new THREE.Mesh(new THREE.TorusGeometry(.31, .03, 5, 24), new THREE.MeshBasicMaterial({ color: '#3dffa0' })), burbuja = new THREE.Mesh(new THREE.SphereGeometry(.31, 16, 12), new THREE.MeshPhongMaterial({ color: '#bfeaff', transparent: true, opacity: .28, shininess: 120, depthWrite: false }));
    chicle.visible = iman.visible = burbuja.visible = false; g.add(m, chicle, iman, burbuja); this.s.add(g); return { g, m, mat, chicle, iman, burbuja, color: b.color, estela: 0, esc: 1 };
  }
  private eje = new THREE.Vector3(); private qt = new THREE.Quaternion();
  ponerBolas(l: VistaBola[], dt: number) {
    this.aro.visible = false;
    for (const b of l) {
      let o = this.bolas.get(b.i); if (!o) this.bolas.set(b.i, o = this.crear(b)); o.g.visible = b.visible; if (!b.visible) continue;
      o.g.position.set(b.p.x, b.p.y, b.p.z); const v = Math.hypot(b.v.x, b.v.z);
      if (b.rueda && v > .05) { this.eje.set(b.v.z / v, 0, -b.v.x / v); o.m.quaternion.premultiply(this.qt.setFromAxisAngle(this.eje, v * dt / .2)); }
      o.esc += ((b.cae ? .3 : 1) - o.esc) * Math.min(1, dt * 4); if (!b.cae && o.esc < .9) o.esc = 1; o.m.scale.setScalar(o.esc);
      const tr = b.fantasma; if (o.mat.transparent !== tr) { o.mat.transparent = tr; o.mat.needsUpdate = true; } o.mat.opacity = tr ? .42 : 1; o.m.castShadow = !tr;
      o.chicle.visible = b.chicle; if (b.chicle) { const q = 1 + Math.sin(this.reloj * 6) * .06; o.chicle.scale.set(q, 2 - q, q); } o.iman.visible = b.iman; if (b.iman) o.iman.rotation.set(1.2, this.reloj * 4, 0);
      o.burbuja.visible = b.burbuja; o.estela -= dt;
      if (b.rueda && v > 4 && o.estela <= 0) { o.estela = b.turbo ? .012 : .03; this.part.emitir(1, { p: b.p, col: b.turbo ? ['#ff5a1f', '#ffd23f', '#ff9420'] : ['#ffffff', COLORES[b.color][1]], vel: .3, sube: b.turbo ? 1.2 : .3, vida: b.turbo ? .45 : .32, g: 0, tam: b.turbo ? .19 : .1 }); }
      if (b.mia) { this.aro.visible = true; this.aro.position.set(b.p.x, b.p.y - .17, b.p.z); const q = 1 + (this.reloj * 1.1 % 1) * .75; this.aro.scale.setScalar(q); (this.aro.material as THREE.MeshBasicMaterial).opacity = 1 - (this.reloj * 1.1 % 1); }
    }
  }
  confeti(p: V3, n = 90) { this.part.emitir(n, { p: { x: p.x, y: p.y + .3, z: p.z }, col: ['#ff4f6e', '#ffd23f', '#3ad07a', '#3f9bff', '#c06bff', '#ffffff'], vel: 3.4, sube: 8, vida: 2.1, g: 5.5, tam: .17 }); this.prisa = 5; }

  /** Convierte un punto del mundo a píxeles; z > 1 = detrás de la cámara */
  aPantalla(p: V3): { x: number; y: number; z: number } { const v = this.eje.set(p.x, p.y, p.z).project(this.cam.c); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, z: v.z }; }
  private ray = new THREE.Raycaster();
  /** Punto del piso de la cancha bajo el cursor */
  alPiso(x: number, y: number): V3 | null {
    this.ray.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), this.cam.c); const h = this.ray.intersectObject(this.isla.piso, false)[0]; if (h) return h.point;
    const r = this.ray.ray, k = (this.m.caja.y0 - r.origin.y) / r.direction.y; return k > 0 ? { x: r.origin.x + r.direction.x * k, y: this.m.caja.y0, z: r.origin.z + r.direction.z * k } : null;
  }

  dibujar(dt: number, foco: V3, rapida: boolean, hoyoCerca: V3) {
    this.reloj += dt; const t = this.reloj, k = Math.min(1, dt * 1.2); this.cerca.x += (hoyoCerca.x - this.cerca.x) * k; this.cerca.y += (hoyoCerca.y - this.cerca.y) * k; this.cerca.z += (hoyoCerca.z - this.cerca.z) * k;
    this.uC.t.value = t; this.prisa += (1 - this.prisa) * Math.min(1, dt * .7); this.gigante.avanzar(dt, t); this.chica.avanzar(dt, t, this.prisa); this.cam.actualizar(dt, foco, rapida); this.pub.actualizar(dt, t, foco, this.cam.c.position); this.part.actualizar(dt); this.cielo.position.copy(this.cam.c.position);
    this.dn.forEach((n, i) => { const a = n.a + t * n.v; this.o.position.set(this.centro.x + Math.cos(a) * n.r, n.y, this.centro.z + Math.sin(a) * n.r); this.o.rotation.set(0, i, 0); this.o.scale.set(n.s, n.s * .62, n.s); this.o.updateMatrix(); this.nubes.setMatrixAt(i, this.o.matrix); }); this.nubes.instanceMatrix.needsUpdate = true;
    this.r.render(this.s, this.cam.c);
  }
  /** Baja o sube la resolución según lo que rinda el equipo */
  medir(ms: number) {
    if (this.calidad !== 'auto' || document.hidden || ms > 400) return; this.lento += ms; if (++this.cuadros < 45) return; const p = this.lento / this.cuadros; this.lento = this.cuadros = 0;
    if (p > 21) { if (this.escala > .55) { this.escala = Math.max(.5, this.escala * .82); this.tamano(); } else this.sombras(false); } else if (p < 14.5 && this.escala < 1 && this.sol.castShadow) { this.escala = Math.min(1, this.escala * 1.08); this.tamano(); }
  }
}
