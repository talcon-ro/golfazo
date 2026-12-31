/* Papelitos, cohetes y polvo: al embocar y en el podio */

import { otroNumero } from '../comun/azar';
import type { V3 } from '../comun/tipos';
import type { Tema } from '../configuracion/colores/tema';
import type { Chispas, Emision } from './efectos/chispas';
import type { Salvas } from './podio/tipos';

const VIVOS = ['#d76e75', '#e9cb66', '#72ca85', '#5890da', '#9e73ca'];

/** De qué son los papelitos en cada mundo */
function coloresDe({ anime, navidad, aero }: Tema): string[] {
  if (anime) {
    return ['#f6c9d4', '#efa9bd', '#fbe4ea', '#ffffff']; // pétalos de cerezo
  }

  if (navidad) {
    return ['#c8505a', '#4f9a68', '#e9cb66', '#ffffff'];
  }

  return aero ? ['#8fd8f2', '#bdeedd', '#e2f7ff', '#ffffff'] : [...VIVOS, '#ffffff'];
}

/** Una forma de festejar: cómo salen los papelitos de la copa. Son todas igual de cortas */
type Forma = (tirar: (parte: number, como: Partial<Emision> & { sube: number }) => void) => void;
const FORMAS: Forma[] = [
  // un chorro para arriba
  tirar => tirar(1, { velocidad: 3.8, sube: 8.5 }),
  // una corona que se abre bajita
  tirar => {
    tirar(0.7, { velocidad: 7.5, sube: 3.2, radio: 0.5, vida: 1.8 });
    tirar(0.3, { velocidad: 1.2, sube: 6.5 });
  },
  // llueven despacio alrededor de la copa
  tirar =>
    tirar(1, { velocidad: 1.6, sube: -0.2, radio: 2.4, vida: 3, gravedad: 1.5, dir: { x: 0, y: 1.6, z: 0 } }),
  // dos chorros, uno para cada lado
  tirar => {
    for (const lado of [-1, 1]) {
      tirar(0.5, { velocidad: 1.6, sube: 7, dir: { x: 3.4 * lado, y: 0, z: 1.2 * lado } });
    }
  },
  // tres saltitos, cada uno más alto
  tirar => [3.5, 6, 8.8].forEach(sube => tirar(0.33, { velocidad: 2.4, sube }))
];
let ultimaForma = -1;
/** Con la cámara mirando desde arriba van más bajos: si no, los papelitos chocan contra la pantalla y la tapan */
const TECHO_PICADO = 5;

/** Al embocar. Nunca sale dos veces seguidas de la misma forma. picado: la cámara mira desde arriba */
export function confeti(chispas: Chispas, tema: Tema, { x, y, z }: V3, cuantos: number, picado: boolean) {
  const colores = coloresDe(tema);
  const cual = otroNumero(FORMAS.length, ultimaForma);
  ultimaForma = cual;
  FORMAS[cual]((parte, como) => {
    chispas.emitir(Math.ceil(cuantos * parte), {
      p: { x, y: y + 0.3, z },
      colores,
      vida: 2.3,
      gravedad: 6,
      tamano: 0.2,
      luz: 1.15,
      papel: true,
      ...como,
      sube: picado ? Math.min(como.sube, TECHO_PICADO) : como.sube
    });
  });
  chispas.emitir((cuantos / 4) | 0, {
    p: { x, y: y + 0.2, z },
    colores,
    velocidad: 2.4,
    sube: 6,
    vida: 0.9,
    gravedad: 9,
    tamano: 0.1,
    luz: 2.4
  });
}

/** Las salvas del podio */
export function salvasDelPodio(chispas: Chispas, tema: Tema): Salvas {
  const papeles = { colores: [...VIVOS, '#f2f3f8'], papel: true, piso: 0.1 };
  return (punto, cuantas, modo, dir) => {
    if (modo === 'lluvia') {
      chispas.emitir(cuantas, {
        ...papeles,
        p: punto,
        velocidad: 0.6,
        sube: -0.3,
        vida: 4,
        gravedad: 2,
        tamano: 0.19
      });
    } else if (modo === 'canon') {
      chispas.emitir(cuantas, {
        ...papeles,
        p: punto,
        dir,
        velocidad: 2.4,
        // sin llegar al cartel del hoyo 19
        sube: 0.6,
        vida: 3,
        gravedad: 8,
        tamano: 0.21
      });
    } else if (modo === 'cohete') {
      const color = VIVOS[(Math.random() * VIVOS.length) | 0];
      chispas.emitir(cuantas, {
        p: punto,
        colores: [color, color, '#ffffff'],
        velocidad: 6.5,
        sube: 5.5,
        radio: 0.4,
        vida: 1.5,
        gravedad: 5,
        tamano: 0.26,
        luz: 2
      });
      chispas.emitir(cuantas >> 1, {
        p: punto,
        colores: [color],
        velocidad: 4,
        sube: -3.4,
        vida: 1.3,
        gravedad: 3,
        tamano: 0.22,
        luz: 2
      });
    } else {
      // el polvo que levanta alguien al caer
      chispas.emitir(cuantas, {
        p: punto,
        colores: [tema.piso, tema.pared, '#ffffff'],
        velocidad: 3,
        sube: 3.4,
        radio: 0.7,
        vida: 0.8,
        gravedad: 11,
        tamano: 0.17,
        piso: 0.05
      });
    }
  };
}
