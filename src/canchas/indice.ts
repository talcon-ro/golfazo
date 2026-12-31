/* La lista de canchas, en el orden del menú. Cada una tiene su archivo en esta carpeta, y sus hoyos van del más fácil al más difícil */

import { anime } from './anime';
import { bahia } from './bahia';
import { campo } from './campo';
import { cascada } from './cascada';
import { cuerda } from './cuerda';
import { fantasma } from './fantasma';
import { islas } from './islas';
import { jardin } from './jardin';
import { navidad } from './navidad';
import { neon } from './neon';
import { OFICIALES } from './oficiales/indice';
import { plaza } from './plaza';
import { puertas } from './puertas';
import { rebote } from './rebote';
import { rosquilla } from './rosquilla';
import { salto } from './salto';
import type { DatosCancha } from './tipos';
import { ventolera } from './ventolera';

/** ¿Se muestran también las que están a medio hacer? */
const OBRAS =
  typeof location === 'undefined'
    ? !!(globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.OBRAS
    : /[?&]obras\b/.test(location.search);
/** Todas las canchas, en el orden del menú. El nombre y la frase de cada una se cambian acá; los hoyos, en su archivo */
const TODAS: DatosCancha[] = [
  { id: 'plaza', nombre: 'Plaza Surtida', lema: 'Un poco de todo para entrar en calor', hoyos: plaza },
  { id: 'rebote', nombre: 'Villa Rebote', lema: 'Bumpers por todos lados', hoyos: rebote },
  { id: 'salto', nombre: 'Salto Grande', lema: 'Trampolines, rampas y huecos', hoyos: salto },
  { id: 'ventolera', nombre: 'Ventolera', lema: 'Ventiladores que te corren el tiro', hoyos: ventolera },
  { id: 'neon', nombre: 'Noche Neón', lema: 'Bloques y aspas en movimiento', hoyos: neon },
  { id: 'puertas', nombre: 'Mil Portales', lema: 'Portales que cortan camino', hoyos: puertas },
  {
    id: 'rosquilla',
    nombre: 'Barrio Rosquilla',
    lema: 'Un domingo adentro del dibujito',
    hoyos: rosquilla,
    especial: true
  },
  {
    id: 'bahia',
    nombre: 'Bahía Burbuja',
    lema: 'El futuro como lo soñábamos en 2006',
    hoyos: bahia,
    especial: true,
    clima: { hora: 'dia', torres: 1, gente: 0, bicho: false, musica: 7, sucesos: [], cada: 40 }
  },
  {
    id: 'jardin',
    nombre: 'Jardín Laberinto',
    lema: 'Paredes por todos lados: siempre hay otra salida',
    hoyos: jardin
  },
  {
    id: 'cascada',
    nombre: 'Cascada de la Suerte',
    lema: 'Cinco copas al fondo: la del medio es la buena',
    hoyos: cascada
  },
  {
    id: 'islas',
    nombre: 'Islas Vaivén',
    lema: 'Cruzá un borde y seguí de largo en otra isla',
    hoyos: islas
  },
  {
    id: 'cuerda',
    nombre: 'Cuerda Floja',
    lema: 'El atajo es angosto y no tiene baranda',
    hoyos: cuerda
  },
  {
    id: 'fantasma',
    nombre: 'Piso Fantasma',
    lema: 'El piso está, pero no se ve',
    hoyos: fantasma
  },
  {
    id: 'campo',
    nombre: 'Campo Abierto',
    lema: 'Mucho terreno y pocas paredes: elegí por dónde',
    hoyos: campo
  },
  {
    id: 'navidad',
    nombre: 'Nochebuena',
    lema: 'Del pueblo nevado a la punta del árbol',
    hoyos: navidad,
    especial: true
  },
  {
    id: 'anime',
    nombre: 'Colina Sakura',
    lema: 'Un anime de seis episodios',
    hoyos: anime,
    especial: true
  },
  ...OFICIALES
];
/** Las que se pueden jugar. Las que están en obra solo aparecen con ?obras en la dirección */
export const CANCHAS = TODAS.filter(cancha => OBRAS || !cancha.enObra);
/** Las clásicas: son las que aparecen de fondo en el menú */
export const CLASICAS = CANCHAS.flatMap((cancha, i) => (cancha.especial ? [] : [i]));
