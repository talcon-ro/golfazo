/* Las manijas de una pieza: dónde van y qué pasa al tirar de ellas */

import { ADORNOS } from '../escena/adornos/adornos';
import { aviso } from '../interfaz/avisos';
import { encima } from '../mapas/altura';
import { mover } from '../mapas/mover';
import { aHoyo, aPieza, con, esCamino } from '../mapas/piezas';
import { cola, conCola, puntaDe, puntas, puntasLibres } from '../mapas/puntas';
import type { Pieza } from '../mapas/tipos';
import { altoDePieza, alturaDelPiso, armarHoyo } from './armar';
import { aLaGrilla } from './arrastrar';
import { enPantalla, puntoDelHoyo } from './camara';
import type { Editor } from './editor';
import { clamp, G, r2, type Asa, type Gesto } from './tipos';

export function asasDeLaPieza(ed: Editor): Asa[] {
  const p = ed.una;
  if (!p || ed.herr !== 'mano' || p.fija || ed.previa || (ed.gesto && ed.gesto.t !== 'asa')) {
    return [];
  }

  const a = con(p);
  const y = altoDePieza(ed, p);
  const l: Asa[] = [];
  const pon = (k: string, u: number, s: number, h: number, ic: Asa['ic'], ang?: number, sube = 0) => {
    const [x, v] = aHoyo(p, u, s);
    const q = enPantalla(ed, x, v, h);
    if (q.z < 1) {
      l.push({
        k,
        x,
        v,
        h,
        ic,
        sx: q.x,
        sy: q.y - sube,
        ...(ang === undefined ? {} : { a: anguloEnPantalla(ed, p, ang) })
      } as unknown as Asa);
    }
  };

  const z = puntas(p);
  switch (p.t) {
    case 'recto':
    case 'escalera':
      pon('fin', 0, a.la / 2, p.h + a.su, 'flecha', 0);
      pon('ini', 0, -a.la / 2, p.h, 'flecha', 180);
      pon('ancho', -a.an / 2 - 0.2, 0, y, 'flecha', 90);
      pon('gira', a.an / 2 + 1, 0, y, 'gira');
      pon('rampa', 0, a.la / 2, p.h + a.su, 'alto', undefined, 52);
      break;
    case 'curva':
      pon('arco', z[1].l, z[1].s, p.h + a.su, 'flecha', z[1].a);
      pon('ancho', a.gr > 0 ? -a.an / 2 - 0.2 : a.an / 2 + 0.2, 0, y, 'flecha', a.gr > 0 ? 90 : -90);
      pon('gira', (a.gr > 0 ? 1 : -1) * (a.an / 2 + 1), 0, y, 'gira');
      pon('rampa', z[1].l, z[1].s, p.h + a.su, 'alto', undefined, 52);
      break;
    case 'esquina':
      pon('gira', (a.lado < 0 ? 1 : -1) * (a.an / 2 + 1), 0, y, 'gira');
      break;
    case 'disco':
      pon('radio', a.r, 0, y, 'flecha', -90);
      pon('gira', -a.r - 1, 0, y, 'gira');
      break;
    case 'anillo':
      pon('radio', a.r, 0, y, 'flecha', -90);
      pon('radio2', 0, -a.ri, y, 'flecha', 0);
      pon('gira', -a.r - 1, 0, y, 'gira');
      break;
    case 'forma':
    case 'trazo': {
      const n = a.pts.length / 3;
      const V = (i: number) => a.pts.slice(i * 3, i * 3 + 3);
      for (let i = 0; i < n; i++) {
        const q = V(i);
        const w = V((i + 1) % n);
        if (n < 60 && (p.t === 'forma' || i < n - 1)) {
          pon('m' + i, (q[0] + w[0]) / 2, (q[1] + w[1]) / 2, p.h + (q[2] + w[2]) / 2, 'mas');
        }
      }

      for (let i = 0; i < n; i++) {
        const q = V(i);
        pon('v' + i, q[0], q[1], p.h + q[2], 'punto');
      }

      const R = Math.max(...a.pts.filter((_, i) => i % 3 === 0)) + (p.t === 'trazo' ? a.an / 2 : 0);
      pon('gira', R + 1.2, 0, y, 'gira');
      if (p.t === 'trazo') {
        pon('anchoT', 0, 0, p.h, 'flecha', 90, 34);
      }

      if (ed.vert >= 0 && ed.vert < n) {
        const q = V(ed.vert);
        pon('vh', q[0], q[1], p.h + q[2], 'alto', undefined, 50);
      }

      break;
    }
    case 'muro':
      if (a.as) {
        pon('largo2', -a.la / 2 - 0.5, 0, y, 'flecha', 90);
        pon('gira', a.la / 2 + 1, 0, y, 'gira');
        break;
      }

      pon('punta1', a.la / 2, 0, y + 0.5, 'flecha', -90);
      pon('punta0', -a.la / 2, 0, y + 0.5, 'flecha', 90);
      break;
    case 'caja':
    case 'movil':
    case 'torre':
      pon('largo', 0, a.la / 2 + 0.1, y, 'flecha', 0);
      pon('ancho', -a.an / 2 - 0.1, 0, y, 'flecha', 90);
      pon('gira', a.an / 2 + 0.9, 0, y, 'gira');
      if (p.t === 'movil') {
        pon('va', a.rx, a.rv, y + 0.2, 'va');
      }

      break;
    case 'ventilador':
      pon('largo2', 0, a.la, y + 1, 'flecha', 0);
      pon('gira', 1.5, 0, y + 1, 'gira');
      break;
    case 'aspa':
      pon('largo2', 0, a.la, y + 0.3, 'flecha', 0);
      break;
    case 'impulso':
      pon(
        'largo',
        0,
        a.la / 2 + 0.1,
        (([x, v]) => {
          const h = alturaDelPiso(ed, x, v);
          return Math.abs(h - y) < a.la ? h : y;
        })(aHoyo(p, 0, a.la / 2 - 0.05)),
        'flecha',
        0
      );
      pon('ancho', -a.an / 2 - 0.1, 0, y, 'flecha', 90);
      pon('gira', a.an / 2 + 0.9, 0, y, 'gira');
      break;
    case 'adorno': {
      const r = (ADORNOS[a.q]?.radio ?? 1) * a.s;
      pon('tam', -r - 0.1, 0, y, 'flecha', 90);
      pon('gira', r + 0.8, 0, y, 'gira');
      break;
    }
    case 'portal':
      pon('gira', 1.5, 0, y, 'gira');
      break;
    case 'viento':
      pon('gira', 0, 2.6, y, 'gira');
      break;
    case 'salto':
      pon('salto', 0, 0, y + a.al, 'alto');
      break;
  }

  if (
    esCamino(p) ||
    p.t === 'torre' ||
    p.t === 'gente' ||
    (p.t === 'adorno' && !(alturaDelPiso(ed, p.x, p.v) === alturaDelPiso(ed, p.x, p.v)))
  ) {
    pon('alza', 0, 0, y, 'alto', undefined, p.t === 'trazo' ? 78 : 40);
  }

  return l;
}
/** Ángulo en pantalla de una dirección de la pieza */
export function anguloEnPantalla(ed: Editor, p: Pieza, a: number) {
  const [x, v] = [p.x, p.v];
  const y = altoDePieza(ed, p);
  const e = (p.g + a + 90) * G;
  const q = enPantalla(ed, x, v, y);
  const w = enPantalla(ed, x + Math.cos(e), v + Math.sin(e), y);
  return Math.atan2(w.y - q.y, w.x - q.x);
}
/* ---- manijas ---- */
export function tirarDelAsa(
  ed: Editor,
  g: Extract<Gesto, { t: 'asa' }>,
  x: number,
  y: number,
  libre: boolean
) {
  const P = (ed.hoyo.piezas = JSON.parse(g.ini) as Pieza[]);
  const p = P.find(q => q.i === g.i)!;
  const a = con(p);
  const q = puntoDelHoyo(ed, x, y, g.h);
  if (!q) {
    return;
  }

  const [l, s] = aPieza(p, q[0], q[1]);
  const C = (n: number, min: number) => Math.max(min, aLaGrilla(ed, n, libre));
  const paso = ed.facil ? 0.3 : ed.paso ? Math.min(0.25, ed.paso) : 0.01;
  const H = (n: number) => r2(libre ? n : Math.round(n / paso) * paso);
  const dy = (g.y - y) / g.esc;
  const cola = (f: () => void) => (ed.sigue || ed.facil ? conCola(p, P, f) : f());
  switch (g.k) {
    case 'fin':
      cola(() => {
        const n = C(s + a.la / 2, 0.6);
        const d = (n - a.la) / 2;
        if (!(ed.sigue || ed.facil)) {
          [p.x, p.v] = aHoyo(p, 0, d);
        }

        p.la = n;
      });
      break;
    case 'ini': {
      const n = C(a.la / 2 - s, 0.6);
      [p.x, p.v] = aHoyo(p, 0, (a.la - n) / 2);
      p.la = n;
      break;
    }
    case 'ancho':
      p.an = C(Math.abs(l) * 2, 0.3);
      break;
    case 'anchoT':
      p.an = C(Math.max(0.4, a.an + (x - g.x0) * 0.02), 0.4);
      break;
    case 'largo':
      p.la = C(Math.abs(s) * 2, 0.3);
      break;
    case 'largo2':
      p.la = C(p.t === 'aspa' ? Math.hypot(l, s) : p.t === 'muro' ? Math.hypot(l, s) * 2 - 1 : s, 0.6);
      break;
    case 'tam':
      p.s = clamp(r2(Math.hypot(l, s) / (ADORNOS[a.q]?.radio ?? 1)), 0.2, 12);
      break;
    case 'arco': {
      const d = Math.sign(a.gr) || 1;
      const f = Math.atan2(s, a.r - l * d) / G + Math.abs(a.gr) / 2;
      const n = clamp(libre ? f : Math.round((f < -60 ? f + 360 : f) / 15) * 15, 5, 345);
      cola(() => {
        p.gr = r2(n * d);
      });
      break;
    }
    case 'radio':
      p.r = C(Math.hypot(l, s), 0.6);
      if (p.t === 'anillo') {
        p.ri = Math.min(a.ri, p.r - 0.5);
      }

      break;
    case 'radio2':
      p.ri = clamp(C(Math.hypot(l, s), 0.1), 0.1, a.r - 0.5);
      break;
    case 'rampa':
      cola(() => {
        p.su = H(a.su + dy);
      });
      break;
    case 'alza': {
      const d = H(p.h + dy) - p.h;
      if (esCamino(p)) {
        mover([p], 0, 0, 0, 0, 0, d);
      } else if (p.t === 'torre') {
        for (const b of P) {
          if (b === p) {
            p.h = r2(p.h + d);
          } else if (b.t === 'adorno' && Math.abs(b.h - a.h) < 0.02) {
            const [u, w] = aPieza(p, b.x, b.v);
            if (Math.abs(u) <= a.an / 2 && Math.abs(w) <= a.la / 2) {
              b.h = r2(b.h + d);
            }
          }
        }
      } else {
        p.h = r2(p.h + d);
      }

      break;
    }
    case 'salto':
      p.al = Math.max(0.3, H(a.al + dy));
      break;
    case 'va':
      p.rx = aLaGrilla(ed, l, libre);
      p.rv = aLaGrilla(ed, s, libre);
      break;
    case 'vh':
      p.pts![ed.vert * 3 + 2] = H(p.pts![ed.vert * 3 + 2] + dy);
      break;
    case 'punta0':
    case 'punta1': {
      const o = aHoyo(p, ((g.k === 'punta1' ? -1 : 1) * a.la) / 2, 0);
      const z = [aLaGrilla(ed, q[0], libre), aLaGrilla(ed, q[1], libre)];
      const [u, w] = g.k === 'punta1' ? [o, z] : [z, o];
      const n = Math.hypot(w[0] - u[0], w[1] - u[1]);
      if (n < 0.3) {
        break;
      }

      p.x = r2((u[0] + w[0]) / 2);
      p.v = r2((u[1] + w[1]) / 2);
      p.la = r2(n);
      p.g = r2(Math.atan2(w[1] - u[1], w[0] - u[0]) / G);
      break;
    }
    case 'gira': {
      const d = Math.atan2(q[1] - p.v, q[0] - p.x) / G - g.a0;
      const f = libre
        ? r2(d)
        : ed.sigue || ed.facil || !esCamino(p)
          ? Math.round((p.g + d) / 15) * 15 - p.g
          : Math.round(d / 5) * 5;
      girarSobreElPiso(ed, p, P, f);
      break;
    }
    default:
      if (g.k[0] === 'v') {
        const i = +g.k.slice(1);
        const [u, w] = aPieza(p, aLaGrilla(ed, q[0], libre), aLaGrilla(ed, q[1], libre));
        if (p.pts && i * 3 < p.pts.length) {
          p.pts[i * 3] = r2(u);
          p.pts[i * 3 + 1] = r2(w);
        }
      }
  }

  g.mira = true;
  const t = performance.now();
  if (t > ed.tG) {
    armarHoyo(ed);
    ed.tG = performance.now() + Math.max(30, (performance.now() - t) * 1.6);
    ed.tArm = 0;
  } else {
    ed.tArm = ed.tG;
  }
}
export function girarSobreElPiso(ed: Editor, p: Pieza, P: Pieza[], d: number) {
  if (!d) {
    return;
  }

  if (!esCamino(p)) {
    if (p.t === 'torre') {
      const s = P.filter(b => b.t === 'adorno' && b.gru && b.gru === p.gru);
      mover([p, ...s], p.x, p.v, d, 0, 0);
    } else {
      p.g = r2(p.g + d);
    }

    return;
  }

  const dos = puntas(p).length === 2;
  const u = dos ? puntaDe(p, 0)! : null;
  const suelta = !u || puntasLibres(p, P).includes(0) || !(ed.sigue || ed.facil);
  const c = suelta ? [] : cola(p, 1, P);
  const T = [p, ...c];
  mover([...T, ...encima(T, P)], suelta ? p.x : u!.x, suelta ? p.v : u!.v, d, 0, 0);
}
/* ---- vértices ---- */
export function ponerVertice(p: Pieza, i: number) {
  const l = p.pts!;
  const n = l.length / 3;
  const j = (i + 1) % n;
  l.splice((i + 1) * 3, 0, ...[0, 1, 2].map(k => r2((l[i * 3 + k] + l[j * 3 + k]) / 2)));
  if (p.ab) {
    p.ab = p.ab.flatMap(k => {
      const m = /^([edi])(\d+)$/.exec(k);
      if (!m) {
        return [k];
      }

      const q = +m[2];
      if (q < i) {
        return [k];
      }

      if (q === i) {
        return [k, m[1] + (q + 1)];
      }

      return [m[1] + (q + 1)];
    });
  }
}
export function quitarVertice(ed: Editor, p: Pieza, i: number) {
  const n = p.pts!.length / 3;
  if (n <= (p.t === 'forma' ? 3 : 2)) {
    aviso(
      p.t === 'forma'
        ? 'Una forma necesita por lo menos tres puntas.'
        : 'Un camino necesita por lo menos dos puntas.'
    );
    return;
  }

  ed.hacer(() => {
    p.pts!.splice(i * 3, 3);
    if (p.ab) {
      p.ab = [
        ...new Set(
          p.ab.flatMap(k => {
            const m = /^([edi])(\d+)$/.exec(k);
            if (!m) {
              return [k];
            }

            const q = +m[2];
            if (q < i) {
              return [k];
            }

            if (q === i) {
              return [];
            }

            return [m[1] + (q - 1)];
          })
        )
      ];
    }

    ed.vert = -1;
  });
}
