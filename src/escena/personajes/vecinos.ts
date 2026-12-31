/* Los animales que miran sentados, los de Barrio Rosquilla y los de Colina Sakura: cómo se sienta cada uno, de qué colores
   hay y dónde lleva la cara. Para sumar uno: su nombre en tipos.ts, su cabeza en modelos/ y su fila acá */
import * as THREE from 'three';
import { ponerCara, type FormaDeCara } from './cara';
import type { Retrato } from './cuerpos';
import type { Parte } from './modelos/partes';
import type { Vecino } from './tipos';

const { sin, max, min } = Math;

interface Animal {
  /** colores de pelo que pueden tocarle */
  colores: string[];
  /** ancho, alto y fondo del cuerpo: con 1 es la pera de siempre */
  talle: [number, number, number];
  /** color del pecho, si es distinto */
  pecho?: string;
  adelante: 'vePata' | 'veAla' | 'anPata';
  pies: string;
  /** tamaño de la cola: 0 = no se ve */
  cola: number;
  cabeza: Parte;
  detalles: Parte;
  /** las orejas o la crin no le dejan lugar a un gorro */
  sinGorro?: boolean;
  /** ojos altos de anime, de alguno de estos colores */
  iris?: string[];
  /** cuánto sobresale la cabeza, si no es la de siempre: ahí se para el de arriba */
  corona?: number;
  ojos: { separacion: number; y: number; z: number };
  /** null: no se le ve la boca */
  boca: { y: number; z: number; tamano?: number } | null;
}

const IRIS = ['#b0703f', '#5f8f6a', '#5b83b5', '#8a6ab0'];
/** Lo que comparten los de anime: cuerpo chico, cabeza grande y ojos bien abiertos */
const deAnime = (
  cabeza: Parte,
  detalles: Parte,
  colores: string[],
  { pies, cola, pecho = '#fbf1e0' }: { pies: string; cola: number; pecho?: string }
): Animal => ({
  colores,
  talle: [0.7, 0.72, 0.7],
  pecho,
  adelante: 'anPata',
  pies,
  cola,
  cabeza,
  detalles,
  iris: IRIS,
  corona: 0.5,
  ojos: { separacion: 0.145, y: 0.215, z: 0.292 },
  boca: { y: 0.055, z: 0.33, tamano: 0.62 }
});

/** Cómo es cada animal. Los números son metros */
export const ANIMALES: Record<Vecino, Animal> = {
  shiba: deAnime('anShiba', 'anShibaDet', ['#d9985c', '#c98450', '#5d5058'], { pies: '#fbf1e0', cola: 1.1 }),
  michi: deAnime('anMichi', 'anMichiDet', ['#efe6da', '#a9a2b2', '#d9a066'], { pies: '#fbf1e0', cola: 1.2 }),
  conejo: deAnime('anConejo', 'anConejoDet', ['#f6f0e8', '#d9b9a4', '#b7b2c4'], {
    pies: '#fbf1e0',
    cola: 0.5
  }),
  zorro: deAnime('anZorro', 'anZorroDet', ['#d5814c', '#e9dfd4'], { pies: '#4c3a44', cola: 1.35 }),
  tanuki: deAnime('anTanuki', 'anTanukiDet', ['#a1806a', '#8d7a72'], { pies: '#4c3a3f', cola: 1.2 }),
  perro: {
    colores: ['#dcc08c', '#a3a0ab', '#b08d74', '#c9a07c'],
    talle: [0.8, 1.04, 0.84],
    pecho: '#f0e6d2',
    adelante: 'vePata',
    pies: '#97806c',
    cola: 1,
    cabeza: 'vePerro',
    detalles: 'vePerroDet',
    ojos: { separacion: 0.112, y: 0.225, z: 0.165 },
    boca: { y: -0.05, z: 0.44 }
  },
  gato: {
    colores: ['#a49bb4', '#d39a5e', '#8b8794', '#d9cbb8'],
    talle: [0.78, 0.98, 0.8],
    adelante: 'vePata',
    pies: '#8a8390',
    cola: 1.15,
    cabeza: 'veGato',
    detalles: 'veGatoDet',
    ojos: { separacion: 0.112, y: 0.175, z: 0.17 },
    boca: { y: -0.05, z: 0.26, tamano: 0.8 }
  },
  vaca: {
    colores: ['#f0ece4', '#e2c3a4'],
    talle: [0.96, 1.12, 0.95],
    adelante: 'vePata',
    pies: '#6f6266',
    cola: 0,
    cabeza: 'veVaca',
    detalles: 'veVacaDet',
    ojos: { separacion: 0.112, y: 0.24, z: 0.165 },
    boca: { y: -0.085, z: 0.335 }
  },
  mapache: {
    colores: ['#a5a4b0', '#a2988f'],
    talle: [0.9, 0.96, 0.9],
    pecho: '#d5d0c8',
    adelante: 'vePata',
    pies: '#4f4a57',
    cola: 1.3,
    cabeza: 'veMapache',
    detalles: 'veMapacheDet',
    ojos: { separacion: 0.115, y: 0.165, z: 0.19 },
    boca: { y: -0.055, z: 0.305, tamano: 0.75 }
  },
  ganso: {
    colores: ['#f4f1e8', '#e6dcc6'],
    talle: [0.94, 0.95, 1],
    adelante: 'veAla',
    pies: '#dd9142',
    cola: 0,
    cabeza: 'veGanso',
    detalles: 'veGansoDet',
    ojos: { separacion: 0.106, y: 0.3, z: 0.14 },
    boca: null
  },
  chancho: {
    colores: ['#d9a19c', '#cbb0a4'],
    talle: [1.02, 1, 1.02],
    adelante: 'vePata',
    pies: '#6f6266',
    cola: 0.6,
    cabeza: 'veChancho',
    detalles: 'veChanchoDet',
    ojos: { separacion: 0.112, y: 0.2, z: 0.175 },
    boca: { y: -0.105, z: 0.215 }
  },
  caballo: {
    colores: ['#9d7257', '#c7a27c', '#8d8088'],
    talle: [0.88, 1.24, 0.9],
    adelante: 'vePata',
    pies: '#4f4449',
    cola: 0,
    cabeza: 'veCaballo',
    detalles: 'veCaballoDet',
    sinGorro: true,
    ojos: { separacion: 0.115, y: 0.25, z: 0.14 },
    boca: { y: -0.15, z: 0.47, tamano: 0.8 }
  },
  mono: {
    colores: ['#8a5a3c', '#7d6a60'],
    talle: [0.84, 0.92, 0.84],
    pecho: '#dcb58e',
    adelante: 'vePata',
    pies: '#c99f7a',
    cola: 1.35,
    cabeza: 'veMono',
    detalles: 'veMonoDet',
    ojos: { separacion: 0.108, y: 0.19, z: 0.185 },
    boca: { y: -0.03, z: 0.305 }
  },
  elefante: {
    colores: ['#929aba', '#a5a2b6'],
    talle: [1.12, 1, 1.1],
    adelante: 'vePata',
    pies: '#7c82a0',
    cola: 0,
    cabeza: 'veElefante',
    detalles: 'veElefanteDet',
    sinGorro: true,
    ojos: { separacion: 0.13, y: 0.23, z: 0.2 },
    boca: null
  }
};

export const esVecino = (especie: string): especie is Vecino => especie in ANIMALES;

/** Con los brazos en reposo los demás los llevan así de abiertos; las patas de los vecinos caen derechas */
const BRAZO_EN_REPOSO = 0.32;
/** Si se levantan más, las cejas quedan en el aire */
const CEJA_MAS_ALTA = 0.35;
const LADOS = [1, -1] as const;
const cabeza = new THREE.Matrix4();

/** Cuánto sube a quien tenga arriba: pasa los ojos, así los pies del otro no se los tapan */
export const altoDeVecino = (especie: Vecino) => {
  const { talle, ojos, corona = ojos.y + 0.17 } = ANIMALES[especie];
  return talle[1] * 0.8 + corona;
};

/** Dibuja un vecino en este cuadro: cuerpo, cara, brazos y gorro */
export function ponerVecino(retrato: Retrato, especie: Vecino) {
  const { tropa, lugar, bicho, cuerpo, gesto, t } = retrato;
  const { color, colorDetalle } = bicho;
  const { talle, pecho, cabeza: craneo, detalles, ojos, boca, iris } = ANIMALES[especie];
  tropa.poner('veCuerpo', lugar, { tamano: talle }, color);
  if (pecho) {
    tropa.poner('vePecho', lugar, { tamano: talle }, pecho);
  }

  ponerPatas(retrato, ANIMALES[especie]);
  if (bicho.bufanda) {
    tropa.poner('veCollar', lugar, { y: 0.7 * talle[1], z: 0.02, rx: 0.12, tamano: talle }, colorDetalle);
  }

  tropa.ubicar(cabeza, lugar, {
    y: 0.8 * talle[1],
    z: 0.06,
    rx: cuerpo.cabeza * 0.7,
    ry: sin(t * 0.7) * 0.2,
    rz: sin(t * 0.45) * 0.07
  });
  tropa.poner(craneo, cabeza, {}, color);
  tropa.poner(detalles, cabeza);
  if (bicho.gala) {
    ponerGorro(retrato, bicho.gala, ojos.y);
  }

  const cara: FormaDeCara = {
    ojos: 2,
    ...ojos,
    giro: 0.16,
    tamano: 1.3,
    colorParpado: color,
    boca: boca ?? { y: 0, z: 0 },
    iris: iris && iris[Math.floor(bicho.fase * 7) % iris.length]
  };
  const cejas = min(gesto.cejas, CEJA_MAS_ALTA);
  ponerCara(tropa, cabeza, cara, { ...gesto, cejas, boca: boca && gesto.boca });
}

/** Sentados: las de adelante se apoyan delante de la panza y las de atrás asoman por abajo */
function ponerPatas({ tropa, lugar, bicho, cuerpo, t }: Retrato, { talle, adelante, pies, cola }: Animal) {
  const { color } = bicho;
  const [ancho, , fondo] = talle;
  if (cola) {
    const menea = sin(t * 2.6) * 0.25;
    tropa.poner('veCola', lugar, { y: 0.12, z: -0.38 * fondo, rz: menea, tamano: cola }, color);
  }

  for (const lado of LADOS) {
    const { abre, adelanta } = lado > 0 ? cuerpo.brazo1 : cuerpo.brazo2;
    const abierto = max(0, abre - BRAZO_EN_REPOSO);
    const enReposo =
      adelante === 'veAla'
        ? { x: lado * 0.29 * ancho, y: 0.58, z: 0, rx: adelanta, rz: lado * abierto }
        : {
            x: lado * 0.17 * ancho,
            y: 0.48,
            z: 0.27 * fondo + 0.01,
            rx: adelanta - 0.24,
            rz: lado * (abierto - 0.04)
          };
    tropa.poner(adelante, lugar, enReposo, color);
    const patalea = -max(0, lado * cuerpo.piernas) * 0.6;
    const pie = { x: lado * 0.25 * ancho, y: 0.05, z: 0.34 * fondo, rx: patalea, ry: lado * 0.3 };
    tropa.poner(adelante === 'anPata' ? 'anPie' : 'vePie', lugar, pie, pies);
  }
}

/** Va apoyado justo arriba de los ojos, y la gorra con la visera levantada */
function ponerGorro({ tropa, bicho, cuerpo }: Retrato, gorro: Parte, ojos: number) {
  if (gorro === 'anVincha' || gorro === 'anFlor' || gorro === 'anKasa') {
    // ya están dibujados en su lugar de la cabeza
    tropa.poner(gorro, cabeza);
  } else if (gorro === 'gorra') {
    const puesta = { y: ojos + 0.05, z: -0.04, rx: -0.32, tamano: 1.08 };
    tropa.poner('gorra', cabeza, puesta, bicho.colorDetalle);
  } else {
    tropa.poner(gorro, cabeza, { y: ojos + 0.11, z: -0.03, rx: -0.1, rz: cuerpo.gala * 0.5 });
  }
}
