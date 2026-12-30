/* Cuentas chicas que se usan en todos lados */

export const TAU = Math.PI * 2;

export const clamp = (valor: number, minimo: number, maximo: number) =>
  Math.max(minimo, Math.min(maximo, valor));

/** Un valor entre los dos: t = 0 da el primero y t = 1, el segundo */
export const mezcla = (desde: number, hasta: number, t: number) => desde + (hasta - desde) * t;

/** Lo mismo con ángulos, por el lado más corto */
export const giro = (desde: number, hasta: number, t: number) =>
  desde + (((((hasta - desde + Math.PI) % TAU) + TAU) % TAU) - Math.PI) * t;
