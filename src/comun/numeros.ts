/* Cuentas chicas que se usan en todos lados */

/** Una vuelta entera, en radianes */
export const TAU = Math.PI * 2;

/** Un grado, en radianes: 90 * GRADO es un cuarto de vuelta */
export const GRADO = Math.PI / 180;

/** El valor, sin pasarse de esos dos límites */
export const clamp = (valor: number, minimo: number, maximo: number) =>
  Math.max(minimo, Math.min(maximo, valor));

/** Un valor entre los dos: t = 0 da el primero y t = 1, el segundo */
export const mezcla = (desde: number, hasta: number, t: number) => desde + (hasta - desde) * t;

/** Arranca y frena de a poco. t, de 0 a 1 */
export const suave = (t: number) => t * t * (3 - 2 * t);

/** Lo mismo que mezcla, con ángulos, por el lado más corto */
export const giro = (desde: number, hasta: number, t: number) =>
  desde + (((((hasta - desde + Math.PI) % TAU) + TAU) % TAU) - Math.PI) * t;
/** El mismo ángulo, en grados, dicho por el lado más corto: entre -180 y 180 */
export const giroCorto = (grados: number) => ((((grados + 180) % 360) + 360) % 360) - 180;
