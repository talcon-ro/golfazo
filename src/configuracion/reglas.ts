/* Los números de las reglas: tiempos, vidas y alcances. Cambiá uno y se nota en todo el juego. Los segundos son segundos de juego */

export const T_BLOQUE = 12;
export const VIDAS = 3;
export const T_COPA = 2.6;
/** Lo que tarda en irse Super Size cuando la pelota quedó trabada en la boca del hoyo */
export const T_TRABA = 2.4;
/** No hay máximo de golpes. Si se acaba el reloj sin embocar: los golpes que llevaba más PENA, y nunca menos que el par + PISO_TIEMPO */
export const PENA = 2;
export const PISO_TIEMPO = 3;
export const sinTiempo = (g: number, par: number) => Math.max(g + PENA, par + PISO_TIEMPO);
export const RANGO_TELE = 8;
export const T_REPELE = 20;
export const T_GAS = 25;
export const T_TORNADO = 30;
export const T_VIENTO = 30;
export const F_VIENTO = 6;
/** Separación entre las tres miras de One Too Many (rad) */
export const ABANICO = 0.42;
export const relojHoyo = (par: number) => 60 + par * 20;
export const SIN_RELOJ = 36000;
