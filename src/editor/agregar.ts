/* Agregar piezas tocando su ficha, y que el camino se arme solo */

import { aviso } from '../interfaz/avisos';
import { aDatos } from '../mapas/aDatos';
import { encima } from '../mapas/altura';
import { caras } from '../mapas/caras';
import { aHoyo, aPieza, con, esCamino, esVista } from '../mapas/piezas';
import { pegar, puntaDe, puntas, puntasLibres } from '../mapas/puntas';
import { pisoCerca } from '../mapas/tapar';
import type { Pieza } from '../mapas/tipos';
import { compilar } from '../mundo/compilar';
import { sonar } from '../sonido/sonar';
import { altoDePieza, alturaDelPiso, torreDebajo } from './armar';
import { alturaBase, colorDeParLibre, crearPieza, darleTorre, levantarPolvo, parejaDe } from './arrastrar';
import { limitesDelHoyo, mirarLugar, puntoDelHoyo } from './camara';
import { huellaDe } from './dibujo';
import type { Editor } from './editor';
import { elegirHerramienta } from './elegir';
import type { Ficha } from './paleta';
import { ponerAlDia, quitarDemostracion, yaVioLaMano } from './paneles';
import { dentroDe } from './rayos';
import { G, r2 } from './tipos';

/* ---- agregar tocando la ficha: el camino se arma solo, como vías de tren ---- */
export function buscarLugarLibre(
  ed: Editor,
  x: number,
  v: number,
  vale: (x: number, v: number) => boolean = () => true
) {
  const O = ed.hoyo.piezas.filter(p => !esCamino(p) && !esVista(p) && p.t !== 'viento');
  for (const d of [1.7, 1.1]) {
    const q = pisoCerca(
      ed.m,
      x,
      v,
      d > 1.5 ? 1 : 0.6,
      true,
      (a, b) =>
        vale(a, b) &&
        !O.some(p => Math.hypot(p.x - a, p.v - b) < d + Math.max(...huellaDe(p).slice(0, 2)) * 0.5)
    );
    if (q) {
      return q;
    }
  }

  return null;
}
export function agregarFicha(ed: Editor, f: Ficha) {
  if (f.t === 'salida') {
    const s = ed.hoyo.piezas.find(p => p.t === 'salida');
    if (s) {
      elegirHerramienta(ed, 'mano');
      ed.sel = new Set([s.i]);
      ponerAlDia(ed);
      mirarLugar(ed, s.x, s.v, altoDePieza(ed, s));
      aviso('Ya hay una salida: arrastrala adonde quieras.');
      return;
    }
  }

  const c = puntoDelHoyo(ed, innerWidth / 2, innerHeight * 0.45, alturaBase(ed)) ?? [0, 0];
  const p = crearPieza(ed, f);
  quitarDemostracion(ed);
  elegirHerramienta(ed, 'mano');
  ed.hacer(() => {
    const P = ed.hoyo.piezas;
    const C = P.filter(esCamino);
    const sel = ed.ultSel && ed.pieza(ed.ultSel);
    if (esCamino(p)) {
      const cand = [...(sel && esCamino(sel) ? [sel] : []), ...[...C].reverse()];
      const w =
        puntas(p).length > 2
          ? puntas(p).reduce(
              (b, u, i, l) => (Math.abs(Math.abs(u.a) - 180) < Math.abs(Math.abs(l[b].a) - 180) ? i : b),
              0
            )
          : 0;
      let ok = false;
      let base: Pieza | null = null;
      for (const b of cand) {
        const ks = puntasLibres(b, P).sort((x, y) =>
          puntas(b).length === 2 ? y - x : Math.abs(puntas(b)[x].a) - Math.abs(puntas(b)[y].a)
        );
        for (const k of ks) {
          pegar(p, w, b, k);
          if (
            !C.some(q =>
              caras(p).some(a => {
                const x = a.p.reduce((s, z) => s + z[0], 0) / a.p.length;
                const v = a.p.reduce((s, z) => s + z[1], 0) / a.p.length;
                return caras(q).some(z => dentroDe(z.p, x, v));
              })
            )
          ) {
            ok = true;
            base = b;
            break;
          }
        }

        if (ok) {
          break;
        }
      }

      if (!ok) {
        const b = limitesDelHoyo(ed);
        p.g = 0;
        p.x = C.length ? r2(b.x1 + 8) : r2(c[0]);
        p.v = r2(C.length ? (b.v0 + b.v1) / 2 : c[1]);
        p.h = alturaBase(ed);
      }

      P.push(p);
      if (base) {
        llevarHoyoALaPunta(ed, base, p);
      }
    } else if (f.t === 'torre' || f.t === 'gente' || f.t === 'adorno') {
      const r = Math.max(...huellaDe({ ...p, h: 0 }).slice(0, 2));
      const T =
        f.t === 'adorno'
          ? P.find(
              t =>
                t.t === 'torre' &&
                !P.some(a => a.t === 'adorno' && torreDebajo(ed, a.x, a.v) === t) &&
                Math.min(con(t).an, con(t).la) / 2 >= r * 0.8
            )
          : null;
      if (T) {
        p.x = T.x;
        p.v = T.v;
        p.h = T.h;
      } else {
        p.h = r2(alturaBase(ed) - 0.6);
        const libre = (x: number, v: number) => {
          for (let k = 0; k < 12; k++) {
            for (const e of [0, 0.5, 1]) {
              const y = alturaDelPiso(
                ed,
                x + Math.cos((k * Math.PI) / 6) * (r + 1.2) * e,
                v + Math.sin((k * Math.PI) / 6) * (r + 1.2) * e
              );
              if (!Number.isNaN(y)) {
                return false;
              }
            }
          }

          return !P.some(
            t =>
              (t.t === 'torre' || t.t === 'gente') &&
              Math.hypot(t.x - x, t.v - v) < r + Math.max(con(t).an ?? 2, con(t).la ?? 2) * 0.7
          );
        };

        let ok = false;
        for (let R = 0; R < 60 && !ok; R += 1) {
          for (let k = 0; k < 16 && !ok; k++) {
            const x = c[0] + Math.cos((k * Math.PI) / 8 + 0.3) * R;
            const v = c[1] + Math.sin((k * Math.PI) / 8 + 0.3) * R;
            if (libre(x, v)) {
              p.x = r2(x);
              p.v = r2(v);
              ok = true;
            }
          }
        }
      }

      P.push(p);
      ed.sel = new Set([p.i]);
      if (f.t === 'adorno') {
        darleTorre(ed, p);
      }
    } else if (f.t === 'viento') {
      const s = P.find(q => q.t === 'salida') ?? { x: 0, v: 0 };
      p.x = r2(s.x - 5 - P.filter(q => q.t === 'viento').length * 2.5);
      p.v = s.v;
      P.push(p);
    } else {
      const b = sel && esCamino(sel) ? [sel.x, sel.v] : c;
      const q =
        buscarLugarLibre(ed, b[0], b[1]) ??
        buscarLugarLibre(ed, c[0], c[1]) ??
        pisoCerca(ed.m, b[0], b[1]) ??
        b;
      p.x = r2(q[0]);
      p.v = r2(q[1]);
      if (['muro', 'ventilador', 'impulso', 'portal'].includes(f.t)) {
        p.g = rumboDelCamino(ed, p.x, p.v);
      }

      if (f.t === 'portal') {
        p.par = colorDeParLibre(ed);
        P.push(p);
        parejaDe(ed, p);
      } else {
        P.push(p);
      }
    }

    if (!ed.sel.has(p.i)) {
      ed.sel = new Set([p.i]);
    }
  });
  ed.ultSel = p.i;
  sonar('bloque', 0.8);
  levantarPolvo(ed, p);
  mirarLugar(ed, p.x, p.v, altoDePieza(ed, p));
  yaVioLaMano(ed);
}
export function rumboDelCamino(ed: Editor, x: number, v: number) {
  for (const p of ed.hoyo.piezas) {
    if (p.t === 'recto' || p.t === 'escalera') {
      const [l, s] = aPieza(p, x, v);
      if (Math.abs(l) < con(p).an / 2 && Math.abs(s) < con(p).la / 2) {
        return p.g;
      }
    }
  }

  return 0;
}
/** Al alargar el recorrido en modo fácil, el hoyo se va solo a la punta nueva */
export function llevarHoyoALaPunta(ed: Editor, base: Pieza, p: Pieza) {
  if (!ed.facil) {
    return;
  }

  const H = ed.hoyo.piezas.filter(q => q.t === 'hoyo');
  if (H.length !== 1) {
    return;
  }

  let b: Pieza | undefined = base;
  for (let k = 0; b && !encima([b], ed.hoyo.piezas).includes(H[0]); k++) {
    const e = puntaDe(b, 0);
    const q: Pieza = b;
    if (k > 3 || !e || (!con(b).su && b.t !== 'escalera' && b.t !== 'trazo')) {
      return;
    }

    const a = (e.a + 90) * G;
    b = ed.hoyo.piezas.find(
      o =>
        o !== q &&
        o !== p &&
        esCamino(o) &&
        caras(o).some(c => dentroDe(c.p, e.x + Math.cos(a) * 0.3, e.v + Math.sin(a) * 0.3))
    );
  }

  if (!b) {
    return;
  }

  const u = puntas(p);
  const z = u.length === 2 ? u[1] : null;
  let q: [number, number] = aHoyo(p, 0, 0);
  if (z) {
    const e = puntaDe(p, 1)!;
    const a = (e.a + 90) * G;
    q = [e.x - Math.cos(a) * 1.7, e.v - Math.sin(a) * 1.7];
  } else if (p.t === 'anillo') {
    q = aHoyo(p, 0, (con(p).r + con(p).ri) / 2);
  }

  const m = compilar(aDatos(ed.hoyo, true), true);
  const w = pisoCerca(m, q[0], q[1], 0.95, true, (x, v) => Math.hypot(x - m.salida.x, v + m.salida.z) > 1.5);
  if (w) {
    H[0].x = w[0];
    H[0].v = w[1];
  }
}
