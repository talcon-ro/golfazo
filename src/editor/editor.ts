/* El creador de mapas: qué se está editando y cómo se entra, se sale y se deshace. Cada cosa que hace está en los archivos de al lado */

import * as THREE from 'three';
import type { Campo } from '../escena/cancha/campo';
import { soltar } from '../escena/comun/soltar';
import { nuevoEntorno, type Entorno } from '../fisica/entorno';
import { el } from '../interfaz/dom';
import { ICONO } from '../interfaz/iconos';
import { ponerTema } from '../interfaz/tema';
import { hayModal } from '../interfaz/ventanas';
import { acomodarPasos } from '../mapas/alBorde';
import type { Aviso } from '../mapas/avisos';
import { temaDeMapa } from '../mapas/cancha';
import { foto, tapones } from '../mapas/tapar';
import type { HoyoMapa, Mapa, Pieza } from '../mapas/tipos';
import type { Mundo } from '../mundo/tipos';
import { temaMusical } from '../sonido/musica/musica';
import { sonidosDeBahia } from '../sonido/sonar';
import { armarHoyo, soltarFantasma } from './armar';
import { encuadrar } from './camara';
import {
  avisarCambio,
  copiaDelHoyo,
  despejarHoyos,
  guardarDespues,
  irAlCambio,
  marcarQueNoTapa,
  retratarMapa
} from './cambios';
import { elegirHerramienta } from './elegir';
import { E } from './iconos';
import { Demostracion } from './mano/demostracion';
import { Puntero } from './mano/puntero';
import { CAJONES } from './paleta';
import { elegirCajon } from './estante';
import { demostrar, quitarDemostracion } from './mano/ayuda';
import { cerrarHoja, ponerAlDia } from './paneles';
import { escucharPantalla } from './gestos/escuchar';
import { atajoDeTeclado } from './teclado';
import { PREF, type Casa, type Gesto, type Herramienta } from './tipos';
import './estilos/indice.css';

export class Editor {
  mapa: Mapa;
  iHoyo = 0;
  seleccion = new Set<number>();
  puntoElegido = -1;
  facil = true;
  herramienta: Herramienta = 'mano';
  paso = 0.5;
  iman = true;
  grilla = true;
  arrastraLoQueSigue = true;
  vivo = false;
  tema;
  raiz: HTMLElement;
  guante: Puntero;
  demo: Demostracion;
  lienzo: HTMLCanvasElement;
  pincel: CanvasRenderingContext2D;
  mundo!: Mundo;
  entorno: Entorno = nuevoEntorno(0);
  vecesArmado = 0;
  pisoDeCadaPieza = new Map<number, number[]>();
  pasado: string[] = [];
  futuro: string[] = [];
  ultimaClave = '';
  private ultimoCambio = 0;
  gesto: Gesto | null = null;
  dedos = new Map<number, { x: number; y: number }>();
  pinza: { d: number; a: number; x: number; y: number } | null = null;
  cursor: { x: number; y: number } | null = null;
  cam = { x: 0, y: 0, z: 0, yaw: Math.PI / 2, pitch: 1, dist: 24, fov: 52 };
  camaraDeseada = { ...this.cam };
  piso: THREE.Mesh;
  fantasma: { campo: Campo; grupo: THREE.Group } | null = null;
  avisos: Aviso[] = [];
  esperaAvisos = 0;
  proximoArmado = 0;
  armadoPendiente = 0;
  previa = false;
  giro = 0;
  nivel = 0;
  espacio = false;
  cajon = 'camino';
  latido = 0;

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
      this.arrastraLoQueSigue = p.sigue !== false;
    } catch {
      /* sin permiso */
    }

    this.raiz =
      el(`<section id="editor" aria-label="Creador de mapas"><canvas></canvas><div class="ed-arriba"><button class="cu" data-a="salir" aria-label="Volver al menú">${E.volver}</button><button class="cu" data-a="archivo" aria-label="Mis mapas y archivos">${E.carpeta}</button><button class="ed-nombre" data-a="nombre" aria-label="Nombre del mapa"></button><div class="ed-hoyos" role="tablist" aria-label="Hoyos"></div><i></i><div class="seg ed-modo"><button data-m="1">Fácil</button><button data-m="0">Experto</button></div><button class="cu" data-a="deshacer" aria-label="Deshacer">${E.deshacer}</button><button class="cu" data-a="rehacer" aria-label="Rehacer">${E.rehacer}</button><button class="b p g ed-probar" data-a="probar">${E.probar}<span>Probar</span></button><button class="cu ed-como" data-a="como" aria-label="Bots y poderes para la prueba" title="Bots y poderes para la prueba">${ICONO.bots}</button></div>
    <div class="ed-lado iz"><button class="cu" data-h="mano" aria-label="Mover y elegir">${E.mano}</button><button class="cu" data-h="dibujo" aria-label="Dibujar un camino">${E.dibujo}</button><button class="cu" data-h="pared" aria-label="Poner y sacar paredes">${E.pared}</button><button class="cu" data-h="goma" aria-label="Borrar">${E.goma}</button><button class="cu exp" data-h="marco" aria-label="Elegir varias">${E.marco}</button></div>
    <div class="ed-lado de"><button class="cu" data-a="vista" aria-label="Ver desde arriba o en 3D"></button><button class="cu" data-a="encuadrar" aria-label="Ver todo">${ICONO.centro}</button><button class="cu" data-a="cerca" aria-label="Acercar">${ICONO.mas}</button><button class="cu" data-a="lejos" aria-label="Alejar">${E.menos}</button><button class="cu exp" data-a="grilla" aria-label="Cuadrícula">${E.grilla}</button><button class="cu exp" data-a="iman" aria-label="Imán">${E.iman}</button><button class="cu exp" data-a="datos" aria-label="Números de lo elegido">${E.perillas}</button><button class="cu" data-a="modo" aria-label="Modo experto" title="Modo experto">${E.llave}</button></div>
    <button class="ed-av" data-a="avisos" hidden></button><div class="ed-sel" role="toolbar" hidden></div><p class="ed-pista" hidden></p>
    <div class="ed-abajo"><div class="ed-cajones" role="tablist">${CAJONES.map(cajon => `<button data-c="${cajon.id}" role="tab" aria-label="${cajon.nombre}">${cajon.icono}<span>${cajon.nombre}</span></button>`).join('')}<button data-a="ambiente" role="tab" aria-label="Ambiente">${E.ambiente}<span>Ambiente</span></button></div><div class="ed-estante"><button class="ed-ir iz" data-ir="-1" tabindex="-1" aria-label="Ver las piezas de antes">${E.volver}</button><div class="ed-tira"></div><button class="ed-ir de" data-ir="1" tabindex="-1" aria-label="Ver más piezas"><span class="da-vuelta">${E.volver}</span></button></div><div class="ed-basura" aria-hidden="true">${E.basura}</div></div><aside class="ed-hoja vent" hidden></aside><div class="ed-mano no" hidden aria-hidden="true"></div></section>`);
    this.lienzo = this.raiz.querySelector('canvas')!;
    this.pincel = this.lienzo.getContext('2d')!;
    document.body.append(this.raiz);
    this.guante = new Puntero(this.raiz);
    this.demo = new Demostracion(
      this.raiz.querySelector('.ed-mano')!,
      this.raiz,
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
    casa.escena.raiz.add(this.piso);
    escucharPantalla(this);
    this.abrir(mapa, true);
  }

  get hoyo(): HoyoMapa {
    return this.mapa.hoyos[this.iHoyo];
  }

  get elegidas() {
    return this.hoyo.piezas.filter(pieza => this.seleccion.has(pieza.i));
  }

  get una(): Pieza | null {
    return this.seleccion.size === 1 ? (this.elegidas[0] ?? null) : null;
  }

  pieza(i: number) {
    return this.hoyo.piezas.find(pieza => pieza.i === i);
  }

  pref() {
    try {
      localStorage.setItem(
        PREF,
        JSON.stringify({
          facil: this.facil,
          paso: this.paso,
          iman: this.iman,
          grilla: this.grilla,
          sigue: this.arrastraLoQueSigue
        })
      );
    } catch {
      /* sin permiso */
    }
  }

  /* ---------------- entrar, salir y guardar ---------------- */
  abrir(mapa: Mapa, primera = false) {
    if (!primera) {
      guardarDespues(this, true);
    }

    this.mapa = mapa;
    this.iHoyo = 0;
    this.seleccion.clear();
    this.pasado = [];
    this.futuro = [];
    this.previa = false;
    cerrarHoja(this);
    this.vivo = true;
    this.raiz.hidden = false;
    this.casa.escena.logo?.salir();
    temaMusical(mapa.amb.musica);
    elegirHerramienta(this, 'mano');
    elegirCajon(this, this.cajon);
    armarHoyo(this);
    ponerAlDia(this);
    encuadrar(this, true);
    guardarDespues(this);
    demostrar(this);
  }

  /** Se esconde mientras se prueba el mapa, y vuelve igual que estaba */
  pausar() {
    guardarDespues(this, true);
    quitarDemostracion(this);
    this.vivo = false;
    this.raiz.hidden = true;
    this.piso.visible = false;
    this.casa.escena.cam.libre = null;
    soltarFantasma(this);
    this.gesto = null;
    this.dedos.clear();
  }

  volver() {
    this.vivo = true;
    ponerTema(this.tema, false);
    sonidosDeBahia(false);
    this.raiz.hidden = false;
    temaMusical(this.mapa.amb.musica);
    this.previa = false;
    cerrarHoja(this);
    armarHoyo(this);
    ponerAlDia(this);
    demostrar(this);
  }

  salir() {
    retratarMapa(this);
    this.pausar();
    this.casa.salir();
  }

  borrar() {
    this.pausar();
    this.casa.escena.raiz.remove(this.piso);
    soltar(this.piso);
    this.raiz.remove();
    removeEventListener('keydown', this.tecla);
    removeEventListener('keyup', this.sube);
    removeEventListener('pagehide', this.yaSeVa);
  }

  esperaGuardar = 0;
  sinLugar = false;

  yaSeVa = () => {
    if (this.vivo) {
      guardarDespues(this, true);
    }
  };

  /** Todo cambio pasa por acá. clave: cambios seguidos del mismo tipo cuentan como uno solo para deshacer */
  /** mano: las piezas que se soltaron en un lugar elegido. Si ahí tapan un hoyo no se hace nada, y devuelve false */
  hacer(f: () => void, clave = '', mano?: Set<number>): boolean {
    const t = performance.now();
    const q = copiaDelHoyo(this);
    const P = foto(this.hoyo.piezas);
    const hoyo = this.hoyo;
    f();
    acomodarPasos(this.hoyo);
    if (mano && this.hoyo === hoyo && tapones(hoyo, P).some(pieza => mano.has(pieza.i))) {
      hoyo.piezas = [...P.values()].map(j => JSON.parse(j));
      for (const i of this.seleccion) {
        if (!this.pieza(i)) {
          this.seleccion.delete(i);
        }
      }

      marcarQueNoTapa(this);
      ponerAlDia(this);
      return false;
    }

    if (this.hoyo === hoyo) {
      despejarHoyos(this, P);
    }

    if (copiaDelHoyo(this) === q) {
      return true;
    }

    if (!clave || clave !== this.ultimaClave || t - this.ultimoCambio > 1400) {
      this.pasado.push(q);
      if (this.pasado.length > 300) {
        this.pasado.shift();
      }
    }

    this.ultimaClave = clave;
    this.ultimoCambio = t;
    this.futuro = [];
    avisarCambio(this);
    return true;
  }

  // mientras se prueba también se pueden cambiar los poderes: se rearma al volver

  deshacer() {
    irAlCambio(this, this.pasado, this.futuro);
  }

  rehacer() {
    irAlCambio(this, this.futuro, this.pasado);
  }

  /* ---------------- cámara ---------------- */
  get arriba() {
    return this.camaraDeseada.pitch > 1.5;
  }

  pegado = false;
  proximaRevision = 0;

  ultimaElegida = 0;

  anchoDeTrazo = 4.4;

  ultimoAviso = 0;

  /* ---------------- teclado ---------------- */
  sube = (e: KeyboardEvent) => {
    if (e.key === ' ') {
      this.espacio = false;
    }
  };
  tecla = (e: KeyboardEvent) => atajoDeTeclado(this, e);

  /* ---------------- interfaz ---------------- */
  hojaAbierta: string | null = null;
  alCerrar: (() => void) | null = null;
}
