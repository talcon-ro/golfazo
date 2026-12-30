/* Los niveles de gráficos: qué lleva cada uno. Cambiá una línea de la tabla y ese nivel cambia en todas las canchas.
   Quien juega elige uno en Ajustes → Video y después puede retocar cada cosa por separado */

/** Todo lo que se puede prender, apagar o achicar para que el juego vaya más rápido */
export interface Detalle {
  /** cuánto de la pantalla se dibuja de verdad: 1 = todos sus píxeles, 0.5 = la mitad de ancho y de alto (se agranda después),
      más de 1 = de más, para que al achicarla quede más nítida. Es lo que más cuesta */
  resolucion: number;
  /** muestras por píxel para que los bordes no se vean dentados: 0, 2 o 4 */
  bordes: number;
  /** los cantos y el grano de los bloques y las baldosas */
  texturas: boolean;
  /** toda la gente del fondo, o solo la mitad */
  personajes: boolean;
  /** el halo de lo que brilla */
  resplandor: boolean;
  /** sombra muy suave donde dos cosas se tocan */
  contacto: boolean;
  /** los pisos reflejan apenas lo que tienen encima */
  reflejos: boolean;
  /** el fondo lejano, apenas fuera de foco */
  desenfoque: boolean;
  /** tamaño de la textura de la sombra del sol, para quien lo prende: con más, más definida */
  sombra: number;
}

const PELADO: Detalle = {
  resolucion: 0.5,
  bordes: 0,
  texturas: false,
  personajes: false,
  resplandor: false,
  contacto: false,
  reflejos: false,
  desenfoque: false,
  sombra: 1024
};
/** De menor a mayor. Cada uno es el anterior con algo más */
const muyBajo = PELADO;
const bajo: Detalle = { ...muyBajo, resolucion: 0.7, bordes: 2 };
const medio: Detalle = { ...bajo, resolucion: 0.85, texturas: true, personajes: true, sombra: 2048 };
const medioAlto: Detalle = { ...medio, resolucion: 1, bordes: 4, resplandor: true };
const alto: Detalle = { ...medioAlto, contacto: true, sombra: 4096 };
const muyAlto: Detalle = { ...alto, resolucion: 1.75, reflejos: true, desenfoque: true, sombra: 8192 };

/** Los niveles, de menor a mayor */
export const NIVELES = { muyBajo, bajo, medio, medioAlto, alto, muyAlto };
export type Nivel = keyof typeof NIVELES;
/** Los mismos, en orden */
export const ORDEN = Object.keys(NIVELES) as Nivel[];

/** Lo que se puede elegir: un nivel, que el juego lo decida solo, o cada cosa a gusto */
export type Graficos = Nivel | 'auto' | 'personalizado';
