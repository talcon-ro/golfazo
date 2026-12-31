/* Las puntas de un camino dibujado o de una forma libre */

import { quitarVertice } from '../../manijas/vertices';
import type { Editor } from '../../editor';
import { E } from '../../iconos';
import { boton, cuadro, llave, nota, pon, titulo } from '../campos';
import { cambiarElegidas } from './cambiar';
import { numeroVivo } from './numeros';

/** Vacío si la pieza elegida no tiene puntas */
export function puntasDeLaPieza(ed: Editor): HTMLElement[] {
  const pieza = ed.una;
  if (!pieza?.pts) {
    return [];
  }

  const cuantas = pieza.pts.length / 3;
  if (ed.puntoElegido >= cuantas) {
    ed.puntoElegido = -1;
  }

  const tieneEsquinas = pieza.t === 'trazo' || pieza.t === 'forma';
  const esquinas = llave('Esquinas rectas', E.pared, !!pieza.rec, si =>
    cambiarElegidas(ed, 'rec', p => pon(p, 'rec', si))
  );
  return [
    titulo(`Puntas (${cuantas})`),
    cuadro('ed-ops', tieneEsquinas ? esquinas : null),
    nota('Tocá una punta para moverla. Los puntos más chicos agregan una punta nueva.'),
    ...(ed.puntoElegido >= 0 ? puntaElegida(ed, ed.puntoElegido) : [])
  ];
}
/** En la pieza, cada punta son tres números seguidos: x, v y altura */
function puntaElegida(ed: Editor, cual: number): HTMLElement[] {
  const paso = ed.paso || 0.1;
  const coordenada = (nombre: string, lugar: number, cuanto: number) =>
    numeroVivo(
      `Punta: ${nombre}`,
      () => ed.una?.pts?.[cual * 3 + lugar] ?? null,
      valor => cambiarElegidas(ed, 'v' + cual + lugar, pieza => (pieza.pts![cual * 3 + lugar] = valor)),
      { paso: cuanto }
    );
  return [
    cuadro('ed-nums', coordenada('X', 0, paso), coordenada('Y', 1, paso), coordenada('altura', 2, 0.1)),
    cuadro(
      'ed-ops',
      boton(E.basura, 'Borrar esta punta', () => quitarVertice(ed, ed.una!, cual))
    )
  ];
}
