/* Cómo arranca y frena cada movimiento. Todas van de 0 a 1 */

/** Qué parte del tiempo entre desde y hasta ya pasó */
export const tramo = (t: number, desde: number, hasta: number) =>
  Math.min(1, Math.max(0, (t - desde) / (hasta - desde)));
/** Arranca y frena de a poco */
export const suave = (t: number) => {
  const u = Math.min(1, Math.max(0, t));
  return u * u * (3 - 2 * u);
};
/** Se pasa un poquito y vuelve, como un resorte */
export const rebota = (t: number) => {
  if (t <= 0) {
    return 0;
  }

  return t >= 1 ? 1 : 1 + Math.pow(2, -9 * t) * Math.sin((t * 9 - 0.75) * 2.1);
};
/** En la compu se pidió que las cosas no se muevan */
export const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
