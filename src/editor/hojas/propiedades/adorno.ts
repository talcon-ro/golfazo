/* Qué adorno es, en qué variante, y si la pelota choca con él */

import { ADORNOS } from '../../../escena/adornos/adornos';
import { GRUPOS, type Grupo } from '../../../escena/adornos/tipos';
import type { Pieza } from '../../../mapas/tipos';
import type { Editor } from '../../editor';
import { E } from '../../iconos';
import { cuadro, elegidor, llave, pon, type Opcion } from '../campos';
import { cambiarElegidas, enComun } from './cambiar';
import { numeroVivo } from './numeros';

export function adorno(ed: Editor, elegidas: Pieza[]): HTMLElement[] {
  const cual = elegidor('Adorno', todosPorGrupo(), elegidas[0].q ?? 'arbol', id =>
    cambiarElegidas(ed, 'q', p => {
      p.q = id;
      if (p.r) {
        p.r = ADORNOS[id].radio;
      }
    })
  );
  const variante = numeroVivo(
    'Variante',
    () => enComun(ed, p => p.c ?? 0),
    valor => cambiarElegidas(ed, 'c', p => (p.c = valor)),
    { paso: 1, min: 0, max: 99 }
  );
  const macizo = llave(
    'Macizo sobre el camino',
    E.obstaculo,
    elegidas.every(p => !!p.r),
    si => cambiarElegidas(ed, 'r', p => pon(p, 'r', si ? (ADORNOS[p.q ?? 'arbol']?.radio ?? 1) : undefined))
  );
  return [cual, cuadro('ed-nums', variante), cuadro('ed-ops', macizo)];
}
const todosPorGrupo = (): Opcion[] =>
  (Object.keys(GRUPOS) as Grupo[]).flatMap(grupo =>
    Object.entries(ADORNOS)
      .filter(([, a]) => a.grupo === grupo)
      .map(([id, a]): Opcion => [id, `${GRUPOS[grupo]}: ${a.nombre}`])
  );
