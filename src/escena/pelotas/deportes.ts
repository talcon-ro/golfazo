/* Pelotas de otros deportes. A alguien se le mezclaron los bolsos en el vestuario, y en cada hoyo a cada jugador le puede
   tocar una. Es solo el aspecto: pesan, miden y ruedan igual que siempre. El borde brilla con el color del jugador */
import { deCuero, deFelpa } from './costura';
import type { Dibujo } from './dibujo';
import { basquet, bola8, fitball, golf, pingPong, squash, voley, waterpolo } from './dibujos';
import { deGajos } from './gajos';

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
  /** el color del jugador va solo en el borde */
  soloBorde?: boolean;
  /** con los hoyuelos de la de golf */
  hoyuelos?: boolean;
  /** tornasolada */
  perla?: boolean;
}

export const DEPORTES: Deporte[] = [
  {
    nombre: 'fútbol',
    dibujo: deGajos({ pentagonos: '#1b1d2a', hexagonos: () => '#fbfbff', costura: '#8d92a6' }),
    aspereza: 0.34,
    laca: 0.6,
    relieve: 2
  },
  {
    nombre: 'futsal',
    dibujo: deGajos({
      pentagonos: '#1f3fd6',
      hexagonos: i => (i % 5 ? '#ff7a1a' : '#fff3df'),
      costura: '#7a2c00',
      ancho: 0.028
    }),
    aspereza: 0.42,
    laca: 0.4,
    relieve: 2
  },
  { nombre: 'básquet', dibujo: basquet, aspereza: 0.62, laca: 0.15, relieve: 3 },
  { nombre: 'vóley', dibujo: voley, aspereza: 0.4, laca: 0.45, relieve: 2 },
  {
    nombre: 'handball',
    dibujo: deGajos({
      pentagonos: '#ffffff',
      hexagonos: i => ['#e3203a', '#2540c9', '#ffffff'][i % 3],
      costura: '#262a40',
      ancho: 0.03
    }),
    aspereza: 0.5,
    laca: 0.3,
    relieve: 2.5
  },
  { nombre: 'tenis', dibujo: deFelpa('#d9f03a', '#fbfff0'), aspereza: 0.95, laca: 0, relieve: 2 },
  { nombre: 'pádel', dibujo: deFelpa('#a9e034', '#ffffff', '#1c4fd0'), aspereza: 0.95, laca: 0, relieve: 2 },
  { nombre: 'squash', dibujo: squash, aspereza: 0.7, laca: 0.08 },
  { nombre: 'ping-pong', dibujo: pingPong, aspereza: 0.58, laca: 0.1 },
  { nombre: 'golf', dibujo: golf, aspereza: 0.24, laca: 1, hoyuelos: true },
  { nombre: 'béisbol', dibujo: deCuero('#fbf8ee', '#d3172d'), aspereza: 0.6, laca: 0.15, relieve: 3 },
  { nombre: 'sóftbol', dibujo: deCuero('#e6f72e', '#d3172d'), aspereza: 0.6, laca: 0.15, relieve: 3 },
  { nombre: 'waterpolo', dibujo: waterpolo, aspereza: 0.5, laca: 0.3, relieve: 2 },
  { nombre: 'pool, ¡la bola 8!', dibujo: bola8, aspereza: 0.08, laca: 1, soloBorde: true },
  { nombre: 'gimnasia rítmica', aspereza: 0.1, laca: 1, perla: true, tenida: true },
  { nombre: 'fitball', dibujo: fitball, aspereza: 0.55, laca: 0.35, relieve: 5, tenida: true }
];
