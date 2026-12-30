import './editor.css';
import * as THREE from 'three';
import * as hojas from './hojas';
import { musica, sonar, sonidoAero, temaMusical } from '../audio';
import { ADORNOS } from '../escena/adornos';
import { Campo } from '../escena/campo';
import type { Escena } from '../escena/escena';
import { soltar } from '../escena/util';
import { entornoDe, nuevoEntorno, type Entorno } from '../fisica/entorno';
import { I } from '../iconos';
import { aDatos } from '../mapas/aDatos';
import { encima } from '../mapas/altura';
import { arreglar, libreId } from '../mapas/arreglar';
import { avisos, type Aviso } from '../mapas/avisos';
import { canchaDe, semillaDe, temaDeMapa } from '../mapas/cancha';
import { bordes, caras } from '../mapas/caras';
import { enganchar, type bordeCerca } from '../mapas/enganche';
import { guardarMapa } from '../mapas/guardado';
import { espejo, mover } from '../mapas/mover';
import { hoyoNuevo } from '../mapas/nuevo';
import { aHoyo, aPieza, con, esCamino, esVista, vaEnPiso } from '../mapas/piezas';
import { cola, conCola, pegar, puntaDe, puntas, puntasLibres } from '../mapas/puntas';
import { despejar, foto, pisoCerca, tapones } from '../mapas/tapar';
import type { HoyoMapa, Mapa, Pieza } from '../mapas/tipos';
import { compilar } from '../mundo/compilar';
import { distSeg, triangular } from '../mundo/geometria';
import { suelo } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import { resumen, ventanaCajas, type Cajas } from '../prueba';
import type { DatosCancha } from '../tipos';
import { aviso, cerrarModal, el, hayModal, modal, tema as ponerTema, txt, ventana } from '../ui';
import { E } from './iconos';
import { Demostracion, Puntero } from './mano';
import { CAJONES, dibujo, FICHAS, type Ficha } from './paleta';

export interface Casa {
  esc: Escena;
  probar(m: Mapa, k: number, bot: boolean): void;
  opciones(listo: () => void): void;
  /** bots con los que se prueba */ bots(): number;
  jugar(m: Mapa): void;
  salir(): void;
}
export type Herr = 'mano' | 'dibujo' | 'goma' | 'pared' | 'marco';
interface Asa {
  k: string;
  x: number;
  y: number;
  h: number;
  sx: number;
  sy: number;
  ic: 'gira' | 'flecha' | 'alto' | 'punto' | 'mas' | 'va';
  a?: number;
}
type Gesto =
  | { t: 'camara'; orbita: boolean }
  | { t: 'marco'; x: number; y: number; x1: number; y1: number; suma: boolean }
  | { t: 'dibujo'; l: number[][]; h: number }
  | { t: 'goma'; n: number }
  | { t: 'pared'; pone: boolean; vistos: Set<string> }
  | { t: 'toque'; p: Pieza; x: number; y: number; ya: boolean }
  | { t: 'ficha'; f: Ficha; x: number; y: number }
  | {
      t: 'mover';
      l: Pieza[];
      p: Pieza;
      ini: Pieza;
      x: number;
      v: number;
      h: number;
      nueva: Ficha | null;
      d: Pieza;
      en: [number, number] | null;
      basura: boolean;
      /** ahí tapa un hoyo */ tapa?: boolean;
      /** hay que volver a mirar si tapa */ mira?: boolean;
    }
  | {
      t: 'asa';
      k: string;
      ini: string;
      i: number;
      h: number;
      y: number;
      esc: number;
      a0: number;
      x0: number;
      movio: boolean;
      tapa?: boolean;
      mira?: boolean;
      /** lo último que no tapaba ningún hoyo */ ok?: string;
    };
const G = Math.PI / 180;
const r2 = (n: number) => Math.round(n * 100) / 100;
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
const PREF = 'golfazo-creador';
const hechas = (p: Pieza): Pieza => ({
  ...p,
  ...(p.pts ? { pts: [...p.pts] } : {}),
  ...(p.ab ? { ab: [...p.ab] } : {}),
  ...(p.po ? { po: [...p.po] } : {})
});
let porta: Pieza[] = [];
export class Editor {
  mapa: Mapa;
  k = 0;
  sel = new Set<number>();
  vert = -1;
  facil = true;
  herr: Herr = 'mano';
  paso = 0.5;
  iman = true;
  grilla = true;
  sigue = true;
  vivo = false;
  tema;
  n: HTMLElement;
  private guante: Puntero;
  private demo: Demostracion;
  private lz: HTMLCanvasElement;
  private cx: CanvasRenderingContext2D;
  m!: Mundo;
  private en: Entorno = nuevoEntorno(0);
  private nArm = 0;
  private tris = new Map<number, number[]>();
  private pasado: string[] = [];
  private futuro: string[] = [];
  private ultClave = '';
  private ultT = 0;
  private gesto: Gesto | null = null;
  private dedos = new Map<number, { x: number; y: number }>();
  private pinza: { d: number; a: number; x: number; y: number } | null = null;
  private cursor: { x: number; y: number } | null = null;
  private cam = { x: 0, y: 0, z: 0, yaw: Math.PI / 2, pitch: 1, dist: 24, fov: 52 };
  private meta = { ...this.cam };
  private piso: THREE.Mesh;
  private fan: { c: Campo; g: THREE.Group } | null = null;
  private avs: Aviso[] = [];
  private tAv = 0;
  private tG = 0;
  private tArm = 0;
  previa = false;
  private giro = 0;
  private nivel = 0;
  private espacio = false;
  private cajon = 'camino';
  private latido = 0;

  constructor(
    public casa: Casa,
    mapa: Mapa
  ) {
    this.mapa = mapa;
    this.tema = temaDeMapa(mapa.amb);
    try {
      const p = JSON.parse(localStorage.getItem(PREF) ?? '{}');
      this.facil = p.facil !== false;
      this.paso = p.paso ?? 0.5;
      this.iman = p.iman !== false;
      this.grilla = p.grilla !== false;
      this.sigue = p.sigue !== false;
    } catch {
      /* sin permiso */
    }

    this.n =
      el(`<section id="editor" aria-label="Creador de mapas"><canvas></canvas><div class="ed-arriba"><button class="cu" data-a="salir" aria-label="Volver al menú">${E.volver}</button><button class="cu" data-a="archivo" aria-label="Mis mapas y archivos">${E.carpeta}</button><button class="ed-nombre" data-a="nombre" aria-label="Nombre del mapa"></button><div class="ed-hoyos" role="tablist" aria-label="Hoyos"></div><i></i><div class="seg ed-modo"><button data-m="1">Fácil</button><button data-m="0">Experto</button></div><button class="cu" data-a="deshacer" aria-label="Deshacer">${E.deshacer}</button><button class="cu" data-a="rehacer" aria-label="Rehacer">${E.rehacer}</button><button class="b p g ed-probar" data-a="probar">${E.probar}<span>Probar</span></button><button class="cu ed-como" data-a="como" aria-label="Bots y poderes para la prueba" title="Bots y poderes para la prueba">${I.bots}</button></div>
    <div class="ed-lado iz"><button class="cu" data-h="mano" aria-label="Mover y elegir">${E.mano}</button><button class="cu" data-h="dibujo" aria-label="Dibujar un camino">${E.dibujo}</button><button class="cu" data-h="pared" aria-label="Poner y sacar paredes">${E.pared}</button><button class="cu" data-h="goma" aria-label="Borrar">${E.goma}</button><button class="cu exp" data-h="marco" aria-label="Elegir varias">${E.marco}</button></div>
    <div class="ed-lado de"><button class="cu" data-a="vista" aria-label="Ver desde arriba o en 3D"></button><button class="cu" data-a="encuadrar" aria-label="Ver todo">${I.centro}</button><button class="cu" data-a="cerca" aria-label="Acercar">${I.mas}</button><button class="cu" data-a="lejos" aria-label="Alejar">${E.menos}</button><button class="cu exp" data-a="grilla" aria-label="Cuadrícula">${E.grilla}</button><button class="cu exp" data-a="iman" aria-label="Imán">${E.iman}</button><button class="cu exp" data-a="datos" aria-label="Números de lo elegido">${E.perillas}</button><button class="cu" data-a="modo" aria-label="Modo experto" title="Modo experto">${E.llave}</button></div>
    <button class="ed-av" data-a="avisos" hidden></button><div class="ed-sel" role="toolbar" hidden></div><p class="ed-pista" hidden></p>
    <div class="ed-abajo"><div class="ed-cajones" role="tablist">${CAJONES.map(c => `<button data-c="${c.id}" role="tab" aria-label="${c.n}">${c.ic}<span>${c.n}</span></button>`).join('')}<button data-a="ambiente" role="tab" aria-label="Ambiente">${E.ambiente}<span>Ambiente</span></button></div><div class="ed-estante"><button class="ed-ir iz" data-ir="-1" tabindex="-1" aria-label="Ver las piezas de antes">${E.volver}</button><div class="ed-tira"></div><button class="ed-ir de" data-ir="1" tabindex="-1" aria-label="Ver más piezas"><span class="da-vuelta">${E.volver}</span></button></div><div class="ed-basura" aria-hidden="true">${E.basura}</div></div><aside class="ed-hoja vent" hidden></aside><div class="ed-mano no" hidden aria-hidden="true"></div></section>`);
    this.lz = this.n.querySelector('canvas')!;
    this.cx = this.lz.getContext('2d')!;
    document.body.append(this.n);
    this.guante = new Puntero(this.n);
    this.demo = new Demostracion(
      this.n.querySelector('.ed-mano')!,
      this.n,
      () => this.vivo && !this.previa && !this.gesto && !this.hojaAbierta && !hayModal()
    );
    this.piso = new THREE.Mesh(
      new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        fog: false,
        uniforms: {
          c: { value: new THREE.Color('#ffffff') },
          k: { value: 1 },
          o: { value: new THREE.Vector2() },
          R: { value: 40 }
        },
        vertexShader:
          'varying vec2 p; void main(){ vec4 q = modelMatrix * vec4(position, 1.); p = q.xz; gl_Position = projectionMatrix * viewMatrix * q; }',
        fragmentShader:
          'uniform vec3 c; uniform float k, R; uniform vec2 o; varying vec2 p; float l(vec2 q, float g){ vec2 f = abs(fract(q - .5) - .5) / fwidth(q); return 1. - min(min(f.x, f.y) / g, 1.); } void main(){ float w = max(fwidth(p.x), fwidth(p.y)); float a = l(p, 1.2) * .16 * (1. - smoothstep(.12, .4, w)) + l(p / 5., 1.6) * .34 * (1. - smoothstep(.6, 2.2, w)); a *= (1. - smoothstep(R * .7, R * 1.6, distance(p, o))) * k; if (a < .004) discard; gl_FragColor = vec4(c, a); }'
      })
    );
    this.piso.renderOrder = 3;
    casa.esc.s.add(this.piso);
    this.enganchar();
    this.abrir(mapa, true);
  }

  get hoyo(): HoyoMapa {
    return this.mapa.hoyos[this.k];
  }

  get elegidas() {
    return this.hoyo.piezas.filter(p => this.sel.has(p.i));
  }

  get una(): Pieza | null {
    return this.sel.size === 1 ? (this.elegidas[0] ?? null) : null;
  }

  pieza(i: number) {
    return this.hoyo.piezas.find(p => p.i === i);
  }

  private pref() {
    try {
      localStorage.setItem(
        PREF,
        JSON.stringify({
          facil: this.facil,
          paso: this.paso,
          iman: this.iman,
          grilla: this.grilla,
          sigue: this.sigue
        })
      );
    } catch {
      /* sin permiso */
    }
  }

  /* ---------------- entrar, salir y guardar ---------------- */
  abrir(m: Mapa, primera = false) {
    if (!primera) {
      this.guardar(true);
    }

    this.mapa = m;
    this.k = 0;
    this.sel.clear();
    this.pasado = [];
    this.futuro = [];
    this.previa = false;
    this.cerrarHoja();
    this.vivo = true;
    this.n.hidden = false;
    this.casa.esc.logo?.salir();
    temaMusical(m.amb.musica);
    this.herramienta('mano');
    this.elegirCajon(this.cajon);
    this.armar();
    this.ver();
    this.encuadrar(true);
    this.guardar();
    this.demostrar();
  }

  /** Se esconde mientras se prueba el mapa, y vuelve igual que estaba */
  pausar() {
    this.guardar(true);
    this.quitarMano();
    this.vivo = false;
    this.n.hidden = true;
    this.piso.visible = false;
    this.casa.esc.cam.libre = null;
    this.soltarFan();
    this.gesto = null;
    this.dedos.clear();
  }

  volver() {
    this.vivo = true;
    ponerTema(this.tema, false);
    sonidoAero(false);
    this.n.hidden = false;
    temaMusical(this.mapa.amb.musica);
    this.previa = false;
    this.cerrarHoja();
    this.armar();
    this.ver();
    this.demostrar();
  }

  salir() {
    this.retratar();
    this.pausar();
    this.casa.salir();
  }

  borrar() {
    this.pausar();
    this.casa.esc.s.remove(this.piso);
    soltar(this.piso);
    this.n.remove();
    removeEventListener('keydown', this.tecla);
    removeEventListener('keyup', this.sube);
    removeEventListener('pagehide', this.yaSeVa);
  }

  private tGuarda = 0;
  private lleno = false;

  guardar(ya = false) {
    clearTimeout(this.tGuarda);
    const f = () => {
      if (guardarMapa(this.mapa)) {
        this.lleno = false;
      } else if (!this.lleno) {
        this.lleno = true;
        aviso('El navegador no tiene más lugar. Descargá el mapa para no perderlo.');
      }
    };

    if (ya) {
      f();
    } else {
      this.tGuarda = window.setTimeout(f, 450);
    }
  }

  private yaSeVa = () => {
    if (this.vivo) {
      this.guardar(true);
    }
  };

  /** Saca la foto de la tarjeta: la cancha entera, como las del juego */
  retratar() {
    const { esc } = this.casa;
    try {
      const c = canchaDe({ i: 0, m: this.mapa });
      esc.cargar(
        c.hoyos.map(d => compilar(d, true)),
        0,
        c,
        'foto' + ++this.nArm,
        semillaDe({ i: 0, m: this.mapa })
      );
      this.piso.visible = false;
      const C = esc.campo;
      const o = C.off(0);
      const R = Math.max(9, C.radio);
      esc.cam.libre = {
        x: C.centro.x - o.x,
        y: -o.y,
        z: C.centro.z - o.z,
        yaw: 1.2,
        pitch: 0.82,
        dist: R * 1.95 + 4,
        fov: 52
      };
      this.mapa.foto = esc.foto(520, 360, 0.74);
      esc.cam.libre = null;
    } catch (e) {
      console.warn(e);
    }

    this.guardar(true);
  }

  /* ---------------- cambios, deshacer y rehacer ---------------- */
  private copia() {
    const { foto: _, ...m } = this.mapa;
    return JSON.stringify(m);
  }

  /** Todo cambio pasa por acá. clave: cambios seguidos del mismo tipo cuentan como uno solo para deshacer */
  /** mano: las piezas que se soltaron en un lugar elegido. Si ahí tapan un hoyo no se hace nada, y devuelve false */
  hacer(f: () => void, clave = '', mano?: Set<number>): boolean {
    const t = performance.now();
    const q = this.copia();
    const P = foto(this.hoyo.piezas);
    const h = this.hoyo;
    f();
    if (mano && this.hoyo === h && tapones(h, P).some(p => mano.has(p.i))) {
      h.piezas = [...P.values()].map(j => JSON.parse(j));
      for (const i of this.sel) {
        if (!this.pieza(i)) {
          this.sel.delete(i);
        }
      }

      this.noTapa();
      this.ver();
      return false;
    }

    if (this.hoyo === h) {
      this.despejar(P);
    }

    if (this.copia() === q) {
      return true;
    }

    if (!clave || clave !== this.ultClave || t - this.ultT > 1400) {
      this.pasado.push(q);
      if (this.pasado.length > 300) {
        this.pasado.shift();
      }
    }

    this.ultClave = clave;
    this.ultT = t;
    this.futuro = [];
    this.cambio();
    return true;
  }

  /** Nada se queda tapando un hoyo, y nada se corre solo a otro lado: lo que taparía vuelve a como estaba */
  private despejar(antes: Map<number, string>) {
    if (despejar(this.hoyo, antes)) {
      this.noTapa();
    }
  }

  private noTapa() {
    if (performance.now() - this.avisado > 1500) {
      this.avisado = performance.now();
      aviso('Ahí taparía el hoyo: probá un poquito más lejos.');
    }
  }

  private cambio() {
    this.mapa.rev = Math.max(this.mapa.rev + 1, Date.now());
    for (const i of this.sel) {
      if (!this.pieza(i)) {
        this.sel.delete(i);
      }
    }

    if (this.vivo) {
      this.armar();
      this.ver();
    }

    this.guardar();
  } // mientras se prueba también se pueden cambiar los poderes: se rearma al volver

  private ir(de: string[], a: string[]) {
    const q = de.pop();
    if (!q) {
      return;
    }

    a.push(this.copia());
    const foto = this.mapa.foto;
    const rev = this.mapa.rev;
    this.mapa = { ...JSON.parse(q), rev, ...(foto ? { foto } : {}) };
    this.k = Math.min(this.k, this.mapa.hoyos.length - 1);
    this.ultClave = '';
    this.vert = -1;
    this.cambio();
    sonar('voto');
  }

  deshacer() {
    this.ir(this.pasado, this.futuro);
  }

  rehacer() {
    this.ir(this.futuro, this.pasado);
  }

  /* ---------------- escena ---------------- */
  /** Arma el hoyo en 3D. sin: piezas que se están arrastrando y se dibujan aparte */
  armar(sin?: Set<number>) {
    const { esc } = this.casa;
    esc.cam.correr(0);
    const t = JSON.stringify(this.tema);
    this.tema = temaDeMapa(this.mapa.amb);
    if (JSON.stringify(this.tema) !== t || !this.nArm) {
      ponerTema(this.tema, false);
    }

    if (this.previa) {
      if (innerWidth >= 700) {
        esc.cam.correr(-0.15);
      }

      const c = canchaDe({ i: 0, m: this.mapa });
      esc.cargar(
        c.hoyos.map(d => compilar(d, true)),
        this.k,
        c,
        'previa' + ++this.nArm,
        semillaDe({ i: 0, m: this.mapa })
      );
      this.m = esc.m;
      this.en = entornoDe(this.m, this.en.t);
      esc.entorno(this.en, 3);
      this.piso.visible = false;
      return;
    }

    const h = this.hoyo;
    const H = sin ? { ...h, piezas: h.piezas.filter(p => !sin.has(p.i)) } : h;
    const d = aDatos(H, true);
    this.m = compilar(d, true);
    const { torres, gente, bicho, musica, hora, cada } = this.mapa.amb;
    const ca: DatosCancha = {
      id: 'editor',
      nombre: '',
      lema: '',
      hoyos: [d],
      tema: this.tema,
      clima: { torres, gente, bicho, musica, hora, cada, sucesos: [] }
    };
    esc.cargar([this.m], 0, ca, 'ed' + ++this.nArm, 1, true);
    this.en = entornoDe(this.m, this.en.t);
    esc.entorno(this.en, 3);
    this.nivel = this.limites().y;
    this.piso.visible = this.grilla;
    (this.piso.material as THREE.ShaderMaterial).uniforms.c.value.set(esc.tema.cielo[1]).getHSL(HSL);
    (this.piso.material as THREE.ShaderMaterial).uniforms.c.value.set(HSL.l > 0.45 ? '#1d1538' : '#ffffff');
    this.tris.clear();
    for (const p of H.piezas) {
      if (esCamino(p)) {
        const l: number[] = [];
        for (const c of caras(p)) {
          const V = c.p.map(([x, v], i) => ({ x, y: c.h[i], z: -v }));
          let A = 0;
          V.forEach((a, i) => {
            const b = V[(i + 1) % V.length];
            A += a.x * -b.z + b.x * a.z;
          });
          if (A < 0) {
            V.reverse();
          }

          for (const i of triangular(V)) {
            l.push(V[i].x, V[i].y, V[i].z);
          }
        }

        this.tris.set(p.i, l);
      }
    }

    clearTimeout(this.tAv);
    this.tAv = window.setTimeout(() => this.revisar(), 220);
  }

  private revisar() {
    if (!this.vivo || this.gesto) {
      return;
    }

    try {
      this.avs = avisos(this.hoyo);
    } catch (e) {
      console.warn(e);
      this.avs = [];
    }

    const b = this.n.querySelector<HTMLElement>('.ed-av')!;
    b.hidden = !this.avs.length;
    b.classList.toggle(
      'mal',
      this.avs.some(a => a.mal)
    );
    b.innerHTML = `${E.alerta}<b>${this.avs.length}</b>`;
    b.setAttribute('aria-label', `${this.avs.length} ${this.avs.length > 1 ? 'cosas' : 'cosa'} para revisar`);
  }

  private soltarFan() {
    if (!this.fan) {
      return;
    }

    this.casa.esc.s.remove(this.fan.g);
    this.fan.c.soltar();
    this.fan = null;
  }

  /** Lo que se arrastra es una cancha en miniatura con esas piezas: se ve tal cual va a quedar */
  private armarFan(l: Pieza[]) {
    this.soltarFan();
    const m = compilar(aDatos({ ...this.hoyo, piezas: l }, true), true);
    const c = new Campo([{ m, o: { x: 0, y: 0, z: 0 } }], this.tema, 1, undefined, true);
    const g = new THREE.Group();
    c.poner(0);
    g.add(c.raiz);
    this.casa.esc.s.add(g);
    this.casa.esc.campo.poner(0);
    this.fan = { c, g };
  }

  altura(x: number, v: number) {
    return suelo(this.m, x, -v);
  }

  /** A qué altura se ve una pieza */
  alto(p: Pieza): number {
    if (esCamino(p)) {
      return p.h + (con(p).su || 0) / 2;
    }

    if (p.t === 'torre' || p.t === 'gente' || p.t === 'viento') {
      return p.t === 'viento' ? this.m.salida.y + 2 : p.h;
    }

    const y = this.altura(p.x, p.v);
    if (y === y) {
      return y;
    }

    if (vaEnPiso(p)) {
      return this.cerca(p.x, p.v);
    }

    if (p.t === 'ventilador') {
      return this.m.ventiladores.find(f => Math.hypot(f.x - p.x, -f.z - p.v) < 0.01)?.y ?? 0;
    }

    return p.h;
  }

  private cerca(x: number, v: number) {
    let y = 0;
    let d = Infinity;
    for (const l of this.tris.values()) {
      for (let i = 0; i < l.length; i += 3) {
        const q = Math.hypot(l[i] - x, -l[i + 2] - v);
        if (q < d) {
          d = q;
          y = l[i + 1];
        }
      }
    }

    return y;
  }

  private torreEn(x: number, v: number, salvo?: Set<number>) {
    let r: Pieza | null = null;
    for (const p of this.hoyo.piezas) {
      if (p.t === 'torre' && !salvo?.has(p.i)) {
        const a = con(p);
        const [l, s] = aPieza(p, x, v);
        if (Math.abs(l) <= a.an / 2 && Math.abs(s) <= a.la / 2 && (!r || p.h > r.h)) {
          r = p;
        }
      }
    }

    return r;
  }

  /* ---------------- cámara ---------------- */
  get arriba() {
    return this.meta.pitch > 1.5;
  }

  private limites() {
    let x0 = 1e9;
    let x1 = -1e9;
    let v0 = 1e9;
    let v1 = -1e9;
    let y = 0;
    let n = 0;
    for (const p of this.hoyo.piezas) {
      const l = esCamino(p)
        ? caras(p).flatMap(c => {
            y += c.h[0];
            n++;
            return c.p;
          })
        : esVista(p)
          ? []
          : [[p.x, p.v]];
      for (const [x, v] of l) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        v0 = Math.min(v0, v);
        v1 = Math.max(v1, v);
      }
    }

    return x0 > x1 ? { x0: -8, x1: 8, v0: -8, v1: 8, y: 0 } : { x0, x1, v0, v1, y: n ? y / n : 0 };
  }

  encuadrar(ya = false) {
    // acerca o aleja hasta que el hoyo entra justo en el lugar que dejan libre los botones
    const l: number[][] = [];
    for (const p of this.hoyo.piezas) {
      if (esCamino(p)) {
        for (const c of caras(p)) {
          c.p.forEach((q, i) => l.push([q[0], c.h[i] + 0.4, -q[1]]));
        }
      } else if (!esVista(p)) {
        l.push([p.x, this.alto(p) + (p.t === 'hoyo' ? 2.8 : 0), -p.v]);
      }
    }

    if (!l.length) {
      l.push([-8, 0, -8], [8, 0, 8]);
    }

    const M = this.meta;
    const c = (s: string) => this.n.querySelector(s)!.getBoundingClientRect();
    const W = innerWidth;
    const H = innerHeight;
    const ma = W < 700 ? 8 : 16;
    const x0 = c('.ed-lado.iz').right + ma;
    const x1 = Math.max(
      x0 + 80,
      (this.hojaAbierta && W > 700 ? c('.ed-hoja').left : c('.ed-lado.de').left) - ma
    );
    const y0 = c('.ed-arriba').bottom + 14;
    const y1 = Math.max(y0 + 60, c('.ed-abajo').top - (H < 481 ? 14 : 34));
    const t = Math.tan((M.fov * G) / 2);
    const cx = (x0 + x1 - W) / H;
    const cy = (H - y0 - y1) / H;
    const an = ((x1 - x0) / H) * 2 * 0.94;
    const al = ((y1 - y0) / H) * 2 * 0.94;
    M.yaw = Math.PI / 2;
    const cp = Math.cos(M.pitch);
    const F = [0, -Math.sin(M.pitch), -cp];
    const U = [0, cp, -Math.sin(M.pitch)];
    let C = [0, 0, 0];
    let d = 20;
    for (let k = 0; k < 40; k++) {
      let a = 9;
      let b = -9;
      let e = 9;
      let f = -9;
      for (const q of l) {
        const x = q[0] - C[0];
        const y = q[1] - C[1];
        const z = q[2] - C[2];
        const w = Math.max(0.1, d + y * F[1] + z * F[2]) * t;
        const u = x / w;
        const v = (y * U[1] + z * U[2]) / w;
        a = Math.min(a, u);
        b = Math.max(b, u);
        e = Math.min(e, v);
        f = Math.max(f, v);
      }

      const s = ((a + b) / 2 - cx) * d * t;
      const r = ((e + f) / 2 - cy) * d * t;
      C = [C[0] + s, C[1] + U[1] * r, C[2] + U[2] * r];
      d = clamp(d * clamp(Math.max((b - a) / an, (f - e) / al), 0.5, 2), (9 * 0.62) / t, (240 * 0.49) / t);
    }

    M.x = C[0];
    M.y = C[1];
    M.z = C[2];
    M.dist = d;
    if (ya) {
      this.cam = { ...M };
    }
  }

  vista(arriba = !this.arriba) {
    const M = this.meta;
    const k = Math.tan((M.fov * G) / 2) * M.dist;
    M.pitch = arriba ? 1.5698 : 0.98;
    M.fov = arriba ? 24 : 52;
    M.dist = (k / Math.tan((M.fov * G) / 2)) * (arriba ? 1 : 1.05);
    this.ver();
  }

  /** Punto del hoyo que está debajo de la pantalla, a una altura */
  punto(x: number, y: number, h = 0): [number, number] | null {
    const { o, d } = this.casa.esc.rayo(x, y);
    const t = (h - o.y) / d.y;
    return t > 0 && t < 900 ? [o.x + d.x * t, -(o.z + d.z * t)] : null;
  }

  private correr(x0: number, y0: number, x1: number, y1: number) {
    const a = this.punto(x0, y0, this.nivel);
    const b = this.punto(x1, y1, this.nivel);
    if (!a || !b) {
      return;
    }

    const dx = clamp(a[0] - b[0], -30, 30);
    const dv = clamp(a[1] - b[1], -30, 30);
    for (const c of [this.cam, this.meta]) {
      c.x += dx;
      c.z -= dv;
    }

    this.casa.esc.cam.actualizar(0, CERO, false);
  }

  acercar(k: number, x = innerWidth / 2, y = innerHeight / 2) {
    const M = this.meta;
    const d = clamp(M.dist * k, 5, this.arriba ? 460 : 240);
    const q = this.punto(x, y, this.nivel);
    k = d / M.dist;
    if (q) {
      M.x += (q[0] - M.x) * (1 - k);
      M.z += (-q[1] - M.z) * (1 - k);
    }

    M.dist = d;
  }

  private girarCam(dx: number, dy: number) {
    const M = this.meta;
    M.yaw -= dx * 0.0062;
    if (!this.arriba || dy < -3) {
      if (this.arriba) {
        this.vista(false);
      }

      M.pitch = clamp(M.pitch + dy * 0.005, 0.25, 1.45);
    }
  }

  /** Si algo quedó fuera de la vista, la cámara lo busca */
  mirar(x: number, v: number, y = 0) {
    const s = this.casa.esc.aPantalla({ x, y, z: -v });
    const mx = innerWidth * 0.16;
    const my = innerHeight * 0.22;
    if (s.z > 1 || s.x < mx || s.x > innerWidth - mx || s.y < my || s.y > innerHeight - my * 1.25) {
      this.meta.x += (x - this.meta.x) * 0.7;
      this.meta.z += (-v - this.meta.z) * 0.7;
    }
  }

  /* ---------------- cada cuadro ---------------- */
  cuadro(dt: number) {
    const { esc } = this.casa;
    const k = 1 - Math.exp(-dt * 12);
    const c = this.cam;
    const M = this.meta;
    if (this.previa && this.gesto?.t !== 'camara') {
      this.giro += dt * 0.07;
    }

    for (const q of ['x', 'y', 'z', 'yaw', 'pitch', 'fov'] as const) {
      c[q] += (M[q] - c[q]) * k;
    }

    c.dist = Math.exp(Math.log(c.dist) + (Math.log(M.dist) - Math.log(c.dist)) * k);
    if (this.previa) {
      const C = esc.campo;
      const o = C.off(C.act);
      esc.cam.libre = {
        x: C.centro.x - o.x,
        y: -o.y,
        z: C.centro.z - o.z,
        yaw: this.giro,
        pitch: 0.62,
        dist: Math.max(24, C.radio * (innerWidth < innerHeight ? 3.3 : 2.1)),
        fov: 52
      };
      if (innerWidth < 700) {
        esc.cam.libre.y -= esc.cam.libre.dist * 0.3;
      }
    } else {
      esc.cam.libre = c;
    }

    const u = (this.piso.material as THREE.ShaderMaterial).uniforms;
    this.piso.position.set(c.x, this.nivel - 0.03, c.z);
    u.o.value.set(c.x, c.z);
    u.R.value = 14 + Math.tan((c.fov * G) / 2) * c.dist * 1.5;
    this.latido += dt;
    this.en.t += dt;
    esc.entorno(this.en, dt);
    if (this.fan) {
      this.fan.c.actualizar(dt, esc.reloj, this.en.t, [], [], esc.cam.c.position);
    }

    esc.dibujar(dt, CERO, false, this.en.t, [], []);
    this.pintar();
    musica();
    // pide otro armado si un arrastre lo dejó pendiente
    if (this.tArm && performance.now() > this.tArm) {
      this.tArm = 0;
      this.armar();
    }

    const g = this.gesto;
    if ((g?.t === 'mover' || g?.t === 'asa') && g.mira && performance.now() > this.tTapa) {
      this.miraTapa(g);
    }
  }

  /* ---------------- dibujo encima: contornos, manijas y ayudas ---------------- */
  private P(x: number, v: number, y: number) {
    return this.casa.esc.aPantalla({ x, y, z: -v });
  }

  private linea(
    l: { x: number; y: number; z: number }[],
    col: string,
    w: number,
    cierra = false,
    raya: number[] = []
  ) {
    const c = this.cx;
    if (l.some(q => q.z > 1)) {
      return;
    }

    for (const [cl, an] of [
      ['#1d1538', w + 4],
      [col, w]
    ] as const) {
      c.beginPath();
      l.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)));
      if (cierra) {
        c.closePath();
      }

      c.setLineDash(cl === col ? raya : []);
      c.lineDashOffset = -this.latido * 18;
      c.strokeStyle = cl;
      c.lineWidth = an;
      c.lineJoin = c.lineCap = 'round';
      c.stroke();
    }

    c.setLineDash([]);
  }

  /** Lugar que ocupa un objeto: medio ancho, medio largo, desde y hasta qué altura */
  huella(p: Pieza): [number, number, number, number] {
    const a = con(p);
    switch (p.t) {
      case 'muro':
        return a.as ? [a.la / 2, a.la / 2, 0, 0.5] : [a.la / 2, 0.16, 0, 0.5];
      case 'caja':
      case 'movil':
        return [a.an / 2, a.la / 2, 0, a.al];
      case 'impulso':
        return [a.an / 2, a.la / 2, 0, 0.1];
      case 'torre':
        return [a.an / 2, a.la / 2, -3, 0.1];
      case 'gente':
        return [1.1, 1.1, -1, 3];
      case 'adorno': {
        const r = (ADORNOS[a.q]?.r ?? 1) * a.s;
        return [r, r, 0, ADORNOS[a.q]?.plano ? 0.1 : r * 1.6];
      }
      case 'aspa':
        return [0.6, 0.6, 0, 0.7];
      case 'ventilador':
        return [0.7, 0.7, 0, 2.3];
      case 'salto':
        return [0.8, 0.8, 0, 0.2];
      case 'hoyo':
        return [0.45, 0.45, 0, 3.2];
      case 'portal':
        return [0.8, 0.8, 0, 0.9];
      case 'negro':
      case 'tornado':
        return [1.1, 1.1, 0, 1.8];
      case 'viento':
        return [1.3, 1.3, -1, 1];
      case 'bumper':
        return [0.7, 0.7, 0, 0.5];
      default:
        return [0.5, 0.5, 0, 0.9];
    }
  }

  private contorno(p: Pieza, col: string) {
    if (esCamino(p)) {
      for (const b of bordes(p)) {
        this.linea([this.P(b.a[0], b.a[1], b.ha), this.P(b.b[0], b.b[1], b.hb)], col, 4);
      }

      return;
    }

    if (p.t === 'impulso') {
      this.linea(this.alfombra(p), col, 4, true);
      return;
    } // sigue la pendiente

    const y = this.alto(p);
    const [a, b] = this.huella(p);
    const red =
      !['muro', 'caja', 'movil', 'impulso', 'torre', 'gente'].includes(p.t) || (p.t === 'muro' && !!p.as);
    const l = red
      ? Array.from({ length: 28 }, (_, i) =>
          aHoyo(p, Math.cos((i * Math.PI) / 14) * a, Math.sin((i * Math.PI) / 14) * b)
        )
      : (
          [
            [-a, -b],
            [a, -b],
            [a, b],
            [-a, b]
          ] as const
        ).map(q => aHoyo(p, q[0], q[1]));
    this.linea(
      l.map(q => this.P(q[0], q[1], y + 0.05)),
      col,
      4,
      true
    );
    if (p.t === 'aspa') {
      this.linea(
        Array.from({ length: 40 }, (_, i) =>
          aHoyo(p, Math.cos((i * Math.PI) / 20) * con(p).la, Math.sin((i * Math.PI) / 20) * con(p).la)
        ).map(q => this.P(q[0], q[1], y + 0.1)),
        col,
        2,
        true,
        [6, 8]
      );
    }

    if (p.t === 'negro' || p.t === 'tornado') {
      this.linea(
        Array.from({ length: 40 }, (_, i) =>
          aHoyo(
            p,
            Math.cos((i * Math.PI) / 20) * (p.t === 'negro' ? 3.2 : 2.3),
            Math.sin((i * Math.PI) / 20) * (p.t === 'negro' ? 3.2 : 2.3)
          )
        ).map(q => this.P(q[0], q[1], y + 0.1)),
        col,
        2,
        true,
        [6, 8]
      );
    }

    if (p.t === 'movil') {
      const q = con(p);
      const u = aHoyo(p, -q.rx, -q.rv);
      const w = aHoyo(p, q.rx, q.rv);
      this.linea([this.P(u[0], u[1], y + 0.2), this.P(w[0], w[1], y + 0.2)], '#ffc83d', 3, false, [7, 8]);
    }

    if (p.t === 'portal') {
      const o = this.hoyo.piezas.find(q => q.t === 'portal' && q.par === p.par && q.i !== p.i);
      if (o) {
        this.linea(
          [this.P(p.x, p.v, y + 0.6), this.P(o.x, o.v, this.alto(o) + 0.6)],
          '#ff8ad0',
          3,
          false,
          [4, 10]
        );
      }
    }
  }

  /** El contorno de un acelerador, apoyado en el piso punto por punto */
  private alfombra(p: Pieza) {
    const [a, b] = this.huella(p);
    const y0 = this.alto(p);
    const l: [number, number][] = [];
    for (const [u, v, w, z] of [
      [-a, -b, a, -b],
      [a, -b, a, b],
      [a, b, -a, b],
      [-a, b, -a, -b]
    ]) {
      for (let k = 0; k < 8; k++) {
        l.push([u + ((w - u) * k) / 8, v + ((z - v) * k) / 8]);
      }
    }

    return l.map(([u, s]) => {
      const [x, v] = aHoyo(p, u * 0.98, s * 0.98);
      const y = this.altura(x, v);
      return this.P(x, v, (Math.abs(y - y0) < 1.7 * Math.hypot(u, s) ? y : y0) + 0.05);
    });
  }

  private asas(): Asa[] {
    const p = this.una;
    if (!p || this.herr !== 'mano' || p.fija || this.previa || (this.gesto && this.gesto.t !== 'asa')) {
      return [];
    }

    const a = con(p);
    const y = this.alto(p);
    const l: Asa[] = [];
    const pon = (k: string, u: number, s: number, h: number, ic: Asa['ic'], ang?: number, sube = 0) => {
      const [x, v] = aHoyo(p, u, s);
      const q = this.P(x, v, h);
      if (q.z < 1) {
        l.push({
          k,
          x,
          v,
          h,
          ic,
          sx: q.x,
          sy: q.y - sube,
          ...(ang === undefined ? {} : { a: this.angulo(p, ang) })
        } as unknown as Asa);
      }
    };

    const z = puntas(p);
    switch (p.t) {
      case 'recto':
      case 'escalera':
        pon('fin', 0, a.la / 2, p.h + a.su, 'flecha', 0);
        pon('ini', 0, -a.la / 2, p.h, 'flecha', 180);
        pon('ancho', -a.an / 2 - 0.2, 0, y, 'flecha', 90);
        pon('gira', a.an / 2 + 1, 0, y, 'gira');
        pon('rampa', 0, a.la / 2, p.h + a.su, 'alto', undefined, 52);
        break;
      case 'curva':
        pon('arco', z[1].l, z[1].s, p.h + a.su, 'flecha', z[1].a);
        pon('ancho', a.gr > 0 ? -a.an / 2 - 0.2 : a.an / 2 + 0.2, 0, y, 'flecha', a.gr > 0 ? 90 : -90);
        pon('gira', (a.gr > 0 ? 1 : -1) * (a.an / 2 + 1), 0, y, 'gira');
        pon('rampa', z[1].l, z[1].s, p.h + a.su, 'alto', undefined, 52);
        break;
      case 'esquina':
        pon('gira', (a.lado < 0 ? 1 : -1) * (a.an / 2 + 1), 0, y, 'gira');
        break;
      case 'disco':
        pon('radio', a.r, 0, y, 'flecha', -90);
        pon('gira', -a.r - 1, 0, y, 'gira');
        break;
      case 'anillo':
        pon('radio', a.r, 0, y, 'flecha', -90);
        pon('radio2', 0, -a.ri, y, 'flecha', 0);
        pon('gira', -a.r - 1, 0, y, 'gira');
        break;
      case 'forma':
      case 'trazo': {
        const n = a.pts.length / 3;
        const V = (i: number) => a.pts.slice(i * 3, i * 3 + 3);
        for (let i = 0; i < n; i++) {
          const q = V(i);
          const w = V((i + 1) % n);
          if (n < 60 && (p.t === 'forma' || i < n - 1)) {
            pon('m' + i, (q[0] + w[0]) / 2, (q[1] + w[1]) / 2, p.h + (q[2] + w[2]) / 2, 'mas');
          }
        }

        for (let i = 0; i < n; i++) {
          const q = V(i);
          pon('v' + i, q[0], q[1], p.h + q[2], 'punto');
        }

        const R = Math.max(...a.pts.filter((_, i) => i % 3 === 0)) + (p.t === 'trazo' ? a.an / 2 : 0);
        pon('gira', R + 1.2, 0, y, 'gira');
        if (p.t === 'trazo') {
          pon('anchoT', 0, 0, p.h, 'flecha', 90, 34);
        }

        if (this.vert >= 0 && this.vert < n) {
          const q = V(this.vert);
          pon('vh', q[0], q[1], p.h + q[2], 'alto', undefined, 50);
        }

        break;
      }
      case 'muro':
        if (a.as) {
          pon('largo2', -a.la / 2 - 0.5, 0, y, 'flecha', 90);
          pon('gira', a.la / 2 + 1, 0, y, 'gira');
          break;
        }

        pon('punta1', a.la / 2, 0, y + 0.5, 'flecha', -90);
        pon('punta0', -a.la / 2, 0, y + 0.5, 'flecha', 90);
        break;
      case 'caja':
      case 'movil':
      case 'torre':
        pon('largo', 0, a.la / 2 + 0.1, y, 'flecha', 0);
        pon('ancho', -a.an / 2 - 0.1, 0, y, 'flecha', 90);
        pon('gira', a.an / 2 + 0.9, 0, y, 'gira');
        if (p.t === 'movil') {
          pon('va', a.rx, a.rv, y + 0.2, 'va');
        }

        break;
      case 'ventilador':
        pon('largo2', 0, a.la, y + 1, 'flecha', 0);
        pon('gira', 1.5, 0, y + 1, 'gira');
        break;
      case 'aspa':
        pon('largo2', 0, a.la, y + 0.3, 'flecha', 0);
        break;
      case 'impulso':
        pon(
          'largo',
          0,
          a.la / 2 + 0.1,
          (([x, v]) => {
            const h = this.altura(x, v);
            return Math.abs(h - y) < a.la ? h : y;
          })(aHoyo(p, 0, a.la / 2 - 0.05)),
          'flecha',
          0
        );
        pon('ancho', -a.an / 2 - 0.1, 0, y, 'flecha', 90);
        pon('gira', a.an / 2 + 0.9, 0, y, 'gira');
        break;
      case 'adorno': {
        const r = (ADORNOS[a.q]?.r ?? 1) * a.s;
        pon('tam', -r - 0.1, 0, y, 'flecha', 90);
        pon('gira', r + 0.8, 0, y, 'gira');
        break;
      }
      case 'portal':
        pon('gira', 1.5, 0, y, 'gira');
        break;
      case 'viento':
        pon('gira', 0, 2.6, y, 'gira');
        break;
      case 'salto':
        pon('salto', 0, 0, y + a.al, 'alto');
        break;
    }

    if (
      esCamino(p) ||
      p.t === 'torre' ||
      p.t === 'gente' ||
      (p.t === 'adorno' && !(this.altura(p.x, p.v) === this.altura(p.x, p.v)))
    ) {
      pon('alza', 0, 0, y, 'alto', undefined, p.t === 'trazo' ? 78 : 40);
    }

    return l;
  }

  /** Ángulo en pantalla de una dirección de la pieza */
  private angulo(p: Pieza, a: number) {
    const [x, v] = [p.x, p.v];
    const y = this.alto(p);
    const e = (p.g + a + 90) * G;
    const q = this.P(x, v, y);
    const w = this.P(x + Math.cos(e), v + Math.sin(e), y);
    return Math.atan2(w.y - q.y, w.x - q.x);
  }

  private boton(a: Asa, activa: boolean) {
    const c = this.cx;
    const R = a.ic === 'mas' ? 9 : a.ic === 'punto' ? 11 : 17;
    const sel = a.ic === 'punto' && a.k === 'v' + this.vert;
    c.save();
    c.translate(a.sx, a.sy);
    c.beginPath();
    c.arc(0, 0, R, 0, 7);
    c.fillStyle = activa || sel ? '#ffc83d' : a.ic === 'mas' ? '#ffffffcc' : '#ffffff';
    c.strokeStyle = '#1d1538';
    c.lineWidth = 3;
    c.fill();
    c.stroke();
    c.strokeStyle = c.fillStyle = '#1d1538';
    c.lineCap = c.lineJoin = 'round';
    const pu = (x: number, y: number, g: number, s = 5.5) => {
      c.save();
      c.translate(x, y);
      c.rotate(g);
      c.beginPath();
      c.moveTo(s, 0);
      c.lineTo(-s * 0.7, s * 0.85);
      c.lineTo(-s * 0.7, -s * 0.85);
      c.closePath();
      c.fill();
      c.restore();
    };

    if (a.ic === 'flecha' || a.ic === 'va') {
      c.rotate(a.a ?? 0);
      pu(8, 0, 0);
      pu(-8, 0, Math.PI);
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(-5, 0);
      c.lineTo(5, 0);
      c.stroke();
    } else if (a.ic === 'alto') {
      pu(0, -8, -Math.PI / 2);
      pu(0, 8, Math.PI / 2);
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(0, -5);
      c.lineTo(0, 5);
      c.stroke();
    } else if (a.ic === 'gira') {
      c.lineWidth = 3;
      c.beginPath();
      c.arc(0, 0, 7.5, -2.4, 1.6);
      c.stroke();
      pu(-1, 7.5, Math.PI, 5);
    } else if (a.ic === 'mas') {
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(-4, 0);
      c.lineTo(4, 0);
      c.moveTo(0, -4);
      c.lineTo(0, 4);
      c.stroke();
    }

    c.restore();
  }

  private pintar() {
    const c = this.cx;
    const k = Math.min(2, devicePixelRatio);
    const W = innerWidth;
    const H = innerHeight;
    if (this.lz.width !== Math.round(W * k) || this.lz.height !== Math.round(H * k)) {
      this.lz.width = Math.round(W * k);
      this.lz.height = Math.round(H * k);
    }

    c.setTransform(k, 0, 0, k, 0, 0);
    c.clearRect(0, 0, W, H);
    if (this.previa) {
      return;
    }

    const g = this.gesto;
    for (const p of this.hoyo.piezas) {
      if (p.t === 'viento' && !(g?.t === 'mover' && g.l.some(q => q.i === p.i))) {
        this.flechaViento(p, p.x, p.v);
      }
    }

    if (g?.t !== 'mover') {
      for (const p of this.elegidas) {
        this.contorno(p, g?.t === 'asa' && g.tapa ? '#ff3d5e' : '#ffc83d');
      }
    }

    if (g?.t === 'mover') {
      const q = g.d;
      if (g.tapa) {
        this.contorno({ ...q }, '#ff3d5e');
        if (this.cursor) {
          this.rotulo('Tapa el hoyo', this.cursor, '#d81f45');
        }
      } else if (['negro', 'tornado'].includes(q.t)) {
        this.contorno({ ...q }, '#ffffff');
      } else if (q.t === 'viento') {
        this.flechaViento(q, q.x, q.v);
      }

      if (g.en) {
        const s = this.P(g.en[0], g.en[1], q.h);
        c.beginPath();
        c.arc(s.x, s.y, 13 + Math.sin(this.latido * 9) * 3, 0, 7);
        c.strokeStyle = '#1d1538';
        c.lineWidth = 9;
        c.stroke();
        c.strokeStyle = '#ffc83d';
        c.lineWidth = 5;
        c.stroke();
      }
    }

    if (g?.t === 'dibujo' && g.l.length > 1) {
      const p = this.deDibujo(g.l, g.h);
      if (p) {
        c.globalAlpha = 0.75;
        for (const q of caras(p)) {
          c.beginPath();
          q.p.forEach(([x, v], i) => {
            const s = this.P(x, v, q.h[i]);
            if (i) {
              c.lineTo(s.x, s.y);
            } else {
              c.moveTo(s.x, s.y);
            }
          });
          c.closePath();
          c.fillStyle = this.tema.piso;
          c.strokeStyle = this.tema.piso;
          c.lineWidth = 1;
          c.fill();
          c.stroke();
        }

        c.globalAlpha = 1;
        for (const b of bordes(p)) {
          this.linea([this.P(b.a[0], b.a[1], b.ha), this.P(b.b[0], b.b[1], b.hb)], '#ffffff', 3);
        }
      }
    }

    if (g?.t === 'marco') {
      c.fillStyle = '#ffc83d33';
      c.strokeStyle = '#ffc83d';
      c.lineWidth = 3;
      c.setLineDash([8, 6]);
      c.fillRect(g.x, g.y, g.x1 - g.x, g.y1 - g.y);
      c.strokeRect(g.x, g.y, g.x1 - g.x, g.y1 - g.y);
      c.setLineDash([]);
    }

    if (this.herr === 'pared' && this.cursor) {
      const b = this.bordeBajo(this.cursor.x, this.cursor.y);
      if (b) {
        this.linea(
          [this.P(b.b.a[0], b.b.a[1], b.b.ha + 0.3), this.P(b.b.b[0], b.b.b[1], b.b.hb + 0.3)],
          b.abierto ? '#7dff8a' : '#ff5b6e',
          7
        );
      }
    }

    if (this.herr === 'pared') {
      for (const p of this.hoyo.piezas) {
        if (p.ab?.length && esCamino(p)) {
          const ab = new Set(p.ab);
          for (const b of bordes(p)) {
            if (ab.has(b.k)) {
              this.linea(
                [this.P(b.a[0], b.a[1], b.ha + 0.05), this.P(b.b[0], b.b[1], b.hb + 0.05)],
                '#7dff8a',
                3,
                false,
                [6, 7]
              );
            }
          }
        }
      }
    }

    for (const p of this.hoyo.piezas) {
      if (
        p.t === 'cubo' &&
        p.po?.length &&
        !(g?.t === 'mover' && g.l.some(q => q.i === p.i)) &&
        !this.avs.some(a => a.p === p.i)
      ) {
        this.chapa(p);
      }
    }

    if (!g) {
      for (const a of this.avs) {
        const p = a.p ? this.pieza(a.p) : null;
        if (!p) {
          continue;
        }

        const s = this.P(p.x, p.v, this.alto(p) + 1.2);
        const b = Math.sin(this.latido * 5) * 3;
        if (s.z > 1) {
          continue;
        }

        c.beginPath();
        c.arc(s.x, s.y - 14 + b, 13, 0, 7);
        c.fillStyle = a.mal ? '#ff3d5e' : '#ffa51f';
        c.strokeStyle = '#fff';
        c.lineWidth = 3;
        c.fill();
        c.stroke();
        c.fillStyle = '#fff';
        c.font = '900 17px Rubik';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('!', s.x, s.y - 13 + b);
      }
    }

    const act = g?.t === 'asa' ? g.k : '';
    for (const a of this.asas()) {
      if (!act || a.k === act) {
        this.boton(a, a.k === act);
      }
    }

    if (g?.t === 'asa' && g.movio) {
      this.cartel(g);
    }
  }

  /** Chapita sobre las cajas con poderes propios: un rayo y cuántos son */
  private chapa(p: Pieza) {
    const c = this.cx;
    const q = this.P(p.x, p.v, this.alto(p) + 1.15);
    if (q.z > 1) {
      return;
    }

    const n = String(p.po!.length);
    c.save();
    c.translate(q.x, q.y - 13);
    c.font = '900 15px Rubik';
    const w = 23 + c.measureText(n).width;
    c.beginPath();
    c.roundRect(-w / 2 - 6, -12, w + 12, 24, 7);
    c.fillStyle = '#ffc83d';
    c.strokeStyle = '#1d1538';
    c.lineWidth = 3;
    c.fill();
    c.stroke();
    c.fillStyle = '#1d1538';
    const x = -w / 2 + 6;
    c.beginPath();
    [
      [2, -8],
      [-5, 1.5],
      [-0.5, 1.5],
      [-2, 8],
      [5, -1.8],
      [0.6, -1.8]
    ].forEach(([a, b], i) => (i ? c.lineTo(x + a, b) : c.moveTo(x + a, b)));
    c.closePath();
    c.fill();
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(n, x + 11, 1);
    c.restore();
  }

  private flechaViento(p: Pieza, x: number, v: number) {
    const y = this.m.salida.y + 2;
    const c = this.cx;
    const q = this.P(x, v, y);
    if (q.z > 1) {
      return;
    }

    const a = this.angulo({ ...p, x, v }, 0);
    const on = this.sel.has(p.i);
    c.save();
    c.translate(q.x, q.y);
    c.beginPath();
    c.arc(0, 0, 25, 0, 7);
    c.fillStyle = on ? '#ffc83d' : '#ffffff';
    c.strokeStyle = '#1d1538';
    c.lineWidth = 3;
    c.fill();
    c.stroke();
    c.rotate(a);
    c.strokeStyle = '#2aa9d8';
    c.lineWidth = 4;
    c.lineCap = 'round';
    for (const d of [-8, 0, 8]) {
      const s = ((((this.latido * 30 + d * 3) % 12) + 12) % 12) - 6;
      c.beginPath();
      c.moveTo(-9 + s, d);
      c.lineTo(5 + s, d);
      c.stroke();
    }

    c.restore();
  }

  /** Medida que se está cambiando, al lado del dedo */
  private cartel(g: Extract<Gesto, { t: 'asa' }>) {
    const p = this.pieza(g.i);
    const q = this.cursor;
    if (!p || !q || (this.facil && g.k !== 'alza')) {
      return;
    }

    const a = con(p);
    const T: Record<string, string> = {
      fin: `${r2(a.la)}`,
      ini: `${r2(a.la)}`,
      largo: `${r2(a.la)}`,
      largo2: `${r2(a.la)}`,
      ancho: `${r2(a.an)}`,
      anchoT: `${r2(a.an)}`,
      arco: `${r2(Math.abs(a.gr))}°`,
      gira: `${r2(((p.g % 360) + 360) % 360)}°`,
      rampa: `${a.su > 0 ? '+' : ''}${r2(a.su)}`,
      alza: `${r2(p.h)}`,
      radio: `${r2(a.r)}`,
      radio2: `${r2(a.ri)}`,
      tam: `×${r2(a.s)}`,
      salto: `${r2(a.al)}`,
      va: `${r2(a.rx)} ; ${r2(a.rv)}`,
      punta0: `${r2(a.la)}`,
      punta1: `${r2(a.la)}`
    };
    const t = T[g.k];
    if (t) {
      this.rotulo(t, q);
    }
  }

  private rotulo(t: string, q: { x: number; y: number }, col = '#1d1538') {
    const c = this.cx;
    c.font = '700 16px Rubik';
    const w = c.measureText(t).width + 18;
    const x = Math.min(q.x + 20, innerWidth - w - 6);
    c.fillStyle = col;
    c.beginPath();
    c.roundRect(x, q.y - 46, w, 28, 7);
    c.fill();
    c.fillStyle = '#fff';
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(t, x + 9, q.y - 31);
  }

  /* ---------------- qué hay debajo del dedo ---------------- */
  bajo(x: number, y: number, dedo = false, conFijas = false): Pieza | null {
    const { o, d } = this.casa.esc.rayo(x, y);
    let r: Pieza | null = null;
    let m = Infinity;
    for (const p of this.hoyo.piezas) {
      if (p.fija && !conFijas) {
        continue;
      }

      if (esCamino(p)) {
        const l = this.tris.get(p.i);
        if (l) {
          for (let i = 0; i < l.length; i += 9) {
            const t = rayoTri(o, d, l, i);
            if (t < m) {
              m = t;
              r = p;
            }
          }
        }

        continue;
      }

      const [a, b, y0, y1] = this.huella(p);
      const h = this.alto(p);
      const ho =
        p.t === 'hoyo' && !this.arriba
          ? [
              [a, b, -0.1, 0.3],
              [0.35, 0.35, 0, 3.3]
            ]
          : [[a + (dedo ? 0.15 : 0), b + (dedo ? 0.15 : 0), y0 - 0.1, y1 + 0.1]];
      for (const [u, w, e, f] of ho) {
        const t = rayoCaja(o, d, p.x, h, p.v, p.g, u, w, e, f) - 0.6;
        if (t < m) {
          m = t;
          r = p;
        }
      }
    }

    if (dedo && (!r || esCamino(r) || r.t === 'torre')) {
      let c = 27;
      for (const p of this.hoyo.piezas) {
        if (!esCamino(p) && p.t !== 'torre' && (!p.fija || conFijas)) {
          const s = this.P(p.x, p.v, this.alto(p) + 0.3);
          const q = Math.hypot(s.x - x, s.y - y);
          if (s.z < 1 && q < c) {
            c = q;
            r = p;
          }
        }
      }
    }

    return r;
  }

  private bordeBajo(
    x: number,
    y: number
  ): { p: Pieza; k: string; abierto: boolean; b: NonNullable<ReturnType<typeof bordeCerca>>['b'] } | null {
    let r: ReturnType<Editor['bordeBajo']> = null;
    let m = 34;
    for (const p of this.hoyo.piezas) {
      if (esCamino(p)) {
        for (const b of bordes(p)) {
          const u = this.P(b.a[0], b.a[1], b.ha);
          const w = this.P(b.b[0], b.b[1], b.hb);
          if (u.z > 1 || w.z > 1) {
            continue;
          }

          const d = distSeg(x, y, u.x, u.y, w.x, w.y);
          if (d < m) {
            m = d;
            r = { p, k: b.k, abierto: !!p.ab?.includes(b.k), b };
          }
        }
      }
    }

    return r;
  }

  private conGrupo(p: Pieza) {
    return p.gru ? this.hoyo.piezas.filter(q => q.gru === p.gru) : [p];
  }

  elegir(p: Pieza | null, suma = false) {
    if (!p) {
      if (!suma) {
        this.sel.clear();
      }
    } else {
      const l = this.conGrupo(p);
      if (suma) {
        const q = l.every(a => this.sel.has(a.i));
        for (const a of l) {
          if (q) {
            this.sel.delete(a.i);
          } else {
            this.sel.add(a.i);
          }
        }
      } else if (!this.sel.has(p.i)) {
        this.sel = new Set(l.map(a => a.i));
        this.vert = -1;
      }
    }

    this.ver();
  }

  herramienta(h: Herr) {
    this.herr = h;
    if (h !== 'mano') {
      this.sel.clear();
    }

    this.lz.dataset.h = h;
    this.ver();
    const T: Record<Herr, string> = {
      mano: '',
      marco: 'Arrastrá un recuadro para elegir varias piezas',
      dibujo: 'Dibujá el camino con el dedo',
      pared: 'Tocá un borde para sacarle o ponerle la pared',
      goma: 'Tocá lo que quieras borrar'
    };
    this.pista(T[h]);
  }

  pista(t: string) {
    const p = this.n.querySelector<HTMLElement>('.ed-pista')!;
    p.textContent = t;
    p.hidden = !t;
  }

  /* ---------------- gestos ---------------- */
  private enganchar() {
    const l = this.lz;
    l.addEventListener('pointerdown', e => this.baja(e));
    l.addEventListener('pointermove', e => this.mueve(e));
    l.addEventListener('pointerup', e => this.fin(e));
    l.addEventListener('pointercancel', e => this.fin(e, true));
    l.addEventListener('pointerleave', () => {
      if (!this.gesto) {
        this.cursor = null;
      }
    });
    l.addEventListener(
      'wheel',
      e => {
        e.preventDefault();
        this.acercar(Math.exp(e.deltaY * 0.0012), e.clientX, e.clientY);
      },
      { passive: false }
    );
    l.addEventListener('dblclick', e => {
      const p = this.una;
      const a = this.asaBajo(e.clientX, e.clientY);
      if (p && a?.k[0] === 'v' && a.k !== 'vh' && a.k !== 'va') {
        this.quitarVertice(p, +a.k.slice(1));
      }
    });
    const guia = (e: PointerEvent) => {
      if (this.vivo) {
        this.mano(e);
      }
    };

    addEventListener('pointerdown', guia);
    addEventListener('pointermove', guia);
    addEventListener('pointerup', e => {
      setTimeout(guia, 0, e);
    });
    addEventListener('keydown', this.tecla);
    addEventListener('keyup', this.sube);
    addEventListener('pagehide', this.yaSeVa);
    this.n.addEventListener('dragover', e => e.preventDefault());
    this.n.addEventListener('drop', e => {
      e.preventDefault();
      const f = e.dataTransfer?.files[0];
      if (f) {
        void hojas.abrirArchivo(this, f);
      }
    });
    this.n.addEventListener('click', e => {
      const b = (e.target as HTMLElement).closest<HTMLElement>(
        '[data-a],[data-h],[data-c],[data-k],[data-m]'
      );
      if (!b || b.closest('.ed-hoja')) {
        return;
      }

      if (b.dataset.h) {
        this.herramienta(b.dataset.h as Herr);
      } else if (b.dataset.c) {
        if (this.hojaAbierta === 'ambiente') {
          this.cerrarHoja();
        }

        this.elegirCajon(b.dataset.c);
      } else if (b.dataset.k) {
        this.irA(+b.dataset.k);
      } else if (b.dataset.m) {
        if (this.facil !== (b.dataset.m === '1')) {
          this.accion('modo');
        }
      } else {
        this.accion(b.dataset.a!);
      }
    });
    const t = this.n.querySelector<HTMLElement>('.ed-tira')!;
    t.addEventListener('scroll', () => this.orillas(), { passive: true });
    new ResizeObserver(() => this.orillas()).observe(t);
    this.n
      .querySelectorAll<HTMLElement>('[data-ir]')
      .forEach(
        b =>
          (b.onclick = () => t.scrollBy({ left: +b.dataset.ir! * t.clientWidth * 0.8, behavior: 'smooth' }))
      );
    t.addEventListener(
      'wheel',
      e => {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          t.scrollLeft += e.deltaY;
          e.preventDefault();
        }
      },
      { passive: false }
    );
    t.addEventListener('pointerdown', e => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-f]');
      if (!b || e.button) {
        return;
      }

      const f = FICHAS.find(q => q.id === b.dataset.f)!;
      this.gesto = { t: 'ficha', f, x: e.clientX, y: e.clientY };
      const id = e.pointerId;
      const m = (e: PointerEvent) => {
        if (e.pointerId !== id) {
          return;
        }

        const g = this.gesto;
        if (g?.t === 'ficha') {
          if (
            g.y - e.clientY > 14 ||
            (e.pointerType === 'mouse' && Math.hypot(g.x - e.clientX, g.y - e.clientY) > 8)
          ) {
            this.nacer(g.f, e.clientX, e.clientY);
          }
        } else if (g?.t === 'mover') {
          this.arrastrar(e.clientX, e.clientY, e.altKey);
        }
      };

      const s = (e: PointerEvent) => {
        if (e.pointerId !== id) {
          return;
        }

        removeEventListener('pointermove', m);
        removeEventListener('pointerup', s);
        removeEventListener('pointercancel', s);
        const g = this.gesto;
        this.gesto = null;
        if (g?.t === 'ficha') {
          if (e.type === 'pointerup') {
            this.agregar(g.f);
          }
        } else if (g?.t === 'mover') {
          this.dejar(g, e.type !== 'pointerup');
        }
      };

      addEventListener('pointermove', m);
      addEventListener('pointerup', s);
      addEventListener('pointercancel', s);
    });
  }

  private asaBajo(x: number, y: number, dedo = false): Asa | null {
    let r: Asa | null = null;
    let m = dedo ? 28 : 19;
    for (const a of this.asas()) {
      const d = Math.hypot(a.sx - x, a.sy - y) + (a.ic === 'mas' ? 5 : 0);
      if (d < m) {
        m = d;
        r = a;
      }
    }

    return r;
  }

  private baja(e: PointerEvent) {
    this.lz.setPointerCapture(e.pointerId);
    if (this.previa) {
      this.dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.gesto = { t: 'camara', orbita: true };
      return;
    }

    (document.activeElement as HTMLElement | null)?.blur?.();
    this.dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    this.cursor = { x: e.clientX, y: e.clientY };
    const x = e.clientX;
    const y = e.clientY;
    const dedo = e.pointerType !== 'mouse';
    if (this.dedos.size === 2) {
      const g = this.gesto;
      this.gesto = null;
      if (g?.t === 'mover') {
        this.dejar(g, true);
      } else if (g?.t === 'asa') {
        this.armar();
      }

      const [a, b] = [...this.dedos.values()];
      this.pinza = {
        d: Math.hypot(a.x - b.x, a.y - b.y),
        a: Math.atan2(b.y - a.y, b.x - a.x),
        x: (a.x + b.x) / 2,
        y: (a.y + b.y) / 2
      };
      return;
    }

    if (this.dedos.size > 2) {
      return;
    }

    if (e.button === 2 || e.button === 1 || this.espacio) {
      this.gesto = { t: 'camara', orbita: e.button === 2 };
      return;
    }

    if (e.button) {
      return;
    }

    if (this.herr === 'dibujo') {
      const h0 = this.elegirAltura(x, y);
      const q = this.punto(x, y, h0);
      if (q) {
        this.gesto = { t: 'dibujo', l: [q], h: h0 };
      }

      return;
    }

    if (this.herr === 'goma') {
      this.gesto = { t: 'goma', n: 0 };
      this.borrarBajo(x, y, dedo);
      return;
    }

    if (this.herr === 'pared') {
      const b = this.bordeBajo(x, y);
      if (b) {
        this.gesto = { t: 'pared', pone: b.abierto, vistos: new Set() };
        this.pared(b);
      } else {
        this.gesto = { t: 'camara', orbita: false };
      }

      return;
    }

    const a = this.asaBajo(x, y, dedo);
    const p = this.una;
    if (a && p) {
      let k = a.k;
      if (k[0] === 'm') {
        this.pasado.push(this.copia());
        this.futuro = [];
        const i = +k.slice(1);
        this.ponerVertice(p, i);
        k = 'v' + (i + 1);
        this.vert = i + 1;
      } else if (k[0] === 'v' && k !== 'vh' && k !== 'va') {
        this.vert = +k.slice(1);
        this.ver();
      }

      const s = this.P(p.x, p.v, this.alto(p));
      const s1 = this.P(p.x, p.v, this.alto(p) + 1);
      const q = this.punto(x, y, a.h) ?? [p.x, p.v];
      this.gesto = {
        t: 'asa',
        k,
        ini: JSON.stringify(this.hoyo.piezas),
        i: p.i,
        h: a.h,
        y,
        esc: Math.max(9, Math.hypot(s1.x - s.x, s1.y - s.y)),
        a0: Math.atan2(q[1] - p.v, q[0] - p.x) / G,
        x0: x,
        movio: a.k[0] === 'm'
      };
      return;
    }

    const suma = e.shiftKey || e.ctrlKey || e.metaKey;
    if (this.herr === 'marco' || (!this.facil && suma)) {
      const p = suma || this.herr !== 'marco' ? this.bajo(x, y, dedo, e.altKey) : null;
      if (p) {
        this.elegir(p, true);
        return;
      }

      this.gesto = { t: 'marco', x, y, x1: x, y1: y, suma };
      return;
    }

    const q = this.bajo(x, y, dedo, e.altKey);
    if (q) {
      const ya = this.sel.has(q.i);
      this.gesto = { t: 'toque', p: q, x, y, ya };
      if (!ya) {
        this.elegir(q);
      }

      return;
    }

    this.gesto = { t: 'camara', orbita: false };
    if (this.sel.size) {
      this.sel.clear();
      this.vert = -1;
      this.ver();
    }
  }

  private mueve(e: PointerEvent) {
    const a = this.dedos.get(e.pointerId);
    this.cursor = { x: e.clientX, y: e.clientY };
    if (!a) {
      this.lz.classList.toggle(
        'sobre',
        !this.previa &&
          this.herr === 'mano' &&
          !!(this.asaBajo(e.clientX, e.clientY) || this.bajo(e.clientX, e.clientY))
      );
      return;
    }

    const x0 = a.x;
    const y0 = a.y;
    a.x = e.clientX;
    a.y = e.clientY;
    if (this.previa) {
      if (e.pointerId === [...this.dedos.keys()][0]) {
        this.giro -= (a.x - x0) * 0.0062;
      }

      return;
    }

    if (this.dedos.size === 2 && this.pinza) {
      const [p, q] = [...this.dedos.values()];
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      const an = Math.atan2(q.y - p.y, q.x - p.x);
      const x = (p.x + q.x) / 2;
      const y = (p.y + q.y) / 2;
      const P = this.pinza;
      let g = an - P.a;
      if (g > Math.PI) {
        g -= 2 * Math.PI;
      }

      if (g < -Math.PI) {
        g += 2 * Math.PI;
      }

      this.acercar(P.d / Math.max(20, d), x, y);
      if (this.arriba) {
        this.correr(P.x, P.y, x, y);
      } else {
        this.girarCam((x - P.x) * 0.8, (y - P.y) * 0.8);
      }

      this.meta.yaw += g;
      this.pinza = { d, a: an, x, y };
      return;
    }

    if (this.dedos.size > 1) {
      return;
    }

    const g = this.gesto;
    const x = e.clientX;
    const y = e.clientY;
    if (!g) {
      return;
    }

    const dedo = e.pointerType !== 'mouse';
    switch (g.t) {
      case 'camara':
        if (g.orbita) {
          this.girarCam(x - x0, y - y0);
        } else {
          this.correr(x0, y0, x, y);
        }

        break;
      case 'marco':
        g.x1 = x;
        g.y1 = y;
        break;
      case 'dibujo': {
        const q = this.punto(x, y, g.h);
        const u = g.l[g.l.length - 1];
        if (q && Math.hypot(q[0] - u[0], q[1] - u[1]) > 0.3) {
          g.l.push(q);
        }

        break;
      }
      case 'goma':
        this.borrarBajo(x, y, dedo);
        break;
      case 'pared': {
        const b = this.bordeBajo(x, y);
        if (b) {
          this.pared(b);
        }

        break;
      }
      case 'toque':
        if (Math.hypot(x - g.x, y - g.y) > (dedo ? 9 : 5)) {
          if (g.p.fija && !e.altKey) {
            this.gesto = null;
            break;
          }

          this.tomar(g.p, g.x, g.y);
          this.arrastrar(x, y, e.altKey);
        }

        break;
      case 'mover':
        this.arrastrar(x, y, e.altKey);
        break;
      case 'asa':
        g.movio = true;
        this.tirarAsa(g, x, y, e.altKey);
        break;
    }
  }

  private fin(e: PointerEvent, corte = false) {
    this.dedos.delete(e.pointerId);
    if (this.dedos.size < 2) {
      this.pinza = null;
    }

    if (e.pointerType !== 'mouse') {
      this.cursor = null;
    }

    if (this.dedos.size) {
      this.gesto = null;
      return;
    }

    const g = this.gesto;
    this.gesto = null;
    if (!g) {
      return;
    }

    switch (g.t) {
      case 'mover':
        this.dejar(g, corte);
        break;
      case 'asa':
        this.tArm = 0;
        if (g.movio) {
          this.miraTapa(g);
          if (g.tapa) {
            this.hoyo.piezas = JSON.parse(g.ok ?? g.ini);
            this.noTapa();
          }

          const l = JSON.stringify(this.hoyo.piezas);
          if (l !== g.ini && g.k[0] !== 'm') {
            const f = this.hoyo.piezas;
            this.hoyo.piezas = JSON.parse(g.ini);
            const antes = this.copia();
            this.hoyo.piezas = f;
            this.despejar(foto(JSON.parse(g.ini)));
            if (this.pasado[this.pasado.length - 1] !== antes) {
              this.pasado.push(antes);
            }

            this.futuro = [];
            this.ultClave = '';
          }

          this.cambio();
          sonar('bloque', 0.5);
        }

        break;
      case 'dibujo':
        if (!corte) {
          this.trazar(g.l, g.h);
        }

        break;
      case 'goma':
        if (g.n) {
          this.cambio();
        }

        break;
      case 'pared':
        if (g.vistos.size) {
          this.cambio();
        }

        break;
      case 'toque':
        if (!corte && g.ya && this.sel.size > 1 && !g.p.gru) {
          this.sel.clear();
          this.elegir(g.p);
        }

        break;
      case 'marco': {
        const x0 = Math.min(g.x, g.x1);
        const x1 = Math.max(g.x, g.x1);
        const y0 = Math.min(g.y, g.y1);
        const y1 = Math.max(g.y, g.y1);
        if (!g.suma) {
          this.sel.clear();
        }

        if (x1 - x0 > 5) {
          for (const p of this.hoyo.piezas) {
            if (!p.fija) {
              const l = esCamino(p)
                ? caras(p).flatMap(c => c.p.map((q, i) => this.P(q[0], q[1], c.h[i])))
                : [this.P(p.x, p.v, this.alto(p))];
              if (l.every(s => s.z < 1 && s.x > x0 && s.x < x1 && s.y > y0 && s.y < y1)) {
                for (const q of this.conGrupo(p)) {
                  this.sel.add(q.i);
                }
              }
            }
          }
        }

        if (this.sel.size) {
          const s = new Set(this.sel);
          this.herramienta('mano');
          this.sel = s;
        }

        this.ver();
        break;
      }
    }

    this.revisarLuego();
  }

  private revisarLuego() {
    clearTimeout(this.tAv);
    this.tAv = window.setTimeout(() => this.revisar(), 150);
  }

  /* ---- arrastrar piezas ---- */
  /** Agarra lo elegido, con todo lo que tenga apoyado encima */
  private tomar(p: Pieza, x: number, y: number) {
    const C = this.elegidas;
    const l = [...C, ...encima(C.filter(esCamino), this.hoyo.piezas).filter(q => !this.sel.has(q.i))].filter(
      q => !q.fija || this.sel.has(q.i)
    );
    const h = esCamino(p) ? this.alto(p) : this.alto(p);
    const q = this.punto(x, y, h) ?? [p.x, p.v];
    this.gesto = {
      t: 'mover',
      l,
      p,
      ini: hechas(p),
      x: q[0],
      v: q[1],
      h,
      nueva: null,
      d: hechas(p),
      en: null,
      basura: false
    };
    this.armar(new Set(l.map(a => a.i)));
    this.armarFan(l);
    this.n.classList.add('moviendo');
    this.poner(this.gesto as Extract<Gesto, { t: 'mover' }>);
    sonar('voto');
  }

  crear(f: Ficha): Pieza {
    return { i: libreId(this.hoyo), t: f.t, x: 0, v: 0, h: 0, g: 0, ...structuredClone(f.p) };
  }

  /** Una ficha arrastrada desde la paleta */
  private nacer(f: Ficha, x: number, y: number) {
    const h = this.altBase();
    const p = this.crear(f);
    const q = this.punto(x, y, h) ?? [0, 0];
    p.x = r2(q[0]);
    p.v = r2(q[1]);
    p.h = f.t === 'torre' || f.t === 'gente' || f.t === 'adorno' ? r2(h - 0.6) : h;
    if (f.t === 'portal') {
      p.par = this.parLibre();
    }

    const g: Extract<Gesto, { t: 'mover' }> = {
      t: 'mover',
      l: [p],
      p,
      ini: hechas(p),
      x: q[0],
      v: q[1],
      h,
      nueva: f,
      d: hechas(p),
      en: null,
      basura: false
    };
    this.herramienta('mano');
    this.gesto = g;
    this.armarFan([p]);
    this.n.classList.add('moviendo');
    this.quitarMano();
    this.arrastrar(x, y, false);
    sonar('voto');
  }

  private altBase() {
    const c = this.una && esCamino(this.una) ? this.una : this.hoyo.piezas.filter(esCamino).pop();
    return c ? r2(c.h + (con(c).su || 0)) : 0;
  }

  parLibre() {
    return this.hoyo.piezas.reduce((a, p) => (p.t === 'portal' ? Math.max(a, (p.par ?? 0) + 1) : a), 0);
  }

  private cuadra(n: number, libre: boolean) {
    const p = this.facil ? 0.5 : this.paso;
    return !p || libre ? n : r2(Math.round(n / p) * p);
  }

  private arrastrar(x: number, y: number, libre: boolean) {
    const g = this.gesto;
    if (g?.t !== 'mover') {
      return;
    }

    this.cursor = { x, y };
    const q = this.punto(x, y, g.h);
    if (!q) {
      return;
    }

    const d = g.d;
    const t0 = g.ini;
    const caja = this.n.querySelector('.ed-abajo')!.getBoundingClientRect();
    g.basura = y > caja.top + 6 && x > caja.left;
    this.n.classList.toggle('tira', g.basura);
    d.x = r2(t0.x + q[0] - g.x);
    d.v = r2(t0.v + q[1] - g.v);
    d.g = t0.g;
    d.h = t0.h;
    g.en = null;
    const s = new Set(g.l.map(a => a.i));
    const solo = g.l.filter(esCamino).length === 1 && esCamino(d);
    if (solo && (this.facil || this.iman) && !libre) {
      const e = enganchar(
        d,
        this.hoyo.piezas.filter(a => !s.has(a.i)),
        this.facil ? 2.4 : 1.5
      );
      if (e) {
        d.x = e.x;
        d.v = e.v;
        d.g = e.g;
        d.h = e.h;
        g.en = e.en;
      } else {
        d.x = this.cuadra(d.x, libre);
        d.v = this.cuadra(d.v, libre);
      }
    } else {
      d.x = this.cuadra(d.x, libre);
      d.v = this.cuadra(d.v, libre);
      if (!esCamino(d) && !esVista(d) && (this.facil || this.iman) && !libre) {
        this.alCentro(d);
      }
    }

    const e = this.altura(d.x, d.v);
    if (d.t === 'adorno') {
      const t = this.torreEn(d.x, d.v, s);
      d.h = e === e ? e : t ? t.h : t0.h;
    }

    g.mira = true;
    this.poner(g);
    const T = performance.now();
    if (g.en && T - this.tG > 160 && !this.pegado) {
      sonar('pique', 0.5);
    }

    this.pegado = !!g.en;
    this.tG = T;
  }

  private pegado = false;
  private tTapa = 0;

  /** ¿Dejarlo así taparía un hoyo? Se ve en rojo antes de soltar */
  private miraTapa(g: Extract<Gesto, { t: 'mover' | 'asa' }>) {
    const t = performance.now();
    const h = this.hoyo;
    g.mira = false;
    if (g.t === 'asa') {
      g.tapa = tapones(h, foto(JSON.parse(g.ini))).length > 0;
      if (!g.tapa) {
        g.ok = JSON.stringify(h.piezas);
      }
    } else {
      const s = new Set(g.l.map(p => p.i));
      const { ini, d } = g;
      const l = g.l.map(hechas);
      mover(l, ini.x, ini.v, d.g - ini.g, d.x - ini.x, d.v - ini.v);
      g.tapa =
        !g.basura &&
        tapones({ ...h, piezas: [...h.piezas.filter(p => !s.has(p.i)), ...l] }, foto(h.piezas)).some(p =>
          s.has(p.i)
        );
    }

    this.tTapa = performance.now() + (performance.now() - t) * 3;
  }

  /** Los objetos se acomodan solos en el medio del camino */
  private alCentro(d: Pieza) {
    for (const p of this.hoyo.piezas) {
      if ((p.t === 'recto' || p.t === 'escalera') && this.tris.has(p.i)) {
        const a = con(p);
        const [l, s] = aPieza(p, d.x, d.v);
        if (Math.abs(l) < 0.4 && Math.abs(s) < a.la / 2) {
          [d.x, d.v] = aHoyo(p, 0, s);
          return;
        }
      } else if (p.t === 'disco' && Math.hypot(d.x - p.x, d.v - p.v) < 0.6) {
        d.x = p.x;
        d.v = p.v;
        return;
      }
    }
  }

  private poner(g: Extract<Gesto, { t: 'mover' }>) {
    if (!this.fan) {
      return;
    }

    const { ini, d } = g;
    const a = (d.g - ini.g) * G;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const x = d.x - (ini.x * c - ini.v * s);
    const v = d.v - (ini.x * s + ini.v * c);
    let y = d.h - ini.h;
    if (vaEnPiso(d) || d.t === 'ventilador') {
      const e = this.altura(d.x, d.v);
      y = e === e ? e : this.cerca(d.x, d.v);
    }

    this.fan.g.position.set(x, y, -v);
    this.fan.g.rotation.y = a;
  }

  private dejar(g: Extract<Gesto, { t: 'mover' }>, corte: boolean) {
    this.soltarFan();
    this.n.classList.remove('moviendo', 'tira');
    this.pegado = false;
    if (corte || (g.nueva && g.basura)) {
      this.armar();
      return;
    }

    if (g.basura) {
      this.quitar(g.l.filter(p => this.sel.has(p.i)));
      if (this.vivo) {
        this.armar();
      }

      return;
    }

    const cabe = this.hacer(
      () => {
        const { d, ini, l } = g;
        const P = this.hoyo.piezas;
        if (g.nueva) {
          P.push(...l);
          this.sel = new Set(l.map(p => p.i));
        }

        mover(l, ini.x, ini.v, d.g - ini.g, d.x - ini.x, d.v - ini.v, r2(d.h - ini.h));
        this.alCaer(l, g.nueva);
      },
      '',
      new Set(g.l.map(p => p.i))
    );
    this.armar();
    if (!cabe) {
      sonar('suelta');
      return;
    }

    sonar('bloque', 0.8);
    this.polvo(g.d);
    if (g.nueva) {
      this.visto();
    }
  }

  /** Lo que se acomoda solo al soltar: una salida por hoyo, nada en el aire en modo fácil, cada adorno con su torre */
  private alCaer(l: Pieza[], nueva: Ficha | null) {
    const P = this.hoyo.piezas;
    for (const p of l) {
      if (p.t === 'salida') {
        this.hoyo.piezas = this.hoyo.piezas.filter(q => q.t !== 'salida' || q.i === p.i);
      }

      if (nueva && p.t === 'portal') {
        this.pareja(p);
      }

      if (p.t === 'adorno') {
        this.conTorre(p);
      }

      if (this.facil && vaEnPiso(p) && !esVista(p)) {
        const m = compilar(aDatos({ ...this.hoyo, piezas: P.filter(esCamino) }, true), true);
        if (m.piso.length && suelo(m, p.x, -p.v) !== suelo(m, p.x, -p.v)) {
          const q = pisoCerca(m, p.x, p.v, 0.7);
          if (q && Math.hypot(q[0] - p.x, q[1] - p.v) < 5) {
            [p.x, p.v] = q;
          }
        }
      }
    }
  }

  /** Un adorno en el vacío trae su propia torre */
  private conTorre(p: Pieza) {
    const a = con(p);
    const P = this.hoyo.piezas;
    const d = ADORNOS[a.q];
    if (!d || d.anima === 'flota' || d.anima === 'vapor') {
      if (d && !this.torreEn(p.x, p.v)) {
        p.h = Math.max(p.h, 5);
      }

      return;
    }

    const m = compilar(aDatos({ ...this.hoyo, piezas: P.filter(esCamino) }, true), true);
    const y = suelo(m, p.x, -p.v);
    const t = this.torreEn(p.x, p.v);
    if (y === y) {
      p.h = r2(y);
      return;
    }

    if (t) {
      p.h = t.h;
      return;
    }

    const L = r2(d.r * a.s * 2 + 1.2);
    const gru = p.gru ?? this.grupoLibre();
    p.gru = gru;
    P.push({
      i: libreId(this.hoyo),
      t: 'torre',
      x: p.x,
      v: p.v,
      h: p.h,
      g: p.g,
      an: L,
      la: L,
      c: (p.i * 7) % 3,
      gru
    });
    if (this.sel.has(p.i)) {
      this.sel.add(P[P.length - 1].i);
    }
  }

  grupoLibre() {
    return this.hoyo.piezas.reduce((a, p) => Math.max(a, p.gru ?? 0), 0) + 1;
  }

  private pareja(p: Pieza) {
    const m = this.m;
    const q = this.lugarLibre(-p.x, -p.v, (x, v) => Math.hypot(x - p.x, v - p.v) > 5) ??
      pisoCerca(m, p.x + 2, p.v, 0.7) ?? [p.x + 3, p.v];
    this.hoyo.piezas.push({ i: libreId(this.hoyo), t: 'portal', x: q[0], v: q[1], h: 0, g: 0, par: p.par });
  }

  private polvo(p: Pieza) {
    const y = this.alto(p);
    this.casa.esc.part.emitir(16, {
      p: { x: p.x, y: y + 0.1, z: -p.v },
      col: ['#ffffff', this.tema.piso, this.tema.mec[1]],
      vel: 3,
      sube: 2,
      vida: 0.5,
      tam: 0.16,
      luz: 1.2
    });
  }

  /* ---- agregar tocando la ficha: el camino se arma solo, como vías de tren ---- */
  lugarLibre(x: number, v: number, vale: (x: number, v: number) => boolean = () => true) {
    const O = this.hoyo.piezas.filter(p => !esCamino(p) && !esVista(p) && p.t !== 'viento');
    for (const d of [1.7, 1.1]) {
      const q = pisoCerca(
        this.m,
        x,
        v,
        d > 1.5 ? 1 : 0.6,
        true,
        (a, b) =>
          vale(a, b) &&
          !O.some(p => Math.hypot(p.x - a, p.v - b) < d + Math.max(...this.huella(p).slice(0, 2)) * 0.5)
      );
      if (q) {
        return q;
      }
    }

    return null;
  }

  agregar(f: Ficha) {
    if (f.t === 'salida') {
      const s = this.hoyo.piezas.find(p => p.t === 'salida');
      if (s) {
        this.herramienta('mano');
        this.sel = new Set([s.i]);
        this.ver();
        this.mirar(s.x, s.v, this.alto(s));
        aviso('Ya hay una salida: arrastrala adonde quieras.');
        return;
      }
    }

    const c = this.punto(innerWidth / 2, innerHeight * 0.45, this.altBase()) ?? [0, 0];
    const p = this.crear(f);
    this.quitarMano();
    this.herramienta('mano');
    this.hacer(() => {
      const P = this.hoyo.piezas;
      const C = P.filter(esCamino);
      const sel = this.ultSel && this.pieza(this.ultSel);
      if (esCamino(p)) {
        const cand = [...(sel && esCamino(sel) ? [sel] : []), ...[...C].reverse()];
        const w =
          puntas(p).length > 2
            ? puntas(p).reduce(
                (b, u, i, l) => (Math.abs(Math.abs(u.a) - 180) < Math.abs(Math.abs(l[b].a) - 180) ? i : b),
                0
              )
            : 0;
        let ok = false;
        let base: Pieza | null = null;
        for (const b of cand) {
          const ks = puntasLibres(b, P).sort((x, y) =>
            puntas(b).length === 2 ? y - x : Math.abs(puntas(b)[x].a) - Math.abs(puntas(b)[y].a)
          );
          for (const k of ks) {
            pegar(p, w, b, k);
            if (
              !C.some(q =>
                caras(p).some(a => {
                  const x = a.p.reduce((s, z) => s + z[0], 0) / a.p.length;
                  const v = a.p.reduce((s, z) => s + z[1], 0) / a.p.length;
                  return caras(q).some(z => dentroDe(z.p, x, v));
                })
              )
            ) {
              ok = true;
              base = b;
              break;
            }
          }

          if (ok) {
            break;
          }
        }

        if (!ok) {
          const b = this.limites();
          p.g = 0;
          p.x = C.length ? r2(b.x1 + 8) : r2(c[0]);
          p.v = r2(C.length ? (b.v0 + b.v1) / 2 : c[1]);
          p.h = this.altBase();
        }

        P.push(p);
        if (base) {
          this.correrHoyo(base, p);
        }
      } else if (f.t === 'torre' || f.t === 'gente' || f.t === 'adorno') {
        const r = Math.max(...this.huella({ ...p, h: 0 }).slice(0, 2));
        const T =
          f.t === 'adorno'
            ? P.find(
                t =>
                  t.t === 'torre' &&
                  !P.some(a => a.t === 'adorno' && this.torreEn(a.x, a.v) === t) &&
                  Math.min(con(t).an, con(t).la) / 2 >= r * 0.8
              )
            : null;
        if (T) {
          p.x = T.x;
          p.v = T.v;
          p.h = T.h;
        } else {
          p.h = r2(this.altBase() - 0.6);
          const libre = (x: number, v: number) => {
            for (let k = 0; k < 12; k++) {
              for (const e of [0, 0.5, 1]) {
                const y = this.altura(
                  x + Math.cos((k * Math.PI) / 6) * (r + 1.2) * e,
                  v + Math.sin((k * Math.PI) / 6) * (r + 1.2) * e
                );
                if (y === y) {
                  return false;
                }
              }
            }

            return !P.some(
              t =>
                (t.t === 'torre' || t.t === 'gente') &&
                Math.hypot(t.x - x, t.v - v) < r + Math.max(con(t).an ?? 2, con(t).la ?? 2) * 0.7
            );
          };

          let ok = false;
          for (let R = 0; R < 60 && !ok; R += 1) {
            for (let k = 0; k < 16 && !ok; k++) {
              const x = c[0] + Math.cos((k * Math.PI) / 8 + 0.3) * R;
              const v = c[1] + Math.sin((k * Math.PI) / 8 + 0.3) * R;
              if (libre(x, v)) {
                p.x = r2(x);
                p.v = r2(v);
                ok = true;
              }
            }
          }
        }

        P.push(p);
        this.sel = new Set([p.i]);
        if (f.t === 'adorno') {
          this.conTorre(p);
        }
      } else if (f.t === 'viento') {
        const s = P.find(q => q.t === 'salida') ?? { x: 0, v: 0 };
        p.x = r2(s.x - 5 - P.filter(q => q.t === 'viento').length * 2.5);
        p.v = s.v;
        P.push(p);
      } else {
        const b = sel && esCamino(sel) ? [sel.x, sel.v] : c;
        const q =
          this.lugarLibre(b[0], b[1]) ?? this.lugarLibre(c[0], c[1]) ?? pisoCerca(this.m, b[0], b[1]) ?? b;
        p.x = r2(q[0]);
        p.v = r2(q[1]);
        if (['muro', 'ventilador', 'impulso', 'portal'].includes(f.t)) {
          p.g = this.rumboEn(p.x, p.v);
        }

        if (f.t === 'portal') {
          p.par = this.parLibre();
          P.push(p);
          this.pareja(p);
        } else {
          P.push(p);
        }
      }

      if (!this.sel.has(p.i)) {
        this.sel = new Set([p.i]);
      }
    });
    this.ultSel = p.i;
    sonar('bloque', 0.8);
    this.polvo(p);
    this.mirar(p.x, p.v, this.alto(p));
    this.visto();
  }

  private ultSel = 0;

  private rumboEn(x: number, v: number) {
    for (const p of this.hoyo.piezas) {
      if (p.t === 'recto' || p.t === 'escalera') {
        const [l, s] = aPieza(p, x, v);
        if (Math.abs(l) < con(p).an / 2 && Math.abs(s) < con(p).la / 2) {
          return p.g;
        }
      }
    }

    return 0;
  }

  /** Al alargar el recorrido en modo fácil, el hoyo se va solo a la punta nueva */
  private correrHoyo(base: Pieza, p: Pieza) {
    if (!this.facil) {
      return;
    }

    const H = this.hoyo.piezas.filter(q => q.t === 'hoyo');
    if (H.length !== 1) {
      return;
    }

    let b: Pieza | undefined = base;
    for (let k = 0; b && !encima([b], this.hoyo.piezas).includes(H[0]); k++) {
      const e = puntaDe(b, 0);
      const q: Pieza = b;
      if (k > 3 || !e || (!con(b).su && b.t !== 'escalera' && b.t !== 'trazo')) {
        return;
      }

      const a = (e.a + 90) * G;
      b = this.hoyo.piezas.find(
        o =>
          o !== q &&
          o !== p &&
          esCamino(o) &&
          caras(o).some(c => dentroDe(c.p, e.x + Math.cos(a) * 0.3, e.v + Math.sin(a) * 0.3))
      );
    }

    if (!b) {
      return;
    }

    const u = puntas(p);
    const z = u.length === 2 ? u[1] : null;
    let q: [number, number] = aHoyo(p, 0, 0);
    if (z) {
      const e = puntaDe(p, 1)!;
      const a = (e.a + 90) * G;
      q = [e.x - Math.cos(a) * 1.7, e.v - Math.sin(a) * 1.7];
    } else if (p.t === 'anillo') {
      q = aHoyo(p, 0, (con(p).r + con(p).ri) / 2);
    }

    const m = compilar(aDatos(this.hoyo, true), true);
    const w = pisoCerca(
      m,
      q[0],
      q[1],
      0.95,
      true,
      (x, v) => Math.hypot(x - m.salida.x, v + m.salida.z) > 1.5
    );
    if (w) {
      H[0].x = w[0];
      H[0].v = w[1];
    }
  }

  /* ---- camino dibujado ---- */
  private elegirAltura(x: number, y: number) {
    const p = this.bajo(x, y);
    if (p && esCamino(p)) {
      for (let i = 0, h = this.alto(p); i < 4; i++) {
        const q = this.punto(x, y, h);
        if (!q) {
          break;
        }

        const n = this.altura(q[0], q[1]);
        if (n !== n) {
          return h;
        }

        if (Math.abs(n - h) < 0.01) {
          return n;
        }

        h = n;
      }
    }

    let m = 60;
    let h = this.altBase();
    for (const p of this.hoyo.piezas) {
      if (esCamino(p)) {
        for (const k of puntas(p).keys()) {
          const u = puntaDe(p, k)!;
          const s = this.P(u.x, u.v, u.h);
          const d = Math.hypot(s.x - x, s.y - y);
          if (d < m) {
            m = d;
            h = u.h;
          }
        }
      }
    }

    return h;
  }

  private deDibujo(l: number[][], h: number): Pieza | null {
    const s = [...l];
    const n = s.length;
    let L = 0;
    for (let i = 1; i < n; i++) {
      L += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);
    }

    if (L < 1.5) {
      return null;
    }

    const an = this.facil ? 4.4 : this.anchoT;
    let h1 = h;
    // la punta que arranca o termina cerca de un camino se engancha a su borde
    const pega = (i: number) => {
      const [x, v] = s[i];
      const y = this.altura(x, v);
      if (y === y) {
        if (i) {
          h1 = y;
        }

        return;
      }

      let m = 2.6;
      let b: { x: number; v: number; h: number; nx: number; nv: number } | null = null;
      for (const p of this.hoyo.piezas) {
        if (esCamino(p)) {
          for (const e of bordes(p)) {
            const d = distSeg(x, v, e.a[0], e.a[1], e.b[0], e.b[1]);
            if (d < m) {
              m = d;
              b = {
                x: (e.a[0] + e.b[0]) / 2,
                v: (e.a[1] + e.b[1]) / 2,
                h: (e.ha + e.hb) / 2,
                nx: e.nx,
                nv: e.nv
              };
            }
          }
        }
      }

      if (!b) {
        return;
      }

      const q = [
        [b.x - b.nx * 0.3, b.v - b.nv * 0.3],
        [b.x + b.nx * 1.6, b.v + b.nv * 1.6]
      ];
      if (i) {
        h1 = b.h;
        while (s.length > 2 && Math.hypot(s[s.length - 1][0] - q[1][0], s[s.length - 1][1] - q[1][1]) < 1.6) {
          s.pop();
        }

        s.push(q[1], q[0]);
      } else {
        while (s.length > 2 && Math.hypot(s[0][0] - q[1][0], s[0][1] - q[1][1]) < 1.6) {
          s.shift();
        }

        s.unshift(q[0], q[1]);
      }
    };

    pega(n - 1);
    pega(0);
    // alisa el pulso sin tocar las puntas y se queda con los puntos justos
    let z: number[][] = [s[0]];
    for (let i = 1; i < s.length; i++) {
      const u = z[z.length - 1];
      const w = s[i];
      const d = Math.hypot(w[0] - u[0], w[1] - u[1]);
      const k = Math.floor(d / 0.4);
      for (let j = 1; j <= k; j++) {
        z.push([u[0] + ((w[0] - u[0]) * j * 0.4) / d, u[1] + ((w[1] - u[1]) * j * 0.4) / d]);
      }
    }

    z.push(s[s.length - 1]);
    const W = Math.max(2, Math.round(an * 0.8));
    for (let q = 0; q < 3; q++) {
      z = z.map((a, i) => {
        const k = Math.min(W, i, z.length - 1 - i);
        if (!k) {
          return a;
        }

        let x = 0;
        let y = 0;
        for (let j = -k; j <= k; j++) {
          x += z[i + j][0];
          y += z[i + j][1];
        }

        return [x / (2 * k + 1), y / (2 * k + 1)];
      });
    }

    const q: number[][] = [z[0]];
    for (const a of simplificar(z, 0.1).slice(1, -1)) {
      const u = q[q.length - 1];
      if (Math.hypot(a[0] - u[0], a[1] - u[1]) > 1.7) {
        q.push(a);
      }
    }

    const fin = z[z.length - 1];
    if (q.length > 1 && Math.hypot(fin[0] - q[q.length - 1][0], fin[1] - q[q.length - 1][1]) < 1.7) {
      q.pop();
    }

    q.push(fin);
    let T = 0;
    const D = [0];
    for (let i = 1; i < q.length; i++) {
      D.push((T += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])));
    }

    const x = r2(q.reduce((a, b) => a + b[0], 0) / q.length);
    const v = r2(q.reduce((a, b) => a + b[1], 0) / q.length);
    return {
      i: libreId(this.hoyo),
      t: 'trazo',
      x,
      v,
      h,
      g: 0,
      an,
      pts: q.flatMap((a, i) => [r2(a[0] - x), r2(a[1] - v), r2(((h1 - h) * D[i]) / (T || 1))])
    };
  }

  anchoT = 4.4;

  private trazar(l: number[][], h: number) {
    const p = this.deDibujo(l, h);
    if (!p) {
      return;
    }

    const C = this.hoyo.piezas.filter(esCamino);
    const H = this.hoyo.piezas.filter(q => q.t === 'hoyo');
    const base = C.find(q => H.length === 1 && encima([q], this.hoyo.piezas).includes(H[0]));
    const y = this.altura(l[l.length - 1][0], l[l.length - 1][1]);
    this.hacer(() => {
      this.hoyo.piezas.push(p);
      const u = puntaDe(p, 0)!;
      if (base && y !== y && caras(base).some(c => dentroDe(c.p, u.x, u.v))) {
        this.correrHoyo(base, p);
      }
    });
    this.ultSel = p.i;
    sonar('bloque');
    this.polvo(p);
    if (this.facil) {
      this.herramienta('mano');
      this.sel = new Set([p.i]);
      this.ver();
    }

    this.visto();
  }

  /* ---- goma y paredes ---- */
  private borrarBajo(x: number, y: number, dedo: boolean) {
    const g = this.gesto;
    if (g?.t !== 'goma') {
      return;
    }

    const p = this.bajo(x, y, dedo);
    if (!p || !this.puedeIrse([p])) {
      return;
    }

    if (!g.n) {
      this.pasado.push(this.copia());
      this.futuro = [];
    }

    g.n++;
    this.polvo(p);
    this.hoyo.piezas = this.hoyo.piezas.filter(
      q => q !== p && !(p.t === 'portal' && q.t === 'portal' && q.par === p.par)
    );
    sonar('caida', 0.4);
    this.armar();
  }

  private avisado = 0;

  /** En modo fácil siempre quedan una salida, un hoyo y un pedazo de camino */
  private puedeIrse(l: Pieza[]) {
    if (!this.facil) {
      return true;
    }

    const s = new Set(l.map(p => p.i));
    const q = this.hoyo.piezas.filter(p => !s.has(p.i));
    const f =
      !q.some(p => p.t === 'salida') && l.some(p => p.t === 'salida')
        ? 'La salida tiene que estar: movela en vez de borrarla.'
        : !q.some(p => p.t === 'hoyo') && l.some(p => p.t === 'hoyo')
          ? 'El hoyo tiene que estar: movelo en vez de borrarlo.'
          : !q.some(esCamino) && l.some(esCamino)
            ? 'Ese es el último pedazo de camino.'
            : '';
    if (f && performance.now() - this.avisado > 1500) {
      this.avisado = performance.now();
      aviso(f);
    }

    return !f;
  }

  quitar(l = this.elegidas) {
    if (!l.length || !this.puedeIrse(l)) {
      return;
    }

    const s = new Set(l.map(p => p.i));
    const pares = new Set(l.filter(p => p.t === 'portal').map(p => p.par));
    this.hacer(() => {
      this.hoyo.piezas = this.hoyo.piezas.filter(p => !s.has(p.i) && !(p.t === 'portal' && pares.has(p.par)));
      this.sel.clear();
    });
    sonar('caida', 0.5);
  }

  private pared(b: NonNullable<ReturnType<Editor['bordeBajo']>>) {
    const g = this.gesto;
    if (g?.t !== 'pared') {
      return;
    }

    const c = b.p.i + b.k;
    if (g.vistos.has(c) || b.abierto !== g.pone) {
      return;
    }

    if (!g.vistos.size) {
      this.pasado.push(this.copia());
      this.futuro = [];
    }

    g.vistos.add(c);
    const s = new Set(b.p.ab ?? []);
    if (g.pone) {
      s.delete(b.k);
    } else {
      s.add(b.k);
    }

    b.p.ab = s.size ? [...s] : undefined;
    if (!b.p.ab) {
      delete b.p.ab;
    }

    this.armar();
    sonar('pique', 0.6);
  }

  /* ---- manijas ---- */
  private tirarAsa(g: Extract<Gesto, { t: 'asa' }>, x: number, y: number, libre: boolean) {
    const P = (this.hoyo.piezas = JSON.parse(g.ini) as Pieza[]);
    const p = P.find(q => q.i === g.i)!;
    const a = con(p);
    const q = this.punto(x, y, g.h);
    if (!q) {
      return;
    }

    const [l, s] = aPieza(p, q[0], q[1]);
    const C = (n: number, min: number) => Math.max(min, this.cuadra(n, libre));
    const paso = this.facil ? 0.3 : this.paso ? Math.min(0.25, this.paso) : 0.01;
    const H = (n: number) => r2(libre ? n : Math.round(n / paso) * paso);
    const dy = (g.y - y) / g.esc;
    const cola = (f: () => void) => (this.sigue || this.facil ? conCola(p, P, f) : f());
    switch (g.k) {
      case 'fin':
        cola(() => {
          const n = C(s + a.la / 2, 0.6);
          const d = (n - a.la) / 2;
          if (!(this.sigue || this.facil)) {
            [p.x, p.v] = aHoyo(p, 0, d);
          }

          p.la = n;
        });
        break;
      case 'ini': {
        const n = C(a.la / 2 - s, 0.6);
        [p.x, p.v] = aHoyo(p, 0, (a.la - n) / 2);
        p.la = n;
        break;
      }
      case 'ancho':
        p.an = C(Math.abs(l) * 2, 0.3);
        break;
      case 'anchoT':
        p.an = C(Math.max(0.4, a.an + (x - g.x0) * 0.02), 0.4);
        break;
      case 'largo':
        p.la = C(Math.abs(s) * 2, 0.3);
        break;
      case 'largo2':
        p.la = C(p.t === 'aspa' ? Math.hypot(l, s) : p.t === 'muro' ? Math.hypot(l, s) * 2 - 1 : s, 0.6);
        break;
      case 'tam':
        p.s = clamp(r2(Math.hypot(l, s) / (ADORNOS[a.q]?.r ?? 1)), 0.2, 12);
        break;
      case 'arco': {
        const d = Math.sign(a.gr) || 1;
        const f = Math.atan2(s, a.r - l * d) / G + Math.abs(a.gr) / 2;
        const n = clamp(libre ? f : Math.round((f < -60 ? f + 360 : f) / 15) * 15, 5, 345);
        cola(() => {
          p.gr = r2(n * d);
        });
        break;
      }
      case 'radio':
        p.r = C(Math.hypot(l, s), 0.6);
        if (p.t === 'anillo') {
          p.ri = Math.min(a.ri, p.r - 0.5);
        }

        break;
      case 'radio2':
        p.ri = clamp(C(Math.hypot(l, s), 0.1), 0.1, a.r - 0.5);
        break;
      case 'rampa':
        cola(() => {
          p.su = H(a.su + dy);
        });
        break;
      case 'alza': {
        const d = H(p.h + dy) - p.h;
        if (esCamino(p)) {
          mover([p], 0, 0, 0, 0, 0, d);
        } else if (p.t === 'torre') {
          for (const b of P) {
            if (b === p) {
              p.h = r2(p.h + d);
            } else if (b.t === 'adorno' && Math.abs(b.h - a.h) < 0.02) {
              const [u, w] = aPieza(p, b.x, b.v);
              if (Math.abs(u) <= a.an / 2 && Math.abs(w) <= a.la / 2) {
                b.h = r2(b.h + d);
              }
            }
          }
        } else {
          p.h = r2(p.h + d);
        }

        break;
      }
      case 'salto':
        p.al = Math.max(0.3, H(a.al + dy));
        break;
      case 'va':
        p.rx = this.cuadra(l, libre);
        p.rv = this.cuadra(s, libre);
        break;
      case 'vh':
        p.pts![this.vert * 3 + 2] = H(p.pts![this.vert * 3 + 2] + dy);
        break;
      case 'punta0':
      case 'punta1': {
        const o = aHoyo(p, ((g.k === 'punta1' ? -1 : 1) * a.la) / 2, 0);
        const z = [this.cuadra(q[0], libre), this.cuadra(q[1], libre)];
        const [u, w] = g.k === 'punta1' ? [o, z] : [z, o];
        const n = Math.hypot(w[0] - u[0], w[1] - u[1]);
        if (n < 0.3) {
          break;
        }

        p.x = r2((u[0] + w[0]) / 2);
        p.v = r2((u[1] + w[1]) / 2);
        p.la = r2(n);
        p.g = r2(Math.atan2(w[1] - u[1], w[0] - u[0]) / G);
        break;
      }
      case 'gira': {
        const d = Math.atan2(q[1] - p.v, q[0] - p.x) / G - g.a0;
        const f = libre
          ? r2(d)
          : this.sigue || this.facil || !esCamino(p)
            ? Math.round((p.g + d) / 15) * 15 - p.g
            : Math.round(d / 5) * 5;
        this.girarPieza(p, P, f);
        break;
      }
      default:
        if (g.k[0] === 'v') {
          const i = +g.k.slice(1);
          const [u, w] = aPieza(p, this.cuadra(q[0], libre), this.cuadra(q[1], libre));
          if (p.pts && i * 3 < p.pts.length) {
            p.pts[i * 3] = r2(u);
            p.pts[i * 3 + 1] = r2(w);
          }
        }
    }

    g.mira = true;
    const t = performance.now();
    if (t > this.tG) {
      this.armar();
      this.tG = performance.now() + Math.max(30, (performance.now() - t) * 1.6);
      this.tArm = 0;
    } else {
      this.tArm = this.tG;
    }
  }

  private girarPieza(p: Pieza, P: Pieza[], d: number) {
    if (!d) {
      return;
    }

    if (!esCamino(p)) {
      if (p.t === 'torre') {
        const s = P.filter(b => b.t === 'adorno' && b.gru && b.gru === p.gru);
        mover([p, ...s], p.x, p.v, d, 0, 0);
      } else {
        p.g = r2(p.g + d);
      }

      return;
    }

    const dos = puntas(p).length === 2;
    const u = dos ? puntaDe(p, 0)! : null;
    const suelta = !u || puntasLibres(p, P).includes(0) || !(this.sigue || this.facil);
    const c = suelta ? [] : cola(p, 1, P);
    const T = [p, ...c];
    mover([...T, ...encima(T, P)], suelta ? p.x : u!.x, suelta ? p.v : u!.v, d, 0, 0);
  }

  /* ---- vértices ---- */
  ponerVertice(p: Pieza, i: number) {
    const l = p.pts!;
    const n = l.length / 3;
    const j = (i + 1) % n;
    l.splice((i + 1) * 3, 0, ...[0, 1, 2].map(k => r2((l[i * 3 + k] + l[j * 3 + k]) / 2)));
    if (p.ab) {
      p.ab = p.ab.flatMap(k => {
        const m = /^([edi])(\d+)$/.exec(k);
        if (!m) {
          return [k];
        }

        const q = +m[2];
        if (q < i) {
          return [k];
        }

        if (q === i) {
          return [k, m[1] + (q + 1)];
        }

        return [m[1] + (q + 1)];
      });
    }
  }

  quitarVertice(p: Pieza, i: number) {
    const n = p.pts!.length / 3;
    if (n <= (p.t === 'forma' ? 3 : 2)) {
      aviso(
        p.t === 'forma'
          ? 'Una forma necesita por lo menos tres puntas.'
          : 'Un camino necesita por lo menos dos puntas.'
      );
      return;
    }

    this.hacer(() => {
      p.pts!.splice(i * 3, 3);
      if (p.ab) {
        p.ab = [
          ...new Set(
            p.ab.flatMap(k => {
              const m = /^([edi])(\d+)$/.exec(k);
              if (!m) {
                return [k];
              }

              const q = +m[2];
              if (q < i) {
                return [k];
              }

              if (q === i) {
                return [];
              }

              return [m[1] + (q - 1)];
            })
          )
        ];
      }

      this.vert = -1;
    });
  }

  /* ---------------- acciones ---------------- */
  accion(a: string) {
    const T = (f: (p: Pieza) => void, c = a) =>
      this.hacer(() => this.elegidas.forEach(f), c + [...this.sel].join());
    switch (a) {
      case 'salir':
        this.salir();
        break;
      case 'archivo':
        hojas.misMapasEd(this);
        break;
      case 'nombre':
        hojas.delMapa(this);
        break;
      case 'deshacer':
        this.deshacer();
        break;
      case 'rehacer':
        this.rehacer();
        break;
      case 'probar':
        this.probar();
        break;
      case 'como':
        this.casa.opciones(() => this.probar());
        break;
      case 'vista':
        this.vista();
        break;
      case 'encuadrar':
        this.encuadrar();
        break;
      case 'cerca':
        this.acercar(0.72);
        break;
      case 'lejos':
        this.acercar(1.38);
        break;
      case 'grilla':
        this.grilla = !this.grilla;
        this.piso.visible = this.grilla;
        this.pref();
        this.ver();
        break;
      case 'iman':
        this.iman = !this.iman;
        this.pref();
        this.ver();
        break;
      case 'datos':
        hojas.propiedades(this);
        break;
      case 'modo':
        this.facil = !this.facil;
        this.pref();
        if (this.facil) {
          this.cerrarHoja();
          if (this.herr === 'marco') {
            this.herramienta('mano');
          }
        }

        this.ver();
        aviso(this.facil ? 'Modo fácil' : 'Modo experto: números, paredes, grupos y atajos');
        if (!this.facil && innerWidth > 900) {
          hojas.propiedades(this);
          this.encuadrar();
        }

        break;
      case 'ambiente':
        hojas.ambiente(this);
        break;
      case 'avisos':
        hojas.lista(this, this.avs);
        break;
      case 'mas-hoyo':
        this.nuevoHoyo();
        break;
      case 'hoyos':
        hojas.hoyos(this);
        break;
      case 'girar':
        this.girar(this.facil ? 45 : 15);
        break;
      case 'mayor':
        T(p => this.escalar(p, 1));
        break;
      case 'menor':
        T(p => this.escalar(p, -1));
        break;
      case 'subir':
      case 'bajar':
        this.subir(a === 'subir' ? 1 : -1);
        break;
      case 'copiar':
        this.duplicar();
        break;
      case 'basura':
        this.quitar();
        break;
      case 'pintar':
        hojas.colores(this);
        break;
      case 'cambiar':
        T(p => {
          if (p.t === 'caja' || p.t === 'movil') {
            p.as = ((p.as ?? 0) + 1) % 13;
          } else if (p.t === 'adorno' || p.t === 'torre') {
            p.c = ((p.c ?? 0) + 1) % 6;
            delete p.col;
          } else if (p.t === 'aspa') {
            p.n = (con(p).n % 6) + 1;
          } else if (p.t === 'curva') {
            p.gr = -con(p).gr;
          } else if (p.t === 'esquina') {
            p.lado = -(p.lado ?? 1);
          }
        });
        break;
      case 'poderes':
        ventanaCajas(this.cajas());
        break;
      case 'espejo':
        this.hacer(() => {
          const l = this.elegidas;
          const x = l.reduce((s, p) => s + p.x, 0) / l.length;
          espejo(l, x);
        });
        break;
      case 'grupo':
        this.agrupar();
        break;
      case 'candado':
        T(p => {
          if (p.fija) {
            delete p.fija;
          } else {
            p.fija = true;
          }
        });
        break;
      case 'atajos':
        hojas.atajos(this);
        break;
      case 'pegar':
        this.pegarTodo();
        break;
    }
  }

  girar(d: number) {
    this.hacer(() => {
      const l = this.elegidas;
      if (l.length === 1) {
        this.girarPieza(l[0], this.hoyo.piezas, d);
      } else if (l.length) {
        const x = l.reduce((s, p) => s + p.x, 0) / l.length;
        const v = l.reduce((s, p) => s + p.v, 0) / l.length;
        const T = [...l, ...encima(l.filter(esCamino), this.hoyo.piezas).filter(p => !this.sel.has(p.i))];
        mover(T, x, v, d, 0, 0);
      }
    });
    sonar('voto');
  }

  private escalar(p: Pieza, d: number) {
    const a = con(p);
    const P = this.hoyo.piezas;
    const k = d > 0 ? 1.25 : 0.8;
    const m = (n: number, min: number) => Math.max(min, r2(n * k));
    switch (p.t) {
      case 'recto':
      case 'escalera':
        conCola(p, P, () => {
          p.la = Math.max(2, r2(a.la + d * 2));
        });
        break;
      case 'curva':
        conCola(p, P, () => {
          p.gr = r2(clamp(Math.abs(a.gr) + d * 22.5, 22.5, 337.5) * (Math.sign(a.gr) || 1));
        });
        break;
      case 'esquina':
        conCola(p, P, () => {
          p.an = m(a.an, 2);
          p.la = m(a.la, 2);
          p.co = Math.min(a.co, p.an - 0.5);
        });
        break;
      case 'disco':
        p.r = Math.max(1.6, r2(a.r + d * 0.8));
        break;
      case 'anillo':
        p.r = Math.max(3, r2(a.r + d));
        p.ri = Math.max(0.6, r2(a.ri + d * 0.6));
        break;
      case 'trazo':
        p.an = Math.max(1, r2(a.an + d * 0.8));
        break;
      case 'forma':
        p.pts = p.pts!.map((n, i) => (i % 3 === 2 ? n : r2(n * k)));
        break;
      case 'caja':
      case 'movil':
        p.an = m(a.an, 0.3);
        p.la = m(a.la, 0.3);
        p.al = m(a.al, 0.2);
        break;
      case 'muro':
        p.la = Math.max(0.6, r2(a.la + d * 0.8));
        break;
      case 'aspa':
        p.la = Math.max(0.8, r2(a.la + d * 0.4));
        break;
      case 'ventilador':
        p.la = Math.max(2, r2(a.la + d * 1.5));
        break;
      case 'impulso':
        p.la = Math.max(1, r2(a.la + d * 0.8));
        break;
      case 'torre':
        p.an = m(a.an, 1);
        p.la = m(a.la, 1);
        break;
      case 'adorno':
        p.s = clamp(r2(a.s * k), 0.2, 12);
        break;
      case 'salto':
        p.al = Math.max(0.6, r2(a.al + d * 0.6));
        break;
      case 'viento':
        p.fz = clamp(r2(a.fz + d * 2), 1, 40);
        break;
    }
  }

  /** En los tramos con dos puntas, sube la de adelante (queda una rampa); lo demás sube entero */
  subir(d: number) {
    this.hacer(
      () => {
        const l = this.elegidas;
        const p = this.una;
        const P = this.hoyo.piezas;
        if (p && this.facil && ['recto', 'curva', 'escalera'].includes(p.t)) {
          conCola(p, P, () => {
            p.su = r2(clamp(con(p).su + d * 0.6, -6, 6));
          });
        } else {
          mover(l, 0, 0, 0, 0, 0, d * (this.facil ? 0.6 : this.paso || 0.1));
        }

        if (p?.t === 'salto') {
          p.al = Math.max(0.6, r2(con(p).al + d * 0.6));
        }
      },
      'subir' + d + [...this.sel].join()
    );
  }

  duplicar() {
    const l = this.elegidas;
    if (!l.length) {
      return;
    }

    this.pegarEn(l.map(hechas), true);
  }

  copiarSel() {
    if (!this.sel.size) {
      return;
    }

    porta = this.elegidas.map(hechas);
    aviso(`${porta.length} ${porta.length > 1 ? 'piezas copiadas' : 'pieza copiada'}`);
    this.ver();
  }

  pegarTodo() {
    if (porta.length) {
      this.pegarEn(porta.map(hechas), false);
    }
  }

  private pegarEn(l: Pieza[], cerca: boolean) {
    const P = this.hoyo.piezas;
    let sig = libreId(this.hoyo);
    let par = this.parLibre();
    let gru = this.grupoLibre();
    const pares = new Map<number, number>();
    const grupos = new Map<number, number>();
    for (const p of l) {
      p.i = sig++;
      if (p.t === 'portal') {
        const k = p.par ?? 0;
        if (!pares.has(k)) {
          pares.set(k, par++);
        }

        p.par = pares.get(k);
      }

      if (p.gru) {
        if (!grupos.has(p.gru)) {
          grupos.set(p.gru, gru++);
        }

        p.gru = grupos.get(p.gru);
      }

      delete p.fija;
    }

    let dx = 0;
    let dv = 0;
    if (cerca) {
      const uno = l.length === 1 && esCamino(l[0]) ? l[0] : null;
      const base = this.una;
      if (uno && base && puntasLibres(base, P).length) {
        const ks = puntasLibres(base, P);
        const k = ks[ks.length - 1];
        pegar(uno, 0, base, k);
      } else {
        const w =
          Math.max(
            ...l.map(p =>
              esCamino(p) ? Math.max(...caras(p).flatMap(c => c.p.map(q => q[0]))) : p.x + this.huella(p)[0]
            )
          ) -
          Math.min(
            ...l.map(p =>
              esCamino(p) ? Math.min(...caras(p).flatMap(c => c.p.map(q => q[0]))) : p.x - this.huella(p)[0]
            )
          );
        dx = r2(w + 0.4);
      }
    } else {
      const c = this.cursor
        ? this.punto(this.cursor.x, this.cursor.y, 0)
        : this.punto(innerWidth / 2, innerHeight / 2, 0);
      if (c) {
        dx = r2(c[0] - l.reduce((s, p) => s + p.x, 0) / l.length);
        dv = r2(c[1] - l.reduce((s, p) => s + p.v, 0) / l.length);
      }
    }

    const cabe = this.hacer(
      () => {
        for (const p of l) {
          p.x = r2(p.x + dx);
          p.v = r2(p.v + dv);
        }

        P.push(...l);
        for (const p of l) {
          if (p.t === 'salida') {
            this.hoyo.piezas = this.hoyo.piezas.filter(q => q.t !== 'salida' || q.i === p.i);
          }
        }

        this.sel = new Set(l.map(p => p.i));
        if (l.length === 1 && l[0].t === 'portal') {
          this.pareja(l[0]);
        }
      },
      '',
      cerca ? undefined : new Set(l.map(p => p.i))
    );
    if (!cabe) {
      return;
    }

    this.ultSel = l[0].i;
    sonar('bloque', 0.7);
    const p = l[0];
    this.mirar(p.x, p.v, this.alto(p));
  }

  agrupar() {
    const l = this.elegidas;
    if (l.length < 2 && !l[0]?.gru) {
      return;
    }

    const junto = l.length > 1 && l.every(p => p.gru && p.gru === l[0].gru);
    this.hacer(() => {
      const g = this.grupoLibre();
      for (const p of l) {
        if (junto || l.length < 2) {
          delete p.gru;
        } else {
          p.gru = g;
        }
      }
    });
    aviso(junto ? 'Grupo separado' : 'Ahora se mueven juntas');
  }

  /* ---------------- hoyos ---------------- */
  irA(k: number) {
    if (k === this.k) {
      hojas.hoyos(this);
      return;
    }

    this.k = clamp(k, 0, this.mapa.hoyos.length - 1);
    this.sel.clear();
    this.vert = -1;
    this.armar();
    this.encuadrar();
    this.ver();
  }

  nuevoHoyo(h?: HoyoMapa, en = this.mapa.hoyos.length) {
    this.hacer(() => {
      this.mapa.hoyos.splice(en, 0, h ?? hoyoNuevo(`Hoyo ${this.mapa.hoyos.length + 1}`));
      this.k = en;
      this.sel.clear();
    });
    this.encuadrar();
    this.ver();
    sonar('bloque');
  }

  /* ---------------- probar ---------------- */
  probar(bot = false) {
    this.revisar();
    const mal = this.avs.filter(a => a.mal);
    if (mal.length) {
      const { n, cuerpo } = ventana('Falta un detalle', 460, cerrarModal);
      cuerpo.append(
        el(`<ul class="ed-lav">${mal.map(a => `<li>${E.alerta}<span>${txt(a.t)}</span></li>`).join('')}</ul>`)
      );
      const f = el(
        `<div class="fila fin"><button class="b p g">${E.probar}<span>Arreglar y probar</span></button></div>`
      );
      f.firstElementChild!.addEventListener('click', () => {
        cerrarModal();
        this.hacer(() => {
          for (let i = 0; i < 9; i++) {
            const a = avisos(this.hoyo).find(a => a.mal && a.arreglo);
            if (!a) {
              break;
            }

            arreglar(this.hoyo, a);
          }
        });
        this.probar(bot);
      });
      cuerpo.append(f);
      modal(n);
      return;
    }

    this.sel.clear();
    this.pausar();
    this.casa.probar(structuredClone(this.mapa), this.k, bot);
  }

  /** Lo que dan las cajas del hoyo k. Todo el que quiera verlo o cambiarlo pasa por acá */
  cajas(k = this.k): Cajas {
    return {
      hoyo: () => this.mapa.hoyos[k],
      elegidas: () => (this.vivo ? this.elegidas.filter(p => p.t === 'cubo') : []),
      cambiar: f => this.hacer(f),
      bots: () => this.casa.bots()
    };
  }

  arreglo(a: Aviso) {
    let i: number | undefined;
    this.hacer(() => {
      i = arreglar(this.hoyo, a);
    });
    const p = i ? this.pieza(i) : null;
    if (p) {
      this.herramienta('mano');
      this.sel = new Set([p.i]);
      this.ver();
      this.mirar(p.x, p.v, this.alto(p));
    }

    sonar('bloque');
    this.revisar();
  }

  /* ---------------- teclado ---------------- */
  private sube = (e: KeyboardEvent) => {
    if (e.key === ' ') {
      this.espacio = false;
    }
  };
  private tecla = (e: KeyboardEvent) => {
    if (!this.vivo || e.defaultPrevented) {
      return;
    }

    const k = e.key.toLowerCase();
    const en = (e.target as HTMLElement).tagName;
    if (e.key === 'Escape') {
      if (hayModal()) {
        return;
      }

      if (this.hojaAbierta) {
        this.cerrarHoja();
      } else if (this.herr !== 'mano') {
        this.herramienta('mano');
      } else if (this.sel.size) {
        this.sel.clear();
        this.ver();
      }

      return;
    }

    if (hayModal() || en === 'INPUT' || en === 'SELECT' || en === 'TEXTAREA') {
      return;
    }

    if (e.ctrlKey || e.metaKey) {
      const f: Record<string, () => void> = {
        z: () => (e.shiftKey ? this.rehacer() : this.deshacer()),
        y: () => this.rehacer(),
        c: () => this.copiarSel(),
        x: () => {
          this.copiarSel();
          this.quitar();
        },
        v: () => this.pegarTodo(),
        d: () => this.duplicar(),
        a: () => {
          this.herramienta('mano');
          this.sel = new Set(this.hoyo.piezas.filter(p => !p.fija).map(p => p.i));
          this.ver();
        },
        g: () => this.agrupar(),
        s: () => {
          void hojas.descargar(this);
        }
      };
      if (f[k]) {
        e.preventDefault();
        f[k]();
      }

      return;
    }

    if (e.altKey) {
      return;
    }

    const d = (this.paso || 0.1) * (e.shiftKey ? 10 : 1);
    const M: Record<string, [number, number]> = {
      arrowleft: [-d, 0],
      arrowright: [d, 0],
      arrowup: [0, d],
      arrowdown: [0, -d]
    };
    if (M[k]) {
      e.preventDefault();
      const [x, v] = M[k];
      if (this.sel.size) {
        this.hacer(
          () => {
            const l = this.elegidas;
            mover(
              [...l, ...encima(l.filter(esCamino), this.hoyo.piezas).filter(p => !this.sel.has(p.i))],
              0,
              0,
              0,
              x,
              v
            );
          },
          'flecha' + [...this.sel].join(),
          new Set(this.sel)
        );
      } else {
        this.meta.x += x * 3;
        this.meta.z -= v * 3;
      }

      return;
    }

    const f: Record<string, () => void> = {
      delete: () => this.borrarTecla(),
      backspace: () => this.borrarTecla(),
      r: () => this.girar(e.shiftKey ? -15 : 15),
      m: () => this.accion('espejo'),
      l: () => this.accion('candado'),
      pageup: () => this.subir(1),
      pagedown: () => this.subir(-1),
      v: () => this.herramienta('mano'),
      b: () => this.herramienta('dibujo'),
      w: () => this.herramienta('pared'),
      e: () => this.herramienta('goma'),
      n: () => this.accion('datos'),
      g: () => this.accion('grilla'),
      i: () => this.accion('iman'),
      f: () => this.encuadrar(),
      tab: () => this.vista(),
      p: () => this.probar(),
      ' ': () => {
        this.espacio = true;
      },
      '+': () => this.acercar(0.8),
      '-': () => this.acercar(1.25),
      '?': () => hojas.atajos(this)
    };
    if (f[k]) {
      e.preventDefault();
      if (!e.repeat || ['pageup', 'pagedown', 'r'].includes(k)) {
        f[k]();
      }
    }
  };

  private borrarTecla() {
    const p = this.una;
    if (p?.pts && this.vert >= 0) {
      this.quitarVertice(p, this.vert);
    } else {
      this.quitar();
    }
  }

  /* ---------------- interfaz ---------------- */
  hojaAbierta: string | null = null;
  private alCerrar: (() => void) | null = null;

  /** Panel al costado (abajo en el celular). Volver a pedir el mismo lo cierra */
  hoja(id: string, titulo: string, cuerpo: HTMLElement, alCerrar?: () => void) {
    const h = this.n.querySelector<HTMLElement>('.ed-hoja')!;
    if (this.hojaAbierta && this.hojaAbierta !== id) {
      this.cerrarHoja();
    }

    this.hojaAbierta = id;
    this.alCerrar = alCerrar ?? null;
    const c = el(`<div class="cuerpo"></div>`);
    const H = el(
      `<header><h2>${titulo}</h2><button class="cierra" aria-label="Cerrar">${I.x}</button></header>`
    );
    H.querySelector<HTMLElement>('.cierra')!.onclick = () => this.cerrarHoja();
    c.append(cuerpo);
    const y = h.dataset.id === id ? (h.querySelector('.cuerpo')?.scrollTop ?? 0) : 0;
    h.dataset.id = id;
    h.replaceChildren(H, c);
    h.hidden = false;
    c.scrollTop = y;
    this.n.classList.add('conhoja');
    this.marcar();
    this.ver(false);
  }

  cerrarHoja() {
    const f = this.alCerrar;
    this.alCerrar = null;
    this.hojaAbierta = null;
    const h = this.n.querySelector<HTMLElement>('.ed-hoja')!;
    h.hidden = true;
    h.replaceChildren();
    this.n.classList.remove('conhoja');
    this.marcar();
    f?.();
  }

  /** La sección marcada: Ambiente mientras su panel está abierto, y si no la última elegida */
  private marcar() {
    const amb = this.hojaAbierta === 'ambiente';
    this.n
      .querySelectorAll<HTMLElement>('.ed-cajones button')
      .forEach(b =>
        b.setAttribute('aria-selected', String(amb ? b.dataset.a === 'ambiente' : b.dataset.c === this.cajon))
      );
  }

  /** Avisa si quedan piezas escondidas a los costados. No hay barra de desplazamiento: aparecía en unas secciones y en otras no, y cambiaba el alto de todo */
  private orillas() {
    const t = this.n.querySelector<HTMLElement>('.ed-tira')!;
    const e = t.parentElement!;
    e.classList.toggle('antes', t.scrollLeft > 3);
    e.classList.toggle('mas', t.scrollLeft + t.clientWidth < t.scrollWidth - 3);
  }

  private decirCajas() {
    const b = this.n.querySelector('[data-cajas] span');
    if (b) {
      b.textContent = `Qué dan las cajas: ${resumen(this.hoyo.poderes)}`;
    }
  }

  elegirCajon(id: string) {
    this.cajon = id;
    this.marcar();
    const c = CAJONES.find(q => q.id === id)!;
    const t = this.n.querySelector<HTMLElement>('.ed-tira')!;
    t.innerHTML = c.l
      .map(
        f =>
          `<button data-f="${f.id}" aria-label="${txt(f.n)}"><i style="${dibujo(f.id)}"></i><span>${txt(f.n)}</span></button>`
      )
      .join('');
    t.scrollLeft = 0;
    if (id === 'poder') {
      const h = this.hoyo;
      const x = el(`<div class="ed-ops"></div>`);
      const op = (n: string, ic: string, on: () => boolean, f: () => void) => {
        const b = el(`<button class="ed-op" aria-pressed="${on()}">${ic}<span>${n}</span></button>`);
        b.onclick = () => {
          this.hacer(f);
          this.elegirCajon('poder');
        };

        x.append(b);
      };

      op(
        'Piso helado',
        E.hielo,
        () => !!h.hielo,
        () => {
          if (h.hielo) {
            delete h.hielo;
          } else {
            h.hielo = true;
          }
        }
      );
      op(
        'Paredes pegajosas',
        E.pared,
        () => !!h.moco,
        () => {
          if (h.moco) {
            delete h.moco;
          } else {
            h.moco = true;
          }
        }
      );
      const b = el(`<button class="ed-op" data-cajas>${E.lista}<span></span></button>`);
      b.onclick = () => {
        this.sel.clear();
        this.ver();
        ventanaCajas(this.cajas());
      };

      x.append(b);
      t.append(x);
      this.decirCajas();
    }

    this.orillas();
  }

  /** Pone al día botones, pestañas y barra de lo elegido */
  ver(conHoja = true) {
    const q = (s: string) => this.n.querySelector<HTMLElement>(s)!;
    const S = this.elegidas;
    const u = this.una;
    const on = (s: string, v: boolean) => q(s).setAttribute('aria-pressed', String(v));
    this.n.classList.toggle('experto', !this.facil);
    q('.ed-nombre').textContent = this.mapa.nombre;
    (q('[data-a=deshacer]') as HTMLButtonElement).disabled = !this.pasado.length;
    (q('[data-a=rehacer]') as HTMLButtonElement).disabled = !this.futuro.length;
    this.n
      .querySelectorAll<HTMLElement>('[data-h]')
      .forEach(b => b.setAttribute('aria-pressed', String(b.dataset.h === this.herr)));
    q('[data-a=vista]').innerHTML = `<b>${this.arriba ? '2D' : '3D'}</b>`;
    on('[data-a=modo]', !this.facil);
    this.n
      .querySelectorAll<HTMLElement>('[data-m]')
      .forEach(b => b.setAttribute('aria-pressed', String((b.dataset.m === '1') === this.facil)));
    on('[data-a=grilla]', this.grilla);
    on('[data-a=iman]', this.iman);
    on('[data-a=datos]', this.hojaAbierta === 'datos');
    const H = q('.ed-hoyos');
    H.innerHTML =
      this.mapa.hoyos
        .map(
          (h, i) =>
            `<button role="tab" data-k="${i}" aria-selected="${i === this.k}" aria-label="Hoyo ${i + 1}: ${txt(h.nombre)}">${i + 1}</button>`
        )
        .join('') + `<button data-a="mas-hoyo" class="mas" aria-label="Agregar un hoyo">${I.mas}</button>`;
    H.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (S.length) {
      this.ultSel = S[0].i;
    }

    const B = q('.ed-sel');
    B.hidden = !S.length || this.herr !== 'mano';
    if (!B.hidden) {
      const cam = S.some(esCamino);
      const tam = S.some(
        p => !['salida', 'hoyo', 'bumper', 'cubo', 'portal', 'negro', 'tornado', 'gente'].includes(p.t)
      );
      const gira =
        S.length > 1 ||
        !['salida', 'hoyo', 'bumper', 'cubo', 'negro', 'tornado', 'salto', 'aspa', 'gente'].includes(u!.t);
      const sube = cam || S.some(p => ['torre', 'gente', 'salto'].includes(p.t));
      const camb = u && ['caja', 'movil', 'adorno', 'torre', 'aspa', 'curva', 'esquina'].includes(u.t);
      const pinta = cam || S.some(p => p.t === 'torre');
      const b = (a: string, ic: string, t: string) =>
        `<button class="cu" data-a="${a}" aria-label="${t}" title="${t}">${ic}</button>`;
      B.innerHTML =
        (gira ? b('girar', E.girar, 'Girar') : '') +
        (tam ? b('mayor', E.mayor, 'Más grande') + b('menor', E.menor, 'Más chico') : '') +
        (sube ? b('subir', E.subir, 'Subir') + b('bajar', E.bajar, 'Bajar') : '') +
        (camb ? b('cambiar', E.cambiar, 'Cambiar') : '') +
        (pinta ? b('pintar', E.pintar, 'Pintar') : '') +
        (S.every(p => p.t === 'cubo')
          ? `<button class="cu ed-que" data-a="poderes" title="Qué poderes da">${E.poder}<span>${S.length > 1 ? 'Qué dan' : 'Qué da'}${S.some(p => p.po?.length) ? ': propios' : ''}</span></button>`
          : '') +
        b('copiar', E.copiar, 'Duplicar') +
        (this.facil
          ? ''
          : b('espejo', E.espejo, 'Espejar') +
            (S.length > 1 ? b('grupo', E.grupo, 'Agrupar o separar') : '') +
            b('candado', E.candado, 'Trabar en su lugar')) +
        b('basura', E.basura, 'Borrar');
    }

    this.decirCajas();
    if (conHoja && this.hojaAbierta === 'datos') {
      hojas.propiedades(this, true);
    }
  }

  /** Un dedo que muestra cómo se arrastra una pieza: no hace falta leer nada */
  private demostrar() {
    try {
      if (this.facil && !localStorage.getItem(PREF + '-visto')) {
        this.demo.empezar();
      }
    } catch {
      /* sin permiso */
    }
  }

  private quitarMano() {
    this.demo.parar();
  }

  /** Qué hace la mano del mouse según lo que tiene abajo */
  private mano(e: PointerEvent) {
    if (e.pointerType !== 'mouse') {
      return;
    }

    const t = e.target as HTMLElement;
    const g = this.gesto;
    const f = t.closest?.('[data-f]');
    if (g?.t === 'mover' && g.basura) {
      this.guante.poner('tira');
      return;
    }

    this.guante.poner(
      g && g.t !== 'dibujo' && g.t !== 'goma' && g.t !== 'pared' && g.t !== 'marco'
        ? 'cierra'
        : f
          ? 'lista'
          : t === this.lz && this.herr === 'mano' && this.lz.classList.contains('sobre')
            ? 'punta'
            : 'abre'
    );
  }

  private visto() {
    this.quitarMano();
    try {
      localStorage.setItem(PREF + '-visto', '1');
    } catch {
      /* sin permiso */
    }
  }
}
const HSL = { h: 0, s: 0, l: 0 };
const CERO = { x: 0, y: 0, z: 0 };
const dentroDe = (P: number[][], x: number, v: number) => {
  let r = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    if (
      P[i][1] > v !== P[j][1] > v &&
      x < ((P[j][0] - P[i][0]) * (v - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]
    ) {
      r = !r;
    }
  }

  return r;
};
type V = { x: number; y: number; z: number };
function rayoTri(o: V, d: V, l: number[], i: number): number {
  const ax = l[i];
  const ay = l[i + 1];
  const az = l[i + 2];
  const e1x = l[i + 3] - ax;
  const e1y = l[i + 4] - ay;
  const e1z = l[i + 5] - az;
  const e2x = l[i + 6] - ax;
  const e2y = l[i + 7] - ay;
  const e2z = l[i + 8] - az;
  const px = d.y * e2z - d.z * e2y;
  const py = d.z * e2x - d.x * e2z;
  const pz = d.x * e2y - d.y * e2x;
  const D = e1x * px + e1y * py + e1z * pz;
  if (Math.abs(D) < 1e-9) {
    return Infinity;
  }

  const tx = o.x - ax;
  const ty = o.y - ay;
  const tz = o.z - az;
  const u = (tx * px + ty * py + tz * pz) / D;
  if (u < 0 || u > 1) {
    return Infinity;
  }

  const qx = ty * e1z - tz * e1y;
  const qy = tz * e1x - tx * e1z;
  const qz = tx * e1y - ty * e1x;
  const w = (d.x * qx + d.y * qy + d.z * qz) / D;
  if (w < 0 || u + w > 1) {
    return Infinity;
  }

  const t = (e2x * qx + e2y * qy + e2z * qz) / D;
  return t > 0 ? t : Infinity;
}
/** Rayo contra una caja girada con centro en (x, v), base en h + y0 y tapa en h + y1 */
function rayoCaja(
  o: V,
  d: V,
  x: number,
  h: number,
  v: number,
  g: number,
  a: number,
  b: number,
  y0: number,
  y1: number
): number {
  const [ol, os] = giro(o.x - x, -o.z - v, g);
  const [dl, ds] = giro(d.x, -d.z, g);
  let t0 = 0;
  let t1 = Infinity;
  for (const [p, q, m, n] of [
    [ol, dl, -a, a],
    [os, ds, -b, b],
    [o.y - h, d.y, y0, y1]
  ]) {
    if (Math.abs(q) < 1e-9) {
      if (p < m || p > n) {
        return Infinity;
      }

      continue;
    }

    let u = (m - p) / q;
    let w = (n - p) / q;
    if (u > w) {
      [u, w] = [w, u];
    }

    t0 = Math.max(t0, u);
    t1 = Math.min(t1, w);
  }

  return t0 <= t1 ? t0 : Infinity;
}
const giro = (x: number, v: number, g: number) => {
  const c = Math.cos(g * G);
  const s = Math.sin(g * G);
  return [x * c + v * s, -x * s + v * c];
};
/** Ramer-Douglas-Peucker: los puntos justos para que la línea se parezca a la dibujada */
function simplificar(l: number[][], e: number): number[][] {
  if (l.length < 3) {
    return l;
  }

  const a = l[0];
  const b = l[l.length - 1];
  let m = 0;
  let k = 0;
  for (let i = 1; i < l.length - 1; i++) {
    const d = distSeg(l[i][0], l[i][1], a[0], a[1], b[0], b[1]);
    if (d > m) {
      m = d;
      k = i;
    }
  }

  return m > e ? [...simplificar(l.slice(0, k + 1), e).slice(0, -1), ...simplificar(l.slice(k), e)] : [a, b];
}
