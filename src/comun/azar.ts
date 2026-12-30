/** Números al azar de 0 a 1, siempre los mismos para la misma semilla */
export const azar = (semilla: number) => () => (semilla = (semilla * 16807 + 11) % 2147483647) / 2147483647;

/** Uno cualquiera de la lista */
export const uno = <T>(lista: readonly T[]) => lista[(Math.random() * lista.length) | 0];

/** Un número cualquiera entre los dos */
export const entre = (a: number, b: number) => a + Math.random() * (b - a);

/** La misma lista en otro orden */
export const mezclar = <T>(lista: readonly T[]) => [...lista].sort(() => Math.random() - 0.5);

/** Lo mismo que mezclar, pero con todos los órdenes igual de probables */
export function barajar<T>(lista: readonly T[]): T[] {
  const mazo = [...lista];
  for (let i = mazo.length - 1; i > 0; i--) {
    const k = (Math.random() * (i + 1)) | 0;
    [mazo[i], mazo[k]] = [mazo[k], mazo[i]];
  }

  return mazo;
}
