/* Las jugadas: por dónde pasa la pelota y qué le hace a cada letra que toca */
import * as THREE from 'three';
import { ALTO_LETRA } from '../letras';
import type { Letra } from './letra';
import { ESTIRA, LA_F, LA_O_DEL_HOYO, RADIO_HOYO } from './medidas';
import { APOYADA, type Salto } from './pelotitas';

const { random } = Math;

/**
 * escala: pica en cada letra y entra. largo: pica en una sola. derecha: cae directo.
 * borde: da vueltas en el borde del hoyo. erra: pega en la bandera y se va por adelante
 */
export type Jugada = 'escala' | 'largo' | 'derecha' | 'borde' | 'erra';
/** Lo que puede salir solo. lluvia: tres largas seguidas. La escala sale el doble */
export const SORTEO = ['escala', 'escala', 'largo', 'derecha', 'borde', 'erra', 'lluvia'] as const;

/** Dónde pica la pelota en cada letra, en milésimas */
const PICA = [
  [430, 625],
  [369, 640],
  [182, 420],
  [182, 330],
  [365, 610],
  [330, 622],
  [369, 360]
];

export interface Mesa {
  letras: Letra[];
  /** ancho de todo el nombre */
  ancho: number;
  /** la F se fue: dice GOLAZO */
  sinF: boolean;
  alPicar: (letra: number, lugar: THREE.Vector3) => void;
  alPegarEnLaBandera: () => void;
  alEntrar: () => void;
}

/** El punto donde pica en esa letra */
function pie({ letras }: Mesa, i: number) {
  const { x, ancho } = letras[i];
  const [px, pz] = PICA[i];
  return new THREE.Vector3(x.meta + px / 1000 - ancho / 2, APOYADA, -(pz / 1000 - ALTO_LETRA / 2) * ESTIRA);
}

const corrido = (p: THREE.Vector3, x: number, y: number) => new THREE.Vector3(p.x + x, p.y + y, p.z);

/** Pica en cada letra, de izquierda a derecha. Devuelve también dónde terminó */
function escalera(mesa: Mesa): { saltos: Salto[]; ultimo: THREE.Vector3 } {
  const saltos: Salto[] = [];
  let desde = new THREE.Vector3(-mesa.ancho / 2 - 0.9, 1.7, 0.2);
  for (const { indice: i } of mesa.letras) {
    if (i === LA_O_DEL_HOYO || (mesa.sinF && i === LA_F)) {
      continue;
    }

    const hasta = pie(mesa, i);
    const primero = !saltos.length;
    saltos.push({
      desde,
      hasta,
      alto: primero ? 0.1 : 0.42,
      dura: primero ? 0.5 : 0.4,
      alLlegar: () => mesa.alPicar(i, hasta)
    });
    desde = hasta;
  }

  return { saltos, ultimo: desde };
}

/** Después de la escalera pega en la bandera y se cae por adelante, con un cabezazo de cada letra */
function errar(mesa: Mesa, hoyo: THREE.Vector3): Salto[] {
  const { saltos, ultimo } = escalera(mesa);
  const palo = corrido(hoyo, 0.02, 0.5);
  return [
    ...saltos,
    { desde: ultimo, hasta: palo, alto: 0.35, dura: 0.34, alLlegar: mesa.alPegarEnLaBandera },
    {
      desde: palo,
      hasta: new THREE.Vector3(mesa.ancho / 2 + 0.75, -2.6, 0.5),
      alto: 0.25,
      dura: 0.8,
      alLlegar: () => {
        for (const letra of mesa.letras) {
          letra.inclina.velocidad += 3.4 + letra.indice * 0.2;
          letra.y.velocidad -= 1;
        }
      }
    }
  ];
}

const HASTA_EL_HOYO: Record<Exclude<Jugada, 'erra'>, (mesa: Mesa, hoyo: THREE.Vector3) => Salto[]> = {
  escala: (mesa, hoyo) => {
    const { saltos, ultimo } = escalera(mesa);
    return [...saltos, { desde: ultimo, hasta: hoyo, alto: 0.55, dura: 0.46 }];
  },
  largo: (mesa, hoyo) => {
    const sorteada = LA_F + ((random() * 3) | 0);
    const i = mesa.sinF && sorteada === LA_F ? LA_F + 1 : sorteada;
    const pica = pie(mesa, i);
    return [
      {
        desde: new THREE.Vector3(-mesa.ancho / 2 - 1, 1 + random(), 0.8),
        hasta: pica,
        alto: 1,
        dura: 0.8,
        alLlegar: () => mesa.alPicar(i, pica)
      },
      { desde: pica, hasta: hoyo, alto: 0.7, dura: 0.55 }
    ];
  },
  derecha: (mesa, hoyo) => [
    { desde: new THREE.Vector3(mesa.ancho / 2 + 1.4, 2.2, 0.3), hasta: hoyo, alto: 0.3, dura: 0.7 }
  ],
  borde: (mesa, hoyo) => {
    const i = LA_O_DEL_HOYO - 1;
    const pica = pie(mesa, i);
    const alBorde = RADIO_HOYO + 0.055;
    return [
      {
        desde: new THREE.Vector3(-1, 2.2, 1.2),
        hasta: pica,
        alto: 0.3,
        dura: 0.6,
        alLlegar: () => mesa.alPicar(i, pica)
      },
      { desde: pica, hasta: corrido(hoyo, -alBorde, 0), alto: 0.25, dura: 0.4 },
      { desde: hoyo, hasta: hoyo, alto: 0, dura: 1.5, vueltasA: alBorde }
    ];
  }
};

/** Todos los saltos de una jugada */
export function armarJugada(jugada: Jugada, mesa: Mesa): Salto[] {
  const hoyo = pie(mesa, LA_O_DEL_HOYO);
  if (jugada === 'erra') {
    return errar(mesa, hoyo);
  }

  const fondo = hoyo.clone().setY(-0.55);
  return [
    ...HASTA_EL_HOYO[jugada](mesa, hoyo),
    { desde: hoyo, hasta: fondo, alto: 0, dura: 0.3, alLlegar: mesa.alEntrar }
  ];
}
