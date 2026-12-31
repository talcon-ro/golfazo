/* Girar, agrandar y subir lo elegido con los botones y las teclas */

import { clamp } from '../comun/numeros';
import { encima } from '../mapas/altura';
import { mover } from '../mapas/mover';
import { con, esCamino, type PiezaCompleta } from '../mapas/piezas';
import { conCola } from '../mapas/puntas';
import type { Pieza, Tipo } from '../mapas/tipos';
import { sonar } from '../sonido/sonar';
import { girarSobreElPiso } from './manijas/girar';
import type { Editor } from './editor';
import { r2 } from './tipos';

/** Gira lo elegido `d` grados: una pieza, sobre sí misma; varias, alrededor de su centro */
export function girarElegidas(ed: Editor, d: number) {
  ed.hacer(() => {
    const piezas = ed.elegidas;
    if (piezas.length === 1) {
      girarSobreElPiso(ed, piezas[0], ed.hoyo.piezas, d);
    } else if (piezas.length) {
      const x = piezas.reduce((s, pieza) => s + pieza.x, 0) / piezas.length;
      const v = piezas.reduce((s, pieza) => s + pieza.v, 0) / piezas.length;
      const T = [
        ...piezas,
        ...encima(piezas.filter(esCamino), ed.hoyo.piezas).filter(pieza => !ed.seleccion.has(pieza.i))
      ];
      mover(T, x, v, d, 0, 0);
    }
  });
  sonar('voto');
}

/** Un paso más grande (d = 1) o más chica (d = -1). Lo que sigue enganchado a un camino lo acompaña */
export function escalarPieza(ed: Editor, pieza: Pieza, d: number) {
  const cambiar = ESCALAR[pieza.t];
  if (!cambiar) {
    return;
  }

  const factor = d > 0 ? 1.25 : 0.8;
  const escalada = (medida: number, minimo = -Infinity) => Math.max(minimo, r2(medida * factor));
  const aplicar = () => {
    Object.assign(pieza, cambiar(con(pieza), d, escalada));
  };

  if (CON_COLA.includes(pieza.t)) {
    conCola(pieza, ed.hoyo.piezas, aplicar);
  } else {
    aplicar();
  }
}
const CON_COLA: Tipo[] = ['recto', 'escalera', 'curva', 'esquina'];
/** Qué medidas cambian en cada tipo. Las que son "escalada" crecen en proporción; las demás, de a pasos parejos */
type Escalar = (
  completa: PiezaCompleta,
  d: number,
  escalada: (n: number, min?: number) => number
) => Partial<Pieza>;
const masLargo =
  (paso: number, minimo: number): Escalar =>
  (completa, d) => ({ la: Math.max(minimo, r2(completa.la + d * paso)) });
const enProporcion: Escalar = (completa, _, escalada) => ({
  an: escalada(completa.an, 0.3),
  la: escalada(completa.la, 0.3),
  al: escalada(completa.al, 0.2)
});
const ESCALAR: Partial<Record<Tipo, Escalar>> = {
  recto: masLargo(2, 2),
  escalera: masLargo(2, 2),
  curva: (completa, d) => ({
    gr: r2(clamp(Math.abs(completa.gr) + d * 22.5, 22.5, 337.5) * (Math.sign(completa.gr) || 1))
  }),
  esquina: (completa, _, escalada) => {
    const ancho = escalada(completa.an, 2);
    return { an: ancho, la: escalada(completa.la, 2), co: Math.min(completa.co, ancho - 0.5) };
  },
  disco: (completa, d) => ({ r: Math.max(1.6, r2(completa.r + d * 0.8)) }),
  anillo: (completa, d) => ({
    r: Math.max(3, r2(completa.r + d)),
    ri: Math.max(0.6, r2(completa.ri + d * 0.6))
  }),
  trazo: (completa, d) => ({ an: Math.max(1, r2(completa.an + d * 0.8)) }),
  forma: (completa, _, escalada) => ({ pts: completa.pts.map((n, i) => (i % 3 === 2 ? n : escalada(n))) }),
  caja: enProporcion,
  movil: enProporcion,
  muro: masLargo(0.8, 0.6),
  aspa: masLargo(0.4, 0.8),
  ventilador: masLargo(1.5, 2),
  impulso: masLargo(0.8, 1),
  torre: (completa, _, escalada) => ({ an: escalada(completa.an, 1), la: escalada(completa.la, 1) }),
  adorno: (completa, _, escalada) => ({ s: clamp(escalada(completa.s), 0.2, 12) }),
  salto: (completa, d) => ({ al: Math.max(0.6, r2(completa.al + d * 0.6)) }),
  viento: (completa, d) => ({ fz: clamp(r2(completa.fz + d * 2), 1, 40) })
};

/** En los tramos con dos puntas, sube la de adelante (queda una rampa); lo demás sube entero */
export function subirElegidas(ed: Editor, d: number) {
  ed.hacer(
    () => {
      const piezas = ed.elegidas;
      const pieza = ed.una;
      const P = ed.hoyo.piezas;
      if (pieza && ed.facil && ['recto', 'curva', 'escalera'].includes(pieza.t)) {
        conCola(pieza, P, () => {
          pieza.su = r2(clamp(con(pieza).su + d * 0.6, -6, 6));
        });
      } else {
        mover(piezas, 0, 0, 0, 0, 0, d * (ed.facil ? 0.6 : ed.paso || 0.1));
      }

      if (pieza?.t === 'salto') {
        pieza.al = Math.max(0.6, r2(con(pieza).al + d * 0.6));
      }
    },
    'subir' + d + [...ed.seleccion].join()
  );
}
