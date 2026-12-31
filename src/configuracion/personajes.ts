/* Los personajes de Último Hoyo. Cada uno tiene tres habilidades propias, y la tercera es la definitiva: la más fuerte y
   la que más tarda en volver. Qué hace cada una está en ultimoHoyo/habilidades.ts */

export type IdPersonaje = 'bocha' | 'chispa';
export type IdHabilidad = 'embestida' | 'plantarse' | 'gigante' | 'doblete' | 'esquive' | 'destello';

export interface Habilidad {
  id: IdHabilidad;
  nombre: string;
  desc: string;
  /** segundos hasta poder usarla otra vez */
  espera: number;
  /** segundos que dura. 0: es de un solo instante, o dura hasta el próximo tiro */
  dura: number;
  /** hay que elegir un lugar de la cancha */
  pideLugar?: boolean;
}
export interface Personaje {
  id: IdPersonaje;
  nombre: string;
  rol: string;
  lema: string;
  corazones: number;
  /** pesada: la empujan menos y empuja más. 1 = lo normal */
  peso: number;
  /** la fuerza del tiro más fuerte. 1 = lo normal */
  fuerza: number;
  habilidades: [Habilidad, Habilidad, Habilidad];
}

export const PERSONAJES: Record<IdPersonaje, Personaje> = {
  bocha: {
    id: 'bocha',
    nombre: 'Don Bocha',
    rol: 'Tanque',
    lema: 'Lento, pesado y muy difícil de correr',
    corazones: 4,
    peso: 1.5,
    fuerza: 0.9,
    habilidades: [
      {
        id: 'embestida',
        nombre: 'Embestida',
        desc: 'Tu próximo tiro saca 2 corazones, lastima más a los guardianes y no se frena al chocar.',
        espera: 8.2,
        dura: 0
      },
      {
        id: 'plantarse',
        nombre: 'Plantarse',
        desc: 'Por 3 segundos nadie te mueve ni te lastima.',
        espera: 14,
        dura: 3
      },
      {
        id: 'gigante',
        nombre: 'Pelota gigante',
        desc: 'Por 5 segundos sos enorme: aplastás bochitas, golpeás más fuerte y podés tapar tu propio hoyo.',
        espera: 42,
        dura: 5
      }
    ]
  },
  chispa: {
    id: 'chispa',
    nombre: 'Chispa',
    rol: 'Veloz',
    lema: 'Pega y se va antes de que la alcancen',
    corazones: 3,
    peso: 0.85,
    fuerza: 1,
    habilidades: [
      {
        id: 'doblete',
        nombre: 'Doblete',
        desc: 'Por 3 segundos podés volver a tirar con la pelota andando. Ese segundo tiro lastima más a los guardianes.',
        espera: 6,
        dura: 3
      },
      {
        id: 'esquive',
        nombre: 'Esquive',
        desc: 'Por 2 segundos los guardianes no te ven y los rivales te pasan de largo.',
        espera: 13,
        dura: 2
      },
      {
        id: 'destello',
        nombre: 'Destello',
        desc: 'Aparecés en otro lugar, hasta a 8 metros. No llega adentro de un círculo enemigo.',
        espera: 38,
        dura: 0,
        pideLugar: true
      }
    ]
  }
};
export const IDS_PERSONAJES = Object.keys(PERSONAJES) as IdPersonaje[];

/** Hasta dónde llega Destello */
export const ALCANCE_DESTELLO = 8;
