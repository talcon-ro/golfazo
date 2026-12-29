import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { suelo, type Mundo } from '../mundo';
import { F, posTornado, type Entorno } from '../fisica';
import { ANCHO_VIENTO, LARGO_VIENTO, type Efectos } from '../partida';
import type { IdPoder } from '../poderes';
import type { IdCancha, V3 } from '../tipos';
import { Publico, Serpentina } from './personajes';
import { Camara } from './camara';
import { agujeroNegro, Corrientes, Estela, Mira, Particulas, Vortice } from './efectos';
import { Campo, gBumper, repartir } from './campo';
import { normalesGolf, U } from './materiales';
import { TEMAS, COLORES, VIVO, type Tema } from './temas';
import { brillo, sinACES, soltar } from './util';

export interface VistaBola { i: number; color: number; p: V3; v: V3; w: V3; r: number; visible: boolean; rueda: boolean; cae: boolean; ef: Efectos; propia: boolean; burbuja: boolean; repele: boolean; gas: boolean }
interface Bolita { g: THREE.Group; m: THREE.Mesh; mat: THREE.MeshPhysicalMaterial; miel: THREE.Mesh; iman: THREE.Mesh; burbuja: THREE.Mesh; escudo: THREE.Mesh; esc: number; r: number; soplo: number }
export type Calidad = 'auto' | 'alta' | 'baja';
const EXPO = 1.12;

export class Escena {
  r: THREE.WebGLRenderer; s = new THREE.Scene(); cam = new Camara(); part = new Particulas(); mira = new Mira(); estela = new Estela(); campo!: Campo; pub!: Publico; tema: Tema = TEMAS.plaza; m!: Mundo; reloj = 0; calidad: Calidad = 'auto';
  private comp: EffectComposer; private bloom: UnrealBloomPass; private pmrem: THREE.PMREMGenerator; private ent: THREE.WebGLRenderTarget | null = null;
  private cielo: THREE.Mesh; private uC = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, e: { value: 0 }, t: U.uT };
  private sol = new THREE.DirectionalLight('#fff', 3); private hemi = new THREE.HemisphereLight('#fff', '#888', 1); private serp!: Serpentina; private clave = '';
  private bolas = new Map<number, Bolita>(); private esfera = new THREE.SphereGeometry(1, 48, 32); private puestos = new Map<number, THREE.Group>(); private torn = new Map<number, Vortice>(); private rafagas = new Corrientes(5); private nRaf = '';
  private prev = new THREE.Group(); private pBola: THREE.Mesh; private pBumper: THREE.Mesh; private pNegro: THREE.Group; private pTorn: Vortice; private pAire = new Corrientes(1); private pFlecha: THREE.Mesh; private pRango: THREE.Mesh; private pBase: THREE.Mesh; private mPrev: THREE.MeshStandardMaterial;
  private lento = 0; private cuadros = 0; private escala = 1; private maxPR = 2; private nivel = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.toneMappingExposure = EXPO; this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap;   // en esta versión de three, PCFShadowMap es la sombra suave (reemplazó a PCFSoftShadowMap)
    this.r.info.autoReset = false; this.pmrem = new THREE.PMREMGenerator(this.r);
    this.comp = new EffectComposer(this.r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })); this.comp.addPass(new RenderPass(this.s, this.cam.c)); this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .34, .5, 1.2); this.comp.addPass(this.bloom); const sal = new OutputPass(); sal.material.fragmentShader = sal.material.fragmentShader.replace('// color space', 'gl_FragColor.rgb = max( vec3( 0. ), mix( vec3( dot( gl_FragColor.rgb, vec3( .2126, .7152, .0722 ) ) ), gl_FragColor.rgb, 1.17 ) );\n// color space'); this.comp.addPass(sal);   // ACES lava los colores: se recupera saturación
    this.cielo = new THREE.Mesh(new THREE.SphereGeometry(320, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.uC, vertexShader: 'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; }',
      fragmentShader: 'varying vec3 d; uniform vec3 a, b; uniform float e, t; float h(vec3 p){ return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5); } void main(){ vec3 v = normalize(d); vec3 c = mix(b, a, smoothstep(-.02, .5, v.y)); if (e > .5 && v.y > .03) { vec3 q = v * 110.; vec3 f = fract(q) - .5; c += step(.991, h(floor(q))) * step(max(abs(f.x), max(abs(f.y), abs(f.z))), .2) * (.5 + .5 * sin(t * 1.6 + h(floor(q) + 3.) * 60.)) * vec3(1.1, 1., 1.4) * smoothstep(.03, .3, v.y); } gl_FragColor = vec4(c, 1.); }' })); this.cielo.frustumCulled = false; this.cielo.renderOrder = -10;
    this.sol.castShadow = true; this.sol.shadow.mapSize.set(4096, 4096); this.sol.shadow.bias = -.0004; this.sol.shadow.normalBias = .04; this.sol.shadow.radius = 2.6;
    this.mPrev = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .55, emissive: '#35ff8a', emissiveIntensity: .8, depthWrite: false }); this.pBola = new THREE.Mesh(this.esfera, this.mPrev); const gb = gBumper('#ffffff', '#ffffff'); gb.deleteAttribute('color'); this.pBumper = new THREE.Mesh(gb, this.mPrev); this.pNegro = agujeroNegro(F.R_NEGRO); this.pTorn = new Vortice('#1fbf6a', .85);
    const fl = new THREE.Shape(); fl.moveTo(0, .5); fl.lineTo(LARGO_VIENTO - 2, .5); fl.lineTo(LARGO_VIENTO - 2, 1.2); fl.lineTo(LARGO_VIENTO, 0); fl.lineTo(LARGO_VIENTO - 2, -1.2); fl.lineTo(LARGO_VIENTO - 2, -.5); fl.lineTo(0, -.5); this.pFlecha = new THREE.Mesh(new THREE.ShapeGeometry(fl).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .5, depthWrite: false, depthTest: false, side: THREE.DoubleSide }));
    this.pRango = new THREE.Mesh(new THREE.CircleGeometry(1, 96).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { uT: U.uT }, vertexShader: 'varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float uT; varying vec2 v; void main(){ float r = length(v), a = atan(v.y, v.x); float b = smoothstep(.965, .975, r) * step(.35, fract(a * 9.55 + uT * .4)); gl_FragColor = vec4(mix(vec3(0., .5, .24), vec3(0., .85, .42), b), b + .1 * step(r, .97) + .2 * smoothstep(.75, .97, r)); }' }));
    this.pBase = new THREE.Mesh(new THREE.RingGeometry(.62, .72, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .9, depthTest: false, depthWrite: false })); this.prev.add(this.pBola, this.pBumper, this.pNegro, this.pTorn.g, this.pAire.m, this.pFlecha, this.pRango, this.pBase); this.prev.visible = false; this.prev.renderOrder = 8;
    this.s.add(this.cielo, this.sol, this.sol.target, this.hemi, this.part.m, this.mira.g, this.estela.m, this.rafagas.m, this.prev); this.s.fog = new THREE.Fog('#fff', 60, 200); this.rafagas.m.visible = false; this.tamano();
  }
  tamano() { const w = innerWidth, h = innerHeight, k = Math.min(devicePixelRatio, this.maxPR) * this.escala; this.r.setPixelRatio(k); this.r.setSize(w, h, false); this.comp.setPixelRatio(k); this.comp.setSize(w, h); this.cam.tamano(w, h); }
  ponerCalidad(c: Calidad) { this.calidad = c; this.nivel = 0; this.lento = this.cuadros = 0; if (c === 'baja') { this.escala = .7; this.bloom.enabled = false; this.sombra(1024); } else { this.escala = 1; this.bloom.enabled = true; this.sombra(4096); } this.tamano(); }
  private sombra(n: number) { const s = this.sol.shadow; this.sol.castShadow = n > 0; if (n && s.mapSize.x !== n) { s.mapSize.set(n, n); s.map?.dispose(); s.map = null; } }

  /** Pone el hoyo k. Si la cancha ya está armada, solo se corre el mundo y devuelve cuánto se movió */
  cargar(ms: Mundo[], k: number, id: IdCancha, clave: string, semilla: number): V3 | undefined {
    let corre: V3 | undefined; this.m = ms[k]; this.mira.ocultar(); this.previa(null); this.limpiar();
    if (clave === this.clave) { const a = this.campo.off(this.campo.act), b = this.campo.off(k); corre = { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }; }
    else {
      this.clave = clave; this.campo?.soltar(); this.pub?.soltar(); this.serp?.soltar(); const t = this.tema = TEMAS[id]; const c = this.campo = new Campo(repartir(ms), t, semilla); this.pub = new Publico(c.pilares, semilla); this.serp = new Serpentina({ x: c.centro.x, y: 1, z: c.centro.z }, (c.caja.x1 - c.caja.x0) / 2 + 7, (c.caja.z1 - c.caja.z0) / 2 + 7, t.bicho); c.raiz.add(this.pub.g, this.serp.g); this.s.add(c.raiz);
      const vac = sinACES(t.cielo[1], EXPO), cen = sinACES(t.cielo[0], EXPO); this.uC.a.value.copy(cen); this.uC.b.value.copy(vac); this.uC.e.value = id === 'ventolera' ? 1 : 0; const n = this.s.fog as THREE.Fog; n.color.copy(vac); n.near = c.radio * 1.1 + 20; n.far = c.radio * 3.6 + 90;
      this.hemi.color.set(t.cielo[0]).lerp(new THREE.Color('#ffffff'), id === 'ventolera' || id === 'neon' ? .75 : .4); this.hemi.groundColor.set(t.cielo[1]).lerp(new THREE.Color(t.pared), .35); this.hemi.intensity = t.ambiente; this.sol.color.set(t.sol); this.sol.intensity = t.fuerzaSol; this.estela.fuerza(t.oscuro ? 1.2 : 1.05);
      // reflejos: el mismo cielo con una caja de luz arriba
      const e = new THREE.Scene(), dm = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), (this.cielo.material as THREE.ShaderMaterial).clone()), u = (dm.material as THREE.ShaderMaterial).uniforms; u.e.value = 0; u.a.value.copy(cen).lerp(new THREE.Color(1, 1, 1), t.cielo[0] < '#4' ? .16 : 0); e.add(dm); for (const [x, y, z, w, h, l] of [[14, 24, 10, 16, 16, 9], [-20, 16, -8, 8, 14, 3], [0, 10, -26, 22, 5, 2.4]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(l, l, l), side: THREE.DoubleSide })); q.position.set(x, y, z); q.lookAt(0, 0, 0); e.add(q); }
      const viejo = this.ent; this.ent = this.pmrem.fromScene(e, .03); this.s.environment = this.ent.texture; this.s.environmentIntensity = t.reflejo; viejo?.dispose(); e.traverse(o => { const q = o as THREE.Mesh; q.geometry?.dispose(); (q.material as THREE.Material | undefined)?.dispose(); });
      const R = c.radio + 6, h = this.sol.shadow.camera; h.left = h.bottom = -R; h.right = h.top = R; h.near = 5; h.far = R * 2 + 60; h.updateProjectionMatrix();
    }
    this.campo.poner(k); const R = this.campo.radio + 6, p = this.campo.raiz.position; this.sol.target.position.set(p.x + this.campo.centro.x, p.y, p.z + this.campo.centro.z); this.sol.position.copy(this.sol.target.position).add(new THREE.Vector3(-.42, .92, .34).normalize().multiplyScalar(R + 30)); this.sol.target.updateMatrixWorld(); return corre;
  }
  private limpiar() { for (const b of this.bolas.values()) this.quitar(b); this.bolas.clear(); for (const g of this.puestos.values()) soltar(g); this.puestos.clear(); for (const v of this.torn.values()) soltar(v.g); this.torn.clear(); this.nRaf = ''; this.rafagas.poner([]); this.estela.limpiar(); U.uMoco.value = U.uHielo.value = 0; }
  private quitar(b: Bolita) { b.g.removeFromParent(); for (const o of b.g.children as THREE.Mesh[]) (o.material as THREE.Material).dispose(); }

  private crear(b: VistaBola): Bolita {
    const g = new THREE.Group(), c = new THREE.Color(COLORES[b.color][1]), mat = new THREE.MeshPhysicalMaterial({ color: c, roughness: .3, clearcoat: .75, clearcoatRoughness: .16, normalMap: normalesGolf(), normalScale: new THREE.Vector2(1, 1), emissive: c, emissiveIntensity: .1, envMapIntensity: 1.5 }), m = new THREE.Mesh(this.esfera, mat); m.castShadow = true; m.receiveShadow = true;
    const miel = new THREE.Mesh(this.esfera, new THREE.MeshPhysicalMaterial({ color: '#ffb21a', transparent: true, opacity: .62, roughness: .06, clearcoat: 1, emissive: '#ff8a00', emissiveIntensity: .25, depthWrite: false })), iman = new THREE.Mesh(new THREE.TorusGeometry(1.5, .1, 8, 40), new THREE.MeshBasicMaterial({ color: brillo('#35ff8a', 2) })), burbuja = new THREE.Mesh(this.esfera, new THREE.MeshPhysicalMaterial({ color: '#bfeaff', transparent: true, opacity: .25, roughness: .05, clearcoat: 1, depthWrite: false }));
    const escudo = new THREE.Mesh(this.esfera, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: U.uT }, vertexShader: 'varying vec3 n, p; void main(){ n = normalize(normalMatrix * normal); vec4 q = modelViewMatrix * vec4(position, 1.); p = q.xyz; gl_Position = projectionMatrix * q; }', fragmentShader: 'uniform float uT; varying vec3 n, p; void main(){ float f = 1. - abs(dot(normalize(n), normalize(p))); float o = .5 + .5 * sin(length(p) * 9. - uT * 9.); gl_FragColor = vec4(vec3(2.2, .35, .9), pow(f, 2.2) * (.35 + .35 * o)); }' })); miel.visible = iman.visible = burbuja.visible = escudo.visible = false;
    g.add(m, miel, iman, burbuja, escudo); this.s.add(g); return { g, m, mat, miel, iman, burbuja, escudo, esc: 1, r: b.r, soplo: 0 };
  }
  private eje = new THREE.Vector3(); private qt = new THREE.Quaternion();
  altura = (x: number, z: number) => suelo(this.m, x, z);
  ponerBolas(l: VistaBola[], dt: number) {
    for (const b of l) {
      let o = this.bolas.get(b.i); if (!o) this.bolas.set(b.i, o = this.crear(b)); o.g.visible = b.visible; if (!b.visible) { this.estela.olvidar(b.i); continue; }
      o.g.position.set(b.p.x, b.p.y, b.p.z); const v = Math.hypot(b.v.x, b.v.z), w = b.propia && Math.hypot(b.w.x, b.w.y, b.w.z) > .01 ? b.w : { x: b.v.z / b.r, y: 0, z: -b.v.x / b.r }, a = Math.hypot(w.x, w.y, w.z); if (b.rueda && a > .05) { this.eje.set(w.x / a, w.y / a, w.z / a); o.m.quaternion.premultiply(this.qt.setFromAxisAngle(this.eje, a * dt)); }
      const rad = o.r = o.r + (b.r - o.r) * Math.min(1, dt * 9); o.esc += ((b.cae ? .25 : 1) - o.esc) * Math.min(1, dt * 3); if (!b.cae && o.esc < .9) o.esc = 1; const zan = b.ef.zany && !b.rueda ? 1 + Math.sin(this.reloj * 26 + b.i) * .05 : 1, e = rad * o.esc; o.m.scale.set(e * zan, e * (2 - zan), e * zan);
      const tr = !!b.ef.ghost; if (o.mat.transparent !== tr) { o.mat.transparent = tr; o.mat.depthWrite = !tr; o.mat.needsUpdate = true; } o.mat.opacity = tr ? .38 + Math.sin(this.reloj * 5) * .08 : 1; o.mat.emissiveIntensity = tr ? .9 : b.ef.zany ? .35 + .25 * Math.sin(this.reloj * 20) : .1; o.m.castShadow = !tr;
      o.miel.visible = !!b.ef.sticky; if (b.ef.sticky) { const q = Math.sin(this.reloj * 5) * .05; o.miel.scale.set(e * (1.22 + q), e * (1.16 - q), e * (1.22 + q)); } o.iman.visible = !!b.ef.magnet; if (b.ef.magnet) { o.iman.scale.setScalar(e * (1 + Math.sin(this.reloj * 6) * .1)); o.iman.rotation.set(Math.PI / 2 + Math.sin(this.reloj * 2) * .3, this.reloj * 3, 0); }
      o.burbuja.visible = b.burbuja; o.burbuja.scale.setScalar(e * 1.55); o.escudo.visible = b.repele; if (b.repele) o.escudo.scale.setScalar(F.R_REPELE * (.92 + Math.sin(this.reloj * 4) * .05));
      if (b.gas && (o.soplo -= dt) <= 0) { o.soplo = .07; this.part.emitir(1, { p: { x: b.p.x, y: b.p.y - .05, z: b.p.z }, col: ['#9bdc3a', '#6fb52a', '#c9f06a'], vel: .5, sube: .7, vida: 1.1, g: -.4, tam: .13, radio: .2 }); }
      if (b.rueda && !b.cae) { if (!tr) this.estela.pisar(b.i, b.p, rad, v, this.altura, VIVO[b.color]); if (v > 11 && Math.random() < dt * 60) this.part.emitir(2, { p: { x: b.p.x - b.v.x / v * rad, y: b.p.y, z: b.p.z - b.v.z / v * rad }, col: [VIVO[b.color], '#ffffff'], vel: .7, sube: .6, vida: .35, g: 0, tam: .08, luz: 2 }); if (b.ef.chip && b.p.y > this.m.caja.y0 + .6 && Math.random() < dt * 40) this.part.emitir(1, { p: b.p, col: ['#ffffff'], vel: .2, sube: .1, vida: .5, g: 0, tam: .1, luz: 1.4 }); }
    }
  }

  /** Bumpers puestos, tornados, ráfagas, moco y hielo: sigue lo que dice la partida */
  entorno(en: Entorno, dt: number) {
    const va = (u: { value: number }, si: boolean, v: number) => { u.value += Math.max(-dt * v * 2, Math.min(dt * v, (si ? 1 : 0) - u.value)); }; va(U.uMoco, en.moco, .9); va(U.uHielo, en.hielo, .8);
    for (const q of en.puestos) { let g = this.puestos.get(q.id); if (!g) { if (q.tipo === 'negro') g = agujeroNegro(F.R_NEGRO); else { g = new THREE.Group(); const b = new THREE.Mesh(gBumper(this.tema.mec[0], '#ffffff'), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3 })); b.castShadow = true; g.add(b); } for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.075, 12, 8), new THREE.MeshBasicMaterial({ color: brillo('#ffe23a', 2) })); l.name = 'vida'; const a = i * 2.094; l.position.set(Math.cos(a) * .62, .2, Math.sin(a) * .62); g.add(l); } g.position.set(q.p.x, q.p.y, q.p.z); g.scale.setScalar(.01); this.puestos.set(q.id, g); this.s.add(g); }
      const p = g.userData.pulso = Math.max(0, (g.userData.pulso ?? 0) - dt * 3), e = Math.min(1, g.scale.y + dt * 5); g.scale.set(e * (1 + p * .22), e, e * (1 + p * .22)); let i = 0; for (const l of g.children) if (l.name === 'vida') l.visible = i++ < 3 - q.golpes; }
    for (const [id, g] of this.puestos) if (!en.puestos.some(q => q.id === id)) { soltar(g); this.puestos.delete(id); }
    for (const q of en.tornados) { let v = this.torn.get(q.t0); if (!v) { v = new Vortice(); v.g.scale.setScalar(.01); this.s.add(v.g); this.torn.set(q.t0, v); } const p = posTornado(q, en.t), h = this.altura(p.x, p.z), e = Math.min(1, v.g.scale.x + dt * 2, Math.max(.01, (q.fin - en.t) * 1.5)); v.g.position.set(p.x, h === h ? h : q.p.y, p.z); v.g.scale.setScalar(e); v.actualizar(this.reloj); if (Math.random() < dt * 9 && h === h) this.estela.salpicar({ x: p.x, y: h, z: p.z }, .8, this.altura, '#cfeeff', .25); }
    for (const [id, v] of this.torn) if (!en.tornados.some(q => q.t0 === id)) { soltar(v.g); this.torn.delete(id); }
    const k = en.rafagas.map(r => r.fin.toFixed(1)).join(); if (k !== this.nRaf) { this.nRaf = k; this.rafagas.poner(en.rafagas.slice(0, 2).flatMap(r => [r, { ...r, y: r.y + .1 }]).slice(0, 5)); }
  }
  golpePuesto(id: number) { const g = this.puestos.get(id); if (g) g.userData.pulso = 1; }

  /** Vista previa translúcida del poder que se está ubicando */
  previa(id: IdPoder | null, p?: V3 | null, op: { dir?: number; ok?: boolean; centro?: V3; rango?: number; r?: number } = {}) {
    this.prev.visible = !!id; if (!id) return; const ok = op.ok !== false, hay = !!p; this.mPrev.emissive.set(ok ? '#00b850' : '#ff1030'); this.mPrev.color.set(ok ? '#5fe89a' : '#ff8088'); this.pBola.visible = hay && id === 'teleport'; this.pBumper.visible = hay && id === 'bumper'; this.pNegro.visible = hay && id === 'negro'; this.pTorn.g.visible = hay && id === 'tornado'; this.pAire.m.visible = this.pFlecha.visible = hay && id === 'wind'; this.pBase.visible = hay;
    this.pRango.visible = !!op.centro; if (op.centro) { this.pRango.position.set(op.centro.x, op.centro.y + .03, op.centro.z); this.pRango.scale.setScalar(op.rango ?? 1); } if (!p) return;
    for (const o of [this.pBumper, this.pNegro, this.pTorn.g, this.pFlecha, this.pBase]) o.position.set(p.x, p.y + .02, p.z); this.pBola.position.set(p.x, p.y + (op.r ?? .2), p.z); this.pBola.scale.setScalar(op.r ?? .2); (this.pBase.material as THREE.MeshBasicMaterial).color.set(ok ? '#00c95e' : '#ff1f3a').multiplyScalar(1.1); this.pTorn.actualizar(this.reloj); (this.pFlecha.material as THREE.MeshBasicMaterial).color.set(ok ? '#1fd070' : '#ff3048');
    if (id === 'wind') { const a = op.dir ?? 0, dx = Math.cos(a), dz = -Math.sin(a); this.pFlecha.rotation.y = a; this.pAire.poner([{ x: p.x - dx * 1.2, y: p.y, z: p.z - dz * 1.2, dx, dz, largo: LARGO_VIENTO, ancho: ANCHO_VIENTO, fuerza: 8 }]); }
  }

  confeti(p: V3, n = 90) { const col = ['#ff3d5e', '#ffd21f', '#22e06a', '#2f8cff', '#b14dff', '#ffffff']; this.part.emitir(n, { p: { x: p.x, y: p.y + .3, z: p.z }, col, vel: 3.6, sube: 8.5, vida: 2.3, g: 6, tam: .2, luz: 1.15, papel: true }); this.part.emitir(n / 4 | 0, { p: { x: p.x, y: p.y + .2, z: p.z }, col, vel: 2.4, sube: 6, vida: .9, g: 9, tam: .1, luz: 2.4 }); this.serp.apurar(); }

  /** Convierte un punto del mundo a píxeles; z > 1 = detrás de la cámara */
  aPantalla(p: V3): { x: number; y: number; z: number } { const v = this.eje.set(p.x, p.y, p.z).project(this.cam.c); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, z: v.z }; }
  private ray = new THREE.Raycaster(); private ta = new THREE.Vector3(); private tb = new THREE.Vector3(); private tc = new THREE.Vector3();
  /** Punto del piso del hoyo actual bajo el cursor (o el plano de la pelota, si apunta al vacío) */
  alPiso(x: number, y: number, y0: number): V3 {
    this.ray.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), this.cam.c); const r = this.ray.ray, q = this.m.piso, h = new THREE.Vector3(); let mejor: V3 | null = null, d = Infinity;
    for (let i = 0; i < q.length; i += 9) if (r.intersectTriangle(this.ta.set(q[i], q[i + 1], q[i + 2]), this.tb.set(q[i + 3], q[i + 4], q[i + 5]), this.tc.set(q[i + 6], q[i + 7], q[i + 8]), true, h)) { const e = h.distanceToSquared(r.origin); if (e < d) { d = e; mejor = { x: h.x, y: h.y, z: h.z }; } }
    if (mejor) return mejor; const k = Math.min(80, Math.max(1, (y0 - r.origin.y) / Math.min(-.02, r.direction.y))); return { x: r.origin.x + r.direction.x * k, y: y0, z: r.origin.z + r.direction.z * k };
  }

  dibujar(dt: number, foco: V3, rapida: boolean, tHoyo: number, bloques: { vuelve: number }[], cerca: number) {
    this.reloj += dt; U.uT.value = this.reloj; const o = this.campo.off(this.campo.act); this.cam.actualizar(dt, foco, rapida); this.campo.actualizar(dt, this.reloj, tHoyo, bloques, cerca, this.cam.c.position); this.pub.actualizar(dt, this.reloj, { x: foco.x + o.x, y: foco.y + o.y, z: foco.z + o.z }); this.serp.actualizar(dt, this.reloj); this.serp.g.position.y += ((this.cam.modo === 2 && !this.cam.enIntro ? -16 : 0) - this.serp.g.position.y) * Math.min(1, dt * 2.5);   // en la vista aérea baja, para no tapar la cancha
    this.part.actualizar(dt); this.cielo.position.copy(this.cam.c.position);
    for (const g of this.puestos.values()) if (g.children.length > 5) g.children[3].rotation.y = this.reloj * 1.2;
    this.r.info.reset(); this.comp.render(dt);
  }
  /** Hace reaccionar al público que está cerca de un punto del hoyo */
  publico(animo: Parameters<Publico['reaccionar']>[0], dura: number, parte = 1, p?: V3) { const o = this.campo.off(this.campo.act); this.pub.reaccionar(animo, dura, parte, p && { x: p.x + o.x, y: 0, z: p.z + o.z }); }
  /** En automático, baja de a un escalón lo que más cuesta hasta que el equipo rinde: resolución, sombras, resplandor */
  medir(ms: number) {
    if (this.calidad !== 'auto' || document.hidden || ms > 400) return; this.lento += ms; if (++this.cuadros < 50) return; const p = this.lento / this.cuadros; this.lento = this.cuadros = 0; if (p < 21 || this.nivel >= 6) return; this.nivel++;
    if (this.nivel === 1) this.escala = .85; else if (this.nivel === 2) this.sombra(2048); else if (this.nivel === 3) this.escala = .7; else if (this.nivel === 4) this.bloom.enabled = false; else if (this.nivel === 5) { this.sombra(1024); this.escala = .58; } else { this.sombra(0); this.escala = .5; } this.tamano();
  }
}
