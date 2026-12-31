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

/** Gira lo elegido tantos grados: una pieza, sobre sí misma; varias, alrededor de su centro */
export function girarElegidas(ed: Editor, grados: number) {
  ed.hacer(() => {
    const piezas = ed.elegidas;
    if (piezas.length === 1) {
      girarSobreElPiso(ed, piezas[0], ed.hoyo.piezas, grados);
    } else if (piezas.length) {
      const x = piezas.reduce((suma, pieza) => suma + pieza.x, 0) / piezas.length;
      const v = piezas.reduce((suma, pieza) => suma + pieza.v, 0) / piezas.length;
      const apoyadas = encima(piezas.filter(esCamino), ed.hoyo.piezas).filter(
        pieza => !ed.seleccion.has(pieza.i)
      );
      mover([...piezas, ...apoyadas], x, v, grados, 0, 0);
    }
  });
  sonar('voto');
}

/** Un paso más grande (paso = 1) o más chica (paso = -1). Lo que sigue enganchado a un camino lo acompaña */
export function escalarPieza(ed: Editor, pieza: Pieza, paso: number) {
  const cambiar = ESCALAR[pieza.t];
  if (!cambiar) {
    return;
  }

  const factor = paso > 0 ? 1.25 : 0.8;
  const escalada = (medida: number, minimo = -Infinity) => Math.max(minimo, r2(medida * factor));
  const aplicar = () => {
    Object.assign(pieza, cambiar(con(pieza), paso, escalada));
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
  paso: number,
  escalada: (medida: number, minimo?: number) => number
) => Partial<Pieza>;
const masLargo =
  (metros: number, minimo: number): Escalar =>
  (completa, paso) => ({ la: Math.max(minimo, r2(completa.la + paso * metros)) });
const enProporcion: Escalar = (completa, _, escalada) => ({
  an: escalada(completa.an, 0.3),
  la: escalada(completa.la, 0.3),
  al: escalada(completa.al, 0.2)
});
const ESCALAR: Partial<Record<Tipo, Escalar>> = {
  recto: masLargo(2, 2),
  escalera: masLargo(2, 2),
  curva: (completa, paso) => ({
    gr: r2(clamp(Math.abs(completa.gr) + paso * 22.5, 22.5, 337.5) * (Math.sign(completa.gr) || 1))
  }),
  esquina: (completa, _, escalada) => {
    const ancho = escalada(completa.an, 2);
    return { an: ancho, la: escalada(completa.la, 2), co: Math.min(completa.co, ancho - 0.5) };
  },
  disco: (completa, paso) => ({ r: Math.max(1.6, r2(completa.r + paso * 0.8)) }),
  anillo: (completa, paso) => ({
    r: Math.max(3, r2(completa.r + paso)),
    ri: Math.max(0.6, r2(completa.ri + paso * 0.6))
  }),
  trazo: (completa, paso) => ({ an: Math.max(1, r2(completa.an + paso * 0.8)) }),
  forma: (completa, _, escalada) => ({
    pts: completa.pts.map((medida, i) => (i % 3 === 2 ? medida : escalada(medida)))
  }),
  caja: enProporcion,
  movil: enProporcion,
  muro: masLargo(0.8, 0.6),
  paso: masLargo(0.8, 1),
  aspa: masLargo(0.4, 0.8),
  ventilador: masLargo(1.5, 2),
  impulso: masLargo(0.8, 1),
  torre: (completa, _, escalada) => ({ an: escalada(completa.an, 1), la: escalada(completa.la, 1) }),
  adorno: (completa, _, escalada) => ({ s: clamp(escalada(completa.s), 0.2, 12) }),
  salto: (completa, paso) => ({ al: Math.max(0.6, r2(completa.al + paso * 0.6)) }),
  viento: (completa, paso) => ({ fz: clamp(r2(completa.fz + paso * 2), 1, 40) })
};

/** En los tramos con dos puntas, sube la de adelante (queda una rampa); lo demás sube entero.
    sentido: 1 sube y -1 baja */
export function subirElegidas(ed: Editor, sentido: number) {
  const subir = () => {
    const { una: pieza, elegidas: piezas } = ed;
    if (pieza && ed.facil && ['recto', 'curva', 'escalera'].includes(pieza.t)) {
      conCola(pieza, ed.hoyo.piezas, () => {
        pieza.su = r2(clamp(con(pieza).su + sentido * 0.6, -6, 6));
      });
    } else {
      const metros = ed.facil ? 0.6 : ed.paso || 0.1;
      mover(piezas, 0, 0, 0, 0, 0, sentido * metros);
    }

    if (pieza?.t === 'salto') {
      pieza.al = Math.max(0.6, r2(con(pieza).al + sentido * 0.6));
    }
  };
  ed.hacer(subir, 'subir' + sentido + [...ed.seleccion].join());
}
