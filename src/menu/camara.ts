/* Cómo se mueve la cámara del menú */

import { entre, uno } from '../comun/azar';
import { clamp } from '../comun/numeros';
import type { V3 } from '../comun/tipos';
import type { Mandos } from './tipos';

type Tipo = 'orbita' | 'baja' | 'alta' | 'lejos' | 'sigue';
/** De qué manera se mira la cancha un rato */
interface Toma {
  tipo: Tipo;
  /** hacia dónde y a qué velocidad gira */
  velocidad: number;
  /** inclinación: más es más de arriba */
  pitch: number;
  /** distancia, en radios de la cancha */
  distancia: number;
  /** segundos que le quedan */
  resta: number;
  /** el jugador al que sigue */
  jugador: number;
}
const TOMAS: Record<Tipo, Pick<Toma, 'velocidad' | 'pitch' | 'distancia'>> = {
  orbita: { velocidad: 0.06, pitch: 0.6, distancia: 1.32 },
  baja: { velocidad: 0.05, pitch: 0.33, distancia: 1.12 },
  alta: { velocidad: 0.09, pitch: 1.02, distancia: 1.45 },
  lejos: { velocidad: 0.035, pitch: 0.48, distancia: 1.75 },
  sigue: { velocidad: 0.1, pitch: 0.52, distancia: 0.52 }
};
/** Las que se sortean: la órbita sale el doble que las demás */
const SORTEO: Tipo[] = ['orbita', 'orbita', 'baja', 'alta', 'lejos', 'sigue'];

/** La cámara de la partida de fondo: da vueltas sola, cambia de toma y se deja empujar */
export class CamaraDelMenu {
  private toma: Toma = { tipo: 'orbita', ...TOMAS.orbita, resta: 20, jugador: 0 };
  /** a dónde mira */
  private foco: V3 = { x: 0, y: 0, z: 0 };
  /** lo que sigue girando después de un empujón */
  private inercia = 0;

  constructor(
    private mandos: Mandos,
    private calmo: boolean
  ) {}

  /** Se cargó otra cancha: empieza ya con otra toma */
  empezar() {
    this.foco = this.mandos.centro();
    this.cambiarToma();
    const { cam } = this.mandos.escena;
    cam.pitch = this.toma.pitch;
    cam.dist = this.unidad() * this.toma.distancia * 1.5;
    cam.yaw = Math.random() * 6.283;
  }

  private cambiarToma() {
    const tipo = this.calmo ? 'orbita' : uno(SORTEO);
    const lado = Math.random() < 0.5 ? -1 : 1;
    const { velocidad, pitch, distancia } = TOMAS[tipo];
    this.toma = {
      tipo,
      velocidad: velocidad * lado * (this.calmo ? 0.35 : 1),
      pitch,
      distancia,
      resta: tipo === 'sigue' ? entre(8, 12) : entre(13, 20),
      jugador: this.cualquiera()
    };
  }

  private cualquiera = () => (Math.random() * this.mandos.partida().jugadores.length) | 0;

  /** Se acerca un rato a donde está la acción */
  acercar(jugador: number) {
    const velocidad = this.toma.velocidad < 0 ? -0.1 : 0.1;
    this.toma = { tipo: 'sigue', velocidad, pitch: 0.56, distancia: 0.5, resta: 9, jugador };
  }

  /** El hoyo de fondo cambió dentro de la misma cancha: el mundo se corrió */
  mudar(d: V3) {
    this.foco.x += d.x;
    this.foco.y += d.y;
    this.foco.z += d.z;
  }

  /** En pantallas altas y angostas hay que alejarse más */
  private unidad() {
    return this.mandos.escena.campo.radio * (innerWidth < innerHeight ? 1.45 : 1);
  }

  /** Mueve la cámara y devuelve a dónde mirar. bola: dónde está la de un jugador, si se la puede seguir */
  mover(dt: number, bola: (jugador: number) => V3 | null): V3 {
    const { cam } = this.mandos.escena;
    const { toma, foco } = this;
    toma.resta -= dt;
    if (toma.resta <= 0) {
      this.cambiarToma(); // la nueva se usa desde el próximo cuadro
    }

    const suave = Math.min(1, dt * 0.9);
    cam.yaw += dt * (toma.velocidad + this.inercia);
    this.inercia *= Math.exp(-dt * 1.6);
    cam.pitch += (toma.pitch - cam.pitch) * suave;
    cam.dist += (this.unidad() * toma.distancia - cam.dist) * suave;
    const seguida = toma.tipo === 'sigue' ? bola(toma.jugador) : null;
    if (toma.tipo === 'sigue' && !seguida) {
      toma.jugador = this.cualquiera();
    }

    const meta = seguida ?? this.mandos.centro();
    const paso = Math.min(1, dt * 1.7);
    foco.x += (meta.x - foco.x) * paso;
    foco.y += (meta.y - foco.y) * paso;
    foco.z += (meta.z - foco.z) * paso;
    return foco;
  }

  /** Empujarla con el mouse o el dedo. dx, dy: cuánto se movió en dt segundos */
  arrastrar(dx: number, dy: number, dt: number) {
    const { cam } = this.mandos.escena;
    const gira = -dx * 0.005;
    cam.yaw += gira;
    cam.pitch = clamp(cam.pitch + dy * 0.004, 0.15, 1.3);
    this.toma.pitch = cam.pitch;
    this.inercia = clamp((gira / Math.max(0.008, dt)) * 0.5, -2.5, 2.5);
  }
}
