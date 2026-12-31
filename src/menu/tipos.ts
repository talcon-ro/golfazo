/* Lo que comparten las partes del menú */

import type { V3 } from '../comun/tipos';
import type { Escena } from '../escena/escena';
import type { Partida } from '../partida/partida';

/** Lo que el menú recuerda entre visitas */
export interface PrefMenu {
  /** los que ya se encontraron */
  secretos: string[];
  /** las sorpresas que todavía no salieron, mezcladas */
  bolsa: string[];
  visitas: number;
}
/** Lo que el menú usa del resto del juego */
export interface Mandos {
  escena: Escena;
  /** la partida de fondo, entre bots */
  partida(): Partida;
  pref: PrefMenu;
  guardar(): void;
  /** el centro de la cancha */
  centro(): V3;
  /** se está viendo la portada, sin ventanas encima */
  portada(): boolean;
}
