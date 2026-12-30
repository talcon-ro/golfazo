export const TAU = Math.PI * 2;

/** Números al azar de 0 a 1, siempre los mismos para la misma semilla */
export const azar = (semilla: number) => () => (semilla = (semilla * 16807 + 11) % 2147483647) / 2147483647;

export const clamp = (valor: number, minimo: number, maximo: number) =>
  Math.max(minimo, Math.min(maximo, valor));

/** Un valor entre los dos: t = 0 da el primero y t = 1, el segundo */
export const mezcla = (desde: number, hasta: number, t: number) => desde + (hasta - desde) * t;

/** Lo mismo con ángulos, por el lado más corto */
export const giro = (desde: number, hasta: number, t: number) =>
  desde + (((((hasta - desde + Math.PI) % TAU) + TAU) % TAU) - Math.PI) * t;
