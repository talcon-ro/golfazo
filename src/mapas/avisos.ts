/* Los avisos del creador: qué falta o qué está mal en un hoyo */

import { M } from '../configuracion/medidas';
import { distNav } from '../mundo/navegar';
import { suelo } from '../mundo/suelo';
import { aDatos } from './aDatos';
import { alturaCara, enCara } from './altura';
import { caras, corta } from './caras';
import { conectar } from './conectar';
import { esCamino, vaEnPiso } from './piezas';
import { tapado, tapan } from './tapar';
import type { HoyoMapa, Pieza, Tipo } from './tipos';

/* ---------- avisos: nunca prohíben nada, dicen qué pasa y ofrecen arreglarlo ---------- */
export interface Aviso {
  id: string;
  /** no se puede terminar así */ mal: boolean;
  t: string;
  p?: number;
  /** texto del botón que lo arregla */ arreglo?: string;
}
const NOMBRE: Partial<Record<Tipo, string>> = {
  muro: 'Un muro',
  caja: 'Un obstáculo',
  bumper: 'Un bumper',
  salto: 'Un trampolín',
  aspa: 'Un molino',
  portal: 'Un portal',
  impulso: 'Un acelerador',
  movil: 'Un bloque móvil',
  cubo: 'Un cubo "?"',
  negro: 'Un agujero negro',
  tornado: 'Un tornado'
};
export function avisos(h: HoyoMapa): Aviso[] {
  const l: Aviso[] = [];
  const P = h.piezas;
  const caminos = P.filter(esCamino);
  if (!caminos.some(p => caras(p).length)) {
    return [
      {
        id: 'sinpiso',
        mal: true,
        t: 'Todavía no hay camino: la pelota no tiene por dónde rodar.',
        arreglo: 'Poner un camino'
      }
    ];
  }

  const S = P.filter(p => p.t === 'salida');
  const H = P.filter(p => p.t === 'hoyo');
  if (!S.length) {
    l.push({
      id: 'sinsalida',
      mal: true,
      t: 'Falta la salida: ¿de dónde arranca la pelota?',
      arreglo: 'Poner la salida'
    });
  }

  if (!H.length) {
    l.push({ id: 'sinhoyo', mal: true, t: 'Falta el hoyo: no hay dónde embocar.', arreglo: 'Poner el hoyo' });
  }

  const d = aDatos(h);
  const m = conectar(d, h);
  const hay = (p: Pieza) => {
    const y = suelo(m, p.x, -p.v);
    return y === y;
  };

  for (const p of S) {
    if (!hay(p)) {
      l.push({
        id: 'aire',
        mal: true,
        p: p.i,
        t: 'La salida quedó en el aire: la pelota se cae apenas empieza.',
        arreglo: 'Llevarla al camino'
      });
    } else if (tapado(m, p.x, p.v, M.RB)) {
      l.push({ id: 'tapado', mal: true, p: p.i, t: 'Hay algo encima de la salida.', arreglo: 'Correrla' });
    }
  }

  for (const p of H) {
    if (!hay(p)) {
      l.push({
        id: 'aire',
        mal: true,
        p: p.i,
        t: 'Un hoyo quedó en el aire.',
        arreglo: 'Llevarlo al camino'
      });
    } else if (tapado(m, p.x, p.v, 0.1, [p.x, p.v])) {
      l.push({
        id: 'tapado',
        mal: H.length === 1,
        p: p.i,
        t: 'Hay algo encima del hoyo.',
        arreglo: 'Correrlo'
      });
    } else if (
      [0, 1, 2, 3].some(k => {
        const y = suelo(
          m,
          p.x + Math.cos((k * Math.PI) / 2) * 0.55,
          -(p.v + Math.sin((k * Math.PI) / 2) * 0.55)
        );
        return !(Math.abs(y - suelo(m, p.x, -p.v)) < 0.06);
      })
    ) {
      l.push({
        id: 'chueco',
        mal: false,
        p: p.i,
        t: 'Un hoyo está sobre una rampa o pegado al borde: la pelota puede pasar de largo.',
        arreglo: 'Llevarlo a un lugar plano'
      });
    }
  }

  for (const p of P) {
    if (vaEnPiso(p) && p.t !== 'salida' && p.t !== 'hoyo' && !hay(p)) {
      l.push({
        id: 'aire',
        mal: false,
        p: p.i,
        t: `${NOMBRE[p.t] ?? 'Algo'} quedó en el aire.`,
        arreglo: 'Llevarlo al camino'
      });
    }

    if (p.t === 'portal' && P.filter(q => q.t === 'portal' && q.par === p.par).length % 2) {
      l.push({
        id: 'portalsolo',
        mal: false,
        p: p.i,
        t: 'Este portal no tiene pareja: no lleva a ningún lado.',
        arreglo: 'Ponerle pareja'
      });
    }
  }

  for (const p of caminos) {
    if (p.t === 'forma') {
      const q = caras(p)[0]?.p ?? [];
      const n = q.length;
      let cruza = false;
      for (let i = 0; i < n && !cruza; i++) {
        for (let j = i + 2; j < n; j++) {
          if ((j + 1) % n !== i && corta(q[i], q[(i + 1) % n], q[j], q[(j + 1) % n])) {
            cruza = true;
            break;
          }
        }
      }

      if (cruza) {
        l.push({
          id: 'cruzada',
          mal: false,
          p: p.i,
          t: 'Los bordes de esta forma se cruzan: una parte queda sin piso.',
          arreglo: 'Desenredarla'
        });
      }
    }
  }

  if (!l.some(a => a.mal) && !(distNav(m.nav, m.salida.x, m.salida.z) < Infinity)) {
    l.push({
      id: 'sincamino',
      mal: false,
      t: 'No encuentro cómo llegar de la salida al hoyo. Quizás se pueda con un poder, pero los bots se van a perder.',
      arreglo: 'Tender un puente'
    });
  }

  for (const { p, h: q } of tapan(h)) {
    if (!l.some(a => (a.id === 'tapado' && a.p === q.i) || (a.id === 'estrecho' && a.p === p.i))) {
      l.push({
        id: 'estrecho',
        mal: false,
        p: p.i,
        t: `${NOMBRE[p.t] ?? 'Algo'} ${p.t === 'tornado' ? 'pasa por arriba del' : 'no deja entrar bien la pelota al'} hoyo.`,
        arreglo: 'Correrlo'
      });
    }
  }

  // dos pedazos encimados a distinta altura: el de abajo queda tapado por la torre del de arriba
  const C = caminos.map(p => ({ p, c: caras(p) }));
  let choque = 0;
  for (let i = 0; i < C.length && choque < 3; i++) {
    for (let j = i + 1; j < C.length && choque < 3; j++) {
      let d = 0;
      for (const a of C[i].c) {
        for (const b of C[j].c) {
          const x = a.p.reduce((s, q) => s + q[0], 0) / a.p.length;
          const v = a.p.reduce((s, q) => s + q[1], 0) / a.p.length;
          const y = b.p.reduce((s, q) => s + q[0], 0) / b.p.length;
          const w = b.p.reduce((s, q) => s + q[1], 0) / b.p.length;
          if (enCara(b, x, v)) {
            d = Math.max(d, Math.abs(alturaCara(a, x, v) - alturaCara(b, x, v)));
          }

          if (enCara(a, y, w)) {
            d = Math.max(d, Math.abs(alturaCara(a, y, w) - alturaCara(b, y, w)));
          }
        }
      }

      if (d > 0.5) {
        choque++;
        l.push({
          id: 'encimados',
          mal: false,
          p: C[i].p.i,
          t: 'Dos pedazos de camino se enciman a distinta altura: el más alto tapa al de abajo.'
        });
      }
    }
  }

  if (P.length > 260 || m.caja.x1 - m.caja.x0 > 130 || m.caja.z1 - m.caja.z0 > 130) {
    l.push({
      id: 'enorme',
      mal: false,
      t: 'Este hoyo es enorme. Se puede jugar igual, pero en un celular viejo puede ir lento.'
    });
  }

  return l;
}
