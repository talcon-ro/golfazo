/* Qué adorno viste a cada obstáculo: un sofá, un auto, una mesa… */

import type { Trio } from '../comun/piezas';

/**
 * Los aspectos que puede tomar un obstáculo macizo. `medida`: [ancho, alto, largo] con que fue dibujado el adorno.
 * El lugar en la lista es el número que se guarda en los mapas: los nuevos van siempre al final
 */
export const ASPECTOS: { nombre: string; adorno: string; medida: Trio }[] = [
  { nombre: 'Liso', adorno: '', medida: [1, 1, 1] },
  { nombre: 'Sofá', adorno: 'sofa', medida: [3.58, 1.15, 1.4] },
  { nombre: 'Auto', adorno: 'auto', medida: [2.6, 1.16, 1.32] },
  { nombre: 'Mesa', adorno: 'mesita', medida: [1.8, 0.6, 1] },
  { nombre: 'Pupitre', adorno: 'pupitre', medida: [1.2, 0.84, 0.8] },
  { nombre: 'Colectivo', adorno: 'colectivo', medida: [5, 1.7, 1.7] },
  { nombre: 'Caja de rosquillas', adorno: 'cajita', medida: [1.9, 0.6, 1.3] },
  { nombre: 'Televisor', adorno: 'tele', medida: [1.7, 1.73, 0.9] },
  { nombre: 'Tablero', adorno: 'consola', medida: [2.4, 1.5, 1] },
  { nombre: 'Cerco verde', adorno: 'ligustro', medida: [2.6, 0.9, 0.7] },
  { nombre: 'Barriles', adorno: 'barriles', medida: [1.84, 1.1, 0.88] },
  { nombre: 'Armarios', adorno: 'locker', medida: [2.4, 2.1, 0.76] },
  { nombre: 'Mostrador', adorno: 'mostrador', medida: [2.4, 1, 1] },
  { nombre: 'Pez', adorno: 'pezote', medida: [1.45, 0.95, 0.45] },
  { nombre: 'Regalo', adorno: 'regalo', medida: [1.52, 1.12, 1.52] },
  { nombre: 'Trencito', adorno: 'trencito', medida: [2.6, 1.4, 1.1] },
  { nombre: 'Hogar', adorno: 'hogar', medida: [3.1, 1.9, 1.14] },
  { nombre: 'Muñeco de nieve', adorno: 'muneco', medida: [1.36, 2.3, 1.36] },
  { nombre: 'Máquina expendedora', adorno: 'expendedora', medida: [1.2, 2, 0.84] },
  { nombre: 'Tren', adorno: 'tren', medida: [4.44, 1.85, 1.64] },
  { nombre: 'Daruma', adorno: 'daruma', medida: [1.44, 1.36, 1.36] },
  { nombre: 'Puesto de feria', adorno: 'puesto', medida: [2.36, 2.1, 1.6] }
];
