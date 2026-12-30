/* Camino dibujado a mano, goma y paredes */

import { encima } from '../mapas/altura';
import { libreId } from '../mapas/arreglar';
import { bordes, caras } from '../mapas/caras';
import { esCamino } from '../mapas/piezas';
import { puntaDe, puntas } from '../mapas/puntas';
import type { Pieza } from '../mapas/tipos';
import { distSeg } from '../mundo/geometria';
import { sonar } from '../sonido/sonar';
import { sePuedeQuitar } from './quitar';
import { llevarHoyoALaPunta } from './agregar';
import { altoDePieza, alturaDelPiso, armarHoyo } from './armar';
import { alturaBase, levantarPolvo } from './arrastrar';
import { enPantalla, puntoDelHoyo } from './camara';
import { copiaDelHoyo } from './cambios';
import { piezaDebajo, type BordeDebajo } from './debajo';
import type { Editor } from './editor';
import { elegirHerramienta } from './elegir';
import { ponerAlDia, yaVioLaMano } from './paneles';
import { dentroDe } from './rayos';
import { r2 } from './tipos';

/* ---- camino dibujado ---- */
export function empezarTrazo(ed: Editor, x: number, y: number) {
  const p = piezaDebajo(ed, x, y);
  if (p && esCamino(p)) {
    for (let i = 0, h = altoDePieza(ed, p); i < 4; i++) {
      const q = puntoDelHoyo(ed, x, y, h);
      if (!q) {
        break;
      }

      const n = alturaDelPiso(ed, q[0], q[1]);
      if (Number.isNaN(n)) {
        return h;
      }

      if (Math.abs(n - h) < 0.01) {
        return n;
      }

      h = n;
    }
  }

  let m = 60;
  let h = alturaBase(ed);
  for (const p of ed.hoyo.piezas) {
    if (esCamino(p)) {
      for (const k of puntas(p).keys()) {
        const u = puntaDe(p, k)!;
        const s = enPantalla(ed, u.x, u.v, u.h);
        const d = Math.hypot(s.x - x, s.y - y);
        if (d < m) {
          m = d;
          h = u.h;
        }
      }
    }
  }

  return h;
}
export function trazoAPieza(ed: Editor, l: number[][], h: number): Pieza | null {
  const s = [...l];
  const n = s.length;
  let L = 0;
  for (let i = 1; i < n; i++) {
    L += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);
  }

  if (L < 1.5) {
    return null;
  }

  const an = ed.facil ? 4.4 : ed.anchoT;
  let h1 = h;
  // la punta que arranca o termina cerca de un camino se engancha a su borde
  const pega = (i: number) => {
    const [x, v] = s[i];
    const y = alturaDelPiso(ed, x, v);
    if (!Number.isNaN(y)) {
      if (i) {
        h1 = y;
      }

      return;
    }

    let m = 2.6;
    let b: { x: number; v: number; h: number; nx: number; nv: number } | null = null;
    for (const p of ed.hoyo.piezas) {
      if (esCamino(p)) {
        for (const e of bordes(p)) {
          const d = distSeg(x, v, e.a[0], e.a[1], e.b[0], e.b[1]);
          if (d < m) {
            m = d;
            b = {
              x: (e.a[0] + e.b[0]) / 2,
              v: (e.a[1] + e.b[1]) / 2,
              h: (e.ha + e.hb) / 2,
              nx: e.nx,
              nv: e.nv
            };
          }
        }
      }
    }

    if (!b) {
      return;
    }

    const q = [
      [b.x - b.nx * 0.3, b.v - b.nv * 0.3],
      [b.x + b.nx * 1.6, b.v + b.nv * 1.6]
    ];
    if (i) {
      h1 = b.h;
      while (s.length > 2 && Math.hypot(s[s.length - 1][0] - q[1][0], s[s.length - 1][1] - q[1][1]) < 1.6) {
        s.pop();
      }

      s.push(q[1], q[0]);
    } else {
      while (s.length > 2 && Math.hypot(s[0][0] - q[1][0], s[0][1] - q[1][1]) < 1.6) {
        s.shift();
      }

      s.unshift(q[0], q[1]);
    }
  };

  pega(n - 1);
  pega(0);
  // alisa el pulso sin tocar las puntas y se queda con los puntos justos
  let z: number[][] = [s[0]];
  for (let i = 1; i < s.length; i++) {
    const u = z[z.length - 1];
    const w = s[i];
    const d = Math.hypot(w[0] - u[0], w[1] - u[1]);
    const k = Math.floor(d / 0.4);
    for (let j = 1; j <= k; j++) {
      z.push([u[0] + ((w[0] - u[0]) * j * 0.4) / d, u[1] + ((w[1] - u[1]) * j * 0.4) / d]);
    }
  }

  z.push(s[s.length - 1]);
  const W = Math.max(2, Math.round(an * 0.8));
  for (let q = 0; q < 3; q++) {
    z = z.map((a, i) => {
      const k = Math.min(W, i, z.length - 1 - i);
      if (!k) {
        return a;
      }

      let x = 0;
      let y = 0;
      for (let j = -k; j <= k; j++) {
        x += z[i + j][0];
        y += z[i + j][1];
      }

      return [x / (2 * k + 1), y / (2 * k + 1)];
    });
  }

  const q: number[][] = [z[0]];
  for (const a of simplificar(z, 0.1).slice(1, -1)) {
    const u = q[q.length - 1];
    if (Math.hypot(a[0] - u[0], a[1] - u[1]) > 1.7) {
      q.push(a);
    }
  }

  const fin = z[z.length - 1];
  if (q.length > 1 && Math.hypot(fin[0] - q[q.length - 1][0], fin[1] - q[q.length - 1][1]) < 1.7) {
    q.pop();
  }

  q.push(fin);
  let T = 0;
  const D = [0];
  for (let i = 1; i < q.length; i++) {
    D.push((T += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])));
  }

  const x = r2(q.reduce((a, b) => a + b[0], 0) / q.length);
  const v = r2(q.reduce((a, b) => a + b[1], 0) / q.length);
  return {
    i: libreId(ed.hoyo),
    t: 'trazo',
    x,
    v,
    h,
    g: 0,
    an,
    pts: q.flatMap((a, i) => [r2(a[0] - x), r2(a[1] - v), r2(((h1 - h) * D[i]) / (T || 1))])
  };
}
export function agregarTrazo(ed: Editor, l: number[][], h: number) {
  const p = trazoAPieza(ed, l, h);
  if (!p) {
    return;
  }

  const C = ed.hoyo.piezas.filter(esCamino);
  const H = ed.hoyo.piezas.filter(q => q.t === 'hoyo');
  const base = C.find(q => H.length === 1 && encima([q], ed.hoyo.piezas).includes(H[0]));
  const y = alturaDelPiso(ed, l[l.length - 1][0], l[l.length - 1][1]);
  ed.hacer(() => {
    ed.hoyo.piezas.push(p);
    const u = puntaDe(p, 0)!;
    if (base && Number.isNaN(y) && caras(base).some(c => dentroDe(c.p, u.x, u.v))) {
      llevarHoyoALaPunta(ed, base, p);
    }
  });
  ed.ultSel = p.i;
  sonar('bloque');
  levantarPolvo(ed, p);
  if (ed.facil) {
    elegirHerramienta(ed, 'mano');
    ed.sel = new Set([p.i]);
    ponerAlDia(ed);
  }

  yaVioLaMano(ed);
}
/* ---- goma y paredes ---- */
export function borrarDebajo(ed: Editor, x: number, y: number, dedo: boolean) {
  const g = ed.gesto;
  if (g?.t !== 'goma') {
    return;
  }

  const p = piezaDebajo(ed, x, y, dedo);
  if (!p || !sePuedeQuitar(ed, [p])) {
    return;
  }

  if (!g.n) {
    ed.pasado.push(copiaDelHoyo(ed));
    ed.futuro = [];
  }

  g.n++;
  levantarPolvo(ed, p);
  ed.hoyo.piezas = ed.hoyo.piezas.filter(
    q => q !== p && !(p.t === 'portal' && q.t === 'portal' && q.par === p.par)
  );
  sonar('caida', 0.4);
  armarHoyo(ed);
}
export function cambiarPared(ed: Editor, b: BordeDebajo) {
  const g = ed.gesto;
  if (g?.t !== 'pared') {
    return;
  }

  const c = b.p.i + b.k;
  if (g.vistos.has(c) || b.abierto !== g.pone) {
    return;
  }

  if (!g.vistos.size) {
    ed.pasado.push(copiaDelHoyo(ed));
    ed.futuro = [];
  }

  g.vistos.add(c);
  const s = new Set(b.p.ab ?? []);
  if (g.pone) {
    s.delete(b.k);
  } else {
    s.add(b.k);
  }

  b.p.ab = s.size ? [...s] : undefined;
  if (!b.p.ab) {
    delete b.p.ab;
  }

  armarHoyo(ed);
  sonar('pique', 0.6);
}
/** Ramer-Douglas-Peucker: los puntos justos para que la línea se parezca a la dibujada */
function simplificar(l: number[][], e: number): number[][] {
  if (l.length < 3) {
    return l;
  }

  const a = l[0];
  const b = l[l.length - 1];
  let m = 0;
  let k = 0;
  for (let i = 1; i < l.length - 1; i++) {
    const d = distSeg(l[i][0], l[i][1], a[0], a[1], b[0], b[1]);
    if (d > m) {
      m = d;
      k = i;
    }
  }

  return m > e ? [...simplificar(l.slice(0, k + 1), e).slice(0, -1), ...simplificar(l.slice(k), e)] : [a, b];
}
