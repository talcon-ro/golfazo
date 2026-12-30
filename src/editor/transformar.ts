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
    const l = ed.elegidas;
    if (l.length === 1) {
      girarSobreElPiso(ed, l[0], ed.hoyo.piezas, d);
    } else if (l.length) {
      const x = l.reduce((s, p) => s + p.x, 0) / l.length;
      const v = l.reduce((s, p) => s + p.v, 0) / l.length;
      const T = [...l, ...encima(l.filter(esCamino), ed.hoyo.piezas).filter(p => !ed.seleccion.has(p.i))];
      mover(T, x, v, d, 0, 0);
    }
  });
  sonar('voto');
}

/** Un paso más grande (d = 1) o más chica (d = -1). Lo que sigue enganchado a un camino lo acompaña */
export function escalarPieza(ed: Editor, p: Pieza, d: number) {
  const cambiar = ESCALAR[p.t];
  if (!cambiar) {
    return;
  }

  const factor = d > 0 ? 1.25 : 0.8;
  const escalada = (medida: number, minimo = -Infinity) => Math.max(minimo, r2(medida * factor));
  const aplicar = () => {
    Object.assign(p, cambiar(con(p), d, escalada));
  };

  if (CON_COLA.includes(p.t)) {
    conCola(p, ed.hoyo.piezas, aplicar);
  } else {
    aplicar();
  }
}
const CON_COLA: Tipo[] = ['recto', 'escalera', 'curva', 'esquina'];
/** Qué medidas cambian en cada tipo. Las que son "escalada" crecen en proporción; las demás, de a pasos parejos */
type Escalar = (a: PiezaCompleta, d: number, escalada: (n: number, min?: number) => number) => Partial<Pieza>;
const masLargo =
  (paso: number, minimo: number): Escalar =>
  (a, d) => ({ la: Math.max(minimo, r2(a.la + d * paso)) });
const enProporcion: Escalar = (a, _, escalada) => ({
  an: escalada(a.an, 0.3),
  la: escalada(a.la, 0.3),
  al: escalada(a.al, 0.2)
});
const ESCALAR: Partial<Record<Tipo, Escalar>> = {
  recto: masLargo(2, 2),
  escalera: masLargo(2, 2),
  curva: (a, d) => ({
    gr: r2(clamp(Math.abs(a.gr) + d * 22.5, 22.5, 337.5) * (Math.sign(a.gr) || 1))
  }),
  esquina: (a, _, escalada) => {
    const an = escalada(a.an, 2);
    return { an, la: escalada(a.la, 2), co: Math.min(a.co, an - 0.5) };
  },
  disco: (a, d) => ({ r: Math.max(1.6, r2(a.r + d * 0.8)) }),
  anillo: (a, d) => ({ r: Math.max(3, r2(a.r + d)), ri: Math.max(0.6, r2(a.ri + d * 0.6)) }),
  trazo: (a, d) => ({ an: Math.max(1, r2(a.an + d * 0.8)) }),
  forma: (a, _, escalada) => ({ pts: a.pts.map((n, i) => (i % 3 === 2 ? n : escalada(n))) }),
  caja: enProporcion,
  movil: enProporcion,
  muro: masLargo(0.8, 0.6),
  aspa: masLargo(0.4, 0.8),
  ventilador: masLargo(1.5, 2),
  impulso: masLargo(0.8, 1),
  torre: (a, _, escalada) => ({ an: escalada(a.an, 1), la: escalada(a.la, 1) }),
  adorno: (a, _, escalada) => ({ s: clamp(escalada(a.s), 0.2, 12) }),
  salto: (a, d) => ({ al: Math.max(0.6, r2(a.al + d * 0.6)) }),
  viento: (a, d) => ({ fz: clamp(r2(a.fz + d * 2), 1, 40) })
};

/** En los tramos con dos puntas, sube la de adelante (queda una rampa); lo demás sube entero */
export function subirElegidas(ed: Editor, d: number) {
  ed.hacer(
    () => {
      const l = ed.elegidas;
      const p = ed.una;
      const P = ed.hoyo.piezas;
      if (p && ed.facil && ['recto', 'curva', 'escalera'].includes(p.t)) {
        conCola(p, P, () => {
          p.su = r2(clamp(con(p).su + d * 0.6, -6, 6));
        });
      } else {
        mover(l, 0, 0, 0, 0, 0, d * (ed.facil ? 0.6 : ed.paso || 0.1));
      }

      if (p?.t === 'salto') {
        p.al = Math.max(0.6, r2(con(p).al + d * 0.6));
      }
    },
    'subir' + d + [...ed.seleccion].join()
  );
}
