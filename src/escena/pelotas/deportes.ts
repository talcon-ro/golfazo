/* Pelotas de otros deportes. A alguien se le mezclaron los bolsos en el vestuario, y en cada hoyo a cada jugador le puede
   tocar una. Es solo el aspecto: pesan, miden y ruedan igual que siempre. De quién es cada una lo dicen la estela y el nombre */
import { deCuero, deFelpa } from './costura';
import type { Dibujo } from './dibujo';
import { basquet, bola8, fitball, golf, nacarada, pingPong, squash, voley, waterpolo } from './dibujos';
import { deGajos, esDePunta } from './gajos';

export interface Deporte {
  nombre: string;
  /** sin dibujo es toda del color del jugador */
  dibujo?: Dibujo;
  /** 0 = lustrada, 1 = mate */
  aspereza: number;
  /** capa de laca, de 0 a 1 */
  laca: number;
  /** cuánto se marcan las costuras y los granitos */
  relieve?: number;
  /** el dibujo es en grises y toma el color del jugador */
  tenida?: boolean;
  /** negra: lleva una luz en el borde, para que no se pierda en los pisos oscuros */
  negra?: boolean;
  /** con los hoyuelos de la de golf */
  hoyuelos?: boolean;
  /** tornasolada */
  perla?: boolean;
}

export const DEPORTES: Deporte[] = [
  {
    nombre: 'fútbol',
    dibujo: deGajos({ pentagonos: '#23252f', hexagonos: () => '#f6f6f4', costura: '#9a9dab' }),
    aspereza: 0.4,
    laca: 0.6,
    relieve: 1.6
  },
  {
    nombre: 'futsal',
    dibujo: deGajos({ pentagonos: '#26355c', hexagonos: () => '#ee9147', costura: '#8f4a1c', ancho: 0.026 }),
    aspereza: 0.5,
    laca: 0.4,
    relieve: 1.6
  },
  { nombre: 'básquet', dibujo: basquet, aspereza: 0.72, laca: 0, relieve: 1.6 },
  { nombre: 'vóley', dibujo: voley, aspereza: 0.5, laca: 0.45, relieve: 1.6 },
  {
    nombre: 'handball',
    dibujo: deGajos({
      pentagonos: '#c4525c',
      hexagonos: i => (esDePunta(i) ? '#5d8fce' : '#f3f1ea'),
      costura: '#4a5068',
      ancho: 0.026
    }),
    aspereza: 0.6,
    laca: 0.2,
    relieve: 1.8
  },
  { nombre: 'tenis', dibujo: deFelpa('#d6e253', '#fafaf2'), aspereza: 1, laca: 0, relieve: 1 },
  { nombre: 'pádel', dibujo: deFelpa('#b7d74f', '#fafaf2', '#2f5aa8'), aspereza: 1, laca: 0, relieve: 1 },
  { nombre: 'squash', dibujo: squash, aspereza: 0.8, laca: 0, negra: true },
  { nombre: 'ping-pong', dibujo: pingPong, aspereza: 0.7, laca: 0 },
  { nombre: 'golf', dibujo: golf, aspereza: 0.4, laca: 1, hoyuelos: true },
  { nombre: 'béisbol', dibujo: deCuero('#f6f2e6', '#c23a45'), aspereza: 0.7, laca: 0.1, relieve: 2 },
  { nombre: 'sóftbol', dibujo: deCuero('#e3ea55', '#c23a45'), aspereza: 0.7, laca: 0.1, relieve: 2 },
  { nombre: 'waterpolo', dibujo: waterpolo, aspereza: 0.65, laca: 0.1, relieve: 1.6 },
  { nombre: 'pool, ¡la bola 8!', dibujo: bola8, aspereza: 0.1, laca: 4, negra: true },
  { nombre: 'gimnasia rítmica', dibujo: nacarada, aspereza: 0.3, laca: 2, perla: true, tenida: true },
  { nombre: 'fitball', dibujo: fitball, aspereza: 0.65, laca: 0.2, relieve: 3, tenida: true }
];
