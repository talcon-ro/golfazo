/* La cámara: seguir la pelota, ver el hoyo entero y presentarlo */

import * as THREE from 'three';
import { otroNumero, uno } from '../../comun/azar';
import { clamp, giro, mezcla, suave } from '../../comun/numeros';
import type { V3 } from '../../comun/tipos';
import type { Mundo } from '../../mundo/tipos';
import { rumbo } from './rumbo';

const LENTE = 52;
/** la mirada va un poco por arriba de la pelota */
const SOBRE_LA_PELOTA = 0.45;
const PANORAMICA = { pitch: 1.02, zoom: 1 };
/** segundos que tarda en presentar el hoyo: desde arriba, o volando desde el anterior */
const INTRO = { desdeArriba: 2.8, volando: 3 };

/** Un vuelo de un hoyo a otro. En la mitad del camino: cuánto sube, cuánto se aleja y cuánto se abre para un costado */
interface Vuelo {
  sube: number;
  lejos: number;
  costado: number;
}
const VUELOS: Vuelo[] = [
  { sube: 0.3, lejos: 12, costado: 0 },
  { sube: 0.14, lejos: 10, costado: 0.65 },
  { sube: 0.14, lejos: 10, costado: -0.65 },
  { sube: 0.6, lejos: 16, costado: 0.25 }
];
/** Desde qué costado baja la cámara en el primer hoyo */
const BAJADAS = [-0.55, 0, 0.55];

/** Un punto que se mira, y desde dónde: yaw es la vuelta alrededor, pitch la altura y dist la distancia */
interface Encuadre extends V3 {
  yaw: number;
  pitch: number;
  dist: number;
}

/** Cámara 1: orbital, sigue la pelota. Cámara 2: panorámica del hoyo. Al cambiar de hoyo vuela de una torre a la otra. */
export class Camara {
  readonly lente = new THREE.PerspectiveCamera(LENTE, 1, 0.1, 500);
  modo: 1 | 2 = 1;

  /* cámara 1 */
  yaw = Math.PI / 2;
  pitch = 0.5;
  dist = 8.5;
  private sigue = new THREE.Vector3();
  /** a dónde se está acomodando sola */
  private yawMeta: number | null = null;

  /* cámara 2 */
  private panoramica = { yaw: Math.PI / 2, ...PANORAMICA };
  /** la orientación en la que el hoyo entra más grande */
  private yawPanoramica = Math.PI / 2;
  private centro = new THREE.Vector3();

  /** 0 = se ve la cámara 1; 1 = la 2; en el medio va pasando */
  private mezcla = 1;
  private mundo!: Mundo;

  /** segundos que le quedan a la presentación del hoyo */
  private intro = 0;
  private duraIntro = 1;
  private vuelo = false;
  /** cuál de los VUELOS toca, y desde qué costado baja en el primer hoyo */
  private cualVuelo = -1;
  private bajada = 0;
  /** desde dónde sale el vuelo */
  private salida: Encuadre = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0.5, dist: 8 };

  /** Se asoma desde arriba al hoyo, para ver caer la pelota hasta el fondo */
  picado = false;
  private asomada = 0;
  private temblor = 0;

  /** El creador de mapas maneja la cámara a mano: a qué punto mira, desde dónde y con cuánta lente */
  libre: (Encuadre & { fov: number }) | null = null;

  /** franjas de pantalla tapadas por la interfaz, en fracción */
  margen = { arriba: 0.1, abajo: 0.1 };
  private ancho = 1;
  private alto = 1;
  private corrida = 0;

  /* ---- cambiar de hoyo ---- */

  /** Reinicia para un hoyo. corre: cuánto se movió el mundo, para volar desde el hoyo anterior sin cortes */
  nuevoHoyo(mundo: Mundo, punto: V3, conIntro: boolean, corre?: V3) {
    this.vuelo = !!corre && conIntro;
    if (corre) {
      const { x, y, z } = this.sigue;
      this.salida = {
        x: x + corre.x,
        y: y + corre.y,
        z: z + corre.z,
        yaw: this.yaw,
        pitch: this.pitch,
        dist: this.dist
      };
    }

    this.mirarMundo(mundo);
    this.modo = 1;
    this.yaw = rumbo(mundo, punto);
    this.yawMeta = null;
    this.pitch = 0.46;
    this.dist = this.lente.aspect < 0.8 ? 10 : 7.6;
    Object.assign(this.panoramica, PANORAMICA);
    this.temblor = 0;
    this.elegirPanoramica();
    this.sigue.set(punto.x, punto.y, punto.z);
    this.elegirVuelo();
    this.duraIntro = this.vuelo ? INTRO.volando : INTRO.desdeArriba;
    this.intro = conIntro ? this.duraIntro : 0;
    this.mezcla = conIntro && !this.vuelo ? 1 : 0;
  }

  /** Cada hoyo se presenta distinto del anterior */
  private elegirVuelo() {
    this.cualVuelo = otroNumero(VUELOS.length, this.cualVuelo);
    this.bajada = uno(BAJADAS);
  }

  /** El mundo se corrió (cambió el hoyo de la demo): se corre con él, sin que se note */
  mudar(mundo: Mundo, corre: V3) {
    this.mirarMundo(mundo);
    this.sigue.add(corre as THREE.Vector3);
    this.intro = 0;
    this.modo = 1;
    this.mezcla = 0;
    this.elegirPanoramica();
  }

  private mirarMundo(mundo: Mundo) {
    const { x0, x1, y0, y1, z0, z1 } = mundo.caja;
    this.mundo = mundo;
    this.centro.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  }

  get enIntro() {
    return this.intro > 0;
  }

  saltarIntro() {
    this.vuelo = false;
    this.intro = Math.min(this.intro, 0.4);
  }

  /* ---- la panorámica ---- */

  private elegirPanoramica() {
    const { pitch } = this.panoramica;
    let mejor = Math.PI / 2;
    // de frente solo se cambia si entra bastante más grande
    let menor = this.distParaTodo(mejor, pitch) * 0.78;
    for (const yaw of [0, Math.PI]) {
      const dist = this.distParaTodo(yaw, pitch);
      if (dist < menor) {
        menor = dist;
        mejor = yaw;
      }
    }

    // de atrás no se muestra nunca: el hoyo quedaría al revés
    this.yawPanoramica = mejor === Math.PI ? 0 : mejor;
    this.panoramica.yaw = this.yawPanoramica;
  }

  /** Desde qué distancia entra el hoyo entero en la parte libre de la pantalla */
  private distParaTodo(yaw: number, pitch: number) {
    const { x0, x1, y0, y1, z0, z1 } = this.mundo.caja;
    const mitad = Math.tan((this.lente.fov * Math.PI) / 360);
    const entraDeAlto = mitad * (1 - this.margen.arriba - this.margen.abajo);
    const entraDeAncho = mitad * this.lente.aspect * 0.92;
    const adelante = new THREE.Vector3(
      Math.cos(yaw) * Math.cos(pitch),
      -Math.sin(pitch),
      -Math.sin(yaw) * Math.cos(pitch)
    );
    const derecha = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    const arriba = new THREE.Vector3().crossVectors(derecha, adelante);
    const esquina = new THREE.Vector3();
    let dist = 6;
    for (const x of [x0 - 0.8, x1 + 0.8]) {
      for (const y of [y0, y1 + 1.4]) {
        for (const z of [z0 - 0.8, z1 + 0.8]) {
          esquina.set(x, y, z).sub(this.centro);
          const fondo = esquina.dot(adelante);
          dist = Math.max(
            dist,
            Math.abs(esquina.dot(derecha)) / entraDeAncho - fondo,
            Math.abs(esquina.dot(arriba)) / entraDeAlto - fondo
          );
        }
      }
    }

    return dist;
  }

  /* ---- la pantalla ---- */

  /** Corre la imagen hacia la derecha (en la portada, para que el menú no tape las torres) */
  correr(k: number) {
    this.corrida = k;
    this.tamano(this.ancho, this.alto);
  }

  tamano(ancho: number, alto: number) {
    this.ancho = ancho;
    this.alto = alto;
    this.lente.aspect = ancho / alto;
    if (this.corrida) {
      this.lente.setViewOffset(ancho, alto, -this.corrida * ancho, 0, ancho, alto);
    } else {
      this.lente.clearViewOffset();
    }

    this.lente.updateProjectionMatrix();
    if (this.mundo) {
      this.elegirPanoramica();
    }
  }

  /* ---- lo que maneja el jugador ---- */

  cambiar(modo: 1 | 2 = this.modo === 1 ? 2 : 1) {
    this.modo = modo;
    if (modo === 2) {
      this.panoramica = { yaw: this.yawPanoramica, ...PANORAMICA };
    }
  }

  get yawActual() {
    return this.modo === 1 ? this.yaw : this.panoramica.yaw;
  }

  get pitchActual() {
    return this.modo === 1 ? this.pitch : this.panoramica.pitch;
  }

  girar(dx: number, dy: number) {
    this.yawMeta = null;
    if (this.modo === 1) {
      this.yaw -= dx * 0.0062;
      this.pitch = clamp(this.pitch + dy * 0.0046, 0.08, 1.45);
    } else {
      this.panoramica.yaw -= dx * 0.0055;
      this.panoramica.pitch = clamp(this.panoramica.pitch + dy * 0.004, 0.4, 1.5);
    }
  }

  acercar(k: number) {
    if (this.modo === 1) {
      this.dist = clamp(this.dist * k, 2.8, 26);
    } else {
      this.panoramica.zoom = clamp(this.panoramica.zoom * k, 0.35, 1.8);
    }
  }

  /** Se reacomoda detrás de la pelota mirando hacia donde sigue el camino */
  encarar(punto: V3, hacia?: V3) {
    this.yawMeta = hacia ? Math.atan2(-(hacia.z - punto.z), hacia.x - punto.x) : rumbo(this.mundo, punto);
  }

  /** Deja de acomodarse sola: mientras se apunta, la vista queda fija */
  quieta() {
    this.yawMeta = null;
  }

  /** Tiembla con un golpe fuerte */
  golpe(fuerza: number) {
    this.temblor = Math.max(this.temblor, fuerza);
  }

  /* ---- cada cuadro ---- */

  actualizar(dt: number, foco: V3, rapida: boolean) {
    this.usarLente(this.libre?.fov ?? LENTE);
    if (this.libre) {
      this.ubicar(this.libre);
      return;
    }

    this.intro = Math.max(0, this.intro - dt);
    this.acomodarse(dt);
    const k = Math.min(1, dt * (rapida ? 9 : 6));
    this.sigue.x += (foco.x - this.sigue.x) * k;
    this.sigue.y += (foco.y - this.sigue.y) * k;
    this.sigue.z += (foco.z - this.sigue.z) * k;
    this.pasarDeUnaAOtra(dt);
    this.asomada += ((this.picado ? 1 : 0) - this.asomada) * Math.min(1, dt * 4.5);

    const encuadre = this.encuadreEntreLasDos();
    if (this.vuelo && this.intro > 0) {
      this.volar(encuadre);
    }

    this.ubicar(encuadre, dt);
  }

  private usarLente(fov: number) {
    if (this.lente.fov !== fov) {
      this.lente.fov = fov;
      this.lente.updateProjectionMatrix();
    }
  }

  private acomodarse(dt: number) {
    if (this.yawMeta === null) {
      return;
    }

    this.yaw = giro(this.yaw, this.yawMeta, Math.min(1, dt * 3.2));
    if (Math.abs(giro(0, this.yawMeta - this.yaw, 1)) < 0.01) {
      this.yawMeta = null;
    }
  }

  private pasarDeUnaAOtra(dt: number) {
    if (this.intro > 0) {
      this.mezcla = this.vuelo ? 0 : suave(clamp((this.intro - 0.1) / 1.6, 0, 1));
      return;
    }

    const meta = this.modo === 2 ? 1 : 0;
    const paso = dt * 2.2;
    this.mezcla = clamp(this.mezcla + Math.sign(meta - this.mezcla) * paso, 0, 1);
    if (Math.abs(this.mezcla - meta) < paso) {
      this.mezcla = meta;
    }
  }

  private encuadreEntreLasDos(): Encuadre {
    const { sigue, centro, panoramica } = this;
    const t = this.intro > 0 ? this.mezcla : suave(this.mezcla);
    const lejos = this.distParaTodo(panoramica.yaw, panoramica.pitch) * panoramica.zoom;
    const encuadre = {
      x: mezcla(sigue.x, centro.x, t),
      y: mezcla(sigue.y + SOBRE_LA_PELOTA, centro.y, t),
      z: mezcla(sigue.z, centro.z, t),
      yaw: giro(this.yaw, panoramica.yaw, t) + (this.intro > 0 ? this.bajada * t : 0),
      pitch: mezcla(this.pitch, panoramica.pitch, t),
      dist: mezcla(this.dist, lejos, t)
    };
    this.asomarse(encuadre, t);
    return encuadre;
  }

  private asomarse(encuadre: Encuadre, t: number) {
    if (this.asomada <= 0.001) {
      return;
    }

    const k = this.asomada * (1 - t);
    const cerca = Math.min(encuadre.dist, this.lente.aspect < 0.8 ? 7 : 5.4);
    encuadre.pitch = mezcla(encuadre.pitch, 1.3, k);
    encuadre.dist = mezcla(encuadre.dist, cerca, k);
    encuadre.y -= SOBRE_LA_PELOTA * k;
  }

  /** Del hoyo anterior a este, con un arco por arriba */
  private volar(encuadre: Encuadre) {
    const { salida } = this;
    const { sube, lejos, costado } = VUELOS[this.cualVuelo];
    const t = suave(clamp(1 - this.intro / this.duraIntro, 0, 1));
    const arco = Math.sin(t * Math.PI);
    encuadre.x = mezcla(salida.x, encuadre.x, t);
    encuadre.y = mezcla(salida.y + SOBRE_LA_PELOTA, encuadre.y, t) + arco * 1.5;
    encuadre.z = mezcla(salida.z, encuadre.z, t);
    encuadre.yaw = giro(salida.yaw, encuadre.yaw, t) + arco * costado;
    encuadre.pitch = mezcla(salida.pitch, encuadre.pitch, t) + arco * sube;
    encuadre.dist = mezcla(salida.dist, encuadre.dist, t) + arco * lejos;
  }

  private ubicar({ x, y, z, yaw, pitch, dist }: Encuadre, dt = 0) {
    const { position } = this.lente;
    const alPiso = Math.cos(pitch);
    position.set(
      x - Math.cos(yaw) * alPiso * dist,
      y + Math.sin(pitch) * dist,
      z + Math.sin(yaw) * alPiso * dist
    );
    if (!this.libre && this.temblor > 0.01) {
      const cuanto = this.temblor * 0.12;
      position.x += (Math.random() - 0.5) * cuanto;
      position.y += (Math.random() - 0.5) * cuanto;
      this.temblor *= Math.exp(-dt * 9);
    }

    this.lente.up.set(0, 1, 0);
    this.lente.lookAt(x, y, z);
    this.lente.updateMatrixWorld();
  }
}
