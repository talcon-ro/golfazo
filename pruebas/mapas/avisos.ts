/* Los avisos del creador se arreglan solos: tocando solo sus botones, un hoyo roto termina siendo jugable */

import { aDatos } from '../../src/mapas/aDatos';
import { arreglar } from '../../src/mapas/arreglar';
import { avisos } from '../../src/mapas/avisos';
import { conectar } from '../../src/mapas/conectar';
import type { HoyoMapa, Pieza } from '../../src/mapas/tipos';
import { comprobar } from '../comun/comprobar';
import { hayCamino } from '../comun/lugares';
import '../comun/azar';

const pieza = (i: number, t: Pieza['t'], x: number, v: number, otros: Partial<Pieza> = {}): Pieza => ({
  i,
  t,
  x,
  v,
  h: 0,
  g: 0,
  ...otros
});

const ROTOS: Record<string, Pieza[]> = {
  vacío: [],
  'sin nada encima': [pieza(1, 'recto', 0, 0, { g: 30 })],
  'cosas en el aire': [
    pieza(1, 'disco', 0, 0),
    pieza(2, 'salida', 20, 0),
    pieza(3, 'hoyo', -20, 9),
    pieza(4, 'bumper', 0, 30),
    pieza(5, 'portal', 1, 1, { par: 0 })
  ],
  'dos islas': [
    pieza(1, 'recto', 0, 0),
    pieza(2, 'recto', 14, 22, { h: 1, g: 40 }),
    pieza(3, 'salida', 0, -2),
    pieza(4, 'hoyo', 14, 22)
  ],
  'dos islas y un borde portal suelto': [
    pieza(1, 'recto', 0, 0),
    pieza(2, 'recto', 14, 22, { h: 1, g: 40 }),
    pieza(3, 'salida', 0, -2),
    pieza(4, 'hoyo', 14, 22),
    pieza(5, 'paso', 1, 0, { par: 0 })
  ],
  'todo encimado': [
    pieza(1, 'recto', 0, 0),
    pieza(2, 'salida', 0, 0),
    pieza(3, 'hoyo', 0, 0),
    pieza(4, 'caja', 0, 0)
  ]
};
const nombresDe = (hoyo: HoyoMapa) =>
  avisos(hoyo)
    .map(aviso => aviso.id)
    .join(', ');

for (const [nombre, piezas] of Object.entries(ROTOS)) {
  const hoyo: HoyoMapa = { nombre: '', par: 0, piezas };
  const alPrincipio = nombresDe(hoyo);
  let arreglos = 0;
  for (; arreglos < 12; arreglos++) {
    const aviso = avisos(hoyo).find(({ arreglo }) => arreglo);
    if (!aviso) {
      break;
    }

    arreglar(hoyo, aviso);
  }

  const quedan = nombresDe(hoyo);
  const mundo = conectar(aDatos(hoyo), hoyo);
  comprobar(
    !quedan && hayCamino(mundo, mundo.salida),
    `${nombre}: ${alPrincipio} → ${quedan ? 'quedan ' + quedan : 'jugable'} en ${arreglos} arreglos`
  );
}
