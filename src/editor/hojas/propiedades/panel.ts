/* Panel "Números": los datos de lo elegido o, si no hay nada elegido, la cuadrícula y el pincel */

import { ASPECTOS } from '../../../escena/adornos/aspectos';
import { txt } from '../../../interfaz/dom';
import { esCamino } from '../../../mapas/piezas';
import type { Pieza } from '../../../mapas/tipos';
import { hacerAccion } from '../../acciones';
import type { Editor } from '../../editor';
import { E } from '../../iconos';
import { nombreDe } from '../../paleta';
import { abrirHoja, cerrarHoja, ponerAlDia } from '../../paneles';
import { boton, cuadro, elegidor, llave, pon, titulo } from '../campos';
import { resumen } from '../poderes/resumen';
import { adorno } from './adorno';
import { cambiarElegidas } from './cambiar';
import { cuadricula } from './cuadricula';
import { empezarNumeros, numeros, ponerNumerosAlDia } from './numeros';
import { paredesYPiso, pintura } from './pintura';
import { puntasDeLaPieza } from './puntas';

/** Lo que se muestra: si no cambió, alcanza con actualizar los números y no se pierde lo que se está escribiendo */
let mostrado = '';

/** soloActualizar: cambió algo en el hoyo y el panel ya estaba abierto. Si no, es alguien que tocó el botón: lo abre o lo cierra */
export function panelPropiedades(ed: Editor, soloActualizar = false) {
  const estaAbierto = ed.hojaAbierta === 'datos';
  const firma = firmaDe(ed);
  if (soloActualizar && estaAbierto && firma === mostrado) {
    ponerNumerosAlDia();
    return;
  }

  if (!soloActualizar && estaAbierto) {
    cerrarHoja(ed);
    ponerAlDia(ed, false);
    return;
  }

  mostrado = firma;
  empezarNumeros();
  const elegidas = ed.elegidas;
  if (!elegidas.length) {
    abrirHoja(ed, 'datos', 'Números', cuadricula(ed));
    return;
  }

  const nombre = elegidas.length > 1 ? `${elegidas.length} piezas` : txt(nombreDe(elegidas[0]));
  abrirHoja(ed, 'datos', nombre, cuadro('ed-pan', ...partesDelPanel(ed, elegidas)));
}
function firmaDe(ed: Editor): string {
  const { elegidas, una } = ed;
  const cuales = elegidas.map(pieza => pieza.i + pieza.t).join();
  const como = una
    ? [
        una.hie,
        una.fan,
        una.fal,
        una.fija,
        una.rec,
        una.ab?.length ?? 0,
        una.q,
        una.as,
        una.col,
        una.cw,
        una.po?.length ?? 0
      ].join()
    : elegidas.some(pieza => pieza.fija);
  return [cuales, ed.puntoElegido, una?.pts?.length ?? 0, ed.iHoyo + String(como)].join('|');
}

function partesDelPanel(ed: Editor, elegidas: Pieza[]): (HTMLElement | null)[] {
  const [{ t: tipo }] = elegidas;
  const sonIguales = elegidas.every(pieza => pieza.t === tipo);
  const partes: (HTMLElement | null)[] = [numeros(ed), ...puntasDeLaPieza(ed)];
  if (elegidas.some(esCamino)) {
    partes.push(...paredesYPiso(ed));
  } else if (elegidas.some(pieza => pieza.t === 'torre')) {
    partes.push(titulo('Color'), pintura(ed));
  }

  if (sonIguales && (tipo === 'caja' || tipo === 'movil')) {
    partes.push(aspecto(ed, elegidas[0]));
  }

  if (sonIguales && tipo === 'adorno') {
    partes.push(...adorno(ed, elegidas));
  }

  if (sonIguales && tipo === 'cubo') {
    partes.push(poderesDeLaCaja(ed, elegidas));
  }

  partes.push(trabada(ed, elegidas));
  return partes;
}
const nombresDeAspectos = ASPECTOS.map((a, i): [string, string] => [String(i), a.nombre]);
const aspecto = (ed: Editor, pieza: Pieza) =>
  elegidor(
    'Aspecto',
    [...(pieza.as === -1 ? [['-1', 'No se ve'] as [string, string]] : []), ...nombresDeAspectos],
    String(pieza.as ?? 0),
    valor => cambiarElegidas(ed, 'as', otra => (otra.as = +valor))
  );
function poderesDeLaCaja(ed: Editor, elegidas: Pieza[]): HTMLElement {
  const propios = elegidas.find(pieza => pieza.po?.length)?.po;
  const pregunta = elegidas.length > 1 ? 'Qué dan' : 'Qué da';
  const respuesta = propios ? resumen(propios) : 'lo mismo que las demás';
  return cuadro(
    'ed-ops',
    boton(E.poder, `${pregunta}: ${respuesta}`, () => hacerAccion(ed, 'poderes'))
  );
}
const trabada = (ed: Editor, elegidas: Pieza[]) =>
  cuadro(
    'ed-ops',
    llave(
      'Trabada',
      E.candado,
      elegidas.every(pieza => pieza.fija),
      si => cambiarElegidas(ed, 'fija', pieza => pon(pieza, 'fija', si))
    )
  );
