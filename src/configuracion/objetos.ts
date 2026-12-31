/* La tiendita de Último Hoyo: qué se vende y cuánto cambia cada cosa. Los objetos no se repiten y duran toda la partida */

export type IdObjeto = 'acero' | 'clavos' | 'reloj' | 'corazon' | 'palo' | 'alcancia' | 'tapa';

/** Lo que suma quien lo lleva */
export interface Mejora {
  peso?: number;
  fuerza?: number;
  corazones?: number;
  /** parte de la espera de las habilidades que se ahorra */
  prisa?: number;
  /** metros por segundo que se suman a "ya puede tirar" */
  frena?: number;
  /** monedas de más por cada bochita */
  monedas?: number;
}
export interface Objeto {
  id: IdObjeto;
  nombre: string;
  desc: string;
  precio: number;
  mejora: Mejora;
}

export const OBJETOS: Record<IdObjeto, Objeto> = {
  alcancia: {
    id: 'alcancia',
    nombre: 'Alcancía',
    desc: 'Cada bochita te da 5 monedas más.',
    precio: 40,
    mejora: { monedas: 5 }
  },
  clavos: {
    id: 'clavos',
    nombre: 'Zapatos con clavos',
    desc: 'Volvés a tirar antes, sin esperar tanto a que frene.',
    precio: 50,
    mejora: { frena: 1.2 }
  },
  corazon: {
    id: 'corazon',
    nombre: 'Corazón de repuesto',
    desc: 'Un corazón más.',
    precio: 55,
    mejora: { corazones: 1 }
  },
  acero: {
    id: 'acero',
    nombre: 'Pelota de acero',
    desc: 'Empujás más y te mueven menos.',
    precio: 55,
    mejora: { peso: 0.8 }
  },
  palo: {
    id: 'palo',
    nombre: 'Palo largo',
    desc: 'Tu tiro más fuerte llega más lejos.',
    precio: 60,
    mejora: { fuerza: 0.2 }
  },
  reloj: {
    id: 'reloj',
    nombre: 'Reloj de bolsillo',
    desc: 'Tus habilidades vuelven un 25 % más rápido.',
    precio: 60,
    mejora: { prisa: 0.25 }
  },
  tapa: {
    id: 'tapa',
    nombre: 'Tapa de repuesto',
    desc: 'Salva tu hoyo una sola vez.',
    precio: 150,
    mejora: {}
  }
};
export const IDS_OBJETOS = Object.keys(OBJETOS) as IdObjeto[];
