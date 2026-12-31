/* Sin nada elegido: cuadrícula, imán, pincel de caminos y lo que vale para todo el hoyo */

import { hacerAccion } from '../../acciones';
import type { Editor } from '../../editor';
import { E } from '../../iconos';
import { ponerAlDia } from '../../paneles';
import { panelAtajos } from '../atajos';
import { boton, cuadro, elegidor, llave, nota, titulo, type Opcion } from '../campos';
import { numeroVivo, TAMANO } from './numeros';

const PASOS: Opcion[] = [
  ['0', 'Libre'],
  ['0.1', '0,1'],
  ['0.25', '0,25'],
  ['0.5', '0,5'],
  ['1', '1'],
  ['2', '2'],
  ['2.2', '2,2']
];

export function cuadricula(ed: Editor): HTMLElement {
  const paso = elegidor('Paso', PASOS, String(ed.paso), valor => {
    ed.paso = +valor;
    refrescar(ed, 'grilla');
  });
  const iman = llave('Imán', E.iman, ed.iman, () => hacerAccion(ed, 'iman'));
  const sigue = llave('Arrastrar lo que sigue', E.cambiar, ed.arrastraLoQueSigue, si => {
    ed.arrastraLoQueSigue = si;
    refrescar(ed, 'iman');
  });
  const ancho = numeroVivo(
    'Ancho',
    () => ed.anchoDeTrazo,
    valor => (ed.anchoDeTrazo = valor),
    TAMANO
  );
  const hayTrabadas = ed.hoyo.piezas.some(pieza => pieza.fija);
  return cuadro(
    'ed-pan',
    nota('Elegí una pieza para ver sus números. Con Shift elegís varias.'),
    titulo('Cuadrícula'),
    paso,
    cuadro('ed-ops', iman, sigue),
    titulo('Pincel de caminos'),
    ancho,
    titulo('Todo el hoyo'),
    cuadro(
      'ed-ops',
      boton(E.espejo, 'Espejar el hoyo', () => espejarTodo(ed)),
      boton(E.teclas, 'Atajos de teclado', () => panelAtajos()),
      hayTrabadas ? boton(E.candado, 'Destrabar todo', () => destrabarTodo(ed)) : null
    )
  );
}
/** Prenderla y apagarla guarda las preferencias y pone al día los botones, sin cambiar nada */
function refrescar(ed: Editor, accion: 'grilla' | 'iman') {
  hacerAccion(ed, accion);
  hacerAccion(ed, accion);
}
function espejarTodo(ed: Editor) {
  ed.seleccion = new Set(ed.hoyo.piezas.map(pieza => pieza.i));
  hacerAccion(ed, 'espejo');
  ed.seleccion.clear();
  ponerAlDia(ed);
}
function destrabarTodo(ed: Editor) {
  ed.hacer(() => {
    for (const pieza of ed.hoyo.piezas) {
      delete pieza.fija;
    }
  });
}
