/* Bahía Burbuja: palmeras, peces y vidrio */
import { edificios } from '../bahia/edificios';
import { aspasMolino, EJE, mastil } from '../bahia/molino';
import { peces } from '../bahia/peces';
import { nenufar, palmera } from '../bahia/plantas';
import { trasladar } from '../comun/piezas';
import type { Adorno } from './tipos';

export const BAHIA: Record<string, Adorno> = {
  palmerita: {
    nombre: 'Palmera brillante',
    grupo: 'bahia',
    variantes: 1,
    radio: 1.2,
    armar: () => palmera(0, 0, 0, 1.1)
  },
  nenufar: { nombre: 'Nenúfar', grupo: 'bahia', variantes: 1, radio: 1.5, armar: () => nenufar() },
  eolico: {
    nombre: 'Molino de viento',
    grupo: 'bahia',
    variantes: 1,
    radio: 0.7,
    armar: () => [...mastil(), ...trasladar(aspasMolino(1), 0, EJE.alto, EJE.sale)]
  },
  vidriera: {
    nombre: 'Torre de vidrio',
    grupo: 'bahia',
    variantes: 4,
    radio: 3,
    armar: variante => edificios()[variante]
  },
  pez: {
    nombre: 'Pez tropical',
    grupo: 'bahia',
    variantes: 3,
    radio: 0.8,
    anima: 'flota',
    armar: variante => peces()[variante]
  },
  /** Solo existe como obstáculo: ver aspectos.ts */
  pezote: {
    nombre: 'Pez',
    grupo: 'bahia',
    variantes: 3,
    radio: 0.8,
    armar: variante => trasladar(peces()[variante], 0.22, 0.46, 0)
  }
};
