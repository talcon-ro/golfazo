/* Todo lo que el juego tiene que recordar en este momento. Si algo cambia de una pantalla a otra, está acá */

import type { V3 } from '../comun/tipos';
import { COLORES } from '../configuracion/colores/jugadores';
import type { IdPoder } from '../configuracion/poderes';
import type { Editor } from '../editor/editor';
import type { Escena } from '../escena/escena';
import type { Hud } from '../interfaz/hud/hud';
import type { Menu } from '../menu/menu';
import type { Partida } from '../partida/partida';
import type { Aviso, Config, Jugador } from '../partida/tipos';
import type { Sala } from '../red/sala';
import type { Alrededor } from './alrededor';
import type { Cuadro } from './cuadro/tipos';

/** Un tiro que se está armando con el teclado */
export interface MiraDeTeclado {
  /** hacia dónde, en radianes, y con cuánta fuerza, de 0 a 1 */
  angulo: number;
  fuerza: number;
  /** con la barra apretada la fuerza sube y baja sola. sube: 1 o -1 */
  carga: boolean;
  sube: number;
}
/** Un tiro que se está armando arrastrando con el dedo o el mouse */
export interface MiraDeArrastre {
  angulo: number;
  fuerza: number;
  /** el dedo o el mouse que arrastra, y dónde empezó */
  id: number;
  x0: number;
  y0: number;
  /** cómo estaba la cámara al empezar: hacia dónde miraba y cuánto se ve inclinado el piso */
  yaw: number;
  inclinacion: number;
  /** cuánto giró la mira desde que empezó */
  giro: number;
  /** píxeles de arrastre para la fuerza máxima */
  alcance: number;
}
/** Un poder que se está ubicando en la cancha o apuntando a un rival. No se gasta hasta confirmar */
export interface Colocando {
  id: IdPoder;
  jugador: Jugador;
  /** dónde quedaría */
  lugar: V3 | null;
  /** por qué no puede ir ahí. Vacío: puede */
  motivo: string;
  /** hacia dónde sopla Wind */
  direccion: number;
  /** último lugar del cursor. Se mira una vez por cuadro y se borra */
  cursor: [number, number] | null;
  /** Wind se pone en dos pasos: ya se eligió de dónde sale, y ya se arrastró lo suficiente para saber a dónde va */
  fijo: boolean;
  lejos: boolean;
  /** cómo estaba la cámara, para devolverla */
  camara: { modo: 1 | 2; pitch: number; dist: number };
  /** no es un poder: es de un modo aparte, que dice hasta dónde llega, si puede ir ahí y qué hacer con el lugar */
  propio?: { alcance: number; motivo(lugar: V3): string; usar(lugar: V3): void };
  /** la lista de rivales, cómo ponerla al día y a quién se señala en ella */
  panel?: HTMLElement;
  pintar?: () => void;
  mira?: number;
}

/** Un modo que no es golf: tiene su propia partida, su HUD y su final (por ahora, ultimoHoyo/). El juego le pregunta acá, y
    si no hay ninguno, todo sigue como siempre */
export interface ModoAparte {
  /** Pasó algo en la partida. Devuelve si se ocupó: si no, pasa lo mismo que en el golf */
  atender(aviso: Aviso): boolean;
  /** En cada cuadro, en lugar del HUD del golf */
  dibujar(cuadro: Cuadro): void;
  /** Se apretó una tecla mientras se jugaba. Devuelve si la usó */
  tecla(tecla: string): boolean;
  /** Lo que se lee en "Cómo jugar" */
  ayuda(): HTMLElement;
  /** Se empieza otra cosa: saca todo lo suyo */
  irse(): void;
}

/** Lo que empieza de cero en cada hoyo */
export const hoyoNuevo = () => ({
  /** segundos de juego que todavía no se simularon */
  acumulado: 0,
  /** la cámara la acomodó el jugador: no se la mueve sola */
  girado: false,
  /** a quién se mira cuando uno ya terminó */
  seguido: null as Jugador | null,
  /** la cámara se queda un rato en un punto: la copa donde alguien embocó */
  fijo: null as { p: V3; t: number } | null,
  /** cuánto dio vueltas la mira con Twisted */
  vueltas: 0,
  /** quien ya terminó pidió que los bots se apuren */
  apurar: false
});

interface Juego {
  /* lo que se crea al abrir y no cambia más */
  lienzo: HTMLCanvasElement;
  escena: Escena;
  hud: Hud;
  menu: Menu;
  alrededor: Alrededor;

  partida: Partida;
  /** se está jugando a un modo que no es golf */
  aparte: ModoAparte | null;
  /** se ve la partida de fondo del menú, entre bots */
  demo: boolean;
  /** cómo empezó la última partida, para repetirla */
  anterior: Config | null;
  /** se muestran las pelotas de los demás */
  conRivales: boolean;
  hoyo: ReturnType<typeof hoyoNuevo>;

  arrastre: MiraDeArrastre | null;
  tecla: MiraDeTeclado | null;
  coloca: Colocando | null;
  /** ya se ve la tabla del final, encima del podio */
  tablaFinal: boolean;

  /** la sala en línea, y si en ella ya se está jugando */
  sala: Sala | null;
  jugandoEnSala: boolean;
  /** el creador de mapas. Sigue abierto mientras se prueba el mapa */
  editor: Editor | null;
}

/** Lo que comparten las partes del juego. main.ts pone la escena, el HUD y el menú al abrir */
export const juego = {
  demo: true,
  aparte: null,
  anterior: null,
  conRivales: true,
  hoyo: hoyoNuevo(),
  arrastre: null,
  tecla: null,
  coloca: null,
  tablaFinal: false,
  sala: null,
  jugandoEnSala: false,
  editor: null
} as unknown as Juego;

/** La persona que maneja ahora este equipo. Por turnos, la que tira */
export function yo(): Jugador | null {
  const { partida, demo } = juego;
  if (demo) {
    return null;
  }

  if (partida.config.turnos) {
    return partida.turno?.tipo === 'humano' ? partida.turno : null;
  }

  return partida.jugadores.find(esDeAca) ?? null;
}
/** La maneja una persona de este equipo: ni un bot ni alguien en línea */
export const esDeAca = (jugador: Jugador) => jugador.tipo === 'humano';
/** En este equipo no juega nadie: se está mirando una partida en línea */
export const soloMira = () => !juego.demo && !juego.partida.jugadores.some(esDeAca);

/** El color de un jugador en los carteles */
export const colorEnCarteles = (jugador: Jugador) => COLORES[jugador.color][1];

/** Deja de armar el tiro */
export function soltarMira() {
  juego.arrastre = juego.tecla = null;
}
/** El tiro que se está armando, si hay uno */
export const tiroEnMano = () => juego.arrastre ?? juego.tecla;
