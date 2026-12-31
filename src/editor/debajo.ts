/* Qué pieza, borde o manija hay debajo del dedo */

import type { V3 } from '../comun/tipos';
import { bordes } from '../mapas/caras';
import type { bordeCerca } from '../mapas/enganche';
import { esCamino } from '../mapas/piezas';
import type { Pieza } from '../mapas/tipos';
import { distSeg } from '../mundo/geometria';
import { altoDePieza } from './armar';
import { asasDeLaPieza } from './manijas/lugares';
import { enPantalla } from './camara';
import { huellaDe } from './dibujos/huella';
import type { Editor } from './editor';
import { rayoCaja, rayoTri } from './rayos';
import type { Manija } from './tipos';

/** Un borde de camino que está debajo del dedo */
export interface BordeDebajo {
  pieza: Pieza;
  borde: string;
  abierto: boolean;
  b: NonNullable<ReturnType<typeof bordeCerca>>['b'];
}
/** La pieza que se ve en ese punto de la pantalla. dedo: vale con pasar cerca. conTrabadas: también las que tienen candado */
export function piezaDebajo(
  ed: Editor,
  x: number,
  y: number,
  dedo = false,
  conTrabadas = false
): Pieza | null {
  const posibles = ed.hoyo.piezas.filter(pieza => !pieza.fija || conTrabadas);
  const { o: ojo, d: haciaDonde } = ed.casa.escena.rayo(x, y);
  let mejor: Pieza | null = null;
  let menor = Infinity;
  for (const pieza of posibles) {
    const distancia = esCamino(pieza)
      ? hastaElCamino(ed, pieza, ojo, haciaDonde)
      : hastaLaPieza(ed, pieza, ojo, haciaDonde, dedo ? 0.15 : 0);
    if (distancia < menor) {
      menor = distancia;
      mejor = pieza;
    }
  }

  // lo chico se elige aunque el dedo caiga al lado, sobre el camino
  const esGrande = !mejor || esCamino(mejor) || mejor.t === 'torre';
  return (dedo && esGrande && laMasCerca(ed, posibles, x, y)) || mejor;
}
/** Metros desde el ojo hasta donde el rayo toca el camino. Infinity si no lo toca */
function hastaElCamino(ed: Editor, pieza: Pieza, ojo: V3, haciaDonde: V3): number {
  const triangulos = ed.pisoDeCadaPieza.get(pieza.i) ?? [];
  let menor = Infinity;
  for (let i = 0; i < triangulos.length; i += 9) {
    menor = Math.min(menor, rayoTri(ojo, haciaDonde, triangulos, i));
  }

  return menor;
}
/** Lo mismo con lo que va sobre la cancha. Le gana por 60 cm al camino donde está apoyado */
function hastaLaPieza(ed: Editor, pieza: Pieza, ojo: V3, haciaDonde: V3, margen: number): number {
  const [ancho, largo, desde, hasta] = huellaDe(pieza);
  const alto = altoDePieza(ed, pieza);
  // del hoyo se puede agarrar la copa o el palo de la bandera
  const cajas =
    pieza.t === 'hoyo' && !ed.arriba
      ? [
          [ancho, largo, -0.1, 0.3],
          [0.35, 0.35, 0, 3.3]
        ]
      : [[ancho + margen, largo + margen, desde - 0.1, hasta + 0.1]];
  const distancias = cajas.map(([medioAncho, medioLargo, abajo, arriba]) =>
    rayoCaja(ojo, haciaDonde, {
      x: pieza.x,
      v: pieza.v,
      h: alto,
      g: pieza.g,
      medioAncho,
      medioLargo,
      desde: abajo,
      hasta: arriba
    })
  );
  return Math.min(...distancias) - 0.6;
}
function laMasCerca(ed: Editor, piezas: Pieza[], x: number, y: number): Pieza | null {
  let mejor: Pieza | null = null;
  let menor = 27;
  for (const pieza of piezas.filter(otra => !esCamino(otra) && otra.t !== 'torre')) {
    const lugar = enPantalla(ed, pieza.x, pieza.v, altoDePieza(ed, pieza) + 0.3);
    const distancia = Math.hypot(lugar.x - x, lugar.y - y);
    if (lugar.z < 1 && distancia < menor) {
      menor = distancia;
      mejor = pieza;
    }
  }

  return mejor;
}

/** El borde de camino que está más cerca del dedo, a no más de 34 píxeles */
export function bordeDebajo(ed: Editor, x: number, y: number): BordeDebajo | null {
  let mejor: BordeDebajo | null = null;
  let menor = 34;
  for (const pieza of ed.hoyo.piezas.filter(esCamino)) {
    for (const borde of bordes(pieza)) {
      const a = enPantalla(ed, borde.a[0], borde.a[1], borde.alturaA);
      const b = enPantalla(ed, borde.b[0], borde.b[1], borde.alturaB);
      const detrasDeLaCamara = a.z > 1 || b.z > 1;
      const distancia = distSeg(x, y, a.x, a.y, b.x, b.y);
      if (!detrasDeLaCamara && distancia < menor) {
        menor = distancia;
        const abierto = !!pieza.ab?.includes(borde.nombre);
        mejor = { pieza, borde: borde.nombre, abierto, b: borde };
      }
    }
  }

  return mejor;
}
/** La manija que está debajo. Con el dedo se perdona más que con el mouse */
export function asaDebajo(ed: Editor, x: number, y: number, dedo = false): Manija | null {
  let mejor: Manija | null = null;
  let menor = dedo ? 28 : 19;
  for (const manija of asasDeLaPieza(ed)) {
    // la de agregar se elige última: suele estar pegada a otra
    const desventaja = manija.dibujo === 'mas' ? 5 : 0;
    const distancia = Math.hypot(manija.pantallaX - x, manija.pantallaY - y) + desventaja;
    if (distancia < menor) {
      menor = distancia;
      mejor = manija;
    }
  }

  return mejor;
}
