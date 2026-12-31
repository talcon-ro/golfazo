/** Números al azar de 0 a 1, siempre los mismos para la misma semilla */
export const azar = (semilla: number) => () => (semilla = (semilla * 16807 + 11) % 2147483647) / 2147483647;

/** De una sola semilla, otra para cada hoyo: bien distintas entre sí aunque los números sean seguidos */
export function semillaPara(semilla: number, hoyo: number): number {
  let mezclada = Math.imul(Math.abs(semilla) ^ Math.imul(hoyo + 1, 0x9e3779b1), 0x85ebca6b);
  mezclada = Math.imul(mezclada ^ (mezclada >>> 13), 0xc2b2ae35);
  return (((mezclada ^ (mezclada >>> 16)) >>> 0) % 2147483645) + 1;
}

/** Uno cualquiera de la lista */
export const uno = <T>(lista: readonly T[]) => lista[(Math.random() * lista.length) | 0];

/** Un número entero de 0 a cuantos - 1 que no sea el de la vez anterior: para no repetir dos veces seguidas */
export function otroNumero(cuantos: number, anterior: number): number {
  const cual = (Math.random() * (cuantos - 1)) | 0;
  return anterior >= 0 && cual >= anterior ? cual + 1 : cual;
}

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
