/* Las torres de fondo de Nochebuena son regalos gigantes: una cinta por cada cara y, a veces, un moño arriba */
import type { Cubo } from '../cancha/malla';
import type { Obra } from '../cancha/obra';

/** Lo que sale la cinta de la caja */
const SALE = 0.05;
const CINTAS = ['#e6d7a8', '#b9504b', '#dfe6ee'];
/** Dato para el shader de las paredes: a la cinta no la tapa la nieve */
const SIN_NIEVE = 5;

/** Le pone las cintas a una caja. Cada una es un marco que la abraza: sube por una cara, cruza el techo y baja por la otra */
export function ponerCintas(obra: Obra, { x, z, ancho, largo, abajo, arriba }: Cubo, numero: number) {
  const cinta = CINTAS[numero % CINTAS.length];
  const medio = Math.min(ancho, largo) * 0.085;
  const [u, v] = [ancho / 2 + SALE, largo / 2 + SALE];
  const y = arriba + SALE;
  const extras = [[-1, 0, 0, SIN_NIEVE]];
  for (const lado of [1, -1]) {
    // las caras que miran a los costados, y las de adelante y atrás
    obra.macizo.cuadrado(
      [x + lado * u, abajo, z + lado * medio],
      [x + lado * u, abajo, z - lado * medio],
      [x + lado * u, y, z - lado * medio],
      [x + lado * u, y, z + lado * medio],
      cinta,
      extras
    );
    obra.macizo.cuadrado(
      [x - lado * medio, abajo, z + lado * v],
      [x + lado * medio, abajo, z + lado * v],
      [x + lado * medio, y, z + lado * v],
      [x - lado * medio, y, z + lado * v],
      cinta,
      extras
    );
  }

  const techo = (mediaX: number, mediaZ: number, alto: number) =>
    obra.macizo.cuadrado(
      [x - mediaX, alto, z + mediaZ],
      [x + mediaX, alto, z + mediaZ],
      [x + mediaX, alto, z - mediaZ],
      [x - mediaX, alto, z - mediaZ],
      cinta,
      extras
    );
  techo(u, medio, y);
  techo(medio, v, y + 0.004);
}
