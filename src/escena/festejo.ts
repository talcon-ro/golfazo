/* Papelitos, cohetes y polvo: al embocar y en el podio */
import type { V3 } from '../comun/tipos';
import type { Tema } from '../configuracion/colores/tema';
import type { Chispas } from './efectos/chispas';
import type { Salvas } from './podio/tipos';

const VIVOS = ['#d76e75', '#e9cb66', '#72ca85', '#5890da', '#9e73ca'];

/** Al embocar. picado: la cámara mira desde arriba, así que van más bajos */
export function confeti(chispas: Chispas, { x, y, z }: V3, cuantos: number, picado: boolean) {
  const colores = [...VIVOS, '#ffffff'];
  chispas.emitir(cuantos, {
    p: { x, y: y + 0.3, z },
    colores,
    velocidad: picado ? 4.6 : 3.6,
    sube: picado ? 5 : 8.5,
    vida: 2.3,
    gravedad: 6,
    tamano: 0.2,
    luz: 1.15,
    papel: true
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
