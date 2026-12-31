/* El cielo, la niebla y las luces */

import * as THREE from 'three';
import type { Hora, Momento } from '../../canchas/tipos';
import type { Tema } from '../../configuracion/colores/tema';
import { sinACES } from '../comun/colores';
import { EXPOSICION } from '../imagen/imagen';
import { SENAL_AERO, SENAL_ANIME, SENAL_DIBUJO, SENAL_PUEBLO } from '../materiales/niebla';
import { CIELO } from '../materiales/uniformes';
import { Boveda, NUBES_DE } from './boveda';
import { AMANECE, CLIMAS, MOMENTOS, TARDE_DIBUJITO, type Aspecto } from './horas';
import { reflejosDe } from './reflejos';

/** Cómo están el cielo y la luz en un instante */
interface Aire {
  arriba: THREE.Color;
  abajo: THREE.Color;
  sol: THREE.Color;
  /** la luz que viene de todos lados */
  ambiente: THREE.Color;
  fuerzaSol: number;
  fuerzaAmbiente: number;
  reflejo: number;
  estrellas: number;
}

const copia = (aire: Aire): Aire => ({
  ...aire,
  arriba: aire.arriba.clone(),
  abajo: aire.abajo.clone(),
  sol: aire.sol.clone(),
  ambiente: aire.ambiente.clone()
});

const BLANCO = new THREE.Color('#ffffff');
/** desde dónde pega el sol */
const LADO_DEL_SOL = new THREE.Vector3(-0.42, 0.92, 0.34).normalize();

interface Lugar {
  /** la hora que eligió el autor, en un mapa del creador */
  hora?: Hora;
  /** el mapa trae su propio ambiente */
  propio: boolean;
  /** solo el hoyo, sin nada alrededor: la niebla queda lejos */
  sinCancha: boolean;
  radio: number;
}

/** El cielo, la niebla, las luces y los reflejos, y cómo cambian con la hora */
export class Cielo {
  readonly boveda = new Boveda();
  readonly sol = new THREE.DirectionalLight('#fff', 3);
  readonly luzAmbiente = new THREE.HemisphereLight('#fff', '#888', 1);
  private niebla = new THREE.Fog('#fff', 60, 200);
  private pmrem!: THREE.PMREMGenerator;
  private reflejos: THREE.WebGLRenderTarget | null = null;
  private tema!: Tema;
  /** con qué tema y hora se hicieron las luces: si no cambia, no se rehacen */
  private hechasPara = '';

  /** el aspecto normal de la cancha, el de ahora, y hacia cuál va */
  private normal!: Aire;
  private ahora!: Aire;
  private meta!: Aire;
  /** qué parte de lo que falta cambia por segundo */
  private rapidez = 1.1;

  climaActual: Hora = 'dia';
  momentoActual: Momento | null = null;
  /** En la Bahía Burbuja siempre es de día y no pasa nada en el cielo; un mapa del creador con ese estilo sí elige su hora */
  horaFija = false;
  /** En Nochebuena siempre es de noche, también en el menú, aunque sí pasan sorpresas por el cielo */
  private nocheFija = false;

  constructor(private escena: THREE.Scene) {
    this.sol.castShadow = true;
    this.sol.shadow.mapSize.set(4096, 4096);
    this.sol.shadow.bias = -0.0004;
    this.sol.shadow.normalBias = 0.04;
    this.sol.shadow.radius = 2.6;
    escena.fog = this.niebla;
  }

  conectar(renderer: THREE.WebGLRenderer) {
    this.pmrem = new THREE.PMREMGenerator(renderer);
  }

  /** El cielo reflejado, para las cosas brillantes que están en otra escena */
  get reflejo(): THREE.Texture | null {
    return this.reflejos?.texture ?? null;
  }

  /* ---- la cancha ---- */

  /** Pinta el cielo de una cancha. Devuelve si hubo que rehacer las luces */
  pintar(tema: Tema, { hora, propio, sinCancha, radio }: Lugar): boolean {
    this.tema = tema;
    this.horaFija = !!tema.aero && !propio;
    this.nocheFija = !!tema.navidad && !propio;
    this.boveda.ponerNubes(this.nubesDe(tema));
    const arriba = this.tono(tema.cielo[0]);
    const abajo = this.tono(tema.cielo[1]);
    CIELO.a.value.copy(arriba);
    CIELO.b.value.copy(abajo);
    this.niebla.near = radio * 1.1 + 20 + this.senal(tema) + (sinCancha ? 400 : 0);
    this.niebla.far = radio * 3.6 + 90 + (sinCancha ? 900 : 0);

    const clave = JSON.stringify([tema, hora]);
    if (clave === this.hechasPara) {
      return false;
    }

    this.hechasPara = clave;
    this.encender(tema, arriba, abajo);
    if (hora && hora !== 'dia') {
      // esa hora pasa a ser el aspecto normal del mapa
      this.normal.estrellas = 0;
      this.clima(hora, true);
      this.normal = { ...this.meta, estrellas: hora === 'noche' || tema.estrellas ? 1 : 0 };
      this.clima('dia', true);
    }

    return true;
  }

  private nubesDe(tema: Tema) {
    if (tema.anime) {
      return NUBES_DE.anime;
    }

    if (tema.pueblo) {
      return NUBES_DE.pueblo;
    }

    if (tema.tinta) {
      return NUBES_DE.dibujito;
    }

    return tema.aero ? NUBES_DE.bahia : NUBES_DE.ninguna;
  }

  private senal(tema: Tema) {
    if (tema.anime) {
      return SENAL_ANIME;
    }

    if (tema.pueblo) {
      return SENAL_PUEBLO;
    }

    if (tema.tinta) {
      return SENAL_DIBUJO;
    }

    return tema.aero ? SENAL_AERO : 0;
  }

  /** Color del cielo que, después del procesado final, se ve igual al pedido */
  private tono(color: string) {
    const talCual = this.tema.tinta || this.tema.aero;
    return talCual ? new THREE.Color(color) : sinACES(color, EXPOSICION);
  }

  /** Las luces y los reflejos propios de la cancha */
  private encender(tema: Tema, arriba: THREE.Color, abajo: THREE.Color) {
    const luz = this.luzAmbiente;
    luz.color.set(tema.cielo[0]).lerp(BLANCO, tema.difuso ?? 0.4);
    luz.groundColor.set(tema.cielo[1]).lerp(new THREE.Color(tema.pared), 0.35);
    const viejos = this.reflejos;
    this.reflejos = reflejosDe(tema, this.boveda, arriba, this.pmrem);
    this.escena.environment = this.reflejos.texture;
    viejos?.dispose();
    this.normal = {
      arriba,
      abajo,
      sol: new THREE.Color(tema.sol),
      ambiente: luz.color.clone(),
      // jugando, el sol va un poco más bajo
      fuerzaSol: tema.fuerzaSol * (tema.tinta ? 1 : 0.92),
      fuerzaAmbiente: tema.ambiente,
      reflejo: tema.reflejo,
      estrellas: tema.estrellas ? 1 : 0
    };
    this.clima('dia', true);
  }

  /** Apunta el sol y su sombra a una zona */
  alumbrar(x: number, y: number, z: number, radio: number) {
    const { target, position, shadow } = this.sol;
    const sombra = shadow.camera;
    sombra.left = sombra.bottom = -radio;
    sombra.right = sombra.top = radio;
    sombra.near = 5;
    sombra.far = radio * 2 + 60;
    sombra.updateProjectionMatrix();
    target.position.set(x, y, z);
    position.copy(target.position).add(LADO_DEL_SOL.clone().multiplyScalar(radio + 30));
    target.updateMatrixWorld();
  }

  /* ---- la hora ---- */

  get siempreNoche() {
    return this.normal?.estrellas === 1;
  }

  /** Cambia el clima del menú. ya: de golpe, sin ir pasando */
  clima(hora: Hora, ya = false) {
    if (!this.normal) {
      return;
    }

    this.climaActual = this.horaFija ? 'dia' : hora;
    this.momentoActual = null;
    this.rapidez = 1.1;
    this.meta = this.aireDelClima(this.climaActual);
    if (ya || !this.ahora) {
      this.ahora = copia(this.meta);
    }

    this.acercar(ya ? 1 : 0);
  }

  private aireDelClima(hora: Hora): Aire {
    if (hora === 'dia' || this.nocheFija) {
      return this.normal;
    }

    if (hora === 'noche' && this.normal.estrellas) {
      return this.aireDe(AMANECE, 0.55);
    }

    return this.aireDe(hora === 'tarde' && this.tema.tinta ? TARDE_DIBUJITO : CLIMAS[hora], 0.55);
  }

  /** Momento del día en una partida: el cambio es lento (en esos segundos), para que se pueda jugar igual.
      En el momento propio de la cancha se ve como siempre */
  momento(momento: Momento, segundos: number) {
    if (this.horaFija) {
      return;
    }

    this.climaActual = 'dia';
    this.momentoActual = momento;
    this.rapidez = 3 / Math.max(0.1, segundos);
    const propio = this.siempreNoche ? 'noche' : 'dia';
    this.meta = momento === propio ? this.normal : this.aireDe(MOMENTOS[momento], 0.6);
    if (momento === 'tarde' || momento === 'amanecer') {
      this.enfriar(this.meta);
    }

    if (!segundos) {
      this.ahora = copia(this.meta);
      this.acercar(1);
    }
  }

  /** Si el piso ya es naranja o rojo, el amanecer y la tarde van más suaves: todo cálido junto cansa la vista */
  private enfriar(aire: Aire) {
    const piso = new THREE.Color(this.tema.piso).getHSL({ h: 0, s: 0, l: 0 });
    if ((piso.h < 0.12 || piso.h > 0.95) && piso.s > 0.25) {
      aire.arriba.lerp(this.normal.arriba, 0.35);
      aire.abajo.lerp(this.normal.abajo, 0.4);
      aire.sol.lerp(this.normal.sol, 0.5);
    }
  }

  /** aclarado: cuánto blanco lleva la luz ambiente */
  private aireDe(aspecto: Aspecto, aclarado: number): Aire {
    const { normal } = this;
    return {
      arriba: this.tono(aspecto.arriba),
      abajo: this.tono(aspecto.abajo),
      sol: new THREE.Color(aspecto.sol),
      ambiente: new THREE.Color(aspecto.arriba).lerp(BLANCO, aclarado),
      fuerzaSol: normal.fuerzaSol * aspecto.fuerzaSol,
      fuerzaAmbiente: normal.fuerzaAmbiente * aspecto.ambiente,
      reflejo: normal.reflejo * aspecto.reflejo,
      estrellas: aspecto.estrellas
    };
  }

  /* ---- cada cuadro ---- */

  actualizar(dt: number) {
    if (this.meta !== this.normal || this.ahora.fuerzaSol !== this.normal.fuerzaSol) {
      this.acercar(Math.min(1, dt * this.rapidez));
    }
  }

  /** Lleva el aire de ahora hacia la meta (k = 1: del todo) y lo muestra */
  private acercar(k: number) {
    const { ahora, meta } = this;
    if (!ahora) {
      return;
    }

    for (const color of ['arriba', 'abajo', 'sol', 'ambiente'] as const) {
      ahora[color].lerp(meta[color], k);
    }

    for (const fuerza of ['fuerzaSol', 'fuerzaAmbiente', 'reflejo', 'estrellas'] as const) {
      ahora[fuerza] += (meta[fuerza] - ahora[fuerza]) * k;
    }

    CIELO.a.value.copy(ahora.arriba);
    CIELO.b.value.copy(ahora.abajo);
    CIELO.e.value = ahora.estrellas;
    this.niebla.color.copy(ahora.abajo);
    this.sol.color.copy(ahora.sol);
    this.sol.intensity = ahora.fuerzaSol;
    this.luzAmbiente.color.copy(ahora.ambiente);
    this.luzAmbiente.intensity = ahora.fuerzaAmbiente;
    this.escena.environmentIntensity = ahora.reflejo;
  }
}
