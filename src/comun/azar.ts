/** Números al azar de 0 a 1, siempre los mismos para la misma semilla */
export const azar = (semilla: number) => () => (semilla = (semilla * 16807 + 11) % 2147483647) / 2147483647;

/** Uno cualquiera de la lista */
export const uno = <T>(lista: readonly T[]) => lista[(Math.random() * lista.length) | 0];

/** Un número cualquiera entre los dos */
export const entre = (a: number, b: number) => a + Math.random() * (b - a);

/** La misma lista en otro orden. Todos los órdenes son igual de probables */
export function mezclar<T>(lista: readonly T[]): T[] {
  const mezclada = [...lista];
  // de atrás para adelante, cada uno cambia de lugar con otro cualquiera de los que faltan
  for (let i = mezclada.length - 1; i > 0; i--) {
    const otro = (Math.random() * (i + 1)) | 0;
    [mezclada[i], mezclada[otro]] = [mezclada[otro], mezclada[i]];
  }

  return mezclada;
}
