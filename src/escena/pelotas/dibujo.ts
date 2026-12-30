/* Cómo se pinta una pelota: un dibujo recibe un punto de la esfera (de radio 1) y dice qué color y qué altura tiene ahí.
   Punto por punto y no con una imagen, para que no se deforme en los polos */

export type Direccion = readonly [number, number, number];
/** rojo, verde y azul, de 0 a 255 */
export type Tinta = readonly number[];
/** rojo, verde, azul (0 a 255) y altura (0 = hundido, 1 = afuera) */
export type Punto = [number, number, number, number];
/** liso: sin granitos ni pelusa, para las canchas de dibujito */
export type Dibujo = (x: number, y: number, z: number, liso?: boolean) => Punto;

export const tinta = (hex: string): Tinta => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

/** De 0 a 1 mientras el valor pasa de un límite al otro, sin escalones */
export const paso = (desde: number, hasta: number, valor: number) => {
  const t = Math.max(0, Math.min(1, (valor - desde) / (hasta - desde)));
  return t * t * (3 - 2 * t);
};

export const mezclar = (a: Tinta, b: Tinta, k: number, altura = 1): Punto => [
  a[0] + (b[0] - a[0]) * k,
  a[1] + (b[1] - a[1]) * k,
  a[2] + (b[2] - a[2]) * k,
  altura
];

export const aclarar = (color: Tinta, k: number): Tinta => color.map(c => c * k);

/** Un número de 0 a 1 para cada granito de la superficie. cuantos: granitos por unidad */
export const grano = (x: number, y: number, z: number, cuantos: number) => {
  const mezclado =
    Math.sin(
      Math.floor(x * cuantos) * 127.1 + Math.floor(y * cuantos) * 311.7 + Math.floor(z * cuantos) * 74.7
    ) * 43758.5453;
  return mezclado - Math.floor(mezclado);
};

export const unitario = ([x, y, z]: number[]): Direccion => {
  const largo = Math.hypot(x, y, z);
  return [x / largo, y / largo, z / largo];
};
