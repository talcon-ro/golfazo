/* Todas las piezas con que se arman los personajes del fondo. Son juguetes del mismo mundo que la cancha: baldosas, bordes gordos y redondos. Lo que va en blanco toma el color de cada personaje; lo que no se tiñe (ojos, bocas, suelas) va en una pieza aparte. Miran todas hacia +z */
import { ANIMES } from './animes';
import { BALDOSAS } from './baldosas';
import { CARAS } from './caras';
import { CARPINCHOS } from './carpinchos';
import { CUERPO } from './cuerpo';
import { EN_LA_MANO } from './enLaMano';
import { ESPIRITUS } from './espiritus';
import { HOYUELOS } from './hoyuelos';
import { LORITOS } from './loritos';
import { MACETAS } from './macetas';
import { OVEJAS } from './ovejas';
import { RANAS } from './ranas';
import { TOPOS } from './topos';
import { VECINOS } from './vecinos';

/** Todas las partes, por nombre. Cada una es una función que arma su forma */
export const PARTES = {
  ...CARAS,
  ...CUERPO,
  ...MACETAS,
  ...CARPINCHOS,
  ...VECINOS,
  ...ANIMES,
  ...ESPIRITUS,
  ...BALDOSAS,
  ...HOYUELOS,
  ...TOPOS,
  ...RANAS,
  ...LORITOS,
  ...OVEJAS,
  ...EN_LA_MANO
};

export type Parte = keyof typeof PARTES;
